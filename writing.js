/* avanger · 管综写作纸笔实战引擎 (路由 #/writing…)
   极简三页闭环：真题晶片墙 (#/writing) → 纸笔实战校对页 (#/writing/read/<id>) → 方法速览 (#/writing/guide) / 素材与打印 (#/writing/kit)
   状态持久化于 localStorage['gzb.wr.v1']，100% 兼容旧存档。 */
(function () {
  'use strict';
  const KEY = 'gzb.wr.v1';
  const wr = Object.assign(
    { read: {}, notes: {}, picks: {}, marks: {}, hits: {}, drafts: {}, fs: 1, filter: 'lz', homePart: 'lz', last: null },
    load(KEY, {})
  );
  wr.read = wr.read || {};
  wr.marks = wr.marks || {};
  const save = () => store(KEY, wr);

  const WB = window.AV_PATCH_WRITING || {};
  const STRUCT = window.AV_WRITING_STRUCT || {};
  const M = window.WR_METHOD || {};
  const baseItems = (window.WR && WR.items) || [];
  const extraItems = Array.isArray(WB.realItems) ? WB.realItems : [];
  const itemSeen = new Set();
  const ITEMS = baseItems.concat(extraItems).filter(it => {
    if (!it || !it.id || itemSeen.has(it.id)) return false;
    itemSeen.add(it.id);
    return true;
  }).sort((a, b) => {
    const am = a.kind === '模拟' ? 1 : 0, bm = b.kind === '模拟' ? 1 : 0;
    if (am !== bm) return am - bm;
    if (!am && (b.y || 0) !== (a.y || 0)) return (b.y || 0) - (a.y || 0);
    if (a.kind !== b.kind) return a.kind === '管综' ? -1 : 1;
    if (a.part !== b.part) return a.part === 'lz' ? -1 : 1;
    return (a.n || 0) - (b.n || 0);
  });
  const BY = {};
  ITEMS.forEach(it => { BY[it.id] = it; });

  const CASE_BY = {};
  ((WB.cases && WB.cases.items) || []).forEach(c => { CASE_BY[c.id] = c; });

  const PART = { lz: '论证有效性分析', ls: '论说文' };
  const PART_S = { lz: '论证', ls: '论说' };
  const CIRC = ['', '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];

  let scrollFn = null, wrTick = null, revealedId = null;

  const label = it => it.kind === '模拟' ? '模拟' + '一二三'[it.n - 1] : it.y + ' ' + it.kind;
  const titleOf = it => it.title || PART[it.part];
  const track = it => ITEMS.filter(x => x.part === it.part && (x.kind === '模拟') === (it.kind === '模拟'));
  const go = h => { location.hash = h; };

  function setPg(w) {
    let p = document.querySelector('.wr-pg');
    if (!p) { p = el('div', 'wr-pg'); document.body.append(p); }
    p.style.width = w + '%';
  }
  function dropPg() {
    clearInterval(wrTick); wrTick = null;
    const p = document.querySelector('.wr-pg'); if (p) p.remove();
    if (scrollFn) { window.removeEventListener('scroll', scrollFn); scrollFn = null; }
  }

  /* ───────────── 路由入口（1 层扁平直达，裸 #/writing 统一回首页写作页签） ───────────── */
  function goHomeWR() {
    if (typeof window.goWritingHome === 'function') window.goWritingHome();
    else location.hash = '#/';
  }

  window.renderWriting = function () {
    const rawHash = location.hash || '#/writing';
    const parts = rawHash.replace(/^#\/?/, '').split('/');
    dropPg();
    document.title = '写作 · avanger';
    const sub = parts[1] || '';
    if (sub === 'read' && BY[parts[2]]) return renderRead(BY[parts[2]]);
    if (sub === 'roam') return renderWritingRoam(parts[2] === 'ls' ? 'ls' : 'lz');
    if (sub === 'guide') return renderGuide(parts[2] === 'ls' ? 'ls' : 'lz');
    if (sub === 'method') return renderGuide(parts[2] === 'ls' ? 'ls' : 'lz');
    if (sub === 'doc') return renderGuide(parts[2] === 'guide-ls' ? 'ls' : 'lz');
    if (sub === 'kit') return renderKit(parts[2] || 'traps');
    if (sub === 'traps') return renderKit('traps');
    if (sub === 'cases') return renderKit('cases');
    if (sub === 'templates') return renderKit('templates');
    if (sub === 'compare' || sub === 'fallacy') return renderGuide('lz');
    return goHomeWR();
  };

  /* ───────────── 通用阅读/实战壳层 ───────────── */
  function mountFrame(barTitle, backHash, build, footHtml, timerSecs) {
    $app.innerHTML = '';
    const shell = el('div', 'wr-read-shell');
    const bar = el('div', 'wr-bar');
    const back = el('button', 'wr-bback', '← 写作');
    back.onclick = () => goHomeWR();
    const sp = el('span', 'wr-btitle', esc(barTitle));
    bar.append(back, sp);

    if (timerSecs > 0) {
      let left = timerSecs, on = false;
      const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
      const tb = el('button', 'wr-timer', mmss(left));
      tb.title = '考场倒计时（点击开始/暂停，双击重置）';
      const drawT = () => {
        tb.textContent = (left === 0 ? '超时 ' : on ? '计时 ' : '') + mmss(left);
        tb.className = 'wr-timer' + (left === 0 ? ' over' : on ? ' on' : '');
      };
      tb.onclick = () => {
        if (left === 0) { left = timerSecs; on = true; } else on = !on;
        clearInterval(wrTick); wrTick = null;
        if (on) {
          wrTick = setInterval(() => {
            if (left > 0) left--;
            if (left === 0) { on = false; clearInterval(wrTick); wrTick = null; }
            drawT();
          }, 1000);
        }
        drawT();
      };
      tb.ondblclick = () => { clearInterval(wrTick); wrTick = null; on = false; left = timerSecs; drawT(); };
      bar.append(tb);
    }

    const sm = el('button', 'wr-bf', 'A−'), lg = el('button', 'wr-bf', 'A+');
    const body = el('article', 'wr-art');
    const setFs = d => {
      wr.fs = Math.max(0.88, Math.min(1.42, +(wr.fs + d * 0.08).toFixed(2)));
      body.style.setProperty('--fs', wr.fs);
      save();
    };
    sm.onclick = () => setFs(-1);
    lg.onclick = () => setFs(1);
    bar.append(sm, lg);

    body.style.setProperty('--fs', wr.fs);
    build(body);
    shell.append(bar, body);
    if (footHtml) {
      if (typeof footHtml === 'string') { const f = el('div', 'wr-foot'); f.innerHTML = footHtml; shell.append(f); }
      else shell.append(footHtml);
    }
    shell.addEventListener('click', e => {
      const a = e.target && e.target.closest ? e.target.closest('a[href^="#/writing/"]') : null;
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const href = a.getAttribute('href');
      if (href && href !== location.hash) location.replace(href);
    });
    $app.append(shell);
    window.scrollTo(0, 0);

    scrollFn = function () {
      const h = document.documentElement.scrollHeight - innerHeight;
      setPg(h > 0 ? Math.min(100, window.scrollY / h * 100) : 0);
    };
    window.addEventListener('scroll', scrollFn, { passive: true });
    scrollFn();
  }

  /* ───────────── 2. 单题纸笔实战校对页 (#/writing/read/<id>) ───────────── */
  function emphInline(str) {
    let s = esc(str || '');
    s = s.replace(/([「“][^」”]{1,22}[」”]|&quot;[^&]{1,22}&quot;)/g, '<strong class="wr-kw">$1</strong>');
    s = s.replace(/(并非|未必|不等于|不等同于|忽略了|缺乏|无法|不能|还可能|还有|而非)/g, '<b class="wr-em">$1</b>');
    return s;
  }

  function renderReadableWhy(str) {
    const raw = String(str || '').trim();
    if (!raw) return '';
    const parts = raw.split(/(?<=[。；！？])/).map(x => x.trim()).filter(Boolean);
    if (parts.length >= 2 && raw.length > 42) {
      return `<ul class="wr-bullets">${parts.map(p => `<li>${emphInline(p)}</li>`).join('')}</ul>`;
    }
    return `<p class="wr-why-p">${emphInline(raw)}</p>`;
  }

  function renderJumpHtml(jump) {
    const m = String(jump || '').match(/^([^↛]+)↛([\s\S]+)$/);
    if (m) {
      const a = m[1].trim().replace(/^[「“]|[」”]$/g, '');
      const b = m[2].trim().replace(/^[「“]|[」”]$/g, '');
      return `<span class="wr-jp-a">${esc(a)}</span><span class="wr-jp-arr" aria-label="推不出">↛</span><span class="wr-jp-b">${esc(b)}</span>`;
    }
    return `<span class="wr-jp-a">${emphInline(jump)}</span>`;
  }

  function roleToneCls(role) {
    if (/破题|开头/.test(role)) return 'is-blue';
    if (/让步|对策|反驳/.test(role)) return 'is-amber';
    if (/收尾|结尾/.test(role)) return 'is-slate';
    return 'is-green';
  }

  function renderRedlineItem(r) {
    const m = String(r || '').match(/^别写成[「“]([^」”]+)[」”][：:]\s*([\s\S]*)$/);
    if (m) {
      return `<div class="wr-rl-row"><span class="wr-rl-bad">误区</span><div class="wr-rl-txt"><b>${esc(m[1])}</b><small>${emphInline(m[2])}</small></div></div>`;
    }
    return `<div class="wr-rl-row"><span class="wr-rl-bad">红线</span><div class="wr-rl-txt"><small>${emphInline(r)}</small></div></div>`;
  }

  function renderEssayFold(es, isLz) {
    if (!es || !es.paras || !es.paras.length) return '';
    const n = es.paras.length;
    const roleOf = (i) => {
      if (i === 0) return '开头';
      if (i === n - 1) return '结尾';
      return isLz ? `本论${i}` : `分论${i}`;
    };
    return `<details class="wr-fold">
      <summary><b>参考范文：${esc(es.title || '范文')}</b><span>${es.count ? es.count + ' 字 · ' : ''}带结构标注</span></summary>
      <div class="wr-essay">
        <h3>${esc(es.title || '')}</h3>
        ${es.paras.map((p, i) => `<div class="wr-essay-row"><span class="wr-erole ${roleToneCls(roleOf(i))}">${roleOf(i)}</span><p>${esc(p)}</p></div>`).join('')}
      </div>
    </details>`;
  }

  const CONN_RE = /(由此可见|既然如此|正因如此|总而言之|也就是说|归根结底|这样来看|这就好比|所以可见|这说明|这表明|这意味着|因为|所以|既然|那么|由于|因此|如果|只要|只有|一旦|势必|必然|必将|必定|可见)/g;

  function markConnEscaped(str) {
    return esc(str).replace(CONN_RE, '<u class="wr-conn">$1</u>');
  }

  function highlightLsKeywords(rawPara, keywords) {
    const kws = (keywords || []).filter(k => k && rawPara.includes(k));
    if (!kws.length) return emphInline(rawPara);
    const re = new RegExp('(' + kws.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'g');
    return esc(rawPara).replace(re, '<mark class="wr-ls-kw">$1</mark>');
  }

  function highlightMaterialPara(rawPara, pIdx, coreFlaws, showConn) {
    const fmt = s => showConn ? markConnEscaped(s) : esc(s);
    const matches = [];
    coreFlaws.forEach(f => {
      if (f.paraIdx !== pIdx || !f.quote) return;
      const pos = rawPara.indexOf(f.quote);
      if (pos >= 0) matches.push({ start: pos, end: pos + f.quote.length, idx: f.idx });
    });
    if (!matches.length) return fmt(rawPara);
    matches.sort((a, b) => a.start - b.start);
    let out = '', cur = 0;
    matches.forEach(m => {
      if (m.start < cur) return; // 跳过重叠
      out += fmt(rawPara.slice(cur, m.start));
      out += `<mark class="wr-hl-span" id="wrQuote${m.idx}" data-jump-flaw="${m.idx}"><i class="wr-badge-num">${CIRC[m.idx] || m.idx}</i>${fmt(rawPara.slice(m.start, m.end))}</mark>`;
      cur = m.end;
    });
    out += fmt(rawPara.slice(cur));
    return out;
  }

  function buildPaperPracticePrintHtml(it, isLz) {
    const mats = (it.material || []).map((p, i) => `<p><b>第${i + 1}段</b> ${esc(p)}</p>`).join('');
    if (isLz) {
      return `<div class="avp-head">
        <div><h1>${esc(label(it))} · 论证有效性分析（纸笔练习单）</h1><p>${esc(titleOf(it))} · 建议 25 分钟（1 分找错 + 6 分分析 + 18 分书写）</p></div>
        <div class="avp-meta">avanger · A4 纸笔版</div>
      </div>
      <div class="avp-unit"><div class="avp-uh"><b>真题材料</b><span>圈推理连词，画「论据 → 结论」箭头</span></div><div class="avp-pass">${mats}</div></div>
      <div class="avp-unit"><div class="avp-uh"><b>纸面找错提纲（挑最稳 4 处 · 4+4 原则）</b><span>段号 + 跳步 + 指出不同</span></div>
        ${[1, 2, 3, 4].map(n => `<div class="avp-card"><b>漏洞 ${CIRC[n]}（第___段）：「____________」 ↛ 「____________」</b><div class="avp-lines"><i></i><i></i></div></div>`).join('')}
      </div>`;
    }
    return `<div class="avp-head">
      <div><h1>${esc(label(it))} · 论说文（纸笔审题单）</h1><p>${esc(titleOf(it))} · 建议 25–30 分钟（5 分审题选结构 + 18 分成文）</p></div>
      <div class="avp-meta">avanger · A4 纸笔版</div>
    </div>
    <div class="avp-unit"><div class="avp-uh"><b>真题材料</b><span>读三遍圈核心原词 · 标题必含原词</span></div><div class="avp-pass">${mats}</div></div>
    <div class="avp-unit"><div class="avp-uh"><b>审题定盘与结构骨架（递进 / 推理 / 正反 / A+B）</b><span>每段：分论点 + 过渡 + 论据 + 论证</span></div>
      <div class="avp-card"><b>标题（≤10 字，必含原词）：</b><div class="avp-lines"><i></i></div><b>中心论点（一句话）：</b><div class="avp-lines"><i></i></div></div>
      <div class="avp-card"><b>分论① / 分论② / 分论③（附正/反面论证四招 + 案例）：</b><div class="avp-lines"><i></i><i></i><i></i><i></i><i></i></div></div>
    </div>`;
  }


  /* ───────────── 2.4 补丁包 Plus（选题板 / 双链机制） ─────────────
     数据 window.AV_WR_PLUS（patches/writing-plus.js）。
     论证：哪几段必写、哪几段弃用、每段怎么切怎么展开；
     论说：两条论证链 + 阻力→解法机制 + 2027 迁移。
     补丁缺失时整块不渲染，页面回到原来的样子。 */
  function wrPlusOf(it) {
    const P = window.AV_WR_PLUS && window.AV_WR_PLUS.years;
    if (!P || !it) return null;
    if (it.kind !== '管综') return null;   // 补丁只覆盖管综；经综沿用原解析
    const y = P[it.y];
    if (!y) return null;
    return it.part === 'lz' ? (y.lz || null) : (y.ls || null);
  }
  function renderLzPickBoard(it) {
    const p = wrPlusOf(it);
    if (!p || !Array.isArray(p.chains) || !p.chains.length) return '';
    const must = p.chains.filter(c => c.pick === '必写').length;
    const rows = p.chains.map(c => {
      const isMust = c.pick === '必写';
      const extra = isMust
        ? `${c.cut ? `<p class="wp-cut"><b>切</b>${emphInline(c.cut)}</p>` : ''}
           ${c.expand ? `<details class="wp-fold"><summary>展开写满 120 字</summary><div class="wp-fold-in"><p><b>展开</b>${emphInline(c.expand)}</p></div></details>` : ''}`
        : (c.dropReason ? `<p class="wp-drop">${emphInline(c.dropReason)}</p>` : '');
      return `<div class="wp-row${isMust ? ' is-must' : ' is-drop'}">
        <span class="wp-no">${c.para ? '段' + c.para : ''}</span>
        <div class="wp-main">
          <div class="wp-h"><b>${esc(c.anchor || '')}</b><span class="wp-pick">${isMust ? '必写' : '弃用'}</span>${c.flawId ? `<span class="wp-meta">${esc(c.flawId)}</span>` : ''}${c.cue ? `<i class="wp-cue">${esc(c.cue)}</i>` : ''}</div>
          ${c.chain ? `<p class="wp-chain">${esc(c.chain)}</p>` : ''}
          ${extra}
        </div>
      </div>`;
    }).join('');
    return `<section class="wp-board">
      <div class="wp-head"><b>考场选题板 · 必写与弃用</b><span>${must} 必写 / ${p.chains.length - must} 弃用</span></div>
      <div class="wp-rows">${rows}</div>
      ${p.speedNote ? `<p class="wp-speed"><b>速记</b>${emphInline(p.speedNote)}</p>` : ''}
    </section>`;
  }
  function renderLsPlus(it) {
    const p = wrPlusOf(it);
    if (!p || !p.argChains) return '';
    const chains = (p.argChains || []).map(a => `<div class="wp-chain-card">
      <div class="wp-chain-h"><b>${esc(a.angle || '')}</b>${a.metaId ? `<span class="wp-meta">${esc(a.metaId)}</span>` : ''}</div>
      <p>${emphInline(a.chain || '')}</p>
    </div>`).join('');
    const mech = p.mechanism && (p.mechanism.resistance || p.mechanism.solution)
      ? `<div class="wp-mech">
           ${p.mechanism.resistance ? `<div class="wp-mech-row"><span>阻力</span><p>${emphInline(p.mechanism.resistance)}</p></div>` : ''}
           ${p.mechanism.solution ? `<div class="wp-mech-row is-sol"><span>解法</span><p>${emphInline(p.mechanism.solution)}</p></div>` : ''}
         </div>` : '';
    const cases = (p.cases || []).map(c => `<div class="wp-case ${c.side === '正' ? 'is-pos' : 'is-neg'}"><span>${esc(c.side || '')}例</span><p>${emphInline(c.text || '')}</p></div>`).join('');
    if (!chains && !mech && !cases && !p.migration2027) return '';
    return `<section class="wp-ls">
      <div class="wp-head"><b>审题破局 · 双链与机制</b><span>${p.model ? esc(p.model) + ' · ' : ''}${(p.argChains || []).length} 条论证链</span></div>
      ${p.trap ? `<p class="wp-drop" style="margin:0 0 8px"><b>防偏坑</b>：${emphInline(p.trap)}</p>` : ''}
      ${p.boundary ? `<p class="wp-bound"><b>边界</b>${emphInline(p.boundary)}</p>` : ''}
      ${chains ? `<div class="wp-chains">${chains}</div>` : ''}
      ${mech}
      ${cases ? `<div class="wp-cases">${cases}</div>` : ''}
      ${p.migration2027 ? `<p class="wp-mig"><b>2027 迁移</b>${emphInline(p.migration2027)}</p>` : ''}
    </section>`;
  }

  function renderRead(it) {
    const tr = track(it), idx = tr.indexOf(it);
    wr.last = it.id; save();
    const isLz = it.part === 'lz';
    const st = STRUCT[it.id] || null;
    const foot = el('div', 'wr-foot');
    const pv = el('button', '', '‹ 上一篇'), nx = el('button', '', '下一篇 ›');
    pv.disabled = idx <= 0; nx.disabled = idx >= tr.length - 1;
    pv.onclick = () => { revealedId = null; location.replace('#/writing/read/' + tr[idx - 1].id); };
    nx.onclick = () => { revealedId = null; location.replace('#/writing/read/' + tr[idx + 1].id); };
    foot.append(pv, el('span', 'n', (idx + 1) + ' / ' + tr.length), nx);

    mountFrame(label(it) + ' · ' + PART_S[it.part], '#/writing', function (body) {
      const markedSet = new Set(wr.marks[it.id] || []);
      let isOpen = true; // 默认直接展示定位与拆解，方便纸笔校对答案
      let showConn = false; // 可选：圈画原文推理连词

      const coreFlaws = isLz && st ? (st.flaws || []).filter(f => f.core) : [];
      const extraFlaws = isLz && st ? (st.flaws || []).filter(f => !f.core) : [];
      const lsKws = !isLz && st ? (st.keywords || []) : [];

      function paintMaterial() {
        const matEl = body.querySelector('#wrMat');
        if (!matEl) return;
        matEl.innerHTML = (it.material || []).map((p, i) => {
          let inner;
          if (isLz) {
            inner = (isOpen && coreFlaws.length)
              ? highlightMaterialPara(p, i, coreFlaws, showConn)
              : (showConn ? markConnEscaped(p) : esc(p));
          } else {
            inner = isOpen && lsKws.length ? highlightLsKeywords(p, lsKws) : emphInline(p);
          }
          return `<p class="wr-mp${markedSet.has(i) ? ' is-mark' : ''}" data-pi="${i}"><em>${i + 1}</em><span>${inner}</span></p>`;
        }).join('');

        if (isLz) {
          matEl.querySelectorAll('.wr-mp').forEach(pEl => pEl.onclick = ev => {
            const hl = ev.target && ev.target.closest ? ev.target.closest('[data-jump-flaw]') : null;
            if (hl) {
              const card = body.querySelector('#wrFlaw' + hl.dataset.jumpFlaw);
              if (card) {
                card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                card.classList.remove('is-pulse'); void card.offsetWidth; card.classList.add('is-pulse');
              }
              return;
            }
            const pi = +pEl.dataset.pi;
            if (markedSet.has(pi)) markedSet.delete(pi); else markedSet.add(pi);
            pEl.classList.toggle('is-mark', markedSet.has(pi));
            wr.marks[it.id] = [...markedSet];
            save();
          });
        }
      }

      body.innerHTML = `<div class="wr-eye">${esc(label(it) + ' · ' + PART[it.part])}</div>
        <h1>${esc(titleOf(it))}</h1>
        <div class="wr-split">
          <div class="wr-split-l">
            <div class="wr-sec">
              <span>真题材料${isLz ? ' · <em class="wr-hl-legend">琥珀标注 = 必写 4 处</em>' : (lsKws.length ? ' · <em class="wr-hl-legend is-blue">蓝标 = 核心原词</em>' : '')}</span>
              <div class="wr-sec-acts">
                ${isLz ? '<button type="button" class="wr-tog-btn" id="wrToggleConn">连词标示</button>' : ''}
                <button type="button" class="wr-tog-btn" id="wrToggleShow">隐藏答案</button>
              </div>
            </div>
            ${(it.kind === '管综' && it.y >= 2011 && it.y <= 2020) ? '<div class="wr-iron-bar" style="margin-bottom:10px">提示：2011–2020 年材料为旧补丁精简改写版，精练请优先使用 2021–2026 原卷真题。</div>' : ''}
            <div class="wr-mat" id="wrMat"></div>
          </div>
          <div class="wr-split-r">
            <div id="wrAns"></div>
          </div>
        </div>`;

      const togBtn = body.querySelector('#wrToggleShow');
      const connBtn = body.querySelector('#wrToggleConn');
      const ansBox = body.querySelector('#wrAns');

      function renderChainCard() {
        const samePart = ITEMS.filter(x => x.part === it.part && x.id !== it.id);
        let nextRel = null, relReason = '';
        if (isLz) {
          const domCode = coreFlaws[0] && coreFlaws[0].cat7 ? coreFlaws[0].cat7.code : '';
          const domName = coreFlaws[0] && coreFlaws[0].cat7 ? coreFlaws[0].cat7.name : '';
          if (domCode) {
            const matches = samePart.filter(x => {
              const s2 = STRUCT[x.id];
              return s2 && (s2.flaws || []).some(f => f.core && f.cat7 && f.cat7.code === domCode);
            });
            nextRel = matches.find(x => !wr.read[x.id]) || matches[0];
            if (nextRel) relReason = `同含「[${domCode}] ${domName}」`;
          }
        } else {
          const mt = st && st.matType;
          const sr = st && st.structRec;
          if (mt) {
            const matches = samePart.filter(x => STRUCT[x.id] && STRUCT[x.id].matType === mt);
            nextRel = matches.find(x => !wr.read[x.id] && STRUCT[x.id].structRec === sr)
              || matches.find(x => !wr.read[x.id])
              || matches[0];
            if (nextRel) relReason = `同类「${mt}${sr ? ' · ' + sr : ''}」`;
          }
        }
        const logicHref = isLz ? '#/t/logic/l-weak' : '#/t/logic/l-sup';
        const logicLbl = isLz ? '互通逻辑 · 削弱与指出不同' : '互通逻辑 · 论证搭桥与因果';
        return `<section class="wr-chain-card">
          <div class="wr-chain-h"><b>同源串联 · 连续进阶</b>${relReason ? `<span>${esc(relReason)}</span>` : ''}</div>
          <div class="wr-chain-links">
            ${nextRel ? `<a class="wr-chain-main" href="#/writing/read/${nextRel.id}">下一篇同型：${esc(label(nextRel))} · ${esc(titleOf(nextRel))} →</a>` : ''}
            <a class="wr-chain-pill" href="#/writing/roam/${it.part}">🎲 ${isLz ? '随机拆 1 处漏洞' : '随机练 1 道审题'}</a>
            <a class="wr-chain-pill is-logic" href="${logicHref}">${logicLbl} →</a>
          </div>
        </section>`;
      }

      function renderEndActions() {
        const done = !!wr.read[it.id];
        return `${renderChainCard()}<div class="wr-end">
          <button type="button" class="wr-foot-lnk" id="wrPrintSheet">打印纸笔练习单 (A4)</button>
          <button type="button" class="wr-done-btn${done ? ' on' : ''}" id="wrMarkDone">${done ? '已精练 ✓（点此取消）' : '标为已精练'}</button>
        </div>`;
      }

      function renderAnswers() {
        paintMaterial();
        if (togBtn) togBtn.textContent = isOpen ? '隐藏答案' : '显示答案';
        if (!isOpen) {
          ansBox.innerHTML = `<button type="button" class="wr-mask" id="wrQuickOpen">
            <span class="wr-mask-l">${isLz ? '答案已暂时隐藏 · 点击重新显示定位与拆解' : '成文蓝图已暂时隐藏 · 点击重新显示'}</span>
            <span class="wr-mask-r">显示 ▾</span>
          </button>`;
          const qo = ansBox.querySelector('#wrQuickOpen');
          if (qo) qo.onclick = () => { isOpen = true; renderAnswers(); };
          return;
        }

        if (isLz) {
          const flawCard = (f, isExtra) => {
            const catLbl = f.cat7 && f.cat7.code ? `[${f.cat7.code}] ${f.cat7.name}` : f.type;
            const trHtml = f.treasure && f.treasure.name
              ? `<span class="wr-tr-pill" title="${esc(f.treasure.cue || '')}">${esc(f.treasure.no || '')} ${esc(f.treasure.name)}</span>`
              : '';
            return `<article class="wr-flaw-card${isExtra ? ' is-extra' : ''}" id="wrFlaw${f.idx}">
            <div class="wr-flaw-top">
              <span class="wr-flaw-no">${CIRC[f.idx] || f.idx}</span>
              <span class="wr-type-pill">${esc(catLbl)}</span>
              ${trHtml}
              ${!isExtra ? `<button type="button" class="wr-loc-btn" data-loc-q="${f.idx}">定位第${f.paraIdx + 1}段 ↑</button>` : `<span class="wr-yr">第${f.paraIdx + 1}段</span>`}
            </div>
            <div class="wr-jump">${renderJumpHtml(f.jump)}</div>
            <div class="wr-why-box">
              <span class="wr-why-lbl">破点</span>
              <div class="wr-why-body">${renderReadableWhy(f.why)}</div>
            </div>
            ${(f.samplePara || f.skeleton) ? `<details class="wr-mini-fold">
              <summary>考场 120 字示范段与句式</summary>
              <div class="wr-mini-in">
                ${f.samplePara ? `<p class="wr-sample-p"><b>得分示范：</b>${emphInline(f.samplePara)}</p>` : ''}
                ${f.skeleton ? `<p class="wr-skel-p"><b>句式骨架：</b>${emphInline(f.skeleton)}</p>` : ''}
              </div>
            </details>` : ''}
          </article>`;
          };

          const flawsToShow = coreFlaws.length ? coreFlaws : (it.points || []).slice(0, 4).map((pt, i) => ({
            idx: i + 1, type: pt[0], paraIdx: 0, jump: pt[0], why: pt[1], samplePara: '', skeleton: ''
          }));

          const gold = (window.AV_WR_GOLD && window.AV_WR_GOLD[it.id]) || null;
          const goldHtml = gold ? `<section class="wr-mcard">
            <div class="wr-mh"><b>真题逐段逻辑漏洞与采分拆解</b><span class="mono">${it.y} 管综论效</span></div>
            <div class="wr-7list">${(gold.rows || []).map((r, i) => `<div class="wr-7row">
              <span class="wr-7code">0${i + 1}</span>
              <div class="wr-7body">
                <div class="wr-7head"><b>${esc(r.para)} · ${esc(r.flaw)}</b></div>
                <p class="wr-7cue"><b>推理链：</b>${esc(r.chain)}</p>
                <p class="wr-7how"><b>采分点：</b>${(r.points || []).map((x, k) => `${k + 1}. ${esc(x)}`).join('<br>')}</p>
              </div>
            </div>`).join('')}</div>
            ${(gold.pitfalls && gold.pitfalls.length) ? `<div class="wr-iron-bar" style="margin-top:10px">${gold.pitfalls.map(esc).join('<br>')}</div>` : ''}
          </section>` : '';

          const lzBoard = gold ? '' : renderLzPickBoard(it);
          ansBox.innerHTML = `${goldHtml}${lzBoard}${(goldHtml || lzBoard)
            ? `<details class="wr-fold"><summary><b>详细漏洞卡片与 120 字示范段（${flawsToShow.length} 处）</b><span>按需展开对照句式</span></summary>
                <div class="wr-comp-in wr-flaw-list">${flawsToShow.map(f => flawCard(f, false)).join('')}</div></details>`
            : `<div class="wr-sec"><span>考场必写 4 处（按原文顺序）</span><small>不确定错误名一律写「推理不当」</small></div>
              <div class="wr-flaw-list">${flawsToShow.map(f => flawCard(f, false)).join('')}</div>`}
          ${extraFlaws.length ? `<details class="wr-fold">
            <summary><b>备选补充漏洞（+${extraFlaws.length} 处）</b><span>考场只写 4 处，其余仅供拓展</span></summary>
            <div class="wr-comp-in wr-flaw-list">${extraFlaws.map(f => flawCard(f, true)).join('')}</div>
          </details>` : ''}
          ${renderEssayFold((gold && gold.essay) || it.essay, true)}
          ${renderEndActions()}`;

          ansBox.querySelectorAll('[data-loc-q]').forEach(btn => btn.onclick = () => {
            const qEl = body.querySelector('#wrQuote' + btn.dataset.locQ);
            const fallbackP = body.querySelector(`.wr-mp[data-pi="${(coreFlaws.find(x => String(x.idx) === btn.dataset.locQ) || {}).paraIdx || 0}"]`);
            const target = qEl || fallbackP;
            if (target) {
              target.scrollIntoView({ behavior: 'smooth', block: 'center' });
              target.classList.remove('is-pulse'); void target.offsetWidth; target.classList.add('is-pulse');
            }
          });
        } else {
          const thesis = (st && st.thesis) || titleOf(it);
          const scope = (st && st.scope) || (it.rel || '辩证说理');
          const matType = (st && st.matType) || '';
          const structRec = (st && st.structRec) || '';
          const redlines = (st && st.redlines) || [];
          const outline = (st && st.outline) || [];
          const cases = ((st && st.caseIds) || []).map(cid => CASE_BY[cid]).filter(Boolean);
          const plusCases = (wrPlusOf(it) && (wrPlusOf(it).cases || []).length) || 0;

          const lsPlusHtml = renderLsPlus(it);
          const timelineHtml = `<div class="wr-timeline">
            ${outline.map(step => `<div class="wr-tl-row">
              <span class="wr-tl-role ${roleToneCls(step.role)}">${esc(step.role)}</span>
              <div class="wr-tl-body">
                <b>${emphInline(step.point)}</b>
                ${step.how ? `<div class="wr-tl-how">${renderReadableWhy(step.how)}</div>` : ''}
                ${step.move ? `<div class="wr-move-tip">${esc(step.move)}</div>` : ''}
              </div>
            </div>`).join('')}
          </div>`;
          ansBox.innerHTML = `<section class="wr-thesis-card">
            <div class="wr-bch">
              <b>① 一句话定盘</b>
              <div class="wr-bch-tags">
                ${matType ? `<span class="wr-mtype-pill">${esc(matType)}</span>` : ''}
                <span class="wr-scope-pill">${esc(scope)}</span>
              </div>
            </div>
            ${lsKws.length ? `<div class="wr-orig-row"><span class="wr-orig-lbl">标题必含原词</span>${lsKws.map(k => `<span class="wr-orig-kw">${esc(k)}</span>`).join('')}</div>` : ''}
            <p class="wr-thesis-txt">${emphInline(thesis)}</p>
            ${redlines.length ? `<div class="wr-redlines">
              <div class="wr-rl-head">防偏红线（找不到原词即跑题）</div>
              ${redlines.map(renderRedlineItem).join('')}
            </div>` : ''}
          </section>

          ${lsPlusHtml}

          ${lsPlusHtml
            ? `<details class="wr-fold"><summary><b>五段骨架提纲${structRec ? ' · ' + esc(structRec) : ''}</b><span>按需展开核对层次</span></summary><div class="wr-comp-in">${timelineHtml}</div></details>`
            : `<div class="wr-sec">
                <span>② 五段骨架提纲</span>
                ${structRec ? `<span class="wr-struct-pill">推荐结构：${esc(structRec)}</span>` : '<small>对照纸面提纲核对层次</small>'}
              </div>${timelineHtml}`}

          ${cases.length ? (plusCases
            ? `<details class="wr-fold"><summary><b>母题库备选案例（${cases.length} 条）</b><span>补丁已给正反例，这里按需加料</span></summary>
              <div class="wr-comp-in"><div class="wr-case-minis">
                ${cases.map(c => `<details class="wr-case-mini ${c.polarity === '正' ? 'is-pos' : 'is-neg'}">
                  <summary>
                    <span class="wr-pol ${c.polarity === '正' ? 'is-pos' : 'is-neg'}">${esc(c.polarity)}面</span>
                    <b>${esc(c.name)}</b>
                    <span class="wr-cm-fact">${esc(c.fact || '')}</span>
                  </summary>
                  <div class="wr-cm-body"><p>${emphInline(c.argPara || '')}</p></div>
                </details>`).join('')}
              </div></div></details>`
            : `<div class="wr-sec"><span>③ 本题精选案例（1 正 1 反）</span><small>点开看 80 字考场论证段</small></div>
          <div class="wr-case-minis">
            ${cases.map(c => `<details class="wr-case-mini ${c.polarity === '正' ? 'is-pos' : 'is-neg'}">
              <summary>
                <span class="wr-pol ${c.polarity === '正' ? 'is-pos' : 'is-neg'}">${esc(c.polarity)}面</span>
                <b>${esc(c.name)}</b>
                <span class="wr-cm-fact">${esc(c.fact || '')}</span>
              </summary>
              <div class="wr-cm-body"><p>${emphInline(c.argPara || '')}</p></div>
            </details>`).join('')}
          </div>`) : ''}

          ${renderEssayFold(it.essay, false)}
          ${renderEndActions()}`;
        }

        const prBtn = ansBox.querySelector('#wrPrintSheet');
        if (prBtn) prBtn.onclick = () => {
          if (typeof window.avPrintHtml === 'function') {
            window.avPrintHtml(`${label(it)}-${PART_S[it.part]}-纸笔练习单`, buildPaperPracticePrintHtml(it, isLz));
          }
        };
        const mk = ansBox.querySelector('#wrMarkDone');
        if (mk) mk.onclick = () => {
          if (wr.read[it.id]) delete wr.read[it.id]; else wr.read[it.id] = Date.now();
          save();
          const done = !!wr.read[it.id];
          mk.classList.toggle('on', done);
          mk.textContent = done ? '已精练 ✓（点此取消）' : '标为已精练';
        };
      }

      if (togBtn) togBtn.onclick = () => {
        isOpen = !isOpen;
        renderAnswers();
      };
      if (connBtn) connBtn.onclick = () => {
        showConn = !showConn;
        connBtn.classList.toggle('on', showConn);
        paintMaterial();
      };

      renderAnswers();
    }, foot, isLz ? 25 * 60 : 35 * 60);
    document.title = '写作 · ' + titleOf(it);
  }

  /* ───────────── 2.5 写作单题随机微练 (#/writing/roam/<lz|ls>) ───────────── */
  function wrRoamState(part) {
    wr.roam = wr.roam || {};
    if (!wr.roam[part] || typeof wr.roam[part] !== 'object') {
      wr.roam[part] = { visited: [], recent: [], cycle: 1 };
    }
    const st = wr.roam[part];
    if (!Array.isArray(st.visited)) st.visited = [];
    if (!Array.isArray(st.recent)) st.recent = [];
    if (!st.cycle || st.cycle < 1) st.cycle = 1;
    return st;
  }

  function buildLzMicroPool() {
    const out = [];
    ITEMS.filter(x => x.part === 'lz').forEach(it => {
      const st = STRUCT[it.id];
      if (!st || !st.flaws) return;
      st.flaws.filter(f => f.core && f.cat7 && f.cat7.code).forEach(f => {
        out.push({ key: it.id + '#' + f.idx, it, f, bucket: f.cat7.code });
      });
    });
    return out;
  }

  function buildLsMicroPool() {
    const out = [];
    ITEMS.filter(x => x.part === 'ls').forEach(it => {
      const st = STRUCT[it.id];
      if (!st || !st.matType || !st.thesis) return;
      out.push({ key: it.id, it, st, bucket: st.matType });
    });
    return out;
  }

  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function renderWritingRoam(initPart) {
    let part = initPart === 'ls' ? 'ls' : 'lz';
    const lzPool = buildLzMicroPool();
    const lsPool = buildLsMicroPool();
    const sevenMeta = (M.lz && M.lz.sevenTypes) || [];
    const treasureOfCode = code => {
      if (code === '混') return { name: '紧盯关键词', cue: '述含义，断关系' };
      if (code === '绝' || code === '充') return { name: '寻找绝对词', cue: '找因素，可宏观' };
      if (code === '全' || code === '不' || code === '强') return { name: '主体有意外', cue: '找主体，说反例' };
      return { name: '结论不成立', cue: '真没招，反结论' };
    };
    const matTypesAll = ['一元定向', '一元开放', '二元结合', '二元二选一'];

    let curItem = null, curOpts = [], pickedIdx = -1, chainCount = 0;

    function pickItem(forceBucket, excludeKey) {
      const pool = part === 'lz' ? lzPool : lsPool;
      if (!pool.length) return null;
      const st = wrRoamState(part);
      let bucket = forceBucket || '';
      if (!bucket) {
        const allBuckets = [...new Set(pool.map(x => x.bucket))];
        let unvisited = allBuckets.filter(b => st.visited.indexOf(b) < 0);
        if (!unvisited.length) {
          st.cycle = (st.cycle || 1) + 1;
          st.visited = [];
          unvisited = allBuckets;
        }
        bucket = unvisited[Math.floor(Math.random() * unvisited.length)];
      }
      let cands = pool.filter(x => x.bucket === bucket && x.key !== excludeKey);
      if (!cands.length) cands = pool.filter(x => x.key !== excludeKey);
      const fresh = cands.filter(x => st.recent.indexOf(x.key) < 0);
      if (fresh.length) cands = fresh;
      const chosen = cands[Math.floor(Math.random() * cands.length)] || pool[0];
      st.recent = [chosen.key].concat(st.recent.filter(k => k !== chosen.key)).slice(0, 30);
      save();
      return chosen;
    }

    function buildOptions(item) {
      if (part === 'lz') {
        const f = item.f;
        const okCode = f.cat7.code;
        const okText = `[${okCode}] ${f.cat7.name} —— 用「${(f.treasure && f.treasure.name) || treasureOfCode(okCode).name}（${(f.treasure && f.treasure.cue) || treasureOfCode(okCode).cue}）」断开`;
        const others = shuffleArr(sevenMeta.filter(t => t.code !== okCode)).slice(0, 3).map(t => {
          const tr = treasureOfCode(t.code);
          return { ok: false, label: `[${t.code}] ${t.name} —— 用「${tr.name}（${tr.cue}）」断开` };
        });
        return shuffleArr([{ ok: true, label: okText }].concat(others));
      }
      const st = item.st;
      const okText = `【${st.matType}】${st.thesis.replace(/。$/, '')}（推荐：${st.structRec}）`;
      const traps = [];
      (st.redlines || []).forEach(r => {
        const m = String(r).match(/^别写成[「“]([^」”]+)[」”]/);
        if (m) {
          const fakeType = matTypesAll.find(t => t !== st.matType) || '一元开放';
          traps.push({ ok: false, label: `【${fakeType}】以「${m[1]}」为中心论点展开论述` });
        }
      });
      const fallbackTraps = [
        { ok: false, label: `【${matTypesAll.find(t => t !== st.matType) || '二元二选一'}】脱离材料原词，仅从表层故事引申个人情绪感悟` },
        { ok: false, label: `【${matTypesAll.slice().reverse().find(t => t !== st.matType) || '二元结合'}】不作价值立意，就事论事复述材料表面现象` },
        { ok: false, label: `【二元二选一】只截取材料次要细节立意，标题不含核心原词` }
      ];
      while (traps.length < 3) traps.push(fallbackTraps[traps.length]);
      return shuffleArr([{ ok: true, label: okText }].concat(traps.slice(0, 3)));
    }

    function loadQuestion(forceBucket, isChain) {
      curItem = pickItem(forceBucket, curItem ? curItem.key : '');
      curOpts = curItem ? buildOptions(curItem) : [];
      pickedIdx = -1;
      chainCount = isChain ? (chainCount + 1) : 0;
    }

    loadQuestion('', false);

    mountFrame('写作随机一题', '#/writing', function (box) {
      const paint = () => {
        const pool = part === 'lz' ? lzPool : lsPool;
        const totBuckets = new Set(pool.map(x => x.bucket)).size || (part === 'lz' ? 7 : 4);
        const stR = wrRoamState(part);
        const visN = Math.min(totBuckets, stR.visited.length);
        const isRev = pickedIdx >= 0;
        const isOk = isRev && curOpts[pickedIdx] && curOpts[pickedIdx].ok;

        let cardHtml = '';
        if (!curItem) {
          cardHtml = '<div class="wr-empty">暂无可练真题片段</div>';
        } else if (part === 'lz') {
          const { it, f } = curItem;
          const rawPara = (it.material || [])[f.paraIdx] || '';
          const matHtml = highlightMaterialPara(rawPara, f.paraIdx, [f], isRev);
          const sameSib = (!isOk && isRev)
            ? lzPool.find(x => x.bucket === curItem.bucket && x.key !== curItem.key && x.it.id !== it.id)
              || lzPool.find(x => x.bucket === curItem.bucket && x.key !== curItem.key)
            : null;
          const logicHref = (f.cat7.code === '充' || f.cat7.code === '绝') ? '#/t/logic/l-cond' : '#/t/logic/l-weak';
          const logicTxt = (f.cat7.code === '充' || f.cat7.code === '绝') ? '互通逻辑 · 条件推理（前真后假）' : '互通逻辑 · 削弱质疑（指出不同）';

          cardHtml = `<section class="wr-mcard wr-roam-card">
            <div class="wr-mh">
              <b>${esc(label(it))} · 第${f.paraIdx + 1}段核心片段</b>
              <div class="wr-roam-meta">
                ${chainCount ? `<span class="wr-tr-pill">同源追击 #${chainCount}</span>` : ''}
                <button type="button" class="wr-tog-btn" id="wrRoamSwap">↻ 换一题</button>
              </div>
            </div>
            <div class="wr-mat wr-roam-mat"><p class="wr-mp"><em>${f.paraIdx + 1}</em><span>${matHtml}</span></p></div>
            <div class="wr-roam-ask">判断琥珀标注处的核心漏洞与反驳四宝（只做 1 题）：</div>
            <div class="wr-roam-opts">
              ${curOpts.map((o, i) => {
                let cls = '';
                if (isRev) {
                  if (o.ok) cls = ' is-ok';
                  else if (i === pickedIdx) cls = ' is-bad';
                }
                return `<button type="button" class="wr-roam-opt${cls}" data-ropt="${i}" ${isRev ? 'disabled' : ''}><b>${'ABCD'[i]}</b><span>${esc(o.label)}</span></button>`;
              }).join('')}
            </div>
            ${isRev ? `<div class="wr-roam-verdict ${isOk ? 'ok' : 'bad'}">
              <div class="wr-roam-vtxt">
                <b>${isOk ? '✓ 抓准漏洞！' : `✗ 应为 [${esc(f.cat7.code)}] ${esc(f.cat7.name)}`}</b>
                <span>考场拿不准术语名一律写「此处推理不当」</span>
              </div>
              <button type="button" class="roam-go" id="wrRoamNext">下一题 →</button>
            </div>
            ${(!isOk && sameSib) ? `<div class="roam-rem-card">
              <div class="roam-rem-main">
                <span class="roam-rem-tag">错题同源追击</span>
                <b>同属「[${esc(f.cat7.code)}] ${esc(f.cat7.name)}」· ${esc(label(sameSib.it))}</b>
                <small>${esc(sameSib.f.quote.slice(0, 56))}…</small>
              </div>
              <button type="button" class="roam-rem-btn" id="wrRoamChain">练同型片段 →</button>
            </div>` : ''}
            <div class="wr-jump">${renderJumpHtml(f.jump)}</div>
            <div class="wr-why-box"><span class="wr-why-lbl">破点</span><div class="wr-why-body">${renderReadableWhy(f.why)}</div></div>
            ${f.samplePara ? `<details class="wr-mini-fold"><summary>展开 120 字得分示范段</summary><div class="wr-mini-in"><p>${emphInline(f.samplePara)}</p></div></details>` : ''}
            <div class="wr-roam-foot">
              <a class="wr-chain-pill" href="#/writing/read/${it.id}">看整篇真题拆解 →</a>
              <a class="wr-chain-pill is-logic" href="${logicHref}">${logicTxt} →</a>
            </div>` : ''}
          </section>`;
        } else {
          const { it, st } = curItem;
          const kws = st.keywords || [];
          const sameSib = (!isOk && isRev)
            ? lsPool.find(x => x.bucket === curItem.bucket && x.key !== curItem.key)
            : null;
          cardHtml = `<section class="wr-mcard wr-roam-card">
            <div class="wr-mh">
              <b>${esc(label(it))} · 论说文审题立意</b>
              <div class="wr-roam-meta">
                ${chainCount ? `<span class="wr-tr-pill">同源追击 #${chainCount}</span>` : ''}
                <button type="button" class="wr-tog-btn" id="wrRoamSwap">↻ 换一题</button>
              </div>
            </div>
            <div class="wr-mat wr-roam-mat">${(it.material || []).map((p, i) => `<p class="wr-mp"><em>${i + 1}</em><span>${isRev ? highlightLsKeywords(p, kws) : esc(p)}</span></p>`).join('')}</div>
            <div class="wr-roam-ask">判断材料类型并选出最稳妥的「原词立意」（只做 1 题）：</div>
            <div class="wr-roam-opts">
              ${curOpts.map((o, i) => {
                let cls = '';
                if (isRev) {
                  if (o.ok) cls = ' is-ok';
                  else if (i === pickedIdx) cls = ' is-bad';
                }
                return `<button type="button" class="wr-roam-opt${cls}" data-ropt="${i}" ${isRev ? 'disabled' : ''}><b>${'ABCD'[i]}</b><span>${esc(o.label)}</span></button>`;
              }).join('')}
            </div>
            ${isRev ? `<div class="wr-roam-verdict ${isOk ? 'ok' : 'bad'}">
              <div class="wr-roam-vtxt">
                <b>${isOk ? '✓ 立意精准！' : `✗ 属于「${esc(st.matType)}」· 推荐 ${esc(st.structRec)}`}</b>
                <span>标题必含材料原词，找不到原词即跑题</span>
              </div>
              <button type="button" class="roam-go" id="wrRoamNext">下一题 →</button>
            </div>
            ${(!isOk && sameSib) ? `<div class="roam-rem-card">
              <div class="roam-rem-main">
                <span class="roam-rem-tag">错题同源追击</span>
                <b>同类「${esc(st.matType)}」审题 · ${esc(label(sameSib.it))}</b>
                <small>${esc((sameSib.it.material || [''])[0].slice(0, 56))}…</small>
              </div>
              <button type="button" class="roam-rem-btn" id="wrRoamChain">练同类审题 →</button>
            </div>` : ''}
            ${kws.length ? `<div class="wr-orig-row"><span class="wr-orig-lbl">标题必含原词</span>${kws.map(k => `<span class="wr-orig-kw">${esc(k)}</span>`).join('')}</div>` : ''}
            ${(st.redlines && st.redlines.length) ? `<div class="wr-redlines"><div class="wr-rl-head">跑题红线</div>${st.redlines.slice(0, 2).map(renderRedlineItem).join('')}</div>` : ''}
            <div class="wr-roam-foot">
              <a class="wr-chain-pill" href="#/writing/read/${it.id}">看五段骨架与范文 →</a>
              <a class="wr-chain-pill is-logic" href="#/t/logic/l-sup">互通逻辑 · 因果论证 →</a>
            </div>` : ''}
          </section>`;
        }

        box.innerHTML = `<div class="wr-kit-bar">
          <div><b>写作随机一题</b><span>分层遍历 ${visN}/${totBuckets} 类${stR.cycle > 1 ? ' · 第' + stR.cycle + '轮' : ''} · 答错自动推荐同型真题</span></div>
          <a class="wr-kit-print" href="#/writing/guide/${part}" style="text-decoration:none;display:inline-flex;align-items:center">看方法</a>
        </div>
        <div class="seg sm2 wr-gseg">
          <button type="button" class="${part === 'lz' ? 'on' : ''}" data-rp="lz">论效漏洞微练</button>
          <button type="button" class="${part === 'ls' ? 'on' : ''}" data-rp="ls">论说审题微练</button>
        </div>
        ${cardHtml}`;

        if (typeof syncSegThumbs === 'function') syncSegThumbs(box);
        box.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => {
          if (b.dataset.rp === part) return;
          part = b.dataset.rp;
          loadQuestion('', false);
          paint();
        });
        box.querySelectorAll('[data-ropt]').forEach(b => b.onclick = () => {
          if (pickedIdx >= 0) return;
          pickedIdx = +b.dataset.ropt;
          const ok = !!(curOpts[pickedIdx] && curOpts[pickedIdx].ok);
          if (ok && curItem) {
            const st = wrRoamState(part);
            if (st.visited.indexOf(curItem.bucket) < 0) st.visited.push(curItem.bucket);
            save();
          }
          paint();
        });
        const sw = box.querySelector('#wrRoamSwap');
        if (sw) sw.onclick = () => { loadQuestion('', false); paint(); };
        const nx = box.querySelector('#wrRoamNext');
        if (nx) nx.onclick = () => { loadQuestion('', false); paint(); };
        const ch = box.querySelector('#wrRoamChain');
        if (ch) ch.onclick = () => { loadQuestion(curItem ? curItem.bucket : '', true); paint(); };
      };
      paint();
    }, null, 0);
    document.title = '写作随机一题 · avanger';
  }

  /* ───────────── 3. 写作方法速览 (#/writing/guide) ───────────── */
  function buildGuidePrintHtml() {
    const lz = M.lz || {}, ls = M.ls || {};
    const st = lz.structure || {};
    return `<div class="avp-head">
      <div><h1>管综写作 · 一类卷方法速览 1 页纸</h1><p>论效 25 分钟三步 + 强混不绝全白充 + 反驳四宝 · 论说审题三步 + 四大结构 + 论证四招</p></div>
      <div class="avp-meta">avanger · A4 考前速记</div>
    </div>
    <div class="avp-unit"><div class="avp-uh"><b>一、论证有效性分析（25 分钟 · 630 字 · 4+4 原则）</b><span>核心：指出不同，断开联系</span></div>
      <div class="avp-card"><b>三步提速</b>${(lz.steps || []).map(s => `<p>• <b>${esc(s.time)} ${esc(s.title)}：</b>${esc(s.desc)}</p>`).join('')}</div>
      <div class="avp-card"><b>七大错误「强混不绝全白充」（${esc(lz.ironRule || '')}）</b>${(lz.sevenTypes || []).map(t => `<p>• <b>[${esc(t.code)}] ${esc(t.name)}（${esc(t.lesion)}）：</b>${esc(t.how)}</p>`).join('')}</div>
      <div class="avp-card"><b>反驳四宝</b>${(lz.fourTreasures || []).map(t => `<p>• <b>${esc(t.no)}、${esc(t.name)}（${esc(t.cue)}）：</b>${esc(t.desc)}</p>`).join('')}</div>
      <div class="avp-card"><b>4+4 必会模板</b>${(st.rows || []).map(([k, w, v]) => `<p>• <b>${esc(k)}（${esc(w)}）：</b>${esc(v)}</p>`).join('')}</div>
    </div>
    <div class="avp-unit avp-break"><div class="avp-uh"><b>二、论说文（23–30 分钟 · 700 字 · 4+4 原则）</b><span>审题占 70% · 找不到原词即跑题</span></div>
      <div class="avp-card"><b>审题立意三步（读三遍 · 写原词 · 求稳妥）</b>${(ls.shentiSteps || []).map(s => `<p>• <b>${esc(s.step)}：</b>${esc(s.desc)}</p>`).join('')}</div>
      <div class="avp-card"><b>四大高分通用结构</b>${(ls.fourStructs || []).map(s => `<p>• <b>${esc(s.name)}（${esc(s.fit)}）：</b>${esc(s.p1)} → ${esc(s.p2)} → ${esc(s.p3)}</p>`).join('')}</div>
      <div class="avp-card"><b>论证四招（解决每段写不满 200 字）</b>${(ls.fourMoves || []).map(m => `<p>• <b>${esc(m.label)}【${esc(m.formula)}】：</b>${esc(m.desc)}</p>`).join('')}</div>
    </div>`;
  }

  function renderDemoFold(d, isLz) {
    const n = (d.paras || []).length;
    const roleOf = i => i === 0 ? '开头' : (i === n - 1 ? '结尾' : (isLz ? `反驳${i}` : `分论${i}`));
    return `<details class="wr-fold">
      <summary><b>${esc(d.title)}</b><span>${esc(d.tag || '实战范文')}</span></summary>
      <div class="wr-comp-in">
        ${(d.material && d.material.length) ? `<div class="wr-demo-mat"><b>材料原文</b>${d.material.map(p => `<p>${esc(p)}</p>`).join('')}</div>` : ''}
        <div class="wr-essay wr-demo-essay">
          <h3>${esc(d.essayTitle || '')}</h3>
          ${(d.paras || []).map((p, i) => `<div class="wr-essay-row"><span class="wr-erole ${roleToneCls(roleOf(i))}">${roleOf(i)}</span><p>${esc(p)}</p></div>`).join('')}
        </div>
      </div>
    </details>`;
  }

  function renderGuide(initTab) {
    const D1 = window.AV_WR_1DAY || null;
    if (D1) {
      let tab = ['overview', 'lz', 'ls', 'chk'].includes(initTab) ? initTab : (initTab === 'ls' ? 'ls' : 'lz');
      let rf = 'all';
      let scKey = 'personal';
      const readChk = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch { return {}; } };
      const writeChk = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
      const seg4 = p => `<div class="wr1-para">
        <div class="wr1-ptag">${esc(p.tag || '分析段')}</div>
        <p><span class="wr1-c-claim">${esc(p.claim || '')}</span><span class="wr1-c-issue">${esc(p.issue || '')}</span><span class="wr1-c-merit">${esc(p.merit || '')}</span><span class="wr1-c-ben">${esc(p.benefit || '')}</span></p>
      </div>`;
      const legend4 = `<div class="wr1-legend">
        <span><i style="background:#2563eb"></i>段首分论点</span>
        <span><i style="background:#d97706"></i>客观不足/要求/困难</span>
        <span><i style="background:#059669"></i>A 的客观优点</span>
        <span><i style="background:#7c3aed"></i>顺推主观好处</span>
      </div>`;

      mountFrame('写作方法与 1 分钟自检台', '#/writing', function (box) {
        const paint = () => {
          let inner = '';
          if (tab === 'overview') {
            inner = `<section class="wr-mcard">
              <div class="wr-mh"><b>${esc(D1.tab1.scoring.title)}</b><span class="mono">纸上手写伴侣</span></div>
              <div class="wr-3steps">${D1.tab1.scoring.rows.map(r => `<div class="wr-3step"><div class="wr-3sh"><b>${esc(r.k)}</b></div><p>${esc(r.v)}</p></div>`).join('')}</div>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>备考破除 4 大误区</b><span class="mono">去伪存真</span></div>
              <div class="wr-7list">${D1.tab1.myths4.map((m, i) => `<div class="wr-7row"><span class="wr-7code">0${i + 1}</span><div class="wr-7body"><p class="wr-7how">${esc(m)}</p></div></div>`).join('')}</div>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>纸笔限时节奏与扣分项</b><span class="mono">每篇练两遍</span></div>
              <div class="wr-7list">${D1.tab1.rhythm.map((m, i) => `<div class="wr-7row"><span class="wr-7code">0${i + 1}</span><div class="wr-7body"><p class="wr-7how">${esc(m)}</p></div></div>`).join('')}</div>
            </section>`;
          } else if (tab === 'lz') {
            const L = D1.tab2Lz;
            const rows10 = L.router10.filter(r => rf === 'all' || r.branch === rf);
            const bp = L.blueprint6;
            const d15 = L.demo2015;
            inner = `<section class="wr-mcard">
              <div class="wr-mh"><b>审题三步流水线</b><span class="mono">60 秒起手</span></div>
              <div class="wr-3steps">${L.steps3.map(s => `<div class="wr-3step"><div class="wr-3sh"><span class="wr-3time">步 ${esc(s.no)}</span><b>${esc(s.title)}</b></div><p>${esc(s.desc)}</p></div>`).join('')}</div>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>漏洞定位 5 层排查漏斗</b><span class="mono">按序排查</span></div>
              <div class="wr-7list">${L.funnel5.map(f => `<div class="wr-7row">
                <span class="wr-7code">L${esc(f.ord)}</span>
                <div class="wr-7body">
                  <div class="wr-7head"><b>${esc(f.name)}</b><em>${esc(f.freq)}</em></div>
                  <p class="wr-7cue"><b>识别：</b>${esc(f.signal)}</p>
                  <p class="wr-7how"><b>动作：</b>${esc(f.action)}</p>
                  <p class="wr-7ex">${esc(f.ex)}</p>
                </div>
              </div>`).join('')}</div>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>十大解题思路路由器</b><span class="mono">措施 3 法 / 因果 7 法</span></div>
              <div class="wr1-pills">
                <button type="button" class="wr1-pill${rf === 'all' ? ' on' : ''}" data-rf="all">全部 10 法</button>
                <button type="button" class="wr1-pill${rf === 'measure' ? ' on' : ''}" data-rf="measure">措施 3 法</button>
                <button type="button" class="wr1-pill${rf === 'causal' ? ' on' : ''}" data-rf="causal">因果 7 法</button>
              </div>
              <div class="wr-7list">${rows10.map(r => `<div class="wr-7row">
                <span class="wr-7code">${r.no}</span>
                <div class="wr-7body">
                  <div class="wr-7head"><b>${esc(r.name)}</b><em>${esc(r.freq)} · ${esc(r.order)}</em></div>
                  <p class="wr-7cue"><b>触发：</b>${esc(r.trigger)}</p>
                  <p class="wr-7how"><b>打法：</b>${esc(r.action)}</p>
                  <p class="wr-7ex">${esc(r.ex)}</p>
                </div>
              </div>`).join('')}</div>
              <div class="wr-iron-bar" style="margin-top:10px"><b>他因词库 · 国家社会：</b>${esc(L.altFactors.nation)}<br><b>他因词库 · 企业治理：</b>${esc(L.altFactors.company)}</div>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>六段成文蓝图与句式模板</b><span class="mono">600–660 字</span></div>
              <div class="wr-tbl-wrap"><table class="wr-tbl"><tbody>
                <tr><td class="mono">标题铁律</td><td>${esc(bp.titleRule)}</td></tr>
                <tr><td class="mono">开头简版</td><td>${esc(bp.openShort)}</td></tr>
                <tr><td class="mono">开头长版</td><td>${esc(bp.openLong)}</td></tr>
                <tr><td class="mono">本论 4 段</td><td>${esc(bp.bodyRule)}</td></tr>
                ${bp.commentStyles.map(c => `<tr><td class="mono">${esc(c.k)}</td><td>${esc(c.v)}</td></tr>`).join('')}
                <tr><td class="mono">结尾简版</td><td>${esc(bp.closeShort)}</td></tr>
                <tr><td class="mono">语言红线</td><td>${esc(bp.wording)}</td></tr>
              </tbody></table></div>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>2015 真题原汁范文 · 评论/分析双色拆解</b><span class="mono">${esc(d15.words)}</span></div>
              <div class="wr1-legend"><span><i style="background:#2563eb"></i>评论（定性踩 16 分）</span><span><i style="background:#64748b"></i>分析（说理拿 14 分）</span></div>
              <div class="wr-essay" style="border-top:0;padding:4px 0 0">
                <h3>${esc(d15.title)}</h3>
                <p>${esc(d15.open)}</p>
                ${d15.body.map(b => `<p><span class="wr1-c-claim">${esc(b.comment)}</span><span>${esc(b.analysis)}</span></p>`).join('')}
                <p>${esc(d15.close)}</p>
              </div>
            </section>`;
          } else if (tab === 'ls') {
            const S3 = D1.tab3Ls;
            const cur = S3.reverseAssoc.presets[scKey] || S3.reverseAssoc.presets.personal;
            inner = `<section class="wr-mcard">
              <div class="wr-mh"><b>三步万能中心论点公式</b><span class="mono">范围 + 措施/品质 + 目的</span></div>
              <div class="wr-3steps">${S3.formula3.map(f => `<div class="wr-3step"><div class="wr-3sh"><span class="wr-3time">步 ${esc(f.no)}</span><b>${esc(f.title)}</b></div><p>${esc(f.desc)}</p></div>`).join('')}</div>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>4 大材料题型速判</b><span class="mono">2027 备考</span></div>
              <div class="wr-4words">${S3.types4.map(t => `<div class="wr-4w"><div class="wr-tr-head"><b>${esc(t.name)}</b><span class="wr-tr-tag">${esc(t.freq)}</span></div><span>${esc(t.rule)}</span></div>`).join('')}</div>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>核心杀手锏 · 反向“联想法”三档对比与四色示范</b><span class="mono">客观事实 → 主观好处</span></div>
              <div class="wr-3steps" style="margin-bottom:10px">${S3.reverseAssoc.tiers.map(t => `<div class="wr-3step"><div class="wr-3sh"><b>${esc(t.k)}</b></div><p>${esc(t.v)}</p></div>`).join('')}</div>
              <div class="wr1-pills">${Object.keys(S3.reverseAssoc.presets).map(k => `<button type="button" class="wr1-pill${scKey === k ? ' on' : ''}" data-sc="${k}">${esc(S3.reverseAssoc.presets[k].label)}</button>`).join('')}</div>
              <div class="wr-iron-bar" style="margin-bottom:10px"><b>A/B/C 映射：</b>${esc(cur.mapping)}<br>${esc(cur.tip)}</div>
              ${legend4}
              <div class="wr-mh" style="margin:6px 0 8px"><b>${esc(cur.demoTitle)}</b></div>
              <div class="wr1-plist">${cur.paras.map(seg4).join('')}</div>
              ${cur.demo2Paras ? `<div class="wr-mh" style="margin:14px 0 8px"><b>${esc(cur.demo2Title)}</b></div><div class="wr1-plist">${cur.demo2Paras.map(seg4).join('')}</div>` : ''}
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>2013–2026 管综论说文 14 年标准中心论点</b><span class="mono">防偏基准</span></div>
              <div class="wr-tbl-wrap"><table class="wr-tbl">
                <thead><tr><th>年份</th><th>题型</th><th>措施/品质</th><th>推荐中心论点</th></tr></thead>
                <tbody>${S3.thesisGz.map(r => `<tr><td class="mono">${r.y}</td><td>${esc(r.type)}</td><td>${esc(r.act)}</td><td>${esc(r.thesis)}</td></tr>`).join('')}</tbody>
              </table></div>
              <details class="wr-fold" style="margin-top:10px">
                <summary><b>2021–2026 经综论说文 6 年标准中心论点</b><span>展开参考</span></summary>
                <div class="wr-comp-in"><div class="wr-tbl-wrap"><table class="wr-tbl">
                  <thead><tr><th>年份</th><th>措施/品质</th><th>推荐中心论点</th></tr></thead>
                  <tbody>${S3.thesisJz.map(r => `<tr><td class="mono">${r.y}</td><td>${esc(r.act)}</td><td>${esc(r.thesis)}</td></tr>`).join('')}</tbody>
                </table></div></div>
              </details>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>讲义待补录扩展槽位</b><span class="mono">绝不编造模板</span></div>
              <div class="wr1-slot"><b>论说文成文五段结构规范：</b>${S3.lsEssayStructure === null ? '待补录讲义数据（当前知识库未录入此项，后续补入后自动渲染）' : esc(S3.lsEssayStructure)}</div>
              <div class="wr1-slot" style="margin-top:8px"><b>论说文首尾及功能段模板：</b>${S3.lsFunctionalParagraphs === null ? '待补录讲义数据（当前知识库未录入此项，后续补入后自动渲染）' : esc(S3.lsFunctionalParagraphs)}</div>
            </section>`;
          } else {
            const cLz = readChk('av.wr.chk.lz.v1');
            const cLs = readChk('av.wr.chk.ls.v1');
            const renderBox = (title, items, obj, key, rid) => {
              const dn = items.filter((_, i) => !!obj[String(i)]).length;
              return `<section class="wr-mcard">
                <div class="wr-mh"><b>${esc(title)}</b><span class="mono">${dn}/${items.length} <button type="button" class="wr1-pill" id="${rid}" style="margin-left:6px">重置</button></span></div>
                <div class="wr1-chks">${items.map((txt, i) => `<label class="wr1-chk${obj[String(i)] ? ' on' : ''}"><input type="checkbox" ${obj[String(i)] ? 'checked' : ''} data-wck="${key}" data-wi="${i}"><span>${esc(txt)}</span></label>`).join('')}</div>
              </section>`;
            };
            inner = renderBox('论证有效性分析 · 写后 1 分钟自检（8 项）', D1.tab4Checklist.lz8, cLz, 'av.wr.chk.lz.v1', 'wr1RstLz')
              + renderBox('论说文 · 写后 1 分钟自检（7 项）', D1.tab4Checklist.ls7, cLs, 'av.wr.chk.ls.v1', 'wr1RstLs');
          }

          box.innerHTML = `<div class="wr-kit-bar">
            <div><b>写作方法与破题台</b><span>纸上手写伴侣 · 去黑话防失真全量知识库</span></div>
            <button type="button" class="wr-kit-print" id="wrGuidePrint">打印 A4</button>
          </div>
          <div class="wr1-pills" style="margin-bottom:12px">
            <button type="button" class="wr1-pill${tab === 'overview' ? ' on' : ''}" data-gt="overview">全局与配速</button>
            <button type="button" class="wr1-pill${tab === 'lz' ? ' on' : ''}" data-gt="lz">论效·流水线</button>
            <button type="button" class="wr1-pill${tab === 'ls' ? ' on' : ''}" data-gt="ls">论说·立意与联想</button>
            <button type="button" class="wr1-pill${tab === 'chk' ? ' on' : ''}" data-gt="chk">1分钟自检</button>
          </div>
          ${inner}`;

          const pb = box.querySelector('#wrGuidePrint');
          if (pb) pb.onclick = () => { if (typeof window.avPrintHtml === 'function') window.avPrintHtml('管综写作-方法速览1页纸', buildGuidePrintHtml()); };
          box.querySelectorAll('[data-gt]').forEach(b => b.onclick = () => { tab = b.dataset.gt; paint(); });
          box.querySelectorAll('[data-rf]').forEach(b => b.onclick = () => { rf = b.dataset.rf; paint(); });
          box.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { scKey = b.dataset.sc; paint(); });
          box.querySelectorAll('[data-wck]').forEach(cb => cb.onchange = () => {
            const k = cb.dataset.wck, obj = readChk(k);
            if (cb.checked) obj[cb.dataset.wi] = 1; else delete obj[cb.dataset.wi];
            writeChk(k, obj); paint();
          });
          const rl = box.querySelector('#wr1RstLz'); if (rl) rl.onclick = () => { writeChk('av.wr.chk.lz.v1', {}); paint(); };
          const rs = box.querySelector('#wr1RstLs'); if (rs) rs.onclick = () => { writeChk('av.wr.chk.ls.v1', {}); paint(); };
        };
        paint();
      }, null, 0);
      document.title = '方法速览 · 写作';
      return;
    }

    let tab = initTab === 'ls' ? 'ls' : 'lz';
    mountFrame('写作方法速览', '#/writing', function (box) {
      const paint = () => {
        const lz = M.lz || {}, ls = M.ls || {};
        const st = lz.structure || {};
        const combo = lz.comboRule || {};
        const orig = ls.originRule || {};
        const pr = ls.paraRule || {};

        const cram = window.AV_WR_PLUS && window.AV_WR_PLUS.cram;
        const cramTopHtml = cram ? `<section class="wr-mcard wp-cram-box">
          <div class="wr-mh"><b>考前 4 分钟急救 · 55 分钟配速与阅卷 20 秒扫屏</b><span class="mono">${esc((cram.meta && cram.meta.totalTime) || '55m')}</span></div>
          <div class="wr-3steps" style="margin-bottom:10px">
            ${(cram.pacing55m || []).map(p => `<div class="wr-3step"><div class="wr-3sh"><span class="wr-3time">${esc(p.step)}</span><b>${esc(p.task)}</b></div><p>${esc(p.action)}</p></div>`).join('')}
          </div>
          <div class="wr-iron-bar">${tab === 'lz' ? ((cram.graderScan && cram.graderScan.lzMust) || []).map(esc).join(' ｜ ') : ((cram.graderScan && cram.graderScan.lsMust) || []).map(esc).join(' ｜ ')}</div>
          <div class="wr-bad-chips" style="margin-top:8px">${((cram.graderScan && cram.graderScan.instantDropTraps) || []).map(t => `<span>✕ ${esc(t)}</span>`).join('')}</div>
        </section>` : '';
        const cramLzHtml = (cram && cram.lzCram) ? `<section class="wr-mcard">
          <div class="wr-mh"><b>F1–F6 脑中识别 → 卷面人话直写（禁贴逻辑术语）</b><span class="mono">6 靶通杀</span></div>
          <p class="wr-mlead">${esc(cram.lzCram.thesisRule || '')} · 标题：<b>${esc((cram.lzCram.titleRule && cram.lzCram.titleRule.formula) || '')}</b></p>
          <div class="wr-7list">${(cram.lzCram.flawPhrases || []).map(f => `<div class="wr-7row">
            <span class="wr-7code">${esc(f.flawId)}</span>
            <div class="wr-7body">
              <div class="wr-7head"><b>${esc(f.brainCue)}</b></div>
              <p class="wr-7how"><b>卷面人话：</b>${esc(f.paperPhrase)}</p>
              <p class="wr-7cue"><b>凑字展开：</b>${esc(f.expandCue)}</p>
            </div>
          </div>`).join('')}</div>
          <p class="wp-speed" style="margin-top:10px"><b>百字止损</b>${esc(cram.lzCram.padRule || '')}</p>
        </section>` : '';
        const cramLsHtml = (cram && cram.lsCram) ? `<section class="wr-mcard">
          <div class="wr-mh"><b>一类卷速成 · 五结构 + 反序构思 + 5 案通杀 M1–M5</b><span class="mono">告别高中老素材</span></div>
          ${cram.lsCram.deepFormula ? `<div class="wr-origin-box" style="margin-bottom:10px">
            <div class="wr-iron-bar">${esc(cram.lsCram.deepFormula.rule || '')}</div>
            <div class="wr-orig-cmp">
              <div class="wr-orig-bad"><b>三类卷（纯主观空喊）</b><p style="margin:4px 0 0;font-size:13px">${esc(cram.lsCram.deepFormula.badDemo || '')}</p></div>
              <div class="wr-orig-ok"><b>一类卷（客观事实 → 好处）</b><p style="margin:4px 0 0;font-size:13px">${esc(cram.lsCram.deepFormula.goodDemo || '')}</p></div>
            </div>
          </div>` : ''}
          <div class="wr-tbl-wrap" style="margin-bottom:10px"><table class="wr-tbl"><thead><tr><th>题型</th><th>结构</th><th>推进路线</th></tr></thead><tbody>
            ${(cram.lsCram.structures5 || []).map(s => `<tr><td class="mono">${esc(s.lsType)}</td><td><b>${esc(s.name)}</b></td><td>${esc(s.flow)}</td></tr>`).join('')}
          </tbody></table></div>
          <div class="wr-4words" style="margin-bottom:10px">${(cram.lsCram.superCases || []).map(c => `<div class="wr-4w">
            <div class="wr-tr-head"><b>${esc(c.name)}</b><span class="wp-meta">${esc((c.models || []).join('/'))}</span></div>
            ${(c.angles || []).map(a => `<span>• ${esc(a)}</span>`).join('')}
          </div>`).join('')}</div>
          <div class="wr-4words">${(cram.lsCram.realMechanisms || []).map(m => `<div class="wr-4w">
            <div class="wr-tr-head"><b>${esc(m.name)}</b><span class="wp-meta">${esc((m.models || []).join('/'))}</span></div>
            <span>${esc(m.action)}</span>
          </div>`).join('')}</div>
        </section>` : '';

        const inner = tab === 'lz'
          ? `${cramTopHtml}${cramLzHtml}<section class="wr-mcard">
              <div class="wr-mh"><b>① 25 分钟三步法</b><span class="mono">找错 → 分析 → 4+4 书写</span></div>
              <div class="wr-3steps">
                ${(lz.steps || []).map(s => `<div class="wr-3step">
                  <div class="wr-3sh"><span class="wr-3time">${esc(s.time)}</span><b>${esc(s.title)}</b></div>
                  <p>${esc(s.desc)}</p>
                </div>`).join('')}
              </div>
            </section>

            <section class="wr-mcard">
              <div class="wr-mh"><b>② 高频推理连词（圈画信号）</b><span class="mono">漏洞基本藏在连词前后</span></div>
              <div class="wr-conn-grp">
                <span class="wr-conn-lbl">完整连词</span>
                <div class="wr-conn-wall">${((lz.connectors && lz.connectors.full) || []).map(c => `<span class="wr-conn-chip">${esc(c)}</span>`).join('')}</div>
              </div>
              <div class="wr-conn-grp">
                <span class="wr-conn-lbl">表结论词</span>
                <div class="wr-conn-wall">${((lz.connectors && lz.connectors.concl) || []).map(c => `<span class="wr-conn-chip is-concl">${esc(c)}</span>`).join('')}</div>
              </div>
            </section>

            <section class="wr-mcard">
              <div class="wr-mh"><b>③ 七大高频错误 · 口诀「强混不绝全白充」</b></div>
              ${lz.ironRule ? `<div class="wr-iron-bar">${esc(lz.ironRule)}</div>` : ''}
              <div class="wr-7list">
                ${(lz.sevenTypes || []).map(t => `<div class="wr-7row">
                  <span class="wr-7code">${esc(t.code)}</span>
                  <div class="wr-7body">
                    <div class="wr-7head"><b>${esc(t.name)}</b><em>${esc(t.lesion)}</em></div>
                    <p class="wr-7cue">${esc(t.cue)}</p>
                    <p class="wr-7how"><b>反驳核心：</b>${esc(t.how)}</p>
                    ${t.ex ? `<p class="wr-7ex">${esc(t.ex)}</p>` : ''}
                  </div>
                </div>`).join('')}
              </div>
            </section>

            <section class="wr-mcard">
              <div class="wr-mh"><b>④ 反驳四宝（本质：指出不同）</b><span class="mono">从易到难依次调用</span></div>
              <div class="wr-4words">
                ${(lz.fourTreasures || []).map(t => `<div class="wr-4w wr-tr-card">
                  <div class="wr-tr-head"><b>${esc(t.no)}、${esc(t.name)}</b><span class="wr-tr-tag">${esc(t.tag)}</span></div>
                  <div class="wr-tr-cue">${esc(t.cue)}</div>
                  <span>${esc(t.desc)}</span>
                  <small>${esc(t.ex)}</small>
                </div>`).join('')}
              </div>
            </section>

            <section class="wr-mcard">
              <div class="wr-mh"><b>⑤ 4+4 必会模板 & 组合反驳</b><span class="mono">约 630 字</span></div>
              <p class="wr-mlead">${esc(st.principle || '')}</p>
              <div class="wr-tbl-wrap">
                <table class="wr-tbl">
                  <thead><tr><th>位置</th><th>篇幅</th><th>模板与写法</th></tr></thead>
                  <tbody>${(st.rows || []).map(([k, w, v]) => `<tr><td class="mono">${esc(k)}</td><td class="mono">${esc(w)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody>
                </table>
              </div>
              ${(combo.points && combo.points.length) ? `<div class="wr-combo-box">
                <b>字数不够救急 · 组合反驳四要点</b>
                <p>${esc(combo.when || '')}</p>
                <div class="wr-combo-pills">${combo.points.map((pt, i) => `<span>${CIRC[i + 1]} ${esc(pt)}</span>`).join('')}</div>
              </div>` : ''}
            </section>

            <section class="wr-mcard">
              <div class="wr-mh"><b>⑥ 6 类非论证排雷 & 5 大句式攻击公式</b><span class="mono">宁跳难点不选错点</span></div>
              <div class="wr-iron-bar">写错 1 点严格扣 7.5 分（4 点制）——遇到以下 6 类非论证句直接跳过，不浪费 1 秒</div>
              <div class="wr-bad-chips" style="margin:8px 0 12px">
                <span>✕ 纯观点 / 总结论（无前提）</span>
                <span>✕ 客观事实 / 背景知识</span>
                <span>✕ 单纯引用（未接「所以…」推导）</span>
                <span>✕ 并列 / 转折 / 递进句</span>
                <span>✕ 前提确实能推出结论的表述</span>
                <span>✕ 概率 / 「往往·可能」委婉表达</span>
              </div>
              <div class="wr-tbl-wrap">
                <table class="wr-tbl">
                  <thead><tr><th>推理句式</th><th>破题方向</th><th>考场直写攻击公式</th></tr></thead>
                  <tbody>
                    <tr><td class="mono">充分条件（如果A就B）</td><td>反例 / 拆桥 / 他因</td><td>虽然 A，但因为（），无法 B。</td></tr>
                    <tr><td class="mono">必要条件（只有A才B）</td><td>寻找替代路径</td><td>没有 A，因为（），也能 B。</td></tr>
                    <tr><td class="mono">正比关系（越A越B）</td><td>构建反比或无关</td><td>越 A，因为（），越不 B。</td></tr>
                    <tr><td class="mono">不当类比（也 / 同样）</td><td>找主体资源与天赋差异</td><td>A 与 B 在（）方面存在差异，不可简单类比。</td></tr>
                    <tr><td class="mono">以偏概全（举例 / 都）</td><td>指样本特殊性</td><td>（）仅是部分/特殊情况，未必能代表整体。</td></tr>
                  </tbody>
                </table>
              </div>
            </section>

            ${(lz.demos || []).map(d => renderDemoFold(d, true)).join('')}`
          : `${cramTopHtml}${cramLsHtml}<section class="wr-mcard">
              <div class="wr-mh"><b>① 审题立意三步（占 70% 分数）</b><span class="mono">读三遍 · 写原词 · 求稳妥</span></div>
              <div class="wr-msteps">${(ls.shentiSteps || []).map(s => `<div class="wr-mstep"><b>${esc(s.step)}</b><span>${esc(s.desc)}</span></div>`).join('')}</div>
              ${orig.rule ? `<div class="wr-origin-box">
                <div class="wr-iron-bar">${esc(orig.rule)}</div>
                <div class="wr-orig-cmp">
                  <div class="wr-orig-bad"><b>${esc(orig.demoTitle || '跑题黑名单')}</b><div class="wr-bad-chips">${(orig.wrongList || []).map(w => `<span>✕ ${esc(w)}</span>`).join('')}</div></div>
                  <div class="wr-orig-ok"><b>最稳妥原词立意</b><p>✓ ${esc(orig.bestThesis || '')}</p></div>
                </div>
              </div>` : ''}
            </section>

            <section class="wr-mcard">
              <div class="wr-mh"><b>② 四大材料类型速判</b><span class="mono">一元 / 二元</span></div>
              <div class="wr-4words">
                ${(ls.materialTypes || []).map(t => `<div class="wr-4w">
                  <b>${esc(t.name)}</b>
                  <span>${esc(t.rule)}</span>
                  <small>例：${esc(t.ex)}</small>
                </div>`).join('')}
              </div>
            </section>

            <section class="wr-mcard">
              <div class="wr-mh"><b>③ 四大高分通用结构</b><span class="mono">考场直接套用</span></div>
              <div class="wr-tbl-wrap">
                <table class="wr-tbl">
                  <thead><tr><th>结构</th><th>适用</th><th>分论点一</th><th>分论点二</th><th>分论点三</th></tr></thead>
                  <tbody>${(ls.fourStructs || []).map(s => `<tr>
                    <td class="mono">${esc(s.name)}</td>
                    <td>${esc(s.fit)}</td>
                    <td>${esc(s.p1)}</td>
                    <td>${esc(s.p2)}</td>
                    <td>${esc(s.p3)}</td>
                  </tr>`).join('')}</tbody>
                </table>
              </div>
            </section>

            <section class="wr-mcard">
              <div class="wr-mh"><b>④ 4+4 段落原则 & 论证四招</b><span class="mono">每段稳写 200 字</span></div>
              <p class="wr-mlead">${esc(pr.principle || '')}</p>
              <div class="wr-tbl-wrap" style="margin-bottom:12px">
                <table class="wr-tbl">
                  <thead><tr><th>位置</th><th>篇幅</th><th>组成要点</th></tr></thead>
                  <tbody>${(pr.rows || []).map(([k, w, v]) => `<tr><td class="mono">${esc(k)}</td><td class="mono">${esc(w)}</td><td>${esc(v)}</td></tr>`).join('')}</tbody>
                </table>
              </div>
              <div class="wr-4words">
                ${(ls.fourMoves || []).map(m => `<div class="wr-4w wr-move-card ${m.polarity === 'pos' ? 'is-pos' : 'is-neg'}">
                  <div class="wr-tr-head"><b>${esc(m.label)}</b><span class="wr-move-f">${esc(m.formula)}</span></div>
                  <span>${esc(m.desc)}</span>
                  <small>${esc(m.sample)}</small>
                </div>`).join('')}
              </div>
            </section>

            <section class="wr-mcard">
              <div class="wr-mh"><b>⑤ 四加一万能理由底牌 & 剩 3 分钟保命铁律</b><span class="mono">正方 → 反方 → 推翻</span></div>
              <div class="wr-iron-bar">木桶效应铁律：审偏题或无结尾直接降入五类卷（10 分以下）；若只剩 3 分钟，必须先写完结尾保结构！</div>
              <div class="wr-tbl-wrap" style="margin-top:8px">
                <table class="wr-tbl">
                  <thead><tr><th>类别</th><th>正方理由词（3 好处）</th><th>反方担心</th><th>推翻反方（收束）</th></tr></thead>
                  <tbody>
                    <tr><td class="mono">万能底牌</td><td>赢家通吃、需求升级、瓶颈突破、核心竞争力、降本增效、长期主义</td><td>怕成本、怕失败、路径依赖、缺外部环境</td><td>短期投入是长线布局；小规模试点；行动中补足能力</td></tr>
                    <tr><td class="mono">借助外力</td><td>打破信息差、专业精进、防范多元风险、集思广益</td><td>意见分歧、动机不纯、权威稀释、失去主见</td><td>和而不同建机制、合同约束、把控战略交予细节</td></tr>
                    <tr><td class="mono">规避风险</td><td>平稳发展、及时止损、未雨绸缪、守住基本盘</td><td>故步自封、效率低下、错过机会</td><td>低风险高价值路径；短期慢实为长期快、少返工</td></tr>
                    <tr><td class="mono">奉献底线</td><td>口碑形象、政策扶持、社会示范、防劣币驱逐良币（写谁做事谁受益）</td><td>成本高、被质疑炒作、触动既得利益</td><td>商业向善形成长期护城河，收益远大于短期成本</td></tr>
                    <tr><td class="mono">以人为本</td><td>被尊重、归属感、激发潜能、留住人才、凝聚力</td><td>质疑权威、团队涣散、诉求膨胀</td><td>共情不等于没规矩；用共同目标替代无度诉求</td></tr>
                  </tbody>
                </table>
              </div>
            </section>

            ${(ls.demos || []).map(d => renderDemoFold(d, false)).join('')}`;

        box.innerHTML = `<div class="wr-kit-bar">
          <div><b>写作方法速览</b><span>一类卷实战框架 · 直接对照步骤执行</span></div>
          <button type="button" class="wr-kit-print" id="wrGuidePrint">打印 A4</button>
        </div>
        <div class="seg sm2 wr-gseg">
          <button type="button" class="${tab === 'lz' ? 'on' : ''}" data-gt="lz">论证有效性分析</button>
          <button type="button" class="${tab === 'ls' ? 'on' : ''}" data-gt="ls">论说文</button>
        </div>
        ${inner}`;

        if (typeof syncSegThumbs === 'function') syncSegThumbs(box);
        const pb = box.querySelector('#wrGuidePrint');
        if (pb) pb.onclick = () => { if (typeof window.avPrintHtml === 'function') window.avPrintHtml('管综写作-方法速览1页纸', buildGuidePrintHtml()); };
        box.querySelectorAll('[data-gt]').forEach(b => b.onclick = () => { tab = b.dataset.gt; paint(); });
      };
      paint();
    }, null, 0);
    document.title = '方法速览 · 写作';
  }

  /* ───────────── 4. 写作素材与打印 (#/writing/kit) ───────────── */
  function buildWritingCheatPrintHtml() {
    const fItems = ((WB.fallacies && WB.fallacies.items) || []).slice(0, 10);
    const tGroups = (WB.templates && WB.templates.groups) || [];
    const cItems = ((WB.cases && WB.cases.items) || []).slice(0, 12);
    return `<div class="avp-head">
      <div><h1>管综写作 · 考前 A4 速记单</h1><p>高频漏洞拆错骨架 · 论说文功能句式 · 通用商业案例</p></div>
      <div class="avp-meta">avanger · A4 考前便携版</div>
    </div>
    <div class="avp-unit">
      <div class="avp-uh"><b>一、论证有效性分析 · 10 大高频漏洞拆错骨架</b><span>考场直套</span></div>
      ${fItems.map((f, i) => `<div class="avp-card">
        <b>${i + 1}. ${esc(f.name)}（${esc(f.category || '')}）</b>
        <p><b>信号词：</b>${(f.triggers || []).map(esc).join(' / ')}</p>
        <p><b>拆错：</b>${esc((f.skeletons && f.skeletons[0]) || '')}</p>
      </div>`).join('')}
    </div>
    <div class="avp-unit avp-break">
      <div class="avp-uh"><b>二、论说文 · 5 大功能段落万能句式</b><span>克制型模板</span></div>
      ${tGroups.map(g => `<div class="avp-card">
        <b>${esc(g.name)}</b>
        ${(g.items || []).slice(0, 3).map(it => `<p>• <b>${esc(it.scene)}：</b>${esc(it.pattern)}</p>`).join('')}
      </div>`).join('')}
    </div>
    <div class="avp-unit">
      <div class="avp-uh"><b>三、一材多用 · 12 个通用商业案例</b><span>正反对照</span></div>
      ${cItems.map(c => `<div class="avp-card">
        <b>[${esc(c.polarity)}] ${esc(c.name)} · ${esc(c.theme)}</b>
        <p>${esc(c.fact || '')}</p>
      </div>`).join('')}
    </div>`;
  }

  function renderKit(initTab) {
    const hasCram = !!(window.AV_WR_PLUS && (window.AV_WR_PLUS.cram || (window.AV_WR_PLUS.macro && window.AV_WR_PLUS.macro.predict2027)));
    let tab = ['cram', 'traps', 'cases', 'templates'].includes(initTab) ? initTab : (hasCram ? 'cram' : 'traps');
    let curTheme = 'all', curPol = 'all', curType = 'all';
    const openedTraps = new Set();
    const tGroups = (WB.templates && WB.templates.groups) || [];
    let curGid = tGroups[0] ? tGroups[0].id : '';

    mountFrame('写作素材与打印', '#/writing', function (box) {
      const paint = () => {
        let inner = '';
        if (tab === 'cram' && hasCram) {
          const cram = window.AV_WR_PLUS.cram || {};
          const preds = (window.AV_WR_PLUS.macro && window.AV_WR_PLUS.macro.predict2027) || [];
          inner = `<div class="wr-pack-list">
            ${preds.length ? `<section class="wr-mcard">
              <div class="wr-mh"><b>2027 高仿真预测实战卡（${preds.length} 道）</b><span class="mono">直接套 M1–M5</span></div>
              ${preds.map(p => `<article class="wr-pack-card" style="margin-top:8px">
                <div class="wr-pack-top"><span class="wr-kind ls">概率${esc(p.probability || '高')}</span><b>${esc(p.direction || '')}</b><span class="wp-meta">${esc((p.useModels || []).join('+'))}</span></div>
                <p class="wr-pack-fact">${esc(p.mockPrompt || '')}</p>
                <div class="wr-pack-para"><span>考场秒拆方案</span><p>${esc(p.quickPlan || '')}</p></div>
              </article>`).join('')}
            </section>` : ''}
            ${cram.lsCram && cram.lsCram.superCases ? `<section class="wr-mcard">
              <div class="wr-mh"><b>5 案通杀 M1–M5（告别死背 40 例）</b><span class="mono">一材多用</span></div>
              <div class="wr-4words">${cram.lsCram.superCases.map(c => `<div class="wr-4w">
                <div class="wr-tr-head"><b>${esc(c.name)}</b><span class="wp-meta">${esc((c.models || []).join('/'))}</span></div>
                ${(c.angles || []).map(a => `<span>• ${esc(a)}</span>`).join('')}
              </div>`).join('')}</div>
            </section>` : ''}
            ${cram.lzCram && cram.lzCram.flawPhrases ? `<section class="wr-mcard">
              <div class="wr-mh"><b>论效 F1–F6 卷面人话速抄</b><span class="mono">踩点满百字即停</span></div>
              <div class="wr-7list">${cram.lzCram.flawPhrases.map(f => `<div class="wr-7row">
                <span class="wr-7code">${esc(f.flawId)}</span>
                <div class="wr-7body"><b>${esc(f.brainCue)}</b><p class="wr-7how">${esc(f.paperPhrase)}</p></div>
              </div>`).join('')}</div>
            </section>` : ''}
          </div>`;
        } else if (tab === 'traps') {
          const items = (WB.traps && WB.traps.items) || [];
          const types = [...new Set(items.map(x => x.type).filter(Boolean))];
          const list = items.filter(x => curType === 'all' || x.type === curType);
          inner = `<div class="wr-flt">
            <button type="button" class="${curType === 'all' ? 'on' : ''}" data-tp="all">全部 (${items.length})</button>
            ${types.map(t => `<button type="button" class="${curType === t ? 'on' : ''}" data-tp="${esc(t)}">${esc(t)}</button>`).join('')}
          </div>
          <div class="wr-pack-list">
            ${list.map(it => {
              const isOpen = openedTraps.has(it.id);
              return `<article class="wr-pack-card">
                <div class="wr-pack-top"><span class="wr-kind ls">${esc(it.type)}</span><b>${esc(it.title)}</b><span class="wr-yr">${esc(it.src || '')}</span></div>
                <p class="wr-pack-fact">${esc(it.material || '')}</p>
                <button type="button" class="wr-trap-tog" data-open="${esc(it.id)}">${isOpen ? '收起立意与雷区' : '点击核对立意与偏题雷区'}</button>
                ${isOpen ? `<div class="wr-trap-ans">
                  <div class="wr-trap-good"><b>高分立意</b>${(it.goodTheses || []).map(g => `<p>${esc(g)}</p>`).join('')}</div>
                  <div class="wr-trap-bad"><b>偏题雷区</b>${(it.traps || []).map(tr => `<p><span>误读：${esc(tr.wrong)}</span><small>原因：${esc(tr.why)}</small></p>`).join('')}</div>
                </div>` : ''}
              </article>`;
            }).join('')}
          </div>`;
        } else if (tab === 'cases') {
          const data = WB.cases || { meta: {}, items: [] };
          const themes = (data.meta && data.meta.themes) || [];
          const items = data.items || [];
          const list = items.filter(x => (curTheme === 'all' || x.theme === curTheme || (x.tags || []).indexOf(curTheme) >= 0) && (curPol === 'all' || x.polarity === curPol));
          inner = `<div class="wr-flt">
            <button type="button" class="${curPol === 'all' ? 'on' : ''}" data-pol="all">全部 (${items.length})</button>
            <button type="button" class="${curPol === '正' ? 'on' : ''}" data-pol="正">正面</button>
            <button type="button" class="${curPol === '反' ? 'on' : ''}" data-pol="反">反面</button>
          </div>
          <div class="wr-flt">
            <button type="button" class="${curTheme === 'all' ? 'on' : ''}" data-th="all">全部母题</button>
            ${themes.map(t => `<button type="button" class="${curTheme === t ? 'on' : ''}" data-th="${esc(t)}">${esc(t)}</button>`).join('')}
          </div>
          <div class="wr-pack-list">
            ${list.map(c => `<article class="wr-pack-card">
              <div class="wr-pack-top"><span class="wr-pol ${c.polarity === '正' ? 'is-pos' : 'is-neg'}">${esc(c.polarity)}面</span><b>${esc(c.name)}</b><span class="wr-yr">${esc(c.year || '')}</span></div>
              <p class="wr-pack-fact">${esc(c.fact || '')}</p>
              <div class="wr-pack-para"><span>考场论证段</span><p>${esc(c.argPara || '')}</p></div>
            </article>`).join('')}
          </div>`;
        } else {
          const g = tGroups.find(x => x.id === curGid) || tGroups[0];
          inner = g ? `<div class="wr-flt">
            ${tGroups.map(x => `<button type="button" class="${x.id === g.id ? 'on' : ''}" data-gid="${esc(x.id)}">${esc(x.name.replace(/（.*）/, ''))}</button>`).join('')}
          </div>
          <div class="wr-pack-list">
            ${(g.items || []).map(it => `<article class="wr-pack-card">
              <div class="wr-pack-top"><b>${esc(it.scene || '')}</b></div>
              <div class="wr-tpl-pat">${esc(it.pattern || '').replace(/【([^】]+)】/g, '<em>【$1】</em>')}</div>
              <div class="wr-pack-para"><span>真题示范</span><p>${esc(it.example || '')}</p></div>
            </article>`).join('')}
          </div>` : '<div class="wr-empty">暂无模板数据</div>';
        }

        box.innerHTML = `<div class="wr-kit-bar">
          <div><b>写作素材与打印</b><span>审题防偏 · 商业案例 · 功能句式</span></div>
          <button type="button" class="wr-kit-print" id="wrKitPrint">打印 A4 速记单</button>
        </div>
        <div class="seg wr-seg">
          ${hasCram ? `<button type="button" class="${tab === 'cram' ? 'on' : ''}" data-kt="cram">考前急救包</button>` : ''}
          <button type="button" class="${tab === 'traps' ? 'on' : ''}" data-kt="traps">审题防偏 (20)</button>
          <button type="button" class="${tab === 'cases' ? 'on' : ''}" data-kt="cases">商业案例 (40)</button>
          <button type="button" class="${tab === 'templates' ? 'on' : ''}" data-kt="templates">功能句式 (32)</button>
        </div>
        ${inner}`;

        if (typeof syncSegThumbs === 'function') syncSegThumbs(box);
        const pb = box.querySelector('#wrKitPrint');
        if (pb) pb.onclick = () => { if (typeof window.avPrintHtml === 'function') window.avPrintHtml('管综写作-考前A4速记单', buildWritingCheatPrintHtml()); };
        box.querySelectorAll('[data-kt]').forEach(b => b.onclick = () => { tab = b.dataset.kt; paint(); });
        box.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { curType = b.dataset.tp; paint(); });
        box.querySelectorAll('[data-open]').forEach(b => b.onclick = () => {
          const id = b.dataset.open;
          if (openedTraps.has(id)) openedTraps.delete(id); else openedTraps.add(id);
          paint();
        });
        box.querySelectorAll('[data-pol]').forEach(b => b.onclick = () => { curPol = b.dataset.pol; paint(); });
        box.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { curTheme = b.dataset.th; paint(); });
        box.querySelectorAll('[data-gid]').forEach(b => b.onclick = () => { curGid = b.dataset.gid; paint(); });
      };
      paint();
    }, null, 0);
    document.title = '素材与打印 · 写作';
  }

  window.addEventListener('hashchange', function () {
    if ((location.hash || '').indexOf('#/writing') !== 0) { dropPg(); document.title = 'avanger'; }
  });
})();
