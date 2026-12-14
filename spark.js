/* avanger · 火种计划 v2.0（黑曜石/亮色双主题 · 电脑左右分屏 · 刷题历史回看 · 主站分值实时联动） */
(function () {
  'use strict';

  const SPARK_VER = '火种计划 v2.0';
  const STORE_KEY = 'av.spark.v1';
  const SPLIT_KEY = 'av.spark.split';

  /* ───────────── 外观：黑曜石（默认）/ 亮色 ─────────────
     只在火种路由内生效：离开 #/spark* 自动摘掉 spark-light，不影响全站主题。 */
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
    redo: '<svg class="sp-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.5-3.6L13 6"/><path d="M13 3.2V6h-2.8"/></svg>'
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

  /* ───────────── 1. 持久化状态（兼容旧档，取消锁定，新增刷题历史与主站分值变动） ───────────── */
  function emptySubj() {
    return {
      score: 0, nodes: {}, answered: {}, history: [], curId: '',
      estDelta: 0, streakOk: 0, streakBad: 0, recentIds: [], recentTypes: []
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

  /* ───────────── 2. 四科学习路线节点（精简、聚焦） ───────────── */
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
      { id: 'w-n1', no: '1', short: '论证有效性', title: '论效动笔 · 2021–2026 原卷', weight: 35, target: 3 },
      { id: 'w-n2', no: '2', short: '论说文', title: '论说动笔 · 2021–2026 原卷', weight: 35, target: 3 },
      { id: 'w-n3', no: '3', short: '2027 押题', title: '考前盲写 · 2027 预测题', weight: 30, target: 2 }
    ],
    e2: [
      { id: 'e-n1', no: '1', short: '阅读细节', title: '阅读 · 细节定位与同义替换', weight: 18, target: 4,
        sec: 'reading', archs: ['细节定位', '同义替换'] },
      { id: 'e-n2', no: '2', short: '推断因果', title: '阅读 · 跨句推断与因果对比', weight: 17, target: 4,
        sec: 'reading', archs: ['跨句跨段推断', '因果与对比'] },
      { id: 'e-n3', no: '3', short: '主旨例证', title: '阅读 · 态度主旨与例证题', weight: 16, target: 4,
        sec: 'reading', archs: ['态度与主旨', '词义与例证'] },
      { id: 'e-n4', no: '4', short: '完形主力', title: '完形 · 固定搭配与逻辑连接', weight: 17, target: 4,
        sec: 'cloze', clozeTypes: ['固定搭配', '逻辑连接'] },
      { id: 'e-n5', no: '5', short: '复现新题型', title: '完形复现与新题型专名配对', weight: 16, target: 4,
        sec: 'mixed_c_pb', clozeTypes: ['复现照应', '情感主旨', '反差对照', '常识词义'] },
      { id: 'e-n6', no: '6', short: '英语作文', title: '作文 25 分 · 真题动笔与语块示范', weight: 16, target: 4,
        sec: 'e2_writing' }
    ]
  };

  /* ───────────── 3. 主站账本双向同步与站外预估分读取（0ms，不改旧 key） ───────────── */
  function readJSON(key, fb) {
    try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? fb : v; } catch (e) { return fb; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function calcE2OuterEst() {
    const myans = readJSON('e2.myans', {}) || {};
    const wrong = readJSON('e2.wrong.v1', {}) || {};
    let sumW = 0, okW = 0, done = 0;
    Object.keys(myans).forEach(y => {
      const yr = parseInt(y, 10);
      if (yr < 2010 || yr > 2026 || !myans[y] || typeof myans[y] !== 'object') return;
      Object.keys(myans[y]).forEach(nStr => {
        const n = parseInt(nStr, 10);
        if (n < 1 || n > 45 || !myans[y][nStr]) return;
        const w = n <= 20 ? 0.5 : 2.0;
        const key = `${yr}-${n}`;
        done++;
        sumW += w;
        if (!wrong[key]) okW += w;
      });
    });
    const priorAcc = 0.58, priorW = 12;
    const est60 = ((okW + priorAcc * priorW) / (sumW + priorW)) * 60;
    return { est: +est60.toFixed(1), max: 60, done };
  }

  function calcWritingOuterEst() {
    const wr = readJSON('gzb.wr.v1', {}) || {};
    const readMap = wr.read || {};
    const done = Object.keys(readMap).length;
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
    } else if (subj === 'e2' && item.kind === 'e2_write' && ok) {
      const wMap = readJSON('e2.wr2.spark', {}) || {};
      const isNew = !wMap[item.id];
      wMap[item.id] = Date.now();
      writeJSON('e2.wr2.spark', wMap);
      if (isNew) delta = 0.5;
    } else if (subj === 'writing' && item.kind === 'wr_write' && item.realId) {
      const before = calcWritingOuterEst().est;
      const wr = readJSON('gzb.wr.v1', {}) || {};
      wr.read = wr.read || {};
      wr.drafts = wr.drafts || {};
      if (ok) wr.read[item.realId] = Date.now();
      if (draftText && draftText.trim()) wr.drafts[item.realId] = draftText;
      writeJSON('gzb.wr.v1', wr);
      const after = calcWritingOuterEst().est;
      delta = +(after - before).toFixed(2);
    }
    if (delta) {
      SP.subjs[subj].estDelta = +((Number(SP.subjs[subj].estDelta) || 0) + delta).toFixed(2);
    }
    return delta;
  }

  /* ───────────── 4. 熟练度计分 & 刷题记录（无锁定、完整历史） ───────────── */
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

    // 3. Flow + 节点进度
    if (ok) { st.streakOk = (st.streakOk || 0) + 1; st.streakBad = 0; }
    else { st.streakOk = 0; st.streakBad = (st.streakBad || 0) + 1; }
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

    // 5. 同步主站账本与站外预估分
    const outerDelta = syncOuterLedger(subj, item, ok, extra.pickedKey || '', sec, extra.draft || '');
    const newScore = recalcSubjectScore(subj);
    const newTier = getTier(newScore);
    saveSpark();

    return {
      ok, isPseudo, prevScore, newScore, outerDelta,
      tierUp: newTier.key !== prevTier.key && newScore > prevScore ? newTier : null
    };
  }

  /* ───────────── 5. 速成推荐引擎（SparkRecEngine，无锁定强推） ───────────── */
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
  function getVer() { return (window.UFILES && window.UFILES.b) || '26122031'; }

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

  /* 写作：仅未污染的 2021–2026 原卷（12 篇）+ 2027 预测（3 篇），纯动笔写 + 右栏对照校对 */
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
          <div class="sol-plus-h"><b>考场选题板 · 必写 ${musts.length} 处${drops.length ? ` / 弃用 ${drops.length} 处` : ''}</b><span>${it.y} 管综论效</span></div>
          ${yp.thesis ? `<div class="sol-plus-row"><em>总结论</em><p>${esc(yp.thesis)}</p></div>` : ''}
          ${musts.map((c, i) => `<div class="sol-plus-row"><em>必写 ${i + 1}</em><p><b>第${c.para || 1}段 · ${esc(c.anchor)}</b>${c.cue ? '（' + esc(c.cue) + '）' : ''}<br>切口：${esc(c.cut || '')}${c.expand ? '<br>展开：' + esc(c.expand) : ''}</p></div>`).join('')}
          ${drops.length ? `<div class="sol-plus-row"><em>建议弃用</em><p>${drops.map(d => `第${d.para || 1}段「${esc(d.anchor)}」— ${esc(d.dropReason || '性价比偏低')}`).join('<br>')}</p></div>` : ''}
          ${yp.speedNote ? `<div class="sol-plus-row"><em>复盘要点</em><p>${esc(yp.speedNote)}</p></div>` : ''}
        </div>` : '';
        out.push({
          id: `spw-${it.id}`, realId: it.id, subj: 'writing', nodeId: 'w-n1',
          nodeTitle: '论证有效性 · 2021–2026 原卷',
          typeKey: 'wr-lz', typeLabel: '论效动笔',
          shortTitle: `${it.y} 管综论效 · ${it.title}`,
          hasPlus: !!yp, y: it.y, lv: 2, stdSec: 420,
          kind: 'wr_write', wrPart: 'lz', paras: it.material || [],
          placeholder: '先自己动笔写提纲（纸上写完也可直接点「对照校对」）：\n1. 温和质疑标题\n2. 挑出 4 处最直接的推理漏洞，用材料原词写反驳切口…',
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
          ${st.thesis ? `<div class="sol-plus-row"><em>核心立意</em><p>${esc(st.thesis)}</p></div>` : ''}
          ${yp && yp.model ? `<div class="sol-plus-row"><em>破题思路</em><p>${esc(yp.model)}</p></div>` : ''}
          ${yp && yp.boundary ? `<div class="sol-plus-row"><em>防杠边界</em><p>${esc(yp.boundary)}</p></div>` : ''}
          ${(st.redlines && st.redlines.length) ? `<div class="sol-plus-row"><em>防偏红线</em><p>${st.redlines.map(esc).join('<br>')}</p></div>` : ''}
          ${(yp && yp.argChains || []).map((a, idx) => `<div class="sol-plus-row"><em>分论点 ${idx + 1}</em><p><b>${esc(a.angle)}</b>：${esc(a.chain)}</p></div>`).join('')}
          ${yp && yp.mechanism ? `<div class="sol-plus-row"><em>落地解法</em><p>${esc(yp.mechanism.resistance)} → ${esc(yp.mechanism.solution)}</p></div>` : ''}
          ${(yp && yp.cases && yp.cases.length) ? `<div class="sol-plus-row"><em>参考案例</em><p>${yp.cases.map(c => `[${esc(c.side)}例] ${esc(c.text)}`).join('<br>')}</p></div>` : ''}
        </div>`;
        out.push({
          id: `spw-${it.id}`, realId: it.id, subj: 'writing', nodeId: 'w-n2',
          nodeTitle: '论说文 · 2021–2026 原卷',
          typeKey: 'wr-ls', typeLabel: '论说动笔',
          shortTitle: `${it.y} 管综论说 · ${it.title}`,
          hasPlus: !!yp, y: it.y, lv: 2, stdSec: 480,
          kind: 'wr_write', wrPart: 'ls', paras: it.material || [],
          placeholder: '先自己动笔列提纲（纸上写完也可直接点「对照校对」）：\n1. 亮明立场的标题 + 核心概念界定\n2. 两个展开分论点与对应案例\n3. 现实阻力 + 可落地做法…',
          benchmarkHtml
        });
      });

    (macro.predict2027 || []).forEach((pr, idx) => {
      const benchmarkHtml = `<div class="sol-plus-hero">
        <div class="sol-plus-h"><b>2027 预测参考蓝图</b><span>${esc(pr.probability ? '概率 ' + pr.probability : '考前预测')}</span></div>
        <div class="sol-plus-row"><em>命题方向</em><p>${esc(pr.direction || '')}</p></div>
        <div class="sol-plus-row"><em>命题依据</em><p>${esc(pr.reason || '')}</p></div>
        <div class="sol-plus-row"><em>参考骨架</em><p>${esc(pr.quickPlan || '')}</p></div>
      </div>`;
      out.push({
        id: `spw-p27-${idx}`, realId: '', subj: 'writing', nodeId: 'w-n3',
        nodeTitle: '2027 押题 · 限时盲写',
        typeKey: 'wr-p27', typeLabel: '2027 预测',
        shortTitle: `2027 预测 #${idx + 1}`,
        hasPlus: true, y: 2027, lv: 2, stdSec: 480,
        kind: 'wr_write', wrPart: 'ls', paras: [pr.mockPrompt || ''],
        placeholder: '限时 5 分钟写下你的审题结论、标题、两个分论点与落地做法…',
        benchmarkHtml
      });
    });

    return out;
  }

  /* 英语二冲刺题池：客观切片真题 + 作文真题动笔对照（零词块编号选择题） */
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

      allByYear.slice(0, 16).forEach(entry => {
        const isSmall = entry.no === '47';
        const chunkRows = entry.cids.map(id => cMap[id]).filter(Boolean).map(c => `
          <div class="sp-e2w-chunk">
            <div class="sp-e2w-en">${esc(c.en)}</div>
            <div class="sp-e2w-zh">${esc(c.zh)}${c.when ? `<span> · 适用：${esc(c.when)}</span>` : ''}</div>
          </div>
        `).join('');

        const benchmarkHtml = `<div class="sol-plus-hero">
          <div class="sol-plus-h"><b>高分示范句与可套用语块</b><span>${esc(entry.yr)} #${esc(entry.no)} · ${isSmall ? '小作文 10分' : '大作文 15分'}</span></div>
          ${entry.demo ? `<div class="sol-plus-row"><em>真题示范</em><p class="sp-e2w-demo">${fmtDemoEn(entry.demo)}</p></div>` : ''}
          <div class="sol-plus-row"><em>核心语块</em><div>${chunkRows}</div></div>
        </div>`;

        out.push({
          id: `e2w-${entry.yr}-${entry.no}`, subj: 'e2', nodeId: 'e-n6', nodeTitle: nodes[5].title,
          typeKey: isSmall ? 'e2w:partA' : 'e2w:partB',
          typeLabel: isSmall ? '小作文实战' : '大作文实战',
          shortTitle: `${entry.yr} 英语二作文 #${entry.no}`,
          hasPlus: true, y: Number(entry.yr) || 2025, lv: 2, stdSec: 180,
          kind: 'e2_write',
          promptTitle: `${entry.yr} 年英语二${isSmall ? '小作文 #47（10 分）' : '大作文 #48（15 分）'}`,
          topic: entry.topic,
          placeholder: isSmall
            ? '先试着用英文写出 2–3 句核心理由或中文提纲（纸上构思完也可直接点「对照示范」）…'
            : '先试着用英文写出图表总述句 + 2 个核心原因表达（纸上构思完也可直接点「对照示范」）…',
          benchmarkHtml
        });
      });
    }
    return out;
  }

  /* ───────────── 7. 题目精准关联卡（严格绑定当前这道题本身，绝不硬塞无关节点套话） ───────────── */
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
    if (subj === 'e2' && item.kind === 'e2_slice' && item.raw && item.raw.sec === 'reading' && item.plus && item.raw.dwhy) {
      return `<section class="sp-synth">
        <div class="sp-synth-h"><b>本题干扰项拆解</b><span>${esc(item.raw.arch || '阅读')}</span></div>
        <p class="sp-synth-rule">${esc(item.raw.dwhy)}</p>
      </section>`;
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
        ? `站外 ${out.est}/${out.max}`
        : `站外未测`;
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
      ? `<div class="sp-impact-line">火种已同步主站账本 · 站外预估总分 <b class="${totalDelta > 0 ? 'is-up' : 'is-dn'}">${totalDelta > 0 ? '+' : ''}${totalDelta.toFixed(1)} 分</b></div>`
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

  /* 电脑左右分屏 + 刷题历史一体化工作室 */
  function renderStudio(app, subj, initNodeId) {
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

      // 优先续接上次停留的题目（退出再进来不会随机变题）
      let livePick = null;
      if (!initNodeId && SP.subjs[subj].curId && poolById[SP.subjs[subj].curId]) {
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
      let pickedKey = '';
      let lastRes = null;
      let startedAt = Date.now();
      let showHistory = false;
      let histFilter = 'all'; // 'all' | 'wrong'
      let reviewIdx = -1;     // -1 = 当前新题, >= 0 = 回看 SP.subjs[subj].history[reviewIdx]

      // 恢复电脑端分屏比例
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

      const draw = () => {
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

        // 刷题历史抽屉（可筛选全部/错题，点击直接回看）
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
                <span>${esc(h.typeLabel)}${h.pickedKey && h.pickedKey !== 'proof' ? ` · 选 ${esc(h.pickedKey)}${h.ansKey && h.ansKey !== h.pickedKey ? ' / 正解 ' + esc(h.ansKey) : ''}` : (h.ok ? ' · 已掌握' : ' · 待复练')}</span>
              </span>
              <span class="sp-hist-tm">${fmtRelTime(h.at)}</span>
            </button>`).join('')}
          </div>` : `<div class="sp-hist-empty">${histFilter === 'wrong' ? '暂无错题记录' : '还没有刷题历史，做完第一题会自动记录'}</div>`}
        </section>` : '';

        const hasPrev = isReview
          ? reviewIdx > 0
          : (hist.length > 1 || (hist.length === 1 && hist[0].id !== item.id));

        // 构建左栏题目卡 & 右栏解析参考区
        let leftInner = '';
        let rightInner = '';
        let ansKey = '';
        const isWriteMode = item.kind === 'wr_write' || item.kind === 'e2_write';

        if (isWriteMode) {
          const draftKey = (item.kind === 'e2_write' ? 'av.spark.e2draft.' : 'av.spark.wrdraft.') + item.id;
          let savedDraft = '';
          try { savedDraft = localStorage.getItem(draftKey) || ''; } catch (e) {}
          const charCount = savedDraft.replace(/\s+/g, '').length;
          const isProof = revealed;

          const promptBlock = item.kind === 'wr_write'
            ? `<div class="sp-wr-mat">${(item.paras || []).map((p, i) => `<div class="sp-wr-p"><span class="sp-wr-pnum">${i + 1}</span><span>${esc(p)}</span></div>`).join('')}</div>`
            : `<div class="sp-wr-mat"><div class="sp-e2w-pt">${esc(item.promptTitle || '')}</div><div class="sp-e2w-topic">${esc(item.topic || '')}</div></div>`;

          leftInner = `
            <div class="sp-qhead">
              <span>${esc(item.nodeTitle)}${isReview ? ' <em class="sp-rev-tag">回看历史</em>' : ''}</span>
              <span class="mono">${esc(item.shortTitle)}</span>
            </div>
            ${promptBlock}
            <div class="sp-wr-bar">
              <span>${item.kind === 'e2_write' ? '先试写关键句或列思路（纸上写完可直接对照示范）' : '先自己动笔列提纲或写段落（纸上写完可直接对照校对）'}</span>
              <span class="mono" id="spWrWc">${charCount} 字</span>
            </div>
            <textarea class="sp-wr-ta" id="spWrTa" placeholder="${esc(item.placeholder || '')}">${esc(savedDraft)}</textarea>
            <div class="sp-actbar">
              <div class="sp-act-l">
                <button type="button" class="sp-btn-ghost" id="spPrev" ${hasPrev ? '' : 'disabled'}>${SVG.arrowL}<span>上一题</span></button>
              </div>
              <div class="sp-act-r">
                ${isReview
                  ? `<button type="button" class="sp-btn-ghost" id="spRedo">${SVG.redo}<span>重练</span></button>
                     <button type="button" class="sp-btn-pri" id="spNext"><span>回到最新</span>${SVG.arrowR}</button>`
                  : (!isProof
                    ? `<button type="button" class="sp-btn-ghost" id="spSkip">${SVG.swap}<span>换一篇</span></button>
                       <button type="button" class="sp-btn-pri" id="spWrCheck">${item.kind === 'e2_write' ? '对照高分示范' : '写完了 · 对照校对'}</button>`
                    : `<button type="button" class="sp-btn-ghost" id="spWrRetry">待打磨 · 下一篇</button>
                       <button type="button" class="sp-btn-pri" id="spWrPass">${SVG.check}<span>已掌握 · 下一篇</span></button>`)}
              </div>
            </div>
          `;

          if (isProof) {
            const deltaNote = (lastRes && lastRes.outerDelta)
              ? `<div class="sp-sync-note">已同步主站账本 · 站外预估 ${lastRes.outerDelta > 0 ? '+' : ''}${lastRes.outerDelta.toFixed(1)} 分</div>`
              : '';
            rightInner = `<div class="sp-sol-card">${item.benchmarkHtml || ''}${deltaNote}</div>`;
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

          const isOk = revealed && pickedKey === ansKey;
          const synthHtml = revealed ? buildSynthesisHtml(subj, item) : '';

          leftInner = `
            <div class="sp-qhead">
              <span>${esc(curNode.title)}${revealed ? ' · ' + esc(item.typeLabel) : ''}${isReview ? ' <em class="sp-rev-tag">回看历史</em>' : ''}</span>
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
              <div class="sp-act-l">
                <button type="button" class="sp-btn-ghost" id="spPrev" ${hasPrev ? '' : 'disabled'}>${SVG.arrowL}<span>上一题</span></button>
                ${revealed ? `<span class="sp-verdict ${isOk ? 'is-ok' : 'is-bad'}">${isOk ? SVG.check : SVG.cross}<span>${isOk ? '正确' : `选 ${esc(pickedKey)} · 正解 ${esc(ansKey)}`}</span></span>` : ''}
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
              ? `<div class="sp-sync-note">已同步主站账本 · 站外预估 ${lastRes.outerDelta > 0 ? '+' : ''}${lastRes.outerDelta.toFixed(2)} 分</div>`
              : '';
            rightInner = `<div class="sp-sol-card">${solHtml}${synthHtml}${deltaNote}</div>`;
          }
        }

        // 电脑端未作答前右栏：清爽待机提示 + 最近刷题快捷回看
        const isRightEmpty = !rightInner;
        if (isRightEmpty) {
          const recent6 = hist.map((h, i) => ({ h, i })).slice(-6).reverse();
          rightInner = `<div class="sp-right-empty">
            <div class="sp-re-box">
              <div class="sp-re-t">${isWriteMode ? '右侧对照参考区' : '右侧解析区'}</div>
              <p class="sp-re-p">${isWriteMode ? '在左侧完成构思或起草后，点击下方按钮即可在此处并排对照真题标准。' : '在左侧作答后，此处将同步展示核心秒杀解析与同源关联，方便对照原题。'}</p>
              ${isWriteMode ? `<button type="button" class="sp-btn-ghost" id="spRightReveal">直接对照参考</button>` : ''}
            </div>
            ${recent6.length ? `<div class="sp-recent-box">
              <div class="sp-recent-h"><span>最近刷题</span><button type="button" class="sp-link-btn" id="spOpenHistAll">全部 ${hist.length}</button></div>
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
              <button type="button" class="sp-hist-btn${showHistory ? ' on' : ''}" id="spToggleHist" title="刷题历史">${SVG.history}<span>历史${hist.length ? ' ' + hist.length : ''}</span></button>
              <span class="sp-mode-pill">${esc(isReview ? '回看历史' : (curPick.reason || '路线推进'))}</span>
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

        document.title = `${meta.name} · 火种计划`;
        if (subj === 'math' || subj === 'logic') typesetEl(app);
        bindThemeBtn(app);
        bindDivider();

        // 历史导航辅助函数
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
          window.scrollTo(0, 0);
          draw();
        };

        const backToLive = () => {
          reviewIdx = -1;
          curPick = livePick;
          pickedKey = '';
          lastRes = null;
          startedAt = Date.now();
          window.scrollTo(0, 0);
          draw();
        };

        const goNext = () => {
          if (isReview) {
            if (reviewIdx < hist.length - 1) { openHistoryAt(reviewIdx + 1); return; }
            backToLive();
            return;
          }
          livePick = pickNextSpark(subj, pool, { nodeId: activeNodeId, excludeId: item.id });
          if (livePick && livePick.item) {
            if (livePick.item.nodeId && !activeNodeId) activeNodeId = livePick.item.nodeId;
            SP.subjs[subj].curId = livePick.item.id;
            saveSpark();
          }
          curPick = livePick;
          pickedKey = '';
          lastRes = null;
          startedAt = Date.now();
          window.scrollTo(0, 0);
          draw();
        };

        const goPrev = () => {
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
          reviewIdx = -1;
          livePick = { item, reason: '重新作答' };
          curPick = livePick;
          SP.subjs[subj].curId = item.id;
          saveSpark();
          pickedKey = '';
          lastRes = null;
          startedAt = Date.now();
          draw();
        };

        // 节点切换
        app.querySelectorAll('[data-sp-node]').forEach(btn => {
          btn.onclick = () => {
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
            startedAt = Date.now();
            window.scrollTo(0, 0);
            draw();
          };
        });

        // 历史抽屉事件
        const togHist = app.querySelector('#spToggleHist');
        if (togHist) togHist.onclick = () => { showHistory = !showHistory; draw(); };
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

        if (isWriteMode) {
          const draftKey = (item.kind === 'e2_write' ? 'av.spark.e2draft.' : 'av.spark.wrdraft.') + item.id;
          const ta = app.querySelector('#spWrTa');
          const wc = app.querySelector('#spWrWc');
          if (ta) {
            ta.oninput = () => {
              try { localStorage.setItem(draftKey, ta.value); } catch (e) {}
              if (wc) wc.textContent = ta.value.replace(/\s+/g, '').length + ' 字';
            };
          }
          const revealWrite = () => { pickedKey = 'proof'; draw(); };
          const chkBtn = app.querySelector('#spWrCheck');
          if (chkBtn) chkBtn.onclick = revealWrite;
          const rightRev = app.querySelector('#spRightReveal');
          if (rightRev) rightRev.onclick = revealWrite;
          const skBtn = app.querySelector('#spSkip');
          if (skBtn) skBtn.onclick = goNext;
          const nxBtn = app.querySelector('#spNext');
          if (nxBtn) nxBtn.onclick = goNext;

          const finishWrite = isPass => {
            const sec = Math.max(10, (Date.now() - startedAt) / 1000);
            let draftVal = '';
            try { draftVal = localStorage.getItem(draftKey) || ''; } catch (e) {}
            const res = recordSparkAnswer(subj, item, isPass, sec, pool, { pickedKey: 'proof', draft: draftVal });
            if (res.tierUp) toast(`${meta.name}晋升 ${res.tierUp.label}（${res.newScore}分）`);
            else toast(isPass ? '已掌握并同步主站' : '已记入待打磨，稍后复练');
            goNext();
          };
          const passBtn = app.querySelector('#spWrPass');
          if (passBtn) passBtn.onclick = () => finishWrite(true);
          const retryBtn = app.querySelector('#spWrRetry');
          if (retryBtn) retryBtn.onclick = () => finishWrite(false);
        } else {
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

      // 桌面端方向键快捷切换（输入框内忽略）
      if (window.__spKeyClean) window.__spKeyClean();
      const onKey = ev => {
        if (!inSpark() || ev.metaKey || ev.ctrlKey || ev.altKey) return;
        const tag = ev.target && ev.target.tagName;
        if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
        if (ev.key === 'ArrowLeft') {
          const p = app.querySelector('#spPrev');
          if (p && !p.disabled) p.click();
        } else if (ev.key === 'ArrowRight') {
          const n = app.querySelector('#spNext');
          if (n) n.click();
        }
      };
      document.addEventListener('keydown', onKey);
      window.__spKeyClean = () => document.removeEventListener('keydown', onKey);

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
    if (act === 'play') { renderStudio(app, subj, param); return; }
    renderStudio(app, subj, '');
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
    ROUTES
  };
})();
