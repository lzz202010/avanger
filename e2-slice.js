/* ── E2 Atomic-First Slicing Engine ─────────────────────────────────── */
(function () {
  'use strict';

  const LS_MYANS = 'e2.myans';
  const LS_VOCAB = 'e2.vocab.v1';
  const LS_WRONG = 'e2.wrong.v1';
  const LS_SLICE = 'e2.slice.v1';
  const LS_TRANS = 'e2.trans.v1';

  const SEC_CN = { reading: '阅读理解', cloze: '完形填空', partb: '新题型' };

  const BRIDGE_MAP = {
    '同义替换': { tag: '跨科联动 · 逻辑', text: '同义替换本质是概念外延保持不变的等价改写，与管综逻辑"偷换概念"考点互为镜像。' },
    '细节定位': { tag: '跨科联动 · 写作', text: '精准定位修饰限定词与数据范围，对应论证有效性分析中的"以偏概全 / 论据失真"识别。' },
    '因果与对比': { tag: '跨科联动 · 逻辑', text: '因果倒置、强加因果与对比转折，与管综逻辑因果谬误、削弱题高度同构。' },
    '跨句跨段推断': { tag: '跨科联动 · 逻辑', text: '跨句整合前提推出温和结论，避免过度推理（"未必推出"陷阱）。' },
    '态度与主旨': { tag: '跨科联动 · 写作', text: '识别作者立场与让步转折结构，可直接迁移为英语二大作文/中文论说文的立意骨架。' },
    '词义与例证': { tag: '跨科联动 · 逻辑', text: '例证服务于前文论点——分清"论点句"与"论据句"是阅读与论证分析的共同基本功。' },
    '语境语义推断': { tag: '跨科联动 · 逻辑', text: '利用已知主干与情感极性锁定未知词，等价于闭环条件下的排除法。' },
    '固定与动宾搭配': { tag: '跨科联动 · 写作', text: '地道动宾/介词搭配可直接收入大作文语料库，提升语言表达准确度。' },
    '逻辑衔接': { tag: '跨科联动 · 逻辑', text: '转折/让步/因果/递进连接词是英汉双语的通用逻辑路标。' },
    '词义辨析': { tag: '跨科联动 · 写作', text: '区分近义词的语域与感情色彩，避免写作中中式直译导致的用词不当。' },
    '小标题与主旨': { tag: '跨科联动 · 写作', text: '提炼段落中心词与高频抽象名词，训练段落主题句（Topic Sentence）概括力。' },
    '人物与细节对应': { tag: '跨科联动 · 数学', text: '人名-观点-事件的多维匹配，与管综分析推理"元素对应"完全一致。' }
  };

  function getVer() {
    return (window.UFILES && window.UFILES.b) || '26120801';
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toastMsg(msg) {
    if (typeof window.toast === 'function') window.toast(msg);
  }

  function getApp() {
    return document.getElementById('app');
  }

  function getMyAns() { return loadJSON(LS_MYANS, {}); }
  function setMyAns(y, n, letter) {
    const all = getMyAns();
    if (!all[y]) all[y] = {};
    all[y][n] = letter;
    saveJSON(LS_MYANS, all);
  }

  function getVocab() {
    const arr = loadJSON(LS_VOCAB, []);
    return Array.isArray(arr) ? arr : [];
  }

  function getWrongIds() {
    const w = loadJSON(LS_WRONG, {});
    return (w && typeof w === 'object' && !Array.isArray(w)) ? w : {};
  }
  function setWrongFlag(id, flag) {
    const w = getWrongIds();
    if (flag) w[id] = Date.now();
    else delete w[id];
    saveJSON(LS_WRONG, w);
  }

  function getSliceState() {
    const st = loadJSON(LS_SLICE, {});
    return Object.assign({ seen: {}, remQueue: [], lastArch: null, sec: 'all', arch: 'all' }, st);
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
      lw.replace(/ies$/, 'y'),
      lw.replace(/ied$/, 'y'),
      lw.replace(/es$/, ''),
      lw.replace(/s$/, ''),
      lw.replace(/ed$/, ''),
      lw.replace(/ed$/, 'e'),
      lw.replace(/ing$/, ''),
      lw.replace(/ing$/, 'e')
    ];
    for (const st of stems) {
      if (st.length >= 2 && g[st]) return { key: st, entry: g[st] };
    }
    return { key: lw, entry: null };
  }

  function formatGloss(entry) {
    if (!entry) return '词库未收录该词，可点击加入生词本并补充笔记';
    if (typeof entry === 'string') return entry;
    const parts = [];
    if (entry.ph) parts.push(`[${entry.ph}]`);
    if (entry.pos) parts.push(entry.pos);
    if (entry.cn) parts.push(entry.cn);
    if (entry.zh) parts.push(entry.zh);
    if (entry.def) parts.push(entry.def);
    return parts.join(' ') || JSON.stringify(entry);
  }

  function wrapWords(htmlStr) {
    return String(htmlStr || '').replace(/(<[^>]+>)|([A-Za-z][A-Za-z'-]{1,})/g, (m, tag, word) => {
      if (tag) return tag;
      return `<span class="e2s-word" data-w="${esc(word)}">${esc(word)}</span>`;
    });
  }

  function renderParaHtml(pObj, revealed) {
    let txt = pObj.text || '';
    if (revealed && Array.isArray(pObj.hlSents) && pObj.hlSents.length) {
      const sents = txt.split(/(?<=[.?!]["”’)]?)\s+(?=[A-Z“"(<\[0-9])/);
      txt = sents.map((s, idx) => {
        const sNum = idx + 1;
        const inner = wrapWords(esc(s));
        return pObj.hlSents.includes(sNum) ? `<span class="e2s-hl">${inner}</span>` : inner;
      }).join(' ');
    } else {
      txt = wrapWords(esc(txt));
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
    pop.style.left = Math.max(12, Math.min(window.innerWidth - 332, rect.left)) + 'px';
    pop.style.top = Math.min(window.innerHeight - 170, rect.bottom + 8) + 'px';
    pop.innerHTML = `
      <div class="e2s-pop-hd">
        <span class="e2s-pop-word">${esc(word)}</span>
        <button class="e2s-btn-sm" data-pop-close>×</button>
      </div>
      <div class="e2s-pop-gloss">正在查词…</div>
      <div class="e2s-pop-act">
        <button class="e2s-btn-pri" data-pop-add>+ 加入生词本</button>
      </div>
    `;
    document.body.appendChild(pop);

    pop.querySelector('[data-pop-close]').onclick = closePop;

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
      } else {
        addBtn.onclick = () => {
          const cur = getVocab();
          cur.unshift({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            word,
            key,
            sentence: el.closest('.e2s-para, .e2s-context, .e2s-stem')?.textContent?.trim().slice(0, 240) || '',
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
          toastMsg(`已收录 "${word}" 到生词本`);
        };
      }
    });
  }

  function renderNavBar(activeTab, statText) {
    const tabs = [
      { id: 'roam', label: '随机切片', hash: '#/e2/roam' },
      { id: 'year', label: '真题年份', hash: '#/e2/year/2025' },
      { id: 'trans', label: '长难句精翻', hash: '#/e2/trans' },
      { id: 'vocab', label: '生词本', hash: '#/e2/vocab' },
      { id: 'wrong', label: '错题本', hash: '#/e2/wrong' }
    ];
    return `
      <div class="e2s-bar">
        <a class="e2s-back" href="#/" data-e2-home>← 英语首页</a>
        <div class="e2s-nav">
          ${tabs.map(t => `<a class="e2s-tab ${activeTab === t.id ? 'is-on' : ''}" href="${t.hash}">${t.label}</a>`).join('')}
        </div>
        <span class="e2s-stat">${esc(statText)}</span>
      </div>
    `;
  }

  function pickNextSlice(pool, st) {
    if (!pool.length) return null;
    if (st.remQueue && st.remQueue.length) {
      const remId = st.remQueue[0];
      const hit = pool.find(it => it.id === remId) || window.E2_SLICES.items.find(it => it.id === remId);
      if (hit) return hit;
    }
    const unseen = pool.filter(it => !st.seen[it.id]);
    const candidates = unseen.length ? unseen : pool;
    const byArch = {};
    candidates.forEach(it => {
      if (!byArch[it.arch]) byArch[it.arch] = [];
      byArch[it.arch].push(it);
    });
    const archKeys = Object.keys(byArch).filter(k => k !== st.lastArch);
    const chosenArchList = archKeys.length ? archKeys : Object.keys(byArch);
    const pickedArch = chosenArchList[Math.floor(Math.random() * chosenArchList.length)];
    const bucket = byArch[pickedArch];
    return bucket[Math.floor(Math.random() * bucket.length)];
  }

  function renderSliceCard(app, item, ctx) {
    const myans = getMyAns();
    const picked = (myans[item.y] && myans[item.y][item.n]) || ctx.tempPicked || '';
    const revealed = !!picked;
    const isCorrect = revealed && picked === item.ans;
    const wrongMap = getWrongIds();
    const isWrong = !!wrongMap[item.id];
    const st = getSliceState();

    let contextHtml = '';
    if (item.sec === 'reading' || (item.sec === 'partb' && item.paras)) {
      contextHtml = (item.paras || []).map(p => renderParaHtml(p, revealed)).join('');
    } else if (item.sec === 'cloze') {
      let sh = item.sliceHtml || '';
      if (revealed) {
        sh = sh.replace('<span class="e2s-blank">___</span>', `<span class="e2s-blank">${esc(item.ansWord || item.ans)}</span>`);
      }
      contextHtml = `<div class="e2s-para">${wrapWords(sh)}</div>`;
    } else if (item.sec === 'partb') {
      contextHtml = `<div class="e2s-para"><span class="e2s-pidx">备选池</span>点击下方最匹配的段落标题或人物观点：</div>`;
    }

    const optsList = item.sec === 'partb'
      ? (item.pool || []).map(o => ({ k: o.k, t: o.t }))
      : (item.opts || []).map(raw => {
          const m = String(raw).match(/^([A-Z])[.\s、]+([\s\S]*)$/);
          return m ? { k: m[1], t: m[2] } : { k: raw.slice(0, 1), t: raw };
        });

    const wEntries = Object.entries(item.w || {});
    const bridge = BRIDGE_MAP[item.arch];

    const remBanner = (st.remQueue && st.remQueue.length && ctx.mode === 'roam')
      ? `<div class="e2s-rem"><span>同源错题追击 · ${esc(item.arch)} · 队列剩余 ${st.remQueue.length} 题</span><button data-skip-rem>跳过追击</button></div>`
      : '';

    app.innerHTML = `
      <div class="e2s-wrap">
        ${ctx.headerHtml}
        ${ctx.filterHtml || ''}
        ${remBanner}
        <div class="e2s-card">
          <div class="e2s-meta">
            <div class="e2s-meta-left">
              <span class="e2s-badge">${item.y} · ${esc(SEC_CN[item.sec] || item.sec)} · 第 ${item.n} 题</span>
              <span class="e2s-arch">${esc(item.arch)}</span>
            </div>
            <button class="e2s-btn-sm" data-toggle-full>展开全文 ▾</button>
          </div>
          <div class="e2s-context">${contextHtml}</div>
          <div id="e2s-full-box"></div>
          ${item.stem ? `<div class="e2s-stem">${wrapWords(esc(item.stem))}</div>` : ''}
          <div class="e2s-opts">
            ${optsList.map(o => {
              let cls = 'e2s-opt';
              if (revealed) {
                if (o.k === item.ans) cls += ' is-ok';
                else if (o.k === picked) cls += ' is-bad';
              }
              return `<button class="${cls}" data-opt="${esc(o.k)}" ${revealed ? 'disabled' : ''}>
                <span class="e2s-opt-k">${esc(o.k)}</span>
                <span>${esc(o.t)}</span>
              </button>`;
            }).join('')}
          </div>
          ${revealed ? `
            <div class="e2s-explain">
              <div class="e2s-verdict">
                <span class="e2s-verdict-tag ${isCorrect ? 'is-ok' : 'is-bad'}">
                  ${isCorrect ? '✓ 回答正确' : `✗ 错选 ${picked}，正确答案 ${item.ans}`}
                </span>
                <button class="e2s-btn-sm" data-toggle-wrong>${isWrong ? '★ 已在错题本' : '☆ 记入错题本'}</button>
              </div>
              ${item.loc ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">原文定位</span>${esc(item.loc)}</div>` : ''}
              ${item.key ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">解题关键</span>${esc(item.key)}</div>` : ''}
              ${item.dwhy ? `<div class="e2s-ex-row"><span class="e2s-ex-lbl">命题解析</span>${esc(item.dwhy)}</div>` : ''}
              ${wEntries.length ? `<div class="e2s-wchips">${wEntries.map(([k, v]) => `<button class="e2s-wchip" data-w="${esc(k)}"><b>${esc(k)}</b> · ${esc(v)}</button>`).join('')}</div>` : ''}
              ${bridge ? `<div class="know-bridge"><div class="kb-tag">${esc(bridge.tag)}</div><div class="kb-body">${esc(bridge.text)}</div></div>` : ''}
              <div class="e2s-actions">
                <button class="e2s-btn-sec" data-same-arch>同题型再练一题</button>
                <button class="e2s-btn-pri" data-next-slice>${ctx.nextLabel || '下一道切片 →'}</button>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    // Bind home button cleanly
    const homeBtn = app.querySelector('[data-e2-home]');
    if (homeBtn) homeBtn.onclick = e => { e.preventDefault(); if (typeof window.goE2Home === 'function') window.goE2Home(); else location.hash = '#/'; };

    // Bind clickable English words
    app.querySelectorAll('.e2s-word, .e2s-wchip').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        if (el.closest('.e2s-blank, .e2s-opt')) return;
        const w = el.getAttribute('data-w');
        if (w) showWordPop(el, w, item);
      };
    });

    // Skip remediation
    const skipRem = app.querySelector('[data-skip-rem]');
    if (skipRem) skipRem.onclick = () => {
      const cur = getSliceState();
      cur.remQueue = [];
      saveSliceState(cur);
      ctx.onNext();
    };

    // Expand full passage lazily
    const fullBtn = app.querySelector('[data-toggle-full]');
    const fullBox = app.querySelector('#e2s-full-box');
    if (fullBtn && fullBox) {
      fullBtn.onclick = () => {
        if (fullBox.innerHTML) {
          fullBox.innerHTML = '';
          fullBtn.textContent = '展开全文 ▾';
          return;
        }
        fullBtn.textContent = '加载全文…';
        ensureYearData(item.y, dy => {
          if (!dy) { fullBtn.textContent = '全文加载失败'; return; }
          const u = (dy.units || []).find(x => x.id === item.unitId) || (dy.units || []).find(x => x.sec === item.sec);
          const paras = (u && u.passage) || [];
          const targetIdxs = new Set((item.paras || []).map(p => p.idx));
          fullBtn.textContent = '收起全文 ▴';
          fullBox.innerHTML = `<div class="e2s-full">${paras.map((p, idx) => `<div class="e2s-full-p ${targetIdxs.has(idx) ? 'is-target' : ''}"><b>[P${idx + 1}]</b> ${esc(p.replace(/<[^>]+>/g, ''))}</div>`).join('')}</div>`;
        });
      };
    }

    // Bind options
    app.querySelectorAll('[data-opt]').forEach(btn => {
      btn.onclick = () => {
        const k = btn.getAttribute('data-opt');
        setMyAns(item.y, item.n, k);
        const cur = getSliceState();
        cur.seen[item.id] = 1;
        cur.lastArch = item.arch;
        if (cur.remQueue && cur.remQueue[0] === item.id) cur.remQueue.shift();

        if (k !== item.ans) {
          setWrongFlag(item.id, true);
          // Push 2 homologous unseen items of the same archetype
          const allItems = window.E2_SLICES.items || [];
          const homo = allItems.filter(x => x.id !== item.id && x.arch === item.arch && !cur.seen[x.id]);
          const fallbackHomo = homo.length ? homo : allItems.filter(x => x.id !== item.id && x.arch === item.arch);
          const picks = fallbackHomo.sort(() => Math.random() - 0.5).slice(0, 2).map(x => x.id);
          const existing = new Set(cur.remQueue || []);
          picks.forEach(pid => { if (!existing.has(pid)) cur.remQueue.push(pid); });
          toastMsg(`已加入错题本，为你安排 ${picks.length} 道同源「${item.arch}」追击`);
        }
        saveSliceState(cur);
        ctx.tempPicked = k;
        renderSliceCard(app, item, ctx);
      };
    });

    // Wrong toggle
    const wBtn = app.querySelector('[data-toggle-wrong]');
    if (wBtn) wBtn.onclick = () => {
      const next = !getWrongIds()[item.id];
      setWrongFlag(item.id, next);
      wBtn.textContent = next ? '★ 已在错题本' : '☆ 记入错题本';
    };

    // Next / same archetype
    const nextBtn = app.querySelector('[data-next-slice]');
    if (nextBtn) nextBtn.onclick = () => ctx.onNext();
    const sameBtn = app.querySelector('[data-same-arch]');
    if (sameBtn) sameBtn.onclick = () => {
      location.hash = `#/e2/roam/${encodeURIComponent(item.sec)}/${encodeURIComponent(item.arch)}`;
    };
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
      { k: 'all', label: '全部题型' },
      { k: 'reading', label: '阅读理解' },
      { k: 'cloze', label: '完形填空' },
      { k: 'partb', label: '新题型' }
    ];

    const archList = (data.meta.archetypes || []).filter(a => sec === 'all' || a.sec === sec);

    const filterHtml = `
      <div class="e2s-filters">
        ${secFilters.map(f => `<button class="e2s-pill ${sec === f.k && arch === 'all' ? 'is-on' : ''}" data-f-sec="${f.k}">${f.label}</button>`).join('')}
        ${archList.map(a => `<button class="e2s-pill ${arch === a.arch ? 'is-on' : ''}" data-f-sec="${a.sec}" data-f-arch="${esc(a.arch)}">${esc(a.arch)}</button>`).join('')}
      </div>
    `;

    renderSliceCard(app, item, {
      mode: 'roam',
      headerHtml: renderNavBar('roam', `已刷 ${seenCount} / ${data.meta.total}`),
      filterHtml,
      nextLabel: '下一道切片 →',
      onNext: () => renderRoam(app, sec, arch)
    });

    app.querySelectorAll('[data-f-sec]').forEach(b => {
      b.onclick = () => {
        const s = b.getAttribute('data-f-sec');
        const a = b.getAttribute('data-f-arch');
        if (a) location.hash = `#/e2/roam/${encodeURIComponent(s)}/${encodeURIComponent(a)}`;
        else location.hash = s === 'all' ? '#/e2/roam' : `#/e2/roam/${encodeURIComponent(s)}`;
      };
    });
  }

  function renderYear(app, yearNum, qIndex) {
    const data = window.E2_SLICES;
    const y = Math.min(2025, Math.max(2010, parseInt(yearNum, 10) || 2025));
    const pool = data.items.filter(it => it.y === y);
    const idx = Math.max(0, Math.min(pool.length - 1, qIndex || 0));
    const item = pool[idx];

    const years = [];
    for (let yr = 2025; yr >= 2010; yr--) years.push(yr);

    const filterHtml = `
      <div class="e2s-filters">
        ${years.map(yr => `<button class="e2s-pill ${yr === y ? 'is-on' : ''}" data-yr="${yr}">${yr}</button>`).join('')}
      </div>
      <div class="e2s-filters">
        ${pool.map((q, i) => `<button class="e2s-pill ${i === idx ? 'is-on' : ''}" data-qi="${i}">${q.n}</button>`).join('')}
      </div>
    `;

    renderSliceCard(app, item, {
      mode: 'year',
      headerHtml: renderNavBar('year', `${y} 真题 · ${idx + 1}/${pool.length}`),
      filterHtml,
      nextLabel: idx + 1 < pool.length ? '下一题 →' : '回到第 1 题',
      onNext: () => renderYear(app, y, (idx + 1) % pool.length)
    });

    app.querySelectorAll('[data-yr]').forEach(b => {
      b.onclick = () => { location.hash = `#/e2/year/${b.getAttribute('data-yr')}`; };
    });
    app.querySelectorAll('[data-qi]').forEach(b => {
      b.onclick = () => renderYear(app, y, parseInt(b.getAttribute('data-qi'), 10));
    });
  }

  function renderTrans(app, idxParam) {
    const list = window.E2_SLICES.trans || [];
    const idx = Math.max(0, Math.min(list.length - 1, parseInt(idxParam, 10) || 0));
    const item = list[idx];
    const saved = loadJSON(LS_TRANS, {});

    app.innerHTML = `
      <div class="e2s-wrap">
        ${renderNavBar('trans', `第 ${idx + 1} / ${list.length} 句`)}
        <div class="e2s-card">
          <div class="e2s-meta">
            <div class="e2s-meta-left">
              <span class="e2s-badge">${item.y} · 翻译第 ${item.pIdx} 段第 ${item.sIdx} 句</span>
              <span class="e2s-arch">点击英文单词即时查词</span>
            </div>
            <button class="e2s-btn-sm" data-rand-trans>随机一句</button>
          </div>
          <div class="e2s-context">${wrapWords(esc(item.text))}</div>
          <textarea class="e2s-ta" id="e2s-trans-input" placeholder="输入你的中文翻译（自动保存）…">${esc(saved[item.id] || '')}</textarea>
          <div id="e2s-trans-ref"></div>
          <div class="e2s-actions">
            <button class="e2s-btn-sec" data-show-ref>对照参考译文 & 切分</button>
            <button class="e2s-btn-pri" data-next-trans>下一句 →</button>
          </div>
        </div>
      </div>
    `;

    const homeBtn = app.querySelector('[data-e2-home]');
    if (homeBtn) homeBtn.onclick = e => { e.preventDefault(); if (typeof window.goE2Home === 'function') window.goE2Home(); else location.hash = '#/'; };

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

    app.querySelector('[data-rand-trans]').onclick = () => {
      renderTrans(app, Math.floor(Math.random() * list.length));
    };
    app.querySelector('[data-next-trans]').onclick = () => {
      renderTrans(app, (idx + 1) % list.length);
    };

    app.querySelector('[data-show-ref]').onclick = () => {
      const box = app.querySelector('#e2s-trans-ref');
      box.innerHTML = '<div class="e2s-full">加载参考译文中…</div>';
      ensureYearData(item.y, dy => {
        const u = dy && (dy.units || []).find(x => x.sec === 'translation');
        const refPara = u && u.ref && u.ref[item.pIdx - 1];
        const tip = u && u.note ? u.note : '';
        box.innerHTML = `<div class="e2s-full">
          <div><b>段落参考译文：</b>${esc(refPara || '暂无整段参考译文，可点击句子中的生词逐词查义后自行顺句')}</div>
          ${tip ? `<div style="margin-top:8px;color:var(--ink2)"><b>译点提示：</b>${esc(tip)}</div>` : ''}
        </div>`;
      });
    };
  }

  function renderVocab(app, query) {
    const vocab = getVocab();
    const q = String(query || '').trim().toLowerCase();
    const filtered = q ? vocab.filter(v => (v.word + ' ' + v.gloss).toLowerCase().includes(q)) : vocab;

    app.innerHTML = `
      <div class="e2s-wrap">
        ${renderNavBar('vocab', `共 ${vocab.length} 词`)}
        <input class="e2s-search" id="e2s-v-search" placeholder="搜索生词或中文释义…" value="${esc(query || '')}" />
        ${filtered.length ? filtered.map((v, i) => `
          <div class="e2s-list-item">
            <div>
              <div style="font-weight:700;font-size:15px">${esc(v.word)} <span style="font-weight:400;font-size:12px;color:var(--ink2)">${esc(v.source && v.source.label || '')}</span></div>
              <div style="color:var(--ink2);font-size:13.5px;margin:4px 0">${esc(v.gloss || '')}</div>
              ${v.sentence ? `<div style="font-size:12.5px;color:var(--ink3)">${esc(v.sentence)}</div>` : ''}
            </div>
            <button class="e2s-btn-sm" data-del-v="${esc(v.id || i)}">移除</button>
          </div>
        `).join('') : '<div class="e2s-card">生词本暂无记录。做题时点击任意英文单词即可一键收录！</div>'}
      </div>
    `;

    const homeBtn = app.querySelector('[data-e2-home]');
    if (homeBtn) homeBtn.onclick = e => { e.preventDefault(); if (typeof window.goE2Home === 'function') window.goE2Home(); else location.hash = '#/'; };

    const inp = app.querySelector('#e2s-v-search');
    inp.oninput = () => renderVocab(app, inp.value);

    app.querySelectorAll('[data-del-v]').forEach(b => {
      b.onclick = () => {
        const id = b.getAttribute('data-del-v');
        const next = getVocab().filter((v, idx) => String(v.id || idx) !== id);
        saveJSON(LS_VOCAB, next);
        renderVocab(app, inp.value);
      };
    });
  }

  function renderWrong(app) {
    const items = window.E2_SLICES.items || [];
    const wrongMap = getWrongIds();
    const myans = getMyAns();
    const wrongItems = items.filter(it => {
      if (wrongMap[it.id]) return true;
      const ans = myans[it.y] && myans[it.y][it.n];
      return ans && ans !== it.ans;
    });

    const groups = {};
    wrongItems.forEach(it => {
      if (!groups[it.arch]) groups[it.arch] = [];
      groups[it.arch].push(it);
    });

    app.innerHTML = `
      <div class="e2s-wrap">
        ${renderNavBar('wrong', `共 ${wrongItems.length} 题`)}
        ${wrongItems.length ? Object.entries(groups).map(([arch, list]) => `
          <div class="e2s-card" style="margin-bottom:12px">
            <div class="e2s-meta">
              <div class="e2s-meta-left">
                <span class="e2s-arch">${esc(arch)}</span>
                <span class="e2s-badge">${list.length} 道错题</span>
              </div>
              <button class="e2s-btn-pri" data-drill-arch="${esc(list[0].sec)}|${esc(arch)}">同源专项追击 →</button>
            </div>
            ${list.slice(0, 6).map(it => `
              <div class="e2s-list-item">
                <div><b>${it.y} · 第 ${it.n} 题</b> · ${esc(it.key || it.stem || it.label)}</div>
                <button class="e2s-btn-sm" data-open-item="${it.y}|${it.n}">重做</button>
              </div>
            `).join('')}
          </div>
        `).join('') : '<div class="e2s-card">太棒了，当前没有英语二错题！去「随机切片」开启训练吧。</div>'}
      </div>
    `;

    const homeBtn = app.querySelector('[data-e2-home]');
    if (homeBtn) homeBtn.onclick = e => { e.preventDefault(); if (typeof window.goE2Home === 'function') window.goE2Home(); else location.hash = '#/'; };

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
        const qi = pool.findIndex(it => it.n === n);
        renderYear(app, y, Math.max(0, qi));
      };
    });
  }

  document.addEventListener('click', e => {
    const pop = document.getElementById('e2s-pop');
    if (pop && !pop.contains(e.target) && !e.target.classList.contains('e2s-word') && !e.target.closest('.e2s-wchip')) {
      closePop();
    }
  });

  window.renderE2Slice = function (hash) {
    closePop();
    const app = getApp();
    if (!app) return;
    if (!window.E2_SLICES) {
      app.innerHTML = '<div class="e2s-wrap"><div class="e2s-card">英语二切片索引加载中…</div></div>';
      return;
    }
    const clean = String(hash || location.hash || '#/e2/roam').replace(/^#\/?/, '');
    const parts = clean.split('/').map(p => { try { return decodeURIComponent(p); } catch { return p; } });
    // parts[0] === 'e2'
    const sub = parts[1] || 'roam';
    if (sub === 'year') renderYear(app, parts[2], 0);
    else if (sub === 'trans') renderTrans(app, parts[2]);
    else if (sub === 'vocab') renderVocab(app, '');
    else if (sub === 'wrong') renderWrong(app);
    else renderRoam(app, parts[2] || 'all', parts[3] || 'all');
  };
})();
