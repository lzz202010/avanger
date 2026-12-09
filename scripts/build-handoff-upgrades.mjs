#!/usr/bin/env node
'use strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const BASE = '/Users/LZZ/Desktop/avanger';
const PACK = '/Volumes/存储1/99_蒸馏输出/avanger_接力包';
const OUT_DIR = '/Users/LZZ/Desktop/avanger/patches';

function clean(s) {
  return String(s == null ? '' : s)
    .replace(/[（(]\s*(?:视频批注|琦哥|八哥|胡凯|按八哥|斯大林)[^）)]*[）)]/g, '')
    .replace(/(?:视频抽帧中?琦哥?|视频抽帧标注|琦哥|八哥(?:老师|smile|体系|原创|原文)?|胡凯(?:老师)?|斯大林劈腿\s*\(?\s*sdlpt\s*\)?|sdlpt)/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function normalizeSvg(svgStr) {
  return String(svgStr || '')
    .replace(/<\?xml[^>]*\?>/g, '')
    .replace(/width="[^"]*"/, 'width="100%"')
    .replace(/height="[^"]*"/, 'style="max-width:100%;height:auto;display:block;border-radius:10px"')
    .trim();
}

// 1. Build patches/math-fast-upgrade.js (18 verified 2020-2025 real-exam fast tracks + 6 SVG models)
const mathJson = JSON.parse(fs.readFileSync(path.join(PACK, '05_管综数学/math_fast_tracks_patch.json'), 'utf8'));
const mathGuess = JSON.parse(fs.readFileSync(path.join(PACK, '05_管综数学/hukai_math_guessing_rules.json'), 'utf8'));

const TAG_TO_QID = {
  '2025-1': 'zt2025-1',
  '2025-3': 'zt2025-3',
  '2025-4': 'zt2025-4',
  '2025-10': 'zt2025-10',
  '2025-15': 'zt2025-15',
  '2025-21': 'zt2025-21',
  '2025-22': 'zt2025-22',
  '2025-23': 'zt2025-23',
  '2024-1': 'zt2024-1',
  '2024-正三角形内切半圆': 'zt2024-11',
  '2024-绝对值圆与菱形': 'zt2024-23',
  '2023-1': 'zt2023-1',
  '2023-三项均值': 'zt2023-13',
  '2022-绝对值差': 'zt2022-17',
  '2021-正六边形叶瓣': 'zt2021-9',
  '2021-年龄等差': 'zt2021-2',
  '2020-绝对值菱形': 'zt2020-6'
};

const mathDeep = {};
for (const it of mathJson.items || []) {
  const qid = TAG_TO_QID[it.tag];
  if (!qid) continue;
  const entry = {
    fast: (it.fast_tracks || []).map(clean).join('<br>'),
    topic: clean(it.topic)
  };
  if (it.svg_ref) {
    const svgPath = path.join(PACK, '05_管综数学', it.svg_ref);
    if (fs.existsSync(svgPath)) {
      entry.svg = normalizeSvg(fs.readFileSync(svgPath, 'utf8'));
      entry.svgCap = clean(it.topic) + ' · 几何直观模型';
    }
  }
  mathDeep[qid] = entry;
}

// Add 2022-4 isosceles right triangle SVG model & 2023-16 pigeonhole formula
const svg2022_4 = path.join(PACK, '05_管综数学/svg_models/2022_等腰直角三角形曲边等面积.svg');
if (fs.existsSync(svg2022_4)) {
  mathDeep['zt2022-4'] = {
    fast: '<b>【等面积割补秒杀】</b>曲边图形中两块阴影等面积 ⇒ 同时补上中间公共空白扇形后，等腰直角三角形面积直接等于对应扇形面积，5 秒列等式出解。',
    svg: normalizeSvg(fs.readFileSync(svg2022_4, 'utf8')),
    svgCap: '等腰直角三角形曲边等面积割补模型'
  };
}
if (mathGuess.pigeonhole_formula) {
  mathDeep['zt2023-16'] = {
    fast: `<b>【抽屉原理公式】</b>${mathGuess.pigeonhole_formula.formula}（${mathGuess.pigeonhole_formula.remainder_case}）。<br>${clean(mathGuess.pigeonhole_formula.real_exam_case)}`
  };
}

const mathOut = path.join(OUT_DIR, 'math-fast-upgrade.js');
fs.writeFileSync(mathOut, `window.AV_MATH_FAST_UPGRADE = ${JSON.stringify({ deep: mathDeep, dsPatterns: (mathGuess.ds_fast_patterns || []).map(x => ({ name: clean(x.name), example: clean(x.example || x.rule) })) })};\n`, 'utf8');

// 2. Build patches/e2-deep-upgrade.js (2016 T4 Q36-Q40 gold standard + empirical reading/cloze/writing rules)
const e2Questions = {};
for (const n of [36, 37, 38, 39, 40]) {
  const f = path.join(PACK, `01_英语二阅读/2016-E2-T4-Q${n}.json`);
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  e2Questions[`2016-${n}`] = {
    mainClause: clean(d.main_clause),
    modifiers: (d.modifiers || []).map(clean),
    logic: clean(d.logic),
    options: (d.options || []).map(o => ({
      key: o.key,
      verdict: o.verdict,
      errorType: clean(o.error_type),
      why: clean(o.why)
    }))
  };
}

const sig = JSON.parse(fs.readFileSync(path.join(PACK, '01_英语二阅读/qg_reading_signals_rules.json'), 'utf8'));
const sprint = JSON.parse(fs.readFileSync(path.join(PACK, '01_英语二阅读/qg_sprint_cloze_newtype_rules.json'), 'utf8'));
const wrTpl = JSON.parse(fs.readFileSync(path.join(PACK, '02_英语二写作/english_writing_templates.json'), 'utf8'));
const wrExt = JSON.parse(fs.readFileSync(path.join(PACK, '02_英语二写作/bage_e2_writing_templates.json'), 'utf8'));

// 2A. Parse 2025 English II T1-T4 option-structure principles (相似/相反/交叉)
const optPrinciples = {};
{
  const md = fs.readFileSync(path.join(PACK, '01_英语二阅读/琦哥正课与词表全量/琦哥_正课直播讲义全量提取.md'), 'utf8');
  const startIdx = md.lastIndexOf('2025 英语二T1');
  if (startIdx >= 0) {
    const endIdx = md.indexOf('\n---', startIdx);
    const block = md.slice(startIdx, endIdx > startIdx ? endIdx : startIdx + 7000);
    const qMatches = [...block.matchAll(/(?:^|\n)(2[1-9]|3[0-9]|40)\.\s*/g)];
    for (let i = 0; i < qMatches.length; i++) {
      const qn = parseInt(qMatches[i][1], 10);
      const segStart = qMatches[i].index + qMatches[i][0].length;
      const segEnd = i + 1 < qMatches.length ? qMatches[i + 1].index : block.length;
      const seg = block.slice(segStart, segEnd);
      const pIdx = seg.indexOf('【');
      if (pIdx < 0) continue;
      const rawRules = seg.slice(pIdx)
        .replace(/2025\s*英语二T\d+[\s\S]*$/m, '')
        .split('\n')
        .map(l => clean(l).replace(/-.-！?/g, '').trim())
        .filter(Boolean);
      const parts = [];
      let curHead = '';
      let curBody = [];
      for (const line of rawRules) {
        if (/^【[^】]+】/.test(line)) {
          if (curHead) parts.push(curBody.length ? `${curHead} ${curBody.join('；')}` : curHead);
          curHead = line;
          curBody = [];
        } else {
          curBody.push(line);
        }
      }
      if (curHead) parts.push(curBody.length ? `${curHead} ${curBody.join('；')}` : curHead);
      if (parts.length) optPrinciples[`2025-${qn}`] = parts.join(' ｜ ');
    }
  }
}

// 2B. Parse English II signal-word -> passage-locator pairs (2017-2025)
const sigPairs = {};
{
  const sigMd = fs.readFileSync(path.join(PACK, '01_英语二阅读/琦哥正课与词表全量/琦哥_全部信号词与同义替换表.md'), 'utf8');
  const lines = sigMd.split('\n');
  let inE2 = false;
  let pendingKey = null;
  let pendingStem = [];
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (/^##\s/.test(raw) || /^题型\s*\|/.test(raw) || /^科目\s*\|/.test(raw)) {
      inE2 = false;
      pendingKey = null;
      pendingStem = [];
      continue;
    }
    if (/^英二\s*\|/.test(raw)) {
      inE2 = true;
      const cols = raw.split('|').map(x => clean(x));
      const m = (cols[1] || '').match(/(20\d{2})\s*Q(\d{1,2})/i);
      if (m && cols[2] && cols[3]) {
        const key = `${m[1]}-${parseInt(m[2], 10)}`;
        if (!sigPairs[key]) sigPairs[key] = { stem: cols[2], loc: cols[3] };
      }
      continue;
    }
    if (!inE2 || !raw) continue;
    if (raw.includes('|')) {
      const cols = raw.split('|').map(x => clean(x));
      const m = (cols[0] || '').match(/^(20\d{2})\s*Q(\d{1,2})$/i);
      if (m) {
        const key = `${m[1]}-${parseInt(m[2], 10)}`;
        if (cols.length >= 3 && cols[2]) {
          if (!sigPairs[key]) sigPairs[key] = { stem: cols[1], loc: cols[2] };
          pendingKey = null;
          pendingStem = [];
        } else {
          pendingKey = key;
          pendingStem = [cols[1]].filter(Boolean);
        }
      } else if (pendingKey && cols.length >= 2) {
        pendingStem.push(cols[0]);
        if (!sigPairs[pendingKey]) {
          sigPairs[pendingKey] = { stem: clean(pendingStem.join(' ')), loc: cols[1] };
        }
        pendingKey = null;
        pendingStem = [];
      }
    } else if (pendingKey) {
      pendingStem.push(clean(raw));
    }
  }
}

