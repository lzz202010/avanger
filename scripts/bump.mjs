'use strict';
import fs from 'node:fs';
import path from 'node:path';

const BASE = '/Users/LZZ/Desktop/avanger';
const tag = process.argv[2] || (() => {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return String(d.getFullYear()).slice(-2) + p(d.getMonth() + 1) + p(d.getDate()) + p(d.getHours());
})();

function bumpFile(rel, fn) {
  const fp = path.join(BASE, rel);
  const prev = fs.readFileSync(fp, 'utf8');
  const next = fn(prev);
  if (next !== prev) fs.writeFileSync(fp, next);
}

bumpFile('index.html', s =>
  s.replace(/\b(writing\.css|e2-native\.css|style\.css|files\.js|app\.js|data-math\.js)\?v=\d+/g, `$1?v=${tag}`)
);
bumpFile('files.js', s =>
  s.replace(/"(data-(?:math|logic|gk)\.js)\?v=\d+"/g, `"$1?v=${tag}"`)
    .replace(/"([vb])":"\d+"/g, `"$1":"${tag}"`)
);
bumpFile('app.js', s =>
  s.replace(/\b(patches\/math-bundle\.js|patches\/math-plus\.js|patches\/logic-bundle\.js|patches\/logic-plus\.js|patches\/writing-bundle\.js|patches\/writing-structured\.js|patches\/writing-1day\.js|patches\/writing-gold\.js|patches\/e2-slices\.js|patches\/e2-writing-1day\.js|e2-slice\.js|e2-native\.js|spark\.js|spark\.css|data-math-formulas\.js|logic-notes-index\.js|writing-data\.js|writing-method-data\.js|writing\.js)\?v=\d+/g, `$1?v=${tag}`)
    .replace(/const v = '\?v=\d+';/g, `const v = '?v=${tag}';`)
    .replace(/(patches\/(?:math|logic)-bundle\.js)\?v=\d+/g, `$1?v=${tag}`)
);
bumpFile('sw.js', s =>
  s.replace(/const CACHE = 'avanger-\d+';/, `const CACHE = 'avanger-${tag}';`)
    .replace(/\b(style\.css|files\.js|app\.js|spark\.css|spark\.js)\?v=\d+/g, `$1?v=${tag}`)
);
bumpFile('spark.js', s => s.replace(/\|\| '\d{8}';/g, `|| '${tag}';`));
bumpFile('version.json', s => {
  const obj = JSON.parse(s);
  obj.version = '1.5.0';
  obj.updated = new Date().toISOString();
  return JSON.stringify(obj, null, 2) + '\n';
});

console.log('Bumped cache tag to:', tag);
