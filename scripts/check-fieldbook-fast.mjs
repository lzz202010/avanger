// Run from the repository root. Validate mappings against the same records that the site loads.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx=vm.createContext({window:{}});
for(const name of ['focus','fieldbook-data','fieldbook-fast','fieldbook-math','fieldbook-logic','data-math','data-logic']){
  vm.runInContext(fs.readFileSync(name+'.js','utf8'),ctx,{filename:name+'.js'});
}
const {FieldFast:{cards,rules,chains,related},UDATA,buildFieldIndex}=ctx.window;
const used=new Set(),methods=new Set();
for(const key of ['math','logic']){
  const items=new Map();
  for(const q of UDATA[key].qs){
    if(!items.has(q.id)||(q.sol||'').length>(items.get(q.id).sol||'').length)items.set(q.id,q);
  }
  const book=buildFieldIndex(key,[...items.values()]);
  const stats={};
  const bridges=key==='math'?ctx.window.FieldMathBridge:ctx.window.FieldLogicBridge;
  const why=key==='math'?ctx.window.FieldMathWhy:ctx.window.FieldLogicWhy;
  for(const m of book.methods){
    const id=m.rep.id;
    const r=rules[id];
    assert(why[id]?.length===2 && why[id].every(Boolean),id+' 缺方法推导');
    assert(r?.signal&&r?.move&&r?.limit,id);
    methods.add(id);
  }
  for(const q of book.eligible){
    assert(rules[book.owner.get(q.id).rep.id],q.id);
    const ids=related(key,book,q,()=>false).map(r=>r.x.id);
    assert(ids.length && ids.every(id=>id!==q.id && book.owner.has(id)),q.id);
    assert.equal(ids.length,new Set(ids).size);
    const card=cards[q.id];
    if(!card)continue;
    assert(bridges[q.id]?.length===2 && bridges[q.id].every(Boolean),q.id+' 缺快解推导');
    assert(card.title&&card.hint,q.id);
    assert(['蒙猜','排除','速解'].includes(card.kind));
    if(!['zt2025-12','j2022-43'].includes(q.id))assert(card.move&&card.check,q.id);
    stats[card.kind]=(stats[card.kind]||0)+1;
    used.add(q.id);
  }
  console.log(key,stats,book.methods.length,'methods',book.eligible.length,'questions');
}
assert.equal(used.size,Object.keys(cards).length);
assert.equal(methods.size,Object.keys(rules).length);
for(const chain of chains){
  assert.equal(new Set(chain).size,chain.length);
  for(const id of chain)assert(used.has(id)&&id.startsWith('zt')===chain[0].startsWith('zt'),id);
}
console.log(used.size,'cards',chains.length,'chains',Object.values(cards).filter(c=>c.source).length,'lesson references');
