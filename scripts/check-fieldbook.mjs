// Run from the repository root with node scripts/check-fieldbook.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const scope = vm.createContext({window:{}});
for (const file of ['focus.js', 'fieldbook-data.js', 'data-math.js', 'data-logic.js']) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), scope, {filename:file});
}
const {AV_FIELD_NOTES, AV_FIELD_PAIRS, UDATA, buildFieldIndex} = scope.window;
const lines = AV_FIELD_NOTES.trim().split('\n');
assert.equal(AV_FIELD_PAIRS.trim().split('\n').length, lines.length);
for (const line of lines) assert.equal(line.split('|').length, 11, line);
for (const subject of ['math','logic']) {
  const map = new Map();
  for (const q of UDATA[subject].qs) {
    if (!map.has(q.id) || (q.sol||'').length>(map.get(q.id).sol||'').length) map.set(q.id,q);
  }
  const {eligible,methods,owner,total} = buildFieldIndex(subject,[...map.values()]);
  assert.equal(owner.size,eligible.length);
  assert.equal(methods.reduce((sum,m)=>sum+m.items.length,0),eligible.length);
  for (const q of eligible) {
    assert.match(q.ans,/^[A-E]$/,q.id);
    assert(q.stem && q.sol,q.id);
    if (q.kind==='cond') assert(q.c1&&q.c2,q.id);
    else assert.equal(q.opts.length,5,q.id);
    if(q.fig) assert(fs.existsSync(q.fig),q.id);
  }
  for (const m of methods) {
    assert.equal(owner.get(m.rep.id),m,m.title);
    assert(m.pair!==m.rep && (m.adjacent||m.items.includes(m.pair)),m.title);
    assert(!m.rep.grp || m.rep.grp!==m.pair.grp,m.title);
    assert.match(m.truth,/^[01]$/);
    for (const t of [m.cue,m.step,m.proof,m.rule,m.claim,m.why,m.hint,m.bridge]) {
      assert(t,m.title);
      assert.equal(t.split('$').length%2,1,t);
    }
  }
  console.log(subject,methods.length,'methods,',eligible.length,'of',total,'questions');
}
