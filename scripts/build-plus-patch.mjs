#!/usr/bin/env node
'use strict';
import fs from 'node:fs';
import path from 'node:path';

const BASE = '/Users/LZZ/Desktop/avanger';
const PLUS_ROOT = path.join(BASE, '_materials/04-补丁源/补丁包plus');
const OUT_PATH = path.join(BASE, 'patches/math-plus.js');

const modelsRaw = JSON.parse(fs.readFileSync(path.join(PLUS_ROOT, 'math/models-math.json'), 'utf8'));
const models = {};
for (const m of (modelsRaw.models || [])) {
  if (m && m.id) {
    models[m.id] = { name: m.name || '', rule: m.rule || '' };
  }
}

const items = {};
for (const dir of ['math', 'math-extra']) {
  const fullDir = path.join(PLUS_ROOT, dir);
  if (!fs.existsSync(fullDir)) continue;
  const files = fs.readdirSync(fullDir).filter(f => f.endsWith('-plus.json')).sort();
  for (const f of files) {
    const j = JSON.parse(fs.readFileSync(path.join(fullDir, f), 'utf8'));
    for (const it of (j.items || [])) {
      if (!it || it.status !== 'PASS' || !it.id || items[it.id]) continue;
      if (!it.blindspot || !it.breakthrough || !it.model) continue;
      items[it.id] = {
        tag: it.tag || '',
        modelId: it.modelId || '',
        blindspot: it.blindspot,
        breakthrough: it.breakthrough,
        model: it.model
      };
    }
  }
}

const count = Object.keys(items).length;
if (count < 300) throw new Error(`Expected >= 300 PASS items, got ${count}`);

const payload = JSON.stringify({ models, items });
if (/八哥|琦哥|胡凯|斯大林劈腿/i.test(payload)) {
  throw new Error('Teacher name or slang leak detected in math-plus payload');
}

fs.writeFileSync(
  OUT_PATH,
  `/* avanger · 补丁包 Plus（由 scripts/build-plus-patch.mjs 生成） */\nwindow.AV_MATH_PLUS=${payload};\n`,
  'utf8'
);

const kb = (fs.statSync(OUT_PATH).size / 1024).toFixed(1);
console.log(`Generated ${OUT_PATH} (${kb} KB, ${count} PASS items, ${Object.keys(models).length} models)`);
