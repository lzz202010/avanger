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
const OFFLINE_MODS = { gk: true, e2: false, or: true };
const ACTIVE_SUBJS = () => Object.keys(SUBJ).filter(k => !OFFLINE_MODS[k]);
function sanitizeActiveState() {
  if (!S) return;
  const fallback = ACTIVE_SUBJS()[0] || 'math';
  if (!SUBJ[S.subj] || OFFLINE_MODS[S.subj]) S.subj = fallback;
  if (S.exSubj && S.exSubj !== 'wr' && (!SUBJ[S.exSubj] || OFFLINE_MODS[S.exSubj])) S.exSubj = fallback;
  if (S.homeTab && OFFLINE_MODS[S.homeTab]) S.homeTab = '';
  if (S.cur && (!SUBJ[S.cur.subj] || OFFLINE_MODS[S.cur.subj] || (S.cur.pid && String(S.cur.pid).indexOf('pred-') === 0))) S.cur = null;
}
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
    papers: {}, hist: [], cur: null, fav: {}, sprint: true, dsErr: [],
    recentShown: {}, exDone: {}, subStats: {}, extreme: false, quick30: false, realOnly: true
  };
}
let S;
try { S = Object.assign(fresh(), window.__avStart || JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { S = fresh(); }
delete window.__avStart;
if (S.sprint === undefined) S.sprint = true;
if (S.realOnly === undefined) S.realOnly = true;
S.target = Object.assign({ math: SUBJ.math.tgt, logic: SUBJ.logic.tgt, gk: SUBJ.gk.tgt }, S.target);
S.fav = S.fav || {};
S.dsErr = Array.isArray(S.dsErr) ? S.dsErr : [];
S.recentShown = S.recentShown || {};
S.exDone = S.exDone || {};
S.subStats = S.subStats || {};
S.extreme = false;
S.quick30 = false;
if (typeof document !== 'undefined') document.documentElement.dataset.extreme = '';
sanitizeActiveState();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 隐私模式 */ } }

function qNoOf(q, fallback) {
  const m = q && q.src && String(q.src).match(/第\s*(\d+)\s*题/);
  return m ? +m[1] : (fallback || 0);
}
function buildAllPapers(d, subj) {
  const base = (d.papers || []).map(p => Object.assign({}, p, { n: p.n || (p.ids ? p.ids.length : 0) }));
  if (subj === 'logic') {
    const hasId = new Set(base.map(p => p.id));
    [2019, 2018, 2017].forEach(yr => {
      const id = 'l' + yr;
      if (hasId.has(id)) return;
      const list = d.qs.filter(q => (q.src || '').startsWith(yr + ' 管理类真题'))
        .sort((a, b) => qNoOf(a) - qNoOf(b));
      if (list.length) base.push({ id, name: yr + ' 年逻辑真题', y: yr, min: 55, n: list.length, ids: list.map(q => q.id) });
    });
    [2026, 2025, 2024, 2023, 2022, 2021, 2020].forEach(yr => {
      const id = 'le' + yr;
      if (hasId.has(id)) return;
      const list = d.qs.filter(q => (q.src || '').startsWith(yr + ' 经济类真题'))
        .sort((a, b) => qNoOf(a) - qNoOf(b));
      if (list.length) base.push({ id, name: yr + ' 年经济类逻辑真题', y: yr, min: 40, n: list.length, ids: list.map(q => q.id) });
    });
  }
  return base;
}

const META = window.UMETA;
const DATA = window.UDATA = window.UDATA || {};
const loading = {};
function scriptInject(src) {
  return new Promise(function (res, rej) {
    const el = document.createElement('script');
    el.src = src; el.async = true;
    try { el.fetchPriority = 'high'; } catch (e) {}
    el.onload = function () { res(); };
    el.onerror = function () { rej(new Error('加载失败: ' + src)); };
    document.head.appendChild(el);
  });
}
function mergePatchBundle(d, subj) {
  const bundle = subj === 'math' ? window.AV_PATCH_MATH
    : subj === 'logic' ? window.AV_PATCH_LOGIC : null;
  if (!bundle) return false;
  if (bundle.deep) {
    d.qs.forEach(function (q) {
      const patch = bundle.deep[q.id];
      // 旧补丁可能使用了不同的选项顺序，不能把它的错因和判分混用。
      if (!patch || (patch.ans && patch.ans !== q.ans) || q.id==='g2021-50') return;
      if (patch.sol) q.sol = patch.sol;
      if (patch.reflex) q.reflex = patch.reflex;
      if (patch.blasts) q.blasts = patch.blasts;
      if (patch.svg) q.svg = patch.svg;
      if (patch.svgCap) q.svgCap = patch.svgCap;
      if (patch.tracks) q.tracks = patch.tracks;
      if (patch.ironRule) q.ironRule = patch.ironRule;
      if (patch.miniTest) q.miniTest = patch.miniTest;
    });
  }
  if (subj === 'math' && window.AV_MATH_FAST_UPGRADE && window.AV_MATH_FAST_UPGRADE.deep) {
    const up = window.AV_MATH_FAST_UPGRADE.deep;
    d.qs.forEach(function (q) {
      const u = up[q.id];
      if (!u) return;
      if (u.fast) q.tracks = Object.assign({}, q.tracks || {}, { fast: u.fast });
      if (u.svg) { q.svg = u.svg; if (u.svgCap) q.svgCap = u.svgCap; }
    });
  }
  if (subj === 'math' && window.AV_MATH_PLUS && window.AV_MATH_PLUS.items) {
    const plusItems = window.AV_MATH_PLUS.items;
    d.qs.forEach(function (q) {
      if (plusItems[q.id]) q.plus = plusItems[q.id];
    });
  }
  if (subj === 'logic' && window.AV_LOGIC_PLUS && window.AV_LOGIC_PLUS.items) {
    const plusItems = window.AV_LOGIC_PLUS.items;
    d.qs.forEach(function (q) {
      if (/^(g2020-(48|50)|g2021-(27|32|33|34|39|42|50))$/.test(q.id)) return;
      if (plusItems[q.id]) q.plus = plusItems[q.id];
    });
  }
  if (Array.isArray(bundle.mocks)) {
    const existQ = new Set(d.qs.map(function (q) { return q.id; }));
    d.papers = d.papers || [];
    const existP = new Set(d.papers.map(function (p) { return p.id; }));
    bundle.mocks.forEach(function (m) {
      if (Array.isArray(m.qs)) m.qs.forEach(function (q) {
        if (!existQ.has(q.id)) { d.qs.push(q); existQ.add(q.id); }
      });
      if (m.paper && !existP.has(m.paper.id)) { d.papers.push(m.paper); existP.add(m.paper.id); }
    });
  }
  return true;
}
function reindexBank(d, subj) {
  d.byId = {};
  d.qs.forEach(function (q) { d.byId[q.id] = q; });
  d.grp = {};
  d.qs.forEach(function (q) { if (q.grp) (d.grp[q.grp] = d.grp[q.grp] || []).push(q.id); });
  d.topic = {};
  d.topics.forEach(function (t) { d.topic[t.id] = t; });
  d.allPapers = buildAllPapers(d, subj);
  indexBank(d, subj);
  delete d._searchIdx;
}
/* 解析补丁包体积大（gzip 约 470KB），放到题库就绪之后的空闲时间再拉，不挡首屏 */
function loadPatchBundle(subj, d) {
  if (d.__bundle || d.__bundleLoading) return;
  const bv = window.UFILES.b || '26120521';
  const url = subj === 'math' ? 'patches/math-bundle.js?v=' + bv
    : subj === 'logic' ? 'patches/logic-bundle.js?v=' + bv : null;
  if (!url) return;
  const haveMain = subj === 'math' ? !!window.AV_PATCH_MATH : !!window.AV_PATCH_LOGIC;
  const haveAll = subj === 'math'
    ? (haveMain && !!window.AV_MATH_FAST_UPGRADE && !!window.AV_MATH_PLUS)
    : (haveMain && !!window.AV_LOGIC_PLUS);
  const apply = function () {
    d.__bundleLoading = 0;
    if (mergePatchBundle(d, subj)) {
      d.__bundle = 1;
      reindexBank(d, subj);
      document.dispatchEvent(new CustomEvent('av:bundle', { detail: { subj: subj } }));
    }
  };
  if (haveAll) { apply(); return; }
  d.__bundleLoading = 1;
  const pre = (window.__QS && window.__QS.subj === subj && window.__QS.bundle) ? window.__QS.bundle : null;
  const mainP = haveMain ? Promise.resolve()
    : (pre ? pre.catch(function () { return scriptInject(url); }) : scriptInject(url));
  const extraP = (subj === 'math' && !window.AV_MATH_FAST_UPGRADE)
    ? ((window.__QS && window.__QS.subj === 'math' && window.__QS.fastUp)
      ? window.__QS.fastUp.catch(function () { return scriptInject('patches/math-fast-upgrade.js?v=' + bv); })
      : scriptInject('patches/math-fast-upgrade.js?v=' + bv)).catch(function () {})
    : Promise.resolve();
  const plusSrc = subj === 'math' ? 'patches/math-plus.js?v=' + bv
    : subj === 'logic' ? 'patches/logic-plus.js?v=' + bv : null;
  const plusDone = subj === 'math' ? !!window.AV_MATH_PLUS : !!window.AV_LOGIC_PLUS;
  const plusP = (plusSrc && !plusDone)
    ? ((window.__QS && window.__QS.subj === subj && window.__QS.plus)
      ? window.__QS.plus.catch(function () { return scriptInject(plusSrc); })
      : scriptInject(plusSrc)).catch(function () {})
    : Promise.resolve();
  Promise.all([mainP, extraP, plusP]).then(apply).catch(function () { d.__bundleLoading = 0; });
}
function showBankRetry(box) {
  if (!box?.isConnected) return;
  box.innerHTML = '<button type="button" class="ghost">题库加载失败，点此重试</button>';
  $('button', box).onclick = route;
}
function loadData(subj) {
  if (DATA[subj] && DATA[subj].byId) return Promise.resolve(DATA[subj]);
  return loading[subj] = loading[subj] || new Promise(function (ok, fail) {
    const finish = function (d) {
      // 按 id 去重（保留解析更完整的一条，避免数据重复项出现在考点与搜题列表）
      const seenMap = new Map();
      d.qs.forEach(function (q) {
        const prev = seenMap.get(q.id);
        if (!prev || (q.sol || '').length > (prev.sol || '').length) seenMap.set(q.id, q);
      });
      if (seenMap.size < d.qs.length) d.qs = Array.from(seenMap.values());
      reindexBank(d, subj);
      ok(d);
      const isHome = !location.hash || location.hash === '#' || location.hash === '#/';
      const runPatch = () => loadPatchBundle(subj, d);
      if (isHome) {
        if (window.requestIdleCallback) window.requestIdleCallback(runPatch, { timeout: 600 });
        else setTimeout(runPatch, 250);
      } else {
        setTimeout(runPatch, 0);
      }
    };
    const pre = (window.__QS && window.__QS.subj === subj && window.__QS.data) ? window.__QS.data : null;
    (pre ? pre.catch(function () { return scriptInject(window.UFILES[subj]); }) : scriptInject(window.UFILES[subj])).then(function () {
      const d = DATA[subj];
      if (!d || !Array.isArray(d.qs)) { delete loading[subj]; fail(new Error('题库数据异常：' + subj)); return; }
      finish(d);
    }).catch(function (e) { delete loading[subj]; fail(e || new Error('题库加载失败：' + subj)); });
  });
}
function topicsOf(subj) { return META[subj].topics; }
function secOf(subj, tid) { const t = topicsOf(subj).find(x => x.id === tid); return (t && t.sec) || SUBJ[subj].sec; }
/* 后台渐进式弹性用时模型：按难度 × 题干阅读量计算弹性基准，并静默学习个人当前节奏逐步收敛至考场标准 */
function elasticSec(subj, q) {
  const base = secOf(subj, q && q.t);
  if (!q) return base;
  const lv = clamp(Math.round(+q.lv || 2), 1, 4);
  const lvMul = [0, 0.78, 1.0, 1.28, 1.52][lv] || 1.0;
  const txt = plainText((q.stem || '') + ' ' + (q.c1 || '') + ' ' + (q.c2 || ''));
  const readAdd = txt.length > 90 ? Math.min(45, Math.round((txt.length - 90) / 14)) : 0;
  const tblAdd = (q.stem || '').indexOf('<table') >= 0 ? 18 : 0;
  const grpAdd = q.grp ? 20 : 0;
  const condAdd = q.kind === 'cond' ? 8 : 0;
  return Math.max(35, Math.round(base * lvMul + readAdd + tblAdd + grpAdd + condAdd));
}
function targetSecOf(subj, q) {
  const examStd = elasticSec(subj, q);
  if (!q) return examStd;
  const p = S && S.pace && S.pace[subj + '|' + q.t];
  if (!p || !p.n) return Math.round(examStd * 1.15);
  // 个人当前偏慢时，目标仅比自身当前均值收紧 8%（渐进收敛，不搞一刀切高压）
  const factor = p.ratio > 1.04 ? clamp(p.ratio * 0.92, 1.0, 1.55) : 1.0;
  return Math.round(examStd * factor);
}
function learnPace(subj, q, secs, ok) {
  if (!S || !q || !ok) return;
  const examStd = elasticSec(subj, q);
  if (!(secs >= 4 && secs <= examStd * 3.5)) return;
  S.pace = S.pace || {};
  const k = subj + '|' + q.t;
  const prev = S.pace[k] || { ratio: 1.15, n: 0 };
  const obs = clamp(secs / examStd, 0.45, 2.2);
  const alpha = prev.n < 3 ? 0.35 : 0.22;
  S.pace[k] = {
    ratio: Math.round((prev.ratio * (1 - alpha) + obs * alpha) * 1000) / 1000,
    n: Math.min(999, prev.n + 1)
  };
}
function topicName(subj, tid) { const t = topicsOf(subj).find(x => x.id === tid); return t ? t.name : tid; }

/* ───────────── 能力模型(Elo / 一参数 IRT)与二级母型同构图 ───────────── */
const SUB_RULES = {
  math: {
    'm-ratio': [
      ['利润与打折', /利润|售价|进价|成本|打折|折扣|标价|亏|赚/],
      ['溶液与浓度', /浓度|溶液|溶质|蒸发|稀释|酒精|盐水|倒出/],
      ['分段计费与分配', /分段|税|阶梯|收费|和差/],
      ['增长率与比例', /增长率|增长了|同比|连比|比例|比值|百分比|%/]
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
      ['至多至少与抽屉', /至少有|至多有|最不利|抽屉/],
      ['平均值与十字交叉', /平均分|平均数|平均值|均值|混合|男女平均/]
    ],
    'm-eqapp': [
      ['年龄与还原问题', /年龄|岁|逆推|还原/],
      ['应用最值与盈亏', /最多|最少|最大利润|最大收益|不足|多出|盈亏|最值|不等式/],
      ['不定方程与整数解', /不定方程|正整数|自然数|整袋|整盒|购买.{1,8}件|余数|整除|方程/]
    ],
    'm-real': [
      ['绝对值几何意义与最值', /\|x\s*[-+].*\|.*\+\s*\|x|绝对值.*最小|三角不等式|\|a\s*[-+]\s*b\||绝对值/],
      ['非负性与绝对值化简', /\|[^|]+\|.*\sqrt|非负|去绝对值|\|x\||根式|有理化/],
      ['奇偶有理数与实数运算', /奇数|偶数|有理数|无理数|整数部分|小数部分|完全平方/],
      ['质数合数与整除余数', /质数|素数|合数|公约数|公倍数|整除|余数|因数/]
    ],
    'm-alg': [
      ['因式定理与余式定理', /余式|因式|整除|f\([-\d]+\)/],
      ['乘法公式与分式求值', /x\s*\+\s*\\frac\{1\}\{x\}|a\^3\s*[+-]\s*b\^3|a\^2\s*\+\s*b\^2\s*\+\s*c\^2|分式|换元|配方|乘法公式|展开|化简/],
      ['二次函数与指对函数', /抛物线|对称轴|顶点|f\(x\)|\\log|\\ln|指数|单调|最值|函数/]
    ],
    'm-ineq': [
      ['韦达定理与根的分布', /两根|实根|x_1|x_2|韦达|判别式|\\Delta/],
      ['均值不等式求最值', /均值|算术平均|几何平均|正实数.*最小|ab.*最大|最值|柯西/],
      ['绝对值与分式不等式', /解集|不等式|恒成立|取值范围|区域|规划/]
    ],
    'm-seq': [
      ['等比数列与无穷递缩', /等比|公比|q\^n/],
      ['递推数列与裂项求和', /S_n.*a_n|a_\{n\+1\}|递推|裂项|1\/\(n|求和|周期/],
      ['等差数列性质与最值', /等差|S_n.*最大|公差|前\s*n\s*项和/]
    ],
    'm-plane': [
      ['三角形相似与燕尾面积', /相似|重心|中线|面积比|DE\s*\/\/\s*BC|燕尾|高之比|角平分线|正弦/],
      ['四边形梯形与割补', /梯形|矩形|正方形|平行四边形|菱形|对角线/],
      ['直角三角形与勾股定理', /直角|勾股|斜边|内切圆|外接圆/],
      ['圆与扇形弓形阴影', /扇形|半圆|圆|弧|阴影.*π|\\pi|面积/]
    ],
    'm-ana': [
      ['点线对称与反射最值', /对称|关于直线|反射|PA\s*\+\s*PB.*最小/],
      ['圆与圆位置关系', /两圆|外切|内切|公共弦|圆.*与圆/],
      ['可行域面积与线性规划', /围成|区域|满足不等式|可行域|线性规划/],
      ['直线与圆相切及弦长', /相切|切线|弦长|圆心到直线|相交于\s*A|直线|圆|斜率|截距|距离/]
    ],
    'm-solid': [
      ['正方体长方体截面与对角线', /正方体|长方体|棱长|体对角线|截面/],
      ['圆柱圆锥与旋转体水位', /圆柱|圆锥|旋转|水面|体积|侧面积/],
      ['球与内接外切几何体', /球|外接球|内切球|半径为\s*R/]
    ],
    'm-comb': [
      ['相邻捆绑与不相邻插空', /相邻|不相邻|不能在一起|相间|插空|捆绑/],
      ['错位重排与涂色配对', /错位|错排|不对号|原本|涂色|染色|相邻不同色|配对/],
      ['分组分配与隔板法', /分组|分给|分配|每个.*至少|相同.*不同|隔板|均分/],
      ['数字排列与有限制选派', /几位数|偶数|至多|至少.*选|排法|选法|特殊位置|定序|路径|组合|排列|分类/]
    ],
    'm-prob': [
      ['独立事件与伯努利比赛', /独立|甲胜|比赛|局|射击|命中|至多.*次|伯努利/],
      ['数字几何与分房概率', /房间|掷|骰子|点数|区间|面积/],
      ['古典概型(摸球与取样)', /摸出|取出|袋中|球|卡片|正品|次品|古典|对立|概率/]
    ],
    'm-stat': [
      ['平均数中位数与极差', /中位数|众数|极差|平均数|图表/],
      ['方差标准差缩放性质', /方差|标准差|s\^2/]
    ]
  },
  logic: {
    'l-cond': [
      ['二难推理与归谬法', /二难|如果.*且如果|无论.*都/],
      ['选言与除非否则转换', /除非|否则|或者|要么|至多有一/],
      ['假言连锁与逆否传递', /如果|只有|只要|就|才|则|推出/]
    ],
    'l-truth': [
      ['模态与量化词否定', /可能|必然|所有.*都|有的.*不/],
      ['真假话矛盾与反对关系', /只有一[句个]真|只有一[句个]假|一真|一假|说真话|说假话/]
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
      ['数量比例与积分推导', /比赛|得分|票数|人数|多于|少于/],
      ['数阵网格与空间排布', /方阵|行|列|格子|房间|位置/]
    ],
    'l-weak': [
      ['因果倒置与另有他因', /因果|他因|是因为|导致|真正原因/],
      ['对比实验与样本偏差质疑', /实验|对照组|样本|调查|比例|基数/],
      ['拆桥与反例直接质疑', /质疑|削弱|反驳|动摇/]
    ],
    'l-sup': [
      ['排除他因与对照补强', /没有其他|对照组|排除|无A则无B/],
      ['搭桥与补充核心论据', /联系|搭桥|前提|支持|加强/]
    ],
    'l-assm': [
      ['可行性与抗干扰假设', /可行|不会导致|没有副作用/],
      ['搭桥型必要条件假设', /假设|前提|必须|除非|否则不能/]
    ],
    'l-expl': [
      ['引入他因解释矛盾反差', /解释|矛盾|看似|却|反而|尽管/]
    ],
    'l-struct': [
      ['逻辑漏洞与争论焦点评价', /漏洞|谬误|缺陷|焦点|分歧|评价/],
      ['推理结构相似比较', /结构|相似|类似|推理方式|相同/]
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
  '增长率与比例': '全比例问题「比值即特值」；[比]+[具体量]见比设 k（同频对话统一基准量）；连续增降用连乘，涨 r 回原值降 r/(1+r)',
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
  '质数合数与整除余数': '带余除法用乘的视角 a=bk+r (0≤r<b)；[质数]+[等式]必从奇偶性锁唯一偶质数 2；[质数]+[确定范围]直接穷举',
  '奇偶有理数与实数运算': '有理数+无理数=0 则有理部分与无理系数分别为0；整数部分 [x] 与小数部分 x-[x] 分离',
  '因式定理与余式定理': 'f(x)除以(x-a)余数即 f(a)；恒等式赋特值消去未知量直接提系数；二次除式设余式 ax+b 代两零点秒解',
  '乘法公式与分式求值': '单一条件求代数式具体值优先代特值 0,±1,±2；a±b, ab, a²+b² 知二推二；a+b+c=0 活用 a³+b³+c³=3abc',
  '二次函数与指对函数': '抓开口方向、对称轴 x=-b/(2a) 与区间端点距离比大小；指对运算先统一底数',
  '韦达定理与根的分布': '用韦达定理前必先验 Δ≥0！有理系数二次方程无理根必共轭成对出现；区间根分布看「Δ、对称轴、端点符号」',
  '均值不等式求最值': '一正二定三相等：和定积最大、积定和最小；常数代换乘“1”展开配凑，必验取等条件',
  '绝对值与分式不等式': '分式不等式移项通分转整式乘积（勿忘分母≠0）；条充题紧扣「小范围 ⊆ 大范围」才充分',
  '等差数列性质与最值': '等差单一条件求值优先特例法（能设常数列设 t,t,t，d≠0 设某项为 0 如 -d,0,d）；Sₙ 最值看变号项 aₙ≥0 且 aₙ₊₁≤0',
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
  '平均数中位数与极差': '中位数先排序取中；极端值只拉均值不动中位数',

  // 逻辑 11 考点高频二级母型（融入底层逻辑思维，克制直击要害）
  '二难推理与归谬法': '分清「逻辑真」与「事实真」：若假设前件 A 为真会推出 B 与 ¬B 冲突（或与已知事实/名额冲突），不是规则为假，而是逼出隐藏事实真 ¬A；配合 A∨B 否一推一',
  '选言与除非否则转换': 'A→B、¬B→¬A、¬A∨B 本质都是只排除「前真且后假（A∧¬B）」；遇「至多/至少」当逻辑连词转化（至多变至少、总数减个数、增去「不」，如至多 1 个即 ¬A∨¬B）',
  '假言连锁与逆否传递': '两假言含重复词：同词异侧搭桥串联，同词同侧合并（A→B∧C，A∨B→C）；推事实时前件为假推不出，验逻辑真假时仅「前真且后假」为假；多句直言须「有的」放最前且两「有的」推不出',
  '真假话矛盾与反对关系': '一找矛盾（A→B 矛盾为 A∧¬B），二绕开判其余，三回推；无矛盾时「一化（假言转或）、二观（找高频重复项）、三由真假数锁重复项」',
  '模态与量化词否定': '见「都」先圈否定词位置：「不都=有的不」「都不=所有不」；「所有」只可逆否不可换位，「有的」只可换位不可逆否；并非「可能 P」=「必然不 P」',
  '星期日期与轮值排班': '一一对应守三条约束：同位不共存、同人不兼两天、末位必归末人；画周期表先填确定日与连续块，再找高频元素破局',
  '线性前后与相邻排序': '单问优先用确定条件逐条排除选项；多问画位置槽标捆绑块与跨度，利用「同位不共存、末位归末人」快速收口',
  '分组选派与名额限制': '把「至多选 1（¬A∨¬B = 至少淘汰 1 人）」「同进同出（A↔B）」直接代入总名额，凡假设入选会撑爆名额的箭头前件必为假',
  '多维人物属性匹配': '一一对应紧盯「同位不共存、同人不兼两职、末位归末人」；从高频人物或最大否定限制切入，利用推矛盾逼出隐藏确定事实',
  '数阵网格与空间排布': '九宫格/方阵先看同行同列交汇点（限制最死），结合总量守恒与「每行每列唯一性」逐格锁死',
  '数量比例与积分推导': '抓总分/总人数守恒列不等式链，结合奇偶整除锁定唯一值；循环赛总场次 C(n,2) 积分和恒定',
  '因果倒置与另有他因': '看清结构再看选项：同一因果正着说是支持、反着说是削弱；削弱优先「因果倒置（B→A）」与「前真且后假（有因无果）/ 前假且后真（无因有果）」',
  '对比实验与样本偏差质疑': '紧盯「两组初始基数不同」或「样本不代表整体」；有百分比无基数必质疑基数，警惕个体反例攻「缓解/改善/比例提升」类趋势判断',
  '拆桥与反例直接质疑': '论据与结论后半重复（A→C 推 B→C）直接「指出不同（B≠A）」；反例须是「前真且后假」（而非条件句「前真→后假」），且主体范围一致、避开「好≠没更好」假反例',
  '搭桥与补充核心论据': '先看重复找缺口：前半重复（A→B 推 A→C）补逻辑或机制联系（B→C）；后半重复（A→C 推 B→C）直接「指出相同（B 是 A）」',
  '排除他因与对照补强': '支持因果的核心路径是「前假且后假（无因无果空白对照）」或说明除 A 外其余条件一致，锁死唯一因果链',
  '搭桥型必要条件假设': '前半重复补 B→C、后半重复补 B 是 A；拿不准用「否定代入法」：选项取反代入若论证立刻崩塌即为必要前提',
  '可行性与抗干扰假设': '措施目的型（为达 B 采取 A）：必假设「A 具备落地前提且无致命副作用/干扰」，如识别前提（能区分真伪/好坏）',
  '引入他因解释矛盾反差': '先用「虽然 A，但是 B」锁定反差双方，正确项须同时兼容 A 与 B 并指出两者的真实差异因，切忌否定题干事实',
  '推理结构相似比较': '抽离题材换字母 P/Q/R，比对量词、正负号与推理方向（肯前/否后/前假后假求异法），不被生活背景带偏',
  '逻辑漏洞与争论焦点评价': '焦点找双方一肯一否的同一命题；评价漏洞紧盯概念漂移（指出不同）、强加因果、以偏概全与混淆充分必要条件',
  '数量比例与比较推论': '紧扣「相对比例 vs 绝对数量」陷阱：只给占比不能推人数增减，只给均值不能推个体高低，好不等于没有更好',
  '严格依据题干归纳推出': '遵循「从弱原则（可能/有的/未必优于所有/必然）」；验概括类图表题时记住 A→B 仅在「前真且后假」时为假，其余皆真'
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
  'l-cond': '分清「逻辑真」与「事实真」：串联假言推矛盾逼出隐藏事实 ¬A；A→B 等价于 ¬A∨B，仅在「前真且后假」时为假',
  'l-truth': '一找矛盾（必一真一假），二绕开判其余，三回推单句；假言 A→B 的矛盾是「前真且后假（A∧¬B）」',
  'l-order': '单问优先用确定条件逐条排除选项；多问守一一对应底线（同位不共存、同人不兼两位、末位归末人）',
  'l-match': '从高频元素或最大否定限制切入；把「至多/至少」转成逻辑「或」代入名额缺口，用推矛盾逼出必选/必不选',
  'l-num': '方阵网格看十字交汇点唯一性；数量积分题先抓总和守恒与不等式链锁定唯一解',
  'l-weak': '先拆结构再看选项：后半重复「指出不同」，因果看「前真且后假 / 前假且后真」与因果倒置；防个体反例攻趋势论断',
  'l-sup': '前半重复补「B→C」逻辑或机制联系，后半重复「指出相同（B 是 A）」，实验题首选「前假且后假」空白对照',
  'l-assm': '先看论据与结论缺口（补全逻辑 / 指出相同 / 可行前提），拿不准用「否定代入法」秒验必要条件',
  'l-expl': '标出「虽然 A，但是 B」转折双方，正确项须同时兼容 A 和 B 并给出差异化新原因，不否定题干事实',
  'l-struct': '抽离题材换字母比对量词与推理方向；评价漏洞紧盯概念不同、强加因果、以偏概全与混淆充分必要',
  'l-infer': '严守「从弱原则」与「比例≠绝对数量」；图表概括题验证 A→B 时，仅遇「前真且后假」才判假',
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
  const solHead = (String(q.sol || '').match(/【([^】]{2,20})】/) || [])[1] || '';
  const txt = plainText((q.tag || '') + ' ' + q.stem + ' ' + (q.c1 || '') + ' ' + (q.c2 || '') + ' ' + (q.sol || '').slice(0, 260));
  if (subj === 'gk') {
    const s = solHead + ' ' + plainText(q.stem || '');
    if (q.t === 'g-data') {
      if (/综合|推出|正确|错误|判断/.test(s)) return '资料·综合分析';
      if (/比重|占比|平均数/.test(s)) return '资料·比重与平均数';
      if (/增长率|增速|倍|增长量/.test(s)) return '资料·增长率与倍数';
      return '资料·基期与速算';
    }
    if (q.t === 'g-read') {
      if (/细节|未提及|相符|不一致/.test(s)) return '言语·细节判断';
      if (/标题|接语|下文/.test(s)) return '言语·标题与接语';
      return '言语·主旨与意图';
    }
    if (q.t === 'g-fill') return /三空/.test(solHead) ? '言语·三空填空' : '言语·逻辑填空';
    if (q.t === 'g-sent') return /排序/.test(s) ? '言语·语句排序' : '言语·语句填空';
    if (q.t === 'g-log') {
      if (/削弱|质疑/.test(s)) return '判断·论证削弱';
      if (/加强|支持|前提|假设/.test(s)) return '判断·论证加强';
      return '判断·翻译与推理';
    }
    if (q.t === 'g-fig') return '判断·图形推理';
    if (q.t === 'g-def') return '判断·定义判断';
    if (q.t === 'g-ana') return '判断·类比推理';
    if (q.t === 'g-math') {
      if (/行程|工程|水管/.test(s)) return '数量·行程与工程';
      if (/利润|售价|成本|折扣|经济/.test(s)) return '数量·经济利润';
      if (/排列|组合|概率/.test(s)) return '数量·排列与概率';
      return '数量·方程与比例';
    }
    if (q.t === 'g-pol') return '政治理论';
    if (q.t === 'g-cs') return '常识判断';
  }
  const rules = (SUB_RULES[subj] || {})[q.t] || [];
  for (let i = 0; i < rules.length; i++) {
    if (rules[i][1].test(txt)) return rules[i][0];
  }
  if (rules.length) return rules[rules.length - 1][0];
  return topicName(subj, q.t).split(' · ')[0];
}

const EXAM_DEEP = {
  // 数学核心母型（近5年考法 + 考场死穴）
  '等差数列性质与最值': {
    what: 'Sₙ 是无常数项二次函数；条充常考 Sₙ 最值、奇数项和 S₂ₙ₋₁=(2n-1)aₙ 与下标和等式。',
    trap: 'Sₙ 取最值漏掉 aₙ=0 的双整数解；已知 Sₙ 求 aₙ 忘单独验 n=1。'
  },
  '等比数列与无穷递缩': {
    what: '考连续 k 项和仍成等比、无穷递缩求和 a₁/(1-q) 与偶数项同号约束。',
    trap: '用求和公式忘讨论 q=1；求公比 q 漏负解导致条充把 D 错判成 A/B。'
  },
  '圆与扇形弓形阴影': {
    what: '近 5 年连考 8 次，几乎全靠「扇形 ± 三角形」割补或对称平移转化。',
    trap: '硬算不规则边界耗光时间；60°/90°/120° 弓形面积未记公式临时推错。'
  },
  '直线与圆相切及弦长': {
    what: '80% 考圆心距 d 与半径 r 比大小（相切 d=r，弦长 2√(r²-d²)）及过定点必在圆内。',
    trap: '联立方程算 Δ 必超时；求过圆外一点切线漏算斜率不存在（x=x₀）那条。'
  },
  '增长率与比例': {
    what: '多轮涨跌、连比设 k 与利润折扣；条充高频考「只给百分比无绝对量」能不能唯一确定。',
    trap: '先涨 r 再回原价错当降 r（实为 r/(1+r)）；无绝对量求具体差额误判充分。'
  },
  '古典概型(摸球与取样)': {
    what: '放回/不放回抽样与「至少一个」占绝对主流，常结合正难则反算 1 − P(对立)。',
    trap: '正面硬分多种情况漏算重算；分子有序分母无序口径不统一。'
  },
  '直线相遇与追及': {
    what: '近 5 年考 7 次，本质是「同时刻路程比 = 速度比」与第 n 次相遇共走 (2n-1)S。',
    trap: '设两三个未知数强列时间方程；环形同向追及与直线往返相遇圈数混用。'
  },
  '质数合数与整除余数': {
    what: '紧扣和差奇偶性唯一偶质数 2、分解质因数与同余定最小/最大整数。',
    trap: '穷举质数忘把 2 算进去；错把 1 当成质数或漏算负整数整除情况。'
  },
  '球与内接外切几何体': {
    what: '考长方体/正方体外接球（2R=体对角线）、内切球半径及球截面 r²+d²=R²。',
    trap: '把正方体外接球直径当成面对角线 √2a（实际是 √3a）；三视图看漏高。'
  },
  '绝对值几何意义与最值': {
    what: '考数轴距离和 |x-a|+|x-b| 的平底最小值为 |a-b| 与三角不等式等号成立条件。',
    trap: '硬分五六段去绝对值算崩；三角不等式取等忘检验 ab≥0 或 ab≤0 方向。'
  },
  '韦达定理与根的分布': {
    what: '考实根对称式求值、两正两负/区间内分布，常作条充压轴判断。',
    trap: '直接写 x₁+x₂、x₁x₂ 忘了先验判别式 Δ≥0；端点值符号与对称轴漏一条。'
  },
  '均值不等式求最值': {
    what: '考「1 的代换」乘开配凑与积定和最小、和定积最大。',
    trap: '只凑出形式未验证「一正二定三相等」中的等号能否在定义域内取到。'
  },
  '分组分配与隔板法': {
    what: '同素分堆用隔板（先借后还转每份≥1），异素均分必除组数全排消序。',
    trap: '异素平均分组忘除以 A(k,k) 造成重复计数；部分均分时错除以全组数。'
  },
  '不定方程与整数解': {
    what: '未知数多于方程但限定正整数，靠奇偶性、5/0 尾数与系数倍数关系秒锁解。',
    trap: '试图当普通方程消元无从下手；忘记代入数值选项反向验整除。'
  },
  '容斥原理(多集合)': {
    what: '三集合核心分清「只满足两项」与「至少两项」，以及「都满足至少有几个」极端交叉。',
    trap: '错把「同时参加 A 且 B」当「只参加 AB」，导致中心 A∩B∩C 多减一次。'
  },
  '独立事件与伯努利比赛': {
    what: '考 n 局 k 胜赛制与至多/至少命中率。',
    trap: '「打满 k 局甲获胜」漏掉最后第 k 局必须是甲胜（前 k-1 局赢 2 局即可）。'
  },
  '点线对称与反射最值': {
    what: '考关于 x±y+c=0 对称快速替换，以及同侧两点到定直线距离和最小（将军饮马）。',
    trap: '点斜式联立硬算对称点坐标准定超时；未把同侧点先翻折到异侧再连线。'
  },
  '数字排列与有限制选派': {
    what: '考「特殊元素/特殊位置优先」「至多至少用总量减反面」与定序除法消重。',
    trap: '首位为 0 忘排除；「至少 1 名女生」直接正面分 3 类漏算或重复计数。'
  },
  '相邻捆绑与不相邻插空': {
    what: '相邻必捆绑且乘内部全排，不相邻先排其余再往空档插空，元素相同不计序。',
    trap: '捆绑后忘乘内部排列 A(k,k)；不相邻问题把两端空位漏掉少算 2 个空。'
  },
  '错位重排与涂色配对': {
    what: '直接背错排数 D₂=1, D₃=2, D₄=9, D₅=44；区域涂色按邻接最多块起手，不相邻同色/异色分类。',
    trap: '环形涂色不分类导致首尾撞色；错排题现场枚举必乱。'
  },
  '二次函数与指对函数': {
    what: '抛物线开口、对称轴与区间端点定最值；指对数考定义域真数 >0 与换底单调性。',
    trap: '闭区间二次函数只看顶点不看端点；对数方程解完忘验真数 >0。'
  },
  '因式定理与余式定理': {
    what: '除以 (x-a) 余数为 f(a)；除式为二次式必设余式 r(x)=ax+b 代双根联立。',
    trap: '遇高次多项式硬做长除法超时；二次除式把余式错设成常数。'
  },
  '乘法公式与分式求值': {
    what: '高频考 x+1/x 平方立方递推、齐次分式分子分母同除与配完全平方。',
    trap: '直接硬解一元二次求根代入；忽略分母不为 0 的隐藏约束。'
  },
  '绝对值与分式不等式': {
    what: '分式不等式严禁直接去分母（移项通分转乘积符号）；恒成立靠开口与 Δ≤0。',
    trap: '不等式两边同乘含未知数分母未讨论正负号，直接反号翻车。'
  },
  '多人合作工程': {
    what: '设总工程量为时间最小公倍数转整数效率；交替合作先算整周期再逐日拆余量。',
    trap: '交替合作把剩余工作量直接按两队平均效率除，忽略最后半轮先后顺序。'
  },
  '平均值与十字交叉': {
    what: '两组混合求人数/质量比直接十字交叉，比值对应基数分母。',
    trap: '交叉出来的比值搞反对应主体；混合均值偏近哪方哪方权重必大。'
  },

  // 逻辑核心母型
  '搭桥与补充核心论据': {
    what: '近 5 年考 71 次全卷第一：看清论据与结论的重复部分——前半重复补 B→C（逻辑或机制联系），后半重复「指出相同（B 是 A）」，实验题补「前假且后假」空白对照。',
    trap: '误选只重复论据的废话项；凭生活直觉脑补，忽视直接打通论据与结论核心概念的桥梁项。'
  },
  '假言连锁与逆否传递': {
    what: '近 5 年考 40 次：紧扣「逻辑真 ≠ 事实真」，没有事实真就推矛盾逼出隐藏事实 ¬A；串联找等价逆否 ¬B→¬A 或两难归谬。',
    trap: '混淆「推事实（前件为假推不出）」与「验逻辑真假（前件为假逻辑恒为真）」；把逆否（等价）与取否（A∧¬B 矛盾）搞混。'
  },
  '选言与除非否则转换': {
    what: 'A→B 与 ¬A∨B 本质都是只排除「前真且后假（A∧¬B）」；遇「至多/至少」按连词转化（至多变至少、总数减个数、增去「不」）后直接串联。',
    trap: '「否则不」双重否定漏负号；把「要么 A 要么 B」（互斥）当成相容「或」。'
  },
  '多维人物属性匹配': {
    what: '近 5 年考 33 次：一一对应底层守三条约束（同位不共存、同人不兼两职、末位归末人），从高频元素或最大否定限制切入推矛盾。',
    trap: '从第 1 句顺推卡死；选项已给全排布时不用代入排除，硬在草稿纸推全盘。'
  },
  '分组选派与名额限制': {
    what: '近 5 年考 32 次：把「至多选 1（¬A∨¬B = 至少淘汰 1 人）」「同进同出」代入名额约束，凡假设入选会撑爆名额的前件必为假。',
    trap: '只盯入选名单不倒算「至少淘汰数」，算不清剩余空位与隐藏矛盾。'
  },
  '拆桥与反例直接质疑': {
    what: '近 5 年考 25 次：后半重复直接「指出不同（B≠A）」；因果论证优先「因果倒置」或「前真且后假（有因无果）/ 前假且后真（无因有果）」。',
    trap: '错把条件句「前真→后假」当有效反例（须是事实「前真且后假」）；用个体反例攻趋势论断，或落入「好≠没更好」假反例。'
  },
  '线性前后与相邻排序': {
    what: '近 5 年考 14 次：考捆绑块、两端位置限制与间隔跨度，「单问」可直接条件逐条砍选项。',
    trap: '漏看「紧邻」可以是 AB 也可是 BA 双向；死画所有可能排列浪费 2 分钟。'
  },
  '星期日期与轮值排班': {
    what: '先定固定星期与间隔天数（相隔 n 天差 n+1），再用人数/次数守恒倒推空档。',
    trap: '把「间隔 2 天」错算成相差 2 天（周一隔 2 天是周四，差 3）。'
  },
  '搭桥型必要条件假设': {
    what: '考补充缺口或排除恶性干扰；将选项取反代入题干使原结论崩塌即必要假设。',
    trap: '误选过强充分项（把「必须有某前提」当成「只要有就绝对成功」）。'
  },
  '对比实验与样本偏差质疑': {
    what: '实验类高频考「两组实验前基础条件本就不同」或「只给比例没有基数总量」。',
    trap: '忽略基数直接对比百分率高低；只质疑实验执行细节未否定核心因果。'
  },
  '严格依据题干归纳推出': {
    what: '严守「从弱原则」（可能/有的/未必优先于必须/所有），逐项回文找反例秒杀。',
    trap: '把「某类占比高」脑补成「该类绝对人数多」，或自行外推题干未给因果。'
  },
  '推理结构相似比较': {
    what: '抽离文字换成字母 P/Q/R，先核对结论量词（所有/有的/肯定/否定），再核对三段论中项。',
    trap: '被生活题材相似带偏，没对齐「肯前/否后/肯后」推理方向。'
  },
  '逻辑漏洞与争论焦点评价': {
    what: '找准对话双方都提到的同一命题，且一方明肯、一方明否；漏洞优先盯偷换概念与以偏概全。',
    trap: '选成只有一方提到、另一方压根没表态的伪焦点项。'
  },
  '数阵网格与空间排布': {
    what: '先列全盘总数/行列守恒方程，抓限制最死的一行或一列用不等式锁死唯一整数值。',
    trap: '不看总量守恒直接从第 1 格盲填试错，耗干时间。'
  },
  '引入他因解释矛盾反差': {
    what: '同时锁定「虽然 A，但是 B」两面事实，选出只属于 A 组而不属于对照组的真实差异因。',
    trap: '否定题干已给事实，或只解释其中一面没解释为什么另一面不同。'
  },
  '真假话矛盾与反对关系': {
    what: '一找矛盾（必一真一假），二绕开判其余全真/全假，三回推真假。',
    trap: '把「有的 A 是 B」与「有的 A 不是 B」当矛盾（实为下反对，可同真不可同假）。'
  },

  // 公考核心母型
  '资料·综合分析': {
    what: '全库高频压轴题，正确项高概率落在 C/D（70% 区间），考直接读数与定性比较。',
    trap: '傻傻从 A 项精算到 D 项；漏看题干「错误 / 不能推出」反向设问。'
  },
  '资料·比重与平均数': {
    what: '高频考现期/基期比重、比重变化判断（a 与 b 大小对比）与平均数增长率 (a-b)/(1+b)。',
    trap: '部分增速 a 与整体增速 b 搞反；把「平均数增长率 (%)」和「两期比重差 (百分点)」混淆。'
  },
  '资料·增长率与倍数': {
    what: '考混合增速居中偏向大基数、间隔增长率 r₁+r₂+r₁r₂ 与「多几倍 vs 是几倍」。',
    trap: '「A 比 B 多 n 倍」误套成 A/B = n（应为 n+1）；看串基期/现期对应年份。'
  },
  '资料·基期与速算': {
    what: '选项量级一致看首位差距：＞10% 截两位直除，百化分 1/6~1/11 秒算增长量。',
    trap: '死算到小数点后两位；百化分把 +r 增长算成 −r 的基期除数。'
  },
  '言语·主旨与意图': {
    what: '转折/因果/对策句定文段中心；意图题若有明确痛点选最精准对策，纯介绍选主旨。',
    trap: '误选过度拔高的无中生有对策，或偷换主体/以偏概全的举例细节项。'
  },
  '言语·逻辑填空': {
    what: '高频考双空/三空语境提示（反义并列/解释说明/递进）+ 高频实词成语固定搭配。',
    trap: '抛开前文提示词单独凭日常语感选「好听」成语；忽略词义轻重与感情倾向。'
  },
  '言语·三空填空': {
    what: '不从第一空硬啃：先挑搭配最死或语境提示最明确的那一空秒排 2–3 项。',
    trap: '每空平均用力纠结近义词，漏看后文破折号/分号的直接对应词。'
  },
  '言语·细节判断': {
    what: '专考「偷换时态（已然/未然）」「偷换逻辑（充分/必要）」「绝对化范围」与未提及。',
    trap: '凭读第一遍的大概印象作答，未将选项主干词精准回文对照。'
  },
  '言语·语句填空': {
    what: '空在段首看总括、段中看承上启下、段尾看对策/结论；紧盯前后句同一话题主语。',
    trap: '只看空前一句不看空后指代词（「这」「此」），导致话题断层。'
  },
  '言语·标题与接语': {
    what: '标题紧扣主旨核心词不偏题；接语只看尾句落脚新概念，前文已展开的内容绝不选。',
    trap: '接语题误选概括全文的主旨项，把「接下来讲什么」答成「上文讲了什么」。'
  },
  '判断·翻译与推理': {
    what: '「只有才/除非否则」后推前，「如果就」前推后；串联逆否，选言否定一项推另一项。',
    trap: '否前推否后、肯后推肯前；把「或者」当成「且」。'
  },
  '判断·论证削弱': {
    what: '拆开「论据 P → 论点 C」：最优选因果倒置、拆桥或指出样本基数偏差/他因。',
    trap: '选成话题跑偏到无关背景的选项，或举个例无法否定普遍统计结论。'
  },
  '判断·论证加强': {
    what: '论据论点概念跨度大选搭桥（同含 P 与 C）；实验因果选「无 P 则无 C」对照排他因。',
    trap: '把单纯举例或重复题干已给前提的选项误认为强支持。'
  },
  '判断·图形推理': {
    what: '元素相同看位置，相似看叠加，相异必按「对称性 → 一笔画(奇点) → 面/线」秒扫。',
    trap: '45 秒看不出规律还死盯不放，直接挤占后方资料分析时间。'
  },
  '判断·定义判断': {
    what: '拆出「主体、客体、条件、方式、目的」，用严格排除法比对 4 个选项画风。',
    trap: '靠生活常识猜测定义含义而忽略题干括号内或限定定语。'
  },
  '判断·类比推理': {
    what: '先定逻辑外延（全同/并列/包容/交叉），同级排不下再比对二级对应（必然/或然、材料/工艺）。',
    trap: '只看字面有关就乱选，忘记纵向造句验证词性与主动被动结构一致。'
  },
  '数量·方程与比例': {
    what: '行测性价比最高的拿分题池，靠和差倍比设份数、整除倍数因子与选项代入。',
    trap: '遇复杂不定方程不代入选项验证；舍不得在超 90 秒的难题上止损。'
  },
  '数量·排列与概率': {
    what: '先判有序无序，高频考相邻捆绑、不相邻插空与「先定一个再算另一个」条件概率。',
    trap: '复杂概率正面死算分子分母，忘了用「固定第一个看剩余位置」3 秒秒杀。'
  },
  '数量·行程与工程': {
    what: '工程设公倍数赋总量为整数；行程抓同时间速度比=路程比、同路程速度时间反比。',
    trap: '硬设多个未知数强解方程，3 分钟做不完拖垮整卷节奏。'
  },
  '政治理论': {
    what: '紧扣最新全会/重要论述原始表述与关键词对应，靠「绝对化/张冠李戴」排错。',
    trap: '把政策方针的目标、主体与阶段时间点混记，纠结超 30 秒不果断止损。'
  },
  '常识判断': {
    what: '20 秒一题只拿确定分：科技/法律/地理优先用排除法与生活物理规律定项。',
    trap: '在完全没背过的冷门史实上死想超 1 分钟，白白烧掉资料分析的拿分时间。'
  }
};

const TOPIC_DEEP = {
  'm-ratio': { what: '围绕连比转化、多轮涨跌与利润折扣，常作条充比例判真。', trap: '无绝对量时求具体金额直接判不充分，求比例看能否消元。' },
  'm-work': { what: '设总量为时间公倍数转整数效率；注意交替合作周期余数。', trap: '交替合作最后半个周期漏按甲/乙顺序拆解。' },
  'm-move': { what: '抓同时刻路程比=速度比与往返/环形相遇追及全程倍数。', trap: '流水行船往返平均速度 (v²-u²)/v 恒小于静水速 v。' },
  'm-avg': { what: '两群体混合直接十字交叉得人数比；容斥分清只两项与至少两项。', trap: '总均值偏重哪方哪方基数大，忌硬设多组均值方程。' },
  'm-eqapp': { what: '利润最值二次函数求顶点，整数限定的取最近邻；不定方程用奇偶整除。', trap: '利润函数整数点最值取错整点；未知数正整数限制未利用。' },
  'm-real': { what: '绝对值距离和差最值、非负性累加为 0 及质数偶性锁 2。', trap: '去绝对值未讨论正负号或漏验非负项同时为 0。' },
  'm-alg': { what: '余式定理代入除式零点、因式分解与分式齐次特值。', trap: '除式为二次时余式需设为 ax+b，忌只代单个根。' },
  'm-ineq': { what: '均值不等式求最值、分式移项通分与一元二次恒成立 Δ≤0。', trap: '用均值或韦达前漏验 Δ≥0 及等号能否在区间内取到。' },
  'm-seq': { what: '等差中项/Sₙ 极值与等比连续 k 项和成等比、无穷递缩求和。', trap: '等比忘讨论 q=1；已知 Sₙ 求 aₙ 忘验 n=1 是否合并。' },
  'm-plane': { what: '不规则阴影用扇形±三角形割补；三角形借相似比平方与等高底比。', trap: '阴影硬求坐标算面积；忽略平行线带来的相似比。' },
  'm-ana': { what: '点线距 d 与半径 r 比大小判相切/弦长；同侧对称翻折连线求最短。', trap: '联立曲线方程算 Δ 耗时；求切线漏算垂直 x 轴一条。' },
  'm-solid': { what: '长方体外接球直径=体对角线 √(a²+b²+c²)；表面最短路径展开求斜边。', trap: '正方体外接球直径错算成面对角线 √2a。' },
  'm-comb': { what: '捆绑/插空/同素隔板/错排数及「至多至少」正难则反。', trap: '异素均分忘除以组数全排；相邻问题漏乘内部排列。' },
  'm-prob': { what: '古典概型结合正难则反 1−P(反)、独立事件打满 k 局胜出与分房。', trap: '比赛决胜局最后一局必须是胜方获胜，不可乱全排。' },
  'm-stat': { what: '线性缩放 y=kx+b 对均值/标准差(×|k|)/方差(×k²)影响与中位数比较。', trap: '整体加减常数改变均值但不改方差；乘负常数注意方差为正。' },
  'l-cond': { what: '箭矢翻译「只有才/除非否则」后半句推前半句，再连锁求逆否。', trap: '错把充分当必要箭头画反；读材料代入主观常识而非严格符号。' },
  'l-truth': { what: '一找矛盾（必一真一假），二绕开看其余（全真/假），三回判真假。', trap: '把「有的不是」与「有的是」当矛盾（实为下反对必有一真）。' },
  'l-order': { what: '抓跨度、捆绑与两端位置限制，单问直接用死条件排除选项。', trap: '单问全排列穷举；漏掉「相邻」包含左右两种可能。' },
  'l-match': { what: '锚定出现次数最多/否定最多的元素，抓名额缺口算必淘汰人数。', trap: '从第 1 句顺推卡死；漏掉「至多选 1」对名额的压缩。' },
  'l-num': { what: '行列十字交叉唯一性与总和/总积分守恒建立不等式链锁死唯一值。', trap: '未统计全盘总数守恒就直接瞎试空格。' },
  'l-weak': { what: '优先找因果倒置、对照组基数偏差与直接切断论据 P→论点 C。', trap: '被与结论关键词无关的干扰细节带偏。' },
  'l-sup': { what: '概念跨度选搭桥（同含 P 与 C）；实验因果选空白对照「无P无C」。', trap: '把重复论据当强支持。' },
  'l-assm': { what: '取反代入题干检验是否瞬间崩塌，优先概念搭桥与可行无干扰项。', trap: '混淆必要条件（没它不行）与过强充分条件（有它必行）。' },
  'l-expl': { what: '同时兼顾「虽然A，但是B」反差双方给出合理第三差异因。', trap: '单边否认题干已给事实，或只解释一面未说明反差。' },
  'l-struct': { what: '用字母抽象推理形式，严盯量词（所有/有的）与正负肯定方向。', trap: '被具体生活题材相似误导，未核对逻辑量词结构。' },
  'l-infer': { what: '严守从弱原则（可能/有的优于必然），防比例直接外推绝对数量。', trap: '将「某比例较高」脑补成「该群体绝对人数更多」。' }
};

function deepOf(subj, tid, subName) {
  if (subName && EXAM_DEEP[subName]) return EXAM_DEEP[subName];
  if (TOPIC_DEEP[tid]) return TOPIC_DEEP[tid];
  const fallbackTip = subTip(subj, tid, subName);
  return {
    what: fallbackTip || topicName(subj, tid),
    trap: '避免无止损纠结，优先识别题干核心结构与反向排除。'
  };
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
  if (!q.sub) q.sub = classifySub(subj, q);
  if (!q._toks) q._toks = extractTokens(q);
  const sk = q.t + '|' + q.sub;
  const SL = d.subLaws[sk];
  const sim = function (x) {
    let sc = x.sub === q.sub ? 6 : 0;
    if (x.kind === q.kind) sc += 1.5;
    if (q._toks) q._toks.forEach(t => { if (x._toks && x._toks.has(t)) sc += 1.8; });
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
    if (slip) {
      c.st = Math.max(pd.st0, 2);
      c.fsS = Math.max(c.fsS || 0, 2.5);
      c.due = Math.min(c.due, Date.now() + 3 * DAY);
    }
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
      c.fsS = Math.max(c.fsS || 0, 2.5);
      c.due = Date.now() + 3 * DAY;
      eloShift(subj, c.t, 0.18, 0.03);
    } else {
      c.st = 0;
      c.fsS = 0.6;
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
  if (c && c.kind === 'slip') return { slip: true, label: '已标手滑 ⇄' };
  if (c && c.kind === 'gap') return { slip: false, label: '知识漏洞 ⇄' };
  if (pd && pd.post >= 0.55) return { slip: true, label: '疑似手滑 · 改漏洞' };
  return { slip: false, label: '改手滑' };
}

function migrateElo() {
  if (S.elo) return;
  S.elo = {};
  Object.keys(S.tp || {}).forEach(subj => Object.keys(S.tp[subj]).forEach(t => S.tp[subj][t].forEach(x => eloUpdate(subj, t, x.lv, x.r))));
}
migrateElo();

/* ───────────── 掌握度 · 预估分 · 最短时间提分 ROI ───────────── */
function tpList(subj, tid) { return ((S.tp[subj] || {})[tid]) || []; }
function mastery(subj, tid) { const t = topicsOf(subj).find(x => x.id === tid); return t ? sig(theta(subj, tid) - lvB(t.lv)) : 0.5; }
function leak(subj, t) {
  if (typeof t === 'string') t = topicsOf(subj).find(x => x.id === t);
  return t ? t.w * (1 - mastery(subj, t.id)) * SUBJ[subj].pts : 0;
}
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
/* 题目四级难度语义与徽章 */
const LV_META = {
  1: { n: 1, label: '基础', cls: 'lv-1' },
  2: { n: 2, label: '中档', cls: 'lv-2' },
  3: { n: 3, label: '进阶', cls: 'lv-3' },
  4: { n: 4, label: '压轴', cls: 'lv-4' }
};
function lvMeta(lv) { return LV_META[clamp(Math.round(+lv || 2), 1, 4)] || LV_META[2]; }
function lvBadge() { return ''; }
/* 高价值目标考点:优先锁定分值权重高 × 提分空间大 × 易抢分的前 5 核心粮仓 */
function highValueTopics(subj, count) {
  const ts = topicsOf(subj);
  const k = Math.min(ts.length, count || Math.max(4, Math.ceil(ts.length * 0.42)));
  return ts.slice().sort((a, b) => {
    const sa = topicROI(subj, a) * (1 + (a.w || 1) / 5) * (stage(subj, a.id).k === 4 ? 0.35 : 1);
    const sb = topicROI(subj, b) * (1 + (b.w || 1) / 5) * (stage(subj, b.id).k === 4 ? 0.35 : 1);
    return sb - sa;
  }).slice(0, k);
}

/* ───────────── 极简 FSRS 遗忘概率调度 ───────────── */
const FSRS_LEGACY_S = [0.8, 1.8, 4.0, 9.0, 20.0, 42.0];
function fsrsStab(c) {
  if (c && typeof c.fsS === 'number' && isFinite(c.fsS) && c.fsS > 0) return c.fsS;
  return FSRS_LEGACY_S[clamp((c && c.st) || 0, 0, FSRS_LEGACY_S.length - 1)];
}
function fsrsRecall(c, now) {
  if (!c || !c.last) return 0.5;
  const dt = Math.max(0, ((now || Date.now()) - c.last) / DAY);
  return Math.pow(1 + dt / (9 * fsrsStab(c)), -1);
}
function fsrsNext(prev, grade, lv, sprint, now) {
  const g = clamp(grade | 0, 1, 4);
  const rTgt = sprint ? 0.88 : 0.85;
  let s, d;
  if (!prev) {
    s = [0.6, 1.8, 3.8, 7.5][g - 1];
    d = clamp(5.0 + ((lv || 2) - 2) * 0.85 - (g - 3) * 0.85, 1.5, 9.5);
  } else {
    const prevS = fsrsStab(prev);
    const prevD = (typeof prev.fsD === 'number' && isFinite(prev.fsD))
      ? prev.fsD : clamp(5.0 + ((lv || 2) - 2) * 0.85, 1.5, 9.5);
    const R = fsrsRecall(prev, now);
    d = clamp(prevD - 0.65 * (g - 3) + 0.1 * (5 - prevD), 1.0, 10.0);
    if (g === 1) {
      s = clamp(Math.pow(prevS, 0.45) * 0.55, 0.5, 2.2);
    } else {
      const gMul = g === 2 ? 0.65 : g === 4 ? 1.35 : 1.0;
      const gain = 1 + 0.45 * (11 - d) * Math.pow(prevS, -0.22) * (Math.exp(1.1 * (1 - R)) - 1 + 0.35) * gMul;
      s = clamp(prevS * Math.max(g === 2 ? 1.05 : 1.2, gain), 0.8, 90);
    }
  }
  const days = g === 1
    ? (sprint ? 0.5 : 1.0)
    : clamp(Math.round(9 * s * (1 / rTgt - 1) * 10) / 10, 0.5, sprint ? 21 : 45);
  return { fsS: Math.round(s * 100) / 100, fsD: Math.round(d * 100) / 100, days: days };
}

/* ───────────── 推题引擎 2.0:真题母题出发 + 模拟例题同构调用 ───────────── */
function dayKey(t) { const d = new Date(t || Date.now()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function dueCards(subj) {
  const now = Date.now();
  const rCut = (!S || S.sprint !== false) ? 0.88 : 0.85;
  return Object.keys(S.cards).filter(id => {
    const c = S.cards[id];
    return c && c.s === subj && !c.rm && (c.due <= now || fsrsRecall(c, now) <= rCut);
  }).sort((a, b) => fsrsRecall(S.cards[a], now) - fsrsRecall(S.cards[b], now));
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
  // 高价值目标模式：锚定 0.72–0.84 黄金抢分区（稳拿高分，不强推低产出压轴黑洞）
  if (S && S.extreme) return lose >= 2 ? 0.84 : win >= 3 ? 0.70 : 0.78;
  return lose >= 2 ? 0.85 : win >= 3 ? 0.62 : 0.72;
}
function markShown(subj, ids) {
  if (!S || !ids || !ids.length) return;
  S.recentShown = S.recentShown || {};
  S.recentShown[subj] = (S.recentShown[subj] || []).filter(x => ids.indexOf(x) < 0).concat(ids).slice(-60);
}
function subStat(subj, subName) {
  const raw = S && S.subStats && S.subStats[subj + '|' + subName];
  if (!raw || !raw.n) return { n: 0, ok: 0, acc: 0.5, slowRate: 0, avgSec: 0 };
  return {
    n: raw.n, ok: raw.ok,
    acc: raw.ok / raw.n,
    slowRate: raw.slow / raw.n,
    avgSec: raw.totSec / raw.n
  };
}
function dsBiasAns() {
  const list = Array.isArray(S && S.dsErr) ? S.dsErr.slice(-15) : [];
  if (list.length < 2) return null;
  let missC = 0, missD = 0, overC = 0;
  list.forEach(x => {
    if (!x) return;
    if (x.a === 'C' && (x.p === 'A' || x.p === 'B' || x.p === 'E')) missC++;
    if (x.a === 'D' && (x.p === 'A' || x.p === 'B')) missD++;
    if ((x.a === 'A' || x.a === 'B' || x.a === 'E') && x.p === 'C') overC++;
  });
  if (missD >= 2 && missD >= missC) return { target: 'D', label: '条充易漏判(2)' };
  if (missC >= 2) return { target: 'C', label: '条充易漏联合' };
  if (overC >= 2) return { target: 'E', label: '条充易伪联合' };
  return null;
}
function weakNeighborBoost(subj, tid) {
  const edges = (typeof TOPIC_EDGES !== 'undefined' && TOPIC_EDGES[subj]) || [];
  let w = 0;
  edges.forEach(([a, b]) => {
    const nbr = a === tid ? b : b === tid ? a : null;
    if (nbr && tpList(subj, nbr).length && mastery(subj, nbr) < 0.55) w++;
  });
  return 1 + Math.min(3, w) * 0.12;
}
/* 在某考点(或指定二级母型 opt.sub)里挑最匹配的题:
   加入二级母型实时薄弱加权、数学条充偏误靶向、短期曝光降权(-4.5)、组内母型去重(-1.6)、Top-6 Softmax 温度采样 */
function bestIn(d, subj, tid, target, used, opt) {
  opt = opt || {};
  const cands = [];
  const now = Date.now();
  const shown = (S && S.recentShown && S.recentShown[subj]) || [];
  const subSet = opt.usedSubs ? (opt.usedSubs instanceof Set ? opt.usedSubs : new Set(opt.usedSubs)) : null;
  const dsBias = subj === 'math' ? dsBiasAns() : null;
  const scan = fresh => d.qs.forEach(function (q) {
    if (q.t !== tid || q.skip || used.has(q.id)) return;
    if (opt.sub && q.sub && q.sub !== opt.sub) return;
    const c = S.cards[q.id];
    if (fresh ? c : (!c || c.due <= now + DAY)) return;
    const qlv = clamp(Math.round(+q.lv || 2), 1, 4);
    if (opt.minLv && qlv < opt.minLv) return;
    if (opt.maxLv && qlv > opt.maxLv) return;
    const exMode = !!(S && S.extreme);
    // 高价值目标模式：默认屏蔽 L4 压轴黑洞，把火力集中在 L1–L3 高频必拿分
    if (exMode && !opt.allowBoss && qlv >= 4) return;
    if (opt.real && !q.real) return;
    if (opt.mockOnly && q.real) return;
    const sp = !S || S.sprint !== false;
    const sk = q.t + '|' + (q.sub || '');
    const realN = (d.subLaws && d.subLaws[sk]) ? d.subLaws[sk].realN : 0;
    const subFreq = realN ? Math.min(exMode ? 2.8 : 1.2, realN * (exMode ? 0.22 : 0.08)) : 0;
    const hvLvBoost = exMode ? (qlv === 2 ? 1.35 : qlv === 1 ? 1.05 : qlv === 3 ? 0.35 : -3.0) : 0;
    const stSub = q.sub ? subStat(subj, q.sub) : { n: 0, acc: 0.5, slowRate: 0 };
    const subWeakBoost = stSub.n >= 1
      ? (stSub.acc < 0.65 ? (1 - stSub.acc) * (exMode ? 2.8 : 2.4) : (stSub.n >= 4 && stSub.acc >= 0.85 && stSub.slowRate < 0.2 ? -1.4 : 0))
        + (stSub.slowRate > 0.35 ? (exMode ? 1.3 : 0.8) : 0)
      : 0;
    const dsBoost = (dsBias && q.kind === 'cond' && q.ans === dsBias.target) ? 1.1 : 0;
    const shownPen = shown.indexOf(q.id) >= 0 ? 4.5 : 0;
    const subPen = (subSet && q.sub && subSet.has(q.sub)) ? 1.6 : 0;
    const sc = -Math.abs(pWin(subj, q) - target) * (exMode ? 4.2 : 5)
      + (opt.mockOnly ? (!q.real ? 2.0 : 0) : (q.real ? (exMode ? 2.8 : sp ? 1.8 : 0.8) : 0))
      + subFreq
      + hvLvBoost
      + subWeakBoost
      + dsBoost
      + ((q.y || 2014) - 2010) / (sp ? 20 : 40)
      + (exMode && q.real && (q.y || 0) >= 2018 ? 0.8 : 0)
      - shownPen - subPen
      - (fresh ? 0 : 1 + (now - c.last < (sp ? 3 : 7) * DAY ? 1 : 0));
    cands.push({ q: q, sc: sc });
  });
  scan(true);
  if (!cands.length && !opt.noReuse) scan(false);
  if (cands.length) {
    cands.sort((a, b) => b.sc - a.sc);
    const top = cands.slice(0, 6);
    const maxSc = top[0].sc;
    let sum = 0;
    const ws = top.map(x => { const w = Math.exp((x.sc - maxSc) / 0.65); sum += w; return w; });
    let r = Math.random() * sum;
    for (let i = 0; i < top.length; i++) {
      r -= ws[i];
      if (r <= 0) return top[i].q;
    }
    return top[0].q;
  }
  if (opt.sub) return bestIn(d, subj, tid, target, used, Object.assign({}, opt, { sub: null }));
  if (opt.mockOnly) return bestIn(d, subj, tid, target, used, Object.assign({}, opt, { mockOnly: false }));
  if (opt.real) return bestIn(d, subj, tid, target, used, Object.assign({}, opt, { real: false }));
  if (S && S.extreme && !opt.allowBoss) return bestIn(d, subj, tid, target, used, Object.assign({}, opt, { allowBoss: true }));
  return null;
}
function biasOf(subj, tid) { const b = (S.bias || {})[subj + '|' + tid]; return b && b.until > Date.now() ? b.f : 1; }
function priority(subj, t) {
  const n = tpList(subj, t.id).length, recent = ((S.recentFocus || {})[subj] || []);
  const tired = recent.filter(f => f.indexOf(t.id) >= 0).length;
  const spBoost = (!S || S.sprint !== false) ? (0.75 + t.w / 3) : 1;
  return topicROI(subj, t) * spBoost * (1 + 0.8 / Math.sqrt(n + 1)) * Math.pow(0.6, tired) * biasOf(subj, t.id) * weakNeighborBoost(subj, t.id);
}
function focusTopics(subj) {
  if (S && S.extreme) {
    return highValueTopics(subj, 4).map(t => t.id);
  }
  const tested = topicsOf(subj).filter(t => tpList(subj, t.id).length);
  const pool = tested.filter(t => biasOf(subj, t.id) > 0.4);
  return (pool.length ? pool : tested).sort((a, b) => priority(subj, b) - priority(subj, a)).slice(0, 2).map(t => t.id);
}
function chooseNext(cur, d) {
  const subj = cur.subj, used = new Set(cur.ids), k = cur.ids.length, tgt = flowTarget(cur);
  if (!d._indexed) indexBank(d, subj);
  const usedSubs = new Set(cur.ids.map(id => d.byId[id] && d.byId[id].sub).filter(Boolean));
  const pick = (q, tag) => {
    if (q) {
      if (tag) (cur.tags = cur.tags || {})[q.id] = tag;
      markShown(subj, [q.id]);
    }
    return q;
  };

  // 0. 用户手动点击「插入下一题练」的同源模拟例题或真题
  if (cur.injectId && !used.has(cur.injectId) && d.byId[cur.injectId]) {
    const iq = d.byId[cur.injectId]; cur.injectId = null;
    cur.n = Math.max(cur.n, cur.ids.length + 1);
    return pick(iq, iq.real ? '同源真题' : '调用例题');
  }
  // 1. 刚答错真题 → 优先调用同母型例题/真题立即补刀（若 cur.realOnly 则严格只补真题，绝不混入模拟题）
  if (cur.pendVar) {
    const t = cur.pendVar, q0 = cur.pendQ && d.byId[cur.pendQ], isKill = !!cur.killLoop;
    cur.pendVar = null; cur.pendQ = null; cur.killLoop = 0;
    const tagKill = '同型 · ' + ((q0 && q0.sub) || '巩固');
    if (q0 && d._indexed) {
      const linked = getLinkedCases(d, subj, q0);
      const hit = cur.realOnly
        ? (linked.reals.find(x => !used.has(x.id) && !S.cards[x.id]) || linked.reals.find(x => !used.has(x.id)))
        : (linked.mocks.find(x => !used.has(x.id) && !S.cards[x.id]) || linked.mocks.find(x => !used.has(x.id))
          || linked.reals.find(x => !used.has(x.id) && !S.cards[x.id]));
      if (hit) {
        cur.n++;
        if (!isKill && !cur.realOnly) cur.verifySub = { t: t, sub: q0.sub, after: k + 2 };
        return pick(hit, isKill ? tagKill : (hit.real ? '同型真题' : ('同型例题 · ' + (q0.sub || '变式'))));
      }
    }
    const vOpt = cur.realOnly
      ? { sub: q0 && q0.sub, real: true, noReuse: true, usedSubs: usedSubs }
      : { sub: q0 && q0.sub, mockOnly: !isKill, noReuse: true, usedSubs: usedSubs };
    const v = bestIn(d, subj, t, isKill ? 0.72 : 0.84, used, vOpt)
      || (!cur.realOnly ? bestIn(d, subj, t, isKill ? 0.72 : 0.84, used, { noReuse: true, usedSubs: usedSubs }) : null);
    if (v && (!cur.realOnly || v.real)) { cur.n++; return pick(v, isKill ? tagKill : (v.real ? '同型真题' : '同型例题')); }
  }
  // 1b. 做完同型模拟例题隔 1 题后:用一道同母型真题验收闭环
  if (cur.verifySub && k >= cur.verifySub.after) {
    const vs = cur.verifySub; cur.verifySub = null;
    const vq = bestIn(d, subj, vs.t, 0.72, used, { sub: vs.sub, real: true, noReuse: true, usedSubs: usedSubs });
    if (vq) return pick(vq, '母题验收 · ' + vs.sub);
  }
  // 2. 考点/母型专练模式
  if (cur.tid) {
    if (k === cur.n - 1) {
      const b = S.extreme
        ? bestIn(d, subj, cur.tid, 0.72, used, { sub: cur.sub, maxLv: 3, real: true, noReuse: true, usedSubs: usedSubs })
        : bestIn(d, subj, cur.tid, 0.48, used, { sub: cur.sub, minLv: 3, real: true, noReuse: true, usedSubs: usedSubs, allowBoss: true });
      if (b) { cur.boss = b.id; return pick(b, S.extreme ? '必拿验收' : '压轴母题'); }
    }
    // 专练节奏:先上真题母题,每第 3 题穿插一道同母型模拟例题巩固
    const wantMock = cur.sub && k % 3 === 2;
    return pick(bestIn(d, subj, cur.tid, tgt, used, { sub: cur.sub, mockOnly: wantMock, usedSubs: usedSubs }), wantMock ? '配套例题' : (cur.sub || (S.extreme ? '高价值专练' : '专练')));
  }
  // 3. 待测考点优先补全（高价值模式只摸高分值核心粮仓，给 L1-L2 高频真题）
  const scoutPool = S.extreme ? highValueTopics(subj, 5) : topicsOf(subj);
  const scout = scoutPool.filter(t => !tpList(subj, t.id).length && !cur.ids.some(id => d.byId[id].t === t.id))
    .sort((a, b) => b.w - a.w);
  if (scout.length) {
    const pickScout = S.extreme ? scout[0] : scout[Math.floor(Math.random() * Math.min(4, scout.length))];
    return pick(bestIn(d, subj, pickScout.id, S.extreme ? 0.78 : 0.6, used, { real: true, maxLv: S.extreme ? 2 : 4, usedSubs: usedSubs }), S.extreme ? '高价值摸底' : '待测');
  }
  // 4. 到期错题回炉(每 3 题插 1 道; 高价值模式跳过 L4 偏难黑洞)
  if (k % 3 === 1 && (cur.rev || 0) < 3) {
    const due = dueCards(subj).filter(id => {
      if (used.has(id) || !d.byId[id]) return false;
      if (S.extreme && (d.byId[id].lv || 2) >= 4) return false;
      return true;
    });
    if (due.length) { cur.rev = (cur.rev || 0) + 1; return pick(d.byId[due[0]], S.extreme ? '高价值复查' : '定期复查'); }
  }
  const focus = cur.focus && cur.focus.length ? cur.focus : (cur.focus = focusTopics(subj));
  // 5. 心流保温(常规模式) / 限时提速抢分(高价值模式优先提速慢答题)
  const done = cur.ids.filter(id => cur.ans[id]), acc = done.filter(id => cur.ans[id].ok).length / (done.length || 1);
  if (S.extreme && (k === 3 || k === 6)) {
    const sl = slowIds(subj).filter(id => !used.has(id) && d.byId[id] && (d.byId[id].lv || 2) <= 3);
    if (sl.length) { cur.slowHit = 1; return pick(d.byId[sl[0]], '提速抢分'); }
  }
  if (!S.extreme && (tgt === 0.85 || k === 5 || (done.length >= 4 && acc < 0.6 && k % 2 === 1))) {
    const warm = topicsOf(subj).filter(t => tpList(subj, t.id).length && focus.indexOf(t.id) < 0)
      .sort((a, b) => mastery(subj, b.id) - mastery(subj, a.id)).slice(0, 3);
    if (warm.length) {
      const q = bestIn(d, subj, warm[Math.floor(Math.random() * warm.length)].id, 0.85, used, { real: true, usedSubs: usedSubs });
      if (q) return pick(q, '手感保温');
    }
  }
  // 5b. 限时提速回炉:第 7 题穿插 1 道会做但超时的题
  if (k === 6 && !cur.slowHit) {
    const sl = slowIds(subj).filter(id => !used.has(id) && d.byId[id]);
    if (sl.length) { cur.slowHit = 1; return pick(d.byId[sl[0]], '提速回炉'); }
  }
  // 6. 组末收官：常规模式压轴真题 / 高价值模式核心必拿真题验收（不推 L4 黑洞）
  if (k === cur.n - 1) {
    if (S.extreme) {
      const hvList = highValueTopics(subj, 4);
      for (let hi = 0; hi < hvList.length; hi++) {
        const b = bestIn(d, subj, hvList[hi].id, 0.74, used, { maxLv: 3, real: true, noReuse: true, usedSubs: usedSubs });
        if (b) { cur.boss = b.id; return pick(b, '核心必拿验收'); }
      }
    } else {
      const sp = !S || S.sprint !== false;
      const bossTgt = sp ? 0.60 : 0.45;
      let b = null, bd = 1e9;
      topicsOf(subj).filter(t => tpList(subj, t.id).length).forEach(function (t) {
        const q = bestIn(d, subj, t.id, bossTgt, used, { minLv: sp ? 2 : 3, real: true, noReuse: true, usedSubs: usedSubs, allowBoss: true });
        if (q && Math.abs(pWin(subj, q) - bossTgt) < bd) { bd = Math.abs(pWin(subj, q) - bossTgt); b = q; }
      });
      if (b) { cur.boss = b.id; return pick(b, '压轴真题'); }
    }
  }
  // 7. 主攻高 ROI 考点的真题母题
  const order = focus.length ? focus : topicsOf(subj).map(t => t.id);
  const t = S.extreme ? order[k % order.length] : order[k % 3 === 2 && order[1] ? 1 : 0];
  const mq = bestIn(d, subj, t, tgt, used, { real: true, usedSubs: usedSubs }) || bestIn(d, subj, t, tgt, used, { usedSubs: usedSubs }) ||
    topicsOf(subj).map(x => bestIn(d, subj, x.id, tgt, used, { usedSubs: usedSubs })).filter(Boolean)[0] || null;
  return pick(mq, S.extreme ? (mq && mq.real ? '高价值母题' : '高价值例题') : (mq && mq.real ? '高频母题' : '强化例题'));
}

/* ───────────── 作答记录 ───────────── */
const WRONG_THINK_SEC = 60;
function record(subj, q, pick, secs) {
  const stdSec = targetSecOf(subj, q);
  const ok = pick === q.ans, slow = secs > stdSec * 1.25;
  const realWrong = !ok && (secs || 0) >= WRONG_THINK_SEC;
  learnPace(subj, q, secs, ok);
  const r = ok ? (slow ? 0.75 : 1) : 0;
  const c = S.cards[q.id];
  const now = Date.now();
  pendOf(subj).filter(pd => pd.t === q.t).forEach(function (pd) {
    if (pd.id === q.id) { if (now - pd.at > 18 * 3600e3) evidence(subj, pd, ok ? EV.reOk : EV.reBad, true); }
    else if (!pd.sib) { pd.sib = 1; evidence(subj, pd, ok ? EV.sibOk : EV.sibBad); }
  });
  let st, nextW, nextKind, nextRm, fs;
  const sp = !S || S.sprint !== false;
  if (ok) {
    st = !c ? (slow ? 2 : 4) : Math.min(c.st + 1, 5);
    nextW = c ? c.w : 0;
    nextKind = c ? c.kind : undefined;
    nextRm = c ? c.rm : undefined;
    const grade = slow ? 2 : (secs > 0 && secs <= stdSec * 0.65) ? 4 : 3;
    fs = fsrsNext(c, grade, q.lv, sp, now);
  } else if (realWrong) {
    st = 0;
    nextW = (c ? c.w : 0) + 1;
    nextKind = 'gap';
    nextRm = 0;
    fs = fsrsNext(c, 1, q.lv, sp, now);
  } else {
    // 隐藏判定：持续思考不足 60 秒选错不计入错题（旧错题保持原状态不被清除）
    st = c ? c.st : 1;
    nextW = c ? c.w : 0;
    nextKind = c ? c.kind : undefined;
    nextRm = c ? c.rm : undefined;
    fs = { days: c ? Math.max(1, Math.round((c.due - now) / DAY) || 1) : 1, fsS: (c && c.fsS) || 1, fsD: (c && c.fsD) || 5 };
  }
  S.cards[q.id] = {
    s: subj, t: q.t, st: st, due: now + fs.days * DAY, n: (c ? c.n : 0) + 1,
    ok: (c ? c.ok : 0) + (ok ? 1 : 0), w: nextW,
    last: now, p: pick, kind: nextKind, rm: nextRm,
    lastSec: Math.round(secs), slow: ok ? (slow ? 1 : 0) : (c && c.slow ? 1 : 0),
    fsS: fs.fsS, fsD: fs.fsD
  };
  S.subStats = S.subStats || {};
  const subKey = subj + '|' + (q.sub || q.t);
  const ss = S.subStats[subKey] || { n: 0, ok: 0, slow: 0, totSec: 0, last: 0 };
  ss.n++;
  if (ok) ss.ok++;
  if (slow) ss.slow++;
  ss.totSec += Math.round(Math.max(0, secs || 0));
  ss.last = now;
  S.subStats[subKey] = ss;
  if (subj === 'math' && q.kind === 'cond' && realWrong && pick) {
    S.dsErr = Array.isArray(S.dsErr) ? S.dsErr : [];
    S.dsErr.push({ p: pick, a: q.ans, at: now });
    if (S.dsErr.length > 30) S.dsErr = S.dsErr.slice(-30);
  }
  (S.tp[subj] = S.tp[subj] || {});
  const L = S.tp[subj][q.t] = (S.tp[subj][q.t] || []).concat([{ r: ok ? r : (realWrong ? 0 : 0.4), lv: q.lv }]).slice(-20);
  if (ok) eloUpdate(subj, q.t, q.lv, r);
  else if (realWrong) {
    eloUpdate(subj, q.t, q.lv, 0, 1);
    const P = pendOf(subj);
    P.slice().forEach(pd => { if (pd.id === q.id) settle(subj, pd); });
  }
  const dk = dayKey();
  S.days[dk] = (S.days[dk] || 0) + 1;
  if (window.AV_MAC_REC && typeof window.AV_MAC_REC.recordEvent === 'function') {
    const usedElim = S.cur && S.cur.elim && S.cur.elim[q.id] ? Object.keys(S.cur.elim[q.id]).length : 0;
    window.AV_MAC_REC.recordEvent({
      id: q.id,
      subj: subj,
      topic: q.t,
      ok: ok,
      sec: Math.max(1, secs || 30),
      stdSec: stdSec,
      usedElim: usedElim
    });
  }
  return { ok: ok, slow: slow, realWrong: realWrong, n: L.length };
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

/* ───────────── 单位时间得分率（分/分钟）与考场止损账单 ───────────── */
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
const _pendingTypeset = new Map();
let _typesetScheduled = false;
function flushPendingTypeset() {
  if (!window.renderMathInElement) return false;
  _pendingTypeset.forEach((compact, n) => { if (n && n.isConnected) typeset(n, compact); });
  _pendingTypeset.clear();
  return true;
}
let _katexP = null;
function ensureKaTeX(urgent) {
  if (window.renderMathInElement) return Promise.resolve();
  if (_katexP) return _katexP;
  const loadOne = (src, prio) => new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    try { if (prio) s.fetchPriority = prio; } catch (e) {}
    s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
  const p = urgent ? 'high' : 'low';
  _katexP = loadOne('vendor/katex/katex.min.js', p)
    .then(() => loadOne('vendor/katex/auto-render.min.js', p))
    .then(() => { flushPendingTypeset(); })
    .catch(() => { _katexP = null; });
  return _katexP;
}
if (typeof window !== 'undefined') {
  const warmKaTeX = () => {
    const idle = window.requestIdleCallback || (fn => setTimeout(fn, 600));
    idle(() => { ensureKaTeX(false); });
  };
  if (document.readyState === 'complete') warmKaTeX();
  else window.addEventListener('load', warmKaTeX, { once: true });
}
let _tsGen = 0;
function typesetChunked(container, sel, compact) {
  if (!container) return;
  const items = Array.from(container.querySelectorAll(sel));
  if (!items.length) return;
  const gen = ++_tsGen;
  const FIRST = 12, STEP = 10;
  items.slice(0, FIRST).forEach(el => typeset(el, compact));
  if (items.length <= FIRST) return;
  let pos = FIRST;
  const pump = () => {
    if (gen !== _tsGen || !container.isConnected) return;
    const end = Math.min(items.length, pos + STEP);
    for (let i = pos; i < end; i++) typeset(items[i], compact);
    pos = end;
    if (pos < items.length) requestAnimationFrame(pump);
  };
  requestAnimationFrame(pump);
}
window.avPrintHtml = function (title, bodyHtml) {
  const root = document.getElementById('avPrintRoot');
  if (!root) { toast('打印容器未就绪'); return false; }
  const prevTitle = document.title;
  root.innerHTML = bodyHtml || '';
  document.body.classList.add('av-printing');
  if (title) document.title = title;
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.body.classList.remove('av-printing');
    root.innerHTML = '';
    document.title = prevTitle;
  };
  window.addEventListener('afterprint', cleanup, { once: true });
  try { window.print(); } catch (e) { cleanup(); return false; }
  setTimeout(cleanup, 1500);
  return true;
};
function typeset(node, compact) {
  if (!node) return node;
  if (window.renderMathInElement) {
    const opt = {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false }
      ],
      throwOnError: false
    };
    if (!compact) opt.macros = { '\\frac': '\\dfrac' };
    window.renderMathInElement(node, opt);
  } else {
    _pendingTypeset.set(node, !!compact);
    ensureKaTeX(true);
  }
  return node;
}
const $app = app;
function el(tag, cls, inner) { const n = document.createElement(tag); if (cls) n.className = cls; if (inner != null) n.innerHTML = inner; return n; }
function load(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 隐私模式 */ } }
function themeToggle() { return document.createTextNode(''); }
const STYLES = [['swiss', '瑞士蓝'], ['forest', '松林绿'], ['ink', '宣纸墨']];
const STYLE_TC = { nailong: ['#fff8e5', '#201b14'], swiss: ['#f7f8fa', '#111317'], forest: ['#f4f7f5', '#101614'], ink: ['#f4f1ea', '#141413'] };
function curStyleId() {
  let id = 'swiss';
  try { id = localStorage.getItem('next.style') || 'swiss'; } catch (e) { /* 隐私模式 */ }
  return STYLES.some(x => x[0] === id) ? id : 'swiss';
}
function styleName(id) {
  if (id === 'nailong') return '奶龙黄';
  const hit = STYLES.find(x => x[0] === (id || curStyleId()));
  return hit ? hit[1] : STYLES[0][1];
}
// 彩蛋不改 next.style，做题时沿用常规主题。
let dragonMode = document.documentElement.dataset.style === 'nailong';
let styleClicks = 0, styleTimer = 0;
function applyStyle(id, reading = false) {
  const st = !dragonMode ? id : reading ? (id === 'forest' ? id : 'swiss') : 'nailong';
  document.documentElement.dataset.style = st;
  syncThemeColor();
  const sp = $('#styleTog span');
  if (sp) sp.textContent = styleName(st);
  document.querySelectorAll('[data-set-style]').forEach(b => b.classList.toggle('on', b.dataset.setStyle === st));
}
function setDragonMode(on) {
  dragonMode = on;
  try {
    if (on) localStorage.setItem('next.nailong', '1');
    else localStorage.removeItem('next.nailong');
  } catch (e) {}
}
function onStyleTap() {
  clearTimeout(styleTimer);
  if (++styleClicks === 5) {
    styleClicks = 0;
    if (!dragonMode) saveCurScroll();
    setDragonMode(!dragonMode);
    applyStyle(curStyleId());
    if (!dragonMode) {
      window.Fieldbook?.close();
      $('#bookRoot')?.remove();
      document.body.classList.remove('has-fieldbook');
      toast('已恢复' + styleName());
    }
    route();
    return;
  }
  // 等连击结束再应用普通主题，避免短时间内多次全屏闪色。
  styleTimer = setTimeout(() => {
    const n = styleClicks;
    styleClicks = 0;
    if (dragonMode) { toast('快速连点 5 次，恢复' + styleName()); return; }
    const idx = STYLES.findIndex(x => x[0] === curStyleId());
    const next = STYLES[(idx + n) % STYLES.length];
    try { localStorage.setItem('next.style', next[0]); } catch (e) {}
    applyStyle(next[0]);
    toast('已切换至' + next[1]);
  }, 360);
}
function mountStyleBtn() {
  const top = document.querySelector('header.top');
  if (!top || $('#styleTog')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'theme-btn';
  btn.id = 'styleTog';
  btn.title = '一键切换视觉风格';
  btn.innerHTML = '<i></i><span>' + esc(styleName(document.documentElement.dataset.style)) + '</span>';
  btn.onclick = onStyleTap;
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
function subjectTabs() { const a = el('a', 'back wr-back', '‹ 考点'); a.href = '#/'; a.onclick = () => { S.homeTab = 'wr'; save(); }; return a; }
function render() { route(); }
function animateNum(el) {
  if (!el) return;
  const raw = el.textContent.trim();
  const target = parseFloat(raw);
  if (!Number.isFinite(target) || target === 0) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dec = (raw.split('.')[1] || '').length;
  const t0 = performance.now(), dur = 280;
  const step = now => {
    const p = Math.min(1, (now - t0) / dur);
    const v = target * (1 - Math.pow(1 - p, 3));
    el.textContent = dec ? v.toFixed(dec) : String(Math.round(v));
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = raw;
  };
  requestAnimationFrame(step);
}
function loadOR(cb) {
  if (window.renderOR) { cb(); return; }
  const v = window.UFILES.v ? '?v=' + window.UFILES.v : '';
  const one = (f, done) => { const t = document.createElement('script'); t.src = f; t.onload = done; t.onerror = () => toast('运筹学内容加载失败'); document.head.append(t); };
  app.innerHTML = '<div class="or-page"><p class="dim">加载中…</p></div>';
  (window.marked ? f => f() : f => one('vendor/marked-12.0.2.min.js', f))(() => one('or/or-data.js' + v, () => one('or/or-solvers.js' + v, () => one('or.js' + v, cb))));
}
const OR_CORE = ['01', '02', '03', '04', '05', '06', '07', '08', '10', '15', '16'];
const orDone = os => (os.done || []).filter(n => OR_CORE.indexOf(n) >= 0).length;
function ensureStyleSheet(part) {
  const lnks = document.querySelectorAll('link[rel="stylesheet"]');
  let l = null;
  for (let i = 0; i < lnks.length; i++) {
    if ((lnks[i].getAttribute('href') || '').indexOf(part) >= 0) { l = lnks[i]; break; }
  }
  if (l) {
    if (l.media !== 'all') l.media = 'all';
    if (l.sheet) return Promise.resolve();
  } else {
    l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = part + '?v=' + ((window.UFILES && window.UFILES.b) || '26120802');
    document.head.append(l);
  }
  return new Promise(res => {
    const fin = () => res();
    l.addEventListener('load', fin, { once: true });
    l.addEventListener('error', fin, { once: true });
    setTimeout(fin, 300);
  });
}
let _wrLoadP = null;
function prefetchWriting() {
  ensureStyleSheet('writing.css');
  if (window.renderWriting) return Promise.resolve();
  if (_wrLoadP) return _wrLoadP;
  const v = '?v=261216152113';
  const loadJs = (f, opt) => new Promise((res, rej) => {
    const t = document.createElement('script');
    t.src = f + v; t.async = true;
    t.onload = res;
    t.onerror = opt ? res : () => rej(new Error('写作内容加载失败'));
    document.head.append(t);
  });
  const dataP = (window.__QS && window.__QS.wrReady)
    ? window.__QS.wrReady
    : Promise.all([
        loadJs('writing-data.js', false),
        loadJs('writing-method-data.js', false),
        loadJs('patches/writing-bundle.js', true),
        loadJs('patches/writing-structured.js', true),
        loadJs('patches/writing-plus.js', true),
        loadJs('patches/writing-1day.js', true),
        loadJs('patches/writing-gold.js', true)
      ]);
  _wrLoadP = dataP.then(() => loadJs('writing.js', false)).catch(e => { _wrLoadP = null; throw e; });
  return _wrLoadP;
}
function loadWriting(cb) {
  prefetchWriting().then(() => { if (cb) cb(); }).catch(() => toast('写作内容加载失败'));
}
function goE2Home() {
  S.homeTab = 'e2';
  save();
  if (location.hash && location.hash !== '#/' && location.hash !== '#') location.replace('#/');
  else route();
}
window.goE2Home = goE2Home;

let _e2SlicePrefetched = false;
function prefetchE2Slice() {
  if (_e2SlicePrefetched) return;
  _e2SlicePrefetched = true;
  const run = () => {
    const bv = (window.UFILES && window.UFILES.b) || '26120901';
    ensureStyleSheet('e2-slice.css');
    if (!window.E2_SLICES && !(window.__QS && window.__QS.e2Ready)) {
      const s = document.createElement('script');
      s.src = 'patches/e2-slices.js?v=' + bv;
      s.async = true;
      document.head.append(s);
    }
  };
  if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 1200 });
  else setTimeout(run, 400);
}

let _e2SliceLoadP = null;
function loadE2Slice(cb) {
  const bv = (window.UFILES && window.UFILES.b) || '26120901';
  ensureStyleSheet('e2-slice.css');
  if (window.E2_SLICES && window.renderE2Slice) { if (cb) cb(); return; }
  if (!_e2SliceLoadP) {
    const loadOne = (src, errMsg) => new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(errMsg));
      document.head.append(s);
    });
    const ensureData = () => {
      if (window.E2_SLICES) return Promise.resolve();
      if (window.__QS && window.__QS.e2Ready) {
        return window.__QS.e2Ready.then(() => window.E2_SLICES ? undefined : loadOne('patches/e2-slices.js?v=' + bv, '英语二题库加载失败'));
      }
      return loadOne('patches/e2-slices.js?v=' + bv, '英语二题库加载失败');
    };
    _e2SliceLoadP = ensureData()
      .then(() => window.renderE2Slice ? undefined : loadOne('e2-slice.js?v=' + bv, '英语二模块加载失败'))
      .catch(err => {
        _e2SliceLoadP = null;
        toast(err && err.message ? err.message : '英语二模块加载失败');
        throw err;
      });
  }
  _e2SliceLoadP.then(() => { if (cb) cb(); }).catch(() => {});
}
function syncThemeColor() {
  const ds = document.documentElement.dataset;
  const colors = STYLE_TC[ds.style] || STYLE_TC.swiss;
  const dark = ds.theme ? ds.theme === 'dark' : window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => {
    m.content = (m.media ? /dark/.test(m.media) : dark) ? colors[1] : colors[0];
  });
}
function loadMathFormulas(cb) {
  if (window.MATH_FORMULAS) { cb(window.MATH_FORMULAS); return; }
  const t = document.createElement('script');
  t.src = 'data-math-formulas.js?v=261216152113';
  t.onload = () => { if (window.MATH_FORMULAS) cb(window.MATH_FORMULAS); else toast('公式数据异常'); };
  t.onerror = () => toast('公式手册加载失败');
  document.head.append(t);
}
function loadLogicNotes(cb) {
  if (window.LOGIC_NOTES) { cb(window.LOGIC_NOTES); return; }
  const t = document.createElement('script');
  t.src = 'logic-notes-index.js?v=261216152113';
  t.onload = () => cb(window.LOGIC_NOTES || {});
  t.onerror = () => { window.LOGIC_NOTES = {}; cb({}); };
  document.head.append(t);
}
function renderLogicNotesHtml(subj, qid) {
  if (subj !== 'logic' || !window.LOGIC_NOTES) return '';
  const imgs = window.LOGIC_NOTES[qid];
  if (!imgs || !imgs.length) return '';
  return `<div class="ln-wrap">${imgs.map((src, i) =>
    `<figure class="ln-fig"><img class="ln-img" src="${esc(src)}" alt="手写笔记" loading="lazy" data-lnzoom="${esc(src)}"><figcaption class="ln-cap">手写笔记${imgs.length > 1 ? ' (' + (i + 1) + '/' + imgs.length + ')' : ''} · 点图放大</figcaption></figure>`
  ).join('')}</div>`;
}
function openNoteLightbox(src) {
  if (!src) return;
  const m = el('div', 'modal ln-lb');
  m.innerHTML = `<button type="button" class="ln-lb-x" aria-label="关闭">✕</button><div class="ln-lb-in"><img class="ln-lb-img" src="${esc(src)}" alt="手写笔记大图"></div>`;
  const close = layer(m);
  m.onclick = e => { if (e.target === m || e.target.classList.contains('ln-lb-in')) close(); };
  $('.ln-lb-x', m).onclick = () => close();
}
function openFormulaDrawer(initTid) {
  loadMathFormulas(function (F) {
    const keys = Object.keys(F);
    let cur = (initTid && F[initTid]) ? initTid : keys[0];
    const mods = TOPIC_MODULES.math || [];
    const selOpts = mods.map(m => `<optgroup label="${esc(m.name)}">${m.ids.filter(id => F[id]).map(id =>
      `<option value="${id}"${id === cur ? ' selected' : ''}>${esc(F[id].title)}</option>`).join('')}</optgroup>`).join('');
    const d = sheet('数学公式', `<div class="fm-bar"><select id="fmSel" class="fm-sel" aria-label="选择考点">${selOpts}</select></div><div class="fm-body" id="fmBody"></div>`, '');
    const dlg = $('.sheet.dlg', d.node);
    if (dlg) dlg.classList.add('fm-dlg');
    const sel = $('#fmSel', d.node), body = $('#fmBody', d.node);
    const draw = tid => {
      const sec = F[tid];
      if (!sec || !body) return;
      body.innerHTML = sec.groups.map(g => `<section class="fm-sec">
        <div class="fm-sh">${esc(g.name)}</div>
        <div class="fm-items">${g.items.map(it => `<div class="fm-item">
          <div class="fm-k">${esc(it.k)}</div>
          <div class="fm-f">${it.f}</div>
          ${it.n ? `<div class="fm-n">${it.n}</div>` : ''}
        </div>`).join('')}</div>
      </section>`).join('');
      typeset(body);
      body.scrollTop = 0;
    };
    sel.onchange = () => { cur = sel.value; draw(cur); };
    draw(cur);
  });
}
function openQuickCollectionDrawer(subj, initTab) {
  let tab = initTab === 'gap' ? 'gap' : 'fav';
  const title = (SUBJ[subj] ? SUBJ[subj].name : '') + ' · 收藏与错题';
  const dlgObj = sheet(title, `<div class="fm-bar qc-bar">
    <div class="seg sm2" id="qcSeg">
      <button type="button" data-qct="fav">收藏</button>
      <button type="button" data-qct="gap">错题</button>
    </div>
    <button type="button" class="go sm qc-go" id="qcStart">连刷</button>
  </div><div class="fm-body" id="qcBody"></div>`, '');
  const dlg = $('.sheet.dlg', dlgObj.node);
  if (dlg) dlg.classList.add('fm-dlg');
  const body = $('#qcBody', dlgObj.node), startBtn = $('#qcStart', dlgObj.node);

  Promise.all([loadData(subj), subj === 'logic' ? new Promise(r => loadLogicNotes(r)) : Promise.resolve()])
    .then(([d]) => {
    const draw = () => {
      if (!body || !dlgObj.node.isConnected) return;
      const favList = favIds(subj), wrongList = wrongIds(subj, []);
      const list = tab === 'fav' ? favList : wrongList;
      dlgObj.node.querySelectorAll('[data-qct]').forEach(b => {
        const k = b.dataset.qct;
        b.classList.toggle('on', k === tab);
        b.textContent = (k === 'fav' ? '收藏 ' : '错题 ') + (k === 'fav' ? favList.length : wrongList.length);
      });
      if (typeof syncSegThumbs === 'function') syncSegThumbs(dlgObj.node);
      if (startBtn) {
        startBtn.disabled = !list.length;
        startBtn.textContent = list.length ? `连刷 ${Math.min(20, list.length)} 题` : '暂无题目';
      }
      if (!list.length) {
        body.innerHTML = `<div class="qc-empty">${tab === 'fav' ? '做题时点右上角 ☆ 即可收藏到此处' : '当前科目暂无待攻克错题'}</div>`;
        return;
      }
      body.innerHTML = `<div class="wlist">${list.slice(0, 60).map(id => {
        const q = d.byId[id], c = S.cards[id];
        if (!q) return '';
        const txt = plainText(q.stem).slice(0, 52);
        const meta = `${esc(q.src || '')}${q.sub ? ' · ' + esc(q.sub) : ''}${c && c.w ? ' · 错 ' + c.w + ' 次' : ''}`;
        return `<div class="wrow" data-id="${id}">
          <div class="wt" data-qopen="${id}">
            <span class="dim">${meta}</span>
            <span>${esc(txt)}</span>
          </div>
          <a href="#" class="wdel" data-qrm="${id}">${tab === 'fav' ? '取消' : '移出'}</a>
        </div>`;
      }).join('')}</div>`;
      body.querySelectorAll('[data-qopen]').forEach(el => el.onclick = () => {
        const k = Math.max(0, list.indexOf(el.dataset.qopen));
        dlgObj.close(true);
        if (tab === 'gap') {
          const ids = [];
          list.slice(k, k + 20).forEach(wid => { if (d.byId[wid] && ids.indexOf(wid) < 0) pushQ({ ids }, d, d.byId[wid]); });
          startSession({ mode: 'redo', subj: subj, title: '错题重做', ids: ids });
        } else {
          startSession({ mode: 'list', subj: subj, title: '收藏重刷', ids: list.slice(k, k + 20) });
        }
      });
      body.querySelectorAll('[data-qrm]').forEach(el => el.onclick = ev => {
        ev.preventDefault();
        const id = el.dataset.qrm;
        if (tab === 'fav') { toggleFav(id, subj); }
        else { removeWrong(id); toast('已移出错题'); }
        draw();
        if (location.hash === '#/' || location.hash === '') viewHome();
      });
    };
    dlgObj.node.querySelectorAll('[data-qct]').forEach(b => b.onclick = () => { tab = b.dataset.qct; draw(); });
    if (startBtn) startBtn.onclick = () => {
      const list = tab === 'fav' ? favIds(subj) : wrongIds(subj, []);
      if (!list.length) return;
      dlgObj.close(true);
      if (tab === 'gap') {
        const ids = [];
        list.slice(0, 20).forEach(wid => { if (d.byId[wid] && ids.indexOf(wid) < 0) pushQ({ ids }, d, d.byId[wid]); });
        startSession({ mode: 'redo', subj: subj, title: '错题重做', ids: ids });
      } else {
        startSession({ mode: 'list', subj: subj, title: '收藏重刷', ids: list.slice(0, 20) });
      }
    };
    draw();
  });
}
const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 300)))(f);
const SCROLL_POS = {};
let curScrollKey = '', prevHash = '', lastBrowseOrigin = '#/', pendingScrollY = null, restoringScroll = false;
function routeScrollKey(hStr) {
  const h = String(hStr || location.hash || '#/').split('?')[0].replace(/\/+$/, '') || '#/';
  if (h === '#/' || h === '#') return '#/home|' + (S.homeTab || S.subj);
  if (h === '#/papers') return '#/papers|' + S.subj;
  if (h === '#/search' || h === '#/bank') return '#/search|' + S.subj;
  if (h === '#/me' || h === '#/wrongs') return '#/me|' + S.subj + '|' + (S.meTab || 'gap');
  return h;
}
function routeDepth(hStr) {
  const h = String(hStr || '#/').split('?')[0].replace(/^#\/?/, '').split('/').filter(Boolean);
  const r = h[0] || 'home';
  if (r === 's' || r === 'sum') return 2;
  if (r === 'or' && h[1] === 'q' && h.length >= 3) return 2;
  if (r === 't' || r === 'paper' || (r === 'or' && h.length >= 2) || (r === 'writing' && h.length >= 2) || (r === 'e2' && h.length >= 2)) return 1;
  return 0;
}
function saveCurScroll() {
  if (dragonMode || pendingScrollY != null || restoringScroll || !curScrollKey || document.body.classList.contains('playing')) return;
  if (document.documentElement.scrollHeight > window.innerHeight + 30) {
    SCROLL_POS[curScrollKey] = window.scrollY;
  }
}
function commitScroll(ready) {
  if (!ready || pendingScrollY == null) return;
  const target = pendingScrollY;
  pendingScrollY = null;
  restoringScroll = true;
  const apply = () => window.scrollTo(0, target);
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      apply();
      setTimeout(() => { apply(); restoringScroll = false; }, 90);
    });
  } else {
    apply();
    restoringScroll = false;
  }
}
window.__commitScroll = commitScroll;
window.__hasPendingScroll = () => pendingScrollY != null;
window.addEventListener('scroll', saveCurScroll, { passive: true });
const SEG_PREV = {};
let navAnimDir = '';
function segKeyOf(seg) {
  const btns = Array.from(seg.querySelectorAll('button'));
  return (seg.className || '').replace(/\bhas-thumb\b/g, '').trim() + '|' +
    btns.map(b => b.textContent.replace(/\s*\(\d+\)\s*$/, '').trim()).join(',');
}
function syncSegThumbs(root) {
  const list = (root || document).querySelectorAll('.seg');
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  list.forEach(seg => {
    const on = seg.querySelector('button.on');
    if (!on) return;
    seg.classList.add('has-thumb');
    let thumb = seg.querySelector(':scope > .seg-thumb');
    if (!thumb) {
      thumb = document.createElement('i');
      thumb.className = 'seg-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      seg.prepend(thumb);
    }
    const x = on.offsetLeft, y = on.offsetTop, w = on.offsetWidth, h = on.offsetHeight;
    if (!w) return;
    const k = segKeyOf(seg), prev = SEG_PREV[k];
    const changed = prev && (Math.abs(prev.x - x) > 1 || Math.abs(prev.w - w) > 1 || Math.abs(prev.y - y) > 1);
    if (changed && !reduced) {
      thumb.style.transition = 'none';
      thumb.style.width = prev.w + 'px';
      thumb.style.height = prev.h + 'px';
      thumb.style.transform = `translate3d(${prev.x}px,${prev.y}px,0)`;
      void thumb.offsetWidth;
      thumb.style.transition = '';
    } else {
      thumb.style.transition = 'none';
      requestAnimationFrame(() => { if (thumb) thumb.style.transition = ''; });
    }
    thumb.style.width = w + 'px';
    thumb.style.height = h + 'px';
    thumb.style.transform = `translate3d(${x}px,${y}px,0)`;
    SEG_PREV[k] = { x, y, w, h };
  });
}
window.addEventListener('resize', () => syncSegThumbs(app));

function html(s, opt) {
  app.innerHTML = s;
  if (s.includes('$') || s.includes('\\(') || s.includes('\\[')) typeset(app);
  syncSegThumbs(app);
  if (navAnimDir && !(opt && opt.keepScroll)) {
    const dir = navAnimDir;
    navAnimDir = '';
    app.classList.remove('nav-fwd', 'nav-back', 'nav-tab');
    void app.offsetWidth;
    app.classList.add(dir);
  }
  if (opt && opt.keepScroll) return;
  if (pendingScrollY == null) {
    if (!(opt && opt.async)) window.scrollTo(0, 0);
  } else if (!(opt && opt.async)) {
    commitScroll(true);
  }
}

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
function copyQImage(pids, btn, subjOverride) {
  const subj = subjOverride || (S.cur && S.cur.subj) || S.subj;
  const d = DATA[subj];
  if (!d) { toast('题库尚未就绪'); return; }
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
  const active = S.subj;
  if (route === 'home') {
    const items = [
      ['math', '数学'], ['logic', '逻辑'], ['wr', '写作'],
      ['e2', '英语二'], ['gk', '公考'], ['or', '运筹']
    ].filter(([k]) => !OFFLINE_MODS[k]);
    return '<div class="seg">' + items.map(([k, lbl]) => {
      const on = (k === 'wr' || k === 'e2' || k === 'or') ? tab === k : (!tab && active === k);
      return `<button class="${on ? 'on' : ''}" data-subj="${k}" data-route="home">${lbl}</button>`;
    }).join('') + '</div>';
  }
  return '<div class="seg">' + ACTIVE_SUBJS().map(k =>
    `<button class="${active === k ? 'on' : ''}" data-subj="${k}" data-route="${route}">${SUBJ[k].name}</button>`).join('') + '</div>';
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
  const os = load('ult.or.v1', {}), done = orDone(os);
  const pct = OR_CORE.length ? Math.min(100, Math.round(done / OR_CORE.length * 100)) : 0;
  html(`<section class="slim tp-home-h">
    ${subjSwitch('home', true)}
    <div class="tp-card">
      <div class="tp-top">
        <div class="tp-stat"><span>运筹学 <b class="mono">${done}</b> / ${OR_CORE.length} 章</span><span class="tp-pct mono">${pct}%</span></div>
      </div>
      <div class="tp-mbar"><i style="width:${pct}%"></i></div>
      <div class="tp-cta-row">
        <button type="button" class="tp-cta" id="go"><span>${os.last ? '继续学习' : '开始学习'}</span><em>→</em></button>
      </div>
    </div>
  </section>
  <div class="tp-mod">
    <div class="tp-mod-h"><span class="tp-mod-l"><b>入口</b></span></div>
    <div class="tp-grid">
      <a class="tp-cell" href="#/or"><div class="tp-cname">学习主页</div><div class="tp-cmeta"><span class="mono">${OR_CORE.length} 章</span></div></a>
      <a class="tp-cell" href="#/or/q"><div class="tp-cname">章节练题</div><div class="tp-cmeta"><span>按章刷题</span></div></a>
      <a class="tp-cell" href="#/or/tools/simplex"><div class="tp-cname">求解计算器</div><div class="tp-cmeta"><span>单纯形法</span></div></a>
    </div>
  </div>`);
  $('#go').onclick = () => { location.hash = os.last ? '#/or/c/' + os.last : '#/or'; };
}
window.goWritingHome = function () {
  S.homeTab = 'wr';
  save();
  if ((location.hash || '#/') === '#/') viewHome();
  else location.replace('#/');
};
function viewHomeWR() {
  const wr = load('gzb.wr.v1', {});
  const readMap = wr.read || {};
  const doneN = Object.keys(readMap).length;
  const lastId = wr.last || '';
  const gzYears = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012, 2011];
  const jzYears = [2026, 2025, 2024, 2023, 2022, 2021];
  const mocks = [[1, '模拟一'], [2, '模拟二'], [3, '模拟三']];
  const part = wr.homePart === 'ls' ? 'ls' : 'lz';
  const WR_STARTER = {
    lz: [
      ['lz2026g', '2026 管综 · 找出 4 处漏洞，选一处写反驳'],
      ['lz2023g', '2023 管综 · 概念偷换专练'],
      ['lz2020g', '2020 管综 · 绝对词与他因专练'],
      ['lz2024g', '2024 管综 · 类比与主体差异专练'],
      ['lz2025g', '2025 管综 · 近年真题综合练']
    ],
    ls: [
      ['ls2026g', '2026 管综 · 圈出关键词，写一句中心论点'],
      ['ls2024g', '2024 管综 · 一元定向原词直出'],
      ['ls2021g', '2021 管综 · 二元结合 A+B 写法'],
      ['ls2017g', '2017 管综 · 二元二选一（绝不骑墙）'],
      ['ls2025g', '2025 管综 · 一元开放正反论证']
    ]
  };
  const starter = WR_STARTER[part];
  const allIds = gzYears.map(y => [part + y + 'g', y + ' 管综 · 历年真题精练'])
    .concat(jzYears.map(y => [part + y + 'j', '经综 ' + y + ' · 拓展精练']))
    .concat(mocks.map(([n, lbl]) => [part + 'm' + n, lbl + ' · 模拟实战']));
  let nextItem = null;
  let resumeLast = false;
  if (lastId && lastId.indexOf(part) === 0 && !readMap[lastId]) {
    const lastHit = starter.find(([id]) => id === lastId) || allIds.find(([id]) => id === lastId);
    if (lastHit) { nextItem = lastHit; resumeLast = true; }
  }
  if (!nextItem) {
    nextItem = starter.find(([id]) => !readMap[id]);
  }
  if (!nextItem) {
    nextItem = allIds.find(([id]) => !readMap[id]) || allIds[0];
  }
  const [nextWrId, nextWrDesc] = nextItem;
  const [source, task] = nextWrDesc.split(' · ');
  const reviewing = !!readMap[nextWrId];
  const renderChip = (id, text) => {
    const done = !!readMap[id];
    const isLast = lastId === id;
    return `<a class="tp-cell tp-pcell${done ? ' is-full' : ''}${isLast ? ' is-active' : ''}" href="#/writing/read/${id}">
      ${isLast ? '<i class="tp-live-dot" aria-hidden="true"></i>' : ''}
      <span class="tp-cname">${text}</span>
      ${done ? '<span class="tp-pbar"><i style="width:100%"></i></span>' : ''}
    </a>`;
  };

  html(`<section class="slim tp-home-h">
    ${subjSwitch('home', true)}
    <div class="tp-toolbar wr-home-tools">
      <div class="seg sm2 tp-sw" role="tablist" aria-label="写作题型">
        <button type="button" class="${part === 'lz' ? 'on' : ''}" data-wrp="lz">论证有效</button>
        <button type="button" class="${part === 'ls' ? 'on' : ''}" data-wrp="ls">论说文</button>
      </div>
      <div class="tp-qlinks">
        <a class="tp-qpill" href="#/writing/roam/${part}">小练</a>
        <a class="tp-qpill" href="#/writing/guide/${part}">方法</a>
        <a class="tp-qpill has" href="#/writing/kit">素材</a>
      </div>
    </div>
  </section>
  <div class="roam-bar wr-flow-bar">
    <div class="roam-info">
      <div class="roam-t"><b>${reviewing ? '回顾' : '精练'} · ${esc(source)}</b></div>
      <span class="roam-sub">${esc(task)}</span>
    </div>
    <a class="roam-go" href="#/writing/read/${nextWrId}">${resumeLast ? '继续' : reviewing ? '重温' : '开始'} →</a>
  </div>
  <div class="tp-mod">
    <div class="tp-mod-h">
      <span class="tp-mod-l"><b>${part === 'lz' ? '管综论证 · 历年真题' : '管综论说文 · 历年真题'}</b></span>
      <span class="tp-mod-r"><span class="mono">已练 ${doneN}</span></span>
    </div>
    <div class="tp-pgrid">${gzYears.map(y => renderChip(part + y + 'g', String(y))).join('')}</div>
  </div>
  <div class="tp-mod">
    <div class="tp-mod-h">
      <span class="tp-mod-l"><b>经济类联考真题</b></span>
      <span class="tp-mod-r"><span class="mono">6 篇</span></span>
    </div>
    <div class="tp-pgrid is-wide">${jzYears.map(y => renderChip(part + y + 'j', '经综 ' + y)).join('')}</div>
  </div>
  <div class="tp-mod">
    <div class="tp-mod-h">
      <span class="tp-mod-l"><b>考前模拟</b></span>
      <span class="tp-mod-r"><span class="mono">3 篇</span></span>
    </div>
    <div class="tp-pgrid is-wide">${mocks.map(([n, lbl]) => renderChip(part + 'm' + n, lbl)).join('')}</div>
  </div>
  <p class="ai-note">AI 辅助整理，请结合真题核对</p>`);
  app.querySelectorAll('[data-wrp]').forEach(b => b.onclick = () => {
    wr.homePart = b.dataset.wrp;
    store('gzb.wr.v1', wr);
    viewHomeWR();
  });
  const idle = window.requestIdleCallback || (fn => setTimeout(fn, 180));
  idle(() => { prefetchWriting().catch(() => {}); });
}
function normalizeE2WrongMap() {
  const raw = load('e2.wrong.v1', {}) || {};
  const map = {};
  let changed = false;
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    Object.keys(raw).forEach(k => {
      const m = String(k).match(/^(201\d|202[0-5])[-|](\d{1,2})$/);
      const n = m ? parseInt(m[2], 10) : 0;
      if (!m || n < 1 || n > 45) { changed = true; return; }
      const canon = `${m[1]}-${n}`;
      if (canon !== k) changed = true;
      const ts = Number(raw[k]) || Date.now();
      if (!map[canon] || ts > map[canon]) map[canon] = ts;
    });
  } else if (raw) {
    changed = true;
  }
  if (changed) store('e2.wrong.v1', map);
  const ids = Object.keys(map).sort((a, b) => (map[b] || 0) - (map[a] || 0));
  return { map, ids };
}
function readE2Summary() {
  const now = Date.now();
  const ans = load('e2.myans', {}) || {};
  const years = Object.keys(ans).filter(y => ans[y] && Object.keys(ans[y]).length > 0);
  const doneSet = new Set();
  years.forEach(y => {
    const yr = parseInt(y, 10);
    if (yr < 2010 || yr > 2025) return;
    Object.keys(ans[y]).forEach(nStr => {
      const n = parseInt(nStr, 10);
      if (n >= 1 && n <= 45) doneSet.add(`${yr}-${n}`);
    });
  });
  const sliceSt = load('e2.slice.v1', {}) || {};
  Object.keys(sliceSt.seen || {}).forEach(k => {
    const m = String(k).match(/^(201\d|202[0-5])[-|](\d{1,2})$/);
    if (m) {
      const n = parseInt(m[2], 10);
      if (n >= 1 && n <= 45) doneSet.add(`${m[1]}-${n}`);
    }
  });
  const vocab = load('e2.vocab.v1', []);
  const vList = Array.isArray(vocab) ? vocab.filter(x => x && x.word) : [];
  const dueV = vList.filter(x => !x.due || x.due <= now).length;
  const wrong = normalizeE2WrongMap();
  const transMap = load('e2.trans.v1', {}) || {};
  const transSkip = (window.AV_E2_TRANS_REF && Array.isArray(window.AV_E2_TRANS_REF.skip)) ? new Set(window.AV_E2_TRANS_REF.skip) : null;
  const rawTransN = Object.keys(transMap).filter(k => (!transSkip || !transSkip.has(k)) && String(transMap[k] || '').trim()).length;
  const transN = Math.min(133, rawTransN);
  let lastY = 0;
  try { lastY = +localStorage.getItem('e2.lastYear') || 0; } catch (e) {}
  if (lastY < 2010 || lastY > 2025) lastY = 0;
  return {
    touched: years.length,
    doneQ: doneSet.size,
    vocabN: vList.length,
    dueV: dueV,
    wrongN: wrong.ids.length,
    wrongIds: wrong.ids,
    transN: transN,
    lastY: lastY
  };
}
function e2FocusHtml() {
  const items = window.E2_SLICES.items;
  const answers = load('e2.myans', {}) || {};
  const wrong = normalizeE2WrongMap().map;
  const seen = load('e2.slice.v1', {}).seen || {};
  const stats = new Map();
  for (const it of items) {
    const key = it.sec + '|' + it.arch;
    if (!stats.has(key)) stats.set(key, { sec: it.sec, arch: it.arch, done: 0, wrong: 0, total: 0 });
    const row = stats.get(key);
    row.total++;
    if (seen[it.id] || seen[it.y + '|' + it.n] || answers[it.y]?.[it.n]) row.done++;
    if (wrong[it.id]) row.wrong++;
  }
  const rows = [...stats.values()];
  return ['reading', 'cloze', 'partb'].map((sec, i) => {
    const group = rows.filter(x => x.sec === sec);
    return `<div class="e2-focus-group">
      <a href="#/e2/roam/${sec}"><b>${['阅读理解', '完形填空', '新题型'][i]}</b><span>混合练习 →</span></a>
      ${group.map(x => `<a href="#/e2/roam/${sec}/${encodeURIComponent(x.arch)}">
        <span>${esc(x.arch)}</span>${x.wrong ? `<em>错题 ${x.wrong}</em>` : ''}<small class="mono">${x.done}/${x.total}</small>
        <i style="width:${100 * x.done / x.total}%"></i>
      </a>`).join('')}
    </div>`;
  }).join('');
}
function viewHomeE2() {
  const e2 = readE2Summary();
  const ansAll = load('e2.myans', {}) || {};
  const sliceSt = load('e2.slice.v1', {}) || {};
  const pendObj = (sliceSt.pending && typeof sliceSt.pending === 'object') ? sliceSt.pending : {};
  let e2PendingSec = 'all', e2PendingId = '';
  for (const sKey of [sliceSt.lastScope, 'all', 'reading', 'cloze', 'partb', ...Object.keys(pendObj)]) {
    if (!/^(all|reading|cloze|partb)(\|[^|]+)?$/.test(sKey)) continue;
    if (pendObj[sKey]) { e2PendingSec = sKey; e2PendingId = pendObj[sKey]; break; }
  }
  const [section, focus] = e2PendingSec.split('|');
  const e2RoamHref = section === 'all' ? '#/e2/roam' : '#/e2/roam/' + section + (focus ? '/' + encodeURIComponent(focus) : '');
  const years = [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012, 2011, 2010];
  html(`<section class="slim tp-home-h">
    ${subjSwitch('home', true)}
    <div class="tp-toolbar">
      <span class="dim sm">英语二 · 2010–2025</span>
      <div class="tp-qlinks">
        <a class="tp-qpill${e2.wrongN ? ' is-hot' : ''}" href="#/e2/wrong">错题${e2.wrongN ? ' ' + e2.wrongN : ''}</a>
        <a class="tp-qpill" href="#/e2/vocab">生词${e2.vocabN ? ' ' + e2.vocabN : ''}</a>
        <a class="tp-qpill" href="#/e2/method">方法</a>
      </div>
    </div>
  </section>
  <div class="roam-bar">
    <div class="roam-info">
      <div class="roam-t"><b>${e2PendingId ? '继续上一题' : '客观题 · 60 分'}</b><span class="roam-pill mono">已刷 ${e2.doneQ}/720</span></div>
      <span class="roam-sub">${e2PendingId ? esc(focus || '上次未做完') + ' · ' + esc(e2PendingId).replace('-', ' 年第 ') + ' 题' : '阅读、完形与新题型，答错后再练同类题'}</span>
    </div>
    <a class="roam-go" href="${e2RoamHref}">${e2PendingId ? '继续 →' : '刷一题 →'}</a>
  </div>
  <details class="e2-focus">
    <summary>按考点练习<span>阅读 6 · 完形 4 · 新题型 2</span></summary>
    <div class="e2-focus-grid" id="e2Focus">正在读取考点…</div>
  </details>
  <div class="e2h-writing">
    <a class="e2h-htop" href="#/e2/writing"><b>英语二作文</b><span class="e2h-pts">25 分</span></a>
    <div class="e2h-links">
      <a href="#/e2/writing/big">大作文<small>图表与段落</small></a>
      <a href="#/e2/writing/small">小作文<small>格式与句型</small></a>
      <a href="#/e2/writing/real">真题范文<small>词块与用法</small></a>
    </div>
  </div>
  <div class="tp-mod">
    <div class="tp-mod-h">
      <span class="tp-mod-l"><b>历年真题（2010–2025）</b></span>
      <span class="tp-mod-r"><span class="mono">${e2.touched}/16 套</span></span>
    </div>
    <div class="tp-pgrid">
      ${years.map(y => {
        const n = ansAll[y] ? Object.keys(ansAll[y]).length : 0;
        const pct = Math.min(100, Math.round(n / 45 * 100));
        const isFull = n >= 45;
        const isLast = e2.lastY === y;
        return `<a class="tp-cell tp-pcell${isFull ? ' is-full' : ''}${isLast ? ' is-active' : ''}" href="#/e2/year/${y}">
          ${isLast ? '<i class="tp-live-dot" aria-hidden="true"></i>' : ''}
          <span class="tp-cname">${y}</span>
          ${n > 0 ? `<span class="tp-pmeta">${n}/45</span>` : ''}
          ${pct > 0 ? `<span class="tp-pbar"><i style="width:${pct}%"></i></span>` : ''}
        </a>`;
      }).join('')}
    </div>
  </div>`);
  const panel = $('#e2Focus');
  panel.parentNode.ontoggle = () => {
    if (!panel.parentNode.open) return;
    if (window.E2_SLICES) panel.innerHTML = e2FocusHtml();
    else loadE2Slice(() => { if (panel.isConnected) panel.innerHTML = e2FocusHtml(); });
  };
  prefetchE2Slice();
}
function calcStreak() {
  let streak = 0;
  const now = Date.now();
  const hasToday = (S.days[dayKey(now)] || 0) > 0;
  for (let k = hasToday ? 0 : 1; k < 365; k++) {
    if ((S.days[dayKey(now - k * DAY)] || 0) > 0) streak++;
    else break;
  }
  return streak;
}
/* ───────────── 首页:真题母题工作台 + 3D 弱点与考点关联图 ───────────── */
const TOPIC_EDGES = {
  math: [
    ['m-ratio', 'm-eqapp'], ['m-ratio', 'm-avg'], ['m-work', 'm-ratio'], ['m-move', 'm-ratio'],
    ['m-move', 'm-eqapp'], ['m-eqapp', 'm-ineq'], ['m-real', 'm-alg'], ['m-real', 'm-ineq'],
    ['m-alg', 'm-ineq'], ['m-alg', 'm-seq'], ['m-ineq', 'm-seq'], ['m-ineq', 'm-ana'],
    ['m-plane', 'm-ana'], ['m-plane', 'm-solid'], ['m-ana', 'm-solid'], ['m-comb', 'm-prob'],
    ['m-prob', 'm-stat'], ['m-avg', 'm-stat'], ['m-seq', 'm-eqapp']
  ],
  logic: [
    ['l-cond', 'l-truth'], ['l-cond', 'l-match'], ['l-cond', 'l-order'], ['l-order', 'l-match'],
    ['l-match', 'l-num'], ['l-order', 'l-num'], ['l-weak', 'l-sup'], ['l-weak', 'l-assm'],
    ['l-sup', 'l-assm'], ['l-weak', 'l-expl'], ['l-sup', 'l-expl'], ['l-weak', 'l-struct'],
    ['l-cond', 'l-struct'], ['l-infer', 'l-cond'], ['l-infer', 'l-sup']
  ],
  gk: [
    ['g-data', 'g-math'], ['g-read', 'g-fill'], ['g-read', 'g-sent'], ['g-fill', 'g-sent'],
    ['g-log', 'g-def'], ['g-log', 'g-ana'], ['g-def', 'g-ana'], ['g-fig', 'g-log'],
    ['g-cs', 'g-pol'], ['g-read', 'g-log'], ['g-data', 'g-read']
  ]
};

const TOPIC_MODULES = {
  math: [
    { name: '算术与应用题', ids: ['m-ratio', 'm-work', 'm-move', 'm-avg', 'm-eqapp'] },
    { name: '代数与数列', ids: ['m-real', 'm-alg', 'm-ineq', 'm-seq'] },
    { name: '几何', ids: ['m-plane', 'm-ana', 'm-solid'] },
    { name: '数据分析', ids: ['m-comb', 'm-prob', 'm-stat'] }
  ],
  logic: [
    { name: '形式逻辑', ids: ['l-cond', 'l-truth'] },
    { name: '综合推理', ids: ['l-order', 'l-match', 'l-num'] },
    { name: '论证逻辑', ids: ['l-weak', 'l-sup', 'l-assm', 'l-expl', 'l-struct', 'l-infer'] }
  ]
};

function orderedModulesOf(subj, ts) {
  const base = TOPIC_MODULES[subj] || [{ name: '全部考点', ids: ts.map(t => t.id) }];
  const saved = S.modOrder && Array.isArray(S.modOrder[subj]) ? S.modOrder[subj] : null;
  if (!saved || !saved.length) return base.slice();
  const byName = {};
  base.forEach(m => { byName[m.name] = m; });
  const out = [];
  saved.forEach(n => { if (byName[n]) { out.push(byName[n]); delete byName[n]; } });
  base.forEach(m => { if (byName[m.name]) out.push(m); });
  return out;
}

function bindModDrag(modsEl, subj, onOrderChanged) {
  const grips = modsEl.querySelectorAll('.tp-grip');
  grips.forEach(grip => {
    grip.onpointerdown = ev => {
      if (ev.button && ev.button !== 0) return;
      const card = grip.closest('.tp-mod');
      if (!card) return;
      ev.preventDefault();
      grip.setPointerCapture && grip.setPointerCapture(ev.pointerId);
      const startY = ev.clientY;
      let lastTop = card.getBoundingClientRect().top;
      card.classList.add('is-dragging');
      document.body.classList.add('is-mod-dragging');

      const onMove = me => {
        const dy = me.clientY - startY;
        const curRect = card.getBoundingClientRect();
        const midY = curRect.top + curRect.height / 2;
        const siblings = Array.from(modsEl.children).filter(el => el !== card && el.classList.contains('tp-mod'));
        let moved = false;
        for (let i = 0; i < siblings.length; i++) {
          const s = siblings[i];
          const sr = s.getBoundingClientRect();
          const sMid = sr.top + sr.height / 2;
          if (midY < sMid && card.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_PRECEDING) {
            modsEl.insertBefore(card, s);
            moved = true;
            break;
          }
          if (midY > sMid && card.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING) {
            modsEl.insertBefore(card, s.nextSibling);
            moved = true;
            break;
          }
        }
        if (moved) {
          const newTop = card.getBoundingClientRect().top - (parseFloat(card.dataset.dy) || 0);
          const adj = lastTop - newTop;
          const nextDy = (parseFloat(card.dataset.dy) || 0) + adj;
          card.dataset.dy = String(nextDy);
          card.style.transform = `translate3d(0,${nextDy}px,0)`;
          lastTop = card.getBoundingClientRect().top;
        } else {
          const prevOffset = parseFloat(card.dataset.baseShift) || 0;
          const curDy = dy + prevOffset;
          card.dataset.dy = String(curDy);
          card.style.transform = `translate3d(0,${curDy}px,0)`;
        }
      };

      const finish = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', finish);
        window.removeEventListener('pointercancel', finish);
        card.classList.remove('is-dragging');
        card.style.transform = '';
        delete card.dataset.dy;
        delete card.dataset.baseShift;
        document.body.classList.remove('is-mod-dragging');
        const names = Array.from(modsEl.querySelectorAll('.tp-mod')).map(el => el.dataset.mod);
        S.modOrder = S.modOrder || {};
        S.modOrder[subj] = names;
        save();
        if (onOrderChanged) onOrderChanged();
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', finish);
      window.addEventListener('pointercancel', finish);
    };
  });
}

function orderTopicQs(list) {
  return list.slice().sort((a, b) =>
    (b.real ? 1 : 0) - (a.real ? 1 : 0) ||
    (b.y || 0) - (a.y || 0) ||
    qNoOf(a) - qNoOf(b) ||
    (a.lv || 0) - (b.lv || 0)
  );
}

/* ───────────── 考点主页 (#/ · 极简工具栏 + 真题前置 + 卡片进行中标记) ───────────── */
function viewHome() {
  if (S.homeTab === 'or' && !OFFLINE_MODS.or) return viewHomeOR();
  if (S.homeTab === 'wr') return viewHomeWR();
  if (S.homeTab === 'e2' && !OFFLINE_MODS.e2) return viewHomeE2();
  sanitizeActiveState();
  const subj = S.subj;
  const onlyReal = S.realOnly !== false;
  const resume = !!(S.cur && S.cur.subj === subj && !S.cur.done);
  const resDone = resume ? Object.keys(S.cur.ans || {}).length : 0;
  const resTot = resume && Array.isArray(S.cur.ids) ? S.cur.ids.length : 0;

  html(`<section class="slim tp-home-h">
    ${subjSwitch('home', true)}
    <div class="tp-toolbar" id="tpToolbar">
      <div class="seg sm2 tp-sw" role="tablist" aria-label="题源范围">
        <button type="button" class="${onlyReal ? 'on' : ''}" data-ro="1">仅真题</button>
        <button type="button" class="${!onlyReal ? 'on' : ''}" data-ro="0">全部</button>
      </div>
      <div class="tp-qlinks" id="tpQLinks"></div>
    </div>
  </section>
  <div id="tpRoamBar"></div>
  <div id="tpRealPapers"></div>
  <div id="tpMods"></div>
  <div id="tpPredict"></div>
  <div id="tpMockPapers"></div>
  <p class="ai-note site-credit">Made with Gemini&nbsp;Carbon, GPT-6.3&nbsp;Astra, and Optus&nbsp;5.5</p>`, { async: true });

  const homeBar = $('#tpRoamBar');
  if (!S.focusTrial?.[subj]?.done) paintFocusTrial(homeBar, subj);
  else homeBar.innerHTML = '<div class="focus-home focus-pending" role="status">正在准备下一组真题…</div>';

  app.querySelectorAll('[data-ro]').forEach(btn => btn.onclick = () => {
    const want = btn.dataset.ro === '1';
    if (want === onlyReal) return;
    S.realOnly = want;
    save();
    viewHome();
  });

  {
    const favCnt = favIds(subj).length, wrCnt = wrongIds(subj, []).length;
    const qLinksEl = $('#tpQLinks');
    if (qLinksEl) {
      qLinksEl.innerHTML = `<button type="button" class="tp-qpill${favCnt ? ' has' : ''}" id="homeFav">★ 收藏${favCnt ? ' ' + favCnt : ''}</button>` +
        `<button type="button" class="tp-qpill${wrCnt ? ' is-wr' : ''}" id="homeWr">错题${wrCnt ? ' ' + wrCnt : ''}</button>` +
        `${subj === 'math' ? '<button type="button" class="tp-qpill" id="homeFm">公式</button>' : ''}`;
      const hfFav = $('#homeFav'), hfWr = $('#homeWr'), hfFm = $('#homeFm');
      if (hfFav) hfFav.onclick = () => openQuickCollectionDrawer(subj, 'fav');
      if (hfWr) hfWr.onclick = () => openQuickCollectionDrawer(subj, 'gap');
      if (hfFm) hfFm.onclick = () => openFormulaDrawer((S.lastTopic && S.lastTopic.math) || 'm-ratio');
    }

  }
  // 0ms 瞬时首帧直出：利用 2KB window.UMETA 立即渲染完整年份墙与考点墙，不等 1MB 题库下载
  if (!(DATA[subj] && DATA[subj].byId) && META && META[subj]) {
    const realEl0 = $('#tpRealPapers'), modsEl0 = $('#tpMods');
    const metaPapers = (META[subj].papers || []).filter(p => p.y > 0);
    if (realEl0 && metaPapers.length) {
      realEl0.innerHTML = `<div class="tp-mod"><div class="tp-mod-h"><span class="tp-mod-l"><b>历年真题</b></span><span class="tp-mod-r"><span class="mono">${metaPapers.length} 套</span></span></div><div class="tp-pgrid">${metaPapers.map(p => {
        const rec = S.papers[p.id];
        return `<a class="tp-cell tp-pcell${rec ? ' is-full' : ''}" href="#/paper/${subj}/${p.id}"><span class="tp-cname">${p.y}</span>${rec ? `<span class="tp-pmeta">${rec.best}分</span><span class="tp-pbar"><i style="width:100%"></i></span>` : ''}</a>`;
      }).join('')}</div></div>`;
    }
    if (modsEl0) {
      const ts0 = topicsOf(subj);
      const tMap0 = Object.fromEntries(ts0.map(t => [t.id, t]));
      const modDefs0 = orderedModulesOf(subj, ts0);
      modsEl0.innerHTML = modDefs0.map(m => {
        const items = m.ids.map(id => tMap0[id]).filter(Boolean);
        return `<div class="tp-mod" data-mod="${esc(m.name)}"><div class="tp-mod-h"><span class="tp-mod-l"><b>${esc(m.name)}</b></span><span class="tp-mod-r"><span class="mono">${items.reduce((a, x) => a + (x.n || 0), 0)} 题</span></span></div><div class="tp-grid">${items.map(t => `<a class="tp-cell" href="#/t/${subj}/${t.id}"><span class="tp-cname">${esc(t.name)}</span><span class="tp-cright"><span class="tp-pmeta">${t.n || ''}</span></span></a>`).join('')}</div></div>`;
      }).join('');
    }
  }

  loadData(subj).then(d => {
    if (!homeBar.isConnected) return;
    const realPapersEl = $('#tpRealPapers'), modsEl = $('#tpMods');
    const predEl = $('#tpPredict'), mockPapersEl = $('#tpMockPapers');
    if (!modsEl || S.subj !== subj || S.homeTab || onlyReal !== (S.realOnly !== false)) return;

    const ts = topicsOf(subj);
    const activeSubs = new Set(d.qs.filter(q => !q.skip && (!onlyReal || q.real)).map(q => q.sub || q.t));
    if (activeSubs.size) {
      const rst = roamStateOf(subj);
      rst.tot = activeSubs.size;
      rst.visited = (rst.visited || []).filter(k => activeSubs.has(k));
      if (!$('#focusStart', homeBar) || S.focusTrial?.[subj]?.ids.some(id => !d.byId[id])) {
        paintFocusTrial(homeBar, subj, d);
      }
    }
    const statsByT = {};
    ts.forEach(t => {
      const scoped = d.qs.filter(q => q.t === t.id && (!onlyReal || q.real));
      let done = 0, wr = 0;
      scoped.forEach(q => {
        const c = S.cards[q.id];
        if (c) { done++; if (isWrongC(c)) wr++; }
      });
      statsByT[t.id] = { t, tot: scoped.length, done, wr };
    });

    // 识别正在进行中的考点或套卷，直接在对应卡片上标记
    let activeTid = '', activePid = '';
    if (resume) {
      activePid = S.cur.pid || '';
      activeTid = S.cur.tid || '';
      if (!activePid && !activeTid && S.cur.ids && S.cur.ids.length) {
        const curQ = d.byId[S.cur.ids[S.cur.i || 0]] || d.byId[S.cur.ids[0]];
        if (curQ) activeTid = curQ.t || '';
      }
    }
    const lastTid = (S.lastTopic && S.lastTopic[subj]) || '';
    const bindResumeBadges = (root) => {
      root.querySelectorAll('[data-resume-now]').forEach(el => {
        el.onclick = ev => {
          ev.preventDefault();
          ev.stopPropagation();
          if (S.cur && !S.cur.done) { S.cur.from = '#/'; S.cur.pushed = true; save(); location.hash = '#/s'; }
        };
      });
    };

    const renderMods = () => {
      const modDefs = orderedModulesOf(subj, ts);
      modsEl.innerHTML = modDefs.map((m, idx) => {
        const items = m.ids.map(id => statsByT[id]).filter(Boolean);
        const mTot = items.reduce((acc, x) => acc + x.tot, 0);
        return `<div class="tp-mod" data-mod="${esc(m.name)}">
          <div class="tp-mod-h">
            <span class="tp-mod-l">${modDefs.length > 1 ? '<span class="tp-grip" title="按住拖动排序" aria-label="拖动排序">⋮⋮</span>' : ''}<b>${esc(m.name)}</b></span>
            <span class="tp-mod-r">
              <span class="mono">${mTot} 题</span>
              ${idx > 0 ? `<button type="button" class="tp-pin" data-pin="${esc(m.name)}">置顶</button>` : ''}
            </span>
          </div>
          <div class="tp-grid">
            ${items.map(x => {
              const pct = x.tot ? Math.round(x.done / x.tot * 100) : 0;
              const isFull = x.tot > 0 && x.done >= x.tot;
              const isActive = !activePid && activeTid === x.t.id;
              const isLast = !isActive && lastTid === x.t.id;
              const rightHtml = isActive
                ? `<span class="tp-live-chip" data-resume-now="1" title="点击继续未完成练习">续</span>`
                : x.wr
                  ? `<em class="tp-wr-chip">错${x.wr}</em><span class="tp-pmeta">${x.done > 0 ? `${x.done}/${x.tot}` : x.tot}</span>`
                  : x.done > 0
                    ? `<span class="tp-pmeta">${x.done}/${x.tot}</span>`
                    : isLast
                      ? `<span class="tp-last-chip">上次</span>`
                      : `<span class="tp-pmeta">${x.tot}</span>`;
              return `<a class="tp-cell${isFull ? ' is-full' : ''}${isActive ? ' is-active' : isLast ? ' is-last' : ''}" href="#/t/${subj}/${x.t.id}">
                ${isActive ? '<i class="tp-live-dot" aria-hidden="true"></i>' : ''}
                <span class="tp-cname">${esc(x.t.name)}</span>
                <span class="tp-cright">${rightHtml}</span>
                ${pct > 0 ? `<span class="tp-pbar"><i style="width:${pct}%"></i></span>` : ''}
              </a>`;
            }).join('')}
          </div>
        </div>`;
      }).join('');

      bindResumeBadges(modsEl);
      modsEl.querySelectorAll('[data-pin]').forEach(btn => btn.onclick = () => {
        const name = btn.dataset.pin;
        const curNames = orderedModulesOf(subj, ts).map(m => m.name);
        const nextNames = [name].concat(curNames.filter(n => n !== name));
        S.modOrder = S.modOrder || {};
        S.modOrder[subj] = nextNames;
        save();
        renderMods();
        const firstMod = modsEl.querySelector('.tp-mod');
        if (firstMod) {
          firstMod.classList.add('is-pinned-flash');
          setTimeout(() => firstMod.classList.remove('is-pinned-flash'), 420);
        }
      });
      if (modDefs.length > 1) bindModDrag(modsEl, subj, renderMods);
    };
    renderMods();

    const ps = d.allPapers || d.papers || [];
    const psRest = ps.filter(p => !p.predict);
    const gReal = psRest.filter(p => !/模拟|经济类/.test(p.name));
    const gEcon = psRest.filter(p => /经济类/.test(p.name));
    const gMock = !onlyReal ? psRest.filter(p => /模拟/.test(p.name)) : [];
    const shortPaperName = (p) => {
      if (/经济类/.test(p.name)) return p.y ? '经综 ' + p.y : p.name;
      if (/模拟/.test(p.name)) return p.name.replace(/^全真/, '');
      return p.y ? String(p.y) : p.name.replace(/年.*$/, '');
    };
    const renderPGroup = (title, list, isWide) => {
      if (!list.length) return '';
      return `<div class="tp-mod">
        <div class="tp-mod-h">
          <span class="tp-mod-l"><b>${esc(title)}</b></span>
          <span class="tp-mod-r"><span class="mono">${list.length} 套</span></span>
        </div>
        <div class="tp-pgrid${isWide ? ' is-wide' : ''}">
          ${list.map(p => {
            const cnt = p.ids ? p.ids.length : 0;
            const doneInP = cnt ? p.ids.filter(id => S.cards[id]).length : 0;
            const pct = cnt ? Math.round(doneInP / cnt * 100) : 0;
            const rec = S.papers[p.id];
            const isFull = (cnt > 0 && doneInP >= cnt) || !!rec;
            const isActive = activePid === p.id;
            const barW = rec ? 100 : pct;
            const badgeHtml = isActive
              ? `<span class="tp-live-chip" data-resume-now="1" title="继续未完成套卷">续</span>`
              : rec ? `<span class="tp-pmeta">${rec.best}分</span>`
              : doneInP > 0 ? `<span class="tp-pmeta">${doneInP}/${cnt}</span>` : '';
            return `<a class="tp-cell tp-pcell${isFull ? ' is-full' : ''}${isActive ? ' is-active' : ''}" href="#/paper/${subj}/${p.id}">
              ${isActive ? '<i class="tp-live-dot" aria-hidden="true"></i>' : ''}
              <span class="tp-cname">${esc(shortPaperName(p))}</span>
              ${badgeHtml}
              ${barW > 0 ? `<span class="tp-pbar"><i style="width:${barW}%"></i></span>` : ''}
            </a>`;
          }).join('')}
        </div>
      </div>`;
    };

    if (realPapersEl) {
      realPapersEl.innerHTML = renderPGroup('历年真题', gReal, false) + renderPGroup('经济类真题', gEcon, true);
      bindResumeBadges(realPapersEl);
    }

    const drawPredictions = () => {
      const gPred = (d.allPapers || d.papers || []).filter(p => p.predict).sort((a, b) => (a.order || 0) - (b.order || 0));
      if (gPred.length) {
        const cn = ['一', '二', '三', '四', '五'];
        predEl.innerHTML = `<div class="tp-mod tp-pred-mod">
          <div class="tp-mod-h">
            <span class="tp-mod-l"><b>全威力预测</b></span>
            <span class="tp-mod-r"><span class="mono">2027 · ${gPred.length} 套</span></span>
          </div>
          <div class="tp-pred-grid">
            ${gPred.map(p => {
              const cnt = p.ids ? p.ids.length : 0;
              const doneInP = cnt ? p.ids.filter(id => S.cards[id]).length : 0;
              const pct = cnt ? Math.round(doneInP / cnt * 100) : 0;
              const rec = S.papers[p.id];
              const isFull = (cnt > 0 && doneInP >= cnt) || !!rec;
              const isActive = activePid === p.id;
              const barW = rec ? 100 : pct;
              const title = '预测' + (cn[(p.order || 1) - 1] || p.order || '');
              const badgeHtml = isActive
                ? `<span class="tp-live-chip" data-resume-now="1" title="继续未完成预测">续</span>`
                : rec ? `<span class="tp-pmeta">${rec.best}分</span>`
                : doneInP > 0 ? `<span class="tp-pmeta">${doneInP}/${cnt}</span>` : '';
              return `<a class="tp-cell tp-pred-cell${isFull ? ' is-full' : ''}${isActive ? ' is-active' : ''}" href="#/paper/${subj}/${p.id}">
                ${isActive ? '<i class="tp-live-dot" aria-hidden="true"></i>' : ''}
                <span class="tp-cname">${esc(title)}</span>
                ${badgeHtml}
                ${barW > 0 ? `<span class="tp-pbar"><i style="width:${barW}%"></i></span>` : ''}
              </a>`;
            }).join('')}
          </div>
        </div>`;
        bindResumeBadges(predEl);
      } else {
        predEl.innerHTML = '';
      }
    }

    if (predEl) {
      drawPredictions();
      if (!d.__bundle) predEl.addEventListener('bankready', drawPredictions, { once:true });
    }
    if (mockPapersEl) {
      mockPapersEl.innerHTML = renderPGroup('全真模拟', gMock, true);
      bindResumeBadges(mockPapersEl);
    }

    commitScroll(true);
  }, () => showBankRetry(homeBar));
}

/* ───────────── 考点详情页 (#/t/:subj/:tid · 零冗余，母型收拢为筛选条直达题目) ───────────── */
function viewTopic(subj, tid) {
  Promise.all([loadData(subj), subj === 'logic' ? new Promise(r => loadLogicNotes(r)) : Promise.resolve()])
    .then(([d]) => {
    if (location.hash.split('?')[0] !== '#/t/' + subj + '/' + tid) return;
    const t = d.topic[tid];
    if (!t) { location.replace('#/'); return; }
    const onlyReal = S.realOnly !== false;
    const law = d.laws[tid] || { realN: 0, mockN: 0, condN: 0, subs: {} };
    const allTopicQs = orderTopicQs(d.qs.filter(q => q.t === tid));
    const scopedQs = onlyReal ? allTopicQs.filter(q => q.real) : allTopicQs;
    const done = scopedQs.filter(q => S.cards[q.id]).length;
    const pct = scopedQs.length ? Math.round(done / scopedQs.length * 100) : 0;
    const shortTitle = t.name.split(' · ')[0];

    const subs = Object.values(law.subs || {})
      .map(s => {
        const list = scopedQs.filter(q => q.sub === s.name);
        const sDone = list.filter(q => S.cards[q.id]).length;
        return { name: s.name, list, sDone, realN: s.realN };
      })
      .filter(s => s.list.length > 0)
      .sort((a, b) => (b.realN - a.realN) || (b.list.length - a.list.length));

    html(`<div class="tp-head-bar">
      <a class="back" href="#/" id="back">← 考点</a>
      <div class="seg sm2 tp-sw" role="tablist" aria-label="题源范围">
        <button type="button" class="${onlyReal ? 'on' : ''}" data-ro="1">仅真题</button>
        <button type="button" class="${!onlyReal ? 'on' : ''}" data-ro="0">全部</button>
      </div>
    </div>
    <section class="tp-dh">
      <div class="tp-dh-top">
        <h1>${esc(t.name)}</h1>
        <span class="tp-dprog mono">${done} / ${scopedQs.length}</span>
      </div>
      <div class="tp-mbar"><i style="width:${pct}%"></i></div>
      <div class="tp-dh-acts">
        <button class="go sm" id="drillSeq"></button>
        <button class="ghost" id="drillRoamTp">随机 1 题</button>
        ${subj === 'math' ? '<button class="ghost" id="tpFm">公式</button>' : ''}
        <button class="ghost" id="pr">打印</button>
      </div>
    </section>
    ${subs.length > 1 ? '<div class="lv-flt tp-sub-bar" id="tpSubBar"></div>' : ''}
    <div class="lv-flt tp-year-bar" id="tpYearBar"></div>
    <div class="tp-qbar">
      <div class="lv-flt" id="tpStFlt"></div>
    </div>
    <section class="papers"><ul class="qlist bk-qlist in-card" id="tpQList"></ul></section>`);

    app.querySelectorAll('[data-ro]').forEach(btn => btn.onclick = () => {
      const want = btn.dataset.ro === '1';
      if (want === onlyReal) return;
      S.realOnly = want;
      save();
      viewTopic(subj, tid);
    });

    const launchOrdered = (pool, startIdx, title, subName) => {
      if (!pool.length) { toast('暂无可刷题目'); return; }
      const ids = [];
      const end = Math.min(pool.length, startIdx + 20);
      for (let i = startIdx; i < end; i++) {
        if (ids.indexOf(pool[i].id) < 0) pushQ({ ids }, d, pool[i]);
      }
      S.lastTopic = S.lastTopic || {};
      S.lastTopic[subj] = tid;
      startSession({ mode: 'list', subj: subj, tid: tid, sub: subName || '', ids: ids, realOnly: onlyReal ? 1 : 0, title: title });
    };

    const allYears = Array.from(new Set(scopedQs.map(q => q.y).filter(y => y && y >= 2000))).sort((a, b) => b - a);
    const maxYear = allYears[0] || 2026;
    let stPick = 'all', subPick = '', yearPick = 'all';
    const matchYear = (q) => {
      if (yearPick === 'all') return true;
      if (yearPick === 'recent3') return (q.y || 0) >= maxYear - 2;
      return String(q.y || '') === yearPick;
    };
    const drawTp = () => {
      const subBar = $('#tpSubBar');
      const yearBar = $('#tpYearBar');
      const stEl = $('#tpStFlt');
      const ulEl = $('#tpQList'), seqBtn = $('#drillSeq');

      if (subBar) {
        subBar.innerHTML = `<button type="button" class="${!subPick ? 'on' : ''}" data-subp="">全部<em>${scopedQs.length}</em></button>`
          + subs.map(s => `<button type="button" class="${subPick === s.name ? 'on' : ''}" data-subp="${esc(s.name)}">${esc(s.name)}<em>${s.sDone}/${s.list.length}</em></button>`).join('');
        subBar.querySelectorAll('[data-subp]').forEach(b => b.onclick = () => {
          subPick = b.dataset.subp;
          drawTp();
        });
      }

      const subScoped = subPick ? scopedQs.filter(q => q.sub === subPick) : scopedQs;
      if (yearBar) {
        const yCounts = {};
        subScoped.forEach(q => { if (q.y && q.y >= 2000) yCounts[q.y] = (yCounts[q.y] || 0) + 1; });
        const availYears = Object.keys(yCounts).map(Number).sort((a, b) => b - a);
        if (availYears.length >= 2) {
          const r3Cnt = subScoped.filter(q => (q.y || 0) >= maxYear - 2).length;
          yearBar.hidden = false;
          yearBar.innerHTML = `<button type="button" class="${yearPick === 'all' ? 'on' : ''}" data-yp="all">全部年份<em>${subScoped.length}</em></button>`
            + (r3Cnt > 0 && r3Cnt < subScoped.length ? `<button type="button" class="${yearPick === 'recent3' ? 'on' : ''}" data-yp="recent3">近3年<em>${r3Cnt}</em></button>` : '')
            + availYears.map(yr => `<button type="button" class="${yearPick === String(yr) ? 'on' : ''}" data-yp="${yr}">${yr}<em>${yCounts[yr]}</em></button>`).join('');
          yearBar.querySelectorAll('[data-yp]').forEach(b => b.onclick = () => {
            yearPick = b.dataset.yp;
            drawTp();
          });
        } else {
          yearBar.hidden = true;
          yearPick = 'all';
        }
      }

      const yearScoped = subScoped.filter(matchYear);
      const filtered = yearScoped.filter(q => {
        const c = S.cards[q.id];
        if (stPick === 'undone' && c) return false;
        if (stPick === 'wrong' && !(c && isWrongC(c))) return false;
        return true;
      });

      if (stEl) {
        const uCnt = yearScoped.filter(q => !S.cards[q.id]).length;
        const wCnt = yearScoped.filter(q => S.cards[q.id] && isWrongC(S.cards[q.id])).length;
        const items = [['all', '全部', yearScoped.length], ['undone', '未做', uCnt], ['wrong', '错题', wCnt]];
        stEl.innerHTML = items.map(x => `<button type="button" class="${stPick === x[0] ? 'on' : ''}" data-tst="${x[0]}">${x[1]}<em>${x[2]}</em></button>`).join('');
        stEl.querySelectorAll('[data-tst]').forEach(b => b.onclick = () => { stPick = b.dataset.tst; drawTp(); });
      }

      const und = filtered.filter(q => !S.cards[q.id]);
      const seqPool = und.length ? und : filtered;
      const yLbl = yearPick === 'recent3' ? '近3年' : yearPick !== 'all' ? yearPick + '年' : '';
      const lbl = [shortTitle, subPick, yLbl].filter(Boolean).join(' · ');
      if (seqBtn) {
        seqBtn.disabled = !seqPool.length;
        seqBtn.textContent = !seqPool.length ? '暂无题目'
          : und.length ? `${done > 0 ? '继续做题' : '开始做题'}（${Math.min(20, und.length)}）` : `重做本节（${Math.min(20, seqPool.length)}）`;
        seqBtn.onclick = () => launchOrdered(seqPool, 0, lbl, subPick);
      }

      if (ulEl) {
        ulEl.innerHTML = filtered.length ? filtered.map((q, idx) => {
          const c = S.cards[q.id];
          const prevHtml = richPreviewHtml(q, 62, false);
          return `<li><a href="#" class="bk-item" data-qidx="${idx}">
            <div class="bk-itop">
              <i class="dot ${c ? (c.p === q.ans ? 'y' : c.kind === 'slip' ? 's' : 'n') : ''}"></i>
              <span class="bk-src-t">${esc(q.src)}</span>
              ${!subPick ? `<em>${esc(q.sub || '')}</em>` : ''}
              ${lvBadge(q)}
            </div>
            <div class="bk-iprev">${prevHtml}</div>
          </a></li>`;
        }).join('') : '<li class="row-i off"><span>暂无符合条件的题目</span></li>';
        typeset(ulEl, true);
        ulEl.querySelectorAll('[data-qidx]').forEach(a => a.onclick = ev => {
          ev.preventDefault();
          launchOrdered(filtered, +a.dataset.qidx, lbl, subPick);
        });
      }
    };
    drawTp();

    $('#back').onclick = ev => {
      ev.preventDefault();
      location.replace(lastBrowseOrigin === '#/search' ? '#/search' : '#/');
    };
    const roamTpBtn = $('#drillRoamTp');
    if (roamTpBtn) roamTpBtn.onclick = () => startRoam(subj, { tid: tid });
    const fmBtn = $('#tpFm');
    if (fmBtn) fmBtn.onclick = () => openFormulaDrawer(tid);
    $('#pr').onclick = () => {
      const pool = (subPick ? scopedQs.filter(q => q.sub === subPick) : scopedQs).filter(matchYear);
      const yLbl = yearPick === 'recent3' ? '近3年' : yearPick !== 'all' ? yearPick + '年' : '';
      printAsk(subj, pool.map(q => q.id), [shortTitle, subPick, yLbl].filter(Boolean).join(' · ') || t.name, true);
    };
  });
}

/* ───────────── 科学分层随机一题（全母型遍历 + 错题同源追击 + 跨维知识图谱） ───────────── */
const CONCEPT_GRAPH = {
  'm-ratio': { peers: [['m-eqapp', '设 k 转化不定/利润方程'], ['m-avg', '混合比例与十字交叉同源']], cross: [{ label: '互通逻辑 · 比例与基数陷阱', hash: '#/t/logic/l-infer' }] },
  'm-work':  { peers: [['m-ratio', '设特值公倍数转整数效率'], ['m-move', '同量守恒与比例换算']], cross: [] },
  'm-move':  { peers: [['m-ratio', '同时刻路程比即速度比'], ['m-eqapp', '多阶段行程列方程求解']], cross: [] },
  'm-avg':   { peers: [['m-stat', '均值中位数与权重分布'], ['m-ratio', '十字交叉求两群体基数比']], cross: [{ label: '互通逻辑 · 集合数量与比例推论', hash: '#/t/logic/l-infer' }] },
  'm-eqapp': { peers: [['m-ineq', '二次最值与不等式区间'], ['m-ratio', '见比设 k 消元列式']], cross: [] },
  'm-real':  { peers: [['m-ineq', '绝对值分段转不等式解集'], ['m-ana', '数轴距离和与对称折线最值']], cross: [{ label: '互通逻辑 · 反例证伪（前真后假）', hash: '#/t/logic/l-cond' }] },
  'm-alg':   { peers: [['m-ineq', '函数零点即一元二次方程实根'], ['m-seq', '恒等变形与裂项求和']], cross: [] },
  'm-ineq':  { peers: [['m-alg', '抛物线图像定根与符号'], ['m-seq', '等差 Sₙ 二次函数最值']], cross: [{ label: '互通逻辑 · 条件充分性小推大', hash: '#/t/logic/l-cond' }] },
  'm-seq':   { peers: [['m-ineq', 'Sₙ 无常数项二次函数最值'], ['m-alg', '裂项相消与递推化简']], cross: [] },
  'm-plane': { peers: [['m-ana', '坐标系把几何关系代数化'], ['m-solid', '立体截面与表面展开平面化']], cross: [] },
  'm-ana':   { peers: [['m-plane', '圆心距 d 与几何弦长勾股'], ['m-ineq', '可行域与线性规划最值']], cross: [] },
  'm-solid': { peers: [['m-plane', '立体问题平面化（截面/展开）'], ['m-ana', '外接球半径与距离公式']], cross: [] },
  'm-comb':  { peers: [['m-prob', '排列组合即古典概型计数基础'], ['m-avg', '至多至少与正难则反']], cross: [{ label: '互通逻辑 · 分组选派名额约束', hash: '#/t/logic/l-match' }] },
  'm-prob':  { peers: [['m-comb', '分类分步与 1-对立事件'], ['m-stat', '期望方差与分布特征']], cross: [] },
  'm-stat':  { peers: [['m-avg', '均值方差与十字交叉'], ['m-prob', '样本波动与概率分布']], cross: [] },
  'l-cond':  { peers: [['l-match', '假言推矛盾是匹配破冰起点'], ['l-truth', '逻辑真与事实真及矛盾取否']], cross: [{ label: '互通数学 · 条充「小范围 ⊆ 大范围」', hash: '#/t/math/m-ineq' }, { label: '互通写作 · 论效[充]混淆充分必要', hash: '#/writing/roam/lz' }] },
  'l-truth': { peers: [['l-cond', '假言转或与矛盾 A∧¬B'], ['l-match', '假设归谬逼出隐藏事实']], cross: [{ label: '互通数学 · 特例证伪思维', hash: '#/t/math/m-real' }] },
  'l-order': { peers: [['l-match', '一一对应三大约束互通'], ['l-num', '位置跨度与数量守恒']], cross: [] },
  'l-match': { peers: [['l-cond', '至多至少转「或」串联归谬'], ['l-order', '高频元素与最大否定切入']], cross: [{ label: '互通数学 · 排列组合分组选派', hash: '#/t/math/m-comb' }] },
  'l-num':   { peers: [['l-match', '名额缺口与总量守恒'], ['l-order', '行列交汇唯一性锁死']], cross: [{ label: '互通数学 · 不定方程整数解', hash: '#/t/math/m-eqapp' }] },
  'l-weak':  { peers: [['l-sup', '同一因果桥正说支持、反说削弱'], ['l-assm', '拆桥即否定论证必要前提']], cross: [{ label: '互通写作 · 论效反驳四宝（指出不同）', hash: '#/writing/roam/lz' }] },
  'l-sup':   { peers: [['l-assm', '前半重复搭桥 B→C / 后半指出相同'], ['l-weak', '前假后假对照 vs 前真后假反驳']], cross: [{ label: '互通写作 · 论说文因果论证四招', hash: '#/writing/roam/ls' }] },
  'l-assm':  { peers: [['l-sup', '搭桥补全逻辑与可行前提'], ['l-weak', '否定代入即最强削弱']], cross: [{ label: '互通写作 · 论效寻找绝对词缺口', hash: '#/writing/roam/lz' }] },
  'l-expl':  { peers: [['l-weak', '引入他因兼顾矛盾双面'], ['l-sup', '锁定对照组真实差异因']], cross: [] },
  'l-struct':{ peers: [['l-cond', '抽离文字比对量词与箭头方向'], ['l-weak', '识别概念漂移与强加因果']], cross: [{ label: '互通写作 · 论效「强混不绝全白充」', hash: '#/writing/guide/lz' }] },
  'l-infer': { peers: [['l-cond', '验逻辑真假仅前真后假为假'], ['l-weak', '比例基数与趋势范围陷阱']], cross: [{ label: '互通数学 · 比例与增长率基数', hash: '#/t/math/m-ratio' }] }
};

function roamStateOf(subj) {
  S.roam = S.roam || {};
  if (!S.roam[subj] || typeof S.roam[subj] !== 'object') {
    S.roam[subj] = { cycle: 1, visited: [], recentIds: [], tot: subj === 'math' ? 50 : 23, pendingIds: [], pendingAns: {}, pendingRecTag: '', pendingDesc: '', hist: [] };
  }
  const st = S.roam[subj];
  if (!Array.isArray(st.visited)) st.visited = [];
  if (!Array.isArray(st.recentIds)) st.recentIds = [];
  if (!Array.isArray(st.pendingIds)) st.pendingIds = [];
  if (!st.pendingAns || typeof st.pendingAns !== 'object') st.pendingAns = {};
  if (!Array.isArray(st.hist)) st.hist = [];
  if (!st.cycle || st.cycle < 1) st.cycle = 1;
  return st;
}
function pushRoamHistList(arr, ids) {
  if (!Array.isArray(arr) || !Array.isArray(ids) || !ids.length) return arr || [];
  const sig = ids.join(',');
  const out = arr.filter(h => Array.isArray(h) && h.join(',') !== sig);
  out.push(ids.slice());
  return out.length > 20 ? out.slice(-20) : out;
}
function pushRoamHist(st, ids) {
  if (!st || !Array.isArray(ids) || !ids.length) return;
  st.hist = pushRoamHistList(st.hist || [], ids);
}

function markRoamVisited(subj, q) {
  if (!q) return;
  const st = roamStateOf(subj);
  const key = q.sub || q.t;
  if (key && st.visited.indexOf(key) < 0) st.visited.push(key);
  if (st.tot && st.visited.length >= st.tot) {
    st.cycle = (st.cycle || 1) + 1;
    st.visited = [];
    toast(`已完成第 ${st.cycle - 1} 轮题型练习，开启第 ${st.cycle} 轮`);
  }
  st.recentIds = [q.id].concat(st.recentIds.filter(x => x !== q.id)).slice(0, 40);
}

function pickRoamQuestion(d, subj, opts) {
  opts = opts || {};
  indexBank(d, subj);
  const st = roamStateOf(subj);
  const onlyReal = S.realOnly !== false;
  let pool = d.qs.filter(q => !q.skip && (!onlyReal || q.real));
  if (opts.tid) pool = pool.filter(q => q.t === opts.tid);
  if (opts.sub) pool = pool.filter(q => (q.sub || q.t) === opts.sub);
  if (!pool.length) {
    pool = d.qs.filter(q => !q.skip && (!opts.tid || q.t === opts.tid) && (!opts.sub || (q.sub || q.t) === opts.sub));
  }
  if (!pool.length) return null;

  const now = Date.now();
  if (!opts.tid && !opts.sub) {
    const recent5 = new Set((st.recentIds || []).slice(0, 5));
    if (opts.excludeId) recent5.add(opts.excludeId);
    const dueReview = pool.filter(q => {
      if (recent5.has(q.id) || q.grp) return false;
      const c = S.cards[q.id];
      return c && (isWrongC(c) || fsrsRecall(c, now) < 0.82);
    });
    if (dueReview.length && Math.random() < 0.30) {
      dueReview.sort((a, b) => {
        const ca = S.cards[a.id], cb = S.cards[b.id];
        const sa = (isWrongC(ca) ? 2 : 0) + (1 - fsrsRecall(ca, now));
        const sb = (isWrongC(cb) ? 2 : 0) + (1 - fsrsRecall(cb, now));
        return sb - sa;
      });
      const topK = dueReview.slice(0, Math.min(4, dueReview.length));
      const revPick = topK[Math.floor(Math.random() * topK.length)];
      if (revPick) {
        st.recentIds = [revPick.id].concat(st.recentIds.filter(x => x !== revPick.id)).slice(0, 40);
        return revPick;
      }
    }
  }

  const buckets = new Map();
  pool.forEach(q => {
    const k = q.sub || q.t;
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push(q);
  });

  if (!opts.tid && !opts.sub) {
    st.tot = buckets.size;
    st.visited = st.visited.filter(k => buckets.has(k));
  }

  let keys = Array.from(buckets.keys());
  let unvisited = keys.filter(k => st.visited.indexOf(k) < 0);
  if (!unvisited.length) {
    if (!opts.tid && !opts.sub) {
      st.cycle = (st.cycle || 1) + 1;
      st.visited = [];
    }
    unvisited = keys;
  }

  const recentTids = new Set();
  const lastQ = opts.excludeId ? d.byId[opts.excludeId] : null;
  if (lastQ && lastQ.t) recentTids.add(lastQ.t);
  (st.recentIds || []).slice(0, 2).forEach(rid => {
    const rq = d.byId[rid];
    if (rq && rq.t) recentTids.add(rq.t);
  });
  const weights = unvisited.map(k => {
    const qs = buckets.get(k);
    const stSub = subStat(subj, k);
    let w = 1.0;
    if (stSub.n > 0) w += (1 - stSub.acc) * 1.4;
    if (qs.some(q => S.cards[q.id] && (isWrongC(S.cards[q.id]) || (S.cards[q.id].due && S.cards[q.id].due <= now)))) w += 1.5;
    if (qs.every(q => !S.cards[q.id])) w += 0.9;
    const realRatio = qs.filter(q => q.real).length / Math.max(1, qs.length);
    w += realRatio * 0.4;
    if (qs[0] && recentTids.has(qs[0].t) && unvisited.length > 2) w *= 0.22;
    return w;
  });

  let sumW = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * sumW, chosenKey = unvisited[0];
  for (let i = 0; i < unvisited.length; i++) {
    r -= weights[i];
    if (r <= 0) { chosenKey = unvisited[i]; break; }
  }

  let cands = buckets.get(chosenKey) || pool;
  const singles = cands.filter(q => !q.grp);
  if (singles.length) cands = singles;
  const recentSet = new Set((st.recentIds || []).concat(opts.excludeId ? [opts.excludeId] : []));
  const fresh = cands.filter(q => !recentSet.has(q.id));
  if (fresh.length) cands = fresh;
  else if (opts.excludeId && cands.length > 1) cands = cands.filter(q => q.id !== opts.excludeId);

  const biasAns = subj === 'math' ? dsBiasAns() : null;
  const scored = cands.map(q => {
    const c = S.cards[q.id];
    let sc = 0;
    if (c && (isWrongC(c) || (c.due && c.due <= now))) sc += 3.0;
    else if (!c) sc += 2.2;
    if (q.real) sc += 0.8;
    if (biasAns && q.kind === 'cond' && q.ans === biasAns) sc += 0.7;
    sc -= Math.abs(pWin(subj, q) - 0.62) * 1.1;
    sc += Math.random() * 0.5;
    return { q, sc };
  }).sort((a, b) => b.sc - a.sc);

  const picked = scored[0] ? scored[0].q : cands[0];
  if (picked) {
    st.recentIds = [picked.id].concat(st.recentIds.filter(x => x !== picked.id)).slice(0, 40);
  }
  return picked;
}

function findHomologousNext(d, subj, q, excludeSet) {
  if (!d || !q) return null;
  const lk = getLinkedCases(d, subj, q);
  const seen = new Set();
  const cands = [];
  const add = x => {
    if (!x || x.id === q.id || x.skip || seen.has(x.id) || (excludeSet && excludeSet.has(x.id))) return;
    seen.add(x.id);
    cands.push(x);
  };
  (lk.reals || []).forEach(add);
  (lk.mocks || []).forEach(add);
  d.qs.forEach(x => { if (x.t === q.t && x.sub === q.sub) add(x); });
  const singles = cands.filter(x => !x.grp);
  const list = singles.length ? singles : cands;
  if (!list.length) return null;
  const preferReal = S.realOnly !== false;
  list.sort((a, b) => {
    const scoreOf = x => {
      let sc = (x.sub === q.sub ? 10 : 0) + (x.kind === q.kind ? 2 : 0);
      if (preferReal && x.real) sc += 1.5;
      if (q._toks && x._toks) q._toks.forEach(t => { if (x._toks.has(t)) sc += 2; });
      const c = S.cards[x.id];
      if (!c || isWrongC(c)) sc += 2.5;
      const dlv = (x.lv || 2) - (q.lv || 2);
      if (dlv === 0 || dlv === -1) sc += 1.5;
      return sc;
    };
    return scoreOf(b) - scoreOf(a);
  });
  return list[0];
}

function buildTopicPeers(subj) {
  const peers = {};
  (TOPIC_EDGES[subj] || []).forEach(([a, b]) => {
    (peers[a] = peers[a] || []).push(b);
    (peers[b] = peers[b] || []).push(a);
  });
  return peers;
}

function pickRoamWithMacEngine(d, subj, opts) {
  opts = opts || {};
  if (!window.AV_MAC_REC || typeof window.AV_MAC_REC.pickNext !== 'function' || opts.sub) {
    return Promise.resolve({ q: pickRoamQuestion(d, subj, opts), recTag: '' });
  }
  const onlyReal = S.realOnly !== false;
  let pool = d.qs.filter(q => !q.skip && (!opts.tid || q.t === opts.tid) && (!onlyReal || q.real));
  if (!pool.length) pool = d.qs.filter(q => !q.skip && (!opts.tid || q.t === opts.tid));
  if (!pool.length) return Promise.resolve({ q: null, recTag: '' });
  const tWeights = {};
  topicsOf(subj).forEach(t => { tWeights[t.id] = t.w || 1; });
  const recPool = pool.map(q => ({
    id: q.id,
    topic: q.t,
    lv: q.lv || 2,
    w: tWeights[q.t] || 1
  }));
  return window.AV_MAC_REC.pickNext({
    subj: subj,
    excludeId: opts.excludeId || '',
    peers: buildTopicPeers(subj),
    pool: recPool
  }).then(res => {
    const q = res && res.id ? d.byId[res.id] : null;
    if (q) return { q, recTag: res.reasonTag || '' };
    return { q: pickRoamQuestion(d, subj, opts), recTag: '' };
  }).catch(() => ({ q: pickRoamQuestion(d, subj, opts), recTag: '' }));
}

function startRoam(subj, opts) {
  opts = opts || {};
  Promise.all([loadData(subj), subj === 'logic' ? new Promise(r => loadLogicNotes(r)) : Promise.resolve()])
    .then(([d]) => {
      const st = roamStateOf(subj);
      if (!opts.tid && !opts.sub && !opts.forceNew && st.pendingIds.length && st.pendingIds.every(x => d.byId[x])) {
        const ids = st.pendingIds.slice();
        const savedAns = Object.assign({}, st.pendingAns || {});
        startSession({
          mode: 'roam',
          subj: subj,
          tid: '',
          ids: ids,
          ans: savedAns,
          recTag: st.pendingRecTag || '',
          roamChain: 0,
          roamFwd: [],
          roamSnap: {},
          tidHist: [],
          seenInRun: ids.slice(),
          title: '刷一题'
        });
        return;
      }
      return pickRoamWithMacEngine(d, subj, opts).then(({ q, recTag }) => {
        if (!q) { toast('暂无可抽题目'); return; }
        const ids = [];
        pushQ({ ids }, d, q);
        if (!opts.tid && !opts.sub) {
          st.pendingIds = ids.slice();
          st.pendingAns = {};
          st.pendingRecTag = recTag || '';
          st.pendingDesc = q.src + (q.sub ? ' · ' + q.sub : '');
          save();
        }
        startSession({
          mode: 'roam',
          subj: subj,
          tid: opts.tid || '',
          ids: ids,
          recTag: recTag || '',
          roamChain: 0,
          roamFwd: [],
          roamSnap: {},
          tidHist: [],
          seenInRun: ids.slice(),
          title: opts.tid ? (topicName(subj, opts.tid).split(' · ')[0] + ' · 刷一题') : '刷一题'
        });
      });
    });
}

function roamSwapTo(nextQ, chainDelta, recTag) {
  const cur = S.cur;
  if (!cur || !nextQ) return;
  const d = DATA[cur.subj];
  const st = roamStateOf(cur.subj);
  cur.roamSnap = cur.roamSnap || {};
  if (cur.ids && cur.ids.length) {
    if (cur.ans && Object.keys(cur.ans).length) cur.roamSnap[cur.ids.join(',')] = Object.assign({}, cur.ans);
    if (cur.tid) cur.tidHist = pushRoamHistList(cur.tidHist || [], cur.ids);
    else pushRoamHist(st, cur.ids);
  }
  cur.roamFwd = [];
  const ids = [];
  pushQ({ ids }, d, nextQ);
  cur.ids = ids;
  cur.i = 0;
  cur.ans = {};
  cur.elim = {};
  cur.qt = Date.now();
  cur.recTag = recTag || '';
  cur.roamChain = chainDelta > 0 ? ((cur.roamChain || 0) + chainDelta) : 0;
  cur.seenInRun = (cur.seenInRun || []).concat(ids).slice(-25);
  if (!cur.tid) {
    st.pendingIds = ids.slice();
    st.pendingAns = {};
    st.pendingRecTag = cur.recTag;
    st.pendingDesc = nextQ.src + (nextQ.sub ? ' · ' + nextQ.sub : '');
  }
  save();
  viewSession('next');
}

function roamGoPrev() {
  const cur = S.cur;
  if (!cur || cur.mode !== 'roam') return;
  const d = DATA[cur.subj];
  const st = roamStateOf(cur.subj);
  const histArr = cur.tid ? (cur.tidHist = cur.tidHist || []) : st.hist;
  const curSig = (cur.ids || []).join(',');
  let prevIds = null;
  while (histArr.length) {
    const cand = histArr.pop();
    if (Array.isArray(cand) && cand.length && cand.every(x => d.byId[x]) && cand.join(',') !== curSig) {
      prevIds = cand;
      break;
    }
  }
  if (!prevIds) { toast('没有上一题记录'); return; }
  cur.roamSnap = cur.roamSnap || {};
  cur.roamFwd = cur.roamFwd || [];
  if (cur.ids && cur.ids.length) {
    if (cur.ans && Object.keys(cur.ans).length) cur.roamSnap[curSig] = Object.assign({}, cur.ans);
    if (!cur.roamFwd.length || cur.roamFwd[cur.roamFwd.length - 1].join(',') !== curSig) cur.roamFwd.push(cur.ids.slice());
  }
  cur.ids = prevIds.slice();
  cur.i = 0;
  cur.ans = Object.assign({}, cur.roamSnap[prevIds.join(',')] || {});
  cur.elim = {};
  cur.qt = Object.keys(cur.ans).length ? 0 : Date.now();
  cur.recTag = '';
  cur.roamChain = 0;
  save();
  viewSession('prev');
}

function renderKnowledgeBridge(d, subj, q) {
  if (!q) return '';
  const g = CONCEPT_GRAPH[q.t] || { peers: [], cross: [] };
  const sk = q.t + '|' + (q.sub || '');
  const rn = (d.subLaws && d.subLaws[sk]) ? d.subLaws[sk].realN : 0;
  const crossList = (g.cross || []).slice();
  if (subj === 'math' && q.kind === 'cond' && !crossList.some(c => c.hash.indexOf('writing') >= 0)) {
    crossList.push({ label: '互通写作 · 论效[充]混淆充分必要', hash: '#/writing/roam/lz' });
  }
  const peerBtns = (g.peers || []).slice(0, 2).map(([tid, why]) => {
    const nm = topicName(subj, tid).split(' · ')[0];
    return `<button type="button" class="kb-chip" data-roam-tid="${tid}" title="${esc(why)}"><span>${esc(nm)}</span><em>${esc(why)}</em></button>`;
  }).join('');
  const crossLinks = crossList.slice(0, 2).map(c => `<a class="kb-chip is-cross" href="${c.hash}">${esc(c.label)} →</a>`).join('');
  return `<section class="know-bridge">
    <div class="kb-head">
      <b>知识联结</b>
      ${q.sub ? `<button type="button" class="kb-sub-btn" data-roam-sub="${esc(q.sub)}">${esc(q.sub)}${rn ? ' · 真题×' + rn : ''} · 抽同型 →</button>` : ''}
    </div>
    ${(peerBtns || crossLinks) ? `<div class="kb-chips">${peerBtns}${crossLinks}</div>` : ''}
  </section>`;
}

/* ───────────── 做题页:母题规律条 + 同源模拟例题即时调用 ───────────── */
function startDyn(subj, o) {
  Promise.all([loadData(subj), subj === 'logic' ? new Promise(r => loadLogicNotes(r)) : Promise.resolve()])
    .then(([d]) => {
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
function startSession(o) {
  if (!o.ids.length) { toast('没有可做的题'); return; }
  const c = S.cur;
  if (c && c.ids && c.ids.length) markShown(c.subj, c.ids);
  markShown(o.subj, o.ids);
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
  const cur = S.cur;
  let to = (cur && cur.from) || '#/';
  if (to === '#/s' || to === '#/sum') to = '#/';
  if (clear) { S.cur = null; save(); }
  location.replace(to);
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

  return `<section class="case-card">
    <div class="case-head">
      <button type="button" class="case-tog" aria-expanded="false">
        <span class="case-arrow" aria-hidden="true">▸</span>
        <span class="case-title">同源母题</span>
        <span class="case-cnt mono">真题 ${SL.realN || lk.reals.length}${SL.mockN ? ' · 例题 ' + SL.mockN : ''}</span>
      </button>
      <button type="button" class="case-pack-btn" data-pack5="${q.id}">连刷 5 题</button>
    </div>
    <div class="case-body" hidden>
      ${tags.length ? `<div class="law-bar"><div class="law-tags" style="margin-top:0">${tags.join('')}</div></div>` : ''}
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
                <a href="#" class="inject" data-inj="${cq.id}">+ 插到下一题</a>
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
  </section>`;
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

/* ───────────── 管综数学/逻辑解析深度结构化 (考生第一视角) ───────────── */
function splitSafeSentences(html) {
  const rawLines = String(html || '').split(/<br\s*\/?>|\r?\n/i).map(x => x.trim()).filter(Boolean);
  const out = [];
  rawLines.forEach(line => {
    if (plainText(line).length <= 28 || /<(?:table|img|pre|ol|ul|div)\b/i.test(line)) {
      out.push(line);
      return;
    }
    let inInline = false, inDisplay = false, inTag = false, buf = '';
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '\\' && line[i + 1] === '$' && !inTag) {
        buf += '\\$'; i++; continue;
      }
      if (!inTag && ch === '$') {
        if (line[i + 1] === '$') {
          inDisplay = !inDisplay;
          buf += '$$'; i++; continue;
        }
        inInline = !inInline;
        buf += ch;
        continue;
      }
      if (!inInline && !inDisplay) {
        if (ch === '<') inTag = true;
        else if (ch === '>') inTag = false;
      }
      buf += ch;
      if (!inInline && !inDisplay && !inTag && (ch === '。' || ch === '；' || (ch === ';' && !/&[a-zA-Z#0-9]{1,8};$/.test(buf)))) {
        const t = buf.trim();
        if (t) out.push(t);
        buf = '';
      }
    }
    const rest = buf.trim();
    if (rest) out.push(rest);
  });
  return out;
}

function cleanMathTex(s) {
  let t = String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&le;/g, '<=').replace(/&ge;/g, '>=').replace(/&nbsp;/g, ' ')
    .replace(/\\(?:left|right|big|Big|,|:|;|!|\s)/g, '')
    .replace(/\\dfrac/g, '\\frac')
    .replace(/\\le\b/g, '<=').replace(/\\ge\b/g, '>=').replace(/\\lt\b/g, '<').replace(/\\gt\b/g, '>')
    .replace(/\\infty\b/g, '∞');
  t = t.replace(/\\sqrt\{(-?\d+(?:\.\d+)?)\}/g, (_, n) => {
    const v = parseFloat(n);
    return v >= 0 ? String(+Math.sqrt(v).toFixed(4)) : _;
  }).replace(/\\sqrt(\d)/g, (_, d) => String(+Math.sqrt(+d).toFixed(4)));
  for (let pass = 0; pass < 3; pass++) {
    t = t.replace(/\\frac\{(-?\d+(?:\.\d+)?)\}\{(-?\d+(?:\.\d+)?)\}/g, (_, a, b) => {
      const den = parseFloat(b);
      return den ? String(+(parseFloat(a) / den).toFixed(4)) : _;
    });
  }
  t = t.replace(/\\frac(\d)(\d)/g, (_, a, b) => (+b ? String(+(+a / +b).toFixed(4)) : _));
  return t.replace(/\$+/g, '').replace(/\s+/g, '');
}

function parseMathNum(tok) {
  if (tok == null) return NaN;
  const s = String(tok).trim();
  if (!s) return NaN;
  if (/^[+-]?\d+(?:\.\d+)?$/.test(s)) return parseFloat(s);
  const mf = s.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (mf) { const d = parseFloat(mf[2]); return d ? parseFloat(mf[1]) / d : NaN; }
  return NaN;
}

function renderMathViz(q) {
  if (!q || q.fig) return '';
  try {
    const srcStem = cleanMathTex((q.stem || '') + ' ' + (q.c1 || '') + ' ' + (q.c2 || ''));
    const srcSol = cleanMathTex(q.sol || '');
    const allTex = srcStem + ' ' + srcSol;

    const okNum = v => typeof v === 'number' && Number.isFinite(v);
    const fmtC = v => {
      const r = Math.abs(v) < 1e-3 ? 0 : +v.toFixed(2);
      return Number.isInteger(r) ? String(r) : String(r);
    };
    const wrapViz = (svg, cap) => {
      if (!svg || /NaN|Infinity|undefined/.test(svg)) return '';
      return `<div class="sol-viz">${svg}${cap ? `<div class="sol-viz-cap">${esc(cap)}</div>` : ''}</div>`;
    };

    // 1. 2D 坐标系图（圆 / 直线 / 抛物线 / 点）
    const circles = [], lines = [], parabolas = [], pts = [];
    const addCircle = (cx, cy, r) => {
      if (!okNum(cx) || !okNum(cy) || !okNum(r) || r <= 0.05 || r > 500) return;
      if (!circles.some(c => Math.hypot(c.cx - cx, c.cy - cy) < 1e-3 && Math.abs(c.r - r) < 1e-3)) {
        circles.push({ cx, cy, r });
      }
    };
    const addLine = (A, B, C) => {
      if (!okNum(A) || !okNum(B) || !okNum(C)) return;
      const len = Math.hypot(A, B);
      if (len < 1e-6) return;
      let a = A / len, b = B / len, c = C / len;
      if (a < -1e-6 || (Math.abs(a) < 1e-6 && b < 0)) { a = -a; b = -b; c = -c; }
      if (!lines.some(l => Math.abs(l.a - a) < 1e-3 && Math.abs(l.b - b) < 1e-3 && Math.abs(l.c - c) < 1e-3)) {
        lines.push({ a, b, c, A, B, C });
      }
    };
    const addPt = (lbl, x, y) => {
      if (!okNum(x) || !okNum(y) || Math.abs(x) > 500 || Math.abs(y) > 500) return;
      if (!pts.some(p => Math.hypot(p.x - x, p.y - y) < 1e-3)) pts.push({ lbl: lbl || '', x, y });
    };

    const NR = '([+-]?\\d+(?:\\.\\d+)?)';
    const parseShift = s => {
      if (!s) return 0;
      const m = s.match(/^([+-]\d+(?:\.\d+)?)$/);
      return m ? -parseFloat(m[1]) : 0;
    };
    // 标准圆: (x±a)^2+(y±b)^2=R / x^2+(y±b)^2=R / (x±a)^2+y^2=R / x^2+y^2=R
    const reStdC = /(?:(\(x([+-]\d+(?:\.\d+)?)\)\^2)|x\^2)\+(?:(\(y([+-]\d+(?:\.\d+)?)\)\^2)|y\^2)=(\d+(?:\.\d+)?)/g;
    let m;
    while ((m = reStdC.exec(allTex)) !== null) {
      const cx = m[1] ? parseShift(m[2]) : 0;
      const cy = m[3] ? parseShift(m[4]) : 0;
      const R = parseFloat(m[5]);
      if (R > 0) addCircle(cx, cy, Math.sqrt(R));
    }
    // 一般圆: x^2+y^2+Dx+Ey+F=0 或 x^2+Dx+y^2+Ey+F=0
    const reGen1 = /x\^2\+y\^2((?:[+-](?:\d+(?:\.\d+)?)?[xy]|[+-]\d+(?:\.\d+)?)+)=0/g;
    const reGen2 = /x\^2([+-](?:\d+(?:\.\d+)?)?x)\+y\^2((?:[+-](?:\d+(?:\.\d+)?)?y|[+-]\d+(?:\.\d+)?)*)=0/g;
    const parseCircleBody = body => {
      const mx = body.match(/([+-](?:\d+(?:\.\d+)?)?)x(?![\^a-z])/);
      const my = body.match(/([+-](?:\d+(?:\.\d+)?)?)y(?![\^a-z])/);
      const rest = body.replace(/[+-](?:\d+(?:\.\d+)?)?[xy]/g, '');
      const mf = rest.match(/([+-]\d+(?:\.\d+)?)$/);
      const D = mx ? (mx[1] === '+' ? 1 : mx[1] === '-' ? -1 : parseFloat(mx[1])) : 0;
      const E = my ? (my[1] === '+' ? 1 : my[1] === '-' ? -1 : parseFloat(my[1])) : 0;
      const F = mf ? parseFloat(mf[1]) : 0;
      const cx = -D / 2, cy = -E / 2, r2 = cx * cx + cy * cy - F;
      if (r2 > 0.01) addCircle(cx, cy, Math.sqrt(r2));
    };
    while ((m = reGen1.exec(allTex)) !== null) parseCircleBody(m[1]);
    while ((m = reGen2.exec(allTex)) !== null) parseCircleBody(m[1] + m[2]);

    // 直线一般式: Ax + By + C = 0 或 Ax + By = C（仅纯数字系数）
    const reLineGen = /(?:^|[^a-zA-Z0-9_^])([+-]?(?:\d+(?:\.\d+)?)?)x([+-](?:\d+(?:\.\d+)?)?)y([+-]\d+(?:\.\d+)?)?=([+-]?\d+(?:\.\d+)?)(?=[^a-zA-Z0-9_^]|$)/g;
    while ((m = reLineGen.exec(allTex)) !== null) {
      const A = m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : parseFloat(m[1]);
      const B = m[2] === '+' ? 1 : m[2] === '-' ? -1 : parseFloat(m[2]);
      const cL = m[3] ? parseFloat(m[3]) : 0, cR = parseFloat(m[4]);
      addLine(A, B, cL - cR);
    }
    // 斜截式: y = kx + b（纯数字）
    const reLineSlope = /(?:^|[^a-zA-Z0-9_^])y=([+-]?(?:\d+(?:\.\d+)?)?)x([+-]\d+(?:\.\d+)?)?(?=[^a-zA-Z0-9_^\+]|$)/g;
    while ((m = reLineSlope.exec(allTex)) !== null) {
      const k = m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : parseFloat(m[1]);
      const b = m[2] ? parseFloat(m[2]) : 0;
      addLine(k, -1, b);
    }
    // 抛物线: y = ax^2 + bx + c
    const rePara = /(?:y|f\(x\))=([+-]?(?:\d+(?:\.\d+)?)?)x\^2([+-](?:\d+(?:\.\d+)?)?x)?([+-]\d+(?:\.\d+)?)?(?=[^a-zA-Z0-9_]|$)/g;
    while ((m = rePara.exec(allTex)) !== null) {
      const a = m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : parseFloat(m[1]);
      let b = 0;
      if (m[2]) {
        const s = m[2].slice(0, -1);
        b = s === '+' ? 1 : s === '-' ? -1 : parseFloat(s);
      }
      const c = m[3] ? parseFloat(m[3]) : 0;
      if (okNum(a) && Math.abs(a) > 1e-4) parabolas.push({ a, b, c });
    }
    // 显式关键点
    const rePt = /(?:圆心|定点|交点|切点|顶点|过|点)?([A-Z])?\((-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\)/g;
    while ((m = rePt.exec(allTex)) !== null && pts.length < 4) {
      addPt(m[1] || '', parseFloat(m[2]), parseFloat(m[3]));
    }
    if (/原点/.test(allTex) && (circles.length || lines.length)) addPt('O', 0, 0);

    if (circles.length || parabolas.length || lines.length >= 2 || (lines.length === 1 && pts.length >= 1)) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      const expand = (x, y) => {
        if (!okNum(x) || !okNum(y)) return;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      };
      circles.forEach(c => { expand(c.cx - c.r, c.cy - c.r); expand(c.cx + c.r, c.cy + c.r); });
      pts.forEach(p => expand(p.x, p.y));
      parabolas.forEach(p => {
        const vx = -p.b / (2 * p.a), vy = p.a * vx * vx + p.b * vx + p.c;
        const span = Math.max(2, Math.sqrt(4 / Math.abs(p.a)));
        expand(vx - span, vy); expand(vx + span, p.a * (vx + span) * (vx + span) + p.b * (vx + span) + p.c);
      });
      if (!okNum(minX)) {
        lines.forEach(l => {
          if (Math.abs(l.a) > 1e-4) expand(-l.c / l.a, 0);
          if (Math.abs(l.b) > 1e-4) expand(0, -l.c / l.b);
        });
      }
      if (!okNum(minX)) { minX = -4; maxX = 4; minY = -4; maxY = 4; }
      if (minX > -0.5 && maxX > 0 && minX < 6) minX = Math.min(minX, -0.8);
      if (maxX < 0.5 && minX < 0 && maxX > -6) maxX = Math.max(maxX, 0.8);
      if (minY > -0.5 && maxY > 0 && minY < 6) minY = Math.min(minY, -0.8);
      if (maxY < 0.5 && minY < 0 && maxY > -6) maxY = Math.max(maxY, 0.8);

      const cxW = (minX + maxX) / 2, cyW = (minY + maxY) / 2;
      const pw = 272, ph = 168, x0 = 24, y0 = 16;
      const spanX = Math.max(2.4, (maxX - minX) * 1.28);
      const spanY = Math.max(2.4, (maxY - minY) * 1.28);
      const scale = Math.min(pw / spanX, ph / spanY);
      const sx = x => +(x0 + pw / 2 + (x - cxW) * scale).toFixed(1);
      const sy = y => +(y0 + ph / 2 - (y - cyW) * scale).toFixed(1);
      const wMinX = cxW - pw / (2 * scale), wMaxX = cxW + pw / (2 * scale);
      const wMinY = cyW - ph / (2 * scale), wMaxY = cyW + ph / (2 * scale);

      const els = [];
      if (wMinX <= 0 && wMaxX >= 0) {
        const ax = sx(0);
        els.push(`<line class="mv-axis" x1="${ax}" y1="${y0}" x2="${ax}" y2="${y0 + ph}"/><text class="mv-lbl" x="${ax + 4}" y="${y0 + 10}">y</text>`);
      }
      if (wMinY <= 0 && wMaxY >= 0) {
        const ay = sy(0);
        els.push(`<line class="mv-axis" x1="${x0}" y1="${ay}" x2="${x0 + pw}" y2="${ay}"/><text class="mv-lbl" x="${x0 + pw - 8}" y="${ay - 5}">x</text>`);
      }
      if (wMinX <= 0 && wMaxX >= 0 && wMinY <= 0 && wMaxY >= 0) {
        els.push(`<text class="mv-lbl" x="${sx(0) - 10}" y="${sy(0) + 12}">O</text>`);
      }
      circles.slice(0, 3).forEach((c, idx) => {
        const rx = sx(c.cx), ry = sy(c.cy), rr = +(c.r * scale).toFixed(1);
        els.push(`<circle class="${idx === 0 ? 'mv-fill' : 'mv-sub'}" cx="${rx}" cy="${ry}" r="${rr}"/>`);
        els.push(`<line class="mv-aux" x1="${rx}" y1="${ry}" x2="${+(rx + rr).toFixed(1)}" y2="${ry}"/>`);
        els.push(`<circle class="mv-pt" cx="${rx}" cy="${ry}" r="2.6"/><text class="mv-pt-lbl" x="${rx + 5}" y="${ry - 5}">(${fmtC(c.cx)},${fmtC(c.cy)}) r=${fmtC(c.r)}</text>`);
      });
      parabolas.slice(0, 2).forEach(p => {
        const dPts = [];
        for (let k = 0; k <= 32; k++) {
          const xv = wMinX + (wMaxX - wMinX) * (k / 32);
          const yv = p.a * xv * xv + p.b * xv + p.c;
          if (yv >= wMinY - 1 && yv <= wMaxY + 1) dPts.push(`${sx(xv)},${sy(yv)}`);
        }
        if (dPts.length >= 2) els.push(`<polyline class="mv-main" points="${dPts.join(' ')}"/>`);
        const vx = -p.b / (2 * p.a), vy = p.a * vx * vx + p.b * vx + p.c;
        if (vx >= wMinX && vx <= wMaxX && vy >= wMinY && vy <= wMaxY) {
          els.push(`<circle class="mv-pt" cx="${sx(vx)}" cy="${sy(vy)}" r="3"/><text class="mv-pt-lbl" x="${sx(vx) + 5}" y="${sy(vy) + 12}">顶点(${fmtC(vx)},${fmtC(vy)})</text>`);
        }
      });
      lines.slice(0, 3).forEach(l => {
        const seg = [];
        if (Math.abs(l.b) > 1e-4) {
          [wMinX, wMaxX].forEach(xv => {
            const yv = -(l.a * xv + l.c) / l.b;
            if (yv >= wMinY - 0.5 && yv <= wMaxY + 0.5) seg.push([xv, yv]);
          });
        }
        if (Math.abs(l.a) > 1e-4 && seg.length < 2) {
          [wMinY, wMaxY].forEach(yv => {
            const xv = -(l.b * yv + l.c) / l.a;
            if (xv >= wMinX - 0.5 && xv <= wMaxX + 0.5) seg.push([xv, yv]);
          });
        }
        if (seg.length >= 2) {
          els.push(`<line class="mv-sub" x1="${sx(seg[0][0])}" y1="${sy(seg[0][1])}" x2="${sx(seg[1][0])}" y2="${sy(seg[1][1])}"/>`);
        }
      });
      pts.slice(0, 4).forEach(p => {
        if (p.lbl === 'O' && Math.abs(p.x) < 1e-3 && Math.abs(p.y) < 1e-3) {
          els.push(`<circle class="mv-pt" cx="${sx(0)}" cy="${sy(0)}" r="2.6"/>`);
          return;
        }
        els.push(`<circle class="mv-pt" cx="${sx(p.x)}" cy="${sy(p.y)}" r="3"/><text class="mv-pt-lbl" x="${sx(p.x) + 5}" y="${sy(p.y) - 5}">${esc(p.lbl)}(${fmtC(p.x)},${fmtC(p.y)})</text>`);
      });
      let cap = '几何图解（坐标比例 1:1）';
      if (circles.length >= 1 && lines.length >= 1) {
        const c0 = circles[0], l0 = lines[0];
        const sVal = l0.a * c0.cx + l0.b * c0.cy + l0.c;
        const fx = c0.cx - sVal * l0.a, fy = c0.cy - sVal * l0.b;
        const dLine = Math.abs(sVal);
        els.push(`<line class="mv-aux" x1="${sx(c0.cx)}" y1="${sy(c0.cy)}" x2="${sx(fx)}" y2="${sy(fy)}"/>`);
        const rel = Math.abs(dLine - c0.r) < 0.03 ? 'd = r（相切）' : dLine < c0.r ? 'd < r（相交）' : 'd > r（相离）';
        cap = `圆心到直线距离 d ≈ ${fmtC(dLine)}，半径 r = ${fmtC(c0.r)} → ${rel}`;
      }
      return wrapViz(`<svg viewBox="0 0 320 200" aria-hidden="true">${els.join('')}</svg>`, cap);
    }

    // 1b. 两圆位置关系示意图（已知两圆心距与两半径）
    if (q.t === 'm-ana' && /两圆/.test(allTex)) {
      const md = allTex.match(/圆心距(?:是|为)?(\d+(?:\.\d+)?)/);
      const mr = srcSol.match(/半径(?:分别)?(?:是|为)(\d+(?:\.\d+)?)[与和、,]+(\d+(?:\.\d+)?)/);
      if (md && mr) {
        const dist = parseFloat(md[1]), r1 = parseFloat(mr[1]), r2 = parseFloat(mr[2]);
        if (dist > 0 && r1 > 0 && r2 > 0) {
          const minX = -r1, maxX = dist + r2, maxR = Math.max(r1, r2);
          const sc = Math.min(250 / (maxX - minX), 110 / (2 * maxR));
          const x1 = +(35 + r1 * sc).toFixed(1), x2 = +(x1 + dist * sc).toFixed(1), cy = 80;
          const R1 = +(r1 * sc).toFixed(1), R2 = +(r2 * sc).toFixed(1);
          const rel = dist > r1 + r2 ? '外离（4条公切线）' : Math.abs(dist - (r1 + r2)) < 0.02 ? '外切（3条公切线）'
            : dist > Math.abs(r1 - r2) ? '相交（2条公切线）' : Math.abs(dist - Math.abs(r1 - r2)) < 0.02 ? '内切（1条公切线）' : '内含（0条公切线）';
          return wrapViz(`<svg viewBox="0 0 320 156" aria-hidden="true">
            <line class="mv-axis" x1="16" y1="${cy}" x2="304" y2="${cy}"/>
            <circle class="mv-fill" cx="${x1}" cy="${cy}" r="${R1}"/>
            <circle class="mv-sub" cx="${x2}" cy="${cy}" r="${R2}"/>
            <circle class="mv-pt" cx="${x1}" cy="${cy}" r="2.6"/><circle class="mv-pt" cx="${x2}" cy="${cy}" r="2.6"/>
            <line class="mv-aux" x1="${x1}" y1="${cy}" x2="${x2}" y2="${cy}"/>
            <text class="mv-pt-lbl" x="${((+x1 + +x2) / 2 - 14).toFixed(1)}" y="${cy - 6}">d=${fmtC(dist)}</text>
            <text class="mv-lbl" x="${x1 - 12}" y="${cy + 14}">r₁=${fmtC(r1)}</text>
            <text class="mv-lbl" x="${x2 - 12}" y="${cy + 14}">r₂=${fmtC(r2)}</text>
          </svg>`, `|r₁ - r₂| = ${fmtC(Math.abs(r1 - r2))}, d = ${fmtC(dist)}, r₁ + r₂ = ${fmtC(r1 + r2)} → ${rel}`);
        }
      }
    }

    // 2. 绝对值分段折线图 |x - a| ± |x - b|
    const mAbs = srcStem.match(/\|x([+-]\d+(?:\.\d+)?)\|([+-])\|x([+-]\d+(?:\.\d+)?)\|/);
    if ((q.t === 'm-real' || q.t === 'm-ineq') && mAbs) {
      const a = -parseFloat(mAbs[1]), op = mAbs[2], b = -parseFloat(mAbs[3]);
      if (okNum(a) && okNum(b) && Math.abs(a - b) > 0.05) {
        const lo = Math.min(a, b), hi = Math.max(a, b), pad = Math.max(1.5, (hi - lo) * 0.65);
        const xMin = lo - pad, xMax = hi + pad;
        const fn = x => Math.abs(x - a) + (op === '+' ? 1 : -1) * Math.abs(x - b);
        const xs = [xMin, lo, hi, xMax], ys = xs.map(fn);
        const yMin = Math.min(0, ...ys) - 0.8, yMax = Math.max(...ys) + 1.2;
        const sx = x => +(28 + (x - xMin) / (xMax - xMin) * 264).toFixed(1);
        const sy = y => +(130 - (y - yMin) / (yMax - yMin) * 108).toFixed(1);
        const ptsAttr = xs.map((x, i) => `${sx(x)},${sy(ys[i])}`).join(' ');
        const ay0 = sy(0);
        const axSvg = (yMin <= 0 && yMax >= 0) ? `<line class="mv-axis" x1="20" y1="${ay0}" x2="300" y2="${ay0}"/>` : '';
        const cap = op === '+'
          ? `平底锅折线：x ∈ [${fmtC(lo)}, ${fmtC(hi)}] 时取最小值 ${fmtC(hi - lo)}`
          : `Z字折线：x = ${fmtC(a)} 取值 ${fmtC(fn(a))}，x = ${fmtC(b)} 取值 ${fmtC(fn(b))}`;
        return wrapViz(`<svg viewBox="0 0 320 150" aria-hidden="true">
          ${axSvg}
          <polyline class="mv-main" points="${ptsAttr}"/>
          <circle class="mv-pt" cx="${sx(lo)}" cy="${sy(fn(lo))}" r="3"/><text class="mv-pt-lbl" x="${sx(lo) - 10}" y="${sy(fn(lo)) - 7}">(${fmtC(lo)},${fmtC(fn(lo))})</text>
          <circle class="mv-pt" cx="${sx(hi)}" cy="${sy(fn(hi))}" r="3"/><text class="mv-pt-lbl" x="${sx(hi) - 10}" y="${sy(fn(hi)) - 7}">(${fmtC(hi)},${fmtC(fn(hi))})</text>
        </svg>`, cap);
      }
    }

    // 3. 数轴区间对照图（不等式/集合区间，含条充对比）
    const extractSegs = txt => {
      const segs = [];
      let mm;
      const rInt = /([(\[])(-?\d+(?:\.\d+)?|-\u221e),(-?\d+(?:\.\d+)?|\+?\u221e)([)\]])/g;
      while ((mm = rInt.exec(txt)) !== null) {
        const l = mm[2] === '-∞' ? -Infinity : parseFloat(mm[2]);
        const r = (mm[3] === '∞' || mm[3] === '+∞') ? Infinity : parseFloat(mm[3]);
        if (l < r) segs.push({ l, r, lc: mm[1] === '[', rc: mm[4] === ']' });
      }
      const rBnd = /(-?\d+(?:\.\d+)?)(<=|<)x(<=|<)(-?\d+(?:\.\d+)?)/g;
      while ((mm = rBnd.exec(txt)) !== null) {
        const l = parseFloat(mm[1]), r = parseFloat(mm[4]);
        if (l < r) segs.push({ l, r, lc: mm[2] === '<=', rc: mm[3] === '<=' });
      }
      return segs;
    };
    if (q.t === 'm-ineq' || q.t === 'm-real') {
      const rows = [];
      const tSegs = extractSegs(srcSol).concat(extractSegs(cleanMathTex(q.stem || '')));
      if (q.kind === 'cond') {
        const c1Segs = extractSegs(cleanMathTex(q.c1 || ''));
        const c2Segs = extractSegs(cleanMathTex(q.c2 || ''));
        if (tSegs.length && (c1Segs.length || c2Segs.length)) {
          rows.push({ lbl: '目标', seg: tSegs[0], cls: 'mv-main' });
          if (c1Segs.length) rows.push({ lbl: '(1)', seg: c1Segs[0], cls: 'mv-sub' });
          if (c2Segs.length) rows.push({ lbl: '(2)', seg: c2Segs[0], cls: 'mv-aux' });
        }
      } else if (tSegs.length) {
        rows.push({ lbl: '解集', seg: tSegs[0], cls: 'mv-main' });
      }
      const finiteNums = [];
      rows.forEach(r => { if (okNum(r.seg.l)) finiteNums.push(r.seg.l); if (okNum(r.seg.r)) finiteNums.push(r.seg.r); });
      if (finiteNums.length >= 2) {
        const lo = Math.min(...finiteNums), hi = Math.max(...finiteNums), pad = Math.max(0.8, (hi - lo) * 0.25);
        const xMin = lo - pad, xMax = hi + pad;
        const sx = v => v === -Infinity ? 48 : v === Infinity ? 302 : +(56 + (v - xMin) / (xMax - xMin) * 238).toFixed(1);
        const h = 36 + rows.length * 34;
        const svgRows = rows.map((row, idx) => {
          const y = 32 + idx * 34, x1 = sx(row.seg.l), x2 = sx(row.seg.r);
          const ep = (x, inf, closed, v) => inf ? '' : `<circle cx="${x}" cy="${y}" r="3.6" fill="${closed ? 'var(--acc)' : 'var(--card)'}" stroke="var(--acc)" stroke-width="1.8"/><text class="mv-lbl" x="${+x - 6}" y="${y - 8}">${fmtC(v)}</text>`;
          return `<text class="mv-lbl" x="10" y="${y + 4}">${esc(row.lbl)}</text>
            <line class="mv-axis" x1="48" y1="${y}" x2="304" y2="${y}"/>
            <line class="${row.cls}" stroke-width="3" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/>
            ${ep(x1, !okNum(row.seg.l), row.seg.lc, row.seg.l)}
            ${ep(x2, !okNum(row.seg.r), row.seg.rc, row.seg.r)}`;
        }).join('');
        const cap = rows.length >= 2 ? '数轴直观对照：条件范围 ⊆ 目标范围 才充分' : '不等式解集数轴示意图';
        return wrapViz(`<svg viewBox="0 0 320 ${h}" aria-hidden="true">${svgRows}</svg>`, cap);
      }
    }

    // 4. 三集合/两集合容斥维恩图
    if (q.t === 'm-avg') {
      const plain = plainText((q.stem || '') + ' ' + (q.sol || ''));
      if (/三证|三种|三个|三项|都/.test(plain)) {
        return wrapViz(`<svg viewBox="0 0 320 144" aria-hidden="true">
          <circle class="mv-fill" cx="136" cy="56" r="36"/>
          <circle class="mv-fill" cx="184" cy="56" r="36"/>
          <circle class="mv-fill" cx="160" cy="92" r="36"/>
          <text class="mv-lbl" x="116" y="46">A</text><text class="mv-lbl" x="196" y="46">B</text><text class="mv-lbl" x="157" y="114">C</text>
          <text class="mv-pt-lbl" x="151" y="72">三都</text>
        </svg>`, '三集合容斥口诀：A+B+C = 只1 + 2×只2 + 3×都');
      }
      if (/两种|两个|既.*又|至少/.test(plain)) {
        return wrapViz(`<svg viewBox="0 0 320 120" aria-hidden="true">
          <rect class="mv-axis" fill="none" x="48" y="14" width="224" height="92" rx="8"/>
          <circle class="mv-fill" cx="136" cy="60" r="34"/>
          <circle class="mv-fill" cx="184" cy="60" r="34"/>
          <text class="mv-lbl" x="114" y="64">A</text><text class="mv-pt-lbl" x="150" y="64">A∩B</text><text class="mv-lbl" x="200" y="64">B</text>
        </svg>`, '两集合容斥：A + B - A∩B + 都不 = 总数');
      }
    }

    // 5. 行程方向图（顺水逆水 / 相遇错车 / 追及）
    if (q.t === 'm-move') {
      const plain = plainText(q.stem || '');
      if (/顺水|逆水|静水/.test(plain)) {
        return wrapViz(`<svg viewBox="0 0 320 96" aria-hidden="true">
          <line class="mv-main" x1="36" y1="30" x2="276" y2="30"/><polygon class="mv-pt" points="282,30 272,25 272,35"/>
          <text class="mv-pt-lbl" x="108" y="22">顺水速 = v船 + v水</text>
          <line class="mv-aux" x1="282" y1="66" x2="42" y2="66"/><polygon fill="var(--bad)" points="36,66 46,61 46,71"/>
          <text class="mv-pt-lbl" x="108" y="58">逆水速 = v船 - v水</text>
        </svg>`, '流水往返：t总 = S/(v+v水) + S/(v-v水)');
      }
      if (/相向|相遇|错车|面对面/.test(plain)) {
        return wrapViz(`<svg viewBox="0 0 320 90" aria-hidden="true">
          <line class="mv-axis" x1="28" y1="54" x2="292" y2="54"/>
          <circle class="mv-pt" cx="40" cy="54" r="4"/><circle class="mv-pt" cx="280" cy="54" r="4"/>
          <line class="mv-main" x1="48" y1="36" x2="142" y2="36"/><polygon class="mv-pt" points="148,36 138,31 138,41"/>
          <line class="mv-sub" x1="272" y1="36" x2="178" y2="36"/><polygon fill="var(--ok)" points="172,36 182,31 182,41"/>
          <text class="mv-pt-lbl" x="72" y="25">v₁ →</text><text class="mv-pt-lbl" x="216" y="25">← v₂</text>
        </svg>`, '相向/错车：合路程 = (v₁ + v₂) × t');
      }
      if (/追及|追上|同向/.test(plain)) {
        return wrapViz(`<svg viewBox="0 0 320 90" aria-hidden="true">
          <line class="mv-axis" x1="28" y1="54" x2="292" y2="54"/>
          <circle class="mv-pt" cx="44" cy="54" r="4"/><circle class="mv-pt" cx="152" cy="54" r="4"/>
          <line class="mv-main" x1="50" y1="36" x2="130" y2="36"/><polygon class="mv-pt" points="136,36 126,31 126,41"/>
          <line class="mv-sub" x1="158" y1="36" x2="232" y2="36"/><polygon fill="var(--ok)" points="238,36 228,31 228,41"/>
          <text class="mv-pt-lbl" x="72" y="25">快 v₁ →</text><text class="mv-pt-lbl" x="176" y="25">慢 v₂ →</text>
        </svg>`, '同向追及：追及距 ΔS = (v₁ - v₂) × t');
      }
    }
  } catch (e) { /* 绘图容错 */ }
  return '';
}

/* ───────────── 考场蒙猜与秒杀分析引擎（公考 + 管综 · 严格不泄露答案） ───────────── */
function analyzeGuess(subj, q) {
  if (!q) return null;
  try {
    const stem = plainText(q.stem || '');
    const opts = Array.isArray(q.opts) ? q.opts.map(o => plainText(o)) : [];
    const optNum = s => {
      const t = String(s || '')
        .replace(/\$/g, '')
        .replace(/\\frac\{(-?\d+)\}\{(\d+)\}/g, (_, a, b) => (+b ? String(+a / +b) : _))
        .replace(/\\frac(\d)(\d)/g, (_, a, b) => (+b ? String(+a / +b) : _))
        .replace(/元|天|人|个|件|名|岁|km|千米|公里|小时|分钟|秒|米|%|％|倍/g, '')
        .trim();
      return /^-?\d+(?:\.\d+)?$/.test(t) ? parseFloat(t) : NaN;
    };
    const findNumericPair = () => {
      if (opts.length < 4) return null;
      const nums = opts.map(optNum);
      if (!nums.every(Number.isFinite)) return null;
      const pairIdx = new Set();
      let kind = '';
      for (let i = 0; i < nums.length; i++) {
        for (let j = i + 1; j < nums.length; j++) {
          if (nums[i] > 0 && nums[j] > 0 && (Math.abs(nums[i] * 2 - nums[j]) < 1e-6 || Math.abs(nums[j] * 2 - nums[i]) < 1e-6)) {
            pairIdx.add(i); pairIdx.add(j); kind = kind || '2倍关系';
          }
          for (let k = 0; k < nums.length; k++) {
            if (k !== i && k !== j && nums[i] > 0 && nums[j] > 0 && Math.abs(nums[i] + nums[j] - nums[k]) < 1e-6) {
              pairIdx.add(k); kind = kind || '和差关系';
            }
          }
        }
      }
      if (pairIdx.size < 1 || pairIdx.size > 2) return null;
      const desc = Array.from(pairIdx).sort((a, b) => a - b).map(i => `${LET[i]}(${opts[i]})`).join('、');
      return { desc, kind };
    };
    const absLetters = opts.map((o, i) => /必须|必然|一定|所有|全部|绝对|唯一|彻底消除|完全消除|一律|所有人都|根本解决/.test(o) ? LET[i] : '').filter(Boolean);

    if (subj === 'math') {
      if (q.kind === 'cond') {
        const c1 = plainText(q.c1 || ''), c2 = plainText(q.c2 || '');
        const s1 = c1.replace(/[0-9a-zA-Z]/g, ''), s2 = c2.replace(/[0-9a-zA-Z]/g, '');
        if (c1.length > 3 && c2.length > 3 && Math.abs(c1.length - c2.length) <= 3 && s1 === s2) {
          return { tag: '条充对称', specific: true, clues: ['两条件结构对称：大概率同真(D)或同假(C/E)，优先拿好算的那条代 0/1/-1 验真伪。'] };
        }
        const v1 = new Set(c1.match(/[a-z]/g) || []), v2 = new Set(c2.match(/[a-z]/g) || []);
        if (v1.size === 1 && v2.size === 1 && [...v1][0] !== [...v2][0]) {
          return { tag: '条充互补', specific: true, clues: [`(1) 含 ${[...v1][0]}、(2) 含 ${[...v2][0]}，单条各缺一维信息，重点验联合（C / E）。`] };
        }
        if (/[<>≤≥∈]|\\le|\\ge|\\lt|\\gt|\\in/.test((q.c1 || '') + (q.c2 || '') + (q.stem || ''))) {
          return { tag: '范围包含', specific: true, clues: ['不等式/集合条充：条件范围严格窄于题干（子集）才充分，宽一点即判不充分。'] };
        }
        return null;
      }
      const pair = findNumericPair();
      if (pair) {
        return { tag: '选项成对', specific: true, clues: [`${pair.desc} 存在${pair.kind}（常见中间量与目标量成对设坑），重点锁定这组。`] };
      }
      if (/比例|百分比|利润|浓度|效率|之比/.test(stem) && !/\d+\s*(元|米|千米|人|件|克)/.test(stem)) {
        return { tag: '赋特值', specific: true, clues: ['全比例无绝对量：直接把基准量设为 100（工程设公倍数），省掉未知数。'] };
      }
      if (/\d+\s*:\s*\d+|倍/.test(stem) && opts.every(o => Number.isFinite(optNum(o)))) {
        return { tag: '倍数排除', specific: true, clues: ['题干含明确比例/倍数：先按整除因子扫一遍数值选项，通常可秒排 2–3 项。'] };
      }
      return null;
    }

    if (subj === 'logic') {
      if (q.t === 'l-order' || q.t === 'l-match' || q.t === 'l-num') {
        if (opts.length && opts.filter(o => (o.match(/[、,，]/g) || []).length >= 2).length >= 3) {
          return { tag: '代入砍项', specific: true, clues: ['选项已给完整排布：别从头推，拿题干确定条件逐条砍选项最快。'] };
        }
        return null;
      }
      if (q.t === 'l-assm') {
        return { tag: '否定代入', specific: true, clues: ['把选项取反代入题干，若原结论崩溃就是必要假设；优先看连接论据与论点的搭桥项。'] };
      }
      const isNeg = /不能|错误|假|不成立|不可能|削弱/.test(stem);
      if (!isNeg && absLetters.length >= 1 && absLetters.length <= 3) {
        return { tag: '排绝对词', specific: true, clues: [`${absLetters.join('、')} 含绝对限定词，推论题优先排除，保留「可能/有的」温和项。`] };
      }
      const mTr = stem.match(/只有[^，。；]+才|除非[^，。；]+否则|如果[^，。；]+就|只要[^，。；]+就/);
      if (mTr) {
        return { tag: '符号翻译', specific: true, clues: [`抓取「${mTr[0].slice(0, 12)}」翻成 A → B，只比对逆否 ¬B → ¬A。`] };
      }
      if (q.t === 'l-expl') {
        return { tag: '兼顾矛盾', specific: true, clues: ['解释题必同时兼容反差双方，单边否认或只说一侧的一律排除。'] };
      }
      return null;
    }

    if (subj === 'gk') {
      if (q.t === 'g-math') {
        const pair = findNumericPair();
        if (pair) {
          return { tag: '成对秒蒙', specific: true, clues: [`${pair.desc} 构成${pair.kind}（真题高频双胞胎选项），无思路时优先二选一。`] };
        }
        return null;
      }
      if (q.t === 'g-data') {
        if (/能够推出|可以推出|正确的是|说法正确|说法错误|不正确的是/.test(stem)) {
          return { tag: '倒看C/D', specific: true, clues: ['综合分析题从 D → C → B 倒着验，先挑直接读数/无需复杂计算的一项。'] };
        }
        if (/混合|合计|全年|总|整体/.test(stem)) {
          return { tag: '混合居中', specific: true, clues: ['混合增速/比重严格介于各部分之间且偏向大基数一方，先砍极端大小项。'] };
        }
        return null;
      }
      if (q.t === 'g-read' || q.t === 'g-fill') {
        const mCue = stem.match(/但是|然而|其实|实际上|因此|所以|可见|必须|应当|需要/);
        if (mCue) {
          return { tag: '抓主旨词', specific: true, clues: [`先看「${mCue[0]}」后面的核心句，排除与后半句无关或过度拔高的选项。`] };
        }
        return null;
      }
      if (q.t === 'g-cs' || q.t === 'g-pol') {
        const isNeg = /不正确|错误|不能|不属于|不符合|未|无/.test(stem);
        const cues = [];
        if (!isNeg && absLetters.length >= 1 && absLetters.length <= 2) {
          cues.push(`${absLetters.join('、')} 含绝对化限定词，正面题优先排除。`);
        }
        const polHit = opts.map((o, i) => /高质量发展|新质生产力|统筹|因地制宜|人民为中心|辩证|有利于|一般情况/.test(o) ? LET[i] : '').filter(Boolean);
        if (!isNeg && polHit.length === 1) {
          cues.push(`${polHit[0]} 符合标准留余地表述，拿不准时优先倾向这一项。`);
        }
        if (cues.length) return { tag: '绝对词排除', specific: true, clues: cues };
        return null;
      }
      return null;
    }
  } catch (e) { /* 容错 */ }
  return null;
}

function safeProseHL(htmlStr, re, wrapFn) {
  let inInline = false, inDisplay = false;
  return String(htmlStr || '').split(/(<[^>]+>|\\\$|\$\$|\$)/).map(seg => {
    if (!seg) return '';
    if (seg === '\\$') return seg;
    if (seg === '$$') { inDisplay = !inDisplay; return seg; }
    if (seg === '$') { if (!inDisplay) inInline = !inInline; return seg; }
    if (seg[0] === '<' || inInline || inDisplay) return seg;
    return seg.replace(re, wrapFn);
  }).join('');
}

function condDiffMsg(pick, ans) {
  const KEY = {
    'C|A': '误判了条件(1)：其实 (1) 单独就够，不必联立',
    'C|B': '误判了条件(2)：其实 (2) 单独就够，不必联立',
    'C|D': '误判了 (1)(2)：两条各自单独都充分',
    'C|E': '单独判对了，但联合 (1)+(2) 仍不够（存在反例）',
    'E|C': '单独判对了，漏掉了联合 (1)+(2) 可互补推出',
    'E|A': '误判了条件(1)：其实 (1) 单独就充分',
    'E|B': '误判了条件(2)：其实 (2) 单独就充分',
    'E|D': '漏判了 (1)(2)：两条其实各自都充分',
    'A|D': '条件(1)判对了，漏判了条件(2) 单独也充分',
    'B|D': '条件(2)判对了，漏判了条件(1) 单独也充分',
    'D|A': '误把条件(2)当成了充分（其实有反例）',
    'D|B': '误把条件(1)当成了充分（其实有反例）',
    'D|C': '把两条件判高了：其实 (1)(2) 都需联立才充分',
    'D|E': '误判了充分性：两条件单独和联合都不充分',
    'A|B': '(1) 和 (2) 的充分性判反了',
    'B|A': '(1) 和 (2) 的充分性判反了',
    'A|C': '错把条件(1)判成充分，其实需 (1)+(2) 联立',
    'B|C': '错把条件(2)判成充分，其实需 (1)+(2) 联立',
    'A|E': '错把条件(1)判成充分，其实两条和联合都不够',
    'B|E': '错把条件(2)判成充分，其实两条和联合都不够'
  };
  return KEY[pick + '|' + ans] || `误判为 ${pick}（正解 ${ans}）`;
}

function extractMathAha(q, raw) {
  const pt = plainText(raw);
  const rules = [
    [/十字交叉/, '十字交叉算比'],
    [/设[^。；\n]{0,12}为\s*100|设[^。；\n]{0,10}为\s*1\b/, '赋特值'],
    [/1\s*[-−]\s*(?:全不|对立|都不|C\(|\\frac|\\dfrac)/, '1 − 对立面'],
    [/点到直线|圆心到直线|d\s*[=<>≤≥]\s*r/, '圆心距 d 比半径 r'],
    [/对称轴|零点[^。；\n]{0,6}中点|顶点/, '抓对称轴/中点'],
    [/割补|相似|底[^。；\n]{0,6}比/, '割补/相似比'],
    [/韦达|x_1\s*\+\s*x_2|判别式|\\Delta/, '韦达/判别式'],
    [/一正二定|均值不等式|a\+b\s*(?:\\ge|≥)\s*2/, '均值不等式']
  ];
  let cue = '';
  for (let i = 0; i < rules.length; i++) {
    if (rules[i][0].test(pt)) { cue = rules[i][1]; break; }
  }
  if (!cue) return '';
  return `<div class="sol-aha"><b>切入点</b>${esc(cue)}</div>`;
}

function stripSpoiler(s) {
  return String(s || '')
    .replace(/(?:综上|因此|故|所以)?[，,、\s]*(?:正确)?答案(?:为|是|选)?\s*[A-E]\s*项?[。.！!]?/gi, '')
    .replace(/(?:因此|故|所以)?[，,、\s]*选\s*[A-E]\s*项?[。.！!]?/gi, '')
    .replace(/[A-E]\s*项(?:正确|错误|当选|入选|为真|为假|最能|符合|排除)/gi, '对应选项')
    .replace(/\s+/g, ' ')
    .trim();
}
function splitOutsideMath(str) {
  const out = [];
  let buf = '', inInline = false, inDisplay = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '\\' && str[i + 1] === '$') { buf += '\\$'; i++; continue; }
    if (ch === '$') {
      if (str[i + 1] === '$') { inDisplay = !inDisplay; buf += '$$'; i++; continue; }
      inInline = !inInline; buf += ch; continue;
    }
    if (!inInline && !inDisplay) {
      const rest = str.slice(i);
      const mBr = rest.match(/^<br\s*\/?>/i);
      if (mBr) {
        if (buf.trim()) out.push(buf.trim());
        buf = ''; i += mBr[0].length - 1; continue;
      }
      if (ch === '\r' || ch === '\n') {
        if (buf.trim()) out.push(buf.trim());
        buf = ''; continue;
      }
      if (/[①②③④⑤⑥]/.test(ch) && buf.trim()) {
        out.push(buf.trim());
        buf = ch; continue;
      }
    }
    buf += ch;
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}
function formatFastTrack(rawHtml) {
  let s = String(rawHtml || '').trim();
  if (!s) return '';
  let lead = '';
  const leadRe = /^<b>([^<]{2,64})<\/b>\s*[：:]?\s*(?:<br\s*\/?>|\n)+/i;
  const lm = s.match(leadRe);
  if (lm) {
    lead = `<div class="sol-fast-lead">${lm[1].trim()}</div>`;
    s = s.slice(lm[0].length).trim();
  }
  const hasCirc = /[①②③④⑤⑥]/.test(s);
  if (hasCirc) {
    const parts = splitOutsideMath(s)
      .map(x => x.replace(/^(?:<br\s*\/?>|\s)*[①②③④⑤⑥]\s*/, '').replace(/(?:<br\s*\/?>|\s)+$/g, '').trim())
      .filter(Boolean);
    if (parts.length >= 2) {
      return `${lead}<ol class="sol-fast-steps">${parts.map(x => `<li>${x}</li>`).join('')}</ol>`;
    }
  }
  return `${lead}<div class="sol-fast-p">${s}</div>`;
}
function renderPlusHero(q) {
  const p = q && q.plus;
  if (!p) return '';
  if (p.pattern || (p.sym && p.sym.length)) return renderLogicPlusHero(p);
  const models = (window.AV_MATH_PLUS && window.AV_MATH_PLUS.models) || {};
  const m = p.modelId && models[p.modelId];
  const badgeTxt = m ? m.name : (p.tag || '');
  const fmtPlus = s => protectMathLT(s).replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
  return `<div class="sol-fast-hero sol-plus-hero">
    <div class="sol-fast-h"><span>考场秒杀</span>${badgeTxt ? `<span class="sol-plus-mod">${esc(badgeTxt)}</span>` : ''}</div>
    <div class="sol-plus-body">
      <div class="sol-plus-row is-blind"><span class="sol-plus-k">卡壳</span><div>${fmtPlus(p.blindspot)}</div></div>
      <div class="sol-plus-row is-break"><span class="sol-plus-k">破雾</span><div>${fmtPlus(p.breakthrough)}</div></div>
      <div class="sol-plus-row is-model"><span class="sol-plus-k">规律</span><div>${fmtPlus(p.model)}</div></div>
    </div>
  </div>`;
}
/* 逻辑补丁包 Plus：pattern / sym(条件翻译) / point(破局) / intuition(直觉) / trap(陷阱) */
function renderLogicPlusHero(p) {
  const pat = String(p.pattern || '').trim();
  const cut = pat.indexOf(' · ');
  const main = cut > 0 ? pat.slice(0, cut) : pat;
  const sub = cut > 0 ? pat.slice(cut + 3) : '';
  const lines = (arr) => (arr || []).filter(Boolean).map(x => `<div class="sol-plus-line">${esc(x)}</div>`).join('');
  const rows = [];
  if (p.sym && p.sym.length) {
    rows.push(`<div class="sol-plus-row is-trans"><span class="sol-plus-k">翻译</span><div>${lines(p.sym)}</div></div>`);
  }
  if (p.point && p.point.length) {
    rows.push(`<div class="sol-plus-row is-break"><span class="sol-plus-k">破局</span><div>${lines(p.point)}</div></div>`);
  }
  if (p.intuition) {
    rows.push(`<div class="sol-plus-row is-model"><span class="sol-plus-k">直觉</span><div>${esc(p.intuition)}</div></div>`);
  }
  if (p.trap) {
    rows.push(`<div class="sol-plus-row is-trap"><span class="sol-plus-k">陷阱</span><div>${esc(p.trap)}</div></div>`);
  }
  return `<div class="sol-fast-hero sol-plus-hero sol-plus-lg">
    <div class="sol-plus-head">
      ${main ? `<span class="sol-plus-mod">${esc(main)}</span>` : ''}
      ${sub ? `<span class="sol-plus-sub">${esc(sub)}</span>` : ''}
    </div>
    <div class="sol-plus-body">${rows.join('')}</div>
  </div>`;
}
function renderDeepTop(q) {
  if (!q) return '';
  const t = q.tracks;
  const svgHtml = q.svg
    ? `<div class="sol-svg-box">${q.svg}${q.svgCap ? `<div class="sol-svg-cap">${esc(q.svgCap)}</div>` : ''}</div>`
    : '';
  if (q.plus) {
    return renderPlusHero(q) + svgHtml;
  }
  if (t && t.fast) {
    return `<div class="sol-fast-hero sol-reg-hero">
      <div class="sol-fast-h">常规解析</div>
      <div class="sol-fast-body">${formatFastTrack(t.fast)}</div>
      ${t.stopLoss ? `<div class="sol-stop-row"><span class="sol-stop-tag">止损</span><div>${t.stopLoss}</div></div>` : ''}
    </div>${svgHtml}`;
  }
  const tRows = [];
  if (t && !q.sol && t.std) tRows.push(`<div class="sol-trk"><span class="sol-trk-tag std">通法</span><div>${t.std}</div></div>`);
  if (t && t.stopLoss) tRows.push(`<div class="sol-trk"><span class="sol-trk-tag stop">止损</span><div>${t.stopLoss}</div></div>`);
  return (tRows.length ? `<div class="sol-deep-blk sol-fast-top">${tRows.join('')}</div>` : '') + svgHtml;
}
function renderDeepExtras(q, ax, skipSvg) {
  if (!q) return '';
  const parts = [];
  if (!skipSvg && q.svg) {
    parts.push(`<div class="sol-svg-box">${q.svg}${q.svgCap ? `<div class="sol-svg-cap">${esc(q.svgCap)}</div>` : ''}</div>`);
  }
  if (q.ironRule) {
    parts.push(`<div class="sol-takeaway sol-iron"><b>避坑铁律</b>${q.ironRule}</div>`);
  }
  if (q.opts && Array.isArray(q.opts) && q.id && q.id.indexOf('lg') === 0) {
    const NEVER_RE = [
      ['诉诸权威', /专家(?:认为|表示|指出)|权威人士|名人/],
      ['模棱两可', /存在争议|很难(?:确定|判断)|尚无定论|有待进一步/],
      ['主观情感', /混淆视听|破坏整体形象|打击报复|背后有人指使/],
      ['费用无关', /耗费巨大|成本过高/],
      ['非事实陈述', /引起社会(?:广泛)?关注/]
    ];
    const hits = [];
    q.opts.forEach((opt, i) => {
      const k = LET[i];
      if (!k || k === q.ans) return;
      for (const [lbl, re] of NEVER_RE) {
        if (re.test(String(opt))) { hits.push(`${k}项(${lbl})`); break; }
      }
    });
    if (hits.length) {
      parts.push(`<div class="sol-takeaway"><b>考场速排</b>${esc(hits.join(' · '))} 属高频干扰特征，可优先排除。</div>`);
    }
  }
  if (q.kind !== 'cond' && q.blasts && typeof q.blasts === 'object') {
    const keys = ['A', 'B', 'C', 'D', 'E'].filter(k => q.blasts[k]);
    if (keys.length) {
      parts.push(`<details class="sol-others sol-blasts"><summary>逐项排雷（A–E）</summary><div class="sol-others-body">${keys.map(k => {
        const isAns = k === q.ans;
        const isPick = !!(ax && !ax.ok && !ax.skip && ax.p === k);
        return `<div class="sol-opt-row${isAns ? ' is-ans' : ''}${isPick ? ' is-pick' : ''}"><b>${k}</b><span>${q.blasts[k]}</span></div>`;
      }).join('')}</div></details>`);
    }
  }
  if (q.miniTest && q.miniTest.q && Array.isArray(q.miniTest.opts) && q.miniTest.opts.length) {
    const mt = q.miniTest;
    parts.push(`<details class="sol-others sol-mt"><summary>同型微测 · 1 题验收</summary><div class="sol-mt-body" data-mt-ans="${esc(mt.ans || '')}"><div class="sol-mt-q">${mt.q}</div><div class="sol-mt-opts">${mt.opts.map((o, i) => `<button type="button" class="sol-mt-opt" data-mt-pick="${LET[i]}"><b>${LET[i]}</b><span>${o}</span></button>`).join('')}</div><div class="sol-mt-exp" hidden><b>解析（选 ${esc(mt.ans || '')}）</b>${mt.explain || ''}</div></div></details>`);
  }
  return parts.join('');
}
function protectMathLT(s) {
  return String(s || '').replace(/(\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\])+\$)/g, m => m.replace(/</g, '&lt;').replace(/>/g, '&gt;'));
}
function formatSol(subj, q, ax) {
  const raw = protectMathLT(String((q && q.sol) || '').trim());
  if (!raw) return '';
  try {
    const vizHtml = (subj === 'math' && !q.svg) ? renderMathViz(q) : '';
    const deepTop = renderDeepTop(q);
    const hasPlus = !!(q && q.plus);
    const hasFast = !!(q && q.tracks && q.tracks.fast);
    const deepHtml = renderDeepExtras(q, ax, true);
    const promotedFastFold = (hasPlus && hasFast)
      ? `<details class="sol-fold sol-reg-fold"><summary>常规解析</summary><div class="sol-fold-in">${vizHtml}<div class="sol-fast-body">${formatFastTrack(q.tracks.fast)}</div>${q.tracks.stopLoss ? `<div class="sol-stop-row"><span class="sol-stop-tag">止损</span><div>${q.tracks.stopLoss}</div></div>` : ''}</div></details>`
      : '';
    if (hasPlus && hasFast && subj !== 'logic') {
      return deepTop + promotedFastFold + deepHtml;
    }
    if (!hasPlus && hasFast) {
      return deepTop + vizHtml + deepHtml;
    }
    const isSlow = !!(ax && !ax.skip && !ax.peek && ax.t > secOf(subj, q.t) * 1.25);
    const needBoost = !!(ax && (!ax.ok || isSlow));
    const isFastOk = !!(ax && ax.ok && !isSlow && !ax.peek);
    const guessRev = '';
    if (subj === 'math') {
      let workRaw = raw, customTakeaway = '';
      const gainMatch = workRaw.match(/(?:<br\s*\/?>|\r?\n)+\s*(?:<b>)?((?:易错\/)?收获|易错(?:点)?)(?:<\/b>)?\s*[：:]\s*([\s\S]*)$/i);
      if (gainMatch) {
        workRaw = workRaw.slice(0, gainMatch.index).trim();
        let gainBody = gainMatch[2].replace(/(?:[。；;，,\s]|<br\s*\/?>)*(?:故本题|故|因此|所以)?\s*选\s*[A-E][。.！!]*\s*$/i, '').trim();
        if (gainBody) {
          customTakeaway = `<div class="sol-takeaway"><b>${esc(gainMatch[1])}</b>${gainBody}</div>`;
        }
      }
      if (q.kind === 'cond') {
        const norm = workRaw.replace(/<br\s*\/?>/gi, '\n').replace(/^(?:<b>)?思路\s*[：:]?(?:<\/b>)?\s*/i, '');
        const re = /(?:^|(?<=[\n。；;]))\s*(?=(?:<b>)?(?:条件\s*[（(][12][）)]|[（(][12][）)]|单独(?:显然|都|均)?|联合(?:起来|考虑|后)?[：:,，\s]))|(?<=[\s，,:：>])(?=(?:<b>)?(?:条件\s*[（(][12][）)]|联合(?:起来|考虑|后)?[：:,，\s]))/g;
        const parts = norm.split(re).map(x => x.trim()).filter(Boolean);
        const stepRe = /^(?:<b>)?(?:条件\s*[（(][12][）)]|[（(][12][）)]|单独|联合)/;
        const firstIdx = parts.findIndex(p => stepRe.test(p));
        const preChunks = firstIdx > 0 ? parts.slice(0, firstIdx) : [];
        if (preChunks.length) preChunks[0] = preChunks[0].replace(/^(?:<b>)?等价目标(?:<\/b>)?\s*[：:]\s*/i, '');
        const steps = parts.filter(p => stepRe.test(p));
        if (steps.length >= 2) {
          const preHtml = preChunks.length
            ? `<div class="sol-step is-goal"><span class="sol-tag">等价目标</span><div class="sol-body">${preChunks.join('<br>').replace(/\n/g, '<br>')}</div></div>`
            : '';
          const stepsHtml = steps.map((p, idx) => {
            const pt = plainText(p);
            const isJoin = /^联合/.test(pt);
            const isSingle = /^单独/.test(pt);
            const tag = isJoin ? '联合' : isSingle ? '单独' : /^(?:条件\s*)?[（(]1[）)]/.test(pt) ? '条件(1)' : '条件(2)';
            let body = p
              .replace(/^(?:<b>)?(?:条件\s*[（(][12][）)]|[（(][12][）)]|联合(?:起来|考虑|后)?|单独)(?:<\/b>)?[：:,，\s]*/i, '')
              .replace(/\n/g, '<br>');
            if (isSingle) body = p.replace(/^<b>|<\/b>/g, '').replace(/\n/g, '<br>');
            if (idx === steps.length - 1) {
              body = body.replace(/(?:[。；;，,\s]|<br\s*\/?>)*(?:综上[，,]?\s*)?(?:(?:故|因此|所以)[，,]?\s*)?(?:[A-E]\s*项)?(?:均?不?充分[，,]?\s*)?选\s*[A-E][。.！!]*\s*$/i, '').trim();
            }
            body = safeProseHL(body, /(反例|取\s*[a-zA-Z0-9-]+|令\s*[a-zA-Z0-9-]+|显[然见]不[充成])/g, '<span class="sol-kv">$1</span>');
            const no = /不充分|不成立|推不出|反例/.test(pt);
            const ok = !no && /充分|恒成立/.test(pt);
            const badge = isJoin
              ? (no ? '<span class="sol-badge is-no">✗ 仍不够</span>' : ok ? '<span class="sol-badge is-ok">✓ 联合充分</span>' : '')
              : (no ? '<span class="sol-badge is-no">✗ 不充分</span>' : ok ? '<span class="sol-badge is-ok">✓ 充分</span>' : '');
            return `<div class="sol-step"><span class="sol-tag">${tag}</span>${badge}<div class="sol-body">${body}</div></div>`;
          }).join('');
          const tip = (!customTakeaway && (needBoost || (ax && ax.peek)) && !guessRev && !ax.skip && q.sub) ? SUB_TIPS[q.sub] : '';
          const condRule = (!customTakeaway && (needBoost || (ax && ax.peek)) && !ax.skip)
            ? (/确定|唯一/.test(plainText(q.stem))
              ? '条充铁律：「能确定」= 必须唯一确定（双解必不充分），小范围 ⊆ 大范围才充分。'
              : '条充铁律：小范围推大范围才充分（条件解集 ⊆ 结论解集）；特例只可证伪、不可证真。')
            : '';
          const combinedTip = [condRule, tip].filter(Boolean).join(' ');
          const takeaway = customTakeaway || (combinedTip ? `<div class="sol-takeaway"><b>母型口诀</b>${esc(combinedTip)}</div>` : '');
          const detailHtml = vizHtml + preHtml + stepsHtml;
          if (hasPlus) {
            return deepTop + `<details class="sol-fold sol-reg-fold"><summary>常规解析</summary><div class="sol-fold-in">${detailHtml}${takeaway}</div></details>` + deepHtml;
          }
          if (isFastOk) {
            return deepTop + `<details class="sol-fold"><summary>已快速拿下 · 展开常规验算</summary><div class="sol-fold-in">${detailHtml}${takeaway}${deepHtml}</div></details>`;
          }
          return deepTop + detailHtml + guessRev + takeaway + deepHtml;
        }
        const tip0 = (!customTakeaway && needBoost && !guessRev && !ax.skip && q.sub) ? SUB_TIPS[q.sub] : '';
        const takeaway0 = customTakeaway || (tip0 ? `<div class="sol-takeaway"><b>母型口诀</b>${esc(tip0)}</div>` : '');
        if (hasPlus) {
          return deepTop + `<details class="sol-fold sol-reg-fold"><summary>常规解析</summary><div class="sol-fold-in">${vizHtml}<div class="sol-line">${workRaw}</div>${takeaway0}</div></details>` + deepHtml;
        }
        if (isFastOk) {
          return deepTop + `<details class="sol-fold"><summary>已快速拿下 · 展开常规解析</summary><div class="sol-fold-in">${vizHtml}<div class="sol-line">${workRaw}</div>${takeaway0}${deepHtml}</div></details>`;
        }
        return deepTop + vizHtml + `<div class="sol-line">${workRaw}</div>` + guessRev + takeaway0 + deepHtml;
      }
      const hasCirc = /[①②③④⑤⑥]/.test(workRaw);
      const lines = hasCirc
        ? splitOutsideMath(workRaw)
        : splitSafeSentences(workRaw);
      let ahaHtml = '';
      if (lines.length && /^(?:<b>)?思路(?:<\/b>)?\s*[：:]/.test(lines[0])) {
        const rest = lines.shift().replace(/^(?:<b>)?思路(?:<\/b>)?\s*[：:]\s*/, '');
        if (rest && !deepTop) ahaHtml = `<div class="sol-aha"><b>切入点</b>${rest}</div>`;
      } else if (!deepTop) {
        const autoAha = extractMathAha(q, workRaw);
        if (autoAha) ahaHtml = autoAha;
      }
      const cleanLines = hasCirc ? lines.map(x => x.replace(/^[①②③④⑤⑥]\s*/, '').trim()).filter(Boolean) : lines;
      let endHtml = '';
      if (cleanLines.length >= 2 && /^(?:故|因此|所以|综上|答案|选\s*[A-E])/.test(plainText(cleanLines[cleanLines.length - 1]))) {
        endHtml = `<div class="sol-end">${cleanLines.pop()}</div>`;
      }
      const bodyHtml = cleanLines.length >= 2
        ? `<ol class="sol-steps">${cleanLines.map(x => `<li>${x}</li>`).join('')}</ol>`
        : (cleanLines.length ? `<div class="sol-line">${cleanLines.join('<br>')}</div>` : '');
      const tip = (!customTakeaway && needBoost && !guessRev && !ax.skip && q.sub) ? SUB_TIPS[q.sub] : '';
      const takeaway = customTakeaway || (tip && (!ahaHtml || ahaHtml.indexOf(tip.slice(0, 8)) < 0)
        ? `<div class="sol-takeaway"><b>母型口诀</b>${esc(tip)}</div>`
        : '');
      if (hasPlus) {
        return deepTop + `<details class="sol-fold sol-reg-fold"><summary>常规解析</summary><div class="sol-fold-in">${ahaHtml}${vizHtml}${bodyHtml}${endHtml}${takeaway}</div></details>` + deepHtml;
      }
      if (isFastOk && (cleanLines.length >= 2 || plainText(bodyHtml).length > 80)) {
        return deepTop + ahaHtml + endHtml + `<details class="sol-fold"><summary>已快速拿下 · 展开常规推演</summary><div class="sol-fold-in">${vizHtml}${bodyHtml}${takeaway}${deepHtml}</div></details>`;
      }
      return deepTop + ahaHtml + vizHtml + bodyHtml + endHtml + guessRev + takeaway + deepHtml;
    }
    if (subj === 'logic') {
      /* 逻辑补丁包 Plus 已覆盖的题：直接用通透解析替换原常规解析（不再跑旧解析管线） */
      if (q.plus) return renderDeepTop(q) + renderDeepExtras(q, ax, true);
      const CIRC = '⓪①②③④⑤⑥⑦⑧⑨';
      // 1. 清洗题库遗留丑陋内联 HTML 样式（箭头 span、圆圈 span、div 外壳）
      const cleanRaw = raw
        .replace(/<span[^>]*border-radius\s*:\s*50%[^>]*>\s*([0-9]+)\s*<\/span>/gi, (_, d0) => CIRC[+d0] || ('[' + d0 + ']'))
        .replace(/<span[^>]*--accent[^>]*>([^<]*)<\/span>/gi, '$1')
        .replace(/<b\s+style="[^"]*--accent[^"]*">/gi, '<b>')
        .replace(/<span[^>]*>\s*([→¬∨∧⇒⇔])\s*<\/span>/gi, '$1')
        .replace(/<\/?div[^>]*>/gi, '\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/┐/g, '¬');

      const SYMS = [['¬', '非'], ['∨', '或'], ['∧', '且'], ['⇔', '等价'], ['□', '必'], ['◇', '可']];
      const usedSyms = SYMS.filter(([sym]) => cleanRaw.indexOf(sym) >= 0);
      const legendHtml = usedSyms.length
        ? `<div class="sol-legend">${usedSyms.map(([sym, lbl]) => `<span><b>${sym}</b>${lbl}</span>`).join('')}</div>`
        : '';

      const TAG_RULES = [
        [/因果倒置|不是[^。；]+影响/, '因果倒置'],
        [/另有他因|他因/, '他因'],
        [/前真后假|前真且后假|有因无果/, '前真后假'],
        [/前假后真|前假且后真|无因有果/, '前假后真'],
        [/前假后假|前假且后假|无因无果|空白对照/, '前假后假'],
        [/指出不同|拆桥|切断/, '指出不同'],
        [/指出相同|搭桥|建立了[^。；]+关系|建立联系|连上/, '建立联系'],
        [/偷换概念|显然不同/, '偷换概念'],
        [/以偏概全|个体反例|个例/, '以偏概全'],
        [/循环论证/, '循环论证'],
        [/重复前提/, '重复前提'],
        [/逆否/, '逆否等价'],
        [/推矛盾|归谬|矛盾/, '矛盾'],
        [/反例/, '反例'],
        [/反向|方向反|逆向/, '反向'],
        [/无关|没提/, '无关'],
        [/绝对|强模态|无[“"]?必须|无[“"]?大多数/, '绝对化'],
        [/推不出|不能确定|无法推出|不能推出|错误推理/, '推不出'],
        [/不能解释|无法解释|无助于说明|没解释/, '无法解释'],
        [/形式完全一致|结构一致|结构相同/, '结构一致'],
        [/不能削弱|不能质疑/, '不削弱'],
        [/削弱|质疑|否定/, '削弱'],
        [/加强|支持/, '加强'],
        [/必然为真|必然真/, '必然真']
      ];
      const logicTagOf = txt => {
        for (let i = 0; i < TAG_RULES.length; i++) {
          if (TAG_RULES[i][0].test(txt)) return TAG_RULES[i][1];
        }
        return '';
      };
      const hlLogic = segStr => safeProseHL(segStr,
        /(?:由此)?(?:可得|推得|推出)[：:,，]?|矛盾|([→¬∨∧⇒⇔□◇↔∈])|(逆否|搭桥|拆桥|建立联系|指出不同|指出相同|前真后假|前假后真|前假后假|因果倒置|另有他因|偷换概念|以偏概全|逻辑真|事实真|推矛盾|归谬|反证|反例)/g,
        (m, op, kv) => op ? `<span class="sol-op">${op}</span>`
          : kv ? `<span class="sol-kv">${kv}</span>`
          : m === '矛盾' ? '<span class="sol-contra">⊥ 矛盾</span>'
          : '<span class="sol-op">⇒</span> '
      );

      // 2. 统一拆行与拆分同行多选项（如 `3. A、D 讲...；B 只是...；E 讲...`）
      const rawRows = [];
      cleanRaw.split(/\r?\n/).forEach(line => {
        const cl = line.trim();
        if (!cl) return;
        const pcParts = cl.split(/[;；。]\s*(?=(?:<[^>]+>\s*)*(?:论据|论点|前提|结论|理由|专家的观点|观点)[：:])/);
        pcParts.forEach(p => {
          const pNorm = p.replace(/^\d+[.、)）]\s*(?=[（(]?[A-E](?:[、,，/][A-E])*\s*(?:项|讲|[.、:：．]|只是|说))/, '');
          const optParts = pNorm.split(/(?<=[。；;])\s*(?=(?:<[^>]+>\s*)*[（(]?[A-E](?:[、,，/][A-E])*\s*(?:项|讲|[.、:：．]|只是|说))/);
          optParts.forEach(o => { const t = o.trim(); if (t) rawRows.push(t); });
        });
      });

      // 3. 按节归档：识别 破题关键 / 识别形式 / 考场秒杀 / 推理前提结论 / 选项 / 步骤
      let prem = '', conc = '', explTarget = '';
      let ahaText = '', ahaLabel = '切入点';
      const allOpts = [], seenOptCode = new Set();
      const stepRows = [], flowCands = [], slotCands = [], endLines = [];
      let secMode = '';

      rawRows.forEach(r => {
        const pt = plainText(r);
        if (!pt) return;

        // 节标题判断
        if (/^(?:第\s*1\s*步\s*)?识别命题形式$/.test(pt)) { secMode = 'form'; return; }
        if (/^(?:第\s*2\s*步\s*)?套用母题方法$/.test(pt) || /^一步一步来$/.test(pt) || /^思路$/.test(pt)) { secMode = 'steps'; return; }
        if (/^解题关键$/.test(pt)) { secMode = 'key'; return; }
        if (/^巧妙办法$/.test(pt)) { secMode = 'trick'; return; }

        if (secMode === 'key' && !ahaText && pt.length <= 130) {
          ahaText = r; ahaLabel = '切入点';
          if (pt.length > 5 && pt.length < 95) { secMode = 'steps'; return; }
        }
        if (secMode === 'form' && !ahaText && pt.length <= 90) {
          ahaText = r; ahaLabel = '母型识别';
          secMode = 'steps';
          return;
        }
        if (secMode === 'trick' && !ahaText && pt.length <= 120) {
          ahaText = r; ahaLabel = '考场秒杀';
          return;
        }

        // 前提/结论/解释对象抽取
        if (!prem && /^(?:论据|前提|理由|证据)[：:]\s*.+$/.test(pt)) {
          prem = hlLogic(r.replace(/^(?:<[^>]+>\s*)*(?:论据|前提|理由|证据)[：:]\s*/, ''));
          return;
        }
        if (!conc && /^(?:论点|结论|专家的观点|观点)[：:]\s*.+$/.test(pt)) {
          conc = hlLogic(r.replace(/^(?:<[^>]+>\s*)*(?:论点|结论|专家的观点|观点)[：:]\s*/, ''));
          return;
        }
        if (!explTarget && /^解释对象[：:]\s*.+$/.test(pt)) {
          explTarget = hlLogic(r.replace(/^(?:<[^>]+>\s*)*解释对象[：:]\s*/, ''));
          return;
        }
        if (!prem && !conc && /^(?:论证|题干)[：:]\s*.+?[→⇒].+$/.test(pt) && /^(?:l-weak|l-sup|l-assm)$/.test(q.t)) {
          const sp = pt.replace(/^(?:论证|题干)[：:]\s*/, '').split(/[→⇒]/);
          if (sp.length >= 2) {
            prem = hlLogic(sp.slice(0, -1).join(' → ').trim());
            conc = hlLogic(sp[sp.length - 1].trim());
            return;
          }
        }

        // 收尾结论短句（若后面会显示选项正文则仅记录兜底）
        if (/^(?:故|因此|所以|综上|答案)?[\s，,：:]*[A-E]?\s*(?:项为正确答案|必然为真|最能|选\s*[A-E])[。.!！]*$/i.test(pt) && pt.length <= 24) {
          endLines.push(r);
          return;
        }

        // 全局收集选项行（不被中间结论句打断）
        const mSingle = pt.match(/^(?:\d+[.、)）]\s*)?[（(]?([A-E])\s*(?:项|讲|只是|说|[.、:：．])/);
        const mGrp = !mSingle ? pt.match(/^(?:\d+[.、)）]\s*)?([A-E](?:[、,，/][A-E])+)\s*(?:项|讲)?[.、:：．]?/) : null;
        if ((mSingle || mGrp) && !/^(?:故|因此|所以|综上)/.test(pt)) {
          const letters = mSingle ? [mSingle[1]] : mGrp[1].split(/[、,，/]/);
          const isGrp = letters.length > 1;
          const code = isGrp ? letters.join('/') : letters[0];
          if (!seenOptCode.has(code + '|' + pt.slice(0, 12))) {
            seenOptCode.add(code + '|' + pt.slice(0, 12));
            const isAns = letters.indexOf(q.ans) >= 0;
            const isPick = !!(ax && !ax.ok && !ax.skip && letters.indexOf(ax.p) >= 0);
            let body = hlLogic(r)
              .replace(/^(?:<[^>]+>\s*)*(?:\d+[.、)）]\s*)?[（(]?[A-E](?:[、,，/][A-E])*\s*(?:项|[.、:：．])?\s*[：:,，]?\s*/i, '')
              .replace(/^(?:该项)?(?:能|不能|可以|无法)?(?:削弱|加强|支持|质疑|解释|正确|不正确|不相似)[，,：:]\s*/, '');
            const label = logicTagOf(pt);
            const tagHtml = label ? `<span class="sol-opt-tag">${esc(label)}</span>` : '';
            allOpts.push({
              code, label, isAns, isPick, rawPt: pt, bodyHtml: body,
              html: `<div class="sol-opt-row${isGrp ? ' is-grp' : ''}${isAns ? ' is-ans' : ''}${isPick ? ' is-pick' : ''}"><b>${code}</b><span>${tagHtml}${body}</span></div>`
            });
          }
          return;
        }

        // 收集可用于「推出链流图」的表达式候选项
        if ((pt.match(/→|⇒/g) || []).length >= 1 && pt.length <= 78 && !/^题目|^[①②]?\s*要求/.test(pt)) {
          flowCands.push(pt);
        }
        // 收集可用于「排序/匹配槽位条」的序列候选项
        if (/^(?:l-order|l-match|l-num)$/.test(q.t) && pt.indexOf('$') < 0) {
          if (/(?:顺时针|逆时针|从[早低小前左].*到|完整顺序|最终顺序|排名)[：:\s]/.test(pt) ||
            (/<b>[^<]{5,36}<\/b>/.test(r) && !/[=<>]/.test(pt))) {
            slotCands.push(r);
          }
        }
        stepRows.push(r);
      });

      // 4. 若无显式 aha，基于题型 + 正解理由 + 表达式自动提炼 1 句高浓度「破题靶点」
      const ansOpt = allOpts.find(o => o.isAns);
      if (!ahaText && !deepTop) {
        if (ansOpt) {
          const cleanBody = plainText(ansOpt.bodyHtml).replace(/[（(][^）)]{1,16}[）)]/g, '').trim();
          const firstSentence = cleanBody.split(/[。；]/)[0];
          if (firstSentence && firstSentence.length >= 6 && firstSentence.indexOf('$') < 0) {
            ahaLabel = ansOpt.label || (/^l-weak/.test(q.t) ? '削弱靶点' : /^l-assm/.test(q.t) ? '搭桥靶点' : /^l-sup/.test(q.t) ? '加强靶点' : '破题直击');
            ahaText = esc(firstSentence.length > 82 ? firstSentence.slice(0, 80) + '…' : firstSentence);
          }
        } else if (flowCands.length && flowCands[0].indexOf('$') < 0) {
          ahaLabel = '核心链条';
          ahaText = hlLogic(esc(flowCands[0]));
        } else if (stepRows.length) {
          const s0 = plainText(stepRows[0]).replace(/^(?:第\s*1\s*步|1[.、])\s*[：:]?\s*/, '').split(/[。；]/)[0];
          if (s0 && s0.length >= 6 && s0.length <= 92 && s0.indexOf('$') < 0) {
            ahaLabel = '突破口';
            ahaText = esc(s0);
          }
        }
      }
      const ahaHtml = ahaText ? `<div class="sol-aha"><b>${esc(ahaLabel)}</b>${ahaText}</div>` : '';

      // 5. 生成可视化推演模型（论证靶点桥 / 逻辑推出流图 / 排序槽位条 —— 最多 1 个主视觉）
      let vizHtml = '';
      if ((prem && conc) || (explTarget && conc)) {
        const leftTxt = prem || explTarget;
        const leftTag = prem ? '前 P' : '现象';
        const isWeak = q.t === 'l-weak', isAssm = q.t === 'l-assm', isSup = q.t === 'l-sup', isExpl = q.t === 'l-expl';
        const bridgeKind = isWeak ? 'is-weak' : isExpl ? 'is-expl' : 'is-sup';
        const mLbl = ansOpt && ansOpt.label ? ansOpt.label : (isWeak ? '拆桥 / 削弱' : isAssm ? '搭桥补缺' : isSup ? '加强论证' : isExpl ? '解释差异' : '推出');
        const arrowSvg = '<svg viewBox="0 0 28 10" width="24" height="9" aria-hidden="true"><line x1="1" y1="5" x2="22" y2="5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><polyline points="18,1.5 24,5 18,8.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        vizHtml = `<div class="sol-chain is-arg ${bridgeKind}">
          <div class="sol-node"><span class="sol-node-tag">${leftTag}</span><span>${leftTxt}</span></div>
          <div class="sol-bridge"><span class="sol-bline"></span><span class="sol-btag">${arrowSvg}${esc(mLbl)}</span><span class="sol-bline"></span></div>
          <div class="sol-node is-c"><span class="sol-node-tag">结 C</span><span>${conc || (ansOpt ? ansOpt.bodyHtml : '')}</span></div>
        </div>`;
      } else if (slotCands.length && /^(?:l-order|l-match|l-num)$/.test(q.t)) {
        let slots = [];
        for (let si = 0; si < slotCands.length && !slots.length; si++) {
          const stxt = plainText(slotCands[si]).replace(/^(?:顺时针|逆时针|完整顺序|最终顺序)[：:\s]*/, '');
          const arrowParts = stxt.split(/\s*[→⇒>]\s*/).map(x => x.trim()).filter(Boolean);
          if (arrowParts.length >= 3 && arrowParts.length <= 8 && arrowParts.every(x => x.length <= 10)) {
            slots = arrowParts;
          } else {
            const bm = slotCands[si].match(/<b>([^<]{5,36})<\/b>/);
            if (bm) {
              const sp = bm[1].trim().split(/[\s、,，]+/).filter(Boolean);
              if (sp.length >= 4 && sp.length <= 8 && sp.every(x => x.length <= 6)) slots = sp;
            }
          }
        }
        if (slots.length >= 3) {
          vizHtml = `<div class="sol-slots">${slots.map((val, idx) =>
            `<div class="sol-slot"><i>${idx + 1}</i><span>${esc(val)}</span></div>`).join('')}</div>`;
        }
      }
      if (!vizHtml && flowCands.length) {
        const fRows = [];
        flowCands.forEach(fc => {
          if (fRows.length >= 3) return;
          let prefix = '';
          let expr = fc.replace(/^([①②③④⑤])\s*/, (_, c0) => { prefix = c0; return ''; });
          const mPre = expr.match(/^(逆否|题干|结论|前提|[①②③④⑤]′?)[：:]\s*/);
          if (mPre) { prefix = mPre[1]; expr = expr.slice(mPre[0].length); }
          const parts = expr.split(/\s*(?:→|⇒)\s*/).map(x => x.trim()).filter(Boolean);
          if (parts.length >= 2 && parts.length <= 5 && parts.every(x => x.length <= 26)) {
            fRows.push({ prefix, parts });
          }
        });
        if (fRows.length) {
          const fArr = '<span class="sol-farr"><svg viewBox="0 0 18 10" width="15" height="9" aria-hidden="true"><line x1="1" y1="5" x2="14" y2="5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><polyline points="11,2 15,5 11,8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
          vizHtml = `<div class="sol-flow">${fRows.map(fr => `<div class="sol-frow">
            ${fr.prefix ? `<span class="sol-ftag${/逆否/.test(fr.prefix) ? ' is-rev' : ''}">${esc(fr.prefix)}</span>` : ''}
            ${fr.parts.map(pt0 => `<span class="sol-fnode${/^¬/.test(pt0) ? ' is-neg' : ''}">${esc(pt0)}</span>`).join(fArr)}
          </div>`).join('')}</div>`;
        }
      }

      // 6. 推演正文步骤化（表达式聚合框 + 编号推理步 <ol class="sol-steps">）
      const blocks = [];
      let exprBuf = [], proseSteps = [];
      const flushExpr = () => {
        if (!exprBuf.length) return;
        blocks.push(`<div class="sol-expr-box">${exprBuf.splice(0).map(x => `<div class="sol-expr-line">${x}</div>`).join('')}</div>`);
      };
      const flushProse = () => {
        if (!proseSteps.length) return;
        const list = proseSteps.splice(0);
        if (list.length >= 2) {
          blocks.push(`<ol class="sol-steps">${list.map(x => `<li>${x}</li>`).join('')}</ol>`);
        } else {
          const ss = splitSafeSentences(list[0]);
          if (ss.length >= 2) blocks.push(`<ol class="sol-steps">${ss.map(x => `<li>${x}</li>`).join('')}</ol>`);
          else blocks.push(`<div class="sol-line">${list[0]}</div>`);
        }
      };

      stepRows.forEach(rawRow => {
        const pt = plainText(rawRow);
        if (!pt) return;
        // 若与顶部 ahaText 高度重合则跳过，避免重复废话
        if (ahaText && pt === plainText(ahaText)) return;
        const isExpr = /[→¬∨∧⇒⇔□◇↔∈]/.test(pt) || (/^[①②③④⑤⑥⑦⑧⑨]/.test(pt) && pt.length <= 46 && /[=＝≤≥<>→¬∨∧⇒⇔]/.test(pt));
        if (isExpr && (!vizHtml || flowCands.indexOf(pt) < 0 || flowCands.length > 3 || /[∧∨⇔=]/.test(pt))) {
          flushProse();
          exprBuf.push(hlLogic(rawRow));
        } else if (!isExpr) {
          flushExpr();
          const cleanedStep = hlLogic(rawRow.replace(/^(?:第\s*\d+\s*步[：:\s]*|\d+[.、]\s*|[①②③④⑤⑥⑦⑧⑨]\s*)/, ''));
          if (cleanedStep) proseSteps.push(cleanedStep);
        }
      });
      flushExpr();
      flushProse();

      // 7. 统一分组展示选项：你的误选 → 正解 → 其余项折叠
      if (allOpts.length) {
        const pickRows = allOpts.filter(o => o.isPick && !o.isAns);
        const ansRows = allOpts.filter(o => o.isAns);
        const otherRows = allOpts.filter(o => !o.isAns && !o.isPick);
        pickRows.forEach(o => blocks.push(o.html));
        ansRows.forEach(o => blocks.push(o.html));
        if (otherRows.length >= 2) {
          const sum = otherRows.map(o => o.code + (o.label ? ' ' + o.label : '')).join(' · ');
          blocks.push(`<details class="sol-others"><summary>其余 ${otherRows.length} 项排除（${esc(sum)}）</summary><div class="sol-others-body">${otherRows.map(o => o.html).join('')}</div></details>`);
        } else {
          otherRows.forEach(o => blocks.push(o.html));
        }
      } else if (endLines.length) {
        blocks.push(`<div class="sol-end">${endLines.join(' ')}</div>`);
      }

      const logicTip = (!q.ironRule && (needBoost || (ax && ax.peek))) ? subTip('logic', q.t, q.sub) : '';
      const logicTakeaway = logicTip ? `<div class="sol-takeaway"><b>思路点拨</b>${esc(logicTip)}</div>` : '';

      return deepTop + ahaHtml + legendHtml + vizHtml + blocks.join('') + guessRev + logicTakeaway + deepHtml;
    }
    if (subj === 'gk') {
      const GK_TAG_RULES = [
        [/当选|最贴切|最恰当|最符合|最准确|正确/, '当选'],
        [/未提及|并未说明|没有提及/, '未提及'],
        [/无中生有|未体现|未涉及/, '无中生有'],
        [/偷换|偷换概念/, '偷换'],
        [/因果倒置|强加因果|因果混乱/, '因果错误'],
        [/绝对|过于绝对/, '绝对化'],
        [/程度过重|过轻|语义过重/, '词义轻重'],
        [/搭配/, '搭配不当'],
        [/反了|相反|背道而驰/, '反向'],
        [/无关|话题不一致/, '无关'],
        [/不一致|不符|排除/, '排除']
      ];
      const gkTagOf = (txt, isAns) => {
        for (let i = 0; i < GK_TAG_RULES.length; i++) {
          if (GK_TAG_RULES[i][0].test(txt)) return GK_TAG_RULES[i][1];
        }
        return isAns ? '当选' : '';
      };
      const rawLines = [];
      raw.split(/<br\s*\/?>|<\/div>|\r?\n/i).forEach(line => {
        const t = line.replace(/^<div[^>]*>/i, '').trim();
        if (!t) return;
        const subs = t.split(/(?<=[。；;])\s*(?=(?:<[^>]+>\s*)*[（(]?[A-D](?:[、,，/][A-D])*\s*(?:项|[.、:：．]))/);
        subs.forEach(s0 => { if (s0.trim()) rawLines.push(s0.trim()); });
      });

      const blocks = [], optBuf = [];
      let endLine = '', ahaHtml = '', hasKeyOpt = false;
      const flushOpts = () => {
        if (!optBuf.length) return;
        const list = optBuf.splice(0);
        const pickRows = list.filter(o => o.isPick && !o.isAns);
        const ansRows = list.filter(o => o.isAns);
        const otherRows = list.filter(o => !o.isAns && !o.isPick);
        if (ansRows.length) hasKeyOpt = true;
        pickRows.forEach(o => blocks.push(o.html));
        ansRows.forEach(o => blocks.push(o.html));
        if (otherRows.length >= 2) {
          const sum = otherRows.map(o => o.code + (o.label ? ' ' + o.label : '')).join(' · ');
          blocks.push(`<details class="sol-others"><summary>其余 ${otherRows.length} 项排除（${esc(sum)}）</summary><div class="sol-others-body">${otherRows.map(o => o.html).join('')}</div></details>`);
        } else {
          otherRows.forEach(o => blocks.push(o.html));
        }
      };

      const proseBuf = [];
      const flushProse = () => {
        if (!proseBuf.length) return;
        const items = proseBuf.splice(0);
        if (items.length === 1 && splitSafeSentences(items[0]).length >= 2) {
          const ss = splitSafeSentences(items[0]);
          blocks.push(`<ol class="sol-steps">${ss.map(s0 => `<li>${s0}</li>`).join('')}</ol>`);
        } else if (items.length >= 2 && !optBuf.length && !blocks.some(b => b.indexOf('sol-opt-row') >= 0)) {
          blocks.push(`<ol class="sol-steps">${items.map(s0 => `<li>${s0}</li>`).join('')}</ol>`);
        } else {
          items.forEach(s0 => blocks.push(`<div class="sol-line">${s0}</div>`));
        }
      };

      rawLines.forEach((line, idx) => {
        const pt = plainText(line);
        if (!pt || /^【逐项比对】$/.test(pt)) return;
        if (/^(?:故|因此|所以|综上|答案)?[\s，,：:]*选\s*[A-D][。.!！]*$/i.test(pt)) {
          endLine = line;
          return;
        }
        const mSingle = pt.match(/^[（(]?([A-D])\s*(?:项|[.、:：．])/);
        const mGrp = !mSingle ? pt.match(/^([A-D](?:[、,，/][A-D])+)\s*项?[.、:：．]?/) : null;
        if (mSingle || mGrp) {
          flushProse();
          const letters = mSingle ? [mSingle[1]] : mGrp[1].split(/[、,，/]/);
          const isGrp = letters.length > 1;
          const code = isGrp ? letters.join('/') : letters[0];
          const isAns = letters.indexOf(q.ans) >= 0;
          const isPick = !!(ax && !ax.ok && !ax.skip && letters.indexOf(ax.p) >= 0);
          const body = line.replace(/^(?:<[^>]+>\s*)*[（(]?[A-D](?:[、,，/][A-D])*\s*(?:项|[.、:：．])?\s*[：:,，]?\s*/i, '');
          const label = gkTagOf(pt, isAns);
          const tagHtml = label ? `<span class="sol-opt-tag">${esc(label)}</span>` : '';
          optBuf.push({
            code, label, isAns, isPick,
            html: `<div class="sol-opt-row${isGrp ? ' is-grp' : ''}${isAns ? ' is-ans' : ''}${isPick ? ' is-pick' : ''}"><b>${code}</b><span>${tagHtml}${body}</span></div>`
          });
          return;
        }
        flushOpts();
        const tagged = line.replace(/【([^】]{2,12})】\s*/g, '<span class="sol-kv">$1</span>');
        if (idx === 0 && !ahaHtml && /^(?:g-fill|g-read|g-log)$/.test(q.t) && pt.length <= 120) {
          const cleanLead = line.replace(/^【[^】]{2,12}】\s*/, '').trim();
          const mTag = pt.match(/^【([^】]{2,12})】/);
          if (cleanLead) {
            ahaHtml = `<div class="sol-aha"><b>${esc(mTag ? mTag[1] : '切入点')}</b>${cleanLead}</div>`;
            return;
          }
        }
        proseBuf.push(tagged);
      });
      flushProse();
      flushOpts();
      if (endLine && !hasKeyOpt) blocks.push(`<div class="sol-end">${endLine}</div>`);
      const logicBody = blocks.join('');
      if (isFastOk && blocks.length >= 2) {
        return (ahaHtml || '') + `<details class="sol-fold"><summary>展开完整解析</summary><div class="sol-fold-in">${logicBody}</div></details>`;
      }
      return ahaHtml + logicBody + guessRev;
    }
  } catch (e) { /* 解析容错:原样兜底 */ }
  return raw;
}

let tick = null, autoNextTm = 0;
function clearAutoNext() { if (autoNextTm) { clearTimeout(autoNextTm); autoNextTm = 0; } }
function viewSession(roamDirection) {
  const cur = S.cur;
  if (!cur) { location.replace('#/'); return; }
  if (!DATA[cur.subj]?.byId) html('<p class="dim" id="sessionLoading" role="status">正在加载真题…</p>');
  Promise.all([loadData(cur.subj), cur.subj === 'logic' ? new Promise(r => loadLogicNotes(r)) : Promise.resolve()])
    .then(([d]) => {
    if (S.cur !== cur || location.hash !== '#/s') return;
    if (cur.mode === 'paper' && !cur.done && Date.now() > cur.dl) { submitPaper(); return; }
    const rg = pageRange(cur, d, cur.i), ps = rg[0], pe = rg[1];
    cur.i = ps;
    const pids = cur.ids.slice(ps, pe + 1), multi = pids.length > 1;
    const id = cur.ids[ps], q = d.byId[id], a = cur.ans[id];
    if (!q) { S.cur = null; save(); location.replace('#/'); return; }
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

    const isRoam = cur.mode === 'roam';
    const rSt = isRoam ? roamStateOf(cur.subj) : null;
    const rTot = rSt ? (rSt.tot || (cur.subj === 'math' ? 50 : 23)) : 0;
    const rVis = rSt ? Math.min(rTot, (rSt.visited || []).length) : 0;
    const isSpecialTag = /例题|验收|压轴|提速|补刀|复查|高价值|必拿|抢分/.test(qTag);
    const totalN = cur.dyn ? Math.max(cur.n || cur.ids.length, cur.ids.length) : cur.ids.length;
    const head = isRoam
      ? `<div class="qhead is-roam">
          <a class="x" href="#" id="quit" title="返回">✕</a>
          <span class="roam-head-pill mono">刷一题 · ${rVis}/${rTot}</span>
          ${cur.roamChain ? `<span class="qtag hot">同型加练 #${cur.roamChain}</span>` : ''}
          <button type="button" class="roam-swap-btn" id="roamSwapTop" title="换一题">换一题</button>
          <span class="clock mono" id="clock"></span>
        </div>`
      : `<div class="qhead">
      <a class="x" href="#" id="quit" title="离开(进度保留)">✕</a>
      <div class="dots${(cur.combo || 0) >= 3 ? ' on-fire' : ''}">${cur.ids.map((x, k) => {
        const r = cur.ans[x];
        const c = !r ? '' : (cur.mode === 'paper' && !cur.done) ? 'a' : r.skip ? 'u' : r.ok ? 'y' : 'n';
        return `<i class="${c}${k >= ps && k <= pe ? ' cur' : ''}${cur.boss === x ? ' boss' : ''}" data-go="${k}"></i>`;
      }).join('')}${cur.dyn ? '<i></i>'.repeat(Math.max(0, cur.n - cur.ids.length)) : ''}</div>
      <button type="button" class="q-jump-btn mono" id="qJumpBtn" title="快速跳转题号">${ps + 1}/${totalN} ▾</button>
      ${cur.mode !== 'paper' && isSpecialTag ? `<span class="qtag hot">${esc(qTag)}</span>` : ''}
      ${cur.mode === 'paper' && !cur.done ? '<a href="#" class="subbtn" id="sub">交卷</a>' : `${paceGoalHtml}<span class="clock mono" id="clock"></span>`}
    </div>`;

    const tools = x => `<a href="#" class="fav${S.fav[x] ? ' on' : ''}" data-fav="${x}" title="收藏">${S.fav[x] ? '★' : '☆'}</a>`;
    const subBadge = qx => {
      const sk = qx.t + '|' + (qx.sub || '');
      const rn = (d.subLaws && d.subLaws[sk]) ? d.subLaws[sk].realN : 0;
      return `<span class="sub-badge">${esc(qx.sub || topicName(cur.subj, qx.t).split(' · ')[0])}${rn ? ` <i>真题×${rn}</i>` : ''}</span>`;
    };
    const optsOf = (x, qx, ax) => {
      const rv = revealOf(x);
      if (qx.kind === 'cond') {
        return `<div class="opts is-cond">${LET.split('').map(L => {
          let c = '';
          if (ax && ax.p === L) c = rv ? (ax.ok ? 'right' : 'wrong') : 'picked';
          if (rv && qx.ans === L && !ax.ok) c = 'answer';
          const isElim = !rv && cur.elim && Array.isArray(cur.elim[x]) && cur.elim[x].indexOf(L) >= 0;
          return `<button class="opt ${c}${isElim ? ' is-elim' : ''}" data-p="${L}" data-id="${x}" ${rv ? 'disabled' : ''}><b>${L}</b></button>`;
        }).join('')}</div>`;
      }
      const os = qx.opts;
      return `<div class="opts">${os.map((o, k) => {
        const L = LET[k];
        let c = '';
        if (ax && ax.p === L) c = rv ? (ax.ok ? 'right' : 'wrong') : 'picked';
        if (rv && qx.ans === L && !ax.ok) c = 'answer';
        const isElim = !rv && cur.elim && Array.isArray(cur.elim[x]) && cur.elim[x].indexOf(L) >= 0;
        return `<button class="opt ${c}${isElim ? ' is-elim' : ''}" data-p="${L}" data-id="${x}" ${rv ? 'disabled' : ''}><b>${L}</b><span>${o}</span></button>`;
      }).join('')}</div>`;
    };
    const verdictOf = (x, qx, ax) => {
      if (!revealOf(x)) return '';
      const cardX = S.cards[x];
      const ks = (!ax.ok && !ax.skip && cardX && cardX.w > 0 && !cardX.rm) ? kindState(cur.subj, x) : null;
      const stdSec = secOf(cur.subj, qx.t);
      const solHtml = formatSol(cur.subj, qx, ax);
      const wrongNote = (!ax.ok && !ax.skip && ax.p && !qx.plus && (cur.subj === 'logic' || cur.subj === 'gk') && !/sol-opt-row[^"]*is-pick/.test(solHtml))
        ? extractWrongOptNote(qx.sol, ax.p)
        : '';
      const fastBadge = (ax.ok && ax.prevSlow && ax.t <= stdSec)
        ? `<span class="score-up">提速 -${Math.max(1, Math.round((ax.prevSec || stdSec) - ax.t))}s</span>`
        : (ax.ok && ax.prevW > 0) ? '<span class="score-up">攻克旧错</span>' : '';
      const sibQ = (isRoam && !ax.ok) ? findHomologousNext(d, cur.subj, qx, new Set(cur.seenInRun || [x])) : null;
      const roamRemHtml = sibQ ? `<div class="roam-rem-card">
        <div class="roam-rem-main">
          <span class="roam-rem-tag">同型加练</span>
          <b>${esc(qx.sub || topicName(cur.subj, qx.t).split(' · ')[0])} · ${esc(sibQ.src)}</b>
          <small>${richPreviewHtml(sibQ, 54, false)}</small>
        </div>
        <button type="button" class="roam-rem-btn" data-roam-to="${sibQ.id}">练同型题 →</button>
      </div>` : '';
      return `<div class="verdict ${ax.ok ? 'ok' : ax.skip ? 'skip' : 'bad'}">
        <b>${ax.ok ? '✓ 正确' : ax.skip ? '已放弃 · 答案 ' + qx.ans : '✗ 答案 ' + qx.ans}</b>
        ${ax.ok && (ax.dEst || 0) >= 0.05 ? `<span class="score-up">+${fmt(ax.dEst, 2)} 分</span>` : ''}
        ${fastBadge}
        ${ax.skip ? '' : `<span class="mono${ax.t > stdSec * 1.25 ? ' hot' : ''}">${mmss(ax.t)}${ax.t > stdSec * 1.25 ? ' 超时' : ''}</span>`}
        ${ks ? `<span class="kind-pill ${ks.slip ? 'slip' : 'gap'}" data-kind="${x}" title="点击切换「手滑失误(3天复查)」与「知识漏洞(进错题本并推同型例题)」">${esc(ks.label)}</span>` : ''}
      </div>
      ${wrongNote ? `<div class="wrong-pin"><b>你误选的 ${esc(ax.p)} 项为什么错</b><div>${wrongNote}</div></div>` : ''}
      ${roamRemHtml}
      ${focusLinksHtml(qx, ax)}
      <div class="sol">${solHtml}</div>
      ${renderKnowledgeBridge(d, cur.subj, qx)}
      ${renderLogicNotesHtml(cur.subj, x)}
      ${renderCasePanel(d, cur.subj, qx)}`;
    };

    let bodyL, bodyR;
    const canSwap = !!cur.dyn && !multi && !reveal && ['paper', 'review', 'redo', 'speed', 'one'].indexOf(cur.mode) < 0;
    if (!multi) {
      bodyL = `<div class="meta"><span>${esc(q.src)}</span>${lvBadge(q)}${reveal ? subBadge(q) : ''}<a href="#" class="cp" data-cpimg="1" title="复制白纸卷面图(X)">复制图</a>${canSwap ? `<a href="#" class="cp swap" data-swap="${id}">换题</a>` : ''}${tools(id)}</div>
      <div class="stem">${q.stem}</div>
      ${q.fig ? `<img class="fig" src="${q.fig}" alt="">` : ''}
      ${q.kind === 'cond' ? `<div class="conds"><p>(1) ${q.c1}</p><p>(2) ${q.c2}</p></div>` : ''}
      ${optsOf(id, q, a)}`;
      bodyR = `${verdictOf(id, q, a)}${reveal ? '' : '<div class="sol-placeholder">作答后，解析会显示在这一栏</div>'}`;
    } else {
      const shared = q.stem.slice(0, q.stem.length - q.ask.length).replace(/(<br>)+$/, '');
      bodyL = `<div class="meta"><span>${esc(q.src.replace(/ 第 \d+ 题$/, ''))} · 共 ${pids.length} 问</span>${reveal ? subBadge(q) : ''}<a href="#" class="cp" data-cpimg="1">复制图</a></div>
      <div class="stem">${shared}</div>`;
      bodyR = `${pids.map((x, k) => {
        const qx = d.byId[x];
        return `<section class="sub"><div class="subh"><b>第 ${k + 1} 问</b>${lvBadge(qx)}${tools(x)}</div>
          <div class="stem ask">${qx.ask}</div>${optsOf(x, qx, cur.ans[x])}${verdictOf(x, qx, cur.ans[x])}</section>`;
      }).join('')}`;
    }

    let pct = 50; try { pct = clamp(+localStorage.getItem('ult.split') || 50, 25, 75); } catch (e) { /* ignore */ }
    const sk = id + '|' + ps, same = viewSession._k === sk;
    viewSession._k = sk;
    const sl = same ? [($('.qleft') || {}).scrollTop || 0, ($('.qright') || {}).scrollTop || 0] : [0, 0];

    const roamHistArr = cur.tid ? (cur.tidHist || []) : ((rSt && rSt.hist) || []);
    const curSigStr = (cur.ids || []).join(',');
    const roamHasHist = isRoam && Array.isArray(roamHistArr) && roamHistArr.some(h => Array.isArray(h) && h.length && h.join(',') !== curSigStr);
    const roamFootSib = (isRoam && pageDone && pids.some(x => cur.ans[x] && !cur.ans[x].ok))
      ? findHomologousNext(d, cur.subj, q, new Set(cur.seenInRun || pids))
      : null;
    const footHtml = isRoam
      ? `<button class="ghost" id="roamPrevBtn" ${roamHasHist ? '' : 'disabled'}>‹ 上一题</button>` + (!pageDone
          ? `<button class="ghost" id="giveUpBtn">放弃</button><button class="go sm" id="roamSwapFoot">下一题 →</button>`
          : roamFootSib
            ? `<button class="ghost" id="roamNextBtn">下一题</button><button class="go sm" data-roam-to="${roamFootSib.id}">练同型题 →</button>`
            : `<button class="go sm" id="roamNextBtn">下一题 →</button>`)
      : `<button class="ghost" id="prev" ${ps ? '' : 'disabled'}>‹</button>
      ${cur.mode !== 'paper' && !cur.done && !pageDone ? '<button class="ghost" id="giveUpBtn">放弃</button>' : ''}
      ${cur.mode === 'paper' && !cur.done ? `<span class="left mono"><span id="left"></span><span class="dim"> · ${cur.ids.filter(x => cur.ans[x]).length}/${cur.ids.length}</span></span>` : ''}
      <button class="go sm" id="next">${nextLabel(cur)}</button>`;

    // 刷一题只在切题时滑入，同题重绘时保持题面稳定。
    const motion = isRoam && !same && roamDirection ? ' roam-' + roamDirection : isRoam && same ? ' roam-still' : '';
    html(`${head}
    <article class="q${motion} ${isBoss ? 'isboss' : ''}${multi ? ' multi' : ''}" style="--qsplit:${pct}%">
      <div class="qleft">${bodyL}</div><div class="qdiv" title="拖动调整分屏宽度,双击恢复"></div><div class="qright">${bodyR}</div>
    </article>
    <footer class="qfoot">${footHtml}</footer>`);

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
      toast(nk === 'slip' ? '已标为手滑' : '已标为漏洞');
    });
    // 顶部题号快速跳转弹层
    const jumpBtn = $('#qJumpBtn');
    if (jumpBtn) jumpBtn.onclick = () => {
      const gridHtml = `<div class="jump-grid">${cur.ids.map((x, k) => {
        const r = cur.ans[x];
        const cls = !r ? '' : (cur.mode === 'paper' && !cur.done) ? ' is-a' : r.skip ? ' is-u' : r.ok ? ' is-y' : ' is-n';
        const curCls = (k >= ps && k <= pe) ? ' is-cur' : '';
        return `<button type="button" class="jump-cell mono${cls}${curCls}" data-jg="${k}">${k + 1}</button>`;
      }).join('')}</div>
      <div class="jump-legend"><span><i class="is-cur"></i>当前</span><span><i class="is-y"></i>正确</span><span><i class="is-n"></i>错误</span><span><i class="is-u"></i>放弃</span></div>`;
      const dlg = sheet(`快速跳转（共 ${cur.ids.length} 题）`, gridHtml);
      dlg.node.querySelectorAll('[data-jg]').forEach(b => b.onclick = () => {
        const idx = +b.dataset.jg;
        dlg.close();
        clearAutoNext(); clearDsTimers();
        cur.i = pageRange(cur, d, idx)[0];
        cur.qt = 0;
        save();
        viewSession();
      });
    };
    // 同源母题卡片展开/收起
    app.querySelectorAll('.case-tog').forEach(btn => btn.onclick = () => {
      const card = btn.closest('.case-card');
      const body = card && card.querySelector('.case-body');
      if (!body) return;
      const open = body.hidden;
      body.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      card.classList.toggle('is-open', open);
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
      toast('已加入下一题');
    });
    // 一键连刷本母型 5 题（真题 + 模拟例题混编）
    app.querySelectorAll('[data-pack5]').forEach(a => a.onclick = function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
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

    app.querySelectorAll('[data-swap]').forEach(a => a.onclick = function (ev) {
      ev.preventDefault();
      const oldId = a.dataset.swap;
      markShown(cur.subj, [oldId]);
      const used = new Set(cur.ids);
      const usedSubs = new Set(cur.ids.map(x => d.byId[x] && d.byId[x].sub).filter(Boolean));
      const nq = bestIn(d, cur.subj, q.t, flowTarget(cur), used, { real: true, usedSubs: usedSubs })
        || bestIn(d, cur.subj, q.t, flowTarget(cur), used, { usedSubs: usedSubs });
      if (!nq) { toast('当前考点暂无更多可替换新题'); return; }
      markShown(cur.subj, [nq.id]);
      cur.ids[ps] = nq.id;
      delete cur.ans[oldId];
      cur.qt = 0;
      save();
      viewSession();
      toast('已换一道新题');
    });
    app.querySelectorAll('[data-fav]').forEach(el => el.onclick = ev => { ev.preventDefault(); const x = el.dataset.fav; toggleFav(x, cur.subj); el.classList.toggle('on', !!S.fav[x]); el.textContent = S.fav[x] ? '★' : '☆'; });
    app.querySelectorAll('[data-cpimg]').forEach(a => a.onclick = ev => { ev.preventDefault(); copyQImage(pids, a); });
    const toggleElim = (qid, letter, btn) => {
      cur.elim = cur.elim || {};
      const list = cur.elim[qid] = Array.isArray(cur.elim[qid]) ? cur.elim[qid] : [];
      const idx = list.indexOf(letter);
      if (idx >= 0) list.splice(idx, 1); else list.push(letter);
      btn.classList.toggle('is-elim', idx < 0);
      try { navigator.vibrate && navigator.vibrate(8); } catch (e) { /* ignore */ }
      save();
    };
    app.querySelectorAll('.opt').forEach(b => {
      b.onclick = () => {
        if (Date.now() - (+b.dataset.skipClick || 0) < 350) return;
        if (b.classList.contains('is-elim')) { toggleElim(b.dataset.id, b.dataset.p, b); return; }
        clearDsTimers();
        answer(b.dataset.p, b.dataset.id);
      };
      if (b.disabled) return;
      b.oncontextmenu = ev => { ev.preventDefault(); toggleElim(b.dataset.id, b.dataset.p, b); };
      let swOpt = null;
      b.addEventListener('touchstart', e => {
        if (e.touches.length > 1 || e.touches[0].clientX < 24) { swOpt = null; return; }
        swOpt = { x0: e.touches[0].clientX, y0: e.touches[0].clientY, dx: 0, locked: false, active: false };
      }, { passive: true });
      b.addEventListener('touchmove', e => {
        if (!swOpt || e.touches.length > 1) return;
        const dx = e.touches[0].clientX - swOpt.x0, dy = e.touches[0].clientY - swOpt.y0;
        swOpt.dx = dx;
        if (!swOpt.locked && Math.hypot(dx, dy) > 18) {
          swOpt.locked = true;
          swOpt.active = dx > 18 && Math.abs(dx) > Math.abs(dy) * 1.8;
          if (swOpt.active) b.classList.add('is-swiping');
        }
        if (swOpt.active) b.style.transform = `translate3d(${Math.min(54, Math.max(0, dx) * 0.65)}px,0,0)`;
      }, { passive: true });
      const endOptSwipe = () => {
        if (!swOpt) return;
        const wasActive = swOpt.active, dx = swOpt.dx;
        swOpt = null;
        b.classList.remove('is-swiping');
        b.style.transform = '';
        if (wasActive && dx >= 52) {
          b.dataset.skipClick = String(Date.now());
          toggleElim(b.dataset.id, b.dataset.p, b);
        }
      };
      b.addEventListener('touchend', endOptSwipe, { passive: true });
      b.addEventListener('touchcancel', endOptSwipe, { passive: true });
    });
    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { clearAutoNext(); clearDsTimers(); cur.i = +b.dataset.go; cur.qt = 0; save(); viewSession(); });
    const prevBtn = $('#prev');
    if (prevBtn) prevBtn.onclick = () => { clearAutoNext(); clearDsTimers(); cur.i = pageRange(cur, d, ps - 1)[0]; cur.qt = 0; save(); viewSession(); };
    const guBtn = $('#giveUpBtn');
    if (guBtn) guBtn.onclick = () => {
      clearAutoNext(); clearDsTimers();
      const secs = (Date.now() - (cur.qt || Date.now())) / 1000;
      pids.forEach(x => { if (!cur.ans[x]) cur.ans[x] = { p: '', ok: false, t: secs, skip: 1 }; });
      if (cur.mode === 'roam') {
        const rst = roamStateOf(cur.subj);
        cur.roamSnap = cur.roamSnap || {};
        cur.roamSnap[(cur.ids || []).join(',')] = Object.assign({}, cur.ans);
        if (!cur.tid) { rst.pendingIds = []; rst.pendingAns = {}; rst.pendingRecTag = ''; rst.pendingDesc = ''; }
      }
      cur.qt = 0;
      saveFocusTrial(cur);
      save(); viewSession();
    };
    const nextBtn = $('#next');
    if (nextBtn) nextBtn.onclick = () => { clearAutoNext(); clearDsTimers(); next(); };
    const doRoamNext = (opts) => {
      clearAutoNext(); clearDsTimers();
      if (!opts && Array.isArray(cur.roamFwd) && cur.roamFwd.length) {
        const curSig = (cur.ids || []).join(',');
        let fwdIds = null;
        while (cur.roamFwd.length) {
          const cand = cur.roamFwd.pop();
          if (Array.isArray(cand) && cand.length && cand.every(x => d.byId[x]) && cand.join(',') !== curSig) {
            fwdIds = cand;
            break;
          }
        }
        if (fwdIds) {
          const stR = roamStateOf(cur.subj);
          cur.roamSnap = cur.roamSnap || {};
          if (cur.ids && cur.ids.length) {
            if (cur.ans && Object.keys(cur.ans).length) cur.roamSnap[curSig] = Object.assign({}, cur.ans);
            if (cur.tid) cur.tidHist = pushRoamHistList(cur.tidHist || [], cur.ids);
            else pushRoamHist(stR, cur.ids);
          }
          cur.ids = fwdIds.slice();
          cur.i = 0;
          cur.ans = Object.assign({}, cur.roamSnap[fwdIds.join(',')] || {});
          cur.elim = {};
          cur.qt = Object.keys(cur.ans).length ? 0 : Date.now();
          save();
          viewSession('next');
          return;
        }
      }
      pickRoamWithMacEngine(d, cur.subj, Object.assign({ tid: cur.tid || '', excludeId: id }, opts || {})).then(({ q: nq, recTag }) => {
        if (!nq) { toast('当前范围暂无更多新题'); return; }
        roamSwapTo(nq, 0, recTag);
      });
    };
    const rPrevBtn = $('#roamPrevBtn');
    if (rPrevBtn) rPrevBtn.onclick = () => { clearAutoNext(); clearDsTimers(); roamGoPrev(); };
    const rSwapTop = $('#roamSwapTop'), rSwapFoot = $('#roamSwapFoot'), rNextBtn = $('#roamNextBtn');
    if (rSwapTop) rSwapTop.onclick = () => doRoamNext();
    if (rSwapFoot) rSwapFoot.onclick = () => doRoamNext();
    if (rNextBtn) rNextBtn.onclick = () => doRoamNext();
    app.querySelectorAll('[data-roam-to]').forEach(btn => btn.onclick = () => {
      clearAutoNext(); clearDsTimers();
      const targetQ = d.byId[btn.dataset.roamTo];
      if (!targetQ) return;
      if (isRoam) roamSwapTo(targetQ, 1);
      else startSession({ mode: 'roam', subj: cur.subj, ids: [targetQ.id], roamChain: 1, roamFwd: [], roamSnap: {}, tidHist: [], seenInRun: [id, targetQ.id], title: '同型加练' });
    });
    app.querySelectorAll('[data-roam-tid]').forEach(btn => btn.onclick = () => {
      clearAutoNext(); clearDsTimers();
      const tid = btn.dataset.roamTid;
      const nq = pickRoamQuestion(d, cur.subj, { tid: tid, excludeId: id });
      if (!nq) { location.hash = '#/t/' + cur.subj + '/' + tid; return; }
      if (isRoam) { cur.tid = ''; roamSwapTo(nq, 0); }
      else startSession({ mode: 'roam', subj: cur.subj, ids: [nq.id], roamChain: 0, seenInRun: [nq.id], title: '关联考点' });
    });
    app.querySelectorAll('[data-roam-sub]').forEach(btn => btn.onclick = () => {
      clearAutoNext(); clearDsTimers();
      const subName = btn.dataset.roamSub;
      const nq = pickRoamQuestion(d, cur.subj, { sub: subName, excludeId: id });
      if (!nq) { toast('该母型暂无更多其他题目'); return; }
      if (isRoam) roamSwapTo(nq, 1);
      else startSession({ mode: 'roam', subj: cur.subj, ids: [nq.id], roamChain: 1, seenInRun: [id, nq.id], title: subName + ' · 同型' });
    });
    $('#quit').onclick = ev => { ev.preventDefault(); clearAutoNext(); clearDsTimers(); leaveSession(cur.mode === 'review' || cur.mode === 'one' || cur.mode === 'roam'); };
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
      const std = targetSecOf(cur.subj, q);
      el.textContent = mmss(s);
      el.className = 'clock mono' + (s > std * 1.25 ? ' over' : '');
    };
    upd(); tick = setInterval(upd, 1000);
  }, () => {
    if (location.hash === '#/s' && S.cur === cur) showBankRetry($('#sessionLoading'));
  });
}

function answer(p, id) {
  clearAutoNext();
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
  const estBefore = est(cur.subj);
  const r = record(cur.subj, q, p, secs);
  const dEst = est(cur.subj) - estBefore;
  try { navigator.vibrate && navigator.vibrate(r.ok ? 10 : [16, 28, 16]); } catch (e) { /* ignore */ }
  if (prevSlow && r.ok && !r.slow) toast('用时达标');
  cur.combo = r.ok ? cur.combo + 1 : 0;
  cur.best = Math.max(cur.best, cur.combo);
  cur.ans[id] = { p: p, ok: r.ok, t: secs, at: Date.now(), prevW: prevW, prevSlow: prevSlow, prevSec: prevSec, combo: cur.combo, dEst: dEst };
  // 持续思考满60秒仍选错: 仅在动态自适应组(cur.dyn)里自动插入同型题; 固定题单绝不擅自混入其他题
  if (r.realWrong && cur.dyn && (cur.tags || {})[id] !== '待测' && (cur.extra || 0) < (S.extreme ? 4 : 2)) {
    cur.pendVar = q.t; cur.pendQ = id; cur.extra = (cur.extra || 0) + 1;
    if (S.extreme) cur.killLoop = 1;
  }
  if (cur.mode === 'roam') {
    if (r.ok) markRoamVisited(cur.subj, q);
    cur.roamSnap = cur.roamSnap || {};
    cur.roamSnap[(cur.ids || []).join(',')] = Object.assign({}, cur.ans);
    const rst = roamStateOf(cur.subj);
    if (!cur.tid) {
      if (rest > 0) {
        rst.pendingAns = Object.assign({}, cur.ans);
      } else {
        rst.pendingIds = []; rst.pendingAns = {}; rst.pendingRecTag = ''; rst.pendingDesc = '';
      }
    }
    if (r.ok && cur.roamChain > 0) toast('✓ 同型漏洞已攻克');
  }
  const pageIds = cur.ids.slice(pr[0], pr[1] + 1);
  const allPageRight = !rest && pageIds.every(x => cur.ans[x] && cur.ans[x].ok);
  cur.qt = rest ? Date.now() : 0;
  saveFocusTrial(cur);
  save(); viewSession();
  if (allPageRight && !cur.focusDay && cur.mode !== 'one' && cur.mode !== 'roam' && cur.mode !== 'review') {
    autoNextTm = setTimeout(() => {
      autoNextTm = 0;
      if (S.cur === cur && location.hash === '#/s') next();
    }, 220);
  }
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
  if (cur.injectId && pe < cur.ids.length - 1) {
    const iq = chooseNext(cur, DATA[cur.subj]);
    if (iq) {
      const add = []; pushQ({ ids: add }, DATA[cur.subj], iq);
      const ins = add.filter(x => cur.ids.indexOf(x) < 0);
      if (ins.length) {
        cur.ids.splice(pe + 1, 0, ...ins);
        cur.i = pe + 1; cur.qt = 0; save(); viewSession(); return;
      }
    }
  }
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
  if ((cur.dyn && (cur.ids.length < cur.n || cur.pendVar)) || cur.injectId) {
    const q = chooseNext(cur, DATA[cur.subj]);
    if (q) { pushQ(cur, DATA[cur.subj], q); cur.i = pe + 1; cur.qt = 0; save(); viewSession(); return; }
  }
  if (cur.mode === 'roam') {
    const d = DATA[cur.subj];
    const curId = cur.ids[cur.i];
    const q = d && d.byId[curId];
    const a0 = cur.ans[curId];
    if (q && a0 && !a0.ok) {
      const sib = findHomologousNext(d, cur.subj, q, new Set(cur.seenInRun || [curId]));
      if (sib) { roamSwapTo(sib, 1); return; }
    }
    const nq = pickRoamQuestion(d, cur.subj, { tid: cur.tid || '', excludeId: curId });
    if (nq) { roamSwapTo(nq, 0); return; }
    leaveSession(true);
    return;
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
  const okN = cur.ids.filter(id => (cur.ans[id] || {}).ok).length;
  if (cur.pid && cur.pid.indexOf('pred-') === 0 && cur.mode !== 'paper') {
    const sc = okN * SUBJ[cur.subj].pts;
    const r = S.papers[cur.pid] || { best: 0, n: 0 };
    S.papers[cur.pid] = { best: Math.max(r.best, sc), n: r.n + 1, last: sc, at: Date.now() };
  }
  const sum = {
    subj: cur.subj, mode: cur.mode, title: cur.title, ids: cur.ids, ans: cur.ans,
    est0: cur.est0, est1: est(cur.subj), lv0: cur.lv0, m0: cur.m0 || {}, m1: masterySnap(cur.subj),
    best: cur.best, boss: cur.boss, pid: cur.pid, tid: cur.tid, sub: cur.sub || '', realOnly: cur.realOnly,
    at: Date.now(), dur: (Date.now() - cur.t0) / 1000
  };
  const passNeed = cur.exPassN || Math.min(2, cur.ids.length);
  if (sum.exKey && okN >= passNeed) {
    S.exDone = S.exDone || {};
    S.exDone[sum.exKey] = Date.now();
    sum.exPassed = true;
  }
  S.hist.unshift({
    subj: sum.subj, title: sum.title, n: cur.ids.length,
    ok: okN,
    d0: sum.est0, d1: sum.est1, at: sum.at, mode: cur.mode
  });
  S.hist = S.hist.slice(0, 200);
  saveFocusTrial(cur, true);
  if (cur.focusDay) sum.focusDay = cur.focusDay;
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
    if (location.hash !== '#/sum' || s !== S.last) return;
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
    const peekN = s.ids.filter(id => (s.ans[id] || {}).peek).length;
    const skipN = s.ids.filter(id => (s.ans[id] || {}).skip && !(s.ans[id] || {}).peek).length;
    let inLimN = 0, netSaved = 0;
    if (s.extreme && answered.length) {
      answered.forEach(id => {
        const q0 = d.byId[id], std0 = q0 ? secOf(s.subj, q0.t) : 90, dt = (s.ans[id] || {}).t || 0;
        if (dt <= std0) inLimN++;
        netSaved += (std0 - dt);
      });
    }

    // 计算连续刷题下一批（同考点/同母型/同题源的剩余未做题）
    const plan = S.focusTrial?.[s.subj];
    const follow = plan?.done && (plan.day === s.focusDay || s.title?.startsWith('今天先练 · ')) && sameFocusGroup(plan, s)
      ? nextFocusGroup(s.subj, d, plan) : null;
    let nextBatch = [], topicProgTxt = '';
    if (s.tid) {
      const onlyR = s.realOnly !== undefined ? !!s.realOnly : (S.realOnly !== false);
      const tPool = orderTopicQs(d.qs.filter(q => q.t === s.tid && (!onlyR || q.real) && (!s.sub || q.sub === s.sub)));
      const tDone = tPool.filter(q => S.cards[q.id]).length;
      nextBatch = tPool.filter(q => !S.cards[q.id]);
      topicProgTxt = `${s.sub || topicName(s.subj, s.tid).split(' · ')[0]} 进度 ${tDone}/${tPool.length}`;
    }

    html(`<section class="home">
      <div class="big"><span class="num">${ok}</span><span class="of">/ ${n}</span></div>
      <div class="cap">${topicProgTxt ? esc(topicProgTxt) + ' · ' : ''}均时 ${avgSec}s${(peekN + skipN) ? ' · 放弃 ' + (peekN + skipN) : ''}</div>
      <div class="sum-wrap">
        <div class="sum-qstrip">${s.ids.map((id, k) => {
          const a = s.ans[id] || {}, q = d.byId[id];
          const slow = a.ok && q && a.t > secOf(s.subj, q.t) * 1.25;
          return `<span class="sum-qdot ${a.ok ? 'ok' : a.skip ? '' : 'bad'}${slow ? ' slow' : ''}" data-rv="${k}" title="点击回看第 ${k + 1} 题">${k + 1}</span>`;
        }).join('')}</div>
        <div class="sum-topics">${tRows}</div>
        ${dsDiag ? `<div class="ds-diag">${esc(dsDiag)}</div>` : ''}
      </div>
      ${follow ? `<p class="focus-preview">${esc(follow.why)}</p>` : ''}
      <button class="go" id="again">${follow ? `下一组 · ${esc(follow.title)} →` : nextBatch.length ? `下一组（${Math.min(20, nextBatch.length)} 题）` : s.tid ? '返回考点' : (s.from === '#/search' ? '返回搜题' : '返回主页')}</button>
      <div class="mode-pills">
        ${follow ? '<a href="#/" id="sumHome">返回主页</a>' : ''}
        ${nextBatch.length && s.tid ? `<a href="#/t/${s.subj}/${s.tid}" id="sumBackTp">返回考点</a>` : ''}
        <a href="#" id="rv">逐题回看</a>
        ${wrongs.length ? `<a href="#" id="redoW" class="hot">重做错题 (${wrongs.length})</a>` : ''}
        <a href="#" id="pr">打印本组</a>
      </div>
    </section>`);

    animateNum($('.home .num'));
    const sbt = $('#sumBackTp');
    if (sbt) sbt.onclick = ev => { ev.preventDefault(); location.replace('#/t/' + s.subj + '/' + s.tid); };
    $('#again').onclick = () => {
      if (follow) return startFocusGroup(s.subj, follow);
      if (nextBatch.length && s.tid) {
        const ids = [];
        nextBatch.slice(0, 20).forEach(q => { if (ids.indexOf(q.id) < 0) pushQ({ ids }, d, q); });
        startSession({ mode: 'list', subj: s.subj, tid: s.tid, sub: s.sub || '', ids: ids, realOnly: s.realOnly ? 1 : 0, title: s.title });
      } else if (s.tid) location.replace('#/t/' + s.subj + '/' + s.tid);
      else if (s.from && s.from.startsWith('#/')) location.replace(s.from);
      else location.replace('#/');
    };
    $('#pr').onclick = ev => { ev.preventDefault(); printAsk(s.subj, s.ids, s.title, false); };
    const rw = $('#redoW');
    if (rw) rw.onclick = ev => { ev.preventDefault(); startSession({ mode: 'redo', subj: s.subj, tid: s.tid, ids: wrongs.slice(), realOnly: s.realOnly ? 1 : 0, title: '重做本组错题' }); };
    const review = k => {
      startSession({ mode: 'review', subj: s.subj, ids: s.ids, title: '回看 · ' + s.title, done: true });
      S.cur.ans = s.ans; S.cur.i = k; S.cur.boss = s.boss; save(); viewSession();
    };
    $('#rv').onclick = ev => { ev.preventDefault(); review(Math.max(0, s.ids.findIndex(id => !(s.ans[id] || {}).ok))); };
    app.querySelectorAll('[data-rv]').forEach(el => el.onclick = () => review(+el.dataset.rv));
  });
}

/* ───────────── 题库与出题规律雷达 (#/bank) ───────────── */
function cleanPreview(q) {
  let s = String((q && q.stem) || '')
    .replace(/<table[\s\S]*?<\/table>/gi, ' [表格] ')
    .replace(/<img\b[^>]*>/gi, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?(?:p|div|span|b|i|em|strong|sup|sub|ol|ul|li|tr|td|th|thead|tbody)(?:\s[^<>]*)?\/?>/gi, ' ');
  const supMap = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', 'n': 'ⁿ' };
  const subMap = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', 'n': 'ₙ' };
  const fmtFrac = (a, b) => {
    const na = /[+\-]/.test(a) ? `(${a})` : a;
    const nb = /[+\-]/.test(b) ? `(${b})` : b;
    return `${na}/${nb}`;
  };
  return s
    .replace(/\$\$?/g, '')
    .replace(/\\[,;:!]/g, ' ')
    .replace(/\\(?:quad|qquad)\b/g, ' ')
    .replace(/\\d?frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, (_, a, b) => fmtFrac(a, b))
    .replace(/\\d?frac\s*([0-9a-zA-Z])\s*\{([^{}]+)\}/g, (_, a, b) => fmtFrac(a, b))
    .replace(/\\d?frac\s*\{([^{}]+)\}\s*([0-9a-zA-Z])/g, (_, a, b) => fmtFrac(a, b))
    .replace(/\\d?frac\s*([0-9a-zA-Z])\s*([0-9a-zA-Z])/g, (_, a, b) => fmtFrac(a, b))
    .replace(/\\sqrt\s*\{([^{}]+)\}/g, '√$1')
    .replace(/\\sqrt\s*([0-9a-zA-Z])/g, '√$1')
    .replace(/\^?\s*\\circ\b/g, '°')
    .replace(/\\(?:cdots|ldots|dots)\b/g, '…')
    .replace(/\\lt\b/g, '<').replace(/\\gt\b/g, '>')
    .replace(/\\ge\b/g, '≥').replace(/\\le\b/g, '≤').replace(/\\neq?\b/g, '≠')
    .replace(/\\times\b/g, '×').replace(/\\cdot\b/g, '·').replace(/\\pi\b/g, 'π')
    .replace(/\\pm\b/g, '±').replace(/\\approx\b/g, '≈').replace(/\\infty\b/g, '∞')
    .replace(/\\triangle\b/g, '△').replace(/\\angle\b/g, '∠').replace(/\\parallel\b/g, '∥').replace(/\\perp\b/g, '⊥')
    .replace(/\\in\b/g, '∈').replace(/\\cup\b/g, '∪').replace(/\\cap\b/g, '∩')
    .replace(/\\Rightarrow\b/g, '⇒').replace(/\\Leftrightarrow\b/g, '⇔').replace(/\\(?:to|rightarrow)\b/g, '→')
    .replace(/\\(?:text|mathbf|mathrm|rm|left|right)\b/g, '')
    .replace(/\\[a-zA-Z]+/g, '')
    .replace(/\^\{?([0-9n])\}?/g, (_, c) => supMap[c] || c)
    .replace(/_\{?([0-9n])\}?/g, (_, c) => subMap[c] || c)
    .replace(/[{}^_\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
function richPreviewHtml(q, maxChars, useAsk) {
  maxChars = maxChars || 64;
  let raw = (useAsk && q && q.grp && q.ask)
    ? String(q.ask).replace(/^\s*第?\s*\d+\s*题[：:.\s]*/, '')
    : String((q && q.stem) || '');
  const slots = [];
  raw = raw.replace(/\$\$[\s\S]*?\$\$|\$(?:\\.|[^$\\])+\$/g, m => {
    const inner = m.startsWith('$$') ? ('$' + m.slice(2, -2).trim() + '$') : m;
    slots.push(inner.replace(/</g, '&lt;').replace(/>/g, '&gt;'));
    return `@@M${slots.length - 1}@@`;
  });
  raw = raw
    .replace(/<table[\s\S]*?<\/table>/gi, ' [表格] ')
    .replace(/<img\b[^>]*>/gi, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?(?:p|div|span|b|i|em|strong|sup|sub|small|caption|ol|ul|li|tr|td|th|thead|tbody|a)(?:\s[^<>]*)?\/?>/gi, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const toks = raw.split(/(@@M\d+@@)/g);
  let out = '', used = 0, cut = false;
  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i];
    if (!tk) continue;
    const mm = tk.match(/^@@M(\d+)@@$/);
    if (mm) {
      const mStr = slots[+mm[1]];
      const vis = Math.min(14, Math.max(3, Math.ceil((mStr.length - 2) / 3)));
      if (used > 0 && used + vis > maxChars + 6) { cut = true; break; }
      out += mStr;
      used += vis;
    } else {
      const rem = maxChars - used;
      if (rem <= 0) { cut = true; break; }
      if (tk.length > rem) {
        out += esc(tk.slice(0, rem));
        cut = true;
        break;
      }
      out += esc(tk);
      used += tk.length;
    }
  }
  return cut ? out + '…' : out;
}
function highlightPreviewHtml(htmlStr, terms) {
  if (!htmlStr || !terms || !terms.length) return htmlStr;
  const words = [];
  terms.forEach(t => {
    const w = String(t.raw || '').trim();
    if (w.length >= 2 && !/^\d{4}$/.test(w)) words.push(w);
  });
  if (!words.length) return htmlStr;
  const escR = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('(' + words.map(escR).join('|') + ')', 'gi');
  return htmlStr.split(/(\$(?:\\.|[^$\\])+\$)/g).map(seg => {
    if (!seg || (seg.startsWith('$') && seg.endsWith('$'))) return seg;
    return seg.replace(re, '<mark class="bk-hl">$1</mark>');
  }).join('');
}
function normSearchKw(raw) {
  return String(raw || '').trim().toLowerCase()
    .replace(/(?:^|\s)(\d{2})年/g, (m, yy) => ' 20' + yy + ' ')
    .replace(/(\d{4})[-_/第](\d{1,2})题?/g, '$1 $2')
    .replace(/第(\d{1,2})题/g, ' $1 ')
    .split(/\s+/).filter(Boolean);
}

/* ───────────── 套卷列表 (#/papers · 极简速查答案入口，无多余按钮) ───────────── */
function viewPapers() {
  const subj = S.subj;
  html(`<section class="slim bank-h">${subjSwitch('papers')}</section>
  <div id="papersBody"><p class="dim sm">加载套卷…</p></div>
  <p class="ai-note">AI 生成，请谨慎核对</p>`, { async: true });

  Promise.all([loadData(subj), subj === 'logic' ? new Promise(r => loadLogicNotes(r)) : Promise.resolve()])
    .then(([d]) => {
    const box = $('#papersBody');
    if (!box) return;
    const ps = d.allPapers || d.papers || [];
    const gReal = ps.filter(p => !/模拟|经济类/.test(p.name));
    const gEcon = ps.filter(p => /经济类/.test(p.name));
    const gMock = ps.filter(p => /模拟/.test(p.name));
    const renderPGrp = (title, list) => !list.length ? '' : `<div class="grp-h"><span>${title}</span><span>${list.length} 套</span></div>
      <section class="papers pk-index">${list.map(p => {
        const cnt = p.n || (p.ids ? p.ids.length : 0);
        const doneInP = (p.ids || []).filter(id => S.cards[id]).length;
        const meta = doneInP ? `已做 ${doneInP}/${cnt}` : `${cnt} 题`;
        return `<a class="paper-row" href="#/paper/${subj}/${p.id}">
          <b>${esc(p.name)}</b>
          <span class="paper-meta mono">${meta}</span>
          <i class="paper-chev">›</i>
        </a>`;
      }).join('')}</section>`;
    box.innerHTML = renderPGrp(subj === 'math' ? '历年真题' : '管理类联考真题', gReal)
      + renderPGrp('经济类联考真题', gEcon)
      + renderPGrp('全真模拟', gMock);
    commitScroll(true);
  });
}

/* ───────────── 真题/套卷浏览页 (#/paper/:subj/:pid · 统一纸面列表 + 整条遮罩揭晓) ───────────── */
/* 逻辑年度命题骨架（来自补丁包 Plus 的 meta.macroOverview，仅在套卷页展示） */
function logicYearMapHtml(subj, p) {
  const plus = window.AV_LOGIC_PLUS;
  if (subj !== 'logic' || !plus || !plus.years || !p) return '';
  const y = Number(p.y) || 0;
  const box = y && plus.years[y];
  if (!box || !Array.isArray(box.overview) || !box.overview.length) return '';
  return `<details class="lg-map">
    <summary><b>${esc(String(y))} 命题骨架</b><span>${box.overview.length} 条主线 · 先看地图再动笔</span></summary>
    <div class="lg-map-body">
      ${box.scope ? `<div class="lg-map-scope">${esc(box.scope)}</div>` : ''}
      <ol class="lg-map-list">${box.overview.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    </div>
  </details>`;
}
function viewPaperLookup(subj, pid, showStepsId) {
  if (!SUBJ[subj] || OFFLINE_MODS[subj]) { location.replace('#/'); return; }
  html(`<div class="pk-top"><a class="back" href="#/" id="pkBack">← 考点</a></div>
  <p class="dim sm">加载套卷…</p>`, { async: true });

  Promise.all([loadData(subj), subj === 'logic' ? new Promise(r => loadLogicNotes(r)) : Promise.resolve()])
    .then(([d]) => {
    if (location.hash.split('/').slice(0,4).join('/') !== '#/paper/' + subj + '/' + pid) return;
    const ps = d.allPapers || d.papers || [];
    const p = ps.find(x => x.id === pid);
    if (!p) { location.replace('#/'); return; }
    const qs = p.ids.map(id => d.byId[id]).filter(Boolean);
    const markedSet = new Set(qs.filter(q => S.fav[q.id] || (S.cards[q.id] && isWrongC(S.cards[q.id]))).map(q => q.id));
    let globalReveal = false;
    let onlyMarked = false;

    const previewOf = (q) => richPreviewHtml(q, 68, true);

    const renderQBody = (q, isRevealed) => {
      const os = q.kind === 'cond' ? [] : (q.opts || []);
      const shared = (q.grp && q.ask && q.stem && q.stem.length > q.ask.length)
        ? q.stem.slice(0, q.stem.length - q.ask.length).replace(/(<br>)+$/, '') : '';
      const stemHtml = shared
        ? `<div class="pk-shared">${shared}</div><div class="stem ask">${q.ask}</div>`
        : `<div class="stem">${q.stem}</div>`;
      const condHtml = q.kind === 'cond' ? `<div class="conds"><p>(1) ${q.c1}</p><p>(2) ${q.c2}</p></div>` : '';
      const optsHtml = os.length ? `<div class="pk-opts">${os.map((o, k) => {
        const L = LET[k];
        const isAns = q.ans === L;
        return `<div class="pk-opt${isAns ? ' is-ans-opt' : ''}"><b>${L}</b><span>${o}</span></div>`;
      }).join('')}</div>` : '';
      const solHtml = formatSol(subj, q, null);
      const favOn = !!S.fav[q.id];
      return `${stemHtml}
        ${q.fig ? `<img class="fig" src="${q.fig}" alt="">` : ''}
        ${condHtml}
        ${optsHtml}
        <div class="pk-qtools">
          <a href="#" data-pkcp="${q.id}" title="复制白纸卷面图">复制图</a>
          <a href="#" data-pkfav="${q.id}" class="${favOn ? 'hot' : ''}">${favOn ? '★ 已收藏' : '☆ 收藏'}</a>
          <a href="#" data-pkone="${q.id}">单题练</a>
        </div>
        <div class="pk-ans-gate${isRevealed ? ' is-revealed' : ''}">
          <button type="button" class="pk-mask" data-pkrev="1" aria-expanded="${isRevealed ? 'true' : 'false'}">
            <span class="pk-mask-l">${isRevealed ? `参考答案 <b class="mono">${esc(q.ans || '-')}</b>` : '答案与解析已遮罩'}</span>
            <span class="pk-mask-r">${isRevealed ? '隐藏答案 ▴' : '点击显示 ▾'}</span>
          </button>
          <div class="pk-ans-panel"${isRevealed ? '' : ' hidden'}>
            ${focusLinksHtml(q)}
            <div class="sol">${solHtml}</div>
            ${renderLogicNotesHtml(subj, q.id)}
          </div>
        </div>`;
    };

    html(`<div class="pk-top">
      <a class="back" href="#/" id="pkBack">← 考点</a>
      <div class="pk-top-acts">
        <button type="button" class="pk-link" id="pkSeq">整卷练习</button>
        <button type="button" class="pk-link" id="pkPrint">打印</button>
      </div>
    </div>
    <div class="pk-title-bar">
      <div class="pk-title-l">
        <h1>${esc(p.name)}</h1>
        <span class="pk-cnt mono">${qs.length} 题</span>
      </div>
      <div class="pk-ctrls">
        ${markedSet.size ? `<button type="button" class="pk-pill" id="pkFltMarked">错题/收藏 ${markedSet.size}</button>` : ''}
        <button type="button" class="pk-pill" id="pkTogAll">全部展开</button>
        <button type="button" class="pk-pill" id="pkTogAns">显示答案</button>
      </div>
    </div>
    ${logicYearMapHtml(subj, p)}
    <section class="pk-sheet" id="pkList">
      ${qs.map((q, idx) => {
        const no = qNoOf(q, idx + 1);
        const c = S.cards[q.id];
        const prev = previewOf(q);
        const isMarked = markedSet.has(q.id) ? '1' : '0';
        const subLbl = q.sub || topicName(subj, q.t).split(' · ')[0];
        return `<details class="pk-q" id="pkq-${idx}" data-idx="${idx}" data-marked="${isMarked}">
          <summary class="pk-sum">
            <span class="pk-no-col mono"><i class="dot ${c ? (c.p === q.ans ? 'y' : c.kind === 'slip' ? 's' : 'n') : ''}"></i>${no}</span>
            <div class="pk-sum-main">
              <div class="pk-sum-prev">${prev}</div>
              <div class="pk-sum-meta">${q.grp ? '<span class="pk-grp-tag">材料题</span>' : ''}<span>${esc(subLbl)}</span></div>
            </div>
            <b class="pk-sum-ans mono" hidden>${esc(q.ans || '-')}</b>
            <span class="pk-chev" aria-hidden="true">›</span>
          </summary>
          <div class="pk-body"></div>
        </details>`;
      }).join('')}
    </section>
    <p class="ai-note">AI 生成，请谨慎核对</p>`);

    const applyRevealToDet = (det, show) => {
      if (!det || !det.dataset.loaded) return;
      const idx = +det.dataset.idx;
      const q = qs[idx];
      det.classList.toggle('is-ans-shown', show);
      const gate = det.querySelector('.pk-ans-gate');
      const panel = det.querySelector('.pk-ans-panel');
      const btn = det.querySelector('[data-pkrev]');
      if (gate) gate.classList.toggle('is-revealed', show);
      if (panel) {
        panel.hidden = !show;
        if (show) typeset(panel);
      }
      if (btn) {
        btn.setAttribute('aria-expanded', show ? 'true' : 'false');
        const l = btn.querySelector('.pk-mask-l'), r = btn.querySelector('.pk-mask-r');
        if (l) l.innerHTML = show ? `参考答案 <b class="mono">${esc((q && q.ans) || '-')}</b>` : '答案与解析已遮罩';
        if (r) r.textContent = show ? '隐藏答案 ▴' : '点击显示 ▾';
      }
    };

    const hydrateDetails = (det) => {
      if (!det || det.dataset.loaded) {
        if (det && det.dataset.loaded && globalReveal) applyRevealToDet(det, true);
        return;
      }
      const idx = +det.dataset.idx;
      const q = qs[idx];
      const body = det.querySelector('.pk-body');
      if (!q || !body) return;
      body.innerHTML = renderQBody(q, globalReveal);
      det.dataset.loaded = '1';
      det.classList.toggle('is-ans-shown', globalReveal);
      typeset(body);

      const revBtn = body.querySelector('[data-pkrev]');
      if (revBtn) revBtn.onclick = () => {
        const nowShow = !det.classList.contains('is-ans-shown');
        applyRevealToDet(det, nowShow);
      };
      const cpBtn = body.querySelector('[data-pkcp]');
      if (cpBtn) cpBtn.onclick = ev => {
        ev.preventDefault();
        copyQImage([q.id], cpBtn, subj);
      };
      const fb = body.querySelector('[data-pkfav]');
      if (fb) fb.onclick = ev => {
        ev.preventDefault();
        toggleFav(q.id, subj);
        const on = !!S.fav[q.id];
        fb.textContent = on ? '★ 已收藏' : '☆ 收藏';
        fb.classList.toggle('hot', on);
      };
      const ob = body.querySelector('[data-pkone]');
      if (ob) ob.onclick = ev => {
        ev.preventDefault();
        const ids = [];
        pushQ({ ids }, d, q);
        startSession({ mode: 'one', subj: subj, ids: ids, realOnly: 1, title: q.src });
      };
    };

    const allDets = Array.from(app.querySelectorAll('.pk-q'));
    allDets.forEach(det => {
      det.addEventListener('toggle', () => { if (det.open) hydrateDetails(det); });
    });

    const togAnsBtn = $('#pkTogAns');
    if (togAnsBtn) togAnsBtn.onclick = () => {
      globalReveal = !globalReveal;
      togAnsBtn.textContent = globalReveal ? '遮罩答案' : '显示答案';
      togAnsBtn.classList.toggle('on', globalReveal);
      allDets.forEach(det => {
        const sumAns = det.querySelector('.pk-sum-ans');
        if (sumAns) sumAns.hidden = !globalReveal;
        if (det.dataset.loaded) applyRevealToDet(det, globalReveal);
      });
    };

    const fltMarkedBtn = $('#pkFltMarked');
    if (fltMarkedBtn) fltMarkedBtn.onclick = () => {
      onlyMarked = !onlyMarked;
      fltMarkedBtn.classList.toggle('on', onlyMarked);
      allDets.forEach(det => { det.hidden = (onlyMarked && det.dataset.marked !== '1'); });
    };

    let allOpen = false;
    const togBtn = $('#pkTogAll');
    if (togBtn) togBtn.onclick = () => {
      allOpen = !allOpen;
      togBtn.classList.toggle('on', allOpen);
      allDets.forEach(det => {
        if (det.hidden) return;
        det.open = allOpen;
        if (allOpen) hydrateDetails(det);
      });
      togBtn.textContent = allOpen ? '全部收起' : '全部展开';
    };

    $('#pkBack').onclick = ev => {
      ev.preventDefault();
      location.replace(lastBrowseOrigin === '#/papers' ? '#/papers' : '#/');
    };
    $('#pkSeq').onclick = () => startSession({ mode: 'list', subj: subj, ids: p.ids.slice(), pid: pid, realOnly: 1, title: p.name });
    $('#pkPrint').onclick = ev => { ev.preventDefault(); printAsk(subj, p.ids, p.name, false); };
    typeset($('#pkList'), true);
    commitScroll(true);
    if (showStepsId) {
      const det = allDets[qs.findIndex(q => q.id === showStepsId)];
      if (!det) return;
      det.open = true;
      hydrateDetails(det);
      applyRevealToDet(det, true);
      const steps = det.querySelector('.focus-links');
      if (steps) steps.open = true;
      requestAnimationFrame(() => (steps || det).scrollIntoView({ block: 'start' }));
    }
  });
}

/* ───────────── 全文搜题 (#/search · 卡片化检索 + 快捷筛选 + 去重 + 分批 KaTeX) ───────────── */
const SEARCH_HOT_CHIPS = {
  math: ['2026', '2025', '十字交叉', '韦达定理', '古典概型', '均值不等式', '绝对值'],
  logic: ['2026', '2025', '假言连锁', '削弱质疑', '分组选派', '真假话', '搭桥']
};
function viewSearch() {
  const subj = S.subj;

  html(`<section class="slim bank-h">${subjSwitch('search')}</section>
  <div id="bankBody"><p class="dim sm">加载题库…</p></div>
  <p class="ai-note">AI 生成，请谨慎核对</p>`, { async: true });

  const box = $('#bankBody');
  loadData(subj).then(d => {
    if (!box.isConnected || S.subj !== subj) return;
    const bs = S.bankState = S.bankState || {};
    const curB = bs[subj] = Object.assign({ src: 'all', q: '', year: '0', topic: '', flag: '' }, bs[subj] || {});

    const years = Array.from(new Set(d.qs.map(q => q.y).filter(y => y >= 2010 && y <= 2027))).sort((a, b) => b - a);
    const ts = topicsOf(subj);

    box.innerHTML = `<div class="bk-sbox">
        <svg class="bk-sico" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.7"/><path d="M13.6 13.6L17.2 17.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
        <input id="bkQ" class="dlg-in bk-sin" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" aria-label="搜题干、解析、考点或题号" placeholder="搜题干、解析、考点或题号" value="${esc(curB.q || '')}">
        <button type="button" class="bk-clr" id="bkClr" aria-label="清空" ${curB.q ? '' : 'hidden'}>×</button>
      </div>
      <div class="bk-chips" id="bkChips">
        <div class="bk-sources" role="group" aria-label="题源">
          <button type="button" data-bsrc="all">全部</button>
          <button type="button" data-bsrc="real">真题</button>
          <button type="button" data-bsrc="mock">模拟</button>
        </div>
        <div class="bk-flags" role="group" aria-label="快捷筛选">
          <button type="button" data-bflg="wr">错题</button>
          <button type="button" data-bflg="fav">收藏</button>
          ${subj === 'math' ? '<button type="button" data-bflg="cond">条充</button>' : ''}
        </div>
        <div class="bk-scope">
        <select id="bkYear" class="bk-csel" aria-label="按年份筛选">
          <option value="0">全部年份</option>
          ${years.map(y => `<option value="${y}"${String(curB.year) === String(y) ? ' selected' : ''}>${y} 年</option>`).join('')}
        </select>
        <select id="bkTopic" class="bk-csel" aria-label="按考点筛选">
          <option value="">全部考点</option>
          ${ts.map(t => `<option value="${esc(t.id)}"${curB.topic === t.id ? ' selected' : ''}>${esc(t.name.split(' · ')[0])}</option>`).join('')}
        </select>
        <button type="button" id="bkReset" aria-label="重置筛选">重置</button>
        </div>
      </div>
      <div class="bk-sbar" id="bkSbar"></div>
      <div class="bk-cards" id="bkRes"></div>
      <div class="bk-more-wrap" id="bkMoreWrap"></div>`;

    const inp = $('#bkQ'), clrBtn = $('#bkClr');
    const barBox = $('#bkSbar'), resBox = $('#bkRes'), moreWrap = $('#bkMoreWrap');
    const yrSel = $('#bkYear'), tpSel = $('#bkTopic');

    const reset = $('#bkReset');

    // 预建「真题本体指纹集」，过滤「真题精炼」冗余副本
    if (!d._dedupSet) {
      const realFp = new Set();
      d.qs.forEach(q => {
        if (q.real && !/真题精炼/.test(q.src || '')) {
          const fp = compactStr(plainText(q.stem)).slice(0, 28);
          if (fp.length >= 10) realFp.add(fp);
        }
      });
      d._dedupSet = new Set();
      d.qs.forEach(q => {
        if (/真题精炼/.test(q.src || '')) {
          const fp = compactStr(plainText(q.stem)).slice(0, 28);
          if (fp.length >= 10 && realFp.has(fp)) d._dedupSet.add(q.id);
        }
      });
    }

    let pageLimit = 30, debTimer = null;
    const drawSearch = function (resetLimit) {
      if (!box.isConnected) return;
      if (resetLimit) pageLimit = 30;
      box.querySelectorAll('[data-bsrc], [data-bflg]').forEach(b => {
        const on = b.dataset.bsrc ? curB.src === b.dataset.bsrc : curB.flag === b.dataset.bflg;
        b.setAttribute('aria-pressed', String(on));
      });
      yrSel.classList.toggle('on', curB.year !== '0');
      tpSel.classList.toggle('on', !!curB.topic);
      reset.disabled = curB.src === 'all' && !curB.flag && curB.year === '0' && !curB.topic;
      curB.q = inp.value;
      if (clrBtn) clrBtn.hidden = !curB.q;
      save();

      const kwTrim = curB.q.trim();
      const pq = kwTrim ? parseSearchQuery(kwTrim) : { terms: [] };
      const favSet = curB.flag === 'fav' ? new Set(favIds(subj)) : null;
      const wrSet = curB.flag === 'wr' ? new Set(wrongIds(subj, [])) : null;
      const wantY = +curB.year || 0;
      const wantT = curB.topic || '';

      const passFilter = q => {
        if (d._dedupSet && d._dedupSet.has(q.id)) return false;
        if (curB.src === 'real' && !q.real) return false;
        if (curB.src === 'mock' && q.real) return false;
        if (wantY && q.y !== wantY) return false;
        if (wantT && q.t !== wantT) return false;
        if (curB.flag === 'cond' && q.kind !== 'cond') return false;
        if (favSet && !favSet.has(q.id)) return false;
        if (wrSet && !wrSet.has(q.id)) return false;
        return true;
      };

      let scoredHits, hits;
      if (kwTrim) {
        scoredHits = searchBank(subj, d, kwTrim).filter(x => passFilter(x.q));
        hits = scoredHits.map(x => x.q);
      } else {
        hits = d.qs.filter(passFilter)
          .sort((a, b) => (b.real ? 1 : 0) - (a.real ? 1 : 0) || (b.y || 0) - (a.y || 0) || qNoOf(a) - qNoOf(b));
        scoredHits = hits.map(q => ({ q, hitIn: '' }));
      }
      const undoneHits = hits.filter(q => !S.cards[q.id]);

      const isStrictReal = curB.src === 'real';
      const batchPool = undoneHits.length ? undoneHits : hits;
      const batchN = Math.min(20, batchPool.length);
      barBox.innerHTML = `<span>${kwTrim ? `命中 ${hits.length} 题` : `共 ${hits.length} 题`}${undoneHits.length < hits.length ? ` · 未做 ${undoneHits.length}` : ''}</span>
        ${hits.length ? `<span class="acts">
          <a href="#" id="bkGoHit" class="hot">${undoneHits.length ? '连刷' : '重做'} (${batchN})</a>
          <a href="#" id="bkPrHit">打印</a>
        </span>` : ''}`;

      const launchFromPool = (pool, startIdx, title) => {
        const ids = [];
        const end = Math.min(pool.length, startIdx + 20);
        for (let i = startIdx; i < end; i++) {
          if (ids.indexOf(pool[i].id) < 0) pushQ({ ids }, d, pool[i]);
        }
        startSession({ mode: 'list', subj: subj, ids: ids, realOnly: isStrictReal ? 1 : 0, title: title });
      };

      const goBtn = $('#bkGoHit'), prBtn = $('#bkPrHit');
      const scopeTag = [curB.src === 'real' ? '仅真题' : curB.src === 'mock' ? '模拟' : '', wantY ? wantY + '年' : '', kwTrim].filter(Boolean).join(' · ') || '搜题';
      if (goBtn) goBtn.onclick = ev => { ev.preventDefault(); launchFromPool(batchPool, 0, scopeTag); };
      if (prBtn) prBtn.onclick = ev => { ev.preventDefault(); printAsk(subj, hits.slice(0, 40).map(q => q.id), SUBJ[subj].name + ' · ' + scopeTag, false); };

      const showLim = pageLimit;
      const slice = scoredHits.slice(0, showLim);
      resBox.innerHTML = slice.length ? slice.map(function (it, idx) {
        const q = it.q, c = S.cards[q.id];
        const prevRaw = richPreviewHtml(q, 76, true);
        const prevHtml = kwTrim ? highlightPreviewHtml(prevRaw, pq.terms) : prevRaw;
        const hitTag = it.hitIn ? `<span class="bk-hit-tag">${esc(it.hitIn)}</span>` : '';
        const kindTag = q.kind === 'cond' ? '<span class="bk-kind-tag">条充</span>' : '';
        const subLbl = q.sub || topicName(subj, q.t).split(' · ')[0];
        return `<a href="#" class="bk-card" data-qidx="${idx}">
          <div class="bk-itop">
            <i class="dot ${c ? (c.p === q.ans ? 'y' : c.kind === 'slip' ? 's' : 'n') : ''}"></i>
            <span class="bk-src-t">${esc(q.src)}</span>
            ${kindTag}${hitTag}
            <span class="bk-sub-t">${esc(subLbl)}</span>
          </div>
          <div class="bk-iprev">${prevHtml}</div>
        </a>`;
      }).join('') : '<div class="bk-empty" id="bkEmptyRow">没有符合条件的题目，换个关键词或放宽筛选试试</div>';
      typesetChunked(resBox, '.bk-iprev', true);

      if (!slice.length && kwTrim && (subj === 'math' || subj === 'logic')) {
        const altSubj = subj === 'math' ? 'logic' : 'math';
        const showAlt = (ad) => {
          const altHits = searchBank(altSubj, ad, kwTrim);
          const er = $('#bkEmptyRow');
          if (!box.isConnected || !er || !altHits.length || inp.value.trim() !== kwTrim) return;
          er.innerHTML = `当前科目无命中 · <a href="#" class="hot" id="bkJumpAlt">在「${esc(SUBJ[altSubj].name)}」中找到 ${altHits.length} 题 →</a>`;
          const ja = $('#bkJumpAlt');
          if (ja) ja.onclick = ev => {
            ev.preventDefault();
            S.subj = altSubj;
            S.bankState = S.bankState || {};
            S.bankState[altSubj] = Object.assign({ src: 'all', year: '0', topic: '', flag: '' }, S.bankState[altSubj] || {}, { q: kwTrim });
            save();
            viewSearch();
          };
        };
        if (DATA[altSubj] && DATA[altSubj].byId) showAlt(DATA[altSubj]);
        else loadData(altSubj).then(showAlt).catch(() => {});
      }

      resBox.querySelectorAll('[data-qidx]').forEach(el => el.onclick = function (ev) {
        ev.preventDefault();
        launchFromPool(hits, +el.dataset.qidx, scopeTag);
      });

      const rem = hits.length - slice.length;
      moreWrap.innerHTML = rem > 0
        ? `<button type="button" class="ghost bk-more" id="bkMore">加载更多（剩余 ${rem} 题）</button>`
        : '';
      const mb = $('#bkMore');
      if (mb) mb.onclick = () => { pageLimit += 30; drawSearch(false); };
    };

    box.querySelectorAll('[data-bsrc]').forEach(b => b.onclick = () => {
      curB.src = b.dataset.bsrc;
      drawSearch(true);
    });
    box.querySelectorAll('[data-bflg]').forEach(b => b.onclick = () => {
      curB.flag = curB.flag === b.dataset.bflg ? '' : b.dataset.bflg;
      drawSearch(true);
    });
    reset.onclick = () => {
      curB.src = 'all';
      curB.flag = '';
      curB.year = yrSel.value = '0';
      curB.topic = tpSel.value = '';
      drawSearch(true);
    };
    if (yrSel) yrSel.onchange = () => { curB.year = yrSel.value; drawSearch(true); };
    if (tpSel) tpSel.onchange = () => { curB.topic = tpSel.value; drawSearch(true); };

    inp.oninput = () => { clearTimeout(debTimer); debTimer = setTimeout(() => drawSearch(true), 120); };
    inp.onkeydown = ev => { if (ev.key === 'Enter') { clearTimeout(debTimer); drawSearch(true); inp.blur(); } };
    if (clrBtn) clrBtn.onclick = () => { inp.value = ''; drawSearch(true); inp.focus(); };

    if (!d.__bundle) box.addEventListener('bankready', () => drawSearch(false), { once:true });
    drawSearch(true);
    commitScroll(true);
  }, () => showBankRetry(box));
}

function startPaper(subj, pid) {
  Promise.all([loadData(subj), subj === 'logic' ? new Promise(r => loadLogicNotes(r)) : Promise.resolve()])
    .then(([d]) => {
    const ps = d.allPapers || d.papers || [];
    const p = ps.find(x => x.id === pid);
    if (!p) { toast('未找到该套卷'); return; }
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

/* ───────────── 四科学习指挥舱与数据中心 (#/me) ───────────── */
function viewMe() {
  const meSubj = ['math', 'logic', 'e2'].includes(S.meSubj) ? S.meSubj : (S.subj === 'logic' ? 'logic' : 'math');
  const isE2 = meSubj === 'e2';
  const subj = isE2 ? S.subj : meSubj;

  const mathDone = Object.keys(S.cards).filter(id => S.cards[id].s === 'math').length;
  const mathWrongN = wrongIds('math', []).length;
  const logicDone = Object.keys(S.cards).filter(id => S.cards[id].s === 'logic').length;
  const logicWrongN = wrongIds('logic', []).length;
  const e2Sum = readE2Summary();
  const e2SeenN = e2Sum.doneQ;
  const e2WrongIds = e2Sum.wrongIds;
  const e2Vocab = load('e2.vocab.v1', []);
  const e2VocabN = e2Sum.vocabN;
  const e2TransN = e2Sum.transN;
  const wrData = load('gzb.wr.v1', {}) || {};
  const wrDoneN = Object.keys(wrData.read || {}).length;

  const wrong = isE2 ? [] : wrongIds(subj, []);
  const slows = isE2 ? [] : slowIds(subj);
  const slips = isE2 ? [] : slipIds(subj);
  const done = isE2 ? e2SeenN : Object.keys(S.cards).filter(id => S.cards[id].s === subj).length;
  const fav = isE2 ? [] : favIds(subj);
  const wTab = ['gap', 'slow', 'slip', 'fav'].indexOf(S.meTab) >= 0 ? S.meTab : 'gap';
  const activeList = wTab === 'gap' ? wrong : wTab === 'slow' ? slows : wTab === 'slip' ? slips : fav;
  const dsDiag = (!isE2 && subj === 'math') ? dsDiagnosis() : '';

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

  const subjCards = isE2 ? [] : Object.keys(S.cards).filter(id => S.cards[id].s === subj);
  const accHit = subjCards.filter(id => { const c = S.cards[id]; return c && (c.st > 0 || c.w === 0); }).length;
  const accPct = subjCards.length ? Math.round(accHit / subjCards.length * 100) + '%' : '—';

  const totalActivity = mathDone + logicDone + e2SeenN + wrDoneN;
  const needBk = totalActivity >= 10 && (!S.lastBackup || (now - S.lastBackup > 7 * DAY));
  const bkVal = S.lastBackup ? (needBk ? '建议备份 · ' + ago(S.lastBackup) : ago(S.lastBackup)) : (totalActivity >= 10 ? '建议首次备份' : '尚未备份');

  const curSty = document.documentElement.dataset.style;
  const curFnt = curPref('next.font', FONTS, 'sans');
  const curSiz = curPref('next.size', SIZES, 'md');

  const e2ReviewHtml = `
    <section class="stats-grid">
      <div><b>${e2SeenN}/720</b><span>已刷切片</span></div>
      <div><b class="${e2WrongIds.length ? 'hot' : ''}">${e2WrongIds.length}</b><span>英语错题</span></div>
      <div><b>${e2VocabN}</b><span>生词本</span></div>
      <div><b>${e2TransN}</b><span>精翻句数</span></div>
    </section>
    <div class="grp-h">
      <span>英语二复盘直达</span>
      <span><a href="#/e2/wrong" class="hot">错题本 →</a> · <a href="#/e2/vocab">生词闪卡 →</a></span>
    </div>
    <div class="grp" id="meQBox">
      ${e2WrongIds.length ? `<div class="wlist">${e2WrongIds.slice(0, 12).map(id => {
        const [y, n] = String(id).split(/[-|]/);
        return `<div class="wrow"><div class="wt" data-e2-open="${esc(id)}"><span class="dim">${esc(y)} 年真题 · 第 ${esc(n || '?')} 题</span><span>点击直接重做此错题</span></div><a href="#/e2/wrong/drill/${esc(id)}">重做</a></div>`;
      }).join('')}</div>` : `<div class="row-i off"><span>暂无英语二错题，去「英语二」刷切片保持手感</span></div>`}
      ${e2VocabN ? `<a href="#/e2/vocab" class="row-i chev"><span>最近收录生词：${esc(e2Vocab.slice(0, 4).map(v => v.word).join(' · '))}</span><span class="v">${e2VocabN} 词</span></a>` : ''}
    </div>
  `;

  const mlReviewHtml = `
    <section class="stats-grid">
      <div><b id="meRealProg">—</b><span>真题进度</span></div>
      <div><b>${done}</b><span>累计刷题</span></div>
      <div><b>${accPct}</b><span>掌握率</span></div>
      <div><b class="${wrong.length ? 'hot' : ''}">${wrong.length}</b><span>待攻克错题</span></div>
    </section>
    ${dsDiag ? `<div class="ds-diag">${esc(dsDiag)}</div>` : ''}
    <div class="grp-h">
      <span>错题与收藏</span>
      ${activeList.length ? `<span><a href="#" id="actDrill" class="hot">重做 ${Math.min(20, activeList.length)} 题</a> · <a href="#" id="actPrint">打印</a></span>` : ''}
    </div>
    <div class="seg bk-seg">
      <button class="${wTab === 'gap' ? 'on' : ''}" data-mt="gap">错题 (${wrong.length})</button>
      <button class="${wTab === 'slow' ? 'on' : ''}" data-mt="slow">超时 (${slows.length})</button>
      <button class="${wTab === 'slip' ? 'on' : ''}" data-mt="slip">手滑 (${slips.length})</button>
      <button class="${wTab === 'fav' ? 'on' : ''}" data-mt="fav">收藏 (${fav.length})</button>
    </div>
    <div class="grp" id="meQBox"><div class="row-i off"><span>加载题目详情…</span></div></div>
  `;

  html(`
  <div class="grp-h" style="margin-top:0"><span>全科总览</span><span class="mono">今日 ${S.days[dayKey()] || 0} 题</span></div>
  <section class="me-ov-grid">
    <a href="#/" class="me-ov-card" data-me-jump="math">
      <div class="me-ov-top"><b>数学</b><span class="mono">${mathDone} 题</span></div>
      <div class="me-ov-sub">${mathWrongN ? `待清错题 ${mathWrongN}` : '稳步推进'}</div>
    </a>
    <a href="#/" class="me-ov-card" data-me-jump="logic">
      <div class="me-ov-top"><b>逻辑</b><span class="mono">${logicDone} 题</span></div>
      <div class="me-ov-sub">${logicWrongN ? `待清错题 ${logicWrongN}` : '稳步推进'}</div>
    </a>
    <a href="#/e2/roam" class="me-ov-card" data-me-jump="e2">
      <div class="me-ov-top"><b>英语二</b><span class="mono">${e2SeenN}/720</span></div>
      <div class="me-ov-sub">${e2WrongIds.length ? `错题 ${e2WrongIds.length} · ` : ''}生词 ${e2VocabN}</div>
    </a>
    <a href="#/writing/roam/lz" class="me-ov-card" data-me-jump="wr">
      <div class="me-ov-top"><b>写作</b><span class="mono">${wrDoneN} 篇</span></div>
      <div class="me-ov-sub">论效 · 论说小练</div>
    </a>
  </section>

  <section class="days-card">
    <div class="days-head"><span>近 14 天刷题节奏</span><span class="mono">累计 ${sum14} 题 · 今日 ${S.days[dayKey()] || 0} 题</span></div>
    <div class="days">${dayBars.join('')}</div>
  </section>

  <div class="grp-h"><span>分科复盘</span></div>
  <div class="seg bk-seg" style="margin-bottom:12px">
    <button type="button" class="${meSubj === 'math' ? 'on' : ''}" data-me-subj="math">数学</button>
    <button type="button" class="${meSubj === 'logic' ? 'on' : ''}" data-me-subj="logic">逻辑</button>
    <button type="button" class="${meSubj === 'e2' ? 'on' : ''}" data-me-subj="e2">英语二</button>
  </div>
  ${isE2 ? e2ReviewHtml : mlReviewHtml}

  <div class="grp-h"><span>显示偏好</span></div>
  <div class="grp">
    <div class="me-pref-row">
      <span>界面风格</span>
      <div class="me-pseg">
        <button type="button" class="${curSty === 'swiss' ? 'on' : ''}" data-set-style="swiss">瑞士</button>
        <button type="button" class="${curSty === 'forest' ? 'on' : ''}" data-set-style="forest">松林</button>
        <button type="button" class="${curSty === 'ink' ? 'on' : ''}" data-set-style="ink">宣纸</button>
      </div>
    </div>
    <div class="me-pref-row">
      <span>题面字体</span>
      <div class="me-pseg">
        <button type="button" class="${curFnt === 'sans' ? 'on' : ''}" data-set-font="sans">无衬线</button>
        <button type="button" class="${curFnt === 'serif' ? 'on' : ''}" data-set-font="serif">衬线</button>
      </div>
    </div>
    <div class="me-pref-row">
      <span>阅读字号</span>
      <div class="me-pseg">
        <button type="button" class="${curSiz === 'sm' ? 'on' : ''}" data-set-size="sm">紧凑</button>
        <button type="button" class="${curSiz === 'md' ? 'on' : ''}" data-set-size="md">标准</button>
        <button type="button" class="${curSiz === 'lg' ? 'on' : ''}" data-set-size="lg">舒朗</button>
      </div>
    </div>
  </div>

  <div class="grp-h"><span>iPhone / Mac 跨端备份</span><span class="${needBk ? 'hot' : 'dim'}">${esc(bkVal)}</span></div>
  <div class="me-sync-bar">
    <div class="me-sync-tip">含数学、逻辑、英语二（切片/错题/生词/翻译/作文草稿）及写作全部记录</div>
    <div class="me-sync-acts">
      <button type="button" class="go sm" id="ex">导出备份 (.json)</button>
      <button type="button" class="me-sec-btn" id="im">从文件恢复</button>
    </div>
  </div>

  <details class="me-maint">
    <summary><span>快照与存储维护</span><span class="mono">约 ${storageKB()} KB</span></summary>
    <div class="me-maint-body">
      <div class="grp">${row('cleanBk', '清理旧快照与冗余缓存', '保留最新 2 份', 'chev')}</div>
      <div class="grp-h"><span>本机自动快照</span></div>
      <div class="grp" id="snaps"><div class="row-i off"><span>读取中…</span></div></div>
      <div class="grp danger-g">${row('rs', '清空全部记录', '', 'danger')}</div>
    </div>
  </details>
  <p class="ai-note">AI 生成，请谨慎核对</p>`, { async: true });

  app.querySelectorAll('a.row-i[href="#"]').forEach(a => a.addEventListener('click', ev => ev.preventDefault()));
  app.querySelectorAll('[data-me-jump]').forEach(a => a.onclick = ev => {
    const k = a.dataset.meJump;
    if (k === 'math' || k === 'logic') {
      ev.preventDefault();
      S.subj = k; S.homeTab = ''; save();
      location.replace('#/');
    } else if (k === 'e2') {
      S.homeTab = 'e2'; save();
    } else if (k === 'wr') {
      S.homeTab = 'wr'; save();
    }
  });
  app.querySelectorAll('[data-me-subj]').forEach(b => b.onclick = () => {
    S.meSubj = b.dataset.meSubj;
    if (S.meSubj === 'math' || S.meSubj === 'logic') S.subj = S.meSubj;
    save(); viewMe();
  });
  app.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => {
    S.meTab = b.dataset.mt;
    curScrollKey = routeScrollKey(location.hash);
    delete SCROLL_POS[curScrollKey];
    pendingScrollY = null;
    save(); viewMe();
  });
  app.querySelectorAll('[data-set-style]').forEach(b => b.onclick = () => {
    clearTimeout(styleTimer);
    styleClicks = 0;
    setDragonMode(false);
    const v = b.dataset.setStyle;
    try { localStorage.setItem('next.style', v); } catch (e) {}
    applyStyle(v);
    b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  });
  app.querySelectorAll('[data-set-font]').forEach(b => b.onclick = () => {
    const v = b.dataset.setFont;
    try { localStorage.setItem('next.font', v); } catch (e) {}
    applyFont(v);
    b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  });
  app.querySelectorAll('[data-set-size]').forEach(b => b.onclick = () => {
    const v = b.dataset.setSize;
    try { localStorage.setItem('next.size', v); } catch (e) {}
    applySize(v);
    b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  });

  if (isE2) {
    app.querySelectorAll('[data-e2-open]').forEach(el => el.onclick = () => {
      location.hash = '#/e2/wrong/drill/' + encodeURIComponent(el.dataset.e2Open);
    });
    commitScroll(true);
  } else {
    const ad = $('#actDrill'), ap = $('#actPrint');
    if (ad) ad.onclick = ev => {
      ev.preventDefault();
      Promise.all([loadData(subj), subj === 'logic' ? new Promise(r => loadLogicNotes(r)) : Promise.resolve()])
      .then(([d]) => {
        if (wTab === 'gap') {
          const ids = [];
          activeList.slice(0, 20).forEach(wid => { if (d.byId[wid] && ids.indexOf(wid) < 0) pushQ({ ids }, d, d.byId[wid]); });
          startSession({ mode: 'redo', subj: subj, title: '错题重做', ids: ids });
        } else if (wTab === 'slow') {
          startSession({ mode: 'speed', subj: subj, title: '超时提速', ids: activeList.slice(0, 20) });
        } else {
          startSession({ mode: 'list', subj: subj, title: wTab === 'slip' ? '手滑复查' : '收藏重刷', ids: activeList.slice(0, 20) });
        }
      });
    };
    if (ap) ap.onclick = ev => {
      ev.preventDefault();
      const label = wTab === 'gap' ? '错题本' : wTab === 'slow' ? '超时提速' : wTab === 'slip' ? '手滑复查' : '收藏';
      loadData(subj).then(() => printAsk(subj, activeList.slice(0, 50), SUBJ[subj].name + label, false));
    };

    Promise.all([loadData(subj), subj === 'logic' ? new Promise(r => loadLogicNotes(r)) : Promise.resolve()])
      .then(([d]) => {
      const rpEl = $('#meRealProg');
      if (rpEl) {
        const reals = d.qs.filter(q => q.real);
        const rDone = reals.filter(q => S.cards[q.id]).length;
        rpEl.textContent = `${rDone}/${reals.length}`;
      }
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
      commitScroll(true);
    });
  }

  $('#ex').onclick = exportBackup;
  $('#im').onclick = importBackup;
  $('#cleanBk').onclick = manualCleanup;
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
const kvKeys = () => kvDo('readonly', st => st.getAllKeys ? st.getAllKeys() : null);

function storageKB() {
  let bytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i), v = localStorage.getItem(k) || '';
      bytes += (k.length + v.length) * 2;
    }
  } catch (e) {}
  return Math.max(1, Math.round(bytes / 1024));
}
function pruneState() {
  if (!S) return 0;
  let removed = 0;
  const now = Date.now();
  // 1. 清理 365 天前的打卡日志
  if (S.days) {
    Object.keys(S.days).forEach(k => {
      const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(k);
      if (m && now - new Date(+m[1], +m[2] - 1, +m[3]).getTime() > 365 * DAY) { delete S.days[k]; removed++; }
    });
  }
  // 2. 限制临时历史队列长度，防止无限膨胀
  if (Array.isArray(S.dsErr) && S.dsErr.length > 30) { removed += S.dsErr.length - 30; S.dsErr = S.dsErr.slice(-30); }
  if (S.recentShown) {
    Object.keys(S.recentShown).forEach(k => {
      if (Array.isArray(S.recentShown[k]) && S.recentShown[k].length > 60) {
        removed += S.recentShown[k].length - 60;
        S.recentShown[k] = S.recentShown[k].slice(-60);
      }
    });
  }
  if (S.pend) {
    Object.keys(S.pend).forEach(k => {
      const arr = S.pend[k];
      if (!Array.isArray(arr)) return;
      const keep = arr.filter(x => x && (!x.at || now - x.at < 30 * DAY)).slice(-30);
      removed += arr.length - keep.length;
      S.pend[k] = keep;
    });
  }
  if (S.cards) {
    Object.keys(S.cards).forEach(id => {
      const c = S.cards[id];
      if (!c || !c.s || !c.t) { delete S.cards[id]; removed++; }
    });
  }
  if (removed > 0) save();
  return removed;
}
async function pruneSnaps(maxDays, maxKeep) {
  if (!window.indexedDB) return 0;
  const cut = Date.now() - (maxDays || 14) * DAY;
  const keepN = maxKeep || 7;
  let delCnt = 0;
  try {
    const allKeys = (await kvKeys()) || [];
    const snapKeys = allKeys.filter(k => typeof k === 'string' && k.indexOf('snap:') === 0);
    const entries = (await Promise.all(snapKeys.map(k => kvGet(k).then(v => ({ k, name: k.slice(5), at: (v && v.at) || 0 })))));
    entries.sort((a, b) => b.at - a.at);
    const keepList = [];
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      if (i < keepN && (i === 0 || e.at >= cut)) keepList.push(e.name);
      else { await kvDel(e.k); delCnt++; }
    }
    await kvSet('snaps', keepList);
  } catch (e) {}
  return delCnt;
}
async function manualCleanup(ev) {
  if (ev) ev.preventDefault();
  const ok = await ask('清理 3 天前的旧快照（保留最新 2 份）及过期临时队列？\n所有做题进度、错题本、英语二与写作记录均 100% 保留。', { ok: '立即清理' });
  if (!ok) return;
  const rState = pruneState();
  const rSnaps = await pruneSnaps(3, 2);
  toast(`清理完成：移除了 ${rSnaps} 份旧快照与 ${rState} 条过期缓存（当前 ${storageKB()} KB）`);
  if (location.hash === '#/me') viewMe();
}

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
const E2_BK_KEYS = ['e2.myans', 'e2.vocab.v1', 'e2.manual', 'e2.lastYear', 'e2.yearIdx.v1', 'e2.notes.v1', 'e2.wr2.practice.v1', 'e2.wr2.grade.v1', 'e2.wr2.drill.v1', 'e2.wrong.v1', 'e2.slice.v1', 'e2.trans.v1', 'e2.trans.lastId', 'e2.trans.notes.v1', 'e2.wr.real.v1', 'e2.wr2.drafts', 'av.wr.chk.lz.v1', 'av.wr.chk.ls.v1'];
function packE2() {
  const out = {};
  let has = false;
  E2_BK_KEYS.forEach(k => {
    try {
      const v = localStorage.getItem(k);
      if (v != null && v !== '') { out[k] = v; has = true; }
    } catch (e) {}
  });
  return has ? out : null;
}
function unpackE2(obj) {
  if (!obj || typeof obj !== 'object') return;
  E2_BK_KEYS.forEach(k => {
    if (obj[k] != null) {
      try { localStorage.setItem(k, typeof obj[k] === 'string' ? obj[k] : JSON.stringify(obj[k])); } catch (e) {}
    }
  });
}
async function exportBackup(ev) {
  if (ev) ev.preventDefault();
  pruneState();
  const name = bkName(), json = JSON.stringify({ app: 'ultimate', at: new Date().toISOString(), S: S, OR: load('ult.or.v1', null), WR: load('gzb.wr.v1', null), E2: packE2(), PR: load('ult.predict.v1', null) });
  const done = msg => { S.lastBackup = Date.now(); save(); if (msg) toast(msg); if (location.hash === '#/me') viewMe(); };
  try {
    if (window.showDirectoryPicker) {
      const dir = await bkFolder(true);
      const w = await (await dir.getFileHandle(name, { create: true })).createWritable();
      await w.write(json); await w.close();
      // 目录内自动清理：只保留最新 10 份 Ultimate备份_*.json
      try {
        const files = [];
        for await (const [fn, fh] of dir.entries()) if (fh.kind === 'file' && /^Ultimate备份_.*\.json$/.test(fn)) files.push(fn);
        files.sort().reverse();
        for (const old of files.slice(10)) await dir.removeEntry(old);
      } catch (e) {}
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
  S.recentShown = S.recentShown || {};
  S.exDone = S.exDone || {};
  S.subStats = S.subStats || {};
  S.extreme = false;
  S.quick30 = false;
  if (S.realOnly === undefined) S.realOnly = true;
  if (typeof document !== 'undefined') document.documentElement.dataset.extreme = '';
  S.target = Object.assign({ math: SUBJ.math.tgt, logic: SUBJ.logic.tgt, gk: SUBJ.gk.tgt }, S.target);
  sanitizeActiveState();
  if (!data.elo) { S.elo = null; migrateElo(); }
  save(); route();
}
function applyBackup(text, name) {
  let d;
  try { d = JSON.parse(text); } catch (e) { toast('不是有效的备份文件'); return; }
  if (d.app !== 'ultimate' || !d.S) { toast('不是本站兼容的备份文件'); return; }
  const n = Object.keys(d.S.cards || {}).length;
  const e2Note = d.E2 ? '（含英语二真题与生词本）' : '';
  ask('用「' + name + '」恢复?\n备份时间 ' + new Date(d.at).toLocaleString('zh-CN') + '，共做过 ' + n + ' 题' + e2Note + '。\n当前记录将被覆盖。', { ok: '恢复' })
    .then(y => { if (y) { if (d.OR) store('ult.or.v1', d.OR); if (d.WR) store('gzb.wr.v1', d.WR); if (d.E2) unpackE2(d.E2); if (d.PR) store('ult.predict.v1', d.PR); restoreS(d.S); toast('已成功恢复记录'); } });
}
async function autoSnap() {
  pruneState();
  const e2Pack = packE2();
  if (!window.indexedDB || (!Object.keys(S.cards).length && !e2Pack)) return;
  try {
    const k = dayKey();
    await kvSet('snap:' + k, { at: Date.now(), n: Object.keys(S.cards).length, S: JSON.parse(JSON.stringify(Object.assign({}, S, { cur: null }))), E2: e2Pack });
    await pruneSnaps(14, 7);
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
    if (x && await ask('恢复到 ' + new Date(x.at).toLocaleString('zh-CN') + ' 的记录(做过 ' + x.n + ' 题)?', { ok: '恢复' })) { if (x.E2) unpackE2(x.E2); restoreS(x.S); toast('已恢复'); }
  });
}

/* ───────────── A4 所见即所得分页打印 ───────────── */
const PAGE = { h: 1123, py: 60, px: 57, foot: 26 };
function printAsk(subj, ids, title, pickCount) {
  Promise.all([loadData(subj), subj === 'logic' ? new Promise(r => loadLogicNotes(r)) : Promise.resolve()])
    .then(([d]) => {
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

/* ───────────── 速通 · 数据驱动高频母题精拆 + 同型 3 题验收 ───────────── */
/* ───────────── 原生考研英语二引擎入口 (#/e2…) ───────────── */
function viewE2(h) {
  if (!h || h.length < 2 || !h[1]) { goE2Home(); return; }
  loadE2Slice(() => {
    if (location.hash.indexOf('#/e2') === 0 && window.renderE2Slice) window.renderE2Slice(location.hash);
  });
}

function syncNav(r) {
  const nav = $('#nav');
  if (!nav) return;
  const links = [['#/', '考点'], ['#/search', '搜题'], ['#/me', '我的']];
  const activeHref = (r === 'search' || r === 'bank') ? '#/search'
    : (r === 'wrongs' || r === 'me') ? '#/me'
    : '#/';
  nav.innerHTML = links.map(([href, lbl]) =>
    `<a href="${href}" class="${href === activeHref ? 'on' : ''}"${href === activeHref ? ' aria-current="page"' : ''}>${lbl}</a>`).join('');
}

/* ───────────── 顶栏内置高精度搜题（无空输入推荐 · 多字段加权 + 同义词 + 跨科兜底 + 键盘导航） ───────────── */
const SEARCH_SYNONYMS = {
  '条充': ['条充', '条件充分性'],
  '条件充分性': ['条件充分性', '条充'],
  '经综': ['经济类', '经综'],
  '经济类': ['经济类', '经综'],
  '排组': ['排列组合', '排列', '组合'],
  '平几': ['平面几何', '三角形', '圆', '四边形'],
  '解几': ['解析几何', '直线', '抛物线', '圆'],
  '立几': ['立体几何', '正方体', '球', '圆柱', '长方体'],
  '韦达': ['韦达', '韦达定理'],
  '逆否': ['逆否', '逆否命题'],
  '削弱': ['削弱', '质疑'],
  '质疑': ['质疑', '削弱'],
  '支持': ['支持', '加强'],
  '加强': ['加强', '支持'],
  '容斥': ['容斥', '集合'],
  '浓度': ['浓度', '溶液', '酒精', '盐水'],
  '均值': ['均值', '均值不等式', '基本不等式'],
  '行程': ['行程', '相遇', '追及', '车速']
};
function compactStr(s) {
  const norm = { '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9' };
  return String(s || '').toLowerCase()
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g, c => norm[c] || c)
    .replace(/[\s^_{}$\\，,。；;：:（）()【】\[\]“”"'、·]+/g, '');
}
function ensureSearchIdx(d, subj) {
  if (d._searchIdx) return d._searchIdx;
  const idx = d._searchIdx = {};
  d.qs.forEach(q => {
    const no = qNoOf(q, 0);
    const y = q.y || 0;
    const kindLbl = q.kind === 'cond' ? '条充 条件充分性判断' : '问题求解';
    const typeLbl = q.real ? '真题' : (/预测/.test(q.src || '') ? '预测 模拟' : '模拟');
    const src = `${q.src || ''} ${y ? `${y} ${String(y).slice(-2)}年 ${y}-${no} ${y}年${no}题` : ''} ${no ? `第${no}题` : ''} ${q.id || ''}`.toLowerCase();
    const meta = `${topicName(subj, q.t)} ${q.sub || ''} ${q.tag || ''} ${kindLbl} ${typeLbl}`.toLowerCase();
    const stemRaw = `${cleanPreview(q)} ${plainText(q.stem)} ${plainText(q.c1)} ${plainText(q.c2)} ${plainText((q.opts || []).join(' '))}`.toLowerCase();
    const plusTxt = q.plus
      ? (q.plus.pattern
        ? `${q.plus.pattern} ${plainText((q.plus.sym || []).join(' '))} ${plainText((q.plus.point || []).join(' '))} ${plainText(q.plus.intuition)} ${plainText(q.plus.trap)}`
        : `${q.plus.tag || ''} ${plainText(q.plus.blindspot)} ${plainText(q.plus.breakthrough)} ${plainText(q.plus.model)}`)
      : '';
    const fast = `${plusTxt} ${plainText(q.tracks && q.tracks.fast)} ${plainText(q.ironRule)}`.toLowerCase();
    const blasts = q.blasts ? Object.values(q.blasts).map(plainText).join(' ') : '';
    const sol = `${plainText(q.sol)} ${blasts}`.toLowerCase();
    idx[q.id] = { y, no, src, meta, stem: stemRaw, stemC: compactStr(stemRaw), fast, sol };
  });
  return idx;
}
function parseSearchQuery(raw) {
  const s = String(raw || '').trim().toLowerCase();
  let wantYear = 0, wantNo = 0;
  const ym = s.match(/(?:^|\D)(20[0-2]\d)(?:\D|$)/) || s.match(/(?:^|\s)([12]\d)年/);
  if (ym) wantYear = ym[1].length === 2 ? +(20 + ym[1]) : +ym[1];
  const nm = s.match(/第\s*(\d{1,2})\s*题/) || s.match(/(?:20[0-2]\d|[12]\d年)\s*[-_/.\s]\s*(\d{1,2})(?:\D|$)/);
  if (nm) wantNo = +nm[1];
  const kws = normSearchKw(s);
  const terms = kws.map(k => {
    const alts = SEARCH_SYNONYMS[k] || [k];
    return { raw: k, alts, compact: compactStr(k) };
  });
  return { wantYear, wantNo, terms };
}
function searchBank(subj, d, rawQuery) {
  const idx = ensureSearchIdx(d, subj);
  const pq = parseSearchQuery(rawQuery);
  if (!pq.terms.length) return [];
  const scored = [];
  for (let i = 0; i < d.qs.length; i++) {
    const q = d.qs[i];
    const row = idx[q.id];
    if (!row) continue;
    let score = 0, matchedAll = true, hitIn = '';
    const exactYN = pq.wantYear && pq.wantNo && row.y === pq.wantYear && row.no === pq.wantNo;
    if (exactYN) { score += 120; hitIn = '题号直达'; }
    for (let j = 0; j < pq.terms.length; j++) {
      const tm = pq.terms[j];
      // 若该词就是已精确命中的年份或题号，直接视为通过
      if (exactYN && (tm.raw === String(pq.wantYear) || tm.raw === String(pq.wantNo))) continue;
      let best = 0, where = '';
      for (let a = 0; a < tm.alts.length; a++) {
        const kw = tm.alts[a];
        if (row.meta.indexOf(kw) >= 0) { if (30 > best) { best = 30; where = '母型'; } }
        else if (row.src.indexOf(kw) >= 0) { if (25 > best) { best = 25; where = '来源'; } }
        else if (row.stem.indexOf(kw) >= 0 || (tm.compact.length >= 2 && row.stemC.indexOf(tm.compact) >= 0)) {
          if (20 > best) { best = 20; where = ''; }
        } else if (row.fast.indexOf(kw) >= 0) { if (12 > best) { best = 12; where = '秒杀命中'; } }
        else if (row.sol.indexOf(kw) >= 0) { if (6 > best) { best = 6; where = '解析命中'; } }
      }
      if (!best) { matchedAll = false; break; }
      score += best;
      if (!hitIn && (where === '秒杀命中' || where === '解析命中')) hitIn = where;
    }
    if (!matchedAll) continue;
    if (pq.wantYear && row.y === pq.wantYear) score += 18;
    if (pq.wantNo && row.no === pq.wantNo) score += 16;
    if (q.real) score += 3;
    scored.push({ q, subj, score, hitIn });
  }
  scored.sort((a, b) => b.score - a.score || (b.q.y || 0) - (a.q.y || 0) || qNoOf(a.q) - qNoOf(b.q));
  return scored;
}

async function openFieldbook() {
  if ($('#bookRoot')) { window.Fieldbook?.home(); return; }
  document.body.classList.remove('playing', 'reading', 'e2mode', 'in-e2');
  document.body.classList.add('has-fieldbook');
  const root = el('main', '', '正在整理题型…');
  root.id = 'bookRoot';
  app.after(root);
  const v = '?v=' + window.UFILES.b;
  try {
    await Promise.all([
      ensureStyleSheet('fieldbook.css'),
      window.AV_FIELD_NOTES || scriptInject('fieldbook-data.js' + v),
      window.Fieldbook || scriptInject('fieldbook.js' + v)
    ]);
    if (root.isConnected && dragonMode) window.Fieldbook.mount(root);
  } catch (e) {
    root.innerHTML = '<button class="ghost">加载失败，点此重试</button>';
    root.firstChild.onclick = () => { root.remove(); openFieldbook(); };
  }
}
$('.top .logo').addEventListener('click', e => {
  if (dragonMode) { e.preventDefault(); window.Fieldbook?.home(); }
});
function route() {
  clearAutoNext();
  clearInterval(tick);
  document.title = 'avanger';
  if (dragonMode) { openFieldbook(); return; }
  const hFull = location.hash || '#/';
  if (/^#\/spark(?:[/?]|$)/.test(hFull)) { location.replace('#/'); return; }
  if (prevHash && prevHash !== hFull) {
    if (window.scrollY > 0) saveCurScroll();
    const d0 = routeDepth(prevHash), d1 = routeDepth(hFull), nxKey = routeScrollKey(hFull);
    if (d1 > d0) {
      delete SCROLL_POS[nxKey];
      pendingScrollY = null;
    } else if (d1 < d0 && (SCROLL_POS[nxKey] || 0) > 0) {
      pendingScrollY = SCROLL_POS[nxKey];
    } else if (prevHash.split('?')[0] === hFull.split('?')[0] && (SCROLL_POS[nxKey] || 0) > 0) {
      pendingScrollY = SCROLL_POS[nxKey];
    } else {
      pendingScrollY = null;
    }
    if (d0 >= 1 && d1 < d0) delete SCROLL_POS[routeScrollKey(prevHash)];
  }
  const h = location.hash.replace(/^#\/?/, '').split('/');
  const r = h[0] || 'home';
  if (r === 's' || !prevHash || prevHash === hFull) {
    navAnimDir = '';
  } else {
    const d0 = routeDepth(prevHash), d1 = routeDepth(hFull);
    navAnimDir = d1 > d0 ? 'nav-fwd' : d1 < d0 ? 'nav-back' : 'nav-tab';
  }
  if (!prevHash.startsWith('#/e2') && hFull.startsWith('#/e2')) {
    window.__e2Origin = (prevHash === '#/me' ? '#/me' : '#/');
    try { sessionStorage.setItem('av.navOrigin', window.__e2Origin); } catch {}
  }
  if (hFull === '#/' || hFull === '#/papers' || hFull === '#/search') lastBrowseOrigin = hFull;
  prevHash = hFull;
  curScrollKey = routeScrollKey(hFull);
  syncNav(r, h);
  if (r !== 's' && S.cur && S.cur.qt && !S.cur.away) { S.cur.away = Date.now(); save(); }
  syncThemeColor();
  document.body.classList.toggle('playing', r === 's');
  document.body.classList.toggle('reading', /^#\/writing\/./.test(location.hash));
  document.body.classList.toggle('e2mode', false);
  document.body.classList.toggle('in-e2', r === 'e2');
  if (r === 'e2' && OFFLINE_MODS.e2) { location.replace('#/'); return; }
  if ((r === 'learn' || r === 'or') && OFFLINE_MODS.or) { location.replace('#/'); return; }
  if ((r === 't' || r === 'paper') && OFFLINE_MODS[h[1]]) { location.replace('#/'); return; }
  if (r === 't') viewTopic(h[1], h[2]);
  else if (r === 'paper') viewPaperLookup(h[1], h[2], h[4] === 'steps' ? h[3] : '');
  else if (r === 'papers') viewPapers();
  else if (r === 'search' || r === 'bank') viewSearch();
  else if (r === 'me' || r === 'wrongs') viewMe();
  else if (r === 's') viewSession();
  else if (r === 'sum') viewSum();
  else if (r === 'e2') viewE2(h);
  else if (r === 'learn' || r === 'or') loadOR(() => { if (location.hash.indexOf('#/or') === 0 || location.hash.indexOf('#/learn') === 0) window.renderOR(h); });
  else if (r === 'writing') {
    if (h.length < 2 || !h[1]) { S.homeTab = 'wr'; save(); location.replace('#/'); return; }
    loadWriting(() => { if (location.hash.indexOf('#/writing/') === 0) window.renderWriting(); });
  }
  else viewHome();
}

document.addEventListener('click', function (ev) {
  const mt = ev.target.closest('[data-mt-pick]');
  if (mt) {
    const box = mt.closest('.sol-mt-body');
    if (box) {
      const ans = box.dataset.mtAns, pick = mt.dataset.mtPick;
      box.querySelectorAll('[data-mt-pick]').forEach(btn => {
        btn.disabled = true;
        if (btn.dataset.mtPick === ans) btn.classList.add('is-ok');
        else if (btn.dataset.mtPick === pick) btn.classList.add('is-bad');
      });
      const exp = box.querySelector('.sol-mt-exp');
      if (exp) exp.hidden = false;
      typeset(box);
    }
    return;
  }
  const ln = ev.target.closest('[data-lnzoom]');
  if (ln) { ev.preventDefault(); openNoteLightbox(ln.dataset.lnzoom); return; }
  const lnk = ev.target.closest('a[href]');
  if (lnk && (lnk.getAttribute('href') || '').startsWith('#')) saveCurScroll();
  const b = ev.target.closest('[data-subj]');
  if (!b) return;
  if (OFFLINE_MODS[b.dataset.subj]) return;
  pendingScrollY = null;
  if (b.dataset.subj === 'or' || b.dataset.subj === 'wr' || b.dataset.subj === 'e2') S.homeTab = b.dataset.subj;
  else { S.subj = b.dataset.subj; S.homeTab = ''; }
  curScrollKey = routeScrollKey(location.hash);
  delete SCROLL_POS[curScrollKey];
  save(); route();
});
document.addEventListener('keydown', function (ev) {
  if (ev.target.closest('.focus-links') || !document.body.classList.contains('playing') || ev.metaKey || ev.ctrlKey || /INPUT|SELECT/.test(ev.target.tagName)) return;
  const k = ev.key.toUpperCase();
  const idx = LET.indexOf(k) >= 0 ? LET.indexOf(k) : '12345'.indexOf(k);
  if (idx >= 0) { const b = app.querySelectorAll('.opt')[idx]; if (b && !b.disabled) b.click(); }
  else if (ev.key === 'Enter' || ev.key === 'ArrowRight') { const n = $('#next, #roamNextBtn, #roamSwapFoot'); if (n && !n.disabled) n.click(); }
  else if (k === 'X') { const a = app.querySelector('[data-cpimg]'); if (a) a.click(); }
  else if (ev.key === 'ArrowLeft') { const p = $('#prev, #roamPrevBtn'); if (p && !p.disabled) p.click(); }
});

let sw = null;
app.addEventListener('touchstart', function (e) {
  if (!document.body.classList.contains('playing') || e.touches.length > 1 || window.matchMedia('(orientation: landscape) and (min-width: 700px)').matches) { sw = null; return; }
  const t = e.touches[0];
  sw = t.clientX < 24 || e.target.closest('.katex-display, table, .opt, .focus-links') ? null : { x: t.clientX, y: t.clientY, t: Date.now() };
}, { passive: true });
app.addEventListener('touchend', function (e) {
  if (!sw) return;
  const t = e.changedTouches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y, quick = Date.now() - sw.t < 600;
  sw = null;
  if (!quick || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
  const b = dx < 0 ? $('#next, #roamNextBtn, #roamSwapFoot') : $('#prev, #roamPrevBtn');
  if (b && !b.disabled) b.click();
}, { passive: true });

let navCount = 0;
window.addEventListener('hashchange', () => { navCount++; layerMark = false; while (LAYERS.length) LAYERS[0].close(true); route(); });
document.addEventListener('visibilitychange', () => {
  if (!S.cur || S.cur.done || location.hash !== '#/s') return;
  if (document.hidden) {
    if (S.cur.qt && !S.cur.away) { S.cur.away = Date.now(); save(); }
  } else if (S.cur.away) {
    if (S.cur.qt) S.cur.qt += Date.now() - S.cur.away;
    S.cur.away = 0;
    save();
  }
});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
setTimeout(autoSnap, 1500);
document.addEventListener('av:bundle', event => {
  if (dragonMode) return;
  const subj = event.detail.subj;
  if (location.hash === '#/s') {
    if (S.cur?.subj === subj && $('.q .verdict')) viewSession();
  } else if (location.hash.startsWith('#/paper/' + subj + '/')) {
    if ($('#pkList')) route();
  } else if (S.subj === subj) {
    const target = $('#tpPredict, #bankBody');
    if (target) target.dispatchEvent(new Event('bankready'));
  }
});
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', route); else route();

(function () {
  const isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  if (isStandalone) document.documentElement.classList.add('is-standalone');

  // iOS Standalone 主屏 App 左边缘右滑返回手势
  let edgeSw = null;
  document.addEventListener('touchstart', function (e) {
    if (!isStandalone || e.touches.length !== 1) { edgeSw = null; return; }
    const h = location.hash || '#/';
    if (dragonMode ? !$('#bookRoot [data-do="home"], #bookRoot [data-do="lesson"][data-v="back"]') : (h === '#/' || h === '#' || h === '')) {
      edgeSw = null; return;
    }
    const t = e.touches[0];
    if (t.clientX <= 26 && !e.target.closest('input, textarea, select, .bk-chips, .katex-display, table, .sp-rail, .e2s-sec-tabs, .e2s-rail, .e2s-subbar, .tp-year-bar, .lv-flt, .or-row, .wr-tbl-wrap, .seg')) {
      edgeSw = { x: t.clientX, y: t.clientY, t: Date.now() };
    } else {
      edgeSw = null;
    }
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!edgeSw || !e.changedTouches.length) return;
    const t = e.changedTouches[0], dx = t.clientX - edgeSw.x, dy = t.clientY - edgeSw.y, dt = Date.now() - edgeSw.t;
    edgeSw = null;
    if (dt < 550 && dx >= 65 && Math.abs(dy) < dx * 0.55) {
      if (dragonMode) { $('#bookRoot [data-do="home"], #bookRoot [data-do="lesson"][data-v="back"]')?.click(); return; }
      const h = location.hash || '#/';
      if (h === '#/s' || h.startsWith('#/s/')) {
        const qBtn = document.getElementById('quit');
        if (qBtn) qBtn.click(); else leaveSession(false);
      } else if (h.startsWith('#/e2/wrong/drill')) {
        location.replace('#/e2/wrong');
      } else if (h.startsWith('#/e2')) {
        let navOrig = window.__e2Origin || '';
        if (!navOrig) { try { navOrig = sessionStorage.getItem('av.navOrigin') || ''; } catch {} }
        if (navOrig === '#/me') location.replace('#/me');
        else goE2Home();
      } else if (h.startsWith('#/writing')) {
        window.goWritingHome();
      } else if (h.startsWith('#/paper/')) {
        const pb = document.getElementById('pkBack');
        if (pb) pb.click(); else location.replace(lastBrowseOrigin === '#/papers' ? '#/papers' : '#/');
      } else if (h.startsWith('#/t/')) {
        const tb = document.getElementById('back');
        if (tb) tb.click(); else location.replace(lastBrowseOrigin === '#/search' ? '#/search' : '#/');
      } else if (h.startsWith('#/sum')) {
        location.replace(lastBrowseOrigin || '#/');
      } else {
        location.replace('#/');
      }
    }
  }, { passive: true });

  document.addEventListener('touchcancel', () => { edgeSw = null; }, { passive:true });

  // 顶栏会随主题切换、横竖屏与安全区改变高度，避免每次滚动都测量布局。
  const topBar = document.querySelector('header.top');
  function measureHeader() {
    const height = Math.ceil(topBar.getBoundingClientRect().height);
    if (!height) return;
    const rs = document.documentElement.style;
    rs.setProperty('--hdr', height + 'px');
    rs.setProperty('--toph', height + 'px');
  }
  if (window.ResizeObserver) new ResizeObserver(measureHeader).observe(topBar, {box:'border-box'});
  else window.addEventListener('resize', measureHeader);
  measureHeader();

  const vv = window.visualViewport;
  if (isStandalone && vv) {
    let frame;
    const syncKeyboard = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const field = document.activeElement;
        const active = field?.matches('input[type="search"]') && vv.scale === 1 &&
          window.innerHeight - vv.height > 100;
        document.body.classList.toggle('search-keyboard', !!active);
        if (!active) return;
        const rect = field.getBoundingClientRect();
        const top = vv.offsetTop + topBar.getBoundingClientRect().height + 8;
        const bottom = vv.offsetTop + vv.height;
        if (rect.top < top || rect.bottom > bottom - 72)
          window.scrollBy(0, rect.top - top);
      });
    };
    vv.addEventListener('resize', syncKeyboard);
    document.addEventListener('focusin', syncKeyboard);
    document.addEventListener('focusout', syncKeyboard);
  }
})();

if ('serviceWorker' in navigator) {
  if (/^(localhost|127\.|\[::1\])/.test(location.hostname)) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
  else window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
