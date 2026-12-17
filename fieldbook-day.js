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
        {id:'zt2019-5',stack:true,stem:'圆 $(x-5)^2+y^2=2$ 关于 $y=2x$ 对称，新圆的方程是哪一个？',original:true,
         title:'先分两列拼出最常见的符号和数字',
         move:'只扫 $x$ 那一列。数字 3 出现四次，加号出现三次，先拼出 $x+3$，留下 D、E。',
         check:'再扫全部五项的 $y$ 那一列。减号有三次，加号两次。D、E 里只留带 $y-4$ 的那项。',
         why:['凭次数只能猜，怎么验？','括号里取零就读出圆心。原圆心 $(5,0)$，E 的圆心 $(-3,4)$。横坐标取平均得 1，纵坐标取平均得 2。中点 $(1,2)$ 落在 $y=2x$ 上。再看方向，折痕向右 1、向上 2，两圆心连线向左 8、向上 4，正好垂直。半径也没变。']},
        {id:'zt2016-10',stem:'圆 $x^2+y^2-6x+4y=0$ 上，[到原点距离最远]的点是哪个？',original:true,
         title:'同样拼多数，这次会错选 C',
         move:'横坐标里 6 多、正号多，纵坐标里 4 多、正号也多，拼成 $(6,4)$。先看一眼题干，$+4y$ 在等号左边，圆心在下方（$y^2+4y$ 配成 $(y+2)^2-4$）。',
         check:'原点在圆上，离它最远的点在直径另一头，也得在下方。把 C 的 4 改成 $-4$，再代回去，$36+16-36-16=0$。',
         why:['为什么能直接读出最远点？','配方得 $(x-3)^2+(y+2)^2=13$，圆心 $(3,-2)$。从原点走到圆心，再沿同一方向走一次，就到 $(6,-4)$。先代 $(0,0)$，不在圆上就不能这样翻倍。']}
      ],
      [
        {id:'zt2021-13',stem:'袋中红、白、黑球各 1、2、3 个。随机取出 3 个球，[至多两种颜色]的概率是多少？',opts:'A 0.3　B 0.4　C 0.5　D 0.6　E 0.7',
         title:'只盯那一个红球，先划掉 A、B、C',
         move:'六个球取三个，红球有一半机会没被取到。这一半只剩白、黑，全部合格。就算取到红球，红白白也合格。所以答案一定大于一半。',
         bridge:'只剩 0.6 和 0.7。倒过来看，不合格的只能是红白黑各一个。红球固定，两只白球各能配三只黑球，共 6 组。',
         check:'按顺序摸有 $6×5×4=120$ 种。每组三个球都能排 $3×2×1=6$ 种顺序，实际共 20 组。去掉 6 组，$14/20=0.7$。',
         why:['为什么同色要分开数，顺序又要去掉？','给每个球编号。红、白①、黑①和红、白②、黑①拿到的球不同，算两组。固定其中一组，先摸哪个有 3 种选择，第二个剩 2 种，最后只剩 1 种。六种摸法拿到的是同一组球。随机摸时每组都有这六种摸法，所以各组等可能。']},
        {id:'zt2026-11',stem:'两个袋子的红球占比分别为 $\\tfrac14$、$\\tfrac13$。各取一个，[恰有一个红球]的概率是多少？',opts:'A 11/12　B 7/12　C 1/2　D 5/12　E 1/12',
         title:'选项都在用 12，先把两袋画成 4 份和 3 份',
         move:'甲袋看成 1 红 3 非红，乙袋看成 1 红 2 非红。每袋各选一份，共 $4×3=12$ 种等可能的搭配。',
         check:'甲红，乙只能选那 2 份非红。乙红，甲只能选那 3 份非红。合起来 $2+3=5$ 份。',
         why:['为什么 7/12 和 1/2 都很像？','甲红占 3 份，乙红占 4 份。直接相加得 7 份，双红算了两次。减一次是“至少一个红球”，还得再减一次才是“恰有一个”。']}
      ],
      [
        {id:'zt2025-18',stem:'甲班 34 人，乙班 36 人，满分 100。两班[总分相等]，能否确定[平均分之差]？',rules:['两班平均分都是整数','乙班平均分不低于 65'],
         title:'先合用，找两个不同的差',
         move:'总分相同，人少的班均分高。人数比 17∶18，均分比就反过来，甲乙各占 18、17 份。乙至少 65，17 的倍数从 68 试起。',
         check:'4 倍是 72 和 68，差 4。5 倍是 90 和 85，差 5。两组都合规，差却不同，联合仍不够。',
         why:['为什么先试联合？','问“能否确定”，只要连最严的条件都能找到两种答案，单独看更不可能唯一。反过来，只试出一组还不能停。']},
        {id:'zt2026-16',stem:'两班[共 90 人]，能否确定两班合起来的男女比？',rules:['A 班男女比 5∶6','B 班男女比 12∶11'],
         title:'这次比例管人数，先试 23 的倍数',
         move:'A 班人数必须是 11 的倍数，B 班是 23 的倍数。先列倍数少的 B 班，只有 23、46、69 人。用 90 去减，A 班就剩 67、44、21 三种可能。',
         check:'只有 44 能被 11 整除，两班人数都确定了。少一条，另一班男女比例仍能改变。',
         why:['为什么 11 和 23 要加出来？','男女比已经约到最简。B 班每 12 个男生配 11 个女生，一整组就是 23 人。A 班 44 人有 20 男、24 女，B 班 46 人有 24 男、22 女。合计 44∶46。']}
      ],
      [
        {id:'zt2015-12',cols:'，',stem:'甲乙合作 2 天花 2900 元，乙丙合作 4 天花 2600 元。甲丙做 2 天完成 $\\tfrac56$，花 2400 元。求甲单独完成的[天数和费用]。',opts:'A 3天，3000元　B 3天，2850元　C 3天，2700元　D 4天，3000元　E 4天，2900元',
         title:'天数和费用分开看，先试交叉的那项',
         move:'第一列，3 天占三项。第二列，只有 3000 元重复。两列碰在 A。先按 A 试，甲每天挣 1000 元。',
         check:'甲乙每天 1450，扣掉甲，乙是 450。甲丙每天 1200，扣掉甲，丙是 200。乙丙正好是 $450+200=650$，和 $2600÷4$ 对上了。',
         why:['D 也有 3000 元，为什么能排除？','甲乙、甲丙的日费相加，甲算两次，乙丙各一次。减去乙丙的日费，只剩两份甲。$(1450+1200-650)÷2=1000$。D 每天只有 $3000÷4=750$ 元。其余各项也只有 A 的日费是 1000 元。']},
        {id:'zt2018-2',stack:true,stem:'按男女比例抽样，求[男性平均年龄和全体平均年龄]。',rules:['男　23、26、28、30、32、34、36、38、41','女　23、25、27、27、29、31'],original:true,
         title:'两列都出现三次，拼出的 C 却不可能',
         move:'第一列 32 最多，第二列 27 最多。先别选。女员工以 27 为中心，23 配 31、25 配 29，剩下两个 27，平均正好 27。',
         check:'男员工同样两头配对，平均 32。两组混在一起，必在 27 和 32 之间，只留 A、B。男多女少，平均要偏向 32，必高于正中间的 29.5。',
         why:['不用加 15 个年龄，怎么算准？','男 9 人、女 6 人，人数比是 3∶2。两组均值差 5 岁，全体均值就从 27 向 32 走 3 格，得到 30。']}
      ],
      [
        {id:'zt2013-8',stem:'点 $(0,4)$ 关于直线 $2x+y+1=0$ 的[对称点]是哪一个？',original:true,
         title:'D、E 只差一个符号，先试这两项',
         move:'把直线当折痕，两个点的正中间必须落在折痕上。D、E 的高度都是 2，和原来的 4 取平均，中点高度就是 3。',
         check:'把 $y=3$ 代入折痕，$2x+3+1=0$，中点横坐标是 $-2$。从 0 走到 $-2$ 只走了一半，再走一次就到 $-4$。',
         why:['B 的中点也在折痕上，怎么分？','折痕向右 1、向下 2，垂直方向就要向左 2、向下 1。到 E 是左 4 下 2，符合。到 B 是左 3 下 4，不垂直。']},
        {id:'zt2011-11',stem:'圆 $x^2+y^2=2$ 上一点的切线平行于 $x+y+2=0$，求[切点坐标]。',original:true,
         title:'这次成对的四项，反而可以一起删',
         move:'试着把 $x$ 和 $y$ 对调。圆不变，直线也不变。若 A 能选，交换后 B 也能选，单选题里不可能只对一个。',
         check:'C 和 D 也能互换。五项中只有 $(1,1)$ 换完还是自己。',
         why:['上一题能这样删吗？','不能。上一题的直线换完变成 $2y+x+1=0$，连原来的点也会变。要同时检查题干和选项。']}
      ],
      [
        {id:'zt2017-4',stem:'三人各投三轮，比投中数的[方差]。',rules:['甲　2、5、8','乙　5、2、5','丙　8、4、9'],opts:'A 甲＞乙＞丙　B 甲＞丙＞乙　C 乙＞甲＞丙　D 乙＞丙＞甲　E 丙＞乙＞甲',
         title:'先找最稳的那个，把它放最后',
         move:'一行只看两个数，最高减最低。乙只差 3，甲差 6，丙差 5。先押乙最稳，五个选项里只有 B 把乙放最后。',
         check:'甲从 2 到 8，比丙的 4 到 9 跨得还远，顺序也吻合。这个猜法省掉了逐个算平方，但只看两端可能漏掉中间的数据。',
         why:['怎样验准？','甲平均 5，偏差是 $-3,0,3$，平方和是 18。乙平均 4，偏差是 $1,-2,1$，平方和是 6。丙平均 7，偏差是 $1,-3,2$，平方和是 14。三组都除以 3，顺序不变。']},
        {id:'zt2019-8',stem:'十人成绩如下。依次比较语文和数学的[平均分、标准差]。选项中的高低均指语文相对数学。',rules:['语　90、92、94、88、86、95、87、89、91、93','数　94、88、96、93、90、85、84、80、82、98'],opts:'A 高、大　B 高、小　C 高、相等　D 低、大　E 低、小',
         title:'换成标准差，先用同一招砍掉三项',
         move:'语文从 86 到 95，差 9。数学从 80 到 98，差 18。先猜语文更集中，标准差小，只留 B、E。',
         check:'剩下只比均分。语文恰好是 86 到 95 连续十个数，中间是 90.5。数学拿 90 当线，线上多出 $4+6+3+8=21$，线下少了 $2+5+6+10+8=31$，均分不到 90。',
         why:['两头的差距这次够不够？','数学均分 89。光 80 和 98 两个分数就各偏 9，平方和 162。语文十个数成对分布。偏差从 0.5 到 4.5，每个距离各两人，平方和为 $2×41.25=82.5$。人数相同，语文标准差确实较小。']}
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
         move:'想用①推出丁庚辛同专业，得先证实①的前提。先试②后半句。四人各异，甲丙就不可能同学数学，于是甲丙壬癸中至多三人学数学。',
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
      ],
      [
        {id:'g2021-40',stem:'五人中[恰有三人]报名。谁一定报名？',rules:['张明 → 刘伟','庄敏 → 孙兰','刘伟或孙兰 → 李梅'],opts:'A 张明　B 刘伟　C 庄敏　D 孙兰　E 李梅',
         title:'两条线都指向李梅，先划掉她试试',
         move:'李梅不报，刘伟、孙兰都不能报。五人去掉三个，只剩两人，名额已经不够。',
         check:'不必再查张明和庄敏，李梅一定报名。'},
        {id:'g2021-41',stem:'仍是这五人，恰有三人报名。[新增刘伟报名则庄敏也报名]。哪两人一定报名？',rules:['张明 → 刘伟','庄敏 → 孙兰','刘伟或孙兰 → 李梅','刘伟 → 庄敏'],opts:'A 张明、刘伟　B 刘伟、庄敏　C 庄敏、孙兰　D 张明、孙兰　E 刘伟、李梅',
         title:'唯一带李梅的 E，搭了一个不可能的人',
         move:'新增条件把两条线接成一条。张 → 刘 → 庄 → 孙 → 李。刘只要报名，就得连带庄、孙、李，共四人。',
         check:'只收三人，刘和排在他前面的张都进不去。留下庄、孙、李，选项里只有庄和孙同时在。'}
      ],
      [
        {id:'j2022-48',cols:'、',stem:'三人共同出游，按三人的意见，[一定去]哪一组景点？',rules:['李　要去古镇和竹山','王　翠湖 → 不去花海，也不去古镇','张　不去翠湖 → 去海底世界，不去植物园'],opts:'A 花海、翠湖、植物园　B 花海、竹山、翠湖　C 竹山、古镇、植物园　D 竹山、古镇、海底世界　E 古镇、植物园、海底世界',stack:true,
         title:'三列各看一次，平票就都留',
         move:'先看第二列。古镇出现三次，暂留 C、D、E。再扫原来五项的第一列，竹山和花海各两次，古镇只有一次，先放下 E。C、D 只差最后一站。',
         check:'小李必去古镇。去翠湖就去不成古镇，所以翠湖不能去。小张的话立刻生效，去海底世界，排除植物园。',
         why:['为什么换个选项顺序就不能照抄？','三处景点的先后并无限制。同一项内换个排列，列里的次数就会变。确定答案靠的是古镇 → 不去翠湖 → 去海底世界。']},
        {id:'g2021-43',cols:'、',stem:'从六个月份中选三个，均取当月 1 日。哪组[符合条件]？',rules:['①　选 2 月 → 选 9 月，不选 12 月','②　选 3 月或 4 月 → 不选 11 月'],opts:'A 2、3、4　B 2、4、11　C 3、9、11　D 4、9、11　E 9、11、12',stack:true,
         title:'三列拼不起来，直接避开箭头左边',
         move:'第一列最多的是 2，第二列是 9，第三列是 11。没有这组。若不分列，最常出现的 4、9、11 又会撞上②。',
         check:'只问哪组可行。把箭头左边的 2、3、4 月先盖住，剩下 9、11、12 月。两条规则都没触发，这一组就能选。',
         why:['为什么能同时选 9 月和 12 月？','不选 12 月是选了 2 月才有的限制。选 9 月不能倒推出选了 2 月。']}
      ],
      [
        {id:'g2023-41',stem:'张先生购买设备，能推出哪一项？',rules:['①　买橱柜 → 不买卫浴，也不买供暖','②　不买橱柜 → 买卫浴','③　卫浴、橱柜至少一样不买 → 买供暖'],opts:'A 橱柜和卫浴　B 橱柜和供暖　C 买橱柜不买卫浴　D 卫浴和供暖　E 买卫浴不买供暖',stack:true,
         title:'只抄箭头右边说“买”的东西',
         move:'① 只说不买，先跳过。② 写下卫浴，③ 写下供暖。拼起来先押 D。现在只需查这两条能否一起生效。',
         check:'试买橱柜。① 要求不买卫浴，③ 就要求买供暖，和①冲突。橱柜买不了，②③同时生效。'},
        {id:'g2024-52',stem:'六种农产品中[恰选三种]经营。哪两种一定在其中？',rules:['①　百合 → 黄芪、不选甜菜','②　花生 → 甜菜、不选棉花','③　生姜或棉花 → 花生和百合'],opts:'A 花生和甜菜　B 甜菜和棉花　C 百合和黄芪　D 花生和百合　E 棉花和生姜',stack:true,
         title:'③ 把两样都写出来了，恰好不能一起选',
         move:'照抄③右边就是 D。把这两个名字各往下跟一次。花生要甜菜，百合不要甜菜。两者冲突，连带触发③的生姜、棉花也都不能选。',
         check:'只剩花生、甜菜、百合、黄芪，四选三。百合一来，甜菜和花生都得走，只剩两种。去掉百合，留下花生、甜菜、黄芪。'}
      ]
    ]
  };
  const briefs=new Map([...sets.math.flat(),...sets.logic.flat()].map(t=>[t.id,t]));
  // 数学带读优先用 FieldPairs（80 组）与 FieldPairsMore（9 组）；任一加载失败仍回退到原来的 8 组。
  let mathCache=null,mathStamp='';
  function mathGroups(){
    const base=window.FieldPairs?.math;
    if(!Array.isArray(base)||!base.length)return null;
    const more=window.FieldPairsMore?.math,fast=window.FieldFast?.cards||{};
    const stamp=base.length+'/'+(Array.isArray(more)?more.length:0);
    if(mathCache&&mathStamp===stamp)return mathCache;
    const all=Array.isArray(more)?base.concat(more):base;
    mathCache=all.map((g,gi)=>({
      number:gi+1,name:g.name||'',section:g.section||'',kind:g.kind||'',
      items:(g.items||[]).map(ref=>{
        if(typeof ref==='string'){
          const brief=briefs.get(ref),card=fast[ref];
          const kind=g.kind||brief?.kind||card?.kind||'';
          if(brief)return {id:ref,brief,card,kind,origin:'原带读'};
          return {id:ref,card,kind,origin:'原快选'};
        }
        return {id:ref.id,guide:ref,card:fast[ref.id],kind:g.kind||ref.kind||'',origin:'新增稿'};
      })
    }));
    mathStamp=stamp;
    return mathCache;
  }
  // 逻辑带读用 FieldPairs.logic（29 组，前 7 组与原带读顺序一致）；加载失败仍回退旧 7 组。
  let logicCache=null,logicStamp='';
  function logicGroups(){
    const base=window.FieldPairs?.logic;
    if(!Array.isArray(base)||!base.length)return null;
    const fast=window.FieldFast?.cards||{};
    const stamp=String(base.length);
    if(logicCache&&logicStamp===stamp)return logicCache;
    logicCache=base.map((g,gi)=>({
      number:gi+1,name:g.name||'',section:g.section||'',kind:g.kind||'',
      items:(g.items||[]).map(ref=>{
        const id=typeof ref==='string'?ref:ref.id;
        const brief=briefs.get(id),card=fast[id];
        const kind=g.kind||brief?.kind||card?.kind||'';
        if(brief)return {id,brief,card,kind,origin:'原带读'};
        if(card)return {id,card,kind,origin:'原快选'};
        return null;
      }).filter(Boolean)
    })).filter(g=>g.items.length);
    logicStamp=stamp;
    return logicCache;
  }
  function groupsFor(subject){
    const merged=subject==='math'?mathGroups():subject==='logic'?logicGroups():null;
    if(merged)return merged;
    return sets[subject].map((items,i)=>({number:i+1,name:'',section:'',kind:'',
      items:items.map(step=>({id:step.id,brief:step,card:null,kind:step.kind||'',origin:'原带读'}))}));
  }
  function findGroup(subject,id){
    return groupsFor(subject).findIndex(g=>g.items.some(it=>it.id===id));
  }
  const mark=(t,hide)=>esc(t).replace(/\[([^\]]+)\]/g,hide?'$1':'<mark>$1</mark>');
  function prompt(step,blind,q){
    const text=t=>mark(t,blind).replace(/ *→ */g,'<span class="fd-arrow"> → </span>');
    const rules=(step.rules||[]).map((t,i)=>{
      const [label,body]=t.includes('　')?t.split('　'):['①②③④'[i],t];
      return '<div class="fd-rule"><b>'+label+'</b><span>'+text(body)+'</span></div>';
    }).join('');
    const opts=step.original?q.opts.map((o,i)=>'ABCDE'[i]+' '+o):(step.opts||'').split(/[　\n]/).filter(Boolean);
    const long=step.stack||opts.some(t=>t.length>(step.original?26:10));
    const choices=opts.map(item=>{
      let value=item.slice(2);
      if(step.cols)return '<span><b>'+item[0]+'</b>'+value.split(step.cols).map(v=>'<span>'+esc(v)+'</span>').join('')+'</span>';
      if(/^\d+\/\d+$/.test(value))value='$\\tfrac{'+value.replace('/','}{')+'}$';
      else if(/^\(.+\)$/.test(value))value='$'+value.replace('−','-')+'$';
      return '<span><b>'+item[0]+'</b>'+esc(value)+'</span>';
    }).join('');
    return '<p>'+text(step.stem)+'</p>'+rules+(choices?'<div class="fd-choices'+(step.cols?' fd-columns':long?' fd-long':'')+'">'+choices+'</div>':'');
  }
  // 数学带读一律用完整原题：题干原样保留表格与图，条件题两个条件分行；cols 仅控制选项分列。
  function fullPrompt(q,brief){
    const rules=q.kind==='cond'
      ?'<div class="fd-rule"><b>①</b><span>'+esc(q.c1)+'</span></div><div class="fd-rule"><b>②</b><span>'+esc(q.c2)+'</span></div>':'';
    const opts=q.kind==='cond'?[]:q.opts||[];
    const cols=brief?.cols;
    const parts=cols?Math.max(2,...opts.map(t=>String(t).split(cols).length)):0;
    const long=!cols&&opts.some(t=>t.length>14);
    const choices=opts.length?'<div class="fd-choices'+(cols?' fd-columns':long?' fd-long':'')+'"'+(cols?' style="--fdcols:'+parts+'"':'')+'>'+opts.map((t,i)=>{
      if(cols)return '<span><b>'+'ABCDE'[i]+'</b>'+String(t).split(cols).map(v=>'<span>'+esc(v)+'</span>').join('')+'</span>';
      return '<span><b>'+'ABCDE'[i]+'</b>'+esc(t)+'</span>';
    }).join('')+'</div>':'';
    return '<div class="fd-qtext">'+(q.stem||'')+'</div>'+rules+
      (q.fig?'<img class="fig" alt="题图" src="'+esc(q.fig)+'">':'')+choices;
  }
  function dividendExtra(){
    return '<details class="fd-why"><summary><span>另一条路</span>让丙占 5 股，扫 8 的倍数</summary>'+
      '<p>甲是丙的 2.4 倍、乙是 3 倍。把丙设成 5 股，甲、乙、丙就是 12、15、5 股，合计 32 股。选项全是整百，划掉末尾两个 0，只看谁是 8 的倍数：24 是唯一，先押 A。</p>'+
      '<p>只有八成按股分，整除只供猜，不是证明。原课定位：胡凯数学第 17 讲 06:05、5 月 30 日直播 1:11:29（站内记录，讲法与验证为本站整理）。</p></details>';
  }
  const ORIGIN={原带读:'原课带读',原快选:'原课快选',新增稿:'同招拓展'};
  function mathGuide(it,q){
    const g=it.brief||it.guide||it.card||{};
    const why=Array.isArray(g.why)&&g.why.length===2?g.why:(!g.why&&window.FieldMathBridge?.[it.id]);
    const whyHtml=why?'<details class="fd-why"><summary><span>补一步</span>'+esc(why[0])+'</summary><p>'+esc(why[1])+'</p></details>':'';
    const extra=it.id==='zt2025-12'?dividendExtra():'';
    const source=it.id!=='zt2025-12'&&it.card?.source
      ?'<small class="fd-src">原课定位 · 胡凯'+esc(it.card.source)+'（讲法与验证为本站整理）</small>':'';
    return '<div class="fd-guide-head"><span class="fd-label">先做这一步</span><h2>'+esc(g.title||'')+'</h2></div>'+
      '<p class="fd-move">'+esc(g.move||'')+'</p>'+
      (g.bridge?'<p class="fd-proof">'+esc(g.bridge)+'</p>':'')+
      '<div class="fd-verdict"><span class="fd-label">核对</span><p>'+esc(g.check||'')+' <strong class="fd-ans">选 '+q.ans+'</strong></p></div>'+
      whyHtml+extra+source;
  }
  function plusHtml(id){
    const p=window.AV_LOGIC_PLUS?.items?.[id];
    if(!p)return '';
    const sym=Array.isArray(p.sym)&&p.sym.length?'<ul class="fd-plus-sym">'+p.sym.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'';
    const point=Array.isArray(p.point)&&p.point.length?'<ol>'+p.point.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>':'';
    return '<details class="fd-why fd-plus"><summary><span>通透解析</span>'+esc(p.pattern||'完整推导')+'</summary>'+sym+point+
      (p.intuition?'<p class="fd-plus-intuition">'+esc(p.intuition)+'</p>':'')+
      (p.trap?'<p class="fd-plus-trap">易错 · '+esc(p.trap)+'</p>':'')+'</details>';
  }
  function logicGuide(it,q){
    const g=it.brief||it.card||{};
    const why=Array.isArray(g.why)&&g.why.length===2?g.why:(!g.why&&window.FieldLogicBridge?.[it.id]);
    const whyHtml=why?'<details class="fd-why"><summary><span>补一步</span>'+esc(why[0])+'</summary><p>'+esc(why[1])+'</p></details>':'';
    const hintText=it.brief?.hint||it.card?.hint||'';
    const hint=hintText?'<p class="fd-hint">'+esc(hintText)+'</p>':'';
    const source=it.card?.source?'<small class="fd-src">原课定位 · 胡凯'+esc(it.card.source)+'（讲法与验证为本站整理）</small>':'';
    const plus=window.AV_LOGIC_PLUS?.items?.[it.id]
      ?plusHtml(it.id)
      :'<div class="fd-plus-slot" data-plus="'+esc(it.id)+'" hidden></div>';
    return '<div class="fd-guide-head"><span class="fd-label">先做这一步</span><h2>'+esc(g.title||'')+'</h2></div>'+
      hint+'<p class="fd-move">'+esc(g.move||'')+'</p>'+
      (g.bridge?'<p class="fd-proof">'+esc(g.bridge)+'</p>':'')+
      '<div class="fd-verdict"><span class="fd-label">核对</span><p>'+esc(g.check||'')+' <strong class="fd-ans">选 '+q.ans+'</strong></p></div>'+
      whyHtml+plus+source;
  }
  // 逻辑通透解析按需加载：先留空槽，补丁就绪后原地填入，不打断当前阅读位置。
  function fillPlus(root){
    if(!root||!window.AV_LOGIC_PLUS?.items)return;
    root.querySelectorAll('.fd-plus-slot[data-plus]').forEach(slot=>{
      const id=slot.dataset.plus;
      if(!window.AV_LOGIC_PLUS.items[id]){slot.remove();return;}
      slot.outerHTML=plusHtml(id);
    });
  }
  function mathIndex(list,n,blind,button,seen){
    const keyOf=g=>g.items[0]?.id||'';
    const count=list.filter(g=>seen[keyOf(g)]).length;
    const sections=[];
    for(const g of list)if(g.section&&!sections.includes(g.section))sections.push(g.section);
    let html='',last=null;
    list.forEach((g,i)=>{
      if(!blind&&g.section!==last){
        if(last!==null)html+='</div>';
        html+='<div class="fd-sec"><h3>'+esc(g.section||'更多')+'</h3>';
        last=g.section;
      }
      const isSeen=!!seen[keyOf(g)];
      const label=blind?'第 '+(i+1)+' 组':'<span class="fd-jno">'+String(g.number).padStart(2,'0')+'</span><span class="fd-jname">'+esc(g.name)+'</span>';
      const mark=i===n?'<small>当前</small>':(isSeen&&!blind?'<small class="fd-seen">已看</small>':'');
      const attrs=blind?'':('data-q="'+esc((String(g.number).padStart(2,'0')+' '+g.name+' '+(g.section||'')+' '+g.items.map(it=>it.id).join(' ')).toLowerCase())+'" data-sec="'+esc(g.section||'')+'" ');
      html+=button('dayStep',label+mark,'fd-jump'+(i===n?' is-cur':'')+(isSeen?' is-seen':''),i).replace('<button ','<button '+attrs);
    });
    if(!blind&&last!==null)html+='</div>';
    const ico='<svg class="fd-pick-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    const summary=blind?'目录 · 第 '+(n+1)+' 组':ico+'目录 · 已看 '+count+' / '+list.length+' 组';
    const tools=blind?'':'<div class="fd-chips"><button type="button" class="fd-chip is-on" data-sec="">全部 '+list.length+'</button>'+
      sections.map(s=>'<button type="button" class="fd-chip" data-sec="'+esc(s)+'">'+esc(s)+'</button>').join('')+'</div>'+
      '<input type="search" class="fd-find" placeholder="筛组名、分区或题号" aria-label="筛组" autocomplete="off">'+
      '<p class="fd-empty" hidden>没有匹配的组，换个关键词试试。</p>';
    return '<details class="fd-pick"><summary>'+summary+'</summary><div class="fd-panel">'+tools+
      '<div class="fd-index'+(blind?' is-blind':'')+'">'+html+'</div></div></details>';
  }
  function dayPage(subject,book,state,button,list){
    const n=Number.isInteger(state[subject])&&list[state[subject]]?state[subject]:0;
    const blind=!!state.blind,group=list[n],seen=state.seen?.[subject]||{};
    const count=list.filter(g=>seen[g.items[0]?.id||'']).length;
    const isMath=subject==='math';
    const cards=group.items.map((it,j)=>{
      const owner=book.owner.get(it.id),q=owner?.items.find(x=>x.id===it.id);
      if(!q)return '';
      const g=it.brief||it.guide||it.card||{},kind=it.kind||g.kind||'';
      const tags=blind?'':'<span class="fd-tags">'+esc(ORIGIN[it.origin]||it.origin)+(kind?' · '+esc(kind):'')+'</span>';
      const marks=(it.brief?.stem||'').match(/\[[^\]]+\]/g)||[];
      const eyeline=!blind&&marks.length?'<div class="fd-eyeline"><span>一眼扫到</span>'+marks.map(m=>'<em>'+esc(m.slice(1,-1))+'</em>').join('')+'</div>':'';
      const question=fullPrompt(q,it.brief);
      const guide=isMath?mathGuide(it,q):logicGuide(it,q);
      return '<section class="fd-pair"><div class="fd-source"><div class="fd-origin">'+
        '<span class="fd-no">'+String(j+1).padStart(2,'0')+'</span>'+
        '<div class="fd-origin-txt"><small>'+esc(q.src)+'</small>'+tags+'</div>'+
        button('extra','看原题 ›','fb-link',q.id)+'</div>'+eyeline+question+'</div>'+
        '<div class="fd-text">'+(blind?'<details class="fd-blindbox"><summary>想好了，展开第一步与判断</summary><div class="fd-guide">'+guide+'</div></details>':'<div class="fd-guide">'+guide+'</div>')+'</div></section>';
    }).join('');
    const related=!blind&&isMath?({2:[5,'换到工期和年龄，再试分列拼选项'],6:[2,'回看圆方程里的正负号']}[n]):null;
    const more=related&&list[related[0]]?button('dayStep',esc(related[1])+' ›','fb-link fd-more',related[0]):'';
    const head='<div class="fd-head"><div class="fd-head-main"><span class="fd-kicker">真题对照 · 第 '+(n+1)+' / '+list.length+' 组</span>'+
      (!blind&&group.section?'<div class="fd-eyebrow">'+esc(group.section)+'</div>':'')+
      (!blind&&group.name?'<h1 class="fd-title">'+esc(group.name)+'</h1>':'')+'</div>'+
      '<div class="fd-head-act">'+
      (n?button('dayStep','‹','fd-step',n-1).replace('<button ','<button aria-label="上一组" title="上一组" '):'')+
      button('dayStep','›','fd-step',(n+1)%list.length).replace('<button ','<button aria-label="下一组" title="下一组" ')+
      button('dayBlind',blind?'恢复带读':'遮住提示','fd-blindbtn'+(blind?' is-on':''))+'</div></div>';
    const bar='<div class="fd-bar">'+mathIndex(list,n,blind,button,seen)+
      (blind?'':'<div class="fd-prog"><progress value="'+count+'" max="'+list.length+'" aria-label="已看组数"></progress><small>已看 '+count+' / '+list.length+' 组</small></div>')+'</div>';
    const foot='<div class="fd-foot">'+
      (n?button('dayStep','‹ 上一组','fd-navbtn',n-1):'<span class="fd-navbtn is-off" aria-hidden="true">‹ 上一组</span>')+
      button('dayStep',n===list.length-1?'回到第一组':'下一组 →','fd-navbtn fd-navbtn-next',(n+1)%list.length)+'</div>';
    const note=isMath
      ?'题面、条件、选项与题图均为题库完整原题；点「看原题」可查完整题面与解析。讲法中「原课带读」「原课快选」为原课线索，「同招拓展」为本站补充。'
      :'题面、条件与选项均为题库完整原题；点「看原题」可查完整题面、通透解析与批注。讲法中「原课带读」「原课快选」为原课线索；补步与验证为本站整理。';
    return '<article class="fd-day fdx">'+head+bar+'<div class="fd-paper">'+cards+'</div>'+more+foot+'<small class="fd-note">'+note+'</small></article>';
  }
  function page(subject,book,state,button){
    const merged=subject==='math'?mathGroups():subject==='logic'?logicGroups():null;
    if(merged)return dayPage(subject,book,state,button,merged);
    // 数据脚本加载失败时的回退渲染，保持原样。
    const list=sets[subject],n=Number.isInteger(state[subject])&&list[state[subject]]?state[subject]:0;
    const blind=!!state.blind;
    const cards=list[n].map((step,j)=>{
      const q=book.owner.get(step.id).items.find(x=>x.id===step.id);
      const why=step.why?'<details class="fd-why"><summary>'+esc(step.why[0])+'</summary><p>'+esc(step.why[1])+'</p></details>':'';
      const guide='<h2>'+esc(step.title)+'</h2><p>'+esc(step.move)+'</p>'+(step.bridge?'<p class="fd-proof">'+esc(step.bridge)+'</p>':'')+'<p class="fd-proof">'+esc(step.check)+' <strong>选 '+q.ans+'</strong></p>'+why;
      return '<section class="fd-pair"><div class="fd-source"><div class="fd-origin"><small>'+(j?'换一题 · ':'')+esc(q.src)+'</small>'+
        button('extra','看原题 ›','fb-link',q.id)+'</div>'+prompt(step,blind,q)+'</div><div class="fd-text">'+
        (blind?'<details><summary>看第一步和判断</summary>'+guide+'</details>':guide)+'</div></section>';
    }).join('');
    const related=!blind&&subject==='math'?{2:[5,'换到工期和年龄，再试分列拼选项'],6:[2,'回看圆方程里的正负号']}[n]:null;
    const more=related?button('dayStep',esc(related[1])+' ›','fb-link fd-more',related[0]):'';
    return '<article class="fd-day"><div class="fd-head"><span>真题对照　'+(n+1)+' / '+list.length+'</span>'+
      button('dayBlind',blind?'恢复带读':'遮住提示','fb-link')+'</div><div class="fd-paper">'+cards+'</div>'+more+'<div class="fd-foot">'+
      (n?button('dayStep','‹ 上一组','fb-link',n-1):'')+button('dayStep',n===list.length-1?'回到第一组':'下一组 →','fb-go',(n+1)%list.length)+
      '</div><small>题意及选项为节选或简写，点「看原题」可查完整题面。</small></article>';
  }
  function groupKey(subject,index){
    const list=groupsFor(subject),g=list[Number.isInteger(index)&&list[index]?index:0];
    return g?.items[0]?.id||'';
  }
  return {page,sets,findGroup,groupKey,fillPlus};
})();
