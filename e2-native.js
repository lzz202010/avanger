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

  let e2Stage = 'all', e2WrTab = 'drill', e2DrillGrp = 'all', e2Tick = null, e2QTick = null, e2KeyFn = null;
  const gradedUnits = new Set();

  function dropTimer() {
    clearInterval(e2Tick); e2Tick = null;
    clearInterval(e2QTick); e2QTick = null;
    if (e2KeyFn) { document.removeEventListener('keydown', e2KeyFn); e2KeyFn = null; }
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
    if (sub === 'print') return renderPrintWorkshop(/^\d{4}$/.test(parts[2] || '') ? +parts[2] : 0);
    if (sub === 'writing') return renderE2Writing(parts[2] || '', parts[3] || '');
    if (sub === 'vocab') return renderE2Vocab();
    return renderHub();
  };

  function topTabsHtml(cur) {
    return `<div class="e2n-top">
      <a href="#/" class="e2n-back">‹ 首页</a>
      <div class="seg e2n-tabs">
        <a href="#/e2" class="${cur === 'papers' ? 'on' : ''}">真题</a>
        <a href="#/e2/print" class="${cur === 'print' ? 'on' : ''}">A4打印</a>
        <a href="#/e2/writing" class="${cur === 'writing' ? 'on' : ''}">作文</a>
        <a href="#/e2/vocab" class="${cur === 'vocab' ? 'on' : ''}">生词本</a>
      </div>
    </div>`;
  }

  /* ───────────── A4 打印 HTML 构造器（同步输出至顶级 #avPrintRoot，100% 适配 iPhone Safari） ───────────── */
  function buildE2UnitExamHtml(y, u) {
    const isCloze = u.sec === 'cloze', isReading = u.sec === 'reading', isPartB = u.sec === 'partb';
    const isTrans = u.sec === 'translation', isWr = u.sec === 'writing';
    let body = `<div class="avp-unit">
      <div class="avp-uh"><b>${esc(u.label)}</b><span>${y} 年考研英语二 · ${SEC_NAME[u.sec] || '题组'}</span></div>`;
    if (u.dir) body += `<div class="avp-dir">${esc(u.dir)}</div>`;
    if (u.figs && u.figs.length) {
      body += u.figs.map(f => `<div class="avp-fig"><img src="e2/${esc(f)}" alt=""></div>`).join('');
    }
    if (u.pool && u.pool.length) {
      body += `<div class="avp-pool">${u.pool.map(o => `<p><b>${esc(o.k)}.</b> ${esc(o.t)}</p>`).join('')}</div>`;
    }
    if (u.passage && u.passage.length) {
      body += `<div class="avp-pass">${u.passage.map(para => {
        if (isCloze) {
          const clean = String(para || '').replace(/<u class="gap">(\d+)<\/u>/g, '<u style="text-decoration:none;border-bottom:0.8pt solid #111;padding:0 10pt;font-weight:700">$1</u>');
          return `<p>${clean}</p>`;
        }
        return `<p>${esc(para)}</p>`;
      }).join('')}</div>`;
    }
    if (u.qs && u.qs.length) {
      if (isCloze) {
        body += `<div class="avp-qs">${u.qs.map(q => `<div class="avp-q">
          <div class="avp-qstem"><b>${q.n}.</b></div>
          <div class="avp-opts is-cloze">${(q.opts || []).map(o => `<span>${esc(o)}</span>`).join('')}</div>
        </div>`).join('')}</div>`;
      } else if (isReading) {
        body += `<div class="avp-qs">${u.qs.map(q => `<div class="avp-q">
          <div class="avp-qstem"><b>${q.n}.</b> ${esc(q.stem || '')}</div>
          <div class="avp-opts is-read">${(q.opts || []).map(o => `<span>${esc(o)}</span>`).join('')}</div>
        </div>`).join('')}</div>`;
      } else if (isPartB) {
        body += `<div class="avp-qs">${u.qs.map(q => `<div class="avp-q">
          <div class="avp-qstem"><b>${q.n}.</b> ${esc(q.stem || '')} <span style="float:right;letter-spacing:2pt">[ &nbsp;&nbsp;&nbsp; ]</span></div>
        </div>`).join('')}</div>`;
      }
    }
    if (isTrans || isWr) {
      const nLines = isTrans ? 8 : (u.id && u.id.includes('w47') ? 10 : 14);
      body += `<div class="avp-lines">${Array.from({ length: nLines }).map(() => '<i></i>').join('')}</div>`;
    }
    body += `</div>`;
    return body;
  }

  function buildE2PrintHtml(y, p, units, mode) {
    const modeLbl = mode === 'exam' ? '纯净刷题卷' : mode === 'key' ? '省纸答案 + 原文定位卡' : '精读复盘版';
    const header = `<div class="avp-head">
      <div><h1>${y} 年考研英语二真题 · ${modeLbl}</h1><p>共 ${units.length} 个单元：${units.map(u => esc(u.label.split(' · ')[0])).join(' / ')}</p></div>
      <div class="avp-meta">avanger · A4 竖排适配</div>
    </div>`;

    if (mode === 'exam') {
      return header + units.map(u => buildE2UnitExamHtml(y, u)).join('');
    }

    // 答案定位卡 / 精读复盘版
    const objQs = [];
    units.forEach(u => {
      (u.qs || []).forEach(q => {
        if (p.answers && p.answers[String(q.n)]) objQs.push({ u, q, ans: p.answers[String(q.n)] });
      });
    });
    let ansGrid = '';
    if (objQs.length) {
      ansGrid = `<div class="avp-unit"><div class="avp-uh"><b>客观题速查答案（${objQs.length} 题）</b><span>对答案专用</span></div>
        <div class="avp-ans-grid">${objQs.map(x => `<span class="avp-ans-cell"><b>${x.q.n}.</b> ${esc(x.ans)}</span>`).join('')}</div></div>`;
    }
    const detailHtml = units.map(u => {
      const uQs = (u.qs || []).filter(q => q.note);
      if (!uQs.length) return '';
      return `<div class="avp-unit">
        <div class="avp-uh"><b>${esc(u.label)} · ${mode === 'key' ? '定位与破题' : '逐项拆解复盘'}</b><span>${SEC_NAME[u.sec] || ''}</span></div>
        ${uQs.map(q => {
          const nt = q.note || {};
          const wObj = mode === 'review' && nt.w ? nt.w : null;
          return `<div class="avp-card">
            <b>第 ${q.n} 题 · 答案 ${esc(nt.a || (p.answers && p.answers[String(q.n)]) || '')}${nt.loc ? ` · 原文 ${esc(nt.loc)}` : ''}</b>
            ${nt.key ? `<p>${esc(nt.key)}</p>` : ''}
            ${wObj ? Object.keys(wObj).map(k => `<p><b>${esc(k)} 项：</b>${esc(wObj[k])}</p>`).join('') : ''}
          </div>`;
        }).join('')}
      </div>`;
    }).join('');
    return header + ansGrid + detailHtml;
  }

  /* ───────────── 1. 英语二真题总览 (#/e2 · 紧凑年份晶片墙) ───────────── */
  async function renderHub() {
    $app.innerHTML = `<div class="e2n-shell">${topTabsHtml('papers')}<div class="e2n-loading">加载 2010–2025 英语二真题索引…</div></div>`;
    try {
      const [D, V] = await Promise.all([ensureIndex(), ensureVocab()]);
      const years = (D.years || []).slice().sort((a, b) => b - a);
      const ansAll = MY.read();
      let touched = 0;
      years.forEach(y => { if (ansAll[y] && Object.keys(ansAll[y]).length > 0) touched++; });
      const vocabAll = V.all();
      const dueV = V.dueList().length;
      let lastY = 0;
      try { lastY = +localStorage.getItem('e2.lastYear') || 0; } catch (e) {}
      if (!years.includes(lastY)) lastY = years[0] || 2025;

      $app.innerHTML = `<div class="e2n-shell">
        ${topTabsHtml('papers')}

        <div class="e2n-tbar">
          <a href="#/e2/print/${lastY}" class="tp-qpill has">iPhone A4 打印工坊</a>
          <a href="#/e2/vocab" class="tp-qpill">生词本 ${vocabAll.length}${dueV ? ` · 待背${dueV}` : ''}</a>
          <a href="#/e2/writing" class="tp-qpill">作文考前 1 页纸</a>
        </div>

        <div class="wr-sec"><span>历年真题（2010–2025）</span><small class="mono">已刷 ${touched}/${years.length} 套</small></div>
        <div class="tp-pgrid e2n-chipgrid">
          ${years.map(y => {
            const n = ansAll[y] ? Object.keys(ansAll[y]).length : 0;
            const pct = Math.min(100, Math.round(n / 45 * 100));
            const isFull = n >= 45;
            const isLast = lastY === y;
            return `<a class="tp-cell tp-pcell${isFull ? ' is-full' : ''}${isLast ? ' is-active' : ''}" href="#/e2/y/${y}">
              ${isLast ? '<i class="tp-live-dot" aria-hidden="true"></i>' : ''}
              <span class="tp-cname">${y}</span>
              ${n > 0 ? `<span class="tp-pmeta">${n}/45</span>` : ''}
              ${pct > 0 ? `<span class="tp-pbar"><i style="width:${pct}%"></i></span>` : ''}
            </a>`;
          }).join('')}
        </div>
        <p class="ai-note">点击年份可极速对答案、单篇精读点词或同步导出 A4 打印卷</p>
      </div>`;
      window.scrollTo(0, 0);
    } catch (e) {
      $app.innerHTML = `<div class="e2n-shell">${topTabsHtml('papers')}<div class="e2n-loading">${esc(e.message)}</div></div>`;
    }
  }

  /* ───────────── 1.5 原生 iPhone A4 打印/导出工坊 (#/e2/print & #/e2/print/<year>) ───────────── */
  async function renderPrintWorkshop(initYear) {
    const D = await ensureIndex().catch(() => ({ years: [2025,2024,2023,2022,2021,2020,2019,2018,2017,2016,2015,2014,2013,2012,2011,2010] }));
    const years = (D.years || []).slice().sort((a, b) => b - a);
    let lastY = 0;
    try { lastY = +localStorage.getItem('e2.lastYear') || 0; } catch (e) {}
    let curY = years.includes(initYear) ? initYear : (years.includes(lastY) ? lastY : years[0]);
    let curMode = 'exam'; // 'exam' | 'key' | 'review'
    let curPreset = 'all';
    let curPaper = null;
    let selectedIds = new Set();

    const applyPreset = (p, preset) => {
      curPreset = preset;
      const mine = MY.get(p.y);
      selectedIds = new Set();
      (p.units || []).forEach(u => {
        if (preset === 'all') selectedIds.add(u.id);
        else if (preset === 'reading' && u.sec === 'reading') selectedIds.add(u.id);
        else if (preset === 'cloze' && u.sec === 'cloze') selectedIds.add(u.id);
        else if (preset === 'partb' && u.sec === 'partb') selectedIds.add(u.id);
        else if (preset === 'sub' && (u.sec === 'translation' || u.sec === 'writing')) selectedIds.add(u.id);
        else if (preset === 'wrong') {
          const hasWrong = (u.qs || []).some(q => {
            const m = mine[String(q.n)], a = p.answers && p.answers[String(q.n)];
            return m && a && m !== a;
          });
          if (hasWrong) selectedIds.add(u.id);
        }
      });
    };

    const paint = (loading) => {
      const units = curPaper ? (curPaper.units || []) : [];
      const chosen = units.filter(u => selectedIds.has(u.id));
      const ready = !!curPaper && !loading && chosen.length > 0;
      $app.innerHTML = `<div class="e2n-shell">
        ${topTabsHtml('print')}
        <div class="e2pr-head">
          <h1>iPhone A4 打印 / 导出工坊</h1>
          <p>纯原生同步打印：iPhone 点击下方打印后，双指放大预览即可存为 PDF 或 AirPrint</p>
        </div>

        <div class="wr-sec"><span>1. 选择年份</span><small class="mono">${curY} 年</small></div>
        <div class="tp-pgrid e2n-chipgrid">
          ${years.map(y => `<button type="button" class="tp-cell tp-pcell${y === curY ? ' is-active' : ''}" data-py="${y}"><span class="tp-cname">${y}</span></button>`).join('')}
        </div>

        <div class="wr-sec"><span>2. 选定打印内容</span><small class="mono">已选 ${chosen.length}/${units.length || 9} 单元</small></div>
        <div class="e2n-flt">
          ${[['all', '整套原卷'], ['reading', '仅阅读 Text 1–4'], ['cloze', '仅完形'], ['partb', '仅新题型'], ['sub', '翻译+作文'], ['wrong', '仅本年错题']].map(([k, lbl]) =>
            `<button type="button" class="${curPreset === k ? 'on' : ''}" data-pre="${k}">${lbl}</button>`
          ).join('')}
        </div>

        <div class="e2pr-units">
          ${loading ? '<div class="e2n-loading">预加载真题数据中…</div>' : units.map(u => {
            const on = selectedIds.has(u.id);
            return `<label class="e2pr-u${on ? ' on' : ''}">
              <input type="checkbox" data-uid="${esc(u.id)}" ${on ? 'checked' : ''}>
              <span class="e2n-sec-tag ${u.sec}">${SEC_NAME[u.sec] || '题组'}</span>
              <b>${esc(u.label)}</b>
            </label>`;
          }).join('')}
        </div>

        <div class="wr-sec"><span>3. 选择版式</span></div>
        <div class="e2pr-modes">
          <button type="button" class="e2pr-m${curMode === 'exam' ? ' on' : ''}" data-pm="exam"><b>纯净刷题卷</b><span>无答案 · 规范 A4 卷面与答题线</span></button>
          <button type="button" class="e2pr-m${curMode === 'key' ? ' on' : ''}" data-pm="key"><b>省纸答案 + 定位卡</b><span>答案速查 + 原文段落句定位</span></button>
          <button type="button" class="e2pr-m${curMode === 'review' ? ' on' : ''}" data-pm="review"><b>精读复盘版</b><span>含 A/B/C/D 干扰项逐项拆解</span></button>
        </div>

        <div class="e2pr-acts">
          <button type="button" class="go e2pr-go" id="e2DoPrint" ${ready ? '' : 'disabled'}>${loading ? '加载题目中…' : chosen.length ? `打印 / 存为 PDF（${curY}年 · ${chosen.length}单元）` : '请至少勾选 1 个单元'}</button>
          <a href="e2/pdf/e2-${curY}.pdf" download class="ghost e2pr-pdf">下载原版 PDF 备用</a>
        </div>
      </div>`;

      $app.querySelectorAll('[data-py]').forEach(b => b.onclick = () => loadYear(+b.dataset.py));
      $app.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => {
        if (!curPaper) return;
        applyPreset(curPaper, b.dataset.pre);
        paint(false);
      });
      $app.querySelectorAll('[data-uid]').forEach(cb => cb.onchange = () => {
        curPreset = 'custom';
        if (cb.checked) selectedIds.add(cb.dataset.uid); else selectedIds.delete(cb.dataset.uid);
        paint(false);
      });
      $app.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => {
        curMode = b.dataset.pm;
        paint(false);
      });
      const goBtn = $('#e2DoPrint');
      if (goBtn) goBtn.onclick = () => {
        if (!curPaper || !chosen.length || typeof window.avPrintHtml !== 'function') return;
        const htmlStr = buildE2PrintHtml(curY, curPaper, chosen, curMode);
        window.avPrintHtml(`考研英语二-${curY}年-${curMode}`, htmlStr);
      };
    };

    const loadYear = async (y) => {
      curY = y;
      curPaper = null;
      paint(true);
      try {
        curPaper = await ensureYear(y);
        applyPreset(curPaper, curPreset === 'custom' ? 'all' : curPreset);
        paint(false);
      } catch (e) {
        $app.innerHTML = `<div class="e2n-shell">${topTabsHtml('print')}<div class="e2n-loading">${esc(e.message)}</div></div>`;
      }
    };

    await loadYear(curY);
    window.scrollTo(0, 0);
  }

  /* ───────────── 2. 单年真题 9 单元总览 (#/e2/y/<year> · 极速对答案 + 单篇同步打印) ───────────── */
  async function renderYear(y) {
    $app.innerHTML = `<div class="e2n-shell"><div class="e2n-loading">加载 ${y} 年考研英语二真题…</div></div>`;
    try {
      try { localStorage.setItem('e2.lastYear', String(y)); } catch (e) {}
      const p = await ensureYear(y);
      let qaOpen = false;
      let qaRevealAll = false;
      const qaRevealed = new Set();

      const qUnitMap = {};
      (p.units || []).forEach(u => (u.qs || []).forEach(q => { qUnitMap[String(q.n)] = u; }));

      const paintYear = () => {
        const yp = yearProgress(y, p);
        const mine = MY.get(y);
        const acc = yp.done ? Math.round(yp.right / yp.done * 100) + '%' : '—';

        let qaHtml = '';
        if (qaOpen) {
          const objNums = Object.keys(p.answers || {}).map(Number).sort((a, b) => a - b);
          qaHtml = `<section class="e2qa-panel">
            <div class="e2qa-bar">
              <b>极速对答案（1–45）· 已答 ${yp.done}/45 · 正确 ${yp.right} (${acc})</b>
              <div class="e2qa-acts">
                <button type="button" class="e2qa-btn" id="e2QaTogAll">${qaRevealAll ? '遮罩全部答案' : '显示全部答案'}</button>
              </div>
            </div>
            <div class="e2qa-grid">
              ${objNums.map(n => {
                const k = String(n), ans = p.answers[k], pick = mine[k] || '';
                const show = qaRevealAll || qaRevealed.has(k);
                const opts = n >= 41 ? ['A', 'B', 'C', 'D', 'E', 'F', 'G'] : ['A', 'B', 'C', 'D'];
                const isOk = pick && pick === ans, isBad = pick && pick !== ans;
                const u = qUnitMap[k];
                return `<div class="e2qa-row${isBad && show ? ' is-bad' : isOk && show ? ' is-ok' : ''}">
                  <span class="e2qa-no">${n}</span>
                  <div class="e2qa-opts">${opts.map(L => `<button type="button" class="e2qa-o${pick === L ? ' pick' : ''}${show && ans === L ? ' ans' : ''}" data-qaq="${k}" data-qaa="${L}">${L}</button>`).join('')}</div>
                  <button type="button" class="e2qa-mask${show ? ' on' : ''}" data-qarev="${k}">${show ? esc(ans) : '答案'}</button>
                  ${isBad && show && u ? `<a class="e2qa-jump" href="#/e2/play/${y}/${u.id}" title="跳精读">精读→</a>` : ''}
                </div>`;
              }).join('')}
            </div>
          </section>`;
        }

        $app.innerHTML = `<div class="e2n-shell">
          <div class="e2n-top">
            <a href="#/e2" class="e2n-back">‹ 全部年份</a>
            <h1 class="e2n-yh">${y} 年考研英语二</h1>
            <a href="e2/pdf/e2-${y}.pdf" download class="e2n-pdf">原版 PDF</a>
          </div>

          <div class="e2n-cta-row e2y-acts">
            <a href="#/e2/print/${y}" class="go e2n-main-go">打印 / 导出 A4</a>
            <button type="button" class="e2n-sub-go${qaOpen ? ' on' : ''}" id="e2QaToggle">${qaOpen ? '收起对答案' : `极速对答案 (${yp.done}/45)`}</button>
          </div>

          ${qaHtml}

          <div class="e2n-ulist">
            ${p.units.map(u => {
              const up = unitProgress(p, u);
              const hasNote = NOTES.get(u.id);
              const status = up.total > 0
                ? (up.done ? `${up.right}/${up.done}${up.done === up.total ? '✓' : ''}` : `${up.total}题`)
                : (hasNote ? '已练' : '主观');
              const stCls = up.total > 0 && up.done === up.total
                ? (up.right / up.total >= 0.8 ? 'ok' : 'warn')
                : '';
              return `<div class="e2n-urow-wrap">
                <a class="e2n-urow" href="#/e2/play/${y}/${u.id}">
                  <span class="e2n-sec-tag ${u.sec}">${SEC_NAME[u.sec] || '题组'}</span>
                  <div class="e2n-umain">
                    <div class="e2n-utop"><b>${esc(u.label)}</b><span class="e2n-udiff">${esc((u.diff && u.diff.tag) || '中')}</span></div>
                    <div class="e2n-usub">${esc((u.diff && u.diff.why) || '真题精刷 · 点词即查')}</div>
                  </div>
                  <span class="e2n-ust ${stCls}">${status}</span>
                </a>
                <button type="button" class="e2n-uprint" data-uprint="${esc(u.id)}" title="同步打印本篇 A4">打印</button>
              </div>`;
            }).join('')}
          </div>
          <p class="ai-note">点击任意单元进入精读点词；右侧「打印」一键输出单篇纯净 A4 卷</p>
        </div>`;

        const qtg = $('#e2QaToggle');
        if (qtg) qtg.onclick = () => { qaOpen = !qaOpen; paintYear(); };
        const qall = $('#e2QaTogAll');
        if (qall) qall.onclick = () => { qaRevealAll = !qaRevealAll; paintYear(); };
        $app.querySelectorAll('[data-qaq][data-qaa]').forEach(b => b.onclick = () => {
          MY.set(y, b.dataset.qaq, b.dataset.qaa);
          qaRevealed.add(b.dataset.qaq);
          paintYear();
        });
        $app.querySelectorAll('[data-qarev]').forEach(b => b.onclick = () => {
          const k = b.dataset.qarev;
          if (qaRevealed.has(k)) qaRevealed.delete(k); else qaRevealed.add(k);
          paintYear();
        });
        $app.querySelectorAll('[data-uprint]').forEach(b => b.onclick = () => {
          const u = p.units.find(x => x.id === b.dataset.uprint);
          if (!u || typeof window.avPrintHtml !== 'function') return;
          window.avPrintHtml(`英语二-${y}-${u.label}`, buildE2PrintHtml(y, p, [u], 'exam'));
        });
      };

      paintYear();
      window.scrollTo(0, 0);
    } catch (e) {
      $app.innerHTML = `<div class="e2n-shell">${topTabsHtml('papers')}<div class="e2n-loading">${esc(e.message)}</div></div>`;
    }
  }

  /* ───────────── 3. 原生沉浸精刷与核对台 (#/e2/play/<year>/<unitId>) ───────────── */
  const STEM_STOP = new Set([
    'according', 'paragraph', 'paragraphs', 'first', 'last', 'learned', 'inferred', 'author', 'authors',
    'text', 'passage', 'following', 'which', 'about', 'shows', 'show', 'suggests', 'suggest', 'holds', 'hold',
    'believe', 'believes', 'believed', 'based', 'compared', 'result', 'intended', 'aimed', 'example', 'case',
    'illustrates', 'mentions', 'should', 'would', 'could', 'might', 'their', 'these', 'those', 'there', 'being',
    'other', 'people', 'practice', 'problem', 'answer', 'means', 'because', 'mainly', 'mostly', 'today', 'past',
    'existing', 'into', 'from', 'with', 'that', 'this', 'have', 'been', 'were', 'what', 'when', 'where', 'does',
    'more', 'most', 'some', 'many', 'such', 'than', 'very', 'only', 'also', 'well', 'much', 'need', 'needs',
    'helps', 'help', 'make', 'made', 'take', 'takes', 'give', 'gives', 'find', 'true', 'false', 'best', 'title'
  ]);

  // 选项分歧/方向词（仅在开启「决策标尺」时高亮选项，不污染全篇原文）
  const OPT_DIR_RE = /\b(more|less|higher|lower|greater|bigger|smaller|wider|broader|fewer|further|increase(?:s|d|ing)?|reduce(?:s|d|ing)?|boost(?:s|ed|ing)?|lighten(?:s|ed|ing)?|expand(?:s|ed|ing)?|limit(?:s|ed|ing)?|prevent(?:s|ed|ing)?|avoid(?:s|ed|ing)?|lack(?:s|ed|ing)?|fail(?:s|ed|ing)?|delayed|costly|excessive|only|merely|hardly|barely|rarely|never|too|completely|primarily|not|no|without|positive|negative|critical|skeptical|cautious|optimistic|pessimistic|indifferent|conflicting|shared|common)\b/gi;

  // 依据句内部逻辑枢纽（仅在已定位依据句/当前完形句内标出，帮助切分让步壳子与真实结论）
  const PIVOT_RE = /\b(however|yet|but|although|though|despite|whereas|rather\s+than|instead\s+of|instead|because|to\s+ensure|to\s+help|not\s+just|not\s+only|but\s+also|in\s+fact|actually|notably)\b/gi;

  // 英译汉从句/结构切分引导词
  const CLAUSE_RE = /\b(which|that|who|whom|whose|where|when|although|though|even\s+though|because|while|whereas|unless|until|whether|so\s+that|in\s+order\s+to)\b/gi;

  function highlightTextOnly(htmlStr, re, cls) {
    if (!re) return htmlStr;
    return String(htmlStr || '').replace(/(<[^>]+>)|([^<]+)/g, (all, tag, txt) => {
      if (tag) return tag;
      return txt.replace(re, m => `<mark class="${cls}">${m}</mark>`);
    });
  }

  function markOptDiffs(escapedTxt) {
    return highlightTextOnly(escapedTxt, OPT_DIR_RE, 'e2-odir');
  }

  function markPivotOnly(htmlStr) {
    return highlightTextOnly(htmlStr, PIVOT_RE, 'e2-piv');
  }

  function stemTactic(stem) {
    const s = String(stem || '');
    if (/\b(example|case|illustrates|mentions)\b/i.test(s)) return { tag: '例证题', tip: '例子本身非重点，看例子前一句或段首论点' };
    if (/\b(as a result of|intended to|aimed to|why|reason|result of)\b/i.test(s)) return { tag: '因果/目的', tip: '盯准因果方向，警惕把结果当原因的干扰项' };
    if (/\b(compared with|rather than|differ|contrast)\b/i.test(s)) return { tag: '对比题', tip: '抓“过去 vs 现在 / A vs B”双落点，防张冠李戴' };
    if (/\b(Paragraphs?\s+\d+|first\s+two\s+paragraphs?|last\s+paragraph)\b/i.test(s)) return { tag: '限段题', tip: '直接跳指定段，其余段落一律忽略' };
    if (/\b(inferred|learned|attitude|view|tone|suggests|holds)\b/i.test(s)) return { tag: '推断/观点', tip: '找原文同义改写，优先排掉过度绝对项' };
    return { tag: '细节定位', tip: '点下方题干实词扫原文，锁定依据句再核对' };
  }

  function stemScanRegex(term) {
    const clean = String(term || '').replace(/^[“”"'’]+|[“”"'’]+$/g, '').trim();
    if (!clean) return null;
    const norm = clean.replace(/[’']s$/i, '');
    const escR = norm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (norm.includes(' ') || norm.includes('-')) return new RegExp(escR, 'gi');
    let root = norm;
    if (root.length >= 6 && /(ing|ied|ies|ed|es|s)$/i.test(root)) {
      root = root.replace(/(ing|ied|ies|ed|es|s)$/i, '');
    } else if (root.length >= 5 && /s$/i.test(root)) {
      root = root.slice(0, -1);
    }
    const escRoot = root.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escRoot}[A-Za-z'’-]*`, 'gi');
  }

  function extractStemAnchors(stem) {
    const raw = String(stem || '');
    const found = [];
    const seen = new Set();
    const add = (label, term, kind) => {
      const k = term.toLowerCase();
      if (!term || seen.has(k)) return;
      seen.add(k);
      found.push({ label, term, kind });
    };
    for (const m of raw.matchAll(/[“"]([^”"]{2,40})[”"]/g)) add(m[1], m[1], 'quote');
    for (const m of raw.matchAll(/\b[A-Za-z]+-[A-Za-z-]+\b/g)) add(m[0], m[0], 'term');
    for (const m of raw.matchAll(/(?!^)\b([A-Z][A-Za-z.'’-]+(?:\s+[A-Z][A-Za-z.'’-]+)*)\b/g)) {
      const t = m[1].replace(/[’']s$/i, '');
      if (!/^Paragraphs?$/i.test(t) && t.length >= 2) add(m[1], t, 'proper');
    }
    for (const m of raw.matchAll(/\b([A-Za-z]{4,})\b/g)) {
      const w = m[1];
      if (STEM_STOP.has(w.toLowerCase())) continue;
      if (found.some(x => x.term.toLowerCase().includes(w.toLowerCase()))) continue;
      add(w, w, 'word');
      if (found.length >= 5) break;
    }
    return found.slice(0, 5);
  }

  function parseLocTargets(locStr) {
    const out = [];
    String(locStr || '').split('+').forEach(part => {
      const m = /^¶(\d+)(?:·(\d+))?$/.exec(part.trim());
      if (m) out.push({ p: +m[1], s: m[2] ? +m[2] : null, raw: part.trim() });
    });
    return out;
  }

  function splitSentences(paraHtml, pIdx, cuts, opts) {
    const o = opts || {};
    if (paraHtml.includes('<u ')) {
      let body = paraHtml;
      if (o.clozePivot) body = markPivotOnly(body);
      const isDim = o.dimParas && !o.dimParas.has(String(pIdx));
      const pTag = o.showPno ? `<span class="e2-pno">¶${pIdx}</span>` : '';
      return `<p data-p="${pIdx}"${isDim ? ' class="e2-dim"' : ''}>${pTag}${body}</p>`;
    }
    const raw = String(paraHtml || '');
    let parts = null;
    if (Array.isArray(cuts) && cuts.length) {
      parts = cuts.map(c => raw.slice(c[0], c[1]));
    } else {
      parts = raw.match(/[^.!?]+(?:[.!?]+["”’')\]]*|$)/g) || [raw];
    }
    const scanRe = o.scanRe || null;
    const hitSet = o.hitSet || null;
    let sIdx = 0;
    const inner = parts.map(seg => {
      if (!seg.trim()) return esc(seg);
      sIdx++;
      let body = esc(seg);
      const isHit = hitSet && (hitSet.has(`${pIdx}:${sIdx}`) || hitSet.has(`${pIdx}:*`));
      if (isHit && o.ruler) body = markPivotOnly(body);
      if (o.transGuide) body = highlightTextOnly(body, CLAUSE_RE, 'e2-piv');
      if (scanRe) body = highlightTextOnly(body, scanRe, 'e2-scan');
      return `<span class="e2-sn${isHit ? ' e2-hit' : ''}" data-p="${pIdx}" data-s="${sIdx}">${body}</span>`;
    }).join('');
    const pTag = o.showPno ? `<span class="e2-pno">¶${pIdx}</span>` : '';
    const isDim = o.dimParas && !o.dimParas.has(String(pIdx));
    return `<p data-p="${pIdx}"${isDim ? ' class="e2-dim"' : ''}>${pTag}${inner}</p>`;
  }

  function renderSubStemSkim(stem, cuts, skimOn, rulerOn, scanRe) {
    const raw = String(stem || '');
    let parts = null;
    if (Array.isArray(cuts) && cuts.length) {
      parts = cuts.map(c => raw.slice(c[0], c[1]));
    } else {
      parts = raw.match(/[^.!?]+(?:[.!?]+["”’')\]]*|$)/g) || [raw];
    }
    const total = parts.length;
    return parts.map((seg, i) => {
      let body = esc(seg);
      const isEdge = i === 0 || i === total - 1;
      const hasPivot = PIVOT_RE.test(seg);
      PIVOT_RE.lastIndex = 0;
      if (rulerOn && hasPivot) body = markPivotOnly(body);
      if (scanRe) body = highlightTextOnly(body, scanRe, 'e2-scan');
      const dim = skimOn && total >= 3 && !isEdge && !hasPivot;
      return `<span class="e2-sub-sn${dim ? ' is-mid' : ''}">${body}</span>`;
    }).join('');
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
      const isReading = u.sec === 'reading';
      const isCloze = u.sec === 'cloze';
      const isPartB = u.sec === 'partb';
      const isTrans = u.sec === 'translation';
      const hasObj = isCloze || isReading || isPartB;
      const defaultSecs = isReading ? 18 * 60 : isCloze ? 15 * 60 : isPartB ? 12 * 60 : 25 * 60;
      let mobileTab = 'passage'; // 'passage' | 'qs'
      let unitLeft = defaultSecs, unitTimerOn = false;

      // 全题型决策专注状态（独立新 key 记住偏好，零改动原题库与老 localStorage）
      const FPREF_KEY = 'e2.focus.prefs.v1';
      const fPref = WR_LS.read(FPREF_KEY, { focus: true, ruler: true, skim: false, transSplit: false, transGuide: true });
      const saveFPref = () => WR_LS.write(FPREF_KEY, { focus: focusMode, ruler: rulerOn, skim: skimOn, transSplit, transGuide });
      let focusMode = !!fPref.focus;       // 阅读=定位专注模式；完形=逐空聚焦模式
      let rulerOn = !!fPref.ruler;         // 决策标尺：选项方向/比较词 + 仅在依据句/当前空标句内枢纽
      let skimOn = !!fPref.skim;           // Part B 小标题：首尾句显影
      let transSplit = !!fPref.transSplit; // 英译汉：逐句拆译
      let transGuide = !!fPref.transGuide; // 英译汉：从句骨架标示
      let activeIdx = 0;
      let scanTerm = '';
      const locMap = {};
      const elimMap = {};        // { [qNum]: Set(['A', 'B']) } 选项排雷

      function getLocState(n) {
        if (!locMap[n]) locMap[n] = { status: 'pending', tries: 0, sec: 0, startedAt: Date.now(), fb: '', fbKind: '' };
        return locMap[n];
      }
      function getElimSet(n) {
        if (!elimMap[n]) elimMap[n] = new Set();
        return elimMap[n];
      }
      function toggleElim(n, L) {
        const set = getElimSet(n);
        if (set.has(L)) set.delete(L);
        else {
          set.add(L);
          if (MY.get(y)[n] === L) MY.set(y, n, '');
        }
      }
      function fmtMMSS(s) {
        return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
      }

      // 完形：反查第 n 空位于第几段（1-indexed）
      function findClozePara(qNum) {
        const needle = `<u class="gap">${qNum}</u>`;
        for (let i = 0; i < (u.passage || []).length; i++) {
          if (String(u.passage[i]).includes(needle)) return i + 1;
        }
        return 0;
      }

      // 英译汉：利用 u.pcut 展平所有英文句子
      function getTransSentences() {
        const out = [];
        (u.passage || []).forEach((para, pi) => {
          const cuts = u.pcut && u.pcut[pi];
          const segs = Array.isArray(cuts) && cuts.length
            ? cuts.map(c => para.slice(c[0], c[1]))
            : (String(para || '').match(/[^.!?]+(?:[.!?]+["”’')\]]*|$)/g) || [para]);
          segs.forEach(seg => { if (seg.trim()) out.push(seg.trim()); });
        });
        return out;
      }

      function startQTimer() {
        clearInterval(e2QTick); e2QTick = null;
        if (!isReading || !focusMode || gradedUnits.has(u.id)) return;
        const q = u.qs[activeIdx];
        if (!q) return;
        const st = getLocState(String(q.n));
        const elT = $('#e2QTimer');
        if (!elT) return;
        const update = () => {
          const sec = st.status === 'pending' ? Math.max(0, Math.floor((Date.now() - st.startedAt) / 1000)) : st.sec;
          elT.textContent = (st.status === 'pending' ? '定位中 ' : '定位 ') + fmtMMSS(sec);
          elT.classList.toggle('warn', sec >= 90);
        };
        update();
        if (st.status === 'pending') e2QTick = setInterval(update, 1000);
      }

      function renderOptionRow(n, op, pick, ans, showKey, canElim, isGrid) {
        const m = /^([A-GTF])[\.\s、]+([\s\S]*)$/.exec(op);
        const L = m ? m[1] : op.slice(0, 1);
        const rawTxt = m ? m[2] : op;
        const txtHtml = isPartB && u.type !== 'tf'
          ? ''
          : (rulerOn ? markOptDiffs(esc(rawTxt)) : esc(rawTxt));
        const isElim = !showKey && getElimSet(n).has(L);
        let cls = 'e2p-opt';
        if (pick === L) cls += ' pick';
        if (isElim) cls += ' elim';
        if (showKey && ans === L) cls += ' ans';
        if (showKey && pick === L && pick !== ans) cls += ' bad';
        const btn = `<button type="button" class="${cls}" data-q="${n}" data-a="${L}" title="${canElim ? '左键选答案，右键划除干扰项' : ''}"><b>${L}</b><span>${txtHtml}</span></button>`;
        if (!canElim || showKey || isGrid) return btn;
        return `<div class="e2p-orow">${btn}<button type="button" class="e2p-elim${isElim ? ' on' : ''}" data-eq="${n}" data-ea="${L}" title="划除干扰项">×</button></div>`;
      }

      function paint(keepScroll, scrollTargetSel) {
        const prevLeft = $app.querySelector('.e2p-left');
        const savedLeftScroll = keepScroll && prevLeft ? prevLeft.scrollTop : null;
        const mine = MY.get(y);
        const up = unitProgress(p, u);
        const showKey = gradedUnits.has(u.id);
        const prevU = p.units[uIdx - 1], nextU = p.units[uIdx + 1];
        const curQ = (isReading || isCloze) ? (u.qs[activeIdx] || u.qs[0]) : null;
        const curSt = isReading && curQ ? getLocState(String(curQ.n)) : null;
        const isBlindLocating = isReading && focusMode && !showKey && curSt && curSt.status === 'pending';

        // 计算原文依据高亮集与降噪段落集
        let hitSet = null;
        let dimParas = null;
        let curClozeP = 0;
        const scanRe = scanTerm ? stemScanRegex(scanTerm) : null;

        if (isReading && focusMode && !showKey && curQ && (curSt.status === 'hit' || curSt.status === 'skipped')) {
          const targets = parseLocTargets(curQ.note && curQ.note.loc);
          if (targets.length) {
            hitSet = new Set();
            dimParas = new Set();
            targets.forEach(t => {
              dimParas.add(String(t.p));
              hitSet.add(t.s ? `${t.p}:${t.s}` : `${t.p}:*`);
            });
          }
        } else if (isCloze && focusMode && !showKey && curQ) {
          curClozeP = findClozePara(curQ.n);
          if (curClozeP) dimParas = new Set([String(curClozeP)]);
        } else if (isPartB && u.type === 'match' && scanRe) {
          const hitP = new Set();
          (u.passage || []).forEach((para, idx) => {
            if (scanRe.test(para)) hitP.add(String(idx + 1));
            scanRe.lastIndex = 0;
          });
          if (hitP.size) dimParas = hitP;
        }

        // 统计扫描词命中次数
        let scanHits = 0;
        if (scanRe) {
          const scanSource = (isPartB && u.type === 'sub')
            ? u.qs.map(q => q.stem || '').join(' ')
            : (u.passage || []).join(' ');
          const mAll = scanSource.match(scanRe);
          scanHits = mAll ? mAll.length : 0;
          scanRe.lastIndex = 0;
        }

        // Part B 备选池已用映射：{ 'A': ['41'], ... }
        const poolUsedBy = {};
        if (isPartB && u.pool && u.pool.length) {
          u.qs.forEach(q => {
            const pk = mine[String(q.n)];
            if (pk) (poolUsedBy[pk] = poolUsedBy[pk] || []).push(String(q.n));
          });
        }

        // 1. 原文区
        let passHtml = '';
        if (u.dir && !focusMode) passHtml += `<div class="e2p-dir">${esc(u.dir)}</div>`;
        if (u.figs && u.figs.length) {
          passHtml += u.figs.map(f => `<figure class="e2p-fig"><img src="e2/${esc(f)}" alt="${y} 年图表"></figure>`).join('');
        }
        if (u.pool && u.pool.length) {
          passHtml += `<div class="e2p-pool"><div class="e2p-ph">备选项 (${u.pool.length} 选 ${u.qs.length} · 点击选项可扫核心词)</div>
            ${u.pool.map(o => {
              const usedNs = poolUsedBy[o.k] || [];
              const anc = extractStemAnchors(o.t)[0];
              const pTerm = anc ? anc.term : o.t.split(/\s+/)[0];
              const isScan = scanTerm && pTerm && scanTerm.toLowerCase() === pTerm.toLowerCase();
              const txtH = rulerOn ? markOptDiffs(esc(o.t)) : esc(o.t);
              return `<div class="e2p-po${usedNs.length ? ' used' : ''}${isScan ? ' on' : ''}" data-pscan="${esc(pTerm || '')}">
                <b>${esc(o.k)}.</b><span>${txtH}</span>
                ${usedNs.length ? `<em class="e2p-pused">→ ${usedNs.join(',')}</em>` : ''}
              </div>`;
            }).join('')}
          </div>`;
        }
        if (u.passage && u.passage.length) {
          passHtml += `<div class="e2p-text${isBlindLocating ? ' is-locating' : ''}" id="e2PassText">
            ${u.passage.map((para, i) => {
              const pNo = i + 1;
              const cuts = u.pcut && u.pcut[i];
              let htmlP = splitSentences(para, pNo, cuts, {
                showPno: isReading || isPartB || isCloze,
                hitSet,
                dimParas,
                ruler: rulerOn,
                scanRe,
                transGuide: isTrans && transGuide,
                clozePivot: isCloze && rulerOn && (!focusMode || pNo === curClozeP)
              });
              if (isCloze) {
                htmlP = htmlP.replace(/<u class="gap">(\d+)<\/u>/g, (_, n) => {
                  const pick = mine[n] || '';
                  const ans = p.answers[n] || '';
                  const isCur = focusMode && !showKey && curQ && String(curQ.n) === n;
                  const cls = (showKey && pick ? (pick === ans ? ' ok' : ' bad') : pick ? ' pick' : '') + (isCur ? ' cur' : '');
                  return `<button type="button" class="e2-gap${cls}" data-jumpq="${n}">${n}${pick ? '·' + pick : ''}</button>`;
                });
              }
              return htmlP;
            }).join('')}
          </div>`;
        }

        // 2. 分题型决策工具条（全客观题 + 翻译均覆盖）
        let focusBarHtml = '';
        if (isReading) {
          const hitList = u.qs.map(q => locMap[String(q.n)]).filter(Boolean);
          const hitCnt = hitList.filter(s => s.status === 'hit').length;
          const firstTryCnt = hitList.filter(s => s.status === 'hit' && s.tries === 1).length;
          focusBarHtml = `<div class="e2f-bar">
            <div class="e2f-toggles">
              <button type="button" class="e2f-pill${focusMode ? ' on' : ''}" id="e2ToggleFocus">定位专注模式</button>
              <button type="button" class="e2f-pill${rulerOn ? ' on' : ''}" id="e2ToggleRuler">决策标尺</button>
            </div>
            <div class="e2f-meta">
              ${focusMode && !showKey
                ? `<span class="e2f-qt" id="e2QTimer">定位中 00:00</span><span class="e2f-stat">命中 ${hitCnt}/${u.qs.length}${firstTryCnt ? ` · 一击 ${firstTryCnt}` : ''}</span>`
                : `<span class="e2f-tip">${rulerOn ? '已标选项方向分歧 + 依据句内转折枢纽' : '右键或点 × 划除干扰项 · 开启定位模式练先锁句'}</span>`}
            </div>
          </div>`;
        } else if (isCloze) {
          focusBarHtml = `<div class="e2f-bar">
            <div class="e2f-toggles">
              <button type="button" class="e2f-pill${focusMode ? ' on' : ''}" id="e2ToggleFocus">逐空聚焦</button>
              <button type="button" class="e2f-pill${rulerOn ? ' on' : ''}" id="e2ToggleRuler">决策标尺</button>
            </div>
            <div class="e2f-meta">
              <span class="e2f-tip">${focusMode ? `第 ${activeIdx + 1}/${u.qs.length} 空 · 仅高亮当前段，支持 ←/→ 与 A–D` : '开启「逐空聚焦」屏蔽无关段落，点 × 排雷'}</span>
            </div>
          </div>`;
        } else if (isPartB) {
          focusBarHtml = `<div class="e2f-bar">
            <div class="e2f-toggles">
              ${u.type === 'sub' ? `<button type="button" class="e2f-pill${skimOn ? ' on' : ''}" id="e2ToggleSkim">首尾句显影</button>` : ''}
              <button type="button" class="e2f-pill${rulerOn ? ' on' : ''}" id="e2ToggleRuler">决策标尺</button>
              ${scanTerm ? `<button type="button" class="e2f-pill on" id="e2ClearScan">清除扫描「${esc(scanTerm)}」(${scanHits}) ×</button>` : ''}
            </div>
            <div class="e2f-meta">
              <span class="e2f-tip">${u.type === 'match' ? '点击右侧人名或顶部选项，原文自动锁段高亮' : u.type === 'sub' ? '点顶部选项扫复现词 · 首尾句显影跳过中间废话' : '开启「决策标尺」盯住选项绝对化与方向词'}</span>
            </div>
          </div>`;
        } else if (isTrans) {
          focusBarHtml = `<div class="e2f-bar">
            <div class="e2f-toggles">
              <button type="button" class="e2f-pill${transSplit ? ' on' : ''}" id="e2ToggleTSplit">逐句拆译</button>
              <button type="button" class="e2f-pill${transGuide ? ' on' : ''}" id="e2ToggleTGuide">从句骨架标示</button>
            </div>
            <div class="e2f-meta">
              <span class="e2f-tip">${transGuide ? '已标从句与并列引导词，先切主谓宾骨架再挂修饰' : '支持按句逐条拆译，自动合并保存'}</span>
            </div>
          </div>`;
        }

        // 3. 题目/练笔区
        let qsHtml = '';
        if (hasObj) {
          if (showKey) {
            const pct = up.total ? Math.round(up.right / up.total * 100) : 0;
            const doneLocs = isReading ? u.qs.map(q => locMap[String(q.n)]).filter(s => s && s.status === 'hit') : [];
            const avgSec = doneLocs.length ? Math.round(doneLocs.reduce((a, b) => a + b.sec, 0) / doneLocs.length) : 0;
            const firstCnt = doneLocs.filter(s => s.tries === 1).length;
            const locReport = doneLocs.length ? ` · 一击定位 ${firstCnt}/${u.qs.length}（均 ${avgSec}s）` : '';
            qsHtml += `<div class="e2p-score">
              <div><b>${up.right} / ${up.total}</b><span>正确率 ${pct}% · 已答 ${up.done} 题${locReport}</span></div>
              <div class="e2p-sacts">
                <button type="button" class="e2p-sbtn" id="e2HideKey">隐藏解析</button>
                <button type="button" class="e2p-sbtn" id="e2ResetU">重做本篇</button>
              </div>
            </div>`;
            // 完形/阅读复盘：按 dwhy 统计错题维度分布
            const badCats = {};
            u.qs.forEach(q => {
              const n = String(q.n), pk = mine[n], ans = p.answers && p.answers[n];
              if (pk && ans && pk !== ans && q.note && q.note.dwhy) {
                badCats[q.note.dwhy] = (badCats[q.note.dwhy] || 0) + 1;
              }
            });
            const catKeys = Object.keys(badCats).sort((a, b) => badCats[b] - badCats[a]);
            if (catKeys.length) {
              qsHtml += `<div class="e2f-dwhy"><b>错题维度：</b>${catKeys.map(k => `<span class="e2f-dtag">${esc(k)} ×${badCats[k]}</span>`).join('')}</div>`;
            }
          }

          // 单题/逐空聚焦视图（阅读定位专注 / 完形逐空聚焦）
          if ((isReading || isCloze) && focusMode && !showKey && curQ) {
            const n = String(curQ.n), pick = mine[n] || '';
            const locked = isReading && curSt && curSt.status === 'pending';
            qsHtml += `<div class="e2f-steps${isCloze ? ' is-cloze' : ''}">${u.qs.map((q, idx) => {
              const qn = String(q.n), st = locMap[qn];
              const cls = ['e2f-step'];
              if (idx === activeIdx) cls.push('on');
              if (mine[qn]) cls.push('done');
              else if (st && st.status === 'hit') cls.push('loc');
              return `<button type="button" class="${cls.join(' ')}" data-step="${idx}">${qn}</button>`;
            }).join('')}</div>`;

            let tacticHtml = '', anchorsHtml = '', statusStrip = '', gateHtml = '';
            if (isReading) {
              const tac = stemTactic(curQ.stem);
              tacticHtml = `<div class="e2f-tac"><b>${tac.tag}</b><span>${tac.tip}</span></div>`;
              const ancs = extractStemAnchors(curQ.stem);
              if (ancs.length) {
                anchorsHtml = `<div class="e2f-ancs"><span>扫原文：</span>${ancs.map(a => {
                  const on = scanTerm && scanTerm.toLowerCase() === a.term.toLowerCase();
                  return `<button type="button" class="e2f-achip${on ? ' on' : ''}" data-scan="${esc(a.term)}">${esc(a.label)}</button>`;
                }).join('')}${scanTerm ? `<span class="e2f-acnt">原文 ${scanHits} 处</span>` : ''}</div>`;
              }
              const targets = parseLocTargets(curQ.note && curQ.note.loc);
              const locPills = targets.map(t => `<button type="button" class="e2f-jloc" data-jloc="${esc(t.raw)}">${esc(t.raw)}</button>`).join('');
              if (curSt.status === 'hit') {
                statusStrip = `<div class="e2f-badge ok">
                  <span class="e2f-locs">命中 ${locPills} · ${curSt.sec}s${curSt.tries === 1 ? '（一击）' : `（${curSt.tries}次）`}${targets.length > 1 ? ' · 多句合看' : ''}</span>
                  <button type="button" class="e2f-mini" id="e2Relocate">重定位</button>
                </div>`;
              } else if (curSt.status === 'skipped') {
                statusStrip = `<div class="e2f-badge skip">
                  <span class="e2f-locs">已显影 ${locPills}</span>
                  <button type="button" class="e2f-mini" id="e2Relocate">重定位</button>
                </div>`;
              }
              if (locked) {
                gateHtml = `<div class="e2f-gate">
                  <div class="e2f-gt">点上方实词扫原文，再点击左侧答题依据句（精准判定后展开选项）</div>
                  ${curSt.fb ? `<div class="e2f-fb ${curSt.fbKind}">${esc(curSt.fb)}</div>` : ''}
                  <div class="e2f-gacts">
                    <button type="button" class="e2f-skip" id="e2SkipLoc">跳过定位，直接看选项</button>
                  </div>
                </div>`;
              }
            }

            const optsHtml = locked ? '' : `<div class="e2p-opts${isCloze ? ' o2' : ''}">
              ${(curQ.opts || []).map(op => renderOptionRow(n, op, pick, '', false, true, false)).join('')}
            </div>`;

            qsHtml += `<div class="e2p-q e2f-card" id="e2q-${n}">
              ${tacticHtml}
              <div class="e2p-qh"><span class="e2p-qn">${n}.</span>${curQ.stem ? `<span class="e2p-stem">${esc(curQ.stem)}</span>` : `<span class="e2p-stem">选择第 ${n} 空最佳词项（左侧已锁第 ¶${curClozeP} 段）</span>`}</div>
              ${anchorsHtml}
              ${statusStrip}
              ${gateHtml}
              ${optsHtml}
            </div>`;

            qsHtml += `<div class="e2f-nav">
              <button type="button" class="e2p-sbtn" id="e2PrevQ" ${activeIdx === 0 ? 'disabled' : ''}>‹ 上一${isCloze ? '空' : '题'}</button>
              ${activeIdx < u.qs.length - 1
                ? `<button type="button" class="e2p-sbtn pri" id="e2NextQ">下一${isCloze ? '空' : '题'} ›</button>`
                : `<button type="button" class="go e2f-go" id="e2GradeBtn">交卷核对（${up.done}/${up.total}）</button>`}
            </div>`;
            if (activeIdx < u.qs.length - 1 && up.done === up.total) {
              qsHtml += `<button type="button" class="go e2p-submit" id="e2GradeBtn">全部已答，交卷核对答案与定位</button>`;
            }
          } else {
            // 常规列表视图（支持排雷、决策标尺、Part B 首尾句显影 & 人名点击扫描）
            qsHtml += `<div class="e2p-qlist">${u.qs.map((q, qIdx) => {
              const n = String(q.n), pick = mine[n] || '', ans = (p.answers && p.answers[n]) || (q.note && q.note.a) || '';
              const opts = isPartB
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
                const st = locMap[n];
                const locMeta = st && st.status === 'hit' ? `<span class="e2p-why">定位 ${st.sec}s</span>` : '';
                noteHtml = `<div class="e2p-note">
                  <div class="e2p-nh">
                    <span class="e2p-ans">正解 ${esc(ans)}</span>
                    ${q.note.dwhy ? `<span class="e2p-why">${esc(q.note.dwhy)}</span>` : ''}
                    ${locMeta}
                    ${q.note.loc ? `<button type="button" class="e2p-loc" data-loc="${esc(q.note.loc)}">定位 ${esc(q.note.loc)}</button>` : ''}
                  </div>
                  ${q.note.key ? `<div class="e2p-key"><b>关键：</b>${esc(q.note.key)}</div>` : ''}
                  ${wLines ? `<div class="e2p-wlist">${wLines}</div>` : ''}
                </div>`;
              }
              let stemHtml = '';
              if (q.stem) {
                if (isPartB && u.type === 'sub') {
                  const segCut = u.seg && u.seg[qIdx] && u.seg[qIdx].cut;
                  stemHtml = `<span class="e2p-stem">${renderSubStemSkim(q.stem, segCut, skimOn, rulerOn, scanRe)}</span>`;
                } else if (isPartB && u.type === 'match') {
                  const isCurScan = scanTerm && scanTerm.toLowerCase() === q.stem.trim().toLowerCase();
                  stemHtml = `<span class="e2p-stem is-scanbtn${isCurScan ? ' on' : ''}" data-scan="${esc(q.stem.trim())}" title="点击在原文中锁定此人名/条目">${esc(q.stem)}</span>`;
                } else {
                  stemHtml = `<span class="e2p-stem">${esc(q.stem)}</span>`;
                }
              }
              const isGrid = isPartB && u.type !== 'tf';
              return `<div class="e2p-q${isOk ? ' ok' : isBad ? ' bad' : ''}" id="e2q-${n}">
                <div class="e2p-qh"><span class="e2p-qn">${n}.</span>${stemHtml}</div>
                <div class="e2p-opts${isCloze ? ' o2' : isGrid ? ' ogrid' : ''}">
                  ${opts.map(op => renderOptionRow(n, op, pick, ans, showKey, !isGrid, isGrid)).join('')}
                </div>
                ${noteHtml}
              </div>`;
            }).join('')}</div>`;
            if (!showKey) {
              qsHtml += `<button type="button" class="go e2p-submit" id="e2GradeBtn">交卷核对答案与定位（已选 ${up.done}/${up.total}）</button>`;
            }
          }
        } else {
          const savedText = NOTES.get(u.id);
          const isSmall = u.id.includes('w47');
          const tgtW = isTrans ? 0 : (isSmall ? 100 : 150);
          const curW = wcEn(savedText);
          if (isTrans && transSplit) {
            const sents = getTransSentences();
            const savedLines = String(savedText || '').split('\n');
            qsHtml = `<div class="e2p-subbox">
              <div class="e2p-sbh"><b>英译汉逐句拆译台（共 ${sents.length} 句 · 自动合并保存）</b></div>
              <div class="e2t-list">
                ${sents.map((en, si) => `<div class="e2t-row">
                  <div class="e2t-en"><span class="e2t-no">S${si + 1}</span>${transGuide ? highlightTextOnly(esc(en), CLAUSE_RE, 'e2-piv') : esc(en)}</div>
                  <textarea class="e2t-ta" data-ts="${si}" placeholder="先抓主谓宾，再写第 ${si + 1} 句中文译文…">${esc(savedLines[si] || '')}</textarea>
                </div>`).join('')}
              </div>
            </div>`;
          } else {
            qsHtml = `<div class="e2p-subbox">
              <div class="e2p-sbh">
                <b>${isTrans ? '英译汉练笔区' : isSmall ? '小作文练笔（目标 ≥ 100 词）' : '大作文练笔（目标 ≥ 150 词）'}</b>
                ${tgtW ? `<span class="mono" id="e2Wc">${curW} / ${tgtW} words</span>` : ''}
              </div>
              <textarea class="e2p-ta" id="e2SubTa" placeholder="${isTrans ? '在此写下你的中文译文（自动保存），也可点上方「逐句拆译」按句精翻…' : '在此直接英文作答（自动保存，实时统计词数）…'}">${esc(savedText)}</textarea>
              ${u.sec === 'writing' ? `<div class="e2p-wlinks"><a href="#/e2/writing/samples" class="e2n-sub-go">查看历年高分范文与模板 →</a></div>` : ''}
            </div>`;
          }
        }

        const splitCls = hasObj ? 'e2p-split' : 'e2p-split is-single';
        const hintText = isBlindLocating
          ? `定位中（第 ${curQ.n} 题）：点击文中依据句判定；命中后自动展开选项`
          : '提示：点击文中任意英文单词可即刻查词并收入生词本';
        $app.innerHTML = `<div class="e2p-shell">
          <div class="e2p-bar">
            <a href="#/e2/y/${y}" class="e2n-back">‹ ${y}</a>
            <span class="e2p-title">${esc(u.label)}</span>
            <button type="button" class="wr-timer${unitLeft === 0 ? ' over' : unitTimerOn ? ' on' : ''}" id="e2Timer">${(unitLeft === 0 ? '超时 ' : unitTimerOn ? '计时 ' : '') + fmtMMSS(unitLeft)}</button>
            <button type="button" class="e2n-pdf" id="e2PrintUnit">打印本篇</button>
          </div>

          ${focusBarHtml}

          ${hasObj ? `<div class="e2p-mtabs">
            <button type="button" class="${mobileTab === 'passage' ? 'on' : ''}" data-mt="passage">${isBlindLocating ? '点句定位' : '原文精读'}</button>
            <button type="button" class="${mobileTab === 'qs' ? 'on' : ''}" data-mt="qs">题目与核对 (${up.done}/${up.total})</button>
          </div>` : ''}

          <div class="${splitCls} mt-${mobileTab}">
            <section class="e2p-left">
              <div class="e2p-hint${isBlindLocating ? ' is-active' : ''}">${hintText}</div>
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

        if (savedLeftScroll !== null) {
          const curLeft = $app.querySelector('.e2p-left');
          if (curLeft) curLeft.scrollTop = savedLeftScroll;
        }
        if (scrollTargetSel) {
          const tEl = $app.querySelector(scrollTargetSel);
          if (tEl) tEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        // 绑定单篇同步打印
        const pub = $('#e2PrintUnit');
        if (pub) pub.onclick = () => {
          if (typeof window.avPrintHtml === 'function') {
            window.avPrintHtml(`英语二-${y}-${u.label}`, buildE2PrintHtml(y, p, [u], 'exam'));
          }
        };

        // 绑定整篇倒计时
        const tb = $('#e2Timer');
        if (tb) {
          tb.onclick = () => {
            if (unitLeft === 0) { unitLeft = defaultSecs; unitTimerOn = true; } else unitTimerOn = !unitTimerOn;
            clearInterval(e2Tick); e2Tick = null;
            if (unitTimerOn) e2Tick = setInterval(() => {
              if (unitLeft > 0) unitLeft--;
              if (unitLeft === 0) { unitTimerOn = false; clearInterval(e2Tick); e2Tick = null; }
              const btn = $('#e2Timer');
              if (btn) {
                btn.textContent = (unitLeft === 0 ? '超时 ' : unitTimerOn ? '计时 ' : '') + fmtMMSS(unitLeft);
                btn.className = 'wr-timer' + (unitLeft === 0 ? ' over' : unitTimerOn ? ' on' : '');
              }
            }, 1000);
            tb.textContent = (unitLeft === 0 ? '超时 ' : unitTimerOn ? '计时 ' : '') + fmtMMSS(unitLeft);
            tb.className = 'wr-timer' + (unitLeft === 0 ? ' over' : unitTimerOn ? ' on' : '');
          };
        }

        // 工具条开关
        const tf = $('#e2ToggleFocus');
        if (tf) tf.onclick = () => {
          focusMode = !focusMode;
          saveFPref();
          scanTerm = '';
          if (isReading && focusMode && curQ) {
            const st = getLocState(String(curQ.n));
            if (st.status === 'pending') st.startedAt = Date.now();
          }
          paint(true, isCloze && focusMode ? '.e2-gap.cur' : '');
        };
        const tr = $('#e2ToggleRuler');
        if (tr) tr.onclick = () => { rulerOn = !rulerOn; saveFPref(); paint(true); };
        const ts = $('#e2ToggleSkim');
        if (ts) ts.onclick = () => { skimOn = !skimOn; saveFPref(); paint(true); };
        const cs = $('#e2ClearScan');
        if (cs) cs.onclick = () => { scanTerm = ''; paint(true); };
        const tts = $('#e2ToggleTSplit');
        if (tts) tts.onclick = () => { transSplit = !transSplit; saveFPref(); paint(true); };
        const ttg = $('#e2ToggleTGuide');
        if (ttg) ttg.onclick = () => { transGuide = !transGuide; saveFPref(); paint(true); };

        // 题干/人名/备选池 锚点扫描
        const toggleScan = term => {
          const t = String(term || '').trim();
          if (!t) return;
          scanTerm = scanTerm.toLowerCase() === t.toLowerCase() ? '' : t;
          if (scanTerm && isPartB && u.type === 'match') mobileTab = 'passage';
          paint(true, scanTerm ? '.e2-scan' : '');
        };
        $app.querySelectorAll('[data-scan]').forEach(b => b.onclick = () => toggleScan(b.dataset.scan));
        $app.querySelectorAll('[data-pscan]').forEach(b => b.onclick = () => toggleScan(b.dataset.pscan));

        // 单题/逐空步进
        const switchTo = idx => {
          if (idx < 0 || idx >= u.qs.length) return;
          activeIdx = idx;
          scanTerm = '';
          if (isReading) {
            const st = getLocState(String(u.qs[activeIdx].n));
            if (st.status === 'pending') st.startedAt = Date.now();
          }
          paint(true, isCloze ? '.e2-gap.cur' : '.e2-hit');
        };
        $app.querySelectorAll('[data-step]').forEach(b => b.onclick = () => switchTo(+b.dataset.step));
        const pq = $('#e2PrevQ'), nq = $('#e2NextQ');
        if (pq) pq.onclick = () => switchTo(activeIdx - 1);
        if (nq) nq.onclick = () => switchTo(activeIdx + 1);

        const sk = $('#e2SkipLoc');
        if (sk && curQ) sk.onclick = () => {
          const st = getLocState(String(curQ.n));
          st.status = 'skipped';
          st.sec = Math.max(1, Math.round((Date.now() - st.startedAt) / 1000));
          paint(true, '.e2-hit');
        };
        const rl = $('#e2Relocate');
        if (rl && curQ) rl.onclick = () => {
          locMap[String(curQ.n)] = { status: 'pending', tries: 0, sec: 0, startedAt: Date.now(), fb: '', fbKind: '' };
          paint(true);
        };

        // 多句定位独立跳转标牌
        $app.querySelectorAll('[data-jloc]').forEach(b => b.onclick = () => {
          const t = parseLocTargets(b.dataset.jloc)[0];
          if (!t) return;
          mobileTab = 'passage';
          const sp = $('.e2p-split');
          if (sp) sp.className = splitCls + ' mt-passage';
          const elT = t.s
            ? $app.querySelector(`.e2-sn[data-p="${t.p}"][data-s="${t.s}"]`)
            : $app.querySelector(`.e2p-text p[data-p="${t.p}"]`);
          if (elT) elT.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });

        // 移动端切换原文/题目
        $app.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => {
          mobileTab = b.dataset.mt;
          const sp = $('.e2p-split');
          if (sp) sp.className = splitCls + ' mt-' + mobileTab;
          $app.querySelectorAll('[data-mt]').forEach(x => x.classList.toggle('on', x.dataset.mt === mobileTab));
        });

        // 选答案 + 右键排雷 + × 排雷
        $app.querySelectorAll('[data-q][data-a]').forEach(b => {
          b.onclick = () => {
            getElimSet(b.dataset.q).delete(b.dataset.a);
            MY.set(y, b.dataset.q, b.dataset.a);
            paint(true);
          };
          b.oncontextmenu = ev => {
            if (showKey) return;
            ev.preventDefault();
            toggleElim(b.dataset.q, b.dataset.a);
            paint(true);
          };
        });
        $app.querySelectorAll('[data-eq][data-ea]').forEach(b => b.onclick = () => {
          toggleElim(b.dataset.eq, b.dataset.ea);
          paint(true);
        });

        // 完形空格跳题
        $app.querySelectorAll('[data-jumpq]').forEach(b => b.onclick = () => {
          const qn = b.dataset.jumpq;
          if (isCloze && focusMode && !showKey) {
            const idx = u.qs.findIndex(x => String(x.n) === qn);
            if (idx >= 0) { switchTo(idx); return; }
          }
          mobileTab = 'qs';
          const sp = $('.e2p-split');
          if (sp) sp.className = splitCls + ' mt-qs';
          $app.querySelectorAll('[data-mt]').forEach(x => x.classList.toggle('on', x.dataset.mt === 'qs'));
          const qEl = $('#e2q-' + qn);
          if (qEl) qEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });

        // 交卷核对 / 隐藏 / 重做
        const gb = $('#e2GradeBtn');
        if (gb) gb.onclick = () => { gradedUnits.add(u.id); scanTerm = ''; paint(true); };
        const hb = $('#e2HideKey');
        if (hb) hb.onclick = () => { gradedUnits.delete(u.id); paint(true); };
        const rb = $('#e2ResetU');
        if (rb) rb.onclick = () => {
          MY.clearUnit(y, u.qs);
          gradedUnits.delete(u.id);
          Object.keys(locMap).forEach(k => delete locMap[k]);
          Object.keys(elimMap).forEach(k => delete elimMap[k]);
          scanTerm = '';
          activeIdx = 0;
          paint(false);
        };

        // 定位原文 ¶段·句 高亮（交卷解析区）
        $app.querySelectorAll('[data-loc]').forEach(b => b.onclick = () => {
          const loc = b.dataset.loc;
          mobileTab = 'passage';
          const sp = $('.e2p-split');
          if (sp) sp.className = splitCls + ' mt-passage';
          $app.querySelectorAll('[data-mt]').forEach(x => x.classList.toggle('on', x.dataset.mt === 'passage'));
          $app.querySelectorAll('.e2-hl').forEach(x => x.classList.remove('e2-hl'));
          let firstEl = null;
          parseLocTargets(loc).forEach(t => {
            const elT = t.s
              ? $app.querySelector(`.e2-sn[data-p="${t.p}"][data-s="${t.s}"]`)
              : $app.querySelector(`.e2p-text [data-p="${t.p}"]`);
            if (elT) { elT.classList.add('e2-hl'); if (!firstEl) firstEl = elT; }
          });
          if (firstEl) firstEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });

        // 原文点击：盲定位模式下精准判定句子（含往前/往后方向提示），其余点词查义
        const pBox = $('#e2PassText');
        if (pBox) pBox.onclick = ev => {
          if (isBlindLocating && curQ) {
            const sn = ev.target && ev.target.closest ? ev.target.closest('.e2-sn') : null;
            if (!sn) return;
            const cp = +sn.dataset.p, cs = +sn.dataset.s;
            const targets = parseLocTargets(curQ.note && curQ.note.loc);
            const st = getLocState(String(curQ.n));
            st.tries++;
            const exact = targets.some(t => t.p === cp && (t.s === null || t.s === cs));
            const sameParaT = !exact ? targets.find(t => t.p === cp) : null;
            if (exact) {
              st.status = 'hit';
              st.sec = Math.max(1, Math.round((Date.now() - st.startedAt) / 1000));
              st.fb = ''; st.fbKind = '';
              mobileTab = 'qs';
              paint(true, '.e2-hit');
            } else {
              sn.classList.remove('e2-near', 'e2-miss');
              void sn.offsetWidth;
              sn.classList.add(sameParaT ? 'e2-near' : 'e2-miss');
              st.fbKind = sameParaT ? 'near' : 'miss';
              if (sameParaT && sameParaT.s) {
                const dir = cs < sameParaT.s ? '往后再看一句' : '往前再看一句';
                st.fb = `就在 ¶${cp}！你点了第 ${cs} 句，${dir}`;
              } else {
                st.fb = `偏了（点了 ¶${cp}），点上方题干实词扫原文再锁段`;
              }
              const fbBox = $app.querySelector('.e2f-gate');
              if (fbBox) {
                let fbEl = fbBox.querySelector('.e2f-fb');
                if (!fbEl) {
                  fbEl = el('div', 'e2f-fb');
                  fbBox.insertBefore(fbEl, fbBox.querySelector('.e2f-gacts'));
                }
                fbEl.className = 'e2f-fb ' + st.fbKind;
                fbEl.textContent = st.fb;
              }
            }
            return;
          }
          const hit = extractClickedWord(ev);
          if (!hit) return;
          showWordPopup(hit.word, hit.sentence, { type: 'paper', year: y, section: u.sec, label: u.label, unitId: u.id }, V);
        };

        // 主观题自动保存（整段 or 英译汉逐句合并）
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
        const tSplitTas = $app.querySelectorAll('[data-ts]');
        if (tSplitTas.length) {
          let st = 0;
          tSplitTas.forEach(box => box.oninput = () => {
            clearTimeout(st);
            st = setTimeout(() => {
              const merged = Array.from($app.querySelectorAll('[data-ts]')).map(x => x.value.replace(/\n/g, ' ')).join('\n');
              NOTES.set(u.id, merged);
            }, 300);
          });
        }

        // 上/下单元
        const pu = $('#e2PrevU'), nu = $('#e2NextU');
        if (pu && prevU) pu.onclick = () => go(`#/e2/play/${y}/${prevU.id}`);
        if (nu && nextU) nu.onclick = () => go(`#/e2/play/${y}/${nextU.id}`);

        // 键盘快捷键（专注模式下 ←/→ 切题，A–D 选答）
        if (e2KeyFn) { document.removeEventListener('keydown', e2KeyFn); e2KeyFn = null; }
        if ((isReading || isCloze) && focusMode && !showKey && curQ) {
          e2KeyFn = ev => {
            if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
            if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
            if (ev.key === 'ArrowLeft') { ev.preventDefault(); switchTo(activeIdx - 1); }
            else if (ev.key === 'ArrowRight') { ev.preventDefault(); switchTo(activeIdx + 1); }
            else if (/^[a-dA-D]$/.test(ev.key) && !isBlindLocating) {
              const L = ev.key.toUpperCase();
              const qn = String(curQ.n);
              getElimSet(qn).delete(L);
              MY.set(y, qn, L);
              paint(true);
            }
          };
          document.addEventListener('keydown', e2KeyFn);
        }

        startQTimer();
      }

      paint(false);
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
        <div class="wr-kit-bar">
          <div><b>英语二作文考前卡</b><span>36 句核心得分句 + 大小作文模板</span></div>
          <button type="button" class="go wr-kit-print" id="e2WrPrint1P">打印考前 1 页纸</button>
        </div>
        <div class="seg e2w-subseg">
          <button type="button" class="${e2WrTab === 'drill' ? 'on' : ''}" data-wt="drill">36句默写</button>
          <button type="button" class="${e2WrTab === 'tpl' ? 'on' : ''}" data-wt="tpl">万能模板</button>
          <button type="button" class="${e2WrTab === 'preds' ? 'on' : ''}" data-wt="preds">预测练笔</button>
          <button type="button" class="${e2WrTab === 'samples' ? 'on' : ''}" data-wt="samples">高分范文</button>
        </div>
        ${body}
        <p class="ai-note">部分模板与范文含 AI 辅助整理，请谨慎核对</p>
      </div>`;

      const wp1 = $('#e2WrPrint1P');
      if (wp1) wp1.onclick = () => {
        if (typeof window.avPrintHtml !== 'function') return;
        const drills = (W2.drill || []).slice(0, 24);
        const h1p = `<div class="avp-head">
          <div><h1>考研英语二作文 · 考前 1 页纸</h1><p>核心得分功能句（填空实词已标粗）· 大/小作文速览</p></div>
          <div class="avp-meta">avanger · A4 考前便携版</div>
        </div>
        <div class="avp-unit"><div class="avp-uh"><b>一、24 句高频得分骨架句</b><span>考场直接拼装</span></div>
          ${drills.map((d, i) => `<div class="avp-card">
            <p><b>${i + 1}.</b> ${esc(d.s).replace('___', `<u><b>${esc(d.a || '')}</b></u>`)}</p>
            <p style="color:#444">${esc(d.zh || '')}</p>
          </div>`).join('')}
        </div>`;
        window.avPrintHtml('英语二作文-考前1页纸', h1p);
      };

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
            <div class="e2v-bacts">
              <button type="button" class="e2v-start" id="e2vPrintFold">打印 A4 对折默写纸</button>
              <button type="button" class="e2v-start${due.length ? ' primary' : ''}" id="e2vToggle">${DECK.on ? '收起抽背' : due.length ? `抽背 ${Math.min(20, due.length)} 词` : '再来一轮'}</button>
            </div>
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

        const pf = $('#e2vPrintFold');
        if (pf) pf.onclick = () => {
          if (typeof window.avPrintHtml !== 'function' || !all.length) return;
          const rows = all.map((it, i) => `<tr>
            <td style="width:46%"><b>${i + 1}. ${esc(it.word)}</b></td>
            <td class="avp-vfold"></td>
            <td style="width:54%">${esc(it.gloss || '—')}${it.source ? ` <span style="color:#666;font-size:8.5pt">(${esc(V.sourceText(it.source))})</span>` : ''}</td>
          </tr>`).join('');
          const vHtml = `<div class="avp-head">
            <div><h1>英语二生词本 · A4 对折默写纸</h1><p>共 ${all.length} 词 · 沿中间虚线对折即可中英互测</p></div>
            <div class="avp-meta">avanger · 对折默写版</div>
          </div>
          <table class="avp-vtable"><thead><tr><th>英文单词（折左）</th><th class="avp-vfold"></th><th>中文释义与出处（折右）</th></tr></thead><tbody>${rows}</tbody></table>`;
          window.avPrintHtml('英语二生词本-A4对折默写纸', vHtml);
        };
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
