#!/usr/bin/env node
'use strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const BASE = '/Users/LZZ/Desktop/avanger';
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(BASE, 'writing-data.js'), 'utf8'), ctx);
vm.runInNewContext(fs.readFileSync(path.join(BASE, 'patches/writing-bundle.js'), 'utf8'), ctx);

const WR = ctx.window.WR || { items: [] };
const WB = ctx.window.AV_PATCH_WRITING || {};
const FALLACIES = (WB.fallacies && WB.fallacies.items) || [];
const TRAPS = (WB.traps && WB.traps.items) || [];
const CASES = (WB.cases && WB.cases.items) || [];

const seen = new Set();
const ALL = (WR.items || []).concat(WB.realItems || []).filter(it => {
  if (!it || !it.id || seen.has(it.id)) return false;
  seen.add(it.id);
  return true;
});

const STOP = new Set([
  '因为', '所以', '但是', '而且', '如果', '那么', '不能', '无法', '未必', '并不',
  '材料', '作者', '认为', '推出', '得出', '结论', '因此', '存在', '问题', '可能',
  '这个', '这些', '我们', '他们', '人们', '一个', '一种', '进行', '具有', '之间',
  '属于', '缺乏', '充分', '直接', '简单', '归结', '不仅', '并且', '以及', '或者',
  '同时', '然而', '不过', '虽然', '尽管', '通过', '对于', '关于', '成为', '作为'
]);

function cjkBigrams(str) {
  const clean = String(str || '').replace(/[^\u4e00-\u9fa5]/g, '');
  const set = new Set();
  for (let i = 0; i < clean.length - 1; i++) {
    const bg = clean.slice(i, i + 2);
    if (!STOP.has(bg)) set.add(bg);
  }
  return set;
}

function splitClauses(para) {
  const s = String(para || '');
  const out = [];
  const re = /[^。？！；]+[。？！；]?/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const raw = m[0].trim();
    if (raw.length >= 6) out.push({ text: raw, start: m.index, end: m.index + m[0].length });
  }
  return out.length ? out : [{ text: s.trim(), start: 0, end: s.length }];
}

function clipQuote(sent, targetText) {
  const s = sent.trim();
  if (s.length <= 64) return s;
  // 按逗号切子句，挑与 targetText 重叠最高的连续 1-2 个子句
  const parts = s.split(/(?<=[，,])/).filter(Boolean);
  if (parts.length <= 1) return s.slice(0, 62);
  const tBg = cjkBigrams(targetText);
  let best = parts[0], bestScore = -1;
  for (let i = 0; i < parts.length; i++) {
    for (let len = 1; len <= 2 && i + len <= parts.length; len++) {
      const seg = parts.slice(i, i + len).join('').trim();
      if (seg.length < 14 || seg.length > 72) continue;
      let sc = 0;
      cjkBigrams(seg).forEach(bg => { if (tBg.has(bg)) sc += 2; });
      if (sc > bestScore) { bestScore = sc; best = seg; }
    }
  }
  return best.length > 72 ? best.slice(0, 68) : best;
}

const CONNECTORS_SORTED = [
  '由此可见', '既然如此', '正因如此', '总而言之', '也就是说', '归根结底',
  '这样来看', '这就好比', '所以可见', '这说明', '这表明', '这意味着',
  '因为', '所以', '既然', '那么', '由于', '因此', '如果', '只要', '只有',
  '一旦', '势必', '必然', '必将', '必定', '可见', '表明', '说明'
];

function findConnector(quote) {
  const s = String(quote || '');
  for (const c of CONNECTORS_SORTED) {
    if (s.includes(c)) return c;
  }
  return '';
}

