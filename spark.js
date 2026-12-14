/* avanger · 火种计划 v2.2（1天冲刺 · 纸笔伴侣写作台 + 英语二4外壳积木/16年攻防沙盒 + 电脑左右分屏） */
(function () {
  'use strict';

  const SPARK_VER = '火种计划 v2.2';
  const STORE_KEY = 'av.spark.v1';
  const SPLIT_KEY = 'av.spark.split';

  /* ───────────── 外观：黑曜石（默认）/ 亮色 ───────────── */
  const THEME_KEY = 'av.spark.theme';
  const LIGHT_THEME_COLOR = '#f5f6f8';
  const DARK_THEME_COLOR = '#0b0d13';
  function getSparkTheme() {
    try { return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; }
  }
  function inSpark() { return document.documentElement.classList.contains('in-spark'); }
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
  (function watchSparkRoute() {
    try {
      const root = document.documentElement;
      new MutationObserver(() => {
        applySparkTheme();
        if (!inSpark() && window.__spKeyClean) { window.__spKeyClean(); window.__spKeyClean = null; }
      }).observe(root, { attributes: true, attributeFilter: ['class'] });
      document.querySelectorAll('meta[name="theme-color"]').forEach(m => {
        new MutationObserver(syncSparkThemeColor).observe(m, { attributes: true, attributeFilter: ['content', 'media'] });
      });
    } catch (e) {}
  })();

  /* 统一 1.5px 描边几何 SVG 图标（零 emoji） */
  const SVG = {
    check: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4 6.5 11.7 13 4.8"/></svg>',
    cross: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5"/></svg>',
    chevL: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5 5.5 8 10 12.5"/></svg>',
    arrowL: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 8h-9M7.5 4l-4 4 4 4"/></svg>',
    arrowR: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8h9M8.5 4l4 4-4 4"/></svg>',
    swap: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h9l-2.5-2.5M13 10H4l2.5 2.5"/></svg>',
    history: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8a5 5 0 1 0 1.5-3.6L3 6"/><path d="M3 3.2V6h2.8"/><path d="M8 5.2V8l2 1.2"/></svg>',
    redo: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.5-3.6L13 6"/><path d="M13 3.2V6h-2.8"/></svg>',
    bolt: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.8 1.8 3.6 9h3.4l-.8 5.2L12.4 7H9l-.2-5.2Z"/></svg>'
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

  function cleanBrand(s) {
    return String(s == null ? '' : s)
      .replace(/[\uff08(]\s*(?:\u516b\u54e5|\u6797\u658c|\u8239\u957f|\u7426\u54e5|\u80e1\u51ef|\u6309\u516b\u54e5|\u65af\u5927\u6797|\u7b2c\u4e00\u6bb5\u4e3a\u516b\u54e5)[^\uff09)]*[\uff09)]/g, '')
      .replace(/(?:\u516b\u54e5|\u6797\u658c|\u8239\u957f|\u7426\u54e5|\u80e1\u51ef)(?:\u8001\u5e08|smile|\u539f\u6587|\u4f53\u7cfb|\u80cc\u8bf5\u53e5|\u539f\u521b|\u53e5\u5f0f)?/gi, '')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  }

  /* ───────────── 1. 持久化状态 ───────────── */
  function emptySubj() {
    return {
      score: 0, nodes: {}, answered: {}, history: [], curId: '',
      estDelta: 0, streakOk: 0, streakBad: 0, recentIds: [], recentTypes: [],
      turn: 0, dueQueue: [], drillOk: {}
    };
  }
  function loadSparkState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (raw && raw.v === 1 && raw.subjs) {
        SUBJS.forEach(s => {
          const cur = raw.subjs[s.id] ? Object.assign(emptySubj(), raw.subjs[s.id]) : emptySubj();
          cur.nodes = cur.nodes || {};
          cur.answered = cur.answered || {};
          cur.history = Array.isArray(cur.history) ? cur.history.slice(-150) : [];
          cur.curId = typeof cur.curId === 'string' ? cur.curId : '';
          cur.estDelta = Number(cur.estDelta) || 0;
          cur.turn = Number(cur.turn) || 0;
          cur.dueQueue = Array.isArray(cur.dueQueue) ? cur.dueQueue.slice(-8) : [];
          cur.drillOk = (cur.drillOk && typeof cur.drillOk === 'object') ? cur.drillOk : {};
          delete cur.locks;
          delete cur.unlocked;
          raw.subjs[s.id] = cur;
        });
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

  /* ───────────── 2. 四科学习路线节点 ───────────── */
  const ROUTES = {
    math: [
      { id: 'm-n1', no: '1', short: '应用题', title: '应用题 · 比例与极值', weight: 18, target: 4,
        topics: ['m-ratio', 'm-work', 'm-move', 'm-avg', 'm-eqapp'], models: ['M01', 'M05'] },
      { id: 'm-n2', no: '2', short: '代数函数', title: '代数 · 实数、函数与不等式', weight: 17, target: 4,
        topics: ['m-real', 'm-alg', 'm-ineq'], models: ['M04', 'M08'] },
      { id: 'm-n3', no: '3', short: '数列数论', title: '数论与数列 · 整数约束与递推', weight: 17, target: 4,
        topics: ['m-seq', 'm-real'], models: ['M06', 'M04'] },
      { id: 'm-n4', no: '4', short: '几何综合', title: '几何 · 平面、解析与立体', weight: 17, target: 4,
        topics: ['m-plane', 'm-ana', 'm-solid'], models: ['M02', 'M07', 'M10'] },
      { id: 'm-n5', no: '5', short: '排组概率', title: '数据分析 · 排列组合与概率', weight: 16, target: 4,
        topics: ['m-comb', 'm-prob', 'm-stat'], models: ['M09', 'M03'] },
      { id: 'm-n6', no: '6', short: '条件充分', title: '条件充分性判断专项', weight: 15, target: 4,
        topics: ['m-ratio', 'm-eqapp', 'm-ineq', 'm-seq', 'm-plane', 'm-ana', 'm-prob'], models: ['M03', 'M09', 'M10'],
        kindFilter: 'cond' }
    ],
    logic: [
      { id: 'l-n1', no: '1', short: '形式逻辑', title: '形式逻辑 · 假言串联与真假话', weight: 17, target: 4,
        topics: ['l-cond', 'l-truth'] },
      { id: 'l-n2', no: '2', short: '支持假设', title: '论证推理 · 支持与必要假设', weight: 18, target: 4,
        topics: ['l-sup', 'l-assm'] },
      { id: 'l-n3', no: '3', short: '削弱解释', title: '论证推理 · 削弱与双面解释', weight: 17, target: 4,
        topics: ['l-weak', 'l-expl'] },
      { id: 'l-n4', no: '4', short: '匹配分组', title: '分析推理 · 匹配与分组选派', weight: 18, target: 4,
        topics: ['l-match'] },
      { id: 'l-n5', no: '5', short: '排序数量', title: '分析推理 · 排序与数量约束', weight: 15, target: 4,
        topics: ['l-order', 'l-num'] },
      { id: 'l-n6', no: '6', short: '结构推论', title: '综合 · 结构相似与推论概括', weight: 15, target: 4,
        topics: ['l-struct', 'l-infer'] }
    ],
    writing: [
      { id: 'w-n1', no: '1', short: '论效', title: '论证有效性分析', weight: 40, target: 3 },
      { id: 'w-n2', no: '2', short: '论说', title: '论说文', weight: 40, target: 3 },
      { id: 'w-n3', no: '3', short: '方法', title: '写作方法与自检', weight: 20, target: 1 }
    ],
    /* 权重按考场真实分值排：阅读 40 / 完形 10 / 作文 25 / 翻译 15 / 新题型 10 = 100 */
    e2: [
      { id: 'e-n1', no: '1', short: '阅读细节', title: '阅读 · 细节定位与同义替换', weight: 14, target: 4,
        sec: 'reading', archs: ['细节定位', '同义替换'] },
      { id: 'e-n2', no: '2', short: '推断因果', title: '阅读 · 跨句推断与因果对比', weight: 13, target: 4,
        sec: 'reading', archs: ['跨句跨段推断', '因果与对比'] },
      { id: 'e-n3', no: '3', short: '主旨例证', title: '阅读 · 态度主旨与例证题', weight: 13, target: 4,
        sec: 'reading', archs: ['态度与主旨', '词义与例证'] },
      { id: 'e-n4', no: '4', short: '完形主力', title: '完形 · 固定搭配与逻辑连接', weight: 6, target: 4,
        sec: 'cloze', clozeTypes: ['固定搭配', '逻辑连接'] },
      { id: 'e-n5', no: '5', short: '完形复现', title: '完形 · 复现照应与情感主旨', weight: 4, target: 4,
        sec: 'cloze', clozeTypes: ['复现照应', '情感主旨', '反差对照', '常识词义'] },
      { id: 'e-n6', no: '6', short: '作文', title: '英语二作文 · 25 分', weight: 25, target: 4,
        sec: 'e2_writing' },
      { id: 'e-n7', no: '7', short: '翻译', title: '翻译 · 逐句顺译（2021–2025 真题）', weight: 15, target: 4,
        sec: 'trans' },
      { id: 'e-n8', no: '8', short: '新题型', title: '新题型 · 多项对应与小标题', weight: 10, target: 4,
        sec: 'partb' }
    ]
  };

  /* ───────────── 3. 主站账本双向同步与真实满分预估（数学/75 · 逻辑/60 · 写作/65 · 英语二/100） ───────────── */
  function readJSON(key, fb) {
    try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? fb : v; } catch (e) { return fb; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function calcE2OuterEst() {
    const myans = readJSON('e2.myans', {}) || {};
    const wrong = readJSON('e2.wrong.v1', {}) || {};
    let sumW = 0, okW = 0, objDone = 0;
    Object.keys(myans).forEach(y => {
      const yr = parseInt(y, 10);
      if (yr < 2010 || yr > 2026 || !myans[y] || typeof myans[y] !== 'object') return;
      Object.keys(myans[y]).forEach(nStr => {
        const n = parseInt(nStr, 10);
        if (n < 1 || n > 45 || !myans[y][nStr]) return;
        const w = n <= 20 ? 0.5 : 2.0;
        objDone++;
        sumW += w;
        if (!wrong[`${yr}-${n}`]) okW += w;
      });
    });
    const priorAcc = 0.58, priorW = 12;
    const obj60 = ((okW + priorAcc * priorW) / (sumW + priorW)) * 60;

    const wrSpark = readJSON('e2.wr2.spark', {}) || {};
    const wrDone = Object.keys(wrSpark).length;
    const drillDone = Object.keys((SP && SP.subjs && SP.subjs.e2 && SP.subjs.e2.drillOk) || {}).length;
    const wr25 = 14.0 + Math.min(8.5, wrDone * 0.9 + drillDone * 0.25);

    const transMap = readJSON('e2.trans.v1', {}) || {};
    const transDone = Object.keys(transMap).filter(k => String(transMap[k] || '').trim()).length;
    const tr15 = 8.5 + Math.min(4.5, transDone * 0.6);

    const total100 = obj60 + wr25 + tr15;
    return { est: +total100.toFixed(1), max: 100, done: objDone + wrDone + drillDone + transDone };
  }

  function calcWritingOuterEst() {
    const wr = readJSON('gzb.wr.v1', {}) || {};
    const done = Object.keys(wr.read || {}).length;
    const est65 = 38 + Math.min(22, done * 2.2);
    return { est: +est65.toFixed(1), max: 65, done };
  }

  function getOuterAll() {
    const H = window.AV_HOST || {};
    const base = (typeof H.getOuterStats === 'function') ? H.getOuterStats() : {
      math: { est: 37.5, max: 75, done: 0 },
      logic: { est: 30.0, max: 60, done: 0 }
    };
    return {
      math: base.math,
      logic: base.logic,
      writing: calcWritingOuterEst(),
      e2: calcE2OuterEst()
    };
  }

  function syncOuterLedger(subj, item, ok, pickedKey, sec, draftText) {
    const H = window.AV_HOST || {};
    let delta = 0;
    if ((subj === 'math' || subj === 'logic') && typeof H.syncAnswer === 'function' && item.raw) {
      const r = H.syncAnswer(subj, item.raw, pickedKey, sec);
      if (r && typeof r.delta === 'number') delta = r.delta;
    } else if (subj === 'e2' && item.kind === 'e2_slice' && item.raw) {
      const it = item.raw;
      const yr = String(it.y || ''), n = String(it.n || '');
      if (yr && n && Number(n) >= 1 && Number(n) <= 45) {
        const before = calcE2OuterEst().est;
        const myans = readJSON('e2.myans', {}) || {};
        myans[yr] = myans[yr] || {};
        myans[yr][n] = pickedKey;
        writeJSON('e2.myans', myans);

        const wrong = readJSON('e2.wrong.v1', {}) || {};
        const wid = `${yr}-${n}`;
        if (ok) delete wrong[wid];
        else wrong[wid] = Date.now();
        writeJSON('e2.wrong.v1', wrong);

        const sl = readJSON('e2.slice.v1', {}) || {};
        sl.seen = sl.seen || {};
        sl.seen[wid] = { ok: !!ok, at: Date.now() };
        writeJSON('e2.slice.v1', sl);

        const after = calcE2OuterEst().est;
        delta = +(after - before).toFixed(2);
      }
    } else if (subj === 'e2' && (item.kind === 'e2_sandbox' || item.kind === 'e2_write') && ok) {
      const before = calcE2OuterEst().est;
      const wMap = readJSON('e2.wr2.spark', {}) || {};
      wMap[item.id] = Date.now();
      writeJSON('e2.wr2.spark', wMap);
      const after = calcE2OuterEst().est;
      delta = +(after - before).toFixed(2);
    } else if (subj === 'writing' && item.kind === 'wr_write' && item.realId) {
      const before = calcWritingOuterEst().est;
      const wr = readJSON('gzb.wr.v1', {}) || {};
      wr.read = wr.read || {};
      if (ok) wr.read[item.realId] = Date.now();
      writeJSON('gzb.wr.v1', wr);
      const after = calcWritingOuterEst().est;
      delta = +(after - before).toFixed(2);
    }
    if (delta) {
      SP.subjs[subj].estDelta = +((Number(SP.subjs[subj].estDelta) || 0) + delta).toFixed(2);
    }
    return delta;
  }

  /* ───────────── 4. 熟练度计分 & 刷题记录 ───────────── */
  function recalcSubjectScore(subj) {
    const st = SP.subjs[subj];
    const nodes = ROUTES[subj] || [];
    let raw = 0;
    nodes.forEach(nd => {
      const rec = st.nodes[nd.id] || { okIds: [] };
      const cnt = Array.isArray(rec.okIds) ? rec.okIds.length : 0;
      raw += nd.weight * Math.min(1, cnt / (nd.target || 4));
    });
    st.score = Math.max(0, Math.min(100, Math.round(raw)));
    return st.score;
  }

  function recordSparkAnswer(subj, item, ok, sec, pool, extra) {
    extra = extra || {};
    const st = SP.subjs[subj];
    const now = Date.now();
    const stdSec = item.stdSec || 60;
    const dwellRatio = Math.max(0.1, (sec || 25) / stdSec);
    const isPseudo = ok && dwellRatio > 1.35;
    const prevScore = st.score;
    const prevTier = getTier(prevScore);

    st.turn = (st.turn || 0) + 1;

    // 1. 短时冲刺 FSRS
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

    // 3. Flow + 3 题短时回捞队列（无锁）
    st.dueQueue = Array.isArray(st.dueQueue) ? st.dueQueue : [];
    if (ok) {
      st.streakOk = (st.streakOk || 0) + 1;
      st.streakBad = 0;
      st.dueQueue = st.dueQueue.filter(q => q.id !== item.id && q.typeKey !== item.typeKey);
    } else {
      st.streakOk = 0;
      st.streakBad = (st.streakBad || 0) + 1;
      if (!st.dueQueue.some(q => q.id === item.id)) {
        st.dueQueue.push({ id: item.id, typeKey: item.typeKey, kind: item.kind, dueTurn: st.turn + 3 });
        if (st.dueQueue.length > 6) st.dueQueue.shift();
      }
    }
    st.recentIds = [item.id].concat((st.recentIds || []).filter(x => x !== item.id)).slice(0, 24);
    st.recentTypes = [item.typeKey].concat((st.recentTypes || []).filter(x => x !== item.typeKey)).slice(0, 8);
    st.answered[item.id] = { ok: !!ok, at: now, nodeId: item.nodeId };

    if (ok && item.nodeId) {
      const nd = st.nodes[item.nodeId] || { okIds: [] };
      if (nd.okIds.indexOf(item.id) < 0) nd.okIds.push(item.id);
      st.nodes[item.nodeId] = nd;
    }

    // 4. 刷题历史（持久化最近 150 条）
    st.history = Array.isArray(st.history) ? st.history : [];
    st.history.push({
      id: item.id,
      nodeId: item.nodeId || '',
      shortTitle: item.shortTitle || item.id,
      typeLabel: item.typeLabel || '',
      ok: !!ok,
      pickedKey: extra.pickedKey || '',
      ansKey: extra.ansKey || '',
      at: now
    });
    if (st.history.length > 150) st.history = st.history.slice(-150);

    // 5. 同步主站账本与真实预估分
    const outerDelta = syncOuterLedger(subj, item, ok, extra.pickedKey || '', sec, extra.draft || '');
    const newScore = recalcSubjectScore(subj);
    const newTier = getTier(newScore);
    saveSpark();

    return {
      ok, isPseudo, prevScore, newScore, outerDelta,
      tierUp: newTier.key !== prevTier.key && newScore > prevScore ? newTier : null
    };
  }

  /* ───────────── 5. 1 天极限冲刺推荐引擎（SparkRecEngine v2.1） ───────────── */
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
    if (!pool || !pool.length) return { item: null, reason: '' };
    const st = SP.subjs[subj];
    const now = Date.now();
    const excludeId = opts.excludeId || '';

    let scoped = opts.nodeId ? pool.filter(x => x.nodeId === opts.nodeId) : pool;
    if (opts.kindFilter) {
      const kf = scoped.filter(x => x.kind === opts.kindFilter);
      if (kf.length) scoped = kf;
    }
    if (!scoped.length) scoped = pool;

    // 1. 3 题短时回捞（弱点同型或错过的 36 句默写）
    const dueList = (st.dueQueue || []).filter(d => (st.turn || 0) >= (d.dueTurn || 0));
    if (dueList.length) {
      const due = dueList[0];
      const hit = scoped.find(x => x.typeKey === due.typeKey && x.id !== due.id && x.id !== excludeId && !(st.answered[x.id] && st.answered[x.id].ok));
      if (hit) return { item: hit, reason: '短时回捞' };
    }

    // 2. 管综写作按最新年份顺序冲刺（2026 -> 2025 -> 2024...）
    if (subj === 'writing') {
      const fresh = scoped
        .filter(x => x.id !== excludeId && !(st.answered[x.id] && st.answered[x.id].ok))
        .sort((a, b) => (b.y || 0) - (a.y || 0));
      if (fresh.length) return { item: fresh[0], reason: '近年优先' };
    }

    const nodes = ROUTES[subj] || [];
    const nodeIdxMap = {};
    const nodeUnfinished = {};
    nodes.forEach((nd, i) => {
      nodeIdxMap[nd.id] = i;
      const doneN = ((st.nodes[nd.id] && st.nodes[nd.id].okIds) || []).length;
      nodeUnfinished[nd.id] = doneN < nd.target;
    });
    const firstUnfinishedIdx = nodes.findIndex(nd => nodeUnfinished[nd.id]);

    const recentSet = new Set((st.recentIds || []).slice(0, 12));
    const recentTypeHead = (st.recentTypes || []).slice(0, 2);
    const lastWrongType = st.streakBad > 0 ? (st.recentTypes || [])[0] : '';
    const peerSet = lastWrongType ? getPeerTypes(subj, lastWrongType) : new Set();

    const typeTS = {};
    let best = null, bestScore = -1e9, bestChannel = '高频真题';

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
        if (x.typeKey === lastWrongType) chWeak = 1.05;
        else if (peerSet.has(x.typeKey)) chWeak = 0.82;
      } else if (typeMean < 0.62) {
        chWeak = (0.65 - typeMean) * 1.35;
      }

      if (typeTS[tKey] == null) typeTS[tKey] = sampleBetaApprox(alpha, beta);
      const seenN = ts ? ts.seen : 0;
      let chRoute = (1 - typeTS[tKey]) * 0.72 + 0.38 / Math.sqrt(seenN + 1);
      const nIdx = nodeIdxMap[x.nodeId] != null ? nodeIdxMap[x.nodeId] : 0;
      if (!opts.nodeId && firstUnfinishedIdx >= 0) {
        if (nIdx === firstUnfinishedIdx) chRoute += 0.72;
        else if (nodeUnfinished[x.nodeId]) chRoute += 0.28;
        else chRoute -= 0.75; // 已通关节点自动降权，推动 1 天全路线扫完
      }

      // 1 天冲刺近 5 年 + 2027 预测 + Plus 高密度解析强加权
      const yrBoost = (x.y || 0) >= 2027 ? 0.60 : ((x.y || 0) >= 2022 ? 0.55 : ((x.y || 0) >= 2020 ? 0.24 : 0));
      const chRoi = (x.hasPlus ? 0.68 : 0.12) + yrBoost + (!st.answered[x.id] ? 0.45 : 0);

      let channel = '高频真题', chanVal = chRoi;
      if (chRoute > chanVal) { chanVal = chRoute; channel = '路线推进'; }
      if (chWeak > chanVal) { chanVal = chWeak; channel = '弱点追击'; }
      if (chForget > chanVal) { chanVal = chForget; channel = '短时巩固'; }

      const zpd = Math.exp(-Math.pow(pHat - 0.74, 2) / (2 * 0.18 * 0.18));
      let score = chanVal * 0.68 + zpd * 0.36 + (x.hasPlus ? 0.22 : 0) + Math.random() * 0.08;

      if ((st.streakBad || 0) >= 2 && pHat >= 0.70 && pHat <= 0.94) {
        score += 0.92;
        channel = '节奏回稳';
      }
      if (recentSet.has(x.id)) score -= 2.2;
      if (!opts.nodeId && recentTypeHead.indexOf(x.typeKey) >= 0) score -= 0.28;
      if (st.answered[x.id] && st.answered[x.id].ok && !chForget) score -= 0.95;

      if (score > bestScore) {
        bestScore = score;
        best = x;
        bestChannel = channel;
      }
    }

    return { item: best || scoped[0], reason: bestChannel };
  }

  /* ───────────── 6. 数据加载与四科题池构建 ───────────── */
  const esc = s => (window.AV_HOST && window.AV_HOST.esc) ? window.AV_HOST.esc(s)
    : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function fmtLoc(s) {
    return String(s || '')
      .replace(/¶(\d+)·(\d+)/g, '第$1段第$2句')
      .replace(/¶(\d+)/g, '第$1段')
      .replace(/\+/g, ' · ');
  }

  function fmtRelTime(ts) {
    if (!ts) return '';
    const diff = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (diff < 60) return '刚刚';
    if (diff < 3600) return Math.floor(diff / 60) + '分钟前';
    if (diff < 86400) return Math.floor(diff / 3600) + '小时前';
    return Math.floor(diff / 86400) + '天前';
  }

  function fmtDemoEn(raw) {
    const clean = String(raw || '').replace(/\s*\([A-D]\d\)/g, '');
    return esc(clean).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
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
  function getVer() { return (window.UFILES && window.UFILES.b) || '26121414'; }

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
        const idle = window.requestIdleCallback || (fn => setTimeout(fn, 220));
        idle(() => { if (H.loadPatchBundle) H.loadPatchBundle(subj, d); });
        return d;
      });
    }
    if (subj === 'writing') {
      const pre = (window.__QS && window.__QS.wrReady) ? window.__QS.wrReady.catch(() => {}) : Promise.resolve();
      return pre.then(() => {
        const jobs = [];
        if (!window.WR) jobs.push(loadScript('writing-data.js?v=' + bv).catch(() => {}));
        if (!window.WRITING_METHOD) jobs.push(loadScript('writing-method-data.js?v=' + bv).catch(() => {}));
        if (!window.AV_WRITING_STRUCT) jobs.push(loadScript('patches/writing-structured.js?v=' + bv).catch(() => {}));
        if (!window.AV_WR_PLUS) jobs.push(loadScript('patches/writing-plus.js?v=' + bv).catch(() => {}));
        if (!window.AV_WR_1DAY) jobs.push(loadScript('patches/writing-1day.js?v=' + bv).catch(() => {}));
        if (!window.AV_WR_GOLD) jobs.push(loadScript('patches/writing-gold.js?v=' + bv).catch(() => {}));
        if (!window.AV_WR_CRAM) jobs.push(loadScript('patches/writing-cram.js?v=' + bv).catch(() => {}));
        return Promise.all(jobs);
      });
    }
    if (subj === 'e2') {
      const pre = (window.__QS && window.__QS.e2Ready) ? window.__QS.e2Ready.catch(() => {}) : Promise.resolve();
      return pre.then(() => {
        const jobs = [];
        if (!window.E2_SLICES) jobs.push(loadScript('patches/e2-slices.js?v=' + bv));
        if (!window.AV_E2_PLUS) jobs.push(loadScript('patches/e2-plus.js?v=' + bv).catch(() => {}));
        if (!window.E2_DEEP_UPGRADE) jobs.push(loadScript('patches/e2-deep-upgrade.js?v=' + bv).catch(() => {}));
        if (!window.AV_E2_WR_1DAY) jobs.push(loadScript('patches/e2-writing-1day.js?v=' + bv).catch(() => {}));
        if (!window.AV_E2_CRAM) jobs.push(loadScript('patches/e2-cram.js?v=' + bv).catch(() => {}));
        if (!window.AV_E2_TRANS_REF) jobs.push(loadScript('patches/e2-trans-ref.js?v=' + bv).catch(() => {}));
        return Promise.all(jobs);
      });
    }
    return Promise.resolve();
  }

  function copyText(txt) {
    const s = String(txt || '').trim();
    if (!s) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(() => toast('已复制到剪贴板')).catch(() => toast('复制失败'));
    } else {
      toast('当前浏览器不支持自动复制');
    }
  }

  function fmtTimer(sec) {
    const m = Math.floor(Math.max(0, sec) / 60);
    const s = Math.max(0, sec) % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function renderWr4ColorPara(p) {
    return `<div class="sp-wb-item">
      <div class="sp-wb-itop"><span class="sp-wb-num">${esc(p.tag || '分析段')}</span></div>
      <p class="sp-wb-p">
        <span class="sp-seg-claim">${esc(p.claim || '')}</span>
        <span class="sp-seg-issue">${esc(p.issue || '')}</span>
        <span class="sp-seg-merit">${esc(p.merit || '')}</span>
        <span class="sp-seg-ben">${esc(p.benefit || '')}</span>
      </p>
    </div>`;
  }

  function renderWr4LegendHtml() {
    return `<div class="sp-legend">
      <span><i style="background:#60a5fa"></i>段首分论点</span>
      <span><i style="background:#f59e0b"></i>客观不足/要求/困难</span>
      <span><i style="background:#10b981"></i>A 的客观优点</span>
      <span><i style="background:#a78bfa"></i>顺推主观好处</span>
    </div>`;
  }

  function renderChecklistCard(title, items, chkObj, attrKey, resetId) {
    const list = Array.isArray(items) ? items : [];
    const doneN = list.filter((_, i) => !!chkObj[String(i)]).length;
    return `<div class="sp-wb">
      <div class="sp-wb-head">
        <b>${esc(title)}</b>
        <span><span class="mono">${doneN}/${list.length}</span> <button type="button" class="sp-copy-btn" id="${esc(resetId)}" style="margin-left:6px">重置</button></span>
      </div>
      <div class="sp-chk-list">
        ${list.map((txt, i) => {
          const isObj = txt && typeof txt === 'object';
          const checked = !!chkObj[String(i)];
          return `<label class="sp-chk-row${checked ? ' is-checked' : ''}">
            <input type="checkbox" ${checked ? 'checked' : ''} data-chk="${esc(attrKey)}" data-cidx="${i}">
            <span>${isObj ? `<b>${esc(txt.title)}：</b>${esc(txt.rule)}` : esc(txt)}</span>
          </label>`;
        }).join('')}
      </div>
    </div>`;
  }

  /* 英语二客观题选项语义标签（对齐主站 e2-slice.js，克制配色） */
  const RED_WORDS = new Set(['however', 'yet', 'although', 'though', 'while', 'whereas', 'but', 'instead', 'otherwise', 'nevertheless', 'nonetheless', 'for example', 'for instance', 'such as', 'therefore', 'thus', 'hence', 'consequently', 'furthermore', 'moreover', 'besides', 'available', 'subject', 'against', 'toward', 'towards']);
  const GREEN_WORDS = new Set(['since', 'ever since', 'now that', 'what', 'about', 'if only', 'in case', 'lest', 'provided', 'providing', 'supposing', 'as to', 'with regard to']);
  function getE2OptTag(item, optText) {
    const clean = String(optText || '').trim().toLowerCase().replace(/[^a-z\s-]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return null;
    const U = window.E2_DEEP_UPGRADE;
    if (item.sec === 'cloze') {
      if (RED_WORDS.has(clean)) return { cls: 'is-hi', txt: '高频信号' };
      if (GREEN_WORDS.has(clean)) return { cls: 'is-lo', txt: '常见陪跑' };
      if (U && Array.isArray(U.clozeHighHits) && U.clozeHighHits.some(h => h.word === clean)) return { cls: 'is-hi', txt: '高频命中' };
      return null;
    }
    if (item.sec === 'reading' && U) {
      const words = clean.split(' ');
      const isAtt = item.arch === '态度与主旨' || /\b(attitude|tone|feel|regard|opinion)\b/i.test(item.stem || '');
      if (isAtt) {
        if (words.some(w => (U.attitudeBlacklist || []).includes(w))) return { cls: 'is-lo', txt: '态度慎选' };
        if (words.some(w => (U.attitudeWhitelist || []).includes(w))) return { cls: 'is-hi', txt: '高频态度' };
      }
    }
    return null;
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

  /* 写作：2021–2026 未污染原卷（论效用 AV_WR_GOLD · 论说融合 AV_WR_1DAY 立意与反向联想法）+ 4-Tab 方法破题台 */
  function buildWritingPool() {
    const P = window.AV_WR_PLUS || {};
    const years = P.years || {};
    const wrItems = (window.WR && Array.isArray(window.WR.items)) ? window.WR.items : [];
    const structMap = window.AV_WRITING_STRUCT || {};
    const GOLD = window.AV_WR_GOLD || {};
    const D1 = window.AV_WR_1DAY || null;
    const thesisMap = {};
    if (D1 && D1.tab3Ls && Array.isArray(D1.tab3Ls.thesisGz)) {
      D1.tab3Ls.thesisGz.forEach(t => { thesisMap[t.y] = t; });
    }
    const out = [];

    wrItems.filter(it => it.part === 'lz' && it.kind === '管综' && it.y >= 2021 && it.y <= 2026)
      .sort((a, b) => b.y - a.y)
      .forEach(it => {
        const g = GOLD[it.id] || null;
        const yp = years[it.y] && years[it.y].lz;
        const pts = Array.isArray(it.points) ? it.points : [];
        const essay = (g && g.essay) || (it.essay && Array.isArray(it.essay.paras) ? it.essay : null);
        const essayWords = (essay && essay.words) || (essay ? essay.paras.join('').replace(/\s+/g, '').length : 0);

        const benchmarkHtml = g ? `<div class="sp-wb">
          <div class="sp-wb-head">
            <b>真题逐段逻辑漏洞与采分拆解</b>
            <span>${it.y} 管综论效</span>
          </div>
          <div class="sp-wb-list">
            ${(g.rows || []).map((r, i) => `<div class="sp-wb-item">
              <div class="sp-wb-itop">
                <span class="sp-wb-num">0${i + 1}</span>
                <b>${esc(r.para)} · ${esc(r.flaw)}</b>
              </div>
              <div class="sp-wb-line"><em>推理链</em><span>${esc(r.chain)}</span></div>
              <div class="sp-wb-line"><em>采分点</em><span>${(r.points || []).map((x, k) => `${k + 1}. ${esc(x)}`).join('<br>')}</span></div>
            </div>`).join('')}
          </div>
          ${(g.pitfalls && g.pitfalls.length) ? `<div class="sp-wb-foot">
            <div class="sp-wb-line"><em>考场避坑</em><span>${g.pitfalls.map(esc).join('<br>')}</span></div>
          </div>` : ''}
        </div>` : (pts.length ? `<div class="sp-wb">
          <div class="sp-wb-head">
            <b>原卷采分漏洞（${pts.length} 处）</b>
            <span>${it.y} 管综论效</span>
          </div>
          <div class="sp-wb-list">
            ${pts.map((pt, i) => `<div class="sp-wb-item">
              <div class="sp-wb-itop"><span class="sp-wb-num">0${i + 1}</span><b>${esc(pt[0] || '推理漏洞')}</b></div>
              <p class="sp-wb-p">${esc(pt[1] || '')}</p>
            </div>`).join('')}
          </div>
        </div>` : '');

        const essayHtml = essay ? `<div class="sp-wb">
          <div class="sp-wb-head">
            <b>《${esc(essay.title || it.title)}》</b>
            <span>一类卷标杆示范 · 约 ${essayWords} 字</span>
          </div>
          <div class="sp-wr-essay">
            ${essay.paras.map(p => `<p>${esc(p)}</p>`).join('')}
          </div>
        </div>` : '';

        out.push({
          id: `spw-${it.id}`, realId: it.id, subj: 'writing', nodeId: 'w-n1',
          nodeTitle: '论效·拆题实战（2021–2026 原卷）',
          typeKey: 'wr-lz', typeLabel: '论效实战',
          shortTitle: `${it.y} 管综论效 · ${it.title}`,
          hasPlus: !!(g || yp), y: it.y, lv: 2, stdSec: 420,
          kind: 'wr_write', wrPart: 'lz', paras: it.material || [],
          benchmarkHtml,
          essayHtml
        });
      });

    wrItems.filter(it => it.part === 'ls' && it.kind === '管综' && it.y >= 2021 && it.y <= 2026)
      .sort((a, b) => b.y - a.y)
      .forEach(it => {
        const yp = years[it.y] && years[it.y].ls;
        const st = structMap[it.id] || {};
        const tm = thesisMap[it.y] || null;
        const shenti = Array.isArray(it.shenti) ? it.shenti : [];
        const silu = Array.isArray(it.silu) ? it.silu : [];
        const chains = (yp && yp.argChains) || [];
        const essay = it.essay && Array.isArray(it.essay.paras) ? it.essay : null;
        const essayWords = essay ? essay.paras.join('').replace(/\s+/g, '').length : 0;

        const officialThesisHtml = tm ? `<div class="sp-wb" style="margin-bottom:12px">
          <div class="sp-wb-head">
            <b>讲义标准中心论点（三步立意）</b>
            <span>${it.y} · ${esc(tm.type)}</span>
          </div>
          <div class="sp-wb-thesis">
            <em>推荐中心论点</em>
            <p><b>${esc(tm.thesis)}</b></p>
            <p class="sp-wb-sub">措施/品质：${esc(tm.act)} ｜ 目的：${esc(tm.goal)}</p>
          </div>
        </div>` : '';

        let assocDemoHtml = '';
        const presets = D1 && D1.tab3Ls && D1.tab3Ls.reverseAssoc && D1.tab3Ls.reverseAssoc.presets;
        if (presets) {
          if (it.y === 2026 && presets.personal && presets.personal.demo2Paras) {
            assocDemoHtml = `<div class="sp-wb" style="margin-bottom:12px">
              <div class="sp-wb-head"><b>反向“联想法”四色拆解 · 2026 示范</b><span>个人题 3 段</span></div>
              ${renderWr4LegendHtml()}
              <div class="sp-wb-list">${presets.personal.demo2Paras.map(renderWr4ColorPara).join('')}</div>
            </div>`;
          } else if (it.y === 2024 && presets.personal && presets.personal.paras) {
            assocDemoHtml = `<div class="sp-wb" style="margin-bottom:12px">
              <div class="sp-wb-head"><b>反向“联想法”四色拆解 · 2024 示范</b><span>个人题 3 段</span></div>
              ${renderWr4LegendHtml()}
              <div class="sp-wb-list">${presets.personal.paras.map(renderWr4ColorPara).join('')}</div>
            </div>`;
          }
        }

        const srcAnalysisHtml = (shenti.length || silu.length) ? `<div class="sp-wb">
          <div class="sp-wb-head">
            <b>原卷审题与行文思路</b>
            <span>${it.y} 管综论说</span>
          </div>
          ${shenti.length ? `<div class="sp-wb-thesis">
            <em>审题精析</em>
            ${shenti.map(s => `<p>${esc(s)}</p>`).join('')}
          </div>` : ''}
          ${silu.length ? `<div class="sp-wb-list">
            ${silu.map((s, idx) => `<div class="sp-wb-item">
              <div class="sp-wb-itop"><span class="sp-wb-num">0${idx + 1}</span><b>段落思路</b></div>
              <p class="sp-wb-p">${esc(s)}</p>
            </div>`).join('')}
          </div>` : ''}
        </div>` : '';

        const plusHtml = yp ? `<div class="sp-wb" style="margin-top:12px">
          <div class="sp-wb-head">
            <b>论证双链与参考案例</b>
            <span>${esc(st.matType || '拓展对照')}</span>
          </div>
          ${chains.length ? `<div class="sp-wb-list">
            ${chains.map((a, idx) => `<div class="sp-wb-item">
              <div class="sp-wb-itop"><span class="sp-wb-num">0${idx + 1}</span><b>${esc(a.angle)}</b></div>
              <div class="sp-wb-line"><em>论证链</em><span>${esc(a.chain)}</span></div>
            </div>`).join('')}
          </div>` : ''}
          <div class="sp-wb-foot">
            ${(st.redlines && st.redlines.length) ? `<div class="sp-wb-line"><em>防偏红线</em><span>${st.redlines.map(esc).join('<br>')}</span></div>` : ''}
            ${yp.mechanism ? `<div class="sp-wb-line"><em>落地做法</em><span>${esc(yp.mechanism.resistance)} → ${esc(yp.mechanism.solution)}</span></div>` : ''}
            ${(yp.cases && yp.cases.length) ? `<div class="sp-wb-line"><em>参考案例</em><span>${yp.cases.map(c => `[${esc(c.side)}例] ${esc(c.text)}`).join('<br>')}</span></div>` : ''}
          </div>
        </div>` : '';

        const essayHtml = essay ? `<div class="sp-wb">
          <div class="sp-wb-head">
            <b>《${esc(essay.title || it.title)}》</b>
            <span>完整一类卷范文 · 约 ${essayWords} 字</span>
          </div>
          <div class="sp-wr-essay">
            ${essay.paras.map(p => `<p>${esc(p)}</p>`).join('')}
          </div>
        </div>` : '';

        out.push({
          id: `spw-${it.id}`, realId: it.id, subj: 'writing', nodeId: 'w-n2',
          nodeTitle: '论说·立意与联想法（2021–2026 原卷）',
          typeKey: 'wr-ls', typeLabel: '论说实战',
          shortTitle: `${it.y} 管综论说 · ${it.title}`,
          hasPlus: !!(tm || yp), y: it.y, lv: 2, stdSec: 480,
          kind: 'wr_write', wrPart: 'ls', paras: it.material || [],
          benchmarkHtml: officialThesisHtml + assocDemoHtml + srcAnalysisHtml + plusHtml,
          essayHtml
        });
      });

    // 节点 3：写作方法与 1 分钟硬指标自检台（4-Tab 交互工作台）
    out.push({
      id: 'spw-method-desk', realId: '', subj: 'writing', nodeId: 'w-n3',
      nodeTitle: '写作方法与 1 分钟自检台',
      typeKey: 'wr-method', typeLabel: '方法破题台',
      shortTitle: '管综写作 · 1 天破题方法台',
      hasPlus: true, y: 2026, lv: 1, stdSec: 300,
      kind: 'wr_method'
    });

    return out;
  }

  /* 英语二冲刺题池：客观切片 + 作文 6 篇高危真题（配套模板 + smile bar + 8 条排雷） */
  function buildE2Pool() {
    const slices = (window.E2_SLICES && window.E2_SLICES.items) || [];
    const P = window.AV_E2_PLUS || {};
    const D = window.AV_E2_WR_1DAY || null;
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
        nd = nodes.find(n => n.sec === 'partb') || nodes[7];
        typeKey = 'partb:' + (it.arch || '多项对应');
        typeLabel = '新题型 · ' + (it.arch || '多项对应');
      }
      out.push({
        id: it.id, subj: 'e2', nodeId: nd.id, nodeTitle: nd.title,
        typeKey, typeLabel, shortTitle: `${it.y} 英语二 #${it.n}`,
        hasPlus: !!plus, y: it.y || 0, lv: 2, stdSec: it.sec === 'reading' ? 90 : 45,
        kind: 'e2_slice', raw: it, plus
      });
    });

    /* 翻译节点：只放近五年真题（2021–2025），逐句顺译 + 参考译文 + 译点 */
    const T = window.AV_E2_TRANS_REF;
    if (T && T.items) {
      const skip = new Set(T.skip || []);
      const transNode = nodes.find(n => n.sec === 'trans');
      const transSrc = (window.E2_SLICES && window.E2_SLICES.trans) || [];
      const list = [];
      transSrc.forEach(x => {
        if (skip.has(x.id) || !T.items[x.id]) return;
        list.push({ id: x.id, y: x.y, pIdx: x.pIdx, sIdx: x.sIdx, text: x.text, ref: T.items[x.id] });
      });
      (T.extra || []).forEach(x => list.push(x));
      list.sort((a, b) => (b.y - a.y) || (a.pIdx - b.pIdx) || (a.sIdx - b.sIdx));
      list.forEach((x, i) => {
        out.push({
          id: x.id, subj: 'e2', nodeId: transNode ? transNode.id : 'e-n7', nodeTitle: transNode ? transNode.title : '翻译',
          typeKey: 'trans:意群顺译', typeLabel: '翻译 · 意群顺译',
          shortTitle: `${x.y} 翻译 · 第 ${i + 1} 句`,
          hasPlus: true, y: x.y || 0, lv: 2, stdSec: 100,
          kind: 'e2_trans', raw: x, ref: x.ref
        });
      });
    }

    if (D && Array.isArray(D.sandboxes6)) {
      D.sandboxes6.forEach((sb, idx) => {
        const yrMatch = String(sb.title || '').match(/(20\d{2})/);
        out.push({
          id: sb.id, subj: 'e2', nodeId: 'e-n6', nodeTitle: nodes[5].title,
          typeKey: 'e2sb:' + sb.id,
          typeLabel: sb.part || '攻防沙盒',
          shortTitle: sb.title,
          hasPlus: true,
          y: yrMatch ? Number(yrMatch[1]) : (2025 - idx),
          lv: 2, stdSec: sb.part && sb.part.indexOf('小作文') >= 0 ? 900 : 1500,
          kind: 'e2_sandbox',
          sb
        });
      });
    }

    return out;
  }

  /* ───────────── 7. 本题精准关联卡（严格绑定当前题） ───────────── */
  function buildSynthesisHtml(subj, item) {
    if (subj === 'math') {
      const mid = item.raw && item.raw.plus && item.raw.plus.modelId;
      const m = mid && window.AV_MATH_PLUS && window.AV_MATH_PLUS.models && window.AV_MATH_PLUS.models[mid];
      if (m) {
        return `<section class="sp-synth">
          <div class="sp-synth-h"><b>本题母型 · ${esc(m.name)}</b><span>${esc(mid)}</span></div>
          <p class="sp-synth-rule">${esc(m.rule || '')}</p>
          ${(m.triggers && m.triggers.length) ? `<div class="sp-synth-tags">${m.triggers.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
        </section>`;
      }
      const cg = window.AV_HOST && window.AV_HOST.CONCEPT_GRAPH && item.raw && window.AV_HOST.CONCEPT_GRAPH[item.raw.t];
      if (cg && cg.peers && cg.peers.length) {
        return `<section class="sp-synth">
          <div class="sp-synth-h"><b>同源题型关联</b><span>${esc(item.raw.sub || item.typeLabel)}</span></div>
          <div class="sp-synth-tags">${cg.peers.map(([, why]) => `<span>${esc(why)}</span>`).join('')}</div>
        </section>`;
      }
      return '';
    }
    if (subj === 'logic') {
      const lp = item.raw && item.raw.plus;
      const cg = window.AV_HOST && window.AV_HOST.CONCEPT_GRAPH && item.raw && window.AV_HOST.CONCEPT_GRAPH[item.raw.t];
      if ((lp && lp.pattern) || (cg && cg.peers && cg.peers.length)) {
        return `<section class="sp-synth">
          <div class="sp-synth-h"><b>本题题型关联 · ${esc(item.typeLabel)}</b>${lp && lp.pattern ? `<span>${esc(lp.pattern)}</span>` : ''}</div>
          ${cg && cg.peers ? `<div class="sp-synth-tags">${cg.peers.map(([, why]) => `<span>${esc(why)}</span>`).join('')}</div>` : ''}
        </section>`;
      }
      return '';
    }
    return '';
  }

  /* ───────────── 8. 视图渲染：极简 Hub + 电脑左右分屏 & 刷题历史 Studio ───────────── */
  function getApp() { return document.getElementById('app'); }
  function toast(msg) { if (window.AV_HOST && window.AV_HOST.toast) window.AV_HOST.toast(msg); }
  function typesetEl(el) { if (window.AV_HOST && window.AV_HOST.typeset && el) window.AV_HOST.typeset(el); }

  function renderHub(app) {
    if (window.__spKeyClean) { window.__spKeyClean(); window.__spKeyClean = null; }
    const outerAll = getOuterAll();
    let totalDelta = 0;

    const tilesHtml = SUBJS.map(s => {
      const st = SP.subjs[s.id];
      const sc = recalcSubjectScore(s.id);
      const tier = getTier(sc);
      const nodes = ROUTES[s.id] || [];
      const doneN = nodes.filter(nd => ((st.nodes[nd.id] && st.nodes[nd.id].okIds) || []).length >= nd.target).length;
      const out = outerAll[s.id] || { est: 0, max: 100, done: 0 };
      const dVal = +(Number(st.estDelta) || 0).toFixed(1);
      totalDelta += dVal;

      const outerLbl = (out.done > 0 || dVal !== 0)
        ? `预估 ${out.est} / ${out.max}`
        : `预估未测`;
      const deltaHtml = dVal !== 0
        ? `<span class="sp-delta ${dVal > 0 ? 'is-up' : 'is-dn'}">${dVal > 0 ? '+' : ''}${dVal.toFixed(1)}</span>`
        : `<span class="sp-tile-hist">${st.history.length ? '已刷 ' + st.history.length : '待开始'}</span>`;

      return `<a class="sp-tile sp-t-${tier.key}" href="#/spark/${s.id}" data-sp-subj="${s.id}">
        <div class="sp-tile-top">
          <span class="sp-tile-name">${esc(s.name)}</span>
          <i class="sp-gem" aria-hidden="true"></i>
        </div>
        <div class="sp-tile-bot">
          <span class="sp-tile-score">${sc}</span>
          <span class="sp-tile-frac">${doneN}/${nodes.length}</span>
        </div>
        <div class="sp-tile-outer">
          <span>${outerLbl}</span>
          ${deltaHtml}
        </div>
        <span class="sp-filament" aria-hidden="true"><i style="width:${sc}%"></i></span>
      </a>`;
    }).join('');

    totalDelta = +totalDelta.toFixed(1);
    const impactHtml = totalDelta !== 0
      ? `<div class="sp-impact-line">已同步总分账本 · 预估总分 <b class="${totalDelta > 0 ? 'is-up' : 'is-dn'}">${totalDelta > 0 ? '+' : ''}${totalDelta.toFixed(1)} 分</b></div>`
      : '';

    app.innerHTML = `<section class="sp-hub">
      <div class="sp-hub-in">
        <div class="sp-hub-head">
          <h1 class="sp-hub-title">火种计划</h1>
          <span class="sp-hub-r"><span class="sp-ver">${SPARK_VER}</span>${themeBtnHtml()}</span>
        </div>
        <div class="sp-grid">${tilesHtml}</div>
        ${impactHtml}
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

  /* ───────────── 8. 考前急救卡（写作 / 英语二）：一屏之内，能抄就抄 ───────────── */
  /* 英语二翻译：按意群插入视觉斜杠（只改显示，不改原句） */
  function slashHtml(txt) {
    return esc(String(txt || ''))
      .replace(/,\s+(?=(?:and|but|so|which|who|that|because|although|while|when|if|even|where|whose|unless|though|since)\b)/gi, ',<i class="sp-slash">/</i> ')
      .replace(/;\s+/g, ';<i class="sp-slash">/</i> ')
      .replace(/\s+—\s+/g, ' —<i class="sp-slash">/</i> ');
  }

  /* 以真题为骨架：知识点 → 原卷的深链（真实 a[href]，可后退、可长按预览、可 Mac 右键新开） */
  function cramRefHtml(ref, opt) {
    opt = opt || {};
    if (!ref) {
      return `<span class="sp-cram-ref is-off" aria-disabled="true">${esc(opt.off || '近六年未考')}</span>`;
    }
    const href = `#/spark/${esc(opt.subj || 'writing')}/play/${esc(ref.node)}/${esc(ref.id)}`;
    return `<a class="sp-cram-ref" href="${href}">${SVG.bolt}<span>${esc(ref.label)}</span></a>`;
  }

  /* 七大错误卡片：反驳核心常显，触发词/句式/真题可折叠 */
  function cramErrCard(e, compact) {
    return `<div class="sp-cram-err">
      <div class="sp-cram-err-h">
        <b>${esc(e.key)}</b>
        <span class="sp-cram-freq">${esc(e.freq)}</span>
      </div>
      <div class="sp-cram-err-lesion">${esc(e.lesion)} · ${esc(e.one)}</div>
      <div class="sp-cram-err-core"><em>考场上就写这句</em>${esc(e.core)}</div>
      <details class="sp-fold">
        <summary><b>触发词与句式</b><span>${esc(e.cue)}</span></summary>
        <div class="sp-fold-body">
          <div class="sp-wb-line"><em>句式</em><span class="sp-cram-copy">${esc(e.tpl)}</span></div>
          ${compact ? '' : `<div class="sp-wb-line"><em>真题</em><span>${esc(e.ex)}</span></div>`}
        </div>
      </details>
      ${cramRefHtml(e.ref, { subj: 'writing' })}
    </div>`;
  }

  function cramBoxTabsHtml(C, boxId) {
    return `<div class="sp-pill-row sp-cram-boxes">${C.boxes.map(b => `<button type="button" class="sp-pill${b.id === boxId ? ' on' : ''}" data-cram-box="${esc(b.id)}">${esc(b.label)}</button>`).join('')}</div>`;
  }
  /* 进场前 15 分钟要背的 6 句：直接摊在这一档里，不再让人回头翻模板 */
  function cramSixHtml() {
    const C = window.AV_WR_CRAM;
    if (!C) return '';
    const L = C.lz44, S = C.ls44;
    const six = [
      { k: '论效标题', v: L.blocks[0].tpl },
      { k: '论效首段', v: L.blocks[1].tpl },
      { k: '论效尾段', v: L.blocks[3].tpl },
      { k: '论说标题', v: S.blocks[0].tpl },
      { k: '论说首段', v: S.blocks[1].tpl },
      { k: '论说尾段', v: S.blocks[3].tpl }
    ];
    const txt = six.map(x => `【${x.k}】\n${x.v}`).join('\n\n');
    return `<div class="sp-cram-six">
      <div class="sp-cram-sixh">
        <b>这 6 句，进场前背下来</b>
        <button type="button" class="sp-copy-btn" data-copy-txt="${esc(txt)}">复制</button>
      </div>
      ${six.map(x => `<div class="sp-cram-sixr">
        <em>${esc(x.k)}</em>
        <span class="sp-cram-copy">${esc(x.v)}</span>
      </div>`).join('')}
    </div>`;
  }

  function cramStepsHtml(C, boxId) {
    const box = (C.boxes || []).find(b => b.id === boxId) || C.boxes[0];
    const secIds = (C._secIds || []);
    return `<div class="sp-cram-box">
      ${box.tag ? `<div class="sp-cram-boxh"><span>${esc(box.tag)}</span></div>` : ''}
      <div class="sp-wb-list">
        ${box.steps.map(s => {
          const canJump = s.go && secIds.indexOf(s.go) >= 0;
          let chip = '';
          if (s.href) chip = `<a class="sp-cram-jump" href="${esc(s.href)}">${esc(s.hrefLabel || '去练')}</a>`;
          else if (canJump) chip = `<button type="button" class="sp-cram-jump" data-cram-go="${esc(s.go)}">看这一节</button>`;
          return `<div class="sp-wb-item">
            <div class="sp-wb-itop${chip ? ' has-jump' : ''}"><span class="sp-wb-num mono">${esc(s.m)}</span><b>${esc(s.title)}</b>${chip}</div>
            <p class="sp-wb-p">${esc(s.act)}</p>
          </div>`;
        }).join('')}
      </div>
      ${box.id === 'm15' ? cramSixHtml() : ''}
    </div>`;
  }

  function cramWritingSections() {
    const C = window.AV_WR_CRAM;
    if (!C) return '';
    const L = C.lz44, S = C.ls44;
    const lzHtml = `<section class="sp-cram-sec" data-cram-sec="lz44">
      <div class="sp-cram-sh"><b>论效 4+4 · 4 段 × 4 要素</b><span>${esc(L.score)}</span></div>
      <p class="sp-cram-tip">${esc(L.why44)}</p>
      ${cramRefHtml(L.ref, { subj: 'writing' })}
      <div class="sp-wb-list">
        ${L.blocks.map((b, i) => `<div class="sp-wb-item">
          <div class="sp-wb-itop"><span class="sp-wb-num">0${i + 1}</span><b>${esc(b.name)}</b><span class="sp-wb-cue">${esc(b.words)}</span></div>
          <p class="sp-wb-p sp-cram-copy">${esc(b.tpl)}</p>
          ${b.alt ? `<div class="sp-wb-line"><em>备选</em><span class="sp-cram-copy">${esc(b.alt)}</span></div>` : ''}
          ${b.note ? `<div class="sp-wb-line"><em>要点</em><span>${esc(b.note)}</span></div>` : ''}
        </div>`).join('')}
      </div>
      <div class="sp-cram-sub"><b>三段式配速</b></div>
      <div class="sp-wb-foot">
        ${L.timing.map(t => `<div class="sp-wb-line"><em>${esc(t.m)}</em><span><b>${esc(t.t)}</b>：${esc(t.d)}</span></div>`).join('')}
      </div>
      <div class="sp-cram-sub"><b>每段三要素</b></div>
      <div class="sp-wb-foot">
        ${L.seg3.map(s => `<div class="sp-wb-line"><em>${esc(s.k)}</em><span>${esc(s.v)}</span></div>`).join('')}
      </div>
      <details class="sp-fold" style="margin-top:10px">
        <summary><b>整篇填空版（可一键复制）</b></summary>
        <div class="sp-fold-body">
          <div class="sp-cram-paper">${esc(L.copyTpl).replace(/\n/g, '<br>')}</div>
          <button type="button" class="sp-copy-btn" data-copy-txt="${esc(L.copyTpl)}" style="margin-top:10px">复制整篇模板</button>
        </div>
      </details>
      <details class="sp-fold" style="margin-top:10px">
        <summary><b>推理连词清单（看到就圈）</b></summary>
        <div class="sp-fold-body">
          <div class="sp-wb-line"><em>完整推理</em><span>${L.connectives.full.map(esc).join(' ｜ ')}</span></div>
          <div class="sp-wb-line"><em>表结论</em><span>${L.connectives.concl.map(esc).join(' ｜ ')}</span></div>
        </div>
      </details>
    </section>`;

    const errHtml = `<section class="sp-cram-sec" data-cram-sec="err7">
      <div class="sp-cram-sh"><b>七大错误速查</b><span>强混不绝全白充</span></div>
      <div class="sp-cram-rule">
        <b>${esc(C.errRule.title)}</b>
        ${C.errRule.lines.map(l => `<p>${esc(l)}</p>`).join('')}
      </div>
      <p class="sp-cram-decode">${esc(C.errRule.decode)}</p>
      <div class="sp-cram-errs">${C.err7.map(e => cramErrCard(e)).join('')}</div>
      <div class="sp-cram-sub"><b>三条区分口诀</b></div>
      <div class="sp-wb-foot">${C.errRule.quick.map(q => `<div class="sp-wb-line"><em>辨</em><span>${esc(q)}</span></div>`).join('')}</div>
    </section>`;

    const lsHtml = `<section class="sp-cram-sec" data-cram-sec="ls44">
      <div class="sp-cram-sh"><b>论说 4+4 · 4 类块 × 4 要素</b><span>${esc(S.score)}</span></div>
      <p class="sp-cram-tip">${esc(S.weight)}</p>
      ${cramRefHtml(S.ref, { subj: 'writing' })}
      <div class="sp-wb-list">
        ${S.blocks.map((b, i) => `<div class="sp-wb-item">
          <div class="sp-wb-itop"><span class="sp-wb-num">0${i + 1}</span><b>${esc(b.name)}</b><span class="sp-wb-cue">${esc(b.words)}</span></div>
          <p class="sp-wb-p sp-cram-copy">${esc(b.tpl)}</p>
          ${b.note ? `<div class="sp-wb-line"><em>要点</em><span>${esc(b.note)}</span></div>` : ''}
        </div>`).join('')}
      </div>
      <div class="sp-cram-sub"><b>四种分论点结构 · 按「你有什么」来选</b></div>
      <div class="sp-cram-grid">
        ${S.structs4.map(s => `<div class="sp-cram-card is-${esc(s.cls)}">
          <div class="sp-cram-card-h"><b>${esc(s.name)}</b><span>${esc(s.pick)}</span></div>
          ${s.points.map((p, i) => `<div class="sp-cram-card-l"><i>${i + 1}</i>${esc(p)}</div>`).join('')}
          <p class="sp-cram-mut">${esc(s.note)}</p>
          ${cramRefHtml(s.ref, { subj: 'writing' })}
        </div>`).join('')}
      </div>
      <div class="sp-cram-sub"><b>论证四招（过渡句 2 + 论证 2）</b></div>
      <div class="sp-wb-list">
        ${S.moves4.transition.concat(S.moves4.argue).map((m, i) => `<div class="sp-wb-item">
          <div class="sp-wb-itop"><span class="sp-wb-num">${i < 2 ? '过' : '证'}${i % 2 + 1}</span><b>${esc(m.name)}</b><span class="sp-wb-cue">${esc(m.k)}</span></div>
          <p class="sp-wb-p sp-cram-copy">${esc(m.tpl)}</p>
        </div>`).join('')}
      </div>
      <div class="sp-cram-sub"><b>${esc(S.para4.title)}</b></div>
      <div class="sp-wb-foot">${S.para4.parts.map(p => `<div class="sp-wb-line"><em>${esc(p.k)}</em><span>${esc(p.v)}</span></div>`).join('')}</div>
      <div class="sp-wb" style="margin-top:10px">
        <div class="sp-wb-head"><b>${esc(S.para4.demo.title)}</b></div>
        <div class="sp-wb-list">${S.para4.demo.lines.map(l => `<div class="sp-wb-item">
          <div class="sp-wb-itop"><b>${esc(l.k)}</b></div>
          <p class="sp-wb-p">${esc(l.v)}</p>
        </div>`).join('')}</div>
        ${cramRefHtml(S.para4.demo.ref, { subj: 'writing' })}
      </div>
      <div class="sp-cram-sub"><b>审题立意三步</b></div>
      <div class="sp-wb-foot">${S.thesis.map((t, i) => `<div class="sp-wb-line"><em>步 ${i + 1}</em><span>${esc(t)}</span></div>`).join('')}</div>
    </section>`;

    const redHtml = `<section class="sp-cram-sec" data-cram-sec="redlines">
      <div class="sp-cram-sh"><b>六条红线</b><span>踩一条掉一档</span></div>
      <div class="sp-wb-list">${C.redlines.map((r, i) => `<div class="sp-wb-item">
        <div class="sp-wb-itop is-para"><span class="sp-wb-num">0${i + 1}</span><b>${esc(r)}</b></div>
      </div>`).join('')}</div>
    </section>`;

    return { secs: lzHtml + errHtml + lsHtml + redHtml, nav: [['lz44', '论效模板'], ['err7', '七大错误'], ['ls44', '论说结构'], ['redlines', '红线']] };
  }

  function cramE2Sections() {
    const C = window.AV_E2_CRAM;
    if (!C) return '';
    const T = C.trans, B = C.partb, Z = C.cloze5;
    const W = window.AV_E2_WR_1DAY || null;

    /* ── 作文 25 分：只放考场能直接抄的（小 10 + 大 15） ── */
    const wrHtml = (() => {
      if (!W || !W.partA || !W.partB) return '';
      const A = W.partA, Bp = W.partB;
      const nl = t => esc(String(t || '')).replace(/\n/g, '<br>');
      const kv = rows => `<div class="sp-cram-kv">${rows.map(r => `<div><b>${esc(r[0])}</b><span>${nl(r[1])}</span></div>`).join('')}</div>`;
      const cards = list => `<div class="sp-cram-grid">${list.map(c => `<div class="sp-cram-card">
          <div class="sp-cram-card-h"><b>${esc(c.name)}</b><span>${esc(c.tag || c.cue || '')}</span></div>
          <p class="sp-cram-copy">${nl(c.text)}</p>
        </div>`).join('')}</div>`;

      const order5 = kv([
        ['① 首段', 'I am Li Ming … and I am writing this email to [目的句 9 选 1]。'],
        ['② 主体', '四个块选 1（活动 / 建议 / 事物 / 人物），整块抄 3–4 句。'],
        ['③ 尾段', A.closing]
      ]);
      const shells = kv(A.shells.map(s => {
        let t = (s.headLines || []).join(' / ');
        if (s.p1Fixed) t += ` / ${s.p1Fixed}`;
        if (s.p3Fixed) t += ` / ${s.p3Fixed}`;
        if (s.footLines && s.footLines.length) t += ` → ${s.footLines.join(' / ')}`;
        return [s.name, t];
      }));
      const purposes = kv(A.openings.purposes9.map(p => [p.k, p.v]));
      const blocks = cards(A.coreBlocks.map(b => ({
        name: b.name, tag: b.tag, text: (b.pronouns ? b.pronouns.I : b.lines).join('\n')
      })));
      const fallback = kv(A.fallbacks5.map(f => [f.name, f.text]));

      const p1 = cards(Bp.p1Routes.map(r => ({ name: r.name, tag: r.cue, text: r.text })));
      const p2 = `<div class="sp-cram-kv">
          <div><b>引因</b><span>${nl(Bp.p2Intro)}</span></div>
          <div><b>主因</b><span>${nl(Bp.p2Subj.stat)}</span></div>
          ${Bp.p2ObjRoutes.map(r => `<div><b>${esc(r.name.replace('路由 ', ''))}</b><span>${nl(r.text)}<em class="sp-cram-mut">（${esc(r.trigger)}）</em></span></div>`).join('')}
        </div>`;
      const p3 = kv([
        [Bp.p3Routes.trend.name.replace('路线 A · ', ''), Bp.p3Routes.trend.text],
        [Bp.p3Routes.importance.name.replace('路线 B · ', ''), Bp.p3Routes.importance.text]
      ]);
      const neg = kv([
        ['二段替换', Bp.negSwitch.p2Replace],
        ['三段替换', Bp.negSwitch.p3Replace]
      ]);

      return `<section class="sp-cram-sec" data-cram-sec="wr">
        <div class="sp-cram-sh"><b>小作文 10 分</b><span>100 词 · 15 分钟</span></div>
        <div class="sp-cram-sub"><b>三段怎么填</b></div>
        ${order5}
        <div class="sp-cram-sub"><b>四种壳 · 称呼与落款</b></div>
        ${shells}
        <div class="sp-cram-sub"><b>目的句 9 选 1</b></div>
        ${purposes}
        <div class="sp-cram-sub"><b>核心块 4 选 1（整块抄）</b></div>
        ${blocks}
        <div class="sp-cram-sub"><b>题目没准备到 · 用这 5 个兜底</b></div>
        ${fallback}

        <div class="sp-cram-sh" style="margin-top:22px"><b>大作文 15 分</b><span>150 词 · 25 分钟</span></div>
        <div class="sp-cram-sub"><b>下笔前三步</b></div>
        ${kv(Bp.workflow.steps3.map((s, i) => {
          const parts = String(s).split('：');
          return [['1 找', '2 翻', '3 填'][i], parts.length > 1 ? parts.slice(1).join('：') : s];
        }))}
        <div class="sp-cram-sub"><b>首段 · 按图型选</b></div>
        ${p1}
        <div class="sp-cram-sub"><b>二段 · 引因 + 主因 + 4 条客因</b></div>
        ${p2}
        <div class="sp-cram-sub"><b>三段 · 二选一</b></div>
        ${p3}
        <div class="sp-cram-sub"><b>负面趋势 · 一键替换</b></div>
        ${neg}
      </section>`;
    })();

    const transHtml = `<section class="sp-cram-sec" data-cram-sec="trans">
      <div class="sp-cram-sh"><b>翻译保命</b><span>${esc(T.score)}</span></div>
      <p class="sp-cram-tip">${esc(T.truth)}</p>
      <div class="sp-wb-list">${T.steps.map(s => `<div class="sp-wb-item">
        <div class="sp-wb-itop"><span class="sp-wb-num">${esc(s.no)}</span><b>${esc(s.t)}</b></div>
        <p class="sp-wb-p">${esc(s.d)}</p>
      </div>`).join('')}</div>
      <div class="sp-cram-sub"><b>长难句四步法</b></div>
      <div class="sp-wb-foot">${T.fourStep.map(f => `<div class="sp-wb-line"><em>${esc(f.k)}</em><span>${esc(f.v)}</span></div>`).join('')}</div>
      ${cramRefHtml(T.refs && T.refs.fourStep, { subj: 'e2', off: '用最近一年长句练' })}
      <div class="sp-cram-sub"><b>被动三译法（必背）</b></div>
      <div class="sp-wb-list">${T.passive3.map(p => `<div class="sp-wb-item">
        <div class="sp-wb-itop"><b>${esc(p.k)}</b></div>
        <p class="sp-wb-p">${esc(p.v)}</p>
      </div>`).join('')}</div>
      ${cramRefHtml(T.refs && T.refs.passive, { subj: 'e2', off: '找一句带被动的一练' })}
      <div class="sp-cram-sub"><b>专有名词 / 生词不会译</b></div>
      <div class="sp-wb-foot">
        <div class="sp-wb-line"><em>专名</em><span>${T.properNoun.map(esc).join('<br>')}</span></div>
        <div class="sp-wb-line"><em>生词</em><span>${T.unknownWord.map(esc).join('<br>')}</span></div>
      </div>
      ${cramRefHtml(T.refs && T.refs.unknown, { subj: 'e2', off: '用最近一年生词句练' })}
      <div class="sp-cram-rule"><b>五条红线</b>${T.redlines.map(l => `<p>${esc(l)}</p>`).join('')}</div>
    </section>`;

    const partbHtml = `<section class="sp-cram-sec" data-cram-sec="partb">
      <div class="sp-cram-sh"><b>新题型两种打法</b><span>${esc(B.score)}</span></div>
      <div class="sp-wb-list">${B.types.map(t => `<div class="sp-wb-item">
        <div class="sp-wb-itop"><b>${esc(t.name)}</b><span class="sp-wb-cue">${esc(t.slogan)}</span></div>
        <div class="sp-wb-line"><em>真题</em><span class="mono">${esc(t.years)}</span></div>
        ${t.steps.map(s => `<div class="sp-wb-line"><em>${esc(s.no)}</em><span><b>${esc(s.t)}</b>：${esc(s.d)}</span></div>`).join('')}
        <div class="sp-wb-line"><em>原则</em><span>${esc(t.rule)}</span></div>
        ${cramRefHtml(t.ref, { subj: 'e2' })}
      </div>`).join('')}</div>
      <div class="sp-cram-rule"><b>四条红线</b>${B.redlines.map(l => `<p>${esc(l)}</p>`).join('')}</div>
    </section>`;

    const clozeHtml = `<section class="sp-cram-sec" data-cram-sec="cloze5">
      <div class="sp-cram-sh"><b>完形五攻略</b><span>${esc(Z.score)}</span></div>
      <div class="sp-cram-rule"><b>概率做题（先看这条）</b>${Z.prob.map(l => `<p>${esc(l)}</p>`).join('')}</div>
      <div class="sp-wb" style="margin-top:10px">
        <div class="sp-wb-head"><b>${esc(Z.red.title)}</b></div>
        <div class="sp-wb-foot">
          <div class="sp-cram-cat"><b>红花词</b><span class="sp-cram-hi">见到就选</span></div>
          <p class="sp-cram-words">${Z.red.good.map(esc).join(' ｜ ')}</p>
          <div class="sp-cram-cat"><b>绿叶词</b><span class="sp-cram-lo">见到就排除</span></div>
          <p class="sp-cram-words">${Z.red.bad.map(esc).join(' ｜ ')}</p>
        </div>
        ${cramRefHtml(Z.red.ref, { subj: 'e2' })}
      </div>
      <div class="sp-cram-sub"><b>${esc(Z.logic.title)}</b></div>
      <div class="sp-wb-foot">${Z.logic.groups.map(g => `<div class="sp-wb-line"><em>${esc(g.k)}</em><span>${esc(g.v)}</span></div>`).join('')}</div>
      <div class="sp-cram-sub"><b>${esc(Z.prep.title)}</b></div>
      <div class="sp-wb-foot">${Z.prep.groups.map(g => `<div class="sp-wb-line"><em>${esc(g.k)}</em><span>${esc(g.v)}</span></div>`).join('')}</div>
      <details class="sp-fold" style="margin-top:10px">
        <summary><b>${esc(Z.phrases.title)}（${Z.phrases.list.length} 条）</b></summary>
        <div class="sp-fold-body">${cramRefHtml(Z.phrases.ref, { subj: 'e2' })}<div class="sp-cram-kv">${Z.phrases.list.map(([k, v]) => `<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div></div>
      </details>
      <details class="sp-fold" style="margin-top:10px">
        <summary><b>${esc(Z.poly.title)}（${Z.poly.list.length} 条）</b></summary>
        <div class="sp-fold-body">${cramRefHtml(Z.poly.ref, { subj: 'e2' })}<div class="sp-cram-kv">${Z.poly.list.map(([k, v]) => `<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div></div>
      </details>
      <div class="sp-cram-rule"><b>四条红线</b>${Z.redlines.map(l => `<p>${esc(l)}</p>`).join('')}</div>
    </section>`;

    const redHtml = `<section class="sp-cram-sec" data-cram-sec="redlines">
      <div class="sp-cram-sh"><b>四条总红线</b><span>主观题 40 分</span></div>
      <div class="sp-wb-list">${C.redlines.map((r, i) => `<div class="sp-wb-item">
        <div class="sp-wb-itop is-para"><span class="sp-wb-num">0${i + 1}</span><b>${esc(r)}</b></div>
      </div>`).join('')}</div>
    </section>`;

    return { secs: wrHtml + transHtml + partbHtml + clozeHtml + redHtml, nav: [['wr', '作文'], ['trans', '翻译'], ['partb', '新题型'], ['cloze5', '完形'], ['redlines', '红线']] };
  }

  function mountCramSheet(app, subj) {
    const C = subj === 'writing' ? window.AV_WR_CRAM : window.AV_E2_CRAM;
    if (!C) { toast('急救数据未加载，请刷新'); return; }
    const built = subj === 'writing' ? cramWritingSections() : cramE2Sections();
    C._secIds = (built && built.nav ? built.nav : []).map(x => x[0]);
    let boxId = C.boxes[0].id;
    const title = subj === 'writing' ? '考前急救 · 管综写作' : '考前急救 · 英语二';

    const old = document.getElementById('spCramMask');
    if (old) old.remove();

    const mask = document.createElement('div');
    mask.className = 'sp-cram-mask';
    mask.id = 'spCramMask';
    mask.innerHTML = `<div class="sp-cram-sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="sp-cram-h">
        <b>${esc(title)}</b>
        <button type="button" class="sp-cram-close" data-cram-close aria-label="关闭">${SVG.cross}</button>
      </div>
      <div class="sp-cram-nav" id="spCramNav">${built.nav.map(([k, t]) => `<button type="button" class="sp-cram-navb" data-cram-go="${esc(k)}">${esc(t)}</button>`).join('')}</div>
      <div class="sp-cram-scroll" id="spCramScroll">
        ${cramBoxTabsHtml(C, boxId)}
        <div id="spCramBox">${cramStepsHtml(C, boxId)}</div>
        ${built.secs}
      </div>
    </div>`;
    document.body.appendChild(mask);

    const scroll = mask.querySelector('#spCramScroll');
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    const onKey = e => { if (e.key === 'Escape') close(); };
    const close = () => {
      mask.classList.remove('on');
      root.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      setTimeout(() => mask.remove(), 200);
    };
    /* iOS 遮罩期锁背景滚动（body 不位移，避免回弹抖动） */
    root.style.overflow = 'hidden';
    requestAnimationFrame(() => mask.classList.add('on'));

    mask.querySelectorAll('[data-cram-close]').forEach(b => { b.onclick = close; });
    mask.addEventListener('click', e => { if (e.target === mask) close(); });
    document.addEventListener('keydown', onKey);
    /* 路由切换时兜底关闭，避免 overflow:hidden 残留导致整页无法滚动 */
    window.addEventListener('hashchange', close, { once: true });

    const jumpTo = key => {
      const sec = mask.querySelector(`[data-cram-sec="${key}"]`);
      if (!sec) return;
      mask.querySelectorAll('.sp-cram-navb').forEach(x => x.classList.toggle('on', x.dataset.cramGo === key));
      const top = sec.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop - 8;
      scroll.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    };
    const bindGo = root2 => {
      root2.querySelectorAll('[data-cram-go]').forEach(b => { b.onclick = () => jumpTo(b.dataset.cramGo); });
    };
    bindGo(mask);

    mask.querySelectorAll('[data-cram-box]').forEach(b => {
      b.onclick = () => {
        boxId = b.dataset.cramBox;
        mask.querySelectorAll('[data-cram-box]').forEach(x => x.classList.toggle('on', x === b));
        const box = mask.querySelector('#spCramBox');
        box.innerHTML = cramStepsHtml(C, boxId);
        bindGo(box);
      };
    });
    mask.querySelectorAll('[data-copy-txt]').forEach(b => {
      b.onclick = e => { e.stopPropagation(); copyText(b.getAttribute('data-copy-txt')); };
    });
    /* 真题深链：点完即收，让位给练习页 */
    mask.querySelectorAll('a.sp-cram-ref').forEach(a => {
      a.addEventListener('click', () => close());
    });
  }

  /* 电脑左右分屏 + 刷题历史一体化工作室 */
  function renderStudio(app, subj, initNodeId, initItemId) {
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
      <div class="sp-card" style="margin-top:16px;color:var(--sp-8490a8)">正在装载 ${esc(meta.name)} 题库…</div>
    </section>`;
    bindThemeBtn(app);

    ensureSubjectData(subj).then(() => {
      const pool = buildPool(subj);
      if (!pool.length) {
        app.innerHTML = `<section class="sp-studio"><a class="sp-back" href="#/spark">${SVG.chevL}<span>火种</span></a><div class="sp-card" style="margin-top:14px">当前科目暂无可用题目。</div></section>`;
        return;
      }

      const poolById = Object.create(null);
      pool.forEach(x => { poolById[x.id] = x; });

      const nodes = ROUTES[subj] || [];
      const firstUnfinished = nodes.find(nd => ((SP.subjs[subj].nodes[nd.id] && SP.subjs[subj].nodes[nd.id].okIds) || []).length < nd.target) || nodes[0];
      let activeNodeId = initNodeId || (firstUnfinished ? firstUnfinished.id : '');

      // 英语二作文 3 标签状态（真题 / 模板 / 词库与排雷）
      let e2Tab = 'sandbox'; // 'sandbox' | 'tpl' | 'words'
      let e2MatrixYear = 0;
      let e2SmileMode = 'doing'; // 'toDo' | 'doing'

      // 管综写作状态
      let wrRightTab = 'analysis'; // 'analysis' | 'essay' | 'chk'
      let wrMTab = 'lz';           // 'lz' | 'ls' | 'chk'
      let wrRouterFilter = 'all';  // 'all' | 'measure' | 'causal'
      let wrAssocScene = 'personal'; // 'enterprise' | 'personal' | 'social'

      // 纸笔可选倒计时（零侵入，点一下开/停）
      let timerSec = 0;
      let timerRunning = false;
      let timerIv = null;
      const stopTimer = () => {
        if (timerIv) { clearInterval(timerIv); timerIv = null; }
        timerRunning = false;
      };
      const toggleTimer = defaultSec => {
        if (timerRunning) {
          stopTimer();
        } else {
          if (timerSec <= 0) timerSec = defaultSec;
          timerRunning = true;
          timerIv = setInterval(() => {
            timerSec = Math.max(0, timerSec - 1);
            const el = app.querySelector('#spTimerVal');
            if (el) el.textContent = fmtTimer(timerSec);
            if (timerSec <= 0) { stopTimer(); toast('限时到点，请停止落笔进入自检'); }
          }, 1000);
        }
        draw();
      };

      let livePick = null;
      if (initItemId && poolById[initItemId]) {
        const target = poolById[initItemId];
        activeNodeId = target.nodeId || activeNodeId;
        livePick = { item: target, reason: '真题对照' };
      } else if (!initNodeId && SP.subjs[subj].curId && poolById[SP.subjs[subj].curId]) {
        const prevItem = poolById[SP.subjs[subj].curId];
        activeNodeId = prevItem.nodeId || activeNodeId;
        livePick = { item: prevItem, reason: '继续上次' };
      } else {
        livePick = pickNextSpark(subj, pool, { nodeId: activeNodeId });
        if (livePick && livePick.item) {
          activeNodeId = livePick.item.nodeId || activeNodeId;
          SP.subjs[subj].curId = livePick.item.id;
          saveSpark();
        }
      }

      let curPick = livePick;
      let pickedKey = (initItemId && poolById[initItemId]) ? 'proof' : '';
      let lastRes = null;
      let startedAt = Date.now();
      let showHistory = false;
      let histFilter = 'all';
      let reviewIdx = -1;

      let splitPct = 52;
      try {
        const sv = parseFloat(localStorage.getItem(SPLIT_KEY) || '52');
        if (sv >= 36 && sv <= 68) splitPct = sv;
      } catch (e) {}

      const bindDivider = () => {
        const div = app.querySelector('#spDiv');
        const wrap = app.querySelector('#spSplit');
        if (!div || !wrap) return;
        wrap.style.setProperty('--sp-split', splitPct + '%');
        div.ondblclick = () => {
          splitPct = 52;
          wrap.style.setProperty('--sp-split', '52%');
          try { localStorage.setItem(SPLIT_KEY, '52'); } catch (e) {}
        };
        div.onpointerdown = e => {
          e.preventDefault();
          const rect = wrap.getBoundingClientRect();
          div.setPointerCapture(e.pointerId);
          const onMove = ev => {
            const pct = Math.max(36, Math.min(68, ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 100));
            splitPct = +pct.toFixed(1);
            wrap.style.setProperty('--sp-split', splitPct + '%');
          };
          const onUp = () => {
            div.removeEventListener('pointermove', onMove);
            div.removeEventListener('pointerup', onUp);
            div.removeEventListener('pointercancel', onUp);
            try { localStorage.setItem(SPLIT_KEY, String(splitPct)); } catch (er) {}
          };
          div.addEventListener('pointermove', onMove);
          div.addEventListener('pointerup', onUp);
          div.addEventListener('pointercancel', onUp);
        };
      };

      const draw = resetScroll => {
        const prevWinY = window.scrollY || window.pageYOffset || 0;
        const prevRailX = (app.querySelector('.sp-rail') || {}).scrollLeft || 0;
        const prevLeftY = (app.querySelector('.sp-left') || {}).scrollTop || 0;
        const prevRightY = (app.querySelector('.sp-right') || {}).scrollTop || 0;

        const item = curPick && curPick.item;
        if (!item) { renderHub(app); return; }
        const st = SP.subjs[subj];
        const hist = Array.isArray(st.history) ? st.history : [];
        const sc = recalcSubjectScore(subj);
        const tier = getTier(sc);
        const curNode = nodes.find(n => n.id === (item.nodeId || activeNodeId)) || nodes[0];
        const isReview = reviewIdx >= 0;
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

        // 刷题历史抽屉
        const wrongCount = hist.filter(h => !h.ok).length;
        const histEntries = hist.map((h, i) => ({ h, i })).reverse().filter(x => histFilter === 'all' || !x.h.ok);
        const histDrawerHtml = showHistory ? `<section class="sp-hist-drawer">
          <div class="sp-hist-dh">
            <div class="sp-hist-tabs">
              <button type="button" class="sp-hist-tab${histFilter === 'all' ? ' on' : ''}" data-hf="all">全部 ${hist.length}</button>
              <button type="button" class="sp-hist-tab${histFilter === 'wrong' ? ' on' : ''}" data-hf="wrong">${subj === 'writing' ? '待打磨' : '错题'} ${wrongCount}</button>
            </div>
            <button type="button" class="sp-hist-close" id="spCloseHist">收起</button>
          </div>
          ${histEntries.length ? `<div class="sp-hist-list">
            ${histEntries.map(({ h, i }) => `<button type="button" class="sp-hist-row${reviewIdx === i ? ' is-cur' : ''}" data-hidx="${i}">
              <i class="sp-hist-dot ${h.ok ? 'is-ok' : 'is-bad'}" aria-hidden="true"></i>
              <span class="sp-hist-main">
                <b>${esc(h.shortTitle)}</b>
                <span>${esc(h.typeLabel)}${h.pickedKey && h.pickedKey !== 'proof' ? ` · 答 ${esc(h.pickedKey)}${h.ansKey && h.ansKey !== h.pickedKey ? ' / 正解 ' + esc(h.ansKey) : ''}` : (h.ok ? ' · 已掌握' : ' · 待复练')}</span>
              </span>
              <span class="sp-hist-tm">${fmtRelTime(h.at)}</span>
            </button>`).join('')}
          </div>` : `<div class="sp-hist-empty">${histFilter === 'wrong' ? '暂无错题记录' : '还没有刷题历史，做完第一题会自动记录'}</div>`}
        </section>` : '';

        const hasPrev = isReview
          ? reviewIdx > 0
          : (hist.length > 1 || (hist.length === 1 && hist[0].id !== item.id));

        const e2wSubTabsHtml = (subj === 'e2' && curNode.id === 'e-n6') ? `<div class="sp-e2w-tabs" role="tablist">
          <button type="button" class="sp-e2w-tab${e2Tab === 'sandbox' ? ' on' : ''}" data-e2-tab="sandbox">真题</button>
          <button type="button" class="sp-e2w-tab${e2Tab === 'tpl' ? ' on' : ''}" data-e2-tab="tpl">模板</button>
          <button type="button" class="sp-e2w-tab${e2Tab === 'words' ? ' on' : ''}" data-e2-tab="words">词库与排雷</button>
        </div>` : '';

        const reasonTag = isReview ? '回看历史' : (curPick.reason || '');
        let leftInner = '';
        let rightInner = '';
        let ansKey = '';
        const isE2WritingNode = subj === 'e2' && curNode.id === 'e-n6';
        const isWrPractice = item.kind === 'wr_write';
        const isWrMethod = item.kind === 'wr_method';

        if (isE2WritingNode) {
          const D = window.AV_E2_WR_1DAY;
          if (!D) {
            leftInner = `${e2wSubTabsHtml}<div class="sp-wb-p">作文数据加载失败，请刷新重试。</div>`;
          } else if (e2Tab === 'sandbox') {
            const sb = item.sb || D.sandboxes6[0];
            const isSmall = sb.part && sb.part.indexOf('小作文') >= 0;
            const defSec = isSmall ? 900 : 1500;
            const curSec = timerSec > 0 ? timerSec : defSec;
            const doneIds = new Set(((st.nodes['e-n6'] && st.nodes['e-n6'].okIds) || []));
            const matSel = e2MatrixYear ? D.matrix16y.find(m => m.y === e2MatrixYear) : null;
            const shortSb = s => {
              const m = String(s.title || '').match(/(20\d{2})/);
              const kind = (s.part || '').indexOf('小') >= 0 ? '小' : '大';
              return (m ? m[1] + ' ' : '') + kind;
            };

            leftInner = `
              ${e2wSubTabsHtml}
              <div class="sp-year-bar">
                <div class="sp-pill-row">
                  ${D.sandboxes6.map(s => `<button type="button" class="sp-pill${s.id === sb.id ? ' on' : ''}${doneIds.has(s.id) ? ' is-done' : ''}" data-pick-sb="${esc(s.id)}">${esc(shortSb(s))}</button>`).join('')}
                </div>
                <button type="button" class="sp-timer-btn${timerRunning ? ' is-run' : ''}" id="spTimerBtn" data-def-sec="${defSec}">${timerRunning ? '暂停 ' : ''}<span id="spTimerVal">${fmtTimer(curSec)}</span></button>
              </div>
              <div class="sp-wr-mat">
                <div class="sp-e2w-pt">${esc(sb.title)}</div>
                <div class="sp-e2w-topic">${esc(sb.prompt)}</div>
              </div>
              <details class="sp-fold">
                <summary><b>16 年大作文速查（2010–2025）</b></summary>
                <div class="sp-fold-body">
                  <div class="sp-pill-row">
                    ${D.matrix16y.map(m => `<button type="button" class="sp-pill${e2MatrixYear === m.y ? ' on' : ''}${m.highRisk ? ' is-warn' : ''}" data-mat-yr="${m.y}">${m.y}</button>`).join('')}
                  </div>
                  ${matSel ? `<div class="sp-wb-item">
                    <div class="sp-wb-itop">
                      <span class="sp-wb-num">${matSel.y}</span>
                      <b>${esc(matSel.topic)}</b>
                      <span class="sp-wb-cue">${esc(matSel.chart)}</span>
                    </div>
                    <div class="sp-wb-line"><em>首段</em><span>${esc(matSel.p1)}</span></div>
                    <div class="sp-wb-line"><em>客因</em><span>${esc(matSel.obj)}</span></div>
                    <div class="sp-wb-line"><em>防坑</em><span>${esc(matSel.defense)}</span></div>
                    ${matSel.sbId ? `<div style="margin-top:8px"><button type="button" class="sp-copy-btn" data-pick-sb="${esc(matSel.sbId)}">切入该题</button></div>` : ''}
                  </div>` : ''}
                </div>
              </details>
              <div class="sp-actbar">
                <div class="sp-act-l">
                  <button type="button" class="sp-btn-ghost" id="spPrev" ${hasPrev ? '' : 'disabled'}>${SVG.arrowL}<span>上一题</span></button>
                </div>
                <div class="sp-act-r">
                  ${!revealed
                    ? `<button type="button" class="sp-btn-pri" id="spWrCheck">对照参考</button>`
                    : `<button type="button" class="sp-btn-ghost" id="spWrRetry">待复盘</button>
                       <button type="button" class="sp-btn-pri" id="spWrPass">${SVG.check}<span>已掌握 · 下一题</span></button>`}
                </div>
              </div>
            `;

            if (revealed) {
              const deltaNote = (lastRes && lastRes.outerDelta)
                ? `<div class="sp-sync-note">预估 ${lastRes.outerDelta > 0 ? '+' : ''}${lastRes.outerDelta.toFixed(1)} 分</div>`
                : '';
              const fullCopy = (sb.parts || []).map(p => p.v).join('\n\n');
              rightInner = `<div class="sp-sol-card">
                <div class="sp-wb">
                  <div class="sp-wb-head"><b>破题要点</b><span>${esc(sb.part || '')}</span></div>
                  <div class="sp-wb-foot">
                    <div class="sp-wb-line"><em>考点</em><span>${esc(sb.attack)}</span></div>
                    <div class="sp-wb-line"><em>易错</em><span>${esc(sb.breakPoint)}</span></div>
                    <div class="sp-wb-line"><em>解法</em><span><b>${esc(sb.patch)}</b></span></div>
                  </div>
                </div>
                <div class="sp-wb" style="margin-top:14px">
                  <div class="sp-wb-head">
                    <b>三段骨架</b>
                    <button type="button" class="sp-copy-btn" data-copy-txt="${esc(fullCopy)}">复制</button>
                  </div>
                  <div class="sp-wb-list">
                    ${(sb.parts || []).map(pt => `<div class="sp-wb-item">
                      <div class="sp-wb-itop"><b>${esc(pt.k)}</b></div>
                      <div class="sp-fmt-line" style="font-family:Georgia,serif;font-size:15px;line-height:1.78;color:var(--sp-eef1f7)">${esc(pt.v)}</div>
                    </div>`).join('')}
                  </div>
                </div>
                ${deltaNote}
              </div>`;
            }
          } else if (e2Tab === 'tpl') {
            const A = D.partA, B = D.partB;
            leftInner = `
              ${e2wSubTabsHtml}
              <div class="sp-wb">
                <div class="sp-wb-head"><b>小作文（10 分）· 4 格式外壳</b></div>
                <div class="sp-wb-list">
                  ${A.shells.map(sh => {
                    const txt = [...(sh.headLines || []), ...(sh.p1Fixed ? ['', sh.p1Fixed] : []), ...(sh.p3Fixed ? ['', sh.p3Fixed] : []), ...(sh.footLines && sh.footLines.length ? ['', ...sh.footLines] : [])].join('\n');
                    return `<div class="sp-wb-item">
                      <div class="sp-wb-itop"><b>${esc(sh.name)}</b><span class="sp-wb-cue">${esc(sh.freq)}</span><button type="button" class="sp-copy-btn" style="margin-left:auto" data-copy-txt="${esc(txt)}">复制</button></div>
                      <div class="sp-fmt-line" style="font-family:Georgia,serif;font-size:14px;line-height:1.68;color:var(--sp-e2e7f2)">${esc(txt)}</div>
                    </div>`;
                  }).join('')}
                </div>
              </div>
              <div class="sp-wb" style="margin-top:12px">
                <div class="sp-wb-head"><b>小作文 · 首段开场与 4 核心段</b></div>
                <div class="sp-wb-foot">
                  <div class="sp-wb-line"><em>熟人</em><span style="font-family:Georgia,serif">${esc(A.openings.friend)}</span></div>
                  <div class="sp-wb-line"><em>生人</em><span style="font-family:Georgia,serif">${esc(A.openings.stranger)}</span></div>
                  <div class="sp-wb-line"><em>尾段</em><span style="font-family:Georgia,serif">${esc(A.closing)}</span></div>
                </div>
                <div class="sp-wb-list">
                  ${A.coreBlocks.map(c => {
                    const body = c.pronouns
                      ? `I: ${c.pronouns.I.join(' ')}\nhe/they: 替换主语及谓语即可`
                      : (c.lines || []).join('\n');
                    return `<div class="sp-wb-item">
                      <div class="sp-wb-itop"><b>${esc(c.name)}</b><button type="button" class="sp-copy-btn" style="margin-left:auto" data-copy-txt="${esc(c.pronouns ? c.pronouns.I.join(' ') : (c.lines || []).join(' '))}">复制</button></div>
                      <div class="sp-fmt-line" style="font-family:Georgia,serif;font-size:14px;line-height:1.68;color:var(--sp-e2e7f2)">${esc(body)}</div>
                    </div>`;
                  }).join('')}
                </div>
                <details class="sp-fold">
                  <summary><b>5 类低频兜底（道歉 / 感谢 / 投诉 / 询问 / 祝贺）</b></summary>
                  <div class="sp-fold-body">
                    <div class="sp-wb-list">
                      ${A.fallbacks5.map(f => `<div class="sp-wb-item">
                        <div class="sp-wb-itop"><b>${esc(f.name)}</b><button type="button" class="sp-copy-btn" style="margin-left:auto" data-copy-txt="${esc(f.text)}">复制</button></div>
                        <div class="sp-fmt-line" style="font-family:Georgia,serif;font-size:14px;color:var(--sp-e2e7f2)">${esc(f.text)}</div>
                      </div>`).join('')}
                    </div>
                  </div>
                </details>
              </div>
            `;
            rightInner = `<div class="sp-sol-card">
              <div class="sp-wb">
                <div class="sp-wb-head"><b>大作文（15 分）· 首段 5 图型</b></div>
                <div class="sp-wb-list">
                  ${B.p1Routes.map(r => `<div class="sp-wb-item">
                    <div class="sp-wb-itop"><b>${esc(r.name)}</b><button type="button" class="sp-copy-btn" style="margin-left:auto" data-copy-txt="${esc(r.text)}">复制</button></div>
                    <div class="sp-fmt-line" style="font-family:Georgia,serif;font-size:14px;line-height:1.68;color:var(--sp-e2e7f2)">${esc(r.text)}</div>
                  </div>`).join('')}
                </div>
              </div>
              <div class="sp-wb" style="margin-top:12px">
                <div class="sp-wb-head"><b>大作文 · 二段（主观 + 客因 4 路）</b></div>
                <div class="sp-wb-foot">
                  <div class="sp-wb-line"><em>静态主观</em><span style="font-family:Georgia,serif">${esc(B.p2Intro + ' ' + B.p2Subj.stat)}</span></div>
                  <div class="sp-wb-line"><em>动态主观</em><span style="font-family:Georgia,serif">${esc(B.p2Intro + ' ' + B.p2Subj.dyn)}</span></div>
                </div>
                <div class="sp-wb-list">
                  ${B.p2ObjRoutes.map(r => `<div class="sp-wb-item">
                    <div class="sp-wb-itop"><b>${esc(r.name)}</b><span class="sp-wb-cue">${esc(r.trigger)}</span><button type="button" class="sp-copy-btn" style="margin-left:auto" data-copy-txt="${esc(r.text)}">复制</button></div>
                    <div class="sp-fmt-line" style="font-family:Georgia,serif;font-size:14px;color:var(--sp-e2e7f2)">${esc(r.text)}</div>
                  </div>`).join('')}
                </div>
              </div>
              <div class="sp-wb" style="margin-top:12px">
                <div class="sp-wb-head"><b>大作文 · 尾段与负面图替换</b></div>
                <div class="sp-wb-foot">
                  <div class="sp-wb-line"><em>趋势预测</em><span style="font-family:Georgia,serif">${esc(B.p3Routes.trend.text)}</span></div>
                  <div class="sp-wb-line"><em>重要性</em><span style="font-family:Georgia,serif">${esc(B.p3Routes.importance.text)}</span></div>
                  <div class="sp-wb-line"><em>负面二段</em><span style="font-family:Georgia,serif">${esc(B.negSwitch.p2Replace)}</span></div>
                  <div class="sp-wb-line"><em>负面尾段</em><span style="font-family:Georgia,serif">${esc(B.negSwitch.p3Replace)}</span></div>
                </div>
              </div>
            </div>`;
          } else {
            const chk8 = readJSON('av.e2wr.chk8.v1', {}) || {};
            leftInner = `
              ${e2wSubTabsHtml}
              <div class="sp-wb-head" style="margin-bottom:10px">
                <b>smile bar 11 词</b>
                <div class="sp-pill-row" style="margin:0">
                  <button type="button" class="sp-pill${e2SmileMode === 'toDo' ? ' on' : ''}" data-sm-mode="toDo">小作文 to do</button>
                  <button type="button" class="sp-pill${e2SmileMode === 'doing' ? ' on' : ''}" data-sm-mode="doing">大作文 doing</button>
                </div>
              </div>
              <div class="sp-sb-grid">
                ${D.smileBar.map(w => {
                  const en = e2SmileMode === 'toDo' ? w.toDo : w.doing;
                  return `<button type="button" class="sp-sb-card${w.fallback ? ' is-fb' : ''}" data-copy-txt="${esc(en)}">
                    <div class="sp-sb-top">
                      <span class="sp-sb-code">${esc(w.code)}</span>
                      ${w.fallback ? '<span class="sp-sb-fb">保底</span>' : ''}
                    </div>
                    <div class="sp-sb-en">${esc(en)}</div>
                    <div class="sp-sb-zh">${esc(w.zh)}</div>
                    <div class="sp-sb-sc">${esc(w.scenes)}</div>
                  </button>`;
                }).join('')}
              </div>
            `;
            rightInner = `<div class="sp-sol-card">
              ${renderChecklistCard('8 条排雷清单', D.redlines8, chk8, 'e2chk8', 'spResetE2Chk')}
              <details class="sp-fold" style="margin-top:12px">
                <summary><b>4 小时冲刺安排</b></summary>
                <div class="sp-fold-body">
                  <div class="sp-wb-list">
                    ${D.phases.map(ph => `<div class="sp-wb-item">
                      <div class="sp-wb-itop"><span class="sp-wb-num">${esc(ph.mins)}</span><b>${esc(ph.title)}</b></div>
                      <p class="sp-wb-p">${esc(ph.task)}</p>
                    </div>`).join('')}
                  </div>
                </div>
              </details>
            </div>`;
          }
        } else if (isWrMethod) {
          const D1 = window.AV_WR_1DAY;
          const mTabs = `<div class="sp-e2w-tabs" role="tablist">
            <button type="button" class="sp-e2w-tab${wrMTab === 'lz' ? ' on' : ''}" data-wrm-tab="lz">论效</button>
            <button type="button" class="sp-e2w-tab${wrMTab === 'ls' ? ' on' : ''}" data-wrm-tab="ls">论说</button>
            <button type="button" class="sp-e2w-tab${wrMTab === 'chk' ? ' on' : ''}" data-wrm-tab="chk">自检</button>
          </div>
          <div class="sp-hard-bar">总分 65 · 限时 55–60m · 论效 600–660 字（只写 4 漏洞）· 论说 700–780 字</div>`;
          if (!D1) {
            leftInner = `${mTabs}<div class="sp-wb-p">方法数据加载失败，请刷新重试。</div>`;
          } else if (wrMTab === 'lz') {
            const L = D1.tab2Lz;
            const CR = window.AV_WR_CRAM;
            const filtered = L.router10.filter(r => wrRouterFilter === 'all' || r.branch === wrRouterFilter);
            const lzCramHtml = CR ? `<div class="sp-wb">
                <div class="sp-wb-head">
                  <b>4+4 骨架 · 考场照抄</b>
                  <button type="button" class="sp-copy-btn" data-copy-txt="${esc(CR.lz44.copyTpl)}">复制整篇</button>
                </div>
                <div class="sp-wb-foot">
                  ${CR.lz44.blocks.map(b => `<div class="sp-wb-line"><em>${esc(b.name)}</em><span class="sp-cram-copy">${esc(b.tpl)}</span></div>`).join('')}
                </div>
                <div class="sp-wb-line"><em>配速</em><span>${CR.lz44.timing.map(t => `${esc(t.m)} ${esc(t.t)}`).join(' → ')}</span></div>
              </div>
              <details class="sp-fold" style="margin-top:12px">
                <summary><b>七大错误 · 看到什么写哪句</b><span>强混不绝全白充</span></summary>
                <div class="sp-fold-body">
                  <div class="sp-cram-errs">${CR.err7.map(e => cramErrCard(e, true)).join('')}</div>
                  <p class="sp-cram-mut" style="margin-top:8px">${esc(CR.errRule.title)}</p>
                </div>
              </details>
              <div style="height:12px"></div>` : '';
            leftInner = `${mTabs}
              ${lzCramHtml}
              <div class="sp-wb">
                <div class="sp-wb-head"><b>审题三步与 5 层漏斗</b></div>
                <div class="sp-wb-foot">
                  ${L.steps3.map(s => `<div class="sp-wb-line"><em>步 ${esc(s.no)}</em><span><b>${esc(s.title)}：</b>${esc(s.desc)}</span></div>`).join('')}
                </div>
                <div class="sp-wb-list">
                  ${L.funnel5.map(f => `<div class="sp-wb-item">
                    <div class="sp-wb-itop"><span class="sp-wb-num">L${esc(f.ord)}</span><b>${esc(f.name)}</b><span class="sp-wb-cue">${esc(f.freq)}</span></div>
                    <div class="sp-wb-line"><em>识别</em><span>${esc(f.signal)}</span></div>
                    <div class="sp-wb-line"><em>打法</em><span>${esc(f.action)}</span></div>
                    <div class="sp-wb-line"><em>例题</em><span>${esc(f.ex)}</span></div>
                  </div>`).join('')}
                </div>
              </div>
              <div class="sp-wb" style="margin-top:12px">
                <div class="sp-wb-head">
                  <b>十大解题思路</b>
                  <div class="sp-pill-row" style="margin:0">
                    <button type="button" class="sp-pill${wrRouterFilter === 'all' ? ' on' : ''}" data-wr-rf="all">全部</button>
                    <button type="button" class="sp-pill${wrRouterFilter === 'measure' ? ' on' : ''}" data-wr-rf="measure">措施 3</button>
                    <button type="button" class="sp-pill${wrRouterFilter === 'causal' ? ' on' : ''}" data-wr-rf="causal">因果 7</button>
                  </div>
                </div>
                <div class="sp-wb-list">
                  ${filtered.map(r => `<div class="sp-wb-item">
                    <div class="sp-wb-itop"><span class="sp-wb-num">${r.no}</span><b>${esc(r.name)}</b><span class="sp-wb-cue">${esc(r.order)}</span></div>
                    <div class="sp-wb-line"><em>触发</em><span>${esc(r.trigger)}</span></div>
                    <div class="sp-wb-line"><em>打法</em><span>${esc(r.action)}</span></div>
                    <div class="sp-wb-line"><em>真题</em><span>${esc(r.ex)}</span></div>
                  </div>`).join('')}
                </div>
              </div>
              <div class="sp-wb" style="margin-top:12px">
                <div class="sp-wb-head"><b>他因词库</b></div>
                <div class="sp-wb-foot">
                  <div class="sp-wb-line"><em>国家社会</em><span>${esc(L.altFactors.nation)}</span></div>
                  <div class="sp-wb-line"><em>企业治理</em><span>${esc(L.altFactors.company)}</span></div>
                </div>
              </div>
            `;
            const bp = L.blueprint6;
            const d15 = L.demo2015;
            rightInner = `<div class="sp-sol-card">
              <div class="sp-wb">
                <div class="sp-wb-head"><b>六段成文模板</b></div>
                <div class="sp-wb-foot">
                  <div class="sp-wb-line"><em>标题</em><span>${esc(bp.titleRule)}</span></div>
                  <div class="sp-wb-line"><em>开头简版</em><span>${esc(bp.openShort)}</span></div>
                  <div class="sp-wb-line"><em>开头长版</em><span>${esc(bp.openLong)}</span></div>
                  <div class="sp-wb-line"><em>本论 4 段</em><span>${esc(bp.bodyRule)}</span></div>
                  ${bp.commentStyles.map(c => `<div class="sp-wb-line"><em>${esc(c.k.split('（')[0])}</em><span>${esc(c.v)}</span></div>`).join('')}
                  <div class="sp-wb-line"><em>结尾</em><span>${esc(bp.closeShort)}</span></div>
                  <div class="sp-wb-line"><em>措辞</em><span>${esc(bp.wording)}</span></div>
                </div>
              </div>
              <div class="sp-wb" style="margin-top:14px">
                <div class="sp-wb-head"><b>2015 真题示范</b><span>${esc(d15.words)}</span></div>
                <div class="sp-legend">
                  <span><i style="background:#60a5fa"></i>评论</span>
                  <span><i style="background:#94a3b8"></i>分析</span>
                </div>
                <div class="sp-wr-essay">
                  <p><b>${esc(d15.title)}</b></p>
                  <p>${esc(d15.open)}</p>
                  ${d15.body.map(b => `<p><span class="sp-seg-cmt">${esc(b.comment)}</span><span class="sp-seg-ana">${esc(b.analysis)}</span></p>`).join('')}
                  <p>${esc(d15.close)}</p>
                </div>
              </div>
            </div>`;
          } else if (wrMTab === 'ls') {
            const S3 = D1.tab3Ls;
            const CR = window.AV_WR_CRAM;
            const curSc = S3.reverseAssoc.presets[wrAssocScene] || S3.reverseAssoc.presets.personal;
            const lsCramHtml = CR ? `<div class="sp-wb">
                <div class="sp-wb-head"><b>4+4 成文骨架</b><span>${esc(CR.ls44.score)}</span></div>
                <div class="sp-wb-foot">
                  ${CR.ls44.blocks.map(b => `<div class="sp-wb-line"><em>${esc(b.name)}</em><span><b class="mono">${esc(b.words)}</b> ${esc(b.tpl)}</span></div>`).join('')}
                </div>
              </div>
              <div class="sp-wb" style="margin-top:12px">
                <div class="sp-wb-head"><b>四种分论点结构 · 按「你有什么」选</b></div>
                <div class="sp-cram-grid">
                  ${CR.ls44.structs4.map(s => `<div class="sp-cram-card is-${esc(s.cls)}">
                    <div class="sp-cram-card-h"><b>${esc(s.name)}</b><span>${esc(s.pick)}</span></div>
                    ${s.points.map((p, i) => `<div class="sp-cram-card-l"><i>${i + 1}</i>${esc(p)}</div>`).join('')}
                    <p class="sp-cram-mut">${esc(s.note)}</p>
                  </div>`).join('')}
                </div>
              </div>
              <details class="sp-fold" style="margin-top:12px">
                <summary><b>论证四招 · 段落填空</b><span>过渡 2 + 论证 2</span></summary>
                <div class="sp-fold-body">
                  ${CR.ls44.moves4.transition.concat(CR.ls44.moves4.argue).map(m => `<div class="sp-wb-line"><em>${esc(m.k)}</em><span><b>${esc(m.name)}</b>：<span class="sp-cram-copy">${esc(m.tpl)}</span></span></div>`).join('')}
                </div>
              </details>
              <div class="sp-wb" style="margin-top:12px">
                <div class="sp-wb-head"><b>${esc(CR.ls44.para4.title)}</b></div>
                <div class="sp-wb-foot">${CR.ls44.para4.parts.map(p => `<div class="sp-wb-line"><em>${esc(p.k)}</em><span>${esc(p.v)}</span></div>`).join('')}</div>
              </div>
              <div style="height:12px"></div>` : '';
            leftInner = `${mTabs}
              ${lsCramHtml}
              <div class="sp-wb">
                <div class="sp-wb-head"><b>三步立意与 4 类题型</b></div>
                <div class="sp-wb-foot">
                  ${S3.formula3.map(f => `<div class="sp-wb-line"><em>步 ${esc(f.no)}</em><span><b>${esc(f.title)}：</b>${esc(f.desc)}</span></div>`).join('')}
                </div>
                <div class="sp-wb-list">
                  ${S3.types4.map(t => `<div class="sp-wb-item">
                    <div class="sp-wb-itop"><b>${esc(t.name)}</b><span class="sp-wb-cue">${esc(t.freq)}</span></div>
                    <p class="sp-wb-p">${esc(t.rule)}</p>
                  </div>`).join('')}
                </div>
              </div>
              <div class="sp-wb" style="margin-top:12px">
                <div class="sp-wb-head"><b>反向“联想法”</b></div>
                <div class="sp-tier-grid">
                  ${S3.reverseAssoc.tiers.map(t => `<div class="sp-tier-box is-${esc(t.cls)}"><b>${esc(t.k)}</b>${esc(t.v)}</div>`).join('')}
                </div>
                <div class="sp-pill-row" style="margin:6px 0 4px">
                  ${Object.keys(S3.reverseAssoc.presets).map(k => `<button type="button" class="sp-pill${wrAssocScene === k ? ' on' : ''}" data-wr-sc="${k}">${esc(S3.reverseAssoc.presets[k].label)}</button>`).join('')}
                </div>
                <div class="sp-wb-thesis">
                  <em>角色映射</em>
                  <p>${esc(curSc.mapping)}</p>
                </div>
                ${renderWr4LegendHtml()}
                <div class="sp-wb-head" style="padding-bottom:6px"><b>${esc(curSc.demoTitle)}</b></div>
                <div class="sp-wb-list">${curSc.paras.map(renderWr4ColorPara).join('')}</div>
                ${curSc.demo2Paras ? `<div class="sp-wb-head" style="margin-top:10px;padding-bottom:6px"><b>${esc(curSc.demo2Title)}</b></div>
                  <div class="sp-wb-list">${curSc.demo2Paras.map(renderWr4ColorPara).join('')}</div>` : ''}
              </div>
            `;
            rightInner = `<div class="sp-sol-card">
              <div class="sp-wb">
                <div class="sp-wb-head"><b>2013–2026 管综标准中心论点</b></div>
                <div class="sp-tbl-wrap"><table class="sp-tbl">
                  <thead><tr><th>年份</th><th>题型</th><th>中心论点</th></tr></thead>
                  <tbody>${S3.thesisGz.map(r => `<tr><td class="mono">${r.y}</td><td>${esc(r.type)}</td><td>${esc(r.thesis)}</td></tr>`).join('')}</tbody>
                </table></div>
              </div>
              <details class="sp-fold" style="margin-top:12px">
                <summary><b>2021–2026 经综中心论点</b></summary>
                <div class="sp-fold-body">
                  <div class="sp-tbl-wrap"><table class="sp-tbl">
                    <thead><tr><th>年份</th><th>措施/品质</th><th>中心论点</th></tr></thead>
                    <tbody>${S3.thesisJz.map(r => `<tr><td class="mono">${r.y}</td><td>${esc(r.act)}</td><td>${esc(r.thesis)}</td></tr>`).join('')}</tbody>
                  </table></div>
                </div>
              </details>
              <div class="sp-note-muted">注：论说文成文结构与功能段模板见左栏「4+4 成文骨架」与「论证四招」；本表只列历年标准中心论点，供立意对照。</div>
            </div>`;
          } else {
            const chkLz = readJSON('av.wr.chk.lz.v1', {}) || {};
            const chkLs = readJSON('av.wr.chk.ls.v1', {}) || {};
            leftInner = `${mTabs}
              ${renderChecklistCard('论效自检（8 项）', D1.tab4Checklist.lz8, chkLz, 'wrlz', 'spResetWrLz')}
              <div class="sp-actbar">
                <div class="sp-act-l"></div>
                <div class="sp-act-r"><button type="button" class="sp-btn-pri" id="spWrMethodDone">${SVG.check}<span>完成本轮复盘</span></button></div>
              </div>
            `;
            rightInner = `<div class="sp-sol-card">
              ${renderChecklistCard('论说自检（7 项）', D1.tab4Checklist.ls7, chkLs, 'wrls', 'spResetWrLs')}
            </div>`;
          }
        } else if (isWrPractice) {
          const isLz = item.wrPart === 'lz';
          const defSec = isLz ? 1500 : 1800;
          const curSec = timerSec > 0 ? timerSec : defSec;
          const D1 = window.AV_WR_1DAY || null;
          const siblings = pool.filter(x => x.nodeId === curNode.id).sort((a, b) => (b.y || 0) - (a.y || 0));
          const doneIds = new Set(((st.nodes[curNode.id] && st.nodes[curNode.id].okIds) || []));

          const CRW = window.AV_WR_CRAM;
          const skeletonHtml = CRW ? `<details class="sp-fold">
                <summary><b>${isLz ? '4+4 骨架' : '4+4 骨架与结构选择'}</b><span>照抄</span></summary>
                <div class="sp-fold-body">
                  <div class="sp-wb-foot">
                    ${(isLz ? CRW.lz44.blocks : CRW.ls44.blocks).map(b => `<div class="sp-wb-line"><em>${esc(b.name)}</em><span class="sp-cram-copy">${esc(b.tpl)}</span></div>`).join('')}
                  </div>
                  ${isLz ? `<div class="sp-wb-foot" style="margin-top:8px">${CRW.lz44.seg3.map(s => `<div class="sp-wb-line"><em>${esc(s.k)}</em><span>${esc(s.v)}</span></div>`).join('')}</div>` : `
                  <div class="sp-cram-grid" style="margin-top:10px">
                    ${CRW.ls44.structs4.map(s => `<div class="sp-cram-card is-${esc(s.cls)}">
                      <div class="sp-cram-card-h"><b>${esc(s.name)}</b><span>${esc(s.pick)}</span></div>
                      ${s.points.map((p, i) => `<div class="sp-cram-card-l"><i>${i + 1}</i>${esc(p)}</div>`).join('')}
                    </div>`).join('')}
                  </div>
                  <div class="sp-wb-foot" style="margin-top:8px">${CRW.ls44.moves4.transition.concat(CRW.ls44.moves4.argue).map(m => `<div class="sp-wb-line"><em>${esc(m.k)}</em><span>${esc(m.name)}：<span class="sp-cram-copy">${esc(m.tpl)}</span></span></div>`).join('')}</div>`}
                </div>
              </details>` : '';
          const quickCheatHtml = (D1 ? (isLz
            ? `<details class="sp-fold">
                <summary><b>思路速查</b></summary>
                <div class="sp-fold-body">
                  <div class="sp-wb-list">
                    ${D1.tab2Lz.router10.map(r => `<div class="sp-wb-item">
                      <div class="sp-wb-itop"><span class="sp-wb-num">${r.no}</span><b>${esc(r.name)}</b><span class="sp-wb-cue">${esc(r.order)}</span></div>
                      <p class="sp-wb-p">${esc(r.action)}</p>
                    </div>`).join('')}
                  </div>
                  <div class="sp-wb-foot" style="margin-top:8px">
                    <div class="sp-wb-line"><em>国家社会</em><span>${esc(D1.tab2Lz.altFactors.nation)}</span></div>
                    <div class="sp-wb-line"><em>企业治理</em><span>${esc(D1.tab2Lz.altFactors.company)}</span></div>
                  </div>
                </div>
              </details>`
            : `<details class="sp-fold">
                <summary><b>联想法速查</b></summary>
                <div class="sp-fold-body">
                  <div class="sp-wb-foot" style="margin-bottom:8px">
                    ${D1.tab3Ls.formula3.map(f => `<div class="sp-wb-line"><em>步 ${esc(f.no)}</em><span>${esc(f.desc)}</span></div>`).join('')}
                  </div>
                  <div class="sp-wb-list">
                    ${Object.values(D1.tab3Ls.reverseAssoc.presets).map(sc => `<div class="sp-wb-item">
                      <div class="sp-wb-itop"><b>${esc(sc.label)}</b></div>
                      <p class="sp-wb-p">${esc(sc.mapping)}</p>
                    </div>`).join('')}
                  </div>
                </div>
              </details>`) : '') + skeletonHtml;

          leftInner = `
            <div class="sp-year-bar">
              <div class="sp-pill-row">
                ${siblings.map(x => `<button type="button" class="sp-pill${x.id === item.id ? ' on' : ''}${doneIds.has(x.id) ? ' is-done' : ''}" data-pick-wr="${esc(x.id)}">${x.y}</button>`).join('')}
              </div>
              <button type="button" class="sp-timer-btn${timerRunning ? ' is-run' : ''}" id="spTimerBtn" data-def-sec="${defSec}">${timerRunning ? '暂停 ' : ''}<span id="spTimerVal">${fmtTimer(curSec)}</span></button>
            </div>
            <div class="sp-qhead">
              <span>${esc(item.shortTitle)}${reasonTag ? ' · ' + esc(reasonTag) : ''}</span>
              <span class="mono">${isLz ? '600–660 字' : '700–780 字'}</span>
            </div>
            <div class="sp-wr-mat">${(item.paras || []).map((p, i) => `<div class="sp-wr-p"><span class="sp-wr-pnum">${i + 1}</span><span>${esc(p)}</span></div>`).join('')}</div>
            ${quickCheatHtml}
            <div class="sp-actbar">
              <div class="sp-act-l">
                <button type="button" class="sp-btn-ghost" id="spPrev" ${hasPrev ? '' : 'disabled'}>${SVG.arrowL}<span>上一篇</span></button>
              </div>
              <div class="sp-act-r">
                ${isReview
                  ? `<button type="button" class="sp-btn-ghost" id="spRedo">${SVG.redo}<span>重练</span></button>
                     <button type="button" class="sp-btn-pri" id="spNext"><span>回到最新</span>${SVG.arrowR}</button>`
                  : (!revealed
                    ? `<button type="button" class="sp-btn-pri" id="spWrCheck">对照解析</button>`
                    : `<button type="button" class="sp-btn-ghost" id="spWrRetry">待复盘</button>
                       <button type="button" class="sp-btn-pri" id="spWrPass">${SVG.check}<span>已掌握 · 下一篇</span></button>`)}
              </div>
            </div>
          `;

          if (revealed) {
            const deltaNote = (lastRes && lastRes.outerDelta)
              ? `<div class="sp-sync-note">预估 ${lastRes.outerDelta > 0 ? '+' : ''}${lastRes.outerDelta.toFixed(1)} 分</div>`
              : '';
            const hasEssay = !!item.essayHtml;
            const wrTabHtml = `<div class="sp-e2w-tabs" style="margin-bottom:12px" role="tablist">
              <button type="button" class="sp-e2w-tab${wrRightTab === 'analysis' ? ' on' : ''}" data-wr-tab="analysis">${isLz ? '拆解' : '立意'}</button>
              ${hasEssay ? `<button type="button" class="sp-e2w-tab${wrRightTab === 'essay' ? ' on' : ''}" data-wr-tab="essay">范文</button>` : ''}
              <button type="button" class="sp-e2w-tab${wrRightTab === 'chk' ? ' on' : ''}" data-wr-tab="chk">自检</button>
            </div>`;
            let bodyHtml = item.benchmarkHtml || '';
            if (wrRightTab === 'essay' && hasEssay) bodyHtml = item.essayHtml;
            else if (wrRightTab === 'chk' && D1) {
              const cKey = isLz ? 'av.wr.chk.lz.v1' : 'av.wr.chk.ls.v1';
              const cObj = readJSON(cKey, {}) || {};
              bodyHtml = renderChecklistCard(
                isLz ? '论效自检（8 项）' : '论说自检（7 项）',
                isLz ? D1.tab4Checklist.lz8 : D1.tab4Checklist.ls7,
                cObj, isLz ? 'wrlz' : 'wrls', isLz ? 'spResetWrLz' : 'spResetWrLs'
              );
            }
            rightInner = `<div class="sp-sol-card">${wrTabHtml}${bodyHtml}${deltaNote}</div>`;
          }
        } else if (item.kind === 'e2_trans') {
          const tr = item.raw || {};
          const rf = item.ref || {};
          const savedT = readJSON('e2.trans.v1', {}) || {};
          const draft = savedT[item.id] || '';
          const zhLen = String(draft).replace(/\s/g, '').length;
          const transAll = pool.filter(x => x.kind === 'e2_trans');
          const seq = transAll.findIndex(x => x.id === item.id) + 1;

          leftInner = `
            <div class="sp-qhead">
              <span>${esc(curNode.title)}${reasonTag ? ` · ${esc(reasonTag)}` : ''}</span>
              <span class="mono">第 ${seq}/${transAll.length} 句</span>
            </div>
            <div class="sp-trans-en">${slashHtml(tr.text || '')}</div>
            <div class="sp-trans-meta">
              <span>${esc(tr.y)} 年 · 第 ${esc(tr.pIdx)} 段 · 第 ${esc(tr.sIdx)} 句</span>
              <span class="mono" id="spTransCount">${zhLen} 字</span>
            </div>
            <textarea class="sp-trans-ta" id="spTransInput" placeholder="逐句顺译：先写主干，再塞修饰。生词用上义词或「这 / 该」顶替，绝不空白…">${esc(draft)}</textarea>
            <div class="sp-actbar">
              <div class="sp-act-l">
                <button type="button" class="sp-btn-ghost" id="spPrev" ${hasPrev ? '' : 'disabled'}>${SVG.arrowL}<span>上一句</span></button>
              </div>
              <div class="sp-act-r">
                ${isReview
                  ? `<button type="button" class="sp-btn-ghost" id="spRedo">${SVG.redo}<span>重练</span></button>
                     <button type="button" class="sp-btn-pri" id="spNext"><span>回到最新</span>${SVG.arrowR}</button>`
                  : (!revealed
                    ? `<button type="button" class="sp-btn-pri" id="spTransCheck">对照参考译文</button>`
                    : `<button type="button" class="sp-btn-ghost" id="spTransRetry">没译顺 · 再来</button>
                       <button type="button" class="sp-btn-pri" id="spTransPass">${SVG.check}<span>译顺了 · 下一句</span></button>`)}
              </div>
            </div>`;

          if (revealed) {
            const deltaNote = (lastRes && lastRes.outerDelta)
              ? `<div class="sp-sync-note">预估 ${lastRes.outerDelta > 0 ? '+' : ''}${lastRes.outerDelta.toFixed(1)} 分</div>`
              : '';
            rightInner = `<div class="sp-sol-card">
              <div class="sp-wb">
                <div class="sp-wb-head">
                  <b>参考译文</b>
                  <button type="button" class="sp-copy-btn" data-copy-txt="${esc(rf.zh || '')}">复制</button>
                </div>
                <p class="sp-trans-zh">${esc(rf.zh || '暂无参考译文')}</p>
              </div>
              <div class="sp-wb" style="margin-top:12px">
                <div class="sp-wb-head"><b>译点</b><span>${esc(tr.y)} 年</span></div>
                <div class="sp-wb-foot">
                  <div class="sp-wb-line"><em>采分</em><span>${esc(rf.tip || '')}</span></div>
                  ${draft ? `<div class="sp-wb-line"><em>你的</em><span class="sp-trans-mine">${esc(draft)}</span></div>` : ''}
                </div>
              </div>
              <div class="sp-trans-hint">译不顺只有三种原因：主干没找准、修饰没摘掉、被动没出路。</div>
              ${deltaNote}
            </div>`;
          }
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
          } else if (item.kind === 'e2_slice') {
            const it = item.raw;
            if (it.sec === 'reading' || (it.sec === 'partb' && it.paras)) {
              passageHtml = `<div class="sp-passage is-en">${(it.paras || []).map(p => `<div style="margin-bottom:8px">${esc(p.text || '')}</div>`).join('')}</div>`;
            } else if (it.sec === 'cloze') {
              passageHtml = `<div class="sp-passage is-en">${it.topicSent ? `<div class="sp-topic-sent">${esc(it.topicSent)}</div>` : ''}<div>${it.sliceHtml || ''}</div></div>`;
            }
            stemHtml = it.stem ? esc(it.stem) : (it.sec === 'cloze' ? `完形填空第 ${it.n} 题：请选择最贴合语境的选项` : '');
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
            } else if (item.kind === 'e2_slice') {
              const it = item.raw;
              const p = item.plus;
              const deepQ = window.E2_DEEP_UPGRADE && window.E2_DEEP_UPGRADE.questions && window.E2_DEEP_UPGRADE.questions[it.id];
              let plusBlock = '';
              if (p && it.sec === 'reading') {
                plusBlock = `<div class="sp-wb">
                  <div class="sp-wb-head"><b>原文最小依据 · 决断</b><span>${esc(fmtLoc(p.loc || ''))}</span></div>
                  <div class="sp-wb-thesis"><em>原文依据</em><p class="sp-e2w-demo">${(p.minBasis || []).map(esc).join('<br>')}</p></div>
                  <div class="sp-wb-foot">
                    ${p.ignoreNoise ? `<div class="sp-wb-line"><em>去噪跳读</em><span>${esc(p.ignoreNoise)}</span></div>` : ''}
                    <div class="sp-wb-line"><em>一击决断</em><span><b>${esc(p.decision || '')}</b></span></div>
                  </div>
                </div>`;
              } else if (p && it.sec === 'cloze') {
                plusBlock = `<div class="sp-wb">
                  <div class="sp-wb-head"><b>完形锚点 · 秒杀</b><span>${esc(p.type || '')}</span></div>
                  <div class="sp-wb-foot">
                    <div class="sp-wb-line"><em>语境锚点</em><span>${esc(p.cue || '')}</span></div>
                    <div class="sp-wb-line"><em>秒杀逻辑</em><span><b>${esc(p.tip || '')}</b></span></div>
                  </div>
                </div>`;
              }
              const detailLines = [];
              if (deepQ && deepQ.logic) detailLines.push(`<div class="sp-wb-line"><em>主干精析</em><span>${esc(cleanBrand(deepQ.logic))}</span></div>`);
              if (it.key) detailLines.push(`<div class="sp-wb-line"><em>定位关键</em><span>${esc(cleanBrand(it.key))}</span></div>`);
              if (it.dwhy) detailLines.push(`<div class="sp-wb-line"><em>干扰排雷</em><span>${esc(cleanBrand(it.dwhy))}</span></div>`);
              if (it.tr) detailLines.push(`<div class="sp-wb-line"><em>参考译文</em><span>${esc(cleanBrand(it.tr))}</span></div>`);

              const detailBlock = detailLines.length ? `<div class="sp-wb" style="${plusBlock ? 'margin-top:12px' : ''}">
                <div class="sp-wb-head"><b>${plusBlock ? '主干拆解与逐项排雷' : '核心解析'}</b><span>${esc(it.arch || '')}</span></div>
                <div class="sp-wb-foot">${detailLines.join('')}</div>
              </div>` : '';

              solHtml = plusBlock + detailBlock;
            }
          }

          const isOk = revealed && pickedKey === ansKey;
          const synthHtml = revealed ? buildSynthesisHtml(subj, item) : '';

          leftInner = `
            <div class="sp-qhead">
              <span>${esc(curNode.title)}${revealed ? ' · ' + esc(item.typeLabel) : ''}${reasonTag ? ` · ${esc(reasonTag)}` : ''}</span>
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
                const e2Tag = (revealed && item.kind === 'e2_slice') ? getE2OptTag(item.raw, o.t) : null;
                return `<button type="button" class="${cls}" data-sp-opt="${esc(o.k)}" ${revealed ? 'disabled' : ''}>
                  <span class="sp-opt-k">${esc(o.k)}</span>
                  <span class="sp-opt-t">${subj === 'math' || subj === 'logic' ? o.t : esc(o.t)}</span>
                  ${e2Tag ? `<span class="sp-opt-tag ${e2Tag.cls}">${esc(e2Tag.txt)}</span>` : ''}
                </button>`;
              }).join('')}
            </div>
            <div class="sp-actbar">
              <div class="sp-act-l">
                <button type="button" class="sp-btn-ghost" id="spPrev" ${hasPrev ? '' : 'disabled'}>${SVG.arrowL}<span>上一题</span></button>
                ${revealed && pickedKey !== 'proof' ? `<span class="sp-verdict ${isOk ? 'is-ok' : 'is-bad'}">${isOk ? SVG.check : SVG.cross}<span>${isOk ? '正确' : `选 ${esc(pickedKey)} · 正解 ${esc(ansKey)}`}</span></span>` : ''}
              </div>
              <div class="sp-act-r">
                ${isReview
                  ? `<button type="button" class="sp-btn-ghost" id="spRedo">${SVG.redo}<span>重做</span></button>
                     <button type="button" class="sp-btn-pri" id="spNext"><span>${reviewIdx < hist.length - 1 ? '下一题' : '回到最新'}</span>${SVG.arrowR}</button>`
                  : (revealed
                    ? `<button type="button" class="sp-btn-pri" id="spNext"><span>下一题</span>${SVG.arrowR}</button>`
                    : `<button type="button" class="sp-btn-ghost" id="spSkip">${SVG.swap}<span>换一题</span></button>`)}
              </div>
            </div>
          `;

          if (revealed && (solHtml || synthHtml)) {
            const deltaNote = (lastRes && lastRes.outerDelta)
              ? `<div class="sp-sync-note">已同步总分账本 · 预估 ${lastRes.outerDelta > 0 ? '+' : ''}${lastRes.outerDelta.toFixed(2)} 分</div>`
              : '';
            rightInner = `<div class="sp-sol-card">${solHtml}${synthHtml}${deltaNote}</div>`;
          }
        }

        // 电脑端未作答前右栏（去废话，极简待机）
        const isRightEmpty = !rightInner;
        if (isRightEmpty) {
          const isPaper = isWrPractice || (isE2WritingNode && e2Tab === 'sandbox');
          const recent6 = hist.map((h, i) => ({ h, i })).slice(-6).reverse();
          rightInner = `<div class="sp-right-empty">
            <div class="sp-re-box">
              <div class="sp-re-t">${isPaper ? '参考解析' : '解析'}</div>
              ${isPaper ? `<button type="button" class="sp-btn-ghost" id="spRightReveal">展开参考</button>` : ''}
            </div>
            ${recent6.length ? `<div class="sp-recent-box">
              <div class="sp-recent-h"><span>最近记录</span><button type="button" class="sp-link-btn" id="spOpenHistAll">全部 ${hist.length}</button></div>
              <div class="sp-recent-list">
                ${recent6.map(({ h, i }) => `<button type="button" class="sp-hist-row" data-hidx="${i}">
                  <i class="sp-hist-dot ${h.ok ? 'is-ok' : 'is-bad'}" aria-hidden="true"></i>
                  <span class="sp-hist-main"><b>${esc(h.shortTitle)}</b><span>${esc(h.typeLabel)}</span></span>
                  <span class="sp-hist-tm">${fmtRelTime(h.at)}</span>
                </button>`).join('')}
              </div>
            </div>` : ''}
          </div>`;
        }

        app.innerHTML = `<section class="sp-studio">
          <div class="sp-bar">
            <div class="sp-bar-l">
              <a class="sp-back" href="#/spark">${SVG.chevL}<span>火种</span></a>
              <span class="sp-bar-subj">${esc(meta.name)}</span>
            </div>
            <div class="sp-bar-r">
              ${themeBtnHtml()}
              ${(subj === 'writing' || subj === 'e2') ? `<button type="button" class="sp-cram-btn" id="spCramBtn" title="考前急救卡">${SVG.bolt}<span>急救</span></button>` : ''}
              <button type="button" class="sp-hist-btn${showHistory ? ' on' : ''}" id="spToggleHist" title="刷题历史">${SVG.history}<span>历史${hist.length ? ' ' + hist.length : ''}</span></button>
              <span class="sp-score-chip sp-t-${tier.key}"><i class="sp-gem" aria-hidden="true"></i>${sc}</span>
            </div>
          </div>

          ${railHtml}
          ${histDrawerHtml}

          <div class="sp-split" id="spSplit">
            <div class="sp-left">
              <article class="sp-card">${leftInner}</article>
            </div>
            <div class="sp-div" id="spDiv" title="拖动调节左右比例，双击复位"></div>
            <div class="sp-right${isRightEmpty ? ' is-empty' : ''}">${rightInner}</div>
          </div>
        </section>`;

        // 无抖动恢复滚动位置（切题/切主节点时才回顶）
        const nextRail = app.querySelector('.sp-rail');
        if (nextRail && prevRailX) nextRail.scrollLeft = prevRailX;
        if (resetScroll) {
          window.scrollTo(0, 0);
        } else {
          if (prevWinY) window.scrollTo(0, prevWinY);
          const nl = app.querySelector('.sp-left');
          const nr = app.querySelector('.sp-right');
          if (nl && prevLeftY) nl.scrollTop = prevLeftY;
          if (nr && prevRightY) nr.scrollTop = prevRightY;
        }

        document.title = `${meta.name} · 火种计划`;
        if (subj === 'math' || subj === 'logic') typesetEl(app);
        bindThemeBtn(app);
        bindDivider();

        const openHistoryAt = idx => {
          const entry = hist[idx];
          if (!entry) return;
          const target = poolById[entry.id];
          if (!target) { toast('该题未在当前题池中找到'); return; }
          reviewIdx = idx;
          curPick = { item: target, reason: '回看历史' };
          pickedKey = entry.pickedKey || 'proof';
          lastRes = null;
          showHistory = false;
          draw(true);
        };

        const backToLive = () => {
          stopTimer(); timerSec = 0;
          reviewIdx = -1;
          curPick = livePick;
          pickedKey = '';
          lastRes = null;
          startedAt = Date.now();
          draw(true);
        };

        const goNext = () => {
          stopTimer(); timerSec = 0;
          if (isReview) {
            if (reviewIdx < hist.length - 1) { openHistoryAt(reviewIdx + 1); return; }
            backToLive();
            return;
          }
          if (isE2WritingNode && e2Tab === 'sandbox') {
            const sbs = pool.filter(x => x.kind === 'e2_sandbox');
            const curI = sbs.findIndex(x => x.id === item.id);
            const nextSb = sbs[(curI + 1) % Math.max(1, sbs.length)] || sbs[0];
            livePick = { item: nextSb, reason: '' };
          } else {
            livePick = pickNextSpark(subj, pool, { nodeId: activeNodeId, excludeId: item.id });
          }
          if (livePick && livePick.item) {
            if (livePick.item.nodeId && !activeNodeId) activeNodeId = livePick.item.nodeId;
            SP.subjs[subj].curId = livePick.item.id;
            saveSpark();
          }
          curPick = livePick;
          pickedKey = '';
          lastRes = null;
          wrRightTab = 'analysis';
          startedAt = Date.now();
          draw(true);
        };

        const goPrev = () => {
          stopTimer(); timerSec = 0;
          if (isReview) {
            if (reviewIdx > 0) openHistoryAt(reviewIdx - 1);
            return;
          }
          if (!hist.length) return;
          let idx = hist.length - 1;
          if (hist[idx].id === item.id && idx > 0) idx--;
          openHistoryAt(idx);
        };

        const redoCurrent = () => {
          stopTimer(); timerSec = 0;
          reviewIdx = -1;
          livePick = { item, reason: '' };
          curPick = livePick;
          SP.subjs[subj].curId = item.id;
          saveSpark();
          pickedKey = '';
          lastRes = null;
          startedAt = Date.now();
          draw(false);
        };

        // 节点切换
        app.querySelectorAll('[data-sp-node]').forEach(btn => {
          btn.onclick = () => {
            stopTimer(); timerSec = 0;
            const nid = btn.dataset.spNode;
            activeNodeId = nid;
            reviewIdx = -1;
            showHistory = false;
            livePick = pickNextSpark(subj, pool, { nodeId: nid });
            curPick = livePick;
            if (curPick && curPick.item) {
              SP.subjs[subj].curId = curPick.item.id;
              saveSpark();
            }
            pickedKey = '';
            lastRes = null;
            wrRightTab = 'analysis';
            startedAt = Date.now();
            draw(true);
          };
        });

        // 通用事件：复制、计时、自检清单勾选与重置
        app.querySelectorAll('[data-copy-txt]').forEach(b => {
          b.onclick = () => copyText(b.dataset.copyTxt || '');
        });
        const timerBtn = app.querySelector('#spTimerBtn');
        if (timerBtn) timerBtn.onclick = () => toggleTimer(parseInt(timerBtn.dataset.defSec, 10) || 1500);

        const bindChk = (attr, lsKey, resetId) => {
          app.querySelectorAll(`[data-chk="${attr}"]`).forEach(cb => {
            cb.onchange = () => {
              const cur = readJSON(lsKey, {}) || {};
              if (cb.checked) cur[cb.dataset.cidx] = 1;
              else delete cur[cb.dataset.cidx];
              writeJSON(lsKey, cur);
              draw(false);
            };
          });
          const rb = app.querySelector('#' + resetId);
          if (rb) rb.onclick = () => { writeJSON(lsKey, {}); toast('已重置'); draw(false); };
        };
        bindChk('e2chk8', 'av.e2wr.chk8.v1', 'spResetE2Chk');
        bindChk('wrlz', 'av.wr.chk.lz.v1', 'spResetWrLz');
        bindChk('wrls', 'av.wr.chk.ls.v1', 'spResetWrLs');

        // 英语二作文 3 标签与真题切换
        app.querySelectorAll('[data-e2-tab]').forEach(btn => {
          btn.onclick = () => { e2Tab = btn.dataset.e2Tab; draw(true); };
        });
        const jumpItemById = tid => {
          const target = poolById[tid];
          if (!target) return;
          stopTimer(); timerSec = 0;
          if (subj === 'e2') e2Tab = 'sandbox';
          reviewIdx = -1;
          livePick = { item: target, reason: '' };
          curPick = livePick;
          SP.subjs[subj].curId = target.id;
          saveSpark();
          pickedKey = '';
          lastRes = null;
          wrRightTab = 'analysis';
          startedAt = Date.now();
          draw(true);
        };
        app.querySelectorAll('[data-pick-sb]').forEach(b => { b.onclick = () => jumpItemById(b.dataset.pickSb); });
        app.querySelectorAll('[data-pick-wr]').forEach(b => { b.onclick = () => jumpItemById(b.dataset.pickWr); });
        app.querySelectorAll('[data-mat-yr]').forEach(b => {
          b.onclick = () => {
            const yr = parseInt(b.dataset.matYr, 10);
            e2MatrixYear = e2MatrixYear === yr ? 0 : yr;
            draw(false);
          };
        });
        app.querySelectorAll('[data-sm-mode]').forEach(b => {
          b.onclick = () => { e2SmileMode = b.dataset.smMode; draw(false); };
        });

        // 管综写作方法台交互
        app.querySelectorAll('[data-wrm-tab]').forEach(b => {
          b.onclick = () => { wrMTab = b.dataset.wrmTab; draw(true); };
        });
        app.querySelectorAll('[data-wr-rf]').forEach(b => {
          b.onclick = () => { wrRouterFilter = b.dataset.wrRf; draw(false); };
        });
        app.querySelectorAll('[data-wr-sc]').forEach(b => {
          b.onclick = () => { wrAssocScene = b.dataset.wrSc; draw(false); };
        });
        const wrMDone = app.querySelector('#spWrMethodDone');
        if (wrMDone) wrMDone.onclick = () => {
          const res = recordSparkAnswer('writing', item, true, 60, pool, { pickedKey: 'proof' });
          toast(res.tierUp ? `写作晋升 ${res.tierUp.label}（${res.newScore}分）` : '已记录');
          draw(false);
        };

        // 历史抽屉事件
        const togHist = app.querySelector('#spToggleHist');
        if (togHist) togHist.onclick = () => { showHistory = !showHistory; draw(); };
        const cramBtn = app.querySelector('#spCramBtn');
        if (cramBtn) cramBtn.onclick = () => mountCramSheet(app, subj);
        const closeHist = app.querySelector('#spCloseHist');
        if (closeHist) closeHist.onclick = () => { showHistory = false; draw(); };
        const openAll = app.querySelector('#spOpenHistAll');
        if (openAll) openAll.onclick = () => { showHistory = true; histFilter = 'all'; draw(); };
        app.querySelectorAll('[data-hf]').forEach(b => {
          b.onclick = () => { histFilter = b.dataset.hf; draw(); };
        });
        app.querySelectorAll('[data-hidx]').forEach(b => {
          b.onclick = () => openHistoryAt(parseInt(b.dataset.hidx, 10));
        });

        const prevBtn = app.querySelector('#spPrev');
        if (prevBtn) prevBtn.onclick = goPrev;
        const redoBtn = app.querySelector('#spRedo');
        if (redoBtn) redoBtn.onclick = redoCurrent;

        if (item.kind === 'e2_trans') {
          const taT = app.querySelector('#spTransInput');
          if (taT) {
            taT.oninput = () => {
              const m = readJSON('e2.trans.v1', {}) || {};
              m[item.id] = taT.value;
              writeJSON('e2.trans.v1', m);
              const c = app.querySelector('#spTransCount');
              if (c) c.textContent = String(taT.value).replace(/\s/g, '').length + ' 字';
            };
          }
          const ckT = app.querySelector('#spTransCheck');
          if (ckT) ckT.onclick = () => { pickedKey = 'trans'; draw(); };
          const nxT = app.querySelector('#spNext');
          if (nxT) nxT.onclick = goNext;
          const reT = app.querySelector('#spRedo');
          if (reT) reT.onclick = () => { pickedKey = ''; draw(); };
          const finishTrans = ok => {
            const sec = Math.max(10, (Date.now() - startedAt) / 1000);
            const res = recordSparkAnswer(subj, item, ok, sec, pool, { pickedKey: 'trans' });
            if (res.tierUp) toast(`${meta.name}晋升 ${res.tierUp.label}（${res.newScore}分）`);
            else toast(ok ? '译顺了，已同步总分' : '已记入待复练');
            goNext();
          };
          const psT = app.querySelector('#spTransPass');
          if (psT) psT.onclick = () => finishTrans(true);
          const rtT = app.querySelector('#spTransRetry');
          if (rtT) rtT.onclick = () => finishTrans(false);
        } else if (isWrPractice || (isE2WritingNode && e2Tab === 'sandbox')) {
          app.querySelectorAll('[data-wr-tab]').forEach(btn => {
            btn.onclick = () => { wrRightTab = btn.dataset.wrTab; draw(); };
          });
          const revealWrite = () => { stopTimer(); pickedKey = 'proof'; draw(); };
          const chkBtn = app.querySelector('#spWrCheck');
          if (chkBtn) chkBtn.onclick = revealWrite;
          const rightRev = app.querySelector('#spRightReveal');
          if (rightRev) rightRev.onclick = revealWrite;
          const skBtn = app.querySelector('#spSkip');
          if (skBtn) skBtn.onclick = goNext;
          const nxBtn = app.querySelector('#spNext');
          if (nxBtn) nxBtn.onclick = goNext;

          const finishWrite = isPass => {
            stopTimer(); timerSec = 0;
            const sec = Math.max(10, (Date.now() - startedAt) / 1000);
            const res = recordSparkAnswer(subj, item, isPass, sec, pool, { pickedKey: 'proof' });
            if (res.tierUp) toast(`${meta.name}晋升 ${res.tierUp.label}（${res.newScore}分）`);
            else toast(isPass ? '已掌握并同步总分' : '已记入待复练');
            goNext();
          };
          const passBtn = app.querySelector('#spWrPass');
          if (passBtn) passBtn.onclick = () => finishWrite(true);
          const retryBtn = app.querySelector('#spWrRetry');
          if (retryBtn) retryBtn.onclick = () => finishWrite(false);
        } else if (!isE2WritingNode && !isWrMethod) {
          app.querySelectorAll('[data-sp-opt]').forEach(btn => {
            btn.onclick = () => {
              if (pickedKey) return;
              pickedKey = btn.dataset.spOpt;
              const ok = pickedKey === ansKey;
              const sec = Math.max(1, (Date.now() - startedAt) / 1000);
              lastRes = recordSparkAnswer(subj, item, ok, sec, pool, { pickedKey, ansKey });
              if (lastRes.tierUp) toast(`${meta.name}晋升 ${lastRes.tierUp.label}（${lastRes.newScore}分）`);
              draw();
            };
          });
          const nx = app.querySelector('#spNext');
          const sk = app.querySelector('#spSkip');
          if (nx) nx.onclick = goNext;
          if (sk) sk.onclick = goNext;
        }
      };

      // 桌面端方向键快捷切换（离开时同步清理定时器）
      if (window.__spKeyClean) window.__spKeyClean();
      const onKey = ev => {
        if (!inSpark() || ev.metaKey || ev.ctrlKey || ev.altKey) return;
        const tag = ev.target && ev.target.tagName;
        if (tag === 'INPUT' || tag === 'SELECT') return;
        if (ev.key === 'ArrowLeft') {
          const p = app.querySelector('#spPrev');
          if (p && !p.disabled) p.click();
        } else if (ev.key === 'ArrowRight') {
          const n = app.querySelector('#spNext');
          if (n) n.click();
        }
      };
      document.addEventListener('keydown', onKey);
      window.__spKeyClean = () => { stopTimer(); document.removeEventListener('keydown', onKey); };

      draw();
    }).catch(err => {
      window.__spErr = err;
      if (window.console && console.error) console.error('[spark] render failed', err);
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
    const itemId = parts[4] ? decodeURIComponent(parts[4]) : '';
    if (!subj) { renderHub(app); return; }
    if (act === 'play') { renderStudio(app, subj, param, itemId); return; }
    renderStudio(app, subj, '', itemId);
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
    calcE2OuterEst,
    calcWritingOuterEst,
    cleanBrand,
    ROUTES
  };
})();
