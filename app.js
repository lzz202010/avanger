/* beta111 · Next 极简高分版
   核心逻辑:
   1. 从真题母题出发:每道题自动归入「二级命题母型(sub)」,统计近10–16年真题出题频次、年份走势、条充A-E分布规律;
   2. 模拟例题同构调用:基于二级母型与题干/解析特征词构建「真题母题 ↔ 模拟经典例题(决胜200/1000题/思维定势/冲点讲义)」双向同构图,
      做完真题即时展示本型命题规律与关联模拟例题(可一键展开对比解析,或一键插入下一题实操),答错真题自动调用最相似的模拟例题降维拆解;
   3. 最短时间拿高分(ROI 驱动):按「年均必考分值 × 可提空间 ÷ 攻克难度与耗时」实时计算提分性价比最高的最短路径;
   4. 错题定性 2.0:后台贝叶斯推断(把握度+用时+看解析时长+同型后续表现) + 判分栏一键显式切换「手滑失误 ⇄ 知识漏洞」。 */
'use strict';

const $ = (s, el) => (el || document).querySelector(s);
const app = $('#app');
const DAY = 86400000;
const KEY = 'ult.v1';
const SUBJ = {
  math: { name: '数学', pts: 3, per: 25, sec: 150, tgt: 60 },
  logic: { name: '逻辑', pts: 2, per: 30, sec: 120, tgt: 46 },
  gk: { name: '公考', pts: 1, per: 135, sec: 55, tgt: 95 }
};
const IV = [1, 3, 7, 16, 35];
const IV_SPRINT = [1, 2, 4, 7, 10];
const LET = 'ABCDE';
const LVN = ['', '基础', '中等', '较难', '挑战'];
const COND_OPTS = [
  '条件(1)充分,但条件(2)不充分',
  '条件(2)充分,但条件(1)不充分',
  '条件(1)和(2)单独都不充分,但联合起来充分',
  '条件(1)充分,条件(2)也充分',
  '条件(1)和(2)单独都不充分,联合起来也不充分'
];
const gN = () => S.groupN || 10;

/* ───────────── 状态与存档(100% 兼容 Ultimate 旧存档与备份) ───────────── */
function fresh() {
  return {
    subj: 'math', cards: {}, tp: {}, days: {}, goal: 20,
    target: { math: SUBJ.math.tgt, logic: SUBJ.logic.tgt, gk: SUBJ.gk.tgt },
    papers: {}, hist: [], cur: null, fav: {}, sprint: true, dsErr: []
  };
}
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { S = fresh(); }
if (S.sprint === undefined) S.sprint = true;
S.target = Object.assign({ math: SUBJ.math.tgt, logic: SUBJ.logic.tgt, gk: SUBJ.gk.tgt }, S.target);
S.fav = S.fav || {};
S.dsErr = Array.isArray(S.dsErr) ? S.dsErr : [];
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 隐私模式 */ } }

const META = window.UMETA;
const DATA = window.UDATA = window.UDATA || {};
const loading = {};
function loadData(subj) {
  if (DATA[subj] && DATA[subj].byId) return Promise.resolve(DATA[subj]);
  return loading[subj] = loading[subj] || new Promise(function (ok, fail) {
    const s = document.createElement('script');
    s.src = window.UFILES[subj];
    s.onload = function () {
      const d = DATA[subj];
      if (!d || !Array.isArray(d.qs)) {
        delete loading[subj]; s.remove(); fail(new Error('题库数据异常：' + subj)); return;
      }
      d.byId = {};
      d.qs.forEach(function (q) { d.byId[q.id] = q; });
      d.grp = {};
      d.qs.forEach(function (q) { if (q.grp) (d.grp[q.grp] = d.grp[q.grp] || []).push(q.id); });
      d.topic = {};
      d.topics.forEach(function (t) { d.topic[t.id] = t; });
      indexBank(d, subj);
      ok(d);
    };
    s.onerror = function (e) { delete loading[subj]; s.remove(); fail(e || new Error('题库加载失败：' + subj)); };
    document.head.append(s);
  });
}
function topicsOf(subj) { return META[subj].topics; }
function secOf(subj, tid) { const t = topicsOf(subj).find(x => x.id === tid); return (t && t.sec) || SUBJ[subj].sec; }
function topicName(subj, tid) { const t = topicsOf(subj).find(x => x.id === tid); return t ? t.name : tid; }

/* ───────────── 能力模型(Elo / 一参数 IRT)与二级母型同构图 ───────────── */
const SUB_RULES = {
  math: {
    'm-ratio': [
      ['利润与打折', /利润|售价|进价|成本|打折|折扣|标价|亏|赚/],
      ['溶液与浓度', /浓度|溶液|溶质|蒸发|稀释|酒精|盐水|倒出/],
      ['增长率与比例', /增长率|增长了|同比|连比|比例|比值|百分比|%/],
      ['分段计费与分配', /分段|税|阶梯|收费|和差|分配/]
    ],
    'm-work': [
      ['注水排水与牛吃草', /水管|注水|排水|水池|牛吃草|检票|漏水/],
      ['轮流与变速工程', /轮流|交替|休息|请假|先.{1,6}后|提速|效率提高/],
      ['多人合作工程', /工程|甲|乙|合作|单独|完成|工期/]
    ],
    'm-move': [
      ['流水行船', /顺水|逆水|水流|静水|游船|船/],
      ['环形与多次相遇', /环形|跑道|圈|第.{1,3}次相遇|往返|迎面/],
      ['火车过桥与变速', /火车|车身|隧道|桥|提速|减速|迟到|早到/],
      ['直线相遇与追及', /相遇|追上|追及|相距|速度|千米|km/]
    ],
    'm-avg': [
      ['容斥原理(多集合)', /既.{1,6}又|都参加|都不|至少参加|交集|容斥|集合/],
      ['平均值与十字交叉', /平均分|平均数|平均值|均值|混合|男女平均/],
      ['至多至少与抽屉', /至少有|至多有|最不利|抽屉/]
    ],
    'm-eqapp': [
      ['不定方程与整数解', /不定方程|正整数|自然数|整袋|整盒|购买.{1,8}件/],
      ['应用最值与盈亏', /最多|最少|最大利润|最大收益|不足|多出|盈亏/],
      ['年龄与还原问题', /年龄|岁|逆推|还原/]
    ],
    'm-real': [
      ['绝对值几何意义与最值', /\|x\s*[-+].*\|.*\+\s*\|x|绝对值.*最小|三角不等式|\|a\s*[-+]\s*b\|/],
      ['非负性与绝对值化简', /\|[^|]+\|.*\sqrt|非负|去绝对值|\|x\|/],
      ['质数合数与整除余数', /质数|素数|合数|公约数|公倍数|整除|余数|因数/],
      ['奇偶有理数与实数运算', /奇数|偶数|有理数|无理数|整数部分|小数部分/]
    ],
    'm-alg': [
      ['因式定理与余式定理', /余式|因式|整除|f\([-\d]+\)/],
      ['乘法公式与分式求值', /x\s*\+\s*\\frac\{1\}\{x\}|a\^3\s*[+-]\s*b\^3|a\^2\s*\+\s*b\^2\s*\+\s*c\^2|分式/],
      ['二次函数与指对函数', /抛物线|对称轴|顶点|f\(x\)|\\log|\\ln|指数/]
    ],
    'm-ineq': [
      ['韦达定理与根的分布', /两根|实根|x_1|x_2|韦达|判别式|\\Delta/],
      ['均值不等式求最值', /均值不等式|算术平均|几何平均|正实数.*最小|ab.*最大/],
      ['绝对值与分式不等式', /解集|不等式|恒成立|取值范围/]
    ],
    'm-seq': [
      ['等差数列性质与最值', /等差|S_n.*最大|公差|前\s*n\s*项和/],
      ['等比数列与无穷递缩', /等比|公比|q\^n/],
      ['递推数列与裂项求和', /S_n.*a_n|a_\{n\+1\}|递推|裂项|1\/\(n/]
    ],
    'm-plane': [
      ['圆与扇形弓形阴影', /扇形|半圆|圆|弧|阴影.*π|\\pi/],
      ['三角形相似与燕尾面积', /相似|重心|中线|面积比|DE\s*\/\/\s*BC|燕尾|高之比/],
      ['四边形梯形与割补', /梯形|矩形|正方形|平行四边形|菱形|对角线/],
      ['直角三角形与勾股定理', /直角|勾股|斜边|内切圆|外接圆/]
    ],
    'm-ana': [
      ['直线与圆相切及弦长', /相切|切线|弦长|圆心到直线|相交于\s*A/],
      ['点线对称与反射最值', /对称|关于直线|反射|PA\s*\+\s*PB.*最小/],
      ['圆与圆位置关系', /两圆|外切|内切|公共弦|圆.*与圆/],
      ['可行域面积与线性规划', /围成|区域.*面积|满足不等式|可行域/]
    ],
    'm-solid': [
      ['球与内接外切几何体', /球|外接球|内切球|半径为\s*R/],
      ['正方体长方体截面与对角线', /正方体|长方体|棱长|体对角线|截面/],
      ['圆柱圆锥与旋转体水位', /圆柱|圆锥|旋转|水面|体积|侧面积/]
    ],
    'm-comb': [
      ['分组分配与隔板法', /分组|分给|分配|每个.*至少|相同.*不同|隔板/],
      ['相邻捆绑与不相邻插空', /相邻|不相邻|不能在一起|相间|插空|捆绑/],
      ['错位重排与涂色配对', /错位|不对号|原本|涂色|染色|相邻不同色/],
      ['数字排列与有限制选派', /几位数|偶数|至多|至少.*选|排法|选法/]
    ],
    'm-prob': [
      ['独立事件与伯努利比赛', /独立|甲胜|比赛|局|射击|命中|至多.*次/],
      ['古典概型(摸球与取样)', /摸出|取出|袋中|球|卡片|正品|次品/],
      ['数字几何与分房概率', /房间|掷|骰子|点数|区间|面积/]
    ],
    'm-stat': [
      ['方差标准差缩放性质', /方差|标准差|s\^2/],
      ['平均数中位数与极差', /中位数|众数|极差|平均数/]
    ]
  },
  logic: {
    'l-cond': [
      ['二难推理与归谬法', /二难|如果.*且如果|无论.*都/],
      ['选言与除非否则转换', /除非|否则|或者|要么|至多有一/],
      ['假言连锁与逆否传递', /如果|只有|只要|就|才|则|推出/]
    ],
    'l-truth': [
      ['真假话矛盾与反对关系', /只有一[句个]真|只有一[句个]假|一真|一假|说真话|说假话/],
      ['模态与量化词否定', /可能|必然|所有.*都|有的.*不/]
    ],
    'l-order': [
      ['星期日期与轮值排班', /周一|周二|星期|第[一二三四五六七]天|值班|日程/],
      ['线性前后与相邻排序', /顺序|依次|前面|后面|相邻|第[一二三四五六七]位/]
    ],
    'l-match': [
      ['分组选派与名额限制', /选派|入选|至少.*人|至多.*人|同组|搭配/],
      ['多维人物属性匹配', /分别|各自|恰好|甲、乙、丙/]
    ],
    'l-num': [
      ['数阵网格与空间排布', /方阵|行|列|格子|房间|位置/],
      ['数量比例与积分推导', /比赛|得分|票数|人数|多于|少于/]
    ],
    'l-weak': [
      ['因果倒置与另有他因', /因果|他因|是因为|导致|真正原因/],
      ['对比实验与样本偏差质疑', /实验|对照组|样本|调查|比例|基数/],
      ['拆桥与反例直接质疑', /质疑|削弱|反驳|动摇/]
    ],
    'l-sup': [
      ['搭桥与补充核心论据', /联系|搭桥|前提|支持|加强/],
      ['排除他因与对照补强', /没有其他|对照组|排除|无A则无B/]
    ],
    'l-assm': [
      ['搭桥型必要条件假设', /假设|前提|必须|除非|否则不能/],
      ['可行性与抗干扰假设', /可行|不会导致|没有副作用/]
    ],
    'l-expl': [
      ['引入他因解释矛盾反差', /解释|矛盾|看似|却|反而|尽管/]
    ],
    'l-struct': [
      ['推理结构相似比较', /结构.*相似|最为类似|推理方式/],
      ['逻辑漏洞与争论焦点评价', /漏洞|谬误|缺陷|焦点|分歧|评价/]
    ],
    'l-infer': [
      ['数量比例与比较推论', /比例|百分比|超过|多于|少于|平均/],
      ['严格依据题干归纳推出', /由此可以推出|能得出|概括|结论/]
    ]
  }
};

/* 二级母题「破题口诀与考场秒杀规律(SUB_TIPS)」:一句话锁定考场切入点与防坑铁律 */
const SUB_TIPS = {
  // 数学 15 考点高频二级母型
  '利润与打折': '特值法设成本为100；条充题只给百分比无绝对量时求比例必充分、求具体金额必不充分',
  '溶液与浓度': '抓住「蒸发稀释溶质不变」或十字交叉法；多次等量倒出再加水用连乘 c₀·(1-x/V)ⁿ',
  '增长率与比例': '见连比设公比 k；连续增降 a(1+p)(1-q)，涨 r 后恢复原值需降 r/(1+r)',
  '分段计费与分配': '先算各档满额临界金额反推所在区间，分段列式勿漏首档基数',
  '注水排水与牛吃草': '设单位时间进/排水效率；牛吃草套核心公式：原有量=(牛数-草速)×时间',
  '轮流与变速工程': '交替合作先捆绑算整周期工作量，剩余零头按先后顺序逐段手动拆解',
  '多人合作工程': '设工作总量为完工时间的最小公倍数，转整数效率加减，忌列分式硬算',
  '流水行船': '顺水速=船+水、逆水速=船-水；往返平均速度 (v²-u²)/v 恒小于静水速',
  '环形与多次相遇': '环形同向每追上1次多跑1圈；直线两端出发第 n 次迎面相遇共走 (2n-1) 个全程',
  '火车过桥与变速': '过桥总路程=桥长+车长；变速迟到/早到直接用速度比反推原定时间比',
  '直线相遇与追及': '同时出发时间相同看「路程比=速度比」；画线段图抓同时刻位置点秒列比例',
  '容斥原理(多集合)': '两集合 A+B-A∩B=总-都不；三集合带「只满足两项」看重叠次数，求最值用极端交集',
  '平均值与十字交叉': '两群体混合必用十字交叉：人数比=交叉均值差之比，总均值距哪边近哪边人多',
  '至多至少与抽屉': '「至少有 k 个相同」用最不利原则：每种先取 (k-1) 个再 +1；和定最值让其余项尽大或尽小',
  '不定方程与整数解': '利用奇偶性、5/0尾数、整除倍数先锁死一个未知数，再穷举正整数解',
  '应用最值与盈亏': '单价×销量二次函数求顶点 -b/(2a)，非整数时取离对称轴最近的整数验算',
  '年龄与还原问题': '紧扣「两人年龄差永远不变」；逆向还原从最终结果倒推列表',
  '绝对值几何意义与最值': '|x-a|+|x-b|≥|a-b|（x在[a,b]间取平底最小值，无最大值）；|x-a|-|x-b|∈[-|a-b|,|a-b|]',
  '非负性与绝对值化简': '绝对值+根号+平方=0 则各项必同时为0；去绝对值先画零点分段标正负',
  '质数合数与整除余数': '见「质数和差为奇」必含唯一偶质数 2；同余问题用「余同加余、和同加和、差同减差」',
  '奇偶有理数与实数运算': '有理数+无理数=0 则有理部分与无理系数分别为0；整数部分 [x] 与小数部分 x-[x] 分离',
  '因式定理与余式定理': 'f(x)除以(x-a)余数即 f(a)；二次除式设余式为 ax+b，代入除式两零点秒解',
  '乘法公式与分式求值': '知 x+1/x=k 则 x²+1/x²=k²-2；遇 a+b+c=0 活用 a³+b³+c³=3abc 与齐次特值法',
  '二次函数与指对函数': '抓开口方向、对称轴 x=-b/(2a) 与区间端点距离比大小；指对运算先统一底数',
  '韦达定理与根的分布': '用韦达定理 x₁+x₂、x₁x₂ 前必须先验 Δ≥0！区间根分布看「Δ、对称轴、端点函数值符号」',
  '均值不等式求最值': '一正二定三相等：和定积最大、积定和最小；常数代换乘“1”展开配凑，必验取等条件',
  '绝对值与分式不等式': '分式不等式移项通分转整式乘积（勿忘分母≠0）；恒成立问题转 f(x)最值与参数比大小',
  '等差数列性质与最值': 'Sₙ 为无常数项二次函数；Sₙ 最值看变号项 aₙ≥0 且 aₙ₊₁≤0；奇数项和 S₂ₙ₋₁=(2n-1)aₙ',
  '等比数列与无穷递缩': '等比求和勿忘讨论 q=1；偶数项等比同号、公比 q 注意正负双解；连续 k 项和仍成等比',
  '递推数列与裂项求和': '知 Sₙ 求 aₙ 必分 n=1(a₁=S₁) 与 n≥2(aₙ=Sₙ-Sₙ₋₁) 验证；分母两因子差定值直接裂项相消',
  '圆与扇形弓形阴影': '不规则阴影一律「扇形±三角形」割补或对称平移；熟记 60°/90°/120° 弓形面积秒杀式',
  '三角形相似与燕尾面积': '平行出相似（面积比=相似比平方）；共高三角形面积比=底之比，重心分三角形为6块等积',
  '四边形梯形与割补': '梯形对角线分四块面积满足「左右两翼相等，上下之比=底平方比，S翼²=S上·S下」',
  '直角三角形与勾股定理': '熟记勾股数(3,4,5)/(5,12,13)/(8,15,17)；直角内切圆半径 r=(a+b-c)/2、外接圆 R=c/2',
  '直线与圆相切及弦长': '一律用圆心到直线距离 d 与半径 r 比大小（相切 d=r，弦长 2√(r²-d²)），忌联立硬解韦达定理',
  '点线对称与反射最值': '关于 x±y+c=0 对称直接「坐标互换移项代」；将军饮马/反射最值把同侧点对称到异侧连直线',
  '圆与圆位置关系': '算圆心距 d 与 R+r、|R-r| 比大小（外切 d=R+r，内切 d=|R-r|）；两圆方程相减得公共弦直线',
  '可行域面积与线性规划': '|x|+|y|≤a 围成对角线 2a 的正方形（面积 2a²）；线性目标函数平移找边界交点极值',
  '球与内接外切几何体': '长方体外接球直径 2R=√(a²+b²+c²)（正方体 2R=√3a，内切球 2r=a）；球截面满足 r²+d²=R²',
  '正方体长方体截面与对角线': '表面最短路径将相邻面展开成平面求勾股斜边；体对角线 l=√(a²+b²+c²)',
  '圆柱圆锥与旋转体水位': '绕哪条边旋转哪条边就是高，垂直于轴的距离为底半径；浸水体积=容器底面积×水位升降差',
  '分组分配与隔板法': '不同元素分组看「均分消序÷A(k,k)」，相同元素分堆用「隔板法 C(n-1,m-1)」',
  '相邻捆绑与不相邻插空': '相邻元素先捆绑成1个整体再乘内部全排；不相邻问题先排其余元素，再往空隙插空',
  '错位重排与涂色配对': '熟记错排数 D₂=1, D₃=2, D₄=9, D₅=44；区域涂色从相邻最多的中心块入手分同色/异色',
  '数字排列与有限制选派': '特殊位置（首位不为0、奇偶看末位）优先排；含「至多/至少」优先用「总数-反面」间接法',
  '独立事件与伯努利比赛': 'n次独立重复试验中k次用 C(n,k)pᵏ(1-p)ⁿ⁻ᵏ；比赛「打满k局甲胜」注意最后一局必是甲胜',
  '古典概型(摸球与取样)': '分母 C(N,n)，分子按分类加法或分步乘法；含「至少1个」一律用 1-全不命中概率秒算',
  '数字几何与分房概率': 'n人进m房分母为 mⁿ；几何概型转化为一维区间长度比或二维平面面积比',
  '方差标准差缩放性质': '数据整体加减常数 c 方差不变；整体乘 k 则标准差乘 |k|、方差乘 k²',
  '平均数中位数与极差': '求中位数必须先按大小排序（偶数为中间两数均值）；极端值影响平均数但不影响中位数',

  // 逻辑 11 考点高频二级母型
  '二难推理与归谬法': 'A→B 且 ¬A→B 则 B 必真；A→B 且 A→¬B 则 A 必假；配合选言 A∨B 用「否定一支必肯另一支」',
  '选言与除非否则转换': '遇「除非A否则不B」即「B→A」（去除非抓否则后）；「A或B」为假则全假，为真时否一推一',
  '假言连锁与逆否传递': '遇「除非A否则不B」即「B→A」，串联找首尾或用二难归谬；肯前必肯后、否后必否前',
  '真假话矛盾与反对关系': '一找矛盾（必一真一假），二绕开矛盾看其余（全真或全假），三回矛盾判单句；无矛盾用假设归谬',
  '模态与量化词否定': '并非「所有都」=「有的不」，并非「可能P」=「必然不P」；否定词越过量词/模态词一律全变',
  '星期日期与轮值排班': '画7列周期表，先填固定星期与连续捆绑块，再从「出现次数最多的元素」切入排除选项',
  '线性前后与相邻排序': '单问优先用「题干确定条件逐条排除选项（代入排除法）」；多问画位置槽标捆绑块与跨度',
  '分组选派与名额限制': '抓「同进同出(A↔B)」与「至多选一(¬A∨¬B=至少淘汰1人)」算名额缺口，锁死必选与必不选人',
  '多维人物属性匹配': '从「被提及次数最多的人物/属性」或「最大否定限制（不A也不B）」切入，忌从头顺推',
  '数阵网格与空间排布': '九宫格/方阵先看同行同列交汇点（十字中心限制最多），利用「每行每列唯一性」锁死空格',
  '数量比例与积分推导': '总分/总人数守恒：先列不等式链或奇偶整除锁定唯一值，循环赛总场次 C(n,2) 积分和恒定',
  '因果倒置与另有他因': '优先找「因果倒置（B导致A）」和「对照组基数偏差」，力度最强；其次选第三因同时导致A和B',
  '对比实验与样本偏差质疑': '优先找「实验前两组基数/初始状态本就不同」或「样本不具代表性」；有百分比无基数必质疑基数',
  '拆桥与反例直接质疑': '直接切断论据到论点的隐含跳跃（拆桥），或指出「措施无法落地/会产生更严重反作用」',
  '搭桥与补充核心论据': '论据讲A、论点讲B，最强支持是直接补上「A→B」搭桥项；无搭桥时选强化因果唯一性',
  '排除他因与对照补强': '补充「无A则无B（空白对照组未发生B）」或「除A外其余条件完全一致」，锁死唯一因果',
  '搭桥型必要条件假设': '用「否定代入法」秒验：将选项取反代入，若题干论证瞬间崩塌即为必选前提；优先找概念搭桥',
  '可行性与抗干扰假设': '措施目的型（为达B采取A）：必假设「A切实可行且能达成B」以及「无破坏因果的致命干扰」',
  '引入他因解释矛盾反差': '先用「虽然A，但是B」标出转折矛盾双方，正确选项必须同时兼顾A和B并给出差异化新原因',
  '推理结构相似比较': '用字母抽象句式（如「所有S是P，a是P，故a是S」），只比对逻辑量词、正负号与推理方向',
  '逻辑漏洞与争论焦点评价': '五大高频谬误：偷换概念、以偏概全、强加因果、非黑即白、诉诸无知；焦点找双方一肯一否同一命题',
  '数量比例与比较推论': '紧扣「相对比例 vs 绝对数量」陷阱：只给占比不能推人数增减，只给均值不能推个体高低',
  '严格依据题干归纳推出': '遵循「从弱原则（可能/有的/未必优于所有/必然/最）」与「防无中生有比较、防强加因果」'
};

const TOPIC_TIPS = {
  'm-ratio': '特值法设基准量为100；条充题只给百分比无绝对量时求比例充分、求具体值不充分',
  'm-work': '设工作总量为完工时间的最小公倍数转整数效率；牛吃草抓(牛数-草速)×时间',
  'm-move': '画线段图抓同时刻位置点，时间相同看路程比=速度比，多次相遇算总路程倍数',
  'm-avg': '两群体混合优先用十字交叉求比例；多集合容斥注意重叠次数与最不利抽屉原则',
  'm-eqapp': '不定方程用奇偶、尾数、整除倍数先锁一个未知数；二次利润最值看对称轴最近整数',
  'm-real': '绝对值求最值画数轴看几何距离；绝对值+根号+平方=0 则各项必同时为0',
  'm-alg': '余式定理抓除式零点代入；分式求值活用 x+1/x 与 a³+b³+c³=3abc 公式',
  'm-ineq': '用韦达定理前必先验 Δ≥0；均值不等式紧扣「一正二定三相等」与常数代换',
  'm-seq': '等差抓中项公式与 Sₙ 二次函数对称轴；等比求和勿忘讨论公比 q=1',
  'm-plane': '不规则阴影用「扇形±三角形」割补；三角形面积优先看相似比平方或共高底之比',
  'm-ana': '直线与圆一律用圆心距 d 与半径 r 比大小（忌联立韦达）；对称最值将同侧点翻折连线',
  'm-solid': '长方体外接球直径 2R=√(a²+b²+c²)；表面最短路径展开成平面直角三角形求斜边',
  'm-comb': '不同元素均分记消序、相同元素分堆用隔板；相邻捆绑、不相邻插空，至多至少用反面法',
  'm-prob': '至少1个命中用「1-全不中」；伯努利打满 k 局获胜注意最后一局必胜',
  'm-stat': '加减常数方差不变、乘 k 方差乘 k²；求中位数必先排序，极端值不影响中位数',
  'l-cond': '遇「除非A否则不B」即「B→A」；串联找首尾锚点，两难推理用否定一支肯另一支',
  'l-truth': '一找矛盾（必一真一假），二绕开矛盾看其余，三回矛盾判单句；模态量化否定全变',
  'l-order': '单问优先用确定条件逐条排除选项（代入排除法）；排班画7列周期表锁高频元素',
  'l-match': '从「出现次数最多元素」或「最大否定限制」切入，抓同进同出与至多选一算名额缺口',
  'l-num': '方阵网格看十字交汇点唯一性；数量积分题先抓总和守恒与不等式链锁定唯一解',
  'l-weak': '优先找「因果倒置」和「对照组基数偏差」，力度最强；其次选拆桥或另有他因',
  'l-sup': '论据与论点概念跳跃时首选「搭桥」；实验题首选「排除他因+无A则无B对照补强」',
  'l-assm': '必用「否定代入法」验证：选项取反使论证崩塌即为前提；优先找搭桥与可行无干扰项',
  'l-expl': '标出「虽然A，但是B」转折双方，正确项必须同时兼顾A和B并给出差异化新原因',
  'l-struct': '用字母S/P抽象句式比对量词与正负号；评价漏洞紧盯偷换概念、以偏概全、强加因果',
  'l-infer': '严守「从弱原则（可能/有的优于绝对词）」与「只给比例不能推绝对数量」铁律',
  'g-fig': '元素相同看位置，相似看样式加减同异，不同先属性（对称/曲直/开闭）后数量（点线面笔画）',
  'g-def': '切分「主体、客体、方式状语、目的结果」四大核心词，对比选项差异快速排除',
  'g-ana': '先横后纵造句辨逻辑：外延（全同/并列/包容）、内涵（功能/因果/原材料）、语法主谓动宾',
  'g-log': '翻译推理抓逆否等价；削弱加强先拆「论据→论点」，搭桥拆桥与因果倒置力度最强',
  'g-fill': '先找语境对应词（解释/转折/递进/并列），再辨词义轻重与固定搭配，忌凭语感盲选',
  'g-read': '主旨抓「转折后/因果结论/对策句/首尾总句」，正确选项必须包含核心主题词',
  'g-sent': '排序先看首句（排除指代词/关联词后半段），再抓指代词、关联词与话题一致捆绑',
  'g-data': '先看时间与题型（基期/现期/增长量/比重），活用截位直除、百化分与混合增速居中法则',
  'g-math': '优先用代入排除、奇偶整除倍数特性和特值法；考场先挑工程、容斥、利润套路题秒拿分',
  'g-cs': '法律题抓主体权限与绝对化表述（应当/可以），科技人文地理题抓时空对应与常理排除',
  'g-pol': '紧扣核心定语（根本/首要/核心/关键），绝对化错误表述（消除矛盾/唯一途径）直接排'
};

function subTip(subj, tid, subName) {
  if (subName && SUB_TIPS[subName]) return SUB_TIPS[subName];
  return TOPIC_TIPS[tid] || '';
}

function plainText(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/gi, ' ').replace(/\s+/g, ' ').trim();
}

