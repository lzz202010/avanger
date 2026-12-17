'use strict';
window.Fieldbook = (() => {
  const key = 'av.field.v1';
  const state = load(key,{subject:'math', log:{}, seen:{}});
  const saveBook = () => store(key,state);
  const records = state.log;
  const recent=state.recent||(state.recent={});
  let directoryAnchor=null;
  function lastQuestion(){
    const last=recent[subject],m=book.owner.get(last?.id);
    const q=m?.items.find(t=>t.id===last.id);
    if(!q)return '';
    return button('resume','<small>上次打开 · '+esc(q.src)+'</small><strong>'+esc(caseFor(q)?.title||m.title)+'</strong><span>'+(last.answered?'回看解析':'继续作答')+' ›</span>','fb-resume',q.id);
  }
  function markRecent(){
    const id=recent[subject]?.id,owner=book.owner.get(id);
    if(!owner)return;
    const rows=Array.from(root.querySelectorAll('#fbList [data-v],#fbHistory [data-v]'));
    const item=rows.find(b=>b.dataset.v===id)||rows.find(b=>b.dataset.v===owner.rep.id);
    if(item){
      item.classList.add('fb-last');
      item.setAttribute('aria-current','true');
      const label=item.querySelector('.fb-stat, .fb-source')||item.querySelector('small');
      if(label)label.prepend('上次 · ');
    }
  }
  let root, book, current, query='', position=0, queue=[], round=[], subject=state.subject, token=0;
  let hdrObs=null, fbDepth=0, ignorePop=false;
  const button = (act,label,cls='',value='') => '<button type="button" class="'+cls+'" data-do="'+act+'" data-v="'+value+'">'+label+'</button>';
  const entry=window.location?new URLSearchParams(window.location.search):new Map();
  let day=entry.get('day')==='1'||!!state.day?.enabled;
  if(entry.get('day')==='1'&&['math','logic','writing','english'].includes(entry.get('s')))subject=entry.get('s');
  const dayState=()=>state.day ||= {};
  const back = () => '<div class="fb-line">'+button('home',day?'‹ 回到带读':window.FieldFast&&lane()!=='全部题型'?'‹ '+lane()+'清单':'‹ 全部题型','fb-link')+'<span>'+SUBJ[subject].name+' · 真题速解</span></div>';
  function syncHdr(){
    const h=document.querySelector('.top')?.offsetHeight;
    if(h)document.documentElement.style.setProperty('--hdr',h+'px');
  }
  const layered=()=>!!(book&&typeof book.back==='function');
  function pushSub(){
    if(!layered()){
      if(!fbDepth){fbDepth=1;try{history.pushState({fbSub:1},'');}catch(e){}}
      return;
    }
    fbDepth++;
    try{history.pushState({fbSub:fbDepth},'');}catch(e){}
  }
  function clearSub(fromPop=false){
    if(!fbDepth)return;
    const n=fbDepth;
    fbDepth=0;
    if(!fromPop&&history.state?.fbSub){
      ignorePop=true;
      try{history.go(-n);}catch(e){}
    }
  }
  function onPop(e){
    if(ignorePop){ignorePop=false;return;}
    if(!root?.isConnected)return;
    if(layered()){
      const d=Number(e.state?.fbSub)||0;
      if(d<fbDepth){fbDepth=d;book.back(d);}
      return;
    }
    const b=root.querySelector('[data-do="home"]');
    if(b){fbDepth=0;b.click();}
  }
  function paint(content, reading=true, y=0, math=true) {
    applyStyle(curStyleId(),reading);
    root.innerHTML=content;
    syncHdr();
    if (reading && math) typeset(root);
    window.scrollTo(0,y);
  }
  const subjects={math:'数学',logic:'逻辑',writing:'写作',english:'英语二'};
  const motifs={
    math:'<path d="M8 64H106M56 8V80M14 75Q56 -51 98 75"/><path stroke-dasharray="3 4" d="M27 64V42H85V64"/><circle cx="56" cy="12" r="4"/><circle cx="27" cy="42" r="3"/><circle cx="85" cy="42" r="3"/>',
    logic:'<path d="M12 45L54 13 96 45 54 77Z M12 45H96 M54 13V77"/><circle cx="12" cy="45" r="5"/><circle cx="54" cy="13" r="5"/><circle cx="54" cy="77" r="5"/><circle cx="96" cy="45" r="5"/>',
    writing:'<path d="M8 73H98M8 60H31M8 47H41M8 34H52M41 65L50 45 90 5 102 17 62 57Z M50 45L62 57M43 64L56 51M83 12L95 24"/><circle cx="43" cy="64" r="3"/>',
    english:'<path d="M55 27Q36 11 9 16V63Q36 59 55 75Q74 59 101 63V16Q74 11 55 27V75 M17 29Q34 27 47 36M17 39Q34 37 47 46M17 49Q34 47 47 56 M63 36Q76 27 93 29M63 46Q76 37 93 39M63 56Q76 47 85 49"/>'
  };
  const tabs=()=>'<div class="fb-edition-bar"><div class="fb-tabs" aria-label="科目">'+Object.entries(subjects).map(([k,name])=>
    '<button type="button" data-do="tab" data-v="'+k+'" aria-pressed="'+(subject===k)+'" class="'+(subject===k?'active':'')+'">'+name+'</button>').join('')+'</div>'+
    button('edition',day?'回原版':'考前带读 ›','fb-edition')+'</div>';
  function feature(source,title,cue,actions) {
    return `<section class="fb-feature"><svg aria-hidden="true" viewBox="0 0 110 90"><circle class="fb-sun" cx="73" cy="38" r="32"/>${motifs[subject]}</svg>
      <small>${esc(source)}</small><h1>${esc(title)}</h1><p>${esc(cue)}</p><div class="fb-actions">${actions}</div></section>`;
  }
  let section='',featured=null;
  function cover(){
    const methods=book.methods;
    const pending=m=>records[m.rep.id]?.last.mode==='母题'&&!records[m.pair.id];
    const latest=methods.filter(pending).sort((a,b)=>records[b.rep.id].last.at-records[a.rep.id].last.at)[0];
    const m=featured||latest||methods.find(m=>!records[m.rep.id])||methods[0];
    const follow=pending(m),q=follow?m.pair:m.rep;
    const caption=follow?(m.adjacent?'辨别相近题型':'对照真题'):m.section;
    const excerpt=follow?recordPreview(q):esc(m.cue);
    return `<section class="fb-feature fb-cover" data-id="${m.rep.id}">
      <svg aria-hidden="true" viewBox="0 0 110 90"><circle class="fb-sun" cx="73" cy="38" r="32"/>${motifs[subject]}</svg>
      <div class="fb-topline"><small>${caption}　/　${esc(q.src.replace('管理类真题','管综').replace('经济类真题','经综'))}</small>
      ${button('swap','换一题','fb-shift')}</div>
      <h1>${esc(m.title)}</h1><div class="fb-excerpt">${excerpt}</div>
      <div class="fb-actions">${button(follow?'follow':'read',follow?'做对照题 →':'开始这道母题 →','fb-go',m.rep.id)}
      ${follow?button('read','回看母题','fb-link',m.rep.id):''}</div></section>`;
  }
  function swap(m){
    const all=book.methods,at=all.indexOf(m);
    const rest=all.slice(at+1).concat(all.slice(0,at));
    featured=rest.find(x=>!records[x.rep.id])||rest[0];
    root.querySelector('.fb-cover').outerHTML=cover();
    typeset(root.querySelector('.fb-cover'));
  }
  let unseenOnly=false;
  const sprint=state.sprint||(state.sprint={});
  const seenFast=state.seenFast||(state.seenFast={});
  // 同招真题：数学 FieldPairs（80 组）＋FieldPairsMore（9 组），逻辑 FieldPairs.logic（29 组）。加载失败时退回旧快选。
  let pairCache=null,pairStamp='',briefMap=null,briefMapSub='';
  function pairGroups(){
    const a=window.FieldPairs?.[subject],b=subject==='math'?window.FieldPairsMore?.math:null;
    const stamp=subject+':'+(a?.length||0)+'/'+(b?.length||0);
    if(pairCache&&pairStamp===stamp)return pairCache;
    const all=[...(a||[]),...(b||[])]
      .map((g,gi)=>({number:gi+1,name:g.name||'',section:g.section||'',kind:g.kind||'',
        items:(g.items||[]).map(ref=>typeof ref==='string'?{id:ref,ref}:{id:ref.id,ref})}));
    if(!all.length)return null;
    const map=new Map();
    for(const g of all)for(const it of g.items)map.set(it.id,{group:g,item:it,mate:g.items.find(x=>x.id!==it.id)});
    pairCache={list:all,map};pairStamp=stamp;
    return pairCache;
  }
  function pairCard(id,entry){
    const ref=entry.item.ref;
    if(ref&&typeof ref==='object'){
      return {id,kind:entry.group.kind||ref.kind||'',title:ref.title||'',hint:ref.move||'',move:ref.move||'',check:ref.check||'',why:ref.why,origin:'同招拓展',pair:true};
    }
    if(!briefMap||briefMapSub!==subject){
      const list=window.FieldDay?.sets?.[subject];
      briefMap=Array.isArray(list)?new Map(list.flat().map(t=>[t.id,t])):null;
      briefMapSub=subject;
    }
    const brief=briefMap?.get(id);
    if(!brief)return null;
    return {id,kind:entry.group.kind||brief.kind||'',title:brief.title||'',hint:brief.move||'',move:brief.move||'',check:brief.check||'',why:brief.why,origin:'原课带读',pair:true};
  }
  const pairCardFor=id=>{
    const p=pairGroups();
    const entry=p?.map.get(id);
    return entry?pairCard(id,entry):null;
  };
  const deck=()=>{
    const base=Object.values(window.FieldFast?.cards||{}).filter(x=>book.owner.has(x.id));
    const p=(subject==='math'||subject==='logic')?pairGroups():null;
    if(!p)return base;
    const have=new Set(base.map(x=>x.id)),extra=[];
    for(const [id,entry] of p.map){
      if(have.has(id)||!book.owner.has(id))continue;
      const card=pairCard(id,entry);
      if(card&&['蒙猜','排除','速解'].includes(card.kind))extra.push(card);
    }
    return base.concat(extra);
  };
  const lane=()=>sprint[subject]||'蒙猜';
  const methodFor=m=>window.FieldFast?.rules[m.rep.id];
  const caseFor=q=>window.FieldFast?.cards[q.id]||((subject==='math'||subject==='logic')&&q?pairCardFor(q.id):null);
  function reviewRule(){
    const r=window.FieldFast.audit(subject,book.eligible);
    const rows=items=>items.map(q=>button('extra',esc(q.src)+'<span>'+(records[q.id]?'做过':'去试')+' ›</span>','fb-row',q.id)).join('');
    return '<details class="fs-audit"><summary>'+r.caution+'<small>看例题</small></summary>'+
      '<p>'+esc(r.title)+'</p><strong>'+esc(r.score)+'</strong><p>'+esc(r.detail)+'</p><small>'+esc(r.source)+' · 本站题库统计</small>'+
      '<details><summary>先看会失手的 '+r.exceptions.length+' 题</summary>'+rows(r.exceptions)+'</details>'+
      '<details><summary>全部样本 · '+r.samples.length+' 题</summary>'+rows(r.samples)+'</details></details>';
  }
  function pairBar(){
    const p=(subject==='math'||subject==='logic')?pairGroups():null;
    if(!p)return '';
    const seen=dayState().seen?.[subject]||{};
    const done=p.list.filter(g=>seen[g.items[0]?.id||'']).length;
    return '<div class="fs-pairbar"><div><strong>真题对照 · '+p.list.length+' 组</strong><small>已看 '+done+' / '+p.list.length+' 组 · 同招成对，先试第一步再核对</small></div>'+
      button('edition','去带读 ›','fb-link')+'</div>';
  }
  function fastHome(count){
    const all=deck();
    if(!all.length)return '';
    const type=lane(),group=all.filter(x=>x.kind===type);
    const first=group.find(x=>!seenFast[x.id])||group[0];
    const done=group.filter(x=>seenFast[x.id]).length;
    const menu=['蒙猜','排除','速解','全部题型'].map(k=>{
      const total=all.filter(x=>x.kind===k).length;
      return '<button data-do="lane" data-v="'+k+'" aria-pressed="'+(k===type)+'">'+k+' <small>'+(total||book.methods.length)+'</small></button>';
    }).join('');
    const nav='<div class="fs-tabs" aria-label="选择练习方式">'+menu+'</div>';
    if(!first)return nav+pairBar();
    const subtitle={蒙猜:'拿不准时先试',排除:'先划掉不可能的选项',速解:'满足条件就能定答案'}[type];
    if(done===group.length)unseenOnly=false;
    const rows=group.map((x,i)=>{
      if(unseenOnly&&seenFast[x.id])return '';
      const last=recent[subject]?.id===x.id;
      return button('fast','<span class="fs-no">'+String(i+1).padStart(2,'0')+'</span><span><strong>'+esc(x.title)+'</strong><small>'+(x.origin||(x.source?'原课例题':'同招拓展'))+' · '+(x.id.startsWith('j')?'经综 ':'')+x.id.replace(/^\D+/,'')+'</small></span><span class="fs-state">'+(last?'上次 · ':'')+(seenFast[x.id]?'已看':'未看')+'　›</span>','fs-row'+(last?' fs-last':''),x.id);
    }).join('');
    return nav+pairBar()+'<section class="fs-panel"><div class="fs-meta"><span>'+type+' · '+subtitle+'</span><span>'+done+' / '+group.length+' 已看</span></div>'+
      '<progress value="'+done+'" max="'+group.length+'" aria-label="已看解析"></progress>'+
      '<h1>'+esc(first.title)+'</h1><p>'+esc(first.hint)+'</p><div class="fb-actions">'+
      button('fast',done===group.length?'再练一次 →':'做这道题 →','fb-go',first.id)+button('fastRead','直接学招','fb-link',first.id)+'</div></section>'+
      (type==='蒙猜'?reviewRule():'')+
      '<div class="fb-line"><h2>'+type+'清单</h2>'+(done&&done<group.length?button('unseen',unseenOnly?'显示全部':'只看未看 · '+(group.length-done),'fb-link'):'')+button('log','作答记录'+(count?' · '+count:'')+' ›','fb-link')+'</div><div class="fs-list">'+rows+'</div>'+
      '<p class="fb-note">看过解析才计入进度。原课例题按胡凯课程整理，拓展题和验证由本站补充。</p>';
  }
  function bridge(c){
    const math=subject==='math',id=c.q.id;
    const detail=(math?window.FieldMathBridge:window.FieldLogicBridge)?.[id];
    const common=(math?window.FieldMathWhy:window.FieldLogicWhy)?.[c.m.rep.id];
    const step=detail||common;
    if(!step)return '';
    return '<details class="fb-gap"><summary>'+esc(step[0])+'</summary><div>'+esc(step[1])+'</div></details>';
  }
  function fastGuide(c){
    const {q,m}=c,card=caseFor(q),rule=methodFor(m);
    if(card){
      if(q.id==='zt2025-12'||q.id==='j2022-43')return guideBody(c);
      if(card.pair){
        const why=Array.isArray(card.why)&&card.why.length===2
          ?'<details class="fb-formula"><summary>'+esc(card.why[0])+'</summary><div class="fb-formula-note">'+esc(card.why[1])+'</div></details>':'';
        return '<h2>'+esc(card.title)+'</h2><div class="fb-sprint"><b>'+esc(card.kind)+' · '+esc(card.origin)+'</b><p>'+esc(card.move)+'</p></div>'+bridge(c)+
          '<div class="fb-transfer"><b>'+(card.kind==='蒙猜'?'怎么验证':'最后核对')+'</b><p>'+esc(card.check)+'</p></div>'+why+
          (card.source?'<small>胡凯 · '+esc(card.source)+'　验证为本站整理</small>':'');
      }
      return '<h2>'+esc(card.title)+'</h2><div class="fb-sprint"><b>'+card.kind+' · '+(card.source?'原课例题':'同招拓展')+'</b><p>'+esc(card.move)+'</p></div>'+bridge(c)+
        '<div class="fb-transfer"><b>'+(card.kind==='蒙猜'?'怎么验证':'最后核对')+'</b><p>'+esc(card.check)+'</p></div>'+
        (card.source?'<small>胡凯 · '+esc(card.source)+'　验证为本站整理</small>':'');
    }
    if(!rule)return '';
    return '<details class="fb-formula fs-guard"><summary>同类快选 · '+esc(rule.signal)+'</summary><div class="fb-formula-note"><p>'+esc(rule.move)+'</p><b>用之前先查</b><p>'+esc(rule.limit)+'</p></div></details>';
  }
  function home() {
    if (!root?.isConnected || !book) return;
    current=null;
    clearSub();
    if(book.library) return book.home();
    if(day&&window.FieldDay){
      const ds=dayState();
      if(subject==='math'||subject==='logic'){
        const key=window.FieldDay.groupKey?.(subject,Number.isInteger(ds[subject])?ds[subject]:0);
        if(key){const seen=ds.seen||(ds.seen={});const m=seen[subject]||(seen[subject]={});if(!m[key]){m[key]=1;saveBook();}}
      }
      paint(tabs()+window.FieldDay.page(subject,book,ds,button),true,position);
      if(subject==='logic')window.FieldDay.fillPlus?.(root);
      return;
    }
    const count=book.eligible.filter(q=>records[q.id]).length;
    const quick=fastHome(count),full=!quick||lane()==='全部题型';
    paint(tabs()+lastQuestion()+quick+'<div id="fsLibrary"'+(full?'':' hidden')+'>'+cover()+
    `<div class="fb-line"><h2>${book.methods.length} 种方法</h2>${button('log','作答记录'+(count?' · '+count:'')+' ›','fb-link')}</div>
    <div class="fb-find"><input id="fbSearch" type="search" enterkeyhint="search" autocomplete="off" aria-label="查找题型" placeholder="搜题干、方法或题号" value="${esc(query)}">
    <select id="fbSection" aria-label="选择题型"><option value="">全部题型</option>${[...new Set(book.methods.map(m=>m.section))].map(k=>'<option '+(section===k?'selected':'')+'>'+k+'</option>').join('')}</select></div>
    <div id="fbList"></div><p class="fb-note">收录 ${book.eligible.length} 道真题，另有 ${book.total-book.eligible.length} 道标记跳过或答案待核。每种方法精讲一题，配一道对照题，其余按考点归档。</p></div>`,false);
    $('#fbSection',root).onchange=e=>{section=e.target.value;list();};
    if(full){list();typeset($('.fb-feature',root));}
    window.scrollTo(0,position);
    if(directoryAnchor){
      const sample=root.querySelectorAll('.fs-audit>details')[directoryAnchor.audit];
      if(sample){sample.parentElement.open=true;sample.open=true;}
      const row=Array.from(sample?sample.querySelectorAll('[data-v]'):root.querySelectorAll('#fbList [data-v],.fs-list [data-v]')).find(b=>b.dataset.v===directoryAnchor.id);
      if(row)window.scrollBy(0,row.getBoundingClientRect().top-directoryAnchor.top);
      directoryAnchor=null;
    }
  }
  function list() {
    const sections = new Map(), words=normSearchKw(query.replace(/(\d{4})年\s*/g,'$1 '));
    const exact=words.length===2 && /^20\d\d$/.test(words[0]) && /^\d{1,2}$/.test(words[1]);
    const hits=[];
    for (const m of book.methods) {
      if(section && section!==m.section)continue;
      if(words.length){
        const method=[methodFor(m)?.signal,methodFor(m)?.move,m.title,m.section,m.cue,m.rule,m.contrast?.title].join(' ').toLowerCase();
        const own=words.every(w=>method.includes(w));
        for(const q of m.items){
          const text=[caseFor(q)?.title,caseFor(q)?.kind,caseFor(q)?.hint,q.src,q.id,q.tag,q.sub,q.stem,q.c1,q.c2].join(' ').toLowerCase();
          if(exact?q.id.endsWith(words.join('-')):words.every(w=>text.includes(w)||(!own && method.includes(w))))hits.push({m,q});
        }
        if(!own || exact)continue;
      }
      if (!sections.has(m.section)) sections.set(m.section,[]);
      sections.get(m.section).push(m);
    }
    const results=hits.length?'<h3>匹配真题　'+hits.length+'</h3>'+hits.slice(0,20).map(({m,q})=>
      button(q===m.rep?'read':'extra',`<small>${esc(q.src)}　·　${esc(m.title)}</small><span class="fb-preview">${recordPreview(q)}</span>`,'fb-hit',q.id)).join('')+
      (hits.length>20?'<p class="fb-note">先展示 20 道，请加上年份或题号缩小范围。</p>':''):'';
    $('#fbList').innerHTML=Array.from(sections,([label,items])=>`<h3>${label}　${items.length}</h3><div class="fb-group">${items.map(m=>{
      const r=records[m.rep.id], p=records[m.pair.id];
      const status=r?(p?'已对照':'已读'):m.rep.y;
      const cls=r?(p?' is-done':' is-part'):'';
      return button('read','<strong>'+m.title+(methodFor(m)?'<small class="fb-prompt">'+esc(methodFor(m).signal)+'</small>':m.contrast?'<small class="fb-prompt">'+esc(m.contrast.title)+'</small>':'')+'</strong><span class="fb-stat'+cls+'">'+status+'　›</span>','fb-row',m.rep.id);
    }).join('')}</div>`).join('') + results || '<p class="fb-note">没有匹配的题型，试试更短的关键词。</p>';
    markRecent();
    if(results)typesetChunked($('#fbList'),'.fb-preview',true);
  }
  async function loadProofs(){
    if(!window.FieldLogic)await scriptInject('fieldbook-logic.js?v='+window.UFILES.b).catch(()=>{});
  }
  async function loadMathProofs(){
    if(!window.FieldCue)await scriptInject('fieldbook-math.js?v='+window.UFILES.b).catch(()=>{});
  }
  async function open(s) {
    const id=++token;
    if(day&&entry.get('day')==='1'&&entry.get('s')!==s){
      const url=new URL(location.href);
      url.searchParams.set('s',s);url.searchParams.delete('sample');
      entry.set('s',s);entry.delete('sample');
      history.replaceState(history.state,'',url);
    }
    subject=state.subject=s;unseenOnly=false;directoryAnchor=null;
    query=''; section=''; featured=null; position=0; current=null; book=null; saveBook();
    root.textContent='正在整理真题…';
    try {
      if(s==='writing'||s==='english'){
        const live=()=>id===token && root?.isConnected;
        if(!window.FieldLessons)await scriptInject('fieldbook-lessons.js?v='+window.UFILES.b);
        if(!live())return;
        book=window.FieldLessons({day,s,root,live,button,feature,tabs,paint,pushSub,clearSub});
        home();
        return;
      }
      const [d]=await Promise.all([loadData(s),loadMathProofs(),window.FieldFast||scriptInject('fieldbook-fast.js?v='+window.UFILES.b).catch(()=>null),s==='logic'?loadProofs():null,
        day&&!window.FieldDay?scriptInject('fieldbook-day.js?v='+window.UFILES.b):null,
        (s==='math'||s==='logic')&&!window.FieldPairs?scriptInject('fieldbook-pairs.js?v='+window.UFILES.b).catch(()=>null):null,
        s==='math'&&!window.FieldPairsMore?scriptInject('fieldbook-pairs-more.js?v='+window.UFILES.b).catch(()=>null):null]);
      if(id!==token || !root?.isConnected) return;
      book=window.buildFieldIndex(s,d.qs);
      if(day&&entry.has('sample')&&window.FieldDay){
        const sample=entry.get('sample'),groups=window.FieldDay.sets[s];
        const target=s==='math'?{circle:'zt2019-5',balls:'zt2021-13',pair:'zt2025-18',columns:'zt2015-12',swap:'zt2013-8',spread:'zt2017-4'}[sample]:{pair:'g2021-40',columns:'j2022-48',chain:'g2023-41'}[sample];
        const index=target?(window.FieldDay.findGroup?window.FieldDay.findGroup(s,target):groups.findIndex(([q])=>q.id===target)):sample==='pair'?groups.length-1:-1;
        if(index>=0)dayState()[s]=index;
        entry.delete('sample');
      }
      loadPatchBundle(s,d);
      home();
    } catch(err) {
      console.error(err);
      if(id===token && root) root.innerHTML=tabs()+button('tab','重新加载题型','fb-link',s);
    }
  }
  function known(q) {
    return !!(state.seen[q.id] || S.cards[q.id] || (q.grp && book.eligible.some(p=>p.grp===q.grp && (state.seen[p.id]||S.cards[p.id]))));
  }
  // Keep the bank HTML intact for figures, formulae and tables. For plain logic
  // questions separate the final prompt and align numbered constraints.
  function questionBody(q,marks=[]){
    let html=stem(q);
    if(q.id==='g2024-46')html=html.replace('<br>”以下','”<br>以下');
    if(subject==='logic'&&!/<(?!br\b)[a-z/]|\$/i.test(html)){
      const end=html.match(/(?:根据(?:上述|以上|所给)[^。；？<>]{1,80}|以下(?:各项|哪|何|选项)[^。；？<>]{0,80})[？：?]\s*$/);
      if(end)html=html.slice(0,end.index);
      const rows=html.split(/<br\s*\/?>/i).filter(s=>s.trim());
      html=rows.map(line=>{
        const rule=line.match(/^(\s*[（(][1-9][）)])([\s\S]+)$/);
        if(rule)return '<div class="fb-given"><span>'+rule[1]+'</span><div>'+rule[2]+'</div></div>';
        return '<div class="fb-context">'+line+'</div>';
      }).join('')+(end?'<div class="fb-question">'+end[0]+'</div>':'');
    }
    if(q.id==='j2023-39'&&!q.fig)html+='<table class="fb-evidence"><caption>按原解析整理的卡片类别</caption><tr><th>卡片</th><th>1</th><th>2</th><th>3</th><th>4</th></tr><tr><th>正面</th><td>季节</td><td>节气</td><td>季节</td><td>节气</td></tr><tr><th>反面</th><td>成语</td><td>诗句</td><td>成语</td><td>成语</td></tr></table>';
    for(const [key,note] of marks){
      html=html.replace(key,key+'<span class="fb-gloss">'+esc(note)+'</span>');
    }
    return html;
  }
  function ask(q,m,mode) {
    if (!current && (day||$('#fbList'))) position=window.scrollY;
    pushSub();
    const rep=q===m.rep, pair=q===m.pair, blind=mode==='盲测';
    current={q,m,mode,rep,pair,seen:known(q),hint:0};
    recent[subject]={id:q.id,answered:false};
    state.seen[q.id]=1;saveBook();
    const opts=q.kind==='cond'?COND_OPTS:q.id==='g2024-46'?q.opts.map(o=>o.replace(/他[稷麦豆稻黍①]+的长寿/,'他的长寿')):q.id==='g2023-48'?q.opts.map(o=>o.replace(/这丙√.*?些植物/, '这些植物')):q.opts;
    const compact=q.kind==='cond';
    const head=back()+(blind?`<h1>独立练习　${round.length+1} / 3</h1>`:'');
    paint(head+`<div class="fb-desk fb-quick fb-twin"><div class="fb-desk-l"><article class="fb-sheet fb-paper">
      <div class="fb-meta"><small>${esc(q.src)}　·　${current.seen?'已见题材':mode}</small></div>
      <div id="fbSource" class="bare"><div class="stem">${questionBody(q)}</div>
      ${q.fig?'<img class="fig" alt="题图" src="'+q.fig+'">':''}
      ${q.kind==='cond'?'<div class="fb-conds"><div><span>（1）</span>'+q.c1+'</div><div><span>（2）</span>'+q.c2+'</div></div>':''}
      </div></article></div><div class="fb-desk-r"><section class="fb-sheet fb-paper fb-ans-pane">
      <div id="fbOpts" class="${compact?'fb-letters':''}">${opts.map((t,i)=>compact
        ?`<button type="button" class="fb-option" data-do="pick" data-v="${LET[i]}" aria-label="${LET[i]} ${esc(t)}">${LET[i]}</button>`
        :button('pick','<b>'+LET[i]+'</b><span>'+t.replace(/^\$([0-9]+(?:\.[0-9]+)?)\$(?=\s*[元天人米个岁]|$)/,'$1')+'</span>','fb-option',LET[i])).join('')}</div>
      <div id="fbResult">${button('show','直接看解析','fb-link')+(blind?'':button('hint','快选提示','fb-link'))}</div></section><div id="fbAfter"></div></div></div>`);
  }
  function hint(){
    if(!current||current.answered)return;
    current.hint=1;
    const b=$('[data-do=hint]',root);
    b.outerHTML='<p class="fb-guidance">'+esc(entryCue(current))+'</p>';
    if(!caseFor(current.q)&&methodFor(current.m)){
      $('#fbResult').insertAdjacentHTML('beforeend',fastGuide(current));
    }
    typeset($('#fbResult'));
  }
  function answer(choice) {
    const c=current,{q,m,mode,rep,pair}=c;
    if(c.answered)return;
    c.answered=true;featured=null;
    const type=!choice?'看解析':c.hint?'用过提示':c.seen?'已见题材':'独立';
    const result={type,mode,choice,ok:choice===q.ans,at:Date.now()};
    if(mode==='盲测') round.push({q,...result});
    records[q.id]={first:records[q.id]?.first||result,last:result};
    recent[subject].answered=true;
    saveBook();
    reveal(c,choice);
  }
  function reveal(c,choice){
    const {q}=c;
    c.answered=true;
    for(const b of root.querySelectorAll('.fb-option')){
      b.disabled=true;
      if([q.ans,choice].includes(b.dataset.v))b.setAttribute('aria-label',(b.dataset.v===q.ans?'正确答案 ':'你的错选 ')+b.textContent);
      if(b.dataset.v===q.ans)b.classList.add('correct');
      else if(b.dataset.v===choice)b.classList.add('wrong');
    }
    c.choice=choice;
    showReason(c);
  }
  // For a wrong answer, exhibit the failure before giving the general argument.
  const mathProofs={
    'zt2024-20':{
      miss:{A:'取 $a=3$，符合①。只看 $x=1$，就有 $f(1)=2>1$。①漏掉了上界。',B:'取 $a=-1$，符合②。此时 $f(1)=2>1$。②漏掉了下界。',D:'①允许 $a=3$，②允许 $a=-1$。两次都取 $x=1$，函数值都是 2。',E:'联合后 $a$ 离 1 最多只有 1。任意一点到这两个数的距离之差，都不会超过它们的间距。'}
    },
    'zt2023-23':{
      steps:['互不相等且最大为 28，八个班从大到小的上限是 28 到 21，合计 196。','实际只少 1 棵。前七个位置谁减 1 都会与下一位相等，只能把 21 减到 20。','只给①，首尾改为 29 和 19 也行。只给②，末两位改为 21 和 21 也行。'],
      miss:{A:'两端取 28、20 或 29、19，中间都放 27 至 22。两组互异、总数相同，最小值却不同。',B:'前六班取 28 到 23。余下 42 棵可分为 22 和 20，也能分为 21 和 21。最大值都为 28。',D:'只给①可以让最大班再多种 1 棵，最小班少种 1 棵。总数不变，最小值却变了。',E:'每个位置离上限的差都非负，八个差相加只有 1。互异又排除了前七个位置。'}
    },
    'zt2023-2':{
      steps:['两组比都含甲。把甲固定为 3 份，乙就是 4 份，丙就是 6 份。','丙的利润为 $3000\\times 6/4=4500$ 万元。']
    }
  };
  function wrongReason(q,choice,proof){
    if(proof?.corrected||!choice||choice===q.ans)return '';
    if(q.id==='j2022-43')return {A:'北一捐，乙就要求捐西。可丙的意愿落空，西一定没捐。',B:'捐中会带出北，再带出西，和丙的意愿落空冲突。',D:'西一捐，丙的承诺就成立了。',E:'南一捐，丁要求捐北或中，走哪条路都会带出西。'}[choice];
    if(proof?.miss?.[choice])return esc(proof.miss[choice]);
    const i=LET.indexOf(choice);
    if(q.id==='zt2010-9'){
      const p=115+5*i,lost=10*(p-120)**2;
      return '定价 '+p+' 元，每件赚 '+(p-90)+' 元，卖出 '+(150-p)*10+' 件，共赚 '+(9000-lost)+' 元。比定价 120 元少赚 '+lost+' 元。';
    }
    if(q.id==='zt2023-2'){
      const p=[5000,4500,4000,3500,2500][i];
      return '按你选的 '+p+' 万元倒推，甲应为 '+p/2+' 万元。但从乙的 3000 万元倒推，甲只能是 2250 万元。';
    }
    if(q.id==='zt2025-12'){
      const p=[2400,2100,1800,1200,1000][i];
      return '你选的 '+p+' 万元，就算给丙两成也只有 '+p/5+' 万，够不到 460 万。';
    }
    const blast=q.blasts?.[choice]?.replace(/^(错因|错误|误区|错项|错误原因)[：:]\s*/,'');
    if(blast && blast.length>9)return blast;
    if(q.kind==='cond'){
      const cases={A:[1,0,1],B:[0,1,1],C:[0,0,1],D:[1,1,1],E:[0,0,0]};
      const i=cases[q.ans].findIndex((v,j)=>v!==cases[choice][j]);
      if(i>=0)return ['只给①','只给②','①②联合'][i]+'时，'+(cases[q.ans][i]?'已经足够。试着从这个条件直接推出目标。':'仍不充分。找一个满足条件却不满足结论的例子。');
    }
    return '';
  }
  // 提示从题面出发，不能拿母题里的数值或人名替另一道题作解释。
  const cues={
    'm-ratio':'圈出每个百分数后面的基数。若只问比值，先设总量为 100 或分母的公倍数。',
    'm-work':'把总工作量定为 1。按人员变化切段，每段只写效率之和乘时间。',
    'm-move':'画出两人的起点和终点。相遇看两人合走的路，追及看两人缩小的间距。',
    'm-avg':'先把平均数乘回人数，得到能相加的总量。若人数有重叠，先扣掉重复计数。',
    'm-eqapp':'把所求量写在等号左边，再找题干里能用两种方式表示的同一个总量。',
    'm-real':'先圈取值范围。整数问题查余数和边界，绝对值问题把零点标到数轴上。',
    'm-alg':'先看目标式是否只需要和、积或比值。能整体代入就不必把每个未知数解出来。',
    'm-ineq':'先查分母和变量的符号，再决定能否乘过去。遇到最值，最后要检查等号能不能取到。',
    'm-seq':'先写前三项，比较相邻两项的差和比。求和时再看相邻项能否抵消。',
    'm-plane':'把题面给出的等长、平行、直角标出来。求面积比时先找共底或共高。',
    'm-ana':'把等距、相切改写成距离关系。求极值先画出动点能走到的边界。',
    'm-solid':'先画过中心的截面找长度。切割前后体积守恒，表面积还要算新增的面。',
    'm-comb':'交换两个对象，算不算新结果？先决定是否计顺序，再安排限制最多的位置。',
    'm-prob':'先写清一次结果是什么，确认是否等可能。出现“至少一次”时，先数一次也没有的情况。',
    'm-stat':'先看问中心还是离散程度。整体平移会改变均值，但每个数与均值的差不变。',
    'l-cond':'圈出“如果”和“只有”。先从已知为真的前件往后推，或从为假的后件往回推。',
    'l-weak':'把结论和唯一依据分开写。保持依据为真，找能让结论站不住的另一种解释。',
    'l-assm':'先找结论新增的对象或关系。否定候选条件，看原论证还能不能成立。',
    'l-match':'先标出不能同组和只能出现一次的对象。从可选位置最少的那个开始。',
    'l-struct':'删掉题材，保留“所有、有些、如果、否定”的顺序，再比选项的推理方向。',
    'l-num':'把总数和每组的上下限写在一起。从最紧的限制开始，数还剩几个名额。',
    'l-infer':'看清要找必然、可能还是不能推出。要推翻“必然”，只需一个符合全部条件的反例。',
    'l-order':'先排有明确先后的对象。一个位置前后各要留几个空位，决定它最早和最晚在哪。',
    'l-sup':'先看结论比已知事实多说了什么。找能把这两端接起来的选项。',
    'l-expl':'把看似冲突的两个事实并排写下。正确选项必须让二者同时成立。',
    'l-truth':'先找互为否定的两句话。它们恰占一真一假，再用题目给的真假总数处理剩下的话。'
  };
  function entryCue(c){
    const {q,m,rep,pair}=c;
    if(q.id==='zt2025-12')return '选项都是整百，题里又有股份比。把丙设成 5 股，刚好消掉 2.4 的小数。三人共几股？扫一眼谁能被这个数整除。注意只有八成按股分。';
    if(q.id==='j2022-43')return '只数甲乙丙丁四句话里的村名。每出现两次就划掉一对。剩下的先留着，再看唯一没实现的那句话。';
    if(caseFor(q))return caseFor(q).hint;
    if(rep)return m.cue;
    if(pair)return m.hint;
    const signal=window.FieldCue?.(q,m);
    if(signal)return signal;
    if(q.kind==='cond')return '先把目标改成可检验的条件。分别只保留①、②，试着找一个满足条件却推翻目标的例子。';
    return cues[q.t];
  }
  function reference(q){
    if(subject==='logic'){
      const rules={
        'l-cond':['充分与必要','如果 P 就 Q，写 P → Q。只有 P 才 Q，写 Q → P。P → Q 等价于 ¬Q → ¬P，不能从 Q 倒推 P。'],
        'l-truth':['矛盾与反对','“所有人都去”的否定是“至少一人不去”。“所有人都不去”更强，两句全称判断可以同时为假。'],
        'l-assm':['否定检验','把选项否定后放回题干。若原来的理由仍能支持结论，这个条件就不是必需的。'],
        'l-struct':['推理形式','P → Q 与 P 可推出 Q，与 ¬Q 可推出 ¬P。只有 Q 或只有 ¬P，都不足以确定另一端。'],
        'l-infer':['量词和否定','¬∀ 等价于 ∃¬。“并非都”是“有的不是”。“有些”只保证至少一个，不能默认两句话说的是同一个人。'],
        'l-match':['排除与名额','¬(甲 ∧ 乙) 等价于 ¬甲 ∨ ¬乙，只说明不能同时选。再有甲 ∨ 乙，才能确定恰选一个。'],
        'l-order':['位置边界','总共 n 个位置，前面至少有 a 个、后面至少有 b 个，位置就在 a+1 到 n−b 之间。'],
        'l-num':['从反面计数','总共 n 个选 k 个，也就是排除 n−k 个。把每条“至多”改写成至少要排除多少个。'],
        'l-sup':['搭桥与加强','由 A 推 B，补上 A → B 可以直接连接。只重复 A，并不能补上缺失的关系。'],
        'l-weak':['因果方向','A 和 B 同时出现，可能是 A 导致 B、B 导致 A，或有第三个因素同时影响两者。先看题干主张哪一条。'],
        'l-expl':['解释差异','若总量上升、比例下降，先查分母是否增长更快。解释必须保留题中给出的两个事实。']
      };
      const [title,text]=rules[q.t];
      return '<details class="fb-formula"><summary>方法速查 · <b>'+title+'</b></summary><div class="fb-formula-note">'+text+'</div></details>';
    }
    return '<details class="fb-formula" data-topic="'+q.t+'"><summary>公式速查 · <b>'+esc(topicName(subject,q.t))+'</b></summary><div class="fb-formula-note">正在载入公式…</div></details>';
  }
  function bindReference(result,q){
    const panel=result.querySelector('[data-topic]');
    if(!panel)return;
    panel.ontoggle=()=>{
      if(!panel.open||panel.dataset.ready)return;
      const box=panel.querySelector('.fb-formula-note');
      box.textContent='公式未载入时，可收起后重试。';
      loadMathFormulas(bank=>{
        if(!box.isConnected)return;
        const groups=bank[q.t]?.groups||[];
        const text=[q.tag,q.sub,q.stem,q.tracks?.fast].join(' ');
        const score=g=>g.items.reduce((n,item)=>n+(text.includes(item.k)?4:0),0)+
          (g.name.match(/[\u4e00-\u9fa5]{2}/g)||[]).filter(w=>text.includes(w)).length;
        box.innerHTML=[...groups].sort((a,b)=>score(b)-score(a)).map((g,i)=>
          '<details '+(i?'':'open')+'><summary>'+esc(g.name)+'</summary>'+g.items.map(item=>
          '<p><b>'+esc(item.k)+'</b><br>'+esc(item.f)+(item.n?'<br>'+esc(item.n):'')+'</p>').join('')+'</details>').join('');
        panel.dataset.ready='1';typeset(box);
      });
    };
  }
  function dividendGuide(c){
    return `<h2>股份比有小数，先把丙放大到 5 股</h2>
      <p>甲是丙的 2.4 倍，乙是 3 倍。这样甲、乙、丙就是 <b>12、15、5</b> 股，合计 <b>32</b> 股。</p>
      <div class="fb-sprint"><b>蒙猜 · 扫一眼整除</b>
        <p>选项全是整百。划掉末尾两个 0，只看谁是 <b>8 的倍数</b>。</p>
        <div class="fb-eliminate" aria-label="各选项去掉末尾两个零">${[24,21,18,12,10].map((n,i)=>'<span class="'+(n%8?'':'keep')+'">'+LET[i]+'<b>'+n+'</b></span>').join('')}</div>
        <p>只有 24＝8 × 3，赶时间先押 A。</p>
        <details><summary>为什么从 32 变成 8？</summary><p>100＝4 × 25，已经提供了一个 4。要凑够 32，还差一个 8。25 是奇数，剩下的 8 得全部由前面的数提供。</p></details></div>
      <details class="fb-formula"><summary>只有八成按股分，整除未必成立</summary><p>比如总额 120 万，八成是 96 万，正好每股 3 万，但 120 并不是 32 的倍数。</p></details>
      <div class="fb-transfer"><b>稳拿这题 · 每 120 万丙拿多少？</b>
        ${bridge(c)}
        <p>平分的 24 万拿 8 万，按股的 96 万拿 5 × 3＝15 万。一共 23 万。题里给了 460 万，恰好是 20 份，所以总额是 120 × 20＝2400 万。</p></div>
      <details class="fb-formula"><summary>考场怎么想到 120？</summary><div class="fb-formula-note">按股的 80% 要拆成 32 份，先试总额 40，刚好每股 1。剩下的 8 要三人平分，把总额乘 3 就能全用整数算。</div></details>
      <details class="fb-formula"><summary>另一条路 · 用第二大的 2100 排除</summary><div class="fb-formula-note">丙平分拿 20% ÷ 3，不到 7%。按股拿 80% × 5 ÷ 32＝12.5%。两笔加起来不到两成。2100 万的两成才 420 万，B 到 E 都够不到 460 万。</div></details>
      <small>蒙猜出处 · 胡凯数学第 17 讲 06:05、5 月 30 日直播 1:11:29</small>`;
  }
  function villageGuide(c){
    return `<h2>四句话里，哪些村名没消完？</h2>
      <div class="fb-sprint"><b>蒙猜 · 同名两两划掉</b>
        <p>只数四个人的意愿。中、西、南各出现两次，北有三次，划掉一对还剩一个。</p>
        <div class="fb-eliminate" aria-label="村名抵消后的候选"><span class="keep">A<b><del>北北</del>北</b></span><span>B<b><del>中中</del></b></span><span class="keep">C<b>东</b></span><span>D<b><del>西西</del></b></span><span>E<b><del>南南</del></b></span></div>
        <p>先盯 A 北塔和 C 东山。词频只能帮你猜，不能证明谁入选。</p></div>
      <div class="fb-transfer"><b>定答案 · 抓“除丙以外”</b>
      <p>丙说“捐东或南，就捐西”。这句话落空，说明<b>东、南至少捐一个，西没捐</b>。</p>
      ${bridge(c)}
      <p>乙说有北就有西。西没捐，北也没捐，A 出局。甲说有中就有北，中也没捐。</p>
      <p>丁要求捐南就得捐北或中。两村都没捐，南也不行。东、南只剩<b>东山 C</b>。</p></div>
      <details class="fb-formula"><summary>压成一行逻辑符号</summary><div class="fb-formula-note">丙假得 (东 ∨ 南) ∧ ¬西。<p>¬西 → ¬北 → ¬中。由 ¬北 ∧ ¬中 得 ¬南，故东。</p>换题碰到“如果 P 就 Q”落空，先写 P 真、Q 假，再沿其他真条件倒推。</div></details>
      <small>胡凯逻辑蒙猜第 4 讲 · 10:13 猜法，12:29 起核验</small>`;
  }
  function guideBody(c){
    const {q,m,rep,pair}=c;
    if(q.id==='zt2025-12')return dividendGuide(c);
    if(q.id==='j2022-43')return villageGuide(c);
    if(q.id==='g2021-50')return '<h2>先数外援要覆盖几个国家</h2><p>'+solution(q)+'</p>';
    const proof=window.FieldMath?.[q.id]||mathProofs[q.id];
    const steps=proof?.steps || (rep?[m.step,m.proof]:pair?[m.bridge]:null);
    const plus=q.plus;
    const points=subject==='logic'&&plus?.point;
    const fast=q.tracks?.fast;
    const paragraphs=lines=>lines.map(line=>'<p>'+esc(line)+'</p>').join('');
    const argument=steps?paragraphs(steps):points?.length?paragraphs(points):
      '<div class="fb-fast">'+protectMathLT(fast||q.sol)+'</div>';
    const transfer=rep?m.rule:pair?m.rule:plus?.intuition||plus?.model;
    return '<h2>从哪下手</h2><p>'+esc(entryCue(c))+'</p>'+reference(q)+
      '<div class="fb-proof">'+argument+'</div>'+
      (transfer?'<div class="fb-transfer">'+esc(transfer)+'</div>':'');
  }
  function showGuide(c,issue){
    const {q,choice}=c;
    const math=q.kind==='cond';
    const custom=q.id==='zt2024-20'||q.id==='g2024-29';
    const card=caseFor(q),quick=fastGuide(c);
    if(card&&!seenFast[q.id]){seenFast[q.id]=1;saveBook();}
    const body=!custom?(card?'':guideBody(c)):math?`
      <h2>距离差的最大值等于两点间距</h2>
      <p>把 $x$ 当作起点。直接走到 $a$，路程不会超过先到 $1$ 再到 $a$ 的路程。</p>
      <details class="fb-formula">
        <summary>用到的公式 · <b>三角不等式</b></summary>
        <div class="fb-formula-note">
          <b>两段路相加，至少和直达一样长。</b>
          <p>$|u+v|\\le |u|+|v|$</p>
          <p>比如向右走 5 步，再向左走 2 步。共走了 7 步，离起点却只有 3 步。两段同向或其中一段为零时，等号成立。</p>
          <b>为什么在这里拆出 1？</b>
          <p>题里要减去 $|x-1|$，所以先把它凑出来。在 $x-a$ 中减去 1 再加回 1，值不变。</p>
          <p>$x-a=(x-1)+(1-a)$</p>
          <p>取 $u=x-1$，$v=1-a$，套用上式。再从两边减去 $|x-1|$，左边恰好就是 $f(x)$。</p>
          <div class="fb-formula-ref"></div>
        </div>
      </details>
      <div class="fb-deduce">$|x-a|\\le |x-1|+|1-a|$<br>所以 $f(x)\\le |1-a|$。</div>
      <p><b>上界能取到吗？</b> 从 $1$ 出发，两条路线完全重合。此时 $f(1)=|1-a|$，正好取到上界。检验这一点，就检验了最坏情况。</p>
      <p>题目等价于 $|1-a|\\le 1$，即 $a$ 离 $1$ 不超过一个单位。</p>
      <div class="fb-range" role="img" aria-label="条件一要求 a 不小于零，条件二要求 a 不大于二，交集是闭区间零到二">
        <span>0</span><span>1</span><span>2</span>
      </div>
      <p>① 只挡住左边，仍可取 $a=3$。② 只挡住右边，仍可取 $a=-1$。两次都有 $f(1)=2$。合起来恰好留下 $[0,2]$，选 C。</p>
      <div class="fb-transfer">换成 $|x-u|-|x-v|$ 也一样。求最大值就取 $x=v$，求最小值就取 $x=u$，两种取法正好让减号右边、左边的距离分别归零。</div>`:`
      <h2>丙能推出自己的否定，先排除丙</h2>
      <div class="fb-deduce fb-chain" aria-label="选丙由条件二推出不选甲，再由条件三推出不选丙">
        丙 <span class="fb-arrow">② →</span> ¬甲 <span class="fb-arrow">③ →</span> ¬丙
      </div>
      <p>③ 写成 <b>（¬甲 ∨ ¬戊）→ ¬丙</b>。前件是“或”，② 推出的“不选甲”就足以触发③，无需判断戊。</p>
      <h2>还剩一个淘汰名额，谁占用？</h2>
      <p>① 的“至多选一个”即 <b>¬(乙 ∧ 丁)</b>，等价于 <b>¬乙 ∨ ¬丁</b>。乙、丁至少淘汰一个。五选三，丙已出局，最多再淘汰一个。</p>
      <div class="fb-deduce">甲、戊必选 ＋ 乙丁二选一</div>
      <p>丙不选，乙丁恰选一个，故乙、丙、丁恰选其一，选 D。</p>
      <div class="fb-transfer">“恰好”来自总人数。若改成五选二，只选甲和戊也合规，乙丁就可以一个都不选。</div>`;
    const opts=$('#fbOpts');
    if(!math){
      opts.classList.add('fb-picked');
      opts.insertAdjacentHTML('afterend',button('expand','查看全部选项','fb-expand'));
    }
    const result=$('#fbResult');
    result.innerHTML=`<section id="fbGuide">
      ${issue?'<div class="fb-miss">'+issue+'</div>':''}${quick}${body}${card?'':bridge(c)}${card&&!custom&&!['zt2025-12','j2022-43'].includes(q.id)?reference(q):''}</section>`;
    const after=$('#fbAfter');
    after.innerHTML=`<div class="fb-notes"><details id="fbFull"><summary>原题解析</summary><div class="sol">${solution(q)}</div></details></div>
      <div id="fbContinue">${actions(c)}</div>`;
    typeset(result);typeset(after);
    bindReference(result,q);
    const formula=q.id==='zt2024-20'&&result.querySelector('.fb-formula');
    if(formula)formula.addEventListener('toggle',()=>{
      if(!formula.open || formula.dataset.loaded)return;
      formula.dataset.loaded='1';
      loadMathFormulas(bank=>{
        const ref=formula.querySelector('.fb-formula-ref');
        const entry=bank['m-real']?.groups.flatMap(g=>g.items).find(item=>item.k==='三角不等式');
        if(!entry || !ref.isConnected)return;
        ref.innerHTML='<small>公式手册 · 完整形式</small>'+esc(entry.f);
        typeset(ref);
      });
    });
    const pane=result.closest('.fb-desk-r');
    if(pane&&getComputedStyle(pane).overflowY==='auto')pane.scrollTop=0;
    else if(result.getBoundingClientRect().top>innerHeight*.38)jump(root.querySelector(".fb-option:is(.correct,.wrong)")||result);
  }
  function showReason(c){
    const {q,m,mode,rep,pair,choice}=c;
    const proof=window.FieldMath?.[q.id]||mathProofs[q.id]||window.FieldLogic?.[q.id];
    const issue=wrongReason(q,choice,proof);
    if(proof?.marks){
      const source=$('#fbSource');
      $('.stem',source).innerHTML=questionBody(q,proof.marks);
      typeset(source);
      if(source.querySelector('.fb-gloss'))$('.fb-meta',root).insertAdjacentHTML('beforeend',
        '<button type="button" data-do="notes" class="fb-toggle" aria-pressed="false">显示批注</button>');
    }
    showGuide(c,issue);
  }
  function jump(node){
    const top=(document.querySelector('.top')?.offsetHeight||0)+8;
    window.scrollBy(0,node.getBoundingClientRect().top-top);
  }
  function actions({m,mode,q}) {
    if(mode==='盲测')return button('next',queue.length?'下一题 →':'查看本组记录','fb-go');
    if(day)return button('home','‹ 回到带读','fb-link');
    const related=window.FieldFast?.related(subject,book,q,id=>!!(records[id]||seenFast[id]))||
      m.items.filter(x=>x.id!==q.id).map(x=>({x,label:'同考点',note:m.cue}));
    let [first,...more]=related;
    const pm=(subject==='math'||subject==='logic')?pairGroups()?.map.get(q.id):null;
    const mateQ=pm?.mate?book.owner.get(pm.mate.id)?.items.find(x=>x.id===pm.mate.id):null;
    if(mateQ){
      more=related.filter(r=>r.x.id!==mateQ.id);
      first={x:mateQ,label:'同招对照',note:pm.group.name};
    }
    const home=button('directory','返回目录','fb-link');
    if(!first)return home;
    const {x,label,note}=first;
    const title=caseFor(x)?.title||book.owner.get(x.id).title;
    const kicker=label==='同招对照'?label:'下一题 · '+label;
    const main=button('extra',`<small>${esc(kicker)}　${esc(x.src)}</small><strong>${esc(title)} →</strong>${note&&note!==title?'<span>'+esc(note)+'</span>':''}`,'fb-transfer',x.id);
    const list=more.map(({x,label,seen})=>button('extra',
      `<small>${esc(x.src)} · ${esc(label)}　${records[x.id]?(records[x.id].last.ok?'已答对':'待复习'):seen?'已看':'未做'}</small><span class="fb-preview">${caseFor(x)?esc(caseFor(x).title):recordPreview(x)}</span>`,'fb-hit',x.id)).join('');
    return main+'<div class="fb-more">'+home+(list?'<details><summary>更多关联题（'+more.length+'）</summary>'+list+'</details>':'')+'</div>';
  }
  function filterPicker(pick){
    if(!pick)return;
    const input=pick.querySelector('.fd-find');
    const chip=pick.querySelector('.fd-chip.is-on');
    const kw=(input?.value||'').trim().toLowerCase();
    const sec=chip?chip.dataset.sec:'';
    let any=false;
    for(const b of pick.querySelectorAll('.fd-jump')){
      const hit=(!kw||(b.dataset.q||'').includes(kw))&&(!sec||b.dataset.sec===sec);
      b.hidden=!hit;if(hit)any=true;
    }
    for(const s of pick.querySelectorAll('.fd-sec'))s.hidden=![...s.querySelectorAll('.fd-jump')].some(b=>!b.hidden);
    const empty=pick.querySelector('.fd-empty');
    if(empty)empty.hidden=any;
  }
  function click(e) {
    const chip=e.target.closest('.fd-chip');
    if(chip){
      const pick=chip.closest('.fd-pick');
      if(pick){
        for(const c of pick.querySelectorAll('.fd-chip'))c.classList.toggle('is-on',c===chip);
        filterPicker(pick);
      }
      return;
    }
    const b=e.target.closest('[data-do]');
    if(!b)return;
    if(b.tagName==='A')e.preventDefault();
    const v=b.dataset.v, m=book?.owner?.get(v);
    if(b.closest('.fs-audit'))directoryAnchor={id:v,top:b.getBoundingClientRect().top,audit:b.closest('.fs-audit>details')===root.querySelector('.fs-audit>details')?0:1};
    if(b.closest('#fbList,.fs-list'))directoryAnchor={id:v,top:b.getBoundingClientRect().top};
    switch(b.dataset.do) {
      case 'edition':
        day=!day;dayState().enabled=day;
        if(!day&&entry.get('day')==='1'){
          const url=new URL(location.href);
          url.searchParams.delete('day');url.searchParams.delete('s');url.searchParams.delete('sample');entry.delete('day');
          history.replaceState(history.state,'',url);
        }
        open(subject);break;
      case 'dayStep':dayState()[subject]=Number(v);saveBook();position=0;home();break;
      case 'dayBlind':dayState().blind=!dayState().blind;saveBook();position=0;home();break;
      case 'unseen':unseenOnly=!unseenOnly;position=0;home();break;
      case 'lane':unseenOnly=false;sprint[subject]=v;saveBook();position=0;directoryAnchor=null;home();break;
      case 'fast':case 'fastRead':{
        const q=m.items.find(x=>x.id===v);
        if(current&&lane()!=='全部题型'){sprint[subject]=caseFor(q).kind;position=0;unseenOnly=false;directoryAnchor=null;}
        ask(q,m,'快选');
        if(b.dataset.do==='fastRead'){recent[subject].answered=true;recent[subject].direct=true;saveBook();reveal(current,'');}
        break;
      }
      case 'resume':{
        const last=recent[subject],q=m.items.find(t=>t.id===v);
        ask(q,m,q===m.rep?'母题':q===m.pair?'对照题':'考点练习');
        if(last.direct){recent[subject]=last;saveBook();reveal(current,'');}
        else if(last.answered&&records[v]){
          recent[subject].answered=true;saveBook();
          reveal(current,records[v].last.choice);
        }
        break;
      }
      case 'directory':case 'home':home();break;
      case 'tab':open(v);break;
      case 'lesson':book.act(v);break;
      case 'swap':swap(book.owner.get(b.closest('.fb-cover').dataset.id));break;
      case 'follow':ask(m.pair,m,'对照题');break;
      case 'read':ask(m.rep,m,'母题');break;
      case 'extra':ask(m.items.find(q=>q.id===v),m,m.rep.id===v?'母题':m.pair.id===v?'对照题':'考点练习');break;
      case 'pair':ask(current.m.pair,current.m,'对照题');break;
      case 'hint':hint();break;
      case 'pick':answer(v);break;
      case 'show':answer('');break;
      case 'notes':{
        const bare=$('#fbSource').classList.toggle('bare');
        b.textContent=bare?'显示批注':'收起批注';
        b.setAttribute('aria-pressed',String(!bare));
        break;
      }
      case 'expand':{
        const compact=$('#fbOpts').classList.toggle('fb-picked');
        b.textContent=compact?'查看全部选项':'只看作答结果';
        b.setAttribute('aria-expanded',String(!compact));jump($('#fbOpts'));break;
      }
      case 'test':test(current?.m);break;
      case 'next':next();break;
      case 'log':log();break;
    }
  }
  function mount(node) {
    root=node;
    syncHdr();
    const topEl=document.querySelector('.top');
    if(topEl && window.ResizeObserver){
      hdrObs=new ResizeObserver(syncHdr);
      hdrObs.observe(topEl);
    }
    window.addEventListener('resize',syncHdr);
    ignorePop=false;
    window.addEventListener('popstate',onPop);
    root.onclick=click;
    root.onkeydown=e=>{
      if(e.target.type==='search' && e.key==='Enter' && !e.isComposing) e.target.blur();
    };
    root.oninput=e=>{
      if(e.target.id==='fbSearch'){query=e.target.value.trim();list();}
      else if(e.target.classList.contains('fd-find'))filterPicker(e.target.closest('.fd-pick'));
    };
    // 展开选组器时把当前组滚到可视区中间，长列表里也能立刻看到上次位置。
    node.addEventListener('toggle',e=>{
      const d=e.target;
      if(!d.classList?.contains('fd-pick')||!d.open)return;
      const box=d.querySelector('.fd-index'),cur=d.querySelector('.fd-jump.is-cur');
      if(!box||!cur||box.scrollHeight<=box.clientHeight+4)return;
      const br=box.getBoundingClientRect(),cr=cur.getBoundingClientRect();
      box.scrollTop+=(cr.top+cr.height/2)-(br.top+br.height/2);
    },true);
    open(subject);
  }
  function close(){
    if(hdrObs){hdrObs.disconnect();hdrObs=null;}
    window.removeEventListener('resize',syncHdr);
    window.removeEventListener('popstate',onPop);
    clearSub();
    token++;root=null;current=null;book=null;
  }
  function stem(q) {
    const table = rows => '<table class="fb-evidence">'+rows.map(row=>'<tr>'+row.split(' ').map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>';
    let i=0;
    switch(q.id){
      case 'j2021-46':case 'j2021-47':return q.stem.replace('已知：',table(['· · · 4D 4F','5A 5B 5C 5D 5F'])+'已知：');
      case 'j2023-39':return q.stem.replace('<br>',table(['卡片 ① ② ③ ④','正面 季节 节气 季节 节气','反面 成语 诗句 成语 成语']));
      case 'g2025-41':return q.stem.replace(/“”/g,()=> '“'+['▦▨⊠▤▣','⊠※▤▣■','※▤▣▦■','▤⊠※▨■'][i++]+'”');
      case 'g2025-44':return q.stem.replace(/①②③④⑤对应情况.*?根据/,table(['描述 ① ② ③ ④ ⑤ 正确数','一 乙 甲 丁 丁 丙 2','二 丙 甲 乙 甲 丁 2','三 甲 丙 丁 乙 甲 3'])+'根据');
      default:return q.stem;
    }
  }
  function solution(q){
    const fix=window.FieldMath?.[q.id];
    if(fix?.corrected)return fix.steps.map(t=>'<p>'+esc(t)+'</p>').join('');
    if(/^g2021-(27|33|34|50)$/.test(q.id))return q.id==='g2021-50'?'外援共五人，须覆盖四个外国。乙丁辛占两个国家，戊庚只能各占一个新国家，所以乙、庚不同国。':q.sol;
    return formatSol(subject,q.miniTest?{...q,miniTest:null}:q,null);
  }
  function test(focus) {
    queue=[];round=[];
    const pool=book.eligible.filter(q=>q!==current?.q && q!==focus?.rep);
    const fresh=pool.filter(q=>!known(q));
    function draw(match){
      const valid=q=>!queue.includes(q)&&(!q.grp||!queue.some(p=>p.grp===q.grp));
      const options=fresh.filter(valid), selected=options.filter(match);
      const source=selected.length?selected:options.length?options:pool.filter(valid);
      queue.push(source[Math.floor(Math.random()*source.length)]);
    }
    if(focus && fresh.includes(focus.pair)) queue.push(focus.pair);
    else draw(q=>focus ? focus.items.includes(q) : records[book.owner.get(q.id).rep.id]);
    const center=focus||book.owner.get(queue[0].id);
    draw(q=>book.owner.get(q.id)!==center&&book.owner.get(q.id).section===center.section);
    draw(q=>book.owner.get(q.id).section!==center.section);
    for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]];}
    next();
  }
  function next(){
    if(!queue.length){log(round);return;}
    const q=queue.shift();
    ask(q,book.owner.get(q.id),'盲测');
  }
  // 共用材料题保留背景和本问，否则同一组看上去完全一样。
  function recordPreview(q) {
    const text=stem(q);
    if(q.grp && q.ask && text.endsWith(q.ask)) {
      const lead=richPreviewHtml({stem:text.slice(0,-q.ask.length)},16);
      return lead+' '+richPreviewHtml(q,42,true);
    }
    return richPreviewHtml({stem:text},64);
  }
  function log(items, filter='', offset=0) {
    if($('#fbList'))position=window.scrollY;
    pushSub();
    current=null;
    const all=items||book.eligible.filter(q=>records[q.id]).map(q=>({q,...records[q.id].first})).sort((a,b)=>b.at-a.at);
    const independent=mode=>all.filter(a=>a.mode===mode&&a.type==='独立');
    const score=a=>a.choice ? (a.ok?'答对':'答错') : '未作答';
    const tally=a=>a.length ? a.filter(x=>x.ok).length+' / '+a.length : '暂无记录';
    const rows=all.map(a=>{
      const q=a.q, r=records[q.id], retry=!items && r.last.at!==r.first.at;
      const method=book.owner.get(q.id);
      const topic=q.sub||q.tag||topicName(subject,q.t);
      const source=q.src.replace('管理类真题','管综').replace('经济类真题','经综');
      const status=a.mode+' · '+a.type+' · '+score(a)+(retry?'　重做'+score(r.last):'');
      const search=[source,q.src,q.id,topic,q.tag,topicName(subject,q.t),method.title,status,
        cleanPreview({stem:[stem(q),q.c1,q.c2].join(' ')})].join(' ').toLowerCase();
      const html=button('retry',`<span class="fb-source">${esc(source)}</span>
        <span class="fb-topic">${esc(topic)}</span>
        <span class="fb-preview">${recordPreview(q)}</span>
        <small>${esc(status)}</small><span class="fb-redo">重做 ›</span>`,'fb-record',q.id);
      return {q,search,html};
    });
    paint(back()+'<h1>'+(items?'本组结果':'作答记录')+'</h1><div class="fb-sheet fb-summary">'+
      '<div><small>盲测独立首答</small><strong>'+tally(independent('盲测'))+'</strong></div>'+
      (!items?'<div><small>对照题独立首答</small><strong>'+tally(independent('对照题'))+'</strong></div>':'')+
      button('test','独立练习 · 3 题','fb-go')+
      '<small>隐藏方法名称，混排不同题型。做完后按题目回看错项和原解析。</small>'+
      '<small>仅统计首次独立作答。看提示、看解析和重做不计入。</small></div>'+
      (!items && rows.length?'<input type="search" id="fbFind" aria-label="搜索作答记录" placeholder="搜题干、考点、年份题号或答错">':'')+
      '<div id="fbHistory"></div>');
    const field=$('#fbFind',root), results=$('#fbHistory',root);
    function draw() {
      const words=normSearchKw((field?.value||'').replace(/(\d{4})年\s*/g,'$1 '));
      const exact=words.length===2 && /^20\d\d$/.test(words[0]) && /^\d{1,2}$/.test(words[1]);
      const matches=rows.filter(({q,search})=>exact ? q.id.endsWith(words.join('-')) : words.every(w=>search.includes(w)));
      results.innerHTML=matches.map(row=>row.html).join('') ||
        '<p class="fb-note">'+(rows.length?'没有匹配的记录，试试题干里的关键词。':'做完一道题，就能在这里看到题干和首答结果。')+'</p>';
      markRecent();typesetChunked(results,'.fb-preview',true);
    }
    if(field){field.value=filter;field.oninput=draw;}
    draw();
    window.scrollTo(0,offset);
    results.onclick=e=>{
      const b=e.target.closest('[data-do="retry"]');
      if(!b)return;
      e.stopPropagation();
      const q=rows.find(row=>row.q.id===b.dataset.v).q;
      const y=window.scrollY, term=field?.value||'';
      ask(q,book.owner.get(q.id),'重做');
      const link=$('[data-do="home"]',root);
      link.textContent=items?'‹ 本组结果':'‹ 作答记录';
      link.onclick=ev=>{ev.stopPropagation();log(items,term,y);};
    };
  }
  document.addEventListener('av:bundle',e=>{
    if(day&&subject==='logic'&&e.detail?.subj==='logic')window.FieldDay?.fillPlus?.(root);
    const box=root?.querySelector('#fbFull .sol');
    if(box&&e.detail.subj===subject&&current){
      box.innerHTML=solution(current.q);typeset(box);
      const guide=root.querySelector('#fbGuide .fb-proof');
      if(guide){
        const replacement=document.createElement('div');
        replacement.innerHTML=guideBody(current);
        const fresh=replacement.querySelector('.fb-proof');
        guide.replaceWith(fresh);typeset(fresh);
        const transfer=replacement.querySelector('.fb-transfer');
        if(transfer&&!root.querySelector('#fbGuide .fb-transfer')){
          fresh.after(transfer);typeset(transfer);
        }
      }
    }
  });
  return {mount,home,close};
})();
