window.DECK=[
 {
  "id": "zt2025-11",
  "sub": "m",
  "title": "同箱概率",
  "from": "2025 真题 · 第 11 题",
  "mins": 2,
  "ask": "100 个小球中有 2 次品，将这 100 个球任意装 10 箱，每箱 10 个，则次品在同一箱的概率为( )。",
  "choices": [
   "1/5",
   "2/11",
   "1/10",
   "1/11",
   "9/100"
  ],
  "answer": "D",
  "hint": "把第一个次品放好，别急着算有多少种分箱法。",
  "why": "第一个次品占了一格。剩余 99 个位置等可能，只有同箱的 9 格符合要求。9/99 = 1/11。",
  "trap": "选 1/10 的问题在于把已经占用的格子还留在分母里。",
  "transfer": "改为 5 箱、每箱 20 个，同箱概率是多少？|19/99。分母不变，同箱空位改为 19。"
 },
 {
  "id": "zt2025-3",
  "sub": "m",
  "title": "等路程的平均速度",
  "from": "2025 真题 · 第 3 题",
  "mins": 2,
  "ask": "某人骑车从甲地前往乙地，前三分之一的路程平均速度是 12km/h，中间三分之一路程的平均速度是 18km/h，后三分之一路程的平均速度为 12km/h，此人全程的平均速度是( )。",
  "choices": [
   "12.5km/h",
   "13km/h",
   "13.5km/h",
   "14km/h",
   "14.5km/h"
  ],
  "answer": "C",
  "hint": "给每段设一个同时被 12 和 18 整除的长度。",
  "why": "设每段 36 公里。三段分别骑 3、2、3 小时，108 ÷ 8 = 13.5。",
  "trap": "14 是三段等时间时的结果。等路程时，慢的路段占用更多时间。",
  "transfer": "改成三段各骑一小时呢？|14 km/h。总路程 42 公里，用时 3 小时。"
 },
 {
  "id": "zt2024-4",
  "sub": "m",
  "title": "分式最值",
  "from": "2024 真题 · 第 4 题",
  "mins": 2,
  "ask": "函数 f(x)=(x⁴ + 5x² + 16) / x² 的最小值为( )。",
  "choices": [
   "12",
   "13",
   "14",
   "15",
   "16"
  ],
  "answer": "B",
  "hint": "先逐项除以 x²，找乘积不变的两项。",
  "why": "化成 x² + 16/x² + 5。前两项为正，和至少是 2√16 = 8。取 x = ±2 时两项相等，最小值 13。",
  "trap": "下界能否取到要代回定义域检查。",
  "transfer": "如果限定 x > 2，13 还是最小值吗？|不是。此时两项不能相等，13 是下确界，函数无最小值。"
 },
 {
  "id": "zt2025-1",
  "sub": "m",
  "title": "等体积混合",
  "from": "2025 真题 · 第 1 题",
  "mins": 2,
  "ask": "两瓶酒精溶液体积相同，酒精与水的体积之比分别为 1:2 和 2:3，将这两瓶酒精混合，酒精与水的体积之比为( )。",
  "choices": [
   "7:13",
   "11:19",
   "23:37",
   "3:5",
   "5:7"
  ],
  "answer": "B",
  "hint": "两瓶的总份数是 3 和 5。让每瓶都是 15 份。",
  "why": "第一瓶酒精 5、水 10，第二瓶酒精 6、水 9。合计 11 比 19。",
  "trap": "把 1∶2 与 2∶3 直接相加，会把两瓶当成不同体积。",
  "transfer": "若等量的是酒精呢？|酒精各取 2 份，水分别 4 和 3 份，混合为 4∶7。"
 },
 {
  "id": "zt2016-16",
  "sub": "m",
  "title": "加权平均的充分条件",
  "from": "2016 真题 · 第 16 题",
  "mins": 2,
  "ask": "已知某公司的男员工的平均年龄和女员工的平均年龄，则能确定该公司员工的平均年龄。\n① 已知该公司员工的人数\n② 已知该公司男、女员工的人数之比",
  "choices": [
   "仅条件①充分",
   "仅条件②充分",
   "联合才充分",
   "各自都充分",
   "联合仍不充分"
  ],
  "answer": "B",
  "hint": "先写总平均的式子，看看人数能否约掉。",
  "why": "假设男女平均年龄分别为 30 和 40。总数同为 10，男女各半得 35，男 8 女 2 得 32。①不够。男女比若为 a∶b，总平均恒为 (30a+40b)/(a+b)。②足够。",
  "trap": "只需一个反例否掉①。男女平均年龄恰好相等是特例。",
  "transfer": "只给男女员工人数之差为 2 是否充分？|不充分。4∶2 与 6∶4 的差都为 2，权重不同。"
 },
 {
  "id": "zt2024-7",
  "sub": "m",
  "title": "正整数分配",
  "from": "2024 真题 · 第 7 题",
  "mins": 2,
  "ask": "已知 m,n,k 都是正整数，若 m+n+k=10，则 m,n,k 的取值方法有( )。",
  "choices": [
   "21 种",
   "28 种",
   "36 种",
   "45 种",
   "55 种"
  ],
  "answer": "C",
  "hint": "把 10 个单位排好，隔板不能放两端。",
  "why": "9 个内部空隙中选 2 个不同空隙，三段依次对应 m、n、k。9 × 8 ÷ 2 = 36。",
  "trap": "变量有顺序，不必再乘 3!。分段本身已经区分了变量。",
  "transfer": "改为非负整数呢？|每人先虚加 1，总量变成 13，在 12 个空隙中选 2 个，得 66。"
 },
 {
  "id": "zt2026-3",
  "sub": "m",
  "title": "距离范围",
  "from": "2026 真题 · 第 3 题",
  "mins": 2,
  "ask": "若实数 x, y 满足 x² + y² ≤ 1，则 √((x−2)² + y²) 的取值范围是( )。",
  "choices": [
   "[0, 1]",
   "[1, 2]",
   "[1, 3]",
   "[1, 4]",
   "[2, 3]"
  ],
  "answer": "C",
  "hint": "根号内是点 (x,y) 到哪个定点的距离平方？",
  "why": "动点在单位圆盘内，定点为 (2,0)。最近点 (1,0)，最远点 (−1,0)。沿直径移动能取遍 1 到 3。",
  "trap": "定点在圆外，不能把距离下界写成 0。",
  "transfer": "定点移到 (0.5,0) 呢？|在圆盘内，下界为 0，上界为 1.5。"
 },
 {
  "id": "zt2026-9",
  "sub": "m",
  "title": "对称式降元",
  "from": "2026 真题 · 第 9 题",
  "mins": 2,
  "ask": "已知 x, y 为实数，xy + x + y = 10，x²y + xy² = 24，则 x² + y² = ( )。",
  "choices": [
   "4",
   "28",
   "34",
   "44",
   "52"
  ],
  "answer": "B",
  "hint": "令和为 s、积为 p。第二式能提取公因式。",
  "why": "令 s=x+y，p=xy。则 s + p = 10，sp = 24，所以 s、p 为 4 和 6。若 s=4、p=6，则 s²−4p<0，无实数根。故 s=6、p=4，所求 s²−2p=28。",
  "trap": "换元后别丢掉 x、y 为实数的限制。",
  "transfer": "和为 5 时，两个实数之积最多是多少？|由 25−4p ≥ 0，最大为 25/4。"
 },
 {
  "id": "zt2024-14",
  "sub": "m",
  "title": "固定第一个人的选择",
  "from": "2024 真题 · 第 14 题",
  "mins": 2,
  "ask": "有 4 种不同的颜色，甲、乙两人各随机选 2 种，则两人颜色完全相同的概率为( )。",
  "choices": [
   "1/6",
   "1/9",
   "1/12",
   "1/18",
   "1/36"
  ],
  "answer": "A",
  "hint": "甲无论选哪两色，乙面对的情况相同。",
  "why": "固定甲的一组颜色。乙从 4 色中选 2 色，共 6 组，只有 1 组完全相同。",
  "trap": "若分母用 36，分子也应当数 6 种相同的组合。",
  "transfer": "恰好一种颜色相同呢？|甲选中的两色里挑 1 个，没选的两色里挑 1 个，4/6 = 2/3。"
 },
 {
  "id": "zt2025-9",
  "sub": "m",
  "title": "周期求和",
  "from": "2025 真题 · 第 9 题",
  "mins": 2,
  "ask": "1+2-3+4+5-6+7+8-9+…+97+98-99=( )。",
  "choices": [
   "1536",
   "1551",
   "1568",
   "1584",
   "1617"
  ],
  "answer": "D",
  "hint": "按符号每三项分组。先算前两组。",
  "why": "每组为 (3k−2)+(3k−1)−3k = 3k−3。共 33 组，首项 0，末项 96，和为 33 × 48 = 1584。",
  "trap": "末项是 97+98−99，别把末组写成 99。",
  "transfer": "再接 +100+101−102 呢？|多 99，得 1683。"
 },
 {
  "id": "g2022-32",
  "sub": "l",
  "title": "反设查冲突",
  "from": "2022 管理类真题 · 第 32 题",
  "mins": 2,
  "ask": "关于张、李、宋、孔4 人参加植树活动的情况如下：\n（1）张、李、孔至少有2 人参加；\n（2）李、宋、孔至多有2 人参加；\n（3）如果李参加，那么张、宋两人要么都参加，要么都不参加。根据以上陈述，以下哪项是不可能的？",
  "choices": [
   "宋、孔都参加。",
   "宋、孔都不参加。",
   "李、宋都参加。",
   "李、宋都不参加。",
   "李参加、宋不参加。"
  ],
  "answer": "B",
  "hint": "先试能让第一条强制选出两人的选项。",
  "why": "假定宋、孔都不参加。第一条迫使张、李都参加。第三条随即要求张和宋同去同留，与假定矛盾。",
  "trap": "第二条的“至多”允许零人或一人，不能直接译成恰好两人。",
  "transfer": "若李参加、宋不参加，谁必须参加？|第三条迫使张不参加，第一条再迫使孔参加。"
 },
 {
  "id": "g2024-47",
  "sub": "l",
  "title": "名额反推",
  "from": "2024 管理类真题 · 第 47 题",
  "mins": 2,
  "ask": "某大学从候选人甲、乙、丙、丁、戊、己、庚7 人中选出3 人作为本年度优秀教师。已知：\n（1）甲、丙、丁、戊、己中至多有2 人入选；\n（2）若戊、己都没有入选，则丁、庚也都没有入选；\n（3）若乙、庚中至少有1 人没入选，则甲、丙都入选。根据上述信息，可以得出以下哪项？",
  "choices": [
   "甲入选。",
   "乙入选。",
   "丙入选。",
   "戊入选。",
   "庚入选。"
  ],
  "answer": "B",
  "hint": "假设乙落选，再数甲丙占用了几个名额。",
  "why": "乙落选则甲丙必选。由①，丁戊己都不能选。由②，庚也不能选。只剩甲丙，凑不齐三人，故乙必选。",
  "trap": "③是充分条件。甲丙入选不能反推乙庚有人落选。",
  "transfer": "庚一定入选吗？|甲乙丙三人就是不选庚的可行解。"
 },
 {
  "id": "g2020-30",
  "sub": "l",
  "title": "结构相似",
  "from": "2020 管理类真题 · 第 30 题",
  "mins": 2,
  "ask": "考生若通过考试并且体检合格，则将被录取。因此，如果李铭考试通过，但未被录取，那么他一定体检不合格。\n以下哪项与以上论证方式最为相似？",
  "choices": [
   "若明天是节假日并且天气晴朗，则小吴将去爬山。因此，如果小吴未去爬山，那么第二天一定不是节假日或者天气不好。",
   "一个数若能被3 整除且能被5 整除，则这个数能被15 整除。因此，一个数若能被3 整除但不能被5 整除，则这个数一定不能被15 整除。",
   "甲单位员工若去广州出差并且是单人前往，则均乘坐高铁。因此，甲单位小吴如果去广州出差，但未乘坐高铁，那么他一定不是单人前往。",
   "若现在是春天并且雨水充沛，则这里野草丰美。因此，如果这里野草丰美，但雨水不充沛，那么现在一定不是春天。",
   "一壶茶若水质良好且温度适中，则一定茶香四溢。因此，如果这壶茶水质良好且茶香四溢，那么一定温度适中。"
  ],
  "answer": "C",
  "hint": "把人名换成字母，保留每个条件的正负。",
  "why": "A 且 B 推 C。已知 A 和非 C，推出非 B。C 项中依次是去广州、单人前往、乘高铁。",
  "trap": "A 项只给了非 C，结论为非 A 或非 B。虽然有效，结构却差了一步。",
  "transfer": "仅知未录取，能否判定体检不合格？|不能。也可能考试未通过。"
 },
 {
  "id": "g2022-28",
  "sub": "l",
  "title": "互斥组占位",
  "from": "2022 管理类真题 · 第 28 题",
  "mins": 2,
  "ask": "退休在家的老王今晚在“焦点访谈”“国家记忆”“自然传奇”“人物故事”“纵横中国”这5 个节目中选择了3 个节目观看。老王对观看的节目有如下要求：\n（1）如果观看“焦点访谈”，就不观看“人物故事”；\n（2）如果观看“国家记忆”，就不观看“自然传奇”。根据上述信息，老王一定观看了如下哪个节目？",
  "choices": [
   "纵横中国。",
   "国家记忆。",
   "自然传奇。",
   "人物故事。",
   "焦点访谈。"
  ],
  "answer": "A",
  "hint": "把不能同时看的节目各圈成一对。",
  "why": "焦点与人物最多选一个，国家与自然最多选一个。两组上限合计 2，要看 3 个节目只能补上纵横中国。",
  "trap": "每对不是天然恰选一个。恰选一个来自总数必须为 3。",
  "transfer": "只选 2 个时还必须看纵横中国吗？|不必。焦点访谈与国家记忆就是反例。"
 },
 {
  "id": "g2019-43",
  "sub": "l",
  "title": "区分说话人",
  "from": "2019 管理类真题 · 第 43 题",
  "mins": 2,
  "ask": "甲：上周去医院，给我看病的医生竟然还在抽烟。\n乙：所有抽烟的医生都不关心自己的健康，而不关心自己健康的人也不会关心他人的健康。\n甲：是的，不关心他人健康的医生没有医德。我今后再也不会让没有医德的医生给我看病了。\n根据上述信息，以下除了哪项，其余各项均可得出？",
  "choices": [
   "甲认为上周给他看病的医生不会关心甲的健康。",
   "乙认为上周给甲看病的医生不会关心乙的健康。",
   "乙认为上周给甲看病的医生没有医德。",
   "甲认为上周给他看病的医生不会关心医生自己的健康。",
   "甲认为他不会再找抽烟的医生看病。"
  ],
  "answer": "C",
  "hint": "在每个推理箭头上标出是谁说的。",
  "why": "乙的推理只到“不关心他人健康”。从这一步到“没有医德”由甲提出，乙没有表态。因此无法将最后的判断归给乙。",
  "trap": "甲说“是的”承接了乙的前提，不能倒过来当作乙同意甲后面的话。",
  "transfer": "若乙又说“我也认为这种人没有医德”，原来的缺口还在吗？|不在。最后一段判断也有了乙的明确表态。"
 },
 {
  "id": "g2022-39",
  "sub": "l",
  "title": "选项代入",
  "from": "2022 管理类真题 · 第 39 题",
  "mins": 2,
  "ask": "节日将至，某单位拟为员工发放福利品，每人可在甲、乙、丙、丁、戊、己、庚7 种商品中选择其中的4 种进行组合，且每种组合还需满足如下要求：\n（1）若选甲，则丁、戊、庚三种中至多选其一；\n（2）若丙、己至少选一种，则必选乙但不能选戊。根据以上信息，可以推出以下哪项？",
  "choices": [
   "甲、丁、戊、己。",
   "乙、丙、丁、戊。",
   "甲、乙、戊、庚。",
   "乙、丁、戊、庚。",
   "甲、丙、丁、己。"
  ],
  "answer": "D",
  "hint": "先圈同时出现戊和丙或己的组合。",
  "why": "A、B 都违反②。C 选甲又选戊庚，违反①。E 选丙己却没有乙。D 既无甲也无丙己，两个限制都未触发。",
  "trap": "条件没触发时，不能反过来强加结论。",
  "transfer": "把 D 的庚换成己，哪里冲突？|己入选要求不选戊，而组合里仍有戊。"
 },
 {
  "id": "g2022-36",
  "sub": "l",
  "title": "必要条件与人群范围",
  "from": "2022 管理类真题 · 第 36 题",
  "mins": 2,
  "ask": "H 市医保局发出如下公告：自即日起，本市将新增医保电子凭证就医结算，社保卡将不再作为就医结算的唯一凭证。本市所有定点医疗机构均已实现医保电子凭证的实时结算；本市参保人员可凭医保电子凭证就医结算，但只有将医保电子凭证激活后才能扫码使用。\n以下哪项最符合上述H 市医保局的公告内容？",
  "choices": [
   "H 市非定点医疗机构没有实现医保电子凭证的实时结算。",
   "可使用医保电子凭证结算的医院不一定都是H 市的定点医疗机构。",
   "凡持有社保卡的外地参保人员，均可在H 市定点医疗机构就医结算。",
   "凡已激活医保电子凭证的外地参保人员，均可在H 市定点医疗机构使用医保电子凭证扫码就医。",
   "凡未激活医保电子凭证的本地参保人员，均不能在H 市定点医疗机构使用医保电子凭证扫码结算。"
  ],
  "answer": "E",
  "hint": "固定“本市参保人员”，把扫码和激活连成箭头。",
  "why": "扫码使用 → 已激活。逆否为未激活 → 不能扫码。E 与此一致。",
  "trap": "公告没有说明非定点机构或外地人员的具体规则，不能把适用对象扩大。",
  "transfer": "激活就必定完成了扫码结算吗？|不能推出。激活是前提，不代表已经使用。"
 },
 {
  "id": "g2019-39",
  "sub": "l",
  "title": "评价对象错位",
  "from": "2019 管理类真题 · 第 39 题",
  "mins": 2,
  "ask": "作为一名环保爱好者，赵博士提倡低碳生活，积极宣传节能减排。但我不赞同他的做法，因为，作为一名大学老师，他这样做，占用了大量科研时间，到现在连副教授都没评上。他的观点怎么能令人信服呢？\n以下哪项论证中的错误和上述最为相似？",
  "choices": [
   "公司的绩效奖励制度是为了充分调动广大员工的积极性，它对所有员工都是公平的。如果有人对此有不同意见，则说明他反对公平。",
   "最近听说你对单位的管理制度提了不少意见，这真是令人难以置信！单位领导对你差吗？这么做分明是和单位领导过不去。",
   "有一种观点认为，只有直接看到的事物才能确信其存在。但是没有人可以看到质子、电子。而这些都被科学证明是客观存在的。所以该观点是错误的。",
   "张某提出要同工同酬，主张在质量相同的情况下，不分年龄、级别，一律按件计酬，她这样说话不就是因为她年轻、级别低吗？其实，她是在为自己谋利益。",
   "单位任命李某担任信息科科长，听说你对此有意见。大家都没有提意见，只有你一个人有意见，看来你是有问题的。"
  ],
  "answer": "D",
  "hint": "原论证质疑的是主张本身，理由谈的是什么？",
  "why": "用赵博士的个人晋升情况否定低碳主张。D 同样用发言者个人利益去质疑同工同酬，均未评价主张的依据。",
  "trap": "E 诉诸多数人的沉默。它也攻击人，但理由的结构不同。",
  "transfer": "若主张者确实能获益，主张就必然错误吗？|不能。利益关系值得核查，主张仍需独立评价。"
 },
 {
  "id": "lz2024g-3",
  "sub": "w",
  "title": "单位增员，全国就增员？",
  "from": "2024 论效 · 推理摘编",
  "ask": "如今不少单位出台措施引进越来越多人才 → 我国人才数量必将大幅增长 → 国家更加富强\n\n写一个反驳段。保留原文事实，推翻它的必然性。",
  "hint": "画两家单位，让同一个人在两家之间流动。",
  "why": "各单位引进的人才可能本来就在国内任职。甲单位从乙单位引进一名工程师，甲多一人，乙少一人，全国总量并未改变。若不区分国内流动与新增人才，就无法由单位引才推出全国人才大增。",
  "checks": [
   "明确单位和全国两个范围",
   "举出国内流动的反例",
   "回扣总量无法推出"
  ],
  "mins": 3
 },
 {
  "id": "lz2026g-1",
  "sub": "w",
  "title": "能做到与只能这样做",
  "from": "2026 论效 · 推理摘编",
  "ask": "租用相机可以及时体验新款相机，因此，不租就无法及时体验新款相机。\n\n写一个反驳段。保留原文事实，推翻它的必然性。",
  "hint": "保留租赁的好处，找出另一条实现同一目标的路。",
  "why": "租用相机确实能让人及时体验新款，但这只说明租赁是一种可行途径。消费者也可能通过门店试用、向朋友借用等方式体验新品。因此，不租就无法及时体验的判断仍缺少依据。",
  "checks": [
   "承认原理由可能成立",
   "写出另一条可行路径",
   "指出把充分条件当作必要条件"
  ],
  "mins": 3
 },
 {
  "id": "lz2023g-1",
  "sub": "w",
  "title": "寿命与劳动能力",
  "from": "2023 论效 · 推理摘编",
  "ask": "2019年人均预期寿命达77.3岁 → 老年人健康水平大大提高 → 完全有能力继续工作\n\n写一个反驳段。保留原文事实，推翻它的必然性。",
  "hint": "把出生时的平均预期寿命与老年阶段的身体状况分开。",
  "why": "人均预期寿命的提高，可能部分来自婴幼儿死亡率的下降。即使老年人的寿命延长，也可能增加的是带病生存的年数。要判断他们能否继续工作，还需了解健康状况和岗位负荷。",
  "checks": [
   "区分寿命和健康",
   "给出一个具体替代解释",
   "回到能否工作"
  ],
  "mins": 3
 },
 {
  "id": "lz2024g-0",
  "sub": "w",
  "title": "从小学算起合理吗？",
  "from": "2024 论效 · 推理摘编",
  "ask": "十年树木、百年树人；小学到大学至少十五六年 → 靠自己单位培养根本不能解决当务之急\n\n写一个反驳段。保留原文事实，推翻它的必然性。",
  "hint": "比较两个培养过程的起点和终点。",
  "why": "从小学到大学的教育面向基础知识和专业素养，单位培训却可能只需让已有专业基础的员工掌握一道新工序。两者起点、目标不同，不能用前者的年限断定后者无法解决眼前的人才短缺。",
  "checks": [
   "对照两类培养对象",
   "举出见效快的岗位训练",
   "回扣时间推断"
  ],
  "mins": 3
 },
 {
  "id": "lz2024g-1",
  "sub": "w",
  "title": "部分流失能否否定培养？",
  "from": "2024 论效 · 推理摘编",
  "ask": "一些企业人才跳槽、一些高校优秀毕业生出国 → 只着眼培养只能为他人作嫁衣\n\n写一个反驳段。保留原文事实，推翻它的必然性。",
  "hint": "先圈数量词，再看培养结束到离职之间发生了什么。",
  "why": "一些人才跳槽，并不说明多数受训员工都会离开。即使有人离职，也可能已经在任职期间创造了超过培训成本的收益。缺少留任比例和实际回报，不能认定培养只会让其他单位受益。",
  "checks": [
   "找出部分与全部的跳跃",
   "提出离职前已有贡献",
   "说明缺少哪项数据"
  ],
  "mins": 3
 },
 {
  "id": "ls2026",
  "sub": "w",
  "title": "复盘时的视角偏差",
  "from": "2026 论说 · 材料节选",
  "ask": "在观看足球比赛时，观众们经常会责怪球员有更好的进球路径，却选择了不合格的路径，事实上，球员在球场上处在瞬息万变的激烈战斗中，没有观众所具有的全景视角。\n\n从材料提炼一个分论点，用具体情境展开一段。",
  "hint": "把比赛换成一次抢修。复盘时知道的事，当时也知道吗？",
  "why": "评价一次决策，应先还原决策者当时能获得的信息。设备突然停机，值班员只看到电机过热报警，便先检查电机。事后调齐各处记录，才发现上游水泵早已停转。若水泵数据当时只在另一间控制室显示，批评值班员没有先查水泵，就忽略了他和复盘者之间的信息差。",
  "checks": [
   "提出一个可讨论的观点",
   "交代当事人当时掌握的信息",
   "说明事后新增的信息怎样影响评价"
  ],
  "mins": 4
 },
 {
  "id": "ls2025",
  "sub": "w",
  "title": "标准什么时候失灵？",
  "from": "2025 论说 · 材料节选",
  "ask": "通常情况下，人们都希望被他人认可，被社会承认。这种心理会促使他们去接受某种评价标准，因为只有接受了标准并身体力行，他们才能被社会肯定，否则便会被认为不合群。\n\n从材料提炼一个分论点，用具体情境展开一段。",
  "hint": "用一个会诱发错误行为的指标，把“认同”与“目的”分开。",
  "why": "评价标准能提供行动方向，但当指标偏离目标时，追求认同也可能损害目标。若客服只按结单速度受奖，就可能赶在问题解决前关闭工单。企业还需追踪重复投诉，防止好看的数字掩盖服务退步。",
  "checks": [
   "说明标准的正面作用",
   "具体写出激励如何改变行为",
   "修正措施针对问题"
  ],
  "mins": 4
 },
 {
  "id": "ls2024",
  "sub": "w",
  "title": "发散之后怎样收束？",
  "from": "2024 论说 · 材料节选",
  "ask": "发散性思维是指不依常规，寻求变异和多种答案的思维形式。具有这种思维形式的人，其言行往往会与众不同。\n\n从材料提炼一个分论点，用具体情境展开一段。",
  "hint": "先给两种替代方案，再写用什么标准淘汰一种。",
  "why": "发散思维扩大了选择范围，判断力则决定方案能否落地。为缩短排队时间，门店既可增设柜台，也可将取货与咨询分流。若拥堵主要来自少量复杂咨询，分流就可能比扩招更有效。",
  "checks": [
   "把发散和判断联系起来",
   "给出两条解决路径",
   "用条件解释取舍"
  ],
  "mins": 4
 },
 {
  "id": "ls2023",
  "sub": "w",
  "title": "指挥与管理如何类比？",
  "from": "2023 论说 · 材料节选",
  "ask": "人们常说\"领导艺术\"，可见领导与艺术之间存在着某种相似点，如领导一个团队完成某项任务就和指挥一个乐队演奏某首乐曲一样。\n\n从材料提炼一个分论点，用具体情境展开一段。",
  "hint": "找对应关系，别停在“领导像指挥”。",
  "why": "组织协作需要明确各自介入的时机。正如乐手按指挥的提示进入，产品团队也要约定设计何时定稿、测试何时介入。若需求尚未稳定就大规模开发，各组即使都很勤奋，也会在返工中抵消努力。",
  "checks": [
   "找到两种情境共同的机制",
   "迁移到具体管理行为",
   "说明缺少协调的后果"
  ],
  "mins": 4
 },
 {
  "id": "ls2021",
  "sub": "w",
  "title": "责任心和判断力如何互补？",
  "from": "2021 论说 · 材料节选",
  "ask": "我国著名实业家穆藕初在《实业与教育之关系》中指出教育最重要之点在道德教育（如责任心和公共之心养成、机械心之拔除）和科学教育（如观察力、推论力、判断力之养成），完全受这两种教育，实业中坚人才由此产生。\n\n从材料提炼一个分论点，用具体情境展开一段。",
  "hint": "让两种能力分别缺席一次。",
  "why": "遇到异常检测数据，只有责任心而不会核查方法，质检员可能把仪器误差当成产品缺陷。懂得复核却缺少责任心，又可能为了按时交货而隐瞒真实风险。可靠的职业判断既需要辨明事实，也需要愿意承担报告事实的代价。",
  "checks": [
   "分别解释两种能力",
   "同一场景下对照",
   "结论回应人才培养"
  ],
  "mins": 4
 },
 {
  "id": "2024-21",
  "sub": "e",
  "title": "定位作者的主张",
  "from": "2024 阅读 · 第 21 题",
  "ask": "Coyle argues in her new book that economic growth should",
  "text": "In her new book Cogs and Monsters: What Economics Is, and What It Should Be, Diane Coyle, an economist at Cambridge University, argues that the digital economy requires new ways of thinking about progress. “Whatever we mean by the economy growing, by things getting better, the gains will have to be more evenly shared than in the recent past,” she writes. “An economy of tech millionaires or billionaires and gig workers, with middle-income jobs undercut by automation, will not be politically sustainable.”",
  "choices": [
   "give rise to innovations.",
   "diversify career choices.",
   "benefit people equally.",
   "be promoted forcefully."
  ],
  "answer": "C",
  "hint": "在原文里找到与题干主语相同的句子，再比较它的谓语。",
  "why": "gains 对应 benefit，more evenly shared 对应分配更公平。四项中 C 最接近。",
  "trap": "equally 比原文语气略强。比较四项，别因一处不完全等值就改选没有文本依据的选项。",
  "evidence": "the gains will have to be more evenly shared",
  "mins": 2
 },
 {
  "id": "2024-22",
  "sub": "e",
  "title": "目的和长期结果",
  "from": "2024 阅读 · 第 22 题",
  "ask": "According to Paragraph 2, digital technologies should be used to",
  "text": "Improving living standards and increasing prosperity for more people will require greater use of digital technologies to boost productivity in various sectors, including health care and construction, says Coyle. But people can’t be expected to embrace the changes if they’re not seeing the benefits — if they’re just seeing good jobs being destroyed.",
  "choices": [
   "bring about instant prosperity.",
   "reduce people’s workload.",
   "raise overall work efficiency.",
   "enhance cross-sector cooperation."
  ],
  "answer": "C",
  "hint": "在原文里找到与题干主语相同的句子，再比较它的谓语。",
  "why": "to 后直接给出技术的用途。productivity 对应 work efficiency，various sectors 对应 overall。",
  "trap": "繁荣是较远目标，原文没有 instant。多个行业各自提升生产率也不等于行业间合作。",
  "evidence": "to boost productivity in various sectors",
  "mins": 2
 },
 {
  "id": "2023-21",
  "sub": "e",
  "title": "识别观点归属",
  "from": "2023 阅读 · 第 21 题",
  "ask": "The RHS thinks that plastic grass",
  "text": "In the quest for the perfect lawn, homeowners across the country are taking a shortcut—and it is the environment that is paying the price. About eight million square metres of plastic grass is sold each year but opposition has now spread to the highest gardening circles. The Chelsea Flower Show has banned fake grass from this year’s event, declaring it to be not part of its ethos. The Royal Horticultural Society (RHS), which runs the annual show in west London, says it has introduced the ban because of the damage plastic grass does to the environment and biodiversity.",
  "choices": [
   "is harmful to the environment",
   "is a hot topic in gardening circles",
   "is overpraised in the annual show",
   "is ruining the view of west London"
  ],
  "answer": "A",
  "hint": "在原文里找到与题干主语相同的句子，再比较它的谓语。",
  "why": "RHS 是表态者，because of 引出禁用理由。damage 和 harmful 对应。",
  "trap": "gardening circles 出现在背景句。题干问的是 RHS 如何看待假草。",
  "evidence": "the damage plastic grass does to the environment and biodiversity",
  "mins": 2
 },
 {
  "id": "2022-22",
  "sub": "e",
  "title": "把过程概括为系统",
  "from": "2022 阅读 · 第 22 题",
  "ask": "Larry Brown is excited about his progress in",
  "text": "“I’m excited about our progress,” says Brown, who harvests eggs for Denver-based Nest Fresh Eggs and is adding more cover crops that draw worms and crickets for the chickens to eat. The birds’ waste then fertilizes fields. Such improvements “allow our hens to forage for higher-quality natural feed that will be good for the land, the hens, and the eggs that we supply to our customers.”",
  "choices": [
   "reducing the damage of worms.",
   "accelerating the disposal of waste.",
   "creating a sustainable system.",
   "attracting customers to his products."
  ],
  "answer": "C",
  "hint": "在原文里找到与题干主语相同的句子，再比较它的谓语。",
  "why": "作物吸引虫子，鸡吃虫子，鸡粪又给农田施肥。把三步连成循环，就能对应 sustainable system。",
  "trap": "虫子是食物而非要消灭的害虫。customers 是产品的接收者，文中没有获客目标。",
  "evidence": "The birds’ waste then fertilizes fields.",
  "mins": 2
 },
 {
  "id": "2025-t-2-1",
  "sub": "e",
  "title": "让步从句的指代",
  "from": "2025 英译汉 · 句子节选",
  "ask": "Researchers analysed the frequency and impact of gaps greater than 2 seconds during conversations, including an overview of previous studies which indicate that the fear of awkward silences can be so extreme that people avoid talking to strangers, even though doing so is likely to be an enjoyable experience.",
  "hint": "先译 Researchers analysed 后的两个宾语，再拆 so … that 和 even though。",
  "why": "研究人员分析了对话中超过 2 秒的间隔出现的频率及其影响，并综述了以往的研究；这些研究表明，对尴尬沉默的恐惧可能极其强烈，以至于人们会回避与陌生人交谈，尽管与陌生人交谈很可能是一次愉快的经历。",
  "checks": [
   "交代大于两秒的停顿及其频率和影响",
   "保留恐惧导致回避的因果",
   "doing so 回指与陌生人交谈"
  ],
  "mins": 3
 },
 {
  "id": "2024-t-2-2",
  "sub": "e",
  "title": "频率与季节变化",
  "from": "2024 英译汉 · 句子节选",
  "ask": "The size or regularity of markets can vary from season to season, depending on the area’s agricultural calendar, and you’re likely to find different produce on sale at different times of the year.",
  "hint": "size 和 regularity 并列。depending on 说明变化的依据。",
  "why": "市集的规模或举办频率会随季节变化，取决于当地的农事日历；一年中不同时节，你能买到的农产品也不相同。",
  "checks": [
   "规模与频率均译出",
   "保留当地农时这一条件",
   "译出不同季节供应不同"
  ],
  "mins": 3
 },
 {
  "id": "2024-t-1-1",
  "sub": "e",
  "title": "长状语先拆再合",
  "from": "2024 英译汉 · 句子节选",
  "ask": "With the smell of coffee and fresh bread floating in the air, stalls bursting with colourful vegetables and tempting cheeses, and the buzz of friendly chats, farmers’ markets are a feast for the senses.",
  "hint": "找主句 farmers’ markets are …，再按嗅觉、视觉、听觉还原前三组。",
  "why": "空气中飘着咖啡和新烤面包的香气，摊位上堆满了色彩缤纷的蔬菜和诱人的奶酪，还有友好交谈的嗡嗡声——农夫市集是一场感官的盛宴。",
  "checks": [
   "按感官组织三组细节",
   "说明是农夫市集",
   "译出 a feast for the senses 的比喻"
  ],
  "mins": 3
 },
 {
  "id": "letter23",
  "sub": "e",
  "title": "推荐信要做取舍",
  "from": "2023 小作文 · 任务改编",
  "ask": "朋友喜欢动手制作，正在艺术展与机器人展之间犹豫。用三句英文推荐其中一个，理由必须和对方的兴趣相关。",
  "hint": "明确选择 → 具体活动 → 与兴趣的联系。",
  "why": "I would recommend the robotics exhibition. Since you enjoy building things, you might like the workshop where visitors assemble a small robot. The art show sounds interesting too, but the workshop would give you a chance to test your own designs.",
  "checks": [
   "首句做出选择",
   "写出具体活动",
   "解释为什么适合收信人"
  ],
  "mins": 3
 },
 {
  "id": "letter24",
  "sub": "e",
  "title": "告知计划并征求意见",
  "from": "2024 小作文 · 任务改编",
  "ask": "你和同伴将调研校园附近的古建筑保护情况。写邮件正文，给出计划，并提出一个便于对方回答的问题。",
  "hint": "交代时间、地点、分工，最后征求具体建议。",
  "why": "I suggest we visit the old library near campus this Saturday. I can photograph the damaged walls while you interview the staff about recent repairs. Do you think we should also ask local residents how the building was used in the past?",
  "checks": [
   "时间和地点具体",
   "分工可执行",
   "最后提出明确问题"
  ],
  "mins": 3
 },
 {
  "id": "chart",
  "sub": "e",
  "title": "多选调查怎么比较",
  "from": "图表作文 · 自拟数据",
  "ask": "某社区调查允许多选。散步 82%，阅读 61%，园艺 35%。用两句英文写出主要特征和前两项差距。",
  "hint": "先排序。两项百分比直接相减时，单位用 percentage points。",
  "why": "Walking was the most popular activity, chosen by 82% of respondents, followed by reading at 61% and gardening at 35%. The figure for walking exceeded that for reading by 21 percentage points.",
  "checks": [
   "项目和数字一一对应",
   "没有把多选当作互斥占比",
   "差距写成 21 个百分点"
  ],
  "mins": 3
 }
];
