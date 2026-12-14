/* ── E2 Unified Learning Engine · Deep Analysis + iOS-Native Navigation ── */
(function () {
  'use strict';

  const LS_MYANS = 'e2.myans';
  const LS_VOCAB = 'e2.vocab.v1';
  const LS_WRONG = 'e2.wrong.v1';
  const LS_SLICE = 'e2.slice.v1';
  const LS_TRANS = 'e2.trans.v1';

  const SEC_CN = { reading: '阅读理解', cloze: '完形填空', partb: '新题型' };

  const ICON = {
    back: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8 10 12.5"/></svg>',
    audio: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6v4h2.8l3.2 2.6V3.4L5.3 6H2.5Z"/><path d="M11 5.6a3.4 3.4 0 0 1 0 4.8"/><path d="M12.9 3.8a6 6 0 0 1 0 8.4"/></svg>',
    book: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 3.5h4.2a1.8 1.8 0 0 1 1.3.6v9a1.5 1.5 0 0 0-1.3-.6H2.5v-9Z"/><path d="M13.5 3.5H9.3a1.8 1.8 0 0 0-1.3.6v9a1.5 1.5 0 0 1 1.3-.6h4.2v-9Z"/></svg>',
    filter: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4h11M4.5 8h7M6.5 12h3"/></svg>',
    shuffle: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5h2.2l5.6 7h3.2"/><path d="M11.5 3l2 1.5-2 1.5"/><path d="M2.5 11.5h2.2l1.8-2.2"/><path d="M9.5 6.7l.8-1.2h3.2"/><path d="M11.5 10l2 1.5-2 1.5"/></svg>',
    star: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2.2 1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6L8 2.2Z"/></svg>',
    dockDrill: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3.5" width="14" height="13" rx="2.5"/><path d="M6.5 8h7M6.5 11.5h4.5"/></svg>',
    dockWrite: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13.8 3.6a1.9 1.9 0 0 1 2.6 2.6L7.5 15.1 4 16l.9-3.5 8.9-8.9Z"/></svg>',
    dockTrans: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 5.5h7M7 3.5v2M5 5.5c.4 2.4 2.2 4.5 4.5 5.5M9 5.5c-.6 2.2-2.2 4.2-4.8 5.5"/><path d="m11.5 16 2.7-7 2.8 7M12.3 13.8h3.9"/></svg>',
    dockNote: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3.5h10a1.5 1.5 0 0 1 1.5 1.5v11.5L10 13.5l-6.5 3V5A1.5 1.5 0 0 1 5 3.5Z"/></svg>'
  };

  const BRIDGE_MAP = {
    '同义替换': { tag: '跨科联动 · 逻辑', text: '同义替换本质是概念外延保持不变的等价改写，与管综逻辑「偷换概念」考点互为镜像。' },
    '细节定位': { tag: '跨科联动 · 写作', text: '精准核对修饰限定词与数据范围，对应论证有效性分析中的「以偏概全 / 论据失真」识别。' },
    '因果与对比': { tag: '跨科联动 · 逻辑', text: '因果倒置、强加因果与对比转折，与管综逻辑因果谬误、削弱题一脉相通。' },
    '跨句跨段推断': { tag: '跨科联动 · 逻辑', text: '跨句整合前提推出温和结论，避免过度推理（「未必推出」陷阱）。' },
    '态度与主旨': { tag: '跨科联动 · 写作', text: '识别作者立场与让步转折结构，可直接迁移为英语二大作文与中文论说文的立意骨架。' },
    '词义与例证': { tag: '跨科联动 · 逻辑', text: '例证服务于前文论点——分清「论点句」与「论据句」是阅读与论证分析的共同基本功。' },
    '语境语义推断': { tag: '跨科联动 · 逻辑', text: '利用已知主干与情感极性锁定未知词，和逻辑排除法一样，由已知推未知。' },
    '固定与动宾搭配': { tag: '跨科联动 · 写作', text: '地道动宾与介词搭配可直接收入大作文语料库，让句式更地道。' },
    '逻辑衔接': { tag: '跨科联动 · 逻辑', text: '转折、让步、因果与递进连接词是英汉双语的通用逻辑路标。' },
    '词义辨析': { tag: '跨科联动 · 写作', text: '区分近义词的语域与感情色彩，避免写作中中式直译导致的用词不当。' },
    '小标题与主旨': { tag: '跨科联动 · 写作', text: '提炼段落中心词与高频抽象名词，训练段落主题句概括力。' },
    '人物与细节对应': { tag: '跨科联动 · 数学', text: '人名-观点-事件的一一对应，与管综分析推理「元素对应」完全一致。' }
  };

  const CLAUSE_WORDS = new Set([
    'that', 'which', 'who', 'whom', 'whose', 'where', 'when', 'while',
    'although', 'though', 'because', 'since', 'unless', 'until', 'however',
    'whereas', 'whether', 'therefore', 'moreover', 'nevertheless'
  ]);

  const RED_WORDS = new Set(['however', 'although', 'though', 'despite', 'while', 'because', 'yet', 'for example', 'for instance']);
  const GREEN_WORDS = new Set(['since', 'now that', 'if only', 'as for', 'as to', 'with regard to', 'with respect to', 'in reference to', 'for fear that']);
  const KEY_WORDS = {
    against: '反对/不利于', across: '横越/遍及', around: '围绕', off: '离开/脱落',
    over: '越过/遍及', through: '贯穿', toward: '朝向', within: '内部',
    subject: '易受…影响', disposable: '一次性的', average: '普通的', mean: '普通的',
    develop: '患(病)/养成', meet: '满足', shape: '影响', credit: '归功于',
    cover: '报道', raise: '引起', value: '重视', share: '共有'
  };

  const ARCH_ACTION = {
    '同义替换': '盯住定位句核心「动作 + 对象」，选换词不换义或双重否定项；警惕无中生有与偷换主宾。',
    '细节定位': '动词常替换、名词多保留；逐一核对时间/范围/主被动限定，排除张冠李戴。',
    '因果与对比': '分清因果方向防倒置；对比题跳过让步前半句，直取转折词（however / while）后重心。',
    '跨句跨段推断': '推理=温和同义改写，不脑补；定位句太短时向前后相邻句与代词句（this/such）扩一句。',
    '态度与主旨': '态度盯褒贬词与转折后，排黑名单词（tolerant / ambiguous / puzzled）；主旨抓首尾段高频主题词。',
    '词义与例证': '例证答案在例子前观点句（90%）；猜词不看表面义，按本句/上下句顺承同向或转折反向反推。',
    '语境语义推断': '先读首句定调，再看本句已知主干与情感方向，排除法锁定最贴合语境的词。',
    '固定与动宾搭配': '先判空格语法成分，再核对动词+宾语或介词固定习惯搭配。',
    '逻辑衔接': '先读空前、空后两句语义关系（转折/让步/因果/递进），优先核验红花逻辑词。',
    '词义辨析': '近义词看感情色彩与搭配对象，熟词优先留意高频僻义。',
    '小标题与主旨': '先上后下再对比：核心词要么同义替换、要么原词复现，直抓段首/转折/段尾句。',
    '人物与细节对应': '左顾右判去找+比：锁大写人名/机构，跳过实验手段，直读 said / concluded that 后观点。'
  };

  let renderSeq = 0;
  let activeKeyHandler = null;
  function setKeyHandler(fn) {
    if (activeKeyHandler) document.removeEventListener('keydown', activeKeyHandler);
    activeKeyHandler = fn ? (e => {
      if (!document.body.classList.contains('in-e2')) return;
      fn(e);
    }) : null;
    if (activeKeyHandler) document.addEventListener('keydown', activeKeyHandler);
  }
  function closeLightbox() {
    const lb = document.getElementById('e2w-lb');
    if (lb) lb.remove();
  }
  window.addEventListener('hashchange', () => {
    closePop();
    closeLightbox();
    if (!(location.hash || '').startsWith('#/e2')) {
      renderSeq++;
      setKeyHandler(null);
    }
  });

  function getVer() { return (window.UFILES && window.UFILES.b) || '26120806'; }
  function loadJSON(key, fb) { try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fb; } catch { return fb; } }
  function saveJSON(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function toastMsg(m) { if (typeof window.toast === 'function') window.toast(m); }
  function getApp() { return document.getElementById('app'); }
  function canSpeak() { return typeof window.speechSynthesis !== 'undefined'; }
  function speakText(text) {
    if (!canSpeak() || !text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/___/g, 'blank'));
      u.lang = 'en-US'; u.rate = 0.96;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function getMyAns() { return loadJSON(LS_MYANS, {}); }
  function setMyAns(y, n, letter) {
    const all = getMyAns();
    if (!all[y]) all[y] = {};
    all[y][n] = letter;
    saveJSON(LS_MYANS, all);
  }
  function clearMyAnsOne(y, n) {
    const all = getMyAns();
    if (all[y] && all[y][n] !== undefined) {
      delete all[y][n];
      saveJSON(LS_MYANS, all);
    }
  }
  function clearMyAnsYear(y) {
    const all = getMyAns();
    if (all[y]) {
      delete all[y];
      saveJSON(LS_MYANS, all);
    }
  }
  function getVocab() { const a = loadJSON(LS_VOCAB, []); return Array.isArray(a) ? a : []; }
  function getWrongMap() {
    const raw = loadJSON(LS_WRONG, {});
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
    try {
      if (localStorage.getItem('e2.wrong.v2sync') !== '1' && window.E2_SLICES && Array.isArray(window.E2_SLICES.items)) {
        const myans = getMyAns();
        window.E2_SLICES.items.forEach(it => {
          const picked = myans[it.y] && myans[it.y][it.n];
          if (picked && picked !== it.ans && !map[it.id]) {
            map[it.id] = Date.now();
            changed = true;
          }
        });
        localStorage.setItem('e2.wrong.v2sync', '1');
      }
    } catch {}
    if (changed) saveJSON(LS_WRONG, map);
    return map;
  }
  function setWrongFlag(id, flag) {
    const w = getWrongMap();
    if (flag) w[id] = Date.now(); else delete w[id];
    saveJSON(LS_WRONG, w);
  }
  function getTotalDoneCount(pool) {
    const set = new Set();
    const ans = getMyAns();
    Object.keys(ans || {}).forEach(y => {
      const yr = parseInt(y, 10);
      if (yr < 2010 || yr > 2025 || !ans[y]) return;
      Object.keys(ans[y]).forEach(nStr => {
        const n = parseInt(nStr, 10);
        if (n >= 1 && n <= 45) set.add(`${yr}-${n}`);
      });
    });
    const st = getSliceState();
    Object.keys(st.seen || {}).forEach(k => {
      const m = String(k).match(/^(201\d|202[0-5])[-|](\d{1,2})$/);
      if (m) {
        const n = parseInt(m[2], 10);
        if (n >= 1 && n <= 45) set.add(`${m[1]}-${n}`);
      }
    });
    return pool.filter(it => set.has(it.id)).length;
  }
  function getSliceState() {
    const raw = loadJSON(LS_SLICE, {}) || {};
    return Object.assign({ seen: {}, remQueue: [], lastArch: null, pending: {}, hist: {} }, raw, {
      pending: (raw && raw.pending && typeof raw.pending === 'object') ? raw.pending : {},
      hist: (raw && raw.hist && typeof raw.hist === 'object') ? raw.hist : {}
    });
  }
  function saveSliceState(st) { saveJSON(LS_SLICE, st); }

  const loaders = {};
  function loadScriptOnce(key, src, readyCheck, cb) {
    if (readyCheck()) { if (cb) cb(true); return; }
    if (!loaders[key]) {
      loaders[key] = new Promise(resolve => {
        const s = document.createElement('script');
        s.src = src; s.async = true;
        s.onload = () => resolve(true);
        s.onerror = () => { delete loaders[key]; resolve(false); };
        document.head.append(s);
      });
    }
    if (cb) loaders[key].then(cb);
  }

  function ensureGloss(cb) { loadScriptOnce('gloss', 'e2/gloss-data.js?v=' + getVer(), () => !!window.E2GLOSS_DATA, cb); }
  function ensureDeep(cb) { loadScriptOnce('deep', 'patches/e2-deep-upgrade.js?v=' + getVer(), () => !!window.E2_DEEP_UPGRADE, cb); }
  function ensureMethods(cb) { loadScriptOnce('methods', 'patches/e2-method-guide.js?v=' + getVer(), () => !!window.E2_METHODS, cb); }
  function ensureWR2(cb) { loadScriptOnce('wr2', 'e2/writing-data.js?v=' + getVer(), () => !!window.WR2, cb); }
  function ensureE2Wr1Day(cb) { loadScriptOnce('e2wr1d', 'patches/e2-writing-1day.js?v=' + getVer(), () => !!window.AV_E2_WR_1DAY, cb); }
  function ensureTransRef(cb) { loadScriptOnce('e2tref', 'patches/e2-trans-ref.js?v=' + getVer(), () => !!window.AV_E2_TRANS_REF, cb); }
  /* 补丁包 Plus：阅读「原文依据 / 去噪 / 决断」、完形「锚点 / 秒杀」。
     答题后展示；首次作答时若还没加载完，加载完自动重绘一次。 */
  function ensurePlus(cb) {
    if (window.AV_E2_PLUS) { cb(); return; }
    loadScriptOnce('e2plus', 'patches/e2-plus.js?v=' + getVer(), () => !!window.AV_E2_PLUS, () => cb());
  }
  function plusOf(item) {
    const P = window.AV_E2_PLUS;
    if (!P || !item || !item.y || !item.n) return null;
    if (item.sec === 'cloze') return (P.cloze[item.y] || {})[item.y + '-' + item.n] || null;
    if (item.sec === 'reading') return (P.reading[item.y] || {})[item.y + '-' + item.n] || null;
    return null;
  }
  function fmtLoc(s) {
    return String(s || '')
      .replace(/¶(\d+)·(\d+)/g, '第$1段第$2句')
      .replace(/¶(\d+)/g, '第$1段')
      .replace(/\+/g, ' · ');
  }
  function plusHtml(item) {
    const p = plusOf(item);
    if (!p) return '';
    if (item.sec === 'cloze') {
      return `<details class="e2s-plus is-cloze" open>
        <summary><b>完形线索与速解</b><span>${p.type ? esc(p.type) + ' · ' : ''}找线索 → 选答案</span></summary>
        <div class="e2s-plus-body">
          ${p.type ? `<div class="e2s-plus-row"><span class="e2s-plus-k">类型</span><div><i class="e2s-plus-tag">${esc(p.type)}</i></div></div>` : ''}
          <div class="e2s-plus-row"><span class="e2s-plus-k">线索</span><div>${esc(p.cue)}</div></div>
          <div class="e2s-plus-row is-dec"><span class="e2s-plus-k">判断</span><div>${esc(p.tip)}</div></div>
        </div>
      </details>`;
    }
    return `<details class="e2s-plus" open>
      <summary><b>原文依据与判断</b><span>${esc(fmtLoc(p.loc || ''))}</span></summary>
      <div class="e2s-plus-body">
        <div class="e2s-plus-row"><span class="e2s-plus-k">依据</span><div class="e2s-plus-en">${(p.minBasis || []).map(x => esc(x)).join('<br>')}</div></div>
        ${p.ignoreNoise ? `<div class="e2s-plus-row is-noise"><span class="e2s-plus-k">跳读</span><div>${esc(p.ignoreNoise)}</div></div>` : ''}
        <div class="e2s-plus-row is-dec"><span class="e2s-plus-k">判断</span><div>${esc(p.decision)}</div></div>
      </div>
    </details>`;
  }
  function ensureYearData(y, cb) {
    loadScriptOnce('y' + y, `e2/d/${y}.js?v=${getVer()}`, () => !!(window.E2DATA && window.E2DATA[y]), () => cb((window.E2DATA && window.E2DATA[y]) || null));
  }

  function navE2(hash) {
    const h = String(hash || '#/e2/roam');
    if (location.hash === h) return;
    if ((location.hash || '').startsWith('#/e2')) location.replace(h);
    else location.hash = h;
  }

  function getOptionInlineTag(item, optText) {
    const clean = String(optText || '').trim().toLowerCase().replace(/[^a-z\s-]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return null;
    const U = window.E2_DEEP_UPGRADE;
    if (item.sec === 'cloze') {
      if (RED_WORDS.has(clean)) return { cls: 'is-red', txt: '红花词' };
      if (GREEN_WORDS.has(clean)) return { cls: 'is-green', txt: '绿叶词' };
      if (U && Array.isArray(U.clozeHighHits)) {
        const hit = U.clozeHighHits.find(h => h.word === clean);
        if (hit) return { cls: 'is-red', txt: '高频命中' };
      }
      if (KEY_WORDS[clean]) return { cls: 'is-info', txt: KEY_WORDS[clean] };
      return null;
    }
    if (item.sec === 'reading' && U) {
      const words = clean.split(' ');
      const isAtt = item.arch === '态度与主旨' || /\b(attitude|tone|feel|regard|opinion)\b/i.test(item.stem || '');
      if (isAtt) {
        if (words.some(w => (U.attitudeBlacklist || []).includes(w))) return { cls: 'is-green', txt: '态度黑名单' };
        if (words.some(w => (U.attitudeWhitelist || []).includes(w))) return { cls: 'is-red', txt: '高频态度词' };
      }
      if (words.some(w => (U.posWords || []).includes(w))) return { cls: 'is-red', txt: '正向色彩' };
      if (words.some(w => (U.negWords || []).includes(w))) return { cls: 'is-green', txt: '负向色彩' };
    }
    return null;
  }

  function dimModifiers(rawText) {
    return String(rawText || '')
      .replace(/(\([^)]{6,}\)|—[^—]{6,}—)/g, '«0»$1«1»')
      .replace(/(,\s*(?:which|who|whom|whose|including|such as|especially|particularly|known as|called|rather than)[^,.?!;]{4,},)/gi, '«0»$1«1»');
  }
  function applyDimMarkup(htmlStr) {
    return insertClauseSlashes(String(htmlStr || '').replace(/«0»/g, '<span class="e2s-dim-mod">').replace(/«1»/g, '</span>'));
  }
  function highlightProperNouns(htmlStr) {
    return String(htmlStr || '').replace(/(<[^>]+>)|(\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+\b)/g, (m, tag, prop) => tag || `<span class="e2s-prop">${prop}</span>`);
  }
  function insertClauseSlashes(htmlStr) {
    const re = /(<[^>]+>)|(\s+)(<span class="e2s-word[^"]*" data-w="(?:which|who|whom|whose|that|although|though|because|while|however|whereas|when|where|unless|until|but|and)">)/gi;
    return String(htmlStr || '').replace(re, (m, tag, sp, spanOpen) => tag || `${sp}<span class="e2s-slash">/</span>${spanOpen}`);
  }

  function lookupWordGloss(word) {
    const g = window.E2GLOSS_DATA || {};
    const lw = String(word || '').toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');
    if (!lw) return { key: '', entry: null };
    if (g[lw]) return { key: lw, entry: g[lw] };
    for (const st of [lw.replace(/ies$/, 'y'), lw.replace(/ied$/, 'y'), lw.replace(/es$/, ''), lw.replace(/s$/, ''), lw.replace(/ed$/, ''), lw.replace(/ed$/, 'e'), lw.replace(/ing$/, ''), lw.replace(/ing$/, 'e')]) {
      if (st.length >= 2 && g[st]) return { key: st, entry: g[st] };
    }
    return { key: lw, entry: null };
  }
  function formatGloss(entry) {
    if (!entry) return '词库暂未收录，可先加入生词本并结合语境记忆';
    if (typeof entry === 'string') return entry;
    const p = [];
    if (entry.ph) p.push(`[${entry.ph}]`);
    if (entry.pos) p.push(entry.pos);
    if (entry.cn) p.push(entry.cn);
    if (entry.zh) p.push(entry.zh);
    if (entry.def) p.push(entry.def);
    return p.join(' ') || JSON.stringify(entry);
  }

  function wrapWords(htmlStr, markClauses) {
    return String(htmlStr || '').replace(/(<[^>]+>|&(?:#\d+|#x[\da-fA-F]+|[a-zA-Z]+);)|([A-Za-z][A-Za-z'-]{1,})/g, (m, tagOrEnt, word) => {
      if (tagOrEnt) return tagOrEnt;
      const isClause = markClauses && CLAUSE_WORDS.has(word.toLowerCase());
      return `<span class="e2s-word${isClause ? ' e2s-clause' : ''}" data-w="${esc(word)}">${esc(word)}</span>`;
    });
  }
  function renderParaHtml(pObj, revealed) {
    let txt = pObj.text || '';
    if (revealed && Array.isArray(pObj.hlSents) && pObj.hlSents.length) {
      // 原文中有分离的右引号及小写开头的句子，定位时保留这两处句界。
      const sents = txt.replace(/([.?!])\s+”(?=\s+[A-Z])/g, '$1”').split(/(?<=[.?!]["”’)]?)\s+(?=[A-Z“"(<\[0-9]|unfair or deceptive acts)/);
      txt = sents.map((s, idx) => {
        const inner = wrapWords(esc(s), false);
        return pObj.hlSents.includes(idx) ? `<span class="e2s-hl">${inner}</span>` : inner;
      }).join(' ');
    } else {
      txt = wrapWords(esc(txt), false);
    }
    return `<div class="e2s-para"><span class="e2s-pidx">P${pObj.idx + 1}</span>${txt}</div>`;
  }

  function closePop() {
    const o = document.getElementById('e2s-pop');
    if (o) o.remove();
    const sc = document.getElementById('e2s-pop-scrim');
    if (sc) sc.remove();
  }
  function showWordPop(el, word, item) {
    closePop();
    const rect = el.getBoundingClientRect();
    const scrim = document.createElement('div');
    scrim.id = 'e2s-pop-scrim';
    scrim.className = 'e2s-pop-scrim';
    scrim.onclick = e => { e.stopPropagation(); closePop(); };
    document.body.appendChild(scrim);
    const pop = document.createElement('div');
    pop.id = 'e2s-pop';
    pop.className = 'e2s-pop';
    pop.setAttribute('role', 'dialog');
    const popW = Math.min(330, window.innerWidth - 24);
    pop.style.left = Math.max(12, Math.min(window.innerWidth - popW - 12, rect.left)) + 'px';
    pop.style.top = (rect.bottom + 185 < window.innerHeight ? rect.bottom + 8 : Math.max(12, rect.top - 165)) + 'px';
    pop.innerHTML = `
      <div class="e2s-pop-hd">
        <span class="e2s-pop-word">${esc(word)}</span>
        <div style="display:flex;gap:6px;align-items:center">
          ${canSpeak() ? `<button class="e2s-icon-btn" data-pop-say aria-label="发音">${ICON.audio}</button>` : ''}
          <button class="e2s-icon-btn" data-pop-close aria-label="关闭">×</button>
        </div>
      </div>
      <div class="e2s-pop-gloss">正在查词…</div>
      <div class="e2s-pop-act">
        <span style="font-size:11.5px;color:var(--mute)">点击空白关闭</span>
        <button class="e2s-btn-pri" style="padding:7px 13px;min-height:34px;font-size:12.5px" data-pop-add>+ 收入生词本</button>
      </div>
    `;
    document.body.appendChild(pop);
    pop.querySelector('[data-pop-close]').onclick = closePop;
    const sayBtn = pop.querySelector('[data-pop-say]');
    if (sayBtn) sayBtn.onclick = () => speakText(word);

    ensureGloss(() => {
      if (!document.body.contains(pop)) return;
      const { key, entry } = lookupWordGloss(word);
      const glossTxt = formatGloss(entry);
      pop.querySelector('.e2s-pop-gloss').textContent = glossTxt;
      const exists = getVocab().some(v => (v.key || '').toLowerCase() === key.toLowerCase());
      const addBtn = pop.querySelector('[data-pop-add]');
      if (exists) { addBtn.textContent = '已在生词本'; addBtn.disabled = true; addBtn.style.opacity = '0.55'; }
      else {
        addBtn.onclick = () => {
          const cur = getVocab();
          cur.unshift({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            word, key,
            sentence: el.closest('.e2s-para, .e2s-passage, .e2s-stem')?.textContent?.trim().slice(0, 240) || '',
            gloss: glossTxt, sentenceCn: '',
            source: item ? { type: item.sec, year: item.y, section: SEC_CN[item.sec] || item.sec, label: item.label || `${item.y} #${item.n}`, unitId: item.unitId || '', qn: item.n || 0 } : { type: 'slice' },
            note: '', manual: false, hits: 1, createdAt: Date.now()
          });
          saveJSON(LS_VOCAB, cur);
          addBtn.textContent = '✓ 已收录'; addBtn.disabled = true;
          toastMsg(`已收录 "${word}"`);
        };
      }
    });
  }

  /* ── Single-Level Focus Header (No Bottom Dock Maze) ── */
  function renderHeader(title, statText, opts) {
    const customHash = opts && opts.backHash;
    let storedOrigin = '';
    try { storedOrigin = sessionStorage.getItem('av.navOrigin') || ''; } catch {}
    const fromMe = !customHash && (window.__e2Origin === '#/me' || storedOrigin === '#/me');
    const backLabel = (opts && opts.backLabel) || (fromMe ? '我的' : '英语');
    const backHref = customHash || (fromMe ? '#/me' : '#/');
    return `
      <header class="e2s-head">
        <a class="e2s-back" href="${esc(backHref)}" data-e2-back="${esc(customHash || (fromMe ? '#/me' : 'home'))}" aria-label="返回${esc(backLabel)}">${ICON.back}<span>${esc(backLabel)}</span></a>
        <div class="e2s-title">${esc(title)}</div>
        <span class="e2s-stat">${esc(statText)}</span>
      </header>
    `;
  }

  function bindHomeLink(app) {
    const b = app.querySelector('[data-e2-back]');
    if (b) {
      b.onclick = e => {
        e.preventDefault();
        const target = b.getAttribute('data-e2-back');
        if (target === 'home') {
          if (typeof window.goE2Home === 'function') window.goE2Home();
          else location.replace('#/');
        } else if (target === '#/me') {
          location.replace('#/me');
        } else {
          navE2(target);
        }
      };
    }
    app.querySelectorAll('a[href^="#/e2/"], a[href^="#/drill"]').forEach(a => {
      if (a.hasAttribute('data-e2-back')) return;
      a.onclick = e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const href = a.getAttribute('href') || '';
        navE2(href.startsWith('#/drill') ? '#/e2/writing/drill' : href);
      };
    });
  }

  function weightedPick(list, weightFn) {
    if (!list.length) return null;
    let total = 0;
    const ws = list.map(item => { const w = Math.max(0.05, Number(weightFn(item)) || 1); total += w; return w; });
    let r = Math.random() * total;
    for (let i = 0; i < list.length; i++) {
      r -= ws[i];
      if (r <= 0) return list[i];
    }
    return list[list.length - 1];
  }

  function pickNextSlice(pool, st, excludeId, isAllSec) {
    if (!pool.length) return null;
    const poolIds = new Set(pool.map(it => it.id));
    if (st.remQueue && st.remQueue.length) {
      const remId = st.remQueue.find(id => poolIds.has(id) && (pool.length <= 1 || id !== excludeId));
      if (remId) return pool.find(it => it.id === remId);
    }
    const basePool = pool.length > 1 && excludeId ? pool.filter(it => it.id !== excludeId) : pool;
    const wrongMap = getWrongMap();
    const now = Date.now();
    const dueWrong = basePool.filter(it => wrongMap[it.id] && (now - wrongMap[it.id]) > 86400000);
    if (dueWrong.length && Math.random() < 0.30) {
      return weightedPick(dueWrong, it => (now - wrongMap[it.id]) / 86400000);
    }
    const myans = getMyAns();
    const isDone = it => !!(st.seen[it.id] || (myans[it.y] && myans[it.y][it.n]));
    const unseen = basePool.filter(it => !isDone(it));
    const cands = unseen.length ? unseen : basePool;

    const byArch = {};
    const archWrong = {};
    const archTotal = {};
    pool.forEach(it => {
      archTotal[it.arch] = (archTotal[it.arch] || 0) + 1;
      if (wrongMap[it.id]) archWrong[it.arch] = (archWrong[it.arch] || 0) + 1;
    });
    cands.forEach(it => { (byArch[it.arch] = byArch[it.arch] || []).push(it); });
    const allKeys = Object.keys(byArch);
    const keys = allKeys.filter(k => k !== st.lastArch);
    const chosenKey = weightedPick(keys.length ? keys : allKeys, k => {
      const wrongRate = (archWrong[k] || 0) / Math.max(1, archTotal[k] || 1);
      const readingBoost = (isAllSec && byArch[k][0] && byArch[k][0].sec === 'reading') ? 1.35 : 1;
      return (1 + wrongRate * 2) * readingBoost;
    });
    const bucket = byArch[chosenKey] || cands;
    return weightedPick(bucket, it => 1 + Math.max(0, (it.y || 2010) - 2010) * 0.08);
  }

  function renderSliceCard(app, item, ctx) {
    const previous = app.querySelector('[data-slice-id]');
    const sameQuestion = previous?.dataset.sliceId === item.id;
    const readingTop = sameQuestion ? app.querySelector('.e2s-split-l')?.scrollTop : 0;
    const myans = getMyAns();
    const useSaved = ctx.mode === 'year' && !ctx.forceFresh;
    const picked = (useSaved && myans[item.y] && myans[item.y][item.n]) || ctx.tempPicked || '';
    const revealed = !!picked;
    const isCorrect = revealed && picked === item.ans;
    const isWrong = !!getWrongMap()[item.id];
    const st = getSliceState();
    const U = window.E2_DEEP_UPGRADE || {};
    const deepQ = U.questions && U.questions[item.id];
    const sigPair = U.sigPairs && U.sigPairs[item.id];
    const optPrinciple = U.optPrinciples && U.optPrinciples[item.id];

    const optsList = item.sec === 'partb'
      ? (item.pool || []).map(o => ({ k: o.k, t: o.t }))
      : (item.opts || []).map(raw => {
          const m = String(raw).match(/^([A-Z])[.\s、]+([\s\S]*)$/);
          return m ? { k: m[1], t: m[2] } : { k: raw.slice(0, 1), t: raw };
        });

    let passageHtml = '';
    let speakableText = '';
    const simplifyOn = !!ctx.simplifyOn;
    if (item.sec === 'reading' || (item.sec === 'partb' && item.paras)) {
      // 2018 第 29 题依照 Plus 的电池储能与车企投入两句，修正旧题库的句号偏移。
      passageHtml = (item.paras || []).map(p => {
        const para = item.id === '2018-29' ? { ...p, hlSents: [p.idx === 4 ? 1 : 0] } : p;
        return simplifyOn
          ? applyDimMarkup(renderParaHtml({ ...para, text: dimModifiers(para.text || '') }, revealed))
          : renderParaHtml(para, revealed);
      }).join('');
      speakableText = (item.paras || []).map(p => p.text).join(' ').slice(0, 450);
    } else if (item.sec === 'cloze') {
      let sh = item.sliceHtml || '';
      if (revealed) {
        const chosenOpt = optsList.find(o => o.k === picked);
        const fillTxt = isCorrect ? (item.ansWord || item.ans) : `${chosenOpt ? chosenOpt.t.trim() : picked} → ${item.ansWord || item.ans}`;
        sh = sh.replace('<span class="e2s-blank">___</span>', `<span class="e2s-blank ${isCorrect ? 'is-ok' : 'is-bad'}">${esc(fillTxt)}</span>`);
      }
      const topicHtml = item.topicSent ? `<div class="e2s-para" style="color:var(--soft);font-size:14.5px"><span class="e2s-pidx">首句定调</span>${wrapWords(esc(item.topicSent), false)}</div>` : '';
      const pTag = typeof item.pIdx === 'number' ? `<span class="e2s-pidx">P${item.pIdx + 1} 完整段</span>` : '';
      passageHtml = `${topicHtml}<div class="e2s-para">${pTag}${wrapWords(sh, false)}</div>`;
      speakableText = sh.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    }

    const wMap = item.w || {};
    const bridge = BRIDGE_MAP[item.arch];
    const isRemItem = !!(ctx.mode === 'roam' && st.remQueue && st.remQueue.includes(item.id));
    const remBanner = isRemItem
      ? `<div class="e2s-rem"><span>同型错题加练 · ${esc(item.arch)}（余 ${st.remQueue.length} 题）</span><button class="e2s-icon-btn" data-skip-rem>跳过</button></div>`
      : '';

    const blastRows = deepQ && Array.isArray(deepQ.options) && deepQ.options.length
      ? deepQ.options.map(o => ({
          key: o.key,
          isAns: o.verdict === 'correct',
          isPick: o.key === picked,
          tag: o.errorType || (o.verdict === 'correct' ? '正解' : '干扰项'),
          why: o.why
        }))
      : optsList.map(o => {
          const isA = o.k === item.ans;
          const reason = isA ? (item.key || item.dwhy || '与原文定位句语义一致') : (wMap[o.k] || '');
          return reason ? {
            key: o.k,
            isAns: isA,
            isPick: o.k === picked,
            tag: isA ? '正解' : (o.k === picked ? '你的错选' : '排除'),
            why: reason
          } : null;
        }).filter(Boolean);

    const deepExplainHtml = (deepQ || blastRows.length) ? `
      <div class="e2s-deep-box">
        ${deepQ && deepQ.mainClause ? `
          <div class="e2s-deep-h">定位句主干拆解</div>
          <div class="e2s-backbone">${esc(deepQ.mainClause)}</div>
          ${deepQ.modifiers && deepQ.modifiers.length ? `<ul class="e2s-mod-list">${deepQ.modifiers.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}
        ` : ''}
        ${blastRows.length ? `
          <div class="e2s-deep-h" ${deepQ && deepQ.mainClause ? 'style="margin-top:14px"' : ''}>逐项排除</div>
          <div class="e2s-blast-list">
            ${blastRows.map(o => `
              <div class="e2s-blast-row ${o.isAns ? 'is-ans' : ''} ${o.isPick ? 'is-pick' : ''}">
                <span class="e2s-blast-k">${esc(o.key)}</span>
                <div><span class="e2s-blast-type">${esc(o.tag)}</span>${esc(o.why)}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    ` : '';

    const qStartAt = Date.now();
    ctx.vocabLookups = ctx.vocabLookups || 0;
    ctx.usedFull = ctx.usedFull || false;
    const isNarrowPassage = !passageHtml;

    const mainColHtml = `
      <div class="e2s-meta">
        <div class="e2s-meta-l">
          <span class="e2s-tag">${item.y} · ${esc(SEC_CN[item.sec] || item.sec)} #${item.n}</span>
          <span class="e2s-arch">${esc(item.arch)}</span>
        </div>
        <div class="e2s-meta-r">
          ${item.sec === 'reading' ? `<button class="e2s-icon-btn ${simplifyOn ? 'is-active' : ''}" data-toggle-simplify><span>${simplifyOn ? '原句' : '拆句'}</span></button>` : ''}
          ${canSpeak() && speakableText ? `<button class="e2s-icon-btn" data-speak-passage aria-label="朗读">${ICON.audio}<span>朗读</span></button>` : ''}
          <button class="e2s-icon-btn" data-toggle-full>${ICON.book}<span>全文</span></button>
        </div>
      </div>
    `;

    const rightColHtml = `
      ${item.stem ? `<h2 class="e2s-stem">${item.sec === 'partb' ? highlightProperNouns(wrapWords(esc(item.stem), false)) : wrapWords(esc(item.stem), false)}</h2>` : ''}

      <div class="e2s-opts">
        ${optsList.map(o => {
          let cls = 'e2s-opt';
          if (revealed) {
            if (o.k === item.ans) cls += ' is-ok';
            else if (o.k === picked) cls += ' is-bad';
            else cls += ' is-dim';
          }
          const tag = revealed ? getOptionInlineTag(item, o.t) : null;
          return `<button class="${cls}" data-opt="${esc(o.k)}" data-opt-txt="${esc(o.t)}" ${revealed ? 'disabled' : ''}>
            <span class="e2s-opt-k">${esc(o.k)}</span>
            <span>${esc(o.t)}</span>
            ${tag ? `<span class="e2s-opt-tag ${tag.cls}">${esc(tag.txt)}</span>` : ''}
          </button>`;
        }).join('')}
      </div>

      <div class="e2s-actbar">
        <div class="e2s-act-l">
          ${ctx.onPrev ? `<button class="e2s-btn-sec" data-prev-slice ${ctx.canPrev === false ? 'disabled' : ''}>‹ 上一题</button>` : ''}
          ${revealed ? `
            <button class="e2s-icon-btn ${isWrong ? 'is-active' : ''}" data-toggle-wrong>${ICON.star}<span>${isWrong ? '已在错题本' : (ctx.autoClearedWrong ? '已移出错题' : '记入错题')}</span></button>
            ${ctx.mode === 'year' ? `<button class="e2s-btn-sec" data-redo-one>重做</button>` : ''}
          ` : `
            <span class="e2s-kbd-hint">点词即查 · <span class="e2s-kbd">A</span>-<span class="e2s-kbd">D</span> 作答</span>
          `}
        </div>
        <button class="${revealed ? 'e2s-btn-pri' : 'e2s-btn-sec'}" data-next-slice>${revealed ? esc(ctx.nextLabel || '下一题 →') : '下一题 →'}</button>
      </div>

      ${revealed ? (() => {
        const hasPlus = !!plusOf(item);
        const mistake = !isCorrect && (blastRows.find(o => o.isPick)?.why || wMap[picked]);
        const follow = ctx.mode === 'roam' && ctx.focus !== item.arch
          ? `<a href="#/e2/roam/${item.sec}/${encodeURIComponent(item.arch)}">练${esc(item.arch)} →</a>`
          : '';
        const oldGridHtml = `<div class="e2s-ex-grid">
            ${sigPair ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">信号</span>题干 <b>${esc(sigPair.stem)}</b> → 原文 <b>${esc(sigPair.loc)}</b></div>` : ''}
            ${optPrinciple ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">比对</span>${esc(optPrinciple)}</div>` : ''}
            ${deepQ && deepQ.logic ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">精析</span>${esc(deepQ.logic)}</div>` : `
              ${item.key ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">关键</span>${esc(item.key)}</div>` : ''}
              ${item.dwhy ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">解析</span>${esc(item.dwhy)}</div>` : ''}
            `}
          </div>`;
        const more = [hasPlus ? oldGridHtml : '', deepExplainHtml,
          bridge ? `<div class="know-bridge"><div class="kb-tag">${esc(bridge.tag)}</div><div class="kb-body">${esc(bridge.text)}</div></div>` : ''].join('');
        return `<section class="e2s-explain">
          <div class="e2s-verdict">
            <span class="e2s-verdict-tag ${isCorrect ? 'is-ok' : 'is-bad'}">
              ${isCorrect ? (ctx.autoClearedWrong ? '回答正确 · 已移出错题本' : '回答正确') : `错选 ${esc(picked)} · 正解 ${esc(item.ans)}`}
            </span>
            <span class="e2s-tag">${esc(fmtLoc(item.id === '2018-29' ? '¶5·2+¶6·1' : item.loc || ''))}</span>
          </div>
          ${mistake ? `<div class="e2s-miss"><b>${esc(picked)} 错在</b>${esc(mistake)}</div>` : ''}
          ${hasPlus ? plusHtml(item) : oldGridHtml}
          ${more ? `<details class="e2s-old-fold"><summary><b>逐项排除与补充解析</b><span>展开核对</span></summary><div class="e2s-old-fold-in">${more}</div></details>` : ''}
          ${ARCH_ACTION[item.arch] ? `<div class="e2s-takeaway"><b>解题要点</b>${esc(ARCH_ACTION[item.arch])}</div>` : ''}
          <div class="e2s-continue">
            ${follow || `<span>${esc(ctx.position || item.arch)}</span>`}
            <button class="e2s-btn-pri" data-next-slice>${esc(ctx.nextLabel || '下一题 →')}</button>
          </div>
        </section>`;
      })() : ''}
    `;

    app.innerHTML = `
      <div class="e2s-wrap">
        ${ctx.headerHtml}
        ${ctx.subBarHtml || ''}
        ${ctx.filterHtml || ''}
        ${remBanner}
        <article class="e2s-sheet" data-slice-id="${esc(item.id)}">
          ${mainColHtml}
          ${isNarrowPassage ? `
            <div id="e2s-full-box"></div>
            ${rightColHtml}
          ` : `
            <div class="e2s-split">
              <div class="e2s-split-l">
                <div class="e2s-passage">${passageHtml}</div>
                <div id="e2s-full-box"></div>
              </div>
              <div class="e2s-split-r">
                ${rightColHtml}
              </div>
            </div>
          `}
        </article>
      </div>
    `;

    bindHomeLink(app);
    if (ctx.onAfterRender) ctx.onAfterRender(app);
    if (!sameQuestion) window.scrollTo(0, 0);
    else if (readingTop) app.querySelector('.e2s-split-l').scrollTop = readingTop;
    if (ctx.pool) app.querySelector('.e2s-stat').textContent = getTotalDoneCount(ctx.pool) + '/' + ctx.pool.length;

    if (revealed && !window.AV_E2_PLUS) {
      const sheet = app.querySelector('[data-slice-id]');
      const seq = renderSeq;
      ensurePlus(() => {
        if (seq === renderSeq && sheet.isConnected && plusOf(item)) renderSliceCard(app, item, ctx);
      });
    }
    const simpBtn = app.querySelector('[data-toggle-simplify]');
    if (simpBtn) simpBtn.onclick = () => { ctx.simplifyOn = !ctx.simplifyOn; renderSliceCard(app, item, ctx); };

    app.querySelectorAll('.e2s-word').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        if (el.closest('.e2s-blank, .e2s-opt')) return;
        const w = el.getAttribute('data-w');
        if (w) {
          ctx.vocabLookups = (ctx.vocabLookups || 0) + 1;
          showWordPop(el, w, item);
        }
      };
    });

    const speakBtn = app.querySelector('[data-speak-passage]');
    if (speakBtn) speakBtn.onclick = () => speakText(speakableText);

    const skipRem = app.querySelector('[data-skip-rem]');
    if (skipRem) skipRem.onclick = () => {
      const cur = getSliceState(); cur.remQueue = []; saveSliceState(cur); ctx.onNext();
    };

    const fullBtn = app.querySelector('[data-toggle-full]');
    const fullBox = app.querySelector('#e2s-full-box');
    const toggleFull = () => {
      if (!fullBtn || !fullBox) return;
      if (fullBox.innerHTML) { fullBox.innerHTML = ''; fullBtn.querySelector('span').textContent = '全文'; return; }
      ctx.usedFull = true;
      fullBtn.querySelector('span').textContent = '加载…';
      const cardSeq = renderSeq;
      ensureYearData(item.y, dy => {
        if (cardSeq !== renderSeq || !document.contains(fullBox)) return;
        if (!dy) { fullBtn.querySelector('span').textContent = '失败'; return; }
        const u = (dy.units || []).find(x => x.id === item.unitId) || (dy.units || []).find(x => x.sec === item.sec);
        const paras = (u && u.passage) || [];
        const targetIdxs = new Set((item.paras || []).map(p => p.idx));
        fullBtn.querySelector('span').textContent = '收起';
        fullBox.innerHTML = `<div class="e2s-full">${paras.map((p, idx) => `<div class="e2s-full-p ${targetIdxs.has(idx) ? 'is-target' : ''}"><b>[P${idx + 1}]</b> ${esc(p.replace(/<[^>]+>/g, ''))}</div>`).join('')}</div>`;
      });
    };
    if (fullBtn) fullBtn.onclick = toggleFull;

    if (item.sec === 'cloze' && !revealed) {
      const blankEl = app.querySelector('.e2s-blank');
      if (blankEl) {
        app.querySelectorAll('[data-opt]').forEach(btn => {
          btn.onmouseenter = () => { blankEl.textContent = btn.getAttribute('data-opt-txt').trim(); };
          btn.onmouseleave = () => { blankEl.textContent = '___'; };
        });
      }
    }

    const pickOption = k => {
      if (revealed) return;
      const wasInWrong = !!getWrongMap()[item.id];
      setMyAns(item.y, item.n, k);
      const cur = getSliceState();
      cur.seen[item.id] = 1;
      cur.lastArch = item.arch;
      if (cur.remQueue && cur.remQueue.length) {
        cur.remQueue = cur.remQueue.filter(id => id !== item.id);
      }
      ctx.autoClearedWrong = false;
      if (k !== item.ans) {
        setWrongFlag(item.id, true);
        if (ctx.mode === 'roam') {
          const allItems = (window.E2_SLICES && window.E2_SLICES.items) || [];
          const homo = allItems.filter(x => x.id !== item.id && x.sec === item.sec && x.arch === item.arch && !cur.seen[x.id]);
          const fb = homo.length ? homo : allItems.filter(x => x.id !== item.id && x.sec === item.sec && x.arch === item.arch);
          const picks = [];
          const remSet = new Set(cur.remQueue || []);
          const left = fb.filter(x => !remSet.has(x.id));
          while (picks.length < 2 && left.length && remSet.size < 3) {
            const one = weightedPick(left, x => 1 + Math.max(0, (x.y || 2010) - 2010) * 0.12);
            if (!one) break;
            picks.push(one.id);
            remSet.add(one.id);
            left.splice(left.indexOf(one), 1);
          }
          cur.remQueue = Array.from(remSet).slice(0, 3);
          toastMsg(picks.length ? `已记入错题，接下来安排 ${picks.length} 道同型题` : '已记入错题本');
        } else {
          toastMsg('已记入错题本');
        }
      } else if (wasInWrong) {
        setWrongFlag(item.id, false);
        ctx.autoClearedWrong = true;
        toastMsg('✓ 答对已自动移出错题本');
      }
      saveSliceState(cur);
      if (window.AV_MAC_REC && typeof window.AV_MAC_REC.recordEvent === 'function') {
        window.AV_MAC_REC.recordEvent({
          id: item.id,
          subj: 'e2',
          topic: `${item.sec}:${item.arch}`,
          ok: k === item.ans,
          sec: Math.max(1, (Date.now() - qStartAt) / 1000),
          stdSec: item.sec === 'reading' ? 95 : 45,
          vocabLookups: ctx.vocabLookups || 0,
          usedFull: !!ctx.usedFull
        });
      }
      ctx.tempPicked = k;
      ctx.forceFresh = false;
      const handledByParent = ctx.onAnswered ? ctx.onAnswered(k === item.ans, k) : false;
      if (!handledByParent) renderSliceCard(app, item, ctx);
    };

    app.querySelectorAll('[data-opt]').forEach(btn => { btn.onclick = () => pickOption(btn.getAttribute('data-opt')); });
    const wBtn = app.querySelector('[data-toggle-wrong]');
    if (wBtn) wBtn.onclick = () => {
      const next = !getWrongMap()[item.id];
      setWrongFlag(item.id, next);
      wBtn.classList.toggle('is-active', next);
      wBtn.querySelector('span').textContent = next ? '已在错题本' : '记入错题';
      toastMsg(next ? '已记入错题本' : '已移出错题本');
    };
    const redoBtn = app.querySelector('[data-redo-one]');
    if (redoBtn) redoBtn.onclick = () => {
      clearMyAnsOne(item.y, item.n);
      ctx.tempPicked = '';
      ctx.forceFresh = true;
      ctx.autoClearedWrong = false;
      renderSliceCard(app, item, ctx);
    };
    const prevBtn = app.querySelector('[data-prev-slice]');
    if (prevBtn && ctx.onPrev) prevBtn.onclick = () => ctx.onPrev();
    app.querySelectorAll('[data-next-slice]').forEach(b => { b.onclick = ctx.onNext; });

    setKeyHandler(e => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toUpperCase();
      if (e.key === 'Enter' && e.target.closest('button, a, summary')) return;
      if (key === 'ESCAPE') { closePop(); closeLightbox(); return; }
      if (e.key === 'ArrowLeft' && ctx.onPrev && ctx.canPrev !== false) { e.preventDefault(); ctx.onPrev(); return; }
      if (!revealed) {
        const numMap = { '1': 'A', '2': 'B', '3': 'C', '4': 'D' };
        const letter = numMap[key] || key;
        if (optsList.some(o => o.k === letter)) { e.preventDefault(); pickOption(letter); return; }
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); ctx.onNext(); return; }
      if (key === 'E') { e.preventDefault(); toggleFull(); }
      else if (key === 'S' && speakableText) { e.preventDefault(); speakText(speakableText); }
    });
  }

  function renderDrillSubBar(activeMode) {
    const pills = [
      { k: 'all', label: '全部', hash: '#/e2/roam' },
      { k: 'reading', label: '阅读', hash: '#/e2/roam/reading' },
      { k: 'cloze', label: '完形', hash: '#/e2/roam/cloze' },
      { k: 'partb', label: '新题型', hash: '#/e2/roam/partb' }
    ];
    return `<div class="e2s-subbar">${pills.map(p => `<a class="e2s-pill ${activeMode === p.k ? 'is-on' : ''}" href="${p.hash}">${p.label}</a>`).join('')}</div>`;
  }

  let lastRoamId = '';
  const roamFwdMap = {};
  const roamSnapMap = {};

  function renderRoam(app, secParam, archParam, forceNew) {
    const seq = ++renderSeq;
    ensureDeep(() => {
      if (seq !== renderSeq || !document.body.classList.contains('in-e2')) return;
      const data = window.E2_SLICES;
      const st = getSliceState();
      const sec = ['reading', 'cloze', 'partb'].includes(secParam) ? secParam : 'all';
      const section = sec === 'all' ? data.items : data.items.filter(it => it.sec === sec);
      const arch = sec !== 'all' && section.some(it => it.arch === archParam) ? archParam : 'all';
      const pool = arch === 'all' ? section : section.filter(it => it.arch === arch);

      const title = arch !== 'all' ? arch : (SEC_CN[sec] || '刷一题');
      const histKey = `${sec}|${arch}`;
      const scope = arch === 'all' ? sec : histKey;
      if (!roamFwdMap[histKey]) roamFwdMap[histKey] = [];

      const showPicked = (item, opts) => {
        if (!item) return;
        opts = opts || {};
        const curSt = getSliceState();
        if (opts.recordPending !== false) {
          if (opts.pushPrevId && opts.pushPrevId !== item.id) {
            const arr = (curSt.hist[histKey] || []).filter(x => x !== opts.pushPrevId);
            arr.push(opts.pushPrevId);
            curSt.hist[histKey] = arr.slice(-20);
          }
          curSt.pending[scope] = item.id;
          curSt.lastScope = scope;
          saveSliceState(curSt);
        }
        lastRoamId = item.id;
        const hasPrev = (curSt.hist[histKey] || []).some(x => x !== item.id);
        const snapPick = opts.restoreSnap ? (roamSnapMap[item.id] || '') : '';
        renderSliceCard(app, item, {
          mode: 'roam',
          tempPicked: snapPick,
          pool, focus: arch,
          headerHtml: renderHeader(title, ''),
          subBarHtml: renderDrillSubBar(sec),
          nextLabel: '下一题 →',
          canPrev: hasPrev,
          onPrev: hasPrev ? () => {
            const s2 = getSliceState();
            const arr = (s2.hist[histKey] || []).slice();
            let prevItem = null;
            while (arr.length) {
              const pid = arr.pop();
              if (pid === item.id) continue;
              const hit = pool.find(x => x.id === pid);
              if (hit) { prevItem = hit; break; }
            }
            if (prevItem) {
              s2.hist[histKey] = arr;
              saveSliceState(s2);
              const fwd = roamFwdMap[histKey] || (roamFwdMap[histKey] = []);
              if (fwd[fwd.length - 1] !== item.id) fwd.push(item.id);
              showPicked(prevItem, { recordPending: false, restoreSnap: true });
            }
          } : null,
          onAnswered: (ok, pickedLetter) => {
            roamSnapMap[item.id] = pickedLetter;
            const s2 = getSliceState();
            Object.keys(s2.pending).forEach(k => {
              if (s2.pending[k] === item.id) delete s2.pending[k];
            });
            saveSliceState(s2);
          },
          onNext: () => {
            const fwd = roamFwdMap[histKey] || [];
            while (fwd.length) {
              const fid = fwd.pop();
              const fHit = pool.find(x => x.id === fid);
              if (fHit && fHit.id !== item.id) {
                const s2 = getSliceState();
                const arr = (s2.hist[histKey] || []).filter(x => x !== item.id);
                arr.push(item.id);
                s2.hist[histKey] = arr.slice(-20);
                saveSliceState(s2);
                showPicked(fHit, { recordPending: false, restoreSnap: true });
                return;
              }
            }
            // If skipping an unanswered remQueue item, remove it from remQueue so we never loop
            const s2 = getSliceState();
            if (s2.remQueue && s2.remQueue.includes(item.id)) {
              s2.remQueue = s2.remQueue.filter(id => id !== item.id);
              saveSliceState(s2);
            }
            renderRoam(app, sec, arch, true);
          }
        });
      };

      const prevId = forceNew ? (lastRoamId || st.pending[scope] || '') : '';
      if (!forceNew && st.pending && st.pending[scope]) {
        const pendingHit = pool.find(it => it.id === st.pending[scope]);
        if (pendingHit) {
          showPicked(pendingHit);
          return;
        }
      }

      const poolIds = new Set(pool.map(it => it.id));
      const hasPoolRem = (st.remQueue || []).some(id => poolIds.has(id) && id !== prevId);
      if (window.AV_MAC_REC && typeof window.AV_MAC_REC.pickNext === 'function' && !hasPoolRem) {
        const recPool = pool.map(it => ({
          id: it.id,
          topic: `${it.sec}:${it.arch}`,
          lv: it.sec === 'reading' ? 2.4 : 2.0,
          w: it.sec === 'reading' ? 2.5 : 1.2
        }));
        window.AV_MAC_REC.pickNext({ subj: 'e2', excludeId: prevId || lastRoamId, pool: recPool }).then(res => {
          if (seq !== renderSeq || !document.body.classList.contains('in-e2')) return;
          const hit = res && res.id && pool.find(it => it.id === res.id);
          if (hit) showPicked(hit, { pushPrevId: prevId });
          else showPicked(pickNextSlice(pool, st, prevId, sec === 'all'), { pushPrevId: prevId });
        });
      } else {
        showPicked(pickNextSlice(pool, st, prevId, sec === 'all'), { pushPrevId: prevId });
      }
    });
  }

  function renderYear(app, yearNum, qIndex) {
    const seq = ++renderSeq;
    ensureDeep(() => {
      if (seq !== renderSeq || !document.body.classList.contains('in-e2')) return;
      const data = window.E2_SLICES;
      const y = Math.min(2025, Math.max(2010, parseInt(yearNum, 10) || 2025));
      try { localStorage.setItem('e2.lastYear', String(y)); } catch {}
      const pool = data.items.filter(it => it.y === y).sort((a, b) => a.n - b.n);
      const yrIdxMap = loadJSON('e2.yearIdx.v1', {}) || {};
      const allAns = getMyAns();
      const myans = allAns[y] || {};
      const hasExplicitIdx = qIndex !== undefined && qIndex !== null && qIndex !== '';
      let rawIdx = 0;
      if (hasExplicitIdx) {
        rawIdx = parseInt(qIndex, 10);
      } else if (yrIdxMap[y] != null && pool[yrIdxMap[y]] && !myans[pool[yrIdxMap[y]].n]) {
        rawIdx = yrIdxMap[y];
      } else {
        const firstTodo = pool.findIndex(q => !myans[q.n]);
        rawIdx = firstTodo >= 0 ? firstTodo : (yrIdxMap[y] != null ? yrIdxMap[y] : 0);
      }
      const idx = Math.max(0, Math.min(pool.length - 1, isNaN(rawIdx) ? 0 : rawIdx));
      yrIdxMap[y] = idx;
      saveJSON('e2.yearIdx.v1', yrIdxMap);

      const item = pool[idx];
      const years = [];
      for (let yr = 2025; yr >= 2010; yr--) years.push(yr);
      const doneInYear = pool.filter(q => !!myans[q.n]).length;

      const secDefs = [
        { k: 'cloze', label: '完形', min: 1, max: 20 },
        { k: 't1', label: 'Text 1', min: 21, max: 25 },
        { k: 't2', label: 'Text 2', min: 26, max: 30 },
        { k: 't3', label: 'Text 3', min: 31, max: 35 },
        { k: 't4', label: 'Text 4', min: 36, max: 40 },
        { k: 'partb', label: '新题型', min: 41, max: 45 }
      ].map(s => {
        const list = pool.map((q, i) => ({ q, i })).filter(x => x.q.n >= s.min && x.q.n <= s.max);
        const done = list.filter(x => !!myans[x.q.n]).length;
        return Object.assign({}, s, { list, done });
      }).filter(s => s.list.length > 0);

      const curSec = secDefs.find(s => item.n >= s.min && item.n <= s.max) || secDefs[0];

      const filterHtml = `
        <div class="e2s-yr-nav">
          <div class="e2s-yr-top">
            <details class="e2s-drawer e2s-yr-drawer">
              <summary>${ICON.filter}<span>${y} 年套卷 · 切换年份</span></summary>
              <div class="e2s-drawer-body">
                <div class="e2s-yr-grid">${years.map(yr => {
                  const cnt = Object.keys(allAns[yr] || {}).length;
                  return `<button type="button" class="e2s-yr-cell ${yr === y ? 'is-on' : ''}${cnt >= 45 ? ' is-full' : ''}" data-yr="${yr}"><b>${yr}</b><span>${cnt}/45</span></button>`;
                }).join('')}</div>
                <div class="e2s-yr-foot">
                  <button type="button" class="e2s-icon-btn" data-reset-year="0">重置 ${y} 年记录</button>
                </div>
              </div>
            </details>
            <span class="e2s-yr-cur mono">${esc(curSec.label)} · 第 ${item.n} 题</span>
          </div>
          <div class="e2s-sec-tabs" role="tablist" aria-label="试卷题型">${secDefs.map(s => `<button type="button" class="e2s-sec-tab ${s.k === curSec.k ? 'is-on' : ''}" data-sec-k="${s.k}">${esc(s.label)}<em>${s.done}/${s.list.length}</em></button>`).join('')}</div>
          <div class="e2s-sec-nums">${curSec.list.map(({ q, i }) => {
            const p = myans[q.n];
            const stCls = i === idx ? 'is-on' : (p ? (p === q.ans ? 'is-ok' : 'is-bad') : '');
            return `<button type="button" class="e2s-num-btn ${stCls}" data-qi="${i}">${q.n}</button>`;
          }).join('')}</div>
        </div>
      `;

      renderSliceCard(app, item, {
        mode: 'year',
        position: `${curSec.label} · 已答 ${curSec.done}/${curSec.list.length}`,
        headerHtml: renderHeader(`${y} 年真题`, `${doneInYear}/${pool.length}`),
        filterHtml,
        canPrev: idx > 0,
        onPrev: idx > 0 ? () => renderYear(app, y, idx - 1) : null,
        nextLabel: idx + 1 < pool.length ? '第 ' + pool[idx + 1].n + ' 题 →' : '回到第 1 题',
        onNext: () => renderYear(app, y, (idx + 1) % pool.length),
        onAnswered: () => { renderYear(app, y, idx); return true; },
        onAfterRender: root => {
          root.querySelectorAll('[data-yr]').forEach(b => { b.onclick = () => { navE2(`#/e2/year/${b.getAttribute('data-yr')}`); }; });
          root.querySelectorAll('[data-sec-k]').forEach(b => {
            b.onclick = () => {
              const s = secDefs.find(x => x.k === b.getAttribute('data-sec-k'));
              if (!s || !s.list.length) return;
              const freshAns = getMyAns()[y] || {};
              const firstTodo = s.list.find(x => !freshAns[x.q.n]) || s.list[0];
              renderYear(app, y, firstTodo.i);
            };
          });
          root.querySelectorAll('[data-qi]').forEach(b => { b.onclick = () => renderYear(app, y, parseInt(b.getAttribute('data-qi'), 10)); });
          const resetBtn = root.querySelector('[data-reset-year]');
          if (resetBtn) {
            resetBtn.onclick = () => {
              if (resetBtn.getAttribute('data-reset-year') !== '1') {
                resetBtn.setAttribute('data-reset-year', '1');
                resetBtn.textContent = `再点一次确认清空 ${y} 年`;
                return;
              }
              clearMyAnsYear(y);
              toastMsg(`已清空 ${y} 年已选记录`);
              renderYear(app, y, idx);
            };
          }
          const activeTab = root.querySelector('.e2s-sec-tab.is-on');
          if (activeTab && activeTab.scrollIntoView) {
            try { activeTab.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch {}
          }
        }
      });
    });
  }

  function getCleanTransList() {
    const raw = (window.E2_SLICES && window.E2_SLICES.trans) || [];
    const ref = window.AV_E2_TRANS_REF || {};
    const skip = new Set(ref.skip || []);
    const fix = ref.textFix || {};
    const list = raw
      .filter(t => t && !skip.has(t.id))
      .map(t => fix[t.id] ? Object.assign({}, t, { text: fix[t.id] }) : t)
      .concat(Array.isArray(ref.extra) ? ref.extra : []);
    list.sort((a, b) => (b.y - a.y) || (a.pIdx - b.pIdx) || (a.sIdx - b.sIdx));
    return list;
  }

  function renderTrans(app, idxParam, slashOn, showRefOn, retried) {
    const seq = ++renderSeq;
    setKeyHandler(null);
    if (!window.AV_E2_TRANS_REF) {
      if (retried) {
        app.innerHTML = `<div class="e2s-wrap is-linear">${renderHeader('长难句精翻', '加载失败')}<div class="e2s-sheet" style="text-align:center;padding:28px 18px"><p style="color:var(--soft);margin:0 0 12px">译文数据未能加载，请检查网络后重试。</p><button type="button" class="e2s-btn-pri" id="e2tRetry">重新加载</button></div></div>`;
        bindHomeLink(app);
        const rb = app.querySelector('#e2tRetry');
        if (rb) rb.onclick = () => renderTrans(app, idxParam, slashOn, showRefOn, false);
        return;
      }
      app.innerHTML = `<div class="e2s-wrap is-linear">${renderHeader('长难句精翻', '加载中')}<div class="e2s-sheet">正在加载 16 年译文解析…</div></div>`;
      bindHomeLink(app);
      ensureTransRef(() => {
        if (seq !== renderSeq || !document.body.classList.contains('in-e2')) return;
        renderTrans(app, idxParam, slashOn, showRefOn, true);
      });
      return;
    }

    const list = getCleanTransList();
    if (!list.length) {
      app.innerHTML = `<div class="e2s-wrap is-linear">${renderHeader('长难句精翻', '0')}<div class="e2s-sheet">暂无翻译句子</div></div>`;
      bindHomeLink(app);
      return;
    }

    const saved = loadJSON(LS_TRANS, {}) || {};
    const isSaved = id => !!String(saved[id] || '').trim();
    let idx = 0;
    if (idxParam !== undefined && idxParam !== null && idxParam !== '') {
      const asNum = parseInt(idxParam, 10);
      if (!isNaN(asNum)) idx = Math.max(0, Math.min(list.length - 1, asNum));
    } else {
      let lastId = '';
      try { lastId = localStorage.getItem('e2.trans.lastId') || ''; } catch {}
      const found = lastId ? list.findIndex(x => x.id === lastId) : -1;
      if (found >= 0) idx = found;
      else {
        const firstTodo = list.findIndex(x => !isSaved(x.id));
        idx = firstTodo >= 0 ? firstTodo : 0;
      }
    }

    const item = list[idx];
    try { localStorage.setItem('e2.trans.lastId', item.id); } catch {}

    const refMap = (window.AV_E2_TRANS_REF && window.AV_E2_TRANS_REF.items) || {};
    const ref = refMap[item.id] || { zh: item.zh || '', tip: item.tip || '' };
    const useSlash = slashOn !== false;
    const revealed = !!showRefOn;
    const isMastered = isSaved(item.id);
    const hasPassive = /\b(?:is|are|was|were|be|been|being)\s+[a-z]+(?:ed|en|wn|ht|pt|lt)\b/i.test(item.text || '');
    const sentHtml = useSlash ? insertClauseSlashes(wrapWords(esc(item.text), true)) : wrapWords(esc(item.text), true);

    const years = [];
    for (let yr = 2025; yr >= 2010; yr--) years.push(yr);
    const yearItems = list.filter(x => x.y === item.y);
    const inYearIdx = yearItems.findIndex(x => x.id === item.id);
    const totalDone = list.filter(x => isSaved(x.id)).length;
    const paraItems = list.filter(x => x.y === item.y && x.pIdx === item.pIdx);

    app.innerHTML = `
      <div class="e2s-wrap is-linear">
        ${renderHeader('长难句精翻', `${totalDone}/${list.length}`)}
        <div class="e2s-rail e2s-trans-yrs" role="tablist" aria-label="翻译年份">
          ${years.map(yr => {
            const ys = list.filter(x => x.y === yr);
            const yd = ys.filter(x => isSaved(x.id)).length;
            return `<button type="button" class="e2s-pill ${yr === item.y ? 'is-on' : ''}${yd === ys.length && ys.length ? ' is-done' : ''}" data-tyr="${yr}">${yr}${yd ? ' · ' + yd + '/' + ys.length : ''}</button>`;
          }).join('')}
        </div>
        <article class="e2s-sheet">
          <div class="e2s-meta">
            <div class="e2s-meta-l">
              <span class="e2s-tag">${item.y} · 第 ${item.pIdx} 段第 ${item.sIdx} 句</span>
              <span class="e2s-arch">本年 ${inYearIdx + 1}/${yearItems.length}</span>
            </div>
            <div class="e2s-meta-r">
              <button type="button" class="e2s-icon-btn ${useSlash ? 'is-active' : ''}" data-toggle-slash><span>${useSlash ? '隐藏 /' : '意群 /'}</span></button>
              ${canSpeak() ? `<button type="button" class="e2s-icon-btn" data-say-trans>${ICON.audio}<span>朗读</span></button>` : ''}
            </div>
          </div>
          <div class="e2s-passage">${sentHtml}</div>
          ${hasPassive ? `<div class="e2s-trans-hint">含被动语态：可加泛指主语、把 by 后执行者提前作主语，或译为“受到 / 遭到 / 得以”。</div>` : ''}
          <div class="e2s-actbar is-trans" style="margin-top:12px">
            <div class="e2s-act-l">
              <button type="button" class="e2s-btn-sec" data-prev-trans ${idx <= 0 ? 'disabled' : ''}>‹ 上一句</button>
              <button type="button" class="e2s-btn-sec ${isMastered ? 'is-ok-btn' : ''}" data-mark-trans>${isMastered ? '已掌握 ✓' : '标为掌握'}</button>
            </div>
            <div class="e2s-act-l">
              <button type="button" class="${revealed ? 'e2s-btn-sec' : 'e2s-btn-pri'}" data-show-ref>${revealed ? '收起译文' : '对照译文'}</button>
              <button type="button" class="${revealed ? 'e2s-btn-pri' : 'e2s-btn-sec'}" data-next-trans>下一句 →</button>
            </div>
          </div>
          ${revealed ? `
            <div class="e2s-trans-refbox">
              <div class="e2s-trans-lbl">参考译文</div>
              <p class="e2s-trans-zh">${esc(ref.zh || '暂无译文')}</p>
              ${ref.tip ? `<div class="e2s-trans-lbl" style="margin-top:12px">译点拆解</div><p class="e2s-trans-tip">${esc(ref.tip)}</p>` : ''}
              ${paraItems.length > 1 ? `
                <details class="e2s-old-fold" style="margin-top:12px">
                  <summary><b>查看 ${item.y} 年第 ${item.pIdx} 段连贯全文</b><span>共 ${paraItems.length} 句</span></summary>
                  <div class="e2s-old-fold-in">
                    <p class="e2s-trans-pen">${esc(paraItems.map(x => x.text).join(' '))}</p>
                    <p class="e2s-trans-pzh">${esc(paraItems.map(x => (refMap[x.id] && refMap[x.id].zh) || x.zh || '').join(''))}</p>
                  </div>
                </details>
              ` : ''}
            </div>
          ` : ''}
          <details class="e2s-old-fold" style="margin-top:14px">
            <summary><b>翻译四步法与被动语态处理</b><span>考场顺译速查</span></summary>
            <div class="e2s-old-fold-in e2s-trans-guide">
              <p><b>1. 找主干：</b>先定主语与核心谓语动词，再按斜杠切分修饰成分。</p>
              <p><b>2. 拆从句：</b>短定语前置（“……的”），长定语/非限定定从另起一句顺译。</p>
              <p><b>3. 被动处理：</b>① 补泛指主语（人们/大家）；② 把 by 后执行者提前作主语；③ 译为“受到/遭到/得以”。</p>
              <p><b>4. 生词处理：</b>遇生词看词根与前后句情感方向，用平实中文词补通，绝不留空。</p>
            </div>
          </details>
        </article>
      </div>
    `;

    bindHomeLink(app);
    const activeYrBtn = app.querySelector('.e2s-trans-yrs .is-on');
    if (activeYrBtn && activeYrBtn.scrollIntoView) {
      try { activeYrBtn.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch {}
    }
    app.querySelectorAll('[data-tyr]').forEach(b => {
      b.onclick = () => {
        const yr = parseInt(b.getAttribute('data-tyr'), 10);
        const firstTodo = list.findIndex(x => x.y === yr && !isSaved(x.id));
        const firstIdx = firstTodo >= 0 ? firstTodo : list.findIndex(x => x.y === yr);
        if (firstIdx >= 0) renderTrans(app, firstIdx, useSlash, false);
      };
    });
    const sayBtn = app.querySelector('[data-say-trans]');
    if (sayBtn) sayBtn.onclick = () => speakText(item.text);
    const slashBtn = app.querySelector('[data-toggle-slash]');
    if (slashBtn) slashBtn.onclick = () => renderTrans(app, idx, !useSlash, revealed);
    app.querySelectorAll('.e2s-word').forEach(el => {
      el.onclick = e => { e.stopPropagation(); showWordPop(el, el.getAttribute('data-w'), { sec: 'translation', y: item.y, n: item.pIdx, label: `${item.y} 翻译P${item.pIdx}` }); };
    });
    const prevBtn = app.querySelector('[data-prev-trans]');
    if (prevBtn) prevBtn.onclick = () => { if (idx > 0) renderTrans(app, idx - 1, useSlash, false); };
    const nextBtn = app.querySelector('[data-next-trans]');
    if (nextBtn) nextBtn.onclick = () => renderTrans(app, (idx + 1) % list.length, useSlash, false);
    const refBtn = app.querySelector('[data-show-ref]');
    if (refBtn) refBtn.onclick = () => renderTrans(app, idx, useSlash, !revealed);
    const markBtn = app.querySelector('[data-mark-trans]');
    if (markBtn) markBtn.onclick = () => {
      const c = loadJSON(LS_TRANS, {}) || {};
      const oldVal = String(c[item.id] || '').trim();
      if (oldVal) {
        if (oldVal.length > 1) {
          const notes = loadJSON('e2.trans.notes.v1', {}) || {};
          notes[item.id] = oldVal;
          saveJSON('e2.trans.notes.v1', notes);
        }
        delete c[item.id];
      } else {
        c[item.id] = '1';
      }
      saveJSON(LS_TRANS, c);
      renderTrans(app, idx, useSlash, revealed);
    };

    setKeyHandler(e => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') { closePop(); return; }
      if (e.key === ' ') { e.preventDefault(); renderTrans(app, idx, useSlash, !revealed); }
      else if (e.key === 'ArrowLeft' && idx > 0) { e.preventDefault(); renderTrans(app, idx - 1, useSlash, false); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); renderTrans(app, (idx + 1) % list.length, useSlash, false); }
    });
  }

  function renderVocab(app, query, mode, cardIdx, flipped) {
    setKeyHandler(null);
    const vocab = getVocab();
    const viewMode = mode || 'list';

    const renderListRows = qStr => {
      const q = String(qStr || '').trim().toLowerCase();
      const allV = getVocab();
      const filtered = q ? allV.filter(v => (v.word + ' ' + v.gloss).toLowerCase().includes(q)) : allV;
      return filtered.length ? filtered.map((v, i) => `
        <div class="e2s-list-row">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <strong style="font-family:Georgia,serif;font-size:16px">${esc(v.word)}</strong>
              ${canSpeak() ? `<button class="e2s-icon-btn" style="padding:3px 7px" data-say-w="${esc(v.word)}" aria-label="发音">${ICON.audio}</button>` : ''}
              <span style="font-size:12px;color:var(--mute)">${esc(v.source && v.source.label || '')}</span>
            </div>
            <div style="color:var(--soft);font-size:13.5px;margin:4px 0">${esc(v.gloss || '')}</div>
            ${v.sentence ? `<div style="font-size:12.5px;color:var(--mute);line-height:1.5">${esc(v.sentence)}</div>` : ''}
          </div>
          <button class="e2s-icon-btn" data-del-v="${esc(v.id || i)}">移除</button>
        </div>
      `).join('') : '<div style="padding:20px 0;color:var(--soft);text-align:center">未匹配到相关生词</div>';
    };

    let bodyHtml = '';
    let flashList = [];
    let flashIdx = 0;
    if (!vocab.length) {
      bodyHtml = '<div class="e2s-sheet" style="text-align:center;color:var(--soft);padding:36px 20px">生词本暂无记录。做题时点击任意英文单词即可一键收录。</div>';
    } else if (viewMode === 'flash') {
      const now = Date.now();
      const dueFirst = vocab.slice().sort((a, b) => (a.due || 0) - (b.due || 0));
      flashList = dueFirst;
      flashIdx = Math.max(0, Math.min(flashList.length - 1, cardIdx || 0));
      const v = flashList[flashIdx];
      const dueCnt = vocab.filter(x => !x.due || x.due <= now).length;
      bodyHtml = `
        <article class="e2s-sheet e2s-flash">
          <div style="font-size:12px;color:var(--mute);margin-bottom:14px">${flashIdx + 1} / ${flashList.length} · 待复习 ${dueCnt} · ${esc(v.source && v.source.label || '生词闪卡')}</div>
          <div class="e2s-flash-word">${esc(v.word)}</div>
          ${canSpeak() ? `<div style="margin-bottom:14px"><button class="e2s-icon-btn" data-flash-say>${ICON.audio}<span>发音</span></button></div>` : ''}
          ${v.sentence ? `<div class="e2s-flash-sent">${esc(v.sentence)}</div>` : ''}
          ${flipped ? `
            <div class="e2s-flash-ans">${esc(v.gloss || '暂无释义')}</div>
            <div style="display:flex;justify-content:center;gap:10px">
              <button class="e2s-btn-sec" data-flash-again>再记一次</button>
              <button class="e2s-btn-pri" data-flash-ok>已掌握 →</button>
            </div>
          ` : `<button class="e2s-btn-pri" data-flash-flip>显示释义</button>`}
        </article>
      `;
    } else {
      bodyHtml = `
        <input class="e2s-search" id="e2s-v-search" type="search" placeholder="搜索生词或中文释义…" value="${esc(query || '')}" />
        <div class="e2s-sheet" id="e2s-v-list" style="padding:6px 18px">
          ${renderListRows(query)}
        </div>
      `;
    }

    app.innerHTML = `
      <div class="e2s-wrap">
        ${renderHeader('英语生词本', `${vocab.length} 词`)}
        ${vocab.length ? `<div class="e2s-subbar">
          <button class="e2s-pill ${viewMode === 'list' ? 'is-on' : ''}" data-vmode="list">词汇列表</button>
          <button class="e2s-pill ${viewMode === 'flash' ? 'is-on' : ''}" data-vmode="flash">闪卡自测</button>
        </div>` : ''}
        ${bodyHtml}
      </div>
    `;

    bindHomeLink(app);
    app.querySelectorAll('[data-vmode]').forEach(b => { b.onclick = () => renderVocab(app, query, b.getAttribute('data-vmode'), 0, false); });
    if (viewMode === 'flash' && flashList.length) {
      const curWord = flashList[flashIdx];
      const say = app.querySelector('[data-flash-say]'); if (say) say.onclick = () => speakText(curWord.word);
      const flip = app.querySelector('[data-flash-flip]'); if (flip) flip.onclick = () => renderVocab(app, query, 'flash', flashIdx, true);
      const rateWord = isOk => {
        const all = getVocab();
        const target = all.find(x => (x.id && x.id === curWord.id) || (x.word === curWord.word && x.createdAt === curWord.createdAt));
        if (target) {
          const reps = isOk ? (target.reps || 0) + 1 : 0;
          const days = isOk ? [1, 3, 7, 14, 30][Math.min(reps - 1, 4)] : 0;
          target.reps = reps;
          target.due = Date.now() + (isOk ? days * 86400000 : 10 * 60000);
          saveJSON(LS_VOCAB, all);
        }
        renderVocab(app, query, 'flash', (flashIdx + 1) % flashList.length, false);
      };
      const againBtn = app.querySelector('[data-flash-again]'); if (againBtn) againBtn.onclick = () => rateWord(false);
      const okBtn = app.querySelector('[data-flash-ok]'); if (okBtn) okBtn.onclick = () => rateWord(true);
    } else {
      const inp = app.querySelector('#e2s-v-search');
      const listEl = app.querySelector('#e2s-v-list');
      if (inp && listEl) {
        inp.oninput = () => { listEl.innerHTML = renderListRows(inp.value); };
      }
      if (listEl) {
        listEl.onclick = e => {
          const sayBtn = e.target.closest('[data-say-w]');
          if (sayBtn) { speakText(sayBtn.getAttribute('data-say-w')); return; }
          const delBtn = e.target.closest('[data-del-v]');
          if (delBtn) {
            const delKey = delBtn.getAttribute('data-del-v');
            const nextV = getVocab().filter((v, idx) => String(v.id || idx) !== delKey);
            saveJSON(LS_VOCAB, nextV);
            if (!nextV.length) { renderVocab(app, '', 'list'); return; }
            const statEl = app.querySelector('.e2s-stat');
            if (statEl) statEl.textContent = `${nextV.length} 词`;
            listEl.innerHTML = renderListRows(inp ? inp.value : '');
          }
        };
      }
    }
  }

  function renderWrong(app, secFilter) {
    setKeyHandler(null);
    const items = window.E2_SLICES.items || [];
    const wrongMap = getWrongMap();
    const allWrong = items
      .filter(it => !!wrongMap[it.id])
      .sort((a, b) => (wrongMap[b.id] || 0) - (wrongMap[a.id] || 0));
    const sec = ['reading', 'cloze', 'partb'].includes(secFilter) ? secFilter : 'all';
    const filtered = sec === 'all' ? allWrong : allWrong.filter(it => it.sec === sec);
    const cntOf = s => allWrong.filter(it => it.sec === s).length;

    app.innerHTML = `
      <div class="e2s-wrap">
        ${renderHeader('英语错题本', `${allWrong.length} 题`)}
        ${allWrong.length ? `
          <div class="e2s-wrong-bar">
            <div class="e2s-subbar" style="margin-bottom:0">
              <button class="e2s-pill ${sec === 'all' ? 'is-on' : ''}" data-wsec="all">全部 (${allWrong.length})</button>
              ${cntOf('reading') ? `<button class="e2s-pill ${sec === 'reading' ? 'is-on' : ''}" data-wsec="reading">阅读 (${cntOf('reading')})</button>` : ''}
              ${cntOf('cloze') ? `<button class="e2s-pill ${sec === 'cloze' ? 'is-on' : ''}" data-wsec="cloze">完形 (${cntOf('cloze')})</button>` : ''}
              ${cntOf('partb') ? `<button class="e2s-pill ${sec === 'partb' ? 'is-on' : ''}" data-wsec="partb">新题型 (${cntOf('partb')})</button>` : ''}
            </div>
            ${filtered.length ? `<button class="e2s-btn-pri" style="min-height:38px;padding:0 16px;font-size:13.5px" data-wrong-start>开始重做 (${filtered.length}) →</button>` : ''}
          </div>
          <section class="e2s-sheet" style="padding:6px 18px">
            ${filtered.length ? filtered.map(it => `
              <div class="e2s-list-row">
                <div style="font-size:13.5px;line-height:1.55;min-width:0">
                  <div><strong class="e2s-tag" style="color:var(--ink);margin-right:6px">${it.y} · ${esc(SEC_CN[it.sec] || it.sec)} #${it.n}</strong><span class="e2s-arch">${esc(it.arch)}</span></div>
                  <div style="color:var(--soft);margin-top:4px">${esc(it.stem || it.key || it.label)}</div>
                </div>
                <div class="e2s-row-acts">
                  <button class="e2s-icon-btn is-active" data-redo-id="${esc(it.id)}">重做</button>
                  <button class="e2s-icon-btn" data-drop-id="${esc(it.id)}">移出</button>
                </div>
              </div>
            `).join('') : '<div style="padding:20px 0;color:var(--soft);text-align:center">该题型暂无错题</div>'}
          </section>
        ` : `
          <div class="e2s-sheet" style="text-align:center;color:var(--soft);padding:38px 20px">
            <div style="margin-bottom:14px">当前没有待清英语二错题，状态很稳。</div>
            <a class="e2s-btn-pri" href="#/e2/roam" style="text-decoration:none">去刷一题 →</a>
          </div>
        `}
      </div>
    `;
    bindHomeLink(app);
    app.querySelectorAll('[data-wsec]').forEach(b => {
      b.onclick = () => renderWrong(app, b.getAttribute('data-wsec'));
    });
    const drill = id => navE2(`#/e2/wrong/drill/${encodeURIComponent(id)}/${sec}`);
    const startBtn = app.querySelector('[data-wrong-start]');
    if (startBtn && filtered.length) {
      startBtn.onclick = () => drill(filtered[0].id);
    }
    app.querySelectorAll('[data-redo-id]').forEach(b => {
      b.onclick = () => drill(b.getAttribute('data-redo-id'));
    });
    app.querySelectorAll('[data-drop-id]').forEach(b => {
      b.onclick = () => {
        setWrongFlag(b.getAttribute('data-drop-id'), false);
        toastMsg('已移出错题本');
        renderWrong(app, sec);
      };
    });
  }

  function renderWrongDrill(app, startId, filter) {
    const sec = ['reading', 'cloze', 'partb'].includes(filter) ? filter : 'all';
    const backHash = '#/e2/wrong/' + sec;
    const seq = ++renderSeq;
    ensureDeep(() => {
      if (seq !== renderSeq || !document.body.classList.contains('in-e2')) return;
      const items = window.E2_SLICES.items || [];
      const byId = {};
      items.forEach(it => { byId[it.id] = it; });

      const getOrderedWrongIds = () => {
        const wMap = getWrongMap();
        return Object.keys(wMap)
          .filter(id => byId[id] && (sec === 'all' || byId[id].sec === sec))
          .sort((a, b) => (wMap[b] || 0) - (wMap[a] || 0));
      };

      const initialList = getOrderedWrongIds();
      let targetId = initialList.includes(startId) ? startId : (initialList[0] || '');
      if (!targetId) {
        toastMsg('本组暂无错题');
        navE2(backHash);
        return;
      }

      const visitedInSession = new Set();
      const showItem = id => {
        const item = byId[id];
        if (!item) { navE2(backHash); return; }
        visitedInSession.add(id);
        const remIds = getOrderedWrongIds();
        const roundPosition = visitedInSession.size + '/' + initialList.length;
        const nextCandidate = remIds.find(x => x !== id && !visitedInSession.has(x)) || '';

        renderSliceCard(app, item, {
          mode: 'wrong',
          headerHtml: renderHeader('错题重做', roundPosition, { backHash, backLabel: '错题本' }),
          nextLabel: nextCandidate ? '下一错题 →' : '完成 · 回错题本',
          onNext: () => {
            const freshRem = getOrderedWrongIds();
            if (!freshRem.length) {
              toastMsg('本组错题已清空');
              navE2(backHash);
              return;
            }
            const nextId = freshRem.find(x => x !== id && !visitedInSession.has(x));
            if (!nextId) {
              toastMsg(`本轮完成，还剩 ${freshRem.length} 道错题`);
              navE2(backHash);
              return;
            }
            showItem(nextId);
          }
        });
      };

      showItem(targetId);
    });
  }

  function renderMethod(app, tabParam) {
    const seq = ++renderSeq;
    setKeyHandler(null);
    app.innerHTML = `<div class="e2s-wrap">${renderHeader('方法速查', '全科')}<div class="e2s-sheet">加载中…</div></div>`;
    bindHomeLink(app);
    ensureMethods(() => ensurePlus(() => {
      if (seq !== renderSeq || !document.body.classList.contains('in-e2')) return;
      const m = window.E2_METHODS;
      if (!m) { app.querySelector('.e2s-sheet').textContent = '方法数据加载失败'; return; }
      const P = window.AV_E2_PLUS || {};
      const sp = P.sprint30min || null;
      const dna = P.dna || null;
      const tab = ['reading', 'small3', 'syntax'].includes(tabParam) ? tabParam : 'reading';
      let content = '';
      if (tab === 'reading') {
        const r = m.reading;
        const dnaHtml = (sp || dna) ? `<div class="e2s-dna-box">
          <div class="e2g-sec-h" style="margin-top:0"><span>考场跳读与常见干扰项</span><span class="e2s-tag">2016–2025 真题统计</span></div>
          ${sp && sp.timeBudget ? `<div class="e2s-ex-row" style="margin-bottom:8px"><span class="e2s-ex-lbl">配速</span>${esc(sp.timeBudget.reading || '')}</div>` : ''}
          ${sp && sp.highVocabDiscipline ? `<div class="e2g-card" style="margin-bottom:8px">${sp.highVocabDiscipline.map(d => `<div class="e2s-ex-row">• ${esc(d)}</div>`).join('')}</div>` : ''}
          ${dna && dna.noiseWhitelist && dna.noiseWhitelist.length ? `<div class="e2g-card" style="margin-bottom:8px"><div class="e2g-card-title" style="margin-bottom:4px">同段可直接跳读的内容</div>${dna.noiseWhitelist.map(n => `<div class="e2s-ex-row" style="color:var(--soft)">✕ ${esc(n)}</div>`).join('')}</div>` : ''}
          ${dna && dna.readingTrapDNA && dna.readingTrapDNA.length ? `<div class="e2g-card">${dna.readingTrapDNA.map(t => `<div class="e2s-ex-row" style="margin-bottom:4px"><span class="e2s-ex-lbl">陷阱</span>${esc(t.pattern)}</div>`).join('')}</div>` : ''}
        </div>` : '';
        content = `${dnaHtml}<p class="e2g-intro">${esc(r.intro)}</p>
          <div class="e2g-steps">${r.steps.map(s => `<div class="e2g-step"><div class="e2g-step-k">${esc(s.k)}</div><div class="e2g-step-t">${esc(s.title)}</div><div class="e2g-step-d">${esc(s.desc)}</div></div>`).join('')}</div>
          <div class="e2g-sec-h"><span>六大题型实战打法</span><a class="e2s-icon-btn" href="#/e2/roam/reading">刷阅读 →</a></div>
          ${r.types.map(t => `<div class="e2g-card"><div class="e2g-card-hd"><span class="e2g-card-title">${esc(t.name)}</span></div><div class="e2s-ex-row"><span class="e2s-ex-lbl">识别</span>${esc(t.signal)}</div><div class="e2s-ex-row" style="margin-top:4px"><span class="e2s-ex-lbl">打法</span>${esc(t.method)}</div></div>`).join('')}`;
      } else if (tab === 'small3') {
        const s3 = m.small3;
        const clozeDnaHtml = dna ? `<div class="e2s-dna-box">
          <div class="e2g-sec-h" style="margin-top:0"><span>完形高频线索与选项规律</span><span class="e2s-tag">2016–2025</span></div>
          ${dna.clozeTags && dna.clozeTags.length ? `<div class="e2g-tags" style="margin-bottom:8px">${dna.clozeTags.map(t => `<span class="e2g-tag-ok">${esc(t.tag)} ${esc(t.ratio)}</span>`).join('')}</div>` : ''}
          ${dna.optionRule ? `<div class="e2s-ex-row" style="margin-bottom:8px"><span class="e2s-ex-lbl">均分</span>${esc(dna.optionRule)}</div>` : ''}
          ${dna.highFreqTraps && dna.highFreqTraps.length ? `<div class="e2g-card">${dna.highFreqTraps.map(t => `<div class="e2s-ex-row" style="margin-bottom:4px">• ${esc(t)}</div>`).join('')}</div>` : ''}
        </div>` : '';
        content = `${clozeDnaHtml}<p class="e2g-intro">${esc(s3.intro)}</p>
          <div class="e2g-sec-h"><span>完形填空（10 分）</span><a class="e2s-icon-btn" href="#/e2/roam/cloze">刷完形 →</a></div>
          <div class="e2g-card">
            <div class="e2s-ex-row">${esc(s3.cloze.rule)}</div>
            <div style="margin-top:10px;font-size:12.5px;font-weight:700;color:var(--ok)">红花词（高频正确）</div>
            <div class="e2g-tags">${s3.cloze.redWords.map(w => `<span class="e2g-tag-ok">${esc(w)}</span>`).join('')}</div>
            <div style="font-size:12.5px;font-weight:700;color:var(--bad)">绿叶词（常见干扰）</div>
            <div class="e2g-tags">${s3.cloze.greenWords.map(w => `<span class="e2g-tag-bad">${esc(w)}</span>`).join('')}</div>
            <div style="font-size:12.5px;font-weight:700;color:var(--ink);margin-top:8px">11 大介词（4A + 3O + TW BF）</div>
            ${s3.cloze.preps.map(p => `<div class="e2s-ex-row" style="margin-top:4px"><span class="e2s-ex-lbl">${esc(p.k)}</span>${esc(p.v)}</div>`).join('')}
          </div>
          <details class="e2w-acc"><summary><span>高频固定搭配（${s3.cloze.phrases.length} 条）</span><span class="e2s-tag">展开 ▾</span></summary><div class="e2w-acc-body"><div class="e2g-kv">${s3.cloze.phrases.map(([k, v]) => `<div class="e2g-kv-item"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div></div></details>
          <details class="e2w-acc"><summary><span>高频熟词僻义（${s3.cloze.polysemy.length} 条）</span><span class="e2s-tag">展开 ▾</span></summary><div class="e2w-acc-body"><div class="e2g-kv">${s3.cloze.polysemy.map(([k, v]) => `<div class="e2g-kv-item"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div></div></details>
          <div class="e2g-sec-h"><span>新题型（10 分）</span><a class="e2s-icon-btn" href="#/e2/roam/partb">刷新题型 →</a></div>
          ${s3.partb.map(pb => `<div class="e2g-card"><div class="e2g-card-hd"><span class="e2g-card-title">${esc(pb.name)}</span></div><div style="font-size:13px;font-weight:700;color:var(--acc);margin-bottom:6px">${esc(pb.mantra)}</div><ol style="margin:0;padding-left:18px;font-size:13px;line-height:1.65;color:var(--soft)">${pb.steps.map(st => `<li>${esc(st)}</li>`).join('')}</ol></div>`).join('')}
          <div class="e2g-sec-h"><span>英译汉（15 分）</span><a class="e2s-icon-btn" href="#/e2/trans">刷精翻 →</a></div>
          <div class="e2g-card">${s3.translation.steps.map(st => `<div class="e2s-ex-row">${esc(st)}</div>`).join('')}<div style="margin-top:8px">${s3.translation.tricks.map(t => `<div class="e2s-ex-row" style="margin-top:5px"><span class="e2s-ex-lbl">${esc(t.k)}</span>${esc(t.v)}</div>`).join('')}</div></div>`;
      } else {
        const sy = m.syntax;
        content = `<p class="e2g-intro">${esc(sy.intro)}</p>
          <div class="e2g-steps">${sy.steps.map(s => `<div class="e2g-step"><div class="e2g-step-k">${esc(s.k)}</div><div class="e2g-step-d">${esc(s.desc)}</div></div>`).join('')}</div>
          <div class="e2g-sec-h"><span>词汇实战三法</span><a class="e2s-icon-btn" href="#/e2/vocab">生词本 →</a></div>
          ${sy.vocabMethods.map(v => `<div class="e2g-card"><div class="e2g-card-title" style="margin-bottom:4px">${esc(v.k)}</div><div class="e2s-ex-row" style="color:var(--soft)">${esc(v.v)}</div></div>`).join('')}`;
      }
      app.innerHTML = `<div class="e2s-wrap">${renderHeader('方法速查', '全科')}<div class="e2s-subbar">${m.tabs.map(t => `<a class="e2s-pill ${tab === t.id ? 'is-on' : ''}" href="#/e2/method/${t.id}">${esc(t.label)}</a>`).join('')}</div><article class="e2s-sheet">${content}</article></div>`;
      bindHomeLink(app);
    }));
  }

  function fmtSlots(str) {
    return esc(str || '').replace(/\{([^}]+)\}|\[([^\]]+)\]/g, (_, a, b) => `<span class="e2w-slot${(a || b).length < 10 ? ' is-short' : ''}">${a || b}</span>`);
  }

  // 作文真题复用 Plus 的年度索引。只在打开真题时加载，缺少补丁仍可读原范文。
  function writingChunks(y, kind) {
    const w = window.AV_E2_PLUS?.writing;
    const row = w?.byYear?.[y]?.[kind === 'big' ? 48 : 47];
    if (!row) return '';
    const chunks = row.pick.map(id => w.chunks.find(c => c.id === id)).filter(Boolean);
    const demo = esc(row.demo).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/ \([A-Z]\d\)/g, '');
    return `<section class="e2w-recall">
      <h3>本题可以用哪些表达？</h3>
      <p>先看中文，试着说出英文，再展开核对。</p>
      ${chunks.map(c => `<details><summary>${esc(c.zh)}</summary>
        <div class="e2w-en">${esc(c.en)}</div><small>适用场景 · ${esc(c.when)}</small>
      </details>`).join('')}
      <details><summary>放进句子里</summary><div class="e2w-en">${demo}</div></details>
    </section>`;
  }

  function renderWriting(app, tabParam, subIdx) {
    const seq = ++renderSeq;
    setKeyHandler(null);
    app.innerHTML = `<div class="e2s-wrap is-linear">${renderHeader('英语二作文', '25 分')}<div class="e2s-sheet">加载中…</div></div>`;
    bindHomeLink(app);
    ensureE2Wr1Day(() => {
      if (seq !== renderSeq || !document.body.classList.contains('in-e2')) return;
      ensureDeep(() => {
        if (seq !== renderSeq || !document.body.classList.contains('in-e2')) return;
        ensureWR2(() => {
          if (seq !== renderSeq || !document.body.classList.contains('in-e2')) return;
          const D = window.AV_E2_WR_1DAY;
          if (!D || !D.partB || !D.partA) { app.querySelector('.e2s-sheet').textContent = '作文数据加载失败'; return; }

          const wr2Samples = (window.WR2 && window.WR2.samples) || {};
          const realList = (window.E2_DEEP_UPGRADE && window.E2_DEEP_UPGRADE.writing && window.E2_DEEP_UPGRADE.writing.realExams) || [];
          const findDir = (y, kind) => {
            const hit = realList.find(x => x.y === y && x.kind === kind);
            return hit ? hit.dir : '';
          };

          let tab = (tabParam === 'small' || tabParam === 'parta') ? 'small'
            : ((tabParam === 'real' || tabParam === 'sandbox' || tabParam === 'exams') ? 'real' : 'big');
          let p1Id = D.partB.p1Routes[0].id;
          let p2Mode = 'stat';
          let sbLetter = 'E';
          // 首段选择联动推荐例题和后两段，仍允许逐段改选。
          const chartGuide = {
            stat_rank: [2025, 'policy', 'importance', '同一人能选多项，按高低排名，别把各项写成整体的份额。'],
            stat_share: [2020, 'tech', 'importance', '先找最大份额，再合并说明其余项目。图表名称按原图改写。'],
            dyn_multi: [2014, 'econ', 'trend', '先定时间范围，再比较各组升降。若单位是人数，把 percentage 换成 number。'],
            dyn_single: [2023, 'policy', 'trend', '选起点、中间年和终点。只有后半段增速更快，才用 accelerated。'],
            table_neg: [2012, 'contrast', 'negative', '横向找同组反差，再跨组比较。先判断是否存在问题，再决定要不要提建议。']
          };
          let [, objId, p3Id] = chartGuide[p1Id];

          let shellId = D.partA.shells[0].id;
          let openWho = 'friend';
          let blockId = D.partA.blocks[0].id;
          let personPro = 'I';

          const savedReal = loadJSON('e2.wr.real.v1', {}) || {};
          let realKind = savedReal.kind === 'small' ? 'small' : 'big';
          let realYr = parseInt(subIdx, 10) || savedReal.y || 2025;
          if (realYr < 2010 || realYr > 2025) realYr = 2025;
          let showEssay = false;
          let showZh = false;

          const openLightbox = (src, alt) => {
            closeLightbox();
            const lb = document.createElement('div');
            lb.id = 'e2w-lb';
            lb.className = 'e2w-lb';
            lb.innerHTML = `<div class="e2w-lb-in"><img src="${esc(src)}" alt="${esc(alt)}"><button type="button" class="e2w-lb-close" aria-label="关闭">关闭</button></div>`;
            lb.onclick = () => closeLightbox();
            document.body.appendChild(lb);
          };
          setKeyHandler(e => { if (e.key === 'Escape') { closeLightbox(); closePop(); } });

          const paint = resetY => {
            const openNotes = resetY ? [] : [...app.querySelectorAll('details[open][data-note]')].map(el => el.dataset.note);
            const prevY = window.scrollY;
            const anchor = !resetY && app.querySelector('.e2w-step button:focus, .e2w-real-ctrl button:focus');
            const anchorTop = anchor && anchor.getBoundingClientRect().top;
            const topTabs = [
              { id: 'big', label: '大作文 (15分)' },
              { id: 'small', label: '小作文 (10分)' },
              { id: 'real', label: '真题 (2010–2025)' }
            ];
            let body = '';

            if (tab === 'big') {
              const B = D.partB;
              const p1 = B.p1Routes.find(x => x.id === p1Id) || B.p1Routes[0];
              const subj = B.p2Subj[p2Mode] || B.p2Subj.stat;
              const [sampleYear, , , cue] = chartGuide[p1.id];
              const sample = D.exams16.big.find(x => x.y === sampleYear);
              const letterObj = D.smileBar8.find(x => x.letter === sbLetter) || D.smileBar8[4];
              const obj = B.p2ObjRoutes.find(x => x.id === objId) || B.p2ObjRoutes[0];
              const p3 = B.p3Routes.find(x => x.id === p3Id) || B.p3Routes[0];

              body = `<article class="e2s-sheet e2w-lin">
                <section class="e2w-step">
                  <div class="e2w-step-h"><span class="e2w-ord">01</span><b>第一段 · 抓住最明显的变化或差别</b></div>
                  <div class="e2w-pills">${B.p1Routes.map(r => `<button type="button" class="e2s-pill ${r.id === p1.id ? 'is-on' : ''}" data-p1="${r.id}">${esc(r.name)}</button>`).join('')}</div>
                  <p class="e2w-cue">${esc(cue)}</p>
                  <div class="e2w-paper">
                    <p class="e2w-en">${fmtSlots(p1.en).replace(/\n/g, '<br>')}</p>
                    <p class="e2w-zh">${esc(p1.zh)}</p>
                  </div>
                  <details class="e2w-example" data-note="sample">
                    <summary>${sampleYear} 真题 · ${esc(sample.title)}</summary>
                    <p class="e2w-en">${esc(sample.essay[0])}</p>
                    <button class="e2s-icon-btn" data-example="${sampleYear}">看原图与完整范文 →</button>
                  </details>
                </section>

                <section class="e2w-step">
                  <div class="e2w-step-h"><span class="e2w-ord">02</span><b>第二段 · 为什么会这样？</b></div>
                  ${p3.p2Replace ? `<p class="e2w-cue">已选择负面纠偏。先解释压力或支持不足，再联系图中的具体问题。</p>
                    <div class="e2w-paper"><p class="e2w-en">${fmtSlots(p3.p2Replace)}</p></div>` : `
                  <p class="e2w-cue">先写个人能获得的好处，再选一个外部原因。两句都要能解释图里的数据。</p>
                  <div class="e2w-paper">
                    <p class="e2w-en">${esc(B.p2Intro)}</p>
                    <div class="e2w-inline-sw">
                      <button type="button" class="e2s-pill ${p2Mode === 'stat' ? 'is-on' : ''}" data-p2m="stat">静态图主观</button>
                      <button type="button" class="e2s-pill ${p2Mode === 'dyn' ? 'is-on' : ''}" data-p2m="dyn">动态图主观</button>
                    </div>
                    <p class="e2w-en" style="margin-top:8px">${fmtSlots(subj.en)}</p>
                    <p class="e2w-zh">${esc(subj.zh)}</p>
                  </div>

                  <details class="e2w-example" data-note="smile"><summary>SMILE BAR · 选用 such as 后的动名词短语</summary>
                  <p class="e2w-cue">按题意挑选，点击英文可朗读。</p>
                  <div class="e2w-letters" role="tablist" aria-label="SMILE BAR 字母">${D.smileBar8.map(x => `<button type="button" class="e2w-let ${x.letter === sbLetter ? 'is-on' : ''}${x.big.some(b => b.fallback) ? ' is-fb' : ''}" data-sbl="${x.letter}">${x.letter}</button>`).join('')}</div>
                  <div class="e2w-sblist">${letterObj.big.map(w => `<div class="e2w-sbrow${w.fallback ? ' is-fb' : ''}" data-say="${esc(w.en)}">
                    <div class="e2w-sben">${esc(w.en)}${w.fallback ? '<em class="e2w-fb-tag">保底</em>' : ''}</div>
                    <div class="e2w-sbmeta">${esc(w.zh)} · ${esc(w.scene)}</div>
                  </div>`).join('')}</div>

                  </details>`}
                  <div class="e2w-subhead" style="margin-top:16px"><b>外部原因</b></div>
                  <div class="e2w-pills">${B.p2ObjRoutes.map(r => `<button type="button" class="e2s-pill ${r.id === obj.id ? 'is-on' : ''}" data-obj="${r.id}">${esc(r.name)}</button>`).join('')}</div>
                  <p class="e2w-cue">${esc(obj.cue)}</p>
                  <div class="e2w-paper">
                    <p class="e2w-en">${fmtSlots(obj.en)}</p>
                    <p class="e2w-zh">${esc(obj.zh)}</p>
                  </div>
                </section>

                <section class="e2w-step">
                  <div class="e2w-step-h"><span class="e2w-ord">03</span><b>第三段 · 结尾回应图表</b></div>
                  <div class="e2w-pills">${B.p3Routes.map(r => `<button type="button" class="e2s-pill ${r.id === p3.id ? 'is-on' : ''}" data-p3="${r.id}">${esc(r.name)}</button>`).join('')}</div>
                  <p class="e2w-cue">${esc(p3.cue)}</p>
                  <div class="e2w-paper">
                    <p class="e2w-en">${fmtSlots(p3.en)}</p>
                    <p class="e2w-zh">${esc(p3.zh.split('（尾段）').pop())}</p>
                  </div>
                  <p class="e2w-rule">${esc(p3.tip)}</p>
                </section>

                <section class="e2w-step">
                  <div class="e2w-step-h"><span class="e2w-ord">04</span><b>常见 4 个丢分点</b></div>
                  <ul class="e2w-redlist">${B.redlines4.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
                </section>
              </article>`;
            } else if (tab === 'small') {
              const A = D.partA;
              const sh = A.shells.find(x => x.id === shellId) || A.shells[0];
              const op = A.openings[openWho] || A.openings.friend;
              const blk = A.blocks.find(x => x.id === blockId) || A.blocks[0];

              let blkBody = '';
              if (blk.pronouns) {
                const lines = blk.pronouns[personPro] || blk.pronouns.I;
                blkBody = `<div class="e2w-inline-sw" style="margin-bottom:8px">
                  <button type="button" class="e2s-pill ${personPro === 'I' ? 'is-on' : ''}" data-pro="I">第一人称 I（申请信）</button>
                  <button type="button" class="e2s-pill ${personPro === 'he' ? 'is-on' : ''}" data-pro="he">第三人称 he（推荐人）</button>
                  <button type="button" class="e2s-pill ${personPro === 'they' ? 'is-on' : ''}" data-pro="they">复数 they（招志愿者）</button>
                </div>
                <div class="e2w-paper">${lines.map(l => `<p class="e2w-en">${fmtSlots(l)}</p>`).join('')}</div>`;
              } else if (blk.items) {
                blkBody = `<div class="e2w-sblist">${blk.items.map(it => `<div class="e2w-fbrow">
                  <div class="e2w-fbk">${esc(it.k)}</div>
                  <p class="e2w-en">${fmtSlots(it.v)}</p>
                </div>`).join('')}</div>`;
              } else {
                blkBody = `<div class="e2w-paper">${(blk.lines || []).map(l => `<p class="e2w-en">${fmtSlots(l)}</p>`).join('')}</div>`;
              }

              body = `<article class="e2s-sheet e2w-lin">
                <section class="e2w-step">
                  <div class="e2w-step-h"><span class="e2w-ord">01</span><b>题目要求哪种格式？</b></div>
                  <div class="e2w-pills">${A.shells.map(s => `<button type="button" class="e2s-pill ${s.id === sh.id ? 'is-on' : ''}" data-sh="${s.id}">${esc(s.name)}</button>`).join('')}</div>
                  <p class="e2w-cue">${esc(sh.cue)}</p>
                  <div class="e2w-sheet-sim">${sh.lines.map(ln => `<div class="e2w-sim-ln is-${ln.align}">${fmtSlots(ln.text)}</div>`).join('')}</div>
                </section>

                <section class="e2w-step">
                  <div class="e2w-step-h"><span class="e2w-ord">02</span><b>首段开场与写作目的</b></div>
                  <div class="e2w-inline-sw" style="margin-bottom:8px">
                    <button type="button" class="e2s-pill ${openWho === 'friend' ? 'is-on' : ''}" data-ow="friend">写给熟人 / 朋友</button>
                    <button type="button" class="e2s-pill ${openWho === 'stranger' ? 'is-on' : ''}" data-ow="stranger">写给陌生人 / 教授</button>
                  </div>
                  <div class="e2w-paper">
                    <p class="e2w-en">${fmtSlots(op.en)}</p>
                    <p class="e2w-zh">${esc(op.zh)}</p>
                  </div>
                  <details class="e2s-old-fold" style="margin-top:10px">
                    <summary><b>9 类高频写作目的短语</b><span>接在 to 后直接填入</span></summary>
                    <div class="e2s-old-fold-in e2w-purp-list">${A.openings.purposes9.map(p => `<div class="e2w-purp-row"><b>${esc(p.k)}</b><span>${fmtSlots(p.v)}</span></div>`).join('')}</div>
                  </details>
                </section>

                <section class="e2w-step">
                  <div class="e2w-step-h"><span class="e2w-ord">03</span><b>正文 · 逐条回应题干要求</b></div>
                  <div class="e2w-pills">${A.blocks.map(b => `<button type="button" class="e2s-pill ${b.id === blk.id ? 'is-on' : ''}" data-blk="${b.id}">${esc(b.name)}</button>`).join('')}</div>
                  <p class="e2w-cue">${esc(blk.cue)}</p>
                  ${blkBody}
                  <button class="e2s-icon-btn" data-example="${({event:2025, advice:2016, thing:2023, person:2015, fallback:2018})[blk.id]}">看对应真题与范文 →</button>
                  ${blk.note ? `<p class="e2w-rule">${esc(blk.note)}</p>` : ''}

                  <details class="e2s-old-fold" style="margin-top:12px">
                    <summary><b>SMILE BAR 小作文短语（动词原形）</b><span>接在 aims to / so that you can 后</span></summary>
                    <div class="e2s-old-fold-in e2w-sblist">${D.smileBar8.map(x => `<div class="e2w-sbrow${x.small.fallback ? ' is-fb' : ''}" data-say="${esc(x.small.en)}">
                      <div class="e2w-sben"><span class="e2w-let-inline">${x.letter}</span>${esc(x.small.en)}</div>
                      <div class="e2w-sbmeta">${esc(x.small.zh)} · ${esc(x.small.scene)}</div>
                    </div>`).join('')}</div>
                  </details>
                </section>

                <section class="e2w-step">
                  <div class="e2w-step-h"><span class="e2w-ord">04</span><b>结尾 · 明确期待的回应</b></div>
                  <div class="e2w-paper">
                    <div class="e2w-neg-tag">书信 / 邮件</div>
                    <p class="e2w-en">${fmtSlots(A.closing.letter)}</p>
                    <div class="e2w-neg-tag" style="margin-top:10px">告示 (Notice)</div>
                    <p class="e2w-en">${fmtSlots(A.closing.notice)}</p>
                  </div>
                </section>
              </article>`;
            } else {
              const list = D.exams16[realKind] || D.exams16.big;
              const cur = list.find(x => x.y === realYr) || list[0];
              const dir = findDir(cur.y, realKind);
              const wrSample = cur.sampleKey ? wr2Samples[cur.sampleKey] : null;
              let paras = Array.isArray(cur.essay) ? cur.essay.slice() : [];
              let zhTxt = cur.zh || '';
              if (!paras.length && wrSample && wrSample.en) {
                paras = String(wrSample.en).trim().split(/\n\s*\n+/).map(p => p.trim()).filter(Boolean);
              }
              if (!zhTxt && wrSample && wrSample.zh) zhTxt = String(wrSample.zh).trim();
              const fullEn = paras.join('\n\n');

              body = `<div class="e2w-real-ctrl">
                <div class="e2w-inline-sw">
                  <button type="button" class="e2s-pill ${realKind === 'big' ? 'is-on' : ''}" data-rk="big">大作文 (15分)</button>
                  <button type="button" class="e2s-pill ${realKind === 'small' ? 'is-on' : ''}" data-rk="small">小作文 (10分)</button>
                </div>
                <div class="e2s-rail e2w-yrail">${list.map(x => `<button type="button" class="e2s-pill ${x.y === cur.y ? 'is-on' : ''}" data-ry="${x.y}">${x.y}</button>`).join('')}</div>
              </div>
              <article class="e2s-sheet e2w-lin">
                <div class="e2w-ex-head">
                  <span class="e2s-tag">${cur.y} 英语二 · ${realKind === 'big' ? '大作文 #48' : '小作文 #47'}</span>
                  <h2 class="e2w-ex-title">${esc(cur.title)}</h2>
                  <p class="e2w-ex-sum">${esc(cur.summary)}</p>
                </div>

                ${cur.fig ? `<figure class="e2w-fig-box">
                  <img class="e2w-fig" src="${esc(cur.fig)}" alt="${cur.y} 英语二大作文原图" loading="eager" data-zoom-fig="${esc(cur.fig)}">
                  <figcaption>真题原图 · 点击可放大查看细节</figcaption>
                </figure>` : ''}

                ${dir ? `<details class="e2s-old-fold" style="margin-top:12px">
                  <summary><b>查看英文原题 (Directions)</b><span>原卷指令</span></summary>
                  <div class="e2s-old-fold-in"><p class="e2w-dir-txt">${esc(dir)}</p></div>
                </details>` : ''}

                <div class="e2w-meta-rows">
                  <div class="e2w-mrow"><b>写法思路</b><span>${esc(cur.route)}</span></div>
                  <div class="e2w-mrow is-trap"><b>易错提醒</b><span>${esc(cur.trap)}</span></div>
                </div>

                <div data-chunks>${writingChunks(cur.y, realKind)}</div>
                <div class="e2s-actbar" style="margin-top:14px">
                  <button type="button" class="${showEssay ? 'e2s-btn-sec' : 'e2s-btn-pri'}" id="e2wToggleEssay">${showEssay ? '收起参考范文' : '查看参考范文'}</button>
                  ${showEssay && canSpeak() && fullEn ? `<button type="button" class="e2s-icon-btn" id="e2wSpeakEssay">${ICON.audio}<span>朗读范文</span></button>` : ''}
                </div>

                ${showEssay ? `<div class="e2w-essay-box">
                  ${paras.map((p, i) => `<div class="e2w-epara">
                    ${realKind === 'big' ? `<div class="e2w-ep-lbl">第 ${i + 1} 段</div>` : ''}
                    <p class="e2w-en">${esc(p).replace(/\n/g, '<br>')}</p>
                  </div>`).join('')}
                  ${zhTxt ? `<div style="margin-top:10px">
                    <button type="button" class="e2s-icon-btn" id="e2wToggleZh">${showZh ? '收起中文译意' : '查看中文译意'}</button>
                    ${showZh ? `<div class="e2w-zh-box">${esc(zhTxt).replace(/\n/g, '<br>')}</div>` : ''}
                  </div>` : ''}
                </div>` : ''}
              </article>`;
            }

            const big = tab === 'big';
            const steps = big ? ['描述图表', '分析原因', '写结尾', '检查'] : ['定格式', '写开场', '写正文', '收尾'];
            const lead = big ? '先判断图表类型，再替换高亮词。' : '先看写给谁，再圈出题目要求你做的事。';
            app.innerHTML = `<div class="e2s-wrap is-linear e2w-study">
              ${renderHeader('英语二作文', '25 分')}
              <div class="e2s-subbar">${topTabs.map(t => `<button type="button" class="e2s-pill ${tab === t.id ? 'is-on' : ''}" data-wt="${t.id}">${esc(t.label)}</button>`).join('')}</div>
              ${tab === 'real' ? '' : `<nav class="e2w-path" aria-label="写作步骤">
                <p>${lead}</p>
                <div>${steps.map((label,i) => `<button data-step="${i}"><small>0${i+1}</small>${label}</button>`).join('')}</div>
              </nav>`}
              ${body}
            </div>`;
            bindHomeLink(app);
            const chunkBox = app.querySelector('[data-chunks]');
            if (chunkBox && !window.AV_E2_PLUS) ensurePlus(() => {
              if (chunkBox.isConnected) chunkBox.innerHTML = writingChunks(realYr, realKind);
            });
            app.querySelectorAll('[data-note]').forEach(el => { el.open = openNotes.includes(el.dataset.note); });
            app.querySelectorAll('[data-step]').forEach(b => {
              b.onclick = () => app.querySelectorAll('.e2w-step')[+b.dataset.step].scrollIntoView({ block: 'start' });
            });
            app.querySelectorAll('[data-example]').forEach(b => {
              b.onclick = () => {
                realKind = tab;
                realYr = +b.dataset.example;
                tab = 'real';
                showZh = showEssay = false;
                saveJSON('e2.wr.real.v1', { kind: realKind, y: realYr });
                paint(true);
              };
            });
            if (resetY) window.scrollTo(0, 0);
            else {
              const attr = anchor && anchor.getAttributeNames().find(name => name.startsWith('data-'));
              const nextAnchor = attr && [...app.querySelectorAll('[' + attr + ']')].find(b => b.getAttribute(attr) === anchor.getAttribute(attr));
              if (nextAnchor) {
                nextAnchor.focus({ preventScroll: true });
                window.scrollBy(0, nextAnchor.getBoundingClientRect().top - anchorTop);
              } else window.scrollTo(0, prevY);
            }

            const activeYr = app.querySelector('.e2w-yrail .is-on');
            if (activeYr) {
              const rail = activeYr.parentElement;
              rail.scrollLeft += activeYr.getBoundingClientRect().left - rail.getBoundingClientRect().left - (rail.clientWidth - activeYr.offsetWidth) / 2;
            }

            app.querySelectorAll('[data-wt]').forEach(b => { b.onclick = () => { tab = b.dataset.wt; paint(true); }; });
            app.querySelectorAll('[data-p1]').forEach(b => { b.onclick = () => {
              if (p1Id === b.dataset.p1) return;
              p1Id = b.dataset.p1;
              [, objId, p3Id] = chartGuide[p1Id];
              p2Mode = p1Id.startsWith('dyn') ? 'dyn' : 'stat';
              paint(false);
            }; });
            app.querySelectorAll('[data-p2m]').forEach(b => { b.onclick = () => { p2Mode = b.dataset.p2m; paint(false); }; });
            app.querySelectorAll('[data-sbl]').forEach(b => { b.onclick = () => { sbLetter = b.dataset.sbl; paint(false); }; });
            app.querySelectorAll('[data-obj]').forEach(b => { b.onclick = () => { objId = b.dataset.obj; paint(false); }; });
            app.querySelectorAll('[data-p3]').forEach(b => { b.onclick = () => { p3Id = b.dataset.p3; paint(false); }; });

            app.querySelectorAll('[data-sh]').forEach(b => { b.onclick = () => { shellId = b.dataset.sh; paint(false); }; });
            app.querySelectorAll('[data-ow]').forEach(b => { b.onclick = () => { openWho = b.dataset.ow; paint(false); }; });
            app.querySelectorAll('[data-blk]').forEach(b => { b.onclick = () => { blockId = b.dataset.blk; paint(false); }; });
            app.querySelectorAll('[data-pro]').forEach(b => { b.onclick = () => { personPro = b.dataset.pro; paint(false); }; });

            app.querySelectorAll('[data-rk]').forEach(b => {
              b.onclick = () => {
                realKind = b.dataset.rk;
                showEssay = false; showZh = false;
                saveJSON('e2.wr.real.v1', { kind: realKind, y: realYr });
                paint(true);
              };
            });
            app.querySelectorAll('[data-ry]').forEach(b => {
              b.onclick = () => {
                realYr = parseInt(b.dataset.ry, 10) || 2025;
                showEssay = false; showZh = false;
                saveJSON('e2.wr.real.v1', { kind: realKind, y: realYr });
                paint(true);
              };
            });
            const zImg = app.querySelector('[data-zoom-fig]');
            if (zImg) zImg.onclick = () => openLightbox(zImg.getAttribute('data-zoom-fig'), zImg.alt || '');
            const togE = app.querySelector('#e2wToggleEssay');
            if (togE) togE.onclick = () => { showEssay = !showEssay; paint(false); };
            const togZ = app.querySelector('#e2wToggleZh');
            if (togZ) togZ.onclick = () => { showZh = !showZh; paint(false); };
            const spkE = app.querySelector('#e2wSpeakEssay');
            if (spkE) spkE.onclick = () => {
              const list = D.exams16[realKind] || D.exams16.big;
              const cur = list.find(x => x.y === realYr) || list[0];
              const wrSample = cur.sampleKey ? wr2Samples[cur.sampleKey] : null;
              const txt = Array.isArray(cur.essay) ? cur.essay.join(' ') : ((wrSample && wrSample.en) || '');
              if (txt) speakText(txt);
            };
            app.querySelectorAll('[data-say]').forEach(el => {
              el.onclick = () => { if (canSpeak()) speakText(el.getAttribute('data-say')); };
            });
          };
          paint(true);
        });
      });
    });
  }

  document.addEventListener('click', e => {
    const pop = document.getElementById('e2s-pop');
    if (pop && !pop.contains(e.target) && !e.target.classList.contains('e2s-word')) closePop();
  });

  window.renderE2Slice = function (hash) {
    renderSeq++;
    closePop();
    closeLightbox();
    const app = getApp();
    if (!app) return;
    if (!window.E2_SLICES) {
      app.innerHTML = '<div class="e2s-wrap"><div class="e2s-sheet">英语二题库加载中…</div></div>';
      return;
    }
    const clean = String(hash || location.hash || '#/e2/roam').replace(/^#\/?/, '');
    const parts = clean.split('/').map(p => { try { return decodeURIComponent(p); } catch { return p; } });
    const sub = parts[1] || 'roam';
    if (sub === 'method') renderMethod(app, parts[2]);
    else if (sub === 'writing') renderWriting(app, parts[2], parts[3]);
    else if (sub === 'year') renderYear(app, parts[2], parts[3]);
    else if (sub === 'trans') renderTrans(app, parts[2]);
    else if (sub === 'vocab') renderVocab(app, '', 'list');
    else if (sub === 'wrong') {
      if (parts[2] === 'drill') renderWrongDrill(app, parts[3] || '', parts[4]);
      else renderWrong(app, parts[2] || 'all');
    } else renderRoam(app, parts[2] || 'all', parts[3] || 'all');
  };
})();