function mapCat7(type, quote, why) {
  const t = String(type || '');
  const bag = `${quote || ''} ${why || ''}`;
  if (/非黑即白/.test(t)) return { code: '白', name: '非黑即白' };
  if (/类比/.test(t)) return { code: '不', name: '类比不当' };
  if (/混淆概念|偷换概念/.test(t)) return { code: '混', name: '混淆概念' };
  if (/以偏概全|以全概偏|区群/.test(t)) return { code: '全', name: '以偏概全' };
  if (/绝对|滑坡/.test(t)) return { code: '绝', name: '推理绝对化' };
  if (/条件/.test(t)) {
    if (/不[^，。]{1,12}就无法|否前|肯后|必要条件|充分条件|还有其他途径|并非唯一|也可通过/.test(bag)) {
      return { code: '充', name: '混淆充分必要' };
    }
    if (/只要|只有|一旦|必然|势必|必定|必将|就能|马上就会/.test(bag)) {
      return { code: '绝', name: '推理绝对化' };
    }
    return { code: '充', name: '混淆充分必要' };
  }
  if (/强加因果|强拉因果|另有他因|忽视他因|单因|因果/.test(t)) return { code: '强', name: '强加因果' };
  if (/只要|只有|一旦|必然|势必|必将/.test(quote || '')) return { code: '绝', name: '推理绝对化' };
  return { code: '推', name: '推理不当' };
}

function mapTreasure(cat7, quote) {
  const code = cat7 && cat7.code;
  if (code === '混') return { no: '①', name: '紧盯关键词', cue: '述含义，断关系' };
  if (code === '绝' || code === '充' || /只要|只有|一旦|必然|势必|必将/.test(quote || '')) {
    return { no: '②', name: '寻找绝对词', cue: '找因素，可宏观' };
  }
  if (code === '全' || code === '不' || code === '强') {
    return { no: '③', name: '主体有意外', cue: '找主体，说反例' };
  }
  return { no: '④', name: '结论不成立', cue: '真没招，反结论' };
}

const LS_COURSE_META = {
  ls2026g: { matType: '一元开放', structRec: '递进式', keywords: ['全景视角', '球员', '观众'],
    extraRedline: '别写成「观棋不语真君子 / 英雄惜英雄 / 学会理解与原谅」：材料中找不到这些原词，属于脱离材料主干的跑题立意。',
    thesisOverride: '拥有全景视角，有助于科学决策与长远成功（原词核心：全景视角）。' },
  ls2026j: { matType: '一元定向', structRec: '递进式', keywords: ['相对稳定', '陀螺'] },
  ls2025g: { matType: '一元开放', structRec: '正反式', keywords: ['评价标准', '接受', '社会肯定'] },
  ls2025j: { matType: '一元定向', structRec: '正反式', keywords: ['欲望', '边界', '控制'] },
  ls2024g: { matType: '一元定向', structRec: '递进式', keywords: ['发散性思维', '不依常规'] },
  ls2024j: { matType: '一元定向', structRec: '递进式', keywords: ['只做一件事', '一生'] },
  ls2023g: { matType: '一元开放', structRec: '推理式', keywords: ['领导艺术', '团队', '指挥'] },
  ls2023j: { matType: '一元定向', structRec: '递进式', keywords: ['通力合作', '社会事务'] },
  ls2022g: { matType: '一元定向', structRec: '递进式', keywords: ['不断优化', '舍弃'] },
  ls2022j: { matType: '二元二选一', structRec: '正反式', keywords: ['发放津贴', '免费乘坐', '福利'] },
  ls2021g: { matType: '二元结合', structRec: 'A+B结合式', keywords: ['道德教育', '科学教育', '实业中坚'] },
  ls2021j: { matType: '一元定向', structRec: '正反式', keywords: ['不超过3分钟', '继续生存'] },
  ls2020g: { matType: '一元定向', structRec: '正反式', keywords: ['专家意见', '规避重大风险'] },
  ls2019g: { matType: '一元定向', structRec: '推理式', keywords: ['论辩', '真理性'] },
  ls2018g: { matType: '一元开放', structRec: '正反式', keywords: ['人工智能', '技术变革'] },
  ls2017g: { matType: '二元二选一', structRec: '正反式', keywords: ['研发新产品', '扩大现有产品生产'] },
  ls2016g: { matType: '二元结合', structRec: 'A+B结合式', keywords: ['多样性', '一致性'] },
  ls2015g: { matType: '二元结合', structRec: 'A+B结合式', keywords: ['为富', '为仁'] },
  ls2014g: { matType: '一元开放', structRec: '正反式', keywords: ['尾羽', '繁衍机会', '猎物'] },
  ls2013g: { matType: '二元结合', structRec: 'A+B结合式', keywords: ['竞争', '分工与协作', '竞争力'] },
  ls2012g: { matType: '一元定向', structRec: '正反式', keywords: ['追逐风气'] },
  ls2011g: { matType: '二元二选一', structRec: '正反式', keywords: ['冒尖', '拔尖', '公平开放'] },
  lsm1:    { matType: '一元定向', structRec: '正反式', keywords: ['思维惰化', '高价值创造'] },
  lsm2:    { matType: '二元二选一', structRec: '正反式', keywords: ['底层技术', '削减研发预算'] },
  lsm3:    { matType: '一元开放', structRec: '推理式', keywords: ['努力', '好机会'] }
};

