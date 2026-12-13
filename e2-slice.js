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
    '因果与对比': { tag: '跨科联动 · 逻辑', text: '因果倒置、强加因果与对比转折，与管综逻辑因果谬误、削弱题高度同构。' },
    '跨句跨段推断': { tag: '跨科联动 · 逻辑', text: '跨句整合前提推出温和结论，避免过度推理（「未必推出」陷阱）。' },
    '态度与主旨': { tag: '跨科联动 · 写作', text: '识别作者立场与让步转折结构，可直接迁移为英语二大作文与中文论说文的立意骨架。' },
    '词义与例证': { tag: '跨科联动 · 逻辑', text: '例证服务于前文论点——分清「论点句」与「论据句」是阅读与论证分析的共同基本功。' },
    '语境语义推断': { tag: '跨科联动 · 逻辑', text: '利用已知主干与情感极性锁定未知词，等价于闭环条件下的排除法。' },
    '固定与动宾搭配': { tag: '跨科联动 · 写作', text: '地道动宾与介词搭配可直接收入大作文语料库，提升语言表达准确度。' },
    '逻辑衔接': { tag: '跨科联动 · 逻辑', text: '转折、让步、因果与递进连接词是英汉双语的通用逻辑路标。' },
    '词义辨析': { tag: '跨科联动 · 写作', text: '区分近义词的语域与感情色彩，避免写作中中式直译导致的用词不当。' },
    '小标题与主旨': { tag: '跨科联动 · 写作', text: '提炼段落中心词与高频抽象名词，训练段落主题句概括力。' },
    '人物与细节对应': { tag: '跨科联动 · 数学', text: '人名-观点-事件的多维匹配，与管综分析推理「元素对应」完全一致。' }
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

  let activeKeyHandler = null;
  function setKeyHandler(fn) {
    if (activeKeyHandler) document.removeEventListener('keydown', activeKeyHandler);
    activeKeyHandler = fn;
    if (fn) document.addEventListener('keydown', fn);
  }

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
  function getTotalDoneCount() {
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
    return set.size;
  }
  function getSliceState() { return Object.assign({ seen: {}, remQueue: [], lastArch: null }, loadJSON(LS_SLICE, {})); }
  function saveSliceState(st) { saveJSON(LS_SLICE, st); }

  const loaders = {};
  function loadScriptOnce(key, src, readyCheck, cb) {
    if (readyCheck()) { if (cb) cb(); return; }
    if (!loaders[key]) {
      loaders[key] = new Promise(resolve => {
        const s = document.createElement('script');
        s.src = src; s.async = true;
        s.onload = () => resolve();
        s.onerror = () => resolve();
        document.head.append(s);
      });
    }
    if (cb) loaders[key].then(cb);
  }

  function ensureGloss(cb) { loadScriptOnce('gloss', 'e2/gloss-data.js?v=' + getVer(), () => !!window.E2GLOSS_DATA, cb); }
  function ensureDeep(cb) { loadScriptOnce('deep', 'patches/e2-deep-upgrade.js?v=' + getVer(), () => !!window.E2_DEEP_UPGRADE, cb); }
  function ensureMethods(cb) { loadScriptOnce('methods', 'patches/e2-method-guide.js?v=' + getVer(), () => !!window.E2_METHODS, cb); }
  function ensureWR2(cb) { loadScriptOnce('wr2', 'e2/writing-data.js?v=' + getVer(), () => !!window.WR2, cb); }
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
        <summary><b>完形锚点 · 秒杀</b><span>${p.type ? esc(p.type) + ' · ' : ''}锚点 → 秒杀</span></summary>
        <div class="e2s-plus-body">
          ${p.type ? `<div class="e2s-plus-row"><span class="e2s-plus-k">类型</span><div><i class="e2s-plus-tag">${esc(p.type)}</i></div></div>` : ''}
          <div class="e2s-plus-row"><span class="e2s-plus-k">锚点</span><div>${esc(p.cue)}</div></div>
          <div class="e2s-plus-row is-dec"><span class="e2s-plus-k">秒杀</span><div>${esc(p.tip)}</div></div>
        </div>
      </details>`;
    }
    return `<details class="e2s-plus" open>
      <summary><b>原文最小依据 · 决断</b><span>${esc(fmtLoc(p.loc || ''))} · 去噪 → 决断</span></summary>
      <div class="e2s-plus-body">
        <div class="e2s-plus-row"><span class="e2s-plus-k">依据</span><div class="e2s-plus-en">${(p.minBasis || []).map(x => esc(x)).join('<br>')}</div></div>
        ${p.ignoreNoise ? `<div class="e2s-plus-row is-noise"><span class="e2s-plus-k">去噪</span><div>${esc(p.ignoreNoise)}</div></div>` : ''}
        <div class="e2s-plus-row is-dec"><span class="e2s-plus-k">决断</span><div>${esc(p.decision)}</div></div>
      </div>
    </details>`;
  }
  function ensureYearData(y, cb) {
    loadScriptOnce('y' + y, `e2/d/${y}.js?v=${getVer()}`, () => !!(window.E2DATA && window.E2DATA[y]), () => cb((window.E2DATA && window.E2DATA[y]) || null));
  }

  function cleanBrand(s) {
    return String(s == null ? '' : s)
      .replace(/[（(]\s*(?:八哥|琦哥|胡凯|按八哥|斯大林)[^）)]*[）)]/g, '')
      .replace(/(?:八哥|琦哥|胡凯)(?:老师|smile|原文|体系|背诵句|原创)?/gi, '')
      .replace(/(?:斯大林劈腿\s*\(?\s*sdlpt\s*\)?|sdlpt)/gi, '')
      .trim();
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
    return String(htmlStr || '').replace(/(<[^>]+>)|([A-Za-z][A-Za-z'-]{1,})/g, (m, tag, word) => {
      if (tag) return tag;
      const isClause = markClauses && CLAUSE_WORDS.has(word.toLowerCase());
      return `<span class="e2s-word${isClause ? ' e2s-clause' : ''}" data-w="${esc(word)}">${esc(word)}</span>`;
    });
  }
  function renderParaHtml(pObj, revealed) {
    let txt = pObj.text || '';
    if (revealed && Array.isArray(pObj.hlSents) && pObj.hlSents.length) {
      const sents = txt.split(/(?<=[.?!]["”’)]?)\s+(?=[A-Z“"(<\[0-9])/);
      txt = sents.map((s, idx) => {
        const inner = wrapWords(esc(s), false);
        return pObj.hlSents.includes(idx + 1) ? `<span class="e2s-hl">${inner}</span>` : inner;
      }).join(' ');
    } else {
      txt = wrapWords(esc(txt), false);
    }
    return `<div class="e2s-para"><span class="e2s-pidx">P${pObj.idx + 1}</span>${txt}</div>`;
  }

  function closePop() { const o = document.getElementById('e2s-pop'); if (o) o.remove(); }
  function showWordPop(el, word, item) {
    closePop();
    const rect = el.getBoundingClientRect();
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
    const fromMe = !customHash && window.__e2Origin === '#/me';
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

  function pickNextSlice(pool, st) {
    if (!pool.length) return null;
    if (st.remQueue && st.remQueue.length) {
      const hit = pool.find(it => it.id === st.remQueue[0]) || window.E2_SLICES.items.find(it => it.id === st.remQueue[0]);
      if (hit) return hit;
    }
    const unseen = pool.filter(it => !st.seen[it.id]);
    const cands = unseen.length ? unseen : pool;
    const byArch = {};
    cands.forEach(it => { (byArch[it.arch] = byArch[it.arch] || []).push(it); });
    const keys = Object.keys(byArch).filter(k => k !== st.lastArch);
    const chosen = (keys.length ? keys : Object.keys(byArch))[Math.floor(Math.random() * (keys.length || Object.keys(byArch).length))];
    const bucket = byArch[chosen];
    return bucket[Math.floor(Math.random() * bucket.length)];
  }

  function renderSliceCard(app, item, ctx) {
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
      passageHtml = (item.paras || []).map(p => simplifyOn
        ? applyDimMarkup(renderParaHtml({ ...p, text: dimModifiers(p.text || '') }, revealed))
        : renderParaHtml(p, revealed)).join('');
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
    const remBanner = (st.remQueue && st.remQueue.length && ctx.mode === 'roam')
      ? `<div class="e2s-rem"><span>同源错题追击 · ${esc(item.arch)}（余 ${st.remQueue.length} 题）</span><button class="e2s-icon-btn" data-skip-rem>跳过</button></div>`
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
          <div class="e2s-deep-h" ${deepQ && deepQ.mainClause ? 'style="margin-top:14px"' : ''}>选项逐一排雷</div>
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
          ${ctx.recTag ? `<span class="e2s-rec-tag">${esc(ctx.recTag)}</span>` : ''}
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
          ${revealed ? `
            <button class="e2s-icon-btn ${isWrong ? 'is-active' : ''}" data-toggle-wrong>${ICON.star}<span>${isWrong ? '已在错题本' : (ctx.autoClearedWrong ? '已移出错题（点此保留）' : '记入错题')}</span></button>
            ${ctx.mode === 'year' ? `<button class="e2s-btn-sec" data-redo-one>重做本题</button>` : ''}
            <span class="e2s-kbd-hint"><span class="e2s-kbd">Enter</span> 下一题</span>
          ` : `
            <span class="e2s-kbd-hint">点词即查 · <span class="e2s-kbd">A</span>-<span class="e2s-kbd">D</span> 作答</span>
          `}
        </div>
        <button class="${revealed ? 'e2s-btn-pri' : 'e2s-btn-sec'}" data-next-slice>${revealed ? esc(ctx.nextLabel || '下一题 →') : '跳过 →'}</button>
      </div>

      ${revealed ? (() => {
        const hasPlus = !!plusOf(item);
        const oldGridHtml = `<div class="e2s-ex-grid">
            ${sigPair ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">信号</span>题干 <b>${esc(sigPair.stem)}</b> → 原文 <b>${esc(sigPair.loc)}</b></div>` : ''}
            ${optPrinciple ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">比对</span>${esc(optPrinciple)}</div>` : ''}
            ${deepQ && deepQ.logic ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">精析</span>${esc(deepQ.logic)}</div>` : `
              ${item.key ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">关键</span>${esc(item.key)}</div>` : ''}
              ${item.dwhy ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">解析</span>${esc(item.dwhy)}</div>` : ''}
            `}
          </div>`;
        const bodyDetail = hasPlus
          ? `${plusHtml(item)}
             <details class="e2s-old-fold"><summary><b>主干拆解与逐项排雷</b><span>展开核对干扰项</span></summary><div class="e2s-old-fold-in">${oldGridHtml}${deepExplainHtml}</div></details>`
          : `${oldGridHtml}${deepExplainHtml}`;
        return `<section class="e2s-explain">
          <div class="e2s-verdict">
            <span class="e2s-verdict-tag ${isCorrect ? 'is-ok' : 'is-bad'}">
              ${isCorrect ? (ctx.autoClearedWrong ? '回答正确 · 已移出错题本' : '回答正确') : `错选 ${picked} · 正解 ${item.ans}`}
            </span>
            <span class="e2s-tag">${esc(fmtLoc(item.loc || ''))}</span>
          </div>
          ${bodyDetail}
          ${ARCH_ACTION[item.arch] ? `<div class="e2s-takeaway"><b>本题拿分动作</b>${esc(ARCH_ACTION[item.arch])}</div>` : ''}
          ${bridge ? `<div class="know-bridge" style="margin-top:14px"><div class="kb-tag">${esc(bridge.tag)}</div><div class="kb-body">${esc(bridge.text)}</div></div>` : ''}
        </section>`;
      })() : ''}
    `;

    app.innerHTML = `
      <div class="e2s-wrap">
        ${ctx.headerHtml}
        ${ctx.subBarHtml || ''}
        ${ctx.filterHtml || ''}
        ${remBanner}
        <article class="e2s-sheet">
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
      ensureYearData(item.y, dy => {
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
      if (cur.remQueue && cur.remQueue[0] === item.id) cur.remQueue.shift();
      ctx.autoClearedWrong = false;
      if (k !== item.ans) {
        setWrongFlag(item.id, true);
        if (ctx.mode === 'roam') {
          const allItems = window.E2_SLICES.items || [];
          const homo = allItems.filter(x => x.id !== item.id && x.arch === item.arch && !cur.seen[x.id]);
          const fb = homo.length ? homo : allItems.filter(x => x.id !== item.id && x.arch === item.arch);
          const picks = fb.sort(() => Math.random() - 0.5).slice(0, 2).map(x => x.id);
          const set = new Set(cur.remQueue || []);
          picks.forEach(pid => { if (!set.has(pid)) cur.remQueue.push(pid); });
          toastMsg(`已记入错题，排队 ${picks.length} 道同源追击`);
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
      if (ctx.onAnswered) ctx.onAnswered(k === item.ans);
      renderSliceCard(app, item, ctx);
      if (!window.AV_E2_PLUS) ensurePlus(() => { if (document.contains(app)) renderSliceCard(app, item, ctx); });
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
    const nextBtn = app.querySelector('[data-next-slice]');
    if (nextBtn) nextBtn.onclick = () => ctx.onNext();

    setKeyHandler(e => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toUpperCase();
      if (key === 'ESCAPE') { closePop(); return; }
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
  function renderRoam(app, secParam, archParam) {
    ensureDeep(() => {
      const data = window.E2_SLICES;
      const st = getSliceState();
      const sec = ['reading', 'cloze', 'partb'].includes(secParam) ? secParam : 'all';
      const arch = archParam || 'all';

      let pool = data.items;
      if (sec !== 'all') pool = pool.filter(it => it.sec === sec);
      if (arch !== 'all') pool = pool.filter(it => it.arch === arch);
      if (!pool.length) pool = data.items;

      const doneCount = getTotalDoneCount();
      const title = sec === 'all' ? '随机刷题' : (SEC_CN[sec] || '随机刷题');

      const showPicked = (item, recTag) => {
        if (!item) return;
        lastRoamId = item.id;
        renderSliceCard(app, item, {
          mode: 'roam',
          recTag: recTag || '',
          headerHtml: renderHeader(title, `${doneCount}/${data.meta.total}`),
          subBarHtml: renderDrillSubBar(sec),
          nextLabel: '下一题 →',
          onNext: () => renderRoam(app, sec, arch)
        });
      };

      if (window.AV_MAC_REC && typeof window.AV_MAC_REC.pickNext === 'function' && (!st.remQueue || !st.remQueue.length)) {
        const recPool = pool.map(it => ({
          id: it.id,
          topic: `${it.sec}:${it.arch}`,
          lv: it.sec === 'reading' ? 2.4 : 2.0,
          w: it.sec === 'reading' ? 2.5 : 1.2
        }));
        window.AV_MAC_REC.pickNext({ subj: 'e2', excludeId: lastRoamId, pool: recPool }).then(res => {
          const hit = res && res.id && pool.find(it => it.id === res.id);
          if (hit) showPicked(hit, res.reasonTag || '');
          else showPicked(pickNextSlice(pool, st), '');
        });
      } else {
        showPicked(pickNextSlice(pool, st), st.remQueue && st.remQueue.length ? '错题追击' : '');
      }
    });
  }

  function renderYear(app, yearNum, qIndex) {
    ensureDeep(() => {
      const data = window.E2_SLICES;
      const y = Math.min(2025, Math.max(2010, parseInt(yearNum, 10) || 2025));
      try { localStorage.setItem('e2.lastYear', String(y)); } catch {}
      const pool = data.items.filter(it => it.y === y);
      const idx = Math.max(0, Math.min(pool.length - 1, parseInt(qIndex, 10) || 0));
      const item = pool[idx];
      const myans = getMyAns()[y] || {};
      const years = [];
      for (let yr = 2025; yr >= 2010; yr--) years.push(yr);

      const filterHtml = `
        <details class="e2s-drawer">
          <summary>${ICON.filter}<span>第 ${item.n} 题 · 切换题号 / 年份</span></summary>
          <div class="e2s-drawer-body">
            <div class="e2s-rail">${years.map(yr => `<button class="e2s-pill ${yr === y ? 'is-on' : ''}" data-yr="${yr}">${yr}</button>`).join('')}</div>
            <div class="e2s-rail-wrap">${pool.map((q, i) => `<button class="e2s-pill ${i === idx ? 'is-on' : ''}${myans[q.n] ? ' is-done' : ''}" data-qi="${i}">${q.n}</button>`).join('')}</div>
            <div style="display:flex;justify-content:flex-end"><button class="e2s-icon-btn" data-reset-year>重置 ${y} 年作答记录</button></div>
          </div>
        </details>
      `;

      renderSliceCard(app, item, {
        mode: 'year',
        headerHtml: renderHeader(`${y} 年真题`, `${idx + 1}/${pool.length}`),
        filterHtml,
        nextLabel: idx + 1 < pool.length ? '下一题 →' : '回到第 1 题',
        onNext: () => renderYear(app, y, (idx + 1) % pool.length),
        onAfterRender: root => {
          root.querySelectorAll('[data-yr]').forEach(b => { b.onclick = () => { navE2(`#/e2/year/${b.getAttribute('data-yr')}`); }; });
          root.querySelectorAll('[data-qi]').forEach(b => { b.onclick = () => renderYear(app, y, parseInt(b.getAttribute('data-qi'), 10)); });
          const resetBtn = root.querySelector('[data-reset-year]');
          if (resetBtn) resetBtn.onclick = () => { clearMyAnsYear(y); toastMsg(`已清空 ${y} 年已选记录`); renderYear(app, y, idx); };
        }
      });
    });
  }

  function renderTrans(app, idxParam, slashOn) {
    setKeyHandler(null);
    const list = window.E2_SLICES.trans || [];
    const idx = Math.max(0, Math.min(list.length - 1, parseInt(idxParam, 10) || 0));
    const item = list[idx];
    const saved = loadJSON(LS_TRANS, {});
    const useSlash = slashOn !== false;
    const hasPassive = /\b(?:is|are|was|were|be|been|being)\s+[a-z]+(?:ed|en|wn|ht|pt|lt)\b/i.test(item.text || '');
    const sentHtml = useSlash ? insertClauseSlashes(wrapWords(esc(item.text), true)) : wrapWords(esc(item.text), true);

    app.innerHTML = `
      <div class="e2s-wrap">
        ${renderHeader('长难句精翻', `${idx + 1}/${list.length}`)}
        <article class="e2s-sheet">
          <div class="e2s-meta">
            <div class="e2s-meta-l">
              <span class="e2s-tag">${item.y} · 翻译 P${item.pIdx} S${item.sIdx}</span>
              <span class="e2s-arch">${useSlash ? '已按意群断句' : '原句模式'}</span>
            </div>
            <div class="e2s-meta-r">
              <button class="e2s-icon-btn ${useSlash ? 'is-active' : ''}" data-toggle-slash><span>${useSlash ? '隐藏 /' : '断句 /'}</span></button>
              ${canSpeak() ? `<button class="e2s-icon-btn" data-say-trans>${ICON.audio}<span>朗读</span></button>` : ''}
              <button class="e2s-icon-btn" data-rand-trans>${ICON.shuffle}<span>随机</span></button>
            </div>
          </div>
          <div class="e2s-passage">${sentHtml}</div>
          ${hasPassive ? `<div class="e2s-takeaway" style="margin:0 0 14px"><b>本句触发 · 被动语态</b>优先用「加主语（人们/我们） / 换 by 后主语 / 得·遭·受」顺译。</div>` : ''}
          <textarea class="e2s-ta" id="e2s-trans-input" placeholder="按斜杠意群顺译，输入中文译文（自动保存）…">${esc(saved[item.id] || '')}</textarea>
          <div class="e2s-actbar" style="margin-top:0;margin-bottom:14px">
            <button class="e2s-btn-sec" data-show-ref>对照参考译文</button>
            <button class="e2s-btn-pri" data-next-trans>下一句 →</button>
          </div>
          <div id="e2s-trans-ref"></div>
        </article>
      </div>
    `;

    bindHomeLink(app);
    const sayBtn = app.querySelector('[data-say-trans]');
    if (sayBtn) sayBtn.onclick = () => speakText(item.text);
    const slashBtn = app.querySelector('[data-toggle-slash]');
    if (slashBtn) slashBtn.onclick = () => renderTrans(app, idx, !useSlash);
    app.querySelectorAll('.e2s-word').forEach(el => {
      el.onclick = e => { e.stopPropagation(); showWordPop(el, el.getAttribute('data-w'), { sec: 'translation', y: item.y, n: item.pIdx, label: `${item.y} 翻译P${item.pIdx}` }); };
    });
    const ta = app.querySelector('#e2s-trans-input');
    ta.oninput = () => { const c = loadJSON(LS_TRANS, {}); c[item.id] = ta.value; saveJSON(LS_TRANS, c); };
    app.querySelector('[data-rand-trans]').onclick = () => renderTrans(app, Math.floor(Math.random() * list.length), useSlash);
    app.querySelector('[data-next-trans]').onclick = () => renderTrans(app, (idx + 1) % list.length, useSlash);
    app.querySelector('[data-show-ref]').onclick = () => {
      const box = app.querySelector('#e2s-trans-ref');
      box.innerHTML = '<div class="e2s-full">加载参考译文中…</div>';
      ensureYearData(item.y, dy => {
        const u = dy && (dy.units || []).find(x => x.sec === 'translation');
        const refPara = u && u.ref && u.ref[item.pIdx - 1];
        const tip = u && u.note ? u.note : '';
        box.innerHTML = `<div class="e2s-full" style="font-family:var(--sans);color:var(--ink)">
          <div><b>段落参考译文：</b>${esc(refPara || '暂无整段参考译文，可点击句子中的生词逐词查义后自行顺句')}</div>
          ${tip ? `<div style="margin-top:8px;color:var(--soft)"><b>译点提示：</b>${esc(tip)}</div>` : ''}
        </div>`;
      });
    };
  }

  function renderNoteSubBar(active) {
    const tabs = [
      { k: 'vocab', label: '生词闪卡', hash: '#/e2/vocab' },
      { k: 'wrong', label: '错题本', hash: '#/e2/wrong' },
      { k: 'method', label: '方法速查', hash: '#/e2/method/reading' }
    ];
    return `<div class="e2s-subbar">${tabs.map(t => `<a class="e2s-pill ${active === t.k ? 'is-on' : ''}" href="${t.hash}">${t.label}</a>`).join('')}</div>`;
  }

  function renderVocab(app, query, mode, cardIdx, flipped) {
    setKeyHandler(null);
    const vocab = getVocab();
    const viewMode = mode || 'list';
    const q = String(query || '').trim().toLowerCase();
    const filtered = q ? vocab.filter(v => (v.word + ' ' + v.gloss).toLowerCase().includes(q)) : vocab;

    let bodyHtml = '';
    if (!vocab.length) {
      bodyHtml = '<div class="e2s-sheet" style="text-align:center;color:var(--soft);padding:36px 20px">生词本暂无记录。做题时点击任意英文单词即可一键收录。</div>';
    } else if (viewMode === 'flash') {
      const idx = Math.max(0, Math.min(vocab.length - 1, cardIdx || 0));
      const v = vocab[idx];
      bodyHtml = `
        <article class="e2s-sheet e2s-flash">
          <div style="font-size:12px;color:var(--mute);margin-bottom:14px">${idx + 1} / ${vocab.length} · ${esc(v.source && v.source.label || '生词闪卡')}</div>
          <div class="e2s-flash-word">${esc(v.word)}</div>
          ${canSpeak() ? `<div style="margin-bottom:14px"><button class="e2s-icon-btn" data-flash-say>${ICON.audio}<span>发音</span></button></div>` : ''}
          ${v.sentence ? `<div class="e2s-flash-sent">${esc(v.sentence)}</div>` : ''}
          ${flipped ? `
            <div class="e2s-flash-ans">${esc(v.gloss || '暂无释义')}</div>
            <div style="display:flex;justify-content:center;gap:10px">
              <button class="e2s-btn-sec" data-flash-next>再记一次</button>
              <button class="e2s-btn-pri" data-flash-next>已掌握 →</button>
            </div>
          ` : `<button class="e2s-btn-pri" data-flash-flip>显示释义</button>`}
        </article>
      `;
    } else {
      bodyHtml = `
        <input class="e2s-search" id="e2s-v-search" placeholder="搜索生词或中文释义…" value="${esc(query || '')}" />
        <div class="e2s-sheet" style="padding:6px 18px">
          ${filtered.length ? filtered.map((v, i) => `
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
          `).join('') : '<div style="padding:20px 0;color:var(--soft);text-align:center">未匹配到相关生词</div>'}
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
    if (viewMode === 'flash' && vocab.length) {
      const idx = Math.max(0, Math.min(vocab.length - 1, cardIdx || 0));
      const say = app.querySelector('[data-flash-say]'); if (say) say.onclick = () => speakText(vocab[idx].word);
      const flip = app.querySelector('[data-flash-flip]'); if (flip) flip.onclick = () => renderVocab(app, query, 'flash', idx, true);
      app.querySelectorAll('[data-flash-next]').forEach(b => { b.onclick = () => renderVocab(app, query, 'flash', (idx + 1) % vocab.length, false); });
    } else {
      const inp = app.querySelector('#e2s-v-search'); if (inp) inp.oninput = () => renderVocab(app, inp.value, 'list');
      app.querySelectorAll('[data-say-w]').forEach(b => { b.onclick = () => speakText(b.getAttribute('data-say-w')); });
      app.querySelectorAll('[data-del-v]').forEach(b => {
        b.onclick = () => { saveJSON(LS_VOCAB, getVocab().filter((v, idx) => String(v.id || idx) !== b.getAttribute('data-del-v'))); renderVocab(app, inp ? inp.value : '', 'list'); };
      });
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
            <a class="e2s-btn-pri" href="#/e2/roam" style="text-decoration:none">去随机刷题 →</a>
          </div>
        `}
      </div>
    `;
    bindHomeLink(app);
    app.querySelectorAll('[data-wsec]').forEach(b => {
      b.onclick = () => renderWrong(app, b.getAttribute('data-wsec'));
    });
    const startBtn = app.querySelector('[data-wrong-start]');
    if (startBtn && filtered.length) {
      startBtn.onclick = () => navE2(`#/e2/wrong/drill/${encodeURIComponent(filtered[0].id)}`);
    }
    app.querySelectorAll('[data-redo-id]').forEach(b => {
      b.onclick = () => navE2(`#/e2/wrong/drill/${encodeURIComponent(b.getAttribute('data-redo-id'))}`);
    });
    app.querySelectorAll('[data-drop-id]').forEach(b => {
      b.onclick = () => {
        setWrongFlag(b.getAttribute('data-drop-id'), false);
        toastMsg('已移出错题本');
        renderWrong(app, sec);
      };
    });
  }

  function renderWrongDrill(app, startId) {
    ensureDeep(() => {
      const items = window.E2_SLICES.items || [];
      const byId = {};
      items.forEach(it => { byId[it.id] = it; });

      const getOrderedWrongIds = () => {
        const wMap = getWrongMap();
        return Object.keys(wMap)
          .filter(id => !!byId[id])
          .sort((a, b) => (wMap[b] || 0) - (wMap[a] || 0));
      };

      const initialList = getOrderedWrongIds();
      let targetId = startId && byId[startId] ? startId : (initialList[0] || '');
      if (!targetId) {
        toastMsg('错题本已清空');
        navE2('#/e2/wrong');
        return;
      }

      const visitedInSession = new Set();
      const showItem = id => {
        const item = byId[id];
        if (!item) { navE2('#/e2/wrong'); return; }
        visitedInSession.add(id);
        const remIds = getOrderedWrongIds();
        const remCount = remIds.length;
        const nextCandidate = remIds.find(x => x !== id && !visitedInSession.has(x)) || remIds.find(x => x !== id) || '';

        renderSliceCard(app, item, {
          mode: 'wrong',
          headerHtml: renderHeader('错题重做', `剩余 ${remCount} 题`, { backHash: '#/e2/wrong', backLabel: '错题本' }),
          nextLabel: nextCandidate ? '下一错题 →' : '完成 · 回错题本',
          onNext: () => {
            const freshRem = getOrderedWrongIds();
            if (!freshRem.length) {
              toastMsg('错题本已全部清空');
              navE2('#/e2/wrong');
              return;
            }
            const nextId = freshRem.find(x => x !== id && !visitedInSession.has(x)) || freshRem.find(x => x !== id);
            if (!nextId) {
              visitedInSession.clear();
              toastMsg(`本轮完成，还剩 ${freshRem.length} 道错题`);
              navE2('#/e2/wrong');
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
    setKeyHandler(null);
    app.innerHTML = `<div class="e2s-wrap">${renderHeader('方法速查', '全科')}<div class="e2s-sheet">加载中…</div></div>`;
    bindHomeLink(app);
    ensureMethods(() => ensurePlus(() => {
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
          <div class="e2g-sec-h" style="margin-top:0"><span>考场去噪与干扰项 DNA</span><span class="e2s-tag">2016–2025 实证</span></div>
          ${sp && sp.timeBudget ? `<div class="e2s-ex-row" style="margin-bottom:8px"><span class="e2s-ex-lbl">配速</span>${esc(sp.timeBudget.reading || '')}</div>` : ''}
          ${sp && sp.highVocabDiscipline ? `<div class="e2g-card" style="margin-bottom:8px">${sp.highVocabDiscipline.map(d => `<div class="e2s-ex-row">• ${esc(d)}</div>`).join('')}</div>` : ''}
          ${dna && dna.noiseWhitelist && dna.noiseWhitelist.length ? `<div class="e2g-card" style="margin-bottom:8px"><div class="e2g-card-title" style="margin-bottom:4px">同段直接跳读的噪声白名单</div>${dna.noiseWhitelist.map(n => `<div class="e2s-ex-row" style="color:var(--soft)">✕ ${esc(n)}</div>`).join('')}</div>` : ''}
          ${dna && dna.readingTrapDNA && dna.readingTrapDNA.length ? `<div class="e2g-card">${dna.readingTrapDNA.map(t => `<div class="e2s-ex-row" style="margin-bottom:4px"><span class="e2s-ex-lbl">陷阱</span>${esc(t.pattern)}</div>`).join('')}</div>` : ''}
        </div>` : '';
        content = `${dnaHtml}<p class="e2g-intro">${esc(r.intro)}</p>
          <div class="e2g-steps">${r.steps.map(s => `<div class="e2g-step"><div class="e2g-step-k">${esc(s.k)}</div><div class="e2g-step-t">${esc(s.title)}</div><div class="e2g-step-d">${esc(s.desc)}</div></div>`).join('')}</div>
          <div class="e2g-sec-h"><span>六大题型实战打法</span><a class="e2s-icon-btn" href="#/e2/roam/reading">刷阅读 →</a></div>
          ${r.types.map(t => `<div class="e2g-card"><div class="e2g-card-hd"><span class="e2g-card-title">${esc(t.name)}</span></div><div class="e2s-ex-row"><span class="e2s-ex-lbl">识别</span>${esc(t.signal)}</div><div class="e2s-ex-row" style="margin-top:4px"><span class="e2s-ex-lbl">打法</span>${esc(t.method)}</div></div>`).join('')}`;
      } else if (tab === 'small3') {
        const s3 = m.small3;
        const clozeDnaHtml = dna ? `<div class="e2s-dna-box">
          <div class="e2g-sec-h" style="margin-top:0"><span>完形 200 题锚点分布 & 四字母铁律</span><span class="e2s-tag">2016–2025</span></div>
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

  function detectSmallLetterType(dirText) {
    const clf = window.E2_DEEP_UPGRADE && window.E2_DEEP_UPGRADE.writing && window.E2_DEEP_UPGRADE.writing.partAClassifier;
    if (!clf || !dirText) return '';
    const low = String(dirText).toLowerCase();
    for (const [label, kws] of Object.entries(clf)) {
      if (kws.some(kw => low.includes(kw.toLowerCase()))) return label;
    }
    return '';
  }

  function renderToolkitHtml(wrUp, isBig) {
    const tk = (wrUp && wrUp.toolkit) || {};
    if (!tk.xyzReasons && !tk.merits3) return '';
    if (isBig) {
      return `
        <details class="e2w-acc" style="margin-bottom:12px">
          <summary><span>高分万能素材箱（原因库 · 主题词 · 收尾句）</span><span class="e2s-tag">展开 ▾</span></summary>
          <div class="e2w-acc-body">
            ${wrUp.topicFormulas && wrUp.topicFormulas.length ? `
              <h3>主题词公式速查</h3>
              <div class="e2g-kv">${wrUp.topicFormulas.map(f => `<div class="e2g-kv-item"><b>${esc(f)}</b></div>`).join('')}</div>
              ${wrUp.fallbackTopics ? `<div class="wnote" style="margin-top:8px"><b>保底通用词：</b>${esc(wrUp.fallbackTopics.join(' / '))}</div>` : ''}
            ` : ''}
            ${tk.xyzReasons && tk.xyzReasons.length ? `
              <h3>万能原因短语库（第二段可直接拼装）</h3>
              <div class="e2g-kv">${tk.xyzReasons.map(r => `<div class="e2g-kv-item"><b>${esc(r.zh)}</b><span>${esc(r.en)}</span></div>`).join('')}</div>
            ` : ''}
            ${tk.socialVocab && Object.keys(tk.socialVocab).length ? `
              <h3>高频社会热点词</h3>
              <div class="e2g-kv">${Object.entries(tk.socialVocab).map(([zh, en]) => `<div class="e2g-kv-item"><b>${esc(zh)}</b><span>${esc(en)}</span></div>`).join('')}</div>
            ` : ''}
            <h3>第三段高分收尾句</h3>
            <ul class="wsent">
              ${tk.harvardPersonal ? `<li><span class="en">${esc(tk.harvardPersonal)}</span><span class="zh">个人 / 校园 / 居民类图表收尾</span></li>` : ''}
              ${tk.harvardNational ? `<li><span class="en">${esc(tk.harvardNational)}</span><span class="zh">宏观 / 国家 / 产业类图表收尾</span></li>` : ''}
              ${tk.predictionAlt ? `<li><span class="en">${esc(tk.predictionAlt)}</span><span class="zh">通用趋势预测收尾</span></li>` : ''}
            </ul>
          </div>
        </details>
      `;
    }
    return `
      <details class="e2w-acc" style="margin-bottom:12px">
        <summary><span>小作文万能功能段（推荐三句 · 道歉三步 · 纪要格式）</span><span class="e2s-tag">展开 ▾</span></summary>
        <div class="e2w-acc-body">
          ${tk.merits3 && tk.merits3.length ? `<h3>推荐 / 事物优点三句</h3><ul class="wsent">${tk.merits3.map(s => `<li><span class="en">${esc(s)}</span></li>`).join('')}</ul>` : ''}
          ${tk.apology3 && tk.apology3.length ? `<h3>道歉信三步模板</h3><ul class="wsent">${tk.apology3.map(s => `<li><span class="en">${esc(s)}</span></li>`).join('')}</ul>` : ''}
          ${tk.minutesFields && tk.minutesFields.length ? `
            <h3>会议纪要（Minutes）顶格格式</h3>
            <div class="wnote">${esc(tk.minutesRule || '')}</div>
            <ul class="wsent">${tk.minutesFields.map(s => `<li><span class="en">${esc(s)}</span></li>`).join('')}</ul>
          ` : ''}
        </div>
      </details>
    `;
  }

  function renderWriting(app, tabParam, subIdx, practiceSrc) {
    setKeyHandler(null);
    app.innerHTML = `<div class="e2s-wrap">${renderHeader('英语二作文', '25 分')}<div class="e2s-sheet">加载作文体系…</div></div>`;
    bindHomeLink(app);
    ensureDeep(() => ensureWR2(() => ensurePlus(() => {
      const W = window.WR2;
      if (!W) { app.querySelector('.e2s-sheet').textContent = '作文数据加载失败'; return; }
      const P = (window.AV_E2_PLUS && window.AV_E2_PLUS.writing) || null;
      const tab = tabParam === 'chunks' ? 'chunks'
        : (tabParam === 'tpl' || tabParam === 'core' || tabParam === 'samples') ? 'tpl'
        : (tabParam === 'drill' ? 'drill' : 'practice');
      const wrUp = (window.E2_DEEP_UPGRADE && window.E2_DEEP_UPGRADE.writing) || {};
      const realExams = Array.isArray(wrUp.realExams) ? wrUp.realExams : [];
      const subTabs = [
        ...(P ? [{ id: 'chunks', label: '18 块速配' }] : []),
        { id: 'practice', label: '真题练笔' },
        { id: 'tpl', label: '模板句库' },
        { id: 'drill', label: `句式默写 (${W.drill.length})` }
      ];

      let body = '';
      let activeDraftId = '';
      let pSrc = practiceSrc || (realExams.length ? 'real' : 'pred');
      if (tab === 'chunks' && P) {
        const router = (P.meta && P.meta.router) || {};
        const topHits = (P.meta && P.meta.topHitChunks) || [];
        const byGrp = {};
        (P.chunks || []).forEach(c => { (byGrp[c.group || '核心词块'] = byGrp[c.group || '核心词块'] || []).push(c); });
        const byYearKeys = Object.keys(P.byYear || {}).sort((a, b) => Number(b) - Number(a));
        const negDemos = P.negativeMockDemos || {};
        body = `<article class="e2s-sheet">
          <div class="e2g-sec-h" style="margin-top:0"><span>考场三路路由（45 分钟 25 分）</span><span class="e2s-tag">18 词块通杀 16 年</span></div>
          <div class="e2g-card" style="margin-bottom:12px">
            ${router.partA_letter ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">小作文</span>${esc(router.partA_letter)}</div>` : ''}
            ${router.partB_positiveChart ? `<div class="e2s-ex-row" style="margin-top:6px"><span class="e2s-ex-lbl">正面图</span>${esc(router.partB_positiveChart)}</div>` : ''}
            ${router.partB_negativeWarningChart ? `<div class="e2s-ex-row" style="margin-top:6px"><span class="e2s-ex-lbl">负面图</span>${esc(router.partB_negativeWarningChart)}</div>` : ''}
          </div>
          ${topHits.length ? `<div class="e2g-tags" style="margin-bottom:12px">${topHits.map(h => `<span class="e2g-tag-ok">${esc(h.id)} · 命中 ${h.hits} 次</span>`).join('')}</div>` : ''}
          ${Object.entries(byGrp).map(([g, list]) => `<div class="e2g-sec-h"><span>${esc(g)}</span><span class="e2s-tag">${list.length} 块</span></div>
            <div class="e2s-chunk-grid">${list.map(c => `<div class="e2s-chunk-card">
              <div class="e2s-chunk-top"><span class="e2s-tag">${esc(c.id)}</span><span class="e2s-stat">${c.freq || (c.hits || []).length} 年命中</span></div>
              <div class="e2s-chunk-en">${esc(c.en)}</div>
              <div class="e2s-chunk-zh">${esc(c.zh)}</div>
              <div class="e2s-chunk-when">${esc(c.when || '')}</div>
            </div>`).join('')}</div>`).join('')}
          ${Object.keys(negDemos).length ? `<details class="e2w-acc" style="margin-top:14px"><summary><span>负面警示图表防哑火演示（D1–D3）</span><span class="e2s-tag">展开 ▾</span></summary><div class="e2w-acc-body">
            ${Object.entries(negDemos).map(([k, v]) => `<div class="e2g-card" style="margin-bottom:8px"><div class="e2g-card-title">${esc(k)}</div><div class="e2s-ex-row" style="margin-top:4px;color:var(--soft)">${esc(typeof v === 'string' ? v : JSON.stringify(v))}</div></div>`).join('')}
          </div></details>` : ''}
          ${byYearKeys.length ? `<details class="e2w-acc" style="margin-top:10px"><summary><span>2010–2025 全真题 32 题配块反查</span><span class="e2s-tag">展开 ▾</span></summary><div class="e2w-acc-body">
            <div class="e2g-kv">${byYearKeys.map(yr => {
              const row = P.byYear[yr] || {};
              const fmt = x => {
                const arr = Array.isArray(x) ? x : (x && Array.isArray(x.pick) ? x.pick : (x && Array.isArray(x.chunks) ? x.chunks : []));
                return arr.join('+') + (x && x.topic ? ' · ' + x.topic : '');
              };
              return `<div class="e2g-kv-item"><b>${esc(yr)}</b><span>47: ${esc(fmt(row['47'] || row.partA))} ｜ 48: ${esc(fmt(row['48'] || row.partB))}</span></div>`;
            }).join('')}</div>
          </div></details>` : ''}
        </article>`;
      } else if (tab === 'tpl') {
        const allT = [...W.big.map(x => ({ ...x, grp: '大作文 15分' })), ...W.small.map(x => ({ ...x, grp: '小作文 10分' }))];
        const sampleEntries = Object.entries(W.samples || {});
        body = `
          <div class="e2g-sec-h" style="margin-top:4px"><span>大小作文实战模板</span></div>
          ${allT.map((c, i) => `<details class="e2w-acc" ${i === 0 ? 'open' : ''}><summary><span>${esc(c.grp)} · ${esc(cleanBrand(c.title))}</span><span class="e2s-tag">${esc(cleanBrand(c.tag))}</span></summary><div class="e2w-acc-body">${cleanBrand(c.html)}</div></details>`).join('')}
          <div class="e2g-sec-h"><span>核心万能句库 (${W.core.length})</span></div>
          ${W.core.map(c => `<details class="e2w-acc"><summary><span>${esc(c.no)} · ${esc(cleanBrand(c.title))}</span><span class="e2s-tag">${esc(cleanBrand(c.tag))}</span></summary><div class="e2w-acc-body">${cleanBrand(c.html)}</div></details>`).join('')}
          <details class="e2w-acc" style="margin-top:14px">
            <summary><span>全部参考范文速查 (${sampleEntries.length} 篇)</span><span class="e2s-tag">展开 ▾</span></summary>
            <div class="e2w-acc-body">
              ${sampleEntries.map(([k, s]) => `<details class="e2w-acc"><summary><span>${k.startsWith('l-') ? '小作文' : '大作文'} · ${esc(cleanBrand(s.title))}</span><span class="e2s-tag">展开 ▾</span></summary><div class="e2w-acc-body">${canSpeak() ? `<button class="e2s-icon-btn" style="margin-bottom:8px" data-say-sample="${esc(k)}">${ICON.audio}<span>朗读范文</span></button>` : ''}<div class="e2w-sample-en">${esc(s.en)}</div>${s.zh ? `<div style="font-size:13.5px;color:var(--soft);line-height:1.7">${esc(s.zh)}</div>` : ''}</div></details>`).join('')}
            </div>
          </details>
        `;
      } else if (tab === 'drill') {
        const idx = Math.max(0, Math.min(W.drill.length - 1, parseInt(subIdx, 10) || 0));
        const d = W.drill[idx];
        body = `<article class="e2s-sheet">
          <div class="e2s-meta">
            <div class="e2s-meta-l"><span class="e2s-tag">默写 ${idx + 1}/${W.drill.length}</span><span class="e2s-arch">${esc(cleanBrand(d.zh))}</span></div>
            ${canSpeak() ? `<button class="e2s-icon-btn" data-say-drill>${ICON.audio}<span>朗读</span></button>` : ''}
          </div>
          <div class="e2s-passage">${esc(d.s).replace('___', '<span class="e2s-blank" id="e2w-d-slot">___</span>')}</div>
          <input class="e2w-drill-in" id="e2w-d-in" placeholder="输入空缺英文词或短语，按 Enter 检查…" autocomplete="off" spellcheck="false" />
          <div class="e2s-actbar" style="margin-top:0;margin-bottom:10px">
            <div class="e2s-act-l">
              <button class="e2s-btn-sec" data-drill-show>看答案</button>
              <button class="e2s-btn-sec" data-drill-prev>← 上句</button>
            </div>
            <button class="e2s-btn-pri" data-drill-next>下一句 →</button>
          </div>
          <div id="e2w-d-res" style="font-size:13.5px;min-height:22px"></div>
        </article>`;
      } else {
        const drafts = loadJSON('e2.wr2.drafts', {});
        const srcSwitch = `
          <div style="display:flex;gap:8px;margin-bottom:10px">
            ${realExams.length ? `<button class="e2s-pill ${pSrc === 'real' ? 'is-on' : ''}" data-psrc="real">历年真题 (${realExams.length}题·含图表)</button>` : ''}
            <button class="e2s-pill ${pSrc === 'pred' ? 'is-on' : ''}" data-psrc="pred">考前预测 (${W.preds.length}题)</button>
          </div>
        `;
        if (pSrc === 'real' && realExams.length) {
          const idx = Math.max(0, Math.min(realExams.length - 1, parseInt(subIdx, 10) || 0));
          const ex = realExams[idx];
          activeDraftId = ex.id;
          const draftTxt = drafts[ex.id] || '';
          const wc = draftTxt.trim() ? draftTxt.trim().split(/\s+/).length : 0;
          const isBig = ex.kind === 'big';
          const autoSmallType = !isBig ? detectSmallLetterType(ex.dir) : '';
          const sample = ex.sampleKey && W.samples[ex.sampleKey];
          const figsHtml = (ex.figs || []).map(src => `<img class="e2w-fig" src="${esc(src)}" loading="lazy" alt="${esc(ex.label)}" />`).join('');
          body = `
            ${srcSwitch}
            <div class="e2s-rail" style="margin-bottom:12px">
              ${realExams.map((r, i) => `<button class="e2s-pill ${i === idx ? 'is-on' : ''}" data-p-idx="${i}">${r.y} ${r.kind === 'big' ? '大作文' : '小作文'}</button>`).join('')}
            </div>
            <article class="e2s-sheet">
              <div class="e2s-meta">
                <div class="e2s-meta-l">
                  <span class="e2s-tag">${isBig ? '大作文 15分' : '小作文 10分'} · ${ex.y} 真题 #${ex.n}</span>
                  <span class="e2s-arch">${esc(autoSmallType ? `自动识别：${autoSmallType}（建议 ${wrUp.partATarget || '110-130'} 词）` : cleanBrand(ex.label))}</span>
                </div>
                <span class="e2s-stat" id="e2w-wc">${wc} 词</span>
              </div>
              <div class="e2w-split">
                <div class="e2w-split-l">
                  <div class="e2s-passage" style="font-family:var(--sans);font-size:14.5px;line-height:1.7">
                    <div style="font-family:Georgia,serif;color:var(--ink);white-space:pre-line">${esc(ex.dir || '')}</div>
                    ${figsHtml}
                  </div>
                  ${renderToolkitHtml(wrUp, isBig)}
                </div>
                <div class="e2w-split-r">
                  ${(() => {
                    const yrRec = P && P.byYear && P.byYear[String(ex.y)];
                    const slot = yrRec && (yrRec[String(ex.n)] || yrRec[isBig ? '48' : '47'] || yrRec[isBig ? 'partB' : 'partA']);
                    const cids = Array.isArray(slot) ? slot : (slot && Array.isArray(slot.pick) ? slot.pick : (slot && Array.isArray(slot.chunks) ? slot.chunks : []));
                    if (!cids.length) return '';
                    const lookup = Object.fromEntries((P.chunks || []).map(c => [c.id, c]));
                    return `<div class="e2s-plus" style="margin:0 0 10px;padding:10px 12px"><div style="font-size:12px;font-weight:700;margin-bottom:6px;color:var(--acc)">本题推荐词块组合</div><div class="e2g-tags">${cids.map(id => `<span class="e2g-tag-ok" title="${esc((lookup[id] && lookup[id].en) || '')}">${esc(id)}${lookup[id] ? ' · ' + esc(lookup[id].zh) : ''}</span>`).join('')}</div></div>`;
                  })()}
                  <textarea class="e2s-ta" id="e2w-draft" style="min-height:160px;font-family:Georgia,serif" placeholder="在此对照真题原图模拟写作（自动保存，实时统计词数）…">${esc(draftTxt)}</textarea>
                  ${sample ? `<details class="e2w-acc"><summary><span>对照参考范文 · ${esc(cleanBrand(sample.title))}</span><span class="e2s-tag">展开 ▾</span></summary><div class="e2w-acc-body"><div class="e2w-sample-en">${esc(sample.en)}</div>${sample.zh ? `<div style="font-size:13.5px;color:var(--soft);line-height:1.7">${esc(sample.zh)}</div>` : ''}</div></details>` : ''}
                </div>
              </div>
            </article>
          `;
        } else {
          pSrc = 'pred';
          const idx = Math.max(0, Math.min(W.preds.length - 1, parseInt(subIdx, 10) || 0));
          const pr = W.preds[idx];
          activeDraftId = pr.id;
          const draftTxt = drafts[pr.id] || '';
          const wc = draftTxt.trim() ? draftTxt.trim().split(/\s+/).length : 0;
          const sample = pr.sample && W.samples[pr.sample];
          const isBig = pr.kind === 'big' || pr.kind === '大作文' || /图|漫画/.test(pr.type || '');
          const autoSmallType = !isBig ? detectSmallLetterType(pr.dir) : '';
          const dataHtml = pr.data
            ? (/<tr|<td|<th/i.test(pr.data)
                ? `<div class="e2w-acc-body" style="padding:8px 0 0"><table class="wtable">${cleanBrand(pr.data)}</table></div>`
                : `<div style="margin-top:8px;font-size:13px;color:var(--acc)">数据要点：${esc(cleanBrand(pr.data))}</div>`)
            : '';
          body = `
            ${srcSwitch}
            <div class="e2s-rail" style="margin-bottom:12px">
              ${W.preds.map((p, i) => `<button class="e2s-pill ${i === idx ? 'is-on' : ''}" data-p-idx="${i}">${esc(p.no)} ${esc(cleanBrand(p.title).slice(0, 10))}</button>`).join('')}
            </div>
            <article class="e2s-sheet">
              <div class="e2s-meta">
                <div class="e2s-meta-l">
                  <span class="e2s-tag">${isBig ? '大作文 15分' : '小作文 10分'} · ${esc(cleanBrand(pr.type))}</span>
                  <span class="e2s-arch">${esc(autoSmallType ? `自动识别：${autoSmallType}（建议 ${wrUp.partATarget || '110-130'} 词）` : cleanBrand(pr.title))}</span>
                </div>
                <span class="e2s-stat" id="e2w-wc">${wc} 词</span>
              </div>
              <div class="e2w-split">
                <div class="e2w-split-l">
                  <div class="e2s-passage" style="font-family:var(--sans);font-size:14.5px;line-height:1.7">
                    <div style="font-weight:600;margin-bottom:6px">${esc(cleanBrand(pr.cn))}</div>
                    <div style="font-family:Georgia,serif;color:var(--soft)">${esc(pr.dir || '')}</div>
                    ${dataHtml}
                  </div>
                  ${pr.think ? `<div class="e2s-ex-row" style="margin-bottom:10px"><span class="e2s-ex-lbl">审题</span>${esc(cleanBrand(pr.think))}</div>` : ''}
                  ${renderToolkitHtml(wrUp, isBig)}
                </div>
                <div class="e2w-split-r">
                  <textarea class="e2s-ta" id="e2w-draft" style="min-height:160px;font-family:Georgia,serif" placeholder="在此模拟写作（自动保存，实时统计词数）…">${esc(draftTxt)}</textarea>
                  ${pr.checks && pr.checks.length ? `<div style="font-size:12.5px;font-weight:700;color:var(--ink);margin-top:6px">交卷自查清单</div><ul class="e2w-checks">${pr.checks.map(ck => `<li><label><input type="checkbox" /><span>${esc(cleanBrand(ck))}</span></label></li>`).join('')}</ul>` : ''}
                  ${sample ? `<details class="e2w-acc"><summary><span>对照参考范文</span><span class="e2s-tag">展开 ▾</span></summary><div class="e2w-acc-body"><div class="e2w-sample-en">${esc(sample.en)}</div>${sample.zh ? `<div style="font-size:13.5px;color:var(--soft);line-height:1.7">${esc(sample.zh)}</div>` : ''}</div></details>` : ''}
                </div>
              </div>
            </article>`;
        }
      }

      app.innerHTML = `<div class="e2s-wrap">${renderHeader('英语二作文', '25 分')}<div class="e2s-subbar">${subTabs.map(t => `<a class="e2s-pill ${tab === t.id ? 'is-on' : ''}" href="#/e2/writing/${t.id}">${esc(t.label)}</a>`).join('')}</div>${body}</div>`;
      bindHomeLink(app);

      if (tab === 'chunks') {
        app.querySelectorAll('.e2s-chunk-en').forEach(el => { el.style.cursor = 'pointer'; el.title = '点击朗读'; el.onclick = () => speakText(el.textContent); });
      } else if (tab === 'tpl') {
        app.querySelectorAll('.wsent .en').forEach(el => { el.style.cursor = 'pointer'; el.title = '点击朗读'; el.onclick = () => speakText(el.textContent); });
        app.querySelectorAll('[data-say-sample]').forEach(b => {
          b.onclick = () => { const s = W.samples[b.getAttribute('data-say-sample')]; if (s && s.en) speakText(s.en); };
        });
      } else if (tab === 'drill') {
        const idx = Math.max(0, Math.min(W.drill.length - 1, parseInt(subIdx, 10) || 0));
        const d = W.drill[idx];
        const inp = app.querySelector('#e2w-d-in'), slot = app.querySelector('#e2w-d-slot'), res = app.querySelector('#e2w-d-res');
        const check = () => {
          const v = (inp.value || '').trim().toLowerCase(), ans = String(d.a || '').trim().toLowerCase();
          if (!v) return;
          slot.textContent = d.a;
          slot.className = 'e2s-blank ' + (v === ans ? 'is-ok' : 'is-bad');
          res.innerHTML = v === ans ? `<span style="color:var(--ok);font-weight:700">✓ 正确！</span> ${esc(d.a)}` : `<span style="color:var(--bad);font-weight:700">✗ 参考答案：</span><b>${esc(d.a)}</b>`;
        };
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); check(); } };
        const sayBtn = app.querySelector('[data-say-drill]'); if (sayBtn) sayBtn.onclick = () => speakText(d.s.replace('___', d.a));
        app.querySelector('[data-drill-show]').onclick = () => { slot.textContent = d.a; slot.className = 'e2s-blank is-ok'; res.innerHTML = `参考答案：<b>${esc(d.a)}</b>`; };
        app.querySelector('[data-drill-prev]').onclick = () => renderWriting(app, 'drill', (idx - 1 + W.drill.length) % W.drill.length);
        app.querySelector('[data-drill-next]').onclick = () => renderWriting(app, 'drill', (idx + 1) % W.drill.length);
      } else {
        const ta = app.querySelector('#e2w-draft'), wcEl = app.querySelector('#e2w-wc');
        if (ta && activeDraftId) {
          ta.oninput = () => {
            const all = loadJSON('e2.wr2.drafts', {}); all[activeDraftId] = ta.value; saveJSON('e2.wr2.drafts', all);
            wcEl.textContent = `${ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0} 词`;
          };
        }
        app.querySelectorAll('.wsent .en').forEach(el => { el.style.cursor = 'pointer'; el.title = '点击朗读'; el.onclick = () => speakText(el.textContent); });
        app.querySelectorAll('[data-psrc]').forEach(b => { b.onclick = () => renderWriting(app, 'practice', 0, b.getAttribute('data-psrc')); });
        app.querySelectorAll('[data-p-idx]').forEach(b => { b.onclick = () => renderWriting(app, 'practice', parseInt(b.getAttribute('data-p-idx'), 10), pSrc); });
      }
    })));
  }

  document.addEventListener('click', e => {
    const pop = document.getElementById('e2s-pop');
    if (pop && !pop.contains(e.target) && !e.target.classList.contains('e2s-word')) closePop();
  });

  window.renderE2Slice = function (hash) {
    closePop();
    const app = getApp();
    if (!app) return;
    if (!window.E2_SLICES) {
      app.innerHTML = '<div class="e2s-wrap"><div class="e2s-sheet">英语二切片索引加载中…</div></div>';
      return;
    }
    const clean = String(hash || location.hash || '#/e2/roam').replace(/^#\/?/, '');
    const parts = clean.split('/').map(p => { try { return decodeURIComponent(p); } catch { return p; } });
    const sub = parts[1] || 'roam';
    if (sub === 'method') renderMethod(app, parts[2]);
    else if (sub === 'writing') renderWriting(app, parts[2], parts[3]);
    else if (sub === 'year') renderYear(app, parts[2], parts[3] || 0);
    else if (sub === 'trans') renderTrans(app, parts[2]);
    else if (sub === 'vocab') renderVocab(app, '', 'list');
    else if (sub === 'wrong') {
      if (parts[2] === 'drill') renderWrongDrill(app, parts[3] || '');
      else renderWrong(app, parts[2] || 'all');
    } else renderRoam(app, parts[2] || 'all', parts[3] || 'all');
  };
})();
