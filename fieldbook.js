'use strict';
window.Fieldbook = (() => {
  const key = 'av.field.v1';
  const state = load(key,{subject:'math', log:{}, seen:{}});
  const saveBook = () => store(key,state);
  const records = state.log;
  let root, book, current, query='', position=0, queue=[], round=[], subject=state.subject, token=0;
  let hdrObs=null, fbDepth=0, ignorePop=false;
  const button = (act,label,cls='',value='') => '<button type="button" class="'+cls+'" data-do="'+act+'" data-v="'+value+'">'+label+'</button>';
  const back = () => '<div class="fb-line">'+button('home','‹ 全部题型','fb-link')+'<span>'+SUBJ[subject].name+' · 真题速解</span></div>';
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
  const tabs=()=>'<div class="fb-tabs" aria-label="科目">'+Object.entries(subjects).map(([k,name])=>
    '<button type="button" data-do="tab" data-v="'+k+'" aria-pressed="'+(subject===k)+'" class="'+(subject===k?'active':'')+'">'+name+'</button>').join('')+'</div>';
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
  function home() {
    if (!root?.isConnected || !book) return;
    current=null;
    clearSub();
    if(book.library) return book.home();
    const count=book.eligible.filter(q=>records[q.id]).length;
    paint(tabs()+cover()+
    `<div class="fb-line"><h2>${book.methods.length} 种方法</h2>${button('log','作答记录'+(count?' · '+count:'')+' ›','fb-link')}</div>
    <div class="fb-find"><input id="fbSearch" type="search" enterkeyhint="search" autocomplete="off" aria-label="查找题型" placeholder="搜题干、方法或题号" value="${esc(query)}">
    <select id="fbSection" aria-label="选择题型"><option value="">全部题型</option>${[...new Set(book.methods.map(m=>m.section))].map(k=>'<option '+(section===k?'selected':'')+'>'+k+'</option>').join('')}</select></div>
    <div id="fbList"></div><p class="fb-note">收录 ${book.eligible.length} 道真题，另有 ${book.total-book.eligible.length} 道标记跳过或答案待核。每种方法精讲一题，配一道对照题，其余按考点归档。</p>`,false);
    $('#fbSection',root).onchange=e=>{section=e.target.value;list();};
    list();
    typeset($('.fb-feature',root));
    window.scrollTo(0,position);
  }
  function list() {
    const sections = new Map(), words=normSearchKw(query.replace(/(\d{4})年\s*/g,'$1 '));
    const exact=words.length===2 && /^20\d\d$/.test(words[0]) && /^\d{1,2}$/.test(words[1]);
    const hits=[];
    for (const m of book.methods) {
      if(section && section!==m.section)continue;
      if(words.length){
        const method=[m.title,m.section,m.cue,m.rule,m.contrast?.title].join(' ').toLowerCase();
        const own=words.every(w=>method.includes(w));
        for(const q of m.items){
          const text=[q.src,q.id,q.tag,q.sub,q.stem,q.c1,q.c2].join(' ').toLowerCase();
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
      return button('read','<strong>'+m.title+(m.contrast?'<small class="fb-prompt">'+esc(m.contrast.title)+'</small>':'')+'</strong><span class="fb-stat'+cls+'">'+status+'　›</span>','fb-row',m.rep.id);
    }).join('')}</div>`).join('') + results || '<p class="fb-note">没有匹配的题型，试试更短的关键词。</p>';
    if(results)typesetChunked($('#fbList'),'.fb-preview',true);
  }
  async function loadProofs(){
    if(!window.FieldLogic)await scriptInject('fieldbook-logic.js?v='+window.UFILES.b).catch(()=>{});
  }
  async function loadMathProofs(){
    if(!window.FieldMath)await scriptInject('fieldbook-math.js?v='+window.UFILES.b).catch(()=>{});
  }
  async function open(s) {
    const id=++token;
    subject=state.subject=s;
    query=''; section=''; featured=null; position=0; current=null; book=null; saveBook();
    root.textContent='正在整理真题…';
    try {
      if(s==='writing'||s==='english'){
        const live=()=>id===token && root?.isConnected;
        if(!window.FieldLessons)await scriptInject('fieldbook-lessons.js?v='+window.UFILES.b);
        if(!live())return;
        book=window.FieldLessons({s,root,live,button,feature,tabs,paint,pushSub,clearSub});
        home();
        return;
      }
      const [d]=await Promise.all([loadData(s),s==='logic'?loadProofs():s==='math'?loadMathProofs():null]);
      if(id!==token || !root?.isConnected) return;
      book=window.buildFieldIndex(s,d.qs);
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
    for(const [key,note] of marks){
      html=html.replace(key,key+'<span class="fb-gloss">'+esc(note)+'</span>');
    }
    return html;
  }
  function reviewBar(){
    return `<div class="fb-bar" role="group" aria-label="题内导航">
      <button type="button" data-do="paper" aria-current="location">题目</button>
      ${button('options','选项')}${current.answered?button('original','解析'):''}
      <button type="button" class="fb-pin" data-do="pin" aria-expanded="false" aria-controls="fbPin" aria-label="固定题干" title="固定题干">
        <svg viewBox="0 0 24 24" aria-hidden="true" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
          <path d="M8 3h8l-1 7 3.5 3v2h-13v-2L9 10z"/><path d="M12 15v6"/>
        </svg>
      </button>
    </div><div id="fbPin" hidden></div>`;
  }
  function syncReview(){
    if(current?.reader){readerPosition();return;}
    if(!current||window.innerWidth>=1024)return;
    const bar=$('#fbReview',root);
    if(!bar)return;
    const edge=bar.getBoundingClientRect().bottom+24;
    // Short questions may hit the end of the page before the options reach the bar.
    const atEnd=window.scrollY+innerHeight>=document.documentElement.scrollHeight-1;
    const optionsAtEnd=!current.answered && atEnd && (window.scrollY>0 || !$('#fbPin',root).hidden);
    const section=current.answered && $('#fbFull',root).getBoundingClientRect().top<=edge?'original':
      optionsAtEnd || $('#fbOpts',root).getBoundingClientRect().top<=edge?'options':'paper';
    const previous=$('[aria-current]',bar);
    if(previous?.dataset.do===section)return;
    previous?.removeAttribute('aria-current');
    $('[data-do='+section+']',bar).setAttribute('aria-current','location');
  }
  // Single-question reading trial. Reuse the normal answer, record and solution paths.
  function readerBar(){
    return `<div class="fr-head">${button('home','‹ 全部题型','fb-link')}
      <button type="button" class="fr-grip" data-do="peek" aria-controls="frSheet" aria-expanded="false" hidden>原题</button>
      <small>2024 管综　/　49</small></div>
      <div id="frSheet" hidden><div class="stem">${questionBody(current.q)}</div></div>`;
  }
  function setSheet(show){
    const panel=$('#frSheet',root),grip=$('.fr-grip',root);
    if(show && panel.hidden)current.sheetY=scrollY;
    if(!show && !panel.hidden && Math.abs(scrollY-current.sheetY)<24)window.scrollTo(0,current.sheetY);
    panel.hidden=!show;
    grip.setAttribute('aria-expanded',String(show));
    grip.textContent=show?'收起原题':'原题';
    if(show){panel.scrollTop=0;grip.hidden=false;}
  }
  function startReader(){
    const desk=$('.fb-desk',root);
    desk.classList.add('fr-page');
    desk.insertAdjacentHTML('beforeend','<div class="fr-actions"></div>');
    const grip=$('.fr-grip',root);
    let startY;
    grip.onpointerdown=e=>{startY=e.clientY;grip.setPointerCapture(e.pointerId);};
    grip.onpointerup=e=>{
      const delta=e.clientY-startY;
      if(Math.abs(delta)<12)return;
      setSheet(delta>0);readerPosition();
      // The native click after dragging would toggle the sheet twice.
      grip.onclick=ev=>{ev.stopPropagation();grip.onclick=null;};
      setTimeout(()=>{grip.onclick=null;},400);
    };
    readerPosition(true);
    requestAnimationFrame(()=>{if(current?.reader)readerPosition(true);});
  }
  function readerPosition(reset=false){
    const dock=$('.fr-actions',root);
    if(!dock)return;
    const y=Math.max(0,scrollY),top=$('#fbReview').getBoundingClientRect().bottom;
    const opts=$('#fbOpts').getBoundingClientRect();
    const atOptions=opts.top<top+100;
    const fits=opts.bottom<=innerHeight-dock.offsetHeight+1;
    const reading=current.answered && $('#fbFull').getBoundingClientRect().top<top+110;
    const end=$('#fbContinue')?.getBoundingClientRect().top<innerHeight-70;
    const stage=reading?'reading':current.answered?'feedback':atOptions?'options':fits?'ready':'question';
    const sheetOpen=!$('#frSheet').hidden;
    $('.fr-grip',root).hidden=!sheetOpen && $('#fbSource').getBoundingClientRect().top>=top-24;
    if(reset||dock.dataset.stage!==stage){
      dock.dataset.stage=stage;
      const peek=button('peek','对照原题','fb-link');
      dock.innerHTML=stage==='question'||stage==='ready'?
        button('readerHint',current.hint?'再看一步':'给个思路','fb-link')+(fits?button('show','直接看解析','fb-link'):button('options','看选项 ↓','fb-go')):
        stage==='options'?peek+button('show','直接看解析','fb-link'):
        stage==='feedback'?peek+button('original','读原解析 ↓','fb-go'):
        peek+button('options','回看选项','fb-link');
      if((stage==='question'||stage==='ready') && current.hint>=2)dock.firstElementChild.hidden=true;
    }
    if(reset||y<30||y<current.lastY-3||stage!=='reading')dock.classList.remove('fr-quiet');
    else if(y>current.lastY+3)dock.classList.add('fr-quiet');
    dock.hidden=!!end||sheetOpen;
    current.lastY=y;
  }
  function ask(q,m,mode) {
    if (!current && $('#fbList')) position=window.scrollY;
    pushSub();
    const rep=q===m.rep, pair=q===m.pair, blind=mode==='盲测';
    const reader=q.id==='g2024-49' && rep && !blind && innerWidth<=700;
    current={q,m,mode,rep,pair,seen:known(q),hint:0,reader};
    state.seen[q.id]=1; saveBook();
    const title=blind?'独立练习　'+(round.length+1)+' / 3':mode==='母题'?m.title:mode;
    const opts=q.kind==='cond'?COND_OPTS:q.id==='g2023-48'?q.opts.map(o=>o.replace(/这丙√.*?些植物/, '这些植物')):q.opts;
    const head=reader?`<div id="fbReview" class="fr-top">${readerBar()}</div><h1 class="fr-title">${title}</h1>`:
      back()+`<h1>${title}</h1><div id="fbReview">${reviewBar()}</div>`;
    paint(head+`<div class="fb-desk"><div class="fb-desk-l"><article class="fb-sheet fb-paper">
      <div class="fb-meta"><small>${esc(q.src)}　·　${current.seen?'已见题材':mode}</small></div>
      <div id="fbSource" class="bare"><div class="stem">${questionBody(q)}</div>
      ${q.fig?'<img class="fig" alt="题图" src="'+q.fig+'">':''}
      ${q.kind==='cond'?'<div class="fb-conds"><div><span>（1）</span>'+q.c1+'</div><div><span>（2）</span>'+q.c2+'</div></div>':''}
      </div><div id="fbHelp"></div><div class="fb-actions" id="fbTools">${button('hint','给个思路','fb-link')}${aids[q.id]?button('trial',aids[q.id].label,'fb-link'):''}</div>
      <div hidden id="fbTrial" class="fb-guidance"></div></article></div><div class="fb-desk-r"><section class="fb-sheet fb-paper fb-ans-pane">
      <div id="fbOpts">${opts.map((t,i)=>button('pick','<b>'+LET[i]+'</b><span>'+t.replace(/^\$([0-9]+(?:\.[0-9]+)?)\$(?=\s*[元天人米个岁]|$)/,'$1')+'</span>','fb-option',LET[i])).join('')}</div>
      <div id="fbResult">${button('show','直接看解析','fb-link')}</div></section><div id="fbAfter"></div></div></div>`);
    if(reader)startReader();
  }
  // 只检查当前选择满足哪些约束，答题前不标出答案。
  const aids = {
    'zt2023-23': {
      label:'试排八个班',
      draw(c, v) {
        const numbers = Array.from({length:8}, (_,i)=>28-i);
        const selected = v === undefined ? -1 : Number(v);
        if(selected>=0) numbers[selected]--;
        const sum = numbers.reduce((a,b)=>a+b);
        const message = selected<0?'合计 196，比题目多 1 棵。点一个班减 1，看看两条条件还能否同时成立。':
          selected===0?'第一班与第二班同为 27，最大值也不再是 28。':
          selected<7?'第 '+(selected+1)+' 班和第 '+(selected+2)+' 班同为 '+numbers[selected]+'，违反了互不相等。':
          '总数、互异和最大值都满足。再想一步，为什么不可能有另一排？';
        return '<b>各位置从大到小的上限</b><div class="fb-cells">'+numbers.map((n,i)=>button('trial',n,i===selected?'selected':'',i)).join('')+'</div><div aria-live="polite">合计 '+sum+' 棵　'+message.replace('合计 196，','')+'</div>';
      }
    },
    'g2024-29': {
      label:'试选三个乡镇',
      draw(c,v) {
        const set=c.towns||(c.towns=new Set());
        if(v) {if(set.has(v))set.delete(v);else if(set.size<3)set.add(v);}
        const [jia,yi,bing,ding,wu]=Array.from('甲乙丙丁戊',t=>set.has(t));
        const reasons=[];
        if(yi&&ding) reasons.push('① 乙、丁同时入选。');
        if(bing&&(!yi||jia)) reasons.push('② 选丙要求选乙且不选甲。');
        if(bing&&(!jia||!wu)) reasons.push('③ 选丙要求甲、戊都在。');
        const msg=set.size<3?'再选 '+(3-set.size)+' 个乡镇。':(reasons.length?'不符合'+reasons.join(' '):'三条都符合。试着换一个乡镇，哪个选项始终成立？');
        return '<b>点选或撤销，选满三个后核验</b><div class="fb-cells towns">'+Array.from('甲乙丙丁戊',t=>button('trial',t,set.has(t)?'selected':'',t)).join('')+'</div><div aria-live="polite">'+msg+'</div>';
      }
    }
  };
  function trial(value) {
    const c=current, tool=aids[c.q.id];
    if(!tool||c.answered)return;
    c.assisted=true;
    const box=$('#fbTrial');
    box.hidden=false;
    box.innerHTML=tool.draw(c,value);
    if($('[data-do=hint]',root).hidden) $('#fbTools').hidden=true;
    $('[data-do="trial"]',$('#fbTools')).hidden=true;
  }
  function hint() {
    const c=current,m=c.m;
    const text=c.rep?[m.cue,m.step]:c.pair?[m.hint]:[c.q.kind==='cond'?'把结论写成一句能被推翻的话。能否找到满足条件、结论却不同的两种情况？':subject==='logic'?'先读最后一句。要找必然、可能，还是例外？用自己的话写出需要证明的那一句。':'只写出题目要求的量和它的单位。哪一条已知关系能直接约束它？'];
    if(c.hint>=text.length)return;
    const box=el('div','fb-guidance',esc(text[c.hint++]));
    $('#fbHelp').append(box); typeset(box);
    const b=$('[data-do="hint"]',root);
    if(c.hint===text.length) {
      b.hidden=true;
      if(!aids[c.q.id] || c.assisted) $('#fbTools').hidden=true;
    } else b.textContent='再看一步';
  }
  function answer(choice) {
    const c=current,{q,m,mode,rep,pair}=c;
    if(c.answered)return;
    c.answered=true;featured=null;
    const type=!choice?'看解析':(c.hint||c.assisted)?'用过提示':c.seen?'已见题材':'独立';
    const result={type,mode,choice,ok:choice===q.ans,at:Date.now()};
    if(mode==='盲测') round.push({q,...result});
    records[q.id]={first:records[q.id]?.first||result,last:result};
    saveBook();
    $('#fbTools').hidden=true;
    $('#fbTrial').hidden=true;
    $('#fbHelp').hidden=true;
    for(const b of root.querySelectorAll('.fb-option')){
      b.disabled=true;
      if(b.dataset.v===q.ans)b.classList.add('correct');
      else if(b.dataset.v===choice)b.classList.add('wrong');
    }
    c.choice=choice;
    showReason(c);
  }
  // For a wrong answer, exhibit the failure before giving the general argument.
  const mathProofs={
    'zt2024-20':{
      steps:['令 $x=1$，第二项归零，得到 $f(1)=|a-1|$。','三角不等式给出 $|x-a|\\le |x-1|+|1-a|$，所以没有别的 $x$ 能让它更大。','只需 $|a-1|\\le 1$，即 $0\\le a\\le 2$。①管左端，②管右端，缺一不可。'],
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
    if(!choice||choice===q.ans)return '';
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
      return '把 '+p+' 万元代回。丙平分拿 '+p/15+' 万，按股拿 '+p/8+' 万，合计 '+(p/15+p/8)+' 万，和题设的 460 万对不上。';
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
  function showReason(c){
    const {q,m,mode,rep,pair,choice}=c;
    const logic=subject==='logic',proof=window.FieldMath?.[q.id]||mathProofs[q.id]||window.FieldLogic?.[q.id];
    const issue=wrongReason(q,choice,proof);
    const steps=logic?[]:proof?.steps || (rep?[m.step,m.proof]:pair?[m.bridge]:[]);
    const marks=proof?.marks;
    const source=$('#fbSource');
    if(marks){
      $('.stem',source).innerHTML=questionBody(q,marks);
      typeset($('.stem',source));
    }
    if(q.id==='zt2024-20'){
      $('.stem',source).insertAdjacentHTML('beforeend','<span class="fb-gloss">取 x = 1，第二项恰好归零，直接检验 |1 − a| ≤ 1。</span>');
      const [a,b]=source.querySelectorAll('.fb-conds>div');
      a.insertAdjacentHTML('beforeend','<span class="fb-gloss">允许 a = 3，代入得 2 ＞ 1。缺上界。</span>');
      b.insertAdjacentHTML('beforeend','<span class="fb-gloss">允许 a = −1，代入也得 2 ＞ 1。缺下界。</span>');
    }
    const annotated=!!source.querySelector('.fb-gloss');
    if(issue){
      const picked=$('#fbOpts .wrong');
      picked.insertAdjacentHTML('afterend','<div class="fb-miss"><b>'+choice+' 错在哪</b>'+issue+'</div>');
      typeset(picked.nextElementSibling);
    }
    if(!c.reader)$('#fbReview').innerHTML=reviewBar();
    if(annotated)$('.fb-meta',root).insertAdjacentHTML('beforeend','<button type="button" data-do="notes" class="fb-toggle" aria-pressed="false">显示批注</button>');
    const opts=$('#fbOpts');
    opts.classList.add('fb-picked');
    opts.insertAdjacentHTML('afterend',button('expand','查看全部选项','fb-expand'));
    $('#fbResult').innerHTML=steps.length?'<ol class="fb-steps">'+steps.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>':'';
    const after=$('#fbAfter');
    after.innerHTML=`<div class="fb-notes">
      <details id="fbFull" ${!steps.length?'open':''}><summary>原题解析<small>${choice&&choice!==q.ans?'你选 '+choice+'　':''}<b>答案 ${q.ans}</b></small></summary><div class="sol">${solution(q)}</div></details>
      ${rep&&!logic?`<details><summary>换题时看什么</summary><p>${esc(m.rule)}</p></details>`:''}
      ${rep && m.contrast && mode!=='盲测'?contrast(m):''}
      ${rep&&!logic?`<details><summary>容易误用的地方</summary><p>${esc(m.claim)}</p><p><b>${m.truth==='1'?'成立。':'不成立。'}</b>${esc(m.why)}</p></details>`:''}
      </div><div id="fbMicro">${mode==='盲测'?'':microHtml(q)}</div>
      <div id="fbContinue">${actions(c)}</div>`;
    if(c.reader){
      const next=button('pair','<small>下一题　/　'+esc(m.pair.src)+'</small><span>'+recordPreview(m.pair)+'</span><b>做这道对照题 →</b>','fr-next');
      $('#fbContinue').insertAdjacentHTML('afterbegin',next);
      $('#fbContinue .fb-actions [data-do=pair]').hidden=true;
      setSheet(false);
    }
    typeset($('#fbResult'));typeset(after);
    if(window.innerWidth<1024) jump(choice?opts:(logic?$('#fbFull'):$('#fbResult')));
  }
  function setPin(open){
    $('#fbPin').hidden=!open;
    const b=$('[data-do=pin]',root);
    b.title=open?'收起题干':'固定题干';
    b.setAttribute('aria-label',b.title);
    b.setAttribute('aria-expanded',String(open));
  }
  function jump(node){
    if(current?.reader)setSheet(false);
    const rev=$('#fbReview');
    const revH=rev&&getComputedStyle(rev).display!=='none'?rev.offsetHeight:0;
    const top=(document.querySelector('.top')?.offsetHeight||0)+revH+8;
    window.scrollBy(0,node.getBoundingClientRect().top-top);
    syncReview();
  }
  function pin(){
    const box=$('#fbPin'),opening=box.hidden;
    const top=document.querySelector('.top').offsetHeight+$('.fb-bar',root).offsetHeight;
    const inStem=$('#fbOpts').getBoundingClientRect().top>top+12;
    const y=window.scrollY;
    if(opening)current.pinStart=inStem?null:y;
    if(!box.childElementCount){
      const source=$('#fbSource').cloneNode(true);
      source.removeAttribute('id');
      source.querySelectorAll('.fb-gloss').forEach(n=>n.remove());
      box.append(source);
    }
    setPin(opening);
    if(opening&&inStem){
      window.scrollBy(0,$('#fbOpts').getBoundingClientRect().top-top-box.offsetHeight-10);
    }else{
      const returnTo=(!opening && current.pinStart!=null && Math.abs(current.pinStart-y)<18)?current.pinStart:y;
      window.scrollTo(0,returnTo);
    }
    syncReview();
  }
  const mini={
    'zt2024-20':{
      q:'只检查一个位置，就能判断原不等式是否对所有 x 成立。该取哪个 x？',
      opts:['0','1','a','两点的中点'],ans:'B',
      explain:'取 x = 1，减去的那段距离为零，另一段正好是两定点的间距。这就取到了最大值。',
      miss:{A:'当 a = −2 时，x = 0 能过关，x = 1 却得到 3。',C:'取 x = a 得到的是 −|a−1|，恰好在另一端。',D:'中点到两端等远，差恒为零，无法检验上界。'}
    },
    'g2024-29':{
      q:'单为排除丙，哪两条规则就足够？',opts:['① 和 ②','① 和 ③','② 和 ③'],ans:'C',
      explain:'② 让丙排斥甲，③ 又要求选丙必须选甲。名额限制只在下一步才用。',
      miss:{A:'甲不选，选乙丙戊，满足①②。',B:'选甲丙戊，满足①③。'}
    },
    'zt2023-23':{
      q:'已知八个班互不相等。把“最多的班种了 28 棵”换成哪句，仍能确定最小值？',
      opts:['每班至多 28 棵','至少一个班种了 28 棵或更多','至少一个班不超过 20 棵'],ans:'A',
      explain:'如果最多的班只有 27 棵，八班最多合计 188 棵，凑不出 195 棵。因此上限 28 必须取到。'
    }
  };
  function microHtml(q){
    const mt=window.FieldMath?.[q.id]?.mini||mini[q.id]||q.miniTest;
    if(!mt?.opts?.length||!mt.q||!mt.explain)return '';
    return `<details class="fb-check"><summary><small>再推一步</small><span>${mt.q}</span></summary>
      ${mt.opts.map((o,i)=>button('micro','<b>'+LET[i]+'</b><span>'+o.replace(/^[A-E][.．、]\s*/,'')+'</span>','fb-option',LET[i])).join('')}
      <div class="fb-checkback" aria-live="polite"></div></details>`;
  }
  function checkMicro(pick){
    const mt=window.FieldMath?.[current.q.id]?.mini||mini[current.q.id]||current.q.miniTest;
    const box=$('#fbMicro');
    for(const b of box.querySelectorAll('button')){
      b.disabled=true;
      if(b.dataset.v===mt.ans)b.classList.add('correct');
      else if(b.dataset.v===pick)b.classList.add('wrong');
    }
    const exp=$('.fb-checkback',box);
    exp.innerHTML='<b>答案 '+mt.ans+'</b>　'+(mt.miss?.[pick]||'')+mt.explain;
    typeset(exp);
    exp.scrollIntoView({block:'nearest'});
  }
  function contrast(m){
    const {other,title,here,there}=m.contrast;
    return `<details class="fb-compare"><summary>${esc(title)}</summary>
      <div><small>本题 · ${esc(m.rep.src)}</small><p>${esc(here)}</p></div>
      <div><small>${esc(other.src)}</small><p>${esc(there)}</p>
      ${button('read','读另一道母题 →','fb-link',other.id)}</div></details>`;
  }
  function actions(c) {
    const {m,mode,rep}=c;
    if(mode==='盲测')return button('next',queue.length?'下一题 →':'查看本组记录','fb-go');
    const primary=rep?button('pair','做 '+m.pair.y+' 年对照题 →','fb-go'):button('read','回看母题','fb-alt',m.rep.id);
    return '<div class="fb-actions">'+primary+button('directory','返回目录','fb-link')+'</div><details><summary>相关考点 · '+m.items.length+' 道真题</summary>'+m.items.map(q=>button('extra',esc(q.src)+'<span>'+(records[q.id]?'已做':'')+' ›</span>','fb-row',q.id)).join('')+'</details>';
  }
  function click(e) {
    const b=e.target.closest('[data-do]');
    if(!b)return;
    if(b.tagName==='A')e.preventDefault();
    const v=b.dataset.v, m=book?.owner?.get(v);
    switch(b.dataset.do) {
      case 'directory':case 'home':home();break;
      case 'tab':open(v);break;
      case 'lesson':book.act(v);break;
      case 'swap':swap(book.owner.get(b.closest('.fb-cover').dataset.id));break;
      case 'follow':ask(m.pair,m,'对照题');break;
      case 'read':ask(m.rep,m,'母题');break;
      case 'extra':ask(m.items.find(q=>q.id===v),m,m.pair.id===v?'对照题':'考点练习');break;
      case 'pair':ask(current.m.pair,current.m,'对照题');break;
      case 'peek':setSheet($('#frSheet').hidden);readerPosition();break;
      case 'readerHint':hint();jump($('#fbHelp'));readerPosition(true);break;
      case 'hint':hint();break;
      case 'trial':trial(v||undefined);break;
      case 'pick':answer(v);break;
      case 'show':answer('');break;
      case 'notes':{
        const bare=$('#fbSource').classList.toggle('bare');
        b.textContent=bare?'显示批注':'收起批注';
        b.setAttribute('aria-pressed',String(!bare));
        syncReview();break;
      }
      case 'paper':setPin(false);jump($('.fb-paper',root));break;
      case 'pin':pin();break;
      case 'options':jump($('#fbOpts'));break;
      case 'expand':{
        const compact=$('#fbOpts').classList.toggle('fb-picked');
        b.textContent=compact?'查看全部选项':'只看作答结果';
        b.setAttribute('aria-expanded',String(!compact));jump($('#fbOpts'));break;
      }
      case 'original':$('#fbFull').open=true;jump($('#fbFull'));break;
      case 'micro':checkMicro(v);break;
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
    window.addEventListener('scroll',syncReview,{passive:true});
    window.addEventListener('resize',syncHdr);
    window.addEventListener('resize',syncReview);
    ignorePop=false;
    window.addEventListener('popstate',onPop);
    root.onclick=click;
    root.onkeydown=e=>{
      if(e.target.type==='search' && e.key==='Enter' && !e.isComposing) e.target.blur();
    };
    root.oninput=e=>{if(e.target.id==='fbSearch'){query=e.target.value.trim();list();}};
    open(subject);
  }
  function close(){
    if(hdrObs){hdrObs.disconnect();hdrObs=null;}
    window.removeEventListener('scroll',syncReview);
    window.removeEventListener('resize',syncHdr);
    window.removeEventListener('resize',syncReview);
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
      '<small>仅统计首次独立作答。看提示、试排、看解析和重做不计入。</small></div>'+
      (!items && rows.length?'<input type="search" id="fbFind" aria-label="搜索作答记录" placeholder="搜题干、考点、年份题号或答错">':'')+
      '<div id="fbHistory"></div>');
    const field=$('#fbFind',root), results=$('#fbHistory',root);
    function draw() {
      const words=normSearchKw((field?.value||'').replace(/(\d{4})年\s*/g,'$1 '));
      const exact=words.length===2 && /^20\d\d$/.test(words[0]) && /^\d{1,2}$/.test(words[1]);
      const matches=rows.filter(({q,search})=>exact ? q.id.endsWith(words.join('-')) : words.every(w=>search.includes(w)));
      results.innerHTML=matches.map(row=>row.html).join('') ||
        '<p class="fb-note">'+(rows.length?'没有匹配的记录，试试题干里的关键词。':'做完一道题，就能在这里看到题干和首答结果。')+'</p>';
      typesetChunked(results,'.fb-preview',true);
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
    const box=root?.querySelector('#fbFull .sol');
    if(box&&e.detail.subj===subject&&current){
      box.innerHTML=solution(current.q);typeset(box);
      const micro=$('#fbMicro');
      if(micro&&!micro.childElementCount&&current.mode!=='盲测'){micro.innerHTML=microHtml(current.q);typeset(micro);}
    }
  });
  return {mount,home,close};
})();
