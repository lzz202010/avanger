'use strict';
// Directory metadata stays small. Fetch the actual paper only when a reader opens it.
window.FieldLessons = (() => {
  const titles = [
    '小费与数字支付|英国的医疗服务|印度的高温预警|城市里的脚印',
    '人工智能与经济学|英国的建筑木材|高龄司机的车钥匙|手机应用与隐私',
    '人造草坪之争|国家公园的经费|互联网与记忆|青春期的矛盾',
    '再生农业|退休后的工作|网页里的暗黑模式|伦理课与行为',
    '职业再培训|英国粮食自给|科技公司的收购|第一印象与直觉',
    '机器鼠实验|高管薪酬|马德里的交通限制|Z 世代的择业',
    '内疚与成长|森林和碳排放|美国农场用工|塑料污染',
    '职业技术教育|清洁能源的价格|互联网巨头与用户|专注与工作效率',
    '周六晨跑|父母和屏幕|大学前的间隔年|林火与社区',
    '学校编程课|动物保护|深度阅读的时间|家庭与代际',
    '家庭与工作压力|大学里的阶层差异|办公室用语|兼职就业',
    '消费与幸福|自我评价|人机竞赛|住房政策',
    '技术与就业|移民制度|判断的速度|女性与领导职位',
    '课后作业|女孩与粉色|基因专利|经济衰退与就业',
    '外部董事|报业的生存|战后景观设计|欧盟的未来',
    '艺术品拍卖|夫妻间的交谈|广告与习惯|陪审制度'
  ].flatMap((row,i)=>row.split('|').map((name,j)=>({id:(2025-i)+'-r'+(j+1),year:2025-i,no:j+1,name})));
  const pending=new Map();
  function fetchPart(file){
    if(!pending.has(file))pending.set(file,scriptInject(file+'.js?v='+window.UFILES.b)
      .catch(err=>{pending.delete(file);throw err;}));
    return pending.get(file);
  }
  const key='av.field.lessons.v1';
  const stored=load(key,{texts:{},drafts:{}});
  // 旧存档可能只保存了部分字段，读取时补齐结构，避免整页崩溃。
  const data={texts:stored&&typeof stored.texts==='object'&&stored.texts||{},
    drafts:stored&&typeof stored.drafts==='object'&&stored.drafts||{}};
  if(stored&&typeof stored==='object'){
    if(stored.year!=null)data.year=stored.year;
    if(stored.kind)data.kind=stored.kind;
    if(stored.lastText)data.lastText=stored.lastText;
    if(stored.engTab)data.engTab=stored.engTab;
    if(stored.ewKind)data.ewKind=stored.ewKind;
    data.ewSeen=stored.ewSeen&&typeof stored.ewSeen==='object'?stored.ewSeen:{};
    data.ewDrill=stored.ewDrill&&typeof stored.ewDrill==='object'?stored.ewDrill:{ok:{},bad:{}};
    data.ewDraft=stored.ewDraft&&typeof stored.ewDraft==='object'?stored.ewDraft:{};
  }else{data.ewSeen={};data.ewDrill={ok:{},bad:{}};data.ewDraft={};}
  if(!data.ewDrill.ok)data.ewDrill.ok={};
  if(!data.ewDrill.bad)data.ewDrill.bad={};
  const save=()=>store(key,data);
  const letters='ABCD';
  return ({s,root,live,button,feature,tabs,paint,pushSub,clearSub})=>{
    const writing=s==='writing';
    let seq=0,year=data.year||2025,kind=data.kind||'lz';
    let engTab=data.engTab||'read',ewKind=data.ewKind||'small';
    let unit,meta,history,index,attempts,review=false,marks,fromErrors=false;
    let view='home',mode='passage',ewId=null,wLessonId=null,wMethodPart=null;
    let ewDrillIdx=0,ewDrillReveal=false,ewPredId=null,wQuiz=null;
    const stack=[];
    const link=(v,label,cls='fb-link')=>button('lesson',label,cls,v);
    const display=(html,y=0)=>paint(html,true,y,false);
    const back=source=>fromErrors
      ?'<div class="fb-line">'+button('lesson','‹ 回看错题','fb-link','back')+'<span>'+source+'</span></div>'
      :'<div class="fb-line">'+button('home','‹ 阅读目录','fb-link')+'<span>'+source+'</span></div>';
    const byId=id=>titles.find(t=>t.id===id);
    const count=t=>Object.keys(data.texts[t.id]?.first||{}).length;
    const incomplete=t=>count(t)<5;
    const row=(id,source,title,status)=>link(id,'<span class="fb-code">'+source+'</span><strong>'+esc(title)+'</strong><span>'+status+'　›</span>','fb-row fb-volume');

    async function ensureEW(){
      await ensureStyleSheet('fieldbook-english-writing.css');
      if(!window.WR2)await fetchPart('e2/writing-data');
      if(!window.FieldEnglishWriting)await fetchPart('fieldbook-english-writing');
    }
    async function ensureGZ(){
      await ensureStyleSheet('fieldbook-guanzong.css');
      if(!window.WR)await fetchPart('writing-data');
      if(!window.WR_METHOD)await fetchPart('writing-method-data');
      if(!window.FieldWriting?.reasons)await fetchPart('fieldbook-writing');
      if(!window.FieldGuanzong)await fetchPart('fieldbook-guanzong');
    }
    const ewCtx=()=>({kind:ewKind,seen:data.ewSeen||(data.ewSeen={}),feature,button});

    // 每个可返回的画面保存一份快照，历史深度与 stack 长度一一对应。
    function snapshot(){
      const y=window.scrollY;
      if(view==='home')return {view:'home',y,year,kind,engTab,ewKind};
      if(view==='errors')return {view:'errors',y};
      if(view==='wlesson')return {view:'wlesson',id:wLessonId,y};
      if(view==='wmethod')return {view:'wmethod',part:wMethodPart,y};
      if(view==='ewsamp')return {view:'ewsamp',id:ewId,y};
      if(view==='ewtpl')return {view:'ewtpl',id:ewId,y};
      if(view==='ewcore')return {view:'ewcore',y};
      if(view==='ewdrill')return {view:'ewdrill',y,idx:ewDrillIdx,reveal:ewDrillReveal};
      if(view==='ewpred')return {view:'ewpred',y};
      if(view==='ewwrite')return {view:'ewwrite',y,id:ewPredId};
      if(view==='wquiz')return {view:'wquiz',y};
      if(view!=='text'||!meta)return {view:'home',y,year,kind,engTab,ewKind};
      return {view:'text',mode,y,id:meta.id,index,review,fromErrors,attempts,marks};
    }
    function pushSnap(snap){stack.push(snap);pushSub?.();}
    function restore(snap){
      if(!snap)return;
      seq++;
      if(snap.view==='home'){
        view='home';fromErrors=false;year=snap.year||year;kind=snap.kind||kind;
        engTab=snap.engTab||engTab;ewKind=snap.ewKind||ewKind;
        renderHome(snap.y);return;
      }
      if(snap.view==='errors'){
        view='errors';fromErrors=false;renderErrors(snap.y);return;
      }
      if(snap.view==='wlesson'){
        if(window.FieldGuanzong&&window.WR)renderWLesson(snap.id,snap.y);
        else{view='home';renderHome(0);}return;
      }
      if(snap.view==='wmethod'){
        if(window.FieldGuanzong)renderWMethod(snap.part,snap.y);
        else{view='home';renderHome(0);}return;
      }
      if(snap.view==='ewsamp'){
        if(window.FieldEnglishWriting&&window.WR2)renderEWSample(snap.id,snap.y);
        else{view='home';renderHome(0);}return;
      }
      if(snap.view==='ewtpl'){
        if(window.FieldEnglishWriting&&window.WR2)renderEWTpl(snap.id,snap.y);
        else{view='home';renderHome(0);}return;
      }
      if(snap.view==='ewcore'){
        if(window.FieldEnglishWriting&&window.WR2)renderEWCore(snap.y);
        else{view='home';renderHome(0);}return;
      }
      if(snap.view==='ewdrill'){
        if(window.WR2){ewDrillIdx=snap.idx||0;ewDrillReveal=!!snap.reveal;renderEWDrill(snap.y);}
        else{view='home';renderHome(0);}return;
      }
      if(snap.view==='ewpred'){
        if(window.WR2)renderEWPred(snap.y);
        else{view='home';renderHome(0);}return;
      }
      if(snap.view==='ewwrite'){
        if(window.WR2){ewPredId=snap.id;renderEWWrite(snap.id,snap.y);}
        else{view='home';renderHome(0);}return;
      }
      if(snap.view==='wquiz'){
        if(window.WR_METHOD)renderWQuiz(snap.y);
        else{view='home';renderHome(0);}return;
      }
      const t=byId(snap.id);
      const nextUnit=t&&window.E2DATA?.[t.year]?.units?.find(u=>u.id===t.id);
      if(!nextUnit){view='home';fromErrors=false;renderHome(0);return;}
      meta=t;unit=nextUnit;
      history=data.texts[t.id]||(data.texts[t.id]={first:{},marks:{}});
      if(!history.first)history.first={};
      if(!history.marks)history.marks={};
      index=snap.index;review=snap.review;fromErrors=snap.fromErrors;
      attempts=snap.attempts;marks=snap.marks;
      view='text';mode=snap.mode;
      if(mode==='passage')renderPassage(snap.y);
      else if(mode==='summary')renderSummary(snap.y);
      else renderQuiz(snap.y);
    }
    function backTo(depth){
      if(depth>=stack.length)return;
      const snap=stack[depth];
      stack.length=depth;
      restore(snap);
    }
    function home(y=0){
      clearSub?.();
      stack.length=0;
      view='home';fromErrors=false;wLessonId=null;wMethodPart=null;ewId=null;
      seq++;
      renderHome(y);
    }
    function renderHome(y=0){
      if(writing&&(!window.FieldGuanzong||!window.WR||!window.WR_METHOD||!window.FieldWriting?.reasons)){
        const ticket=++seq;
        paint(tabs()+'<p class="fb-note">正在载入写作资料…</p>',false);
        ensureGZ().then(()=>{if(live()&&ticket===seq)renderHome(y);})
          .catch(()=>{if(live()&&ticket===seq)paint(tabs()+link('reload','重新载入写作目录'),false);});
        return;
      }
      if(!writing&&engTab==='write'&&(!window.FieldEnglishWriting||!window.WR2)){
        const ticket=++seq;
        paint(tabs()+'<p class="fb-note">正在载入写作资料…</p>',false);
        ensureEW().then(()=>{if(live()&&ticket===seq)renderHome(y);})
          .catch(()=>{if(live()&&ticket===seq)paint(tabs()+link('reload','重新载入写作目录'),false);});
        return;
      }
      if(writing){
        paint(tabs()+window.FieldGuanzong.homeHtml({part:kind,read:data.drafts,feature,button}),false);
      }else{
        englishHome();
      }
      window.scrollTo(0,y);
    }
    function englishHome(){
      const subTabs='<div class="fb-tabs fb-kinds fb-engtabs">'+
        link('engtab:read','阅读 · 64 篇',engTab==='read'?'active':'')+
        link('engtab:write','写作 · 25 分',engTab==='write'?'active':'')+'</div>';
      if(engTab==='write'){
        paint(tabs()+subTabs+ewFastHtml()+window.FieldEnglishWriting.homeHtml(ewCtx()),false);
        return;
      }
      const recent=byId(data.lastText);
      const pool=titles.filter(t=>t.year===year);
      const next=recent&&recent.year===year&&incomplete(recent)?recent:(pool.find(incomplete)||pool[0]||titles[0]);
      const done=titles.reduce((n,t)=>n+count(t),0);
      const errors=titles.filter(t=>Object.values(data.texts[t.id]?.first||{}).some(r=>r&&!r.ok));
      const options=Array.from({length:16},(_,i)=>2025-i).map(y=>'<option value="'+y+'" '+(year===y?'selected':'')+'>'+y+' 年</option>').join('');
      paint(tabs()+subTabs+feature(next.year+'　/　Text '+next.no+'　·　'+count(next)+'/5',next.name,
        next.year===2025?'先通读，再选出支持答案的段落。答完看原句怎样变成正确选项。':'读整篇，做五题。答完回到原文，核对自己的选段和参考位置。',
        link('text:'+next.id,recent===next?'继续阅读 →':'读这一篇 →','fb-go')+(errors.length?link('errors','回看错题','fb-alt'):''))+
        `<div class="fb-line"><h2>阅读真题 · 64 篇</h2><select id="fbYear" aria-label="阅读年份">${options}</select></div>
        <div class="fb-group">${pool.map(t=>row('text:'+t.id,'Text '+t.no,t.name,count(t)+'/5')).join('')}</div>
        <p class="fb-note">首答 ${done} / 320 题　·　2025 年另附逐题精讲。<br>这里单独保存阅读记录，不影响普通题库。</p>`,false);
      root.querySelector('#fbYear').onchange=e=>{
        const y=window.scrollY;
        data.year=year=Number(e.target.value);save();
        home(y);
      };
    }
    // ── 管综写作 ──
    function renderWLesson(id,y=0){
      view='wlesson';wLessonId=id;
      display(window.FieldGuanzong.lessonHtml(id,{part:kind,read:data.drafts,feature,button}),y);
    }
    function renderWMethod(part,y=0){
      view='wmethod';wMethodPart=part;
      display(window.FieldGuanzong.methodHtml(part,{part,read:data.drafts,feature,button}),y);
    }
    // ── 英语二写作 ──
    const wcEn=s=>(String(s||'').match(/[A-Za-z'’-]+/g)||[]).length;
    function ewFastHtml(){
      const W=window.WR2||{},drill=W.drill||[],preds=W.preds||[];
      const ok=Object.keys(data.ewDrill.ok||{}).length;
      const drafted=preds.filter(p=>(data.ewDraft[p.id]||'').trim()).length;
      const tplId=ewKind==='small'?'x1':'t1';
      return '<section class="ew-fast">'+
        '<div class="ew-fast-h"><h2>速成三步</h2><span>背模板 → 背句库 → 默写练笔</span></div>'+
        '<div class="ew-fast-grid">'+
        button('lesson','<b>模板速背</b><span>'+(ewKind==='small'?'小作文 4 个':'大作文 2 个')+' · 填空骨架</span>','ew-fast-item','ewtpl:'+tplId)+
        button('lesson','<b>核心句库</b><span>12 组 · 直接套用</span>','ew-fast-item','ewcore')+
        button('lesson','<b>36 句默写</b><span>已掌握 '+ok+' / '+drill.length+'</span>','ew-fast-item','ewdrill')+
        button('lesson','<b>预测练笔</b><span>已写 '+drafted+' / '+preds.length+' 篇</span>','ew-fast-item','ewpred')+
        '</div></section>';
    }
    function nextDrill(from){
      const list=window.WR2?.drill||[],ok=data.ewDrill.ok||{};
      for(let step=1;step<=list.length;step++){const i=(from+step)%list.length;if(!ok[i])return i;}
      return from;
    }
    function renderEWDrill(y=0){
      view='ewdrill';
      const W=window.WR2,list=W?.drill||[];
      if(!list.length){display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">默写数据尚未载入。</p>',y);return;}
      if(ewDrillIdx<0||ewDrillIdx>=list.length)ewDrillIdx=0;
      const it=list[ewDrillIdx],core=(W.core||[]).find(c=>c.id===it.g);
      const okCount=Object.keys(data.ewDrill.ok||{}).length;
      const sentence=esc(it.s).replace(/_{2,}/g,'<span class="ew-blank">＿＿＿</span>');
      const card=ewDrillReveal
        ?`<div class="ew-drill-ans"><span>答案</span><strong lang="en">${esc(it.a)}</strong></div>
          <div class="fb-actions"><button type="button" class="fb-go" data-do="lesson" data-v="ewdok">记住了</button><button type="button" class="fb-alt" data-do="lesson" data-v="ewdbad">再练一次</button></div>`
        :`<div class="fb-actions"><button type="button" class="fb-go" data-do="lesson" data-v="ewdk">看答案</button><button type="button" class="fb-link" data-do="lesson" data-v="ewdnext">跳过 →</button></div>`;
      display(`<div class="fb-line">${button('lesson','‹ 写作目录','fb-link','back')}<span>英语二 · 核心句默写</span></div>
        <h1>36 句默写</h1>
        <div class="ew-drill-bar"><span>第 ${ewDrillIdx+1} / ${list.length} 句</span><span>已掌握 ${okCount} / ${list.length}</span></div>
        <article class="fb-sheet ew-drill-card">
          <small>${esc(core?core.title:it.g)}　·　${esc(it.zh)}</small>
          <p class="ew-drill-s" lang="en">${sentence}</p>
          ${card}
        </article>
        <p class="fb-note">先看中文提示，在心里补出空处，再点看答案。标记「记住了」的句子不再出现在队列里。</p>`,y);
    }
    function renderEWPred(y=0){
      view='ewpred';
      const preds=window.WR2?.preds||[];
      const rows=preds.map(p=>{
        const draft=data.ewDraft[p.id]||'';
        const status=draft?wcEn(draft)+' 词':'未写';
        return button('lesson','<span class="fb-code">'+esc(p.no)+'</span><strong>'+esc(p.title)+'<small class="fb-prompt">'+esc(p.kind)+' · '+esc(p.type)+' · '+esc(String(p.cn||'').slice(0,30))+(String(p.cn||'').length>30?'…':'')+'</small></strong><span>'+status+'　›</span>','fb-row fb-volume','ewwrite:'+p.id);
      }).join('');
      display(`<div class="fb-line">${button('lesson','‹ 写作目录','fb-link','back')}<span>英语二 · 预测练笔</span></div>
        <h1>预测练笔 · ${preds.length} 题</h1>
        <p class="fb-note">按题面直接写，草稿自动保存并统计词数。写完对照范文只改三处：首段点题、段落连接、尾段收束。</p>
        <div class="fb-group">${rows}</div>`,y);
    }
    function renderEWWrite(id,y=0){
      view='ewwrite';ewPredId=id;
      const p=window.WR2?.preds?.find(x=>x.id===id);
      if(!p){display(button('lesson','‹ 预测练笔','fb-link','back')+'<p class="fb-note">未找到这道预测题。</p>',y);return;}
      const draft=data.ewDraft[id]||'';
      const target=p.kind==='小作文'?100:150;
      const dataTable=p.data?`<div class="ew-pred-table"><table>${p.data}</table></div>`:'';
      const outline=p.outline?.length?`<details class="ew-fold"><summary>参考提纲</summary><ol>${p.outline.map(o=>`<li>${esc(o)}</li>`).join('')}</ol></details>`:'';
      const think=p.think?.length?`<details class="ew-fold"><summary>下笔提示</summary><ul>${p.think.map(o=>`<li>${esc(o)}</li>`).join('')}</ul></details>`:'';
      const sample=p.sample?button('lesson','参考范文 →','fb-link','ewsamp:'+p.sample):'';
      display(`<div class="fb-line">${button('lesson','‹ 预测练笔','fb-link','back')}<span>${esc(p.no)}　·　${esc(p.kind)}　·　${esc(p.type)}</span></div>
        <h1>${esc(p.title)}</h1>
        <article class="fb-sheet ew-prompt">
          <small>题目</small>
          <p>${esc(p.cn)}</p>${dataTable}
          <p class="ew-dir" lang="en">${esc(p.dir)}</p>${think}${outline}
        </article>
        <article class="fb-sheet ew-pad">
          <div class="ew-pad-h"><h2>我的作文</h2><span>目标 ≥ ${target} 词</span></div>
          <textarea id="ewDraft" data-pid="${esc(p.id)}" autocomplete="off" spellcheck="false" placeholder="在这里写英文作文，自动保存…">${esc(draft)}</textarea>
          <div class="ew-pad-f"><span id="ewWc">${wcEn(draft)} / ${target} words</span>${button('lesson','保存草稿','fb-alt','ewsave:'+p.id)}${sample}</div>
        </article>`,y);
      const ta=root.querySelector('#ewDraft');
      if(ta){
        let timer=0;
        ta.oninput=()=>{
          const n=wcEn(ta.value),wc=root.querySelector('#ewWc');
          if(wc)wc.textContent=n+' / '+target+' words';
          data.ewDraft[p.id]=ta.value;
          clearTimeout(timer);timer=setTimeout(save,260);
        };
        ta.onblur=()=>{data.ewDraft[p.id]=ta.value;save();};
      }
    }
    const quizTypes=()=>window.WR_METHOD?.lz?.sevenTypes||[];
    function quizOpts(q){
      const types=quizTypes();
      if(!types.length)return [];
      const correct=types[q].name;
      const pool=types.filter((_,i)=>i!==q).map(t=>t.name);
      const pos=q%4,opts=[];
      for(let i=0;i<4;i++){
        if(i===pos)opts.push(correct);
        else opts.push(pool[(i+(i>pos?-1:0))%pool.length]);
      }
      return [...new Set(opts)];
    }
    function renderWQuiz(y=0){
      view='wquiz';
      const types=quizTypes();
      const bar='<div class="fb-line">'+button('lesson','‹ 写作目录','fb-link','back')+'<span>论证有效性分析 · 速测</span></div>';
      if(!types.length){display(bar+'<p class="fb-note">速测数据尚未载入。</p>',y);return;}
      if(!wQuiz)wQuiz={idx:0,picks:{},done:false};
      if(wQuiz.done){
        const score=types.filter((t,i)=>wQuiz.picks[i]===t.name).length;
        const rows=types.map((t,i)=>{
          const ok=wQuiz.picks[i]===t.name;
          return `<div class="gz-qres${ok?' is-ok':' is-bad'}"><span>${ok?'✓':'✕'}</span><div><strong>${esc(t.name)}</strong><small>${esc(t.cue)}</small></div></div>`;
        }).join('');
        display(bar+`<h1>速测结果 · ${score} / ${types.length}</h1>
          <div class="gz-qres-list">${rows}</div>
          <div class="fb-actions">${button('lesson','再测一次','fb-go','wqrestart')}${button('lesson','看七类漏洞','fb-alt','wmethod:lz')}</div>`,y);
        return;
      }
      const q=wQuiz.idx,t=types[q],opts=quizOpts(q),picked=wQuiz.picks[q];
      const optsHtml=opts.map((name,i)=>{
        const cls=picked?(name===t.name?' correct':name===picked?' wrong':''):'';
        return `<button type="button" class="fb-option gz-qopt${cls}" data-do="lesson" data-v="wqpick:${i}" ${picked?'disabled':''}><b>${'ABCD'[i]}</b><span>${esc(name)}</span></button>`;
      }).join('');
      const result=picked?`<div class="gz-qfb ${picked===t.name?'is-ok':'is-bad'}">
          <strong>${picked===t.name?'答对了 · ':'答错 · '}${esc(t.name)}</strong>
          <p>${esc(t.how)}</p><p class="gz-qex"><b>例</b>${esc(t.ex)}</p>
          <button type="button" class="fb-go" data-do="lesson" data-v="wqnext">${q>=types.length-1?'看结果 →':'下一题 →'}</button>
        </div>`:'';
      display(bar+`<h1>七类漏洞速测</h1>
        <div class="ew-drill-bar"><span>第 ${q+1} / ${types.length} 题</span><span>题干是材料里的哪种信号？</span></div>
        <article class="fb-sheet gz-quiz-card">
          <small>${esc(t.cue)}</small>
          <p class="gz-qstem">这描述的是哪类漏洞？</p>
          <div class="gz-qopts">${optsHtml}</div>
        </article>${result}`,y);
    }
    function renderEWSample(id,y=0){
      view='ewsamp';ewId=id;
      display(window.FieldEnglishWriting.sampleHtml(id,ewCtx()),y);
    }
    function renderEWTpl(id,y=0){
      view='ewtpl';ewId=id;
      display(window.FieldEnglishWriting.tplHtml(id,ewCtx()),y);
    }
    function renderEWCore(y=0){
      view='ewcore';
      display(window.FieldEnglishWriting.coreHtml(ewCtx()),y);
    }
    function renderErrors(y=0){
      view='errors';fromErrors=false;
      const rows=titles.flatMap(t=>Object.entries(data.texts[t.id]?.first||{}).filter(([,r])=>r&&!r.ok)
        .map(([i,r])=>link('text:'+t.id+':'+i,
          `<small>${t.year} · 第 ${21+(t.no-1)*5+Number(i)} 题　${esc(t.name)}　·　首选 ${esc(r.a||'—')}</small>
          <span lang="en">${esc(r.preview||'')}</span>`,'fb-recap')));
      display(back('英语二 · 首答错题')+'<h1>回看错题</h1>'+
        (rows.length?'<div class="fb-group">'+rows.join('')+'</div>':'<p class="fb-note">目前没有首答错题。</p>'),y);
    }
    async function start(v){
      const prev=snapshot();
      const [action,id,at]=v.split(':');
      const ticket=++seq;
      view='loading';
      display(back('英语二')+'<p class="fb-note">正在打开真题…</p>');
      try{
        const t=byId(id);
        if(!t)throw new Error('unknown text '+id);
        await Promise.all([window.E2DATA?.[t.year]||fetchPart('e2/d/'+t.year),
          t.year===2025?(window.FieldEnglish||fetchPart('fieldbook-english')):
          t.year>=2016&&!window.AV_E2_PLUS?fetchPart('patches/e2-plus').catch(()=>{}):null]);
        if(!live()||ticket!==seq)return;
        meta=t;
        unit=window.E2DATA[t.year]?.units?.find(u=>u.id===id);
        if(!unit)throw new Error('unknown unit '+id);
        history=data.texts[id]||(data.texts[id]={first:{},marks:{}});
        if(!history.first)history.first={};
        if(!history.marks)history.marks={};
        attempts=history.first;marks=history.marks;review=false;
        fromErrors=at!==undefined;
        index=at===undefined?unit.qs.findIndex((q,i)=>!attempts[i]):Number(at);
        if(at===undefined){data.lastText=id;data.year=t.year;year=t.year;save();}
        const allDone=at===undefined&&index<0;
        if(index<0)index=0;
        pushSnap(prev);
        view='text';
        if(allDone)renderSummary(0);
        else if(at===undefined&&!count(t))renderPassage(0);
        else renderQuiz(0);
      }catch(err){
        console.error(err);
        if(live()&&ticket===seq){
          view=prev.view||'home';
          display(back('载入失败')+link(v,'重新载入真题'));
        }
      }
    }
    const source=()=>meta.year+'　·　Text '+meta.no+(review?'　·　重做':'');
    function refs(q){
      const result=new Set(Array.from((q.note?.loc||'').matchAll(/¶(\d+)/g),m=>Number(m[1])));
      // A comparison can have evidence outside the original location index.
      if(meta.year===2025){
        const quote=window.FieldEnglish?.[q.n]?.quote;
        if(quote){
          const at=unit.passage.findIndex(p=>p.includes(quote));
          if(at>=0)result.add(at+1);
        }
      }
      return [...result].sort((a,b)=>a-b);
    }
    const markFor=i=>attempts[i]?.mark??marks[i]??0;
    function renderPassage(y=0,jump=0){
      view='text';mode='passage';
      const q=unit.qs[index],r=attempts[index],mark=markFor(index);
      const menu=unit.qs.map((item,i)=>link('q:'+i,item.n,'fb-num'+(attempts[i]?(attempts[i].ok?' hit':' miss'):''))).join('');
      const bar='<div class="fb-rail">'+link('passage','原文','active')+menu+'</div>';
      const ref=r?refs(q):[];
      const lead=r?'对照原文':mark?'已选第 '+mark+' 段':'点段号选依据，可跳过';
      const text=unit.passage.map((p,i)=>{
        const n=i+1;
        return `<div id="fbP${n}" class="fb-para ${ref.includes(n)?'cited':''}">
          <button type="button" data-do="lesson" data-v="mark:${n}" aria-label="第 ${n} 段" aria-pressed="${n===mark}" ${r?'disabled':''}>${n}</button>
          <p lang="en">${esc(p)}</p></div>`;
      }).join('');
      display(back(source())+bar+`<h1>${meta.name}</h1><article class="fb-passage">${text}</article>
        <div class="fb-dock">
          <p lang="en" id="fbPeek" hidden>${esc(q.stem)}</p>
          <button type="button" class="fb-link" aria-controls="fbPeek" aria-expanded="false" data-do="lesson" data-v="peek">看题干</button>
          <span>${lead}</span>${link('q:'+index,(r?'回看 ':'答 ')+q.n+' →','fb-go')}</div>`,y);
      if(jump){
        const target=root.querySelector('#fbP'+jump);
        if(target){
          const dy=target.getBoundingClientRect().top-document.querySelector('.top').offsetHeight-root.querySelector('.fb-rail').offsetHeight-6;
          window.scrollBy(0,dy);
        }
      }
    }
    function renderQuiz(y=0){
      view='text';mode='quiz';
      const q=unit.qs[index],r=attempts[index],mark=markFor(index);
      const menu=unit.qs.map((item,i)=>link('q:'+i,item.n,'fb-num'+(index===i?' active':'')+(attempts[i]?(attempts[i].ok?' hit':' miss'):''))).join('');
      const bar='<div class="fb-rail">'+link('passage','原文')+menu+'</div>';
      const status=Object.keys(attempts).length===5?link('next','看本篇复盘 →','fb-go'):'';
      const options=q.opts.map((o,i)=>{
        const a=letters[i];
        const cls=!r?'':q.note.a===a?' correct':r.a===a?' wrong':'';
        return `<button type="button" class="fb-option${cls}" data-do="lesson" data-v="ans:${a}" ${r?'disabled':''}><b>${a}</b><span lang="en">${esc(o.replace(/^[A-D][.、)]\s*/,''))}</span></button>`;
      }).join('');
      display(back(source())+bar+`<article class="fb-sheet fb-quiz"><small>${meta.name}　/　第 ${q.n} 题</small>
        <p lang="en">${esc(q.stem)}</p>
        ${!r?link('passage',mark?'已选第 '+mark+' 段 · 重选 ›':'回原文找依据 ›'):''}
        ${options}</article>`+(r?reason(q,r):'')+status,y);
    }
    function reason(q,r){
      const note=q.note||{},ref=refs(q),entry=meta.year===2025?(window.FieldEnglish?.[q.n]||null):null;
      const plus=window.AV_E2_PLUS?.reading?.[meta.year]?.[meta.year+'-'+q.n];
      const loc=ref.length?ref.map(n=>link('goto:'+n,'第 '+n+' 段 ↗')).join('　'):'全文';
      const match=!r.mark||!ref.length?'':ref.includes(r.mark)?(r.ok?'':'选段与参考重合。再比一遍两个选项的意思。'):
        (r.ok?'答对了。也看看参考段落能补充什么。':'先对照参考段落，再检查选项。');
      const evidence=entry?`<h2>${esc(entry.skill)}</h2><blockquote lang="en">${esc(entry.quote)}</blockquote>
        <p>${esc(entry.why)}</p><div class="fb-rule"><p>${esc(entry.trap)}</p></div>`:
        '<h2>判断依据</h2><p>'+esc(plus?.decision||note.key||'')+'</p>';
      const corrections=meta.year===2025?{
        21:{D:'首段只说部分行业过去没有小费惯例，无法推出大多数商家都让顾客随意决定。'},
        23:{B:'原文解释的是索要小费变得更容易，并未把扩散归因于想多挣钱。'},
        40:{C:'原文只说人和动物有共同习惯，模仿关系没有依据。'}
      }[q.n]:null;
      const wrong=Object.entries({...(note.w||{}),...(corrections||{})}).map(([a,w])=>'<p><b>'+esc(a)+'</b>　'+esc(w)+'</p>').join('');
      const correct=q.opts[letters.indexOf(note.a)]||'';
      return `<article class="fb-sheet" id="fbReason">
        <h2 class="${r.ok?'correct':'wrong'}">${r.ok?'答对了 · '+r.a:'你选了 '+r.a+'　答案 '+note.a}</h2>
        <p class="fb-correct-text" lang="en">${esc(correct)}</p>
        <div class="fb-loc">${r.mark?'你选第 '+r.mark+' 段　':''}参考　${loc}</div>
        ${match?'<p class="fb-note">'+match+'</p>':''}${evidence}
        <details><summary>逐项排除</summary>${wrong}</details>
        </article>${Object.keys(attempts).length===5?'':link('next','下一道未答题 →','fb-go')}`;
    }
    function renderSummary(y=0){
      view='text';mode='summary';
      const rows=unit.qs.map((q,i)=>{
        const r=attempts[i];
        if(!r)return link('q:'+i,`<strong>${q.n}　未作答</strong><span lang="en">${esc(q.stem)}</span>`,'fb-recap');
        const where=!r.mark?'':!refs(q).length?' · 全文题':refs(q).includes(r.mark)?' · 选段与参考重合':' · 选段与参考不同';
        return link('q:'+i,`<strong>${q.n}　${r.ok?'答对 · '+r.a:'你选 '+r.a+' → '+q.note.a}</strong><small>${where}</small>
          <span lang="en">${esc(q.stem)}</span>`,'fb-recap '+(r.ok?'correct':'wrong'));
      }).join('');
      const score=Object.values(attempts).filter(r=>r&&r.ok).length;
      const next=titles.slice(titles.indexOf(meta)+1).find(incomplete)||titles.find(incomplete);
      display(back(source())+`<h1>${meta.name}</h1><div class="fb-line"><h2>${review?'本次重做':'本篇首答'} · ${score} / 5</h2>点题目查看依据</div>
      <div class="fb-group">${rows}</div><div class="fb-actions">${next?link('text:'+next.id,'下一篇 · '+next.name+' →','fb-go'):''}
      ${link('again','重做本篇','fb-alt')}</div><p class="fb-note">重做只用于当次练习，保留本篇首答。选段仅供对照，不计分。</p>`,y);
    }
    function act(v){
      const [a,n]=v.split(':');
      switch(a){
        case 'reload':home();break;
        case 'text':start(v);break;
        case 'wkind':kind=data.kind=n;save();view='home';renderHome(0);break;
        case 'wmethod':{
          const prev=snapshot();const ticket=++seq;
          view='loading';display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">正在打开方法…</p>');
          ensureGZ().then(()=>{if(!live()||ticket!==seq)return;pushSnap(prev);renderWMethod(n,0);})
            .catch(err=>{console.error(err);if(live()&&ticket===seq){view=prev.view||'home';display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">载入失败，请返回重试。</p>');}});
          break;
        }
        case 'wlesson':{
          const prev=snapshot();const ticket=++seq;
          view='loading';display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">正在打开真题…</p>');
          ensureGZ().then(()=>{if(!live()||ticket!==seq)return;data.drafts[n]=1;save();pushSnap(prev);renderWLesson(n,0);})
            .catch(err=>{console.error(err);if(live()&&ticket===seq){view=prev.view||'home';display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">载入失败，请返回重试。</p>');}});
          break;
        }
        case 'engtab':{
          const next=n==='write'?'write':'read';
          if(next===engTab){view='home';renderHome(0);break;}
          engTab=data.engTab=next;save();view='home';renderHome(0);
          break;
        }
        case 'ewkind':{
          ewKind=data.ewKind=n==='big'?'big':'small';save();view='home';renderHome(0);
          break;
        }
        case 'ewdrill':case 'ewpred':case 'ewwrite':case 'wquiz':{
          const prev=snapshot();const ticket=++seq;
          view='loading';display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">正在准备速成资料…</p>');
          (a==='wquiz'?ensureGZ():ensureEW()).then(()=>{
            if(!live()||ticket!==seq)return;
            if(a==='ewdrill'){
              const ok=data.ewDrill.ok||{};
              let first=0;for(let i=0;i<(window.WR2?.drill||[]).length;i++){if(!ok[i]){first=i;break;}}
              ewDrillIdx=first;ewDrillReveal=false;pushSnap(prev);renderEWDrill(0);
            }else if(a==='ewpred'){pushSnap(prev);renderEWPred(0);}
            else if(a==='ewwrite'){pushSnap(prev);renderEWWrite(n,0);}
            else{wQuiz={idx:0,picks:{},done:false};pushSnap(prev);renderWQuiz(0);}
          }).catch(err=>{console.error(err);if(live()&&ticket===seq){view=prev.view||'home';display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">载入失败，请返回重试。</p>');}});
          break;
        }
        case 'ewdk':ewDrillReveal=true;renderEWDrill(0);break;
        case 'ewdok':{
          data.ewDrill.ok[ewDrillIdx]=1;delete data.ewDrill.bad[ewDrillIdx];save();
          ewDrillIdx=nextDrill(ewDrillIdx);ewDrillReveal=false;renderEWDrill(0);break;
        }
        case 'ewdbad':{
          data.ewDrill.bad[ewDrillIdx]=1;delete data.ewDrill.ok[ewDrillIdx];save();
          ewDrillIdx=nextDrill(ewDrillIdx);ewDrillReveal=false;renderEWDrill(0);break;
        }
        case 'ewdnext':{
          const len=window.WR2?.drill?.length||1;ewDrillIdx=(ewDrillIdx+1)%len;ewDrillReveal=false;renderEWDrill(0);break;
        }
        case 'ewsave':{
          const ta=root.querySelector('#ewDraft');
          if(ta){data.ewDraft[n]=ta.value;save();if(typeof toast==='function')toast('草稿已保存');}
          break;
        }
        case 'wqpick':{
          if(!wQuiz||wQuiz.done)break;
          const q=wQuiz.idx;if(wQuiz.picks[q]!=null)break;
          const opts=quizOpts(q);wQuiz.picks[q]=opts[Number(n)];renderWQuiz(0);break;
        }
        case 'wqnext':{
          if(!wQuiz)break;
          const len=quizTypes().length;
          if(wQuiz.idx>=len-1)wQuiz.done=true;else wQuiz.idx++;
          renderWQuiz(0);break;
        }
        case 'wqrestart':wQuiz={idx:0,picks:{},done:false};renderWQuiz(0);break;
        case 'wmask':{
          const tb=root.querySelector('.gz-reasons');if(!tb)break;
          const masked=tb.classList.toggle('masked');
          const btn=root.querySelector('[data-v="wmask"]');
          if(btn){btn.textContent=masked?'显示答案':'遮住答案自测';btn.setAttribute('aria-pressed',String(masked));}
          break;
        }
        case 'ewsamp':case 'ewtpl':case 'ewcore':{
          const prev=snapshot();const ticket=++seq;
          view='loading';display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">正在打开写作资料…</p>');
          ensureEW().then(()=>{
            if(!live()||ticket!==seq)return;
            if(a==='ewsamp'){if(!data.ewSeen)data.ewSeen={};data.ewSeen[n]=1;save();pushSnap(prev);renderEWSample(n,0);}
            else if(a==='ewtpl'){pushSnap(prev);renderEWTpl(n,0);}
            else{pushSnap(prev);renderEWCore(0);}
          }).catch(err=>{console.error(err);if(live()&&ticket===seq){view=prev.view||'home';display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">载入失败，请返回重试。</p>');}});
          break;
        }
        case 'errors':{
          pushSnap(snapshot());
          view='errors';fromErrors=false;renderErrors(0);
          break;
        }
        case 'back':
          if(stack.length)window.history.back();else home();
          break;
        case 'q':{
          const i=Number(n);
          if(view==='text'&&mode==='quiz'&&i===index){renderQuiz(0);break;}
          pushSnap(snapshot());
          index=i;renderQuiz(0);
          break;
        }
        case 'peek':{
          const peek=root.querySelector('#fbPeek'),toggle=root.querySelector('[data-v="peek"]');
          if(!peek||!toggle)break;
          peek.hidden=!peek.hidden;
          toggle.textContent=peek.hidden?'看题干':'收起';
          toggle.setAttribute('aria-expanded',String(!peek.hidden));
          break;
        }
        case 'passage':
          pushSnap(snapshot());renderPassage(0);
          break;
        case 'goto':
          pushSnap(snapshot());renderPassage(0,Number(n));
          break;
        case 'mark':{
          if(attempts[index])return;
          marks[index]=marks[index]===Number(n)?0:Number(n);
          if(!review)save();
          root.querySelectorAll('.fb-para button').forEach((b,i)=>b.setAttribute('aria-pressed',String(marks[index]===i+1)));
          const lead=root.querySelector('.fb-dock span');
          if(lead)lead.textContent=marks[index]?'已选第 '+n+' 段':'点段号选依据，可跳过';
          break;
        }
        case 'ans':{
          if(attempts[index])return;
          attempts[index]={a:n,ok:unit.qs[index].note.a===n,mark:markFor(index)};
          if(!review){
            if(!attempts[index].ok)attempts[index].preview=unit.qs[index].stem;
            data.lastText=meta.id;
            save();
          }
          renderQuiz(0);
          const box=root.querySelector('#fbReason');
          if(box&&box.getBoundingClientRect().top>innerHeight*.55)box.scrollIntoView({block:'start'});
          break;
        }
        case 'next':{
          const missing=unit.qs.findIndex((q,i)=>!attempts[i]&&i>index);
          const next=missing>=0?missing:unit.qs.findIndex((q,i)=>!attempts[i]);
          pushSnap(snapshot());
          if(next<0)renderSummary(0);
          else{index=next;renderQuiz(0);}
          break;
        }
        case 'again':{
          pushSnap(snapshot());
          review=true;marks={};attempts={};index=0;
          renderPassage(0);
          break;
        }
      }
    }
    return {home,act,back:backTo,library:true};
  };
})();