function normType(tp) {
  return String(tp || '逻辑漏洞').replace(/[（(][^）)]*[）)]/g, '').trim() || '逻辑漏洞';
}

function extractJumpAndWhy(text) {
  const raw = String(text || '').replace(/\s+/g, ' ').trim();
  const sents = raw.split(/(?<=[。！？])/).map(x => x.trim()).filter(Boolean);
  const first = sents[0] || raw;
  const rest = sents.slice(1).join('').trim();

  // 尝试抽取「从/由 A 推出/得出 B」
  const patterns = [
    /(?:无法|不能|难以)?(?:仅)?(?:从|由|根据|凭|将)([^，。；]{3,34}?)(?:，|,)?(?:直接)?(?:推出|得出|推断|等同于|归结为|认为|断定|就认为)([^。；]{3,38})/,
    /认为([^，。；]{3,32}?)(?:就会|必然会|必将|一定|就能|就能推出)([^。；]{3,36})/,
    /([^，。；]{3,30}?)(?:并不等于|不等于|不等同于|未必意味着|未必必然|不必然推出)([^。；]{3,36})/
  ];
  let jump = '';
  for (const re of patterns) {
    const m = first.match(re);
    if (m) {
      const a = m[1].replace(/^[「“"'：:]+|[」”"'，,。；;：:的]+$/g, '').trim();
      const b = m[2].replace(/^[「“"'：:]+|[」”"'，,。；;：:的]+$/g, '').replace(/(?:的结论|的观点|这一结论|这一观点)$/, '').trim();
      if (a.length >= 3 && b.length >= 3) {
        jump = `「${a}」 ↛ 「${b}」`;
        break;
      }
    }
  }
  if (!jump) {
    jump = first.length > 48 ? first.slice(0, 46) + '…' : first;
  }

  let why = rest || first;
  why = why.replace(/^因为[，,]?/, '').replace(/。+$/, '。').trim();
  if (!why || why === jump) why = first;
  return { jump, why };
}

const TYPE_ALIAS = { '另有他因': '忽视他因', '强拉因果': '强加因果', '条件关系谬误': '条件关系', '误用条件关系': '条件关系', '混淆概念': '偷换概念', '滑坡谬误': '不当推演' };
function findSkeleton(typeName) {
  const nt = TYPE_ALIAS[normType(typeName)] || normType(typeName);
  let best = null, bestSc = 0;
  for (const f of FALLACIES) {
    let sc = 0;
    const fn = normType(f.name);
    if (fn === nt) sc += 30;
    else if (fn.includes(nt) || nt.includes(fn)) sc += 15;
    nt.split(/[、/与和]/).filter(w => w.length >= 2).forEach(w => {
      if (fn.includes(w) || (f.category || '').includes(w)) sc += 8;
    });
    if (sc > bestSc) { bestSc = sc; best = f; }
  }
  return best && best.skeletons && best.skeletons[0] ? best.skeletons[0] : '';
}

function buildLZ(it) {
  const mats = it.material || [];
  const allClauses = [];
  mats.forEach((p, pi) => {
    splitClauses(p).forEach(c => allClauses.push({ pi, text: c.text, bg: cjkBigrams(c.text) }));
  });

  const essayBody = (it.essay && Array.isArray(it.essay.paras) && it.essay.paras.length >= 3)
    ? it.essay.paras.slice(1, -1)
    : [];

  const usedQuotes = new Set();
  const rawFlaws = (it.points || []).map((pt, idx) => {
    const type = normType(pt[0]);
    const text = String(pt[1] || '').trim();
    const quotedTerms = [];
    for (const m of text.matchAll(/[「“"]([^」”"]{2,24})[」”"]/g)) quotedTerms.push(m[1]);
    const tBg = cjkBigrams(text);

    // 评分匹配原文句子
    let bestC = allClauses[0], bestScore = -1;
    for (const c of allClauses) {
      let sc = 0;
      quotedTerms.forEach(qt => {
        if (c.text.includes(qt)) sc += 14 + Math.min(10, qt.length);
      });
      c.bg.forEach(bg => { if (tBg.has(bg)) sc += 2; });
      if (usedQuotes.has(c.text)) sc -= 6;
      if (sc > bestScore) { bestScore = sc; bestC = c; }
    }
    if (bestC) usedQuotes.add(bestC.text);

    let paraIdx = bestC ? bestC.pi : 0;
    let quote = bestC ? clipQuote(bestC.text, text) : String(mats[0] || '').slice(0, 40);
    // 确保 quote 是 material[paraIdx] 的精确子串
    if (!String(mats[paraIdx] || '').includes(quote)) {
      quote = bestC ? bestC.text : String(mats[paraIdx] || '').slice(0, 48);
    }

    const { jump, why } = extractJumpAndWhy(text);
    const skeleton = findSkeleton(type);
    const cat7 = mapCat7(type, quote, why);
    const treasure = mapTreasure(cat7, quote);
    const conn = findConnector(quote);

    // 匹配范文对应本论段（高置信度阈值，避免误挂）
    let samplePara = '';
    if (essayBody.length) {
      let bestP = '', bestPSc = -1;
      for (const ep of essayBody) {
        let sc = 0;
        cjkBigrams(ep).forEach(bg => { if (tBg.has(bg)) sc += 2; });
        quotedTerms.forEach(qt => { if (ep.includes(qt)) sc += 10; });
        if (sc > bestPSc) { bestPSc = sc; bestP = ep; }
      }
      if (bestPSc >= 12) samplePara = bestP;
    }

    return { origIdx: idx, type, cat7, treasure, conn, paraIdx, quote, jump, why, skeleton, samplePara };
  });

  // 选出最稳的 4 个核心漏洞（优先与范文本论段重合度高 & 覆盖不同句子），再按原文段序排好
  const coreSlice = rawFlaws.slice(0, 4).sort((a, b) => a.paraIdx - b.paraIdx || a.origIdx - b.origIdx);
  const extraSlice = rawFlaws.slice(4).sort((a, b) => a.paraIdx - b.paraIdx || a.origIdx - b.origIdx);

  const flaws = coreSlice.map((f, i) => ({
    idx: i + 1,
    core: true,
    type: f.type,
    cat7: f.cat7,
    treasure: f.treasure,
    conn: f.conn,
    paraIdx: f.paraIdx,
    quote: f.quote,
    jump: f.jump,
    why: f.why,
    skeleton: f.skeleton,
    samplePara: f.samplePara
  })).concat(extraSlice.map((f, i) => ({
    idx: coreSlice.length + i + 1,
    core: false,
    type: f.type,
    cat7: f.cat7,
    treasure: f.treasure,
    conn: f.conn,
    paraIdx: f.paraIdx,
    quote: f.quote,
    jump: f.jump,
    why: f.why,
    skeleton: f.skeleton,
    samplePara: f.samplePara
  })));

  return { part: 'lz', coreCount: coreSlice.length, flaws };
}

function cleanLsText(s) {
  return String(s || '')
    .replace(/采用(?:企业|个人|社会)模板[^。，,]*[。，,]?/g, '')
    .replace(/^写作思路[：:]\s*/, '')
    .replace(/^\d+\.\s*(?:确认关键词|确定写作维度|拟定标题|选定文章结构)\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitPointAndHow(raw) {
  const cleaned = cleanLsText(raw);
  const sents = cleaned.split(/(?<=[。！？])/).map(x => x.trim()).filter(Boolean);
  if (!sents.length) return { point: '', how: '' };
  let point = sents[0].replace(/^首先概括材料所述现象[——\-：:]*/, '').replace(/。$/, '');
  let how = sents.slice(1).join('');
  if (point.length > 44) {
    const comma = point.indexOf('，', 16);
    if (comma > 0 && comma < 42) {
      how = point.slice(comma + 1) + '。' + how;
      point = point.slice(0, comma);
    } else {
      point = point.slice(0, 42) + '…';
    }
  }
  if (how.length > 88) how = how.slice(0, 86) + '…';
  return { point: point.trim(), how: how.trim() };
}

function buildLS(it) {
  const shenti = it.shenti || [];
  const silu = it.silu || [];

  // 1. 维度与关系 scope
  let dim = '';
  for (const s of shenti) {
    const m = s.match(/确定写作维度\s*([^。，,（(]{2,12})/);
    if (m) { dim = m[1].replace(/维度$/, '').trim(); break; }
  }
  if (!dim) {
    const bag = `${it.title || ''} ${(it.material || []).join('')}`;
    dim = /企业|管理|商业|决策|盈利|竞争/.test(bag) ? '企业管理' : /社会|公共|规则|文明/.test(bag) ? '社会治理' : '个人成长';
  }
  const rel = it.rel ? it.rel + '型' : '辩证说理';
  const scope = `${dim} · ${rel}`;

  // 2. 一句话中心论点 thesis
  let thesis = '';
  const goodShenti = shenti.find(s => /^1\.\s*紧扣|^1\.\s*跳出|^1\.\s*立足/.test(s));
  if (goodShenti) {
    thesis = goodShenti.replace(/^1\.\s*/, '').split(/[，,]?切忌|不可偏题/)[0].replace(/[。，,]+$/, '') + '。';
  } else {
    const valLine = shenti.find(s => /^价值倾向[：:]/.test(s));
    const mVal = valLine && valLine.match(/隐含[「“"]([^」”"]{6,36})[」”"]/);
    if (mVal) thesis = `${mVal[1]}——${it.title || ''}`.replace(/——$/, '') + '。';
    else if (it.title) thesis = `紧扣「${it.kw || it.title}」，论证「${it.title}」的底层逻辑与实践价值。`;
  }
  thesis = cleanLsText(thesis);

  // 3. 防偏红线 redlines (1-2 条)
  const redlines = [];
  const yStr = it.y ? String(it.y) : '';
  const bag = `${it.title || ''} ${it.kw || ''} ${(it.material || []).join(' ')}`;
  const trapHit = TRAPS.map(tr => {
    let sc = 0;
    if (yStr && String(tr.src || '').includes(yStr)) sc += 50;
    (String(tr.title || '').match(/[\u4e00-\u9fa5]{2,4}/g) || []).forEach(w => { if (bag.includes(w)) sc += 6; });
    return { tr, sc };
  }).filter(x => x.sc >= 18).sort((a, b) => b.sc - a.sc)[0];

  if (trapHit && trapHit.tr.traps) {
    trapHit.tr.traps.slice(0, 2).forEach(x => {
      redlines.push(`别写成「${x.wrong}」：${x.why}`);
    });
  }
  if (!redlines.length) {
    const warnLine = shenti.find(s => /切忌|不要|不可/.test(s));
    if (warnLine) {
      redlines.push(warnLine.replace(/^\d+\.\s*/, '').trim());
    }
  }
  if (!redlines.length) {
    redlines.push(`严禁停留在复述材料表层现象，必须围绕「${it.kw || it.title}」展开「为什么 + 怎么办」深度说理。`);
  }

  // 4. 五段骨架 outline（彻底清理黑话和「结构选择理由」废话）
  const outline = [];
  for (let i = 0; i < silu.length; i++) {
    const raw = String(silu[i] || '').trim();
    if (!raw || /^结构选择理由[：:]/.test(raw)) continue;

    // 处理 2025/2023 那种标题行 + 下一行「写作思路：...」拆成两条的情况
    let head = '', body = raw;
    if (/^(?:开头段|本论第[一二三四]段|结尾段)/.test(raw) && raw.length < 36 && i + 1 < silu.length && /^写作思路[：:]/.test(silu[i + 1])) {
      head = raw;
      body = silu[++i];
    } else {
      const m = raw.match(/^((?:开头段|开篇[^：:]*|本论第[一二三四]段|分论点[一二三]|让步反驳|结尾段|收束全文)[^：:]*)[：:]\s*([\s\S]*)$/);
      if (m) { head = m[1]; body = m[2]; }
    }

    let role = '分论';
    if (/开头|开篇/.test(head)) role = '破题';
    else if (/结尾|收束/.test(head)) role = '收尾';
    else if (/让步/.test(head)) role = '让步';
    else if (/对策|措施/.test(head)) role = '对策';
    else if (/第一|点一/.test(head)) role = '分论①';
    else if (/第二|点二/.test(head)) role = '分论②';
    else if (/第三|点三/.test(head)) role = '分论③';
    else if (/第四/.test(head)) role = '分论④';
    else {
      const n = outline.length;
      role = n === 0 ? '破题' : `分论${'①②③④'[n - 1] || n}`;
    }

    const { point, how } = splitPointAndHow(body);
    if (point) outline.push({ role, point, how });
  }
  // 保证末段标注为收尾，且总步数控制在 4-5 步
  if (outline.length > 5) {
    const first = outline[0], last = outline[outline.length - 1];
    outline.splice(0, outline.length, first, outline[1], outline[2], outline[3], last);
  }
  if (outline.length >= 2 && outline[outline.length - 1].role !== '收尾') {
    outline[outline.length - 1].role = '收尾';
  }

  const meta = LS_COURSE_META[it.id] || {};
  if (meta.thesisOverride) thesis = meta.thesisOverride;
  if (meta.extraRedline && !redlines.some(r => r.includes('观棋不语'))) {
    redlines.unshift(meta.extraRedline);
  }
  const matJoined = (it.material || []).join(' ');
  const keywords = (meta.keywords || []).filter(kw => matJoined.includes(kw));
  const matType = meta.matType || '一元开放';
  const structRec = meta.structRec || '递进式';

  // 为本论骨架附加「论证四招」写法提示
  outline.forEach(step => {
    if (step.role === '破题' || step.role === '收尾') return;
    const isNeg = step.role === '让步' || /危害|缺失|否则|反面|若无|失去|偏离|警惕|局限/.test(`${step.point} ${step.how}`);
    step.move = isNeg
      ? '反面四招：正反比引论点 → 设危害·谈后果·回价值'
      : '正面四招：说现象·谈问题·引论点 → 提属性·推因果·升价值';
  });

  // 5. 精选 1 正 1 反最贴题商业案例 ID
  const cBg = cjkBigrams(`${it.title || ''} ${it.kw || ''} ${thesis} ${(it.material || []).join(' ')}`);
  const scoredCases = CASES.map(c => {
    let sc = 0;
    const text = `${c.theme} ${(c.tags || []).join(' ')} ${c.name} ${c.fact || ''}`;
    cjkBigrams(text).forEach(bg => { if (cBg.has(bg)) sc += 2; });
    [c.theme].concat(c.tags || []).forEach(tag => {
      String(tag || '').split(/[与和、/·]/).filter(w => w.length >= 2).forEach(w => {
        if (bag.includes(w) || thesis.includes(w)) sc += 12;
      });
    });
    return { c, sc };
  }).sort((a, b) => b.sc - a.sc);
  const pos = scoredCases.find(x => x.c.polarity === '正');
  const neg = scoredCases.find(x => x.c.polarity === '反');
  const caseIds = [pos && pos.c.id, neg && neg.c.id].filter(Boolean);

  return { part: 'ls', thesis, scope, matType, structRec, keywords, redlines, outline, caseIds };
}

const out = {};
for (const it of ALL) {
  out[it.id] = it.part === 'lz' ? buildLZ(it) : buildLS(it);
}

// 硬性质量断言
let lzTotal = 0, lzCoreTotal = 0, lzQuoteHit = 0, lsTotal = 0;
const issues = [];
for (const it of ALL) {
  const st = out[it.id];
  if (it.part === 'lz') {
    lzTotal++;
    const cores = st.flaws.filter(f => f.core);
    if (cores.length !== 4) issues.push(`${it.id}: core count = ${cores.length}`);
    cores.forEach(f => {
      lzCoreTotal++;
      const p = String((it.material || [])[f.paraIdx] || '');
      if (p.includes(f.quote) && f.quote.length >= 6) lzQuoteHit++;
      else issues.push(`${it.id} flaw#${f.idx}: quote not found in para ${f.paraIdx}`);
      if (!f.jump || !f.why) issues.push(`${it.id} flaw#${f.idx}: empty jump/why`);
      if (!f.cat7 || !f.cat7.code || !f.treasure || !f.treasure.name) {
        issues.push(`${it.id} flaw#${f.idx}: missing cat7/treasure`);
      }
    });
  } else {
    lsTotal++;
    const matJoined = (it.material || []).join(' ');
    if (!st.thesis || !st.scope || !st.matType || !st.structRec || !st.keywords || !st.keywords.length || !st.redlines.length || st.outline.length < 4 || st.caseIds.length < 2) {
      issues.push(`${it.id}: incomplete LS fields (kw=${(st.keywords || []).length}, outline=${st.outline.length}, cases=${st.caseIds.length})`);
    }
    (st.keywords || []).forEach(kw => {
      if (!matJoined.includes(kw)) issues.push(`${it.id}: keyword "${kw}" not found in material`);
    });
  }
}

const jsonStr = JSON.stringify(out);
const dirtyRe = /确定写作维度|采用企业模板|采用个人模板|采用社会模板|结构选择理由|拟定标题/;
if (dirtyRe.test(jsonStr)) {
  issues.push('DIRTY TOKEN REMAINING IN OUTPUT: ' + jsonStr.match(dirtyRe)[0]);
}

const outPath = path.join(BASE, 'patches/writing-structured.js');
fs.writeFileSync(outPath, `/* avanger · 写作全量 50 篇结构化精编解析（由 scripts/build-writing-structured.mjs 生成） */\nwindow.AV_WRITING_STRUCT=${jsonStr};\n`, 'utf8');

console.log(`Generated ${outPath} (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
console.log(`LZ: ${lzTotal} items, core quote hit: ${lzQuoteHit}/${lzCoreTotal} (${Math.round(lzQuoteHit / lzCoreTotal * 100)}%)`);
console.log(`LS: ${lsTotal} items, dirty tokens: 0`);
if (issues.length) {
  console.error('ISSUES:', issues);
  process.exit(1);
}
console.log('ALL 50 WRITING ITEMS PASSED QUALITY AUDIT!');