function classifySub(subj, q) {
  if (q.sub) return q.sub;
  const txt = plainText((q.tag || '') + ' ' + q.stem + ' ' + (q.c1 || '') + ' ' + (q.c2 || '') + ' ' + (q.sol || '').slice(0, 260));
  if (subj === 'gk') {
    const m = (q.sol || '').match(/【题型】([^<【\n]{2,14})/);
    if (m) return m[1].trim();
    if (q.tag && q.tag.length >= 2 && q.tag.length <= 12) return q.tag;
  }
  const rules = (SUB_RULES[subj] || {})[q.t] || [];
  for (let i = 0; i < rules.length; i++) {
    if (rules[i][1].test(txt)) return rules[i][0];
  }
  if (q.tag && q.tag.length >= 2 && q.tag.length <= 14 && !/^\d{4}/.test(q.tag)) return q.tag;
  return topicName(subj, q.t).split(' · ')[0];
}

/* 提取题目核心特征词(用于真题与模拟例题同构相似度匹配) */
const FEATURE_PAT = /利润|打折|浓度|溶液|增长率|比例|工程|合作|轮流|水管|牛吃草|相遇|追及|流水|环形|火车|容斥|集合|平均|十字交叉|不定方程|最值|绝对值|三角不等式|质数|整除|奇偶|因式|分式|余式|韦达|两根|判别式|均值不等式|恒成立|等差|等比|递推|裂项|相似|三角形|扇形|阴影|梯形|圆|相切|切线|弦长|对称|外接球|内切球|正方体|圆柱|圆锥|截面|分组|分配|隔板|相邻|捆绑|插空|错位|涂色|独立事件|伯努利|摸球|古典概型|方差|中位数|假言|逆否|二难|选言|除非|矛盾|真假|排序|匹配|削弱|因果倒置|他因|拆桥|搭桥|样本|实验|前提|假设|解释|结构相似|漏洞|基期|现期|比重|增长量/g;

function extractTokens(q) {
  const txt = plainText((q.tag || '') + ' ' + q.stem + ' ' + (q.c1 || '') + ' ' + (q.c2 || '') + ' ' + (q.sol || '').slice(0, 320));
  const hits = txt.match(FEATURE_PAT) || [];
  const set = new Set(hits);
  if (q.kind === 'cond') set.add('__cond__');
  if (q.fig) set.add('__fig__');
  return set;
}

/* 构建题库深层索引:二级母型、出题规律统计、真题↔模拟例题同构关联 */
function indexBank(d, subj) {
  if (d._indexed) return;
  d._indexed = true;
  d.laws = {};
  d.subLaws = {};
  const byTopic = {};
  d.topics.forEach(t => {
    byTopic[t.id] = [];
    d.laws[t.id] = { realN: 0, mockN: 0, condN: 0, years: {}, ansDist: { A: 0, B: 0, C: 0, D: 0, E: 0 }, subs: {}, recentN: 0, earlyN: 0 };
  });

  d.qs.forEach(function (q) {
    q.sub = classifySub(subj, q);
    q._toks = extractTokens(q);
    if (!byTopic[q.t]) byTopic[q.t] = [];
    byTopic[q.t].push(q);
    const L = d.laws[q.t];
    if (!L) return;
    const sk = q.t + '|' + q.sub;
    const SL = d.subLaws[sk] = d.subLaws[sk] || {
      tid: q.t, name: q.sub, tip: subTip(subj, q.t, q.sub), realN: 0, mockN: 0, condN: 0,
      years: [], ansDist: { A: 0, B: 0, C: 0, D: 0, E: 0 }, condAns: { A: 0, B: 0, C: 0, D: 0, E: 0 },
      reals: [], mocks: []
    };
    L.subs[q.sub] = SL;
    if (q.real && !q.skip) {
      L.realN++;
      SL.realN++;
      SL.reals.push(q);
      if (q.y) {
        L.years[q.y] = (L.years[q.y] || 0) + 1;
        if (SL.years.indexOf(q.y) < 0) SL.years.push(q.y);
        if (q.y >= 2022) L.recentN++; else if (q.y >= 2016) L.earlyN++;
      }
      if (q.ans && L.ansDist[q.ans] !== undefined) {
        L.ansDist[q.ans]++;
        SL.ansDist[q.ans]++;
      }
      if (q.kind === 'cond') {
        L.condN++;
        SL.condN++;
        if (q.ans && SL.condAns[q.ans] !== undefined) SL.condAns[q.ans]++;
      }
    } else if (!q.skip) {
      L.mockN++;
      SL.mockN++;
      SL.mocks.push(q);
    }
  });

  Object.values(d.subLaws).forEach(function (SL) {
    SL.years.sort((a, b) => b - a);
    SL.reals.sort((a, b) => (b.y || 0) - (a.y || 0));
  });
}

function isWrongC(c) { return c.w > 0 && c.st < 3 && c.kind !== 'slip' && !c.rm; }
function isSlipC(c) { return c.w > 0 && c.kind === 'slip' && !c.rm; }

/* 为任意题目动态检索「同源模拟例题(mocks)」与「历年同源真题(reals)」 */
function getLinkedCases(d, subj, q) {
  indexBank(d, subj);
  const sk = q.t + '|' + q.sub;
  const SL = d.subLaws[sk];
  const sim = function (x) {
    let sc = x.sub === q.sub ? 6 : 0;
    if (x.kind === q.kind) sc += 1.5;
    q._toks.forEach(t => { if (x._toks && x._toks.has(t)) sc += 1.8; });
    if (!x.real && /决胜200|1000题|思维定势|冲点/.test(x.src || '')) sc += 0.8;
    sc -= Math.abs((x.lv || 2) - (q.lv || 2)) * 0.6;
    if (S.cards[x.id] && isWrongC(S.cards[x.id])) sc += 1.2;
    return sc;
  };
  const pool = d.qs.filter(x => x.t === q.t && x.id !== q.id && !x.skip && (!q.grp || x.grp !== q.grp));
  let mocks = pool.filter(x => !x.real).sort((a, b) => sim(b) - sim(a)).slice(0, 4);
  let reals = pool.filter(x => x.real).sort((a, b) => (sim(b) + ((b.y || 2015) - 2015) * 0.12) - (sim(a) + ((a.y || 2015) - 2015) * 0.12)).slice(0, 4);
  // 公考全是真题:把早年/基础难度同母型题作为「基础例题」,近年同母型题作为「同源真题」
  if (subj === 'gk' && !mocks.length) {
    const sorted = pool.sort((a, b) => sim(b) - sim(a));
    mocks = sorted.filter(x => x.lv <= q.lv).slice(0, 3);
    reals = sorted.filter(x => mocks.indexOf(x) < 0).slice(0, 3);
  }
  return { sub: q.sub, tip: subTip(subj, q.t, q.sub), law: SL, topicLaw: d.laws[q.t], mocks: mocks, reals: reals };
}

/* ───────────── Elo / IRT 参数 ───────────── */
const LV_B = [0, -1.3, -0.3, 0.7, 1.7];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sig = x => 1 / (1 + Math.exp(-x));
function lvB(lv) { const i = clamp(Math.floor(lv), 1, 3); return LV_B[i] + (LV_B[i + 1] - LV_B[i]) * clamp(lv - i, 0, 1); }
function eloOf(subj) { S.elo = S.elo || {}; return (S.elo[subj] = S.elo[subj] || { g: 0, t: {} }); }
function theta(subj, tid) {
  const e = eloOf(subj), t = e.t[tid];
  if (!t) return e.g;
  // 隔周遗忘微衰减:超过 14 天未练的考点,掌握度向先验轻微回落,触发保温抽查
  const daysIdle = t.at ? Math.max(0, (Date.now() - t.at) / DAY - 14) : 0;
  const decay = daysIdle > 0 ? Math.exp(-daysIdle * 0.012) : 1;
  return t.th * decay + e.g * (1 - decay);
}
function pWin(subj, q) { return sig(theta(subj, q.t) - lvB(q.lv)); }
function eloUpdate(subj, t, lv, r, w) {
  w = w === undefined ? 1 : w;
  const e = eloOf(subj), x = e.t[t] || (e.t[t] = { th: e.g, n: 0 }), b = lvB(lv);
  const k = x.n < 3 ? 0.9 : x.n < 10 ? 0.45 : x.n < 30 ? 0.25 : 0.15;
  const full = k * (r - sig(x.th - b)), fullG = 0.15 * (r - sig(e.g - b));
  x.th = clamp(x.th + full * w, -3, 4); x.n++; x.at = Date.now();
  e.g = clamp(e.g + fullG * w, -3, 4);
  return { full: full, fullG: fullG };
}
function eloShift(subj, t, d, dG) {
  const e = eloOf(subj), x = e.t[t];
  if (x) x.th = clamp(x.th + d, -3, 4);
  e.g = clamp(e.g + dG, -3, 4);
}

/* ───────────── 错题定性 2.0:贝叶斯推断 + 一键显式反转 ───────────── */
const SLIP = 0.12, EV = { sibOk: 1.6, sibBad: 0.4, reOk: 3, reBad: 0.15, slip: 0.85, gap: 0.25 };
const odds = p => p / (1 - p), unodds = o => o / (1 + o);
function pendOf(subj) { S.pend = S.pend || {}; return (S.pend[subj] = S.pend[subj] || []); }
function setPost(subj, pd, post) {
  post = clamp(post, 0.02, 0.98);
  const f0 = 1 - pd.post, f1 = 1 - post;
  eloShift(subj, pd.t, pd.full * (f1 - f0), pd.fullG * (f1 - f0));
  pd.post = post;
  if (post >= EV.slip || post <= EV.gap || pd.ev >= 3) settle(subj, pd);
}
function settle(subj, pd) {
  const c = S.cards[pd.id], slip = pd.post >= 0.5;
  if (c) {
    c.kind = slip ? 'slip' : 'gap';
    if (slip) { c.st = Math.max(pd.st0, 2); c.due = Math.min(c.due, Date.now() + 3 * DAY); }
  }
  const L = pendOf(subj), idx = L.indexOf(pd);
  if (idx >= 0) L.splice(idx, 1);
}
function evidence(subj, pd, factor, final) {
  pd.ev = (pd.ev || 0) + 1;
  setPost(subj, pd, unodds(odds(pd.post) * factor));
  if (final && pendOf(subj).indexOf(pd) >= 0) settle(subj, pd);
}
function dwellEvidence(subj, id, secs) {
  const pd = pendOf(subj).find(x => x.id === id && !x.dw);
  if (!pd) return;
  pd.dw = 1;
  if (secs < 8) evidence(subj, pd, 1.8); else if (secs > 45) evidence(subj, pd, 0.5);
}
/* 用户在判分栏或错题本点击一键切换「手滑失误 ⇄ 知识漏洞」 */
function toggleKind(subj, id) {
  const c = S.cards[id];
  if (!c) return 'gap';
  const P = pendOf(subj), pd = P.find(x => x.id === id);
  const curSlip = c.kind === 'slip' || (!c.kind && pd && pd.post >= 0.55);
  const toSlip = !curSlip;
  if (pd) {
    setPost(subj, pd, toSlip ? 0.95 : 0.05);
  } else {
    c.kind = toSlip ? 'slip' : 'gap';
    if (toSlip) {
      c.st = Math.max(c.st, 2);
      c.due = Date.now() + 3 * DAY;
      eloShift(subj, c.t, 0.18, 0.03);
    } else {
      c.st = 0;
      c.rm = 0;
      c.due = Date.now() + DAY;
      eloShift(subj, c.t, -0.18, -0.03);
    }
  }
  if (S.cur && S.cur.subj === subj) {
    if (toSlip && S.cur.pendVar === c.t) { S.cur.pendVar = null; S.cur.pendQ = null; }
    else if (!toSlip) { S.cur.pendVar = c.t; S.cur.pendQ = id; }
  }
  save();
  return toSlip ? 'slip' : 'gap';
}
function kindState(subj, id) {
  const c = S.cards[id];
  const pd = pendOf(subj).find(x => x.id === id);
  if (c && c.kind === 'slip') return { slip: true, label: '手滑失误 · 3天复查 ⇄' };
  if (c && c.kind === 'gap') return { slip: false, label: '知识漏洞 · 错题本 ⇄' };
  if (pd && pd.post >= 0.55) return { slip: true, label: '疑似手滑(' + Math.round(pd.post * 100) + '%) · 点此改漏洞 ⇄' };
  return { slip: false, label: '知识漏洞 · 点此改手滑 ⇄' };
}

function migrateElo() {
  if (S.elo) return;
  S.elo = {};
  Object.keys(S.tp || {}).forEach(subj => Object.keys(S.tp[subj]).forEach(t => S.tp[subj][t].forEach(x => eloUpdate(subj, t, x.lv, x.r))));
}
migrateElo();

/* ───────────── 掌握度 · 预估分 · 最短时间提分 ROI ───────────── */
function tpList(subj, tid) { return ((S.tp[subj] || {})[tid]) || []; }
function mastery(subj, tid) { const t = topicsOf(subj).find(x => x.id === tid); return sig(theta(subj, tid) - lvB(t.lv)); }
function leak(subj, t) { return t.w * (1 - mastery(subj, t.id)) * SUBJ[subj].pts; }
function est(subj) { return topicsOf(subj).reduce((s, t) => s + t.w * mastery(subj, t.id) * SUBJ[subj].pts, 0); }
function stage(subj, tid) {
  const n = tpList(subj, tid).length, m = mastery(subj, tid);
  if (n < 1) return { k: 0, name: '未测' };
  if (m < 0.45) return { k: 1, name: '漏洞' };
  if (m < 0.65) return { k: 2, name: '修补中' };
  if (m < 0.82 || n < 8) return { k: 3, name: '稳定' };
  return { k: 4, name: '拿稳' };
}
/* 考点慢答率:最近作答中超时(>1.25倍考场标准时)的占比 */
function slowRate(subj, tid) {
  const L = tpList(subj, tid);
  if (!L.length) return 0;
  return L.filter(x => x.r > 0 && x.r < 1).length / L.length;
}
/* 最短时间提分性价比 ROI = 年均漏分 × 易攻克系数(中等难度考点比偏难考点每小时提分快 40%) × 慢答提速空间 */
function topicROI(subj, t) {
  const lk = leak(subj, t);
  const ease = 1.35 / Math.max(1, (t.lv || 2.3) - 0.8);
  const paceBoost = 1 + slowRate(subj, t.id) * 0.35;
  return lk * ease * paceBoost;
}
function shortestPath(subj) {
  return topicsOf(subj).slice().sort((a, b) => topicROI(subj, b) - topicROI(subj, a)).slice(0, 3);
}

