/* avanger · 管综数学/逻辑「首步决策」引擎（同章强干扰 + 后台弹性用时学习） */
(function () {
  'use strict';

  /* ───────────── 数学 15 考点 · 同章强干扰首步决策库 ───────────── */
  const MATH_MOVES = {
    'm-ratio': [
      { id: 'r-spec', title: '特值设基准量为 100（或 1）', pitfall: '本题给了具体金额/差额约束，纯设特值会丢掉绝对量纲，需列方程或比值对照。',
        score: (q, t, s) => (q.kind !== 'cond' && /百分|%|提高|下降|涨|降|打折|折扣/.test(t) && !/元|万元|人/.test(t) ? 5 : 0) + (/设.*100|特值|不妨设/.test(s) ? 6 : 0) },
      { id: 'r-conc', title: '抓溶质守恒 / 十字交叉求混合比', pitfall: '本题非溶液稀释或两群体混合配比，强套十字交叉会错配比例基准。',
        score: (q, t, s) => (/浓度|溶液|盐水|酒精|蒸发|倒出|加水/.test(t) ? 6 : 0) + (/溶质|十字交叉|1-/.test(s) ? 5 : 0) },
      { id: 'r-cond-rel', title: '先判量纲：仅给比例能否定绝对量', pitfall: '本题有足够量纲或非比例型条充，直接靠量纲排除会误判充分性。',
        score: (q, t, s) => (q.kind === 'cond' && /%|比例|比值|倍/.test(t) ? 6 : 0) + (/缺少绝对量|无法确定具体|只知比例/.test(s) ? 6 : 0) },
      { id: 'r-eq', title: '设未知数/公比 k，按等量关系直接列式', pitfall: '直接设多层未知数硬算不如先用特值、连比消元或十字交叉来得快。',
        score: (q, t, s) => (/进价|售价|利润|税|分段|连比|元/.test(t) ? 3 : 1) + (/设.*为\s*x|列方程|设.*k/.test(s) ? 4 : 0) }
    ],
    'm-work': [
      { id: 'w-lcm', title: '设工程总量为各完工时间的最小公倍数', pitfall: '若题目给出具体工作量差额（如多做 20 个零件），直接设最小公倍数会丢绝对量。',
        score: (q, t, s) => (/单独.*需要|合作.*天|小时/.test(t) && !/个|件|米|吨/.test(t) ? 5 : 0) + (/最小公倍数|特值|设总量/.test(s) ? 6 : 0) },
      { id: 'w-cyc', title: '捆绑一个交替周期算整循环，余量逐段拆', pitfall: '本题属于全程同时合作或中途停工，硬按交替周期拆分会多绕弯。',
        score: (q, t, s) => (/轮流|交替/.test(t) ? 7 : 0) + (/周期|循环/.test(s) ? 5 : 0) },
      { id: 'w-cow', title: '用净效率差：原有量 = (总消耗 − 补给) × 时间', pitfall: '本题不含持续新增/渗漏速率，套牛吃草净效率模型不匹配。',
        score: (q, t, s) => (/牛吃草|水池|注水|排水|检票|漏水/.test(t) ? 7 : 0) + (/进水|排水|草速|净效/.test(s) ? 5 : 0) },
      { id: 'w-gap', title: '按实际在岗天数拆总工作量（甲做 t−k，乙做 t）', pitfall: '未涉及中途休息或退出时，无需拆个人工作时段，直接相加效率和即可。',
        score: (q, t, s) => (/休息|停工|请假|先.*后|离开/.test(t) ? 6 : 0) + (/t-|停工|休息/.test(s) ? 5 : 0) }
    ],
    'm-move': [
      { id: 'mv-ratio', title: '抓同时刻：时间相同直接用「路程比 = 速度比」', pitfall: '若两车不同时出发或中途变速，直接把路程比等同速度比会出错。',
        score: (q, t, s) => (/同时出发|相遇|追及|相距/.test(t) ? 4 : 1) + (/路程比|速度比/.test(s) ? 6 : 0) },
      { id: 'mv-multi', title: '往返/环形倍数模型：第 n 次相遇共走 (2n−1)S', pitfall: '单次直线相遇或追及无需套多次往返倍数式，直接用速度和/差即可。',
        score: (q, t, s) => (/往返|环形|跑道|第.*次相遇|返回/.test(t) ? 7 : 0) + (/2n-1|3L|3S|一圈/.test(s) ? 6 : 0) },
      { id: 'mv-water', title: '顺逆水速合成：v顺 = v船+v水，v逆 = v船−v水', pitfall: '陆地无风/水流速影响时不存在顺逆合成，别错套行船公式。',
        score: (q, t, s) => (/顺水|逆水|水流|静水|游船|船/.test(t) ? 8 : 0) },
      { id: 'mv-train', title: '补全车身长度或按变速前后速度反比推原定时', pitfall: '本题不涉及车身过桥或提速早到/减速迟到，无需做车长与时间反比转换。',
        score: (q, t, s) => (/火车|车身|隧道|桥|提速|减速|迟到|早到/.test(t) ? 7 : 0) }
    ],
    'm-avg': [
      { id: 'av-cross', title: '两群体混合直接十字交叉：人数比 = 均值差反比', pitfall: '涉及三个集合重叠或抽屉极值时，十字交叉无法直接处理。',
        score: (q, t, s) => (/平均|均值|男生|女生|混合/.test(t) ? 6 : 0) + (/十字交叉|加权/.test(s) ? 6 : 0) },
      { id: 'av-venn', title: '容斥核心式：分清「仅两项」与「至少两项」扣重', pitfall: '普通加权平均不涉及集合交集重叠，别强套三集合容斥。',
        score: (q, t, s) => (/既.*又|都参加|都不|三门|两门|容斥|集合/.test(t) ? 7 : 0) + (/容斥|重叠|2\\times|两项/.test(s) ? 6 : 0) },
      { id: 'av-pigeon', title: '最不利原则：每种先取 (k−1) 个再 +1', pitfall: '本题求确切人数或平均值，不是“保证至少有 k 个相同”的极值构造。',
        score: (q, t, s) => (/至少有|至多有|最不利|抽屉|保证/.test(t) ? 7 : 0) + (/最不利|抽屉|极端/.test(s) ? 6 : 0) },
      { id: 'av-tot', title: '转总和守恒：总分/总量 = 均值 × 个数再做差', pitfall: '只知比例不知总人数时，强设具体总和反而多引入冗余未知数。',
        score: (q, t, s) => (/总分|总数|去掉|加入/.test(t) ? 4 : 1) + (/总和|总分/.test(s) ? 4 : 0) }
    ],
    'm-eqapp': [
      { id: 'eq-dioph', title: '不定方程用奇偶性、尾数或系数整除锁死整数解', pitfall: '若未知数可取任意实数而非正整数，不能靠整除尾数穷举。',
        score: (q, t, s) => (/正整数|自然数|整袋|整盒|若干|不定方程|至少买/.test(t) ? 6 : 0) + (/奇偶|整除|尾数|正整数/.test(s) ? 6 : 0) },
      { id: 'eq-quad', title: '建单变量二次函数，直接抓两零点中点求对称轴', pitfall: '普通线性等量方程或年龄差问题不是二次营收最值，无需配顶点。',
        score: (q, t, s) => (/最大利润|最大收益|最值|涨价|降价|每提高/.test(t) ? 7 : 0) + (/对称轴|顶点|零点/.test(s) ? 6 : 0) },
      { id: 'eq-age', title: '抓不变量（年龄差恒定）或从结果逆向列表还原', pitfall: '本题不涉及年龄差平移或逆推还原，直接正向设元更稳。',
        score: (q, t, s) => (/年龄|岁|逆推|还原|倒推/.test(t) ? 8 : 0) },
      { id: 'eq-sub', title: '优先代入选项数值验证约束，避免多步消元硬解', pitfall: '选项为范围、表达式或条充题时无法直接代选项，需做代数等价变形。',
        score: (q, t, s) => (q.kind !== 'cond' && /盈亏|不足|多出|方程/.test(t) ? 3 : 1) + (/代入|检验|联立/.test(s) ? 4 : 0) }
    ],
    'm-real': [
      { id: 'rl-geo', title: '绝对值转数轴距离和，奇中偶段秒定平底最值', pitfall: '若题目给的是平方和/根号=0 或三角不等式符号判定，硬画多段数轴反而低效。',
        score: (q, t, s) => (/\|x\s*[-+]/.test(t) && /最小|最大|恒成立|解/.test(t) ? 7 : 0) + (/几何意义|奇中偶段|数轴|平底/.test(s) ? 6 : 0) },
      { id: 'rl-tri', title: '等价转化绝对值三角不等式：|x+y|=|x|+|y| ⇔ xy≥0', pitfall: '多项绝对值求和看数轴零点，两项和差等式才用同号/异号等价条件。',
        score: (q, t, s) => (/\|[^|]+\|\s*[+-]\s*\|[^|]+\|/.test(t) && /x.*y|a.*b/.test(t) ? 7 : 0) + (/xy\s*\\ge|ab\s*\\ge|三角不等式/.test(s) ? 6 : 0) },
      { id: 'rl-nonneg', title: '非负性捆绑（平方+绝对值+根号=0 ⇒ 各项同为 0）', pitfall: '题目要求平方和 > 0（反面只要有一项 ≠ 0）或整除问题时，勿错当同时为 0。',
        score: (q, t, s) => (/非负|\^2\s*\+\s*\|/.test(t) || /非负|同为\s*0|同时为/.test(s) ? 7 : 0) },
      { id: 'rl-prime', title: '质数抓唯一偶质数 2 / 同余与奇偶性锁死整数', pitfall: '实数连续区间问题不能用整数奇偶或质数穷举，需改用不等式或反例证伪。',
        score: (q, t, s) => (/质数|素数|合数|整除|余数|倍数|正整数|奇|偶/.test(t) ? 6 : 0) + (/质数|偶质数|除以|余|倍数/.test(s) ? 5 : 0) }
    ],
    'm-alg': [
      { id: 'al-rem', title: '用余式/因式定理：令除式为 0 直接代点求余', pitfall: '若非多项式整除/求余，强代零点无意义，应做乘法公式变形或配凑。',
        score: (q, t, s) => (/余式|因式|整除|除以/.test(t) ? 8 : 0) + (/余式|因式定理|f\(/.test(s) ? 6 : 0) },
      { id: 'al-recip', title: '方程同除以 x 得 x±1/x，再平方/立方递推求值', pitfall: '本题不具备倒数对称结构，强除以 x 会把整式拆碎。',
        score: (q, t, s) => (/\\frac\{1\}\{x|1\/x|x\^3|x\^4/.test(t) ? 7 : 0) + (/除以\s*x|x\s*[+-]\s*\\frac\{1\}\{x\}|立方/.test(s) ? 6 : 0) },
      { id: 'al-sym', title: '利用齐次特值或 a+b+c=0 恒等式化简分式', pitfall: '带绝对数值常数的非齐次式不能随意设特值消元。',
        score: (q, t, s) => (/a\+b\+c|分式|a\^2|a\^3/.test(t) ? 5 : 0) + (/特值|齐次|配方|完全平方/.test(s) ? 5 : 0) },
      { id: 'al-func', title: '先统底数/判单调性，抓开口与对称轴比区间端点', pitfall: '纯代数恒等变形题无需画函数图像，直接公式展开更快。',
        score: (q, t, s) => (/函数|抛物线|对称轴|\\log|\\ln|指数|对数|定义域/.test(t) ? 7 : 0) }
    ],
    'm-ineq': [
      { id: 'in-vieta', title: '先验 Δ≥0，再用韦达定理或根分布三条件（Δ/轴/端点）', pitfall: '忽略 Δ≥0 直接套韦达定理，或对绝对值/均值题硬算判别式都会踩坑。',
        score: (q, t, s) => (/两根|实根|根|韦达|判别式|\\Delta|区间/.test(t) ? 7 : 0) + (/韦达|\\Delta|因式分解|两根/.test(s) ? 6 : 0) },
      { id: 'in-amgm', title: '均值不等式必验「一正二定三相等」（警惕负反例）', pitfall: '未限定正数或和/积不为定值时，直接套均值不等式会漏掉负数反例。',
        score: (q, t, s) => (/最小|最大|均值|x\s*\+\s*\\d?frac/.test(t) ? 6 : 0) + (/基本不等式|均值不等式|一正|反例.*-1/.test(s) ? 6 : 0) },
      { id: 'in-always', title: '恒成立转二次抛物线开口 + 判别式 Δ < 0 边界', pitfall: '带有限闭区间 [a,b] 恒成立不能只看 Δ<0，必须看区间最值端点。',
        score: (q, t, s) => (/恒成立|一切实数|任意实数/.test(t) ? 8 : 0) + (/\\Delta.*< 0|开口向上/.test(s) ? 6 : 0) },
      { id: 'in-frac', title: '分式/高次不等式移项通分转整式穿根（保留分母≠0）', pitfall: '去分母直接两边同乘未知分母极易漏掉分母变号导致解集出错。',
        score: (q, t, s) => (/解集|分式|不等式/.test(t) ? 4 : 1) + (/通分|穿根|移项|分段/.test(s) ? 5 : 0) }
    ],
    'm-seq': [
      { id: 'sq-apmax', title: '等差 Sₙ 视作无常数项二次函数，用对称轴/变号项定最值', pitfall: '本题问的是等比片段和或递推通项，套等差对称轴不适用。',
        score: (q, t, s) => (/等差/.test(t) && /最大|最小|S_/.test(t) ? 7 : 0) + (/对称轴|二次函数|变号项/.test(s) ? 6 : 0) },
      { id: 'sq-mid', title: '抓等差中项 S₂ₙ₋₁=(2n−1)aₙ 与下标和等式秒消首项公差', pitfall: '盲目全展开成 a₁ 与 d 的方程组，计算量比用中项公式大 3 倍。',
        score: (q, t, s) => (/等差/.test(t) ? 4 : 0) + (/中项|5a_3|a_m|下标/.test(s) ? 6 : 0) },
      { id: 'sq-gp', title: '等比抓片段和仍成等比，求和必警惕 q=1 与负公比双解', pitfall: '漏讨论 q=1 或忽略偶数项正负双解是等比条充头号丢分点。',
        score: (q, t, s) => (/等比|公比/.test(t) ? 8 : 0) + (/片段和|公比|q=1/.test(s) ? 6 : 0) },
      { id: 'sq-rec', title: '由 Sₙ 求 aₙ 分 n=1 与 n≥2 验证，或分母差定值裂项相消', pitfall: '直接用 Sₙ−Sₙ₋₁ 而不验 n=1，若 Sₙ 含常数项则首项必错。',
        score: (q, t, s) => (/递推|裂项|a_\{n\+1\}|通项/.test(t) ? 7 : 0) + (/n=1|裂项|相消/.test(s) ? 6 : 0) }
    ],
    'm-plane': [
      { id: 'pl-shad', title: '不规则阴影转「扇形 ± 三角形」割补或对称平移', pitfall: '硬求不规则弧边长或强建坐标系算面积极易超时。',
        score: (q, t, s) => (/阴影|扇形|弓形|弧|半圆/.test(t) ? 8 : 0) + (/扇形|割补|弓形/.test(s) ? 6 : 0) },
      { id: 'pl-butt', title: '梯形/平行出相似：面积比 = 相似比平方，蝴蝶两翼等积', pitfall: '没有平行线或相似角时，不能强套面积比等于边长平方比。',
        score: (q, t, s) => (/梯形|平行|相似|中点|重心|对角线/.test(t) ? 7 : 0) + (/蝴蝶|相似|共高|燕尾/.test(s) ? 6 : 0) },
      { id: 'pl-rt', title: '直角三角形用勾股数 + 内切 r=(a+b−c)/2、外接 R=c/2', pitfall: '一般非直角三角形外接圆半径不等于斜边一半，切勿混用。',
        score: (q, t, s) => (/直角|勾股|斜边|内切圆|外接圆/.test(t) ? 7 : 0) + (/勾股|内切圆|外接圆/.test(s) ? 6 : 0) },
      { id: 'pl-inscr', title: '圆与内接/外切正多边形直接抓半径 R 与边长/对角线定比', pitfall: '已知面积反求边长时，直接列半径关系式比设多段边长快得多。',
        score: (q, t, s) => (/内接正方形|外切正方形|正三角形|等边/.test(t) ? 7 : 0) + (/2R|对角线|边长/.test(s) ? 5 : 0) }
    ],
    'm-ana': [
      { id: 'an-dist', title: '算圆心到直线距离 d 与半径 r 比大小（垂径定理算弦长）', pitfall: '联立直线与圆方程硬算判别式 Δ 或韦达定理，考场大概率超时。',
        score: (q, t, s) => (/圆|相切|切线|弦长|相交/.test(t) && /直线/.test(t) ? 7 : 0) + (/圆心到直线|垂径|d\s*=/.test(s) ? 7 : 0) },
      { id: 'an-sym', title: '关于 x±y+c=0 直接坐标互换，反射最值翻折同侧点连直线', pitfall: '用中点+垂直斜率联立求解对称点，比直接替换法慢 2 倍以上。',
        score: (q, t, s) => (/对称|反射|最短|最小/.test(t) && !/弦长/.test(t) ? 7 : 0) + (/对称|翻折|将军饮马/.test(s) ? 6 : 0) },
      { id: 'an-reg', title: '画截距/绝对值边界定可行域，或代具体点判象限与圆内外', pitfall: '点在圆内/不过某象限的条充题，先看边界反例比纯代数推导更快证伪。',
        score: (q, t, s) => (/象限|内部|外部|围成|区域|可行域/.test(t) ? 7 : 0) + (/截距|反例|a\^2\+b\^2|象限/.test(s) ? 6 : 0) },
      { id: 'an-2cir', title: '两圆位置关系看圆心距与 R±r，两圆相减得公共弦直线', pitfall: '只有单圆与直线时不存在圆心距比较，需改用点到直线距离公式。',
        score: (q, t, s) => (/两圆|外切|内切|公共弦/.test(t) ? 8 : 0) }
    ],
    'm-solid': [
      { id: 'so-ball', title: '长/正方体外接球直径 = 体对角线 √(a²+b²+c²)', pitfall: '易错把外接球直径当成面对角线 √2a，或把非长方体强套体对角线。',
        score: (q, t, s) => (/球|顶点.*球面|外接球|内切球/.test(t) ? 8 : 0) + (/体对角线|2R|4\\pi R/.test(s) ? 6 : 0) },
      { id: 'so-cone', title: '圆柱/圆锥抓同底等高 3:1 体积比与母线勾股 l=√(r²+h²)', pitfall: '圆锥侧面积公式是 πrl（母线 l），错把高 h 当母线是高频失分点。',
        score: (q, t, s) => (/圆柱|圆锥|母线|旋转|水位/.test(t) ? 8 : 0) + (/母线|侧面积|全面积|1\/3/.test(s) ? 6 : 0) },
      { id: 'so-face', title: '长方体体积转三邻面面积乘积开方 √(ab·bc·ca)', pitfall: '只知表面积与棱长和含三个未知数仅两方程，无法唯一确定体积。',
        score: (q, t, s) => (/相邻面|长方体.*体积|表面积.*棱长/.test(t) ? 8 : 0) + (/ab.*bc.*ca|体积/.test(s) ? 6 : 0) },
      { id: 'so-unfold', title: '表面最短路径展开相邻面转平面直角三角形斜边', pitfall: '直接在立体图上估算路径长极易漏掉不同展开方式的最小值比较。',
        score: (q, t, s) => (/表面|最短路径|蚂蚁|展开|截面/.test(t) ? 8 : 0) }
    ],
    'm-comb': [
      { id: 'cb-bar', title: '相同元素分不同对象：直接隔板法 C(n−1, k−1)', pitfall: '元素互不相同时不能直接用隔板法，否则会严重漏计元素差异。',
        score: (q, t, s) => (/相同|名额|隔板|至少分得/.test(t) ? 8 : 0) + (/隔板法|空隙/.test(s) ? 7 : 0) },
      { id: 'cb-gap', title: '相邻捆绑乘内部全排 / 不相邻先排其余再插空', pitfall: '不相邻问题若反过来用捆绑法，超过 2 个元素时极易算错（仅 2 人可用反面）。',
        score: (q, t, s) => (/相邻|不相邻|排成一排|合影/.test(t) ? 8 : 0) + (/插空|捆绑/.test(s) ? 7 : 0) },
      { id: 'cb-grp', title: '不同元素分组分配：分清均分消序 ÷A(k,k) 与定向分配', pitfall: '把无序均分当成定向分配（或反之），结果会精准差出 k! 倍。',
        score: (q, t, s) => (/分成|派往|社区|厂区|项目组|分组/.test(t) ? 7 : 0) + (/均分|消序|定向|分组/.test(s) ? 6 : 0) },
      { id: 'cb-comp', title: '含「至多/至少/错位」优先转反面法或套错排数 Dₙ', pitfall: '正面硬分 3–4 类讨论耗时翻倍，且极易漏掉边界情形。',
        score: (q, t, s) => (/至多|至少|错位|信封|首位|涂色/.test(t) ? 7 : 0) + (/反面|错位|D_5|减去/.test(s) ? 6 : 0) }
    ],
    'm-prob': [
      { id: 'pr-comp', title: '正难则反：「至少一次成功」直接算 1 − 全失败概率', pitfall: '正面分“仅甲成 + 仅乙成 + 两人均成”三类相加，计算量直接翻倍。',
        score: (q, t, s) => (/至少|独立|排查|攻克|命中/.test(t) ? 7 : 0) + (/正难则反|对立事件|均失败|1\s*-/.test(s) ? 7 : 0) },
      { id: 'pr-class', title: '古典概型直接定口径：分子分母统一用无序组合 C(N,n)', pitfall: '分子有序分母无序（口径混用）是摸球概率题最常见低级失误。',
        score: (q, t, s) => (/袋中|红球|白球|任取|抽样|颜色/.test(t) ? 7 : 0) + (/古典概型|C_/.test(s) ? 6 : 0) },
      { id: 'pr-bern', title: '独立重复/比赛制：打满 k 局获胜锁定最后一局必胜', pitfall: '直接套 C(k,m)pᵐ(1−p)ᵏ⁻ᵐ 而忘锁最后一局，会把提前结束的局也算进去。',
        score: (q, t, s) => (/局|胜|比赛|重复|伯努利|次中/.test(t) ? 8 : 0) + (/最后一局|伯努利|独立重复/.test(s) ? 6 : 0) },
      { id: 'pr-geo', title: '分房/几何概型：转 mⁿ 样本空间或区间/平面面积比', pitfall: '连续型或可重复投放问题用不放回组合 C(N,n) 会完全算错分母。',
        score: (q, t, s) => (/房间|电梯|区间|面积|几何概型|随机取/.test(t) ? 7 : 0) }
    ],
    'm-stat': [
      { id: 'st-lin', title: '线性变换口诀：均值随 aX+b 变，方差只乘 a² 与 b 无关', pitfall: '容易误把加常数 b 加到方差上，或方差只乘 a 忘平方。',
        score: (q, t, s) => (/x_1|新数据|方差/.test(t) && /\+/.test(t) ? 7 : 0) + (/a\^2|线性变换|不改变离散/.test(s) ? 7 : 0) },
      { id: 'st-add', title: '新增数据判方差增减：比较 (a−x̄)² 与 (n+1)/n · σ²', pitfall: '靠直觉猜“在最大最小之间方差就变小”在靠近端点时会失效。',
        score: (q, t, s) => (/新加入|加入一个数|变小|变大/.test(t) ? 8 : 0) + (/方差变小|9\.6|离散/.test(s) ? 6 : 0) },
      { id: 'st-med', title: '中位数必先排序，反例检验「均值=中位数」需试非对称数组', pitfall: '只看到首尾和等于两倍中间数就判对称，忽略第 2、4 项可以不对称。',
        score: (q, t, s) => (/中位数|等差|正整数/.test(t) ? 7 : 0) + (/中位数|反例|等差/.test(s) ? 6 : 0) },
      { id: 'st-grp', title: '已知分组数据先算总和与总频数，再对比极差与波动', pitfall: '直接拿两组的平均数算术平均，忽略两组样本量权重不同。',
        score: (q, t, s) => (/极差|标准差|频数|图表/.test(t) ? 5 : 1) }
    ]
  };

  /* ───────────── 逻辑 11 考点 · 同章强干扰首步决策库 ───────────── */
  const LOGIC_MOVES = {
    'l-cond': [
      { id: 'lc-chain', title: '先翻译假言箭头（「只有/除非」后推前），串联后取逆否', pitfall: '把「只有 B 才 A」错译成 B→A，整条推理链方向直接反掉。',
        score: (q, t, s) => (/只有|除非|只要|如果.*就/.test(t) ? 5 : 1) + (/逆否|串联|→.*→/.test(s) ? 6 : 0) },
      { id: 'lc-dem', title: '德摩根否定联言/选言，再用「否后必否前」一步出结论', pitfall: '错把「没有同时做到 A 和 B」当成「A 和 B 都没做到」，是最高频陷阱。',
        score: (q, t, s) => (/既.*又|同时做到|没有同时|或者/.test(t) ? 6 : 0) + (/否后|德摩根|¬\(/.test(s) ? 7 : 0) },
      { id: 'lc-dil', title: '识别二难归谬：A→B 且 ¬A→B 直接推出 B 恒成立', pitfall: '在是否启动 A 上反复假设打转，没看出两条分支指向同一结果 B。',
        score: (q, t, s) => (/如果.*如果不|无论|不管/.test(t) ? 7 : 0) + (/二难|归谬|无论/.test(s) ? 7 : 0) },
      { id: 'lc-syl', title: '三段论直言传递：全称逆否后与特称「有的」首尾相接', pitfall: '把「有的 C 不是 A」倒推成「有的 A 不是 C」，或擅自扩大为「所有」。',
        score: (q, t, s) => (/所有.*都是|有些.*不是|有的/.test(t) ? 7 : 0) + (/三段论|有的.*→/.test(s) ? 6 : 0) }
    ],
    'l-truth': [
      { id: 'lt-contra', title: '一找唯一矛盾（一真一假），二绕开看其余全真/全假', pitfall: '不先找矛盾直接逐个假设谁获奖，4 个人要穷举 4 轮极易算乱。',
        score: (q, t, s) => (/真话|假话|只有.*说/.test(t) ? 8 : 0) + (/矛盾|绕开|其余/.test(s) ? 7 : 0) },
      { id: 'lt-modal', title: '模态/量词否定全反转：¬◇P ⇔ □¬P，¬所有 ⇔ 有的不', pitfall: '否定词越过模态词时漏改「且/或」或漏转蕴含方向。',
        score: (q, t, s) => (/不可能|必然|并非|可能/.test(t) ? 8 : 0) + (/模态|□|◇/.test(s) ? 7 : 0) },
      { id: 'lt-opp', title: '无矛盾时找反对/下反对关系（两个「所有」必有一假）', pitfall: '本题存在直接矛盾项，不必兜圈找反对关系。',
        score: (q, t, s) => (/反对|至少一假|至少一真/.test(s) ? 8 : 1) },
      { id: 'lt-hyp', title: '假设法归谬：先假设重复被提及的陈述为真推矛盾', pitfall: '存在明显矛盾对时用假设法反而多绕一步。',
        score: (q, t, s) => (/假设.*为真|归谬/.test(s) ? 6 : 1) }
    ],
    'l-order': [
      { id: 'lo-elim', title: '单问直接拿确定条件逐条代入排除选项（省去全排列）', pitfall: '题目给的是多问一拖二或要求推出确定位置时，光看选项排不干净。',
        score: (q, t, s) => (!q.grp && /以下哪项可能|哪项排列|从前往后/.test(t) ? 7 : 0) + (/代入|排除选项/.test(s) ? 6 : 0) },
      { id: 'lo-block', title: '画位置槽，先放紧邻捆绑块与首尾最大约束锁死中段', pitfall: '忽略紧邻捆绑块，逐一试填 5 个位置会衍生大量无效分支。',
        score: (q, t, s) => (/紧邻|相邻|之前|之后|次日/.test(t) ? 6 : 0) + (/紧邻|前两位|槽|不相邻/.test(s) ? 6 : 0) },
      { id: 'lo-tbl', title: '画周期排班表，先按「每人次数/每天上限」切出满额块', pitfall: '不先算清每天名额上限直接读假言条件，很难看出哪天已满额。',
        score: (q, t, s) => (/<table|周一|周二|上午|下午|值班/.test(t) ? 8 : 0) + (/表格|周二|周五|满额/.test(s) ? 6 : 0) },
      { id: 'lo-freq', title: '从出现频次最高的人/不连续约束切入，缩小到 2 个候选位', pitfall: '从只出现一次的边缘元素入手无法触发连锁锁定。',
        score: (q, t, s) => (/值班.*2\s*天|不连续|出现次数/.test(t + s) ? 7 : 1) }
    ],
    'l-match': [
      { id: 'lm-anchor', title: '从确定事实或最大否定限制（不 A 也不 B）切入连锁推', pitfall: '从头按条件(1)(2)(3)顺推，遇到假言前件未触发就会卡住。',
        score: (q, t, s) => (/若决定|如果派|不去.*也不|已知/.test(t) ? 6 : 0) + (/确定信息|出发|链式|不去/.test(s) ? 6 : 0) },
      { id: 'lm-full', title: '抓「同组占满」算剩余名额缺口，反向逼出第三组归属', pitfall: '不先算每组人数上限，容易把已经满额的分组重复塞人。',
        score: (q, t, s) => (/平均分|每.*恰好\s*2|同一展厅|同一个部门/.test(t) ? 8 : 0) + (/已满|占满|满额|剩余/.test(s) ? 7 : 0) },
      { id: 'lm-neg', title: '假言触发后用「否一推一（至少选一）」锁定必选元素', pitfall: '忽略选言条件「A 和 B 至少派一人」，推出 ¬A 后漏推 B。',
        score: (q, t, s) => (/至少派|至少选|至多选/.test(t) ? 7 : 0) + (/否定肯定|否一推一|至少/.test(s) ? 6 : 0) },
      { id: 'lm-2d', title: '二维属性列 3×3 交叉对照，抓跨维唯一绑定（如去上海=坐高铁）', pitfall: '把城市和交通方式分开硬凑，没把绑定对合并成一个整体。',
        score: (q, t, s) => (/分别前往|分别乘坐|分别采用|各不相同/.test(t) ? 8 : 0) }
    ],
    'l-num': [
      { id: 'ln-split', title: '先锁总和唯一拆分（如 1+2+3+4=10），再用倍数/和式排伪', pitfall: '直接设 4 个未知数列不等式，不如先写死整数唯一拆分快 5 倍。',
        score: (q, t, s) => (/互不相同|至少\s*[12]\s*人|共有.*10|共有.*14/.test(t) ? 8 : 0) + (/唯一拆分|1\+2\+3\+4|2\+3\+4\+5/.test(s) ? 8 : 0) },
      { id: 'ln-grid', title: '数阵/方阵盯同行同列十字交汇点，用唯一性逐格锁死', pitfall: '从边缘空格乱填会导致反复擦改，必须先填约束最多的十字中心。',
        score: (q, t, s) => (/<table|行|列|九宫|方阵|格子/.test(t) ? 8 : 0) + (/同行|同列|交汇/.test(s) ? 6 : 0) },
      { id: 'ln-sum', title: '抓总分/总场次守恒，结合奇偶性与不等式链夹逼唯一值', pitfall: '逐局枚举胜负平分支太多，必须先用总分守恒砍掉大部分情况。',
        score: (q, t, s) => (/积分|胜|负|总分|单循环|多于|少于/.test(t) ? 7 : 0) + (/守恒|总场次|不等式/.test(s) ? 6 : 0) },
      { id: 'ln-ratio', title: '区分「占比高低」与「绝对人数」，先补基数再比大小', pitfall: '把百分比直接当人数加减是数量推理最常见误区。',
        score: (q, t, s) => (/比例|%|占比|高于/.test(t) ? 6 : 1) }
    ],
    'l-weak': [
      { id: 'lw-other', title: '找「另有他因」：引入同期另一重要变量解释结果变化', pitfall: '若题干本身存在概念跳跃或倒果为因，泛泛提一个弱他因力度不如拆桥/倒置。',
        score: (q, t, s) => (/他因|另一.*原因|另有|同期/.test(s) ? 8 : 2) },
      { id: 'lw-rev', title: '抓「因果倒置」：指出实为结果 B 导致原因 A', pitfall: '因果倒置只适用于相关性推因果的题干，对措施目的型不适用。',
        score: (q, t, s) => (/因果倒置|倒置|原本.*才/.test(s) ? 9 : 1) },
      { id: 'lw-cut', title: '直接「拆桥」：切断论据概念 A 到论点概念 B 的隐含跳跃', pitfall: '论据和论点围绕同一核心概念谈因果时，硬找概念跳跃会跑偏。',
        score: (q, t, s) => (/拆桥|切断|逻辑跳跃|不等于|不等同/.test(s) ? 9 : 2) },
      { id: 'lw-base', title: '打「基数偏差 / 措施反作用」：无分母或落地产出负效应', pitfall: '非数据占比或非政策措施题时，别硬套基数或成本反作用。',
        score: (q, t, s) => (/基数|分母|样本|反作用|无法落地|对照组/.test(s) ? 8 : 2) }
    ],
    'l-sup': [
      { id: 'ls-bridge', title: '概念跳跃首选「搭桥」：直接把论据 A 与论点 B 连起来', pitfall: '论据与论点概念一致、缺的是因果排他时，没有桥可搭。',
        score: (q, t, s) => (/搭桥|桥梁|建立联系/.test(s) ? 9 : 2) },
      { id: 'ls-noother', title: '实验/对比题首选「排除他因」或补「无 A 则无 B」对照', pitfall: '若题干缺的是两概念间的逻辑环节，单靠排除他因补不上断层。',
        score: (q, t, s) => (/排除他因|对照组|未发生|其余条件|无A则无B/.test(s) ? 9 : 2) },
      { id: 'ls-evid', title: '补充实证/机理论据，直接坐实论点成立的底层逻辑', pitfall: '仅重复题干结论或举例个别案例，力度弱于补机理与排他因。',
        score: (q, t, s) => (/补充.*论据|实证|机理|净收益|直接支持/.test(s) ? 7 : 2) },
      { id: 'ls-prin', title: '给原则/规则支持：补上支撑判断成立的普遍价值或行为原则', pitfall: '事实因果题需要实证或对照，抽象价值原则撑不住数据结论。',
        score: (q, t, s) => (/原则|普遍|行为原则|消费者行为/.test(s) ? 7 : 1) }
    ],
    'l-assm': [
      { id: 'la-bridge', title: '找概念搭桥前提，并用「否定代入法」验证论证是否崩塌', pitfall: '不验否定代入容易误选“锦上添花”的充分条件，而非必要前提。',
        score: (q, t, s) => (/搭桥|否定代入|跳跃/.test(s) ? 9 : 3) },
      { id: 'la-feas', title: '措施目的型：假设「方法切实可行且无新瓶颈/致命干扰」', pitfall: '纯因果推导题无需假设措施可行性，应优先看概念桥或排他因。',
        score: (q, t, s) => (/可行|瓶颈|干扰|不会因为|成本/.test(s) ? 9 : 2) },
      { id: 'la-noother', title: '排他前提：假设不存在其他因素完全抵消或替代该原因', pitfall: '表述含「全部/唯一/完全一致」的过度绝对选项通常不是必要前提。',
        score: (q, t, s) => (/排除|其他因素|误报|并非/.test(s) ? 7 : 2) },
      { id: 'la-base', title: '统计前提：假设样本基数可比、监测口径前后一致', pitfall: '非统计对比题勿强套样本口径假设。',
        score: (q, t, s) => (/口径|样本|基数|统计/.test(s) ? 7 : 1) }
    ],
    'l-expl': [
      { id: 'le-both', title: '标出「虽然 A，但是 B」双面矛盾，选同时兼容 A 且推出 B 的新因', pitfall: '只解释了 B 却推翻了题干事实 A 的选项必须直接排除。',
        score: (q, t, s) => (/矛盾|解释|兼顾|机理|反而/.test(s) ? 9 : 4) },
      { id: 'le-diff', title: '对比反差题找「两群体间的差异变量」，排除同等影响双方的共因', pitfall: '对实验组和对照组产生同等影响的选项，绝不可能解释二者差异。',
        score: (q, t, s) => (/差异|同等影响|区别|不同/.test(s) ? 8 : 3) },
      { id: 'le-comp', title: '数据悖论拆结构：检查总量、均价与结构占比的反向变动', pitfall: '单看总利润去解释营业额（或反之）会混淆口径。',
        score: (q, t, s) => (/营业额|结构|周转|占比|成本/.test(s) ? 7 : 2) },
      { id: 'le-base', title: '查分母基数变化：分子增加但分母增幅更大导致比率反降', pitfall: '未涉及比率倒挂时，无需强套分母扩张模型。',
        score: (q, t, s) => (/基数|分母|比率/.test(s) ? 7 : 1) }
    ],
    'l-struct': [
      { id: 'lst-abst', title: '抽象成字母结构（S/P、量词、肯否与方向）逐项比对', pitfall: '跟着选项的日常故事内容读，极易被相似题材带偏而忽略逻辑方向。',
        score: (q, t, s) => (/结构.*相似|推理.*相似|最为相似/.test(t) && !/错误|漏洞/.test(t) ? 8 : 0) + (/形式|结构|量词|三段论/.test(s) ? 6 : 0) },
      { id: 'lst-fall', title: '先锁定题干精确逻辑漏洞（基数谬误/以偏概全/偷换概念/倒置）', pitfall: '只看表面都有百分比或都有否定词，没核对核心谬误类型会错选。',
        score: (q, t, s) => (/错误|漏洞|谬误/.test(t) ? 8 : 0) + (/基数|以偏概全|偷换|不当类比|漏洞/.test(s) ? 7 : 0) },
      { id: 'lst-foc', title: '争论焦点找「甲明确肯定、乙明确否定」的同一命题', pitfall: '双方都认同的前提，或仅一方顺带提及的细节，都不是争论焦点。',
        score: (q, t, s) => (/争论|焦点|分歧/.test(t) ? 9 : 0) + (/焦点|交锋|双方均认可/.test(s) ? 7 : 0) },
      { id: 'lst-eval', title: '评价类题型抓「回答是/否能直接扭转结论」的关键分水岭问题', pitfall: '选了与原论证因果链无关的背景调查问题，无法评价论证强弱。',
        score: (q, t, s) => (/评价|最有用|最有帮助|需要了解/.test(t) ? 9 : 0) }
    ],
    'l-infer': [
      { id: 'li-weak', title: '紧守「从弱原则」：优先可能/有的，警惕绝对词与过度外推', pitfall: '题干只说“有的/部分/可能”，选项偷换成“所有/必然/最”一律排除。',
        score: (q, t, s) => (/从弱|可能|有的|绝对|过度/.test(s) ? 8 : 3) },
      { id: 'li-strict', title: '严格忠实题干边界：排无中生有比较、排强加因果', pitfall: '用日常常识脑补题干没说过的因果或横向比较，是推论题头号坑。',
        score: (q, t, s) => (/无中生有|未提及|强加因果|严格|推出/.test(s) ? 8 : 3) },
      { id: 'li-ratio', title: '警惕比例与绝对数偷换：只给占比/降幅不能推绝对总量变化', pitfall: '把“单位成本下降 20%”直接推成“总利润必然上升”漏看销量与投入。',
        score: (q, t, s) => (/占比|比例|绝对|成本|基数/.test(t + s) ? 7 : 2) },
      { id: 'li-chain', title: '题干含隐含条件句时，先做等价翻译再核对逆否结论', pitfall: '只凭语感概括，容易漏掉“所有 A 都实现了 B”背后的全称推出关系。',
        score: (q, t, s) => (/全部实现|必然|只有|只要/.test(t) ? 6 : 2) }
    ]
  };

  function getDecisionItem(subj, q) {
    const bank = subj === 'math' ? MATH_MOVES : LOGIC_MOVES;
    const moves = bank && bank[q.t];
    if (!moves || moves.length < 4) return null;
    const t = plainText((q.stem || '') + ' ' + (q.c1 || '') + ' ' + (q.c2 || '') + ' ' + (q.sub || ''));
    const s = plainText(q.sol || '');
    const scored = moves.map((m, idx) => ({ m, sc: m.score(q, t, s), idx }));
    scored.sort((a, b) => (b.sc - a.sc) || (a.idx - b.idx));
    const best = scored[0].m;
    const distractors = scored.slice(1, 4).map(x => x.m);
    const opts = [best, ...distractors];
    // Deterministic shuffle per question id so options don't always land on slot 0
    let seed = 0;
    for (let i = 0; i < q.id.length; i++) seed = (seed * 31 + q.id.charCodeAt(i)) >>> 0;
    for (let i = opts.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      const tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp;
    }
    return { q, best, opts };
  }

  /* 后台静默弹性决策节奏（按题干字数 + 个人历史反应 EWMA，绝无高压倒计时） */
  function decRefSec(subj, q) {
    const len = plainText((q.stem || '') + ' ' + (q.c1 || '') + ' ' + (q.c2 || '')).length;
    const base = clamp(14 + Math.round(len / 16), 14, 34);
    const p = S && S.pace && S.pace['dec|' + subj];
    if (!p || !p.n) return Math.round(base * 1.15);
    return Math.round(base * clamp(p.ratio * 0.94, 0.85, 1.5));
  }
  function learnDecPace(subj, q, secs, ok) {
    if (!S || !ok) return;
    const len = plainText((q.stem || '') + ' ' + (q.c1 || '') + ' ' + (q.c2 || '')).length;
    const base = clamp(14 + Math.round(len / 16), 14, 34);
    if (!(secs >= 2 && secs <= base * 4)) return;
    S.pace = S.pace || {};
    const k = 'dec|' + subj;
    const prev = S.pace[k] || { ratio: 1.15, n: 0 };
    const obs = clamp(secs / base, 0.45, 2.2);
    const alpha = prev.n < 4 ? 0.35 : 0.22;
    S.pace[k] = { ratio: Math.round((prev.ratio * (1 - alpha) + obs * alpha) * 1000) / 1000, n: Math.min(999, prev.n + 1) };
    save();
  }

  function firstStepExcerpt(q) {
    const raw = String(q.sol || '').replace(/<br\s*\/?>/gi, ' ').trim();
    const cleaned = raw.replace(/^思路[：:]\s*/, '').replace(/^【[^】]{1,12}】\s*/, '');
    if (!cleaned) return '';
    // Keep up to 2 crisp sentences without cutting inside $...$
    let inMath = false, stops = 0, cut = cleaned.length;
    for (let i = 0; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (ch === '\\' && cleaned[i + 1] === '$') { i++; continue; }
      if (ch === '$') inMath = !inMath;
      if (!inMath && (ch === '。' || ch === '；') && i >= 18) {
        stops++;
        if (stops >= 2 || i >= 115) { cut = i + 1; break; }
      }
    }
    return cleaned.slice(0, cut);
  }

  let decTick = null;
  function stopDecTick() { clearInterval(decTick); decTick = null; }

  window.launchFirstStepDrill = function (subj, d, pool, title, exKey) {
    stopDecTick();
    const items = [];
    const seen = new Set();
    const sorted = pool.slice().sort((a, b) => {
      const ra = a.real ? 20 : 0, rb = b.real ? 20 : 0;
      const wa = (S.cards[a.id] && isWrongC(S.cards[a.id])) ? 15 : S.cards[a.id] ? 0 : 10;
      const wb = (S.cards[b.id] && isWrongC(S.cards[b.id])) ? 15 : S.cards[b.id] ? 0 : 10;
      return (rb + wb + (b.y || 2015) * 0.2) - (ra + wa + (a.y || 2015) * 0.2);
    });
    for (let i = 0; i < sorted.length && items.length < 8; i++) {
      const q = sorted[i];
      if (seen.has(q.id) || q.skip) continue;
      const it = getDecisionItem(subj, q);
      if (it) { seen.add(q.id); items.push(it); }
    }
    if (!items.length) { toast('当前分组暂无适用题目'); return; }

    const st = { idx: 0, picked: {}, t0: Date.now() };

    const renderStep = () => {
      stopDecTick();
      if (st.idx >= items.length) {
        const vals = Object.values(st.picked);
        const okN = vals.filter(x => x.ok).length;
        const avgS = vals.length ? Math.round(vals.reduce((a, x) => a + x.t, 0) / vals.length) : 0;
        html(`<section class="sd-shell">
          <div class="sd-top">
            <a href="#" class="sd-back" id="sdBack">‹ 返回速通</a>
            <span class="sd-ttl">${esc(title)}</span>
          </div>
          <div class="sd-sum">
            <div class="sd-big"><span class="num">${okN}</span><span class="of">/ ${items.length}</span></div>
            <p class="sd-cap">首步决策命中 · 均用时 ${avgS}s</p>
            <div class="sd-sacts">
              <button type="button" class="go" id="sdAgain">再来一组</button>
              <button type="button" class="ghost" id="sdDone">回速通页</button>
            </div>
          </div>
        </section>`);
        $('#sdBack').onclick = ev => { ev.preventDefault(); viewExtreme(subj); };
        $('#sdDone').onclick = () => viewExtreme(subj);
        $('#sdAgain').onclick = () => {
          const rest = pool.filter(q => !seen.has(q.id));
          window.launchFirstStepDrill(subj, d, rest.length >= 4 ? rest : pool, title, exKey);
        };
        return;
      }

      const it = items[st.idx], q = it.q;
      const rec = st.picked[st.idx];
      const refS = decRefSec(subj, q);
      if (!rec) st.t0 = Date.now();

      html(`<section class="sd-shell">
        <div class="sd-top">
          <a href="#" class="sd-back" id="sdBack">‹ 速通</a>
          <div class="sd-dots">${items.map((_, k) => {
            const r = st.picked[k];
            return `<i class="${r ? (r.ok ? 'y' : 'n') : ''}${k === st.idx ? ' cur' : ''}"></i>`;
          }).join('')}</div>
          <span class="clock mono" id="sdClock">${rec ? rec.t + 's' : '00:00'}</span>
        </div>

        <article class="sd-card">
          <div class="sd-meta">
            <span>${esc(q.src)}</span>
            ${lvBadge(q)}
            <span class="sd-sub">${esc(q.sub || '')}</span>
          </div>
          <div class="sd-stem">${q.stem}</div>
          ${q.fig ? `<img class="fig" src="${q.fig}" alt="">` : ''}
          ${q.kind === 'cond' ? `<div class="conds"><p>(1) ${q.c1}</p><p>(2) ${q.c2}</p></div>` : ''}
        </article>

        <div class="sd-q">第一步怎么切入？</div>
        <div class="sd-opts">
          ${it.opts.map((m, k) => {
            let cls = '';
            if (rec) {
              if (m.id === it.best.id) cls = 'right';
              else if (rec.id === m.id) cls = 'wrong';
            }
            return `<button type="button" class="sd-opt ${cls}" data-mid="${esc(m.id)}" ${rec ? 'disabled' : ''}>
              <b>${k + 1}</b><span>${esc(m.title)}</span>
            </button>`;
          }).join('')}
        </div>

        ${rec ? `<div class="sd-fb ${rec.ok ? 'ok' : 'bad'}">
          <div class="sd-fbh">
            <b>${rec.ok ? '方向准确' : '更优首步：' + esc(it.best.title)}</b>
            <span class="mono">${rec.t}s</span>
          </div>
          ${!rec.ok && rec.pitfall ? `<p class="sd-pit">所选偏差：${esc(rec.pitfall)}</p>` : ''}
          <div class="sd-sol">${firstStepExcerpt(q)}</div>
          <div class="sd-fbar">
            <a href="#" class="sd-full" id="sdFull">完整做这题</a>
            <button type="button" class="go sm" id="sdNext">${st.idx + 1 < items.length ? '下一题' : '看结果'}</button>
          </div>
        </div>` : ''}
      </section>`);

      typeset(app);
      $('#sdBack').onclick = ev => { ev.preventDefault(); stopDecTick(); viewExtreme(subj); };

      if (!rec) {
        const updC = () => {
          const el = $('#sdClock');
          if (!el) { stopDecTick(); return; }
          const sec = Math.floor((Date.now() - st.t0) / 1000);
          el.textContent = mmss(sec);
          el.className = 'clock mono' + (sec > refS * 1.4 ? ' over' : '');
        };
        updC();
        decTick = setInterval(updC, 1000);

        app.querySelectorAll('[data-mid]').forEach(btn => btn.onclick = () => {
          stopDecTick();
          const mid = btn.dataset.mid;
          const chosen = it.opts.find(x => x.id === mid);
          const ok = mid === it.best.id;
          const secs = Math.max(1, Math.round((Date.now() - st.t0) / 1000));
          st.picked[st.idx] = { id: mid, ok, t: secs, pitfall: chosen ? chosen.pitfall : '' };
          learnDecPace(subj, q, secs, ok);
          renderStep();
        });
      } else {
        const nx = $('#sdNext');
        if (nx) nx.onclick = () => { st.idx++; renderStep(); window.scrollTo(0, 0); };
        const fl = $('#sdFull');
        if (fl) fl.onclick = ev => {
          ev.preventDefault();
          startSession({ mode: 'one', subj: subj, ids: [q.id], title: q.src });
        };
      }
    };

    renderStep();
    window.scrollTo(0, 0);
  };

  /* ───────────── 3 题阶梯验收（1 基础 + 1 中档 + 1 进阶，过关自动点亮） ───────────── */
  window.launchLadderTest = function (subj, d, pool, subName, exKey) {
    const usable = pool.filter(q => !q.skip && !q.grp);
    if (!usable.length) { toast('该类暂无可用题目'); return; }
    const used = new Set();
    const pickLv = targetLv => {
      const cands = usable.filter(q => !used.has(q.id)).sort((a, b) => {
        const da = Math.abs(lvMeta(a.lv).n - targetLv), db = Math.abs(lvMeta(b.lv).n - targetLv);
        const ra = a.real ? 0 : 1, rb = b.real ? 0 : 1;
        const ua = S.cards[a.id] ? 1 : 0, ub = S.cards[b.id] ? 1 : 0;
        return (da - db) || (ua - ub) || (ra - rb) || ((b.y || 2015) - (a.y || 2015));
      });
      if (cands.length) { used.add(cands[0].id); return cands[0]; }
      return null;
    };
    const picked = [pickLv(1), pickLv(2), pickLv(3)].filter(Boolean);
    const ids = [], tags = {};
    const stepLbl = ['阶梯 · 基础', '阶梯 · 中档', '阶梯 · 进阶'];
    picked.forEach((q, idx) => { pushQ({ ids }, d, q); tags[q.id] = stepLbl[idx] || '阶梯验收'; });
    startSession({
      mode: 'list', subj: subj, ids: ids, tags: tags,
      exKey: exKey, exSub: subName, exPassN: Math.min(2, ids.length),
      title: subName + ' · 阶梯验收'
    });
  };

  window.addEventListener('hashchange', stopDecTick);
})();
