'use strict';
const app=document.querySelector('#app');
const lookup=new Map(list.map(c=>[c.id,c]));
const labels={all:'综合',w:'写作',e:'英语二',m:'数学',l:'逻辑'};
const key='lastmile.session.v1';
const escapeText=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const title='<div class="brand">临场 <small>LAST MILE</small></div>';
const btn=(action,label,cls='',attrs='')=>`<button class="${cls}" data-act="${action}" ${attrs}>${label}</button>`;
let diagnostic='正在检查离线资源…';
let state={marks:{},drafts:{},focus:'all',time:10,run:null};
try{
 const old=JSON.parse(localStorage.getItem(key));
 if(old&&old.marks&&old.drafts&&old.focus in labels) Object.assign(state,old);
 if(state.run?.ids.some(id=>!lookup.has(id)))state.run=null;
 if(state.run&&old.format!==2)state.run.step.draft=state.drafts[state.run.ids[state.run.pos]]||'';
}catch{}
state.format=2;
let view=state.run?'practice':'home',filter='all',last=Date.now(),offline=false;
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}
 catch{const w=document.querySelector('#warning');w.hidden=false;w.textContent='浏览器存储不可用，本次进度仅在当前页面保留。'}
}
const markOf=c=>state.marks[c.id]||prior.get(c.id);
const missed=c=>markOf(c)?.again;
const done=c=>markOf(c)&&!missed(c);
function schedule(){return planSession(state.focus,state.time)}
function nav(){
 return `<header>${title}${btn('info',offline?'离线可用 ↗':'安装与离线 ↗','status')}</header>
 <nav>${[['home','练习'],['catalog','题库'],['review','复练 '+list.filter(missed).length],['records','记录']].map(([k,t])=>btn(k,t,'',`aria-pressed="${view===k}"`)).join('')}</nav>`
}
function options(name,choices,value){
 return `<div class="options">${Object.entries(choices).map(([k,v])=>btn(name,v,'',`data-value="${k}" aria-pressed="${String(value)===k}"`)).join('')}</div>`
}
function home(){
 const plan=schedule(),run=state.run,ids=run?run.ids.slice(run.pos):plan.ids;
 return nav()+`<div class="overview"><div><section class="plan">
 <div class="line"><h1>${run?'继续练习':'时间预算'}</h1><small>${ids.length} 项 · ${run?'剩余':'预计'} ${span(run?Math.max(0,Math.round(run.limit-run.elapsed)):plan.total)}</small></div>
 ${run?'<p>'+escapeText(lookup.get(ids[0]).title)+'</p>':
 options('focus',labels,state.focus)+options('time',{5:'5 分钟',10:'10 分钟',20:'20 分钟',40:'40 分钟'},state.time)}
 <div class="line">${btn(run?'resume':'start',run?'继续作答 →':'开始练习 →','primary')}${run?btn('finish','提前结算','link'):btn('catalog','自己选题','link')}</div>
 <details><summary>${prior.size?'已匹配主站 '+prior.size+' 题':'暂无主站记录，按题目估时'} · 选题依据</summary>
 <p>同一浏览器内只读主站答题记录。首次综合练习先跨科校准。优先补错题、换题检验和处理超时，再按题目分值和用时安排。相同考点每轮最多两题。</p>
 <p>同考点有三次及以上有效通过记录后，用个人用时中位比例修正估时。写作与翻译按任务时长排入，自评不折算分数。同考点换题的通过记录会调整排序权重，不代表预计提分。</p></details>
 </section>${dashboard()}</div>
 <section class="queue"><div class="line"><h2>本轮题目</h2><small>分值 / 估时</small></div>
 ${run?rows(ids.map(id=>lookup.get(id)),false):plannedRows(plan.items)}</section></div>`;
}
function rows(cards,clickable=true){
 return cards.map((c,i)=>{
  const text=`<span class="num">${String(i+1).padStart(2,'0')}</span><span class="rowtitle"><b>${escapeText(c.title)}</b><small>${labels[c.sub]} · ${c.from}</small></span><span class="${missed(c)?'rust':''}">${missed(c)?markOf(c).reason||'待复练':done(c)?'已通过':c.mins+' 分钟'}${clickable?'　›':''}</span>`;
  return clickable?btn('one',text,'row',`data-value="${c.id}"`):`<div class="row">${text}</div>`;
 }).join('')
}
function catalog(){return library()}
function begin(ids,baseline=[],plan=null){
 if(!ids.length)return;
 if(state.run&&!confirm('结束当前练习并另开一轮？已作答的结果和草稿会保留。'))return;
 archiveDraft();
 state.run={ids,baseline,plan,pos:0,elapsed:0,results:[],step:{},limit:plan?state.time*60:ids.reduce((n,id)=>n+lookup.get(id).mins,0)*60};
 go('practice');
}
const current=()=>lookup.get(state.run.ids[state.run.pos]);
function tick(){
 const now=Date.now(),run=state.run;
 if(run&&run.pos<run.ids.length&&view==='practice'&&!document.hidden&&!run.paused){
  const dt=Math.max(0,now-last)/1000;
  if(run.step.pick===undefined)run.elapsed+=dt;
  else run.reviewSec=(run.reviewSec||0)+dt;
  const pace=document.querySelector('#pace');
  if(pace){
   const budget=run.plan?.items[run.pos]?.cost||current().mins*60;
   const spent=Math.floor(run.elapsed-(run.started||0));
   pace.textContent='本题 '+span(spent)+' / '+span(budget)+(spent>=budget&&!run.step.pick?' · 可先跳过':'');
   pace.className=spent>=budget?'rust':'';
  }
  const t=document.querySelector('#clock'),left=Math.ceil(run.limit-run.elapsed);
  if(t)t.textContent=left<=0?'时间到 · 可继续':Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 }
 last=now;
}
function practice(){
 const r=state.run,c=current(),s=r.step;
 const graded=s.pick!==undefined;
 const ok=s.pick===c.answer;
 const header=`<header>${btn('home','‹ 暂停','link')}<b>${r.pos+1} / ${r.ids.length}</b><span id="clock"></span></header>
 <progress value="${r.pos+Number(graded)}" max="${r.ids.length}"></progress>`;
 const info=`<div class="line"><small>${labels[c.sub]}　/　${c.from}</small><small id="pace"></small></div>`;
 const draft=s.draft||'';
 const previous=state.drafts[c.id];
 const input=c.choices?c.choices.map((t,i)=>{
  const letter='ABCDE'[i];
  return btn('pick',`<span>${letter}</span><span>${format(t,c)}</span>`,'choice '+(graded?letter===c.answer?'correct':letter===s.pick?'wrong':'' :''),`data-value="${letter}" ${graded?'disabled':''}`)
 }).join(''):`<textarea id="draft" aria-label="我的作答" placeholder="在这里写，或用纸笔作答。">${escapeText(draft)}</textarea>
 <div class="line"><small id="count"></small>${btn('reveal','写完了，核对 →','primary')}</div>`;
 const checks=c.checks?.map((item,i)=>`<label><input type="checkbox" value="${i}" ${s.checks?.includes(i)?'checked':''}>${escapeText(item)}</label>`).join('')||'';
 const history=previous&&previous!==draft?'<details><summary>查看上次作答</summary><p class="draft">'+escapeText(previous)+'</p></details>':'';
 const feedback=`<section class="feedback" id="result"><h2>${c.choices?(ok?'答对了 · ':'正确答案 ' +c.answer+' · ')+escapeText(c.title):'参考写法'}</h2>
 ${c.evidence?`<blockquote>${escapeText((c.quotes||[c.evidence]).join(' … '))}</blockquote>`:''}
 ${c.errors?.[s.pick]?'<p class="trap">你选了 '+s.pick+'。'+escapeText(c.errors[s.pick])+'</p>':''}
 <p>${format(c.why,c)}</p>${c.trap?`<p class="trap">${format(c.trap,c)}</p>`:''}
 ${history}
 ${checks?'<h3>逐项核对你的答案</h3>'+checks:''}
 ${c.transfer?`<div class="transfer"><b>换个条件</b><p>${escapeText(c.transfer.split('|')[0])}</p>${s.transfer?'<p>'+escapeText(c.transfer.split('|')[1])+'</p>':btn('transfer','看答案','link')}</div>`:''}
 </section>`;
 const prompt=`<h2 class="ask">${format(c.ask,c)}</h2>`;
 const answer=`${!graded&&c.choices?btn('guess','拿不准，答对也复练','guess',`aria-pressed="${!!s.guess}"`):''}${!graded&&c.hint&&!s.hint?btn('hint','查看提示','link'):s.hint?'<p class="hint">'+format(c.hint,c)+'</p>':''}
 ${graded&&!c.choices?(draft?'<p class="draft">'+escapeText(draft)+'</p>':''):input}`;
 const controls=graded?`<div class="actions">${btn('again','留到复练','secondary')}${btn('next',r.pos+1===r.ids.length?'完成本轮':'下一题 →','primary',checks&&s.checks?.length!==c.checks.length?'disabled':'')}</div>`:'';
 return header+info+`<div class="workspace ${c.text||graded||!c.choices?'split':''}">
 <section class="paper">${c.text?article(c,graded):prompt}${!c.text&&c.choices?answer:''}</section>
 <div class="response">${c.text||!c.choices?'<section class="paper">'+(c.text?prompt:'')+answer+'</section>':''}
 ${graded?feedback+controls:''}</div></div>
 <div class="line">${graded?'':btn('skip','跳过并复练','link')}${btn('finish','提前结算','link')}</div>`;
}
function logResult(again){
 const r=state.run,c=current(),s=r.step;
 const reason=!s.pick?'跳过':c.choices&&s.pick!==c.answer?'答错':s.hint?'使用提示':s.guess?'拿不准':again?(s.reason||'主动复练'):'';
 const sec=Math.round((s.answeredAt??r.elapsed)-(r.started||0));
 const result={id:c.id,again,reason,sec,pick:s.pick,draft:s.draft};
 const at=Date.now();
 state.marks[c.id]={again,reason,sec,at,due:at+(again?1:3)*86400000};
 r.results[r.pos]=result;
 save();
}
function next(again){
 tick();
 const r=state.run;
 logResult(again||!!r.step.guess||!!r.step.hint||!!(current().choices&&r.step.pick!==current().answer));
 archiveDraft();r.pos++;r.step={};r.started=r.elapsed;
 if(r.pos===r.ids.length)finish();else go('practice');
}
function archiveDraft(){
 const r=state.run;
 if(r?.step.draft?.trim())state.drafts[current().id]=r.step.draft;
}
function finish(){
 archiveDraft();
 const r=state.run;
 state.summary={reviewSec:Math.round(r.reviewSec||0),baseline:r.baseline,results:r.results,at:Date.now(),ids:r.results.map(x=>x.id),all:r.ids.length,mins:Math.ceil((r.elapsed+(r.reviewSec||0))/60)};
 if(r.results.length)state.history=[state.summary,...(state.history||[])].slice(0,30);
 state.run=null;go('summary');
}
function summary(){return report()}
function go(name,keep=false){
 tick();view=name;if(name==='home')prior=readPrior();save();
 app.innerHTML=({home,catalog,review:catalog,practice,summary,info,records})[name]();
 if(!keep)window.scrollTo(0,0);
 updateCount();tick();
}
function updateCount(){
 const d=document.querySelector('#draft');
 if(d)document.querySelector('#count').textContent=(d.value.match(/[a-zA-Z]+(?:['’-][a-zA-Z]+)*|[\u3400-\u9fff]/g)||[]).length+' 字 / 词';
}
app.addEventListener('change',e=>{
 const name=e.target.dataset.select;
 if(!name)return;
 if(name==='year')year=e.target.value;
 if(name==='topic')topic=e.target.value;
 if(name==='status')status=e.target.value;
 pageSize=15;go(view,true);
});
app.addEventListener('input',e=>{
 if(e.target.id==='draft'){state.run.step.draft=e.target.value;updateCount();save()}
 if(e.target.type==='checkbox'){
  const checks=Array.from(app.querySelectorAll('input:checked'),x=>+x.value);
  state.run.step.checks=checks;
  app.querySelector('[data-act=next]').disabled=checks.length!==current().checks.length;
  save();
 }
});
app.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {act,value}=b.dataset,r=state.run;
 if(['home','review','catalog','info','records'].includes(act)){resetFilters();filter='all';go(act);return}
 if(act==='check'){go('info');checkOffline();return}
 if(act==='reset'||act==='filter'){resetFilters();filter=value||'all';return go(view,true)}
 if(act==='subject'||act==='weak'){resetFilters();filter=act==='subject'?value:'all';if(act==='weak')topic=value;return go(act==='weak'?'review':'catalog')}
 if(act==='drill'){resetFilters();filter='all';topic=value;return go('catalog')}
 if(act==='more'){pageSize+=15;return go(view,true)}
 if(act==='batch')return begin(matching().slice(0,10).map(c=>c.id));
 if(act==='similar'){
  const ids=state.summary.ids,weak=ids.filter(id=>missed(lookup.get(id)));
  return begin(similar(weak.length?weak:ids).map(c=>c.id),state.summary.results.filter(x=>!weak.length||weak.includes(x.id)).map(({id,again,sec})=>({id,again,sec})));
 }
 if(act==='time'||act==='focus'){state[act]=act==='time'?+value:value;go('home',true);return}
 if(act==='start'){const plan=schedule();return begin(plan.ids,[],plan)}
 if(act==='resume')return go('practice');
 if(act==='one')return begin([value]);
 
 if(act==='retry')return begin(state.summary.ids.filter(id=>missed(lookup.get(id))),state.summary.results.filter(x=>x.again).map(({id,again,sec})=>({id,again,sec})));
 if(act==='finish'){tick();if(confirm('结束本轮并保留已答记录？'))finish();return}
 if(act==='skip'||act==='again'||act==='next')return next(act!=='next');
 if(act==='guess'){r.step.guess=!r.step.guess;b.setAttribute('aria-pressed',String(r.step.guess));save();return}
 if(act==='hint')state.marks[current().id]={again:true,reason:'使用提示',at:Date.now()};
 if(act==='hint'||act==='transfer'){r.step[act]=true;go('practice',true);return}
 if(act==='pick'||act==='reveal'){
  tick();r.step.answeredAt=r.elapsed;r.step.pick=value||'paper';
  logResult(!!r.step.guess||!!r.step.hint||value!==current().answer||!value);
  go('practice',true);
  document.querySelector('#result').scrollIntoView({block:'start'});
 }
});
function info(){
 return `<header>${title}${btn('home','返回','link')}</header><h1>安装与离线</h1>
 <section class="paper"><h2>iPhone 安装</h2><p>用 Safari 打开此页，点分享 → 添加到主屏幕。若出现“作为网页 App 打开”，请开启。</p>
 <p id="mode">${matchMedia('(display-mode: standalone)').matches||navigator.standalone?'已从主屏幕启动':'当前在浏览器中'}</p>
 <p id="ready">${diagnostic}</p><p>当前网络 · ${navigator.onLine?'在线':'离线'}<br>本地记录 · ${storageOK()?'可读写':'不可用'}<br>屏幕宽度 · ${innerWidth} px</p>${btn('check','重新检查','link')}
 <p>从主屏幕在线打开一次，等到离线就绪，再开飞行模式，关闭并重新打开，试答一题。草稿与记录只保存在当前浏览器或主屏幕应用内。</p></section>
 <section class="paper"><h2>判定规则</h2><p>答错、跳过、看提示以及主动标记都会留下复练记录。主观题按要点自核，不预测考试分数。时间到可以继续。</p>
 <p>选自 Avanger 管综与英语二题库。写作和翻译为节选练习，参考答案允许其他合理表达。</p></section>`;
}
window.addEventListener('pagehide',()=>{tick();save()});
document.addEventListener('visibilitychange',()=>{last=Date.now();save()});
setInterval(tick,1000);
go(view);
function storageOK(){
 try{localStorage.setItem(key+'.test','1');localStorage.removeItem(key+'.test');return true}catch{return false}
}
async function checkOffline(){
 offline=false;
 try{
  if(!('serviceWorker' in navigator)||!window.isSecureContext)throw Error('需要通过 HTTPS 或 localhost 打开。');
  const base=new URL('./',location.href);
  const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./'});
  if(!reg.active||reg.active.state!=='activated'){
   await new Promise((resolve,reject)=>{
    const limit=setTimeout(()=>reject(Error('注册超时，请联网重试。')),12000);
    const worker=reg.installing||reg.waiting||reg.active;
    const watch=()=>{
     if(worker?.state==='activated'||worker?.state==='redundant'){
      clearTimeout(limit);resolve();
     }
    };
    worker?.addEventListener('statechange',watch);
    watch();
   });
  }
  if(reg.scope!==base.href||!reg.active)throw Error('应用尚未接管当前路径，请联网刷新。');
  const cache=await caches.open('lastmile-v4');
  const files=['./','index.html','main.css','main.js','deck.js','bank.js','study.js','planner.js','manifest.webmanifest','touch.png','icon-192.png','icon-512.png'];
  const hits=await Promise.all(files.map(file=>cache.match(new URL(file,base).href)));
  const count=hits.filter(x=>x?.ok).length;
  const controlled=navigator.serviceWorker.controller?.scriptURL===new URL('sw.js',base).href;
  offline=count===files.length&&controlled;
  diagnostic='离线资源 '+count+' / '+files.length+' · '+(offline?'已接管页面':controlled?'缓存未完整':'请刷新后再检查');
 }catch(err){diagnostic='离线未就绪 · '+err.message}
 const x=document.querySelector('#ready');if(x)x.textContent=diagnostic;
 const badge=document.querySelector('.status');if(badge)badge.textContent=offline?'离线可用 ↗':'安装与离线 ↗';
}
checkOffline();