/* ───────────── 推题引擎 2.0:真题母题出发 + 模拟例题同构调用 ───────────── */
function dayKey(t) { const d = new Date(t || Date.now()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function dueCards(subj) {
  const now = Date.now();
  return Object.keys(S.cards).filter(id => S.cards[id].s === subj && S.cards[id].due <= now && !S.cards[id].rm)
    .sort((a, b) => S.cards[a].due - S.cards[b].due);
}
function slowIds(subj) {
  return Object.keys(S.cards).filter(id => {
    const c = S.cards[id];
    return c && c.s === subj && c.slow && !c.rm;
  }).sort((a, b) => (S.cards[b].lastSec || 0) - (S.cards[a].lastSec || 0));
}
function flowTarget(cur) {
  const rs = cur.ids.filter(id => cur.ans[id]).map(id => cur.ans[id].ok);
  let win = 0, lose = 0;
  for (let i = rs.length - 1; i >= 0 && rs[i]; i--) win++;
  for (let i = rs.length - 1; i >= 0 && !rs[i]; i--) lose++;
  return lose >= 2 ? 0.85 : win >= 3 ? 0.62 : 0.72;
}
/* 在某考点(或指定二级母型 opt.sub)里挑最匹配的题:
   默认真题母题优先(opt.mockOnly 时专门调模拟例题),考频高的二级母型优先 */
function bestIn(d, subj, tid, target, used, opt) {
  opt = opt || {};
  let best = null, bs = -1e9;
  const now = Date.now();
  const scan = fresh => d.qs.forEach(function (q) {
    if (q.t !== tid || q.skip || used.has(q.id)) return;
    if (opt.sub && q.sub && q.sub !== opt.sub) return;
    const c = S.cards[q.id];
    if (fresh ? c : (!c || c.due <= now + DAY)) return;
    if (opt.minLv && q.lv < opt.minLv) return;
    if (opt.real && !q.real) return;
    if (opt.mockOnly && q.real) return;
    const sp = !S || S.sprint !== false;
    const sk = q.t + '|' + (q.sub || '');
    const subFreq = (d.subLaws && d.subLaws[sk]) ? Math.min(1.2, d.subLaws[sk].realN * 0.08) : 0;
    const sc = -Math.abs(pWin(subj, q) - target) * 5
      + (opt.mockOnly ? (!q.real ? 2.0 : 0) : (q.real ? (sp ? 1.8 : 0.8) : 0))
      + subFreq
      + ((q.y || 2014) - 2010) / (sp ? 20 : 40)
      + Math.random() * 0.22
      - (fresh ? 0 : 1 + (now - c.last < (sp ? 3 : 7) * DAY ? 1 : 0));
    if (sc > bs) { bs = sc; best = q; }
  });
  scan(true);
  if (!best && !opt.noReuse) scan(false);
  if (!best && opt.sub) return bestIn(d, subj, tid, target, used, Object.assign({}, opt, { sub: null }));
  if (!best && opt.mockOnly) return bestIn(d, subj, tid, target, used, Object.assign({}, opt, { mockOnly: false }));
  if (!best && opt.real) return bestIn(d, subj, tid, target, used, Object.assign({}, opt, { real: false }));
  return best;
}
function biasOf(subj, tid) { const b = (S.bias || {})[subj + '|' + tid]; return b && b.until > Date.now() ? b.f : 1; }
function priority(subj, t) {
  const n = tpList(subj, t.id).length, recent = ((S.recentFocus || {})[subj] || []);
  const tired = recent.filter(f => f.indexOf(t.id) >= 0).length;
  const spBoost = (!S || S.sprint !== false) ? (0.75 + t.w / 3) : 1;
  return topicROI(subj, t) * spBoost * (1 + 0.8 / Math.sqrt(n + 1)) * Math.pow(0.6, tired) * biasOf(subj, t.id);
}
function focusTopics(subj) {
  const tested = topicsOf(subj).filter(t => tpList(subj, t.id).length);
  const pool = tested.filter(t => biasOf(subj, t.id) > 0.4);
  return (pool.length ? pool : tested).sort((a, b) => priority(subj, b) - priority(subj, a)).slice(0, 2).map(t => t.id);
}
function chooseNext(cur, d) {
  const subj = cur.subj, used = new Set(cur.ids), k = cur.ids.length, tgt = flowTarget(cur);
  if (!d._indexed) indexBank(d, subj);
  const pick = (q, tag) => { if (q && tag) (cur.tags = cur.tags || {})[q.id] = tag; return q; };

  // 0. 用户手动点击「插入下一题练」的同源模拟例题或真题
  if (cur.injectId && !used.has(cur.injectId) && d.byId[cur.injectId]) {
    const iq = d.byId[cur.injectId]; cur.injectId = null;
    cur.n = Math.max(cur.n, cur.ids.length + 1);
    return pick(iq, iq.real ? '同源真题' : '调用例题');
  }
  // 1. 刚答错真题 → 优先从模拟例题库调用同二级母型的经典例题拆解,并在组内登记一次同母型真题验收
  if (cur.pendVar) {
    const t = cur.pendVar, q0 = cur.pendQ && d.byId[cur.pendQ];
    cur.pendVar = null; cur.pendQ = null;
    if (q0 && d._indexed) {
      const linked = getLinkedCases(d, subj, q0);
      const mockHit = linked.mocks.find(x => !used.has(x.id) && !S.cards[x.id]) || linked.mocks.find(x => !used.has(x.id));
      if (mockHit) {
        cur.n++;
        cur.verifySub = { t: t, sub: q0.sub, after: k + 2 };
        return pick(mockHit, '同型例题 · ' + (q0.sub || '变式'));
      }
    }
    const v = bestIn(d, subj, t, 0.84, used, { sub: q0 && q0.sub, mockOnly: true, noReuse: true })
      || bestIn(d, subj, t, 0.84, used, { noReuse: true });
    if (v) { cur.n++; return pick(v, '同型例题'); }
  }
  // 1b. 做完同型模拟例题隔 1 题后:用一道同母型真题验收闭环
  if (cur.verifySub && k >= cur.verifySub.after) {
    const vs = cur.verifySub; cur.verifySub = null;
    const vq = bestIn(d, subj, vs.t, 0.72, used, { sub: vs.sub, real: true, noReuse: true });
    if (vq) return pick(vq, '母题验收 · ' + vs.sub);
  }
  // 2. 考点/母型专练模式
  if (cur.tid) {
    if (k === cur.n - 1) {
      const b = bestIn(d, subj, cur.tid, 0.48, used, { sub: cur.sub, minLv: 3, real: true, noReuse: true });
      if (b) { cur.boss = b.id; return pick(b, '压轴母题'); }
    }
    // 专练节奏:先上真题母题,每第 3 题穿插一道同母型模拟例题巩固
    const wantMock = cur.sub && k % 3 === 2;
    return pick(bestIn(d, subj, cur.tid, tgt, used, { sub: cur.sub, mockOnly: wantMock }), wantMock ? '配套例题' : (cur.sub || '专练'));
  }
  // 3. 摸底:按考频从高到低,用典型真题母题快速定位
  const scout = topicsOf(subj).filter(t => !tpList(subj, t.id).length && !cur.ids.some(id => d.byId[id].t === t.id))
    .sort((a, b) => b.w - a.w);
  if (scout.length) return pick(bestIn(d, subj, scout[0].id, 0.6, used, { real: true }), '真题摸底');
  // 4. 到期错题回炉(每 3 题插 1 道)
  if (k % 3 === 1 && (cur.rev || 0) < 3) {
    const due = dueCards(subj).filter(id => !used.has(id) && d.byId[id]);
    if (due.length) { cur.rev = (cur.rev || 0) + 1; return pick(d.byId[due[0]], '定期复查'); }
  }
  const focus = cur.focus && cur.focus.length ? cur.focus : (cur.focus = focusTopics(subj));
  // 5. 心流保温:连错两题或第 6 题,抽拿手考点的高频真题稳住手感
  const done = cur.ids.filter(id => cur.ans[id]), acc = done.filter(id => cur.ans[id].ok).length / (done.length || 1);
  if (tgt === 0.85 || k === 5 || (done.length >= 4 && acc < 0.6 && k % 2 === 1)) {
    const warm = topicsOf(subj).filter(t => tpList(subj, t.id).length && focus.indexOf(t.id) < 0)
      .sort((a, b) => mastery(subj, b.id) - mastery(subj, a.id)).slice(0, 3);
    if (warm.length) {
      const q = bestIn(d, subj, warm[Math.floor(Math.random() * warm.length)].id, 0.85, used, { real: true });
      if (q) return pick(q, '手感保温');
    }
  }
  // 5b. 限时提速回炉:第 7 题穿插 1 道会做但超时的题
  if (k === 6 && !cur.slowHit) {
    const sl = slowIds(subj).filter(id => !used.has(id) && d.byId[id]);
    if (sl.length) { cur.slowHit = 1; return pick(d.byId[sl[0]], '提速回炉'); }
  }
  // 6. 组末压轴真题
  if (k === cur.n - 1) {
    const sp = !S || S.sprint !== false;
    const bossTgt = sp ? 0.60 : 0.45;
    let b = null, bd = 1e9;
    topicsOf(subj).filter(t => tpList(subj, t.id).length).forEach(function (t) {
      const q = bestIn(d, subj, t.id, bossTgt, used, { minLv: sp ? 2 : 3, real: true, noReuse: true });
      if (q && Math.abs(pWin(subj, q) - bossTgt) < bd) { bd = Math.abs(pWin(subj, q) - bossTgt); b = q; }
    });
    if (b) { cur.boss = b.id; return pick(b, '压轴真题'); }
  }
  // 7. 主攻高 ROI 考点的真题母题
  const order = focus.length ? focus : topicsOf(subj).map(t => t.id);
  const t = order[k % 3 === 2 && order[1] ? 1 : 0];
  const mq = bestIn(d, subj, t, tgt, used, { real: true }) || bestIn(d, subj, t, tgt, used) ||
    topicsOf(subj).map(x => bestIn(d, subj, x.id, tgt, used)).filter(Boolean)[0] || null;
  return pick(mq, mq && mq.real ? '高频母题' : '强化例题');
}

/* ───────────── 作答记录 ───────────── */
function record(subj, q, pick, secs) {
  const ok = pick === q.ans, slow = secs > secOf(subj, q.t) * 1.25;
  const r = ok ? (slow ? 0.75 : 1) : 0;
  const c = S.cards[q.id];
  const now = Date.now();
  pendOf(subj).filter(pd => pd.t === q.t).forEach(function (pd) {
    if (pd.id === q.id) { if (now - pd.at > 18 * 3600e3) evidence(subj, pd, ok ? EV.reOk : EV.reBad, true); }
    else if (!pd.sib) { pd.sib = 1; evidence(subj, pd, ok ? EV.sibOk : EV.sibBad); }
  });
  const pKnow = pWin(subj, q);
  let st;
  if (!c) st = ok ? (slow ? 2 : 4) : 0;
  else st = ok ? Math.min(c.st + 1, 5) : 0;
  const sp = !S || S.sprint !== false;
  const iv = sp ? [1, 2, 4, 7, 10] : IV;
  const days = ok ? iv[Math.max(0, st - 1)] * (slow ? 0.5 : 1) : (sp ? 1 : 2);
  S.cards[q.id] = {
    s: subj, t: q.t, st: st, due: now + days * DAY, n: (c ? c.n : 0) + 1,
    ok: (c ? c.ok : 0) + (ok ? 1 : 0), w: (c ? c.w : 0) + (ok ? 0 : 1),
    last: now, p: pick, kind: ok && c ? c.kind : undefined,
    lastSec: Math.round(secs), slow: ok ? (slow ? 1 : 0) : (c && c.slow ? 1 : 0)
  };
  if (subj === 'math' && q.kind === 'cond' && !ok && pick) {
    S.dsErr = Array.isArray(S.dsErr) ? S.dsErr : [];
    S.dsErr.push({ p: pick, a: q.ans, at: now });
    if (S.dsErr.length > 30) S.dsErr = S.dsErr.slice(-30);
  }
  (S.tp[subj] = S.tp[subj] || {});
  const L = S.tp[subj][q.t] = (S.tp[subj][q.t] || []).concat([{ r: r, lv: q.lv }]).slice(-20);
  if (ok) eloUpdate(subj, q.t, q.lv, r);
  else {
    const T = secOf(subj, q.t);
    let o = odds(clamp(SLIP * pKnow / (SLIP * pKnow + (1 - pKnow)), 0.02, 0.98));
    if (secs > 0 && secs < T * 0.35) o *= 2.2; else if (secs > T * 1.5) o *= 0.5;
    const post = unodds(o), u = eloUpdate(subj, q.t, q.lv, 0, 1 - post);
    const P = pendOf(subj);
    P.slice().forEach(pd => { if (pd.id === q.id) settle(subj, pd); });
    P.push({ id: q.id, t: q.t, at: now, post: post, full: u.full, fullG: u.fullG, st0: c ? c.st : 0, ev: 0 });
    if (P.length > 40) settle(subj, P[0]);
  }
  const dk = dayKey();
  S.days[dk] = (S.days[dk] || 0) + 1;
  return { ok: ok, slow: slow, n: L.length };
}

function dsDiagnosis() {
  const list = Array.isArray(S.dsErr) ? S.dsErr : [];
  if (list.length < 2) return '';
  let falseSuff = 0, overJoin = 0, missSym = 0;
  list.forEach(function (x) {
    if (!x) return;
    if ((x.a === 'E' || x.a === 'C') && (x.p === 'A' || x.p === 'B' || x.p === 'D')) falseSuff++;
    if ((x.a === 'A' || x.a === 'B' || x.a === 'D') && x.p === 'C') overJoin++;
    if (x.a === 'D' && (x.p === 'A' || x.p === 'B')) missSym++;
  });
  const n = list.length;
  const causes = [
    {
      n: falseSuff,
      name: '漏反例伪充分',
      tip: '对(1)(2)务必强制代 0、负数、分数、极端边界验伪'
    },
    {
      n: overJoin,
      name: '过度联合依赖',
      tip: '先遮住(2)独立死磕(1)，再遮住(1)单判(2)，严禁顺手联立'
    },
    {
      n: missSym,
      name: '漏判另一条件',
      tip: '判完(1)充分后严禁秒选 A，必须独立完整验算(2)以防漏选 D'
    }
  ].sort((a, b) => b.n - a.n);
  if (causes[0].n > 0) {
    const pct = Math.round(causes[0].n / n * 100);
    return `条充错因指纹：近 ${n} 次条充错题中 ${pct}% 属于「${causes[0].name}」——${causes[0].tip}`;
  }
  return `条充错因指纹：近 ${n} 次条充错题存在条件混淆——务必先独立验真(1)(2)，双否后再检验联合(1)(2)`;
}

/* ───────────── 通用渲染 ───────────── */
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function typeset(node) {
  if (window.renderMathInElement) {
    window.renderMathInElement(node, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false, macros: { '\\frac': '\\dfrac' } });
  }
  return node;
}
const $app = app;
function el(tag, cls, inner) { const n = document.createElement(tag); if (cls) n.className = cls; if (inner != null) n.innerHTML = inner; return n; }
function load(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 隐私模式 */ } }
function themeToggle() { return document.createTextNode(''); }
const STYLES = [['swiss', '瑞士蓝'], ['forest', '松林绿'], ['ink', '宣纸墨']];
const STYLE_TC = { swiss: ['#f7f8fa', '#111317'], forest: ['#f4f7f5', '#101614'], ink: ['#f4f1ea', '#141413'] };
function curStyleId() {
  let id = 'swiss';
  try { id = localStorage.getItem('next.style') || 'swiss'; } catch (e) { /* 隐私模式 */ }
  return STYLES.some(x => x[0] === id) ? id : 'swiss';
}
function styleName(id) {
  const hit = STYLES.find(x => x[0] === (id || curStyleId()));
  return hit ? hit[1] : STYLES[0][1];
}
function applyStyle(id) {
  const st = STYLES.some(x => x[0] === id) ? id : 'swiss';
  document.documentElement.dataset.style = st;
  const tc = STYLE_TC[st];
  if (tc) {
    const ml = document.querySelector('meta[name="theme-color"][media*="light"]');
    const md = document.querySelector('meta[name="theme-color"][media*="dark"]');
    if (ml) ml.content = tc[0];
    if (md) md.content = tc[1];
  }
  const sp = $('#styleTog span');
  if (sp) sp.textContent = styleName(st);
  return st;
}
function cycleStyle() {
  const cur = curStyleId();
  const idx = STYLES.findIndex(x => x[0] === cur);
  const next = STYLES[(idx + 1) % STYLES.length];
  try { localStorage.setItem('next.style', next[0]); } catch (e) { /* 隐私模式 */ }
  applyStyle(next[0]);
  toast('已切换风格：' + next[1]);
  return next[0];
}
function mountStyleBtn() {
  const top = document.querySelector('header.top');
  if (!top || $('#styleTog')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'theme-btn';
  btn.id = 'styleTog';
  btn.title = '一键切换视觉风格';
  btn.innerHTML = '<i></i><span>' + esc(styleName()) + '</span>';
  btn.onclick = () => { cycleStyle(); if (location.hash === '#/me') viewMe(); };
  top.append(btn);
}
applyStyle(curStyleId());
const FONTS = [['sans', '清晰黑体'], ['serif', '试卷宋体']];
const SIZES = [['sm', '紧凑'], ['md', '标准'], ['lg', '大字']];
function curPref(key, list, def) {
  let id = def;
  try { id = localStorage.getItem(key) || def; } catch (e) { /* 隐私模式 */ }
  return list.some(x => x[0] === id) ? id : def;
}
function prefLabel(list, id) { const h = list.find(x => x[0] === id); return h ? h[1] : list[0][1]; }
function applyFont(id) {
  const f = FONTS.some(x => x[0] === id) ? id : 'sans';
  document.documentElement.dataset.font = f;
  return f;
}
function applySize(id) {
  const s = SIZES.some(x => x[0] === id) ? id : 'md';
  document.documentElement.dataset.size = s;
  return s;
}
function cycleFont() {
  const cur = curPref('next.font', FONTS, 'sans');
  const next = FONTS[(FONTS.findIndex(x => x[0] === cur) + 1) % FONTS.length];
  try { localStorage.setItem('next.font', next[0]); } catch (e) { /* ignore */ }
  applyFont(next[0]);
  toast('题面字体：' + next[1]);
}
function cycleSize() {
  const cur = curPref('next.size', SIZES, 'md');
  const next = SIZES[(SIZES.findIndex(x => x[0] === cur) + 1) % SIZES.length];
  try { localStorage.setItem('next.size', next[0]); } catch (e) { /* ignore */ }
  applySize(next[0]);
  toast('阅读字号：' + next[1]);
}
applyFont(curPref('next.font', FONTS, 'sans'));
applySize(curPref('next.size', SIZES, 'md'));
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountStyleBtn);
else mountStyleBtn();
function subjectTabs() { const a = el('a', 'back wr-back', '‹ 练习'); a.href = '#/'; a.onclick = () => { S.homeTab = 'wr'; save(); }; return a; }
function render() { route(); }
function loadOR(cb) {
  if (window.renderOR) { cb(); return; }
  const v = window.UFILES.v ? '?v=' + window.UFILES.v : '';
  const one = (f, done) => { const t = document.createElement('script'); t.src = f; t.onload = done; t.onerror = () => toast('运筹学内容加载失败'); document.head.append(t); };
  app.innerHTML = '<div class="or-page"><p class="dim">加载中…</p></div>';
  (window.marked ? f => f() : f => one('vendor/marked-12.0.2.min.js', f))(() => one('or/or-data.js' + v, () => one('or/or-solvers.js' + v, () => one('or.js' + v, cb))));
}
const OR_CORE = ['01', '02', '03', '04', '05', '06', '07', '08', '10', '15', '16'];
const orDone = os => (os.done || []).filter(n => OR_CORE.indexOf(n) >= 0).length;
function loadWriting(cb) {
  if (window.renderWriting) { cb(); return; }
  const v = (window.UFILES.v ? '?v=' + window.UFILES.v : '');
  const one = (f, done) => { const t = document.createElement('script'); t.src = f + v; t.onload = done; t.onerror = () => toast('写作内容加载失败'); document.head.append(t); };
  one('writing-data.js', () => one('writing.js', cb));
}
const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 300)))(f);
function html(s) { app.innerHTML = s; typeset(app); window.scrollTo(0, 0); }

/* ───────────── 复制题目图片(700px 白纸卷面) ───────────── */
let h2cP = null;
function loadH2C() {
  if (window.html2canvas) return Promise.resolve();
  return h2cP || (h2cP = new Promise(function (ok, bad) {
    const sc = document.createElement('script');
    sc.src = 'vendor/katex/html2canvas.min.js';
    sc.onload = ok;
    sc.onerror = function () { h2cP = null; bad(new Error('html2canvas')); };
    document.head.append(sc);
  }));
}
function flashBtn(btn, text) {
  if (!btn || !btn.dataset) { toast(text); return; }
  clearTimeout(btn._t);
  btn.dataset.label = btn.dataset.label || btn.textContent;
  btn.textContent = text;
  btn.classList.add('on');
  btn._t = setTimeout(function () { btn.textContent = btn.dataset.label; btn.classList.remove('on'); }, 1800);
}
function captureSheet(pids, d) {
  const first = d.byId[pids[0]], multi = pids.length > 1;
  const box = el('div', 'capture');
  box.append(el('div', 'cap-src', esc(multi ? first.src.replace(/ 第 \d+ 题$/, '') + ' · 共 ' + pids.length + ' 问' : first.src)));
  box.append(el('div', 'cap-stem', multi ? first.stem.slice(0, first.stem.length - (first.ask || '').length).replace(/(<br>)+$/, '') : first.stem));
  if (!multi && first.fig) { const im = el('img', 'cap-fig'); im.src = first.fig; box.append(im); }
  const putOpts = q => {
    if (q.kind === 'cond') {
      box.append(el('div', 'cap-cond', '(1) ' + q.c1));
      box.append(el('div', 'cap-cond', '(2) ' + q.c2));
      const o = el('div', 'cap-opts');
      COND_OPTS.forEach((t, i) => o.append(el('div', 'cap-opt', '<b>' + LET[i] + '</b><span>' + t + '</span>')));
      box.append(o);
      return;
    }
    const o = el('div', 'cap-opts');
    (q.opts || []).forEach((t, i) => o.append(el('div', 'cap-opt', '<b>' + LET[i] + '</b><span>' + t + '</span>')));
    box.append(o);
  };
  if (!multi) putOpts(first);
  else pids.forEach(function (x, k) {
    const q = d.byId[x];
    box.append(el('div', 'cap-sub', '<div class="cap-subh">第 ' + (k + 1) + ' 问</div><div class="cap-stem">' + q.ask + '</div>'));
    putOpts(q);
  });
  return typeset(box);
}
function imgReady(i) {
  if (i.complete) return i.decode ? i.decode().catch(function () {}) : Promise.resolve();
  return new Promise(function (r) {
    const done = function () { i.onload = i.onerror = null; r(); };
    i.onload = i.onerror = done;
    setTimeout(done, 5000);
  });
}
function sheetBlob(node) {
  const imgs = [...node.querySelectorAll('img')].map(imgReady);
  return Promise.all([loadH2C()].concat(imgs)).then(function () {
    const h = node.offsetHeight || 900;
    return window.html2canvas(node, { backgroundColor: '#ffffff', scale: h * 2 * 720 > 1.2e7 ? 1 : 2, logging: false });
  }).then(c => new Promise(r => c.toBlob(r, 'image/png')));
}
function capName(pids, d) { return (d.byId[pids[0]].src || '题目').replace(/[\\/:*?"<>|\s·]+/g, '_') + '.png'; }
function capText(pids, d, btn) {
  const plain = s => String(s).replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|li)>/gi, '\n')
    .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"').replace(/\n{3,}/g, '\n\n').trim();
  const first = d.byId[pids[0]];
  let t = '【' + first.src + '】\n' + plain(first.stem);
  const put = q => {
    if (q.kind === 'cond') t += '\n(1) ' + plain(q.c1) + '\n(2) ' + plain(q.c2);
    else (q.opts || []).forEach((o, i) => { t += '\n' + LET[i] + '. ' + plain(o); });
  };
  if (pids.length < 2) put(first);
  else pids.forEach((x, k) => { t += '\n\n第 ' + (k + 1) + ' 问\n' + plain(d.byId[x].ask); put(d.byId[x]); });
  if (first.fig) t += '\n(原题附有图形,见刷题页面)';
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => flashBtn(btn, '已复制文字'), () => flashBtn(btn, '复制失败'));
  else flashBtn(btn, '复制失败');
}
function capDownload(b, name, btn) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  flashBtn(btn, '已存为图片');
}
function capPreview(b, name, btn) {
  const url = URL.createObjectURL(b);
  const s = sheet('复制图片', '<p class="dim sm">长按图片选「拷贝」,再粘贴;也可以直接存下来。</p><img class="cpv" src="' + url + '" alt="题目图片">',
    '<button class="go sm" data-dl="1">存为图片</button>', () => URL.revokeObjectURL(url));
  $('[data-dl]', s.node).onclick = () => { capDownload(b, name, btn); s.close(); };
}
function capSave(blob, pids, d, btn) {
  blob.then(function (b) {
    const name = capName(pids, d), file = new File([b], name, { type: 'image/png' });
    const last = () => { if (matchMedia('(pointer: coarse)').matches) capPreview(b, name, btn); else capDownload(b, name, btn); };
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file] }).then(() => flashBtn(btn, '已分享'),
        e => { if (e && e.name === 'AbortError') flashBtn(btn, '已取消'); else last(); });
    } else last();
  }).catch(() => capText(pids, d, btn));
}
function copyQImage(pids, btn) {
  const d = DATA[S.cur.subj];
  const node = captureSheet(pids, d);
  document.body.append(node);
  const blob = sheetBlob(node).finally(() => node.remove());
  const save = () => capSave(blob, pids, d, btn);
  if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
    let item = null, wp = null;
    try { item = new ClipboardItem({ 'image/png': blob }); } catch (e) { item = null; }
    if (item) { try { wp = navigator.clipboard.write([item]); } catch (e) { wp = null; } }
    if (wp) { wp.then(() => flashBtn(btn, '已复制 ✓'), save); return; }
  }
  save();
}