// 2C. Collect all 32 real-exam writing prompts (2025->2010) with real chart images + matched WR2 sample keys
const realExams = [];
{
  const wCtx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(BASE, 'e2/writing-data.js'), 'utf8'), wCtx);
  const samples = (wCtx.window.WR2 && wCtx.window.WR2.samples) || {};
  const sampleMap = {};
  for (const [k, v] of Object.entries(samples)) {
    const title = String((v && v.title) || '');
    const ym = title.match(/(20\d{2})\s*真题/);
    if (!ym) continue;
    const yr = parseInt(ym[1], 10);
    const isSmall = k.startsWith('l-');
    const slot = `${yr}-${isSmall ? 47 : 48}`;
    if (!sampleMap[slot]) sampleMap[slot] = k;
  }

  for (let y = 2025; y >= 2010; y--) {
    const dCtx = { window: {} };
    vm.runInNewContext(fs.readFileSync(path.join(BASE, `e2/d/${y}.js`), 'utf8'), dCtx);
    const units = (dCtx.window.E2DATA && dCtx.window.E2DATA[y] && dCtx.window.E2DATA[y].units) || [];
    const wrUnits = units.filter(u => u.sec === 'writing');
    // Put big essay (48) before small essay (47) or keep 47/48 order cleanly: big first for quick chart view
    wrUnits.sort((a, b) => {
      const na = /48/.test(a.id) ? 48 : 47;
      const nb = /48/.test(b.id) ? 48 : 47;
      return nb - na;
    });
    for (const u of wrUnits) {
      const n = /48/.test(u.id) ? 48 : 47;
      const kind = n === 48 ? 'big' : 'small';
      const figs = (u.figs || []).map(f => 'e2/' + String(f).replace(/^e2\//, ''));
      const sk = sampleMap[`${y}-${n}`] || '';
      const rawSampleTitle = sk && samples[sk] && samples[sk].title ? clean(samples[sk].title).replace(/^20\d{2}\s*真题\s*[·・]\s*/, '') : '';
      realExams.push({
        id: u.id,
        y,
        n,
        kind,
        label: rawSampleTitle ? `${y} 真题 · ${n === 48 ? '大作文' : '小作文'} · ${rawSampleTitle}` : `${y} 真题 · ${n === 48 ? '大作文' : '小作文'}`,
        dir: String(u.dir || '').trim(),
        figs,
        sampleKey: sk
      });
    }
  }
}

// 2D. Universal writing toolkit (strictly sanitized, zero teacher names / slang)
const writingToolkit = {
  xyzReasons: (wrExt.large_essay?.universal_xyz_bank_zgrjzg || []).map(x => ({
    zh: clean(x.zh),
    en: clean(x.en)
  })),
  harvardPersonal: clean(wrExt.large_essay?.para3_harvard_personal || ''),
  harvardNational: clean(wrExt.large_essay?.para3_harvard_national || ''),
  predictionAlt: clean(wrExt.large_essay?.para3_prediction_alt || ''),
  socialVocab: wrExt.large_essay?.social_topic_vocab || {},
  apology3: (wrExt.small_essay?.apology_3_steps || []).map(clean),
  merits3: (wrExt.small_essay?.recommendation_3_merits || []).map(clean),
  minutesRule: '严禁写 Dear...，靠左顶格依次写 Subject / Date / Location / Present / The minutes are as follows:',
  minutesFields: (wrExt.small_essay?.minutes_format_sdlpt?.fields || []).map(clean)
};

const expandWords = arr => arr.flatMap(x => String(x.word || x).toLowerCase().split(/\s*\/\s*/).map(s => s.trim()).filter(Boolean));

const e2Payload = {
  questions: e2Questions,
  optPrinciples,
  sigPairs,
  attitudeBlacklist: expandWords(sig.question_types?.author_and_other_views?.attitude_blacklist_never_pick || []),
  attitudeWhitelist: expandWords(sig.question_types?.author_and_other_views?.attitude_high_hit_whitelist || []),
  posWords: (sig.question_types?.sentiment_polarity?.high_freq_positive || []).map(w => w.toLowerCase()),
  negWords: (sig.question_types?.sentiment_polarity?.high_freq_negative || []).map(w => w.toLowerCase()),
  clozeHighHits: (sprint.cloze_sprint_rules?.high_freq_hits || []).map(x => ({ word: x.word.toLowerCase(), stats: clean(x.stats) })),
  writing: {
    partAClassifier: wrTpl.part_a?.keyword_classifier || {},
    partATarget: wrTpl.part_a?.target_words || '110-130',
    topicFormulas: wrTpl.part_b?.topic_word_formulas || [],
    fallbackTopics: wrTpl.part_b?.fallback_topic_words || [],
    realExams,
    toolkit: writingToolkit
  }
};

const e2Out = path.join(OUT_DIR, 'e2-deep-upgrade.js');
fs.writeFileSync(e2Out, `window.E2_DEEP_UPGRADE = ${JSON.stringify(e2Payload)};\n`, 'utf8');

console.log(`Generated ${mathOut} (${(fs.statSync(mathOut).size / 1024).toFixed(1)} KB, ${Object.keys(mathDeep).length} math Qs, ${Object.values(mathDeep).filter(x => x.svg).length} SVGs)`);
console.log(`Generated ${e2Out} (${(fs.statSync(e2Out).size / 1024).toFixed(1)} KB, ${Object.keys(e2Questions).length} E2 gold Qs, ${Object.keys(optPrinciples).length} optPrinciples, ${Object.keys(sigPairs).length} sigPairs, ${realExams.length} realExams)`);
