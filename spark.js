/* avanger · 火种计划 v1.0（黑曜石专注舱 · 路线与实战一体化 + 速成推荐引擎 + 错题双题破锁） */
(function () {
  'use strict';

  const SPARK_VER = '火种计划 v1.0';
  const STORE_KEY = 'av.spark.v1';

  /* ───────────── 外观：黑曜石（默认）/ 亮色 ─────────────
     只在火种路由内生效：离开 #/spark* 自动摘掉 spark-light，不影响全站主题。
     偏好独立存在 localStorage['av.spark.theme']，不动既有状态结构。 */
  const THEME_KEY = 'av.spark.theme';
  const LIGHT_THEME_COLOR = '#f5f6f8';
  function getSparkTheme() {
    try { return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; }
  }
  function inSpark() { return document.documentElement.classList.contains('in-spark'); }
  const DARK_THEME_COLOR = '#0b0d13';   // 与 app.js / index.html 里火种的黑曜石主题色保持一致
  function syncSparkThemeColor() {
    if (!inSpark()) return;
    const want = getSparkTheme() === 'light' ? LIGHT_THEME_COLOR : DARK_THEME_COLOR;
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => {
      if (m.hasAttribute('media')) m.removeAttribute('media');
      if (m.content !== want) m.content = want;
    });
  }
  function applySparkTheme() {
    const root = document.documentElement;
    const light = inSpark() && getSparkTheme() === 'light';
    if (root.classList.contains('spark-light') !== light) root.classList.toggle('spark-light', light);
    syncSparkThemeColor();
    document.querySelectorAll('[data-sp-theme]').forEach(b => {
      const tip = light ? '切换到黑曜石' : '切换到亮色';
      b.innerHTML = light ? SVG_MOON : SVG_SUN;
      b.title = tip;
      b.setAttribute('aria-label', tip);
      b.setAttribute('aria-pressed', light ? 'true' : 'false');
    });
  }
  /* 圆形图标按钮：沿用 spark.css 里已有的 .sp-theme-btn / .sp-hub-r 样式 */
  const SVG_SUN = '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M3.6 12.4l1.1-1.1M11.3 4.7l1.1-1.1"/></svg>';
  const SVG_MOON = '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.2 9.6A5.6 5.6 0 0 1 6.4 2.8a5.6 5.6 0 1 0 6.8 6.8Z"/></svg>';
  function themeBtnHtml() {
    const light = getSparkTheme() === 'light';
    const tip = light ? '切换到黑曜石' : '切换到亮色';
    return `<button type="button" class="sp-theme-btn" data-sp-theme title="${tip}" aria-label="${tip}" aria-pressed="${light ? 'true' : 'false'}">${light ? SVG_MOON : SVG_SUN}</button>`;
  }
  function bindThemeBtn(app) {
    const b = app && app.querySelector('[data-sp-theme]');
    if (b) b.onclick = () => {
      try { localStorage.setItem(THEME_KEY, getSparkTheme() === 'light' ? 'dark' : 'light'); } catch (e) {}
      applySparkTheme();
    };
  }
  /* 路由切换（app.js 会改 html 的 in-spark 与主题色 meta）时自动跟随，不改 app.js */
  (function watchSparkRoute() {
    try {
      const root = document.documentElement;
      new MutationObserver(applySparkTheme).observe(root, { attributes: true, attributeFilter: ['class'] });
      document.querySelectorAll('meta[name="theme-color"]').forEach(m => {
        new MutationObserver(syncSparkThemeColor).observe(m, { attributes: true, attributeFilter: ['content', 'media'] });
      });
    } catch (e) {}
  })();

  /* 统一 1.5px 描边几何 SVG 图标系统（零 emoji） */
  const SVG = {
    lock: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="2"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>',
    unlock: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="2"/><path d="M5.5 7V5a2.5 2.5 0 0 1 4.8-1"/></svg>',
    check: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4 6.5 11.7 13 4.8"/></svg>',
    cross: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5"/></svg>',
    chevL: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5 5.5 8 10 12.5"/></svg>',
    arrowR: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8h9M8.5 4l4 4-4 4"/></svg>',
    swap: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h9l-2.5-2.5M13 10H4l2.5 2.5"/></svg>'
  };

  const SUBJS = [
    { id: 'math',    name: '数学' },
    { id: 'logic',   name: '逻辑' },
    { id: 'writing', name: '写作' },
    { id: 'e2',      name: '英语二' }
  ];

  const TIERS = [
    { key: 'white',  min: 0,  max: 19,  short: '白',   label: '白阶' },
    { key: 'green',  min: 20, max: 39,  short: '绿',   label: '绿阶' },
    { key: 'blue',   min: 40, max: 59,  short: '蓝',   label: '蓝阶' },
    { key: 'purple', min: 60, max: 79,  short: '紫',   label: '紫阶' },
    { key: 'gold',   min: 80, max: 94,  short: '金',   label: '金阶' },
    { key: 'prism',  min: 95, max: 100, short: '五彩', label: '五彩' }
  ];

  function getTier(score) {
    const s = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
    for (let i = TIERS.length - 1; i >= 0; i--) {
      if (s >= TIERS[i].min) return TIERS[i];
    }
    return TIERS[0];
  }

  /* ───────────── 1. 持久化状态（初始分数严格为 0，与旧账本零冲突） ───────────── */
  function emptySubj() {
    return { score: 0, nodes: {}, locks: {}, unlocked: 0, answered: {}, streakOk: 0, streakBad: 0, recentIds: [], recentTypes: [] };
  }
  function loadSparkState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (raw && raw.v === 1 && raw.subjs) {
        SUBJS.forEach(s => { if (!raw.subjs[s.id]) raw.subjs[s.id] = emptySubj(); });
        // 写作不上锁，清除任何历史残留锁
        if (raw.subjs.writing) raw.subjs.writing.locks = {};
        raw.rec = raw.rec || { items: {}, types: {} };
        raw.rec.items = raw.rec.items || {};
        raw.rec.types = raw.rec.types || {};
        return raw;
      }
    } catch (e) {}
    return {
      v: 1,
      subjs: { math: emptySubj(), logic: emptySubj(), writing: emptySubj(), e2: emptySubj() },
      rec: { items: {}, types: {} }
    };
  }
  let SP = loadSparkState();
  function saveSpark() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(SP)); } catch (e) {}
  }

  /* ───────────── 2. 四科「一天冲刺高分」路线节点与甄别母律 ───────────── */
  const ROUTES = {
    math: [
      { id: 'm-n1', no: '1', short: '基准与极端', title: '应用题 · 基准漂移与极端推演', weight: 18, target: 4,
        topics: ['m-ratio', 'm-work', 'm-move', 'm-avg', 'm-eqapp'], models: ['M01', 'M05'],
        lens: '连续比例变化作用在变化后的新基准上（增速 +25% 对应耗时 -20%）；遇「至少/最多/重叠」先推向 0 或极端集中一秒证伪。',
        contrast: '易混坑：拿线性加减套反比例，或用平均值代替最坏边界。' },
      { id: 'm-n2', no: '2', short: '定义域门禁', title: '代数 · 隐含前提与单调边界', weight: 17, target: 4,
        topics: ['m-real', 'm-alg', 'm-ineq'], models: ['M04', 'M08'],
        lens: '动笔先查隐含限制（换元门禁 |t|≥2、等比非零、互异挖空取等点）；绝对值折线出现水平平台时整条射线全落入解集。',
        contrast: '易混坑：只解代数方程忘了回代检验定义域与互异条件。' },
      { id: 'm-n3', no: '3', short: '整数与数列', title: '数论数列 · 离散约束与首项单验', weight: 17, target: 4,
        topics: ['m-seq', 'm-real'], models: ['M06', 'M04'],
        lens: '正整数、奇偶守恒、唯一偶质数 2 是隐藏方程；已知前 n 项和 Sₙ 求通项，常数项会直接砸在 a₁ 上，必须单验 n=1。',
        contrast: '易混坑：按连续实数估算离散凑单门槛，或漏验 S₁=a₁。' },
      { id: 'm-n4', no: '4', short: '几何守恒', title: '几何 · 对称不变量、凸性与自由度', weight: 17, target: 4,
        topics: ['m-plane', 'm-ana', 'm-solid'], models: ['M02', 'M07', 'M10'],
        lens: '目标对平移/缩放免疫时直取守恒量；凸多边形极值与包含只查顶点；条充几何先数自由度，缺绝对尺子必不充分。',
        contrast: '易混坑：死算复杂坐标，没看出平行线拉窗帘或公共空白切补。' },
      { id: 'm-n5', no: '5', short: '对称与排组', title: '计数概率 · 换视角与对称模糊', weight: 16, target: 4,
        topics: ['m-comb', 'm-prob', 'm-stat'], models: ['M09', 'M03'],
        lens: '正难则反扣少数派违规，或先落第一个锚点降维；若条件对主体或正负号对称且置换改目标，直接一票否决不充分。',
        contrast: '易混坑：多组配对漏除左右互换重复，或误把无序集合当每人份额。' },
      { id: 'm-n6', no: '6', short: '条充决胜', title: '综合 · 条件充分性判断与反例秒杀', weight: 15, target: 4,
        topics: ['m-ratio', 'm-eqapp', 'm-ineq', 'm-seq', 'm-plane', 'm-ana', 'm-prob'], models: ['M03', 'M09', 'M10'],
        kindFilter: 'cond',
        lens: '条充本质是「条件集合 ⊆ 结论集合」：先找成对翻号/边界点举反例一票否决，单独不充分再查联合自由度是否归零。',
        contrast: '易混坑：把结论当已知倒推条件，或条件二退化成条件一推论却误选 C。' }
    ],
    logic: [
      { id: 'l-n1', no: '1', short: '假言与逆否', title: '形式逻辑 · 假言串联与矛盾破局', weight: 17, target: 4,
        topics: ['l-cond', 'l-truth'],
        lens: '拒凭语感读长句：统一写箭头 P→Q，「除非 A 否则 B」= ¬A→B；假言唯一为假是「前真后假 (P∧¬Q)」，直击真假话突破口。',
        contrast: '易混坑：把「只有才」画成前推后，或把「肯后/否前」当成必然推论。' },
      { id: 'l-n2', no: '2', short: '支持与搭桥', title: '论证核心 · 搭桥补缺口与必要前提', weight: 18, target: 4,
        topics: ['l-sup', 'l-assm'],
        lens: '锁死论据与结论之间断裂的新概念，优先选建立 A→B 桥梁的选项；假设题将选项取否代入题干，结论崩塌即必选。',
        contrast: '易混坑：选了只重复论据的无关正面描述，却没补上概念断层。' },
      { id: 'l-n3', no: '3', short: '削弱与拆桥', title: '论证核心 · 拆桥、他因与双面解释', weight: 17, target: 4,
        topics: ['l-weak', 'l-expl'],
        lens: '削弱力度：否定论点/拆桥 > 因果倒置 > 另有他因 > 个别反例；解释题先锁定矛盾双方，正确项必须同时兼容两面。',
        contrast: '易混坑：反驳论据事实而非论证联系，或解释题只解释了其中一边。' },
      { id: 'l-n4', no: '4', short: '匹配分组', title: '分析推理 · 高频元素与最大否定切入', weight: 18, target: 4,
        topics: ['l-match'],
        lens: '不要从第一句顺推：先抓出现次数最多的元素或最硬的否定条件，把「至多/至少」转互斥锁死唯一候补；选项全给时直接代入排除。',
        contrast: '易混坑：闷头穷举所有排列分支，浪费 3 分钟没用选项反向排除。' },
      { id: 'l-n5', no: '5', short: '排序与数量', title: '分析推理 · 位置骨架与总量守恒', weight: 15, target: 4,
        topics: ['l-order', 'l-num'],
        lens: '排序先画固定槽位再挂捆绑与跨度块；数量题盯紧「总数 = 各组之和」与名额上下限互斥，缺口处必藏唯一解。',
        contrast: '易混坑：漏看「相邻但顺序不定」，或忽略至少 1 人的隐含下界。' },
      { id: 'l-n6', no: '6', short: '结构与推论', title: '综合 · 剥壳比骨架与保守推论', weight: 15, target: 4,
        topics: ['l-struct', 'l-infer'],
        lens: '结构相似把实词换成 A/B/C 只比量词与箭头方向；推论题优先选含「可能/有些」的保守项，警惕范围扩大与绝对化。',
        contrast: '易混坑：被相似的话题内容迷惑，忽略了推理方向恰好相反。' }
    ],
    writing: [
      { id: 'w-n1', no: '1', short: '论效四靶', title: '论效动笔 · 5 分钟选 4 靶与直球破点', weight: 35, target: 3,
        lens: '仅用 2021–2026 原卷：先自己拟「…吗？」温和质疑标题 + 写出 4 处直球漏洞切口，再对照考场选题板（必写/弃用）核对。',
        contrast: '避坑：不写成驳论文、不硬背术语，绕弯三连滑坡直接弃用。' },
      { id: 'w-n2', no: '2', short: '论说双链', title: '论说动笔 · 30 秒审题、防偏与双链机制', weight: 35, target: 3,
        lens: '仅用 2021–2026 原卷：先盲写立场标题、界定句（X 不是 Y 而是 Z）、2 分论点（客观困难+优点→好处）与管理机制，再对照一类卷标准校对。',
        contrast: '避坑：二选一绝不骑墙，结尾告别“政府/企业/个人”空话三件套。' },
      { id: 'w-n3', no: '3', short: '2027 押题', title: '考前实战 · 2027 高仿真预测限时盲写', weight: 30, target: 2,
        lens: '3 道 2027 高概率模拟材料（AI 效率 vs 主体性 / 守存量 vs 拓增量 / 经验包袱），动手套 M1–M5 母模型与 5 案通杀列骨架。',
        contrast: '避坑：切忌只看答案不动笔——哪怕草稿纸写 6 行关键词，也胜过空看十篇。' }
    ],
    e2: [
      { id: 'e-n1', no: '1', short: '阅读去噪', title: '阅读 · 同段去噪与最小依据定位', weight: 18, target: 4,
        sec: 'reading', archs: ['细节定位', '同义替换'],
        lens: '直接跳过学者头衔、年份样本与举例壳，锁死原文最小充分依据（minBasis）的同义改写，拒绝脱离原文靠背景脑补。',
        contrast: '干扰 DNA：原词堆砌拼凑、张冠李戴把 A 的动作安到 B 头上。' },
      { id: 'e-n2', no: '2', short: '推断与反转', title: '阅读 · 程度偷换与否定转折排雷', weight: 17, target: 4,
        sec: 'reading', archs: ['跨句跨段推断', '因果与对比'],
        lens: '盯紧 but / yet / however / unlike 后的真正立场；严查程度与范围偷换（encourage/some 偷换成 force/all）。',
        contrast: '干扰 DNA：因果倒置、拿让步段铺垫冒充作者真实主张。' },
      { id: 'e-n3', no: '3', short: '主旨与例证', title: '阅读 · 全局主旨与例证回指论点', weight: 16, target: 4,
        sec: 'reading', archs: ['态度与主旨', '词义与例证'],
        lens: '主旨题必含全文高频核心词，局部段落细节直接排；例证题永远回看例子前一句的抽象结论，不看例子本身。',
        contrast: '干扰 DNA：以偏概全拿单个实验当全文标题，或情绪词过度极端。' },
      { id: 'e-n4', no: '4', short: '完形搭配', title: '完形 · 57% 主力（搭配 + 逻辑连接）', weight: 17, target: 4,
        sec: 'cloze', clozeTypes: ['固定搭配', '逻辑连接'],
        lens: '遇 4 个都认识的近义词立刻停止翻译中文，抬头抓介词搭配、前后情感反转信号词与施受方向；超 40 秒直接跳过。',
        contrast: '考场纪律：完形总用时卡死 12–15 分钟，不为 0.5 分透支阅读时间。' },
      { id: 'e-n5', no: '5', short: '新题型复现', title: '小三门 · 完形复现与新题型专名秒配', weight: 16, target: 4,
        sec: 'mixed_c_pb', clozeTypes: ['复现照应', '情感主旨', '反差对照', '常识词义'],
        lens: '完形善用原词复现与十年四字母均分铁律（单年每字母 4–6 个）；新题型专扫大写人名/专有名词与同义动词直接秒配。',
        contrast: '避坑：新题型千万别逐句精读全文，先标专名再对应选项。' },
      { id: 'e-n6', no: '6', short: '18 词块路由', title: '作文 25 分 · 18 词块三路场景直调', weight: 16, target: 4,
        sec: 'e2_writing',
        lens: '小作文直调 A1–A4 + S1–S3 特种开关；正面图表直调 B+C（B2/C3/B1/C1 最高频）；负面警示图表走 D1 威胁→D2 根源→D3 规范。',
        contrast: '考场配速：小作文 15m + 大作文 30m，词块配真题示范句直接落笔。' }
    ]
  };

  /* ───────────── 3. 分数计算 & 硬核「错题双题破锁」引擎（写作不上锁） ───────────── */
  function recalcSubjectScore(subj) {
    const st = SP.subjs[subj];
    const nodes = ROUTES[subj] || [];
    let raw = 0;
    nodes.forEach(nd => {
      const rec = st.nodes[nd.id] || { okIds: [] };
      const cnt = Array.isArray(rec.okIds) ? rec.okIds.length : 0;
      raw += nd.weight * Math.min(1, cnt / (nd.target || 4));
    });
    const lockCount = subj === 'writing' ? 0 : Object.keys(st.locks || {}).length;
    let sc = Math.round(raw - lockCount * 3);
    if (lockCount > 0 && sc >= 95) sc = 94;
    st.score = Math.max(0, Math.min(100, sc));
    return st.score;
  }

  function recordSparkAnswer(subj, item, ok, sec, pool) {
    const st = SP.subjs[subj];
    const now = Date.now();
    const stdSec = item.stdSec || 60;
    const dwellRatio = Math.max(0.1, (sec || 25) / stdSec);
    const isPseudo = ok && dwellRatio > 1.35;
    const prevScore = st.score;
    const prevTier = getTier(prevScore);

    // 1. 分钟级短时冲刺 FSRS
    const it = SP.rec.items[item.id] || { s: 1.0, d: 5.0, last: now, reps: 0, lapses: 0, pseudo: 0 };
    const minsSince = Math.max(0.2, (now - it.last) / 60000);
    const rDecay = 1 / (1 + minsSince / (25 * Math.max(0.5, it.s)));
    if (ok) {
      const speedFactor = dwellRatio <= 0.7 ? 1.25 : (isPseudo ? 0.55 : 1.0);
      const gain = 1 + Math.exp(0.8) * (11 - it.d) * Math.pow(Math.max(0.5, it.s), -0.2) * (Math.exp(0.9 * (1 - rDecay)) - 1) * speedFactor;
      it.s = Math.min(120, Math.max(0.8, it.s * Math.max(1.1, gain)));
      it.d = Math.max(1, Math.min(10, it.d - (isPseudo ? 0.05 : 0.35)));
      it.reps++;
      if (isPseudo) it.pseudo++;
    } else {
      it.s = Math.max(0.4, it.s * 0.45);
      it.d = Math.max(1, Math.min(10, it.d + 0.75));
      it.lapses++;
    }
    it.last = now;
    SP.rec.items[item.id] = it;

    // 2. Topic/Type Beta(alpha, beta)
    const tKey = `${subj}|${item.typeKey}`;
    const ts = SP.rec.types[tKey] || { alpha: 2.0, beta: 2.0, seen: 0, last: now };
    if (ok) {
      if (isPseudo) { ts.alpha += 0.55; ts.beta += 0.45; }
      else ts.alpha += (dwellRatio < 0.85 ? 1.15 : 1.0);
    } else {
      ts.beta += 1.25;
    }
    ts.seen++;
    ts.last = now;
    SP.rec.types[tKey] = ts;

    // 3. Flow state
    if (ok) { st.streakOk = (st.streakOk || 0) + 1; st.streakBad = 0; }
    else { st.streakOk = 0; st.streakBad = (st.streakBad || 0) + 1; }
    st.recentIds = [item.id].concat((st.recentIds || []).filter(x => x !== item.id)).slice(0, 24);
    st.recentTypes = [item.typeKey].concat((st.recentTypes || []).filter(x => x !== item.typeKey)).slice(0, 8);
    st.answered[item.id] = { ok: !!ok, at: now, nodeId: item.nodeId };

    // 4. 节点进度 & 错题双题破锁（写作不上锁）
    let lockedNow = null;
    const lockProgress = [];
    const unlockedNow = [];

    if (!ok) {
      if (subj !== 'writing') {
        st.locks[item.id] = {
          id: item.id, subj, nodeId: item.nodeId,
          typeKey: item.typeKey, typeLabel: item.typeLabel || item.nodeTitle || item.typeKey,
          title: item.shortTitle || item.id,
          solvedIds: [], need: 2, at: now
        };
        lockedNow = st.locks[item.id];
      }
    } else {
      if (item.nodeId) {
        const nd = st.nodes[item.nodeId] || { okIds: [] };
        if (nd.okIds.indexOf(item.id) < 0) nd.okIds.push(item.id);
        st.nodes[item.nodeId] = nd;
      }
      const poolArr = Array.isArray(pool) ? pool : [];
      Object.keys(st.locks).forEach(lid => {
        const lk = st.locks[lid];
        if (!lk || item.id === lk.id) return;
        if (lk.solvedIds.indexOf(item.id) >= 0) return;
        const sameTypeCount = poolArr.length ? poolArr.filter(x => x.typeKey === lk.typeKey).length : 99;
        const match = (item.typeKey === lk.typeKey) || (sameTypeCount < 3 && item.nodeId === lk.nodeId);
        if (!match) return;
        lk.solvedIds.push(item.id);
        if (lk.solvedIds.length >= (lk.need || 2)) {
          unlockedNow.push(lk);
          delete st.locks[lid];
          st.unlocked = (st.unlocked || 0) + 1;
        } else {
          lockProgress.push(lk);
        }
      });
    }

    const newScore = recalcSubjectScore(subj);
    const newTier = getTier(newScore);
    saveSpark();

    return {
      ok, isPseudo, prevScore, newScore,
      tierUp: newTier.key !== prevTier.key && newScore > prevScore ? newTier : null,
      lockedNow, lockProgress, unlockedNow
    };
  }

  /* ───────────── 4. 升级版速成推荐算法（SparkRecEngine） ───────────── */
  function sampleBetaApprox(alpha, beta) {
    const a = Math.max(0.5, alpha), b = Math.max(0.5, beta);
    const mean = a / (a + b);
    const sd = Math.sqrt((a * b) / ((a + b) * (a + b) * (a + b + 1)));
    const u1 = Math.max(1e-6, Math.random()), u2 = Math.random();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return Math.max(0.02, Math.min(0.98, mean + z * sd));
  }

  function getPeerTypes(subj, typeKey) {
    const edges = (window.AV_HOST && window.AV_HOST.TOPIC_EDGES && window.AV_HOST.TOPIC_EDGES[subj]) || [];
    const out = new Set();
    edges.forEach(([a, b]) => {
      if (a === typeKey) out.add(b);
      else if (b === typeKey) out.add(a);
    });
    return out;
  }

  function pickNextSpark(subj, pool, opts) {
    opts = opts || {};
    if (!pool || !pool.length) return { item: null, reason: '', isLock: false };
    const st = SP.subjs[subj];
    const now = Date.now();
    const excludeId = opts.excludeId || '';

    // Channel 0: 硬核破锁追击（有锁优先推同类另外 2 题）
    const locks = subj === 'writing' ? [] : Object.values(st.locks || {});
    const targetLock = opts.lockId ? st.locks[opts.lockId]
      : (opts.nodeId ? locks.find(l => l.nodeId === opts.nodeId) : locks[0]);
    if (targetLock && (opts.lockId || !opts.nodeId || targetLock.nodeId === opts.nodeId)) {
      const solvedSet = new Set(targetLock.solvedIds || []);
      let rem = pool.filter(x => x.id !== targetLock.id && x.id !== excludeId && !solvedSet.has(x.id) && x.typeKey === targetLock.typeKey);
      if (!rem.length) rem = pool.filter(x => x.id !== targetLock.id && x.id !== excludeId && !solvedSet.has(x.id) && x.nodeId === targetLock.nodeId);
      if (!rem.length) rem = pool.filter(x => x.id !== targetLock.id && !solvedSet.has(x.id) && (x.typeKey === targetLock.typeKey || x.nodeId === targetLock.nodeId));
      if (rem.length) {
        rem.sort((a, b) => {
          const sa = (a.hasPlus ? 4 : 0) + (!st.answered[a.id] ? 3 : 0) + ((a.y || 0) >= 2021 ? 2 : 0) + Math.random() * 0.4;
          const sb = (b.hasPlus ? 4 : 0) + (!st.answered[b.id] ? 3 : 0) + ((b.y || 0) >= 2021 ? 2 : 0) + Math.random() * 0.4;
          return sb - sa;
        });
        const prog = (targetLock.solvedIds || []).length;
        return { item: rem[0], reason: `破锁追击 ${prog}/2`, isLock: true, lock: targetLock };
      }
    }

    let scoped = opts.nodeId ? pool.filter(x => x.nodeId === opts.nodeId) : pool;
    if (!scoped.length) scoped = pool;

    const nodes = ROUTES[subj] || [];
    const nodeIdxMap = {};
    const nodeUnfinished = {};
    nodes.forEach((nd, i) => {
      nodeIdxMap[nd.id] = i;
      const doneN = ((st.nodes[nd.id] && st.nodes[nd.id].okIds) || []).length;
      nodeUnfinished[nd.id] = doneN < nd.target;
    });
    const firstUnfinishedIdx = nodes.findIndex(nd => nodeUnfinished[nd.id]);

    const recentSet = new Set((st.recentIds || []).slice(0, 8));
    const recentTypeHead = (st.recentTypes || []).slice(0, 2);
    const lastWrongType = st.streakBad > 0 ? (st.recentTypes || [])[0] : '';
    const peerSet = lastWrongType ? getPeerTypes(subj, lastWrongType) : new Set();

    const typeTS = {};
    let best = null, bestScore = -1e9, bestChannel = '母题直击';

    for (let i = 0; i < scoped.length; i++) {
      const x = scoped[i];
      if (x.id === excludeId && scoped.length > 1) continue;

      const it = SP.rec.items[x.id];
      const tKey = `${subj}|${x.typeKey}`;
      const ts = SP.rec.types[tKey];
      const alpha = ts ? ts.alpha : 2.0;
      const beta = ts ? ts.beta : 2.0;
      const typeMean = alpha / (alpha + beta);

      let pHat = typeMean + (2.2 - (x.lv || 2)) * 0.08;
      let rDecay = 1.0;
      if (it) {
        const mins = Math.max(0.2, (now - it.last) / 60000);
        rDecay = 1 / (1 + mins / (25 * Math.max(0.5, it.s)));
        const iScore = it.reps / Math.max(1, it.reps + it.lapses);
        pHat = 0.55 * (iScore * rDecay) + 0.45 * pHat;
        if (it.pseudo > 0) pHat -= 0.08;
      }
      pHat = Math.max(0.15, Math.min(0.95, pHat));

      let chForget = 0;
      if (it) {
        const mins = (now - it.last) / 60000;
        if (mins > 3) {
          if (rDecay >= 0.55 && rDecay <= 0.88) chForget = 1.15 - Math.abs(rDecay - 0.72) * 2.0;
          else if (rDecay < 0.55) chForget = 0.88;
          if (it.pseudo > 0) chForget += 0.28;
        }
      }

      let chWeak = 0;
      if (lastWrongType) {
        if (x.typeKey === lastWrongType) chWeak = 1.0;
        else if (peerSet.has(x.typeKey)) chWeak = 0.82;
      } else if (typeMean < 0.62) {
        chWeak = (0.65 - typeMean) * 1.35;
      }

      if (typeTS[tKey] == null) typeTS[tKey] = sampleBetaApprox(alpha, beta);
      const seenN = ts ? ts.seen : 0;
      let chRoute = (1 - typeTS[tKey]) * 0.72 + 0.38 / Math.sqrt(seenN + 1);
      const nIdx = nodeIdxMap[x.nodeId] != null ? nodeIdxMap[x.nodeId] : 0;
      if (!opts.nodeId && firstUnfinishedIdx >= 0) {
        if (nIdx === firstUnfinishedIdx) chRoute += 0.68;
        else if (nodeUnfinished[x.nodeId]) chRoute += 0.24;
      }

      // 优先 Plus 高密度近年标杆真题
      const chRoi = (x.hasPlus ? 0.68 : 0.12) + ((x.y || 0) >= 2022 ? 0.32 : ((x.y || 0) >= 2020 ? 0.16 : 0)) + (!st.answered[x.id] ? 0.42 : 0);

      let channel = '母题直击', chanVal = chRoi;
      if (chRoute > chanVal) { chanVal = chRoute; channel = '路线推进'; }
      if (chWeak > chanVal) { chanVal = chWeak; channel = '弱点追击'; }
      if (chForget > chanVal) { chanVal = chForget; channel = '短时巩固'; }

      const zpd = Math.exp(-Math.pow(pHat - 0.74, 2) / (2 * 0.18 * 0.18));
      let score = chanVal * 0.68 + zpd * 0.36 + (x.hasPlus ? 0.25 : 0) + Math.random() * 0.08;

      if ((st.streakBad || 0) >= 2 && pHat >= 0.70 && pHat <= 0.94) {
        score += 0.92;
        channel = '节奏回稳';
      }
      if (recentSet.has(x.id)) score -= 1.65;
      if (!opts.nodeId && recentTypeHead.indexOf(x.typeKey) >= 0) score -= 0.26;
      if (st.answered[x.id] && st.answered[x.id].ok && !chForget) score -= 0.85;

      if (score > bestScore) {
        bestScore = score;
        best = x;
        bestChannel = channel;
      }
    }

    return { item: best || scoped[0], reason: bestChannel, isLock: false };
  }

  /* ───────────── 5. 数据加载与四科题池构建 ───────────── */
  const esc = s => (window.AV_HOST && window.AV_HOST.esc) ? window.AV_HOST.esc(s)
    : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function fmtLoc(s) {
    return String(s || '')
      .replace(/¶(\d+)·(\d+)/g, '第$1段第$2句')
      .replace(/¶(\d+)/g, '第$1段')
      .replace(/\+/g, ' · ');
  }

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = res;
      s.onerror = () => rej(new Error('加载失败: ' + src));
      document.head.appendChild(s);
    });
  }
  function getVer() { return (window.UFILES && window.UFILES.b) || '26122030'; }

  function ensureSubjectData(subj) {
    const H = window.AV_HOST || {};
    const bv = getVer();
    if (subj === 'math' || subj === 'logic') {
      const plusKey = subj === 'math' ? 'AV_MATH_PLUS' : 'AV_LOGIC_PLUS';
      const plusSrc = 'patches/' + subj + '-plus.js?v=' + bv;
      const qs = window.__QS;
      const plusP = window[plusKey] ? Promise.resolve()
        : ((qs && qs.subj === subj && qs.plus) ? qs.plus : loadScript(plusSrc)).catch(() => loadScript(plusSrc)).catch(() => {});
      return Promise.all([H.loadData(subj), plusP]).then(arr => {
        const d = arr[0];
        const items = (window[plusKey] && window[plusKey].items) || {};
        d.qs.forEach(q => { if (!q.plus && items[q.id]) q.plus = items[q.id]; });
        // 深度补丁包体积大，放到空闲时静默合并，不阻塞首题渲染
        const idle = window.requestIdleCallback || (fn => setTimeout(fn, 220));
        idle(() => { if (H.loadPatchBundle) H.loadPatchBundle(subj, d); });
        return d;
      });
    }
    if (subj === 'writing') {
      if (window.__QS && window.__QS.wrReady && !window.AV_WR_PLUS) return window.__QS.wrReady.catch(() => {});
      const jobs = [];
      if (!window.WR) jobs.push(loadScript('writing-data.js?v=' + bv).catch(() => {}));
      if (!window.WRITING_METHOD) jobs.push(loadScript('writing-method-data.js?v=' + bv).catch(() => {}));
      if (!window.AV_WRITING_STRUCT) jobs.push(loadScript('patches/writing-structured.js?v=' + bv).catch(() => {}));
      if (!window.AV_WR_PLUS) jobs.push(loadScript('patches/writing-plus.js?v=' + bv).catch(() => {}));
      return Promise.all(jobs);
    }
    if (subj === 'e2') {
      const jobs = [];
      if (!window.E2_SLICES) jobs.push(loadScript('patches/e2-slices.js?v=' + bv));
      if (!window.AV_E2_PLUS) jobs.push(loadScript('patches/e2-plus.js?v=' + bv).catch(() => {}));
      if (!window.E2_DEEP_UPGRADE) {
        const idle = window.requestIdleCallback || (fn => setTimeout(fn, 400));
        idle(() => { loadScript('patches/e2-deep-upgrade.js?v=' + bv).catch(() => {}); });
      }
      return Promise.all(jobs);
    }
    return Promise.resolve();
  }

  function shuffleDet(arr, seed) {
    const a = arr.slice();
    let s = 0;
    for (let i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
    for (let i = a.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const j = s % (i + 1);
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildPool(subj) {
    const nodes = ROUTES[subj] || [];
    if (subj === 'math') {
      const d = window.UDATA && window.UDATA.math;
      if (!d || !d.qs) return [];
      const models = (window.AV_MATH_PLUS && window.AV_MATH_PLUS.models) || {};
      const out = [];
      const plusItems = (window.AV_MATH_PLUS && window.AV_MATH_PLUS.items) || {};
      d.qs.forEach(q => {
        if (q.skip || !q.real) return;
        const plus = q.plus || plusItems[q.id] || null;
        if (plus && !q.plus) q.plus = plus;
        let nd = null;
        if (q.kind === 'cond' && ((plus && (plus.modelId === 'M03' || plus.modelId === 'M10')) || q.y >= 2022)) {
          nd = nodes[5];
        }
        if (!nd && plus && plus.modelId && plus.modelId !== 'SOLO') {
          nd = nodes.find(n => (n.models || []).indexOf(plus.modelId) >= 0);
        }
        if (!nd) nd = nodes.find(n => (n.topics || []).indexOf(q.t) >= 0) || nodes[0];
        const mid = (plus && plus.modelId && plus.modelId !== 'SOLO') ? plus.modelId : '';
        const typeKey = mid || q.t;
        const typeLabel = (mid && models[mid] && models[mid].name) || (plus && plus.tag) || q.sub || q.t;
        out.push({
          id: q.id, subj: 'math', nodeId: nd.id, nodeTitle: nd.title,
          typeKey, typeLabel, shortTitle: `${q.y || ''} 数学 #${q.no || q.id}`,
          hasPlus: !!plus, y: q.y || 0, lv: q.lv || 2, stdSec: q.kind === 'cond' ? 115 : 105,
          raw: q
        });
      });
      return out;
    }
    if (subj === 'logic') {
      const d = window.UDATA && window.UDATA.logic;
      if (!d || !d.qs) return [];
      const tMap = {};
      ((window.UMETA && window.UMETA.logic && window.UMETA.logic.topics) || []).forEach(t => { tMap[t.id] = t.name; });
      const out = [];
      const lPlusItems = (window.AV_LOGIC_PLUS && window.AV_LOGIC_PLUS.items) || {};
      d.qs.forEach(q => {
        if (q.skip || !q.real || q.grp) return;
        if (!q.plus && lPlusItems[q.id]) q.plus = lPlusItems[q.id];
        const nd = nodes.find(n => (n.topics || []).indexOf(q.t) >= 0) || nodes[5];
        out.push({
          id: q.id, subj: 'logic', nodeId: nd.id, nodeTitle: nd.title,
          typeKey: q.t, typeLabel: (tMap[q.t] || q.t).split(' · ')[0],
          shortTitle: `${q.y || ''} 逻辑 #${q.no || q.id}`,
          hasPlus: !!q.plus, y: q.y || 0, lv: q.lv || 2, stdSec: 95,
          raw: q
        });
      });
      return out;
    }
    if (subj === 'writing') return buildWritingPool();
    if (subj === 'e2') return buildE2Pool();
    return [];
  }

  /* 写作：仅未污染的 2021–2026 原卷（12 篇）+ 2027 高仿真预测（3 篇），纯动笔写 + 校对 */
  function buildWritingPool() {
    const P = window.AV_WR_PLUS || {};
    const macro = P.macro || {};
    const years = P.years || {};
    const wrItems = (window.WR && Array.isArray(window.WR.items)) ? window.WR.items : [];
    const structMap = window.AV_WRITING_STRUCT || {};
    const out = [];

    wrItems.filter(it => it.part === 'lz' && it.kind === '管综' && it.y >= 2021 && it.y <= 2026)
      .sort((a, b) => b.y - a.y)
      .forEach(it => {
        const yp = years[it.y] && years[it.y].lz;
        const musts = (yp && yp.chains || []).filter(c => c.pick === '必写');
        const drops = (yp && yp.chains || []).filter(c => c.pick === '弃用');
        const benchmarkHtml = yp ? `<div class="sol-plus-hero">
          <div class="sol-plus-h"><b>考场选题板 · 必写 ${musts.length} 靶${drops.length ? ` / 弃用 ${drops.length} 坑` : ''}</b><span>${it.y} 管综论效</span></div>
          ${yp.thesis ? `<div class="sol-plus-row"><em>总结论</em><p>${esc(yp.thesis)}</p></div>` : ''}
          ${musts.map((c, i) => `<div class="sol-plus-row"><em>必写 ${i + 1}</em><p><b>第${c.para || 1}段 · ${esc(c.anchor)}</b>（${esc(c.flawId || '')} ${esc(c.cue || '')}）<br>切口：${esc(c.cut || '')}${c.expand ? '<br>展开：' + esc(c.expand) : ''}</p></div>`).join('')}
          ${drops.length ? `<div class="sol-plus-row"><em>建议弃用</em><p>${drops.map(d => `第${d.para || 1}段「${esc(d.anchor)}」— ${esc(d.dropReason || '性价比偏低')}`).join('<br>')}</p></div>` : ''}
          ${yp.speedNote ? `<div class="sol-plus-row"><em>速记</em><p>${esc(yp.speedNote)}</p></div>` : ''}
        </div>` : '';
        out.push({
          id: `spw-${it.id}`, subj: 'writing', nodeId: 'w-n1',
          nodeTitle: '论效动笔 · 找 4 靶写破点',
          typeKey: 'wr-lz', typeLabel: '论效动笔',
          shortTitle: `${it.y} 管综论效 · ${it.title}`,
          hasPlus: !!yp, y: it.y, lv: 2, stdSec: 420,
          kind: 'wr_write', wrPart: 'lz', paras: it.material || [],
          placeholder: '先自己动笔（或写在草稿纸上）：\n1. 标题（精简总结论 + 吗？）\n2. 列出 4 处必写漏洞与反驳切口（贴材料原词说人话）…',
          checks: ['标题用温和质疑（≤16字），未写成驳论文', '找齐 4 处核心直球靶，避开了绕弯滑坡坑', '反驳贴原词说人话，单靶能撑满 100 字'],
          benchmarkHtml
        });
      });

    wrItems.filter(it => it.part === 'ls' && it.kind === '管综' && it.y >= 2021 && it.y <= 2026)
      .sort((a, b) => b.y - a.y)
      .forEach(it => {
        const yp = years[it.y] && years[it.y].ls;
        const st = structMap[it.id] || {};
        const benchmarkHtml = `<div class="sol-plus-hero">
          <div class="sol-plus-h"><b>一类卷校对标准 · ${it.y} 管综论说</b><span>${esc(st.matType || '管综原卷')}</span></div>
          ${st.thesis ? `<div class="sol-plus-row"><em>定盘立意</em><p>${esc(st.thesis)}</p></div>` : ''}
          ${yp && yp.model ? `<div class="sol-plus-row"><em>核心破局</em><p>${esc(yp.model)}</p></div>` : ''}
          ${yp && yp.boundary ? `<div class="sol-plus-row"><em>防杠边界</em><p>${esc(yp.boundary)}</p></div>` : ''}
          ${(st.redlines && st.redlines.length) ? `<div class="sol-plus-row"><em>防偏红线</em><p>${st.redlines.map(esc).join('<br>')}</p></div>` : ''}
          ${(yp && yp.argChains || []).map(a => `<div class="sol-plus-row"><em>${esc(a.metaId || '论证链')}</em><p><b>${esc(a.angle)}</b>：${esc(a.chain)}</p></div>`).join('')}
          ${yp && yp.mechanism ? `<div class="sol-plus-row"><em>阻力→解法</em><p>${esc(yp.mechanism.resistance)} → ${esc(yp.mechanism.solution)}</p></div>` : ''}
          ${(yp && yp.cases && yp.cases.length) ? `<div class="sol-plus-row"><em>正反母案</em><p>${yp.cases.map(c => `[${esc(c.side)}例] ${esc(c.text)}`).join('<br>')}</p></div>` : ''}
        </div>`;
        out.push({
          id: `spw-${it.id}`, subj: 'writing', nodeId: 'w-n2',
          nodeTitle: '论说动笔 · 审题与五段骨架',
          typeKey: 'wr-ls', typeLabel: '论说动笔',
          shortTitle: `${it.y} 管综论说 · ${it.title}`,
          hasPlus: !!yp, y: it.y, lv: 2, stdSec: 480,
          kind: 'wr_write', wrPart: 'ls', paras: it.material || [],
          placeholder: '先自己动笔列提纲（或写在草稿纸上）：\n1. 标题（直接亮立场）\n2. 概念界定（X 不是 Y，而是 Z）\n3. 分论点 1 & 2（客观困难/不足 + 优点 → 好处）+ 正反案例\n4. 阻力 + 真实管理机制…',
          checks: ['标题直接亮立场且含材料原词，未踩防偏红线', '分论点有客观事实支撑而非空喊口号', '第 5 段给出了具体管理机制（告别空话三件套）'],
          benchmarkHtml
        });
      });

    (macro.predict2027 || []).forEach((pr, idx) => {
      const benchmarkHtml = `<div class="sol-plus-hero">
        <div class="sol-plus-h"><b>2027 预测校对蓝图 · 概率${esc(pr.probability || '高')}</b><span>${esc((pr.useModels || []).join('+'))}</span></div>
        <div class="sol-plus-row"><em>命题方向</em><p>${esc(pr.direction || '')}</p></div>
        <div class="sol-plus-row"><em>命题依据</em><p>${esc(pr.reason || '')}</p></div>
        <div class="sol-plus-row"><em>一类卷骨架</em><p>${esc(pr.quickPlan || '')}</p></div>
      </div>`;
      out.push({
        id: `spw-p27-${idx}`, subj: 'writing', nodeId: 'w-n3',
        nodeTitle: '2027 押题 · 限时盲写校对',
        typeKey: 'wr-p27', typeLabel: '2027 预测',
        shortTitle: `2027 预测 #${idx + 1} · ${(pr.useModels || []).join('+')}`,
        hasPlus: true, y: 2027, lv: 2, stdSec: 480,
        kind: 'wr_write', wrPart: 'ls', paras: [pr.mockPrompt || ''],
        placeholder: '限时 5 分钟先自己动笔写下：\n1. 题型判断（一元/二元平衡/二元取舍）与标题\n2. 界定防杠句 + 2 个分论点（套 M1–M5）\n3. 商业案例 + 落地管理机制…',
        checks: ['30 秒准确判定一元/二元题型，二选一未骑墙', '准确调用 M1–M5 双链并配现代商业母案', '写出具体阻力与可落地管理机制'],
        benchmarkHtml
      });
    });

    return out;
  }

  /* 英语二冲刺题池：720 切片真题 + 18 词块三路场景实战 */
  function buildE2Pool() {
    const slices = (window.E2_SLICES && window.E2_SLICES.items) || [];
    const P = window.AV_E2_PLUS || {};
    const nodes = ROUTES.e2;
    const out = [];

    slices.forEach(it => {
      const plusR = it.sec === 'reading' && P.reading && P.reading[it.y] && P.reading[it.y][`${it.y}-${it.n}`];
      const plusC = it.sec === 'cloze' && P.cloze && P.cloze[it.y] && P.cloze[it.y][`${it.y}-${it.n}`];
      const plus = plusR || plusC || null;

      let nd = null, typeKey = '', typeLabel = '';
      if (it.sec === 'reading') {
        nd = nodes.find(n => n.sec === 'reading' && (n.archs || []).indexOf(it.arch) >= 0) || nodes[0];
        typeKey = 'reading:' + (it.arch || '细节定位');
        typeLabel = '阅读 · ' + (it.arch || '细节定位');
      } else if (it.sec === 'cloze') {
        const ct = (plusC && plusC.type) || it.arch || '固定搭配';
        nd = (ct === '固定搭配' || ct === '逻辑连接') ? nodes[3] : nodes[4];
        typeKey = 'cloze:' + ct;
        typeLabel = '完形 · ' + ct;
      } else {
        nd = nodes[4];
        typeKey = 'partb:' + (it.arch || '新题型');
        typeLabel = '新题型 · ' + (it.arch || '多项对应');
      }
      out.push({
        id: it.id, subj: 'e2', nodeId: nd.id, nodeTitle: nd.title,
        typeKey, typeLabel, shortTitle: `${it.y} 英语二 #${it.n}`,
        hasPlus: !!plus, y: it.y || 0, lv: 2, stdSec: it.sec === 'reading' ? 90 : 45,
        kind: 'e2_slice', raw: it, plus
      });
    });

    const W = P.writing;
    if (W && W.chunks && W.byYear) {
      const cMap = Object.fromEntries(W.chunks.map(c => [c.id, c]));
      const fmtCombo = ids => ids.map(id => `${id} (${cMap[id] ? cMap[id].zh : id})`).join(' + ');
      const allByYear = [];
      Object.keys(W.byYear).sort((a, b) => Number(b) - Number(a)).forEach(yr => {
        const row = W.byYear[yr] || {};
        ['47', '48'].forEach(no => {
          const slot = row[no];
          const cids = Array.isArray(slot) ? slot : (slot && Array.isArray(slot.pick) ? slot.pick : (slot && Array.isArray(slot.chunks) ? slot.chunks : []));
          if (!cids.length) return;
          allByYear.push({ yr, no, topic: (slot && slot.topic) || `${yr} 年英语二 #${no}`, demo: (slot && slot.demo) || '', cids });
        });
      });
      const letters = ['A', 'B', 'C', 'D'];
      allByYear.slice(0, 16).forEach((entry, idx) => {
        const isSmall = entry.no === '47';
        const okText = fmtCombo(entry.cids);
        const others = shuffleDet(
          allByYear.filter(x => x.yr !== entry.yr || x.no !== entry.no).map(x => fmtCombo(x.cids)).filter(t => t !== okText),
          `e2w-${entry.yr}-${entry.no}`
        ).slice(0, 3);
        if (others.length < 3) return;
        const opts = shuffleDet([{ ok: true, t: okText }].concat(others.map(t => ({ ok: false, t }))), `e2wo-${idx}`);
        const ansIdx = opts.findIndex(o => o.ok);
        const expHtml = `<div class="sol-plus-hero"><div class="sol-plus-h"><b>18 词块三路路由 · ${esc(entry.yr)} #${entry.no}</b><span>${isSmall ? '小作文 A+S' : '大作文 B+C / D'}</span></div>
          ${entry.demo ? `<div class="sol-plus-row"><em>高分示范</em><p style="font-family:Georgia,serif">${esc(entry.demo.replace(/\*\*/g, ''))}</p></div>` : ''}
          ${entry.cids.map(id => cMap[id] ? `<div class="sol-plus-row"><em>${esc(id)}</em><p><b>${esc(cMap[id].en)}</b> — ${esc(cMap[id].zh)}（${esc(cMap[id].when || '')}）</p></div>` : '').join('')}
        </div>`;
        out.push({
          id: `e2w-${entry.yr}-${entry.no}`, subj: 'e2', nodeId: 'e-n6', nodeTitle: nodes[5].title,
          typeKey: isSmall ? 'e2w:partA' : 'e2w:partB',
          typeLabel: isSmall ? '作文 · 小作文配块' : '作文 · 大作文配块',
          shortTitle: `${entry.yr} 作文 #${entry.no}`,
          hasPlus: true, y: Number(entry.yr) || 2025, lv: 2, stdSec: 40,
          kind: 'wr_mcq',
          stem: `面对本题（${isSmall ? '小作文 10 分' : '大作文 15 分'}），最快直调的高分词块组合是？`,
          excerpt: `【${entry.yr} 英语二真题 #${entry.no}】${entry.topic}`,
          opts: opts.map((o, i) => ({ k: letters[i], t: o.t })),
          ans: letters[ansIdx >= 0 ? ansIdx : 0],
          explainHtml: expHtml
        });
      });
    }
    return out;
  }

  /* ───────────── 6. 综合甄别图谱生成器（在练习中学习 · 同源母型整合） ───────────── */
  function buildSynthesisHtml(subj, item, node) {
    if (subj === 'math') {
      const mid = item.raw && item.raw.plus && item.raw.plus.modelId;
      const m = mid && window.AV_MATH_PLUS && window.AV_MATH_PLUS.models && window.AV_MATH_PLUS.models[mid];
      if (m) {
        return `<section class="sp-synth">
          <div class="sp-synth-h"><b>同源母型 · ${esc(m.name)}</b><span>${esc(mid)} 跨年通杀</span></div>
          <p class="sp-synth-rule">${esc(m.rule || '')}</p>
          ${(m.triggers && m.triggers.length) ? `<div class="sp-synth-tags">${m.triggers.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
        </section>`;
      }
      const cg = window.AV_HOST && window.AV_HOST.CONCEPT_GRAPH && item.raw && window.AV_HOST.CONCEPT_GRAPH[item.raw.t];
      if (cg && cg.peers && cg.peers.length) {
        return `<section class="sp-synth">
          <div class="sp-synth-h"><b>横向甄别 · 近亲母型关联</b><span>${esc(item.typeLabel)}</span></div>
          <p class="sp-synth-rule">${esc(node.contrast || node.lens)}</p>
          <div class="sp-synth-tags">${cg.peers.map(([, why]) => `<span>${esc(why)}</span>`).join('')}</div>
        </section>`;
      }
    }
    if (subj === 'logic') {
      const lp = item.raw && item.raw.plus;
      const cg = window.AV_HOST && window.AV_HOST.CONCEPT_GRAPH && item.raw && window.AV_HOST.CONCEPT_GRAPH[item.raw.t];
      return `<section class="sp-synth">
        <div class="sp-synth-h"><b>横向甄别 · ${esc(item.typeLabel)}</b><span>${lp && lp.pattern ? esc(lp.pattern) : '同类铁律'}</span></div>
        <p class="sp-synth-rule">${esc(node.lens)}</p>
        ${cg && cg.peers ? `<div class="sp-synth-tags">${cg.peers.map(([, why]) => `<span>${esc(why)}</span>`).join('')}</div>` : ''}
      </section>`;
    }
    if (subj === 'e2') {
      const dna = window.AV_E2_PLUS && window.AV_E2_PLUS.dna;
      if (item.raw && item.raw.sec === 'reading' && dna) {
        return `<section class="sp-synth">
          <div class="sp-synth-h"><b>阅读去噪与干扰 DNA 甄别</b><span>${esc(item.typeLabel)}</span></div>
          <p class="sp-synth-rule">${esc(node.contrast || node.lens)}</p>
          ${(dna.noiseWhitelist && dna.noiseWhitelist.length) ? `<div class="sp-synth-tags">${dna.noiseWhitelist.map(n => `<span>跳读：${esc(n.split('（')[0])}</span>`).join('')}</div>` : ''}
        </section>`;
      }
      if (item.raw && item.raw.sec === 'cloze' && dna && dna.optionRule) {
        return `<section class="sp-synth">
          <div class="sp-synth-h"><b>完形锚点族 · 四字母核验</b><span>${esc(item.typeLabel)}</span></div>
          <p class="sp-synth-rule">${esc(dna.optionRule)}</p>
        </section>`;
      }
    }
    return '';
  }

  /* ───────────── 7. 视图渲染：居中控制舱 Hub + 路线实战一体化 Studio ───────────── */
  function getApp() { return document.getElementById('app'); }
  function toast(msg) { if (window.AV_HOST && window.AV_HOST.toast) window.AV_HOST.toast(msg); }
  function typesetEl(el) { if (window.AV_HOST && window.AV_HOST.typeset && el) window.AV_HOST.typeset(el); }

  function renderHub(app) {
    const tilesHtml = SUBJS.map(s => {
      const st = SP.subjs[s.id];
      const sc = recalcSubjectScore(s.id);
      const tier = getTier(sc);
      const nodes = ROUTES[s.id] || [];
      const doneN = nodes.filter(nd => ((st.nodes[nd.id] && st.nodes[nd.id].okIds) || []).length >= nd.target).length;
      const lockN = s.id === 'writing' ? 0 : Object.keys(st.locks || {}).length;
      return `<a class="sp-tile sp-t-${tier.key}" href="#/spark/${s.id}" data-sp-subj="${s.id}">
        <div class="sp-tile-top">
          <span class="sp-tile-name">${esc(s.name)}</span>
          ${lockN ? `<span class="sp-lock-tag" title="待破错题锁">${SVG.lock}<span>${lockN}</span></span>` : `<i class="sp-gem" aria-hidden="true"></i>`}
        </div>
        <div class="sp-tile-bot">
          <span class="sp-tile-score">${sc}</span>
          <span class="sp-tile-frac">${doneN}/${nodes.length}</span>
        </div>
        <span class="sp-filament" aria-hidden="true"><i style="width:${sc}%"></i></span>
      </a>`;
    }).join('');

    const specHtml = TIERS.map(t => `<span class="sp-spec-it" title="${t.min}–${t.max} 分"><i class="sp-spec-dot d-${t.key}" aria-hidden="true"></i>${esc(t.short)}</span>`).join('');

    app.innerHTML = `<section class="sp-hub">
      <div class="sp-hub-in">
        <div class="sp-hub-head">
          <h1 class="sp-hub-title">火种计划</h1>
          <span class="sp-hub-r"><span class="sp-ver">${SPARK_VER}</span>${themeBtnHtml()}</span>
        </div>
        <div class="sp-grid">${tilesHtml}</div>
        <div class="sp-spectrum" aria-label="六阶颜色：白绿蓝紫金五彩">${specHtml}</div>
      </div>
    </section>`;
    document.title = '火种计划 · avanger';
    bindThemeBtn(app);
    app.querySelectorAll('[data-sp-subj]').forEach(a => {
      const warm = () => { try { ensureSubjectData(a.dataset.spSubj).catch(() => {}); } catch (e) {} };
      a.addEventListener('pointerdown', warm, { passive: true });
      a.addEventListener('touchstart', warm, { passive: true });
    });
  }

  /* 路线与实战一体化工作室（点击科目直达，无需多余中间列表页） */
  function renderStudio(app, subj, initNodeId, initLockId) {
    const meta = SUBJS.find(s => s.id === subj);
    if (!meta) { renderHub(app); return; }

    app.innerHTML = `<section class="sp-studio">
      <div class="sp-bar">
        <div class="sp-bar-l">
          <a class="sp-back" href="#/spark">${SVG.chevL}<span>火种</span></a>
          <span class="sp-bar-subj">${esc(meta.name)}</span>
        </div>
        <div class="sp-bar-r">${themeBtnHtml()}</div>
      </div>
      <div class="sp-card" style="margin-top:16px;color:#8490a8">正在装载 ${esc(meta.name)} 冲刺题库…</div>
    </section>`;
    bindThemeBtn(app);

    ensureSubjectData(subj).then(() => {
      const pool = buildPool(subj);
      if (!pool.length) {
        app.innerHTML = `<section class="sp-studio"><a class="sp-back" href="#/spark">${SVG.chevL}<span>火种</span></a><div class="sp-card" style="margin-top:14px">当前科目暂无可用题目。</div></section>`;
        return;
      }

      const nodes = ROUTES[subj] || [];
      const firstUnfinished = nodes.find(nd => ((SP.subjs[subj].nodes[nd.id] && SP.subjs[subj].nodes[nd.id].okIds) || []).length < nd.target) || nodes[0];
      let activeNodeId = initNodeId || (firstUnfinished ? firstUnfinished.id : '');
      let activeLockId = (subj !== 'writing' && initLockId && SP.subjs[subj].locks[initLockId]) ? initLockId : '';
      let showLocks = false;

      let curPick = pickNextSpark(subj, pool, { nodeId: activeLockId ? '' : activeNodeId, lockId: activeLockId });
      if (curPick && curPick.item && curPick.item.nodeId && !activeLockId) activeNodeId = curPick.item.nodeId;
      let pickedKey = '';
      let lastRes = null;
      let startedAt = Date.now();

      const draw = () => {
        const item = curPick && curPick.item;
        if (!item) { renderHub(app); return; }
        const st = SP.subjs[subj];
        const sc = recalcSubjectScore(subj);
        const tier = getTier(sc);
        const locks = subj === 'writing' ? [] : Object.values(st.locks || {}).sort((a, b) => (b.at || 0) - (a.at || 0));
        const curNode = nodes.find(n => n.id === (curPick.isLock ? item.nodeId : activeNodeId)) || nodes[0];
        const revealed = !!pickedKey;
        const H = window.AV_HOST || {};

        // 顶部学习路线轨
        const railHtml = `<div class="sp-rail" role="tablist" aria-label="${esc(meta.name)}学习路线">
          ${nodes.map(nd => {
            const doneN = ((st.nodes[nd.id] && st.nodes[nd.id].okIds) || []).length;
            const isDone = doneN >= nd.target;
            const isCur = nd.id === curNode.id;
            const pips = Array.from({ length: nd.target }, (_, k) => `<i class="${k < doneN ? 'on' : ''}"></i>`).join('');
            return `<button type="button" class="sp-st sp-t-${tier.key}${isCur ? ' is-cur' : ''}${isDone ? ' is-done' : ''}" data-sp-node="${nd.id}">
              <span class="sp-st-top">
                <span>${esc(nd.short)}</span>
                <span class="sp-st-no">${isDone ? SVG.check : nd.no}</span>
              </span>
              <span class="sp-pips" aria-hidden="true">${pips}</span>
            </button>`;
          }).join('')}
        </div>`;

        // 错题封印抽屉（无任何手动删除按钮）
        const lockDrawerHtml = (showLocks && locks.length) ? `<section class="sp-lock-drawer">
          <div class="sp-lock-dh">
            <b>错题封印（${locks.length}）</b>
            <span>不可手动移除 · 连对同类另外 2 题自动解锁</span>
          </div>
          <div class="sp-lock-rows">
            ${locks.map(lk => `<div class="sp-lock-row">
              <div class="sp-lock-row-l">
                <b>${esc(lk.title)}</b>
                <span>${esc(lk.typeLabel)} · 破锁进度 ${(lk.solvedIds || []).length}/${lk.need || 2}</span>
              </div>
              <button type="button" class="sp-lock-act" data-sp-focus-lock="${esc(lk.id)}">破锁</button>
            </div>`).join('')}
          </div>
        </section>` : '';

        // 本节甄别母律条
        const lensHtml = curNode ? `<div class="sp-lens">
          <div class="sp-lens-row"><span class="sp-lens-k">甄别母律</span><span>${esc(curNode.lens)}</span></div>
          ${curNode.contrast ? `<div class="sp-lens-more">${esc(curNode.contrast)}</div>` : ''}
        </div>` : '';

        const wrBriefHtml = subj === 'writing' ? `<details class="sp-brief">
          <summary><span>55 分钟考场配速与阅卷 20 秒扫屏红线</span><span style="color:#67738c;font-size:12px">展开</span></summary>
          <div class="sp-brief-body">
            <p><b>配速：</b>论效 25m（5m 圈总结论与 4 直球靶 + 20m 写 620–660 字）+ 论说 30m（5m 审题套 M1–M5 + 22m 写 720–780 字 + 3m 扫双标题与错别字）。</p>
            <p><b>论效铁律：</b>标题用「…吗？」温和质疑 ≤16字；卷面贴原词说人话不贴术语；单靶满 100 字即停，绝不写成驳论文。</p>
            <p><b>论说铁律：</b>标题直亮立场，每段首句 15 字内摆分论点；用「客观困难/不足 + 优点 → 好处」推开，5 案（华为/苹果/柯达诺基亚/波音/胖东来）配真管理机制收尾。</p>
          </div>
        </details>` : '';

        // 构建主卡片内容
        let cardInner = '';
        let ansKey = '';

        if (item.kind === 'wr_write') {
          const draftKey = 'av.spark.wrdraft.' + item.id;
          let savedDraft = '';
          try { savedDraft = localStorage.getItem(draftKey) || ''; } catch (e) {}
          const charCount = savedDraft.replace(/\s+/g, '').length;
          const isProof = pickedKey === 'proof';
          const matHtml = (item.paras || []).map((p, i) => `<div class="sp-wr-p"><span class="sp-wr-pnum">${i + 1}</span><span>${esc(p)}</span></div>`).join('');

          cardInner = `
            <div class="sp-qhead">
              <span>${esc(item.nodeTitle)}</span>
              <span class="mono">${esc(item.shortTitle)}</span>
            </div>
            <div class="sp-wr-mat">${matHtml}</div>
            ${!isProof ? `
              <div class="sp-wr-bar">
                <span>先自己动笔写提纲或段落（纸上写完也可直接点击校对）</span>
                <span class="mono" id="spWrWc">${charCount} 字</span>
              </div>
              <textarea class="sp-wr-ta" id="spWrTa" placeholder="${esc(item.placeholder || '')}">${esc(savedDraft)}</textarea>
              <div class="sp-actbar">
                <button type="button" class="sp-btn-ghost" id="spSkip">${SVG.swap}<span>换一篇</span></button>
                <button type="button" class="sp-btn-pri" id="spWrCheck">写完了 · 对照校对</button>
              </div>
            ` : `
              ${savedDraft.trim() ? `<div class="sp-wr-bar"><span>你的草稿（${charCount} 字）</span></div><div class="sp-wr-echo">${esc(savedDraft)}</div>` : ''}
              ${item.benchmarkHtml || ''}
              <div class="sp-wr-checks">
                ${(item.checks || []).map(ck => `<label><input type="checkbox"><span>${esc(ck)}</span></label>`).join('')}
              </div>
              <div class="sp-wr-grade">
                <button type="button" class="sp-btn-ghost" id="spWrRetry">待打磨 · 下一篇</button>
                <button type="button" class="sp-btn-pri" id="spWrPass">${SVG.check}<span>校对达标 · 下一篇</span></button>
              </div>
            `}
          `;
        } else {
          let stemHtml = '', passageHtml = '', condsHtml = '', optsList = [];
          if (subj === 'math' || subj === 'logic') {
            const q = item.raw;
            stemHtml = q.stem || '';
            if (q.fig) stemHtml += `<img class="fig" src="${esc(q.fig)}" alt="题目配图">`;
            if (q.kind === 'cond') {
              condsHtml = `<div class="sp-conds"><div><b>(1)</b> ${q.c1 || ''}</div><div><b>(2)</b> ${q.c2 || ''}</div></div>`;
              const cOpts = ['条件(1)充分，但条件(2)不充分', '条件(2)充分，但条件(1)不充分', '条件(1)和(2)单独都不充分，但联合起来充分', '条件(1)充分，条件(2)也充分', '条件(1)和(2)单独都不充分，联合起来也不充分'];
              optsList = cOpts.map((t, i) => ({ k: 'ABCDE'[i], t }));
            } else {
              optsList = (q.opts || []).map((t, i) => ({ k: 'ABCDE'[i], t: String(t).replace(/^[A-E][.\s、]+/, '') }));
            }
            ansKey = q.ans;
          } else if (item.kind === 'wr_mcq') {
            stemHtml = esc(item.stem || '');
            passageHtml = item.excerpt ? `<div class="sp-passage">${esc(item.excerpt)}</div>` : '';
            optsList = item.opts || [];
            ansKey = item.ans;
          } else if (item.kind === 'e2_slice') {
            const it = item.raw;
            if (it.sec === 'reading' || (it.sec === 'partb' && it.paras)) {
              passageHtml = `<div class="sp-passage is-en">${(it.paras || []).map(p => `<div style="margin-bottom:8px">${esc(p.text || '')}</div>`).join('')}</div>`;
            } else if (it.sec === 'cloze') {
              passageHtml = `<div class="sp-passage is-en">${it.topicSent ? `<div style="color:#8b97b0;margin-bottom:6px">${esc(it.topicSent)}</div>` : ''}<div>${it.sliceHtml || ''}</div></div>`;
            }
            stemHtml = it.stem ? esc(it.stem) : (it.sec === 'cloze' ? `完形填空第 ${it.n} 题：请选择最贴合语境锚点的选项` : '');
            optsList = it.sec === 'partb'
              ? (it.pool || []).map(o => ({ k: o.k, t: o.t }))
              : (it.opts || []).map(raw => {
                  const m = String(raw).match(/^([A-Z])[.\s、]+([\s\S]*)$/);
                  return m ? { k: m[1], t: m[2] } : { k: raw.slice(0, 1), t: raw };
                });
            ansKey = it.ans;
          }

          let solHtml = '';
          if (revealed) {
            if ((subj === 'math' || subj === 'logic') && H.formatSol) {
              solHtml = H.formatSol(subj, item.raw, pickedKey);
            } else if (item.kind === 'wr_mcq') {
              solHtml = item.explainHtml || '';
            } else if (item.kind === 'e2_slice') {
              const p = item.plus;
              if (p && item.raw.sec === 'reading') {
                solHtml = `<div class="sol-plus-hero"><div class="sol-plus-h"><b>原文最小依据 · 决断</b><span>${esc(fmtLoc(p.loc || ''))}</span></div>
                  <div class="sol-plus-row"><em>依据</em><p style="font-family:Georgia,serif">${(p.minBasis || []).map(esc).join('<br>')}</p></div>
                  ${p.ignoreNoise ? `<div class="sol-plus-row"><em>去噪</em><p>${esc(p.ignoreNoise)}</p></div>` : ''}
                  <div class="sol-plus-row"><em>决断</em><p>${esc(p.decision || '')}</p></div>
                </div>`;
              } else if (p && item.raw.sec === 'cloze') {
                solHtml = `<div class="sol-plus-hero"><div class="sol-plus-h"><b>完形锚点 · 秒杀</b><span>${esc(p.type || '')}</span></div>
                  <div class="sol-plus-row"><em>锚点</em><p>${esc(p.cue || '')}</p></div>
                  <div class="sol-plus-row"><em>秒杀</em><p>${esc(p.tip || '')}</p></div>
                </div>`;
              } else {
                solHtml = `<div class="sol-plus-hero"><div class="sol-plus-h"><b>核心解析</b><span>${esc(item.raw.arch || '')}</span></div>
                  <div class="sol-plus-row"><em>要点</em><p>${esc(item.raw.key || item.raw.dwhy || '与原文定位句一致')}</p></div>
                </div>`;
              }
            }
          }

          let lockBannerHtml = '';
          if (revealed && lastRes) {
            if (lastRes.lockedNow) {
              lockBannerHtml = `<div class="sp-lock-banner is-locked">${SVG.lock}<span>已锁定（0/2）· 不可手动移除，连对另外 2 道「${esc(lastRes.lockedNow.typeLabel)}」同类题自动解锁</span></div>`;
            } else if (lastRes.unlockedNow && lastRes.unlockedNow.length) {
              lockBannerHtml = `<div class="sp-lock-banner is-unlocked">${SVG.unlock}<span>错题锁已破除 · 同类 2 题通关，段位分已释放</span></div>`;
            } else if (lastRes.lockProgress && lastRes.lockProgress.length) {
              const lk = lastRes.lockProgress[0];
              lockBannerHtml = `<div class="sp-lock-banner is-unlocked">${SVG.unlock}<span>同型破锁进度 ${(lk.solvedIds || []).length}/${lk.need || 2} · 再对 1 道同类题即可解除锁定</span></div>`;
            }
          }

          const isOk = revealed && pickedKey === ansKey;
          const synthHtml = revealed ? buildSynthesisHtml(subj, item, curNode) : '';

          cardInner = `
            <div class="sp-qhead">
              <span>${esc(curNode.title)}${revealed ? ' · ' + esc(item.typeLabel) : ''}</span>
              <span class="mono">${esc(item.shortTitle)}</span>
            </div>
            ${passageHtml}
            ${stemHtml ? `<div class="sp-qstem">${stemHtml}</div>` : ''}
            ${condsHtml}
            <div class="sp-opts">
              ${optsList.map(o => {
                let cls = 'sp-opt';
                if (revealed) {
                  if (o.k === ansKey) cls += ' is-ok';
                  else if (o.k === pickedKey) cls += ' is-bad';
                  else cls += ' is-dim';
                }
                return `<button type="button" class="${cls}" data-sp-opt="${esc(o.k)}" ${revealed ? 'disabled' : ''}>
                  <span class="sp-opt-k">${esc(o.k)}</span>
                  <span>${subj === 'math' || subj === 'logic' ? o.t : esc(o.t)}</span>
                </button>`;
              }).join('')}
            </div>
            <div class="sp-actbar">
              ${revealed
                ? `<span class="sp-verdict ${isOk ? 'is-ok' : 'is-bad'}">${isOk ? SVG.check : SVG.cross}<span>${isOk ? '回答正确' : `误选 ${esc(pickedKey)} · 正解 ${esc(ansKey)}`}</span></span>
                   <button type="button" class="sp-btn-pri" id="spNext"><span>下一题</span>${SVG.arrowR}</button>`
                : `<span class="sp-ver">${SPARK_VER}</span>
                   <button type="button" class="sp-btn-ghost" id="spSkip">${SVG.swap}<span>换一题</span></button>`}
            </div>
            ${lockBannerHtml}
            ${revealed && (solHtml || synthHtml) ? `<div class="sp-sol">${solHtml}${synthHtml}</div>` : ''}
          `;
        }

        app.innerHTML = `<section class="sp-studio">
          <div class="sp-bar">
            <div class="sp-bar-l">
              <a class="sp-back" href="#/spark">${SVG.chevL}<span>火种</span></a>
              <span class="sp-bar-subj">${esc(meta.name)}</span>
            </div>
            <div class="sp-bar-r">
              ${themeBtnHtml()}
              <span class="sp-mode-pill${curPick.isLock ? ' is-lock' : ''}">${esc(curPick.reason || '路线推进')}</span>
              ${locks.length ? `<button type="button" class="sp-lock-btn" id="spToggleLocks" title="查看错题封印">${SVG.lock}<span>${locks.length}</span></button>` : ''}
              <span class="sp-score-chip sp-t-${tier.key}"><i class="sp-gem" aria-hidden="true"></i>${sc}</span>
            </div>
          </div>

          ${railHtml}
          ${lockDrawerHtml}
          ${lensHtml}
          ${wrBriefHtml}

          <article class="sp-card">${cardInner}</article>
        </section>`;

        document.title = `${meta.name} · 火种计划`;
        if (subj === 'math' || subj === 'logic') typesetEl(app);

        // 事件绑定：切换路线节点
        app.querySelectorAll('[data-sp-node]').forEach(btn => {
          btn.onclick = () => {
            const nid = btn.dataset.spNode;
            activeNodeId = nid;
            activeLockId = '';
            showLocks = false;
            curPick = pickNextSpark(subj, pool, { nodeId: nid });
            pickedKey = '';
            lastRes = null;
            startedAt = Date.now();
            window.scrollTo(0, 0);
            draw();
          };
        });

        const togLockBtn = app.querySelector('#spToggleLocks');
        if (togLockBtn) togLockBtn.onclick = () => { showLocks = !showLocks; draw(); };

        app.querySelectorAll('[data-sp-focus-lock]').forEach(btn => {
          btn.onclick = () => {
            activeLockId = btn.dataset.spFocusLock;
            showLocks = false;
            curPick = pickNextSpark(subj, pool, { lockId: activeLockId });
            pickedKey = '';
            lastRes = null;
            startedAt = Date.now();
            window.scrollTo(0, 0);
            draw();
          };
        });

        const goNext = () => {
          const stillLock = (activeLockId && SP.subjs[subj].locks[activeLockId]) ? activeLockId : '';
          curPick = pickNextSpark(subj, pool, { nodeId: stillLock ? '' : activeNodeId, lockId: stillLock, excludeId: item.id });
          if (curPick && curPick.item && curPick.item.nodeId && !stillLock && !activeNodeId) activeNodeId = curPick.item.nodeId;
          pickedKey = '';
          lastRes = null;
          startedAt = Date.now();
          window.scrollTo(0, 0);
          draw();
        };

        bindThemeBtn(app);

        if (item.kind === 'wr_write') {
          const draftKey = 'av.spark.wrdraft.' + item.id;
          const ta = app.querySelector('#spWrTa');
          const wc = app.querySelector('#spWrWc');
          if (ta) {
            ta.oninput = () => {
              try { localStorage.setItem(draftKey, ta.value); } catch (e) {}
              if (wc) wc.textContent = ta.value.replace(/\s+/g, '').length + ' 字';
            };
          }
          const chkBtn = app.querySelector('#spWrCheck');
          if (chkBtn) chkBtn.onclick = () => { pickedKey = 'proof'; draw(); };
          const skBtn = app.querySelector('#spSkip');
          if (skBtn) skBtn.onclick = goNext;
          const passBtn = app.querySelector('#spWrPass');
          if (passBtn) passBtn.onclick = () => {
            const sec = Math.max(10, (Date.now() - startedAt) / 1000);
            const res = recordSparkAnswer('writing', item, true, sec, pool);
            if (res.tierUp) toast(`写作晋升 ${res.tierUp.label}（${res.newScore}分）`);
            else toast('已完成校对');
            goNext();
          };
          const retryBtn = app.querySelector('#spWrRetry');
          if (retryBtn) retryBtn.onclick = () => {
            const sec = Math.max(10, (Date.now() - startedAt) / 1000);
            recordSparkAnswer('writing', item, false, sec, pool);
            toast('已记入待打磨，稍后复练');
            goNext();
          };
        } else {
          app.querySelectorAll('[data-sp-opt]').forEach(btn => {
            btn.onclick = () => {
              if (pickedKey) return;
              pickedKey = btn.dataset.spOpt;
              const ok = pickedKey === ansKey;
              const sec = Math.max(1, (Date.now() - startedAt) / 1000);
              lastRes = recordSparkAnswer(subj, item, ok, sec, pool);
              if (lastRes.tierUp) toast(`${meta.name}晋升 ${lastRes.tierUp.label}（${lastRes.newScore}分）`);
              else if (lastRes.unlockedNow.length) toast('错题锁已破除');
              else if (lastRes.lockProgress.length) toast('同型破锁进度 1/2');
              else if (lastRes.lockedNow) toast('已锁定错题，需连对 2 道同类题解锁');
              draw();
            };
          });
          const nx = app.querySelector('#spNext');
          const sk = app.querySelector('#spSkip');
          if (nx) nx.onclick = goNext;
          if (sk) sk.onclick = goNext;
        }
      };

      draw();
    }).catch(() => {
      app.innerHTML = `<section class="sp-studio"><a class="sp-back" href="#/spark">${SVG.chevL}<span>火种</span></a><div class="sp-card" style="margin-top:14px">题库加载失败，请刷新重试。</div></section>`;
    });
  }

  window.renderSpark = function (h) {
    const app = getApp();
    if (!app) return;
    SP = loadSparkState();
    applySparkTheme();
    const parts = Array.isArray(h) ? h : String(location.hash || '#/spark').replace(/^#\/?/, '').split('/');
    const subj = parts[1] || '';
    const act = parts[2] || '';
    const param = parts[3] ? decodeURIComponent(parts[3]) : '';
    if (!subj) { renderHub(app); return; }
    if (act === 'unlock') { renderStudio(app, subj, '', param); return; }
    if (act === 'play') { renderStudio(app, subj, param, ''); return; }
    renderStudio(app, subj, '', '');
  };

  window.AV_SPARK = {
    version: SPARK_VER,
    getTier,
    getState: () => SP,
    resetForTest: () => {
      SP = { v: 1, subjs: { math: emptySubj(), logic: emptySubj(), writing: emptySubj(), e2: emptySubj() }, rec: { items: {}, types: {} } };
      saveSpark();
      return SP;
    },
    recordSparkAnswer,
    pickNextSpark,
    buildPool,
    ROUTES
  };
})();
