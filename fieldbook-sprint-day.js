'use strict';
// 近八年真题带读。仅在用户切入考前版后加载，复用原速成页的步骤和范文。
window.FieldSprintDay=(()=>{
  const {names,groups:base}=window.FieldSprint;
  const groups={...base, small:base.small.slice(0,5)};
  groups.small=groups.small.map(row=>row.slice());
  groups.small[0][2]="用 For our survey 点明任务，接 I suggest we 提计划，把 ask 留给结尾。";
  groups.small[0][4]="辩论赛第二问要具体安排，写时间和规则。只有看到 ask for his opinion 才追问意见。";
  groups.small[1][2]="先把 play 放进 We are putting on，再用 Would you like to 给 John 一个角色。";
  groups.small[2][2]="把题里的一个展览名直接接在 I recommend 后面。理由只围绕它写。";
  groups.small[3][2]="先道歉，原因一句带过，篇幅留给补救。";
  groups.small[3][4]="改约用问句留给对方决定。换成邀请参会，问的就是对方愿不愿意来。";
  groups.small[4][4]="同样要介绍活动，第二问却从 tips 变成 invite。写完活动就发邀请，别继续列注意事项。";
  groups.big=groups.big.map(row=>row.slice());
  groups.big[0][2]="先用手挡住中间年份。把起点放进 from，终点放进 to。";
  groups.big[6][2]="从收快递这个动作倒推。网点更近，才更愿意下单。";
  groups.big[6][3]=[["先报图中事实","全国包含农村，分别写，别相加。","From 2018 to 2020, rural deliveries rose [from 12 billion to 30 billion]."],["挑一个外部条件","在村里收包裹，最需要附近有网点。","Investment in [local delivery networks] may have made it easier to reach remote villages."],["补中间一步","网点更近，网购更方便，包裹才可能变多。","With pickup points closer to home, rural residents may be more willing to [shop online]."]];
  groups.big[7][2]="先把学校放在 could 前面，后面只接一件学校能做的事。";
  groups.read=groups.read.map(row=>row.slice());
  groups.read[2][4]="one calling for a ban on the sale of plastic grass and another [calling for] an “ecological damage” tax";
  groups.read[5][4]="the plummeting prices of renewables … The cost of solar panels has [dropped by 80 percent]";
  groups.read[5][7]="The booming economy seems to have done [little] to assuage this underlying generational sense of anxious urgency";
  groups.read[6][4]="about one-third of crop workers were over the age of 35. Now [more than half] are.";
  groups.read[6][7]="[bureaucratic delays] led the average H-2A worker to arrive on the job [22 days late]";
  groups.read[7][7]="a ban on the sale of plastic grass … However, [supporters] of fake grass point out";
  groups.c=groups.c.map(row=>row.slice());
  groups.c[0][4]="It’s [not difficult] to set targets for staff. It is much [harder], ____, to understand their negative consequences.";
  groups.c[0][7]="Some of us feel [energised] by spending lots of time with others, ____ some of us may feel [drained]";
  groups.c[1][4]="writing is a ____ job—a job [like any other].";
  groups.c[1][7]="another sort of parent that’s a bit easier to ____: [a patient parent].";
  groups.c[2][4]="things that will obviously be [painful] … the answer will ____.";
  groups.c[2][7]="find it [difficult] to ask for help … people’s widespread ____ to ask for help";
  groups.c[3][4]="Are there [inspectors] to ____ that people have paid?";
  groups.c[3][7]="He has ____ it [with plumbing], pointing out that a plumber …";
  groups.c[4][4]="other stimuli, ____ [the sound of fingernails] on a chalkboard";
  groups.c[4][7]="there’s something you [can’t do]. ____, you’re broadcasting your own [weakness]";
  groups.c[5][4]="it’s [not] ____ to find the time to write. But it’s [not impossible].";
  groups.c[5][7]="the one ____ supporter—something you [can’t do without].";
  groups.c[6][4]="This leader will ____ the target area, [set] clear goals and [establish] a time frame";
  groups.c[6][7]="underestimate [how] ____ other people will be to help and [how good] it will make the help-giver feel";
  groups.t=groups.t.map(row=>row.slice());
  groups.t[2][4]="He reads [so passionately that] his parents have to institute a “no reading policy” at the dinner table";
  groups.t[2][7]="the conversation slows, then there’s a pause. It’s awkward, and [so awkward that] some people will panic and say anything";
  groups.t[3][4]="Poems really come to life when they are [recited]. [This] can also help with understanding them";
  groups.t[3][7]="may not come to life the way that you expected. Although [this] can be frustrating and disappointing, it turns out that [this] can actually be good for you.";
  const rich=t=>esc(t).replace(/\[([^\]]+)\]/g,'<mark>$1</mark>').replace(/\n/g,'<br>');
  const option=(k,t,selected)=>'<option value="'+k+'"'+(k===selected?' selected':'')+'>'+esc(t)+'</option>';
  // 两项均来自当年原题。保留原顺序和字母，避免把正确项固定在同一位置。
  const tasks={
    read: [
      [["Coyle argues in her new book that economic growth should ____","C. benefit people equally.","D. be promoted forcefully."],["What would the government do with regard to artificial grass?","A. Urge legislation to restrict its use.","C. Remind its users to obey existing rules."]],
      [["A broken bike chain is mentioned to show students’ lack of ____","A. practical ability","D. mechanical memorization"],["The research findings are cited in Paragraph 1 to show ____","A. the prevalence of health apps.","C. the popularity of smartphones."]],
      [["The petitions mentioned in Paragraph 3 reveal the campaigners’ ____","B. resistance to fake grass use","C. anger over the proposed tax"],["Quinn and her colleagues conducted a test to see if rats can ____","A. pick up social signals from non-living rats","D. send out warning messages to their fellows"]],
      [["What is true about Wunderlist and Sunrise after their acquisitions?","A. Their engineers were retained.","B. Their market values declined."],["Which of the following is a reason for the researchers to study meat eating?","A. It is common among students.","B. It is a behavior easy to measure."]],
      [["Nina Strohminger thinks that the effect of the intervention is ____","A. permanent.","C. uncertain."],["It is indicated in Paragraph 3 that how the Internet affects our brains ____","A. requires further academic research","D. depends on our web-surfing habits"]],
      [["The word “plummeting” (Line 3, Para. 2) is closest in meaning to ____","B. changing","C. falling"],["The word “assuage”(line 9, para. 2) is closest in meaning to ____","C. maintain","D. relieve"]],
      [["One trouble with U.S. agricultural workforce is ____","A. the rising number of illegal immigrants","D. the aging of immigrant farm workers"],["Agricultural employers complain about the H-2A visa for its ____","A. slow granting procedures","B. limit on duration of stay"]],
      [["The author’s attitude to California’s plan can best be described as ____","C. supportive","D. cautious"],["It can be learned from the text that fake grass ____","A. is being improved continuously","D. has been a controversial product"]],
    ],
    c: [
      [["","A. therefore","B. however"],["","A. because","C. whereas"]],
      [["","B. normal","C. steady"],["","C. describe","D. train"]],
      [["","A. hurt","C. mislead"],["","A. reluctance","D. enthusiasm"]],
      [["","B. prove","C. check"],["","A. combined","B. compared"]],
      [["","A. rather than","C. such as"],["","B. In other words","D. On the contrary"]],
      [["","B. strange","D. easy"],["","A. indispensable","B. innovative"]],
      [["","B. identify","D. broaden"],["","C. willing","D. hesitant"]],
    ],
    b: [
      [["","A. Just say it","B. Be present"],["","A. Stay calm.","B. Stay humble."]],
      [["","A. Stay positive","B. Respect the past"],["","A. Make It a Habit.","B. Don’t Go It Alone."]],
      [["Adam Bailey","C. advises that home purchases should not be based only on children’s opinions.","D. thinks that children should be given a sense of involvement in homebuying decisions."],["Tracey Hampson","C. advises that home purchases should not be based only on children’s opinions.","D. thinks that children should be given a sense of involvement in homebuying decisions."]],
      [["Brian Berry","D. The new rules will take home prices to an even higher level.","E. Many people feel that home prices are already beyond their reach."],["John Kelly","A. The rise of home prices is a temporary matter.","D. The new rules will take home prices to an even higher level."]],
    ],
  };
  // 写作只摘任务词或图中数字。补充文体仍保留在原速成页。
  const writingTasks={
    small:[
      ['2024 · 古镇调研','Suppose you and Jack are going to do a survey on the protection of old houses in an ancient town. Write him an email to\n1) [put forward your plan], and\n2) [ask for his opinion].','2019 · 辩论赛','tell him about your arrangements','We could [hold the debate on Friday] and [give each speaker three minutes].'],
      ['2025 · 名著短剧','1) [introduce the play], and\n2) [invite him to take part in it].','2021 · 线上会议','invite him to participate','Would you like to [give a five-minute talk at our online meeting]?'],
      ['2023 · 艺展还是机器人展','which one he should go to …\n1) [make a suggestion], and\n2) [give your reason(s)].','2019 · 辩论赛','suggest a specific topic with your reasons','I recommend [a debate on free bus travel] because [it affects all of us].'],
      ['2018 · 取消拜访','1) [apologize and explain] the situation, and\n2) [suggest a future meeting].','2021 · 线上会议','invite him to participate','Would it be possible for you to [join our online meeting]?'],
      ['2020 · 参观古迹','1) [tell them about the site], and\n2) [give them some tips] for the tour.','2022 · 校园美食节','introduce the food festival … invite them to participate','We will [share dishes from home]. Would you like to [bring a dish of your own]?'],
    ],
    big:[
      ['2023 · 居民健康素养','[2012 年]　8.8%\n[2021 年]　25.4%','2022 · 农村快递量','2018 年 120 亿件，2020 年 300 亿件','Rural deliveries rose [from 12 billion in 2018 to 30 billion in 2020].'],
      ['2018 · 选餐厅的因素','特色　[36.3%]（首位）\n价格　8.4%','2020 · 手机阅读目的','学习 59.5%，消磨时间 21.3%','[Learning] accounted for the largest share at [59.5%].'],
      ['2025 · 老年人休闲活动','看电视　[90.8%]\n散步　　[68.3%]\n下棋　　 18.4%','2021 · 居民锻炼方式','独自 54.3%，和朋友 47.7%','Of those surveyed, [54.3%] exercised alone and [47.7%] did so with friends.'],
      ['2019 · 毕业去向','2013 年至 2018 年\n就业　[68.1% → 60.7%]\n升学　[26.3% → 34%]','2022 · 两组同升','2018 至 2020 年全国和农村快递量均增长','Parcel volumes rose [both nationwide and in rural areas].'],
      ['2021 · 居民锻炼方式','[独自锻炼]　54.3%\n和朋友锻炼　47.7%','2025 · 老年人休闲','散步者占 68.3%','[Those who went for walks] made up 68.3% of those surveyed.'],
      ['2020 · 手机阅读目的','学习　[59.5%]\n消磨时间　21.3%','2024 · 劳动实践课','动手能力提升 84.8%','Practical classes allow students to [learn how to use tools safely].'],
      ['2022 · 农村快递量','2018 年　120 亿件\n2020 年　[300 亿件]','2023 · 健康素养','2012 年到 2021 年占比上升','[Community classes] may have made it easier to [get reliable health advice].'],
      ['2024 · 劳动实践课收获','增长知识　91.3%\n动手能力提升　[84.8%]\n合作能力提升　32.6%','2025 · 老年人休闲','68.3% 的人散步，社区能做什么？','[Community centers] could [organize short walks for older residents].']
    ]
  };
  const core=['small-0','small-1','big-0','big-2','big-5','read-0','read-2','read-1','read-4','c-0','b-0','t-0'];
  const route=core.concat(Object.keys(names).flatMap(k=>groups[k].map((_,i)=>k+'-'+i)).filter(id=>!core.includes(id)));
  const plain=s=>s.replace(/[\[\]]/g,'');
  // 正文与范文页共用同一份英文。批注只对应这两题，不能套到其他题。
  const models={
    'l-survey2024':{
      title:'Jack 要知道你打算怎么查，还要有机会提意见',
      cue:'“老屋保护”太大。缩到一件能问屋主的事，修房花多少钱？有了这个问题，选哪两户、问什么、怎么整理就都能写了。',
      paragraphs:[
        ['先定调查对象','I suggest we','为了调查老屋保护，我建议先从同一条街上的两户人家入手。','把题里的 a survey on 改成 our survey on，保留 old houses。把“我建议咱们先从……开始”写成 I suggest we start with，后面接调查对象。同一条街是自拟细节。'],
        ['把“调查”写成看得见的动作','ask the owners about','选一栋修过的、一栋待修的。征得同意后拍照，问屋主维修费用。我再把回答制成表，比较两户面临的困难。','想不出第二句时，抓住 survey。问谁、问什么？用 ask the owners about the cost of repairs 一次写完。再用 so that we can compare 说明制表的用途。'],
        ['第二问单独收尾','What do you think of this plan?','你觉得这个计划怎么样？走访前要不要也找当地的建筑工人聊聊？有别的想法我也很想听。','题干用 his 指 Jack，写信时直接问 you。第一句已完成征求意见，第二句给他一个具体选择。只写 Looking forward to your reply 没有说想听他对什么的意见。']
      ],
      transfer:'2019 年写给 Smith 教授。第一问要给辩题和理由，第二问却是告知安排。写完辩题后，把结尾的征求意见换成时间和赛制。',
      other:'l-traffic2019'
    },
    's-elder2025':{
      title:'看电视随时能开始，下棋得先找人',
      cue:'图里只有活动和比例。写完数字，想象自己突然空出半小时，哪件事马上能做？哪件还得约人？用这一点解释高低差，再写社区能做什么。',
      paragraphs:[
        ['先写图上能读出的事实','reported watching TV','某社区受访老人中，90.8% 看电视，68.3% 散步。养花和阅读分别占 34.7% 和 31.8%，下棋的只有 18.4%。','前两项加起来就超过 100%，不能把各项当作互斥的份额。用百分数作主语，reported 后接 doing。两项并列时，respectively 表示数字按前面的顺序对应。'],
        ['同样是休闲，差别在要不要等人','may be that','前两项受欢迎，可能因为随时能做。有半小时空闲就能开电视或出门走走。下棋通常要有搭档，两个人未必同时有空。','图只证明下棋的人少。写原因要留余地，用 One reason … may be that。接着写半小时的具体情境，最后用 on the other hand 转到下棋，少写一句空泛的“原因很多”。'],
        ['把“很难约到人”变成一条建议','with regular meeting hours','社区可以设个定时开放的棋角。居民不用事先约人，就有机会交朋友、试试新的活动。志愿者还能帮新手找到水平相近的棋友。','上一段难在同一时间没搭档。只写 set up a chess corner 解决了地点，再加 with regular meeting hours 才解决时间。This would 接着写这样做的好处。']
      ],
      transfer:'2021 年问跟谁锻炼。数字句可以沿用，但和朋友锻炼不等于下棋。“各自时间难凑”可以解释为什么独自锻炼略多。',
      extra:'People who exercise alone can start whenever they are free, while friends have to agree on a time.',
      other:'s-ex2021'
    }
  };
  function modelText(model,en,writing,scene,link){
    const parts=en.split(/\n\n/);
    const letter=parts.length===5;
    const blocks=model.paragraphs.map(([title,focus,zh,note],i)=>{
      let line=parts[i+(letter?1:0)];
      if(letter&&i===0)line=parts[0]+'\n\n'+line;
      if(letter&&i===2)line+='\n\n'+parts[4];
      return '<div><h2>'+esc(title)+'</h2><p lang="en">'+esc(line).replace(esc(focus),'<mark>'+esc(focus)+'</mark>')+
        '</p><p class="es-zh">'+esc(zh)+'</p><p class="es-note">'+esc(note)+'</p></div>';
    }).join('');
    return '<div class="es-model"><div class="es-mode"><small>本站示范 · '+en.trim().split(/\s+/).length+' 词</small><label><input type="checkbox">只看英文</label></div>'+
      '<div class="es-intro"><h1>'+esc(model.title)+'</h1><p>'+esc(model.cue)+'</p></div>'+
      '<div class="es-model-lines">'+blocks+'</div>'+
      '<section class="es-repeat">'+scene(1)+'<p>'+esc(model.transfer)+'</p><p lang="en">'+rich(writing[4])+'</p>'+
      (model.extra?'<p lang="en">'+esc(model.extra)+'</p>':'')+link('ewsamp:'+model.other,'看这篇完整示范 ›','fb-link')+'</section></div>';
  }
  function page(state,link){
    const key=Object.hasOwn(groups,state.group)?state.group:'small';
    const list=groups[key],i=Number.isInteger(state[key])&&list[state[key]]?state[key]:0;
    const item=list[i],[title,signal,lead]=item,blind=!!state.blind;
    const writing=writingTasks[key]?.[i],idx=route.indexOf(key+'-'+i),first=idx<core.length;
    const progress=first?'先看 '+(idx+1)+' / '+core.length:'补充 '+(idx+1-core.length)+' / '+(route.length-core.length);
    const groupSelect='<select aria-label="选择题型" id="esKind">'+Object.entries(names).map(([v,t])=>option(v,t,key)).join('')+'</select>';
    const jump='<select aria-label="选择方法" id="esMethod">'+list.map((row,n)=>option(n,String(n+1).padStart(2,'0')+'　'+(blind?'第 '+(n+1)+' 招':row[0]),i)).join('')+'</select>';
    const menu='<details class="es-switch"><summary>换题型或方法</summary><div class="es-tools">'+groupSelect+jump+link('esBank','真题与练习','fb-link')+'</div>'+link('pred','预测小样 · 邮件 / 图表 / 阅读迁移 ›','fb-link rp-entry')+'</details>';
    const source=writing?'参考八哥写作保命及终极模板 · '+item[6]+'。示范为站内改写。':key==='read'?'方法参考琦哥定位与四步杀。真题节选与对照由本站整理。':'真题节选与对照由本站整理。';
    const scene=(n,hide=false)=>{
      const j=3+3*n;
      const [stem,...opts]=tasks[key]?.[i]?.[n]||[''];
      const quote=writing?writing[1+n*2]:item[j+1];
      const label=writing?writing[n*2]:item[j]+' 题';
      if(!n&&item[5]==='s-elder2025'){
        return '<div class="es-scene"><small>'+esc(label)+' · 约 150 词</small>'+
          '<img class="es-chart" src="e2/figs/2025-w48-p14.webp" alt="某社区老年人主要日常休闲活动，电视 90.8%，散步 68.3%，养花 34.7%，阅读 31.8%，下棋 18.4%">'+
          '<p lang="en">Describe and interpret the chart, and give your comments.</p></div>';
      }
      return '<div class="es-scene"><small>'+(n?'换一题　':'')+esc(label)+(writing?(key==='small'&&!n&&i===0?' · 约 100 词':' · 任务节选'):'')+'</small>'+
        (stem?'<p lang="en">'+esc(stem)+'</p>':'')+
        '<p class="es-excerpt"'+(key==='big'?'':' lang="en"')+'>'+rich(hide?plain(quote):quote)+'</p>'+
        (opts.length?'<div class="es-choices"><small>易混两项</small>'+opts.map(t=>'<p lang="en"><b>'+t[0]+'</b>'+esc(t.slice(3))+'</p>').join('')+'</div>':'')+'</div>';
    };
    const step=([label,zh,en],j)=>'<section class="es-step"><span aria-hidden="true">'+(j+1)+'</span><div><h2>'+esc(label)+'</h2><p lang="en">'+rich(en)+'</p><p>'+esc(zh)+'</p></div></section>';
    const en=writing&&models[item[5]]&&window.FieldEnglishWriting?.sampleText?.(item[5]);
    const model=en&&models[item[5]];
    const guide=model?modelText(model,en,writing,scene,link):'<div class="es-reason"><h1>'+esc(title)+'</h1><p>'+esc(lead)+'</p></div>'+
      (writing?item[3].map(step).join(''):'<p class="es-proof">'+esc(item[5])+'</p>')+
      '<section class="es-repeat">'+scene(1)+(writing?'<p lang="en">'+rich(writing[4])+'</p>':'<p class="es-proof">'+esc(item[8])+'</p>')+'</section>'+
      '<p class="es-limit">'+esc(item[writing?4:9])+'</p>'+
      '<details class="es-caution"><summary>'+(writing?'句式与出处':'认题提示与出处')+'</summary><p>'+esc(signal)+'</p><small>'+esc(source)+'</small></details>';
    const next=route[(idx+1)%route.length],nextKey=next.split('-')[0];
    const nextLabel=idx===route.length-1?'回到第一招':idx===core.length-1?'继续补充 →':nextKey!==key?'下一招 · '+names[nextKey]+' →':'下一招 →';
    const nav='<footer>'+(idx?link('esJump:'+route[idx-1],'‹ 上一招','fb-link'):'')+(writing&&!model?link('ewsamp:'+item[5],'完整示范','fb-link'):'')+link('esJump:'+next,nextLabel,'fb-go')+'</footer>';
    return '<div class="es-book es-transfer"><div class="es-line"><span>'+names[key]+' · '+progress+'</span>'+link('esBlind',blind?'恢复带读':'遮住提示','fb-link')+'</div>'+
      '<article class="es-page"><div class="es-prompt">'+scene(0,blind)+'</div><div class="es-flow">'+
      (blind?'<details class="es-reveal"><summary>展开解析</summary>'+guide+'</details>':guide)+
      (idx===core.length-1?'<p class="es-finish">六个题型都看过了。时间紧可以停在这里。</p>':'')+
      nav+'</div></article>'+menu+'</div>';
  }
  return {page,groups,names,route,tasks,writingTasks};
})();
