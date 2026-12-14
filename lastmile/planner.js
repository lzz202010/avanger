'use strict';
// Only project the fields needed for ranking. Never write to the main app.
function readPrior(){
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
 const main=read('ult.v1'),english=read('e2.myans'),prior=new Map();
 for(const c of list){
  if(!c.choices)continue;
  if(c.sub==='e'){
   const [year,n]=c.id.split('-'),pick=english[year]?.[n];
   if(/^[ABCD]$/.test(pick))prior.set(c.id,{again:pick!==c.answer,reason:pick!==c.answer?'主站答错':'主站做过'});
   continue;
  }
  const old=main.cards?.[c.id];
  if(!old?.n)continue;
  const gap=old.kind==='gap'&&!old.rm&&old.st===0;
  const reason=gap?'主站错题':old.slow?'主站超时':old.due&&old.due<=Date.now()?'到期复习':'主站做过';
  prior.set(c.id,{again:gap,reason,at:old.last,sec:old.lastSec,slow:!!old.slow,due:old.due});
 }
 return prior;
}
let prior=readPrior();
const points=c=>!c.choices?0:c.sub==='m'?3:c.topic.startsWith('完形')?0.5:2;
const span=sec=>Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
const median=xs=>xs.sort((a,b)=>a-b)[Math.floor(xs.length/2)];
function planSession(focus,minutes){
 const samples=new Map(),weak=new Set(),now=Date.now();
 const cold=focus==='all'&&!prior.size&&!Object.keys(state.marks).length;
 const transfer=new Map();
 for(const round of state.history||[]){
  for(const x of round.results){
   const c=lookup.get(x.id);
   if(!c||!round.baseline?.some(b=>b.again&&b.id!==x.id&&lookup.get(b.id)?.topic===c.topic))continue;
   const stat=transfer.get(c.topic)||{n:0,ok:0};
   stat.n++;if(!x.again)stat.ok++;
   transfer.set(c.topic,stat);
  }
 }
 for(const c of list){
  const m=state.marks[c.id]||prior.get(c.id);
  if(m?.again)weak.add(c.topic);
  if(!m?.again&&m?.sec>=5&&m.sec<=c.mins*180){
   if(!samples.has(c.topic))samples.set(c.topic,[]);
   samples.get(c.topic).push(m.sec/(60*c.mins));
  }
 }
 const candidates=[];
 for(const c of list){
  if(focus!=='all'&&c.sub!==focus)continue;
  const local=state.marks[c.id],m=local||prior.get(c.id);
  const observations=samples.get(c.topic)||[];
  const pace=observations.length>=3?Math.max(.65,Math.min(1.6,median(observations))):1;
  const base=c.mins*60;
  const target=Math.round(base*pace);
  const measured=m?.sec>=5&&m.sec<=base*3;
  const cost=measured?Math.round((target+m.sec)/2):target;
  const slow=m?.slow||m?.sec>target*1.25;
  const due=m?.due&&m.due<=now;
  // Relative priorities, not a probability model or a predicted score.
  let weight=1,reason='首次检验';
  if(m?.again){
   reason=m.reason||'待复练';weight=3;
   if(local&&now-m.at<15*60000){weight=1.3;reason+=' · 刚练过'}
  }else if(m){
   if(slow){weight=1.6;reason='正确但超时'}
   else if(due){weight=1.4;reason='到期复习'}
   else{weight=.08;reason='已练过'}
  }else if(weak.has(c.topic)){weight=2.4;reason='同考点换题'}
  const pts=points(c);
  const track=transfer.get(c.topic);
  // Smooth sparse retests. A prior of 2 successes and 2 failures is neutral.
  const factor=track&&weak.has(c.topic)?1+(track.ok-track.n/2)/(track.n+4):1;
  const value=weight*(pts||c.mins)*factor;
  if(track&&weak.has(c.topic))reason+=' · 换题通过 '+track.ok+'/'+track.n;
  candidates.push({id:c.id,topic:c.topic,reason,pts,cost,target,value,measured,pace,sec:m?.sec});
 }
 // Keep a small frontier per topic. A second item is useful but has diminishing value.
 const groups=new Map();
 for(const x of candidates){
  if(!groups.has(x.topic))groups.set(x.topic,[]);
  groups.get(x.topic).push(x);
 }
 // With no history, sample different subjects once before optimizing the remainder.
 const seed=[];
 if(cold){
  const pool=candidates.filter(x=>x.pts||lookup.get(x.id).sub==='w');
  for(const sub of ['m','l','e','w']){
   const x=pool.filter(x=>lookup.get(x.id).sub===sub&&x.cost<=180)
    .sort((a,b)=>b.value/b.cost-a.value/a.cost||a.cost-b.cost)[0];
   if(x&&seed.reduce((s,y)=>s+y.cost,0)+x.cost<=minutes*60){
    seed.push({...x,reason:'初次校准'});groups.delete(x.topic);
   }
  }
 }
 const units=minutes*6-seed.reduce((n,x)=>n+Math.ceil(x.cost/10),0),dp=Array(units+1).fill(null);
 dp[0]={value:0,items:[]};
 for(const group of groups.values()){
  group.sort((a,b)=>b.value/b.cost-a.value/a.cost);
  const shortlist=group.slice(0,6);
  const fastest=group.reduce((a,b)=>a.cost<b.cost?a:b);
  if(!shortlist.includes(fastest))shortlist.push(fastest);
  const base=dp.slice();
  function consider(items,value){
   const size=items.reduce((sum,x)=>sum+Math.ceil(x.cost/10),0);
   for(let i=size;i<=units;i++){
    const prefix=base[i-size];
    if(!prefix)continue;
    const score=prefix.value+value;
    if(!dp[i]||score>dp[i].value)dp[i]={value:score,items:prefix.items.concat(items)};
   }
  }
  shortlist.forEach((a,i)=>{
   consider([a],a.value);
   for(const b of shortlist.slice(i+1))consider([a,b],a.value+.45*b.value);
  });
 }
 const best=dp.reduce((a,b)=>b&&b.value>a.value?b:a);
 const items=seed.concat(best.items).sort((a,b)=>b.value/b.cost-a.value/a.cost);
 if(!items.length&&candidates.length){
  const fallback=candidates.sort((a,b)=>a.cost-b.cost)[0];
  items.push({...fallback,cost:minutes*60,reason:'限时尝试'});
 }
 return {items,ids:items.map(x=>x.id),total:items.reduce((n,x)=>n+x.cost,0)};
}
function plannedRows(items){
 return items.map((x,i)=>{
  const c=lookup.get(x.id);
  return `<div class="row"><span class="num">${String(i+1).padStart(2,'0')}</span>
  <span class="rowtitle"><b>${escapeText(c.topic)}</b><small>${escapeText(c.from)} · ${escapeText(x.reason)}${x.measured?' · 上次 '+span(x.sec):''}</small></span>
  <span class="cost">${x.pts?x.pts+' 分':'自评'}<br><small>${span(x.cost)}</small></span></div>`;
 }).join('');
}
function yieldReport(r){
 const scored=r.results.filter(x=>lookup.has(x.id)&&points(lookup.get(x.id)));
 if(!scored.length)return '';
 const passed=scored.filter(x=>!x.again);
 const sum=xs=>xs.reduce((n,x)=>n+points(lookup.get(x.id)),0);
 const spent=scored.reduce((n,x)=>n+x.sec,0);
 const lost=scored.filter(x=>x.again).sort((a,b)=>b.sec-a.sec);
 return `<section class="compare"><b>独立答对 ${sum(passed)} / ${sum(scored)} 分${spent>=5?'　'+(sum(passed)*60/spent).toFixed(2)+' 分 / 分钟':''}</b>
 <small>客观题作答 ${span(spent)} · 不计阅读解析时间、提示题和拿不准的得分</small>
 ${lost.length?'<div>未拿稳的题用时 '+span(lost.reduce((n,x)=>n+x.sec,0))+'，其中最久的是'+escapeText(lookup.get(lost[0].id).from)+'（'+span(lost[0].sec)+'）。</div>':''}</section>`;
}

