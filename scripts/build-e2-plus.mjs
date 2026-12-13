#!/usr/bin/env node
'use strict';
/* 把 补丁包plus/e2/*.json 编译成 patches/e2-plus.js（window.AV_E2_PLUS）
   结构：
   { v, meta, reading:{ '2025':{'2025-21':{loc,minBasis[],ignoreNoise,decision}} },
     cloze:{ '2025':{'2025-1':{type,cue,tip}} },
     dna:{ readingTrapDNA[], noiseWhitelist[], clozeTags[], optionBalance, optionRule, highFreqTraps[] },
     writing:{ meta, chunks[], byYear{}, negativeMockDemos, router, topHitChunks[] } }
   只读 JSON，不改 e2/data.js 与 e2/d/*.js。 */
import fs from 'node:fs';
import path from 'node:path';

const BASE = '/Users/LZZ/Desktop/avanger';
const SRC = path.join(BASE, '_materials/04-补丁源/补丁包plus/e2');
const OUT = path.join(BASE, 'patches/e2-plus.js');

const idx = JSON.parse(fs.readFileSync(path.join(SRC, 'index.json'), 'utf8'));
const readingYears = (idx.files && idx.files.reading) || [];
const clozeYears = (idx.files && idx.files.cloze) || [];
if (readingYears.length < 10 || clozeYears.length < 10) throw new Error('index.json 年份清单不完整');

const reading = {};
const cloze = {};
let rN = 0, cN = 0;

for (const f of readingYears) {
  const y = (f.match(/(\d{4})/) || [])[1];
  if (!y) throw new Error(`${f}: 缺年份`);
  const j = JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8'));
  const items = j.items || {};
  reading[y] = {};
  for (const id of Object.keys(items)) {
    const it = items[id];
    if (!/^\d{4}-\d{1,2}$/.test(id)) throw new Error(`${f}: 非法 id ${id}`);
    if (!it.minBasis || !it.minBasis.length) throw new Error(`${f}: ${id} 缺 minBasis`);
    if (!it.decision) throw new Error(`${f}: ${id} 缺 decision`);
    reading[y][id] = {
      loc: String(it.loc || ''),
      minBasis: it.minBasis.map(String),
      ignoreNoise: String(it.ignoreNoise || ''),
      decision: String(it.decision || '')
    };
    rN++;
  }
}

for (const f of clozeYears) {
  const y = (f.match(/(\d{4})/) || [])[1];
  if (!y) throw new Error(`${f}: 缺年份`);
  const j = JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8'));
  const items = j.items || {};
  cloze[y] = {};
  for (const id of Object.keys(items)) {
    const it = items[id];
    if (!/^\d{4}-\d{1,2}$/.test(id)) throw new Error(`${f}: 非法 id ${id}`);
    if (!it.cue || !it.tip) throw new Error(`${f}: ${id} 缺 cue/tip`);
    cloze[y][id] = {
      type: String(it.type || ''),
      cue: String(it.cue || ''),
      tip: String(it.tip || '')
    };
    cN++;
  }
}

if (rN < 190) throw new Error(`阅读条目过少：${rN}`);
if (cN < 190) throw new Error(`完形条目过少：${cN}`);

const dna = {
  readingTrapDNA: (idx.reading && idx.reading.trapDNA) || [],
  noiseWhitelist: (idx.reading && idx.reading.noiseWhitelist) || [],
  clozeTags: (idx.cloze && idx.cloze.canonicalTags) || [],
  optionBalance: (idx.cloze && idx.cloze.optionBalance) || null,
  optionRule: (idx.cloze && idx.cloze.optionBalanceRule) || '',
  highFreqTraps: (idx.cloze && idx.cloze.highFreqTraps) || []
};

const wc = JSON.parse(fs.readFileSync(path.join(SRC, idx.files.writing || 'writing-chunks.json'), 'utf8'));
const chunks = wc.chunks || [];
if (chunks.length < 16) throw new Error(`词块过少：${chunks.length}`);
for (const c of chunks) {
  if (!c.id || !c.en || !c.zh) throw new Error(`词块字段不全：${JSON.stringify(c).slice(0, 80)}`);
}

const writing = {
  meta: Object.assign({}, wc.meta || {}, {
    router: (idx.writing && idx.writing.router) || {},
    topHitChunks: (idx.writing && idx.writing.topHitChunks) || []
  }),
  chunks,
  byYear: wc.byYear || {},
  negativeMockDemos: wc.negativeMockDemos || {}
};

const payload = JSON.stringify({
  v: 'e2-plus-2',
  meta: { title: '英语二补丁 Plus', updatedAt: (idx.meta && idx.meta.updatedAt) || '', qa: (idx.meta && idx.meta.qaStatus) || '' },
  sprint30min: idx.sprint30min || null,
  reading, cloze, dna, writing
});

if (/八哥|琦哥|胡凯|斯大林劈腿/i.test(payload)) throw new Error('检测到讲师名泄漏，已中止');

fs.writeFileSync(
  OUT,
  `/* avanger · 英语二补丁 Plus（由 scripts/build-e2-plus.mjs 生成，勿手改） */\nwindow.AV_E2_PLUS=${payload};\n`,
  'utf8'
);

const kb = (fs.statSync(OUT).size / 1024).toFixed(1);
console.log(`Generated ${OUT} (${kb} KB, 阅读 ${rN} / 完形 ${cN} 题, 词块 ${chunks.length}, 反查 ${Object.keys(writing.byYear).length} 年)`);
