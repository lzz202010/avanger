/* avanger · 考研英语二原生 SPA 引擎 (彻底取代 iframe)
   复用 e2/data.js、e2/d/<year>.js (含全量 720 题解析与定位)、e2/vocab.js、e2/gloss.js、e2/gloss-data.js、e2/writing-data.js、e2/figs/*、e2/pdf/*
   完全共享主站三套主题 (swiss / forest / ink)、字体字号、备份恢复与导航体系。 */
(function () {
  'use strict';

  const V_TAG = '26113003';
  const loadedScripts = {};
  function loadScript(src) {
    if (loadedScripts[src]) return loadedScripts[src];
    loadedScripts[src] = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src + (src.includes('?') ? '&' : '?') + 'v=' + V_TAG;
      s.onload = () => res();
      s.onerror = () => { delete loadedScripts[src]; rej(new Error('加载失败: ' + src)); };
      document.head.appendChild(s);
    });
    return loadedScripts[src];
  }

  const ensureIndex = () => window.E2 ? Promise.resolve(window.E2) : loadScript('e2/data.js').then(() => window.E2);
  const ensureVocab = () => window.E2V ? Promise.resolve(window.E2V) : loadScript('e2/vocab.js').then(() => window.E2V);
  const ensureGloss = () => (window.E2GL && window.E2GLOSS_DATA)
    ? Promise.resolve(window.E2GL)
    : Promise.all([
        window.E2GL ? Promise.resolve() : loadScript('e2/gloss.js'),
        window.E2GLOSS_DATA ? Promise.resolve() : loadScript('e2/gloss-data.js')
      ]).then(() => window.E2GL);
  const ensureWR2 = () => window.WR2 ? Promise.resolve(window.WR2) : loadScript('e2/writing-data.js').then(() => window.WR2);
  const ensureYear = y => (window.E2DATA && window.E2DATA[y])
    ? Promise.resolve(window.E2DATA[y])
    : loadScript('e2/d/' + y + '.js').then(() => {
        const p = (window.E2DATA || {})[y];
        if (!p) throw new Error(y + ' 年真题加载失败');
        return p;
      });

  /* ───── 本机状态 (100% 兼容原有 e2.myans / e2.vocab.v1 / e2.wr2.*) ───── */
  const MY = {
    key: 'e2.myans',
    read() { try { return JSON.parse(localStorage.getItem(this.key) || '{}') || {}; } catch (e) { return {}; } },
    get(y) { return this.read()[y] || {}; },
    set(y, n, a) {
      const all = this.read();
      const yk = all[y] = all[y] || {};
      if (!a || yk[n] === a) delete yk[n]; else yk[n] = a;
      try { localStorage.setItem(this.key, JSON.stringify(all)); } catch (e) {}
    },
    clearUnit(y, qs) {
      const all = this.read();
      if (!all[y]) return;
      qs.forEach(q => { delete all[y][String(q.n)]; });
      try { localStorage.setItem(this.key, JSON.stringify(all)); } catch (e) {}
    }
  };
  const NOTES = {
    key: 'e2.notes.v1',
    read() { try { return JSON.parse(localStorage.getItem(this.key) || '{}') || {}; } catch (e) { return {}; } },
    get(id) { return this.read()[id] || ''; },
    set(id, v) {
      const all = this.read();
      if (String(v || '').trim()) all[id] = v; else delete all[id];
      try { localStorage.setItem(this.key, JSON.stringify(all)); } catch (e) {}
    }
  };
  const WR_LS = {
    read(k, d) { try { return Object.assign({}, d, JSON.parse(localStorage.getItem(k) || '{}') || {}); } catch (e) { return Object.assign({}, d); } },
    write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  let e2Stage = 'all', e2WrTab = 'drill', e2DrillGrp = 'all', e2Tick = null;
  const gradedUnits = new Set();

  function dropTimer() {
    clearInterval(e2Tick); e2Tick = null;
    const pop = document.querySelector('.e2-pop');
    if (pop) pop.remove();
  }
  const go = h => { location.hash = h; };
  const wcEn = t => (String(t || '').match(/[A-Za-z'’-]+/g) || []).length;
  const SEC_NAME = { cloze: '完形', reading: '阅读', partb: '新题型', translation: '翻译', writing: '写作' };

  function yearProgress(y, paper) {
    const mine = MY.get(y);
    const done = Object.keys(mine).length;
    let right = 0;
    if (paper && paper.answers) {
      Object.keys(mine).forEach(k => { if (paper.answers[k] && paper.answers[k] === mine[k]) right++; });
    }
    return { done, right };
  }
  function unitProgress(p, u) {
    const mine = MY.get(p.y);
    const objQs = (u.qs || []).filter(q => p.answers && p.answers[String(q.n)]);
    let done = 0, right = 0;
    objQs.forEach(q => {
      const m = mine[String(q.n)];
      if (m) { done++; if (m === p.answers[String(q.n)]) right++; }
    });
    return { done, right, total: objQs.length };
  }

  /* ───────────── 路由入口 ───────────── */
  window.renderE2 = function (parts) {
    dropTimer();
    document.title = '英语二 · avanger';
    const sub = parts[1] || '';
    if (sub === 'play' && /^\d{4}$/.test(parts[2] || '')) {
      return renderPlay(+parts[2], parts[3] || '');
    }
    if ((sub === 'y' || sub === 'year') && /^\d{4}$/.test(parts[2] || '')) {
      return renderYear(+parts[2]);
    }
    if (sub === 'writing') return renderE2Writing(parts[2] || '', parts[3] || '');
    if (sub === 'vocab') return renderE2Vocab();
    return renderHub();
  };

  function topTabsHtml(cur) {
    return `<div class="e2n-top">
      <a href="#/" class="e2n-back">‹ 首页</a>
      <div class="seg e2n-tabs">
        <a href="#/e2" class="${cur === 'papers' ? 'on' : ''}">真题</a>
        <a href="#/e2/writing" class="${cur === 'writing' ? 'on' : ''}">作文默写</a>
        <a href="#/e2/vocab" class="${cur === 'vocab' ? 'on' : ''}">生词本</a>
      </div>
    </div>`;
  }

  /* ───────────── 1. 英语二真题总览 (#/e2) ───────────── */
  async function renderHub() {
    $app.innerHTML = `<div class="e2n-shell">${topTabsHtml('papers')}<div class="e2n-loading">加载 2010–2025 英语二真题索引…</div></div>`;
    try {
      const [D, V] = await Promise.all([ensureIndex(), ensureVocab()]);
      const years = (D.years || []).slice().sort((a, b) => b - a);
      const ansAll = MY.read();
      let touched = 0, doneQ = 0;
      years.forEach(y => {
        const n = ansAll[y] ? Object.keys(ansAll[y]).length : 0;
        if (n > 0) { touched++; doneQ += n; }
      });
      const vocabAll = V.all();
      const dueV = V.dueList().length;
      let lastY = 0;
      try { lastY = +localStorage.getItem('e2.lastYear') || 0; } catch (e) {}
      if (!years.includes(lastY)) lastY = years[0] || 2025;

      const filtered = years.filter(y => {
        if (e2Stage === 'recent') return y >= 2021;
        if (e2Stage === 'mid') return y >= 2016 && y <= 2020;
        if (e2Stage === 'base') return y <= 2015;
        return true;
      });

      $app.innerHTML = `<div class="e2n-shell">
        ${topTabsHtml('papers')}

        <section class="e2n-stats">
          <div><b>${touched}<em>/${years.length}</em></b><span>已刷套卷</span></div>
          <div><b>${doneQ}</b><span>客观题已答</span></div>
          <div><b>${vocabAll.length}</b><span>生词${dueV ? ` · 待背 ${dueV}` : ''}</span></div>
        </section>

        <div class="e2n-cta-row">
          <a href="#/e2/y/${lastY}" class="go e2n-main-go">继续 ${lastY} 年真题</a>
          ${dueV ? `<a href="#/e2/vocab" class="e2n-sub-go">抽背 ${dueV} 个生词</a>` : `<a href="#/e2/writing" class="e2n-sub-go">36 句作文默写</a>`}
        </div>

        <div class="e2n-flt">
          <button type="button" class="${e2Stage === 'all' ? 'on' : ''}" data-st="all">全部 (${years.length})</button>
          <button type="button" class="${e2Stage === 'recent' ? 'on' : ''}" data-st="recent">近 5 年冲刺 (21–25)</button>
          <button type="button" class="${e2Stage === 'mid' ? 'on' : ''}" data-st="mid">真题进阶 (16–20)</button>
          <button type="button" class="${e2Stage === 'base' ? 'on' : ''}" data-st="base">基础夯实 (10–15)</button>
        </div>

        <div class="e2n-ygrid">
          ${filtered.map(y => {
            const ix = (D.index || {})[y] || {};
            const n = ansAll[y] ? Object.keys(ansAll[y]).length : 0;
            const pct = Math.min(100, Math.round(n / 45 * 100));
            const diff = Math.round(ix.diff || 3);
            const dTag = ['', '易', '较易', '中', '难', '偏难'][diff] || '中';
            return `<a class="e2n-ycard${n ? ' has' : ''}" href="#/e2/y/${y}">
              <div class="e2n-ytop"><b>${y}</b><span class="e2n-dlv lv${diff}">${dTag}</span></div>
              <div class="e2n-ymeta">${n ? `已答 ${n}/45 题` : '9 单元 · 48 题'}</div>
              <div class="e2n-ybar"><i style="width:${pct}%"></i></div>
            </a>`;
          }).join('')}
        </div>
        <p class="ai-note">部分解析、释义与作文辅助内容为 AI 生成，请谨慎核对</p>
      </div>`;

      $app.querySelectorAll('[data-st]').forEach(b => b.onclick = () => {
        e2Stage = b.dataset.st; renderHub();
      });
    } catch (e) {
      $app.innerHTML = `<div class="e2n-shell">${topTabsHtml('papers')}<div class="e2n-loading">${esc(e.message)}</div></div>`;
    }
  }

  /* ───────────── 2. 单年真题 9 单元总览 (#/e2/y/<year>) ───────────── */
  async function renderYear(y) {
    $app.innerHTML = `<div class="e2n-shell"><div class="e2n-loading">加载 ${y} 年考研英语二真题…</div></div>`;
    try {
      try { localStorage.setItem('e2.lastYear', String(y)); } catch (e) {}
      const p = await ensureYear(y);
      const yp = yearProgress(y, p);
      const acc = yp.done ? Math.round(yp.right / yp.done * 100) + '%' : '—';
      const firstTodo = p.units.find(u => {
        const up = unitProgress(p, u);
        return up.total > 0 && up.done < up.total;
      }) || p.units[1] || p.units[0];

      $app.innerHTML = `<div class="e2n-shell">
        <div class="e2n-top">
          <a href="#/e2" class="e2n-back">‹ 全部年份</a>
          <h1 class="e2n-yh">${y} 年考研英语二</h1>
          <a href="e2/pdf/e2-${y}.pdf" download class="e2n-pdf">下载 PDF</a>
        </div>

        <section class="e2n-stats">
          <div><b>${yp.done}<em>/45</em></b><span>客观题已答</span></div>
          <div><b>${yp.done ? yp.right : '—'}</b><span>答对题数</span></div>
          <div><b>${acc}</b><span>正确率</span></div>
        </section>

        <div class="e2n-cta-row">
          <a href="#/e2/play/${y}/${firstTodo.id}" class="go e2n-main-go">开始精刷：${esc(firstTodo.label)}</a>
          <a href="e2/index.html?y=${y}" target="_blank" rel="noopener" class="e2n-sub-go">A4 原卷打印</a>
        </div>

        <div class="e2n-ulist">
          ${p.units.map(u => {
            const up = unitProgress(p, u);
            const hasNote = NOTES.get(u.id);
            const status = up.total > 0
              ? (up.done ? `${up.right}/${up.done}${up.done === up.total ? ' · 完成' : ''}` : `${up.total} 题`)
              : (hasNote ? '已练笔' : '主观题');
            const stCls = up.total > 0 && up.done === up.total
              ? (up.right / up.total >= 0.8 ? 'ok' : 'warn')
              : '';
            return `<a class="e2n-urow" href="#/e2/play/${y}/${u.id}">
              <span class="e2n-sec-tag ${u.sec}">${SEC_NAME[u.sec] || '题组'}</span>
              <div class="e2n-umain">
                <div class="e2n-utop"><b>${esc(u.label)}</b><span class="e2n-udiff">${esc((u.diff && u.diff.tag) || '中')}</span></div>
                <div class="e2n-usub">${esc((u.diff && u.diff.why) || '真题精刷 · 点词即查')}</div>
              </div>
              <span class="e2n-ust ${stCls}">${status}</span>
            </a>`;
          }).join('')}
        </div>
        <p class="ai-note">部分解析与释义为 AI 生成，请谨慎核对</p>
      </div>`;
      window.scrollTo(0, 0);
    } catch (e) {
      $app.innerHTML = `<div class="e2n-shell">${topTabsHtml('papers')}<div class="e2n-loading">${esc(e.message)}</div></div>`;
    }
  }

  /* ───────────── 3. 原生沉浸精刷与核对台 (#/e2/play/<year>/<unitId>) ───────────── */
  function splitSentences(paraHtml, pIdx) {
    // 若包含 <u class="gap">（完形），保留整段并挂 data-p；阅读等纯文本按句切分供 ¶段·句 精准定位高亮
    if (paraHtml.includes('<u ')) return `<p data-p="${pIdx}">${paraHtml}</p>`;
    const parts = String(paraHtml || '').match(/[^.!?]+(?:[.!?]+["”’')\]]*|$)/g) || [paraHtml];
    let sIdx = 0;
    const inner = parts.map(seg => {
      if (!seg.trim()) return seg;
      sIdx++;
      return `<span class="e2-sn" data-p="${pIdx}" data-s="${sIdx}">${esc(seg)}</span>`;
    }).join('');
    return `<p data-p="${pIdx}">${inner}</p>`;
  }

  function showWordPopup(word, sentence, src, V) {
    let pop = document.querySelector('.e2-pop');
    if (pop) pop.remove();
    pop = el('div', 'e2-pop');
    const saved = V.has(word);
    pop.innerHTML = `<div class="e2p-top">
      <b>${esc(word)}</b>
      <span class="e2p-gloss" id="e2pGloss">查词中…</span>
      <button type="button" class="e2p-save${saved ? ' on' : ''}" id="e2pSave">${saved ? '已在生词本' : '+ 收生词'}</button>
      <button type="button" class="e2p-x" id="e2pX" aria-label="关闭">×</button>
    </div>`;
    document.body.append(pop);
    pop.querySelector('#e2pX').onclick = () => pop.remove();

    let resolvedGloss = '';
    ensureGloss().then(GL => {
      resolvedGloss = (GL && GL.lookup(word, sentence)) || '';
      const gEl = pop.querySelector('#e2pGloss');
      if (gEl) gEl.textContent = resolvedGloss || '未命中内置考纲释义（收藏后可自填）';
    }).catch(() => {
      const gEl = pop.querySelector('#e2pGloss');
      if (gEl) gEl.textContent = '释义词典加载失败';
    });

    const sb = pop.querySelector('#e2pSave');
    sb.onclick = () => {
      const r = V.add({ word, sentence, gloss: resolvedGloss, source: src });
      sb.classList.add('on');
      sb.textContent = r.ok ? '已收藏 ✓' : '已在生词本';
      if (typeof toast === 'function') toast(r.ok ? `已收入生词本：${word}` : `${word} 已在生词本中`);
    };
  }

  function extractClickedWord(ev) {
    let range = null;
    if (document.caretRangeFromPoint) range = document.caretRangeFromPoint(ev.clientX, ev.clientY);
    else if (document.caretPositionFromPoint) {
      const pos = document.caretPositionFromPoint(ev.clientX, ev.clientY);
      if (pos) { range = document.createRange(); range.setStart(pos.offsetNode, pos.offset); }
    }
    if (!range || !range.startContainer || range.startContainer.nodeType !== 3) return null;
    const node = range.startContainer;
    if (node.parentElement && node.parentElement.closest('button,a,u')) return null;
    const txt = node.nodeValue || '', off = range.startOffset;
    let s = off, e = off;
    while (s > 0 && /[A-Za-z'-]/.test(txt[s - 1])) s--;
    while (e < txt.length && /[A-Za-z'-]/.test(txt[e])) e++;
    const word = txt.slice(s, e).replace(/^['-]+|['-]+$/g, '');
    if (!word || word.length < 2 || !/^[A-Za-z]/.test(word)) return null;
    const pEl = node.parentElement ? node.parentElement.closest('p, .e2p-stem') : null;
    const full = pEl ? pEl.textContent.replace(/\s+/g, ' ').trim() : txt.trim();
    return { word, sentence: full.length > 260 ? full.slice(0, 260) + '…' : full };
  }

  async function renderPlay(y, unitId) {
    $app.innerHTML = `<div class="e2n-shell"><div class="e2n-loading">加载 ${y} 年真题单元…</div></div>`;
    try {
      try { localStorage.setItem('e2.lastYear', String(y)); } catch (e) {}
      const [p, V] = await Promise.all([ensureYear(y), ensureVocab()]);
      const uIdx = Math.max(0, p.units.findIndex(x => x.id === unitId));
      const u = p.units[uIdx] || p.units[0];
      const hasObj = u.sec === 'cloze' || u.sec === 'reading' || u.sec === 'partb';
      const defaultSecs = u.sec === 'reading' ? 18 * 60 : u.sec === 'cloze' ? 15 * 60 : u.sec === 'partb' ? 12 * 60 : 25 * 60;
      let mobileTab = 'passage'; // 'passage' | 'qs'

      function paint() {
        const mine = MY.get(y);
        const up = unitProgress(p, u);
        const showKey = gradedUnits.has(u.id);
        const prevU = p.units[uIdx - 1], nextU = p.units[uIdx + 1];

        // 1. 原文区
        let passHtml = '';
        if (u.dir) passHtml += `<div class="e2p-dir">${esc(u.dir)}</div>`;
        if (u.figs && u.figs.length) {
          passHtml += u.figs.map(f => `<figure class="e2p-fig"><img src="e2/${esc(f)}" alt="${y} 年图表"></figure>`).join('');
        }
        if (u.pool && u.pool.length) {
          passHtml += `<div class="e2p-pool"><div class="e2p-ph">备选项 (${u.pool.length} 选 ${u.qs.length})</div>
            ${u.pool.map(o => `<div class="e2p-po"><b>${esc(o.k)}.</b><span>${esc(o.t)}</span></div>`).join('')}
          </div>`;
        }
        if (u.passage && u.passage.length) {
          passHtml += `<div class="e2p-text" id="e2PassText">
            ${u.passage.map((para, i) => {
              let htmlP = splitSentences(para, i + 1);
              if (u.sec === 'cloze') {
                htmlP = htmlP.replace(/<u class="gap">(\d+)<\/u>/g, (_, n) => {
                  const pick = mine[n] || '';
                  const ans = p.answers[n] || '';
                  const cls = showKey && pick ? (pick === ans ? ' ok' : ' bad') : pick ? ' pick' : '';
                  return `<button type="button" class="e2-gap${cls}" data-jumpq="${n}">${n}${pick ? '·' + pick : ''}</button>`;
                });
              }
              return htmlP;
            }).join('')}
          </div>`;
        }

        // 2. 题目/练笔区
        let qsHtml = '';
        if (hasObj) {
          if (showKey) {
            const pct = up.total ? Math.round(up.right / up.total * 100) : 0;
            qsHtml += `<div class="e2p-score">
              <div><b>${up.right} / ${up.total}</b><span>正确率 ${pct}% · 已答 ${up.done} 题</span></div>
              <div class="e2p-sacts">
                <button type="button" class="e2p-sbtn" id="e2HideKey">隐藏解析</button>
                <button type="button" class="e2p-sbtn" id="e2ResetU">重做本篇</button>
              </div>
            </div>`;
          }
          qsHtml += `<div class="e2p-qlist">${u.qs.map(q => {
            const n = String(q.n), pick = mine[n] || '', ans = (p.answers && p.answers[n]) || (q.note && q.note.a) || '';
            const opts = u.sec === 'partb'
              ? (u.type === 'tf'
                  ? ['T. True', 'F. False']
                  : (u.pool || []).map(o => `${o.k}. ${o.t}`))
              : (q.opts || []);
            const isOk = showKey && pick && pick === ans;
            const isBad = showKey && pick && pick !== ans;
            let noteHtml = '';
            if (showKey && q.note) {
              const wrongMap = q.note.w || {};
              const wLines = Object.keys(wrongMap).map(L => `<div class="e2n-wrow"><b>${esc(L)}</b><span>${esc(wrongMap[L])}</span></div>`).join('');
              noteHtml = `<div class="e2p-note">
                <div class="e2p-nh">
                  <span class="e2p-ans">正解 ${esc(ans)}</span>
                  ${q.note.dwhy ? `<span class="e2p-why">${esc(q.note.dwhy)}</span>` : ''}
                  ${q.note.loc ? `<button type="button" class="e2p-loc" data-loc="${esc(q.note.loc)}">定位 ${esc(q.note.loc)}</button>` : ''}
                </div>
                ${q.note.key ? `<div class="e2p-key"><b>关键：</b>${esc(q.note.key)}</div>` : ''}
                ${wLines ? `<div class="e2p-wlist">${wLines}</div>` : ''}
              </div>`;
            }
            return `<div class="e2p-q${isOk ? ' ok' : isBad ? ' bad' : ''}" id="e2q-${n}">
              <div class="e2p-qh"><span class="e2p-qn">${n}.</span>${q.stem ? `<span class="e2p-stem">${esc(q.stem)}</span>` : ''}</div>
              <div class="e2p-opts${u.sec === 'cloze' ? ' o2' : u.sec === 'partb' ? ' ogrid' : ''}">
                ${opts.map(op => {
                  const m = /^([A-GTF])[\.\s、]+([\s\S]*)$/.exec(op);
                  const L = m ? m[1] : op.slice(0, 1);
                  const txt = m ? m[2] : op;
                  let cls = 'e2p-opt';
                  if (pick === L) cls += ' pick';
                  if (showKey && ans === L) cls += ' ans';
                  if (showKey && pick === L && pick !== ans) cls += ' bad';
                  return `<button type="button" class="${cls}" data-q="${n}" data-a="${L}"><b>${L}</b><span>${u.sec === 'partb' && u.type !== 'tf' ? '' : esc(txt)}</span></button>`;
                }).join('')}
              </div>
              ${noteHtml}
            </div>`;
          }).join('')}</div>`;
          if (!showKey) {
            qsHtml += `<button type="button" class="go e2p-submit" id="e2GradeBtn">交卷核对答案与定位（已选 ${up.done}/${up.total}）</button>`;
          }
        } else {
          const savedText = NOTES.get(u.id);
          const isSmall = u.id.includes('w47');
          const tgtW = u.sec === 'translation' ? 0 : (isSmall ? 100 : 150);
          const curW = wcEn(savedText);
          qsHtml = `<div class="e2p-subbox">
            <div class="e2p-sbh">
              <b>${u.sec === 'translation' ? '英译汉练笔区' : isSmall ? '小作文练笔（目标 ≥ 100 词）' : '大作文练笔（目标 ≥ 150 词）'}</b>
              ${tgtW ? `<span class="mono" id="e2Wc">${curW} / ${tgtW} words</span>` : ''}
            </div>
            <textarea class="e2p-ta" id="e2SubTa" placeholder="${u.sec === 'translation' ? '在此写下你的中文译文（自动保存），点上方原文英文词可随时查释义…' : '在此直接英文作答（自动保存，实时统计词数）…'}">${esc(savedText)}</textarea>
            ${u.sec === 'writing' ? `<div class="e2p-wlinks"><a href="#/e2/writing/samples" class="e2n-sub-go">查看历年高分范文与模板 →</a></div>` : ''}
          </div>`;
        }

        const splitCls = hasObj ? 'e2p-split' : 'e2p-split is-single';
        $app.innerHTML = `<div class="e2p-shell">
          <div class="e2p-bar">
            <a href="#/e2/y/${y}" class="e2n-back">‹ ${y}</a>
            <span class="e2p-title">${esc(u.label)}</span>
            <button type="button" class="wr-timer" id="e2Timer">${Math.floor(defaultSecs / 60)}:00</button>
            <a href="e2/pdf/e2-${y}.pdf" download class="e2n-pdf">PDF</a>
          </div>

          ${hasObj ? `<div class="e2p-mtabs">
            <button type="button" class="${mobileTab === 'passage' ? 'on' : ''}" data-mt="passage">原文精读（点词查义）</button>
            <button type="button" class="${mobileTab === 'qs' ? 'on' : ''}" data-mt="qs">题目与核对 (${up.done}/${up.total})</button>
          </div>` : ''}

          <div class="${splitCls} mt-${mobileTab}">
            <section class="e2p-left">
              <div class="e2p-hint">提示：点击文中任意英文单词可即刻查词并收入生词本</div>
              ${passHtml}
            </section>
            <section class="e2p-right">
              ${qsHtml}
            </section>
          </div>

          <div class="wr-foot e2p-foot">
            <button type="button" id="e2PrevU" ${!prevU ? 'disabled' : ''}>‹ ${prevU ? esc(prevU.label.split(' · ')[0]) : '上一单元'}</button>
            <span class="n">${uIdx + 1} / ${p.units.length}</span>
            <button type="button" id="e2NextU" ${!nextU ? 'disabled' : ''}>${nextU ? esc(nextU.label.split(' · ')[0]) : '下一单元'} ›</button>
          </div>
          <p class="ai-note">部分解析与释义为 AI 生成，请谨慎核对</p>
        </div>`;

        // 绑定倒计时
        const tb = $('#e2Timer');
        if (tb) {
          let left = defaultSecs, on = false;
          const fmtT = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
          tb.textContent = fmtT(left);
          tb.onclick = () => {
            if (left === 0) { left = defaultSecs; on = true; } else on = !on;
            clearInterval(e2Tick); e2Tick = null;
            if (on) e2Tick = setInterval(() => {
              if (left > 0) left--;
              if (left === 0) { on = false; clearInterval(e2Tick); e2Tick = null; }
              tb.textContent = (left === 0 ? '超时 ' : on ? '计时 ' : '') + fmtT(left);
              tb.className = 'wr-timer' + (left === 0 ? ' over' : on ? ' on' : '');
            }, 1000);
            tb.textContent = (left === 0 ? '超时 ' : on ? '计时 ' : '') + fmtT(left);
            tb.className = 'wr-timer' + (left === 0 ? ' over' : on ? ' on' : '');
          };
        }

        // 移动端切换原文/题目
        $app.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => {
          mobileTab = b.dataset.mt;
          const sp = $('.e2p-split');
          if (sp) sp.className = splitCls + ' mt-' + mobileTab;
          $app.querySelectorAll('[data-mt]').forEach(x => x.classList.toggle('on', x.dataset.mt === mobileTab));
        });

        // 选答案
        $app.querySelectorAll('[data-q][data-a]').forEach(b => b.onclick = () => {
          MY.set(y, b.dataset.q, b.dataset.a);
          paint();
        });

        // 完形空格跳题
        $app.querySelectorAll('[data-jumpq]').forEach(b => b.onclick = () => {
          mobileTab = 'qs';
          const sp = $('.e2p-split');
          if (sp) sp.className = splitCls + ' mt-qs';
          $app.querySelectorAll('[data-mt]').forEach(x => x.classList.toggle('on', x.dataset.mt === 'qs'));
          const qEl = $('#e2q-' + b.dataset.jumpq);
          if (qEl) qEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });

        // 交卷核对 / 隐藏 / 重做
        const gb = $('#e2GradeBtn');
        if (gb) gb.onclick = () => { gradedUnits.add(u.id); paint(); };
        const hb = $('#e2HideKey');
        if (hb) hb.onclick = () => { gradedUnits.delete(u.id); paint(); };
        const rb = $('#e2ResetU');
        if (rb) rb.onclick = () => { MY.clearUnit(y, u.qs); gradedUnits.delete(u.id); paint(); };

        // 定位原文 ¶段·句 高亮
        $app.querySelectorAll('[data-loc]').forEach(b => b.onclick = () => {
          const loc = b.dataset.loc;
          mobileTab = 'passage';
          const sp = $('.e2p-split');
          if (sp) sp.className = splitCls + ' mt-passage';
          $app.querySelectorAll('[data-mt]').forEach(x => x.classList.toggle('on', x.dataset.mt === 'passage'));
          $app.querySelectorAll('.e2-hl').forEach(x => x.classList.remove('e2-hl'));
          let firstEl = null;
          String(loc).split('+').forEach(part => {
            const m = /^¶(\d+)(?:·(\d+))?$/.exec(part.trim());
            if (!m) return;
            const elT = m[2]
              ? $app.querySelector(`.e2-sn[data-p="${m[1]}"][data-s="${m[2]}"]`)
              : $app.querySelector(`.e2p-text [data-p="${m[1]}"]`);
            if (elT) { elT.classList.add('e2-hl'); if (!firstEl) firstEl = elT; }
          });
          if (firstEl) firstEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });

        // 点原文单词查词收藏
        const pBox = $('#e2PassText');
        if (pBox) pBox.onclick = ev => {
          const hit = extractClickedWord(ev);
          if (!hit) return;
          showWordPopup(hit.word, hit.sentence, { type: 'paper', year: y, section: u.sec, label: u.label, unitId: u.id }, V);
        };

        // 主观题自动保存与词数
        const ta = $('#e2SubTa');
        if (ta) {
          let st = 0;
          ta.oninput = () => {
            const wcEl = $('#e2Wc');
            if (wcEl) wcEl.textContent = `${wcEn(ta.value)} / ${u.id.includes('w47') ? 100 : 150} words`;
            clearTimeout(st);
            st = setTimeout(() => NOTES.set(u.id, ta.value), 300);
          };
        }

        // 上/下单元
        const pu = $('#e2PrevU'), nu = $('#e2NextU');
        if (pu && prevU) pu.onclick = () => go(`#/e2/play/${y}/${prevU.id}`);
        if (nu && nextU) nu.onclick = () => go(`#/e2/play/${y}/${nextU.id}`);
      }

      paint();
      window.scrollTo(0, 0);
    } catch (e) {
      $app.innerHTML = `<div class="e2n-shell">${topTabsHtml('papers')}<div class="e2n-loading">${esc(e.message)}</div></div>`;
    }
  }

  /* ───────────── 4. 英语二原生作文与 36 句挖空默写 (#/e2/writing) ───────────── */
  async function renderE2Writing(subTab, subId) {
    if (['drill', 'tpl', 'preds', 'samples'].includes(subTab)) e2WrTab = subTab;
    $app.innerHTML = `<div class="e2n-shell">${topTabsHtml('writing')}<div class="e2n-loading">加载英语二作文语料库…</div></div>`;
    try {
      const W2 = await ensureWR2();
      const DK = 'e2.wr2.drill.v1', GK = 'e2.wr2.grade.v1';
      const drState = WR_LS.read(DK, { ok: {}, bad: {} });
      const grState = WR_LS.read(GK, { drafts: {}, checks: {} });

      // 详情视图：模板/句库详情
      if (subTab === 't' && subId) {
        const allT = W2.core.concat(W2.big, W2.small);
        const item = allT.find(x => x.id === subId);
        if (item) {
          $app.innerHTML = `<div class="e2n-shell">
            <div class="e2n-top">
              <a href="#/e2/writing/tpl" class="e2n-back">‹ 作文模板</a>
              <h1 class="e2n-yh">${esc(item.title)}</h1>
            </div>
            <div class="e2w-tag">${esc(item.no)} · ${esc(item.tag)}</div>
            <article class="e2w-doc">${item.html.replace(/href="#\/t\/([^"]+)"/g, 'href="#/e2/writing/t/$1"')}</article>
            <p class="ai-note">部分模板整理含 AI 辅助，请结合真题灵活套用</p>
          </div>`;
          window.scrollTo(0, 0);
          return;
        }
      }

      let body = '';
      if (e2WrTab === 'drill') {
        const groups = Array.from(new Set(W2.drill.map(x => x.g)));
        const pool = W2.drill.filter((x, i) => {
          if (e2DrillGrp === 'bad') return !!drState.bad[i];
          if (e2DrillGrp !== 'all') return x.g === e2DrillGrp;
          return true;
        });
        const okCount = Object.keys(drState.ok || {}).length;
        const badCount = Object.keys(drState.bad || {}).length;
        body = `<div class="e2w-dhead">
          <span>36 句核心得分句 · 已默写通过 <b>${okCount}/${W2.drill.length}</b>${badCount ? ` · 错句 ${badCount}` : ''}</span>
        </div>
        <div class="e2n-flt">
          <button type="button" class="${e2DrillGrp === 'all' ? 'on' : ''}" data-dg="all">全部 (${W2.drill.length})</button>
          ${badCount ? `<button type="button" class="${e2DrillGrp === 'bad' ? 'on' : ''}" data-dg="bad">只练错句 (${badCount})</button>` : ''}
          ${groups.slice(0, 6).map(g => {
            const c = W2.core.find(x => x.id === g);
            return `<button type="button" class="${e2DrillGrp === g ? 'on' : ''}" data-dg="${g}">${esc(c ? c.title : g)}</button>`;
          }).join('')}
        </div>
        <div class="e2w-dlist" id="e2DrillList">
          ${pool.map(item => {
            const idx = W2.drill.indexOf(item);
            const passed = !!drState.ok[idx];
            return `<div class="e2w-dcard${passed ? ' ok' : ''}" data-di="${idx}">
              <p class="e2w-ds">${esc(item.s).replace('___', '<b class="e2w-blank">______</b>')}</p>
              <p class="e2w-dz">${esc(item.zh)}</p>
              <div class="e2w-din">
                <input type="text" placeholder="输入空缺英文词，回车核对" autocomplete="off" spellcheck="false" data-inp="${idx}">
                <button type="button" data-chk="${idx}">核对</button>
                <button type="button" class="ghost" data-peek="${idx}">看答案</button>
              </div>
              <div class="e2w-dfb" id="dfb-${idx}" hidden></div>
            </div>`;
          }).join('')}
        </div>`;
      } else if (e2WrTab === 'tpl') {
        const card = x => `<a class="e2w-tcard" href="#/e2/writing/t/${x.id}">
          <span class="e2w-tno">${esc(x.no)}</span>
          <div class="e2w-tm"><b>${esc(x.title)}</b><span>${esc(x.tag)}</span></div>
          <span class="e2w-tar">›</span>
        </a>`;
        body = `<div class="wr-sec"><span>大作文模板（图表分析）</span></div>
        <div class="e2w-tlist">${W2.big.map(card).join('')}</div>
        <div class="wr-sec"><span>小作文模板（书信 / 通知 / 纪要）</span></div>
        <div class="e2w-tlist">${W2.small.map(card).join('')}</div>
        <div class="wr-sec"><span>核心句库（12 组拼装素材包）</span></div>
        <div class="e2w-tlist">${W2.core.map(card).join('')}</div>`;
      } else if (e2WrTab === 'preds') {
        body = `<div class="e2w-plist">
          ${W2.preds.map(pr => {
            const draft = (grState.drafts && grState.drafts[pr.id]) || '';
            const tgt = pr.kind === '小作文' ? 100 : 150;
            return `<details class="wr-fold e2w-pred">
              <summary><b>${esc(pr.no)} · ${esc(pr.title)}</b><span>${esc(pr.kind)} · ${esc(pr.type)}${draft ? ' · ' + wcEn(draft) + '词' : ''}</span></summary>
              <div class="e2w-pbody">
                <p class="e2w-pcn">${esc(pr.cn)}</p>
                <p class="e2w-pdir">${esc(pr.dir)}</p>
                ${pr.outline && pr.outline.length ? `<div class="e2w-pout"><b>参考提纲</b><ol>${pr.outline.map(o => `<li>${esc(o)}</li>`).join('')}</ol></div>` : ''}
                <textarea class="e2p-ta" data-pred="${pr.id}" placeholder="直接在此英文练笔（目标 ≥ ${tgt} 词，自动保存）…">${esc(draft)}</textarea>
                <div class="e2w-pwc" id="pwc-${pr.id}">当前 ${wcEn(draft)} / ${tgt} words</div>
              </div>
            </details>`;
          }).join('')}
        </div>`;
      } else {
        const samples = Object.values(W2.samples || {});
        body = `<div class="e2w-slist">
          ${samples.map(sp => `<details class="wr-fold e2w-samp">
            <summary><b>${esc(sp.title)}</b><span>点开看范文与译文</span></summary>
            <div class="e2w-sbody">
              <div class="e2w-sen">${esc(sp.en)}</div>
              ${sp.zh ? `<div class="e2w-szh">${esc(sp.zh)}</div>` : ''}
            </div>
          </details>`).join('')}
        </div>`;
      }

      $app.innerHTML = `<div class="e2n-shell">
        ${topTabsHtml('writing')}
        <div class="seg e2w-subseg">
          <button type="button" class="${e2WrTab === 'drill' ? 'on' : ''}" data-wt="drill">36句默写</button>
          <button type="button" class="${e2WrTab === 'tpl' ? 'on' : ''}" data-wt="tpl">万能模板</button>
          <button type="button" class="${e2WrTab === 'preds' ? 'on' : ''}" data-wt="preds">预测练笔</button>
          <button type="button" class="${e2WrTab === 'samples' ? 'on' : ''}" data-wt="samples">高分范文</button>
        </div>
        ${body}
        <p class="ai-note">部分模板与范文含 AI 辅助整理，请谨慎核对</p>
      </div>`;

      $app.querySelectorAll('[data-wt]').forEach(b => b.onclick = () => {
        e2WrTab = b.dataset.wt; renderE2Writing(e2WrTab);
      });
      $app.querySelectorAll('[data-dg]').forEach(b => b.onclick = () => {
        e2DrillGrp = b.dataset.dg; renderE2Writing('drill');
      });

      // 绑定 36 句默写核对
      const checkDrill = (idx, peek) => {
        const item = W2.drill[idx];
        const inp = $app.querySelector(`[data-inp="${idx}"]`);
        const fb = $app.querySelector(`#dfb-${idx}`);
        const card = $app.querySelector(`[data-di="${idx}"]`);
        if (!item || !fb) return;
        const val = (inp ? inp.value : '').trim().toLowerCase();
        const ans = String(item.a || '').trim().toLowerCase();
        const ok = !peek && val === ans;
        fb.hidden = false;
        if (ok) {
          drState.ok[idx] = 1; delete drState.bad[idx];
          fb.className = 'e2w-dfb ok';
          fb.textContent = '正确：' + item.a;
          if (card) card.classList.add('ok');
        } else {
          drState.bad[idx] = 1;
          fb.className = 'e2w-dfb bad';
          fb.textContent = (peek ? '参考词：' : '拼写有误，正确为：') + item.a;
        }
        WR_LS.write(DK, drState);
      };
      $app.querySelectorAll('[data-chk]').forEach(b => b.onclick = () => checkDrill(+b.dataset.chk, false));
      $app.querySelectorAll('[data-peek]').forEach(b => b.onclick = () => checkDrill(+b.dataset.peek, true));
      $app.querySelectorAll('[data-inp]').forEach(inp => inp.onkeydown = ev => {
        if (ev.key === 'Enter') { ev.preventDefault(); checkDrill(+inp.dataset.inp, false); }
      });

      // 预测练笔自动保存
      $app.querySelectorAll('[data-pred]').forEach(ta => {
        let t = 0;
        ta.oninput = () => {
          const id = ta.dataset.pred;
          const pr = W2.preds.find(x => x.id === id);
          const tgt = pr && pr.kind === '小作文' ? 100 : 150;
          const wcEl = $('#pwc-' + id);
          if (wcEl) wcEl.textContent = `当前 ${wcEn(ta.value)} / ${tgt} words`;
          clearTimeout(t);
          t = setTimeout(() => {
            grState.drafts = grState.drafts || {};
            grState.drafts[id] = ta.value;
            WR_LS.write(GK, grState);
          }, 300);
        };
      });
    } catch (e) {
      $app.innerHTML = `<div class="e2n-shell">${topTabsHtml('writing')}<div class="e2n-loading">${esc(e.message)}</div></div>`;
    }
  }

  /* ───────────── 5. 原生 FSRS 生词抽背本 (#/e2/vocab) ───────────── */
  async function renderE2Vocab() {
    $app.innerHTML = `<div class="e2n-shell">${topTabsHtml('vocab')}<div class="e2n-loading">加载生词本…</div></div>`;
    try {
      const V = await ensureVocab();
      const DECK = { on: false, queue: [], idx: 0, shown: false, done: 0 };
      let qKw = '', sortMode = 'new';

      const fmtIv = d => d < 1 ? '12h' : (d % 1 === 0 ? d : d.toFixed(1)) + '天';
      const hiWord = (sent, w) => {
        if (!sent) return '';
        const safe = esc(sent);
        const re = String(w || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return re ? safe.replace(new RegExp(`\\b(${re})\\b`, 'ig'), '<mark>$1</mark>') : safe;
      };

      function paintVocab() {
        const all = V.all();
        const due = V.dueList();
        const list = V.query(qKw, sortMode);

        let deckHtml = '';
        if (DECK.on) {
          while (DECK.idx < DECK.queue.length && !all.some(x => x.id === DECK.queue[DECK.idx])) DECK.idx++;
          if (DECK.idx >= DECK.queue.length) {
            deckHtml = `<section class="e2v-deck done">
              <b>本轮抽背完成（${DECK.done} 词）</b>
              <p>已按 FSRS 记忆曲线排好下次复习时间。</p>
              <button type="button" class="e2n-sub-go" id="e2vClose">收起抽背</button>
            </section>`;
          } else {
            const it = all.find(x => x.id === DECK.queue[DECK.idx]);
            const p2 = V.previewNext(it, 2), p3 = V.previewNext(it, 3);
            deckHtml = `<section class="e2v-deck">
              <div class="e2vd-top"><span>第 ${DECK.idx + 1} / ${DECK.queue.length} 词</span><span>${esc(V.sourceText(it.source))}</span></div>
              <div class="e2vd-word">${esc(it.word)}</div>
              ${it.sentence ? `<p class="e2vd-sent">${hiWord(it.sentence, it.word)}</p>` : ''}
              ${DECK.shown ? `<div class="e2vd-ans">
                <div class="e2vd-gloss">${esc(it.gloss || '暂无中文释义（可在下方列表补充）')}</div>
                ${it.note ? `<p class="e2vd-note">备注：${esc(it.note)}</p>` : ''}
              </div>
              <div class="e2vd-acts">
                <button type="button" class="e2vg g1" data-vg="1"><b>忘了</b><span>本轮重抽</span></button>
                <button type="button" class="e2vg g2" data-vg="2"><b>模糊</b><span>${fmtIv(p2.days)}后</span></button>
                <button type="button" class="e2vg g3" data-vg="3"><b>记牢</b><span>${fmtIv(p3.days)}后</span></button>
              </div>` : `<button type="button" class="e2vd-rev" id="e2vReveal">查看中文释义</button>`}
            </section>`;
          }
        }

        $app.innerHTML = `<div class="e2n-shell">
          ${topTabsHtml('vocab')}

          ${all.length ? `<section class="e2v-bar">
            <div><b>FSRS 遗忘抽背</b><span>${due.length ? `待复习 ${due.length} 词 · 共 ${all.length} 词` : `今日已清零 · 共 ${all.length} 词`}</span></div>
            <button type="button" class="e2v-start${due.length ? ' primary' : ''}" id="e2vToggle">${DECK.on ? '收起抽背' : due.length ? `抽背 ${Math.min(20, due.length)} 词` : '再来一轮'}</button>
          </section>` : ''}

          ${deckHtml}

          <form class="e2v-add" id="e2vAdd">
            <input type="text" id="e2vW" placeholder="手动添加英文生词…" autocomplete="off" spellcheck="false" required>
            <input type="text" id="e2vG" placeholder="中文释义（留空自动查词典）" autocomplete="off">
            <button type="submit">添加</button>
          </form>

          <div class="e2v-ctrl">
            <input type="search" id="e2vQ" value="${esc(qKw)}" placeholder="搜单词 / 例句 / 备注">
            <select id="e2vSort">
              <option value="new"${sortMode === 'new' ? ' selected' : ''}>最新收藏</option>
              <option value="old"${sortMode === 'old' ? ' selected' : ''}>最早收藏</option>
              <option value="az"${sortMode === 'az' ? ' selected' : ''}>字母顺序</option>
            </select>
          </div>

          <div class="e2v-list">
            ${list.length ? list.map(it => {
              const src = V.sourceText(it.source);
              const jump = it.source && it.source.year && it.source.unitId
                ? `#/e2/play/${it.source.year}/${it.source.unitId}` : '';
              return `<details class="e2v-item">
                <summary>
                  <b>${esc(it.word)}</b>
                  <span class="e2v-g">${esc(it.gloss || '点开查看')}</span>
                </summary>
                <div class="e2v-det">
                  ${it.sentence ? `<p class="e2v-sent">${hiWord(it.sentence, it.word)}</p>` : ''}
                  <div class="e2v-meta">
                    ${jump ? `<a href="${jump}">出处：${esc(src)} →</a>` : `<span>${esc(src)}</span>`}
                    <button type="button" class="e2v-del" data-del="${esc(it.id)}">删除</button>
                  </div>
                </div>
              </details>`;
            }).join('') : `<div class="wr-empty">${all.length ? '没有匹配的词条。' : '生词本还是空的。刷英语二真题时点文中任意单词即可一键收进来，或在上方手动添加。'}</div>`}
          </div>
          <p class="ai-note">部分词典释义为 AI 辅助整理，请谨慎核对</p>
        </div>`;

        const tg = $('#e2vToggle');
        if (tg) tg.onclick = () => {
          if (DECK.on) { DECK.on = false; paintVocab(); return; }
          const src = due.length ? due : all.slice().sort((a, b) => V.fsrsRecall(a) - V.fsrsRecall(b));
          DECK.queue = src.slice(0, 20).map(x => x.id);
          DECK.idx = 0; DECK.shown = false; DECK.done = 0; DECK.on = true;
          paintVocab();
        };
        const cl = $('#e2vClose');
        if (cl) cl.onclick = () => { DECK.on = false; paintVocab(); };
        const rv = $('#e2vReveal');
        if (rv) rv.onclick = () => { DECK.shown = true; paintVocab(); };
        $app.querySelectorAll('[data-vg]').forEach(b => b.onclick = () => {
          const g = +b.dataset.vg;
          const id = DECK.queue[DECK.idx];
          V.review(id, g);
          DECK.done++;
          if (g === 1) DECK.queue.push(id);
          DECK.idx++; DECK.shown = false;
          paintVocab();
        });
        const form = $('#e2vAdd');
        if (form) form.onsubmit = async ev => {
          ev.preventDefault();
          const w = $('#e2vW').value.trim(), gIn = $('#e2vG').value.trim();
          if (!w) return;
          let gloss = gIn;
          if (!gloss) {
            try { const GL = await ensureGloss(); gloss = (GL && GL.lookup(w, '')) || ''; } catch (e) {}
          }
          const r = V.add({ word: w, gloss, manual: true, source: { type: 'manual' } });
          if (typeof toast === 'function') toast(r.ok ? `已添加 ${w}` : r.reason === 'dup' ? `${w} 已在生词本中` : '请检查单词拼写');
          paintVocab();
        };
        const qIn = $('#e2vQ');
        if (qIn) qIn.oninput = () => { qKw = qIn.value; paintVocab(); };
        const sIn = $('#e2vSort');
        if (sIn) sIn.onchange = () => { sortMode = sIn.value; paintVocab(); };
        $app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
          V.remove(b.dataset.del);
          paintVocab();
        });
      }

      paintVocab();
    } catch (e) {
      $app.innerHTML = `<div class="e2n-shell">${topTabsHtml('vocab')}<div class="e2n-loading">${esc(e.message)}</div></div>`;
    }
  }

  window.addEventListener('hashchange', function () {
    if ((location.hash || '').indexOf('#/e2') !== 0) dropTimer();
  });
})();
