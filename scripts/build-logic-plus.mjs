#!/usr/bin/env node
'use strict';
/* 把 _materials/04-补丁源/补丁包plus/logic/*.json 编译成 patches/logic-plus.js（window.AV_LOGIC_PLUS）
   结构：{ v, years:{ '2026': {scope, overview:[...] } }, items:{ 'g2026-26': {pattern, sym, point, intuition, trap} } }
   只读 JSON，不改 data-logic.js。 */
import fs from 'node:fs';
import path from 'node:path';

const BASE = '/Users/LZZ/Desktop/avanger';
const SRC_DIR = path.join(BASE, '_materials/04-补丁源/补丁包plus/logic');
const OUT_PATH = path.join(BASE, 'patches/logic-plus.js');

const years = {};
const items = {};
let order = 0;
const seen = new Set();

const files = fs.readdirSync(SRC_DIR).filter(f => /^logic-\d{4}-upgrade\.json$/.test(f)).sort();
if (!files.length) throw new Error('未找到 logic-*-upgrade.json');

for (const f of files) {
  const j = JSON.parse(fs.readFileSync(path.join(SRC_DIR, f), 'utf8'));
  const meta = j.meta || {};
  const year = Number(meta.year) || Number((f.match(/(\d{4})/) || [])[1]) || 0;
  if (!year) throw new Error(`${f}: 缺少年份`);
  if (years[year]) throw new Error(`${f}: 年份 ${year} 重复`);
  years[year] = {
    scope: String(meta.scope || ''),
    overview: Array.isArray(meta.macroOverview) ? meta.macroOverview.map(String).filter(Boolean) : []
  };
  for (const it of (j.items || [])) {
    if (!it || !it.id) continue;
    if (seen.has(it.id)) throw new Error(`${f}: 题目 id 重复 ${it.id}`);
    if (!/^g\d{4}-\d+$/.test(it.id)) throw new Error(`${f}: 非法 id ${it.id}`);
    const pattern = String(it.pattern || '').trim();
    const sym = (it.sym || []).map(x => String(x || '').trim()).filter(Boolean);
    const point = (it.point || []).map(x => String(x || '').trim()).filter(Boolean);
    const intuition = String(it.intuition || '').trim();
    const trap = String(it.trap || '').trim();
    if (!pattern || !sym.length || !point.length || !intuition) {
      throw new Error(`${f}: ${it.id} 四字段不全（pattern/sym/point/intuition 必填）`);
    }
    // ans 仅用于交叉校验，不进补丁包
    items[it.id] = { y: year, pattern, sym, point, intuition, trap, o: order++ };
  }
}

const count = Object.keys(items).length;
if (count < 250) throw new Error(`PASS 条目过少：${count}（预期 ≥ 250）`);

const payload = JSON.stringify({ v: 'logic-plus-' + Math.max(...Object.keys(years).map(Number)), years, items });
if (/八哥|琦哥|胡凯|斯大林劈腿/i.test(payload)) {
  throw new Error('检测到讲师名/黑话泄漏，已中止');
}

fs.writeFileSync(
  OUT_PATH,
  `/* avanger · 逻辑补丁包 Plus（由 scripts/build-logic-plus.mjs 生成，勿手改） */\nwindow.AV_LOGIC_PLUS=${payload};\n`,
  'utf8'
);

const kb = (fs.statSync(OUT_PATH).size / 1024).toFixed(1);
const yr = Object.keys(years).sort().join(',');
console.log(`Generated ${OUT_PATH} (${kb} KB, ${count} 题, 年份 ${yr})`);
