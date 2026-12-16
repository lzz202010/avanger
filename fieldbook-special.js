'use strict';
// 奶龙英语二专项。只读原卷，进度由 FieldLessons 独立保存。
window.FieldSpecial=(()=>{
  // 仅在近八年启用。完形为提示及四项释义，新题型共用七项释义，翻译按原文顺序标出意群。
  const guides={
    "c2018-1":["下一句说非要弄明白，想想人要怎样处理未知。",["保护","消除","讨论","忽略"]],
    "c2018-2":["后面是满足好奇心，先想人会主动做什么。",["拒绝","等待","后悔","寻求"]],
    "c2018-3":["回看开头的痛苦，明知真相会让人怎样？",["使人痛苦","持续","误导","上升"]],
    "c2018-4":["自己和刺激物之间有个介词，想想谁接触谁。",["提醒","绑住","对待","使接触"]],
    "c2018-5":["前面总说四个实验，这里抽出其中一次来讲。",["信息","回顾","试验","概念"]],
    "c2018-6":["笔是主语，电击是宾语，想按下后笔能产生什么。",["去除","削弱","中断","传递"]],
    "c2018-7":["独自在房间交代按笔的时机，补一个时间连接词。",["当…时","如果","虽然","除非"]],
    "c2018-8":["有些人知道按笔的后果，空里要接事情的发生。",["继续","发生","消失","改变"]],
    "c2018-9":["听觉刺激和昆虫都是前面刺激物的具体例子。",["而非","不管","例如","由于"]],
    "c2018-10":["回扣开头求知欲，人会想主动弄清未知的事。",["发现","原谅","忘记","不同意"]],
    "c2018-11":["跟住所并排的是生存必需品，先想吃住。",["薪水","婚姻","教育","食物"]],
    "c2018-12":["前面肯定好奇心，科学进步是它带来的好处。",["导致","取决于","向…学习","始于"]],
    "c2018-13":["前面讲好奇心，这里用名词指代主动追问的行为。",["退出","坚持","探究","勤奋"]],
    "c2018-14":["回想明知会触电还去按，行为伤害的是谁？",["自立的","自毁的","不言自明的","自欺的"]],
    "c2018-15":["转折后实验能让人少看图片，说明冲动可以控制。",["界定","抵制","替换","追踪"]],
    "c2018-16":["还没看图就要想看完的感受，留意时间先后。",["忽略","预判","设计","隐瞒"]],
    "c2018-17":["实验让人自己决定看不看，找能接不定式的动作。",["记得","承诺","选择","假装"]],
    "c2018-18":["顺着下文的长期影响，想好奇心满足之后会怎样。",["缓解","计划","责任","结果"]],
    "c2018-19":["值不值得有两种可能，找能引出这种判断的词。",["为什么","是否","哪里","怎样"]],
    "c2018-20":["往长远想能减少负面影响，想的是行为之后的事。",["后果","投资","策略","限制"]],
    "b2018-41":["结尾只有一句招呼，先解决开不了口的难题。","say “Hi”"],
    "b2018-42":["寒暄让谈话卡住，往后看作者要避开什么。","stuck"],
    "b2018-43":["先找两人都经历过的事，再展开聊。","in common"],
    "b2018-44":["手机和眼神对比，注意力放在哪里？","eye contact"],
    "b2018-45":["忘了名字很尴尬，后面列的细节都要记住。","little details"],
    "b2018":["先开口","专心在场","给独特赞美","记人名地点和细节","找共同点","跳过寒暄","请教意见"],
    "c2019-1":["前面说称重有益，后面却说会伤身，先看方向。",["此外","因此","否则","然而"]],
    "c2019-2":["前面是伤害，比较两端应是一坏一好的动作。",["有帮助","在意","警告","减少"]],
    "c2019-3":["从整体健康缩到一个数字，下文也说只想这一点。",["起初","仅仅","偶尔","正式地"]],
    "c2019-4":["肌肉多了体重上升，急着减重的人想让数字怎么变？",["记录","降低","解释","接受"]],
    "c2019-5":["训练是手段，目标是终点，想想两者怎样搭配。",["修改","设定","回顾","达到"]],
    "c2019-6":["体重秤没能如实呈现努力，找表示呈现的名词。",["定义","描述","分布","预测"]],
    "c2019-7":["先改训练计划才有体重变化，空后接的是原因。",["由于","不顾","除了","连同"]],
    "c2019-8":["体重要等好几周才变，反看力量变化要等多久。",["有序的","死板的","精确的","直接的"]],
    "c2019-9":["前两段都在解释为何不再每天称重，这里收束理由。",["主张","判断","原因","方法"]],
    "c2019-10":["停掉每天称重，换成每月两次，留意替代关系。",["改为","不过","再次","的确"]],
    "c2019-11":["不以减重为目标，就没必要每周记下数字看走势。",["跟踪","忽视","隐藏","报告"]],
    "c2019-12":["先观察体重变化，再想想变化为什么会发生。",["依赖","赞成","抓住","解释"]],
    "c2019-13":["回找前文改变训练计划的说法，这里是同一动作。",["分享","调整","确认","准备"]],
    "c2019-14":["称完重能拿来分析营养状况的是秤上得到的数据。",["结果","特点","规则","测试"]],
    "c2019-15":["下文要增加热量，掉秤之外还会有什么身体感受？",["无聊","焦虑","饥饿","生病"]],
    "c2019-16":["身体状况提示该多吃了，找能引出这一判断的名词。",["原则","秘密","信念","信号"]],
    "c2019-17":["停止每天称重是作者主动做出的一个选择。",["请求","必要性","决定","愿望"]],
    "c2019-18":["晨称曾是一种负担，结果应当让人心情不好。",["令人失望","令人意外","限制","消耗"]],
    "c2019-19":["先说目标实现得更好，后面解释训练为何奏效。",["如果","除非","直到","因为"]],
    "c2019-20":["后半句让你关注自身感受，前面是过分盯着秤。",["过分纠结","支配","使困惑","获胜"]],
    "b2019-41":["离开熟悉的学校后，孩子要重新适应。先找搬家的后果。","serious difficulties"],
    "b2019-42":["问孩子喜欢什么，是让他参与还是让他拍板？","being included"],
    "b2019-43":["but 后否定的是“只凭”，并未否定事先商量。","solely"],
    "b2019-44":["电视节目是孩子了解房产的渠道。往上概括一层。","HGTV shows"],
    "b2019-45":["意见明天会变，买房还得看哪种房子满足实际需要。","needs best"],
    "b2019":["搬家让孩子难适应","房产决定瞒着孩子","不能只凭孩子意见买房","让孩子有参与感","考虑孩子社交需求","需要比意见重要","媒体影响孩子看房"],
    "c2020-1":["同样做法孩子反应各异，统一界定好父母难不难？",["乏味","愉快","有启发","棘手"]],
    "c2020-2":["年幼的弟妹只是拿来说明孩子之间的差异。",["此外","例如","立刻","偶然"]],
    "c2020-3":["前面谈定义难，接下来终于有个比较容易的情况。",["幸运的是","偶尔","因此","最终"]],
    "c2020-4":["回看开头的界定，这里也要说清一类父母的特征。",["逗乐","帮助","描述","训练"]],
    "c2020-5":["人人想耐心和实际很难做到，两句方向相反。",["虽然","因为","除非","一旦"]],
    "c2020-6":["做到耐心是一件不容易完成的事，注意前面有冠词。",["答案","任务","选择","途径"]],
    "c2020-7":["和沉着并列的品质，去末段找同一对形容词。",["宽容的","正式的","死板的","挑剔的"]],
    "c2020-8":["后面说过了头，想象孩子一步步把你逼到极限。",["移动","拖拉","推逼","发送"]],
    "c2020-9":["冒号后就是发火，前一句已经把人逼到忍耐极限。",["神秘","不合逻辑","可疑","不可避免"]],
    "c2020-10":["和冲孩子吼并列，话的语气应该也让人难受。",["无聊","幼稚","严厉","含糊"]],
    "c2020-11":["后面想重新来过，想象钟表指针得往哪儿走。",["倒转","拆开","搁置","掩盖"]],
    "c2020-12":["前面说大家都这样，后面仍要提醒，语气有变化。",["总体而言","改为","然而","否则"]],
    "c2020-13":["疲惫时说了重话，过后很久还会有什么感受？",["喜欢","想念","相信","后悔"]],
    "c2020-14":["前面说损害关系，后面并列另一种对孩子的伤害。",["提高","影响","证明合理","反映"]],
    "c2020-15":["后面提到失去情绪控制，想想发火时丢掉了什么。",["时间","纽带","比赛","冷静"]],
    "c2020-16":["下文说孩子一生受益，反推为何要重视父母示范。",["本质","秘密","重要性","语境"]],
    "c2020-17":["压力是人要面对的东西，注意后面的被动标志。",["被骗","被击败","困惑","面对"]],
    "c2020-18":["回扣开头的并非易事，尤其注意始终这个限制。",["糟糕","困难","奇怪","错误"]],
    "c2020-19":["下句说紧张时刻，反推这里要应付怎样的局面。",["难应付的","变化的","令人兴奋","出人意料"]],
    "c2020-20":["后面说感觉变好，想象人从紧张状态中走出来。",["隐藏","走出来","退出","逃脱"]],
    "b2020-41":["看结尾对透露和隐藏信息的取舍。","be honest"],
    "b2020-42":["交流要有来有往，别总抢着讲自己的想法。","back-and-forth"],
    "b2020-43":["从熟悉的同事走出去。看午休要接触谁。","expand your horizons"],
    "b2020-44":["前面肯定表扬，转折后提醒不要过头。标题要兼顾两层。","overdo"],
    "b2020-45":["先考虑对方是哪类人，再定沟通方式。","the person"],
    "b2020":["赞美要适度","始终面带笑容","因人调整互动方式","花时间接触每个人","坦诚分享信息","慢下来听别人说","换位思考"],
    "c2021-1":["设目标不难，理解后果却更难，两句形成对照。",["因此","然而","再次","此外"]],
    "c2021-2":["多个指标里只盯着一个，其他才会跟着走样。",["强调","识别","评估","解释"]],
    "c2021-3":["坐一次车就能看明白，想想见效的速度。",["几乎","好奇地","急切地","迅速地"]],
    "c2021-4":["查票员面对的是乘客有没有付钱这个事实。",["声称","证明","检查","回忆"]],
    "c2021-5":["司机只顾准点，追车的人还能得到照顾吗？",["威胁","忽略","嘲笑","责怪"]],
    "c2021-6":["后面抱怨车来得晚，反推要考核的是哪项表现。",["准时","好客","竞争","创新"]],
    "c2021-7":["先有抱怨才有增车措施，后一句是在说处理结果。",["然而","所以","此外","仍然"]],
    "c2021-8":["和处罚并列却由或连接，另一端该是好待遇。",["雇用","培训","奖励","分组"]],
    "c2021-9":["两次撞上含义不同，达标之外又发生了撞人。",["仅仅","反而","曾经","也"]],
    "c2021-10":["查票和调整票价都跟钱有关，反推新指标。",["舒适","收入","效率","安全"]],
    "c2021-11":["考核安全后司机更守法，开车态度会怎样？",["友好","安静","谨慎","勤奋"]],
    "c2021-12":["前面已讲指标的弊端，下面又举航班凑数的毛病。",["目的","问题","偏见","政策"]],
    "c2021-13":["用晚出发却准点到的怪事，问读者平时有没有留意。",["报告","揭示","承认","注意到"]],
    "c2021-14":["下句讲一小时航班，空里得是有起止的一段行程。",["休息","行程","出发","转乘"]],
    "c2021-15":["故事讲完开始总结，想想读者能从中吸取什么。",["寓意","背景","风格","形式"]],
    "c2021-16":["选一个指标会让其他指标吃亏，回看前文的代价。",["解释","批评","牺牲","容忍"]],
    "c2021-17":["更快更便宜之后出现转折，下文还提意外坏处。",["任务","秘密","产品","代价"]],
    "c2021-18":["后面列时间、金钱和质量，说明指标跟哪些因素有关。",["导致","要求","涉及","解释"]],
    "c2021-19":["先把目标的不同维度说清，才知道具体考核什么。",["明确说明","预测","恢复","创造"]],
    "c2021-20":["前面说制定指标是手段，最后看目标能不能完成。",["修改","审查","呈现","实现"]],
    "b2021-41":["先不说，等到私下再谈。抓时间选择。","hold off"],
    "b2021-42":["棋局和拳赛是比喻，先找双方想一起实现什么。","common objective"],
    "b2021-43":["他说可以以后再表达异议。倒推前面先问了什么。","says yes"],
    "b2021-44":["放慢语速、深呼吸都是手段，标题找共同效果。","cool down"],
    "b2021-45":["强调只是个人看法，愿意接受批评，体现什么态度？","not gospel truth"],
    "b2021":["保持冷静","保持谦逊","决定要不要等","务实评估风险","避免评判","找共同目标","先征得同意再反对"],
    "c2022-1":["破折号后说跟别的工作一样，反推写作有多特别。",["困难","普通","稳定","愉快"]],
    "c2022-2":["前面刚说写作也是工作，这里把它和水管工放一起看。",["结合","比较","混淆","面对"]],
    "c2022-3":["先略过插入语，有份工作是后面没空写作的前提。",["如果","虽然","一旦","除非"]],
    "c2022-4":["后面又补一句并非不可能，前面只说抽时间有难度。",["足够","奇怪","错误","容易"]],
    "c2022-5":["紧接着举畅销书作家的经历，作者在提醒读者。",["接受","解释","记住","假设"]],
    "c2022-6":["留意即便二字，按常理哪类作家最不用另谋生计？",["知名的","明智的","见多识广的","精心挑选的"]],
    "c2022-7":["本来就有稿费，另做工作是为了填上收入的缺口。",["捐赠","产生","补充","计算"]],
    "c2022-8":["空后讲事情的轻重缓急，关键在于怎么排先后。",["原因","目的","问题","条件"]],
    "c2022-9":["写作排第一，就得从喜欢做的事情里腾出时间。",["突出","牺牲","继续","探索"]],
    "c2022-10":["和生活方式并列，后面的电视、音乐都是个人偏好。",["关系","兴趣","回忆","技能"]],
    "c2022-11":["写作和听音乐能一起做，找能连接两个动作的时间词。",["直到","因为","虽然","在…之前"]],
    "c2022-12":["为了挤出写作时间，看看运动时长该往哪个方向调。",["忍受","弥补","保留","削减"]],
    "c2022-13":["盯住后面的每天，前后对比的是做这件事的频率。",["聪明的","偶尔的","密集的","情绪上的"]],
    "c2022-14":["天天刷社交媒体，久而久之就成了固定行为。",["习惯","测试","决定","计划"]],
    "c2022-15":["减少社交还可能不讨喜，适应这个过程轻松吗？",["艰难","温和","迅速","好笑"]],
    "c2022-16":["写作要安排，阅读也要留时间，两件都得保留。",["代替","负责","回应","除…之外"]],
    "c2022-17":["破折号后直接解释少了它不行，反推前面的形容词。",["必不可少","创新的","看不见的","即时的"]],
    "c2022-18":["年龄越大，感觉时间怎么过？注意前后都用比较级。",["更无聊","更困难","更安静","更快"]],
    "c2022-19":["时间有限，除了谨慎安排，还要让时间花得有成效。",["平静地","慷慨地","高效地","感激地"]],
    "c2022-20":["回扣前文的优先顺序，作家最该把时间花在哪里？",["至多","进而","平均","最重要的是"]],
    "b2022-41":["看中断前后运动量的变化，先从多少开始？","reduce activity"],
    "b2022-42":["喘到说不完一句话就减量。依据来自身体还是外部计划？","back off"],
    "b2022-43":["每天十分钟，重点是每天，别被项目名称带走。","Consistency"],
    "b2022-44":["还不能参加这项运动时，先练哪一部分？","practice the moves"],
    "b2022-45":["互相督促和更有趣都来自一起练。","with others"],
    "b2022":["养成习惯","结伴锻炼","低量慢起步","咨询医生","听身体反馈","先模仿动作","丰富训练项目"],
    "c2023-1":["主语是小企业老板，虽有不错收益却想再上层楼。",["购买","利润","联系","赌注"]],
    "c2023-2":["想更上一层楼，还专设团队，说明增长排在什么位置？",["定义","预测","优先考虑","欣赏"]],
    "c2023-3":["团队有单一任务，关注范围都落在寻找增长办法上。",["仅仅","暂时","可能","最初"]],
    "c2023-4":["下句点出一家真实企业，是拿它来说明前面的办法。",["实验","提案","辩论","例子"]],
    "c2023-5":["看时间词，增长团队成立前的工程、营销是原有部门。",["完全一样","微小","临时","传统"]],
    "c2023-6":["前文说增长停滞，免费用户过多正是要处理的症结。",["谣言","秘密","误区","问题"]],
    "c2023-7":["付费版有改进却没人升级，留意空后接的是名词。",["尽管","不同于","通过","除了"]],
    "c2023-8":["上段还在停滞，新经理来了局面就变，语气该转弯。",["此外","然而","因此","再次"]],
    "c2023-9":["经理刚到任，后面接一个团队，回看开头组队的动作。",["检查","创建","扩大","改革"]],
    "c2023-10":["让营销人员来看工程问题，视角跟以前有什么不同？",["文化的","客观的","全新的","个人的"]],
    "c2023-11":["回找前面没几个人升级，把升级人数少换成名词说法。",["结束","负担","缺乏","减少"]],
    "c2023-12":["刚弄明白用户不知情，这里指代对根源的新认识。",["政策","建议","目的","洞见"]],
    "c2023-13":["用户还不知道付费版，想想怎样把产品推到他们眼前。",["促成","分配","促进","转移"]],
    "c2023-14":["先宣传付费版，后有升级量暴涨，看前后因果方向。",["因此","无论如何","顺便说","从某种意义上"]],
    "c2023-15":["不同专业的人要朝同一方向走，领导得先把人拢起来。",["团结","资助","跟随","选择"]],
    "c2023-16":["和设目标、定时间并列，先弄清要攻哪一个领域。",["分享","识别","划分","拓宽"]],
    "c2023-17":["时间表管的是目标何时能做完，空里需要名词。",["公告","评估","调整","成就"]],
    "c2023-18":["空后接介词再接动作，保持团队专注是领导的职责。",["出名的","负责的","可用的","值得尊敬的"]],
    "c2023-19":["新点子很诱人却让人分心，前后评价一好一坏。",["之前","一旦","虽然","除非"]],
    "c2023-20":["不能帮到眼下目标才搁置，想想点子和目标的关系。",["起作用","限制","概括","改变"]],
    "b2023-41":["已经很贵是背景，重点看消费者接下来要付多少。","pay more"],
    "b2023-42":["规定落在门窗保温上，别扩大到整个扩建面积。","windows or doors"],
    "b2023-43":["已经算过钱，还要重新提交什么？","fresh estimates"],
    "b2023-44":["分开短期和长期，注意成本最后往哪走。","eventually"],
    "b2023-45":["眼下波动大，长远看对谁有利？","benefit over time"],
    "b2023":["房价上涨是暂时的","建筑商可能要重新报价","扩建规模将受限","新规让房价更高","很多人已买不起房","扩建加门窗受新规影响","业主最终受益"],
    "c2024-1":["一群人越聊越精神，另一群人却累，横向比较两群人。",["因为","除非","而","直到"]],
    "c2024-2":["社交太少孤独，太多又累，想想怎样兼顾两头。",["对比","平衡","联系","差距"]],
    "c2024-3":["前面说独处太久，逗号后换个说法讲缺少和人接触。",["看见","取悦","评判","教导"]],
    "c2024-4":["与孤独并列，想想长期独处会让人与外界关系怎样。",["受误导","惊讶","被宠坏","与人疏离"]],
    "c2024-5":["孤独影响心理健康，后面情绪低落是可能出现的结果。",["促成","依赖","干扰","违背"]],
    "c2024-6":["在家办公是前面说的情况之一，逗号之间起举例作用。",["事实上","当然","例如","平均"]],
    "c2024-7":["在家办公就少了平日闲聊的机会，注意空后介词。",["减少","错过","闯入","看不起"]],
    "c2024-8":["生活变化在前，孤独期在后，想想谁引起谁。",["缩短","引发","跟随","打断"]],
    "c2024-9":["已经一度没了社交，现在要找办法把它找回来。",["评估","理解","提供","重新获得"]],
    "c2024-10":["下句教你怎样起步，反推最容易觉得无从下手的阶段。",["起初","进而","按时","偶然"]],
    "c2024-11":["按兴趣爱好找小组，遇到的人会跟你有什么共同点？",["有远见","意志坚定","善良","志趣相投"]],
    "c2024-12":["新运动加上第一次，找适合刚接触一件事的动作。",["尝试","推广","观察","描述"]],
    "c2024-13":["交流会上大家碰面，接下来会拿彼此的想法做什么？",["测试","分享","接受","修改"]],
    "c2024-14":["前面说可能太少，换个角度，太多这种可能也存在。",["已经","因此","也","仅仅"]],
    "c2024-15":["日程排得满满的，想休息时日历上缺的是什么？",["清单","次序","空间","界限"]],
    "c2024-16":["和社交倦怠并列，找同样表示精力耗尽的名词。",["疲劳","批评","不公","困境"]],
    "c2024-17":["列出低落、乏力和易怒，这些表现能提示社交状况。",["来源","标准","迹象","分数"]],
    "c2024-18":["后面要用这段时间放松，先得在日程里专门留出来。",["接管","擦去","累积","划出"]],
    "c2024-19":["这段时间要留给自己，对别人的社交邀约有空吗？",["不感激","没空","有责任","后悔"]],
    "c2024-20":["和放松、恢复并列，三个动作都要帮助补充精力。",["反应","重复","返回","休息"]],
    "b2024-41":["先看开头的 No。学校是否要求长长的活动清单？","laundry list"],
    "b2024-42":["竞争激烈是前提，读结尾对参加者的要求。","be the best"],
    "b2024-43":["注意是哪类学校在选人，再回看单项专长。","highly selective"],
    "b2024-44":["把活动和将来主修的学科连起来。","college major"],
    "b2024-45":["锁定奖学金，往前看学生给谁带来了好处。","scholarship"],
    "b2024":["单项突出受名校青睐","贡献社区有望获奖学金","活动数量多未必加分","商业能力打动高校","热门活动要做到出色","冷门活动体现毅力","选择与未来专业相关的活动"],
    "c2025-1":["回指开头那个为什么难开口，心理学家在研究什么？",["错觉","讨论","传统","问题"]],
    "c2025-2":["前面说开口求助难，这里把这种不情愿概括成名词。",["不情愿","抱负","倾向","热情"]],
    "c2025-3":["开口就等于暴露弱点，想想得鼓起什么才敢说。",["注意","天赋","勇气","耐心"]],
    "c2025-4":["承认自己做不到和暴露弱点意思相近，后句换种说法。",["随时","换句话说","当然","恰恰相反"]],
    "c2025-5":["公开自己的弱点，想想这样做会给人怎样的感受。",["不现实","有欺骗性","令人疲倦","不舒服"]],
    "c2025-6":["看到可能失去控制，想想人会产生什么负面心情。",["怀疑","担忧","建议","秘密"]],
    "c2025-7":["先是别人开始帮忙，接着可能全盘接手，前者是条件。",["一旦","除非","虽然","在…之前"]],
    "c2025-8":["前面已经解释了几种顾虑，这里接着补充一条原因。",["理论","选择","因素","背景"]],
    "c2025-9":["和惹人烦并列，想想会给被求助的人带来什么麻烦。",["过度赞扬","表现胜过","重新评估","给人添麻烦"]],
    "c2025-10":["空后说为了得到帮助，回扣全文主动联系别人这件事。",["主动联系","安顿","翻转","回顾"]],
    "c2025-11":["往后找此类拒绝，倒推对方刚才怎样处理你的请求。",["拒绝","考虑","批评","评估"]],
    "c2025-12":["把拒绝往心里去，会把它看成哪一类关系信号？",["不必要","负面","奇怪","不切实际"]],
    "c2025-13":["后面开始给建议，目的是想办法跨过求助的障碍。",["解释","识别","预测","克服"]],
    "c2025-14":["显得无能是求助前的顾虑，想想人会有怎样的心理。",["否认","忘记","错过","害怕"]],
    "c2025-15":["前面怕显得无能，后面换成别人眼里你是什么样。",["伪装","认为","跟随","介绍"]],
    "c2025-16":["空后是过去求助的经历，实验要人把往事想起来。",["回想","分类","分析","比较"]],
    "c2025-17":["低估的是别人帮忙的意愿程度，空后还接不定式。",["勇敢","不赞同","愿意","犹豫"]],
    "c2025-18":["括号解释助人为什么让人感觉好，找正面评价。",["放松","意外","值得","费力"]],
    "c2025-19":["前面要记住这些道理，下面又加一条选人择时的建议。",["因此","也","最后","反而"]],
    "c2025-20":["别把拒绝当成针对你，也许对方只是时间安排太满。",["礼貌","自豪","忙碌","懒惰"]],
    "b2025-41":["面对不同听众反复解释，要让别人接受你的点子。","various audiences"],
    "b2025-42":["先找上司或先联合同事，比较两条推动方案的路径。","coalition"],
    "b2025-43":["先识别被批评的态度，再反过来想该怎样听取意见。","close-minded"],
    "b2025-44":["新想法是旧想法的后代，作者希望怎样看待前人的贡献？","grandchildren"],
    "b2025-45":["结尾直接说要乐观且现实。前面的表达方式都是例子。","optimistic"],
    "b2025":["保持积极","尊重过去","利用不同渠道","给它时间","主动邀请反对","推销想法","保持谦逊"],
    "t2018-1":["先交代谁接到作业，再说从哪儿挑什么。","A fifth grader gets","to select","from a list of occupations"],
    "t2018-2":["按勾选、补写、再勾选的顺序，末尾指科学家。","ticks","but quickly adds","selects it"],
    "t2018-3":["先写男孩相信什么，里面用“只要…就能…”串起。","The boy is convinced","if he reads enough","he can explore"],
    "t2018-4":["先接上文说他开始读，破折号后补阅读范围。","And so he reads","everything from","to science fiction novels"],
    "t2018-5":["先写痴迷程度，再写父母被迫立规矩，饭桌限定禁读场合。","He reads so passionately","his parents have to","at the dinner table"],
    "t2018-6":["先揭晓身份，再写阅读没停，末尾补成名后也一样。","That boy was","he hasn’t stopped reading","not even after becoming"],
    "t2018-7":["先交代过去读什么，后用他透露的年读量说明变化。","has changed from","he revealed","at least 50"],
    "t2018-8":["写选书理由时，把 they 换回前面的非虚构读物。","Gates chooses","because they explain","how the world works"],
    "t2018-9":["先把说话人提到句首，再写每本书开辟了什么。","Each book opens up","to explore","Gates says"],
    "t2019-1":["先找被低估的是谁，把国籍和职业放到姓名前。","underestimate","English writer James Herriot"],
    "t2019-2":["先写文风，再写读者产生的错觉，末尾指文风。","He had such","one might think","anyone could imitate it"],
    "t2019-3":["先写作者听过多少回，开引号后换成旁人的口气。","have I heard people say","I could write a book"],
    "t2019-4":["还在引号内，接着上句自夸，后半句找借口。","I just","haven’t the time"],
    "t2019-5":["引号已结束，换回作者点评，先落在“说”上。","Easily said"],
    "t2019-6":["沿用上句的短句节奏，把重音落在“做”上。","Not so easily","done"],
    "t2019-7":["先抽出他觉得不易，再把两段插话放回开头和引语前。","contrary to popular opinion","did not find it easy","as he put it"],
    "t2019-8":["天赋放前面让一步，再写成品靠哪三件事磨出来。","While he obviously had","the final, polished work","was the result of"],
    "t2019-9":["先写和同行一样的遭遇，转折后让挫折做主语。","Like the majority of authors","he had to suffer","but these made him"],
    "t2019-10":["先说一生所得，再缩到文学成就，末句承接前面。","Everything he achieved","was earned","his success in the literary field"],
    "t2020-1":["先把“一辈子”提到前面，保留 almost 的余地。","almost impossible","go through life","without experiencing"],
    "t2020-2":["先点出失败也有好处，再写谁能决定怎么看它。","the wonderful thing about failure","entirely up to us","how to look at it"],
    "t2020-3":["先写我们有选择，再补第一种看待失败的方式。","We can choose","to see failure as"],
    "t2020-4":["用“或者”接上一种看法，再把学习经历写成评价。","Or, we can","look at failure as","learning experience"],
    "t2020-5":["开头写每次遇到的情境，再写主动找什么教训。","Every time we fail","we can choose","to look for the lesson"],
    "t2020-6":["分号后解释重要在哪，用“靠这些教训”领两件事。","These lessons are very important","how we grow","how we keep from"],
    "t2020-7":["先译后半句的条件，再落到失败能否挡住我们。","Failures stop us","only if we let them"],
    "t2020-8":["先写失败帮人认识自己，再说这些认识原本难得到。","Failure can also teach us","things about ourselves","that we would never have learned"],
    "t2020-9":["先接举例，把发现的内容放后面，保留程度感。","For instance","help you discover","how strong"],
    "t2020-10":["先定共同主语，再用“或”接识别朋友和找到动力。","Failing at something","can help you discover","or help you find"],
    "t2021-1":["先写通常的看法，再让亲友作主语，说带来什么。","We tend to think","friends and family members","our biggest sources of"],
    "t2021-2":["先承接亲友的话题，再写陌生人交流带来的两种变化。","While that may well be true","researchers have also recently found","interacting with strangers actually brings"],
    "t2021-3":["先搭研究人员要求通勤者做什么，再补地点和出行方式。","researchers instructed","Chicago-area commuters","to strike up a conversation"],
    "t2021-4":["先分出交谈组和沉默组，再写哪组感觉更好。","participants who followed this instruction","felt better than","those who had been told"],
    "t2021-5":["先写人们回避交谈，再写顾虑，最后说明怕什么。","when we shy away","due to a misplaced anxiety","they might not want"],
    "t2021-6":["把这种想法接回上句，具体指怕陌生人不愿聊。","this belief","is false"],
    "t2021-7":["先写愿意聊，再递进到被关注的感受，保留可能性。","many people are","and may even be","to receive your attention"],
    "t2022-1":["前半说付出的努力，后半拿成画和最初设想作比。","Although we try","our paintings rarely turn out","as originally planned"],
    "t2022-2":["在 mean 处分开，后半先写原定目标，再说难如愿。","mean that","what you start out trying to achieve","may not come to life"],
    "t2022-3":["先写情绪上的失落，再用“反倒”带出可能的好处。","Although this can be","it turns out that","can actually be good"],
    "t2022-4":["先总说两点，再按学会应对、领悟道理分开写。","Unexpected results have","learn to deal with","and realise that"],
    "t2022-5":["先写人学会两件事，逗号后换主语，说哪种思维成为习惯。","learn to adapt","come up with","thinking outside the box will become"],
    "t2022-6":["先写能力有用，再把遇事的时间条件提到找办法之前。","skills are incredibly useful","find a solution","when a problem arises"],
    "t2023-1":["先交代年代和诗人，再把自然题材挂到诗作上。","In the late 18th century","became famous for","his poems about nature"],
    "t2023-2":["先写人和运动的关系，再写运动赞颂的对象。","one of the founders","a movement called Romanticism","which celebrated"],
    "t2023-3":["从诗人转到诗歌本身，用短判断句领起下文。","Poetry","is powerful"],
    "t2023-4":["让力量和节奏共同作主语，再沿读者的体验往下写。","Its energy and rhythm","transport them","make them see things differently"],
    "t2023-5":["先写用词手段，再写诗呈现的效果，最后两项落到读者感受。","Through carefully selected words and phrases","poems can be","moving and inspiring"],
    "t2023-6":["先说起源难考，再给出已知时长，最后追到文字之前。","when poetry began","but it has been around","even before"],
    "t2023-7":["把开头的代词换成诗歌，再写它过去的两项用途。","It was a way","to tell stories","and pass down history"],
    "t2023-8":["先写诗与歌的关系，后半把创作目的放在末尾。","closely related to song","even when written","usually created to"],
    "t2023-9":["把朗诵这个条件移到前面，再用“才”引出效果。","Poems really come to life","when they are recited"],
    "t2023-10":["开头承接上句的朗诵动作，后面交代为何更易懂。","This can also help","because","the rhythm and sounds"],
    "t2024-1":["先锁定句尾的集市，再按闻到、看到、听到铺开。","With the smell","stalls bursting","farmers’ markets are"],
    "t2024-2":["从集市给人机会起笔，依次接交谈、支持、购买。","to talk to","support your local economy","and pick up"],
    "t2024-3":["先写多久开一次、在哪摆摊，再说谁能直接卖给谁。","Farmers’ markets are","with outdoor stalls","to sell their food directly"],
    "t2024-4":["先讲集市如何随农时变化，再切到顾客能买到什么。","The size or regularity","depending on","and you’re likely to find"],
    "t2024-5":["先找谁多赚钱，再把中间环节的变化作为原因。","By cutting out","the farmers secure","for their produce"],
    "t2024-6":["先写购物者也有好处，再补他们看清的是钱的去向。","Shoppers also benefit","from seeing exactly","their money is going"],
    "t2025-1":["先用聊天口吻唤起共鸣，再按变慢、停住分两拍。","You know","the conversation slows","then there’s a pause"],
    "t2025-2":["把两次尴尬读成强调，后面接人慌了之后的反应。","It’s awkward","so awkward that","will panic and say anything"],
    "t2025-3":["用“难道每个人都”开头，保留对普遍性的追问。","Do we all","such silences","so stressful"],
    "t2025-4":["先交代研究对象，再转述旧研究，末尾补交谈的乐趣。","Researchers analysed","including an overview","even though"],
    "t2025-5":["先定停顿短的情境，再从说话人的感受写双方关系。","with short gaps","people feel more connected","to their conversation partners"],
    "t2025-6":["沿用上句的亲近感，先换成长停顿，再说感受如何变。","such feelings of connection","markedly dip","when entering a long gap"],
    "t2025-7":["先点明陌生人，按长停顿在前、换话题在后写。","Long gaps between strangers","are likely to be followed by","a change in topic"],
    "t2025-8":["先把场景换到朋友聊天，再作对比，语气留余地。","But the opposite","seems to be true","between friends"],
    "t2025-9":["把长停顿当时间背景，再写朋友的亲近感怎么变。","Long gaps there","saw increased connection"],
    "t2025-10":["先写朋友聊天时的较长停顿，再接这段空档能做什么。","Between friends","longer gaps seem to provide","for reflection and expression"]
  };
  function emphasize(text,parts){
    let pos=0,out='';
    for(const part of parts){
      const at=text.indexOf(part,pos);
      if(at<0)continue;
      out+=esc(text.slice(pos,at))+'<strong class="qg-core">'+esc(part)+'</strong>';
      pos=at+part.length;
    }
    return out+esc(text.slice(pos));
  }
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
      const key=o[0],value=o.slice(2).replace(/ Section Ⅱ Reading Comprehension$/,'').trim();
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
  function exercise(k,y,u,rec,i,link,guided=true){
    const q=u.qs[i],done=rec.done,chosen=done[i],size=u.qs.length;
    const trans=k==='t',cloze=k==='c',sub=u.type==='sub',label=trans?'句':'题';
    const row=guides[k+y+'-'+q.n],assist=guided&&row;
    const toggle=row?link('setGuide',guided?'关闭带读':'开启带读'):'';
    const gloss=assist&&(cloze?row[1]:guides['b'+y]);
    const hint=assist?'<div class="qg-gloss">'+esc(row[0])+'</div>':'';
    const prev=i?link('step:'+(i-1),'‹ 上一'+label):'';
    const todo=u.qs.findIndex((_,j)=>!done[j]);
    const next=i+1<size?link('step:'+(i+1),'下一'+label+' →','fb-go'):todo>=0?link('step:'+todo,'回未练处 →','fb-go'):link('back','回到目录','fb-go');
    const sel='<select id="fbStep" aria-label="切换题目">'+u.qs.map((v,j)=>'<option value="'+j+'" '+(j===i?'selected':'')+'>第 '+v.n+' '+label+(done[j]?trans?' · 已看':done[j]===v.note.a?' ✓':' ×':'')+'</option>').join('')+'</select>';
    const bar='<div class="fb-line">'+link('back','‹ '+names[k]+'目录')+'<span>'+y+' · '+topic[k][2025-y]+'</span>'+sel+'</div>';
    const nav='<div class="fb-line">'+prev+'<span>已练 '+Object.keys(done).length+' / '+size+'</span>'+next+'</div>';
    const para=(p,j)=>'<p lang="en"><small>'+ (j+1) +'　</small>'+esc(p)+'</p>';
    const fold=(title,body)=>'<details><summary>'+title+'</summary>'+body+'</details>';
    const on=(s)=>'<button type="button" class="fb-link" data-do="lesson" data-v="redo">'+s+'</button>';
    const cols=(text,questions)=>bar+'<div class="fb-twin fs-exercise"><article class="fb-sheet fb-study fs-context" tabindex="0">'+text+'</article><div class="fs-work">'+questions+nav+'</div></div>';
    if(trans){
      const phrase=assist?emphasize(q.text,row.slice(1)):esc(q.text);
      const context=u.qs.map((v,j)=>j===i?'<p lang="en"><mark>'+phrase+'</mark></p>':'<p lang="en">'+esc(v.text)+'</p>').join('');
      return cols(context,'<article class="fb-sheet fb-study"><div class="fb-line"><small>先口译，再对照</small>'+toggle+'</div><p lang="en">'+phrase+'</p>'+hint+
        (chosen?'<div class="fb-rule"><b>参考译文</b><p>'+esc(q.zh)+'</p></div><h2>这句怎么拆</h2><p>'+esc(q.tip)+'</p>'+on('遮住再译'):link('choose:seen','看拆句与译文','fb-go'))+
        '<div class="fs-mobile">'+fold('放回全文',context)+'</div></article>');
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
    const stem=cloze?blank(paragraphs[index]):assist&&sub?emphasize(q.stem,[row[1]]):esc(q.stem);
    const context=cloze?paragraphs.map(p=>'<p lang="en">'+blank(p)+'</p>').join(''):
      paragraphs.map((p,j)=>(chosen||assist)&&!sub&&cited.includes(j)?'<p lang="en"><mark>'+(assist?emphasize(p,[row[1]]):esc(p))+'</mark></p>':para(p,j)).join('');
    const extra=cloze?window.AV_E2_PLUS?.cloze?.[y]?.[y+'-'+q.n]:null;
    const options=q.choices.map((o,j)=>{
      const cls=!chosen?'':o.k===key?' correct':o.k===chosen?' wrong':'';
      return '<button type="button" class="fb-option'+cls+'" data-do="lesson" data-v="choose:'+o.k+'" '+(chosen?'disabled':'')+'><b>'+o.k+'</b><span lang="en">'+esc(o.t)+(gloss?'<small class="fs-gloss" lang="zh">'+esc(gloss[j])+'</small>':'')+'</span></button>';
    }).join('');
    const reason=chosen?'<article class="fb-sheet fb-study" id="fbSetReason"><h2 class="'+(chosen===key?'correct':'wrong')+'">'+
      (chosen===key?'答对了':'你选了 '+chosen+'　答案')+' '+key+' · '+esc(answer)+'</h2>'+
      (chosen!==key&&q.note.w?.[chosen]?'<div class="fb-miss">'+esc(q.note.w[chosen])+'</div>':'')+
      (cloze||sub?'':cited.map(j=>'<blockquote lang="en">'+esc(paragraphs[j])+'</blockquote>').join(''))+
      (extra?'<p class="fb-note">'+esc(extra.cue)+'</p>':'')+'<p>'+esc(extra?.tip||q.note.key)+'</p>'+on('重做本题')+'</article>':'';
    return cols(sub?context+'<p lang="en"><mark>'+stem+'</mark></p>':context,
      '<article class="fb-sheet fb-study"><div class="fb-line"><small>'+intro(k,y)+'</small>'+toggle+'</div><p class="'+(cloze||sub?'fs-mobile':'')+'" lang="en">'+stem+'</p>'+
      (chosen?'':assist?(cloze&&extra?'<p class="fs-anchor">'+esc(extra.cue)+'</p>':'')+hint:'<div class="fb-note">'+esc(cue(k,y,u,q))+'</div>')+
      (assist&&!chosen&&!sub&&!cloze?'<div class="fs-mobile">'+cited.map(j=>'<p lang="en">'+emphasize(paragraphs[j],[row[1]])+'</p>').join('')+'</div>':'')+
      '<div class="fs-mobile">'+fold(cloze?'看全文':sub?'看文章引言':'查阅原文',context)+'</div>'+options+'</article>'+reason);
  }
  return {names,paper,directory,exercise};
})();
