'use strict';
// 仅用题库中有原题的对照。方括号标出第一眼能读到的词，答案由题库提供。
window.FieldDay=(()=>{
  const sets={
    math:[
      [
        {id:'zt2020-17', stem:'圆 $x^2+y^2=2x+2y$ 到直线 $ax+by+\\sqrt{2}=0$ 的[最短距离大于 1]。',rules:['$a^2+b^2=1$','$a>0,\\ b>0$'],
         title:'一个管大小，一个管正负，先试联合',
         move:'① 没管正负，试 $(-1,0)$，直线穿过圆。② 没管大小，试 $(1,1)$，最近距离刚好是 1。两条单独都不够，只剩 C、E。',
         check:'合用后最近距离是 $a+b$。因为 $(a+b)^2=1+2ab>1$，且两数都正，所以 $a+b>1$。',
         why:['最近距离怎么变成 a＋b？','配方得圆心 $(1,1)$，半径 $\\sqrt2$。圆心到直线的距离为 $\\frac{|a+b+\\sqrt2|}{\\sqrt{a^2+b^2}}$。合用后分母为 1，分子为正，减掉半径恰好剩 $a+b$。单看②代 $(1,1)$，圆心距离为 $\\sqrt2+1$，减半径后只剩 1。']},
        {id:'zt2017-22', stem:'三个实数中，[距离最近的两个数相差不超过 5]。',rules:['三个数的绝对值都不超过 5','三个数的和为 15'],
         title:'也有一等一不等，押 C 却错了',
         move:'先看 5 出现了几次。① 把三个点全夹在 −5 到 5 之间。排好后只有两个空隙，总长最多 10，至少一段不超过 5。',
         check:'① 已经够了。② 取 −5、5、15，和是 15，最近也差 10。只留①。'}
      ],
      [
        {id:'zt2025-12',stem:'甲、乙持股分别是丙的 2.4、3 倍。红利[两成平分，其余按股分]，丙拿 460 万，总额多少？',opts:'A 2400　B 2100　C 1800　D 1200　E 1000',
         title:'先拿第二大的 2100 试上限',
         move:'丙占 1 份，总共 2.4＋3＋1＝6.4 份。丙拿到平分部分的 $20\\%\\div3$，再拿按股部分的 $80\\%\\div6.4=12.5\\%$。加起来不到两成。',
         check:'2100 的两成才 420，连 460 都够不到。更小的全划掉，只剩 2400。',
         why:['80% ÷ 6.4 怎么口算？','分子和分母同时放大 10 倍。800% ÷ 64 等于 100% ÷ 8，也就是八分之一。']},
        {id:'zt2018-1',stem:'一、二、三等奖人数比 1∶3∶8，获奖率 [30%]，一等奖 10 人。问[参赛总人数]。',opts:'A 300　B 400　C 500　D 550　E 600',
         title:'看见 12 份就划掉 400，恰好划掉了答案',
         move:'顺着比例读回去。$1+3+8$ 分的是获奖者，选项却是全体参赛者。300 和 600 都能被 12 整除，这条线索没用。',
         check:'一等奖 1 份是 10 人，获奖 12 份共 120 人。哪一项的三成是 120？'}
      ],
      [
        {id:'zt2019-5',stem:'圆 $(x-5)^2+y^2=2$ 关于 [$y=2x$ 对称]，找新圆。五个选项的圆心如下。',opts:'A (3,4)　B (−4,3)　C (3,−4)　D (−3,−4)　E (−3,4)',
         title:'圆只看圆心，把两个点加起来',
         move:'原圆心 $(5,0)$。对称轴过中点，横纵坐标都要除以 2，干脆约掉。试新圆心 $(u,v)$，只看  $v=2(5+u)$。',
         check:'横坐标 3 要配 16，−4 要配 2，都没有。只剩 −3，必须配 4。'},
        {id:'zt2013-8',stem:'点 $(0,4)$ 关于 [$2x+y+1=0$] 的对称点是哪一个？',opts:'A (2,0)　B (−3,0)　C (−6,1)　D (4,2)　E (−4,2)',
         title:'中点过关的有两个，补看方向',
         move:'中点代入，去分母就得 $2u+v+6=0$。B 和 E 都行。轴斜率是 −2，垂线就是向左走 2、向下走 1。',
         check:'从 (0,4) 到 B 左 3 下 4，比例不对。到 E 左 4 下 2，正好。',
         why:['为什么常数变成 6？','中点是 $\\left(\\tfrac{u}{2},\\tfrac{v+4}{2}\\right)$。代入直线后整体乘 2，末尾的 1 也要翻倍，4＋2＝6。']}
      ],
      [
        {id:'zt2021-13',stem:'袋中红、白、黑球各 1、2、3 个。取出 3 个球，[至多两种颜色]的概率是多少？',opts:'A 0.3　B 0.4　C 0.5　D 0.6　E 0.7',
         title:'把唯一超标的情况划掉',
         move:'只有三色各一个才超标。红球 1 种选法，白球 2 种，黑球 3 种，共 6 种。',
         check:'六取三共 $(6\\times5\\times4)\\div6=20$ 种。去掉 6 种，剩 14/20＝0.7。'},
        {id:'zt2026-11',stem:'两个袋子的红球占比分别为 $\\tfrac14$、$\\tfrac13$。各取一个，[恰有一个红球]的概率是多少？',opts:'A 11/12　B 7/12　C 1/2　D 5/12　E 1/12',
         title:'只减两个红球会掉进 A',
         move:'“恰有”要卡住两头。两个都红占 1/12，两个都不红还占 $\\tfrac34\\times\\tfrac23=\\tfrac6{12}$。',
         check:'12 份减 1 份再减 6 份，剩 5 份。只减全不红又会误选 C。'}
      ]
    ],
    logic:[
      [
        {id:'g2022-28',stem:'五个节目选三个。[看焦点就不看人物]，看国家就不看自然。一定看了哪个？',opts:'A 纵横中国　B 国家记忆　C 自然传奇　D 人物故事　E 焦点访谈',
         title:'先押没点名的，再看名额够不够',
         move:'把“就不看”连成两对。焦点和人物最多一个，国家和自然最多一个。',
         check:'不选纵横中国，最多凑出两个。第三个位置只能给它。'},
        {id:'j2022-42',stem:'五盆选三盆。选兰花[就选罗汉松]，选牡丹[就选罗汉松和茶花]。哪盆一定选？',opts:'A 兰花　B 罗汉松　C 金桔　D 牡丹　E 茶花',
         title:'金桔也没点名，押 C 就错了',
         move:'这次是“就选”。两条箭头都指向罗汉松。划掉它，兰花、牡丹跟着没了，只剩金桔和茶花。',
         check:'两盆凑不齐，罗汉松必选。反过来，牡丹、罗汉松、茶花正好三盆，完全不用金桔。'}
      ],
      [
        {id:'j2022-43',stem:'[只有丙的意愿落空]。捐给哪一村？',rules:['甲　中 → 北','乙　北 → 西','丙　东或南 → 西','丁　南 → 北或中'],opts:'A 北塔　B 中高　C 东山　D 西井　E 南塘',
         title:'名字两两消，先盯东、北',
         move:'北出现三次，东一次，其余都两次。抵消后剩东、北，只是帮你先看。丙说了东或南，却没提北，先押东。',
         check:'丙落空，必有东或南，且没有西。没有西 → 没有北 → 没有中。丁要求南带出北或中，南也去掉，只剩东。',
         why:['“如果”落空，为什么前面一定发生？','“下雨就带伞”只在下雨却没带伞时失信。换回丙的话，就是东或南至少捐一个，西没捐。']},
        {id:'g2019-38',stem:'一人做了好事。甲说乙做的，乙说自己没做、丙做的，丙说自己没做，丁说自己没做、甲做的，戊说甲没做→丁没做。[只有一人说真话]。谁做的？',opts:'A 甲　B 乙　C 丙　D 丁　E 戊',
         title:'把“自己”换回姓名，竟然全消了',
         move:'甲乙丙丁各出现两次，数名字没用。看乙、丙争的同一件事。只有一人做，乙整句相当于“丙做了”，丙却说“我没做”。',
         check:'这两人里必有一真，真话名额用完。戊的箭头必假，只能是甲没做、丁做了。'}
      ],
      [
        {id:'g2024-35',stem:'从六种动物中评选校园形象动物。能推出什么？',rules:['[至少四种]入选 → 刺猬、松鼠都入选','松鼠、狐狸、乌鸦只要进一个 → 喜鹊入选、[刺猬不入选]'],opts:'A 至多 3 种　B 至少 3 种　C 乌鸦、刺猬均未入选　D 两者至少一种入选　E 白鹭、松鼠、狐狸至少一种入选',
         title:'看见“至少四种”，先试它的反面',
         move:'假装真的选了四种。① 带出刺猬和松鼠。松鼠又触发②，把刺猬赶出去。',
         check:'同一只刺猬必须进又必须出。四种及以上都不行，最多三种。'},
        {id:'g2022-35',stem:'每人只学一个专业。哪组三人同专业？',rules:['甲丙壬癸中至多三人学数学 → 丁庚辛都学化学','乙戊己中[至多两人学哲学] → [甲丙庚辛专业各异]'],opts:'A 乙戊己　B 甲壬癸　C 丙丁癸　D 丙戊己　E 丁庚辛',
         title:'E 把原话抄全了，为什么还不能选？',
         move:'丁庚辛同专业要先满足①的前提。先试②后半句。四人各异，甲丙就不可能同学数学，于是甲丙壬癸中至多三人学数学。',
         check:'① 启动，庚辛同学化学，撞上“四人各异”。② 前提只能为假。三人中“至多两人”的反面，就是三人全学哲学。'}
      ],
      [
        {id:'g2024-26',stem:'[只有]拥有健康的人民，[才能]拥有高质量发展能力。哪项能推出？',opts:'B 只要人民健康，就能推动国家高质量发展。\nD 若没有健康的人民，一个国家就不会拥有高质量发展能力。',
         title:'先找两个否定，再核对缺了什么',
         move:'“只有”后面是不能缺的东西。把它遮住，后面的结果就不能成立。',
         check:'缺健康 → 无发展能力。B 却把一项必要条件当成了保证。'},
        {id:'g2022-26',stem:'如果信念[不坚定]，就会陷入思想迷雾，就[无法面对挑战风险]。文中另提到党史揭示历史、理论、实践逻辑。哪项能推出？',opts:'C 只有信念坚定，才能应对风险。\nE 不能理解理论逻辑，就无法遵循实践逻辑。',
         title:'E 也有两个否定，却偷偷换了主语和结果',
         move:'先把原文箭头两头读一遍。“不坚定 → 无法应对”，谈的是信念和应对能力。E 谈的两种逻辑，原文没给它们连箭头。',
         check:'把原句掉头并同时取反，能应对 → 信念坚定。读成“只有信念坚定，才能应对”。'}
      ]
    ]
  };
  const mark=(t,hide)=>esc(t).replace(/\[([^\]]+)\]/g,hide?'$1':'<mark>$1</mark>');
  function prompt(step,blind){
    const text=t=>mark(t,blind).replace(/ *→ */g,'<span class="fd-arrow"> → </span>');
    const rules=(step.rules||[]).map((t,i)=>{
      const [label,body]=t.includes('　')?t.split('　'):['①②'[i],t];
      return '<div class="fd-rule"><b>'+label+'</b><span>'+text(body)+'</span></div>';
    }).join('');
    const opts=(step.opts||'').split(/[　\n]/).filter(Boolean);
    const long=opts.some(t=>t.length>10);
    const choices=opts.map(item=>{
      let value=item.slice(2);
      if(/^\d+\/\d+$/.test(value))value='$\\tfrac{'+value.replace('/','}{')+'}$';
      else if(/^\(.+\)$/.test(value))value='$'+value.replace('−','-')+'$';
      return '<span><b>'+item[0]+'</b>'+esc(value)+'</span>';
    }).join('');
    return '<p>'+text(step.stem)+'</p>'+rules+(choices?'<div class="fd-choices'+(long?' fd-long':'')+'">'+choices+'</div>':'');
  }
  function page(subject,book,state,button){
    const list=sets[subject],n=Number.isInteger(state[subject])&&list[state[subject]]?state[subject]:0;
    const blind=!!state.blind;
    const cards=list[n].map((step,j)=>{
      const q=book.owner.get(step.id).items.find(x=>x.id===step.id);
      const why=step.why?'<details class="fd-why"><summary>'+esc(step.why[0])+'</summary><p>'+esc(step.why[1])+'</p></details>':'';
      const guide='<h2>'+esc(step.title)+'</h2><p>'+esc(step.move)+'</p><p class="fd-proof">'+esc(step.check)+' <strong>选 '+q.ans+'</strong></p>'+why;
      return '<section class="fd-pair"><div class="fd-source"><div class="fd-origin"><small>'+(j?'换一题 · ':'')+esc(q.src)+'</small>'+
        button('extra','看原题 ›','fb-link',q.id)+'</div>'+prompt(step,blind)+'</div><div class="fd-text">'+
        (blind?'<details><summary>看第一步和判断</summary>'+guide+'</details>':guide)+'</div></section>';
    }).join('');
    return '<article class="fd-day"><div class="fd-head"><span>真题对照　'+(n+1)+' / '+list.length+'</span>'+
      button('dayBlind',blind?'恢复带读':'遮住提示','fb-link')+'</div><div class="fd-paper">'+cards+'</div><div class="fd-foot">'+
      (n?button('dayStep','‹ 上一组','fb-link',n-1):'')+button('dayStep',n===list.length-1?'回到第一组':'下一组 →','fb-go',(n+1)%list.length)+
      '</div><small>题意及选项为节选或简写，点「看原题」可查完整题面。</small></article>';
  }
  return {page,sets};
})();
