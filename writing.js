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

  /* ───────────── 路由入口（极简 4 主视图 + 全旧路由无缝兼容） ───────────── */
  window.renderWriting = function () {
    const rawHash = location.hash || '#/writing';
    const parts = rawHash.replace(/^#\/?/, '').split('/');
    dropPg();
    document.title = '写作 · avanger';
    const sub = parts[1] || '';
    if (sub === 'read' && BY[parts[2]]) return renderRead(BY[parts[2]]);
    if (sub === 'guide') return renderGuide(parts[2] === 'ls' ? 'ls' : 'lz');
    if (sub === 'method') return renderGuide(parts[2] === 'ls' ? 'ls' : 'lz');
    if (sub === 'doc') return renderGuide(parts[2] === 'guide-ls' ? 'ls' : 'lz');
    if (sub === 'kit') return renderKit(parts[2] || 'traps');
    if (sub === 'traps') return renderKit('traps');
    if (sub === 'cases') return renderKit('cases');
    if (sub === 'templates') return renderKit('templates');
    if (sub === 'compare' || sub === 'fallacy') return renderGuide('lz');
    return renderHub();
  };

  /* ───────────── 1. 写作主中心 (#/writing · 零冗余晶片墙) ───────────── */
  function renderHub() {
    const part = (wr.homePart === 'ls' || wr.filter === 'ls') ? 'ls' : 'lz';
    const realGz = ITEMS.filter(x => x.part === part && x.kind === '管综');
    const realJz = ITEMS.filter(x => x.part === part && x.kind === '经综');
    const mocks = ITEMS.filter(x => x.part === part && x.kind === '模拟');
    const doneN = ITEMS.filter(x => x.part === part && wr.read[x.id]).length;
    const totN = ITEMS.filter(x => x.part === part).length;
    const cues = part === 'lz'
      ? [['is-blue', '26 分钟'], ['is-amber', '画「前 → 后」箭头'], ['is-green', '挑最稳 4 处 × 100 字']]
      : [['is-blue', '35 分钟'], ['is-amber', '3 分钟定「谁 + 做什么 + 得什么」'], ['is-green', '标题 + 3 分论点 + 真案例']];

    const wall = (title, list, isWide) => {
      if (!list.length) return '';
      return `<div class="wr-sec"><span>${esc(title)}</span><small class="mono">${list.length} 篇</small></div>
      <div class="wr-ygrid${isWide ? ' is-wide' : ''}">
        ${list.map(it => {
          const done = !!wr.read[it.id];
          const isLast = wr.last === it.id;
          const shortLbl = it.kind === '模拟' ? '模拟' + '一二三'[it.n - 1]
            : it.kind === '经综' ? '经综 ' + it.y : String(it.y);
          return `<a class="wr-ycell${done ? ' is-full' : ''}${isLast ? ' is-active' : ''}" href="#/writing/read/${it.id}" title="${esc(titleOf(it))}">
            ${isLast ? '<i class="tp-live-dot" aria-hidden="true"></i>' : ''}
            <span class="wr-ynum">${esc(shortLbl)}</span>
            ${done ? '<span class="tp-pbar"><i style="width:100%"></i></span>' : ''}
          </a>`;
        }).join('')}
      </div>`;
    };

    $app.innerHTML = `<div class="wr-shell">
      <div class="wr-top">
        <a href="#/" class="wr-home-back">‹ 首页</a>
        <h1>写作纸笔实战</h1>
        <span class="mono wr-done-cnt">${doneN}/${totN}</span>
      </div>

      <div class="tp-toolbar wr-tbar">
        <div class="seg sm2 tp-sw">
          <button type="button" class="${part === 'lz' ? 'on' : ''}" data-wf="lz">论证有效</button>
          <button type="button" class="${part === 'ls' ? 'on' : ''}" data-wf="ls">论说文</button>
        </div>
        <div class="tp-qlinks">
          <a class="tp-qpill" href="#/writing/guide/${part}">方法速览</a>
          <a class="tp-qpill has" href="#/writing/kit">素材·打印</a>
        </div>
      </div>

      <div class="wr-cue-pills">${cues.map(([cls, txt]) => `<span class="wr-cue-pill ${cls}">${txt}</span>`).join('')}</div>

      ${wall(part === 'lz' ? '管综论证 · 历年真题' : '管综论说文 · 历年真题', realGz, false)}
      ${wall('经济类联考真题', realJz, true)}
      ${wall('考前模拟题', mocks, true)}

      <p class="ai-note">点击任意年份进入纸笔实战 · 解析与原文双向定位</p>
    </div>`;

    if (typeof syncSegThumbs === 'function') syncSegThumbs($app);
    $app.querySelectorAll('[data-wf]').forEach(b => b.onclick = () => {
      wr.filter = b.dataset.wf; wr.homePart = b.dataset.wf; save(); renderHub();
    });
    window.scrollTo(0, 0);
  }

  /* ───────────── 通用阅读/实战壳层 ───────────── */
  function mountFrame(barTitle, backHash, build, footHtml, timerSecs) {
    $app.innerHTML = '';
    const shell = el('div', 'wr-read-shell');
    const bar = el('div', 'wr-bar');
    const back = el('button', 'wr-bback', '‹ 写作');
    back.onclick = () => go(backHash || '#/writing');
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

  function highlightMaterialPara(rawPara, pIdx, coreFlaws) {
    const matches = [];
    coreFlaws.forEach(f => {
      if (f.paraIdx !== pIdx || !f.quote) return;
      const pos = rawPara.indexOf(f.quote);
      if (pos >= 0) matches.push({ start: pos, end: pos + f.quote.length, idx: f.idx });
    });
    if (!matches.length) return esc(rawPara);
    matches.sort((a, b) => a.start - b.start);
    let out = '', cur = 0;
    matches.forEach(m => {
      if (m.start < cur) return; // 跳过重叠
      out += esc(rawPara.slice(cur, m.start));
      out += `<mark class="wr-hl-span" id="wrQuote${m.idx}" data-jump-flaw="${m.idx}"><i class="wr-badge-num">${CIRC[m.idx] || m.idx}</i>${esc(rawPara.slice(m.start, m.end))}</mark>`;
      cur = m.end;
    });
    out += esc(rawPara.slice(cur));
    return out;
  }

  function buildPaperPracticePrintHtml(it, isLz) {
    const mats = (it.material || []).map((p, i) => `<p><b>¶${i + 1}</b> ${esc(p)}</p>`).join('');
    if (isLz) {
      return `<div class="avp-head">
        <div><h1>${esc(label(it))} · 论证有效性分析（纸笔练习单）</h1><p>${esc(titleOf(it))} · 建议 26 分钟</p></div>
        <div class="avp-meta">avanger · A4 纸笔版</div>
      </div>
      <div class="avp-unit"><div class="avp-uh"><b>真题材料</b><span>边读边画「前 → 后」箭头</span></div><div class="avp-pass">${mats}</div></div>
      <div class="avp-unit"><div class="avp-uh"><b>纸面找错提纲（挑最稳 4 处）</b><span>段号 + 跳步 + 破点</span></div>
        ${[1, 2, 3, 4].map(n => `<div class="avp-card"><b>漏洞 ${CIRC[n]}（¶___）：「____________」 ↛ 「____________」</b><div class="avp-lines"><i></i><i></i></div></div>`).join('')}
      </div>`;
    }
    return `<div class="avp-head">
      <div><h1>${esc(label(it))} · 论说文（纸笔审题单）</h1><p>${esc(titleOf(it))} · 建议 35 分钟</p></div>
      <div class="avp-meta">avanger · A4 纸笔版</div>
    </div>
    <div class="avp-unit"><div class="avp-uh"><b>真题材料</b><span>3 分钟定「谁 + 做什么 + 得什么」</span></div><div class="avp-pass">${mats}</div></div>
    <div class="avp-unit"><div class="avp-uh"><b>审题定盘与五段骨架</b><span>先列提纲再下笔</span></div>
      <div class="avp-card"><b>标题：</b><div class="avp-lines"><i></i></div><b>中心论点（一句话）：</b><div class="avp-lines"><i></i></div></div>
      <div class="avp-card"><b>分论① / 分论② / 分论③（含让步或对策）+ 案例：</b><div class="avp-lines"><i></i><i></i><i></i><i></i><i></i></div></div>
    </div>`;
  }

  function renderRead(it) {
    const tr = track(it), idx = tr.indexOf(it);
    wr.last = it.id; save();
    const isLz = it.part === 'lz';
    const st = STRUCT[it.id] || null;
    const foot = el('div', 'wr-foot');
    const pv = el('button', '', '‹ 上一篇'), nx = el('button', '', '下一篇 ›');
    pv.disabled = idx <= 0; nx.disabled = idx >= tr.length - 1;
    pv.onclick = () => { revealedId = null; go('#/writing/read/' + tr[idx - 1].id); };
    nx.onclick = () => { revealedId = null; go('#/writing/read/' + tr[idx + 1].id); };
    foot.append(pv, el('span', 'n', (idx + 1) + ' / ' + tr.length), nx);

    mountFrame(label(it) + ' · ' + PART_S[it.part], '#/writing', function (body) {
      const markedSet = new Set(wr.marks[it.id] || []);
      let isOpen = true; // 默认直接展示定位与拆解，方便纸笔校对答案

      const coreFlaws = isLz && st ? (st.flaws || []).filter(f => f.core) : [];
      const extraFlaws = isLz && st ? (st.flaws || []).filter(f => !f.core) : [];

      function paintMaterial() {
        const matEl = body.querySelector('#wrMat');
        if (!matEl) return;
        matEl.innerHTML = (it.material || []).map((p, i) => {
          const inner = (isLz && isOpen && coreFlaws.length)
            ? highlightMaterialPara(p, i, coreFlaws)
            : (!isLz ? emphInline(p) : esc(p));
          return `<p class="wr-mp${markedSet.has(i) ? ' is-mark' : ''}" data-pi="${i}"><em>¶${i + 1}</em><span>${inner}</span></p>`;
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
        <div class="wr-sec">
          <span>真题材料${isLz && isOpen ? ' · <em class="wr-hl-legend">琥珀标注 = 必写 4 处</em>' : ''}</span>
          <button type="button" class="wr-tog-btn" id="wrToggleShow">隐藏答案</button>
        </div>
        <div class="wr-mat" id="wrMat"></div>
        <div id="wrAns"></div>`;

      const togBtn = body.querySelector('#wrToggleShow');
      const ansBox = body.querySelector('#wrAns');

      function renderEndActions() {
        const done = !!wr.read[it.id];
        return `<div class="wr-end">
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
          const flawCard = (f, isExtra) => `<article class="wr-flaw-card${isExtra ? ' is-extra' : ''}" id="wrFlaw${f.idx}">
            <div class="wr-flaw-top">
              <span class="wr-flaw-no">${CIRC[f.idx] || f.idx}</span>
              <span class="wr-type-pill">${esc(f.type)}</span>
              ${!isExtra ? `<button type="button" class="wr-loc-btn" data-loc-q="${f.idx}">定位原文 ¶${f.paraIdx + 1} ↑</button>` : `<span class="wr-yr">¶${f.paraIdx + 1}</span>`}
            </div>
            <div class="wr-jump">${renderJumpHtml(f.jump)}</div>
            <div class="wr-why-box">
              <span class="wr-why-lbl">破点</span>
              <div class="wr-why-body">${renderReadableWhy(f.why)}</div>
            </div>
            ${(f.samplePara || f.skeleton) ? `<details class="wr-mini-fold">
              <summary>考场 100 字示范段与句式</summary>
              <div class="wr-mini-in">
                ${f.samplePara ? `<p class="wr-sample-p"><b>得分示范：</b>${emphInline(f.samplePara)}</p>` : ''}
                ${f.skeleton ? `<p class="wr-skel-p"><b>句式骨架：</b>${emphInline(f.skeleton)}</p>` : ''}
              </div>
            </details>` : ''}
          </article>`;

          const flawsToShow = coreFlaws.length ? coreFlaws : (it.points || []).slice(0, 4).map((pt, i) => ({
            idx: i + 1, type: pt[0], paraIdx: 0, jump: pt[0], why: pt[1], samplePara: '', skeleton: ''
          }));

          ansBox.innerHTML = `<div class="wr-sec"><span>考场必写 4 处（按原文顺序）</span><small>点「定位原文」双向跳转</small></div>
          <div class="wr-flaw-list">${flawsToShow.map(f => flawCard(f, false)).join('')}</div>
          ${extraFlaws.length ? `<details class="wr-fold">
            <summary><b>备选补充漏洞（+${extraFlaws.length} 处）</b><span>考场只写 4 处，其余仅供拓展</span></summary>
            <div class="wr-comp-in wr-flaw-list">${extraFlaws.map(f => flawCard(f, true)).join('')}</div>
          </details>` : ''}
          ${renderEssayFold(it.essay, true)}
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
          const redlines = (st && st.redlines) || [];
          const outline = (st && st.outline) || [];
          const cases = ((st && st.caseIds) || []).map(cid => CASE_BY[cid]).filter(Boolean);

          ansBox.innerHTML = `<section class="wr-thesis-card">
            <div class="wr-bch"><b>① 一句话定盘</b><span class="wr-scope-pill">${esc(scope)}</span></div>
            <p class="wr-thesis-txt">${emphInline(thesis)}</p>
            ${redlines.length ? `<div class="wr-redlines">
              <div class="wr-rl-head">防偏红线</div>
              ${redlines.map(renderRedlineItem).join('')}
            </div>` : ''}
          </section>

          <div class="wr-sec"><span>② 五段骨架提纲</span><small>对照纸面提纲核对层次</small></div>
          <div class="wr-timeline">
            ${outline.map(step => `<div class="wr-tl-row">
              <span class="wr-tl-role ${roleToneCls(step.role)}">${esc(step.role)}</span>
              <div class="wr-tl-body">
                <b>${emphInline(step.point)}</b>
                ${step.how ? `<div class="wr-tl-how">${renderReadableWhy(step.how)}</div>` : ''}
              </div>
            </div>`).join('')}
          </div>

          ${cases.length ? `<div class="wr-sec"><span>③ 本题精选案例（1 正 1 反）</span><small>点开看 80 字考场论证段</small></div>
          <div class="wr-case-minis">
            ${cases.map(c => `<details class="wr-case-mini ${c.polarity === '正' ? 'is-pos' : 'is-neg'}">
              <summary>
                <span class="wr-pol ${c.polarity === '正' ? 'is-pos' : 'is-neg'}">${esc(c.polarity)}面</span>
                <b>${esc(c.name)}</b>
                <span class="wr-cm-fact">${esc(c.fact || '')}</span>
              </summary>
              <div class="wr-cm-body"><p>${emphInline(c.argPara || '')}</p></div>
            </details>`).join('')}
          </div>` : ''}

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

      renderAnswers();
    }, foot, isLz ? 26 * 60 : 35 * 60);
    document.title = '写作 · ' + titleOf(it);
  }

  /* ───────────── 3. 写作方法速览 (#/writing/guide) ───────────── */
  function buildGuidePrintHtml() {
    const lz = M.lz || {}, ls = M.ls || {};
    return `<div class="avp-head">
      <div><h1>管综写作 · 方法速览 1 页纸</h1><p>论效 3 步找错 + 5 类漏洞 + 1+6 骨架 · 论说 3 步审题 + 4 词联想法</p></div>
      <div class="avp-meta">avanger · A4 考前速记</div>
    </div>
    <div class="avp-unit"><div class="avp-uh"><b>一、论证有效性分析（26 分钟 · 600 字）</b><span>找准 4 处比背名词重要</span></div>
      <div class="avp-card"><b>找错三步</b>${((lz.steps && lz.steps.items) || []).map(([k, v]) => `<p>• <b>${esc(k)}：</b>${esc(v)}</p>`).join('')}</div>
      <div class="avp-card"><b>五大漏洞排查序</b>${(lz.fiveTypes || []).map(t => `<p>• <b>${esc(t.name)}：</b>${esc(t.how)}</p>`).join('')}</div>
      <div class="avp-card"><b>开头/结尾直套</b><p>开头：${esc((lz.structure && lz.structure.openings && lz.structure.openings[0]) || '')}</p><p>结尾：${esc((lz.structure && lz.structure.closings && lz.structure.closings[1]) || '')}</p></div>
    </div>
    <div class="avp-unit"><div class="avp-uh"><b>二、论说文（35 分钟 · 700 字）</b><span>不跑题即保底</span></div>
      <div class="avp-card"><b>万能审题三步：措施/品质 + 有助于 + 目的</b>${(ls.shentiSteps || []).map(s => `<p>• <b>${esc(s.step)}：</b>${esc(s.desc)}</p>`).join('')}</div>
      <div class="avp-card"><b>无话可写救急（不要困哟）</b>${((ls.assoc && ls.assoc.fourWords) || []).map(([k, v, ex]) => `<p>• <b>${esc(k)}（${esc(v)}）：</b>${esc(ex)}</p>`).join('')}</div>
    </div>`;
  }

  function renderGuide(initTab) {
    let tab = initTab === 'ls' ? 'ls' : 'lz';
    mountFrame('写作方法速览', '#/writing', function (box) {
      const paint = () => {
        const lz = M.lz || {}, ls = M.ls || {};
        const st = lz.structure || {};
        const inner = tab === 'lz'
          ? `<section class="wr-mcard">
              <div class="wr-mh"><b>① 找错三步（26 分钟）</b><span class="mono">先定论点，再画箭头</span></div>
              <div class="wr-msteps">${((lz.steps && lz.steps.items) || []).map(([k, v]) => `<div class="wr-mstep"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>② 五大漏洞排查序</b><span class="mono">考场不必写术语名</span></div>
              <div class="wr-msteps">${(lz.fiveTypes || []).map(t => `<div class="wr-mstep"><b>${t.no}. ${esc(t.name)}</b><span>${esc(t.how)}</span></div>`).join('')}</div>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>③ 1+6 骨架与首尾直套</b><span class="mono">600–660 字</span></div>
              <div class="wr-msteps">
                <div class="wr-mstep"><b>标题公式</b><span>${esc((st.title && st.title.formula) || '')}</span></div>
                <div class="wr-mstep"><b>开头直套</b><span>${esc((st.openings && st.openings[0]) || '')}</span></div>
                <div class="wr-mstep"><b>结尾直套</b><span>${esc((st.closings && st.closings[1]) || '')}</span></div>
              </div>
            </section>`
          : `<section class="wr-mcard">
              <div class="wr-mh"><b>① 3 步不跑题公式</b><span class="mono">措施/品质 + 有助于 + 目的</span></div>
              <div class="wr-msteps">${(ls.shentiSteps || []).map(s => `<div class="wr-mstep"><b>${esc(s.step)}</b><span>${esc(s.desc)}</span></div>`).join('')}</div>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>② 四大命题类型速判</b></div>
              <div class="wr-msteps">${(ls.topicTypes || []).map(t => `<div class="wr-mstep"><b>${esc(t.name)}</b><span>${esc(t.rule)}</span></div>`).join('')}</div>
            </section>
            <section class="wr-mcard">
              <div class="wr-mh"><b>③ 没话写救急法：不要困哟</b><span class="mono">先事实，后好处</span></div>
              <div class="wr-4words">${((ls.assoc && ls.assoc.fourWords) || []).map(([k, v, ex]) => `<div class="wr-4w"><b>${esc(k)}</b><span>${esc(v)}</span><small>${esc(ex)}</small></div>`).join('')}</div>
            </section>`;

        box.innerHTML = `<div class="wr-kit-bar">
          <div><b>写作方法速览</b><span>精简考场核心动作，直接照步骤执行</span></div>
          <button type="button" class="go wr-kit-print" id="wrGuidePrint">打印 A4 1页纸</button>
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
    }, '<a class="wr-foot-lnk" href="#/writing">去刷历年真题 →</a>', 0);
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
    let tab = ['traps', 'cases', 'templates'].includes(initTab) ? initTab : 'traps';
    let curTheme = 'all', curPol = 'all', curType = 'all';
    const openedTraps = new Set();
    const tGroups = (WB.templates && WB.templates.groups) || [];
    let curGid = tGroups[0] ? tGroups[0].id : '';

    mountFrame('写作素材与打印', '#/writing', function (box) {
      const paint = () => {
        let inner = '';
        if (tab === 'traps') {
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
          <button type="button" class="go wr-kit-print" id="wrKitPrint">打印 A4 速记单</button>
        </div>
        <div class="seg wr-seg">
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
    }, '<a class="wr-foot-lnk" href="#/writing">回真题年份墙 →</a>', 0);
    document.title = '素材与打印 · 写作';
  }

  window.addEventListener('hashchange', function () {
    if ((location.hash || '').indexOf('#/writing') !== 0) { dropPg(); document.title = 'avanger'; }
  });
})();