/* ───────────── 浮层与页内对话框(绝不用原生 confirm/prompt) ───────────── */
const LAYERS = [];
let layerMark = false, popSkip = 0;
function layer(node, onClose) {
  document.body.append(node);
  const L = { node: node, onClose: onClose };
  LAYERS.push(L);
  document.body.classList.add('layered');
  if (!layerMark) { history.pushState({ ultLayer: 1 }, ''); layerMark = true; }
  L.close = function (fromPop) {
    const i = LAYERS.indexOf(L);
    if (i < 0) return;
    LAYERS.splice(i, 1);
    node.remove();
    if (!LAYERS.length) document.body.classList.remove('layered');
    if (onClose) onClose();
    if (!fromPop) setTimeout(function () {
      if (!LAYERS.length && layerMark) { layerMark = false; popSkip++; history.back(); }
    }, 0);
  };
  return L.close;
}
window.addEventListener('popstate', function () {
  if (popSkip) { popSkip--; return; }
  if (!layerMark) return;
  layerMark = false;
  const L = LAYERS[LAYERS.length - 1];
  if (L) L.close(true);
  if (LAYERS.length) { history.pushState({ ultLayer: 1 }, ''); layerMark = true; }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && LAYERS.length) { e.preventDefault(); LAYERS[LAYERS.length - 1].close(); }
});
function sheet(title, bodyHtml, btnHtml, onClose) {
  const m = el('div', 'modal');
  m.innerHTML = `<div class="sheet dlg"><div class="dlg-h"><b>${esc(title)}</b><a href="#" class="dlg-x" aria-label="关闭">✕</a></div>
    <div class="dlg-c">${bodyHtml}</div>${btnHtml ? `<div class="dlg-b">${btnHtml}</div>` : ''}</div>`;
  const close = layer(m, onClose);
  m.onclick = e => { if (e.target === m) close(); };
  $('.dlg-x', m).onclick = e => { e.preventDefault(); close(); };
  return { node: m, close: close };
}
function ask(msg, opt) {
  opt = opt || {};
  return new Promise(function (ok) {
    const hasIn = opt.input !== undefined;
    let val = hasIn ? null : false;
    const d = sheet(opt.title || (hasIn ? '输入' : '确认'), `<p>${esc(msg).replace(/\n/g, '<br>')}</p>
      ${hasIn ? `<input class="dlg-in" type="${opt.type || 'text'}" value="${esc(opt.input)}" placeholder="${esc(opt.ph || '')}" autocomplete="off">` : ''}`,
      `<button class="ghost" data-v="0">${opt.cancel || '取消'}</button><button class="go sm${opt.danger ? ' danger-b' : ''}" data-v="1">${opt.ok || '确定'}</button>`,
      () => ok(val));
    const inp = $('.dlg-in', d.node);
    const done = v => { val = v; d.close(); };
    d.node.querySelectorAll('[data-v]').forEach(b => b.onclick = () => done(b.dataset.v === '1' ? (inp ? inp.value : true) : (inp ? null : false)));
    if (inp) { setTimeout(() => inp.focus(), 60); inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) done(inp.value); }; }
  });
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.className = 'on';
  clearTimeout(toast.h); toast.h = setTimeout(() => { t.className = ''; }, 2400);
}
function fmt(n, d) { return n.toFixed(d === undefined ? 1 : d); }
function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function subjSwitch(route, withExtra) {
  const tab = withExtra && route === 'home' ? S.homeTab : '';
  return '<div class="seg">' + Object.keys(SUBJ).map(k =>
    `<button class="${!tab && S.subj === k ? 'on' : ''}" data-subj="${k}" data-route="${route}">${SUBJ[k].name}</button>`).join('')
    + (route === 'home' ? `<button class="${tab === 'wr' ? 'on' : ''}" data-subj="wr" data-route="home">写作</button><button class="${tab === 'or' ? 'on' : ''}" data-subj="or" data-route="home">运筹学</button>` : '') + '</div>';
}
function bar(m, k) { return `<span class="bar k${k}"><i style="width:${k ? Math.round(m * 100) : 0}%"></i></span>`; }

/* ───────────── 错题与收藏判定 ───────────── */
function removeWrong(id) { const c = S.cards[id]; if (c) { c.rm = Date.now(); save(); } }
function wrongIds(subj, tids) {
  return Object.keys(S.cards).filter(id => {
    const c = S.cards[id];
    return c.s === subj && isWrongC(c) && (!tids.length || tids.indexOf(c.t) >= 0);
  }).sort((a, b) => S.cards[a].due - S.cards[b].due);
}
function slipIds(subj) {
  return Object.keys(S.cards).filter(id => S.cards[id].s === subj && isSlipC(S.cards[id]))
    .sort((a, b) => S.cards[a].due - S.cards[b].due);
}
function toggleFav(id, subj) {
  S.fav = S.fav || {};
  if (S.fav[id]) delete S.fav[id]; else S.fav[id] = { s: subj, at: Date.now() };
  save(); toast(S.fav[id] ? '已收藏' : '已取消收藏');
}
function favIds(subj) { S.fav = S.fav || {}; return Object.keys(S.fav).filter(id => S.fav[id].s === subj).sort((a, b) => S.fav[b].at - S.fav[a].at); }

/* ───────────── 首页:真题母题工作台 + 最短提分 ROI 处方 ───────────── */
function viewHomeOR() {
  const os = load('ult.or.v1', {}), done = orDone(os), nCards = (window.UFILES || {}).orCards || 82;
  const due = Object.values(os.fc || {}).filter(x => x.due <= Date.now()).length, fresh = nCards - Object.keys(os.fc || {}).length;
  html(`<section class="home">
    ${subjSwitch('home', true)}
    <div class="big"><span class="num">${done}</span><span class="of">/ ${OR_CORE.length} 章</span></div>
    <div class="cap">运筹学复试 · 已学完</div>
    <button class="go" id="go">${os.last ? '继续学习' : '开始学习'}</button>
    <div class="mode-pills"><a href="#/or">学习主页</a><a href="#/or/q">章节练题</a><a href="#/or/cards">${due ? '闪卡 ' + due + ' 待复习' : fresh > 0 ? '学新闪卡' : '闪卡'}</a><a href="#/or/tools/simplex">求解计算器</a></div>
  </section>`);
  $('#go').onclick = () => { location.hash = os.last ? '#/or/c/' + os.last : '#/or'; };
}
function viewHomeWR() {
  const wr = load('gzb.wr.v1', {}), n = Object.keys(wr.read || {}).length;
  html(`<section class="home">
    ${subjSwitch('home', true)}
    <div class="big"><span class="num">${n}</span><span class="of">/ 30 篇</span></div>
    <div class="cap">管综写作 · 已精读</div>
    <button class="go" id="go">${wr.last ? '继续读' : '开始'}</button>
    <div class="mode-pills"><a href="#/writing">全部范文与套路</a></div>
  </section>`);
  $('#go').onclick = () => { location.hash = wr.last ? '#/writing/read/' + wr.last : '#/writing'; };
}
function coachWhisper(subj) {
  const h = new Date().getHours();
  const today = S.days[dayKey()] || 0;
  const topROI = shortestPath(subj);
  const lastAt = S.hist && S.hist[0] && S.hist[0].at ? S.hist[0].at : 0;
  const idleDays = lastAt ? Math.floor((Date.now() - lastAt) / DAY) : 0;
  const slowN = slowIds(subj).length;
  if (h >= 22 || h < 5) return '夜深了 · 趁清醒刷完这组 10 题就休息，效率比硬熬高';
  if (today >= 20 && topROI[0]) return `今天已拿下 ${today} 题 · 手感很热，再啃下「${topROI[0].name.split(' · ')[0]}」就稳了`;
  if (idleDays >= 2) return `隔了 ${idleDays} 天回来 · 先用几道核心母题把节奏找回来`;
  if (slowN >= 3) return `有 ${slowN} 道「会做但超时」的隐形失血题，抽 5 分钟提速最划算`;
  if (subj === 'math' && dsDiagnosis()) return '数学条充近期易犯老毛病 · 今天遇到(1)(2)记得先单独验真';
  return '从高频真题母题出发 · 错题自动调用同型模拟例题拆解';
}
function viewHome() {
  if (S.homeTab === 'or') return viewHomeOR();
  if (S.homeTab === 'wr') return viewHomeWR();
  const subj = S.subj, cf = SUBJ[subj], maxPts = cf.per * cf.pts;
  const ts = topicsOf(subj), tested = ts.filter(t => stage(subj, t.id).k).length, all = ts.length;
  const resume = S.cur && S.cur.subj === subj, today = S.days[dayKey()] || 0;
  const wrongQ = wrongIds(subj, []);
  const topROI = shortestPath(subj);
  const curEst = est(subj), tgt = S.target[subj] || cf.tgt, gap = Math.max(0, tgt - curEst);
  const num = tested < all
    ? `<span class="num">${tested}</span><span class="of">/ ${all}</span>`
    : `<span class="num">${fmt(curEst)}</span><span class="of">/ ${maxPts}</span>`;
  const trackHtml = tested < all ? '' : `<div class="home-track" title="当前预估 ${fmt(curEst)} 分 / 目标 ${tgt} 分"><i style="width:${clamp(Math.round(curEst / maxPts * 100), 2, 100)}%"></i><b style="left:${clamp(Math.round(tgt / maxPts * 100), 5, 98)}%"></b></div>`;
  const roiPotential = topROI.reduce((s, t) => s + leak(subj, t), 0);
  const roiHtml = `<div class="roi-box" id="goROI" title="点击按最短提分路径开始刷母题 + 模拟例题">
    <div class="roi-h"><span>🎯 最短时间提分处方${gap > 0.2 ? '（距目标 ' + tgt + ' 分差 ' + fmt(gap) + ' 分）' : '（已达目标 · 冲刺拔高）'}</span><b>可快提 +${fmt(roiPotential)} 分 ›</b></div>
    <div class="roi-list">${topROI.map((t, i) => `<span>${i + 1}. ${esc(t.name.split(' · ')[0])} <em>+${fmt(leak(subj, t))}分</em></span>`).join('')}</div>
  </div>`;

  html(`<section class="home">
    ${subjSwitch('home', true)}
    <div class="big">${num}</div>
    <div class="cap">${tested < all ? '真题母题摸底' : '预估分 · 目标 ' + tgt}${today ? ' · 今日 ' + today + ' 题' : ''} · <a href="#" id="spTog" class="${S.sprint ? 'hot' : 'dim'}">${S.sprint ? '10天冲刺' : '常规节奏'}</a></div>
    ${trackHtml}
    <div class="whisper">${esc(coachWhisper(subj))}</div>
    <button class="go" id="go">${resume ? '继续本组' : '开始刷母题'}</button>
    ${roiHtml}
    <div class="mode-pills">
      ${resume ? '<a href="#" id="newg">换新一组</a>' : ''}
      <a href="#" id="goHotReal">高频真题母题</a>
      ${wrongQ.length ? `<a href="#" id="goWrong" class="hot">错题+例题攻坚 (${wrongQ.length})</a>` : ''}
      <a href="#/bank" id="goRadar">出题规律雷达</a>
    </div>
  </section>`);

  idle(() => loadData(subj));
  $('#go').onclick = () => { if (resume) { S.cur.from = '#/'; S.cur.pushed = true; save(); location.hash = '#/s'; } else startTrain(subj); };
  const ng = $('#newg');
  if (ng) ng.onclick = ev => { ev.preventDefault(); S.cur = null; save(); startTrain(subj); };
  $('#spTog').onclick = ev => { ev.preventDefault(); S.sprint = !S.sprint; save(); viewHome(); toast(S.sprint ? '10 天冲刺：高频母题优先 · 错题次日回炉' : '已切回常规复习节奏'); };

  // 最短提分路径:从 ROI Top3 考点挑选高频真题母题 + 配套模拟例题
  $('#goROI').onclick = ev => {
    ev.preventDefault();
    loadData(subj).then(function (d) {
      const tids = topROI.map(t => t.id), used = new Set(), ids = [], tags = {};
      for (let k = 0; ids.length < gN() && k < gN() * 4; k++) {
        const tid = tids[k % tids.length];
        const q = bestIn(d, subj, tid, 0.70, used, { real: true }) || bestIn(d, subj, tid, 0.70, used);
        if (q) {
          used.add(q.id); pushQ({ ids: ids }, d, q);
          tags[q.id] = '提分母题';
        }
      }
      startSession({ mode: 'list', subj: subj, ids: ids, tags: tags, dyn: 1, n: ids.length, title: '最短提分 · ' + topROI[0].name.split(' · ')[0] });
    });
  };

  // 高频真题母题:按二级母型在近 10 年真题的出现频次从高到低抽题
  $('#goHotReal').onclick = ev => {
    ev.preventDefault();
    loadData(subj).then(function (d) {
      const pool = d.qs.filter(q => !q.skip && q.real && (q.y || 0) >= 2018);
      pool.sort((a, b) => {
        const fa = (d.subLaws[a.t + '|' + a.sub] || {}).realN || 0;
        const fb = (d.subLaws[b.t + '|' + b.sub] || {}).realN || 0;
        const ca = S.cards[a.id], cb = S.cards[b.id];
        const wa = ca ? (isWrongC(ca) ? 2 : 0) : 1, wb = cb ? (isWrongC(cb) ? 2 : 0) : 1;
        return (wb - wa) || (fb - fa) || ((b.y || 0) - (a.y || 0));
      });
      const ids = [], used = new Set(), tags = {};
      for (let i = 0; i < pool.length && ids.length < gN(); i++) {
        const q = pool[i];
        if (!used.has(q.id)) {
          used.add(q.id); pushQ({ ids: ids }, d, q);
          tags[q.id] = '高频真题';
        }
      }
      startSession({ mode: 'list', subj: subj, ids: ids, tags: tags, title: '高频必考真题母题' });
    });
  };

  // 错题+同构模拟例题成对攻坚:1道原错题 + 1道最相似的模拟例题,彻底打通
  const gw = $('#goWrong');
  if (gw) gw.onclick = ev => {
    ev.preventDefault();
    loadData(subj).then(function (d) {
      const ids = [], used = new Set(), tags = {};
      wrongQ.forEach(function (wid) {
        if (ids.length >= gN() || used.has(wid) || !d.byId[wid]) return;
        const wq = d.byId[wid];
        used.add(wid); pushQ({ ids: ids }, d, wq);
        tags[wid] = '原错母题';
        if (ids.length < gN()) {
          const linked = getLinkedCases(d, subj, wq);
          const pair = linked.mocks.find(x => !used.has(x.id)) || linked.reals.find(x => !used.has(x.id));
          if (pair) {
            used.add(pair.id); pushQ({ ids: ids }, d, pair);
            tags[pair.id] = '配套例题';
          }
        }
      });
      startSession({ mode: 'redo', subj: subj, title: '错题+同型例题攻坚', ids: ids, tags: tags });
    });
  };
}

/* ───────────── 考点详情页:二级母题图谱 + 出题规律 + 题目列表 ───────────── */
function viewTopic(subj, tid) {
  loadData(subj).then(function (d) {
    const t = d.topic[tid], m = mastery(subj, tid), st = stage(subj, tid), L = tpList(subj, tid);
    const law = d.laws[tid] || { realN: 0, mockN: 0, condN: 0, subs: {} };
    const subs = Object.values(law.subs || {}).sort((a, b) => (b.realN * 2 + b.mockN) - (a.realN * 2 + a.mockN));
    const qs = d.qs.filter(q => q.t === tid).sort((a, b) => (b.real || 0) - (a.real || 0) || (b.y || 0) - (a.y || 0) || a.lv - b.lv);
    const done = qs.filter(q => S.cards[q.id]).length;
    const condPct = law.realN ? Math.round(law.condN / law.realN * 100) : 0;

    html(`<a class="back" href="#/bank" id="back">← 题库与规律</a>
    <section class="hero slim">
      <h1>${esc(t.name)}</h1>
      <div class="kv">
        <span>${st.k ? '掌握 ' + Math.round(m * 100) + '%' : '未测'}</span>
        <span class="hot">年均考 ${t.w} 题（可提 ${fmt(leak(subj, t))} 分）</span>
        <span>真题 ${law.realN} · 模拟例题 ${law.mockN}</span>
        ${subj === 'math' && law.realN ? `<span>条充占 ${condPct}%</span>` : ''}
      </div>
      ${L.length ? `<div class="spark">${L.slice(-20).map(x => `<i class="${x.r >= 1 ? 'y' : x.r > 0 ? 'm' : 'n'}"></i>`).join('')}</div>` : ''}
      <div class="row">
        <button class="go sm" id="drill">母题+例题专练 · ${gN()} 题</button>
        <button class="ghost" id="drillReal">只刷真题</button>
        <button class="ghost" id="pr">打印</button>
      </div>
    </section>
    <div class="grp-h"><span>二级命题母型（按历年真题考频排序）</span><span>共 ${subs.length} 类</span></div>
    <section class="sub-cards">
      ${subs.map(s => {
        const tip = subTip(subj, tid, s.name);
        return `<div class="sub-card">
        <div class="sc-l">
          <div class="sc-title"><span>${esc(s.name)}</span><em>真题 ${s.realN} · 例题 ${s.mockN}</em></div>
          <div class="sc-meta">${s.years.length ? '近年考过：' + s.years.slice(0, 5).join(' / ') + ' 年' : '强化储备题型'}${subj === 'math' && s.condN ? ' · 条充 ' + Math.round(s.condN / Math.max(1, s.realN) * 100) + '%' : ''}</div>
          ${tip ? `<div class="sc-meta" style="color:var(--soft)">💡 破题规律：${esc(tip)}</div>` : ''}
        </div>
        <div class="sc-acts">
          <a href="#" class="pri" data-sub="${esc(s.name)}">刷母题+例题</a>
          ${s.realN >= 2 ? `<a href="#" data-evo="${esc(s.name)}" title="按早年原型到近年变形的年份顺序刷透">进化刷</a>` : ''}
        </div>
      </div>`;
      }).join('')}
    </section>
    <div class="grp-h"><span>全部题目（${done}/${qs.length} 已做）</span></div>
    <section><ul class="qlist in-card">
      ${qs.map(q => {
        const c = S.cards[q.id];
        return `<li><a href="#" data-one="${q.id}"><i class="dot ${c ? (c.p === q.ans ? 'y' : c.kind === 'slip' ? 's' : 'n') : ''}"></i><span>${esc(q.src)}</span>
        <em>${esc(q.sub || '')}</em>${q.lv >= 4 ? '<em class="lv l4">难</em>' : ''}${q.skip ? '<em>可放弃</em>' : ''}</a></li>`;
      }).join('')}
    </ul></section>`);

    $('#back').onclick = ev => { if (navCount > 1) { ev.preventDefault(); history.back(); } };
    $('#drill').onclick = () => startDyn(subj, { mode: 'topic', tid: tid, title: t.name });
    $('#drillReal').onclick = () => {
      const rids = qs.filter(q => q.real && !q.skip).slice(0, gN()).map(q => q.id);
      startSession({ mode: 'list', subj: subj, ids: rids, title: t.name + ' · 历年真题' });
    };
    $('#pr').onclick = () => printAsk(subj, qs.map(q => q.id), t.name, true);
    app.querySelectorAll('[data-sub]').forEach(a => a.onclick = function (ev) {
      ev.preventDefault();
      const subName = a.dataset.sub;
      startDyn(subj, { mode: 'topic', tid: tid, sub: subName, title: subName });
    });
    app.querySelectorAll('[data-evo]').forEach(a => a.onclick = function (ev) {
      ev.preventDefault();
      const subName = a.dataset.evo;
      const list = d.qs.filter(q => q.t === tid && q.sub === subName && q.real && !q.skip)
        .sort((x, y) => (x.y || 0) - (y.y || 0) || (x.lv || 0) - (y.lv || 0));
      if (!list.length) { toast('该母型暂无历年真题'); return; }
      const ids = [], used = new Set(), tags = {}, total = list.length;
      list.forEach(function (q, idx) {
        if (used.has(q.id)) return;
        const ratio = total <= 1 ? 0 : idx / (total - 1);
        const phase = ratio < 1 / 3 ? '原型' : ratio < 2 / 3 ? '进阶' : '近年变形';
        const tag = (q.y ? q.y + ' ' : '') + phase;
        const before = ids.length;
        pushQ({ ids: ids }, d, q);
        for (let j = before; j < ids.length; j++) {
          used.add(ids[j]);
          tags[ids[j]] = tag;
        }
      });
      startSession({ mode: 'list', subj: subj, ids: ids, tags: tags, dyn: 1, n: ids.length, title: subName + ' · 年份进化脉络' });
    });
    app.querySelectorAll('[data-one]').forEach(a => a.onclick = function (ev) {
      ev.preventDefault();
      const all = qs.map(q => q.id), k = all.indexOf(a.dataset.one);
      startSession({ mode: 'list', subj: subj, ids: all.slice(k, k + 30), title: t.name });
    });
  });
}

