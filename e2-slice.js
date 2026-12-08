/* ── E2 Atomic-First Slicing Engine · Editorial Craft Edition ───────── */
(function () {
  'use strict';

  const LS_MYANS = 'e2.myans';
  const LS_VOCAB = 'e2.vocab.v1';
  const LS_WRONG = 'e2.wrong.v1';
  const LS_SLICE = 'e2.slice.v1';
  const LS_TRANS = 'e2.trans.v1';
  const E2_PILOT_ENABLED = true; // 一键回退开关：设为 false 即可完全关闭局部定位提示试点

  const SEC_CN = { reading: '阅读理解', cloze: '完形填空', partb: '新题型' };

  const ICON = {
    back: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8 10 12.5"/></svg>',
    audio: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6v4h2.8l3.2 2.6V3.4L5.3 6H2.5Z"/><path d="M11 5.6a3.4 3.4 0 0 1 0 4.8"/><path d="M12.9 3.8a6 6 0 0 1 0 8.4"/></svg>',
    book: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 3.5h4.2a1.8 1.8 0 0 1 1.3.6v9a1.5 1.5 0 0 0-1.3-.6H2.5v-9Z"/><path d="M13.5 3.5H9.3a1.8 1.8 0 0 0-1.3.6v9a1.5 1.5 0 0 1 1.3-.6h4.2v-9Z"/></svg>',
    filter: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4h11M4.5 8h7M6.5 12h3"/></svg>',
    shuffle: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5h2.2l5.6 7h3.2"/><path d="M11.5 3l2 1.5-2 1.5"/><path d="M2.5 11.5h2.2l1.8-2.2"/><path d="M9.5 6.7l.8-1.2h3.2"/><path d="M11.5 10l2 1.5-2 1.5"/></svg>',
    star: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2.2 1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6L8 2.2Z"/></svg>'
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
    '小标题与主旨': { tag: '跨科联动 · 写作', text: '提炼段落中心词与高频抽象名词，训练段落主题句（Topic Sentence）概括力。' },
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
    '同义替换': '盯住定位句的核心动词与抽象名词，选「换词不换义」或双重否定的选项。',
    '细节定位': '动词常替换、名词多保留；逐一核对限定词（时间/范围/主被动），排除张冠李戴。',
    '因果与对比': '分清谁是因、谁是果，警惕因果倒置；对比题紧盯转折词（however/while）后半句。',
    '跨句跨段推断': '推理=温和改写，不脑补；定位句太短时向前后相邻句各扩一句。',
    '态度与主旨': '态度盯褒贬形容词与转折后；主旨抓高频复现主题词，细节以偏概全必排。',
    '词义与例证': '例证答案在例子前观点句（90%）；猜词看本句/上下句顺承同向或转折反向。',
    '语境语义推断': '先看本句已知主干和情感方向，再用排除法锁定最贴合语境的词。',
    '固定与动宾搭配': '先判空格语法成分，再核对动词+宾语或介词固定习惯搭配。',
    '逻辑衔接': '先读空前、空后两句语义关系（转折/让步/因果/递进），再选对应连接词。',
    '词义辨析': '近义词看感情色彩与搭配对象，熟词优先留意高频僻义。',
    '小标题与主旨': '先上后下再对比：重点扫段落首句、转折句、末句的高频重复词。',
    '人物与细节对应': '左顾右判去找+比：先带大写专名回原文标记，再对照选项谓语动词差异。'
  };

  function getClozeOptTag(txt) {
    const clean = String(txt || '').trim().toLowerCase().replace(/[^a-z\s-]/g, '').trim();
    if (!clean) return null;
    if (RED_WORDS.has(clean)) return { cls: 'is-red', txt: '红花词' };
    if (GREEN_WORDS.has(clean)) return { cls: 'is-green', txt: '绿叶词' };
    if (KEY_WORDS[clean]) return { cls: 'is-info', txt: KEY_WORDS[clean] };
    return null;
  }

  function dimModifiers(rawText) {
    // Use non-letter sentinels so wrapWords() never splits them
    return String(rawText || '')
      .replace(/(\([^)]{6,}\)|—[^—]{6,}—)/g, '«0»$1«1»')
      .replace(/(,\s*(?:which|who|whom|whose|including|such as|especially|particularly|known as|called|rather than)[^,.?!;]{4,},)/gi, '«0»$1«1»');
  }

  function applyDimMarkup(htmlStr) {
    return insertClauseSlashes(
      String(htmlStr || '')
        .replace(/«0»/g, '<span class="e2s-dim-mod">')
        .replace(/«1»/g, '</span>')
    );
  }

  function highlightProperNouns(htmlStr) {
    return String(htmlStr || '').replace(/(<[^>]+>)|(\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+\b)/g, (m, tag, prop) => {
      if (tag) return tag;
      return `<span class="e2s-prop">${prop}</span>`;
    });
  }

  function insertClauseSlashes(htmlStr) {
    const re = /(<[^>]+>)|(\s+)(<span class="e2s-word[^"]*" data-w="(?:which|who|whom|whose|that|although|though|because|while|however|whereas|when|where|unless|until|but|and)">)/gi;
    return String(htmlStr || '').replace(re, (m, tag, sp, spanOpen) => {
      if (tag) return tag;
      return `${sp}<span class="e2s-slash">/</span>${spanOpen}`;
    });
  }

  let activeKeyHandler = null;
  function setKeyHandler(fn) {
    if (activeKeyHandler) document.removeEventListener('keydown', activeKeyHandler);
    activeKeyHandler = fn;
    if (fn) document.addEventListener('keydown', fn);
  }

  function getVer() { return (window.UFILES && window.UFILES.b) || '26120802'; }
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
      u.lang = 'en-US';
      u.rate = 0.96;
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
  function getVocab() { const a = loadJSON(LS_VOCAB, []); return Array.isArray(a) ? a : []; }
  function getWrongIds() { const w = loadJSON(LS_WRONG, {}); return (w && typeof w === 'object' && !Array.isArray(w)) ? w : {}; }
  function setWrongFlag(id, flag) {
    const w = getWrongIds();
    if (flag) w[id] = Date.now(); else delete w[id];
    saveJSON(LS_WRONG, w);
  }
  function getSliceState() {
    return Object.assign({ seen: {}, remQueue: [], lastArch: null }, loadJSON(LS_SLICE, {}));
  }
  function saveSliceState(st) { saveJSON(LS_SLICE, st); }

  let glossLoading = null;
  function ensureGloss(cb) {
    if (window.E2GLOSS_DATA) { cb(); return; }
    if (!glossLoading) {
      glossLoading = new Promise(resolve => {
        const s = document.createElement('script');
        s.src = 'e2/gloss-data.js?v=' + getVer();
        s.onload = () => resolve();
        s.onerror = () => resolve();
        document.head.append(s);
      });
    }
    glossLoading.then(cb);
  }

  const yearPromises = {};
  function ensureYearData(y, cb) {
    if (window.E2DATA && window.E2DATA[y]) { cb(window.E2DATA[y]); return; }
    if (!yearPromises[y]) {
      yearPromises[y] = new Promise(resolve => {
        const s = document.createElement('script');
        s.src = `e2/d/${y}.js?v=${getVer()}`;
        s.onload = () => resolve((window.E2DATA && window.E2DATA[y]) || null);
        s.onerror = () => resolve(null);
        document.head.append(s);
      });
    }
    yearPromises[y].then(cb);
  }

  function lookupWordGloss(word) {
    const g = window.E2GLOSS_DATA || {};
    const lw = String(word || '').toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');
    if (!lw) return { key: '', entry: null };
    if (g[lw]) return { key: lw, entry: g[lw] };
    const stems = [
      lw.replace(/ies$/, 'y'), lw.replace(/ied$/, 'y'),
      lw.replace(/es$/, ''), lw.replace(/s$/, ''),
      lw.replace(/ed$/, ''), lw.replace(/ed$/, 'e'),
      lw.replace(/ing$/, ''), lw.replace(/ing$/, 'e')
    ];
    for (const st of stems) {
      if (st.length >= 2 && g[st]) return { key: st, entry: g[st] };
    }
    return { key: lw, entry: null };
  }

  function formatGloss(entry) {
    if (!entry) return '词库暂未收录，可先加入生词本并结合语境记忆';
    if (typeof entry === 'string') return entry;
    const parts = [];
    if (entry.ph) parts.push(`[${entry.ph}]`);
    if (entry.pos) parts.push(entry.pos);
    if (entry.cn) parts.push(entry.cn);
    if (entry.zh) parts.push(entry.zh);
    if (entry.def) parts.push(entry.def);
    return parts.join(' ') || JSON.stringify(entry);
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

  function closePop() {
    const old = document.getElementById('e2s-pop');
    if (old) old.remove();
  }

  function showWordPop(el, word, item) {
    closePop();
    const rect = el.getBoundingClientRect();
    const pop = document.createElement('div');
    pop.id = 'e2s-pop';
    pop.className = 'e2s-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', `单词释义: ${word}`);
    const popW = Math.min(330, window.innerWidth - 24);
    const left = Math.max(12, Math.min(window.innerWidth - popW - 12, rect.left));
    const preferBelow = rect.bottom + 175 < window.innerHeight;
    const top = preferBelow ? rect.bottom + 8 : Math.max(12, rect.top - 165);
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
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
        <span style="font-size:11.5px;color:var(--mute)">点击空白处关闭</span>
        <button class="e2s-btn-pri" style="padding:7px 13px;font-size:12.5px" data-pop-add>+ 收入生词本</button>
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
      const vocab = getVocab();
      const exists = vocab.some(v => (v.key || '').toLowerCase() === key.toLowerCase());
      const addBtn = pop.querySelector('[data-pop-add]');
      if (exists) {
        addBtn.textContent = '已在生词本';
        addBtn.disabled = true;
        addBtn.style.opacity = '0.55';
      } else {
        addBtn.onclick = () => {
          const cur = getVocab();
          cur.unshift({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            word,
            key,
            sentence: el.closest('.e2s-para, .e2s-passage, .e2s-stem')?.textContent?.trim().slice(0, 240) || '',
            gloss: glossTxt,
            sentenceCn: '',
            source: item ? {
              type: item.sec,
              year: item.y,
              section: SEC_CN[item.sec] || item.sec,
              label: item.label || `${item.y} 第${item.n}题`,
              unitId: item.unitId || '',
              qn: item.n || 0
            } : { type: 'slice' },
            note: '',
            manual: false,
            hits: 1,
            createdAt: Date.now()
          });
          saveJSON(LS_VOCAB, cur);
          addBtn.textContent = '✓ 已收录';
          addBtn.disabled = true;
          toastMsg(`已收录 "${word}"`);
        };
      }
    });
  }

  function renderTopBar(activeTab, statText) {
    const tabs = [
      { id: 'roam', label: '刷题', hash: '#/e2/roam' },
      { id: 'writing', label: '作文', hash: '#/e2/writing' },
      { id: 'trans', label: '精翻', hash: '#/e2/trans' },
      { id: 'year', label: '真题', hash: '#/e2/year/2025' },
      { id: 'vocab', label: '生词', hash: '#/e2/vocab' },
      { id: 'wrong', label: '错题', hash: '#/e2/wrong' }
    ];
    return `
      <header class="e2s-top">
        <a class="e2s-back" href="#/" data-e2-home aria-label="返回英语首页">${ICON.back}<span>英语</span></a>
        <nav class="e2s-seg" aria-label="英语二功能切换">
          ${tabs.map(t => `<a class="e2s-tab ${activeTab === t.id ? 'is-on' : ''}" href="${t.hash}">${t.label}</a>`).join('')}
        </nav>
        <span class="e2s-stat">${esc(statText)}</span>
      </header>
    `;
  }

  function bindHomeLink(app) {
    const b = app.querySelector('[data-e2-home]');
    if (b) b.onclick = e => { e.preventDefault(); if (typeof window.goE2Home === 'function') window.goE2Home(); else location.hash = '#/'; };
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

  let pilotLoading = null;
  function ensurePilot(cb) {
    if (!E2_PILOT_ENABLED) { if (cb) cb(); return; }
    if (window.E2_DISTILL_PILOT) { if (cb) cb(); return; }
    if (!pilotLoading) {
      pilotLoading = new Promise(resolve => {
        const s = document.createElement('script');
        s.src = 'patches/e2-distill-pilot.js?v=' + getVer();
        s.onload = () => resolve();
        s.onerror = () => resolve();
        document.head.append(s);
      });
    }
    if (cb) pilotLoading.then(cb);
  }

  function highlightSignals(htmlStr, hits) {
    if (!hits || !hits.length) return htmlStr;
    const pat = hits.slice().sort((a, b) => b.length - a.length)
      .map(h => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const re = new RegExp(`(<[^>]+>)|\\b(${pat})\\b`, 'gi');
    return String(htmlStr || '').replace(re, (m, tag, sig) => {
      if (tag) return tag;
      return `<mark class="e2s-sig">${sig}</mark>`;
    });
  }

  function renderSliceCard(app, item, ctx) {
    const myans = getMyAns();
    const picked = (myans[item.y] && myans[item.y][item.n]) || ctx.tempPicked || '';
    const revealed = !!picked;
    const isCorrect = revealed && picked === item.ans;
    const isWrong = !!getWrongIds()[item.id];
    const st = getSliceState();

    const pilotData = E2_PILOT_ENABLED ? window.E2_DISTILL_PILOT : null;
    const pilotMatch = pilotData && pilotData.byQid && pilotData.byQid[item.id];
    const pilotMethod = pilotMatch && pilotData.methods && pilotData.methods[pilotMatch.methodId];
    const pilotTrap = pilotMatch && pilotData.traps && pilotData.traps[pilotMatch.trapIds && pilotMatch.trapIds[0]];
    const hintOn = !!(pilotMethod && ctx.showHint);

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
      passageHtml = (item.paras || []).map(p => {
        if (simplifyOn) {
          const modded = { ...p, text: dimModifiers(p.text || '') };
          return applyDimMarkup(renderParaHtml(modded, revealed));
        }
        return renderParaHtml(p, revealed);
      }).join('');
      if (hintOn && pilotMatch.hits && pilotMatch.hits.length) {
        passageHtml = highlightSignals(passageHtml, pilotMatch.hits);
      }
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

    const wEntries = Object.entries(item.w || {});
    const bridge = BRIDGE_MAP[item.arch];
    const remBanner = (st.remQueue && st.remQueue.length && ctx.mode === 'roam')
      ? `<div class="e2s-rem"><span>同源错题追击 · ${esc(item.arch)}（队列剩余 ${st.remQueue.length} 题）</span><button class="e2s-icon-btn" data-skip-rem>跳过</button></div>`
      : '';

    app.innerHTML = `
      <div class="e2s-wrap">
        ${ctx.headerHtml}
        ${ctx.filterHtml || ''}
        ${remBanner}
        <article class="e2s-sheet">
          <div class="e2s-meta">
            <div class="e2s-meta-l">
              <span class="e2s-tag">${item.y} · ${esc(SEC_CN[item.sec] || item.sec)} #${item.n}</span>
              <span class="e2s-arch">${esc(item.arch)}</span>
            </div>
            <div class="e2s-meta-r">
              ${item.sec === 'reading' ? `<button class="e2s-icon-btn ${simplifyOn ? 'is-active' : ''}" data-toggle-simplify title="淡化插入语与长修饰，突出句子主干"><span>${simplifyOn ? '恢复原句' : '拆句'}</span></button>` : ''}
              ${pilotMethod ? `<button class="e2s-icon-btn ${hintOn ? 'is-active' : ''}" data-toggle-hint title="切换定位信号提示"><span>${hintOn ? '隐藏提示' : '定位提示'}</span></button>` : ''}
              ${canSpeak() && speakableText ? `<button class="e2s-icon-btn" data-speak-passage title="朗读语境 (S)">${ICON.audio}<span>朗读</span></button>` : ''}
              <button class="e2s-icon-btn" data-toggle-full title="展开全文 (E)">${ICON.book}<span>全文</span></button>
            </div>
          </div>

          ${hintOn ? `
            <div class="e2s-hint-box">
              <div class="e2s-hint-hd">
                <span>${esc(pilotMethod.name)} · 原文已标出信号词（${esc(pilotMatch.hits.join(' / '))}）</span>
              </div>
              <ol class="e2s-hint-steps">
                ${(pilotMethod.steps || []).slice(0, 3).map(s => `<li>${esc(s)}</li>`).join('')}
              </ol>
              ${pilotMethod.distinctive_rule ? `<div class="e2s-hint-rule">边界：${esc(pilotMethod.distinctive_rule)}</div>` : ''}
            </div>
          ` : ''}

          ${passageHtml ? `<div class="e2s-passage">${passageHtml}</div>` : ''}
          <div id="e2s-full-box"></div>
          ${item.stem ? `<h2 class="e2s-stem">${item.sec === 'partb' ? highlightProperNouns(wrapWords(esc(item.stem), false)) : wrapWords(esc(item.stem), false)}</h2>` : ''}

          <div class="e2s-opts">
            ${optsList.map(o => {
              let cls = 'e2s-opt';
              if (revealed) {
                if (o.k === item.ans) cls += ' is-ok';
                else if (o.k === picked) cls += ' is-bad';
                else cls += ' is-dim';
              }
              const cTag = (revealed && item.sec === 'cloze') ? getClozeOptTag(o.t) : null;
              return `<button class="${cls}" data-opt="${esc(o.k)}" data-opt-txt="${esc(o.t)}" ${revealed ? 'disabled' : ''}>
                <span class="e2s-opt-k">${esc(o.k)}</span>
                <span>${esc(o.t)}</span>
                ${cTag ? `<span class="e2s-opt-tag ${cTag.cls}">${esc(cTag.txt)}</span>` : ''}
              </button>`;
            }).join('')}
          </div>

          ${revealed ? `
            <section class="e2s-explain">
              <div class="e2s-verdict">
                <span class="e2s-verdict-tag ${isCorrect ? 'is-ok' : 'is-bad'}">
                  ${isCorrect ? '回答正确' : `错选 ${picked} · 正解 ${item.ans}`}
                </span>
                <button class="e2s-icon-btn" data-toggle-wrong>${ICON.star}<span>${isWrong ? '已在错题本' : '加入错题本'}</span></button>
              </div>
              <div class="e2s-ex-grid">
                ${item.loc ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">定位</span>${esc(item.loc)}</div>` : ''}
                ${item.key ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">关键</span>${esc(item.key)}</div>` : ''}
                ${item.dwhy ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">解析</span>${esc(item.dwhy)}</div>` : ''}
                ${hintOn && pilotTrap ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">易错</span>${esc(pilotTrap.trap)} → ${esc(pilotTrap.correction)}</div>` : ''}
              </div>
              ${ARCH_ACTION[item.arch] ? `<div class="e2s-takeaway"><b>本题拿分动作</b>${esc(ARCH_ACTION[item.arch])}</div>` : ''}
              ${wEntries.length ? `<div class="e2s-wchips">${wEntries.map(([k, v]) => `<button class="e2s-wchip" data-w="${esc(k)}"><b>${esc(k)}</b> · ${esc(v)}</button>`).join('')}</div>` : ''}
              ${bridge ? `<div class="know-bridge" style="margin-top:14px"><div class="kb-tag">${esc(bridge.tag)}</div><div class="kb-body">${esc(bridge.text)}</div></div>` : ''}
              <div class="e2s-actions">
                <button class="e2s-btn-sec" data-same-arch>同题型再练</button>
                <span class="e2s-kbd-hint"><span class="e2s-kbd">Enter</span> 下一题 · <span class="e2s-kbd">E</span> 全文</span>
                <button class="e2s-btn-pri" data-next-slice>${esc(ctx.nextLabel || '下一道切片 →')}</button>
              </div>
            </section>
          ` : `
            <div class="e2s-actions">
              <span class="e2s-kbd-hint">点击任意英文查词 · 快捷键 <span class="e2s-kbd">A</span>-<span class="e2s-kbd">D</span> 作答</span>
              <button class="e2s-btn-sec" data-next-slice>跳过此题 →</button>
            </div>
          `}
        </article>
      </div>
    `;

    bindHomeLink(app);
    if (ctx.onAfterRender) ctx.onAfterRender(app);

    const hintBtn = app.querySelector('[data-toggle-hint]');
    if (hintBtn) hintBtn.onclick = () => {
      ctx.showHint = !ctx.showHint;
      renderSliceCard(app, item, ctx);
    };

    const simpBtn = app.querySelector('[data-toggle-simplify]');
    if (simpBtn) simpBtn.onclick = () => {
      ctx.simplifyOn = !ctx.simplifyOn;
      renderSliceCard(app, item, ctx);
    };

    app.querySelectorAll('.e2s-word, .e2s-wchip').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        if (el.closest('.e2s-blank, .e2s-opt')) return;
        const w = el.getAttribute('data-w');
        if (w) showWordPop(el, w, item);
      };
    });

    const speakBtn = app.querySelector('[data-speak-passage]');
    if (speakBtn) speakBtn.onclick = () => speakText(speakableText);

    const skipRem = app.querySelector('[data-skip-rem]');
    if (skipRem) skipRem.onclick = () => {
      const cur = getSliceState();
      cur.remQueue = [];
      saveSliceState(cur);
      ctx.onNext();
    };

    const fullBtn = app.querySelector('[data-toggle-full]');
    const fullBox = app.querySelector('#e2s-full-box');
    const toggleFull = () => {
      if (!fullBtn || !fullBox) return;
      if (fullBox.innerHTML) {
        fullBox.innerHTML = '';
        fullBtn.querySelector('span').textContent = '全文';
        return;
      }
      fullBtn.querySelector('span').textContent = '加载中…';
      ensureYearData(item.y, dy => {
        if (!dy) { fullBtn.querySelector('span').textContent = '加载失败'; return; }
        const u = (dy.units || []).find(x => x.id === item.unitId) || (dy.units || []).find(x => x.sec === item.sec);
        const paras = (u && u.passage) || [];
        const targetIdxs = new Set((item.paras || []).map(p => p.idx));
        fullBtn.querySelector('span').textContent = '收起';
        fullBox.innerHTML = `<div class="e2s-full">${paras.map((p, idx) => `<div class="e2s-full-p ${targetIdxs.has(idx) ? 'is-target' : ''}"><b>[P${idx + 1}]</b> ${esc(p.replace(/<[^>]+>/g, ''))}</div>`).join('')}</div>`;
      });
    };
    if (fullBtn) fullBtn.onclick = toggleFull;

    // Cloze live blank hover preview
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
      setMyAns(item.y, item.n, k);
      const cur = getSliceState();
      cur.seen[item.id] = 1;
      cur.lastArch = item.arch;
      if (cur.remQueue && cur.remQueue[0] === item.id) cur.remQueue.shift();
      if (k !== item.ans) {
        setWrongFlag(item.id, true);
        const allItems = window.E2_SLICES.items || [];
        const homo = allItems.filter(x => x.id !== item.id && x.arch === item.arch && !cur.seen[x.id]);
        const fb = homo.length ? homo : allItems.filter(x => x.id !== item.id && x.arch === item.arch);
        const picks = fb.sort(() => Math.random() - 0.5).slice(0, 2).map(x => x.id);
        const set = new Set(cur.remQueue || []);
        picks.forEach(pid => { if (!set.has(pid)) cur.remQueue.push(pid); });
        toastMsg(`错题已记录，已排队 ${picks.length} 道「${item.arch}」同源追击`);
      }
      saveSliceState(cur);
      ctx.tempPicked = k;
      renderSliceCard(app, item, ctx);
    };

    app.querySelectorAll('[data-opt]').forEach(btn => {
      btn.onclick = () => pickOption(btn.getAttribute('data-opt'));
    });

    const wBtn = app.querySelector('[data-toggle-wrong]');
    if (wBtn) wBtn.onclick = () => {
      const next = !getWrongIds()[item.id];
      setWrongFlag(item.id, next);
      wBtn.querySelector('span').textContent = next ? '已在错题本' : '加入错题本';
    };

    const nextBtn = app.querySelector('[data-next-slice]');
    if (nextBtn) nextBtn.onclick = () => ctx.onNext();
    const sameBtn = app.querySelector('[data-same-arch]');
    if (sameBtn) sameBtn.onclick = () => {
      location.hash = `#/e2/roam/${encodeURIComponent(item.sec)}/${encodeURIComponent(item.arch)}`;
    };

    // Keyboard ergonomics (ignored while typing in inputs/textareas)
    setKeyHandler(e => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toUpperCase();
      if (key === 'ESCAPE') { closePop(); return; }
      if (!revealed) {
        const numMap = { '1': 'A', '2': 'B', '3': 'C', '4': 'D' };
        const letter = numMap[key] || key;
        if (optsList.some(o => o.k === letter)) { e.preventDefault(); pickOption(letter); return; }
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault(); ctx.onNext(); return;
      }
      if (key === 'E') { e.preventDefault(); toggleFull(); }
      else if (key === 'S' && speakableText) { e.preventDefault(); speakText(speakableText); }
    });
  }

  function renderRoam(app, secParam, archParam) {
    const data = window.E2_SLICES;
    const st = getSliceState();
    const sec = secParam || 'all';
    const arch = archParam || 'all';

    let pool = data.items;
    if (sec !== 'all') pool = pool.filter(it => it.sec === sec);
    if (arch !== 'all') pool = pool.filter(it => it.arch === arch);
    if (!pool.length) pool = data.items;

    const seenCount = Object.keys(st.seen || {}).length;
    const item = pickNextSlice(pool, st);

    const secFilters = [
      { k: 'all', label: '全部' },
      { k: 'reading', label: '阅读' },
      { k: 'cloze', label: '完形' },
      { k: 'partb', label: '新题型' }
    ];
    const archList = (data.meta.archetypes || []).filter(a => sec === 'all' || a.sec === sec);
    const activeLbl = arch !== 'all' ? arch : (sec === 'all' ? '全部题型' : (SEC_CN[sec] || sec));

    const filterHtml = `
      <details class="e2s-drawer">
        <summary>${ICON.filter}<span>筛选 · ${esc(activeLbl)}（${pool.length} 题）</span></summary>
        <div class="e2s-drawer-body">
          <div class="e2s-rail-wrap">
            ${secFilters.map(f => `<button class="e2s-pill ${sec === f.k && arch === 'all' ? 'is-on' : ''}" data-f-sec="${f.k}">${f.label}</button>`).join('')}
          </div>
          <div class="e2s-rail-wrap">
            ${archList.map(a => `<button class="e2s-pill ${arch === a.arch ? 'is-on' : ''}" data-f-sec="${a.sec}" data-f-arch="${esc(a.arch)}">${esc(a.arch)}</button>`).join('')}
          </div>
        </div>
      </details>
    `;

    renderSliceCard(app, item, {
      mode: 'roam',
      headerHtml: renderTopBar('roam', `${seenCount}/${data.meta.total}`),
      filterHtml,
      nextLabel: '下一道切片 →',
      onNext: () => renderRoam(app, sec, arch),
      onAfterRender: root => {
        root.querySelectorAll('[data-f-sec]').forEach(b => {
          b.onclick = () => {
            const s = b.getAttribute('data-f-sec');
            const a = b.getAttribute('data-f-arch');
            if (a) location.hash = `#/e2/roam/${encodeURIComponent(s)}/${encodeURIComponent(a)}`;
            else location.hash = s === 'all' ? '#/e2/roam' : `#/e2/roam/${encodeURIComponent(s)}`;
          };
        });
      }
    });
  }

  function renderYear(app, yearNum, qIndex) {
    const data = window.E2_SLICES;
    const y = Math.min(2025, Math.max(2010, parseInt(yearNum, 10) || 2025));
    const pool = data.items.filter(it => it.y === y);
    const idx = Math.max(0, Math.min(pool.length - 1, qIndex || 0));
    const item = pool[idx];
    const myans = getMyAns()[y] || {};

    const years = [];
    for (let yr = 2025; yr >= 2010; yr--) years.push(yr);

    const filterHtml = `
      <details class="e2s-drawer">
        <summary>${ICON.filter}<span>${y} 年真题 · 第 ${item.n} 题（${idx + 1}/${pool.length}）</span></summary>
        <div class="e2s-drawer-body">
          <div class="e2s-rail">
            ${years.map(yr => `<button class="e2s-pill ${yr === y ? 'is-on' : ''}" data-yr="${yr}">${yr}</button>`).join('')}
          </div>
          <div class="e2s-rail-wrap">
            ${pool.map((q, i) => `<button class="e2s-pill ${i === idx ? 'is-on' : ''}${myans[q.n] ? ' is-done' : ''}" data-qi="${i}">${q.n}</button>`).join('')}
          </div>
        </div>
      </details>
    `;

    renderSliceCard(app, item, {
      mode: 'year',
      headerHtml: renderTopBar('year', `${y} · ${idx + 1}/${pool.length}`),
      filterHtml,
      nextLabel: idx + 1 < pool.length ? '下一题 →' : '回到第 1 题',
      onNext: () => renderYear(app, y, (idx + 1) % pool.length),
      onAfterRender: root => {
        root.querySelectorAll('[data-yr]').forEach(b => {
          b.onclick = () => { location.hash = `#/e2/year/${b.getAttribute('data-yr')}`; };
        });
        root.querySelectorAll('[data-qi]').forEach(b => {
          b.onclick = () => renderYear(app, y, parseInt(b.getAttribute('data-qi'), 10));
        });
      }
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
        ${renderTopBar('trans', `${idx + 1}/${list.length}`)}
        <article class="e2s-sheet">
          <div class="e2s-meta">
            <div class="e2s-meta-l">
              <span class="e2s-tag">${item.y} · 翻译 P${item.pIdx} S${item.sIdx}</span>
              <span class="e2s-arch">${useSlash ? '已按从句/并列断句' : '原句模式'}</span>
            </div>
            <div class="e2s-meta-r">
              <button class="e2s-icon-btn ${useSlash ? 'is-active' : ''}" data-toggle-slash><span>${useSlash ? '隐藏断句' : '断句 /'}</span></button>
              ${canSpeak() ? `<button class="e2s-icon-btn" data-say-trans>${ICON.audio}<span>朗读</span></button>` : ''}
              <button class="e2s-icon-btn" data-rand-trans>${ICON.shuffle}<span>随机</span></button>
            </div>
          </div>
          <div class="e2s-passage">${sentHtml}</div>
          ${hasPassive ? `<div class="e2s-takeaway" style="margin:0 0 14px"><b>本句触发 · 被动语态</b>可优先用「加主语（人们/我们） / 换 by 后主语 / 得·遭·受」顺译，避免生硬「被」字。</div>` : ''}
          <textarea class="e2s-ta" id="e2s-trans-input" placeholder="按斜杠意群顺译，输入中文译文（自动保存）…">${esc(saved[item.id] || '')}</textarea>
          <div id="e2s-trans-ref"></div>
          <div class="e2s-actions">
            <button class="e2s-btn-sec" data-show-ref>对照参考译文</button>
            <button class="e2s-btn-pri" data-next-trans>下一句 →</button>
          </div>
        </article>
      </div>
    `;

    bindHomeLink(app);
    const sayBtn = app.querySelector('[data-say-trans]');
    if (sayBtn) sayBtn.onclick = () => speakText(item.text);
    const slashBtn = app.querySelector('[data-toggle-slash]');
    if (slashBtn) slashBtn.onclick = () => renderTrans(app, idx, !useSlash);

    app.querySelectorAll('.e2s-word').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        showWordPop(el, el.getAttribute('data-w'), { sec: 'translation', y: item.y, n: item.pIdx, label: `${item.y} 翻译P${item.pIdx}` });
      };
    });

    const ta = app.querySelector('#e2s-trans-input');
    ta.oninput = () => {
      const cur = loadJSON(LS_TRANS, {});
      cur[item.id] = ta.value;
      saveJSON(LS_TRANS, cur);
    };

    app.querySelector('[data-rand-trans]').onclick = () => renderTrans(app, Math.floor(Math.random() * list.length));
    app.querySelector('[data-next-trans]').onclick = () => renderTrans(app, (idx + 1) % list.length);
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

  function renderVocab(app, query, mode, cardIdx, flipped) {
    setKeyHandler(null);
    const vocab = getVocab();
    const viewMode = mode || 'list';
    const q = String(query || '').trim().toLowerCase();
    const filtered = q ? vocab.filter(v => (v.word + ' ' + v.gloss).toLowerCase().includes(q)) : vocab;

    let bodyHtml = '';
    if (!vocab.length) {
      bodyHtml = '<div class="e2s-sheet" style="text-align:center;color:var(--soft);padding:36px 20px">生词本暂无记录。做切片题时点击任意英文单词即可一键收录。</div>';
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
          ` : `
            <button class="e2s-btn-pri" data-flash-flip>显示释义</button>
          `}
        </article>
      `;
    } else {
      bodyHtml = `
        <input class="e2s-search" id="e2s-v-search" placeholder="搜索生词或中文释义…" value="${esc(query || '')}" />
        <div class="e2s-sheet" style="padding:6px 20px">
          ${filtered.length ? filtered.map((v, i) => `
            <div class="e2s-list-row">
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <strong style="font-family:Georgia,serif;font-size:16px">${esc(v.word)}</strong>
                  ${canSpeak() ? `<button class="e2s-icon-btn" style="padding:2px 6px" data-say-w="${esc(v.word)}" aria-label="发音">${ICON.audio}</button>` : ''}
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
        ${renderTopBar('vocab', `${vocab.length} 词`)}
        ${vocab.length ? `
          <div style="display:flex;gap:8px;margin-bottom:12px">
            <button class="e2s-pill ${viewMode === 'list' ? 'is-on' : ''}" data-vmode="list">词汇列表</button>
            <button class="e2s-pill ${viewMode === 'flash' ? 'is-on' : ''}" data-vmode="flash">闪卡复习</button>
          </div>
        ` : ''}
        ${bodyHtml}
      </div>
    `;

    bindHomeLink(app);
    app.querySelectorAll('[data-vmode]').forEach(b => {
      b.onclick = () => renderVocab(app, query, b.getAttribute('data-vmode'), 0, false);
    });

    if (viewMode === 'flash' && vocab.length) {
      const idx = Math.max(0, Math.min(vocab.length - 1, cardIdx || 0));
      const say = app.querySelector('[data-flash-say]');
      if (say) say.onclick = () => speakText(vocab[idx].word);
      const flip = app.querySelector('[data-flash-flip]');
      if (flip) flip.onclick = () => renderVocab(app, query, 'flash', idx, true);
      app.querySelectorAll('[data-flash-next]').forEach(b => {
        b.onclick = () => renderVocab(app, query, 'flash', (idx + 1) % vocab.length, false);
      });
    } else {
      const inp = app.querySelector('#e2s-v-search');
      if (inp) inp.oninput = () => renderVocab(app, inp.value, 'list');
      app.querySelectorAll('[data-say-w]').forEach(b => {
        b.onclick = () => speakText(b.getAttribute('data-say-w'));
      });
      app.querySelectorAll('[data-del-v]').forEach(b => {
        b.onclick = () => {
          const id = b.getAttribute('data-del-v');
          saveJSON(LS_VOCAB, getVocab().filter((v, idx) => String(v.id || idx) !== id));
          renderVocab(app, inp ? inp.value : '', 'list');
        };
      });
    }
  }

  function renderWrong(app) {
    setKeyHandler(null);
    const items = window.E2_SLICES.items || [];
    const wrongMap = getWrongIds();
    const myans = getMyAns();
    const wrongItems = items.filter(it => {
      if (wrongMap[it.id]) return true;
      const ans = myans[it.y] && myans[it.y][it.n];
      return ans && ans !== it.ans;
    });

    const groups = {};
    wrongItems.forEach(it => { (groups[it.arch] = groups[it.arch] || []).push(it); });

    app.innerHTML = `
      <div class="e2s-wrap">
        ${renderTopBar('wrong', `${wrongItems.length} 题`)}
        ${wrongItems.length ? Object.entries(groups).map(([arch, list]) => `
          <section class="e2s-sheet" style="margin-bottom:14px">
            <div class="e2s-meta" style="margin-bottom:8px">
              <div class="e2s-meta-l">
                <span class="e2s-arch">${esc(arch)}</span>
                <span class="e2s-tag">${list.length} 道错题</span>
              </div>
              <button class="e2s-btn-pri" style="padding:7px 13px;font-size:12.5px" data-drill-arch="${esc(list[0].sec)}|${esc(arch)}">同源专项追击 →</button>
            </div>
            ${list.slice(0, 8).map(it => `
              <div class="e2s-list-row">
                <div style="font-size:13.5px;line-height:1.55">
                  <strong class="e2s-tag" style="color:var(--ink);margin-right:6px">${it.y} #${it.n}</strong>
                  <span style="color:var(--soft)">${esc(it.key || it.stem || it.label)}</span>
                </div>
                <button class="e2s-icon-btn" data-open-item="${it.y}|${it.n}">重做</button>
              </div>
            `).join('')}
          </section>
        `).join('') : '<div class="e2s-sheet" style="text-align:center;color:var(--soft);padding:36px 20px">当前没有英语二错题，去「切片」保持手感吧。</div>'}
      </div>
    `;

    bindHomeLink(app);
    app.querySelectorAll('[data-drill-arch]').forEach(b => {
      b.onclick = () => {
        const [sec, arch] = b.getAttribute('data-drill-arch').split('|');
        location.hash = `#/e2/roam/${encodeURIComponent(sec)}/${encodeURIComponent(arch)}`;
      };
    });
    app.querySelectorAll('[data-open-item]').forEach(b => {
      b.onclick = () => {
        const [y, n] = b.getAttribute('data-open-item').split('|').map(Number);
        const pool = items.filter(it => it.y === y);
        renderYear(app, y, Math.max(0, pool.findIndex(it => it.n === n)));
      };
    });
  }

  document.addEventListener('click', e => {
    const pop = document.getElementById('e2s-pop');
    if (pop && !pop.contains(e.target) && !e.target.classList.contains('e2s-word') && !e.target.closest('.e2s-wchip')) {
      closePop();
    }
  });

  function renderPilot(app, idxParam) {
    ensurePilot(() => {
      const p = window.E2_DISTILL_PILOT;
      const list = (p && p.showcase) || [];
      if (!list.length) {
        app.innerHTML = `<div class="e2s-wrap">${renderTopBar('roam', '试点')}<div class="e2s-sheet">未加载到局部试点数据。</div></div>`;
        bindHomeLink(app);
        return;
      }
      const idx = Math.max(0, Math.min(list.length - 1, parseInt(idxParam, 10) || 0));
      const cur = list[idx];
      const item = (window.E2_SLICES.items || []).find(it => it.id === cur.qid);
      if (!item) return;

      const filterHtml = `
        <div class="e2s-rail" style="margin-bottom:14px">
          ${list.map((s, i) => `<button class="e2s-pill ${i === idx ? 'is-on' : ''}" data-pidx="${i}">${esc(s.name.replace(/定位|判断/, ''))} · ${esc(s.qid)}</button>`).join('')}
        </div>
      `;

      renderSliceCard(app, item, {
        mode: 'pilot',
        showHint: false,
        headerHtml: renderTopBar('roam', `试点 ${idx + 1}/${list.length}`),
        filterHtml,
        nextLabel: idx + 1 < list.length ? '下一道试点题 →' : '回到第 1 题',
        onNext: () => renderPilot(app, (idx + 1) % list.length),
        onAfterRender: root => {
          root.querySelectorAll('[data-pidx]').forEach(b => {
            b.onclick = () => renderPilot(app, parseInt(b.getAttribute('data-pidx'), 10));
          });
        }
      });
    });
  }

  let methodsLoading = null;
  function ensureMethods(cb) {
    if (window.E2_METHODS) { cb(); return; }
    if (!methodsLoading) {
      methodsLoading = new Promise(resolve => {
        const s = document.createElement('script');
        s.src = 'patches/e2-method-guide.js?v=' + getVer();
        s.onload = () => resolve();
        s.onerror = () => resolve();
        document.head.append(s);
      });
    }
    methodsLoading.then(cb);
  }

  let wr2Loading = null;
  function ensureWR2(cb) {
    if (window.WR2) { cb(); return; }
    if (!wr2Loading) {
      wr2Loading = new Promise(resolve => {
        const s = document.createElement('script');
        s.src = 'e2/writing-data.js?v=' + getVer();
        s.onload = () => resolve();
        s.onerror = () => resolve();
        document.head.append(s);
      });
    }
    wr2Loading.then(cb);
  }

  function cleanBrand(s) {
    return String(s == null ? '' : s)
      .replace(/[（(]\s*八哥[^）)]*[）)]/g, '')
      .replace(/八哥(?:老师|smile|原文|体系|背诵句)?/gi, '')
      .trim();
  }

  function renderMethod(app, tabParam) {
    setKeyHandler(null);
    app.innerHTML = `<div class="e2s-wrap">${renderTopBar('method', '方法论')}<div class="e2s-sheet">加载方法论中…</div></div>`;
    bindHomeLink(app);
    ensureMethods(() => {
      const m = window.E2_METHODS;
      if (!m) { app.querySelector('.e2s-sheet').textContent = '方法论数据加载失败'; return; }
      const tab = ['reading', 'small3', 'syntax'].includes(tabParam) ? tabParam : 'reading';
      let content = '';

      if (tab === 'reading') {
        const r = m.reading;
        content = `
          <p class="e2g-intro">${esc(r.intro)}</p>
          <div class="e2g-steps">
            ${r.steps.map(s => `<div class="e2g-step"><div class="e2g-step-k">${esc(s.k)}</div><div class="e2g-step-t">${esc(s.title)}</div><div class="e2g-step-d">${esc(s.desc)}</div></div>`).join('')}
          </div>
          <div class="e2g-sec-h"><span>六大题型实战打法</span><a class="e2s-icon-btn" href="#/e2/roam/reading">刷全部阅读 →</a></div>
          ${r.types.map(t => `
            <div class="e2g-card">
              <div class="e2g-card-hd">
                <span class="e2g-card-title">${esc(t.name)}</span>
                <a class="e2s-icon-btn" href="${t.drillHash}">刷此题型 →</a>
              </div>
              <div class="e2s-ex-row"><span class="e2s-ex-lbl">识别</span>${esc(t.signal)}</div>
              <div class="e2s-ex-row" style="margin-top:4px"><span class="e2s-ex-lbl">打法</span>${esc(t.method)}</div>
            </div>
          `).join('')}
        `;
      } else if (tab === 'small3') {
        const s3 = m.small3;
        content = `
          <p class="e2g-intro">${esc(s3.intro)}</p>
          <div class="e2g-sec-h"><span>完形填空（10 分）· 五大攻略</span><a class="e2s-icon-btn" href="#/e2/roam/cloze">刷完形切片 →</a></div>
          <div class="e2g-card">
            <div class="e2s-ex-row">${esc(s3.cloze.rule)}</div>
            <div style="margin-top:10px;font-size:12.5px;font-weight:700;color:var(--ok)">红花词（高频正确选项）</div>
            <div class="e2g-tags">${s3.cloze.redWords.map(w => `<span class="e2g-tag-ok">${esc(w)}</span>`).join('')}</div>
            <div style="font-size:12.5px;font-weight:700;color:var(--bad)">绿叶词（高频陪跑干扰）</div>
            <div class="e2g-tags">${s3.cloze.greenWords.map(w => `<span class="e2g-tag-bad">${esc(w)}</span>`).join('')}</div>
            <div style="font-size:12.5px;font-weight:700;color:var(--ink);margin-top:8px">11 大核心介词（4A + 3O + TW BF）</div>
            ${s3.cloze.preps.map(p => `<div class="e2s-ex-row" style="margin-top:4px"><span class="e2s-ex-lbl">${esc(p.k)}</span>${esc(p.v)}</div>`).join('')}
          </div>
          <details class="e2w-acc">
            <summary><span>高频固定搭配（${s3.cloze.phrases.length} 条）</span><span class="e2s-tag">展开 ▾</span></summary>
            <div class="e2w-acc-body">
              <div class="e2g-kv">${s3.cloze.phrases.map(([k, v]) => `<div class="e2g-kv-item"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
            </div>
          </details>
          <details class="e2w-acc">
            <summary><span>高频熟词僻义（${s3.cloze.polysemy.length} 条）</span><span class="e2s-tag">展开 ▾</span></summary>
            <div class="e2w-acc-body">
              <div class="e2g-kv">${s3.cloze.polysemy.map(([k, v]) => `<div class="e2g-kv-item"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
            </div>
          </details>

          <div class="e2g-sec-h"><span>新题型（10 分）· 两大口诀</span><a class="e2s-icon-btn" href="#/e2/roam/partb">刷新题型切片 →</a></div>
          ${s3.partb.map(pb => `
            <div class="e2g-card">
              <div class="e2g-card-hd">
                <span class="e2g-card-title">${esc(pb.name)}</span>
                <a class="e2s-icon-btn" href="${pb.drillHash}">刷此题型 →</a>
              </div>
              <div style="font-size:13px;font-weight:700;color:var(--acc);margin-bottom:6px">${esc(pb.mantra)}</div>
              <ol class="e2s-hint-steps">${pb.steps.map(st => `<li>${esc(st)}</li>`).join('')}</ol>
            </div>
          `).join('')}

          <div class="e2g-sec-h"><span>英译汉（15 分）· 三步与词法三招</span><a class="e2s-icon-btn" href="#/e2/trans">刷长难句精翻 →</a></div>
          <div class="e2g-card">
            ${s3.translation.steps.map(st => `<div class="e2s-ex-row">${esc(st)}</div>`).join('')}
            <div style="margin-top:8px">
              ${s3.translation.tricks.map(t => `<div class="e2s-ex-row" style="margin-top:5px"><span class="e2s-ex-lbl">${esc(t.k)}</span>${esc(t.v)}</div>`).join('')}
            </div>
          </div>
        `;
      } else {
        const sy = m.syntax;
        content = `
          <p class="e2g-intro">${esc(sy.intro)}</p>
          <div class="e2g-steps">
            ${sy.steps.map(s => `<div class="e2g-step"><div class="e2g-step-k">${esc(s.k)}</div><div class="e2g-step-d">${esc(s.desc)}</div></div>`).join('')}
          </div>
          <div class="e2g-sec-h"><span>词汇实战三法</span><a class="e2s-icon-btn" href="#/e2/vocab">去生词闪卡 →</a></div>
          ${sy.vocabMethods.map(v => `<div class="e2g-card"><div class="e2g-card-title" style="margin-bottom:4px">${esc(v.k)}</div><div class="e2s-ex-row" style="color:var(--soft)">${esc(v.v)}</div></div>`).join('')}
        `;
      }

      app.innerHTML = `
        <div class="e2s-wrap">
          ${renderTopBar('method', '方法论')}
          <div class="e2w-subtabs">
            ${m.tabs.map(t => `<a class="e2s-pill ${tab === t.id ? 'is-on' : ''}" href="#/e2/method/${t.id}" style="text-decoration:none">${esc(t.label)}</a>`).join('')}
          </div>
          <article class="e2s-sheet">${content}</article>
        </div>
      `;
      bindHomeLink(app);
    });
  }

  function renderWriting(app, tabParam, subIdx) {
    setKeyHandler(null);
    app.innerHTML = `<div class="e2s-wrap">${renderTopBar('writing', '作文 25分')}<div class="e2s-sheet">加载英语二作文体系中…</div></div>`;
    bindHomeLink(app);
    ensureWR2(() => {
      const W = window.WR2;
      if (!W) { app.querySelector('.e2s-sheet').textContent = '作文数据加载失败'; return; }
      const tab = ['core', 'drill', 'tpl', 'practice', 'samples'].includes(tabParam) ? tabParam : 'core';
      const subTabs = [
        { id: 'core', label: `核心句库 (${W.core.length})` },
        { id: 'drill', label: `挖空默写 (${W.drill.length})` },
        { id: 'tpl', label: `大小模板 (${W.small.length + W.big.length})` },
        { id: 'practice', label: `实战练笔 (${W.preds.length})` },
        { id: 'samples', label: `高分范文 (${Object.keys(W.samples).length})` }
      ];

      let body = '';
      if (tab === 'core') {
        body = W.core.map((c, i) => `
          <details class="e2w-acc" ${i === 0 ? 'open' : ''}>
            <summary><span>${esc(c.no)} · ${esc(cleanBrand(c.title))}</span><span class="e2s-tag">${esc(cleanBrand(c.tag))}</span></summary>
            <div class="e2w-acc-body">${cleanBrand(c.html)}</div>
          </details>
        `).join('');
      } else if (tab === 'tpl') {
        const allT = [...W.small.map(x => ({ ...x, grp: '小作文 10分' })), ...W.big.map(x => ({ ...x, grp: '大作文 15分' }))];
        body = allT.map((c, i) => `
          <details class="e2w-acc" ${i === 0 ? 'open' : ''}>
            <summary><span>${esc(c.grp)} · ${esc(cleanBrand(c.title))}</span><span class="e2s-tag">${esc(cleanBrand(c.tag))}</span></summary>
            <div class="e2w-acc-body">${cleanBrand(c.html)}</div>
          </details>
        `).join('');
      } else if (tab === 'drill') {
        const idx = Math.max(0, Math.min(W.drill.length - 1, parseInt(subIdx, 10) || 0));
        const d = W.drill[idx];
        body = `
          <article class="e2s-sheet">
            <div class="e2s-meta">
              <div class="e2s-meta-l">
                <span class="e2s-tag">挖空默写 · ${idx + 1} / ${W.drill.length}</span>
                <span class="e2s-arch">${esc(cleanBrand(d.zh))}</span>
              </div>
              ${canSpeak() ? `<button class="e2s-icon-btn" data-say-drill>${ICON.audio}<span>朗读整句</span></button>` : ''}
            </div>
            <div class="e2s-passage">${esc(d.s).replace('___', '<span class="e2s-blank" id="e2w-d-slot">___</span>')}</div>
            <input class="e2w-drill-in" id="e2w-d-in" placeholder="输入空缺的英文词或短语，按 Enter 检查…" autocomplete="off" spellcheck="false" />
            <div id="e2w-d-res" style="font-size:13.5px;min-height:22px;margin-bottom:8px"></div>
            <div class="e2s-actions">
              <button class="e2s-btn-sec" data-drill-show>看答案</button>
              <div style="display:flex;gap:8px">
                <button class="e2s-btn-sec" data-drill-prev>← 上一句</button>
                <button class="e2s-btn-pri" data-drill-next>下一句 →</button>
              </div>
            </div>
          </article>
        `;
      } else if (tab === 'practice') {
        const idx = Math.max(0, Math.min(W.preds.length - 1, parseInt(subIdx, 10) || 0));
        const pr = W.preds[idx];
        const drafts = loadJSON('e2.wr2.drafts', {});
        const draftTxt = drafts[pr.id] || '';
        const wc = draftTxt.trim() ? draftTxt.trim().split(/\s+/).length : 0;
        const sample = pr.sample && W.samples[pr.sample];
        body = `
          <div class="e2s-rail" style="margin-bottom:12px">
            ${W.preds.map((p, i) => `<button class="e2s-pill ${i === idx ? 'is-on' : ''}" data-p-idx="${i}">${esc(p.no)} ${esc(cleanBrand(p.title).slice(0, 10))}</button>`).join('')}
          </div>
          <article class="e2s-sheet">
            <div class="e2s-meta">
              <div class="e2s-meta-l">
                <span class="e2s-tag">${esc(pr.kind === 'big' ? '大作文 15分' : '小作文 10分')} · ${esc(cleanBrand(pr.type))}</span>
                <span class="e2s-arch">${esc(cleanBrand(pr.title))}</span>
              </div>
              <span class="e2s-stat" id="e2w-wc">${wc} 词</span>
            </div>
            <div class="e2s-passage" style="font-family:var(--sans);font-size:14.5px;line-height:1.7">
              <div style="font-weight:600;margin-bottom:6px">${esc(cleanBrand(pr.cn))}</div>
              <div style="font-family:Georgia,serif;color:var(--soft)">${esc(pr.dir || '')}</div>
              ${pr.data ? `<div style="margin-top:8px;font-size:13px;color:var(--acc)">数据要点：${esc(pr.data)}</div>` : ''}
            </div>
            ${pr.think ? `<div class="e2s-ex-row" style="margin-bottom:10px"><span class="e2s-ex-lbl">审题思路</span>${esc(cleanBrand(pr.think))}</div>` : ''}
            <textarea class="e2s-ta" id="e2w-draft" style="min-height:160px;font-family:Georgia,serif" placeholder="在此模拟考场写作（自动保存，实时统计词数）…">${esc(draftTxt)}</textarea>
            ${pr.checks && pr.checks.length ? `
              <div style="font-size:12.5px;font-weight:700;color:var(--ink);margin-top:6px">交卷自查清单</div>
              <ul class="e2w-checks">${pr.checks.map(ck => `<li><label><input type="checkbox" /><span>${esc(cleanBrand(ck))}</span></label></li>`).join('')}</ul>
            ` : ''}
            ${sample ? `
              <details class="e2w-acc">
                <summary><span>对照参考范文</span><span class="e2s-tag">展开 ▾</span></summary>
                <div class="e2w-acc-body">
                  <div class="e2w-sample-en">${esc(sample.en)}</div>
                  ${sample.zh ? `<div style="font-size:13.5px;color:var(--soft);line-height:1.7">${esc(sample.zh)}</div>` : ''}
                </div>
              </details>
            ` : ''}
          </article>
        `;
      } else {
        const entries = Object.entries(W.samples);
        body = entries.map(([k, s]) => `
          <details class="e2w-acc">
            <summary>
              <span>${esc(k.startsWith('l-') ? '小作文' : '大作文')} · ${esc(cleanBrand(s.title))}</span>
              <span class="e2s-tag">展开 ▾</span>
            </summary>
            <div class="e2w-acc-body">
              ${canSpeak() ? `<button class="e2s-icon-btn" style="margin-bottom:8px" data-say-sample="${esc(k)}">${ICON.audio}<span>朗读范文</span></button>` : ''}
              <div class="e2w-sample-en">${esc(s.en)}</div>
              ${s.zh ? `<div style="font-size:13.5px;color:var(--soft);line-height:1.7">${esc(s.zh)}</div>` : ''}
            </div>
          </details>
        `).join('');
      }

      app.innerHTML = `
        <div class="e2s-wrap">
          ${renderTopBar('writing', '作文 25分')}
          <div class="e2w-subtabs">
            ${subTabs.map(t => `<a class="e2s-pill ${tab === t.id ? 'is-on' : ''}" href="#/e2/writing/${t.id}" style="text-decoration:none">${esc(t.label)}</a>`).join('')}
          </div>
          ${body}
        </div>
      `;
      bindHomeLink(app);

      // Interactive bindings for Writing sub-tabs
      if (tab === 'core' || tab === 'tpl') {
        app.querySelectorAll('.wsent .en').forEach(el => {
          el.style.cursor = 'pointer';
          el.title = '点击朗读此句';
          el.onclick = () => speakText(el.textContent);
        });
      } else if (tab === 'drill') {
        const idx = Math.max(0, Math.min(W.drill.length - 1, parseInt(subIdx, 10) || 0));
        const d = W.drill[idx];
        const inp = app.querySelector('#e2w-d-in');
        const slot = app.querySelector('#e2w-d-slot');
        const res = app.querySelector('#e2w-d-res');
        const check = () => {
          const v = (inp.value || '').trim().toLowerCase();
          const ans = String(d.a || '').trim().toLowerCase();
          if (!v) return;
          if (v === ans) {
            slot.textContent = d.a;
            slot.className = 'e2s-blank is-ok';
            res.innerHTML = `<span style="color:var(--ok);font-weight:700">✓ 正确！</span> ${esc(d.a)}`;
          } else {
            slot.textContent = d.a;
            slot.className = 'e2s-blank is-bad';
            res.innerHTML = `<span style="color:var(--bad);font-weight:700">✗ 参考答案：</span><b>${esc(d.a)}</b>`;
          }
        };
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); check(); } };
        const sayBtn = app.querySelector('[data-say-drill]');
        if (sayBtn) sayBtn.onclick = () => speakText(d.s.replace('___', d.a));
        app.querySelector('[data-drill-show]').onclick = () => {
          slot.textContent = d.a;
          slot.className = 'e2s-blank is-ok';
          res.innerHTML = `参考答案：<b>${esc(d.a)}</b>`;
        };
        app.querySelector('[data-drill-prev]').onclick = () => renderWriting(app, 'drill', (idx - 1 + W.drill.length) % W.drill.length);
        app.querySelector('[data-drill-next]').onclick = () => renderWriting(app, 'drill', (idx + 1) % W.drill.length);
      } else if (tab === 'practice') {
        const idx = Math.max(0, Math.min(W.preds.length - 1, parseInt(subIdx, 10) || 0));
        const pr = W.preds[idx];
        const ta = app.querySelector('#e2w-draft');
        const wcEl = app.querySelector('#e2w-wc');
        ta.oninput = () => {
          const all = loadJSON('e2.wr2.drafts', {});
          all[pr.id] = ta.value;
          saveJSON('e2.wr2.drafts', all);
          const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
          wcEl.textContent = `${n} 词`;
        };
        app.querySelectorAll('[data-p-idx]').forEach(b => {
          b.onclick = () => renderWriting(app, 'practice', parseInt(b.getAttribute('data-p-idx'), 10));
        });
      } else if (tab === 'samples') {
        app.querySelectorAll('[data-say-sample]').forEach(b => {
          b.onclick = () => {
            const s = W.samples[b.getAttribute('data-say-sample')];
            if (s && s.en) speakText(s.en);
          };
        });
      }
    });
  }

  window.renderE2Slice = function (hash) {
    closePop();
    const app = getApp();
    if (!app) return;
    if (!window.E2_SLICES) {
      app.innerHTML = '<div class="e2s-wrap"><div class="e2s-sheet">英语二切片索引加载中…</div></div>';
      return;
    }
    ensurePilot();
    const clean = String(hash || location.hash || '#/e2/roam').replace(/^#\/?/, '');
    const parts = clean.split('/').map(p => { try { return decodeURIComponent(p); } catch { return p; } });
    const sub = parts[1] || 'roam';
    if (sub === 'method') renderMethod(app, parts[2]);
    else if (sub === 'writing') renderWriting(app, parts[2], parts[3]);
    else if (sub === 'pilot') renderPilot(app, parts[2]);
    else if (sub === 'year') renderYear(app, parts[2], 0);
    else if (sub === 'trans') renderTrans(app, parts[2]);
    else if (sub === 'vocab') renderVocab(app, '', 'list');
    else if (sub === 'wrong') renderWrong(app);
    else renderRoam(app, parts[2] || 'all', parts[3] || 'all');
  };
})();
