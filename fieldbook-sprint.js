'use strict';
// 英语二：按考场判断顺序带读。课程提供方法，英文示例及迁移解释为站内编写。
window.FieldSprint=(()=>{
  const names={small:'小作文',big:'大作文',read:'阅读',c:'完形',b:'新题型',t:'翻译'};
  // 标题、题干信号、切入、连续步骤、边界、范文、课程位置
  const small=[
    ['提方案，再问意见','put forward your plan → ask for his opinion','2024 古镇调研。看到 plan，先想“我们具体做什么”。第二个动词 ask 留到结尾。',[
      ['先定对象','给合作的 Jack 写信，直接说打算做的事。','Dear Jack,\nFor our survey, I suggest we visit [two old houses on the same street].'],
      ['把计划变成动作','只写 visit 还不够。选哪两间？到那儿干什么？','We could compare [a restored house] with [one that still needs repairs]. With permission, we could take photos and interview the owners.'],
      ['把决定交还给他','留一个他能直接回答的问题。','What do you think of this plan? Should we also [talk to a local builder]?\nYours sincerely,\nLi Ming']],
      '换成 2019 辩论赛，visit 改成 hold a debate。第二问要安排赛程，就写时间和规则，别照搬问意见。','l-survey2024','207 · 38:56　208 · 1:02:30　209 · 08:20'],
    ['邀请对方参加','introduce the play → invite John to take part','2025 名著短剧。第一问介绍活动，第二问要让 John 知道自己能做什么。',[
      ['先说演什么','熟人收信，开头直接报活动。','Dear John,\nWe are putting on [a play based on Journey to the West].'],
      ['用一件事介绍剧情','不用翻译整本名著，只说主角碰到什么困难。','In the play, the Monkey King has to [borrow a magic fan to put out a fire].'],
      ['给他一个角色','邀请句接具体角色，再补时间和回复方式。','Would you like to [play the Monkey King]? We will rehearse on Friday. Please let me know if you can join us.']],
      '2021 线上会议也用这一句，把角色换成 speak for five minutes，地点换成入会链接。','l-play2025','207 · 1:55:54'],
    ['二选一推荐','make a suggestion → give your reasons','2023 两个展览。先替他选一个，再把优点和他的兴趣接起来。',[
      ['先选','假如只能去一个地方，把结论写在第一行。','If you have time for only one show, I recommend [the robot show].'],
      ['再给亲身体验','从“有趣”往前走一步，写他到场能做什么。','You can [operate a robotic arm] and see how it picks up small objects.'],
      ['落到对方的好处','用 which 或 so 把体验和他的项目连起来。','You can also talk to engineers, which may give you [ideas for your own project].']],
      '两个理由都围绕所选的展览。不要凭空写它享誉世界。','l-reco2023','208 · 26:30'],
    ['道歉并改约','apologize and explain → suggest a future meeting','2018 取消拜访。先道歉，原因一句带过，篇幅留给补救。',[
      ['承认这件事','直接接 I am sorry that。','Dear Professor Smith,\nI am sorry that I have to [cancel my visit next Friday].'],
      ['给一个具体原因','给出新的时间冲突，别写一串借口。','My university has moved [a final exam] to that morning. I apologize for the inconvenience.'],
      ['提出补救','换成对方能答应或拒绝的安排。','Would it be possible to [meet the following Monday] instead? I am happy to adjust to your schedule.']],
      '借物忘还，把改约换成 I will send it back today。道歉的最后一步跟着损失变。','l-cancel2018','208 · 2:14:30'],
    ['介绍活动，补注意事项','tell them about the site → give tips','2020 参观古迹。先想一个现场情况，再从它推出建议。',[
      ['地点给一个特点','地名后接短短一句过去的用途。','We will visit [the Palace Museum], once home to Chinese emperors.'],
      ['写现场情况','选一个能推出建议的事实。','We will [walk through several courtyards] during our two-hour visit.'],
      ['顺势给建议','用 as 把建议和原因扣起来。','Please wear [comfortable shoes] as we will be on foot for most of the tour.']],
      '换成美食节，把长时间步行换成品尝食物，再提醒告知过敏情况。','l-tour2020','207 · 18:50　208 · 1:02:30'],
    ['告示招募','write a notice → recruit volunteers','先找文体词。写 notice 就省去 Dear：标题居中，日期写在下一行右侧（月日年）。',[
      ['先摆格式，再写目的','标题写 Notice，下一行右侧写日期。第一段用 This notice is written to 加题干里的目的；想升级就换成 Attention all students! 那句。','Notice\n[May 1st, 2022]\nThis notice is written to [introduce our summer camp for high school students and call for volunteers].'],
      ['第二段只挑五句','活动挑时间地点和目的两句，再接志愿者三句。六句全写会到 150 词，太长。','The camp is to be held [on our campus from July 10th to 15th]. It aims to [enrich students’ summer life]. Several volunteers are needed for this activity. They should be [warm-hearted, patient and energetic]. In addition, they ought to have [good communication skills].'],
      ['第三段报名，最后落款','联系方式加 Come on and join us now!。落款写机构：题干指定 Postgraduate Association 就照抄，没指定写 The Student Union，不写 Li Ming。','Those who are interested in being part of it call 12345678 for further information. Come on and join us now!\n[The Student Union]']],
      '2016 图书馆告示没有活动，改用 providing the newly-enrolled international students with some information about the library，再接建议句。题目要 email 时仍要写称呼。','l-notice2020','209 · 13:28–36:10　告示板书'],
    ['会议纪要','write the minutes / write a minute','大纲新增，真题还没考过，先记格式。看到 minute 不写 Dear，全部靠左顶格。',[
      ['先摆四行头 SDLPT','Subject 写主题（题干找），Date 写月日年，Location 写地点，Present 写出席者及身份。四行全部左顶格，不加标题。','Subject: [A Charity Sale]\nDate: [May 1st, 2024]\nLocation: [No.3 Meeting Hall]\nPresent: [Ms. Alice—President, Mr. Smith—Vice President]'],
      ['总起句固定，前两条借活动句','先写 The minutes are as follows:，再编号。第一条写活动流程，第二条写活动目的，都直接借活动三句。','The minutes are as follows:\n1. [The “Hope” charity sale includes a variety of processes, such as the opening session and the speech-delivering part.]\n2. It aims to [enrich students’ life and enhance their sense of social responsibility].'],
      ['第三条按题干补','题干有招募就接志愿者三句；没有就写题干要交代的下一步。不加书信落款。','3. Several volunteers are needed for this charity sale. They should be [warm-hearted, patient and confident].']],
      '纪要没考过，格式全对就够。题干写 write a minute 也是纪要；Present 题干没给就不写，别编名字。','l-minutes','209 · 36:35–42:45　纪要板书'],
    ['内部备忘录','write a memo / report','大纲新增，真题还没考过，先记格式。机构内部半正式书信，比书信少客套。',[
      ['先摆四行头 TFDS','To 写收件人，From 写发件人，Date 写月日年，Subject 写主题。全部靠左顶格，不加 Dear。','To: [All club members]\nFrom: Li Ming\nDate: [May 1st, 2022]\nSubject: [Creating Green Culture and Building Low-Carbon Campus]'],
      ['正文借告示','第一段说我们要做什么，第二段直接借活动三句：时间地点、目的。','We are going to [hold several activities for a Green Culture and a Low-Carbon campus].\nThese activities are to be held [at the No.3 Meeting Hall at 7 p.m. on May 10th]. These aim to [enrich our life and improve our awareness of environmental protection].'],
      ['收尾也用告示句','Those who are interested... 加 Come on and join us now!，不写 Yours sincerely。','Those who are interested in being part of it call 12345678 for further information. Come on and join us now!']],
      'Memo 是内部通知，Minutes 是会后记录。题干写 report 也按四行头写，正文照告示的活动句。','l-memo','209 · 42:50–46:45　备忘录板书']
  ];
  const big=[
    ['有年份，先写起点和终点','同一指标出现两个以上时间点','2023 健康素养。先用手挡住中间年份，只读主体、起点和终点。',[
      ['先报变化','主体用“具备某能力的人占多少”，起止数据跟在 from 和 to 后面。','The proportion of residents with adequate health literacy rose [from 8.8% in 2012 to 25.4% in 2021].'],
      ['解释为什么','先想个人会得到什么，再想谁让学习更方便。','Health knowledge can help people [make better daily choices]. Community classes may also have made reliable advice easier to obtain.'],
      ['给一个能做的建议','既然课程能帮忙，就说接下来教什么。','Local clinics could offer short lessons on [how to read food labels].']],
      '只有一个年份时没有时间趋势，改用占比句。8.8% 到 25.4% 是增加 16.6 个百分点。','s-health2023','210 · 23:57　211 · 50:32'],
    ['没有时间轴，比较占比','一张图里是几种不同的选择','2018 选餐厅。横向读数字，先挑最大项，再找一个能衬出它的对照。',[
      ['先定最大项','最大项不到一半，写 largest share。','[Distinctive features] accounted for the largest share of responses at [36.3%], compared with just [8.4%] for price.'],
      ['用生活场景解释','谁在做选择？设想朋友要一起吃饭。','When friends eat out, they may look for [a dish they cannot make at home].'],
      ['建议回到主体','顺着刚才的原因，餐厅可以做什么？','A restaurant could start by improving [one signature dish].']],
      'largest 只指排名第一。超过一半才可说 a majority。','s-food2018','210 · 2:50:30'],
    ['加起来超过一百，改写人','一个人可以同时选好几项','2025 老年休闲。90.8 加 68.3 已经超过一百，说明两项人群有重叠。',[
      ['分别报比例','让受访者当主语，每项各用一个动词。','Of those surveyed, [90.8%] reported watching TV and [68.3%] said they went for walks.'],
      ['解释共同门槛','两项都不用提前约人，也不需要特殊设备。','Both activities are easy to fit into a daily routine and require [little preparation].'],
      ['由低门槛推建议','让社区也能提供随时可加入的活动。','Community centers could organize [short walks] that residents can join without booking.']],
      '不要写 the remaining 31.7%。同一个人既能散步也能看电视。','s-elder2025','210 · 2:27:52　211 · 22:30'],
    ['一升一降，用 while 串','同一时间段，两组方向相反','2019 毕业去向。横轴先对齐年份，比较的是学生占比。',[
      ['方向相反放一句','把年份放句首，两边都写清起止。','From 2013 to 2018, the share entering employment fell from 68.1% to 60.7%, [while] the share pursuing further study rose from 26.3% to 34%.'],
      ['解释其中一边','不用硬找两个原因，解释为什么继续深造。','Some graduates may need [advanced training] before they can join a research team.'],
      ['给选择者帮助','让学生知道两种选择各自意味着什么。','Universities could invite graduates to [share their first year of work or study].']],
      '占比下降不能推出就业人数减少。若两线同升，改用 also 或 both。','s-grad2019','210 · 56:17'],
    ['词不会，改写成谁在做','卡在“参观者、升学者、锻炼者”','先找一个会写的动词。人群作主语时，用 those who 接动作。',[
      ['先换成人和动作','不记得“独自锻炼者”的名词，也能说清。','[Those who exercised alone] made up 54.3% of the respondents.'],
      ['比较第二类人','把 alone 换成 with friends。','The figure for [those who exercised with friends] was 47.7%.'],
      ['补一句理由','想象一个加班后想跑步的人。','People with busy schedules can [go for a run whenever they have time].']],
      'those who 只能代人。“快递量”可写 the number of parcels delivered。','s-ex2021','210 · 1:10:30　211 · 1:06:55'],
    ['第二段卡住，先写个人收益','知道图里发生了什么，想不出为什么','八哥的 SMILE BAR 先用最熟的几个动作。挑一个确实解释数据的好处，再给一个小场景。',[
      ['先问省了什么','2020 手机阅读。学习占比最高，手机能把零碎时间用起来。','Reading on a phone allows students to [make better use of spare time].'],
      ['给一个可见动作','不会写抽象分析，就写下课后的一分钟。','For example, a student can [look up a new word] on the way to lunch.'],
      ['扣回图中现象','把这个例子重新接到学习目的。','This convenience may explain why [learning] is a common reason for reading on a phone.']],
      '换成休闲活动可写 strengthen bonds with friends，劳动实践可写 gain practical experience。不要把三个不相关的好处强行并列。','s-read2020','211 · 22:30　211 · 1:17:39'],
    ['第二个原因，从个人转到环境','一个人受益，为什么很多人都在变？','2022 快递。想外部条件改变了什么，再落到订单量。',[
      ['先报图中事实','全国包含农村，分别写，别相加。','From 2018 to 2020, rural deliveries rose [from 12 billion to 30 billion].'],
      ['挑一个外部条件','从技术、市场、人才、投入、政策、规划中只选说得通的一个。','Investment in [local delivery networks] may have made it easier to reach remote villages.'],
      ['补中间一步','网点更近，网购更方便，包裹才可能变多。','With pickup points closer to home, rural residents may be more willing to [shop online].']],
      '图表只给数量，原因要用 may 或 could。不要编造研究、政策名或增长率。','s-express2022','297 · 9:35–10:32　211 · 1:02:30'],
    ['最后一段，给具体行动','题目还要求 give your comments','2024 劳动实践。结尾先选一个能行动的人，再给他一件能做到的事。',[
      ['从图里挑一个点','拿动手能力做落脚点，别机械重报整张图。','[84.8%] of the students reported an improvement in practical skills.'],
      ['把能力落到动作','举一个能练这种能力的小任务。','Repairing a loose chair leg gives students a chance to [use tools safely].'],
      ['接上建议','谁、做什么、怎样做，三个位置补齐。','Schools could [offer short repair workshops] where students practise under supervision.']],
      '单次调查无法推出未来一定上涨。没有时间趋势，写建议更稳。','s-labor','297 · 25:39　211 · 46:30　结尾为本站行动建议']
  ];
  const contrasts={
    read:[
      ["先找谁在表态", "人名或机构名后有 argues、according to、would", "找到发言人后跳过身份介绍，读 says 后的判断。遇到转折，核对谁说了什么。", "2024 · 21", "the gains will have to be more [evenly shared]", "Coyle 要增长收益分得更均匀。evenly shared 换成 benefit people equally，选 C。", "2023 · 24", "must [comply with] the legal and policy safeguards [in place]", "政府要求遵守已有规定，换成 obey existing rules，选 C。要求禁用的是请愿者。", "同一人也会转述别人。引号外的态度词决定他是否赞成。"],
      ["例子只留一个结论", "题干问 mentioned to show、cited to show", "先遮住例子，看前一句要说明什么。再把例子压成一对反差或一个数量级。", "2018 · 21", "mechanical memorization, [but practical]", "会背总统名字却修不了车链。问缺什么，缺的是 practical ability，选 A。", "2024 · 36", "[350,000] health apps were available on the market", "几十万款说明应用普遍，换成 prevalence，选 A。数量不能证明疗效。", "问例子本身发生什么时，直接核对人物和动作。"],
      ["同一个词，动作反了", "选项和原文出现同一个名词", "先遮住重复的名词，只比前面的动词。要求还是反对，接收还是发出？", "2023 · 22", "another [calling for] an “ecological damage” tax", "主动要求征税，排掉说对征税生气的 C。连同禁售，都是抵制假草，选 B。", "2020 · 21", "[detect] social signals from robotic rats", "detect 是接收，对应 pick up。D 的 send out 把接收者换成发送者，选 A。", "两个动作都出现时，看题目问的是谁做的。"],
      ["把近义词成对连起来", "原文没有与选项完全相同的句子", "把原句压成动作加对象，找两处意思都能对上的选项，先不管词性。", "2021 · 31", "Their teams of [engineers stayed on]", "人是工程师，动作是留下。stayed on 换成 were retained，选 A。", "2022 · 37", "behavior is [easily measurable]", "行为容易测量，形容词 measurable 换成 easy to measure，选 B。别把选它做研究的理由换成少吃肉的好处。", "意思对上后再查否定、时间和程度，某些人不能扩大成所有人。"],
      ["证据有缺口就降一级", "专家说法里有 cannot、too soon、no evidence", "先读限制词，区分尚未证实、证明无效。把肯定和彻底否定的选项都放一边。", "2022 · 39", "[cannot rule out] some unknown confounding variable", "还排除不了其他原因，干预效果只能说 uncertain，选 C。她希望有效不等于证实有效。", "2023 · 34", "[too soon] to understand how the Internet affects our brains", "现在下结论太早，换成还要继续研究，选 A。没找到证据不能推出毫无影响。", "先看不能排除的对象。不能排除风险，仍需保留有风险的可能。"],
      ["猜词先看下一句", "题干出现 closest in meaning", "把生词挖空，找附近同对象的数字或例子，先定增减、缓和或加重，再代回去读。", "2018 · 26", "The cost of solar panels has [dropped by 80 percent]", "下一句成本降了八成，上一句 plummeting 也在讲价格下跌，选 C 的 falling。", "2020 · 38", "done [little] to assuage this underlying generational sense of anxious urgency", "经济变好本可缓解焦虑，little 说效果小。空里放 relieve，选 D。否定意味已经在 little 里。", "前后换了对象或出现转折，不能直接沿用上句方向。"],
      ["数字先还原成一句话", "一串数字配有 now、late 或年份", "把数字旁边的单位带上，再用一句中文说出变化。选项一般只保留变化的含义。", "2019 · 32", "Now [more than half] are.", "把上句的“超过 35 岁”补回 are 后。占比从三分之一升到过半，劳动力老化，选 D。", "2019 · 34", "arrive on the job [22 days late]", "22 天说的是工人到岗晚，题干问签证流程，对应 slow granting procedures，选 A。", "先确认分母、单位和比较对象。人数、占比与增长速度不能互换。"],
      ["全文题看谁在评价", "题干问作者态度，或问从全文能看出什么", "把作者评价与文中各方意见分开。问作者找评价词，问争议对象则把双方意见合起来。", "2019 · 30", "should serve as a [model]", "作者建议把计划当榜样，态度是 supportive，选 C。", "2023 · 25", "However, [supporters] of fake grass point out", "前面花展禁用，后面有人支持。问假草本身，两方并存就是 controversial，选 D。", "介绍双方意见不能直接推出作者中立，先看他有没有单独表态。"]
    ],
    c:[
      ["看两边是顺着说还是拐弯", "空在两句之间，或逗号隔开的两部分之间", "把两边各压成一个判断。同一件事一好一坏先试转折，两群人反应相反先试对比。", "2021 · 1", "[not difficult] … much [harder]", "定目标不难，理解负面后果却难。填 B however，排掉表示因果的 therefore。", "2024 · 1", "feel [energised] … feel [drained]", "同样社交，有人充电，有人耗尽精力。两组人并列对照，填 C whereas。", "两个负面结果也可能构成因果，别只看情绪词。"],
      ["破折号后面找白话解释", "空后突然出现破折号、冒号", "先看后面的具体说法，倒过来替空选一个能概括它的词。", "2022 · 1", "a job [like any other]", "和其他工作一样，就是普通的工作，填 B normal。是否稳定看不出来。", "2020 · 4", "another sort of parent … [a patient parent]", "冒号后直接描述出有耐心的父母。前面要说这种家长更容易描述，填 C describe。", "破折号也会插入背景。删掉中间部分还能接上时，先把主句读完。"],
      ["上下文里找同一种感受", "空里缺动词或名词，前面已经交代困难", "回读开头的问题，把那种感受换成空里需要的词性。", "2018 · 3", "obviously be [painful] … the answer will", "前面说会痛苦，will 后要动词，填 A hurt。mislead 是误导，方向偏了。", "2025 · 2", "[difficult] to ask for help … to ask for help", "前面说难以开口，后面又引出失败。对应不愿开口，填 A reluctance。enthusiasm 恰好反过来。", "若中间出现转折，先确认说的是同一群人、同一个阶段。"],
      ["先还原动作发生的场景", "选项都是动词，空后给出对象", "把主语和宾语连起来，想象现场正在做的一件事，优先找符合角色的动作。", "2021 · 4", "Are there [inspectors] … that people have paid", "查票员要核验乘客是否付钱，填 C check。prove 变成替乘客证明了。", "2022 · 2", "it [with plumbing] … a plumber", "下文借水管工照常上班来解释写作。两份工作在打比方，填 B compared，不能只凭 with 选 combined。", "同一个介词能接多个动词，必须拿下文的动作复核。"],
      ["判断后面是举例还是换句话说", "空后出现具体事物，或同一个意思换个表达", "先问前后能否说成“比如”。如果后面只把前面说得更直白，改试“也就是说”。", "2018 · 9", "other stimuli … [the sound of fingernails] on a chalkboard", "指甲刮黑板的声音属于刺激物，是举例。填 C such as。", "2025 · 4", "something you [can’t do] … broadcasting your own [weakness]", "告诉别人自己做不了，也就暴露了弱点。填 B In other words，后句没在反驳。", "若后句解释为什么发生，找原因连接词，别套举例。"],
      ["先找否定，再看难到哪一步", "空前或解释句中有 not、without", "把备选词放回整句话，念一遍带否定的中文，检查前后能不能同时成立。", "2022 · 4", "it’s [not] … But it’s [not impossible]", "一边不容易，一边并非不可能，填 D easy。两次否定落在两个不同词上。", "2022 · 17", "supporter—something you [can’t do without]", "把两层否定拆开，“没有它就不行”等于不可或缺。填 A indispensable。", "先看否定管哪个词。两个否定若分属不同句子，不能直接抵消。"],
      ["并排动作给你下一个词", "逗号或 and 两边结构相同", "给每个动词找宾语，再看它们共同服务于什么任务。遇到两个 how，检查两次描述的人是谁。", "2023 · 16", "the target area, [set] clear goals and [establish] a time frame", "定目标、定期限，前面还要先确定重点领域。填 B identify，三个动作都是负责人做的。", "2025 · 17", "[how] … other people will be to help and [how good] it will make the help-giver feel", "后半说帮人有多愉快，前半说别人有多愿意帮。空后接 to help，填 C willing。", "并列只保证结构可比，意义也可能相反。最后把每一项放回自己的宾语旁边读。"]
    ],
    b:[
      ["把动作翻成小标题", "小标题都在提建议，段里是一串小动作", "挑两个动作，想它们共同帮你做到什么。优先选能管住两个动作的短标题。", "2018 · 44", "[wholeheartedly] … Make [eye contact]", "专心交谈、保持眼神接触，都在提醒你全心在场，选 B Be present。", "2021 · 44", "[remain neutral] … [Deep breaths] can help", "控制言行、深呼吸都为稳定情绪，选 A Stay calm。谦虚解决的是自我评价。", "例子里出现的具体物件不一定是标题，要看建议指向什么。"],
      ["把反话翻成正面要求", "段里有 don’t、instead of，标题却很短", "在心里补一句“那应该怎样做”，再与标题比方向。", "2025 · 44", "[don’t throw] old solutions under the bus", "别靠贬低旧方案突出新点子，反过来就是尊重过去，选 B Respect the past。", "2022 · 45", "Exercising [with others]", "和人一起运动，用否定句表达就是别独自行动，选 B Don’t Go It Alone。", "如果只否定“过度”，要保留适量。别把少做看成完全不做。"],
      ["同一个话题，分清参与和拍板", "人物匹配中两个人都赞成听孩子的意见", "对照两个人各自的动词，再找 only、solely 等限定谁能决定的词。", "2019 · 42", "[included] in the decision-making process", "Bailey 让孩子感到被纳入决策过程，换成 sense of involvement，选 D。", "2019 · 43", "[wouldn’t] base the purchasing decision [solely] on their opinions", "Hampson 反对只听孩子的，不反对咨询。solely 对应 only，选 C。", "别把否定只靠某人决定，读成彻底不让他知情。"],
      ["同讲涨价，先分时间", "人物匹配里几个人都提到价格或成本", "圈出每个人说的现在、短期和最终，再对照选项里的时间范围。", "2023 · 41", "[Inevitably], consumers will have to [pay more]", "Berry 说消费者必然要多付钱。找新规还会推高房价，选 D。价格已经高只是背景。", "2023 · 44", "prices will [eventually come down]", "Kelly 承认眼下要付代价，却预计以后会回落。上涨是暂时的，选 A。", "短期涨、长期降可以同时成立。没有时间词就再核对说的是谁的成本。"]
    ],
    t:[
      ["长句先抓主干，修饰往后放", "句首有一长串 with，或主语和谓语隔得很远", "先找谁怎么样，再把前面的背景拆成几个中文短句。", "2024 · 46", "[With] the smell of coffee … [farmers’ markets are] a feast for the senses", "先落笔“农贸市场是一场感官盛宴”，再补咖啡和新鲜面包的香气、缤纷的蔬菜和愉快的交谈声。", "2019 · 46", "the final, polished work [that he gave to the world] was the result of years of practicing, re-writing and reading", "先接 work 和 was。可译为“他最终呈献给读者的成熟作品，凝聚了多年的练习、修改和阅读。”", "不能漏掉修饰语中的关键信息。可拆句，但要让读者知道它修饰谁。"],
      ["一个主语带出一串动作", "出现 A、B and C，第二个动作前没写主语", "把第一个动作的主语借给后两项，译成连续的中文动词。", "2023 · 46", "[capture] a reader, [transport] them to another world and [make] them see things differently", "三个动作都由诗的活力和节奏发出。译成“吸引读者，把他们带入另一个世界，让他们换个角度看事物”。", "2024 · 46", "[to talk] to the people … [support] your local economy and [pick up] fresh seasonal produce", "三个动作共用机会。可译为“你还能和生产食物的农户交谈，支持当地经济，同时买到新鲜的应季农产品”。", "and 后出现新主语时，先判断是否换了动作发出者。"],
      ["把程度和结果接起来", "看到 so … that 或 such … that", "用“如此……以至于……”试译，再换成更自然的“……得……”。", "2018 · 46", "[so passionately that] his parents have to institute a “no reading policy”", "他读书太入迷，父母只好立下规矩，吃饭时不准看书。", "2025 · 46", "[so awkward that] some people will panic and say anything", "气氛尴尬得有些人会慌了神，随口说些什么。", "so that 连在一起且后面说明目的，常译成“以便”，别硬套结果。"],
      ["代词换回上句的事", "句首出现 This、It，直译成“这”读不顺", "回看上一句最后一个动作或话题，换成具体名词再读一遍。", "2023 · 46", "when they are [recited]. [This] can also help with understanding them", "This 接的是朗诵这个动作，them 是诗。译成“朗诵也能帮助人们理解诗歌”。", "2022 · 46", "Although [this] can be frustrating and disappointing, it turns out that [this] can actually be good for you.", "两处都指画作没达到预期。译成“画得不如预期固然令人沮丧失望，却也可能对你有好处。”", "先找能承担后面动作的对象，别机械地拿最近的名词代入。"],
      ["让步放前面，重点接后面", "While、Although 或 even though 后面出现反差", "先用“虽然”领出承认的事实，再用“但”落到作者强调的信息。", "2021 · 46", "[While] that may well be true, researchers have [also] recently found", "前面承认亲友带来温暖，再转到陌生人。可接“尽管如此，研究人员最近还发现，与陌生人交流也能让人心情更好”。", "2025 · 46", "people avoid talking to strangers, [even though] doing so is likely to be an enjoyable experience", "doing so 指和陌生人交谈。译成“尽管和陌生人交谈很可能令人愉快，人们还是会尽量避免这样做”。", "while 也能指同时发生。先看有没有反差，再决定用“虽然”还是“当……时”。"]
    ],
  };
  const groups={small,big,...contrasts};
  const rich=t=>esc(t).replace(/\[([^\]]+)\]/g,'<mark>$1</mark>').replace(/\n/g,'<br>');
  const option=(k,t,selected)=>'<option value="'+k+'"'+(k===selected?' selected':'')+'>'+esc(t)+'</option>';
  function page(state,link){
    const key=Object.hasOwn(groups,state.group)?state.group:'small';
    const list=groups[key], i=Number.isInteger(state[key])&&list[state[key]]?state[key]:0;
    const item=list[i],writing=key==='small'||key==='big';
    const [title,signal,lead]=item;
    const rows=writing?item[3]:[
      [item[3],item[5],item[4]],[item[6],item[8],item[7]]
    ];
    const example=([label,zh,en],j)=>'<section class="es-step"><span aria-hidden="true">'+(j+1)+'</span><div><h2>'+esc(label)+'</h2>'+
      (writing?'<p>'+esc(zh)+'</p>':'')+'<p lang="en">'+rich(en)+'</p>'+(writing?'':'<p>'+esc(zh)+'</p>')+'</div></section>';
    const groupSelect='<select aria-label="选择题型" id="esKind">'+Object.entries(names).map(([v,t])=>option(v,t,key)).join('')+'</select>';
    const jump='<select aria-label="选择方法" id="esMethod">'+list.map((row,n)=>option(n,String(n+1).padStart(2,'0')+'　'+row[0],i)).join('')+'</select>';
    const next=i+1<list.length?link('esMove:'+(i+1),'下一招 →','fb-go'):link('esGroup:'+Object.keys(names)[(Object.keys(names).indexOf(key)+1)%6],'换个题型 →','fb-go');
    const other=writing?link('ewsamp:'+item[5],'看完整示范','fb-link'):'';
    const source=writing?'方法参考八哥写作保命及终极模板 · '+item[6]+'。范句为站内改写。':key==='read'?'参考琦哥定位与四步杀，真题对照由本站整理。':'真题对照由本站整理。';
    return '<div class="es-book"><header class="es-tools">'+groupSelect+jump+link('esBank','真题与练习','fb-link')+'</header>'+
      '<article class="es-page"><div class="es-prompt"><small>'+(writing?'八哥写作保命':'真题速成')+'　/　'+names[key]+'　'+(i+1)+' / '+list.length+'</small>'+
      '<h1>'+esc(title)+'</h1><p class="es-signal"'+(key==='small'?' lang="en"':'')+'>'+rich(signal)+'</p>'+
      '<p class="es-lead">'+esc(lead)+'</p></div><div class="es-flow">'+rows.map(example).join('')+
      '<details class="es-caution"><summary>'+(writing?'换题时怎么改':'什么时候会失手')+'</summary><p>'+esc(item[writing?4:9])+'</p><small>'+esc(source)+'</small></details>'+
      '<footer>'+(i?link('esMove:'+(i-1),'‹ 上一招','fb-link'):'')+other+next+'</footer></div></article></div>';
  }
  return {page,groups,names};
})();