/* ───────────── 做题页:母题规律条 + 同源模拟例题即时调用 ───────────── */
function startDyn(subj, o) {
  loadData(subj).then(function (d) {
    o = Object.assign({ subj: subj, ids: [], ans: {}, n: gN(), dyn: 1 }, o);
    if (!o.tid) {
      o.focus = focusTopics(subj);
      S.recentFocus = S.recentFocus || {};
      S.recentFocus[subj] = [o.focus].concat(S.recentFocus[subj] || []).slice(0, 2);
    }
    const q = chooseNext(o, d);
    if (!q) { toast('这里的题都做完了'); return; }
    o.ids = []; pushQ(o, d, q);
    if (!o.title) o.title = topicsOf(subj).some(t => !tpList(subj, t.id).length) ? '真题摸底' : o.focus.length ? topicName(subj, o.focus[0]) : '母题练习';
    startSession(o);
  });
}
function startTrain(subj) { startDyn(subj, { mode: 'train' }); }
function startSession(o, sure) {
  if (!o.ids.length) { toast('没有可做的题'); return; }
  const c = S.cur;
  if (!sure && c && o.mode !== 'review' && c.mode !== 'review' && Object.keys(c.ans).length && !c.done) {
    ask('「' + c.title + '」还没做完,开始新的会放弃未答部分(已答记录保留)。', { ok: '开始新的' }).then(y => { if (y) startSession(o, true); });
    return;
  }
  const here = location.hash || '#/', fromSum = here === '#/sum' && o.mode !== 'review';
  S.cur = Object.assign({
    i: 0, ans: {}, est0: est(o.subj), lv0: snapshot(o.subj), m0: masterySnap(o.subj),
    t0: Date.now(), combo: 0, best: 0,
    from: fromSum ? ((S.last || {}).from || '#/') : here, pushed: !fromSum
  }, o);
  save();
  if (here === '#/s') route();
  else if (fromSum) location.replace('#/s');
  else location.hash = '#/s';
}
function leaveSession(clear) {
  const cur = S.cur, to = (cur && cur.from) || '#/';
  if (clear) { S.cur = null; save(); }
  if (cur && cur.pushed && history.length > 1) history.back();
  else location.replace(to);
}
function snapshot(subj) { const o = {}; topicsOf(subj).forEach(t => { o[t.id] = stage(subj, t.id).k; }); return o; }
function masterySnap(subj) { const o = {}; topicsOf(subj).forEach(t => { o[t.id] = mastery(subj, t.id); }); return o; }

function pageRange(cur, d, i) {
  const g = (d.byId[cur.ids[i]] || {}).grp;
  let s0 = i, e0 = i;
  if (g) {
    while (s0 > 0 && (d.byId[cur.ids[s0 - 1]] || {}).grp === g) s0--;
    while (e0 + 1 < cur.ids.length && (d.byId[cur.ids[e0 + 1]] || {}).grp === g) e0++;
  }
  return [s0, e0];
}
function pushQ(cur, d, q) {
  cur.ids.push(q.id);
  if (q.grp && d.grp && d.grp[q.grp]) d.grp[q.grp].forEach(function (x) {
    if (cur.ids.indexOf(x) < 0 && !(d.byId[x] || {}).skip) cur.ids.push(x);
  });
}

