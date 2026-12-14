'use strict';
const {cards,topics,formulas}=window.BANK;
const list=[...window.DECK,...cards];
for(const c of list){
 c.year=c.from.match(/^\d{4}/)?.[0]||'自拟';
 c.topic=c.topic||topics[c.id]||(/论效/.test(c.from)?'论证有效性分析':/论说/.test(c.from)?'论说文':/英译汉/.test(c.from)?'翻译':/阅读/.test(c.from)?'阅读 · 细节':/图表/.test(c.from)?'图表作文':'应用文');
}
const unique=xs=>[...new Set(xs)];
const format=(s,c)=>c.sub==='m'?escapeText(s).replace(/\$([^$]+)\$/g,(raw,expr)=>{
 const original=expr.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
 return Object.hasOwn(formulas,original)?formulas[original]:raw;
}):escapeText(s);
function article(c,graded){
 let body=escapeText(c.text);
 if(c.sub==='w')return '<p class="material">'+body+'</p>';
 if(graded)for(const quote of c.quotes||[c.evidence])body=body.replace(escapeText(quote),match=>'<mark>'+match+'</mark>');
 if(c.topic.startsWith('完形'))body=body.replace(/\[\d+\]/,gap=>'<strong>'+gap+'</strong>');
 return '<p class="source">'+body+'</p>';
}
function distribution(items){
 const groups=new Map();
 for(const c of items){
  if(!groups.has(c.topic))groups.set(c.topic,[]);
  groups.get(c.topic).push(c);
 }
 return [...groups].map(([topic,group])=>({topic,group,weak:group.filter(missed).length}))
  .sort((a,b)=>b.weak-a.weak||b.group.length-a.group.length);
}
function dashboard(){
 const attempts=list.filter(c=>markOf(c));
 const weak=distribution(attempts).filter(g=>g.weak).slice(0,3);
 return `<section class="dashboard"><div class="line"><h2>四科进度</h2><small>已通过 ${list.filter(done).length} / ${list.length}</small></div>
 <div class="subjects">${['m','l','e','w'].map(sub=>{
  const group=list.filter(c=>c.sub===sub),pass=group.filter(done).length;
  return btn('subject',`<b>${labels[sub]} ↗</b><progress max="${group.length}" value="${pass}"></progress><small>${pass} / ${group.length}　待练 ${group.filter(missed).length}</small>`,'subject',`data-value="${sub}"`);
 }).join('')}</div>
 ${weak.length?'<h2>优先复练</h2>'+weak.map(g=>btn('weak',escapeText(g.topic)+' · '+g.weak+' 题 →','line link',`data-value="${escapeText(g.topic)}"`)).join(''):''}</section>`;
}
let year='',topic='',status='',pageSize=15;
function resetFilters(){year=topic=status='';pageSize=15}
function matching(){
 return list.filter(c=>(view!=='review'||missed(c))&&(filter==='all'||c.sub===filter)&&(!year||year===c.year)&&(!topic||topic===c.topic)&&
 (!status|| (status==='未练'?!markOf(c):status==='已通过'?done(c):markOf(c)?.reason===status)));
}
function selector(name,label,values,current){
 return `<select aria-label="${label}" data-select="${name}"><option value="">${label}</option>${values.map(v=>`<option ${v===current?'selected':''}>${escapeText(v)}</option>`).join('')}</select>`;
}
function library(){
 const pool=list.filter(c=>(view!=='review'||missed(c))&&(filter==='all'||c.sub===filter));
 const items=matching(),batch=items.slice(0,10);
 const reasons=unique(pool.map(c=>markOf(c)?.reason).filter(Boolean));
 const statuses=view==='review'?reasons:['未练','已通过',...reasons];
 return nav()+`<div class="line"><h1>${view==='review'?'待复练':'真题与专项'} <em>${items.length}</em></h1>${btn('reset','清除筛选','link')}</div>
 ${options('filter',labels,filter)}
 <div class="filters">${selector('year','全部年份',unique(pool.map(c=>c.year)).sort().reverse(),year)}${selector('topic','全部考点',unique(pool.map(c=>c.topic)),topic)}${selector('status','全部状态',statuses,status)}</div>
 ${state.run?btn('resume','继续未完成的练习 →','secondary'):''}
 ${!items.length?'<p class="paper">当前没有匹配的练习。</p>':btn('batch','练习前 '+batch.length+' 项 · '+batch.reduce((n,c)=>n+c.mins,0)+' 分钟 →','primary')}
 ${rows(items.slice(0,pageSize))}
 ${items.length>pageSize?btn('more','再看 15 项 ↓','link'):''}`;
}
function similar(ids){
 const origin=ids.map(id=>lookup.get(id));
 const targets=new Set(origin.map(c=>c.topic));
 return list.filter(c=>targets.has(c.topic)&&!ids.includes(c.id)&&!markOf(c)&&!origin.some(x=>x.text&&c.text===x.text))
  .sort((a,b)=>Number(origin.some(x=>x.year===a.year))-Number(origin.some(x=>x.year===b.year))).slice(0,5);
}
function comparison(round){
 const base=(round.baseline||[]).filter(x=>lookup.has(x.id));
 if(!base.length)return '';
 const score=xs=>xs.filter(x=>!x.again).length+' / '+xs.length+' 通过 · 均时 '+Math.round(xs.reduce((n,x)=>n+x.sec,0)/xs.length)+' 秒';
 return distribution(round.results.map(x=>lookup.get(x.id)).filter(Boolean)).map(g=>{
  const same=x=>lookup.get(x.id)?.topic===g.topic;
  const prev=base.filter(same),now=round.results.filter(same);
  if(!prev.length)return '';
  const mode=now.every(x=>prev.some(p=>p.id===x.id))?'原题重做':'同考点换题';
  return `<section class="compare"><b>${escapeText(g.topic)} · ${mode}</b><div>上轮　${score(prev)}</div><div>本轮　${score(now)}</div></section>`;
 }).join('');
}
function report(){
 const s=state.summary,items=s.ids.map(id=>lookup.get(id)),weak=items.filter(missed);
 const related=similar((weak.length?weak:items).map(c=>c.id));
 const results=s.results||[];
 return `<header>${title}${btn('home','返回首页','link')}</header>
 <h1>完成 ${items.length} / ${s.all} 项</h1>
 <p>用时约 ${s.mins} 分钟（含复盘 ${span(s.reviewSec||0)}） · 独立通过 ${items.length-weak.length} 项 · 待复练 ${weak.length} 项</p>
 ${yieldReport(s)}
 ${comparison(s)}
 ${weak.length?btn('retry','重练原题 · '+weak.length+' 项 →','primary'):''}
 ${related.length?btn('similar','同考点换题 · '+related.length+' 项 →','secondary'):''}
 ${distribution(items).map(g=>`<section class="paper"><div class="line"><h2>${escapeText(g.topic)}</h2><small>通过 ${g.group.length-g.weak} / ${g.group.length}</small></div>
 ${g.group.map(c=>{
 const r=results.find(x=>x.id===c.id)||{};
 return `<details><summary>${escapeText(c.from)} · ${r.reason||'通过'} · ${r.sec||0} 秒</summary>
 <p>${format(c.ask,c)}</p>${c.choices?`<p>你的选择　${r.pick||'跳过'}<br>正确选项　${c.answer}　${format(c.choices['ABCDE'.indexOf(c.answer)],c)}</p>`:'<p>'+escapeText(r.draft)+'</p>'}
 ${c.evidence?'<blockquote>'+escapeText((c.quotes||[c.evidence]).join(' … '))+'</blockquote>':''}
 <p>${format(c.why,c)}</p></details>`;
 }).join('')}</section>`).join('')}`;
}
function records(){
 const rounds=state.history||[];
 const seen=new Map(),repeat=[];
 for(const r of [...rounds].reverse())for(const result of r.results){
  const c=lookup.get(result.id);
  if(!c)continue;
  const before=seen.get(c.id);
  if(before?.again)repeat.push({before,result,c});
  seen.set(c.id,result);
 }
 return nav()+`<h1>练习记录</h1>${timeAudit()}
 ${repeat.length?`<section class="paper"><h2>原题复测 · ${repeat.filter(x=>!x.result.again).length} / ${repeat.length} 次独立通过</h2>
 ${repeat.reverse().slice(0,10).map(({c,before,result})=>`<div class="row"><span class="rowtitle"><b>${escapeText(c.title)}</b><small>${c.from}</small></span><span>${before.reason} · ${before.sec} 秒 → ${result.reason||'通过'} · ${result.sec} 秒</span></div>`).join('')}</section>`:''}
 ${rounds.length?'<h2>最近 '+rounds.length+' 轮</h2>':'<p>完成练习后，这里会保留最近 30 轮的结果。</p>'}
 ${rounds.map(r=>`<details><summary>${new Date(r.at).toLocaleString('zh-CN')}　通过 ${r.results.filter(x=>!x.again).length} / ${r.ids.length}</summary>
 ${yieldReport(r)}
 ${comparison(r)}
 ${r.results.map(x=>lookup.has(x.id)?btn('one',`<span class="rowtitle">${escapeText(lookup.get(x.id).title)}<br><small>${lookup.get(x.id).from}</small></span>${x.reason||'通过'} · ${x.sec} 秒`,'row',`data-value="${x.id}"`):'').join('')}</details>`).join('')}`;
}
