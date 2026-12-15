'use strict';
window.Fieldbook = (() => {
  const key = 'av.field.v1';
  const state = load(key,{subject:'math', log:{}, seen:{}});
  const saveBook = () => store(key,state);
  const records = state.log;
  let root, book, current, query='', position=0, queue=[], round=[], subject=state.subject, token=0;
  const button = (act,label,cls='',value='') => '<button type="button" class="'+cls+'" data-do="'+act+'" data-v="'+value+'">'+label+'</button>';
  const back = () => '<div class="fb-line">'+button('home','‹ 全部题型','fb-link')+'<span>'+SUBJ[subject].name+' · 真题速解</span></div>';
  function paint(content, reading=true, y=0) {
    applyStyle(curStyleId(),reading);
    root.innerHTML=content;
    if (reading) typeset(root);
    window.scrollTo(0,y);
  }
  function home() {
    if (!root?.isConnected || !book) return;
    current=null;
    const done = m => records[m.rep.id];
    const next = book.methods.find(m=>!done(m)) || book.methods[0];
    const count=book.eligible.filter(q=>records[q.id]).length;
    const stats='作答记录'+(count?' · '+count:'');
    paint(`<div class="fb-line"><div class="fb-tabs">${['math','logic'].map(s=>button('tab',SUBJ[s].name,s===subject?'active':'',s)).join('')}</div>${button('log',stats+' ›','fb-link')}</div>
    <div class="fb-feature">
    <small>${next.section}　/　${esc(next.rep.src)}</small><h1>${next.title}</h1>
    <p>${esc(next.cue)}</p>
    <div class="fb-actions">${button('read','读这道母题 →','fb-go',next.rep.id)}${button('test','混合盲测 · 3 题','fb-alt')}</div></div>
    <div class="fb-line"><h2>按题型查方法</h2><span>${book.methods.length} 种方法 · ${book.eligible.length} 道真题</span></div>
    <input id="fbSearch" type="search" enterkeyhint="search" autocomplete="off" aria-label="查找题型" placeholder="搜方法、考点或题号" value="${esc(query)}">
    <div id="fbList"></div><p class="fb-note">题库共 ${book.total} 道真题，排除 ${book.total-book.eligible.length} 道标记跳过或答案待核的题。每种方法精讲一题，配一道对照题，其余按考点归档。</p>`,false);
    list();
    typeset($('.fb-feature',root));
    window.scrollTo(0,position);
  }
  function list() {
    const sections = new Map();
    for (const m of book.methods) {
      if(query && ![m.title,m.section,m.cue,m.rule,...m.items.map(q=>[q.src,q.id,q.tag,q.sub].join(' '))].join(' ').includes(query)) continue;
      if (!sections.has(m.section)) sections.set(m.section,[]);
      sections.get(m.section).push(m);
    }
    $('#fbList').innerHTML=Array.from(sections,([label,items])=>`<h3>${label}</h3><div class="fb-group">${items.map(m=>button('read','<strong>'+m.title+'</strong><span>'+(records[m.rep.id]?'已读 · ':'')+m.rep.y+'　›</span>','fb-row',m.rep.id)).join('')}</div>`).join('') || '<p>没有匹配的题型，试试更短的关键词。</p>';
  }
  async function open(s) {
    const id=++token;
    subject=state.subject=s;
    query=''; position=0; book=null; saveBook();
    root.textContent='正在整理真题…';
    try {
      const d=await loadData(s);
      if(id!==token || !root?.isConnected) return;
      book=window.buildFieldIndex(s,d.qs);
      loadPatchBundle(s,d);
      home();
    } catch(err) {
      console.error(err);
      if(id===token && root) root.innerHTML=button('tab','重新加载题型','fb-link',s);
    }
  }
  function known(q) {
    return !!(state.seen[q.id] || S.cards[q.id] || (q.grp && book.eligible.some(p=>p.grp===q.grp && (state.seen[p.id]||S.cards[p.id]))));
  }
  function ask(q,m,mode) {
    if (!current && $('#fbList')) position=window.scrollY;
    const rep=q===m.rep, pair=q===m.pair, blind=mode==='盲测';
    current={q,m,mode,rep,pair,seen:known(q),hint:0};
    state.seen[q.id]=1; saveBook();
    const title=blind?'混合盲测　'+(round.length+1)+' / 3':mode==='母题'?m.title:mode;
    const opts=q.kind==='cond'?COND_OPTS:q.id==='g2023-48'?q.opts.map(o=>o.replace(/这丙√.*?些植物/, '这些植物')):q.opts;
    paint(back()+`<h1>${title}</h1><article class="fb-sheet">
      <small>${esc(q.src)}　·　${current.seen?'已见题材':mode}</small>
      <div class="stem">${stem(q)}</div>
      ${q.fig?'<img class="fig" alt="题图" src="'+q.fig+'">':''}
      ${q.kind==='cond'?'<div class="fb-conds"><div>（1）'+q.c1+'</div><div>（2）'+q.c2+'</div></div>':''}
      <div id="fbHelp"></div><div class="fb-actions" id="fbTools">${button('hint','给个思路','fb-link')}${aids[q.id]?button('trial',aids[q.id].label,'fb-link'):''}</div>
      <div hidden id="fbTrial" class="fb-guidance"></div>
      <div id="fbOpts">${opts.map((t,i)=>button('pick','<b>'+LET[i]+'</b><span>'+t.replace(/^\$([0-9]+(?:\.[0-9]+)?)\$(?=\s*[元天人米个岁]|$)/,'$1')+'</span>','fb-option',LET[i])).join('')}</div>
      <div id="fbResult">${button('show','直接看解析','fb-link')}</div></article><div id="fbAfter"></div>`);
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
    c.answered=true;
    const type=!choice?'看解析':(c.hint||c.assisted)?'用过提示':c.seen?'已见题材':'独立';
    const result={type,mode,choice,ok:choice===q.ans,at:Date.now()};
    if(mode==='盲测') round.push({q,...result});
    records[q.id]={first:records[q.id]?.first||result,last:result};
    saveBook();
    $('#fbTools').hidden=true;
    $('#fbTrial').hidden=true;
    for(const b of root.querySelectorAll('.fb-option')){
      b.disabled=true;
      if(b.dataset.v===q.ans)b.classList.add('correct');
      else if(b.dataset.v===choice)b.classList.add('wrong');
    }
    $('#fbResult').innerHTML='<p class="fb-outcome">'+(choice?(result.ok?'答对了':'你选了 '+choice+'，正确答案是 '+q.ans):'答案 '+q.ans)+'　·　'+type+'</p>';
    const after=$('#fbAfter');
    if(q.id==='zt2010-9' && choice && choice!==q.ans) {
      const p=115+5*LET.indexOf(choice);
      const lost=10*(p-120)**2;
      $('#fbResult').insertAdjacentHTML('beforeend','<div class="fb-guidance">你的定价 '+p+' 元，每件赚 '+(p-90)+' 元，能卖 '+(150-p)*10+' 件，共赚 '+(9000-lost)+' 元。离最优价差 '+Math.abs(p-120)+' 元，利润少了 '+lost+' 元。</div>');
    }
    after.innerHTML=`<article class="fb-sheet">
      ${rep?`<h2>从题面到第一步</h2><p>${esc(m.step)}</p><h2>为什么成立</h2><p>${esc(m.proof)}</p><div class="fb-rule"><b>换一道题</b><p>${esc(m.rule)}</p></div>`:pair?`<h2>${m.adjacent?'相似题面，哪一步要变':'同一思路，换个问法'}</h2><p>${esc(m.bridge)}</p>`:''}
      <details id="fbFull" ${!rep&&!pair?'open':''}><summary>原题解析</summary><div class="sol">${solution(q)}</div></details>
      ${rep?`<details class="fb-limit"><summary>容易误用的地方</summary><p>${esc(m.claim)}</p><p><b>${m.truth==='1'?'成立。':'不成立。'}</b>${esc(m.why)}</p></details>`:''}
      </article>
      <div id="fbContinue">${actions(c)}</div>`;
    typeset(after);
    const resultBox=$('#fbResult');
    if(resultBox.getBoundingClientRect().bottom>innerHeight-80 || resultBox.getBoundingClientRect().top<60)
      resultBox.scrollIntoView({block:'center'});
  }
  function actions(c) {
    const {m,mode,rep}=c;
    if(mode==='盲测')return button('next',queue.length?'下一题 →':'查看本组记录','fb-go');
    const prior = records[m.pair.id]?.first;
    const link = rep ? '<p class="fb-note">'+(m.adjacent?'相近考法，看看哪一步需要变。':'换道原题，自己找第一步。')+(prior?'　首答 · '+prior.type+(prior.choice?(prior.ok?'答对':'答错'):''):'')+'</p>' : '';
    return link+'<div class="fb-actions">'+(rep?button('pair','试做 '+m.pair.y+' 年真题 →','fb-go'):button('read','回看母题','fb-alt',m.rep.id))+button('test','混合盲测 · 3 题',rep?'fb-alt':'fb-go')+'</div><details><summary>相关考点 · '+m.items.length+' 道真题</summary>'+m.items.map(q=>button('extra',esc(q.src)+'<span>'+(records[q.id]?'已做':'')+' ›</span>','fb-row',q.id)).join('')+'</details>';
  }
  function click(e) {
    const b=e.target.closest('[data-do]');
    if(!b)return;
    const v=b.dataset.v, m=book?.owner.get(v);
    switch(b.dataset.do) {
      case 'home':home();break;
      case 'tab':open(v);break;
      case 'read':ask(m.rep,m,'母题');break;
      case 'extra':ask(m.items.find(q=>q.id===v),m,'考点练习');break;
      case 'pair':ask(current.m.pair,current.m,'对照题');break;
      case 'hint':hint();break;
      case 'trial':trial(v||undefined);break;
      case 'pick':answer(v);break;
      case 'show':answer('');break;
      case 'test':test(current?.m);break;
      case 'next':next();break;
      case 'log':log();break;
    }
  }
  function mount(node) {
    root=node;
    root.onclick=click;
    root.onkeydown=e=>{
      if(e.target.type==='search' && e.key==='Enter' && !e.isComposing) e.target.blur();
    };
    root.oninput=e=>{if(e.target.id==='fbSearch'){query=e.target.value.trim();list();}};
    open(subject);
  }
  function close(){token++;root=null;current=null;book=null;}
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
    return formatSol(subject,q,null);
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
      button('test','再测 3 题','fb-go')+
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
    if(box&&e.detail.subj===subject&&current){box.innerHTML=solution(current.q);typeset(box);}
  });
  return {mount,home,close};
})();
