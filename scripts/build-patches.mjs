'use strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const BASE = '/Users/LZZ/Desktop/avanger';
const DIRS = [
  path.join(BASE, '_materials/04-补丁源/补丁包/已嵌入'),
  path.join(BASE, '_materials/04-补丁源/补丁包/待嵌入')
];
const OUT_DIR = path.join(BASE, 'patches');
const VER = '26120501';

function runJS(fp, sanitizeSource = false) {
  const ctx = { window: {} };
  ctx.self = ctx.window;
  let code = fs.readFileSync(fp, 'utf8');
  if (sanitizeSource) {
    code = code.replace(
      /(?<!\\)\\(Rightarrow|triangle|theta|times|text|tau|tan|top|to\b|frac|dfrac|forall|binom|begin|beta|bar|bot|big|Box|right|rangle|rho|neq|neg|notin|nmid|natural|ne\b|nu\b)/g,
      '\\\\$1'
    );
  }
  vm.runInNewContext(code, ctx, { filename: fp });
  return ctx;
}

const mBank = runJS(path.join(BASE, 'data-math.js')).window.UDATA.math;
const lBank = runJS(path.join(BASE, 'data-logic.js')).window.UDATA.logic;
const wBank = runJS(path.join(BASE, 'writing-data.js')).window.WR;

const validMathT = new Set(mBank.topics.map(t => t.id));
const validLogicT = new Set(lBank.topics.map(t => t.id));
const mathIds = new Set(mBank.qs.map(q => q.id));
const logicIds = new Set(lBank.qs.map(q => q.id));

const MATH_ID_TOPIC_OVERRIDE = {
  'mk2027m2-1': 'm-eqapp',
  'mk2027m2-2': 'm-eqapp',
  'mk2027m2-3': 'm-move',
  'mk2027m2-5': 'm-work',
  'mk2027m3-1': 'm-move',
  'mk2027m3-2': 'm-ratio',
  'mk2027m3-3': 'm-work',
  'mk2027m3-4': 'm-eqapp',
  'mk2027m4-1': 'm-ratio',
  'mk2027m4-2': 'm-move',
  'mk2027m4-3': 'm-eqapp',
  'mk2027m4-21': 'm-ratio',
  'mk2027m5-1': 'm-ratio',
  'mk2027m5-2': 'm-work',
  'mk2027m5-3': 'm-move',
  'mk2027m5-4': 'm-ratio',
  'mk2027m5-5': 'm-real',
  'mk2027m5-21': 'm-move'
};
const MATH_TOPIC_ALIAS = {
  'm-set': 'm-avg',
  'm-arith': 'm-real',
  'm-poly': 'm-alg',
  'm-func': 'm-alg',
  'm-geo': 'm-plane',
  'm-pgeo': 'm-plane',
  'm-sgeo': 'm-solid',
  'm-anageo': 'm-ana',
  'm-ageo': 'm-ana',
  'm-eq': 'm-ineq',
  'm-app': 'm-eqapp'
};
const LOGIC_TOPIC_ALIAS = {
  'l-supp': 'l-sup',
  'l-assump': 'l-assm',
  'l-syl': 'l-cond',
  'l-modal': 'l-truth',
  'l-eval': 'l-struct'
};

function fixTopic(subj, q) {
  if (subj === 'math') {
    if (MATH_ID_TOPIC_OVERRIDE[q.id]) return MATH_ID_TOPIC_OVERRIDE[q.id];
    if (validMathT.has(q.t)) return q.t;
    if (MATH_TOPIC_ALIAS[q.t]) return MATH_TOPIC_ALIAS[q.t];
    throw new Error('Unmapped math topic: ' + q.id + ' -> ' + q.t);
  } else {
    if (validLogicT.has(q.t)) return q.t;
    if (LOGIC_TOPIC_ALIAS[q.t]) return LOGIC_TOPIC_ALIAS[q.t];
    throw new Error('Unmapped logic topic: ' + q.id + ' -> ' + q.t);
  }
}

