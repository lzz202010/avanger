#!/usr/bin/env node
'use strict';
import fs from 'node:fs';
import path from 'node:path';

const PACK = '/Volumes/存储1/99_蒸馏输出/avanger_接力包';
const OUT_DIR = '/Users/LZZ/Desktop/avanger/patches';

function clean(s) {
  return String(s == null ? '' : s)
    .replace(/[（(]\s*(?:视频批注|琦哥|八哥|胡凯)[^）)]*[）)]/g, '')
    .replace(/(?:视频抽帧中?琦哥?|视频抽帧标注|琦哥|八哥(?:老师|smile)?|胡凯(?:老师)?)/gi, '')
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

const expandWords = arr => arr.flatMap(x => String(x.word || x).toLowerCase().split(/\s*\/\s*/).map(s => s.trim()).filter(Boolean));

const e2Payload = {
  questions: e2Questions,
  attitudeBlacklist: expandWords(sig.question_types?.author_and_other_views?.attitude_blacklist_never_pick || []),
  attitudeWhitelist: expandWords(sig.question_types?.author_and_other_views?.attitude_high_hit_whitelist || []),
  posWords: (sig.question_types?.sentiment_polarity?.high_freq_positive || []).map(w => w.toLowerCase()),
  negWords: (sig.question_types?.sentiment_polarity?.high_freq_negative || []).map(w => w.toLowerCase()),
  clozeHighHits: (sprint.cloze_sprint_rules?.high_freq_hits || []).map(x => ({ word: x.word.toLowerCase(), stats: clean(x.stats) })),
  writing: {
    partAClassifier: wrTpl.part_a?.keyword_classifier || {},
    partATarget: wrTpl.part_a?.target_words || '110-130',
    topicFormulas: wrTpl.part_b?.topic_word_formulas || [],
    fallbackTopics: wrTpl.part_b?.fallback_topic_words || []
  }
};

const e2Out = path.join(OUT_DIR, 'e2-deep-upgrade.js');
fs.writeFileSync(e2Out, `window.E2_DEEP_UPGRADE = ${JSON.stringify(e2Payload)};\n`, 'utf8');

console.log(`Generated ${mathOut} (${(fs.statSync(mathOut).size / 1024).toFixed(1)} KB, ${Object.keys(mathDeep).length} math Qs, ${Object.values(mathDeep).filter(x => x.svg).length} SVGs)`);
console.log(`Generated ${e2Out} (${(fs.statSync(e2Out).size / 1024).toFixed(1)} KB, ${Object.keys(e2Questions).length} E2 gold Qs)`);
