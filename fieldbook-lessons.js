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
  data.gzDraft=stored?.gzDraft&&typeof stored.gzDraft==='object'?stored.gzDraft:{};
  data.recent=stored?.recent||{};
  data.gzDay=stored?.gzDay&&typeof stored.gzDay==='object'?stored.gzDay:{};
  data.pred=stored?.pred&&typeof stored.pred==='object'?stored.pred:{};
  data.sets=stored?.sets||{};
  if(stored?.engDay&&typeof stored.engDay==='object')data.engDay=stored.engDay;
  data.engSprint=stored?.engSprint&&typeof stored.engSprint==='object'?stored.engSprint:{group:'small'};
  const sections={read:'阅读',write:'写作',c:'完形',b:'新题型',t:'翻译'};
  const save=()=>store(key,data);
  const letters='ABCD';
  return ({s,root,live,button,feature,tabs,paint,pushSub,clearSub,day=false})=>{
    const progress=day?(data.engDay ||= {group:'small'}):data.engSprint;
    const course=()=>day?window.FieldSprintDay:window.FieldSprint;
    async function loadCourse(){
      if(!window.FieldSprint)await fetchPart('fieldbook-sprint');
      if(day)await Promise.all([fetchPart('fieldbook-sprint-day'),
        window.FieldEnglishWriting||fetchPart('fieldbook-english-writing').catch(()=>null),ensureStyleSheet('fieldbook-sprint.css')]);
    }
    const writing=s==='writing';
    const sample=day&&window.location?new URLSearchParams(window.location.search).get('sample'):null;
    let firstOpen=true;
    let seq=0,year=data.year||2025,kind=data.kind||'lz';
    let engTab=Object.hasOwn(sections,data.engTab)?data.engTab:'read',ewKind=data.ewKind||'small';
    let sprintMode=true;
    let unit,meta,history,index,attempts,review=false,marks,fromErrors=false;
    let view='home',mode='quiz',ewId=null,wLessonId=null,wMethodPart=null,predId=null;
    let ewDrillIdx=0,ewPredId=null,wQuiz=null;
    const stack=[];
    let passageY=0,loadingFrom=null;
    function beginLoad(prev){loadingFrom=prev;view='loading';}

    const link=(v,label,cls='fb-link')=>button('lesson',label,cls,v);
    const scope=()=>writing?kind:(engTab==='write'||sprintMode&&view.startsWith('ew'))?ewKind:engTab;
    function markRow(id){
      if(!id)return;
      for(const row of root.querySelectorAll('.fb-row,.fb-recap')){
        if(row.dataset.v!==id)continue;
        row.classList.add('fb-last');row.setAttribute('aria-current','true');
        const name=row.querySelector('strong');
        if(name)name.insertAdjacentHTML('afterbegin','<small class="fb-last-tag">上次</small>');
      }
    }
    let restoring=false;
    function remember(id,title){
      if(restoring)return;
      data.recent[scope()]={id,title};save();
    }
    function resumeHtml(){
      const last=data.recent[scope()];
      if(!last)return '';
      return link(last.id,'<small>上次打开</small><strong>'+esc(last.title)+'</strong><span>继续 ›</span>','fb-resume');
    }
    const display=(html,y=0)=>{
      paint(html,true,y,false);
      markRow(data.recent[scope()]?.id?.replace(/^(text:[^:]+):\d+$/,'$1'));
    };
    const back=source=>fromErrors
      ?'<div class="fb-line">'+button('lesson','‹ 回看错题','fb-link','back')+'<span>'+source+'</span></div>'
      :'<div class="fb-line">'+button('lesson','‹ 阅读目录','fb-link','back')+'<span>'+source+'</span></div>';
    const byId=id=>titles.find(t=>t.id===id);
    const count=t=>Object.keys(data.texts[t.id]?.first||{}).length;
    const incomplete=t=>count(t)<5;
    const row=(id,source,title,status)=>link(id,'<span class="fb-code">'+source+'</span><strong>'+esc(title)+'</strong><span>'+status+'　›</span>','fb-row fb-volume');

    async function ensureEW(){
      await ensureStyleSheet('fieldbook-english-writing.css');
      if(!window.WR2)await fetchPart('e2/writing-data');
      await Promise.all([window.FieldEnglishWriting||fetchPart('fieldbook-english-writing'),
        window.FieldEnglishPlans||fetchPart('fieldbook-english-plans').catch(()=>null)]);
    }
    async function ensureGZ(){
      await ensureStyleSheet('fieldbook-guanzong.css');
      if(!window.WR)await fetchPart('writing-data');
      if(!window.WR_METHOD)await fetchPart('writing-method-data');
      if(!window.FieldWriting?.reasons)await fetchPart('fieldbook-writing');
      if(!window.GZ_SAMPLES)await fetchPart('fieldbook-guanzong-samples').catch(()=>null);
      if(!window.FieldGuanzong)await fetchPart('fieldbook-guanzong');
    }
    const previousLabel=()=>stack.at(-1)?.sprintMode&&stack.at(-1)?.view==='home'?'速成方法':({ewcore:'核心句库',ewtpl:'上页',ewwrite:'我的作文',ewsamp:'范文',ewpred:'预测练笔',wlesson:'上篇练习',wmethod:'写作方法'}[stack.at(-1)?.view]||'写作目录');
    const ewCtx=()=>({kind:ewKind,previous:previousLabel(),seen:data.ewSeen||(data.ewSeen={}),feature,button});

    // 每个可返回的画面保存一份快照，历史深度与 stack 长度一一对应。
    function snapshot(){
      const y=window.scrollY;
      if(view==='home')return {view:'home',y,year,kind,engTab,ewKind,sprintMode};
      if(view==='errors')return {view:'errors',y};
      if(view==='wlesson')return {view:'wlesson',id:wLessonId,y};
      if(view==='wmethod')return {view:'wmethod',part:wMethodPart,y};
      if(view==='ewsamp')return {view:'ewsamp',id:ewId,y};
      if(view==='ewtpl')return {view:'ewtpl',id:ewId,y};
      if(view==='ewcore')return {view:'ewcore',y};
      if(view==='ewdrill')return {view:'ewdrill',y};
      if(view==='ewpred')return {view:'ewpred',y};
      if(view==='ewwrite')return {view:'ewwrite',y,id:ewPredId};
      if(view==='pred')return {view:'pred',y,id:predId};
      if(view==='wquiz')return {view:'wquiz',y};
      if(view!=='text'||!meta)return {view:'home',y,year,kind,engTab,ewKind,sprintMode};
      return {view:'text',mode,y,passageY,id:meta.id,index,review,fromErrors,attempts,marks};
    }
    function pushSnap(snap){stack.push(snap);pushSub?.();}
    function restore(snap){
      restoring=true;
      try{restoreView(snap);}finally{restoring=false;}
    }
    function restoreView(snap){
      if(!snap)return;
      seq++;
      if(snap.view==='home'){
        view='home';fromErrors=false;year=snap.year||year;kind=snap.kind||kind;
        sprintMode=snap.sprintMode??sprintMode;engTab=snap.engTab||engTab;ewKind=snap.ewKind||ewKind;
        data.year=year;save();renderHome(snap.y);return;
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
        if(window.WR2){renderEWDrill(snap.y);}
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
      if(snap.view==='pred'){
        if(window.FieldEnglishPred)renderPred(snap.id,snap.y,false);
        else{view='home';renderHome(0);}return;
      }
      const t=byId(snap.id);
      const nextUnit=t&&window.E2DATA?.[t.year]?.units?.find(u=>u.id===t.id);
      if(!nextUnit){view='home';fromErrors=false;renderHome(0);return;}
      meta=t;unit=window.FieldReading?.restore(nextUnit)||nextUnit;
      history=data.texts[t.id]||(data.texts[t.id]={first:{},marks:{}});
      if(!history.first)history.first={};
      if(!history.marks)history.marks={};
      index=snap.index;review=snap.review;fromErrors=snap.fromErrors;
      attempts=snap.attempts;marks=snap.marks;
      view='text';mode=snap.mode;passageY=snap.passageY||0;
      if(mode==='summary')renderSummary(snap.y);
      else renderQuiz();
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
      if(firstOpen&&sample){
        firstOpen=false;
        if(!writing&&sample==='read'){
          engTab='read';year=2025;sprintMode=false;
          start('text:2025-r1:1');return;
        }
        if(!writing&&['mail','chart','read2','pred'].includes(sample)){openPred(sample);return;}
        if(!writing&&['small','big'].includes(sample)){
          progress.group=sample;progress[sample]=sample==='big'?2:0;
        }
        if(writing&&['ls','lz'].includes(sample))kind=sample;
      }
      renderHome(y);
    }
    function renderHome(y=0){
      if(!writing&&sprintMode){
        if(!course()){
          const ticket=++seq;
          paint(tabs()+'<p class="fb-note">正在打开英语二速成…</p>',false);
          loadCourse().then(()=>{if(ticket===seq&&live())renderHome(y);})
            .catch(()=>{if(ticket===seq&&live()){sprintMode=false;renderHome(y);}});
          return;
        }
        const state=progress;
        paint(tabs()+course().page(state,link),false,y);
        root.querySelector('#esKind').onchange=e=>act('esGroup:'+e.target.value);
        root.querySelector('#esMethod').onchange=e=>act('esMove:'+e.target.value);
        return;
      }
      if(writing&&(!window.FieldGuanzong||!window.WR||!window.WR_METHOD||!window.FieldWriting?.reasons)){
        const ticket=++seq;
        paint(tabs()+'<p class="fb-note">正在载入写作资料…</p>',false);
        ensureGZ().then(()=>{if(live()&&ticket===seq)renderHome(y);})
          .catch(()=>{if(live()&&ticket===seq)paint(tabs()+link('reload','重新载入写作目录'),false);});
        return;
      }
      if(!writing&&['c','b','t'].includes(engTab)&&!window.FieldSpecial){
        const ticket=++seq;
        paint(tabs()+'<p class="fb-note">正在载入专项…</p>',false);
        fetchPart('fieldbook-special').then(()=>{if(live()&&ticket===seq)renderHome(y);})
          .catch(()=>{if(live()&&ticket===seq)paint(tabs()+link('reload','重新载入专项'),false);});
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
        paint(tabs()+resumeHtml()+window.FieldGuanzong.homeHtml({day,position:data.gzDay[kind],part:kind,read:data.drafts,drafts:data.gzDraft,feature,button}),false);
        if(day)window.FieldGuanzong.bindQuick?.(root,kind,i=>{data.gzDay[kind]=i;save();});
      }else{
        englishHome();
      }
      markRow(data.recent[scope()]?.id?.replace(/^(text:[^:]+):\d+$/,'$1'));
      window.scrollTo(0,y);
    }
    function englishHome(){
      const subTabs='<div class="fb-line es-bank">'+link('esHome','‹ 速成方法')+'<span>真题与练习</span></div><div class="fb-tabs fb-kinds fb-engtabs">'+
        Object.entries(sections).map(([k,t])=>link('engtab:'+k,t,engTab===k?'active':'')).join('')+'</div>';
      if(['c','b','t'].includes(engTab)){
        paint(tabs()+subTabs+resumeHtml()+window.FieldSpecial.directory(engTab,data.sets,link),false);
        return;
      }
      if(engTab==='write'){
        paint(tabs()+subTabs+resumeHtml()+window.FieldEnglishWriting.homeHtml({...ewCtx(),shortcuts:ewFastHtml()}),false);
        return;
      }
      const recent=byId(data.lastText);
      const pool=titles.filter(t=>t.year===year);
      const next=recent&&recent.year===year&&incomplete(recent)?recent:(pool.find(incomplete)||pool[0]||titles[0]);
      const done=titles.reduce((n,t)=>n+count(t),0);
      const errors=titles.filter(t=>Object.values(data.texts[t.id]?.first||{}).some(r=>r&&!r.ok));
      const options=Array.from({length:16},(_,i)=>2025-i).map(y=>'<option value="'+y+'" '+(year===y?'selected':'')+'>'+y+' 年'+(y>=2018?' · 带读':'')+'</option>').join('');
      const last=data.recent.read;
      const resume=last?.id.startsWith('text:'+next.id+':')&&!data.texts[next.id]?.first?.[last.id.split(':')[2]];
      const rows=pool.map(t=>{
        const dots=Array.from({length:5},(_,i)=>{
          const r=data.texts[t.id]?.first?.[i];
          return '<i class="'+(!r?'':r.ok?'hit':'miss')+'"></i>';
        }).join('');
        return link('text:'+t.id,`<span class="fr-no">T0${t.no}</span><strong>${esc(t.name)}</strong><span class="fr-progress" aria-label="已答 ${count(t)} 题">${dots}</span>`,'fb-row fr-row');
      }).join('');
      paint(tabs()+subTabs+`<section class="fr-cover">
        <svg aria-hidden="true" viewBox="0 0 120 96" fill="none"><circle cx="81" cy="31" r="26" fill="var(--honey)"/>
        <g stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="var(--card)" transform="rotate(-9 60 50)">
        <path d="M8 26h104v59H8z"/><path d="M60 85Q43 73 14 78V19Q43 14 60 26Q78 14 106 19V78Q78 73 60 85V26Z"/>
        <path d="M24 34q13-2 26 3M24 44q13-2 26 3M24 54q13-2 19 1M70 42q14-5 26-3M70 52q14-5 26-3M70 62q10-4 17-3" fill="none"/>
        <path d="M80 18v15l6-4 6 4V17z" fill="currentColor"/></g></svg>
        <small>${next.year}　/　TEXT 0${next.no}</small><h1>${esc(next.name)}</h1>
        ${link(resume?last.id:'text:'+next.id,resume?'继续第 '+(21+(next.no-1)*5+Number(last.id.split(':')[2]))+' 题 →':count(next)?'继续做题 →':'开始阅读 →','fb-go')}</section>
        ${resume?'':resumeHtml()}
        <div class="fb-line"><h2>阅读真题</h2><select id="fbYear" aria-label="阅读年份">${options}</select></div>
        <div class="fb-group fr-list">${rows}</div>
        <div class="fb-line"><span>首答 ${done} / 320 题</span>${errors.length?link('errors','回看错题 →'):''}</div>`,false);
      root.querySelector('#fbYear').onchange=e=>{
        const y=window.scrollY;
        data.year=year=Number(e.target.value);save();
        home(y);
      };
    }
    // ── 管综写作 ──
    function renderWLesson(id,y=0){
      view='wlesson';wLessonId=id;
      display(window.FieldGuanzong.lessonHtml(id,{part:kind,read:data.drafts,drafts:data.gzDraft,feature,button}),y);
      remember('wlesson:'+id,root.querySelector('h1').textContent);
      window.FieldGuanzong.bind?.(root,id,data.gzDraft,save);
    }
    function renderWMethod(part,y=0){
      view='wmethod';wMethodPart=part;
      display(window.FieldGuanzong.methodHtml(part,{part,read:data.drafts,drafts:data.gzDraft,feature,button}),y);
    }
    // ── 英语二写作 ──
    const wcEn=s=>(String(s||'').match(/[A-Za-z'’-]+/g)||[]).length;
    function ewFastHtml(){
      const W=window.WR2||{},drill=W.drill||[],preds=W.preds||[];
      const ok=Object.keys(data.ewDrill.ok||{}).length;
      const drafted=preds.filter(p=>(data.ewDraft[p.id]||'').trim()).length;

      return '<section class="ew-fast">'+
        '<div class="ew-fast-h"><h2>速成练习</h2><span>先写一句，再写整篇</span></div>'+
        '<div class="ew-fast-grid">'+
        button('lesson','<b>格式速查</b><span>'+(ewKind==='small'?'书信、告示、纪要、备忘录':'图表、漫画、组合题')+'</span>','ew-fast-item','formats')+
        button('lesson','<b>核心句库</b><span>12 组 · 直接套用</span>','ew-fast-item','ewcore')+
        button('lesson','<b>36 句默写</b><span>已掌握 '+ok+' / '+drill.length+'</span>','ew-fast-item','ewdrill')+
        button('lesson','<b>预测练笔</b><span>已写 '+drafted+' / '+preds.length+' 篇</span>','ew-fast-item','ewpred')+
        '</div>'+(Object.keys(data.ewDrill.bad).length?link('ewdrill:review','复习待练句 · '+Object.keys(data.ewDrill.bad).length):'')+'</section>';
    }
    // 每次只遍历一轮。未掌握的句子留给下一轮，避免最后一题无限循环。
    let drillQueue=[],drillPos=0,drillGroup='';
    const drillTips=[
      'express my views 表达观点。若写建议，可换成 offer my suggestions。',
      'accept my suggestions 接受建议。hope 后面接完整句子。','look forward to 后接名词或动名词。这里用名词 reply。',
      '典礼是被举办的，用 be held。is to 表示安排。','aim to do 表示目的，主语 It 用 aims。','a variety of 后接复数名词。',
      'have enjoyed 与主语 You 搭配，表示一直享有。','recommend sth to sb，把对象放在 to 后。','主语主动享有声誉，用 enjoying 补充说明。',
      'never fail to do 表示每次都做到。','some 后接可数名词复数 suggestions。','be beneficial to 表示对某人有益。',
      'so that 后接完整的目的从句。','提纲需要被准备，用 should be prepared。','so + 形容词 + that 引出结果。',
      'take responsibility for 表示承担责任。','make up for 表示弥补，注意介词 for。','your 后接名词 assistance，表示帮助。',
      '这里回顾已解决的问题，用过去式 solved。','all the 后接复数 qualifications，指具备的条件。','straight-A 作定语，字母 A 表示成绩。',
      '三个并列的形容词共同描述性格。','my 后接名词 disappointment。','after-sales service 表示售后服务。',
      'diligence 与 intelligence 并列，两个词都是名词。','take place 没有被动语态。have 后接 taken place。','was 后用过去分词 witnessed。',
      "the lion’s share 指最大份额。",'the second largest 表示第二大。','that 指代单数占比，account for 表示占据。',
      'noteworthy 修饰 factors，意为值得注意的。','numerous 后接可数名词复数。','advancement in 表示某领域的进步。',
      'be projected to 表示预计会发生。','倒装句看后面的主语。a car owner 是单数。','which 指代 a chart，谓语用 shows。'
    ];
    const groupAt=i=>window.WR2.drill[i]?.g;
    function beginDrill(group){
      drillGroup=group;
      drillQueue=window.WR2.drill.map((_,i)=>i).filter(i=>group==='first'?i===0:
        group==='review'?data.ewDrill.bad[i]:group?window.WR2.drill[i].g===group:!data.ewDrill.ok[i]);
      if(/^at\d+$/.test(group)){
        const at=Number(group.slice(2));
        drillGroup=groupAt(at);
        drillQueue=window.WR2.drill.map((_,i)=>i).filter(i=>i>=at&&groupAt(i)===drillGroup);
      }
      drillPos=0;
      renderEWDrill();
    }
    function renderEWDrill(y=0){
      view='ewdrill';
      const W=window.WR2;
      const bar='<div class="fb-line">'+link('back','‹ '+previousLabel())+'<span>英语二 · 核心句默写</span></div>';
      if(drillPos>=drillQueue.length){
        const remaining=drillQueue.filter(i=>!data.ewDrill.ok[i]);
        display(bar+'<h1>本轮完成</h1><p>已掌握 '+drillQueue.filter(i=>data.ewDrill.ok[i]).length+' / '+drillQueue.length+' 句</p><div class="fb-actions">'+
          link('ewRepeat',remaining.length?'再练未掌握的 '+remaining.length+' 句':'重新练习','fb-go')+link('back','返回'+previousLabel())+'</div>',y);
        return;
      }
      ewDrillIdx=drillQueue[drillPos];
      const it=W.drill[ewDrillIdx],core=W.core.find(c=>c.id===it.g);
      remember('ewdrill:at'+ewDrillIdx,'默写 · '+core.title+' · 第 '+(ewDrillIdx+1)+' 句');
      const words=it.a.split(/\s+/).length;
      const blank=`<input id="ewWord" lang="en" aria-label="补全句子，${words} 个词" style="width:${Math.min(20,Math.max(8,it.a.length*.58+2))}em" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="80" required>`;
      display(bar+`<h1>${esc(core.title)}</h1>
        <form id="ewCheck" class="fb-sheet fb-practice ew-drill-card fb-twin"><div>
          <small>本轮 ${drillPos+1} / ${drillQueue.length}　·　填 ${words} 个词</small>
          <p>${esc(it.zh)}</p></div><div>
          <p class="ew-drill-s" lang="en">${esc(it.s).replace(/_{2,}(?:\s+_{2,})*/,blank)}</p>
          <div class="fb-actions"><button type="submit" class="fb-go">核对答案</button>${link('ewHint','提示')}${link('ewReveal','看答案')}${link('ewdbad','稍后练')}</div>
          <div id="ewFeedback" role="status"></div>
          <div id="ewCompare" hidden>
            <p>${esc(drillTips[ewDrillIdx])}</p>
            <div class="fb-actions">${link('ewdok','记住了 →','fb-go')}${link('ewRetry','重写本句','fb-alt')}${link('ewdbad','稍后练')}</div>
          </div>
        </div></form>`,y);
      root.querySelector('#ewCheck').onsubmit=e=>{e.preventDefault();act('ewCheck');};
    }
    function renderEWPred(y=0){
      view='ewpred';
      const prefer=ewKind==='small'?'小作文':'大作文';
      const preds=[...(window.WR2?.preds||[])].sort((a,b)=>Number(b.kind===prefer)-Number(a.kind===prefer));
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
      if(!p){display(button('lesson','‹ '+previousLabel(),'fb-link','back')+'<p class="fb-note">未找到这道预测题。</p>',y);return;}
      remember('ewwrite:'+id,p.title);
      const draft=data.ewDraft[id]||'';
      const target=p.kind==='小作文'?100:150;
      const dataTable=p.data?`<div class="ew-pred-table"><table>${p.data}</table></div>`:'';
      const outline=p.outline?.length?`<details class="ew-fold"><summary>参考提纲</summary><ol>${p.outline.map(o=>`<li>${esc(o)}</li>`).join('')}</ol></details>`:'';
      const think=p.think?.length?`<details class="ew-fold"><summary>下笔提示</summary><ul>${p.think.map(o=>`<li>${esc(o)}</li>`).join('')}</ul></details>`:'';
      const guide=window.FieldEnglishPlans?.[id];
      const fallback=['p5','p7','p8','p9'].includes(id)?null:window.WR2.samples[p.sample]?.en;
      const sample=guide?.sample||fallback;
      const path=guide?`<section class="fb-practice ew-path">
        <small>读题先看什么</small><p>${esc(guide.read)}</p>
        <details class="ew-fold"><summary>三步成文</summary>
          <ol>${guide.plan.map(t=>'<li>'+esc(t)+'</li>').join('')}</ol>
          <p lang="en" class="fb-rule">${esc(guide.line)}</p>
        </details></section>`:think+outline;
      const compare=sample?`<details class="ew-fold ew-compare"><summary>对照本题范文 · ${wcEn(sample)} 词</summary>
        <p lang="en">${esc(sample).replace(/\n/g,'<br>')}</p></details>`:'';
      const group=({p1:'c9',p2:'c10',p3:'c10',p4:'c9',p5:'c12',p6:'c6',p7:'c8',p8:'c2',p10:'c10',p11:'c10',p12:'c3'})[id];
      const related=group?link('ewdrill:'+group,'练本题句式 →'):link('ewtpl:x3','查看纪要格式 →');
      display(`<div class="fb-line">${button('lesson','‹ '+previousLabel(),'fb-link','back')}<span>${esc(p.no)}　·　${esc(p.kind)}　·　${esc(p.type)}</span></div>
        <h1>${esc(p.title)}</h1>
        <div class="fb-twin"><article class="fb-sheet ew-prompt">
          <small>题目</small>
          <p>${esc(p.cn)}</p>${dataTable}
          <p class="ew-dir" lang="en">${esc(p.dir)}</p>${path}
        </article>
        <article class="fb-sheet ew-pad">
          <div class="ew-pad-h"><h2>我的作文</h2><span>${p.kind==='小作文'?'约 100 词':'约 150 词'}</span></div>
          <textarea id="ewDraft" data-pid="${esc(p.id)}" autocomplete="off" spellcheck="false" placeholder="在这里写英文作文，自动保存…">${esc(draft)}</textarea>
          <div class="ew-pad-f"><span id="ewWc">${wcEn(draft)} / ${target} words</span>${button('lesson','保存草稿','fb-alt','ewsave:'+p.id)}${related}</div>
          ${compare}
        </article></div>`,y);
      const ta=root.querySelector('#ewDraft');
      if(ta){
        ta.oninput=()=>{
          const n=wcEn(ta.value),wc=root.querySelector('#ewWc');
          if(wc)wc.textContent=n+' / '+target+' words';
          data.ewDraft[p.id]=ta.value;
          save();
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
        <div class="fb-twin"><article class="fb-sheet gz-quiz-card">
          <small>${esc(t.cue)}</small>
          <p class="gz-qstem">这描述的是哪类漏洞？</p>
          </article><div><div class="gz-qopts">${optsHtml}</div>${result}</div></div>`,y);
    }
    function renderEWSample(id,y=0){
      view='ewsamp';ewId=id;
      display(window.FieldEnglishWriting.sampleHtml(id,ewCtx()),y);
      remember('ewsamp:'+id,window.FieldEnglishWriting.titleOf?.(id)||window.WR2.samples[id]?.title||'英语范文');
    }
    function renderEWTpl(id,y=0){
      view='ewtpl';ewId=id;
      display(window.FieldEnglishWriting.tplHtml(id,ewCtx()),y);
      remember('ewtpl:'+id,root.querySelector('h1')?.textContent||'写作模板');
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
      beginLoad(prev);
      display(back('英语二')+'<p class="fb-note">正在打开真题…</p>');
      try{
        const t=byId(id);
        if(!t)throw new Error('unknown text '+id);
        await Promise.all([window.E2DATA?.[t.year]||fetchPart('e2/d/'+t.year),
          window.FieldReading||fetchPart('fieldbook-english').catch(()=>{}),
          t.year>=2016&&!window.AV_E2_PLUS?fetchPart('patches/e2-plus').catch(()=>{}):null]);
        if(!live()||ticket!==seq)return;
        meta=t;passageY=0;
        unit=window.E2DATA[t.year]?.units?.find(u=>u.id===id);
        if(!unit)throw new Error('unknown unit '+id);
        if(window.FieldReading)unit=window.FieldReading.restore(unit);
        history=data.texts[id]||(data.texts[id]={first:{},marks:{}});
        if(!history.first)history.first={};
        if(!history.marks)history.marks={};
        attempts=history.first;marks=history.marks;review=false;
        fromErrors=prev.view==='errors';
        index=at===undefined?unit.qs.findIndex((q,i)=>!attempts[i]):Number(at);
        if(!fromErrors){data.lastText=id;data.year=t.year;year=t.year;save();}
        const allDone=at===undefined&&index<0;
        if(index<0)index=0;
        if(prev.view!=='text')pushSnap(prev);
        view='text';
        if(allDone)renderSummary(0);
        else renderQuiz();
      }catch(err){
        console.error(err);
        if(live()&&ticket===seq){
          view=prev.view||'home';
          display(back('载入失败')+link(v,'重新载入真题'));
        }
      }
    }
    const source=()=>meta.year+'　·　Text '+meta.no+(review?'　·　重做':'');
    const locate=q=>window.FieldLocator?.(meta.year,q);
    const pairsHtml=map=>'<ul class="qg-pairs" lang="en">'+map.map(([a,b])=>'<li><span>'+esc(a)+'</span><b>→</b><span>'+esc(b)+'</span></li>').join('')+'</ul>';
    function qgProof(p){
      return '<h2>'+esc(p.title)+'</h2><p>'+esc(p.route)+'</p>'+
        '<blockquote lang="en">'+p.parts.map(esc).join(' … ')+'</blockquote>'+
        pairsHtml(p.map)+'<p>'+esc(p.close)+'</p><small class="qg-src">'+esc(p.src)+'</small>';
    }
    // 2025 Text 1 的定位片段按原文取，保留主语和转折。题 22 需要前后两段。
    const closeRead=()=>day&&meta?.id==='2025-r1';
    const excerpts={
      21:[[1,'U.S. customers historically','minimum wage.']],
      22:[[2,'Customers in the past','a service'],[3,'It’s becoming','beforehand.']],
      23:[[4,'The prevalence','a tip.']],
      24:[[6,'To ensure','increased prices']],
      25:[[7,'they are being asked','too often']]
    };
    const meanings={
      21:'顾客认为，服务员的大部分收入靠小费。',
      22:'过去先服务再付钱，现在提前索要小费越来越常见。',
      23:'数字支付设备让商家更容易开口索要小费。',
      24:'目的是让全体员工拿到公平的工资，涨价是做法。',
      25:'顾客嫌小费要得太高、太频繁。'
    };
    function readingEvidence(q){
      if(closeRead()&&excerpts[q.n]){
        const hits=excerpts[q.n].map(([n,a,b])=>{
          const p=unit.passage[n-1],start=p?.indexOf(a),end=p?.indexOf(b,start);
          if(start>=0&&end>=start)return {n,text:p.slice(start,end+b.length)};
        });
        if(hits.every(Boolean))return hits;
      }
      const example=locate(q)?.example;
      if(example)return example.parts.map(text=>({n:example.n,text}));
      return window.FieldReading?.evidence(meta.year,unit,q,plusFor(q))||[];
    }
    function refs(q){
      const cited=readingEvidence(q).map(x=>x.n);
      const indexed=Array.from((q.note?.loc||'').matchAll(/¶(\d+)/g),m=>Number(m[1]));
      const result=new Set(cited.length?cited:indexed);
      return [...result].filter(n=>n>0&&n<=unit.passage.length).sort((a,b)=>a-b);
    }
    function readingCue(q){
      const cue=window.FieldReading?.cue(meta.year,q.n);
      if(cue)return esc(cue+(/[？。]$/.test(cue)?'':'。'));
      const kind=q.note.dwhy||'定位';
      if(/主旨|标题|全文|结构/.test(kind))return '把各段反复出现的对象和作者的判断各写一个词。只概括某个例子的选项范围过窄。';
      if(/态度/.test(kind))return '先分清题干问作者还是被引者，再看评价词和转折后的语气。';
      if(/举例|作用/.test(kind))return '先看例子前后的观点句。选项要回答为什么举例，不能只复述例子。';
      if(/因果|原因/.test(kind))return '先划出题干给出的结果，回原文找导致它的原因，核对因果方向。';
      if(/数字|数据/.test(kind))return '把数字旁的年份、比较对象和单位一起圈出，再核对增减方向。';
      if(/语境|词义|隐喻/.test(kind))return '把候选词代回原句，检查与上下句的褒贬和转折是否一致。';
      if(/跨段/.test(kind))return '用题干中的人名或核心名词定位。把前后两处关于同一对象的判断接起来。';
      return '先用题干中的专名或关键词定位，再对照原文和选项的主语、动作与范围，留意否定词。';
    }
    const plusFor=q=>window.AV_E2_PLUS?.reading?.[meta.year]?.[meta.year+'-'+q.n];
    function focusWords(text,words){
      if(!words)return esc(text);
      let html='',end=0;
      for(const word of words){
        const at=text.indexOf(word,end);
        if(at<0)continue;
        html+=esc(text.slice(end,at))+'<strong class="qg-core">'+esc(word)+'</strong>';
        end=at+word.length;
      }
      return html+esc(text.slice(end));
    }
    function citedText(p,q,n,words){
      const hits=readingEvidence(q).filter(x=>x.n===n).map(x=>({start:p.indexOf(x.text),text:x.text}))
        .sort((a,b)=>a.start-b.start);
      let end=0,html='';
      for(const {start,text} of hits){
        if(start<end)continue;
        html+=esc(p.slice(end,start))+'<mark>'+focusWords(text,words)+'</mark>';
        end=start+text.length;
      }
      return html+esc(p.slice(end));
    }
    const markFor=i=>attempts[i]?.mark??marks[i]??0;
    function savePosition(box){
      if(!box||review||fromErrors||!history)return;
      const top=box.getBoundingClientRect().top;
      const paras=[...box.querySelectorAll('.fb-para')];
      const at=paras.findIndex(p=>p.getBoundingClientRect().bottom>top);
      if(at<0)return;
      const rect=paras[at].getBoundingClientRect();
      history.position={at,fraction:box.scrollTop?Math.max(0,(top-rect.top)/rect.height):0,top:!box.scrollTop};
      save();
    }
    // ── 英语二预测小样（状态与真题记录分开） ──
    function predState(id){
      if(!['mail','chart','read2'].includes(id))return {};
      const key=id==='read2'?'read':id;
      const s=data.pred[key]&&typeof data.pred[key]==='object'?data.pred[key]:{};
      if(key==='read'){
        s.s1=s.s1||null;s.s2=s.s2||null;s.pick=s.pick||null;
        s.s1bad=Array.isArray(s.s1bad)?s.s1bad:[];
        s.s2bad=Array.isArray(s.s2bad)?s.s2bad:[];
        s.tried=Array.isArray(s.tried)?s.tried:[];
      }
      data.pred[key]=s;return s;
    }
    let predScrollTimer=null;
    function bindPredScroll(id){
      const r=root.querySelector('.qg-read'),a=root.querySelector('.qg-ask');
      if(!r&&!a)return;
      const saveScroll=()=>{
        if(view!=='pred'||predId!==id)return;
        const s=predState(id);s.scroll={r:r?.scrollTop||0,a:a?.scrollTop||0};
        clearTimeout(predScrollTimer);predScrollTimer=setTimeout(save,160);
      };
      if(r)r.onscroll=saveScroll;
      if(a)a.onscroll=saveScroll;
    }
    function renderPred(id,y=0,keep=true){
      const key=id==='read2'?'read':id;
      const prev=keep?{r:root.querySelector('.qg-read')?.scrollTop,a:root.querySelector('.qg-ask')?.scrollTop}:null;
      view='pred';predId=id;meta=null;
      const st=predState(id);
      display(tabs()+window.FieldEnglishPred.html(id,st,link),y);
      if(key==='read'){
        const r=root.querySelector('.qg-read'),a=root.querySelector('.qg-ask');
        const sc=st.scroll||{};
        if(r)r.scrollTop=prev&&prev.r!=null?prev.r:(sc.r||0);
        if(a)a.scrollTop=prev&&prev.a!=null?prev.a:(sc.a||0);
        bindPredScroll(id);
      }
    }
    async function openPred(id){
      const prev=snapshot();const ticket=++seq;
      beginLoad(prev);
      display(tabs()+'<p class="fb-note">正在打开预测小样…</p>');
      try{
        await Promise.all([window.FieldEnglishPred||fetchPart('fieldbook-english-pred'),ensureStyleSheet('fieldbook-sprint.css'),ensureStyleSheet('fieldbook-english-pred.css')]);
        if(!live()||ticket!==seq)return;
        pushSnap(prev);
        renderPred(id,0,false);
        window.scrollTo(0,0);
      }catch(err){
        console.error(err);
        if(live()&&ticket===seq){view=prev.view||'home';display(tabs()+'<p class="fb-note">预测小样载入失败。</p>'+link('reload','重试'));}
      }
    }
    let guided=true;
    function walkFor(q){
      const walk=window.FieldWalk?.[meta.year+'-'+q.n];
      if(!walk)return null;
      const gloss=plusFor(q)?.minBasis?.map(t=>t.match(/（(.+)）/)?.[1]).filter(Boolean).join('；');
      return {lead:locate(q)?.cue||locate(q)?.method,gloss:gloss||q.note.key,...walk};
    }
    function renderQuiz(reveal=false){
      view='text';mode='quiz';
      const q=unit.qs[index],r=attempts[index],mark=markFor(index);
      if(!review&&!fromErrors)remember('text:'+meta.id+':'+index,source()+' · 第 '+q.n+' 题');
      const menu=unit.qs.map((item,i)=>link('q:'+i,item.n,'fb-num'+(index===i?' active':'')+(attempts[i]?(attempts[i].ok?' hit':' miss'):''))).join('');

      const status=Object.keys(attempts).length===5?link('next','看本篇复盘 →','fb-go'):'';
      const walk=walkFor(q),assist=walk&&guided;
      const options=r?'':q.opts.map((o,i)=>{
        const a=letters[i];
        return `<button type="button" class="fb-option${assist?' qg-word':''}"  data-do="lesson" data-v="ans:${a}"><b>${a}</b><span lang="en">${focusWords(o.replace(/^[A-D][.、)]\s*/,''),assist?walk.choices[i]:null)}</span>${assist?'<small>'+esc(walk.words[i])+'</small>':''}</button>`;
      }).join('');

      const guide=locate(q);
      const prompt=esc(q.stem).replace(/\s*_{2,}([.?!]?)\s*$/,'&nbsp;<span class="fr-blank"></span>$1');
      const parts=guide?.keys.map(k=>esc(k).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
      const stem=parts?.length&&(!closeRead()||assist)?prompt.replace(new RegExp(parts.join('|'),'g'),'<mark>$&</mark>'):prompt;
      const ref=r||assist?refs(q):[];
      const target=closeRead()&&q.n===22?ref[0]:assist&&readingEvidence(q).find(hit=>walk.core.some(w=>hit.text.includes(w)))?.n||ref[0];
      const close=closeRead()&&assist;
      const passage=unit.passage.map((p,i)=>`<div id="fbP${i+1}" class="fb-para ${ref.includes(i+1)?'cited':''}">
        <button type="button" data-do="lesson" data-v="mark:${i+1}" title="选为依据" aria-label="第 ${i+1} 段" aria-pressed="${mark===i+1}" ${r?'disabled':''}>${i+1}</button>
        <p lang="en">${r||assist?citedText(p,q,i+1,assist?walk.core:null):esc(p)}</p>${assist&&!close&&target===i+1?'<aside class="qg-gloss">'+esc(walk.gloss)+'</aside>':''}</div>`).join('');
      const help=guide?.example?.cue?esc(guide.cue):readingCue(q);
      const cue=guide?.example||guide?.lesson?'琦哥定位':guide?.title||'定位提示';
      const toggle=walk?link('guided',guided?'关闭带读':'开启带读'):'';
      const cut=assist&&!r?link('narrow',close?'只看易混项':'帮我排两项','fb-link qg-cut'):'';
      const contrast=assist&&!r?'<div hidden class="qg-contrast">'+(walk.keep?'':'先排 '+walk.drop.split('').join('、')+'。')+esc(walk.contrast)+'<small>四步杀 · 对照关键词，排除法参考冲刺课第 34、39 节讲义</small></div>':'';
      const focus=close?'<div class="rq-evidence">'+readingEvidence(q).map(hit=>
        '<div>'+link('goto:'+hit.n,'第 '+hit.n+' 段','fb-link')+'<p lang="en">'+focusWords(hit.text,walk.core)+'</p></div>'
      ).join('')+'</div>':'';
      const readHelp=close?
        '<div class="rq-cue">'+esc(walk.ask)+'</div>'+focus+
        '<div class="rq-meaning">'+esc(meanings[q.n])+'</div>'+
        contrast:
        assist&&!r?'<div class="qg-plain"><b>'+esc(walk.ask)+'</b><p>'+esc(walk.lead)+'</p>'+cut+contrast+'</div>':'';
      const tools=close?'<span>'+meta.year+' · Text '+meta.no+'</span>'+cut+toggle+link('goto:'+target,'定位','fb-link rq-locate'):
        link('fold',r?'收起解析 ⌄':'收起选项 ⌄')+toggle+(r||assist?(ref.length?link('goto:'+target,'回看原句 ↑'):''):link('cue',cue+' ›'));
      display(`<div class="fb-rail qg-nav${close?' rq-nav':''}">${link('back',fromErrors?'‹ 错题':'‹ 目录')+menu+(close?link('rqText','全文','fb-link rq-toggle'):'')}</div>
        <section class="qg-split${close?' rq-reader':''}"><article class="qg-read" tabindex="0" aria-label="阅读原文"><small>${source()}　${esc(meta.name)}</small>${passage}</article>
        <section class="qg-ask fr-paper fb-sheet" tabindex="0" aria-label="第 ${q.n} 题">
          <div class="qg-tools">${tools}</div>
          <p class="fr-question" lang="en">${stem}</p>${readHelp}
          <div class="qg-body"><div hidden class="qg-hint">${help}${guide?'<small>'+esc(guide.method)+'</small>':''}</div>${r?reason(q,r)+status:options}</div>
        </section></section>`,0);
      const box=root.querySelector('.qg-read'),pos=history.position;
      if(assist||r&&(reveal||fromErrors||!pos))focusQuote(target);
      else if(!review&&pos&&!pos.top){
        const p=box.querySelectorAll('.fb-para')[pos.at]?.getBoundingClientRect();
        if(p)box.scrollTop=p.top-box.getBoundingClientRect().top+pos.fraction*p.height;
      }else if(review)box.scrollTop=passageY;
      let delay;
      box.onscroll=()=>{
        clearTimeout(delay);
        delay=setTimeout(()=>{if(box.isConnected)savePosition(box);},180);
      };
    }
    function showPassage(n){
      const reader=root.querySelector('.rq-reader'),toggle=root.querySelector('.rq-toggle');
      if(reader&&toggle?.offsetWidth){
        const opened=!!n||!reader.classList.contains('rq-full');
        reader.classList.toggle('rq-full',opened);
        toggle.textContent=opened?'回题':'全文';
        if(!opened)return;
      }
      if(n)focusQuote(n);
    }
    function focusQuote(n){
      const box=root.querySelector('.qg-read'),para=box?.querySelector('#fbP'+n);
      const quote=(closeRead()&&para?.querySelector('mark'))||para?.querySelector('.qg-core')||para?.querySelector('mark')||para||box?.querySelector('mark');
      if(quote){
        const note=para?.querySelector('.qg-gloss');
        const top=quote.getBoundingClientRect().top;
        const offset=closeRead()?top-56:note?Math.min(top-12,Math.max(top-65,note.getBoundingClientRect().bottom-box.clientHeight+8)):top-18;
        box.scrollTop+=offset-box.getBoundingClientRect().top;
      }
    }
    function reason(q,r){
      const note=q.note||{},ref=refs(q),entry=meta.year===2025?(window.FieldEnglish?.[q.n]||null):null;
      const plus=plusFor(q);
      const loc=ref.length?ref.map(n=>link('goto:'+n,'第 '+n+' 段 ↗')).join('　'):'全文';
      const match=!r.mark||!ref.length?'':ref.includes(r.mark)?(r.ok?'':'选段与参考重合。再比一遍两个选项的意思。'):
        (r.ok?'答对了。也看看参考段落能补充什么。':'先对照参考段落，再检查选项。');
      const why=window.FieldReading?.why(meta.year,q.n);
      const quotes=readingEvidence(q).map(x=>x.text);
      const guide=locate(q),example=guide?.example,lesson=guide?.lesson;
      const walk=walkFor(q);
      const original=walk?.keep&&guided?'<h2>'+esc(lesson[1])+'</h2>'+pairsHtml([[lesson[2],lesson[3]]])+'<p>'+esc(walk.keep)+'</p><small class="qg-src">琦哥 · '+esc(lesson[0])+' · 关键词对照据《大招四步鲨经典篇》整理</small>':example?qgProof(example):
        '<h2>'+esc(lesson?.[1]||entry?.skill||guide?.title||note.dwhy||'判断依据')+'</h2>'+
        '<p>'+readingCue(q)+'</p>'+
        (entry?[entry.quote]:quotes).map(t=>'<blockquote>'+esc(t)+'</blockquote>').join('')+
        (plus?.minBasis?.some(t=>t.includes('（'))?'<details class="qg-translation"><summary>原句释义</summary>'+plus.minBasis.map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>':'')+
        (lesson?pairsHtml([[lesson[2],lesson[3]]]):'')+
        '<p>'+esc(lesson?.[4]||entry?.why||why||plus?.decision||note.key||'')+'</p>'+
        (lesson?'<small class="qg-src">琦哥 · '+esc(lesson[0])+' · 据课堂整理</small>':
          guide?'<details class="qg-method"><summary>同类题怎么找 · 站内迁移</summary>'+esc(guide.method)+'</details>':'');
      const evidence=walk&&guided&&!walk.keep?
        '<h2>'+esc(guide.title)+'</h2>'+pairsHtml([[walk.core.join(' · '),walk.choices[letters.indexOf(note.a)].join(' · ')]])+
        '<p>'+esc(walk.contrast)+'</p><details><summary>完整依据与同类题方法</summary>'+original+'</details>':original;
      const corrections=meta.year===2025?{
        21:{D:'首段只说部分行业过去没有小费惯例，无法推出大多数商家都让顾客随意决定。'},
        23:{B:'原文解释的是索要小费变得更容易，并未把扩散归因于想多挣钱。'},
        40:{C:'原文只说人和动物有共同习惯，模仿关系没有依据。'}
      }[q.n]:meta.year===2016&&q.n===37?{D:'在外工作的是父母，原文没有说要优先送孩子去外面托管。'}:null;
      const reasons={...(note.w||{}),...(corrections||{}),...example?.wrong,...walkFor(q)?.wrong};
      const choice=(a,cls,label,why='')=>{
        const txt=q.opts[letters.indexOf(a)].replace(/^[A-D][.、)]\s*/,'');
        return '<div class="fr-choice '+cls+'"><b>'+a+'</b><span lang="en">'+esc(txt)+'</span><small>'+label+'</small>'+
          (why?'<div>'+esc(why)+'</div>':'')+'</div>';
      };
      const rest=[...letters].filter(a=>a!==note.a&&a!==r.a).map(a=>choice(a,'','',reasons[a])).join('');
      return '<section id="fbReason">'+choice(note.a,'fr-right',r.ok?'答对':'答案')+
        (r.ok?'':choice(r.a,'fr-wrong','你选',reasons[r.a]))+
        '<div class="fr-proof"><div class="fb-loc">'+(r.mark?'你选第 '+r.mark+' 段　':'')+loc+'</div>'+evidence+
        (match?'<p class="fb-note">'+match+'</p>':'')+'</div>'+
        '<details><summary>其余选项与易错点</summary>'+rest+(entry?.trap?'<p>'+esc(entry.trap)+'</p>':'')+'</details>'+
        '</section>'+(Object.keys(attempts).length===5?'':link('next','下一道未答题 →','fb-go'));
    }
    function renderSummary(y=0){
      view='text';mode='summary';
      if(!review&&!fromErrors)remember('text:'+meta.id,source()+' · 复盘');
      const rows=unit.qs.map((q,i)=>{
        const r=attempts[i];
        if(!r)return link('q:'+i,`<strong>${q.n}　未作答</strong><span lang="en">${esc(q.stem)}</span>`,'fb-recap');
        const where=!r.mark?'':!refs(q).length?' · 全文题':refs(q).includes(r.mark)?' · 选段与参考重合':' · 选段与参考不同';
        return link('q:'+i,`<strong>${q.n}　${r.ok?'答对 · '+r.a:'你选 '+r.a+' → '+q.note.a}</strong><small>${where}</small>
          <span lang="en">${esc(q.stem)}</span>`,'fb-recap '+(r.ok?'correct':'wrong'));
      }).join('');
      const score=Object.values(attempts).filter(r=>r&&r.ok).length;
      const next=fromErrors?null:titles.slice(titles.indexOf(meta)+1).find(incomplete)||titles.find(incomplete);
      display(back(source())+`<h1>${meta.name}</h1><div class="fb-line"><h2>${review?'本次重做':'本篇首答'} · ${score} / 5</h2>点题目查看依据</div>
      <div class="fb-group">${rows}</div><div class="fb-actions">${next?link('text:'+next.id,'下一篇 · '+next.name+' →','fb-go'):''}
      ${link('again','重做本篇','fb-alt')}</div><p class="fb-note">重做只用于当次练习，保留本篇首答。选段仅供对照，不计分。</p>`,y);
    }
    let activeSet;
    async function startSet(k,y){
      if(k!==engTab||!['c','b','t'].includes(k)||!Number.isInteger(y)||y<2010||y>2025)return;
      const prev=snapshot(),ticket=++seq;
      beginLoad(prev);
      display(link('back','‹ 返回目录')+'<p>正在打开真题…</p>');
      try{
        await Promise.all(k==='t'?[window.E2_SLICES||fetchPart('patches/e2-slices'),
          window.AV_E2_TRANS_REF||fetchPart('patches/e2-trans-ref')]:
          [window.E2DATA?.[y]||fetchPart('e2/d/'+y),
          k==='c'&&y>=2016&&!window.AV_E2_PLUS?fetchPart('patches/e2-plus').catch(()=>null):null]);
        if(ticket!==seq||!live())return;
        const u=window.FieldSpecial.paper(k,y);
        const rec=data.sets[k+y]||(data.sets[k+y]={done:{},i:0});
        activeSet={k,y,u,rec};
        showStep(rec.i);
        pushSnap(prev);
      }catch(err){
        console.error(err);
        if(ticket===seq&&live())display(link('back','‹ 返回目录')+'<p>真题载入失败</p>'+link('set:'+k+':'+y,'重试'));
      }
    }
    function showStep(i,focus=false){
      const {k,y,u,rec}=activeSet;
      if(!Number.isInteger(i)||!u.qs[i])return;
      view='set';rec.i=i;
      display(window.FieldSpecial.exercise(k,y,u,rec,i,link,guided));
      remember('set:'+k+':'+y,y+' 年 · '+sections[k]+' · 第 '+u.qs[i].n+(k==='t'?' 句':' 题'));
      root.querySelector('#fbStep').onchange=e=>showStep(Number(e.target.value));
      const text=root.querySelector('.fs-context'),hit=text?.querySelector('mark');
      if(hit&&text.clientHeight)text.scrollTop=hit.getBoundingClientRect().top-text.getBoundingClientRect().top-text.clientHeight*.25;
      const right=root.querySelector('.fs-work'),reason=root.querySelector('#fbSetReason');
      if(focus&&reason){
        if(text?.clientHeight)right.scrollTop=reason.getBoundingClientRect().top-right.getBoundingClientRect().top-10;
        else reason.scrollIntoView({block:'start'});
      }
    }
    function act(v){
      const [a,n]=v.split(':');
      switch(a){
        case 'pred':openPred(n||'pred');break;
        case 'predAct':{
          const parts=v.split(':'),pid=parts[1],what=parts[2],val=parts[3];
          if(pid!=='read2')break;
          const s=predState(pid);
          if(what==='reset'){data.pred.read={};save();renderPred(pid,0,false);break;}
          if(what==='s1'){
            if(s.s1==='ok')break;
            if(val==='sparrow')s.s1='ok';
            else if(!s.s1bad.includes(val))s.s1bad.push(val);
          }else if(what==='s2'){
            if(s.s1!=='ok'||s.s2==='ok')break;
            if(val==='2')s.s2='ok';
            else if(!s.s2bad.includes(Number(val)))s.s2bad.push(Number(val));
          }else if(what==='pick'){
            if(s.s2!=='ok'||s.pick==='A')break;
            if(val==='A')s.pick='A';
            else if(!s.tried.includes(val))s.tried.push(val);
          }else break;
          save();
          renderPred(pid,window.scrollY);
          const ask=root.querySelector('.qg-ask');
          const next=what==='s1'&&s.s1==='ok'?'[data-step="2"]':what==='s2'&&s.s2==='ok'?'[data-step="3"]':null;
          if(ask&&next){const el=root.querySelector(next);if(el)ask.scrollTop+=el.getBoundingClientRect().top-ask.getBoundingClientRect().top-8;}
          if(what==='s2'&&s.s2==='ok')focusQuote(2);
          break;
        }
        case 'reload':home();break;
        case 'set':startSet(n,Number(v.split(':')[2]));break;
        case 'step':showStep(Number(n));break;
        case 'redo':case 'choose':{
          const {rec}=activeSet;
          if(a==='redo')delete rec.done[rec.i];
          else if(!rec.done[rec.i])rec.done[rec.i]=n;
          showStep(rec.i,a==='choose');break;
        }
        case 'formats':{
          const first=root.querySelector('.ew-tpl');
          const heading=first?.closest('.fb-group')?.previousElementSibling;
          if(heading)window.scrollBy(0,heading.getBoundingClientRect().top-(document.querySelector('.top')?.offsetHeight||0)-8);
          break;
        }
        case 'text':start(v);break;
        case 'wkind':kind=data.kind=n;save();view='home';renderHome(0);break;
        case 'wmethod':{
          const prev=snapshot();const ticket=++seq;
          beginLoad(prev);display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">正在打开方法…</p>');
          ensureGZ().then(()=>{if(!live()||ticket!==seq)return;pushSnap(prev);renderWMethod(n,0);})
            .catch(err=>{console.error(err);if(live()&&ticket===seq){view=prev.view||'home';display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">载入失败，请返回重试。</p>');}});
          break;
        }
        case 'wlesson':{
          const prev=snapshot();const ticket=++seq;
          beginLoad(prev);display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">正在打开真题…</p>');
          ensureGZ().then(()=>{if(!live()||ticket!==seq)return;data.drafts[n]=1;save();if(prev.view!=='wlesson')pushSnap(prev);renderWLesson(n,0);})
            .catch(err=>{console.error(err);if(live()&&ticket===seq){view=prev.view||'home';display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">载入失败，请返回重试。</p>');}});
          break;
        }
        case 'esBlind':progress.blind=!progress.blind;save();renderHome(0);break;
        case 'esJump':case 'esGroup':case 'esMove':{
          const state=progress,groups=course().groups;
          if(a==='esJump'){
            const [group,i]=n.split('-');
            if(!Object.hasOwn(groups,group)||!/^\d+$/.test(i)||!groups[group][Number(i)])break;
            state.group=group;state[group]=Number(i);
          }
          if(a==='esGroup'&&Object.hasOwn(groups,n))state.group=n;
          if(a==='esMove'&&groups[state.group]?.[Number(n)])state[state.group]=Number(n);
          if(['small','big'].includes(state.group))ewKind=data.ewKind=state.group;
          seq++;save();renderHome(0);break;
        }
        case 'esBank':{
          const k=progress.group;
          sprintMode=false;
          if(['small','big'].includes(k)){ewKind=data.ewKind=k;engTab='write';}
          else engTab=Object.hasOwn(sections,k)?k:'read';
          data.engTab=engTab;save();seq++;renderHome(0);break;
        }
        case 'esHome':sprintMode=true;seq++;renderHome(0);break;
        case 'engtab':{
          const next=Object.hasOwn(sections,n)?n:'read';
          seq++;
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
          beginLoad(prev);display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">正在准备速成资料…</p>');
          (a==='wquiz'?ensureGZ():ensureEW()).then(()=>{
            if(!live()||ticket!==seq)return;
            if(a==='ewdrill'){
              pushSnap(prev);beginDrill(n||'');
            }else if(a==='ewpred'){pushSnap(prev);renderEWPred(0);}
            else if(a==='ewwrite'){pushSnap(prev);renderEWWrite(n,0);}
            else{wQuiz={idx:0,picks:{},done:false};pushSnap(prev);renderWQuiz(0);}
          }).catch(err=>{console.error(err);if(live()&&ticket===seq){view=prev.view||'home';display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">载入失败，请返回重试。</p>');}});
          break;
        }
        case 'ewCheck':case 'ewHint':case 'ewReveal':case 'ewRetry':{
          const input=root.querySelector('#ewWord'),feedback=root.querySelector('#ewFeedback');
          const word=window.WR2.drill[ewDrillIdx].a;
          if(input.readOnly&&a!=='ewRetry')break;
          if(a==='ewRetry'){
            renderEWDrill(0);root.querySelector('#ewWord').focus();break;
          }
          if(a==='ewHint'){
            feedback.textContent='首字母和长度　'+word.split(' ').map(w=>w[0]+'＿'.repeat(w.length-1)).join(' ');input.focus();break;
          }
          const normalize=t=>t.trim().toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ');
          const match=normalize(input.value)===normalize(word);
          if(!match&&a==='ewCheck'){
            feedback.textContent='和范句用词不同。可以再试一次，或查看范句。';input.select();break;
          }
          feedback.textContent=match?'和范句一致。':(input.value.trim()?'你的填写为 '+input.value.trim()+'。':'')+'参考用词为 '+word+'。';
          input.value=word;input.readOnly=true;
          root.querySelector('#ewCheck .fb-actions').hidden=true;
          root.querySelector('#ewCompare').hidden=false;
          break;
        }
        case 'ewRepeat':{
          const pending=drillQueue.filter(i=>!data.ewDrill.ok[i]);
          if(pending.length){drillQueue=pending;drillPos=0;renderEWDrill();}
          else if(drillGroup&&drillGroup!=='review')beginDrill(drillGroup);
          else{drillQueue=window.WR2.drill.map((_,i)=>i);drillPos=0;renderEWDrill();}
          break;
        }
        case 'ewdok':case 'ewdbad':{
          const good=a==='ewdok',state=data.ewDrill;
          (good?state.ok:state.bad)[ewDrillIdx]=1;
          delete (good?state.bad:state.ok)[ewDrillIdx];
          save();drillPos++;renderEWDrill();break;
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
          beginLoad(prev);display(button('lesson','‹ 写作目录','fb-link','back')+'<p class="fb-note">正在打开写作资料…</p>');
          ensureEW().then(()=>{
            if(!live()||ticket!==seq)return;
            if(a==='ewsamp'){if(prev.sprintMode&&prev.view==='home')ewKind=data.ewKind=n.startsWith('l-')?'small':'big';if(!data.ewSeen)data.ewSeen={};data.ewSeen[n]=1;save();pushSnap(prev);renderEWSample(n,0);}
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
        case 'directory':home();break;
        case 'back':
          savePosition(root.querySelector('.qg-read'));
          if(view==='loading'&&loadingFrom){restore(loadingFrom);break;}
          if(stack.length)window.history.back();else home();
          break;
        case 'q':{
          const i=Number(n),box=root.querySelector('.qg-read');
          if(box&&i===index)break;
          if(box){passageY=box.scrollTop;savePosition(box);}
          index=i;renderQuiz(!!attempts[i]);
          break;
        }
        case 'narrow':{
          const box=root.querySelector('.qg-ask'),info=box.querySelector('.qg-contrast');
          const walk=walkFor(unit.qs[index]);
          info.hidden=!info.hidden;
          for(const a of walk.drop)box.querySelector('[data-v="ans:'+a+'"]').hidden=!info.hidden;
          box.querySelector('[data-v="narrow"]').textContent=info.hidden?(closeRead()?'只看易混项':'帮我排两项'):'恢复四项';
          if(closeRead())return;
          if(!info.hidden)box.scrollTop+=info.getBoundingClientRect().top-box.getBoundingClientRect().top-70;
          else box.scrollTop=0;
          break;
        }
        case 'guided':guided=!guided;renderQuiz(true);break;
        case 'setGuide':guided=!guided;showStep(activeSet.rec.i);break;
        case 'fold':{
          const panel=root.querySelector('.qg-ask'),body=panel.querySelector('.qg-body');
          body.hidden=!body.hidden;
          panel.scrollTop=0;
          panel.querySelector('[data-v="fold"]').textContent=(body.hidden?'展开':'收起')+(attempts[index]?'解析':'选项')+(body.hidden?' ⌃':' ⌄');
          break;
        }
        case 'cue':{
          const panel=root.querySelector('.qg-ask'),hint=panel.querySelector('.qg-hint');
          if(panel.querySelector('.qg-body').hidden){act('fold');hint.hidden=true;}
          hint.hidden=!hint.hidden;
          panel.scrollTop=0;
          break;
        }
        case 'rqText':showPassage();break;
        case 'goto':showPassage(Number(n));break;
        case 'mark':{
          if(attempts[index])return;
          marks[index]=marks[index]===Number(n)?0:Number(n);
          if(!review)save();
          root.querySelectorAll('.fb-para button').forEach((b,i)=>b.setAttribute('aria-pressed',String(marks[index]===i+1)));
          break;
        }
        case 'ans':{
          if(attempts[index])return;
          attempts[index]={a:n,ok:unit.qs[index].note.a===n,mark:markFor(index)};
          if(!review&&!fromErrors){
            if(!attempts[index].ok)attempts[index].preview=unit.qs[index].stem;
            data.lastText=meta.id;
            save();
          }
          renderQuiz(true);
          break;
        }
        case 'next':{
          const box=root.querySelector('.qg-read');
          passageY=box?.scrollTop||0;savePosition(box);
          const missing=unit.qs.findIndex((q,i)=>!attempts[i]&&i>index);
          const next=missing>=0?missing:unit.qs.findIndex((q,i)=>!attempts[i]);
          if(next<0)renderSummary(0);
          else{index=next;renderQuiz();}
          break;
        }
        case 'again':{
          passageY=0;review=true;marks={};attempts={};index=0;
          renderQuiz();
          break;
        }
      }
    }
    return {home,act,back:backTo,library:true};
  };
})();