const CIRC_CHARS = '①②③④⑤⑥⑦⑧⑨';
function sanitizeRichText(str, isSol = false) {
  if (!str || typeof str !== 'string') return str;
  let s = str
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/g, '')
    .replace(/对应《考点清单》[^，。；]+[，,]\s*/g, '')
    .replace(/（本题也是《考点清单》[^）]+）/g, '');

  if (isSol) {
    s = s
      .replace(/<b>【核心思路】<\/b>/g, '<b>思路：</b>')
      .replace(/<b>【(?:逐步求解|核心求解|形式翻译|连锁击穿|两路合流秒杀)】<\/b>\s*(?:<br\s*\/?>)?/g, '')
      .replace(/<b>【题型定位】<\/b>[^<\n]*(?:<br\s*\/?>|\n)?/g, '')
      .replace(/(?:<br\s*\/?>|\n)*\s*<b>【结论】<\/b>[^<]*选\s*(?:<b>)?[A-E](?:<\/b>)?[。.！!]*\s*$/g, '');
  }

  // 1. 先用占位符保护 $$...$$ / $...$，再统一转换跨公式的 Markdown **粗体**
  const mathSlots = [];
  s = s.replace(/\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\])+\$/g, m => {
    const idx = mathSlots.length;
    mathSlots.push(m);
    return `@@M${idx}@@`;
  });
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');

  // 2. 正文保护非 HTML 标签的 '<'（严格要求合法闭合标签，防误伤 0<b 等不等式）
  const validTagRe = /^<\/?(?:b|i|em|strong|br|p|div|span|ol|ul|li|table|thead|tbody|tr|th|td|sup|sub|code|pre)(?:\s[^<>]*)?\/?>/i;
  s = s.replace(/</g, (m, offset, full) => {
    const rest = full.slice(offset);
    return validTagRe.test(rest) ? '<' : '&lt;';
  });
  // 修正正文重复中文标点（避开省略号）
  s = s.replace(/([，。；：])\1+/g, '$1');

  // 3. 还原公式片段：剥离误入公式内部的 HTML 标签，再转义 '<'/'>'
  s = s.replace(/@@M(\d+)@@/g, (_, i) => {
    return mathSlots[+i]
      .replace(/<\/?(?:b|i|em|strong|span)>/gi, '')
      .replace(/[①②③④⑤⑥⑦⑧⑨]/g, ch => '(' + (CIRC_CHARS.indexOf(ch) + 1) + ')')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  });

  return s.trim();
}

function cleanDeepItem(it) {
  const out = Object.assign({}, it);
  delete out.reflex;
  if (out.stem) out.stem = sanitizeRichText(out.stem, false);
  if (out.c1) out.c1 = sanitizeRichText(out.c1, false);
  if (out.c2) out.c2 = sanitizeRichText(out.c2, false);
  if (Array.isArray(out.opts)) out.opts = out.opts.map(o => sanitizeRichText(o, false));
  if (out.sol) out.sol = sanitizeRichText(out.sol, true);
  if (out.ironRule) out.ironRule = sanitizeRichText(out.ironRule, false);
  if (out.tracks && typeof out.tracks === 'object') {
    const tr = {};
    if (out.tracks.fast) tr.fast = sanitizeRichText(out.tracks.fast, false);
    if (out.tracks.std) tr.std = sanitizeRichText(out.tracks.std, false);
    if (out.tracks.stopLoss) tr.stopLoss = sanitizeRichText(out.tracks.stopLoss, false);
    out.tracks = tr;
  }
  if (out.blasts && typeof out.blasts === 'object') {
    const bl = {};
    for (const [k, v] of Object.entries(out.blasts)) {
      bl[k] = sanitizeRichText(v, false);
    }
    out.blasts = bl;
  }
  if (out.miniTest && typeof out.miniTest === 'object') {
    out.miniTest = {
      q: sanitizeRichText(out.miniTest.q, false),
      opts: (out.miniTest.opts || []).map(o => sanitizeRichText(o, false)),
      ans: out.miniTest.ans,
      explain: sanitizeRichText(out.miniTest.explain, false)
    };
  }
  if (out.svg === null) delete out.svg;
  if (out.svgCap === null) delete out.svgCap;
  if (out.svg) out.svg = out.svg.replace(/var\(--muted\)/g, 'var(--mute)');
  return out;
}

// 轻量叠加补丁（*_REAL_FAST_UPGRADE_*）：只覆盖 tracks.fast，
// 必须保留深度精解里已有的 std / stopLoss，不能整块替换 tracks。
function applyFastOverlay(subj, deepMap, obj, file) {
  const stat = fastStats[subj];
  stat.files.push(file);
  for (const [id, it] of Object.entries(obj.items)) {
    const inBank = subj === 'math' ? mathIds.has(id) : logicIds.has(id);
    if (!inBank) throw new Error(`${subj} fast-overlay id not in bank: ${file} ${id}`);
    const fast = it && it.tracks && typeof it.tracks.fast === 'string' ? it.tracks.fast : null;
    if (fast === null) throw new Error(`${subj} fast-overlay missing tracks.fast: ${file} ${id}`);
    const cur = deepMap[id];
    if (!cur) {
      // 该题原本没有深度精解：只落一条 fast，运行时 q.tracks 整体替换也不丢原有内容
      deepMap[id] = { tracks: { fast: sanitizeRichText(fast, false) } };
      stat.stubbed++;
      continue;
    }
    cur.tracks = cur.tracks || {};
    cur.tracks.fast = sanitizeRichText(fast, false);
    stat.upgraded++;
  }
}

