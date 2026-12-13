#!/usr/bin/env node
'use strict';
/* 把 补丁包plus/writing/*.json 编译成 patches/writing-plus.js（window.AV_WR_PLUS）
   结构：{ v, macro, years:{ '2025': { meta, lz:{...}, ls:{...} } } }
   lz: 论证有效性（chains 含 pick 必写/弃用、cue、cut、expand、speedNote）
   ls: 论说文（model/boundary/argChains/mechanism/cases/migration2027）
   只读 JSON，不改 writing-data.js。 */
import fs from 'node:fs';
import path from 'node:path';

const BASE = '/Users/LZZ/Desktop/avanger';
const SRC = path.join(BASE, '_materials/04-补丁源/补丁包plus/writing');
const OUT = path.join(BASE, 'patches/writing-plus.js');

const years = {};
let nLz = 0, nLs = 0, nDrop = 0;

const files = fs.readdirSync(SRC).filter(f => /^writing-\d{4}-upgrade\.json$/.test(f)).sort();
if (files.length < 8) throw new Error(`写作补丁年份过少：${files.length}`);

for (const f of files) {
  const j = JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8'));
  const meta = j.meta || {};
  const y = Number(meta.year) || Number((f.match(/(\d{4})/) || [])[1]);
  if (!y) throw new Error(`${f}: 缺年份`);
  if (years[y]) throw new Error(`${f}: 年份重复`);
  if (!j.lz && !j.ls) continue;

  const pack = { meta: { scope: String(meta.scope || ''), macroTrend: meta.macroTrend || null } };

  if (j.lz) {
    const lz = j.lz;
    if (!lz.title || !Array.isArray(lz.chains)) throw new Error(`${f}: lz 结构不完整`);
    const chains = lz.chains.map(c => {
      const out = {
        id: String(c.id || ''),
        para: Number(c.para) || 0,
        anchor: String(c.anchor || ''),
        chain: String(c.chain || ''),
        pick: c.pick === '必写' ? '必写' : '弃用',
        cue: String(c.cue || '')
      };
      if (out.pick === '弃用') {
        out.dropReason = String(c.dropReason || '');
        nDrop++;
      } else {
        out.cut = String(c.cut || '');
        out.expand = String(c.expand || '');
        if (!out.cut) throw new Error(`${f}: ${c.id} 必写但缺 cut`);
      }
      if (c.flawId) out.flawId = String(c.flawId);
      return out;
    });
    pack.lz = {
      title: String(lz.title),
      thesis: String(lz.thesis || ''),
      chains,
      speedNote: String(lz.speedNote || '')
    };
    nLz++;
  }

  if (j.ls) {
    const ls = j.ls;
    if (!ls.title || !ls.model) throw new Error(`${f}: ls 结构不完整`);
    pack.ls = {
      title: String(ls.title),
      keywords: (ls.keywords || []).map(String),
      trap: String(ls.trap || ''),
      model: String(ls.model),
      boundary: String(ls.boundary || ''),
      argChains: (ls.argChains || []).map(a => ({
        metaId: String(a.metaId || ''),
        angle: String(a.angle || ''),
        chain: String(a.chain || '')
      })),
      mechanism: ls.mechanism ? { resistance: String(ls.mechanism.resistance || ''), solution: String(ls.mechanism.solution || '') } : null,
      migration2027: String(ls.migration2027 || ''),
      cases: (ls.cases || []).map(c => ({ side: String(c.side || ''), text: String(c.text || '') }))
    };
    nLs++;
  }

  years[y] = pack;
}

const macroRaw = JSON.parse(fs.readFileSync(path.join(SRC, 'writing-macro-index.json'), 'utf8'));
const cramPath = path.join(SRC, 'writing-cram-pack.json');
const cramRaw = fs.existsSync(cramPath) ? JSON.parse(fs.readFileSync(cramPath, 'utf8')) : null;
const payload = JSON.stringify({ v: 'writing-plus-2', cram: cramRaw, macro: macroRaw, years });
if (/八哥|琦哥|胡凯|斯大林劈腿/i.test(payload)) throw new Error('检测到讲师名泄漏，已中止');

fs.writeFileSync(
  OUT,
  `/* avanger · 管综写作补丁 Plus（由 scripts/build-writing-plus.mjs 生成，勿手改） */\nwindow.AV_WR_PLUS=${payload};\n`,
  'utf8'
);

const kb = (fs.statSync(OUT).size / 1024).toFixed(1);
console.log(`Generated ${OUT} (${kb} KB, ${Object.keys(years).length} 年 · 论证 ${nLz} 篇（弃用链 ${nDrop}）/ 论说 ${nLs} 篇, cram=${!!cramRaw})`);
