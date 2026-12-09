#!/usr/bin/env node
'use strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const BASE = '/Users/LZZ/Desktop/avanger';

function normReadingArch(dwhy, stem) {
  const s = String(dwhy || '');
  const st = String(stem || '');
  if (/词义|猜词|例证|举例|指代/.test(s) || /\b(most likely means?|closest in meaning|refers? to|denotes?|cited to|mentioned to (show|illustrate|demonstrate)|example of)\b/i.test(st)) return '词义与例证';
  if (/态度|情感|主旨|标题|意图|目的/.test(s) || /\b(attitude|tone|best title|mainly about|main idea|author'?s purpose)\b/i.test(st)) return '态度与主旨';
  if (/同义|改写|转述|词义替换/.test(s)) return '同义替换';
  if (/因果|对比|转折|原因/.test(s)) return '因果与对比';
  if (/跨句|跨段|推断|推理/.test(s) || /\b(infer|imply|conclude|learn from)\b/i.test(st)) return '跨句跨段推断';
  return '细节定位';
}

function normClozeArch(dwhy) {
  const s = String(dwhy || '');
  if (/逻辑|衔接|转折|因果|递进|让步|并列|连词/.test(s)) return '逻辑衔接';
  if (/固定|动宾|介词|短语|动搭配/.test(s)) return '固定与动宾搭配';
  if (/词义|近义|辨析/.test(s)) return '词义辨析';
  return '语境语义推断';
}

function normPartbArch(uType, dwhy) {
  const s = String(dwhy || '');
  if (uType === 'sub' || /小标题|主旨|标题/.test(s)) return '小标题与主旨';
  return '人物与细节对应';
}

function splitSentences(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return [];
  const parts = txt.split(/(?<=[.?!]["”’)]?)\s+(?=[A-Z“"(<\[0-9])/).map(x => x.trim()).filter(Boolean);
  return parts.length ? parts : [txt];
}

function stripTags(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseLoc(loc, maxParas) {
  const s = String(loc || '').trim();
  const refs = [];
  if (!s || /全文/.test(s)) {
    const idxs = maxParas > 2 ? [0, maxParas - 1] : Array.from({ length: maxParas }, (_, i) => i);
    return { pIdxs: idxs, sentMap: {} };
  }
  const re = /¶(\d+)(?:[·.](\d+))?/g;
  let m;
  const pSet = new Set();
  const sentMap = {};
  while ((m = re.exec(s)) !== null) {
    const pIdx = Math.max(0, Math.min(maxParas - 1, parseInt(m[1], 10) - 1));
    pSet.add(pIdx);
    if (m[2]) {
      const sIdx = Math.max(0, parseInt(m[2], 10) - 1);
      if (!sentMap[pIdx]) sentMap[pIdx] = [];
      if (!sentMap[pIdx].includes(sIdx)) sentMap[pIdx].push(sIdx);
    }
  }
  if (!pSet.size) pSet.add(0);
  const pIdxs = Array.from(pSet).sort((a, b) => a - b).slice(0, 3);
  return { pIdxs, sentMap };
}

function cleanOptWord(optStr) {
  return String(optStr || '').replace(/^[A-D][.．、\s]+/, '').trim();
}

const items = [];
const trans = [];
const archCount = {};

for (let y = 2010; y <= 2025; y++) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(BASE, `e2/d/${y}.js`), 'utf8'), ctx);
  const dy = ctx.window.E2DATA && ctx.window.E2DATA[y];
  if (!dy || !Array.isArray(dy.units)) throw new Error(`Missing E2DATA[${y}]`);

  dy.units.forEach(u => {
    if (u.sec === 'cloze') {
      const ansWord = {};
      (u.qs || []).forEach(q => {
        const a = q.note && q.note.a;
        const opt = (q.opts || []).find(o => o.startsWith(a + '.') || o.startsWith(a + ' '));
        if (opt) ansWord[q.n] = cleanOptWord(opt);
      });
      const passage = u.passage || [];
      const fillOtherGaps = (str, targetN) => String(str || '').replace(/<u class="gap">(\d+)<\/u>/g, (_, numStr) => {
        const k = parseInt(numStr, 10);
        if (k === targetN) return '<span class="e2s-blank">___</span>';
        return `<em class="e2s-ctx-fill">${ansWord[k] || '…'}</em>`;
      });
      const firstParaSents = splitSentences(passage[0] || '');
      const rawTopicSent = firstParaSents[0] || '';
      (u.qs || []).forEach(q => {
        const gapTag = `<u class="gap">${q.n}</u>`;
        let paraIdx = passage.findIndex(p => p.includes(gapTag));
        if (paraIdx < 0) {
          const { pIdxs } = parseLoc(q.note && q.note.loc, passage.length);
          paraIdx = pIdxs[0] || 0;
        }
        const para = passage[paraIdx] || passage[0] || '';
        const sliceHtml = fillOtherGaps(para, q.n);
        const topicSent = paraIdx > 0 && rawTopicSent ? stripTags(fillOtherGaps(rawTopicSent, -1)) : '';
        const arch = normClozeArch(q.note && q.note.dwhy);
        archCount[`cloze|${arch}`] = (archCount[`cloze|${arch}`] || 0) + 1;
        items.push({
          id: `${y}-${q.n}`,
          y,
          n: q.n,
          sec: 'cloze',
          arch,
          unitId: u.id,
          label: u.label,
          pIdx: paraIdx,
          topicSent,
          sliceHtml,
          opts: q.opts || [],
          ans: (q.note && q.note.a) || '',
          ansWord: ansWord[q.n] || '',
          loc: (q.note && q.note.loc) || '',
          key: (q.note && q.note.key) || '',
          w: (q.note && q.note.w) || {},
          dwhy: (q.note && q.note.dwhy) || ''
        });
      });
    } else if (u.sec === 'reading') {
      const passage = u.passage || [];
      (u.qs || []).forEach(q => {
        const { pIdxs, sentMap } = parseLoc(q.note && q.note.loc, passage.length);
        const paras = pIdxs.map(pi => ({
          idx: pi,
          text: passage[pi] || '',
          hlSents: sentMap[pi] || []
        })).filter(p => p.text);
        const arch = normReadingArch(q.note && q.note.dwhy, q.stem);
        archCount[`reading|${arch}`] = (archCount[`reading|${arch}`] || 0) + 1;
        items.push({
          id: `${y}-${q.n}`,
          y,
          n: q.n,
          sec: 'reading',
          arch,
          unitId: u.id,
          label: u.label,
          stem: q.stem || '',
          opts: q.opts || [],
          paras,
          ans: (q.note && q.note.a) || '',
          loc: (q.note && q.note.loc) || '',
          key: (q.note && q.note.key) || '',
          w: (q.note && q.note.w) || {},
          dwhy: (q.note && q.note.dwhy) || ''
        });
      });
    } else if (u.sec === 'partb') {
      const unitPool = (u.pool || []).map(x => ({ k: x.k, t: x.t }));
      (u.qs || []).forEach(q => {
        const arch = normPartbArch(u.type, q.note && q.note.dwhy);
        archCount[`partb|${arch}`] = (archCount[`partb|${arch}`] || 0) + 1;
        const pool = unitPool.length
          ? unitPool
          : Object.entries(q.opts || {}).map(([k, t]) => ({ k, t }));
        const loc = (q.note && q.note.loc) || '';
        const item = {
          id: `${y}-${q.n}`,
          y,
          n: q.n,
          sec: 'partb',
          arch,
          unitId: u.id,
          label: u.label,
          ptype: u.type || 'sub',
          stem: q.stem || '',
          pool,
          ans: (q.note && q.note.a) || '',
          loc,
          key: (q.note && q.note.key) || '',
          w: (q.note && q.note.w) || {},
          dwhy: (q.note && q.note.dwhy) || ''
        };
        if (u.type === 'tf' && Array.isArray(u.passage)) {
          const { pIdxs, sentMap } = parseLoc(loc, u.passage.length);
          item.paras = pIdxs.map(pi => ({
            idx: pi,
            text: u.passage[pi] || '',
            hlSents: sentMap[pi] || []
          })).filter(p => p.text);
        }
        items.push(item);
      });
    } else if (u.sec === 'translation') {
      const cleanParas = (u.passage || []).filter(p => !/Mayghin Levine|Erica Gwyn|^determination and dedication\.$|^\[[A-G]\]/i.test(String(p || '').trim()));
      cleanParas.forEach((p, cleanPi) => {
        splitSentences(p).forEach((s, si) => {
          if (s.length >= 25) {
            trans.push({
              id: `${y}-t-${cleanPi + 1}-${si + 1}`,
              y,
              pIdx: cleanPi + 1,
              sIdx: si + 1,
              text: s
            });
          }
        });
      });
    }
  });
}

// Quality assertions
if (items.length !== 720) throw new Error(`Expected 720 items, got ${items.length}`);
if (trans.length < 150) throw new Error(`Expected >= 150 trans sentences, got ${trans.length}`);

for (const it of items) {
  if (!it.ans || !it.arch) throw new Error(`Missing ans/arch on ${it.id}`);
  if (it.sec === 'reading' && (!it.paras || !it.paras.length)) throw new Error(`Empty paras on ${it.id}`);
  if (it.sec === 'cloze' && !it.sliceHtml) throw new Error(`Empty sliceHtml on ${it.id}`);
  if (it.sec === 'partb' && (!it.stem || !it.pool.length)) throw new Error(`Empty partb on ${it.id}`);
}
for (const [k, cnt] of Object.entries(archCount)) {
  if (cnt < 5) throw new Error(`Archetype ${k} has too few items: ${cnt}`);
}

const ARCH_ORDER = [
  { sec: 'reading', arch: '同义替换', tip: '抓题干定位词回原文定位句，对照同义词/上下义改写，警惕无中生有或偷换主宾' },
  { sec: 'reading', arch: '细节定位', tip: '按题干专有名词/数字/核心动作精准定位，严格比对修饰限定词与时态' },
  { sec: 'reading', arch: '因果与对比', tip: '紧盯 because/since/lead to 与 while/whereas/unlike，防因果倒置或张冠李戴' },
  { sec: 'reading', arch: '跨句跨段推断', tip: '优先看定位句前后相邻句与段落首尾主旨句，选最贴近原文的温和同义推论' },
  { sec: 'reading', arch: '态度与主旨', tip: '态度看形容词褒贬与转折词后；主旨串读各段首句与高频中心词，防以偏概全' },
  { sec: 'reading', arch: '词义与例证', tip: '词义题看上下句并列/转折/解释；例证题答案不在例子本身，而在例子前的观点句' },
  { sec: 'cloze', arch: '语境语义推断', tip: '先读本句已知主干与情感色彩，按上下文线索锁定语义方向' },
  { sec: 'cloze', arch: '固定与动宾搭配', tip: '优先验证动词+宾语语义搭配、介词固定搭配与高频短语习惯用法' },
  { sec: 'cloze', arch: '逻辑衔接', tip: '判断空前后分句的因果、转折、让步、递进或并列关系，再匹配对应连词/副词' },
  { sec: 'cloze', arch: '词义辨析', tip: '区分形近/近义词的搭配对象、抽象具体程度与褒贬感情色彩' },
  { sec: 'partb', arch: '小标题与主旨', tip: '扫读段落首尾句与反复出现的高频实词，匹配高度概括且覆盖全段的小标题' },
  { sec: 'partb', arch: '人物与细节对应', tip: '锁定人名/专有名词与核心观点动词，快速排除未提及或张冠李戴选项' }
];

const payload = {
  meta: { total: items.length, transTotal: trans.length, archetypes: ARCH_ORDER, counts: archCount },
  items,
  trans
};

const outPath = path.join(BASE, 'patches/e2-slices.js');
fs.writeFileSync(
  outPath,
  `/* avanger · 考研英语二 16 年真题最小切片库（由 scripts/build-e2-slices.mjs 生成） */\nwindow.E2_SLICES=${JSON.stringify(payload)};\n`,
  'utf8'
);

const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(`Generated ${outPath} (${kb} KB)`);
console.log(`Items: ${items.length}, Trans sentences: ${trans.length}`);
console.log('Archetype counts:', archCount);