// 纯增量 SVG 图像深化补丁（MATH_REAL_SVG_UPGRADE_*）：只覆盖 svg / svgCap，
// 不触碰原有 sol / tracks / blasts。
function applySvgOverlay(deepMap, obj, file) {
  svgStats.files.push(file);
  for (const [id, it] of Object.entries(obj.items)) {
    if (!mathIds.has(id)) throw new Error(`math svg-overlay id not in bank: ${file} ${id}`);
    if (!it || typeof it.svg !== 'string') throw new Error(`math svg-overlay missing svg: ${file} ${id}`);
    const svg = it.svg.replace(/var\(--muted\)/g, 'var(--mute)');
    const svgCap = typeof it.svgCap === 'string' ? sanitizeRichText(it.svgCap, false) : undefined;
    const cur = deepMap[id];
    if (!cur) {
      deepMap[id] = svgCap ? { svg, svgCap } : { svg };
      svgStats.stubbed++;
      continue;
    }
    cur.svg = svg;
    if (svgCap) cur.svgCap = svgCap;
    svgStats.upgraded++;
  }
}

const mathDeep = {};
const logicDeep = {};
const mathMocks = [];
const logicMocks = [];
// 轻量叠加补丁（仅覆盖 tracks.fast）统计：upgraded=并入已有深度精解，stubbed=该题原本没有深度精解
const fastStats = {
  math: { upgraded: 0, stubbed: 0, files: [] },
  logic: { upgraded: 0, stubbed: 0, files: [] }
};
const svgStats = { upgraded: 0, stubbed: 0, files: [] };
// 未被任何分支接管的补丁文件（防静默丢失）
const unknownKeys = [];
const wrBundle = {
  realItems: [],
  cases: null,
  fallacies: null,
  traps: null,
  templates: null
};

function fileList(dir) {
  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.js'))
    .sort((a, b) => {
      const na = parseInt(a, 10), nb = parseInt(b, 10);
      if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
      return a.localeCompare(b);
    });
}

const p05 = runJS(path.join(DIRS[0], '05-math-p0-sol-patch-63.js')).window.MATH_SOL_PATCH_P0;
if (p05 && p05.sols) {
  for (const [id, sol] of Object.entries(p05.sols)) {
    if (mathIds.has(id)) mathDeep[id] = { sol: sanitizeRichText(sol, true) };
  }
}

