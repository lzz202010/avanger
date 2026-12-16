'use strict';
// 奶龙英语二专项。只读原卷，进度由 FieldLessons 独立保存。
window.FieldSpecial=(()=>{
  const topic={
    c:['求助心理','社交与精力','企业增长','写作与时间','绩效目标','如何做父母','称体重','好奇心','技术与就业','幸福与公司','陌生人交流','体重与健康','无现金社会','玩具士兵','网络匿名','流感疫情'],
    b:['提出工作建议','课外活动','建筑节能','恢复运动','向上级提异议','同事关系','搬家与孩子','与人交谈','制造业','向孩子学习','应对困境','大地艺术','节约饮食开支','历史与英雄','公共健康','飞机编队'],
    t:['交谈中的停顿','农贸市场','华兹华斯','绘画','人际联系','面对失败','英国作家','职业选择','理想工作','超市布局','熟悉的路线','乐观','超强记忆','人才外流','信息技术与排放','可持续发展']
  };
  const names={c:'完形',b:'新题型',t:'翻译'};
  const opening={
    c:['先读空格两边','能靠搭配确定的先填。遇到连接词，把左右两句各压成一个短语，再看方向相同还是相反。'],
    b:['先看题目要配什么','配标题，先找整段反复要求你做的事。配人物，先找谁在说话，再看他赞成还是反对。'],
    t:['先译谁做了什么','先把主干说成一句通顺的中文。再补时间、条件和转折，最后回看否定词与代词。']
  };
  const transCount=[10,6,10,6,7,10,10,9,6,7,10,10,9,6,7,10];
  const firstC=[
    'this 后面缺一个名词。回读上句的 why，想想心理学家几十年来研究的是什么。',
    '两次 some of us 把两群人摆在一起。比较 energised 和 drained 的方向。',
    '经营一家公司，虽然已在赚钱，还想更上一层楼。看 make a … 的宾语能否承接 though。',
    '破折号后 a job like any other 是对前面形容词的解释。',
    '前半句 not difficult，后半句 much harder。两个任务难度相反。',
    'since 后说孩子反应各不相同。用这个理由判断给好父母下定义有多容易。',
    '前句说定期称重有好处，后句出现 too often 和 hurt。空格连接哪两种评价？',
    '明知会难受还要去看，看到之后 uncertainty 会发生什么变化？',
    'technology is replacing human workers 是学者在提醒的风险。看哪个动词能领起这个从句。',
    '首句 work differently 讲工作方式。后面 firms work 是把同一问题换到公司身上。',
    '紧抓 phones 和 subway，想想地铁里手机可能收不到什么。',
    '主语是 studies。that 后给研究发现，找能引出研究结论的动词。',
    '把前一句的预期和后面的 not 对照，判断后一句是否支持前一句。',
    'who 指人，后面紧跟 in World War Ⅱ。把动作放进参战的语境。',
    '主语是 cyber-crime。用 across the Web 看传播范围和速度。',
    'by 后是世界卫生组织。把它挪到主语位置，判断它对疫情做了什么。'
  ];
  // 两份题源 A 列在跨栏提取时丢失。按硬盘英语二真题 DOCX 第 1–4 题逐项补齐。
  const missingA={2019:['Besides','helps','initially','recording'],2010:['criticized','proceeded','digits','moderate']};
  const clean=s=>s.replace(/\b(ofa|itto|todo|tobe|asubway|Itis|n’ta)\b/g,w=>({ofa:'of a',itto:'it to',todo:'to do',tobe:'to be',asubway:'a subway',Itis:'It is','n’ta':'n’t a'})[w]).replace(/n’ta priority/g,'n’t a priority');
  const gap=n=>'<u class="gap">'+n+'</u>';
  function paper(k,y){
    if(k==='t'){
      const ref=window.AV_E2_TRANS_REF;
      const qs=window.E2_SLICES.trans.concat(ref.extra).filter(t=>t.y===y&&!ref.skip.includes(t.id))
        .sort((a,b)=>a.pIdx-b.pIdx||a.sIdx-b.sIdx)
        .map((t,i)=>({n:i+1,text:ref.textFix[t.id]||t.text,...ref.items[t.id]}));
      return {qs};
    }
    const unit=window.E2DATA[y].units.find(u=>u.id===y+'-'+k);
    const qs=unit.qs.map(q=>({...q,choices:unit.pool?.length?unit.pool:q.opts.map(o=>{
      const key=o[0],value=o.slice(2).trim();
      return {k:key,t:value||(key==='A'&&missingA[y]?.[q.n-1])};
    })}));
    return {...unit,qs};
  }
  const intro=(k,y)=>k==='b'?(y===2010?'正误判断':[2024,2023,2019,2017,2014,2012,2011].includes(y)?'信息匹配':'小标题'):k==='c'?'20 空':transCount[2025-y]+' 句';
  function directory(k,records,link){
    const rows=topic[k].map((label,i)=>{
      const y=2025-i,rec=records[k+y],n=Object.keys(rec?.done||{}).length;
      return link('set:'+k+':'+y,'<span class="fb-code">'+y+'</span><strong>'+label+'</strong><span>'+(n?'已练 '+n+' · ':'')+intro(k,y)+' ›</span>','fb-row');
    }).join('');
    return '<section class="fb-sheet fb-study"><h2>'+opening[k][0]+'</h2><p>'+opening[k][1]+'</p></section><div class="fb-group">'+rows+'</div>';
  }
  function cue(k,y,u,q){
    if(k==='c'){
      if(q.n===1)return firstC[2025-y];
      const ctx=u.passage.find(p=>p.includes(gap(q.n))).split(gap(q.n));
      if(/逻辑|转折|让步|因果|连词/.test(q.note.dwhy))return '先用中文概括两边的意思，再试填“但、所以、同时”。哪一种不改变原意？';
      if(/\b(this|that|these|those|such)\s*$/i.test(ctx[0]))return '指示词就在空前。用上文的事物代回去，再找概括它的词。';
      if(/^\s*(of|for|with|to|in|on|as|from|by|at)\b/i.test(ctx[1]))return '把空后的 '+ctx[1].trim().split(' ')[0]+' 一起读。先看搭配，再核对动作和对象是否说得通。';
      return '先遮住选项，凭空前后的搭配说一个中文意思。再代回去，检查谁做动作、动作作用于谁。';
    }
    if(u.type==='sub')return '先读首尾的建议，把它改成“我要做什么”。例子里单独出现过的词，未必能概括整段。';
    if(u.type==='tf')return '先找陈述中的专名和动作，核对原文说的是可能、已经发生，还是明确否定。';
    return '先找 '+q.stem.split(' ').at(-1)+' 所在的位置，连读前后两句。分清是谁的观点，尤其留意转述和否定。';
  }
  function exercise(k,y,u,rec,i,link){
    const q=u.qs[i],done=rec.done,chosen=done[i],size=u.qs.length;
    const trans=k==='t',cloze=k==='c',sub=u.type==='sub',label=trans?'句':'题';
    const prev=i?link('step:'+(i-1),'‹ 上一'+label):'';
    const todo=u.qs.findIndex((_,j)=>!done[j]);
    const next=i+1<size?link('step:'+(i+1),'下一'+label+' →','fb-go'):todo>=0?link('step:'+todo,'回未练处 →','fb-go'):link('back','回到目录','fb-go');
    const sel='<select id="fbStep" aria-label="切换题目">'+u.qs.map((v,j)=>'<option value="'+j+'" '+(j===i?'selected':'')+'>第 '+v.n+' '+label+(done[j]?trans?' · 已看':done[j]===v.note.a?' ✓':' ×':'')+'</option>').join('')+'</select>';
    const bar='<div class="fb-line">'+link('back','‹ '+names[k]+'目录')+'<span>'+y+' · '+topic[k][2025-y]+'</span>'+sel+'</div>';
    const nav='<div class="fb-line">'+prev+'<span>已练 '+Object.keys(done).length+' / '+size+'</span>'+next+'</div>';
    const para=(p,j)=>'<p lang="en"><small>'+ (j+1) +'　</small>'+esc(p)+'</p>';
    const fold=(title,body)=>'<details><summary>'+title+'</summary>'+body+'</details>';
    const on=(s)=>'<button type="button" class="fb-link" data-do="lesson" data-v="redo">'+s+'</button>';
    if(trans){
      const context=u.qs.map((v,j)=>j===i?'<p lang="en"><mark>'+esc(v.text)+'</mark></p>':'<p lang="en">'+esc(v.text)+'</p>').join('');
      return bar+'<article class="fb-sheet fb-study"><small>先口译，再对照</small><p lang="en">'+esc(q.text)+'</p>'+
        (chosen?'<div class="fb-rule"><b>参考译文</b><p>'+esc(q.zh)+'</p></div><h2>这句怎么拆</h2><p>'+esc(q.tip)+'</p>'+on('遮住再译'):link('choose:seen','看拆句与译文','fb-go'))+
        fold('放回全文',context)+'</article>'+nav;
    }
    const key=q.note.a,answer=q.choices.find(v=>v.k===key).t;
    const paragraphs=u.passage;
    const index=cloze?paragraphs.findIndex(p=>p.includes(gap(q.n))):-1;
    function blank(p){
      return clean(p).split(/<u class="gap">(\d+)<\/u>/g).map((s,j)=>j%2?
        Number(s)===q.n?'<mark>'+(chosen?esc(answer):'　'+s+'　')+'</mark>':
        '<span class="fb-other-gap">'+(done[s-1]?esc(u.qs[s-1].choices.find(o=>o.k===u.qs[s-1].note.a).t):'('+s+')')+'</span>':esc(s)).join('');
    }
    const cited=[...new Set(Array.from(q.note.loc.matchAll(/¶(\d+)/g),m=>Number(m[1])-1))];
    const stem=cloze?blank(paragraphs[index]):esc(q.stem);
    const context=cloze?paragraphs.map(p=>'<p lang="en">'+blank(p)+'</p>').join(''):paragraphs.map(para).join('');
    const extra=cloze?window.AV_E2_PLUS?.cloze?.[y]?.[y+'-'+q.n]:null;
    const options=q.choices.map(o=>{
      const cls=!chosen?'':o.k===key?' correct':o.k===chosen?' wrong':'';
      return '<button type="button" class="fb-option'+cls+'" data-do="lesson" data-v="choose:'+o.k+'" '+(chosen?'disabled':'')+'><b>'+o.k+'</b><span lang="en">'+esc(o.t)+'</span></button>';
    }).join('');
    const reason=chosen?'<article class="fb-sheet fb-study" id="fbSetReason"><h2 class="'+(chosen===key?'correct':'wrong')+'">'+
      (chosen===key?'答对了':'你选了 '+chosen+'　答案')+' '+key+' · '+esc(answer)+'</h2>'+
      (chosen!==key&&q.note.w?.[chosen]?'<div class="fb-miss">'+esc(q.note.w[chosen])+'</div>':'')+
      (cloze||sub?'':cited.map(j=>'<blockquote lang="en">'+esc(paragraphs[j])+'</blockquote>').join(''))+
      (extra?'<p class="fb-note">'+esc(extra.cue)+'</p>':'')+'<p>'+esc(extra?.tip||q.note.key)+'</p>'+on('重做本题')+'</article>':'';
    return bar+'<article class="fb-sheet fb-study"><small>'+intro(k,y)+'</small><p lang="en">'+stem+'</p>'+
      (chosen?'':'<div class="fb-note">'+esc(cue(k,y,u,q))+'</div>')+
      fold(cloze?'看全文':sub?'看文章引言':'查阅原文',context)+options+'</article>'+reason+nav;
  }
  return {names,paper,directory,exercise};
})();
