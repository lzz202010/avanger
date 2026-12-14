// Generate an independent, offline question bank from repository sources.
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {writing} from './lastmile-writing.mjs';
const load=createRequire(import.meta.url);
globalThis.window={};
for(const file of ['writing-data','data-math','data-logic','patches/math-plus','patches/logic-plus','patches/e2-plus','lastmile/deck'])load('../'+file+'.js');
const katex=load('../vendor/katex/katex.min.js');
const {UDATA,AV_LOGIC_PLUS,AV_E2_PLUS,DECK}=window;
const used=new Set(DECK.map(c=>c.id)), cards=[], topics={}, formulas={};
const plain=s=>s.replace(/<br\s*\/?>/gi,'\n').replace(/<\/?b>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').trim();
const cond=['仅条件①充分','仅条件②充分','两者联合充分，单独均不充分','两个条件各自充分','两者联合仍不充分'];
function add(c){
 if(used.has(c.id)||!c.choices.every(Boolean)||!c.choices['ABCDE'.indexOf(c.answer)]||!c.why)return;
 const conclusion=c.why.match(/选\s*([A-E])[。.]?$/);
 if(conclusion&&conclusion[1]!==c.answer)return;
 const body=[c.ask,...c.choices,c.why,c.hint,c.trap].join('\n');
 if(/<\/?[a-z]+[ >]|如图|下图|下表|见图|待补|待核|缺图|秒杀|上题条件|原题有误|�/i.test(body))return;
 if(c.sub==='m'){
   if((body.match(/\$/g)||[]).length%2)return;
   try{
     for(const [,expr] of body.matchAll(/\$([^$]+)\$/g)){
       formulas[expr]=katex.renderToString(expr,{output:'mathml',strict:'ignore'}).replace(/<annotation[^>]*>.*?<\/annotation>/g,'');
     }
   }catch{return}
 }
 used.add(c.id);cards.push(c);
}
for(const [key,d] of Object.entries(UDATA)){
 const sub=key[0];
 const variants=new Map();
 for(const q of d.qs){
  if(!variants.has(q.id))variants.set(q.id,new Set());
  if(q.opts&&q.ans)variants.get(q.id).add(q.opts['ABCDE'.indexOf(q.ans)]?.replace(/[\s，。、“”‘’！？；：,.]/g,''));
 }
 for(const q of d.qs){
  if(variants.get(q.id).size>1)continue;
  if(!q.real||q.skip||q.fig||q.y<2020||! /^(zt|g)20\d\d-\d+$/.test(q.id))continue;
  const topic=d.topics.find(t=>t.id===q.t)?.name;
  if(!topic)continue;
  topics[q.id]=topic;
  const condition=q.kind==='cond';
  const opts=condition?cond:q.opts;
  if(opts?.length!==5||!q.stem||!q.ans||used.has(q.id))continue;
  const ask=plain(q.stem)+(condition?'\n① '+plain(q.c1)+'\n② '+plain(q.c2):'');
  const c={id:q.id,sub,topic,from:q.src,ask,choices:opts.map(plain),answer:q.ans,mins:q.lv>=4?3:2};
  if(sub==='l'){
   const p=AV_LOGIC_PLUS.items[q.id];
   if(!p?.point?.length||!p.sym?.length||ask.length<35)continue;
   add({...c,title:p.pattern,hint:p.sym[0],why:p.point.join('\n'),trap:p.trap||p.intuition});
  }else{
   const why=plain(q.sol||'');
   if(why.length<35)continue;
   const hint=why.match(/突破口[：: ]*([^\n]+)/)?.[1]|| (condition?'先分别检验①和②。要否定充分性，找一个符合条件却不满足结论的例子。':null);
   const blindspot=window.AV_MATH_PLUS.items[q.id]?.blindspot;
   const trap=blindspot&&!/秒杀|秒选|小白|傻|一眼|无脑|碾压|血泪|送分/.test(blindspot)?blindspot:null;
   add({...c,title:q.tag||topic,why,trap,hint:hint&&!/选[ A-E]|答案/.test(hint)?hint:null});
  }
 }
}
for(let y=2025;y>=2016;y--){
 load('../e2/d/'+y+'.js');
 const d=window.E2DATA[y];
 const cloze=d.units.find(u=>u.sec==='cloze');
 for(const q of cloze.qs){
  const id=y+'-'+q.n,answer=d.answers[q.n],p=AV_E2_PLUS.cloze[y]?.[id];
  if(!p||!q.note||q.note.a!==answer||p.type==='常识词义'||!q.note.w||q.opts.length!==4)continue;
  const token='['+q.n+']';
  const paragraphs=cloze.passage.map(t=>t.replace(/<u class="gap">(\d+)<\/u>/g,(_,n)=>{
   if(+n===q.n)return token;
   const other=cloze.qs.find(x=>x.n===+n);
   return other.opts['ABCD'.indexOf(d.answers[n])].replace(/^[A-D]\.\s*/,'');
  }));
  const i=paragraphs.findIndex(t=>t.includes(token));
  if(i<0)continue;
  const text=paragraphs.slice(Math.max(0,i-1),i+2).join('\n\n');
  const evidence=paragraphs[i].split(/(?<=[.!?])\s+/).find(t=>t.includes(token));
  const decision=p.tip.replace(/直接锁定|锁定/g,'选');
  const pick=decision.match(/选\s*([ABCD])\s*[（(]/);
  if((pick&&pick[1]!==answer)||evidence.length<15)continue;
  add({id,topic:'完形 · '+p.type,sub:'e',title:'完形填空 · 第 '+q.n+' 空',mins:1,from:y+' 完形 · 第 '+q.n+' 题',
   ask:'选择最适合填入 '+token+' 的词或短语。其他空已按答案补全。',text,evidence,answer,
   choices:q.opts.map(s=>s.replace(/^[A-D]\.\s*/,'')),why:decision,errors:q.note.w});
 }
 for(const u of d.units.filter(u=>u.sec==='reading')){
  const text=u.passage.join('\n\n');
  for(const q of u.qs){
   const id=y+'-'+q.n,p=AV_E2_PLUS.reading[y]?.[id],answer=d.answers[q.n];
   if(!p||!q.note||q.note.a!==answer||q.opts.length!==4)continue;
   const quotes=p.minBasis.map(x=>x.split('（')[0].trim());
   if(!quotes.length||!quotes.every(x=>x.length>=12&&text.includes(x)))continue;
   const topic=/infer|imply|suggest|learn/i.test(q.stem)?'阅读 · 推断':/title|mainly|main idea/i.test(q.stem)?'阅读 · 主旨':/mean|closest|refer/i.test(q.stem)?'阅读 · 词义':'阅读 · 细节';
   add({id,topic,sub:'e',mins:3,title:topic,from:y+' 阅读 · 第 '+q.n+' 题',ask:q.stem,text,
    evidence:quotes[0],quotes,answer,choices:q.opts.map(s=>s.replace(/^[A-D]\.\s*/,'')),hint:'定位 '+p.loc,
    why:p.decision.replace(/直接锁定|锁定/g,'选'),errors:q.note.w});
  }
 }
}
cards.sort((a,b)=>b.from.slice(0,4).localeCompare(a.from.slice(0,4)));
cards.push(...writing(window.WR.items));
for(const d of Object.values(UDATA)){
 for(const q of d.qs){
  if(!topics[q.id]&&DECK.some(c=>c.id===q.id))topics[q.id]=d.topics.find(t=>t.id===q.t)?.name;
 }
}
const data={cards,topics,formulas};
writeFileSync(new URL('../lastmile/bank.js',import.meta.url),'// Generated by scripts/build-lastmile.mjs\nwindow.BANK='+JSON.stringify(data)+';\n');
console.log('Added',Object.fromEntries(['m','l','e','w'].map(s=>[s,cards.filter(c=>c.sub===s).length])));