for (const dir of DIRS) {
  for (const f of fileList(dir)) {
    if (f === '05-math-p0-sol-patch-63.js') continue;
    const fp = path.join(dir, f);
    const ctx = runJS(fp, true);
    const key = Object.keys(ctx.window)[0] || Object.keys(ctx).find(k => !['window', 'self'].includes(k));
    const obj = ctx.window[key] || ctx[key];

    if (key.startsWith('MATH_DEEP_PATCH_') && obj.items) {
      for (const [id, it] of Object.entries(obj.items)) {
        if (!mathIds.has(id)) throw new Error('Math deep miss: ' + f + ' ' + id);
        mathDeep[id] = cleanDeepItem(it);
      }
    } else if (key.startsWith('LOGIC_DEEP_PATCH_') && obj.items) {
      for (const [id, it] of Object.entries(obj.items)) {
        if (!logicIds.has(id)) throw new Error('Logic deep miss: ' + f + ' ' + id);
        logicDeep[id] = cleanDeepItem(it);
      }
    } else if (key.startsWith('MATH_REAL_FAST_UPGRADE_') && obj.items) {
      applyFastOverlay('math', mathDeep, obj, f);
    } else if (key.startsWith('LOGIC_REAL_FAST_UPGRADE_') && obj.items) {
      applyFastOverlay('logic', logicDeep, obj, f);
    } else if (key.startsWith('MATH_REAL_SVG_UPGRADE_') && obj.items) {
      applySvgOverlay(mathDeep, obj, f);
    } else if (key.startsWith('MOCK_2027_MATH')) {
      const numMatch = f.match(/math(\d)?-/);
      const idx = numMatch && numMatch[1] ? +numMatch[1] : 1;
      const cn = ['一', '二', '三', '四', '五'][idx - 1] || String(idx);
      const qs = obj.qs.map(q => {
        const nq = cleanDeepItem(q);
        nq.t = fixTopic('math', nq);
        return nq;
      });
      const paper = {
        id: 'mk2027-' + idx,
        name: `2027 管综数学全威力预测(${cn})`,
        y: obj.paper.y || obj.paper.year || 2027,
        ids: obj.paper.ids || obj.paper.qids || qs.map(q => q.id),
        min: obj.paper.min || 60,
        mock: 1,
        predict: 1,
        order: idx
      };
      mathMocks.push({ order: idx, paper, qs });
    } else if (key.startsWith('MOCK_2027_LOGIC')) {
      const numMatch = f.match(/logic(\d)?-/);
      const idx = numMatch && numMatch[1] ? +numMatch[1] : 1;
      const cn = ['一', '二', '三', '四', '五'][idx - 1] || String(idx);
      const qs = obj.qs.map(q => {
        const nq = cleanDeepItem(q);
        nq.t = fixTopic('logic', nq);
        return nq;
      });
      const paper = {
        id: 'lk2027-' + idx,
        name: `2027 管综逻辑全威力预测(${cn})`,
        y: obj.paper.y || obj.paper.year || 2027,
        ids: obj.paper.ids || obj.paper.qids || qs.map(q => q.id),
        min: obj.paper.min || 55,
        mock: 1,
        predict: 1,
        order: idx
      };
      logicMocks.push({ order: idx, paper, qs });
    } else if (key === 'WR_PATCH_REAL_2011_2020') {
      wrBundle.realItems = obj.items || [];
    } else if (key === 'WR_PATCH_CASES') {
      wrBundle.cases = obj;
    } else if (key === 'WR_PATCH_LZ_FALLACIES') {
      wrBundle.fallacies = obj;
    } else if (key === 'WR_PATCH_LS_SHENTI_TRAPS') {
      wrBundle.traps = obj;
    } else if (key === 'WR_PATCH_LS_TEMPLATES') {
      wrBundle.templates = obj;
    } else {
      // 兜底告警：补丁文件的全局键名不在已知分支里，若直接忽略会导致内容静默丢失
      unknownKeys.push(f + ' → ' + key);
    }
  }
}

mathMocks.sort((a, b) => a.order - b.order);
logicMocks.sort((a, b) => a.order - b.order);

function verifyMocks(subj, mocks, baseIds, validT) {
  const seen = new Set(baseIds);
  const seenPaper = new Set();
  for (const m of mocks) {
    if (seenPaper.has(m.paper.id)) throw new Error(`Duplicate ${subj} paper id: ${m.paper.id}`);
    seenPaper.add(m.paper.id);
    if (m.paper.ids.length !== m.qs.length) throw new Error(`Count mismatch in ${m.paper.id}`);
    for (const q of m.qs) {
      if (seen.has(q.id)) throw new Error(`Duplicate ${subj} qid: ${q.id}`);
      seen.add(q.id);
      if (!validT.has(q.t)) throw new Error(`Invalid ${subj} topic after fix: ${q.id} -> ${q.t}`);
    }
  }
}
verifyMocks('math', mathMocks, mathIds, validMathT);
verifyMocks('logic', logicMocks, logicIds, validLogicT);

const existingWrIds = new Set(wBank.items.map(x => x.id));
wrBundle.realItems = wrBundle.realItems.filter(x => !existingWrIds.has(x.id));

fs.mkdirSync(OUT_DIR, { recursive: true });
const legacy05 = path.join(OUT_DIR, '05-math-p0-sol-patch-63.js');
if (fs.existsSync(legacy05)) fs.unlinkSync(legacy05);

// 剔除已废弃的 reflex 字段，减小传输与解析体积
for (const m of [mathDeep, logicDeep]) {
  for (const it of Object.values(m)) { if (it && 'reflex' in it) delete it.reflex; }
}