// Keep first attempts separate from repeat scores to avoid rewarding answer recall.
function timeAudit(){
 const seen=new Set(),groups=new Map();
 for(const round of [...(state.history||[])].reverse()){
  for(const x of round.results){
   const c=lookup.get(x.id);
   if(!c||!points(c)||seen.has(x.id))continue;
   seen.add(x.id);
   if(x.sec<1)continue;
   const g=groups.get(c.topic)||{n:0,earned:0,sec:0,lost:0};
   g.n++;g.sec+=x.sec;
   if(x.again)g.lost+=x.sec;
   else g.earned+=points(c);
   groups.set(c.topic,g);
  }
 }
 if(!groups.size)return '';
 return `<section class="audit"><h2>时间花在哪里</h2>
 <small>最近 30 轮，每题只取首次记录。按未独立通过的用时排序。</small>
 <table><thead><tr><th>考点</th><th>题数</th><th>分 / 分钟</th><th>未通过用时</th></tr></thead>
 <tbody>${[...groups].sort((a,b)=>b[1].lost-a[1].lost||b[1].sec-a[1].sec).map(([name,g])=>
 `<tr><td>${btn('drill',escapeText(name),'link',`data-value="${escapeText(name)}"`)}</td><td>${g.n}</td><td>${g.sec>=5?(g.earned*60/g.sec).toFixed(2):'—'}</td><td>${span(g.lost)}</td></tr>`).join('')}</tbody></table></section>`;
}