/* 生成作答后的「本型出题规律 + 同源模拟例题/历年真题调用」卡片 */
function renderCasePanel(d, subj, q) {
  const lk = getLinkedCases(d, subj, q);
  const SL = lk.law || { realN: 0, mockN: 0, years: [], condN: 0, condAns: {}, ansDist: {} };
  const tName = topicName(subj, q.t).split(' · ')[0];
  const tip = lk.tip || subTip(subj, q.t, q.sub);
  const tags = [];
  if (SL.realN) tags.push(`<span class="law-tag hot">历年真题考过 ${SL.realN} 次</span>`);
  if (SL.mockN) tags.push(`<span class="law-tag">配套模拟例题 ${SL.mockN} 道</span>`);
  if (SL.years && SL.years.length) tags.push(`<span class="law-tag">近考：${SL.years.slice(0, 4).join('/')}年</span>`);
  if (subj === 'math' && (q.kind === 'cond' || SL.condN >= 2) && SL.condN >= 2) {
    const ca = SL.condAns;
    const topAns = Object.keys(ca).sort((a, b) => ca[b] - ca[a])[0];
    const cPct = Math.round(((ca.C || 0) + (ca.D || 0)) / SL.condN * 100);
    tags.push(`<span class="law-tag">本型条充高频解：${topAns}（C/D占 ${cPct}%）</span>`);
  }
  const cases = [];
  lk.mocks.slice(0, 2).forEach(m => cases.push({ q: m, kind: '模拟例题', cls: 'mock' }));
  lk.reals.slice(0, 2).forEach(r => cases.push({ q: r, kind: '同源真题', cls: 'real' }));
  if (!cases.length) return '';

  return `<div class="case-panel">
    <div class="law-bar">
      <div><b>命题规律 · ${esc(tName)} › ${esc(q.sub || '核心母型')}</b>：${q.real ? '本题为历年真题母题，掌握套路后可直接通解下方同构模拟例题。' : '本题为精选模拟例题，源自下方历年真题母题的同构变形。'}</div>
      ${tip ? `<div style="margin-top:4px"><b>【破题铁律】</b><span class="hot">${esc(tip)}</span></div>` : ''}
      ${tags.length ? `<div class="law-tags">${tags.join('')}</div>` : ''}
    </div>
    <div class="case-sec">
      <div class="case-sec-h">
        <span>同源模拟例题与真题调用（对比解析 / 插题实操）</span>
        <a href="#" class="hot" data-pack5="${q.id}">⚡ 一键连刷本母型 5 题（真题+例题）</a>
      </div>
      <div class="case-list">
        ${cases.map(item => {
          const cq = item.q, stemPreview = plainText(cq.stem).slice(0, 72);
          const opts = cq.kind === 'cond' ? COND_OPTS : (cq.opts || []);
          const dlv = (cq.lv || 2) - (q.lv || 2);
          const lvLabel = dlv < 0 ? '基础铺垫' : dlv > 0 ? '拔高变式' : '同级母题';
          return `<div class="case-item" data-cid="${cq.id}">
            <div class="case-top">
              <span class="case-kind ${item.cls}">${item.kind}</span>
              <span class="case-kind">${lvLabel}</span>
              <span class="case-src">${esc(cq.src)}</span>
              <span class="case-acts">
                <a href="#" data-peek="${cq.id}">对比解析</a>
                <a href="#" class="inject" data-inj="${cq.id}">+ 插到下一题练</a>
              </span>
            </div>
            <div class="case-preview">${esc(stemPreview)}</div>
            <div class="case-full" id="cf-${cq.id}" style="display:none">
              <div>${cq.stem}</div>
              ${cq.fig ? `<img class="fig" src="${cq.fig}" alt="">` : ''}
              ${cq.kind === 'cond' ? `<div class="conds"><p>(1) ${cq.c1}</p><p>(2) ${cq.c2}</p></div>` : `<div class="cf-opts">${opts.map((o, i) => `<div><b>${LET[i]}.</b> ${o}</div>`).join('')}</div>`}
              <div class="cf-sol"><b>答案 ${cq.ans}</b> · ${cq.sol || ''}</div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>`;
}

function cleanWrongSnippet(raw, maxLen) {
  maxLen = maxLen || 180;
  let s = String(raw || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<img\b[^>]*>/gi, '')
    .replace(/<(?:b|strong)\b[^>]*>/gi, '\u0001')
    .replace(/<\/(?:b|strong)>/gi, '\u0002')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
  if (!s) return '';
  let vis = 0, cut = s.length, inMath = false, lastSafe = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '\u0001' || ch === '\u0002') continue;
    if (ch === '$') inMath = !inMath;
    vis++;
    if (!inMath) lastSafe = i + 1;
    if (vis >= maxLen) {
      cut = inMath && lastSafe > 0 ? lastSafe : i + 1;
      break;
    }
  }
  const truncated = cut < s.length;
  s = s.slice(0, cut).trim();
  let out = '', bold = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '\u0001') { if (!bold) { out += '<b>'; bold = 1; } }
    else if (ch === '\u0002') { if (bold) { out += '</b>'; bold = 0; } }
    else out += esc(ch);
  }
  if (bold) out += '</b>';
  if (truncated) out += '…';
  return out;
}

function extractWrongOptNote(sol, pick) {
  if (!sol || !pick || !/^[A-E]$/.test(pick)) return '';
  const blocks = String(sol).split(/<br\s*\/?>|<\/p>|<\/div>|<\/li>|\r?\n/i);
  const segs = [];
  blocks.forEach(function (blk) {
    const t = blk.trim();
    if (!t) return;
    const parts = t.split(/(?:[;；。]\s*)(?=(?:<[^>]+>\s*)*(?:选项\s*[A-E]|[（(]?[A-E](?:[、,，/][A-E])*\s*(?:两|三)?项|[A-E]\s*[：:.、]|[A-E]\s+(?:能|不能|可|不可|是|不是|只|讲|说|与|为)))/);
    parts.forEach(p => { if (p && p.trim()) segs.push(p.trim()); });
  });
  const isEndSummary = txt => /^(?:故|因此|所以|综上|答案|正确|（选非题）|\(选非题\))?[\s，,：:]*选\s*[A-E][\s。.!！]*$/i.test(txt)
    || /^(?:故|因此|所以|综上)[\s，,]*[A-E]\s*项(?:为)?正确(?:答案)?[\s。.!！]*$/i.test(txt);
  const P = pick;
  const startRe = new RegExp('^(?:\\d+[.、)）]\\s*|逐项[:：]\\s*)?(?:选项\\s*' + P + '(?![A-Za-z])|[（(]?' + P + '(?:\\s*项|\\s*选项|\\s*[.、:：)）]|\\s*(?:能|不能|可|不可|是|不是|只|讲|说|与|为|符合|不符合|排除|当选|无关|削弱|加强|支持)))');
  const grpStartRe = new RegExp('^(?:\\d+[.、)）]\\s*)?(?:[A-E][、,，/和与\\s]+)*' + P + '(?:[、,，/和与\\s]+[A-E])*(?:\\s*(?:两|三)?项|\\s*选项|\\s*[：:讲说])');
  const midRe = new RegExp('(?:^|[^A-Za-z])(?:选项\\s*' + P + '(?![A-Za-z])|' + P + '(?:[、,，/][A-E])*\\s*(?:两|三)?项|[A-E](?:[、,，/][A-E])*\\s*[、,，/]\\s*' + P + '(?:[、,，/][A-E])*\\s*(?:两|三)?项)');
  let fallback = '';
  for (let i = 0; i < segs.length; i++) {
    const raw = segs[i];
    const txt = plainText(raw);
    if (txt.length < 4 || isEndSummary(txt)) continue;
    if (startRe.test(txt) || grpStartRe.test(txt)) return cleanWrongSnippet(raw, 180);
    if (!fallback && midRe.test(txt)) fallback = raw;
  }
  return fallback ? cleanWrongSnippet(fallback, 180) : '';
}

let tick = null;
function viewSession() {
  const cur = S.cur;
  if (!cur) { location.replace('#/'); return; }
  loadData(cur.subj).then(function (d) {
    if (cur.mode === 'paper' && !cur.done && Date.now() > cur.dl) { submitPaper(); return; }
    const rg = pageRange(cur, d, cur.i), ps = rg[0], pe = rg[1];
    cur.i = ps;
    const pids = cur.ids.slice(ps, pe + 1), multi = pids.length > 1;
    const id = cur.ids[ps], q = d.byId[id], a = cur.ans[id];
    S.lastQ = { id: id, subj: cur.subj, at: Date.now() };
    const revealOf = x => cur.ans[x] && (cur.mode !== 'paper' || cur.done);
    const reveal = revealOf(id);
    const pageDone = pids.every(x => cur.ans[x]);
    if (cur.away) { if (cur.qt) cur.qt += Date.now() - cur.away; cur.away = 0; }
    if (!pageDone && !cur.qt) cur.qt = Date.now();
    const isBoss = pids.indexOf(cur.boss) >= 0;
    const qTag = (cur.tags || {})[id] || (isBoss ? '压轴' : q.real ? '真题母题' : '模拟例题');
    const prevCard = S.cards[id];
    const paceGoalHtml = (cur.mode === 'speed' || qTag === '提速回炉') && !pageDone
      ? `<span class="pace-goal">目标 &lt;${mmss(secOf(cur.subj, q.t))}${prevCard && prevCard.lastSec ? ' · 上次 ' + mmss(prevCard.lastSec) : ''}</span>`
      : '';

    const head = `<div class="qhead">
      <a class="x" href="#" id="quit" title="离开(进度保留)">✕</a>
      <div class="dots">${cur.ids.map((x, k) => {
        const r = cur.ans[x];
        const c = !r ? '' : (cur.mode === 'paper' && !cur.done) ? 'a' : r.skip ? 'u' : r.ok ? 'y' : 'n';
        return `<i class="${c}${k >= ps && k <= pe ? ' cur' : ''}${cur.boss === x ? ' boss' : ''}" data-go="${k}"></i>`;
      }).join('')}${cur.dyn ? '<i></i>'.repeat(Math.max(0, cur.n - cur.ids.length)) : ''}</div>
      ${cur.mode !== 'paper' ? `<span class="qtag${/例题|验收|压轴|提速/.test(qTag) ? ' hot' : ''}">${esc(qTag)}</span>` : ''}
      ${cur.mode === 'paper' && !cur.done ? '<a href="#" class="subbtn" id="sub">交卷</a>' : `${paceGoalHtml}<span class="clock mono" id="clock"></span>`}
    </div>`;

    const tools = x => `<a href="#" class="fav${S.fav[x] ? ' on' : ''}" data-fav="${x}">${S.fav[x] ? '★ 已收藏' : '☆ 收藏'}</a>`;
    const subBadge = qx => {
      const sk = qx.t + '|' + (qx.sub || '');
      const rn = (d.subLaws && d.subLaws[sk]) ? d.subLaws[sk].realN : 0;
      return `<span class="sub-badge">${esc(qx.sub || topicName(cur.subj, qx.t).split(' · ')[0])}${rn ? ` <i>真题×${rn}</i>` : ''}</span>`;
    };
    const optsOf = (x, qx, ax) => {
      const rv = revealOf(x), os = qx.kind === 'cond' ? COND_OPTS : qx.opts;
      const dsBar = (qx.kind === 'cond' && !rv) ? `<div class="ds-bar" data-dsid="${x}">
        <span class="ds-lbl">独立验真</span>
        <button type="button" class="ds-btn" data-ds="1">条件(1) <i>未判</i></button>
        <button type="button" class="ds-btn" data-ds="2">条件(2) <i>未判</i></button>
        <button type="button" class="ds-btn ds-join" data-ds="12" style="display:none">联合(1)(2) <i>未判</i></button>
      </div>` : '';
      return `${dsBar}<div class="opts">${os.map((o, k) => {
        const L = LET[k];
        let c = '';
        if (ax && ax.p === L) c = rv ? (ax.ok ? 'right' : 'wrong') : 'picked';
        if (rv && qx.ans === L && !ax.ok) c = 'answer';
        return `<button class="opt ${c}" data-p="${L}" data-id="${x}" ${rv ? 'disabled' : ''}><b>${L}</b><span>${o}</span></button>`;
      }).join('')}</div>`;
    };
    const verdictOf = (x, qx, ax) => {
      if (!revealOf(x)) return '';
      const ks = (!ax.ok && !ax.skip) ? kindState(cur.subj, x) : null;
      const stdSec = secOf(cur.subj, qx.t);
      let vSub = '';
      if (!ax.skip) {
        if (ax.ok) {
          if (ax.prevSlow && ax.t <= stdSec) vSub = `提速达标！比上次快了 ${Math.max(1, Math.round((ax.prevSec || stdSec) - ax.t))} 秒，已移出超时账本`;
          else if (ax.prevW > 0) vSub = `拿下老错题（曾错 ${ax.prevW} 次），这道母型正在变稳`;
          else if (ax.t <= stdSec * 0.5) vSub = `秒杀节奏 · 比考场标准省下 ${Math.round(stdSec - ax.t)} 秒`;
          else if ((ax.combo || 0) >= 3) vSub = `${ax.combo} 连击 · 手感在线，引擎已悄悄调高一点含金量`;
          else if (ax.t > stdSec * 1.25) vSub = `思路全对，但超时 ${Math.round(ax.t - stdSec)} 秒 · 已记入「超时提速」，考场记得用特值/排除法`;
          else vSub = '节奏稳健 · 掌握度上升';
        } else {
          if (ax.t < stdSec * 0.35) vSub = `选得太快了（${Math.round(ax.t)}s），很像看漏字手滑？点右上胶囊可秒切「手滑失误」`;
          else if (ax.t > stdSec * 1.5) vSub = `这道题磨了 ${mmss(ax.t)}，属于真卡点 —— 下一题已为你备好同型模拟例题拆解`;
          else vSub = `已定位到「${qx.sub || '该母型'}」漏洞，看看下方同源例题与破题铁律，顺手再练 1 题锁死`;
        }
      }
      const wrongNote = (!ax.ok && !ax.skip && ax.p && (cur.subj === 'logic' || cur.subj === 'gk'))
        ? extractWrongOptNote(qx.sol, ax.p)
        : '';
      return `<div class="verdict ${ax.ok ? 'ok' : ax.skip ? 'skip' : 'bad'}">
        <b>${ax.ok ? '✓ 正确' : ax.skip ? '未答 · 答案 ' + qx.ans : '✗ 答案 ' + qx.ans}</b>
        <span class="mono${ax.t > stdSec * 1.25 ? ' hot' : ''}">${mmss(ax.t)}${ax.t > stdSec * 1.25 ? ' 超时' : ''}</span>
        ${qx.skip ? '<em>考场可战略放弃</em>' : ''}
        ${ks ? `<span class="kind-pill ${ks.slip ? 'slip' : 'gap'}" data-kind="${x}" title="点击切换「手滑失误(3天复查)」与「知识漏洞(进错题本并推同型例题)」">${esc(ks.label)}</span>` : ''}
      </div>
      ${vSub ? `<div class="verdict-sub">${esc(vSub)}</div>` : ''}
      ${wrongNote ? `<div class="wrong-pin"><b>你误选的 ${esc(ax.p)} 项为什么错</b><div>${wrongNote}</div></div>` : ''}
      <div class="sol">${qx.sol || ''}</div>
      ${renderCasePanel(d, cur.subj, qx)}`;
    };

    let bodyL, bodyR;
    if (!multi) {
      bodyL = `<div class="meta"><span>${esc(q.src)}</span>${subBadge(q)}<a href="#" class="cp" data-cpimg="1" title="复制白纸卷面图(X)">复制图片</a>${tools(id)}</div>
      <div class="stem">${q.stem}</div>
      ${q.fig ? `<img class="fig" src="${q.fig}" alt="">` : ''}
      ${q.kind === 'cond' ? `<div class="conds"><p>(1) ${q.c1}</p><p>(2) ${q.c2}</p></div>` : ''}`;
      bodyR = `${optsOf(id, q, a)}${verdictOf(id, q, a)}`;
    } else {
      const shared = q.stem.slice(0, q.stem.length - q.ask.length).replace(/(<br>)+$/, '');
      bodyL = `<div class="meta"><span>${esc(q.src.replace(/ 第 \d+ 题$/, ''))} · 共 ${pids.length} 问</span>${subBadge(q)}<a href="#" class="cp" data-cpimg="1">复制图片</a></div>
      <div class="stem">${shared}</div>`;
      bodyR = `${pids.map((x, k) => {
        const qx = d.byId[x];
        return `<section class="sub"><div class="subh"><b>第 ${k + 1} 问</b>${tools(x)}</div>
          <div class="stem ask">${qx.ask}</div>${optsOf(x, qx, cur.ans[x])}${verdictOf(x, qx, cur.ans[x])}</section>`;
      }).join('')}`;
    }

    let pct = 50; try { pct = clamp(+localStorage.getItem('ult.split') || 50, 25, 75); } catch (e) { /* ignore */ }
    const sk = id + '|' + ps, same = viewSession._k === sk;
    viewSession._k = sk;
    const sl = same ? [($('.qleft') || {}).scrollTop || 0, ($('.qright') || {}).scrollTop || 0] : [0, 0];

    html(`${head}
    <article class="q ${isBoss ? 'isboss' : ''}${multi ? ' multi' : ''}" style="--qsplit:${pct}%">
      <div class="qleft">${bodyL}</div><div class="qdiv" title="拖动调整分屏宽度,双击恢复"></div><div class="qright">${bodyR}</div>
    </article>
    <footer class="qfoot">
      <button class="ghost" id="prev" ${ps ? '' : 'disabled'}>‹</button>
      ${cur.mode === 'paper' && !cur.done ? `<span class="left mono"><span id="left"></span><span class="dim"> · ${cur.ids.filter(x => cur.ans[x]).length}/${cur.ids.length}</span></span>` : ''}
      <button class="go sm" id="next">${nextLabel(cur)}</button>
    </footer>`);

    if (same) { const ql = $('.qleft'), qr = $('.qright'); if (ql) ql.scrollTop = sl[0]; if (qr) qr.scrollTop = sl[1]; }
    const dv = $('.qdiv');
    if (dv) {
      const art = dv.parentNode;
      dv.addEventListener('pointerdown', ev => {
        ev.preventDefault(); dv.setPointerCapture(ev.pointerId);
        const mv = e => { const b = art.getBoundingClientRect(), p = clamp((e.clientX - b.left) / b.width * 100, 25, 75); art.style.setProperty('--qsplit', p + '%'); dv._p = p; };
        const up = () => { dv.removeEventListener('pointermove', mv); dv.removeEventListener('pointerup', up); try { localStorage.setItem('ult.split', String(Math.round(dv._p || 50))); } catch (e) { /* ignore */ } };
        dv.addEventListener('pointermove', mv); dv.addEventListener('pointerup', up);
      });
      dv.ondblclick = () => { art.style.setProperty('--qsplit', '50%'); try { localStorage.removeItem('ult.split'); } catch (e) { /* ignore */ } };
    }

    // 显式错题定性胶囊切换
    app.querySelectorAll('[data-kind]').forEach(btn => btn.onclick = function (ev) {
      ev.preventDefault();
      const qid = btn.dataset.kind, nk = toggleKind(cur.subj, qid), ks = kindState(cur.subj, qid);
      btn.textContent = ks.label;
      btn.className = 'kind-pill ' + (ks.slip ? 'slip' : 'gap');
      toast(nk === 'slip' ? '已标为「手滑失误」：不进错题本，3 天后快速复查' : '已标为「知识漏洞」：进错题本，下一题立即调用同型例题');
    });
    // 关联模拟例题展开对比 & 一键插入下一题
    app.querySelectorAll('[data-peek]').forEach(a => a.onclick = function (ev) {
      ev.preventDefault();
      const box = $('#cf-' + a.dataset.peek);
      if (!box) return;
      const open = box.style.display === 'none';
      box.style.display = open ? 'block' : 'none';
      a.textContent = open ? '收起解析' : '对比解析';
      if (open) typeset(box);
    });
    app.querySelectorAll('[data-inj]').forEach(a => a.onclick = function (ev) {
      ev.preventDefault();
      const cid = a.dataset.inj;
      if (cur.ids.indexOf(cid) >= 0) { toast('该题已在本组练习中'); return; }
      const cq = d.byId[cid];
      if (!cq) return;
      // 直接插到当前页后面,点「下一题」立刻做它
      const insertAt = pe + 1;
      cur.ids.splice(insertAt, 0, cid);
      (cur.tags = cur.tags || {})[cid] = cq.real ? '同源真题' : '调用例题';
      cur.n = Math.max(cur.n || cur.ids.length, cur.ids.length);
      save();
      a.textContent = '已插到下一题 ✓';
      toast('已将「' + cq.src + '」插入下一题，点「下一题」即可开练');
    });
    // 一键连刷本母型 5 题（真题 + 模拟例题混编）
    app.querySelectorAll('[data-pack5]').forEach(a => a.onclick = function (ev) {
      ev.preventDefault();
      const q0 = d.byId[a.dataset.pack5] || q;
      const lk = getLinkedCases(d, cur.subj, q0);
      const cands = [];
      const maxL = Math.max(lk.mocks.length, lk.reals.length);
      for (let i = 0; i < maxL; i++) {
        if (lk.mocks[i]) cands.push(lk.mocks[i]);
        if (lk.reals[i]) cands.push(lk.reals[i]);
      }
      if (cands.length < 5) {
        d.qs.forEach(function (x) {
          if (cands.length < 8 && x.t === q0.t && x.sub === q0.sub && x.id !== q0.id && !x.skip && cands.indexOf(x) < 0) cands.push(x);
        });
      }
      if (cur.mode !== 'paper' && cur.mode !== 'review' && !cur.done) {
        const toAdd = cands.filter(x => cur.ids.indexOf(x.id) < 0 && !x.grp).slice(0, 5);
        if (toAdd.length) {
          cur.tags = cur.tags || {};
          toAdd.forEach((x, idx) => {
            cur.ids.splice(pe + 1 + idx, 0, x.id);
            cur.tags[x.id] = x.real ? '母型真题' : '母型例题';
          });
          cur.n = Math.max(cur.n || cur.ids.length, cur.ids.length);
          cur.i = pe + 1; cur.qt = 0; save();
          toast('已加载「' + (q0.sub || '本母型') + '」' + toAdd.length + ' 题（真题+例题），即刻开刷');
          viewSession();
          return;
        }
      }
      const packIds = [], packTags = {};
      cands.slice(0, 5).forEach(function (x) {
        pushQ({ ids: packIds }, d, x);
        packTags[x.id] = x.real ? '母型真题' : '母型例题';
      });
      if (!packIds.length) { toast('该母型暂无更多题目'); return; }
      startSession({ mode: 'list', subj: cur.subj, ids: packIds, tags: packTags, title: (q0.sub || topicName(cur.subj, q0.t).split(' · ')[0]) + ' · 5题连刷' }, true);
    });

    // 数学条充 (1)/(2) 独立验真双开关
    const dsTimers = [];
    const clearDsTimers = () => { while (dsTimers.length) clearTimeout(dsTimers.pop()); };
    app.querySelectorAll('.ds-bar[data-dsid]').forEach(function (bar) {
      const qid = bar.dataset.dsid;
      const b1 = bar.querySelector('[data-ds="1"]');
      const b2 = bar.querySelector('[data-ds="2"]');
      const b12 = bar.querySelector('[data-ds="12"]');
      const lbl = bar.querySelector('.ds-lbl');
      const st = { '1': 0, '2': 0, '12': 0 };
      const prevA = cur.ans[qid];
      if (prevA && prevA.p) {
        if (prevA.p === 'A') { st['1'] = 1; st['2'] = -1; }
        else if (prevA.p === 'B') { st['1'] = -1; st['2'] = 1; }
        else if (prevA.p === 'D') { st['1'] = 1; st['2'] = 1; }
        else if (prevA.p === 'C') { st['1'] = -1; st['2'] = -1; st['12'] = 1; }
        else if (prevA.p === 'E') { st['1'] = -1; st['2'] = -1; st['12'] = -1; }
      }
      let myTimer = null;
      const syncBtn = (btn, v) => {
        if (!btn) return;
        const i = btn.querySelector('i');
        if (i) i.textContent = v === 1 ? '✓充分' : v === -1 ? '✗不充分' : '未判';
        btn.classList.toggle('ok', v === 1);
        btn.classList.toggle('yes', v === 1);
        btn.classList.toggle('bad', v === -1);
        btn.classList.toggle('no', v === -1);
        btn.dataset.st = String(v);
      };
      const syncAll = () => {
        syncBtn(b1, st['1']);
        syncBtn(b2, st['2']);
        const needJoin = st['1'] === -1 && st['2'] === -1;
        if (!needJoin) st['12'] = 0;
        if (b12) b12.style.display = needJoin ? '' : 'none';
        syncBtn(b12, st['12']);
      };
      syncAll();
      [b1, b2, b12].forEach(function (btn) {
        if (!btn) return;
        btn.onclick = function (ev) {
          ev.preventDefault();
          if (myTimer) { clearTimeout(myTimer); myTimer = null; }
          const k = btn.dataset.ds;
          st[k] = st[k] === 0 ? 1 : st[k] === 1 ? -1 : 0;
          syncAll();
          let pick = '';
          if (st['1'] === 1 && st['2'] === -1) pick = 'A';
          else if (st['1'] === -1 && st['2'] === 1) pick = 'B';
          else if (st['1'] === 1 && st['2'] === 1) pick = 'D';
          else if (st['1'] === -1 && st['2'] === -1 && st['12'] === 1) pick = 'C';
          else if (st['1'] === -1 && st['2'] === -1 && st['12'] === -1) pick = 'E';
          if (lbl) lbl.textContent = pick ? '推导 → ' + pick : '独立验真';
          if (pick) {
            myTimer = setTimeout(function () {
              myTimer = null;
              if (!bar.isConnected || S.cur !== cur) return;
              answer(pick, qid);
            }, 650);
            dsTimers.push(myTimer);
          }
        };
      });
    });

    app.querySelectorAll('[data-fav]').forEach(el => el.onclick = ev => { ev.preventDefault(); const x = el.dataset.fav; toggleFav(x, cur.subj); el.classList.toggle('on', !!S.fav[x]); el.textContent = S.fav[x] ? '★ 已收藏' : '☆ 收藏'; });
    app.querySelectorAll('[data-cpimg]').forEach(a => a.onclick = ev => { ev.preventDefault(); copyQImage(pids, a); });
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => { clearDsTimers(); answer(b.dataset.p, b.dataset.id); });
    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { clearDsTimers(); cur.i = +b.dataset.go; cur.qt = 0; save(); viewSession(); });
    $('#prev').onclick = () => { clearDsTimers(); cur.i = pageRange(cur, d, ps - 1)[0]; cur.qt = 0; save(); viewSession(); };
    $('#next').onclick = () => { clearDsTimers(); next(); };
    $('#quit').onclick = ev => { ev.preventDefault(); clearDsTimers(); leaveSession(cur.mode === 'review' || cur.mode === 'one'); };
    const sub = $('#sub');
    if (sub) sub.onclick = ev => { ev.preventDefault(); askSubmit(); };

    clearInterval(tick);
    const upd = function () {
      if (cur.mode === 'paper' && !cur.done) {
        const lf = $('#left');
        if (!lf) { clearInterval(tick); return; }
        const left = (cur.dl - Date.now()) / 1000;
        lf.textContent = mmss(left);
        lf.parentNode.classList.toggle('hot', left < 300);
        if (left <= 0) { clearInterval(tick); toast('时间到,已自动交卷'); submitPaper(); }
        return;
      }
      const el = $('#clock');
      if (!el) { clearInterval(tick); return; }
      if (pageDone) { el.textContent = ''; return; }
      const s = (Date.now() - cur.qt) / 1000;
      el.textContent = mmss(s);
      el.className = 'clock mono' + (s > secOf(cur.subj, q.t) ? ' over' : '');
    };
    upd(); tick = setInterval(upd, 1000);
    if (reveal && !a.ok) { const v = $('.verdict'); if (v) setTimeout(() => v.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); }
  });
}

function answer(p, id) {
  const cur = S.cur, d = DATA[cur.subj], pr = pageRange(cur, d, cur.i);
  id = id || cur.ids.slice(pr[0], pr[1] + 1).find(x => !cur.ans[x]) || cur.ids[cur.i];
  const q = d.byId[id];
  const secs = (Date.now() - (cur.qt || Date.now())) / 1000;
  const rest = cur.ids.slice(pr[0], pr[1] + 1).filter(x => x !== id && !cur.ans[x]).length;
  if (cur.mode === 'paper' && !cur.done) {
    cur.ans[id] = { p: p, t: (cur.ans[id] ? cur.ans[id].t : 0) + secs };
    cur.qt = rest ? Date.now() : 0;
    if (!rest && pr[1] < cur.ids.length - 1) cur.i = pr[1] + 1;
    save(); viewSession(); return;
  }
  if (cur.ans[id]) return;
  const prevCard = S.cards[id];
  const prevW = prevCard ? (prevCard.w || 0) : 0;
  const prevSlow = prevCard ? (prevCard.slow || 0) : 0;
  const prevSec = prevCard ? (prevCard.lastSec || 0) : 0;
  const r = record(cur.subj, q, p, secs);
  try { navigator.vibrate && navigator.vibrate(r.ok ? 10 : [16, 28, 16]); } catch (e) { /* ignore */ }
  if (prevSlow && r.ok && !r.slow) toast('提速达标！已移出超时列表');
  cur.combo = r.ok ? cur.combo + 1 : 0;
  cur.best = Math.max(cur.best, cur.combo);
  cur.ans[id] = { p: p, ok: r.ok, t: secs, at: Date.now(), prevW: prevW, prevSlow: prevSlow, prevSec: prevSec, combo: cur.combo };
  // 答错且不是纯手滑:下一题自动从模拟例题库调用同母型例题
  const ks = !r.ok ? kindState(cur.subj, id) : null;
  if (!r.ok && (!ks || !ks.slip) && cur.dyn && (cur.tags || {})[id] !== '真题摸底' && (cur.extra || 0) < 2) {
    cur.pendVar = q.t; cur.pendQ = id; cur.extra = (cur.extra || 0) + 1;
  }
  cur.qt = rest ? Date.now() : 0;
  save(); viewSession();
}
function next() {
  const cur = S.cur;
  const pg = pageRange(cur, DATA[cur.subj], cur.i), pe = pg[1];
  if (cur.mode === 'paper' && !cur.done && pe === cur.ids.length - 1) {
    const k = cur.ids.findIndex(x => !cur.ans[x]);
    if (k >= 0) { cur.i = k; cur.qt = 0; save(); viewSession(); return; }
    askSubmit(); return;
  }
  cur.ids.slice(pg[0], pe + 1).forEach(function (x) {
    const a0 = cur.ans[x];
    if (a0 && !a0.ok && a0.at && cur.mode !== 'paper' && cur.mode !== 'review') { dwellEvidence(cur.subj, x, (Date.now() - a0.at) / 1000); a0.at = 0; }
  });
  if (cur.dyn && cur.pendVar && pe < cur.ids.length - 1) {
    const vq = chooseNext(cur, DATA[cur.subj]);
    if (vq) {
      const add = []; pushQ({ ids: add }, DATA[cur.subj], vq);
      const ins = add.filter(x => cur.ids.indexOf(x) < 0);
      if (ins.length) {
        cur.ids.splice(pe + 1, 0, ...ins);
        cur.i = pe + 1; cur.qt = 0; save(); viewSession(); return;
      }
    }
  }
  if (pe < cur.ids.length - 1) { cur.i = pe + 1; cur.qt = 0; save(); viewSession(); return; }
  if (cur.dyn && (cur.ids.length < cur.n || cur.pendVar || cur.injectId)) {
    const q = chooseNext(cur, DATA[cur.subj]);
    if (q) { pushQ(cur, DATA[cur.subj], q); cur.i = pe + 1; cur.qt = 0; save(); viewSession(); return; }
  }
  if (cur.mode === 'review' || cur.mode === 'one') { leaveSession(true); return; }
  const left = cur.mode !== 'paper' ? cur.ids.filter(id => !cur.ans[id]) : [];
  if (left.length) {
    ask('还有 ' + left.length + ' 题没答,没答的不计入掌握度也不进错题。结束这组?', { ok: '结束', cancel: '回去作答' }).then(function (y) {
      if (S.cur !== cur) return;
      if (!y) { cur.i = cur.ids.indexOf(left[0]); cur.qt = 0; save(); viewSession(); return; }
      left.forEach(id => { cur.ans[id] = { p: '', ok: false, t: 0, skip: 1 }; });
      finish();
    });
    return;
  }
  finish();
}
function finish() {
  const cur = S.cur;
  const sum = {
    subj: cur.subj, mode: cur.mode, title: cur.title, ids: cur.ids, ans: cur.ans,
    est0: cur.est0, est1: est(cur.subj), lv0: cur.lv0, m0: cur.m0 || {}, m1: masterySnap(cur.subj),
    best: cur.best, boss: cur.boss, pid: cur.pid, at: Date.now(), dur: (Date.now() - cur.t0) / 1000
  };
  S.hist.unshift({
    subj: sum.subj, title: sum.title, n: cur.ids.length,
    ok: cur.ids.filter(id => (cur.ans[id] || {}).ok).length,
    d0: sum.est0, d1: sum.est1, at: sum.at, mode: cur.mode
  });
  S.hist = S.hist.slice(0, 200);
  sum.from = cur.from;
  S.last = sum; S.cur = null; save();
  autoSnap();
  location.replace('#/sum');
}

/* ───────────── 升级版结果页:考点得失归纳 + 一键调用同构例题加练 ───────────── */
function viewSum() {
  const s = S.last;
  if (!s) { location.replace('#/'); return; }
  loadData(s.subj).then(function (d) {
    const n = s.ids.length, ok = s.ids.filter(id => (s.ans[id] || {}).ok).length, delta = s.est1 - s.est0;
    const pts = SUBJ[s.subj].pts;
    const wrongs = s.ids.filter(id => { const a = s.ans[id]; return a && !a.ok && !a.skip; });
    const answered = s.ids.filter(id => s.ans[id] && !s.ans[id].skip);
    const avgSec = answered.length ? Math.round(answered.reduce((acc, id) => acc + (s.ans[id].t || 0), 0) / answered.length) : 0;
    const scouting = topicsOf(s.subj).some(t => !stage(s.subj, t.id).k);

    // 按考点聚合本组得失与二级母型诊断
    const byT = {};
    s.ids.forEach(function (id) {
      const q = d.byId[id], a = s.ans[id] || {};
      if (!q) return;
      const g = byT[q.t] = byT[q.t] || { tid: q.t, name: topicName(s.subj, q.t).split(' · ')[0], marks: [], gapSubs: [], slipN: 0, slowN: 0 };
      if (a.skip) g.marks.push('·');
      else if (a.ok) {
        const isSlow = a.t > secOf(s.subj, q.t) * 1.25;
        g.marks.push(isSlow ? '△' : '✓');
        if (isSlow) g.slowN++;
      } else {
        g.marks.push('✗');
        const ks = kindState(s.subj, id);
        if (ks.slip) g.slipN++;
        else if (q.sub && g.gapSubs.indexOf(q.sub) < 0) g.gapSubs.push(q.sub);
      }
    });
    const tRows = Object.values(byT).map(function (g) {
      const dm = ((s.m1 && s.m1[g.tid] || mastery(s.subj, g.tid)) - (s.m0 && s.m0[g.tid] || mastery(s.subj, g.tid))) * 100;
      let diagText = '', cls = '';
      if (g.gapSubs.length) { diagText = '漏洞：' + g.gapSubs.slice(0, 2).join('/'); cls = 'hot'; }
      else if (g.slipN) { diagText = '手滑 ' + g.slipN + ' 题'; }
      else if (g.slowN) { diagText = '超时 ' + g.slowN + ' 题'; cls = 'hot'; }
      else { diagText = (dm >= 0.5 ? '掌握 +' + Math.round(dm) + '%' : '稳固'); cls = 'up'; }
      return `<div class="sum-tr">
        <span class="tn">${esc(g.name)}</span>
        <span class="tdots">${g.marks.join(' ')}</span>
        <span class="tdiag ${cls}">${esc(diagText)}</span>
      </div>`;
    }).join('');

    // 为本组错题自动匹配可加练的同构模拟例题
    const followMocks = [], seenM = new Set(s.ids);
    wrongs.forEach(function (wid) {
      const wq = d.byId[wid];
      if (!wq) return;
      const lk = getLinkedCases(d, s.subj, wq);
      lk.mocks.concat(lk.reals).forEach(function (m) {
        if (followMocks.length < 10 && !seenM.has(m.id)) { seenM.add(m.id); followMocks.push(m.id); }
      });
    });

    const dsDiag = (s.subj === 'math' && wrongs.some(wid => (d.byId[wid] || {}).kind === 'cond')) ? dsDiagnosis() : '';
    const slowN = Object.values(byT).reduce((acc, g) => acc + g.slowN, 0);
    let coachSummary = '';
    if (answered.length) {
      if (!wrongs.length && !slowN) {
        coachSummary = `全对且节奏极佳（均时 ${avgSec}s）！这几类母型已在射程内，下组引擎会自动拔高一点难度。`;
      } else if (!wrongs.length) {
        coachSummary = `思路全部在线，但有 ${slowN} 题超时 —— 你不是不会，只是考场还没切到特值/画图秒杀节奏。`;
      } else {
        const gapCnt = {};
        wrongs.forEach(wid => {
          const wq = d.byId[wid];
          if (!wq) return;
          const nm = wq.sub || topicName(s.subj, wq.t).split(' · ')[0];
          gapCnt[nm] = (gapCnt[nm] || 0) + 1;
        });
        const topGapName = Object.keys(gapCnt).sort((a, b) => gapCnt[b] - gapCnt[a])[0] || '重点母型';
        coachSummary = `本组卡点集中在「${topGapName}」（${wrongs.length} 题失分）；趁记忆滚烫，点下方「调用同型例题加练」把这招彻底锁死。`;
      }
    }

    html(`<section class="home">
      <div class="big">${s.mode === 'paper' ? `<span class="num">${ok * pts}</span><span class="of">/ ${n * pts}</span>`
        : scouting ? `<span class="num">${ok}</span><span class="of">/ ${n}</span>`
        : `<span class="num">${fmt(s.est1)}</span><span class="of">${Math.abs(delta) >= 0.05 ? (delta > 0 ? '+' : '') + fmt(delta) : ''}</span>`}</div>
      <div class="cap">${s.mode === 'paper' ? '得分 · 对 ' + ok + '/' + n : '对 ' + ok + '/' + n} · 均时 ${avgSec}s${s.ids.some(id => (s.ans[id] || {}).skip) ? ' · 未答 ' + s.ids.filter(id => (s.ans[id] || {}).skip).length : ''}</div>
      <div class="sum-wrap">
        ${coachSummary ? `<div class="coach-sum">${esc(coachSummary)}</div>` : ''}
        <div class="sum-qstrip">${s.ids.map((id, k) => {
          const a = s.ans[id] || {}, q = d.byId[id];
          const slow = a.ok && q && a.t > secOf(s.subj, q.t) * 1.25;
          return `<span class="sum-qdot ${a.ok ? 'ok' : a.skip ? '' : 'bad'}${slow ? ' slow' : ''}" data-rv="${k}" title="点击回看第 ${k + 1} 题">${k + 1}</span>`;
        }).join('')}</div>
        <div class="sum-topics">${tRows}</div>
        ${dsDiag ? `<div class="ds-diag">${esc(dsDiag)}</div>` : ''}
        ${(() => {
          const g0 = Object.values(byT).find(g => g.gapSubs.length);
          const tip0 = g0 ? subTip(s.subj, g0.tid, g0.gapSubs[0]) : '';
          return tip0 ? `<div class="sum-note">💡 <b>${esc(g0.gapSubs[0])}破题铁律</b>：${esc(tip0)}</div>` : '';
        })()}
      </div>
      <button class="go" id="again">${s.mode === 'paper' ? '返回套卷' : '继续下一组'}</button>
      <div class="mode-pills">
        <a href="#" id="rv">逐题回看</a>
        ${wrongs.length && followMocks.length ? `<a href="#" id="drillCases" class="hot">调用同型例题加练 (${followMocks.length})</a>` : ''}
        ${wrongs.length ? `<a href="#" id="redoW">重做错题 (${wrongs.length})</a>` : ''}
        <a href="#" id="pr">A4 打印本组</a>
      </div>
    </section>`);

    $('#again').onclick = () => { if (s.mode === 'paper') location.replace('#/bank'); else startTrain(s.subj); };
    $('#pr').onclick = ev => { ev.preventDefault(); printAsk(s.subj, s.ids, s.title, false); };
    const rw = $('#redoW');
    if (rw) rw.onclick = ev => { ev.preventDefault(); startSession({ mode: 'redo', subj: s.subj, ids: wrongs.slice(), title: '重做本组错题' }); };
    const dc = $('#drillCases');
    if (dc) dc.onclick = ev => {
      ev.preventDefault();
      startSession({ mode: 'list', subj: s.subj, ids: followMocks, title: '本组错题 · 同源例题强化' });
    };
    const review = k => {
      startSession({ mode: 'review', subj: s.subj, ids: s.ids, title: '回看 · ' + s.title, done: true });
      S.cur.ans = s.ans; S.cur.i = k; S.cur.boss = s.boss; save(); viewSession();
    };
    $('#rv').onclick = ev => { ev.preventDefault(); review(Math.max(0, s.ids.findIndex(id => !(s.ans[id] || {}).ok))); };
    app.querySelectorAll('[data-rv]').forEach(el => el.onclick = () => review(+el.dataset.rv));
  });
}

/* ───────────── 题库与出题规律雷达 (#/bank) ───────────── */
function viewBank() {
  const subj = S.subj;
  const ts = topicsOf(subj);
  const tab = ['radar', 'topics', 'papers', 'search'].indexOf(S.bankTab) >= 0 ? S.bankTab : 'radar';

  html(`<section class="slim bank-h">${subjSwitch('bank')}
    <div class="seg sm2">${[['radar', '出题规律'], ['topics', '考点母题'], ['papers', '真题套卷'], ['search', '搜题']].map(x =>
      `<button class="${tab === x[0] ? 'on' : ''}" data-tab="${x[0]}">${x[1]}</button>`).join('')}</div>
  </section>
  <div id="bankBody"><p class="dim sm">正在统计历年真题命题规律…</p></div>`);

  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.bankTab = b.dataset.tab; save(); viewBank(); });

  loadData(subj).then(function (d) {
    const box = $('#bankBody');
    if (!box) return;

    if (tab === 'radar') {
      // 1. 按提分性价比 ROI 与考频排名的三大战略梯队
      const ranked = ts.slice().sort((a, b) => b.w - a.w);
      const roiTop = shortestPath(subj);
      // 2. 统计全科真题答案分布(以及数学条件充分性 A-E 真实规律)
      const totalAns = { A: 0, B: 0, C: 0, D: 0, E: 0 }, condAns = { A: 0, B: 0, C: 0, D: 0, E: 0 };
      let totalReal = 0, totalCond = 0, totalMock = 0;
      d.qs.forEach(function (q) {
        if (q.skip) return;
        if (q.real) {
          totalReal++;
          if (q.ans && totalAns[q.ans] !== undefined) totalAns[q.ans]++;
          if (q.kind === 'cond') { totalCond++; if (q.ans && condAns[q.ans] !== undefined) condAns[q.ans]++; }
        } else totalMock++;
      });
      // 3. 统计全科高频二级母型 Top 8
      const topSubs = Object.values(d.subLaws).sort((a, b) => b.realN - a.realN).slice(0, 8);
      const distSrc = subj === 'math' && totalCond ? condAns : totalAns;
      const distDenom = Math.max(1, subj === 'math' && totalCond ? totalCond : totalReal);
      const optLetters = subj === 'gk' ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C', 'D', 'E'];

      box.innerHTML = `<div class="radar-grid">
        <div class="radar-card">
          <div class="radar-h"><b>🎯 最短时间拿高分 · 优先攻克处方</b><span>按「分值×提分效率」实时计算</span></div>
          ${roiTop.map((t, idx) => {
            const L = d.laws[t.id] || { realN: 0, mockN: 0 };
            const topSub = Object.values(L.subs || {}).sort((a, b) => b.realN - a.realN)[0];
            const tip = subTip(subj, t.id, topSub && topSub.name);
            return `<div class="tier-row">
              <span class="tier-badge t1">TOP ${idx + 1}</span>
              <div class="tier-main">
                <div class="tm-top"><span class="tm-name">${esc(t.name)}</span><span class="mono hot">可提 +${fmt(leak(subj, t))} 分</span></div>
                <div class="tm-sub">年均考 ${t.w} 题 · 掌握 ${Math.round(mastery(subj, t.id) * 100)}% · 头号母型：${esc(topSub ? topSub.name : '核心真题')}（真题 ${L.realN} + 例题 ${L.mockN}）</div>
                ${tip ? `<div class="tm-sub" style="color:var(--soft)">💡 破题规律：${esc(tip)}</div>` : ''}
              </div>
              <a href="#/t/${subj}/${t.id}" class="tier-go">攻克</a>
            </div>`;
          }).join('')}
        </div>

        <div class="radar-card">
          <div class="radar-h"><b>🔥 历年真题高频二级母型 TOP 8</b><span>真题 ${totalReal} 道 · 配套例题 ${totalMock} 道</span></div>
          ${topSubs.map((s, idx) => {
            const tip = subTip(subj, s.tid, s.name);
            return `<div class="tier-row">
            <span class="tier-badge ${idx < 3 ? 't1' : 't2'}">#${idx + 1}</span>
            <div class="tier-main">
              <div class="tm-top"><span class="tm-name">${esc(s.name)}</span><span class="mono dim">真题考过 ${s.realN} 次</span></div>
              <div class="tm-sub">${esc(topicName(subj, s.tid).split(' · ')[0])} · 配套例题 ${s.mockN} 道${s.years.length ? ' · 近考 ' + s.years.slice(0, 3).join('/') + '年' : ''}</div>
              ${tip ? `<div class="tm-sub" style="color:var(--soft)">💡 破题规律：${esc(tip)}</div>` : ''}
            </div>
            <a href="#" class="tier-go" data-subdrill="${s.tid}|${esc(s.name)}">刷此型</a>
          </div>`;
          }).join('')}
        </div>

        <div class="radar-card">
          <div class="radar-h"><b>📊 ${subj === 'math' ? '条件充分性判断 (A–E) 真实分布规律' : '历年真题正确选项分布规律'}</b><span>样本：${distDenom} 道真题</span></div>
          <div class="opt-bars" style="grid-template-columns:repeat(${optLetters.length},1fr)">
            ${optLetters.map(L => {
              const cnt = distSrc[L] || 0, pct = Math.round(cnt / distDenom * 100);
              const desc = subj === 'math' ? { A: '(1)充分', B: '(2)充分', C: '联合充分', D: '都充分', E: '都不充分' }[L] : '选项 ' + L;
              return `<div class="opt-col"><b>${L}</b><span>${pct}%</span><small>${desc}</small></div>`;
            }).join('')}
          </div>
          <div class="tm-sub" style="margin-top:8px;color:var(--soft)">
            ${subj === 'math' ? '规律总结：条充题 C（联合充分）与 D（各自充分）合计占 ' + Math.round(((condAns.C || 0) + (condAns.D || 0)) / distDenom * 100) + '%；遇到两条件结构对称优先验 D，参数互补（如一给斜率一给截距）优先验 C。'
              : '规律总结：历年真题选项整体均衡，考场遇到卡壳题优先结合二级母型排除干扰项。'}
          </div>
        </div>

        <div class="radar-card">
          <div class="radar-h"><b>📈 各考点考频权重与近年风向</b><span>按每套真卷题量排序</span></div>
          ${ranked.map((t, i) => {
            const L = d.laws[t.id] || { recentN: 0, earlyN: 0, realN: 0, mockN: 0 };
            const trend = L.recentN / 4 > (L.earlyN / 6) * 1.18 ? '↑ 近年升温' : L.recentN / 4 < (L.earlyN / 6) * 0.8 ? '↓ 考频回落' : '★ 稳定必考';
            return `<div class="tier-row">
              <span class="tier-badge ${i < 5 ? 't1' : ''}">${i < 5 ? '必拿粮仓' : i < 10 ? '提分腰部' : '保底防线'}</span>
              <div class="tier-main">
                <div class="tm-top"><span class="tm-name">${esc(t.name)}</span><span class="mono">${t.w} 题/卷 · ${esc(trend)}</span></div>
                <div class="tm-sub">真题 ${L.realN} 道 · 模拟例题 ${L.mockN} 道 · 当前掌握 ${Math.round(mastery(subj, t.id) * 100)}%</div>
              </div>
              <a href="#/t/${subj}/${t.id}" class="tier-go">详情</a>
            </div>`;
          }).join('')}
        </div>
      </div>`;

      box.querySelectorAll('[data-subdrill]').forEach(a => a.onclick = function (ev) {
        ev.preventDefault();
        const parts = a.dataset.subdrill.split('|');
        startDyn(subj, { mode: 'topic', tid: parts[0], sub: parts[1], title: parts[1] });
      });
      return;
    }

    if (tab === 'topics') {
      box.innerHTML = `<section class="ledger">${ts.slice().sort((a, b) => topicROI(subj, b) - topicROI(subj, a)).map(t => {
        const st = stage(subj, t.id), sr = slowRate(subj, t.id);
        return `<a class="lr${st.k === 1 ? ' weak' : ''}" href="#/t/${subj}/${t.id}">
          <span class="nm">${esc(t.name)}${sr > 0.3 ? '<small class="slow-tag">慢</small>' : `<small>${t.w}题/卷</small>`}</span>
          <span>${bar(mastery(subj, t.id), st.k)}</span>
          <span class="mono lk">-${fmt(leak(subj, t))}分</span>
        </a>`;
      }).join('')}</section>`;
      return;
    }

    if (tab === 'papers') {
      box.innerHTML = `<section class="papers">${META[subj].papers.map(p => {
        const r = S.papers[p.id];
        return `<div class="paper"><b>${esc(p.name)}</b><span class="mono dim">${r ? '最高 ' + r.best + '/' + p.n * SUBJ[subj].pts : p.n + ' 题 · ' + p.min + ' 分钟'}</span>
          <span class="acts"><a href="#" data-start="${p.id}">限时做</a><a href="#" data-print="${p.id}">打印</a></span></div>`;
      }).join('')}</section>`;
      box.querySelectorAll('[data-start]').forEach(b => b.onclick = ev => { ev.preventDefault(); startPaper(subj, b.dataset.start); });
      box.querySelectorAll('[data-print]').forEach(b => b.onclick = function (ev) {
        ev.preventDefault();
        const p = d.papers.find(x => x.id === b.dataset.print);
        printAsk(subj, p.ids, p.name, false);
      });
      return;
    }

    // tab === 'search'
    box.innerHTML = `<input id="bkQ" class="dlg-in bk-sin" type="search" placeholder="搜${SUBJ[subj].name}母题类型、题干、年份…" value="${esc(S.bankQ || '')}">
      <div class="seg bk-seg" id="bkFlt"></div>
      <div class="bk-sbar" id="bkSbar"></div>
      <section class="papers"><ul class="qlist in-card" id="bkRes"></ul></section>`;
    const inp = $('#bkQ'), fltBox = $('#bkFlt'), barBox = $('#bkSbar'), resBox = $('#bkRes');
    let flt = ['all', 'real', 'mock', 'undone', 'wrong'].indexOf(S.bankFlt) >= 0 ? S.bankFlt : 'all';
    const drawSearch = function () {
      const kw = (inp.value || '').trim().toLowerCase();
      S.bankQ = inp.value; S.bankFlt = flt;
      const kws = kw.split(/\s+/).filter(Boolean);
      const hits = d.qs.filter(function (q) {
        if (q.skip) return false;
        if (flt === 'real' && !q.real) return false;
        if (flt === 'mock' && q.real) return false;
        if (flt === 'wrong' && !(S.cards[q.id] && isWrongC(S.cards[q.id]))) return false;
        if (flt === 'undone' && S.cards[q.id]) return false;
        if (!kws.length) return true;
        const txt = (q.src + ' ' + (q.sub || '') + ' ' + topicName(subj, q.t) + ' ' + (q.tag || '') + ' ' + q.stem + ' ' + (q.c1 || '') + ' ' + (q.c2 || '') + ' ' + (q.opts || []).join(' ')).replace(/<[^>]+>/g, ' ').toLowerCase();
        return kws.every(k => txt.indexOf(k) >= 0);
      });
      const flts = [['all', '全部'], ['real', '真题母题'], ['mock', '模拟例题'], ['undone', '未做'], ['wrong', '错题']];
      fltBox.innerHTML = flts.map(x => `<button class="${flt === x[0] ? 'on' : ''}" data-bf="${x[0]}">${x[1]}</button>`).join('');
      fltBox.querySelectorAll('[data-bf]').forEach(b => b.onclick = () => { flt = b.dataset.bf; drawSearch(); });
      barBox.innerHTML = `<span>共 ${hits.length} 题${hits.length > 60 ? ' · 显示前 60' : ''}</span>
        ${hits.length ? `<span class="acts"><a href="#" id="bkGoHit" class="hot">连刷前 ${Math.min(15, hits.length)} 题</a><a href="#" id="bkPrHit">打印</a></span>` : ''}`;
      const goBtn = $('#bkGoHit'), prBtn = $('#bkPrHit');
      if (goBtn) goBtn.onclick = ev => { ev.preventDefault(); startSession({ mode: 'list', subj: subj, ids: hits.slice(0, 15).map(q => q.id), title: (kw || '筛选') + ' · 专练' }); };
      if (prBtn) prBtn.onclick = ev => { ev.preventDefault(); printAsk(subj, hits.slice(0, 40).map(q => q.id), SUBJ[subj].name + ' · ' + (kw || '精选题组'), false); };
      const slice = hits.slice(0, 60);
      resBox.innerHTML = slice.length ? slice.map(function (q) {
        const c = S.cards[q.id];
        const stemTxt = plainText(q.stem).slice(0, 40);
        return `<li><a href="#" data-qgo="${q.id}"><i class="dot ${c ? (c.p === q.ans ? 'y' : 'n') : ''}"></i><span>${esc(q.src)} · ${esc(stemTxt)}</span><em>${esc(q.sub || '')}</em></a></li>`;
      }).join('') : '<li class="row-i off"><span>没有符合条件的题目</span></li>';
      resBox.querySelectorAll('[data-qgo]').forEach(el => el.onclick = function (ev) {
        ev.preventDefault();
        const allIds = slice.map(q => q.id), idx = allIds.indexOf(el.dataset.qgo);
        startSession({ mode: 'list', subj: subj, ids: allIds.slice(Math.max(0, idx), Math.max(0, idx) + 20), title: kw ? '搜题 · ' + kw : '题库练习' });
      });
    };
    inp.oninput = drawSearch;
    drawSearch();
  });
}

function startPaper(subj, pid) {
  loadData(subj).then(function (d) {
    const p = d.papers.find(x => x.id === pid);
    startSession({ mode: 'paper', subj: subj, ids: p.ids, pid: pid, title: p.name, dl: Date.now() + p.min * 60000 });
  });
}
function nextLabel(cur) {
  const last = pageRange(cur, DATA[cur.subj], cur.i)[1] === cur.ids.length - 1 && !(cur.dyn && (cur.ids.length < cur.n || cur.pendVar || cur.injectId));
  if (!last) return '下一题';
  if (cur.mode !== 'paper' || cur.done) return '完成';
  const left = cur.ids.filter(x => !cur.ans[x]).length;
  return left ? '去第 ' + (cur.ids.findIndex(x => !cur.ans[x]) + 1) + ' 题(未答 ' + left + ')' : '交卷';
}
function askSubmit() {
  const cur = S.cur, left = cur.ids.filter(x => !cur.ans[x]);
  const msg = left.length ? '还有 ' + left.length + ' 题没答。\n没答的按 0 分算,但不算「不会」:不扣能力分,也不进错题。\n确定交卷?' : '确定交卷?';
  ask(msg, { ok: '交卷', cancel: left.length ? '回去作答' : '取消' }).then(function (y) {
    if (y) { submitPaper(); return; }
    if (left.length && S.cur === cur) { cur.i = cur.ids.indexOf(left[0]); cur.qt = 0; save(); viewSession(); }
  });
}
function submitPaper() {
  const cur = S.cur, d = DATA[cur.subj];
  if (!cur || cur.done) return;
  cur.ids.forEach(function (id) {
    const a = cur.ans[id], q = d.byId[id];
    if (!a) { cur.ans[id] = { p: '', ok: false, t: 0, skip: 1 }; return; }
    a.ok = record(cur.subj, q, a.p, a.t).ok;
  });
  cur.done = true;
  const score = cur.ids.filter(id => cur.ans[id].ok).length * SUBJ[cur.subj].pts;
  const r = S.papers[cur.pid] || { best: 0, n: 0 };
  S.papers[cur.pid] = { best: Math.max(r.best, score), n: r.n + 1, last: score, at: Date.now() };
  finish();
}

/* ───────────── 一页式账本与数据中心 (#/me) ───────────── */
function viewMe() {
  const subj = S.subj, cf = SUBJ[subj];
  const wrong = wrongIds(subj, []);
  const slows = slowIds(subj);
  const slips = slipIds(subj);
  const done = Object.keys(S.cards).filter(id => S.cards[id].s === subj).length;
  const fav = favIds(subj);
  const wTab = ['gap', 'slow', 'slip', 'fav'].indexOf(S.meTab) >= 0 ? S.meTab : 'gap';
  const activeList = wTab === 'gap' ? wrong : wTab === 'slow' ? slows : wTab === 'slip' ? slips : fav;
  const dsDiag = subj === 'math' ? dsDiagnosis() : '';

  // 近 14 天刷题柱状图
  const now = Date.now(), dayBars = [];
  let sum14 = 0, maxD = Math.max(10, S.goal || 20);
  const counts = [];
  for (let k = 13; k >= 0; k--) {
    const cnt = S.days[dayKey(now - k * DAY)] || 0;
    counts.push({ cnt: cnt, today: k === 0 });
    sum14 += cnt;
    if (cnt > maxD) maxD = cnt;
  }
  counts.forEach(x => {
    const h = x.cnt ? Math.max(10, Math.round(x.cnt / maxD * 100)) : 4;
    dayBars.push(`<i class="${x.today ? 'today' : x.cnt ? 'hit' : ''}" style="height:${h}%" title="${x.cnt} 题"></i>`);
  });

  const row = (id, label, val, cls) => `<a href="#" class="row-i${cls ? ' ' + cls : ''}" id="${id}"><span>${label}</span><span class="v">${val || ''}</span></a>`;

  html(`<section class="slim">${subjSwitch('me')}</section>
  <section class="stats-grid">
    <div><b>${fmt(est(subj))}</b><span>预估分（目标 ${S.target[subj]}）</span></div>
    <div><b>${done}</b><span>本科学过题数</span></div>
    <div><b class="${wrong.length ? 'hot' : ''}">${wrong.length}</b><span>真漏洞（错题本）</span></div>
    <div><b>${slips.length}</b><span>手滑失误（3天复查）</span></div>
  </section>
  ${dsDiag ? `<div class="ds-diag">${esc(dsDiag)}</div>` : ''}

  <section class="days-card">
    <div class="days-head"><span>近 14 天刷题节奏</span><span class="mono">累计 ${sum14} 题 · 今日 ${S.days[dayKey()] || 0} 题</span></div>
    <div class="days">${dayBars.join('')}</div>
  </section>

  <div class="grp-h">
    <span>错题与收藏管理</span>
    ${activeList.length ? `<span><a href="#" id="actDrill" class="hot">连做 ${Math.min(gN(), activeList.length)} 题</a> · <a href="#" id="actPrint">打印</a></span>` : ''}
  </div>
  <div class="seg bk-seg">
    <button class="${wTab === 'gap' ? 'on' : ''}" data-mt="gap">真漏洞 (${wrong.length})</button>
    <button class="${wTab === 'slow' ? 'on' : ''}" data-mt="slow">超时提速 (${slows.length})</button>
    <button class="${wTab === 'slip' ? 'on' : ''}" data-mt="slip">手滑失误 (${slips.length})</button>
    <button class="${wTab === 'fav' ? 'on' : ''}" data-mt="fav">收藏 (${fav.length})</button>
  </div>
  <div class="grp" id="meQBox"><div class="row-i off"><span>加载题目详情…</span></div></div>

  <div class="grp-h"><span>显示与备考偏好</span></div>
  <div class="grp">
    ${row('styleRow', '界面风格', styleName(), 'chev')}
    ${row('fontRow', '题面字体', prefLabel(FONTS, curPref('next.font', FONTS, 'sans')), 'chev')}
    ${row('sizeRow', '阅读字号', prefLabel(SIZES, curPref('next.size', SIZES, 'md')), 'chev')}
    ${row('sprint', '10 天冲刺模式', S.sprint ? '已开启 · 真题母题优先/次日回炉' : '关闭', 'chev')}
    <label class="row-i"><span>数学目标分</span><span class="v"><input type="number" inputmode="numeric" id="tm" min="20" max="75" value="${S.target.math}"> / 75</span></label>
    <label class="row-i"><span>逻辑目标分</span><span class="v"><input type="number" inputmode="numeric" id="tl" min="20" max="60" value="${S.target.logic}"> / 60</span></label>
    <label class="row-i"><span>公考目标分</span><span class="v"><input type="number" inputmode="numeric" id="tg" min="30" max="135" value="${S.target.gk}"> / 135</span></label>
  </div>

  <div class="grp-h"><span>备份与恢复（兼容 Ultimate 备份文件）</span></div>
  <div class="grp">${row('ex', '导出备份 (.json)', S.lastBackup ? ago(S.lastBackup) : '从未', 'chev')}${row('im', '从备份文件恢复', '', 'chev')}</div>
  <div class="grp-h"><span>本机自动快照（保留最近 7 天）</span></div>
  <div class="grp" id="snaps"><div class="row-i off"><span>读取中…</span></div></div>
  <div class="grp danger-g">${row('rs', '清空全部记录', '', 'danger')}</div>`);

  app.querySelectorAll('a.row-i').forEach(a => a.addEventListener('click', ev => ev.preventDefault()));
  app.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { S.meTab = b.dataset.mt; save(); viewMe(); });

  const num = (el, f) => { el.onchange = () => { const v = Math.round(+el.value); if (v > 0) { f(v); save(); toast('已保存目标分'); } }; };
  num($('#tm'), v => { S.target.math = Math.min(75, v); });
  num($('#tl'), v => { S.target.logic = Math.min(60, v); });
  num($('#tg'), v => { S.target.gk = Math.min(135, v); });
  $('#styleRow').onclick = () => { cycleStyle(); viewMe(); };
  $('#fontRow').onclick = () => { cycleFont(); viewMe(); };
  $('#sizeRow').onclick = () => { cycleSize(); viewMe(); };
  $('#sprint').onclick = () => { S.sprint = !S.sprint; save(); viewMe(); toast(S.sprint ? '已开启 10 天冲刺' : '已切回常规节奏'); };

  const ad = $('#actDrill'), ap = $('#actPrint');
  if (ad) ad.onclick = ev => {
    ev.preventDefault();
    loadData(subj).then(function (d) {
      if (wTab === 'gap') {
        // 真漏洞攻坚:自动配对同型模拟例题
        const ids = [], used = new Set(), tags = {};
        activeList.forEach(function (wid) {
          if (ids.length >= gN() || used.has(wid) || !d.byId[wid]) return;
          used.add(wid); pushQ({ ids: ids }, d, d.byId[wid]); tags[wid] = '原错母题';
          if (ids.length < gN()) {
            const lk = getLinkedCases(d, subj, d.byId[wid]);
            const m = lk.mocks.find(x => !used.has(x.id));
            if (m) { used.add(m.id); pushQ({ ids: ids }, d, m); tags[m.id] = '同型例题'; }
          }
        });
        startSession({ mode: 'redo', subj: subj, title: '错题+例题攻坚', ids: ids, tags: tags });
      } else if (wTab === 'slow') {
        startSession({ mode: 'speed', subj: subj, title: '限时提速特训', ids: activeList.slice(0, gN()) });
      } else {
        startSession({ mode: 'list', subj: subj, title: wTab === 'slip' ? '手滑题快速复查' : '收藏专练', ids: activeList.slice(0, gN()) });
      }
    });
  };
  if (ap) ap.onclick = ev => {
    ev.preventDefault();
    const label = wTab === 'gap' ? '错题本' : wTab === 'slow' ? '超时提速' : wTab === 'slip' ? '手滑复查' : '收藏';
    loadData(subj).then(() => printAsk(subj, activeList.slice(0, 50), SUBJ[subj].name + label, false));
  };

  loadData(subj).then(function (d) {
    const qBox = $('#meQBox');
    if (!qBox) return;
    const slice = activeList.slice(0, 40);
    qBox.innerHTML = slice.length ? `<div class="wlist">${slice.map(function (id) {
      const q = d.byId[id], c = S.cards[id];
      if (!q) return '';
      const txt = plainText(q.stem).slice(0, 44);
      const meta = wTab === 'slow'
        ? `${esc(q.src)} · 上次用时 ${c && c.lastSec ? mmss(c.lastSec) : '--'} / 标准 ${mmss(secOf(subj, q.t))}`
        : `${esc(q.src)} · ${esc(q.sub || '')}${c && c.w ? ' · 错 ' + c.w + ' 次' : ''}`;
      return `<div class="wrow" data-id="${id}">
        <div class="wt" data-open="${id}">
          <span class="dim">${meta}</span>
          <span>${esc(txt)}</span>
        </div>
        ${(wTab === 'gap' || wTab === 'slip') ? `<a href="#" data-flip="${id}" title="在真漏洞与手滑失误之间切换">${wTab === 'gap' ? '改手滑' : '改漏洞'}</a>` : ''}
        <a href="#" class="wdel" data-del="${id}">移出</a>
      </div>`;
    }).join('')}</div>` : `<div class="row-i off"><span>${wTab === 'gap' ? '暂无待攻克真漏洞' : wTab === 'slow' ? '暂无超时题目，做题节奏很稳' : wTab === 'slip' ? '暂无手滑失误记录' : '暂无收藏题目'}</span></div>`;

    qBox.querySelectorAll('[data-open]').forEach(el => el.onclick = function () {
      const k = activeList.indexOf(el.dataset.open);
      if (wTab === 'slow') {
        startSession({ mode: 'speed', subj: subj, ids: activeList.slice(k, k + 25), title: '限时提速特训' });
      } else {
        startSession({ mode: 'redo', subj: subj, ids: activeList.slice(k, k + 25), title: wTab === 'gap' ? '错题重做' : wTab === 'slip' ? '手滑复查' : '收藏' });
      }
    });
    qBox.querySelectorAll('[data-flip]').forEach(a => a.onclick = function (ev) {
      ev.preventDefault();
      const nk = toggleKind(subj, a.dataset.flip);
      toast(nk === 'slip' ? '已转为「手滑失误」' : '已转为「真漏洞」');
      viewMe();
    });
    qBox.querySelectorAll('[data-del]').forEach(a => a.onclick = function (ev) {
      ev.preventDefault();
      const id = a.dataset.del;
      if (wTab === 'fav') toggleFav(id, subj);
      else if (wTab === 'slow') { if (S.cards[id]) { S.cards[id].slow = 0; save(); } }
      else removeWrong(id);
      viewMe();
    });
  });

  $('#ex').onclick = exportBackup;
  $('#im').onclick = importBackup;
  fillSnaps();
  $('#rs').onclick = () => ask('清空全部做题记录?不可恢复(建议先导出备份)。', { ok: '清空', danger: true }).then(y => { if (y) { S = fresh(); save(); route(); } });
}

/* ───────────── 备份与快照(100% 兼容 Ultimate备份_*.json) ───────────── */
const BK_DIR = 'Ultimate 备份';
function ago(t) { const d = Math.floor((Date.now() - t) / DAY); return d <= 0 ? '今天' : d === 1 ? '昨天' : d + ' 天前'; }
function bkName() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `Ultimate备份_${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}.json`;
}
function idb() {
  return idb.p = idb.p || new Promise(function (ok, no) {
    const r = indexedDB.open('ultimate', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
}
const kvDo = (mode, f) => idb().then(db => new Promise(ok => {
  const t = db.transaction('kv', mode), q = f(t.objectStore('kv'));
  t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => ok(undefined);
}));
const kvGet = k => kvDo('readonly', st => st.get(k));
const kvSet = (k, v) => kvDo('readwrite', st => st.put(v, k));
const kvDel = k => kvDo('readwrite', st => st.delete(k));

async function bkFolder(askUser) {
  let root = await kvGet('bkRoot');
  if (root) {
    let perm = await root.queryPermission({ mode: 'readwrite' });
    if (perm !== 'granted') perm = await root.requestPermission({ mode: 'readwrite' });
    if (perm !== 'granted') root = null;
  }
  if (!root) {
    if (!askUser) return null;
    toast('选一个存放备份的目录，将自动建立「' + BK_DIR + '」');
    root = await window.showDirectoryPicker({ id: 'ultimate-backup', mode: 'readwrite', startIn: 'documents' });
    await kvSet('bkRoot', root);
  }
  return root.name === BK_DIR ? root : root.getDirectoryHandle(BK_DIR, { create: true });
}
async function exportBackup(ev) {
  if (ev) ev.preventDefault();
  const name = bkName(), json = JSON.stringify({ app: 'ultimate', at: new Date().toISOString(), S: S, OR: load('ult.or.v1', null), WR: load('gzb.wr.v1', null) });
  const done = msg => { S.lastBackup = Date.now(); save(); if (msg) toast(msg); if (location.hash === '#/me') viewMe(); };
  try {
    if (window.showDirectoryPicker) {
      const dir = await bkFolder(true);
      const w = await (await dir.getFileHandle(name, { create: true })).createWritable();
      await w.write(json); await w.close();
      return done('已存到「' + BK_DIR + '」:' + name);
    }
    const file = new File([json], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return done(); }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  a.download = name; a.click();
  done('已下载:' + name);
}
async function importBackup(ev) {
  if (ev) ev.preventDefault();
  try {
    if (window.showDirectoryPicker) {
      const dir = await bkFolder(true);
      let best = null;
      for await (const [n, h] of dir.entries()) if (h.kind === 'file' && /^Ultimate备份_.*\.json$/.test(n) && (!best || n > best.n)) best = { n: n, h: h };
      if (!best) { toast('「' + BK_DIR + '」里还没有备份'); return; }
      return applyBackup(await (await best.h.getFile()).text(), best.n);
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = () => inp.files[0] && inp.files[0].text().then(t => applyBackup(t, inp.files[0].name)).catch(() => toast('文件读取失败'));
  inp.click();
}
function restoreS(data) {
  S = Object.assign(fresh(), data);
  S.fav = S.fav || {};
  S.dsErr = Array.isArray(S.dsErr) ? S.dsErr : [];
  S.target = Object.assign({ math: SUBJ.math.tgt, logic: SUBJ.logic.tgt, gk: SUBJ.gk.tgt }, S.target);
  if (!data.elo) { S.elo = null; migrateElo(); }
  save(); route();
}
function applyBackup(text, name) {
  let d;
  try { d = JSON.parse(text); } catch (e) { toast('不是有效的备份文件'); return; }
  if (d.app !== 'ultimate' || !d.S) { toast('不是本站兼容的备份文件'); return; }
  const n = Object.keys(d.S.cards || {}).length;
  ask('用「' + name + '」恢复?\n备份时间 ' + new Date(d.at).toLocaleString('zh-CN') + '，共做过 ' + n + ' 题。\n当前记录将被覆盖。', { ok: '恢复' })
    .then(y => { if (y) { if (d.OR) store('ult.or.v1', d.OR); if (d.WR) store('gzb.wr.v1', d.WR); restoreS(d.S); toast('已成功恢复记录'); } });
}
async function autoSnap() {
  if (!window.indexedDB || !Object.keys(S.cards).length) return;
  try {
    const k = dayKey(), list = (await kvGet('snaps')) || [];
    await kvSet('snap:' + k, { at: Date.now(), n: Object.keys(S.cards).length, S: JSON.parse(JSON.stringify(Object.assign({}, S, { cur: null }))) });
    if (list.indexOf(k) < 0) list.unshift(k);
    for (const old of list.splice(7)) await kvDel('snap:' + old);
    await kvSet('snaps', list);
  } catch (e) { /* ignore */ }
}
async function fillSnaps() {
  const box = $('#snaps');
  if (!box) return;
  const list = window.indexedDB ? ((await kvGet('snaps')) || []) : [];
  const snaps = (await Promise.all(list.map(k => kvGet('snap:' + k).then(v => v && Object.assign({ k: k }, v))))).filter(Boolean);
  if (!$('#snaps')) return;
  box.innerHTML = snaps.length ? snaps.map(x => {
    const d = new Date(x.at);
    return `<a href="#" class="row-i chev" data-snap="${x.k}"><span>${d.getMonth() + 1} 月 ${d.getDate()} 日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</span><span class="v">${x.n} 题</span></a>`;
  }).join('') : '<div class="row-i off"><span>做完一组后自动生成每日快照</span></div>';
  box.querySelectorAll('[data-snap]').forEach(a => a.onclick = async function (ev) {
    ev.preventDefault();
    const x = await kvGet('snap:' + a.dataset.snap);
    if (x && await ask('恢复到 ' + new Date(x.at).toLocaleString('zh-CN') + ' 的记录(做过 ' + x.n + ' 题)?', { ok: '恢复' })) { restoreS(x.S); toast('已恢复'); }
  });
}

/* ───────────── A4 所见即所得分页打印 ───────────── */
const PAGE = { h: 1123, py: 60, px: 57, foot: 26 };
function printAsk(subj, ids, title, pickCount) {
  loadData(subj).then(function (d) {
    const o = { ans: 'key', space: subj === 'math' ? 'sm' : 'no', which: 'new', n: 20 };
    const opt = (k, v, t) => `<option value="${v}"${o[k] === v ? ' selected' : ''}>${t}</option>`;
    const pv = el('div', 'pv');
    pv.innerHTML = `<div class="pv-bar">
      <a href="#" class="pv-x">✕</a>
      ${pickCount ? `<select data-k="which">${opt('which', 'new', '没做过的')}${opt('which', 'wrong', '做错过的')}${opt('which', 'all', '全部')}</select>
        <select data-k="n"><option>10</option><option selected>20</option><option>30</option><option value="999">不限</option></select>` : ''}
      <select data-k="ans">${opt('ans', 'none', '不带答案')}${opt('ans', 'key', '附答案')}${opt('ans', 'sol', '附答案和解析')}</select>
      <select data-k="space">${opt('space', 'no', '不留空白')}${opt('space', 'sm', '留少量空白')}${opt('space', 'lg', '留大量空白')}</select>
      <span class="pv-n dim"></span>
      <button class="go sm" id="pgo">打印 / 存 PDF</button></div>
      <div class="pv-scroll"><div class="pv-pages"></div></div>`;
    document.body.classList.add('previewing');
    const close = layer(pv, () => { document.body.classList.remove('previewing'); window.removeEventListener('resize', fit); });
    const box = $('.pv-pages', pv);
    let list = ids, token = 0;
    const fit = () => { box.style.zoom = Math.min(1, ($('.pv-scroll', pv).clientWidth - 24) / 794); };
    const draw = function () {
      list = !pickCount ? ids : ids.filter(id => o.which === 'all' || (o.which === 'new' ? !S.cards[id] : S.cards[id] && isWrongC(S.cards[id]))).slice(0, +o.n);
      const my = ++token;
      if (!list.length) { box.innerHTML = '<section class="page"><p class="doc-empty">没有符合条件的题</p></section>'; $('.pv-n', pv).textContent = ''; return; }
      paginate(paperBlocks(d, subj, list, title, o)).then(function (pages) {
        if (my !== token) return;
        box.innerHTML = '';
        pages.forEach(p => box.append(p));
        $('.pv-n', pv).textContent = list.length + ' 题 · ' + pages.length + ' 页 A4';
      });
    };
    pv.querySelectorAll('select').forEach(sel => sel.onchange = () => { o[sel.dataset.k] = sel.value; draw(); });
    $('.pv-x', pv).onclick = ev => { ev.preventDefault(); close(); };
    $('#pgo', pv).onclick = () => { if (list.length) window.print(); };
    window.addEventListener('resize', fit);
    fit(); draw();
  });
}
function optCols(opts) {
  const w = Math.max(...opts.map(t => t.replace(/<[^>]+>/g, '').replace(/\$([^$]*)\$/g, (m, x) => 'x'.repeat(Math.ceil(x.replace(/\\[a-z]+|[{}^_]/g, '').length / 1.6))).length));
  return w <= 10 ? 'o5' : w <= 24 ? 'o2' : 'o1';
}
function paperBlocks(d, subj, ids, title, o) {
  const qs = ids.map(id => d.byId[id]).filter(Boolean), dt = new Date();
  const mins = Math.round(qs.reduce((a, q) => a + secOf(subj, q.t), 0) / 60 * 0.95);
  const head = `<header class="doc-h"><h1>${esc(title)}</h1>
      <div class="doc-m"><span>${SUBJ[subj].name} · ${qs.length} 题 · 建议 ${mins} 分钟 · ${dt.getFullYear()}.${dt.getMonth() + 1}.${dt.getDate()}</span>
      <span class="doc-f"><span>用时</span><span>得分</span></span></div></header>
    ${qs.some(q => q.kind === 'cond') ? `<div class="doc-r">条件充分性判断　A. (1) 充分,(2) 不充分　B. (2) 充分,(1) 不充分　C. 单独都不充分,联合充分　D. 单独都充分　E. 单独、联合都不充分</div>` : ''}`;
  const oneQ = (q, k, isSub) => `<div class="pq${isSub ? ' pq-sub' : ''} sp-${o.space}" data-id="${q.id}">
    <div class="pq-t"><b class="pq-n">${k + 1}.</b>${isSub && q.ask ? q.ask : q.stem}</div>
    ${!isSub && q.fig ? `<img class="pq-f" src="${q.fig}" alt="">` : ''}
    ${q.kind === 'cond' ? `<div class="pq-c"><p>(1) ${q.c1}</p><p>(2) ${q.c2}</p></div>`
      : `<ol class="pq-o ${optCols(q.opts)}">${q.opts.map((t, i) => `<li><b>${LET[i]}.</b> ${t}</li>`).join('')}</ol>`}</div>`;
  const body = [];
  for (let i = 0; i < qs.length;) {
    const q0 = qs[i];
    let j = i + 1;
    if (q0.grp && q0.ask) {
      while (j < qs.length && qs[j].grp === q0.grp && qs[j].ask) j++;
    }
    if (j - i > 1) {
      const shared = q0.stem.slice(0, q0.stem.length - q0.ask.length).replace(/(<br\s*\/?>)+$/i, '');
      const subs = [];
      for (let m = i; m < j; m++) subs.push(oneQ(qs[m], m, true));
      body.push(`<div class="pq-grp"><div class="pq-gh">第 <span class="pq-rng">${i + 1}–${j}</span> 题共用题干</div><div class="pq-gstem">${shared}</div>${subs.join('')}</div>`);
    } else {
      body.push(oneQ(q0, i, false));
    }
    i = j;
  }
  const ans = order => {
    const qq = order.map(id => d.byId[id]);
    return o.ans === 'none' ? [] : [`<h2 class="doc-ah">答案${o.ans === 'sol' ? '与解析' : ''}</h2>
    <div class="keys">${qq.map((q, k) => `<span><i>${k + 1}</i>${q.ans}</span>`).join('')}</div>`]
      .concat(o.ans !== 'sol' ? [] : qq.map((q, k) => `<div class="sol-i"><b>${k + 1}. ${q.ans}</b><span class="src">${esc(q.src)} · ${esc(q.sub || '')}</span><div>${q.sol || ''}</div></div>`));
  };
  return { head: head, body: body, ans: ans };
}
function paginate(bl) {
  const meas = el('div', 'page measure');
  document.body.append(meas);
  const mk = h => { const n = el('div', 'blk', h); meas.append(n); return n; };
  const ready = nodes => {
    typeset(meas);
    const imgs = [...meas.querySelectorAll('img')].filter(i => !i.complete);
    return Promise.all(imgs.map(i => new Promise(r => { i.onload = i.onerror = r; }))).then(() => nodes);
  };
  const avail = PAGE.h - PAGE.py * 2 - PAGE.foot, pages = [];
  let cur = null, used = 0;
  const newPage = () => { cur = []; pages.push(cur); used = 0; };
  const put = n => { if (cur.length && used + n.offsetHeight > avail) newPage(); cur.push(n); used += n.offsetHeight; };
  const head = mk(bl.head), body = bl.body.map(mk);
  return ready().then(function () {
    newPage(); put(head);
    const rest = body.slice();
    while (rest.length) {
      let i = 0;
      if (cur.length && used + rest[0].offsetHeight > avail) {
        const j = rest.slice(1, 5).findIndex(n => used + n.offsetHeight <= avail);
        i = j >= 0 ? j + 1 : 0;
      }
      put(rest.splice(i, 1)[0]);
    }
    const order = [];
    pages.forEach(pg => pg.forEach(n => {
      const qs = n.querySelectorAll('[data-id]');
      if (!qs.length) return;
      const startNo = order.length + 1;
      qs.forEach(q => { order.push(q.dataset.id); const pn = q.querySelector('.pq-n'); if (pn) pn.textContent = order.length + '.'; });
      const rng = n.querySelector('.pq-rng');
      if (rng) rng.textContent = startNo + '–' + order.length;
    }));
    const ans = bl.ans(order).map(mk);
    return ready().then(function () {
      if (ans.length) { newPage(); ans.forEach(put); }
      meas.remove();
      return pages.map(function (blks, i) {
        const pg = el('section', 'page'), inner = el('div', 'page-in');
        blks.forEach(b => inner.append(b));
        pg.append(inner, el('div', 'page-no', (i + 1) + ' / ' + pages.length));
        return pg;
      });
    });
  });
}

/* ───────────── 路由、键盘与手势 ───────────── */
document.addEventListener('visibilitychange', function () {
  const c = S.cur; if (!c || !c.qt) return;
  if (document.hidden) { if (!c.away) c.away = Date.now(); }
  else if (c.away && /^#\/s\b/.test(location.hash)) { c.qt += Date.now() - c.away; c.away = 0; }
  save();
});

function route() {
  clearInterval(tick);
  document.title = 'avanger';
  const h = location.hash.replace(/^#\/?/, '').split('/');
  const r = h[0] || 'home';
  const tab = r === 't' || r === 'papers' || r === 'bank' ? 'bank' : r === 'wrongs' || r === 'me' ? 'me' : 'home';
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === tab));
  if (r !== 's' && S.cur && S.cur.qt && !S.cur.away) { S.cur.away = Date.now(); save(); }
  document.body.classList.toggle('playing', r === 's');
  document.body.classList.toggle('reading', /^#\/writing\/./.test(location.hash));
  if (r === 't') viewTopic(h[1], h[2]);
  else if (r === 'bank' || r === 'papers') viewBank();
  else if (r === 'me' || r === 'wrongs') viewMe();
  else if (r === 's') viewSession();
  else if (r === 'sum') viewSum();
  else if (r === 'learn' || r === 'or') loadOR(() => { if (location.hash.indexOf('#/or') === 0 || location.hash.indexOf('#/learn') === 0) window.renderOR(h); });
  else if (r === 'writing') loadWriting(() => { if (location.hash.indexOf('#/writing') === 0) window.renderWriting(); });
  else viewHome();
}

document.addEventListener('click', function (ev) {
  const b = ev.target.closest('[data-subj]');
  if (!b) return;
  if (b.dataset.subj === 'or' || b.dataset.subj === 'wr') S.homeTab = b.dataset.subj;
  else { S.subj = b.dataset.subj; S.homeTab = ''; }
  save(); route();
});
document.addEventListener('keydown', function (ev) {
  if (!document.body.classList.contains('playing') || ev.metaKey || ev.ctrlKey || /INPUT|SELECT/.test(ev.target.tagName)) return;
  const k = ev.key.toUpperCase();
  const idx = LET.indexOf(k) >= 0 ? LET.indexOf(k) : '12345'.indexOf(k);
  if (idx >= 0) { const b = app.querySelectorAll('.opt')[idx]; if (b && !b.disabled) b.click(); }
  else if (ev.key === 'Enter' || ev.key === 'ArrowRight') { const n = $('#next'); if (n) n.click(); }
  else if (k === 'X') { const a = app.querySelector('[data-cpimg]'); if (a) a.click(); }
  else if (ev.key === 'ArrowLeft') { const p = $('#prev'); if (p && !p.disabled) p.click(); }
});

let sw = null;
app.addEventListener('touchstart', function (e) {
  if (!document.body.classList.contains('playing') || e.touches.length > 1 || window.matchMedia('(orientation: landscape) and (min-width: 700px)').matches) { sw = null; return; }
  const t = e.touches[0];
  sw = t.clientX < 24 || e.target.closest('.katex-display, table') ? null : { x: t.clientX, y: t.clientY, t: Date.now() };
}, { passive: true });
app.addEventListener('touchend', function (e) {
  if (!sw) return;
  const t = e.changedTouches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y, quick = Date.now() - sw.t < 600;
  sw = null;
  if (!quick || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
  const b = dx < 0 ? $('#next') : $('#prev');
  if (b && !b.disabled) b.click();
}, { passive: true });

let navCount = 0;
window.addEventListener('hashchange', () => { navCount++; layerMark = false; while (LAYERS.length) LAYERS[0].close(true); route(); });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
setTimeout(autoSnap, 1500);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', route); else route();

(function () {
  const vv = window.visualViewport, rs = document.documentElement.style;
  const onVV = function () {
    const h = vv ? vv.height : window.innerHeight, top = vv ? vv.offsetTop : 0;
    rs.setProperty('--vvh', Math.round(h) + 'px');
    rs.setProperty('--vvt', Math.round(top) + 'px');
    const tb = document.querySelector('.top');
    if (tb && window.innerWidth > 700) rs.setProperty('--toph', Math.round(tb.getBoundingClientRect().height) + 'px');
    if (tb) rs.setProperty('--hdr', Math.round(tb.getBoundingClientRect().height) + 'px');
  };
  if (vv) { vv.addEventListener('resize', onVV); vv.addEventListener('scroll', onVV); }
  window.addEventListener('resize', onVV);
  onVV();
})();

if ('serviceWorker' in navigator) {
  if (/^(localhost|127\.|\[::1\])/.test(location.hostname)) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
  else window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