// 构建后自动质检
function auditBundle(label, deepMap) {
  let htmlInMath = 0, rawMd = 0, brokenHtml = 0, ctrlChars = 0, unbalancedDollar = 0, badSvg = 0;
  const checkStr = (s) => {
    if (typeof s !== 'string') return;
    if (/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/.test(s)) ctrlChars++;
    if (/\*\*[^*\n]+\*\*/.test(s)) rawMd++;
    if (/<[a-z]+[^>]*$/i.test(s)) brokenHtml++;
    if (((s.match(/(?<!\\)\$/g) || []).length) % 2 !== 0) unbalancedDollar++;
    const segs = s.split(/(\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\])+\$)/g);
    for (let i = 1; i < segs.length; i += 2) {
      if (/<\/?(?:b|i|em|strong|span|br)\b|&lt;\/?(?:b|i|em|strong|span|br)&gt;/i.test(segs[i])) htmlInMath++;
    }
  };
  for (const it of Object.values(deepMap)) {
    checkStr(it.sol); checkStr(it.ironRule);
    if (it.tracks) { checkStr(it.tracks.fast); checkStr(it.tracks.std); checkStr(it.tracks.stopLoss); }
    if (it.blasts) Object.values(it.blasts).forEach(checkStr);
    if (it.miniTest) { checkStr(it.miniTest.q); checkStr(it.miniTest.explain); (it.miniTest.opts || []).forEach(checkStr); }
    if (it.svg && (!it.svg.includes('<svg') || !it.svg.includes('</svg>') || !it.svg.includes('viewBox'))) badSvg++;
  }
  const total = htmlInMath + rawMd + brokenHtml + ctrlChars + unbalancedDollar + badSvg;
  console.log(`  audit ${label}:`, { htmlInMath, rawMd, brokenHtml, ctrlChars, unbalancedDollar, badSvg });
  if (total > 0) throw new Error(`Audit failed for ${label}: ${total} issues`);
}
auditBundle('math', mathDeep);
auditBundle('logic', logicDeep);

const mathOut = { v: VER, deep: mathDeep, mocks: mathMocks.map(({ paper, qs }) => ({ paper, qs })) };
const logicOut = { v: VER, deep: logicDeep, mocks: logicMocks.map(({ paper, qs }) => ({ paper, qs })) };
const wrOut = Object.assign({ v: VER }, wrBundle);

fs.writeFileSync(path.join(OUT_DIR, 'math-bundle.js'),
  `/* avanger · 数学深度精解(${Object.keys(mathDeep).length}题) + 2027全威力预测(${mathMocks.length}套${mathMocks.reduce((a, m) => a + m.qs.length, 0)}题) */\nwindow.AV_PATCH_MATH=` + JSON.stringify(mathOut) + ';\n');
fs.writeFileSync(path.join(OUT_DIR, 'logic-bundle.js'),
  `/* avanger · 逻辑深度精解(${Object.keys(logicDeep).length}题) + 2027全威力预测(${logicMocks.length}套${logicMocks.reduce((a, m) => a + m.qs.length, 0)}题) */\nwindow.AV_PATCH_LOGIC=` + JSON.stringify(logicOut) + ';\n');
fs.writeFileSync(path.join(OUT_DIR, 'writing-bundle.js'),
  `/* avanger · 写作增量包(2011-2020真题20篇 + 案例40 + 漏洞对比15 + 审题快测20 + 句式32) */\nwindow.AV_PATCH_WRITING=` + JSON.stringify(wrOut) + ';\n');

console.log('BUILT SUCCESSFULLY:');
console.log('  math-bundle.js:', Object.keys(mathDeep).length, 'deep,', mathMocks.length, 'mocks,', mathMocks.reduce((a, m) => a + m.qs.length, 0), 'mock qs,', Math.round(fs.statSync(path.join(OUT_DIR, 'math-bundle.js')).size / 1024) + 'KB');
console.log('  logic-bundle.js:', Object.keys(logicDeep).length, 'deep,', logicMocks.length, 'mocks,', logicMocks.reduce((a, m) => a + m.qs.length, 0), 'mock qs,', Math.round(fs.statSync(path.join(OUT_DIR, 'logic-bundle.js')).size / 1024) + 'KB');
console.log('  writing-bundle.js:', wrBundle.realItems.length, 'realItems,', wrBundle.cases.items.length, 'cases,', wrBundle.fallacies.items.length, 'fallacies,', wrBundle.traps.items.length, 'traps,', wrBundle.templates.groups.length, 'tpl groups,', Math.round(fs.statSync(path.join(OUT_DIR, 'writing-bundle.js')).size / 1024) + 'KB');
console.log('  fast-overlay math :', fastStats.math.upgraded, '并入已有深度精解,', fastStats.math.stubbed, '新建,来自', fastStats.math.files.join(', ') || '(无)');
console.log('  fast-overlay logic:', fastStats.logic.upgraded, '并入已有深度精解,', fastStats.logic.stubbed, '新建,来自', fastStats.logic.files.join(', ') || '(无)');
console.log('  svg-overlay  math :', svgStats.upgraded, '并入已有深度精解,', svgStats.stubbed, '新建,来自', svgStats.files.join(', ') || '(无)');
if (unknownKeys.length) {
  console.log('  ⚠ 以下补丁文件的全局键未被接管(内容未进包,请补分支):');
  unknownKeys.forEach(k => console.log('     - ' + k));
} else {
  console.log('  所有补丁文件均已被识别 ✓');
}
