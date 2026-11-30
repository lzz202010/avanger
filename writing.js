/* avanger · 管综写作原生实战引擎 (路由 #/writing…)
   完全复用 writing-data.js (window.WR) 与主站三套主题系统。
   状态持久化于 localStorage['gzb.wr.v1']，100% 兼容旧存档与备份恢复。 */
(function () {
  'use strict';
  const KEY = 'gzb.wr.v1';
  const wr = Object.assign(
    { read: {}, notes: {}, picks: {}, marks: {}, hits: {}, drafts: {}, fs: 1, tab: 'list', filter: 'all', last: null },
    load(KEY, {})
  );
  wr.read = wr.read || {};
  wr.notes = wr.notes || {};
  wr.picks = wr.picks || {};
  wr.marks = wr.marks || {};
  wr.hits = wr.hits || {};
  wr.drafts = wr.drafts || {};
  const save = () => store(KEY, wr);

  const ITEMS = (window.WR && WR.items) || [];
  const BY = {};
  ITEMS.forEach(it => { BY[it.id] = it; });

  const PART = { lz: '论证有效性分析', ls: '论说文' };
  const PART_S = { lz: '论证', ls: '论说' };
  const FALLACIES = ((window.WR && WR.stats && WR.stats.types) || []).map(x => x[0]);
  const FALLACY_MAP = Object.fromEntries(((window.WR && WR.stats && WR.stats.types) || []));
  const DOCS = {
    'guide-lz': ['论证有效性分析 · 怎么写', () => WR.guide.lz],
    'guide-ls': ['论说文 · 怎么写', () => WR.guide.ls],
    pattern: ['近六年规律与预测', () => WR.overview],
    cheat: ['考前一页纸', () => WR.cheat]
  };

  let scrollFn = null, wrTick = null, revealedId = null;

  const label = it => it.kind === '模拟' ? '模拟' + '一二三'[it.n - 1] : it.y + ' ' + it.kind;
  const titleOf = it => it.title || PART[it.part];
  const track = it => ITEMS.filter(x => x.part === it.part && (x.kind === '模拟') === (it.kind === '模拟'));
  const go = h => { location.hash = h; };
  const normChip = s => String(s || '').replace(/[（(][^）)]*[）)]/g, '').trim();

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

  function wrStats() {
    const doneAll = ITEMS.filter(x => wr.read[x.id]).length;
    const lzItems = ITEMS.filter(x => x.part === 'lz');
    const lsItems = ITEMS.filter(x => x.part === 'ls');
    const lsDone = lsItems.filter(x => wr.read[x.id]).length;
    const hitVals = lzItems.map(x => wr.hits[x.id]).filter(v => typeof v === 'number');
    const avgHit = hitVals.length ? Math.round(hitVals.reduce((a, b) => a + b, 0) / hitVals.length) : null;
    return { doneAll, total: ITEMS.length, lsDone, lsTotal: lsItems.length, avgHit, lzTested: hitVals.length };
  }

  window.renderWriting = function () {
    const rawHash = location.hash || '#/writing';
    const parts = rawHash.replace(/^#\/?/, '').split('/'); // ['writing', sub, id]
    dropPg();
    document.title = '写作 · avanger';
    if (parts[1] === 'read' && BY[parts[2]]) return renderRead(BY[parts[2]]);
    if (parts[1] === 'doc' && DOCS[parts[2]]) return renderDoc(parts[2]);
    if (parts[1] === 'fallacy' && parts[2]) return renderFallacyDrill(decodeURIComponent(parts[2]));
    return renderHub();
  };

  /* ───────────── 写作驾驶舱 (#/writing) ───────────── */
  function renderHub() {
    const st = wrStats();
    const tab = ['list', 'fallacy', 'docs'].includes(wr.tab) ? wr.tab : 'list';
    const flt = ['all', 'lz', 'ls', 'todo'].includes(wr.filter) ? wr.filter : 'all';
    const lastIt = wr.last && BY[wr.last] ? BY[wr.last] : null;

    let bodyHtml = '';
    if (tab === 'list') {
      const list = ITEMS.filter(it => {
        if (flt === 'lz') return it.part === 'lz';
        if (flt === 'ls') return it.part === 'ls';
        if (flt === 'todo') return !wr.read[it.id];
        return true;
      });
      const lzN = ITEMS.filter(x => x.part === 'lz').length;
      const lsN = ITEMS.filter(x => x.part === 'ls').length;
      const todoN = ITEMS.filter(x => !wr.read[x.id]).length;
      bodyHtml = `<div class="wr-flt">
        <button type="button" class="${flt === 'all' ? 'on' : ''}" data-wf="all">全部 (${ITEMS.length})</button>
        <button type="button" class="${flt === 'lz' ? 'on' : ''}" data-wf="lz">论证 (${lzN})</button>
        <button type="button" class="${flt === 'ls' ? 'on' : ''}" data-wf="ls">论说文 (${lsN})</button>
        <button type="button" class="${flt === 'todo' ? 'on' : ''}" data-wf="todo">未练 (${todoN})</button>
      </div>
      <div class="wr-list">
        ${list.length ? list.map(it => {
          const done = !!wr.read[it.id];
          const hit = typeof wr.hits[it.id] === 'number' ? wr.hits[it.id] : null;
          const badge = hit != null ? `命中 ${hit}%` : done ? '已练' : '未练';
          const bCls = hit != null ? (hit >= 75 ? 'ok' : 'warn') : done ? 'ok' : '';
          const meta = it.part === 'lz'
            ? `${(it.points || []).length} 个核心漏洞 · 26 分钟`
            : `${it.rel ? it.rel + ' · ' : ''}审题四步 · 35 分钟`;
          return `<a class="wr-item${done ? ' is-done' : ''}" href="#/writing/read/${it.id}">
            <span class="wr-kind ${it.part}">${PART_S[it.part]}</span>
            <div class="wr-imain">
              <div class="wr-itop"><b>${esc(titleOf(it))}</b><span class="wr-yr">${esc(label(it))}</span></div>
              <div class="wr-isub">${esc(meta)}</div>
            </div>
            <span class="wr-st ${bCls}">${badge}</span>
          </a>`;
        }).join('') : '<div class="wr-empty">当前筛选下没有题目，全部已练完。</div>'}
      </div>`;
    } else if (tab === 'fallacy') {
      const maxC = Math.max(1, ...Object.values(FALLACY_MAP));
      bodyHtml = `<div class="wr-fintro">基于 2021–2026 管综/经综真题统计，点任意谬误直接把所有考过该类型的真题片段抽出来专项连刷。</div>
      <div class="wr-flist">
        ${FALLACIES.map((name, i) => {
          const cnt = FALLACY_MAP[name] || 0;
          const pct = Math.round(cnt / maxC * 100);
          return `<a class="wr-frow" href="#/writing/fallacy/${encodeURIComponent(name)}">
            <span class="wr-fno">${String(i + 1).padStart(2, '0')}</span>
            <div class="wr-fmain">
              <div class="wr-ftop"><b>${esc(name)}</b><span class="mono">真题考过 ${cnt} 次</span></div>
              <div class="wr-fbar"><i style="width:${pct}%"></i></div>
            </div>
            <span class="wr-fgo">专项刷 →</span>
          </a>`;
        }).join('')}
      </div>`;
    } else {
      const docCards = [
        ['guide-lz', '论证有效性分析 · 怎么写', '26 分钟时间分配 · 找错三步 · 高分析错句式与一篇精批'],
        ['guide-ls', '论说文 · 怎么写', '审题四步法 · 说理段落骨架 · 考场高分模板'],
        ['pattern', '近六年命题规律与押题风向', '12 套真题漏洞分布与论说文高频立意落点'],
        ['cheat', '考前一页纸', '考场前 5 分钟速扫：谬误句式 + 审题公式']
      ];
      bodyHtml = `<div class="wr-dgrid">
        ${docCards.map(([id, t, sub]) => `<a class="wr-dcard" href="#/writing/doc/${id}">
          <b>${esc(t)}</b><span>${esc(sub)}</span>
        </a>`).join('')}
      </div>`;
    }

    $app.innerHTML = `<div class="wr-shell">
      <div class="wr-top">
        <a href="#/" class="wr-home-back">‹ 首页</a>
        <h1>管综写作实战</h1>
        <a href="#/extreme/wr" class="wr-ex-lnk">4h 速通</a>
      </div>

      <section class="wr-stats">
        <div><b>${st.doneAll}<em>/${st.total}</em></b><span>已精练篇数</span></div>
        <div><b>${st.avgHit != null ? st.avgHit + '%' : '—'}</b><span>论证漏洞命中率</span></div>
        <div><b>${st.lsDone}<em>/${st.lsTotal}</em></b><span>论说文审题</span></div>
      </section>

      ${lastIt ? `<a class="wr-resume" href="#/writing/read/${lastIt.id}">
        <div class="wr-rmain">
          <small>继续上次实战 · ${esc(label(lastIt))} · ${PART_S[lastIt.part]}</small>
          <b>${esc(titleOf(lastIt))}</b>
        </div>
        <span class="wr-rbtn">继续</span>
      </a>` : ''}

      <div class="seg wr-seg">
        <button type="button" class="${tab === 'list' ? 'on' : ''}" data-wt="list">真题实战</button>
        <button type="button" class="${tab === 'fallacy' ? 'on' : ''}" data-wt="fallacy">漏洞狙击</button>
        <button type="button" class="${tab === 'docs' ? 'on' : ''}" data-wt="docs">方法速查</button>
      </div>

      ${bodyHtml}
      <p class="ai-note">部分解析与范文含 AI 辅助整理，请谨慎核对</p>
    </div>`;

    $app.querySelectorAll('[data-wt]').forEach(b => b.onclick = () => {
      wr.tab = b.dataset.wt; save(); renderHub();
    });
    $app.querySelectorAll('[data-wf]').forEach(b => b.onclick = () => {
      wr.filter = b.dataset.wf; save(); renderHub();
    });
    window.scrollTo(0, 0);
  }

  /* ───────────── 阅读/实战壳层 ───────────── */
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
        if (left === 0) { left = timerSecs; on = true; }
        else on = !on;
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
      tb.ondblclick = () => {
        clearInterval(wrTick); wrTick = null; on = false; left = timerSecs; drawT();
      };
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
    if (footHtml) shell.append(footHtml);
    $app.append(shell);
    window.scrollTo(0, 0);

    scrollFn = function () {
      const h = document.documentElement.scrollHeight - innerHeight;
      setPg(h > 0 ? Math.min(100, window.scrollY / h * 100) : 0);
    };
    window.addEventListener('scroll', scrollFn, { passive: true });
    scrollFn();
  }

  /* ───────────── 指南与考前一页纸 (#/writing/doc/...) ───────────── */
  function renderDoc(name) {
    const d = DOCS[name];
    mountFrame(d[0], '#/writing', function (body) {
      body.classList.add('wr-doc');
      body.innerHTML = `<div class="wr-eye">${name === 'cheat' ? '考前速查' : '写作方法'}</div>
        <h1>${esc(d[0])}</h1>
        <div class="wr-doc-body">${d[1]()}</div>
        <p class="ai-note">部分方法与整理含 AI 辅助，请结合真题实践核对</p>`;
      body.querySelectorAll('.wr-doc-body h1').forEach(h => h.remove());
    });
  }

  /* ───────────── 高频谬误专项狙击 (#/writing/fallacy/<name>) ───────────── */
  function renderFallacyDrill(targetName) {
    const targetNorm = normChip(targetName);
    const hits = [];
    ITEMS.filter(x => x.part === 'lz').forEach(it => {
      (it.points || []).forEach(pt => {
        const pn = normChip(pt[0]);
        if (pn === targetNorm || pn.includes(targetNorm) || targetNorm.includes(pn)) {
          hits.push({ it, label: pt[0], text: pt[1] });
        }
      });
    });

    mountFrame('谬误狙击 · ' + targetName, '#/writing', function (body) {
      body.innerHTML = `<div class="wr-eye">高频谬误专项狙击</div>
        <h1>${esc(targetName)}</h1>
        <p class="wr-lead">共抽取历年真题/模拟中 <b>${hits.length}</b> 处「${esc(targetName)}」实例。先读材料自己定位该漏洞，再点开对照标准析错话术。</p>
        <div class="wr-fdlist">
          ${hits.map((h, idx) => `<section class="wr-fdcard" data-fd="${idx}">
            <div class="wr-fdhead">
              <b>#${idx + 1} · ${esc(label(h.it))} · ${esc(titleOf(h.it))}</b>
              <a href="#/writing/read/${h.it.id}">整篇练习 →</a>
            </div>
            <div class="wr-fdmat">${(h.it.material || []).map(p => `<p>${esc(p)}</p>`).join('')}</div>
            <button type="button" class="wr-fdrev" data-rev="${idx}">显示「${esc(h.label)}」析错要点</button>
            <div class="wr-fdans" id="fdAns${idx}" hidden>
              <b>${esc(h.label)}</b>
              <p>${esc(h.text)}</p>
            </div>
          </section>`).join('')}
        </div>
        <p class="ai-note">部分析错整理含 AI 辅助，请谨慎核对</p>`;

      body.querySelectorAll('[data-rev]').forEach(btn => btn.onclick = () => {
        const ans = body.querySelector('#fdAns' + btn.dataset.rev);
        if (!ans) return;
        const open = ans.hidden;
        ans.hidden = !open;
        btn.textContent = open ? '收起析错要点' : '显示析错要点';
      });
    });
  }

  /* ───────────── 真题交互实战台 (#/writing/read/<id>) ───────────── */
  function labelledHtml(ps) {
    return (ps || []).map(p => {
      if (/^\d\.\S{2,10}$/.test(p)) return '<h5>' + esc(p) + '</h5>';
      const m = p.match(/^([^：:，。]{2,14})[：:]([\s\S]*)$/);
      return m ? '<p><b>' + esc(m[1]) + '：</b>' + esc(m[2]) + '</p>' : '<p>' + esc(p) + '</p>';
    }).join('');
  }
  function essayBlock(es) {
    if (!es) return '';
    return `<details class="wr-fold">
      <summary><b>参考范文：${esc(es.title || '范文')}</b><span>${es.count ? es.count + ' 字 · ' : ''}点此展开</span></summary>
      <div class="wr-essay">
        <h3>${esc(es.title || '')}</h3>
        ${(es.paras || []).map(p => `<p>${esc(p)}</p>`).join('')}
      </div>
    </details>`;
  }

  function renderRead(it) {
    const tr = track(it), idx = tr.indexOf(it);
    wr.last = it.id; save();
    const isLz = it.part === 'lz';
    const foot = el('div', 'wr-foot');
    const pv = el('button', '', '‹ 上一篇'), nx = el('button', '', '下一篇 ›');
    pv.disabled = idx <= 0; nx.disabled = idx >= tr.length - 1;
    pv.onclick = () => { revealedId = null; go('#/writing/read/' + tr[idx - 1].id); };
    nx.onclick = () => { revealedId = null; go('#/writing/read/' + tr[idx + 1].id); };
    foot.append(pv, el('span', 'n', (idx + 1) + ' / ' + tr.length), nx);

    mountFrame(label(it) + ' · ' + PART_S[it.part], '#/writing', function (body) {
      const markedSet = new Set(wr.marks[it.id] || []);
      const pickedSet = new Set(wr.picks[it.id] || []);
      const isOpen = revealedId === it.id;

      body.innerHTML = `<div class="wr-eye">${esc(label(it) + ' · ' + PART[it.part])}</div>
        <h1>${esc(titleOf(it))}</h1>
        <div class="wr-sec"><span>真题材料</span><small>${isLz ? '点击段落可标记疑似漏洞段' : '仔细提取核心概念与隐含矛盾'}</small></div>
        <div class="wr-mat" id="wrMat">
          ${(it.material || []).map((p, i) => `<p class="wr-mp${markedSet.has(i) ? ' is-mark' : ''}" data-pi="${i}"><em>¶${i + 1}</em>${esc(p)}</p>`).join('')}
        </div>
        <div id="wrWork"></div>
        <div id="wrAns"></div>
        <p class="ai-note">部分解析与范文含 AI 辅助整理，请谨慎核对</p>`;

      if (isLz) {
        body.querySelectorAll('.wr-mp').forEach(pEl => pEl.onclick = () => {
          const pi = +pEl.dataset.pi;
          if (markedSet.has(pi)) markedSet.delete(pi); else markedSet.add(pi);
          pEl.classList.toggle('is-mark', markedSet.has(pi));
          wr.marks[it.id] = [...markedSet];
          save();
        });
      }

      const workBox = body.querySelector('#wrWork');
      const ansBox = body.querySelector('#wrAns');

      function renderAnswers() {
        if (isLz) {
          const ansNorms = (it.chips || []).map(c => ({ raw: c, norm: normChip(c) }));
          const userList = [...pickedSet];
          const hitChips = ansNorms.filter(a => userList.some(u => normChip(u) === a.norm));
          const missChips = ansNorms.filter(a => !userList.some(u => normChip(u) === a.norm));
          const extraChips = userList.filter(u => !ansNorms.some(a => a.norm === normChip(u)));
          const scorePct = ansNorms.length ? Math.round(hitChips.length / ansNorms.length * 100) : 0;
          if (userList.length) { wr.hits[it.id] = scorePct; save(); }

          ansBox.innerHTML = `<section class="wr-grade">
            <div class="wr-gh">
              <b>漏洞定性核对</b>
              <span class="mono ${scorePct >= 75 ? 'ok' : ''}">${userList.length ? `命中 ${hitChips.length}/${ansNorms.length}（${scorePct}%）` : `本题共 ${ansNorms.length} 类核心漏洞`}</span>
            </div>
            <div class="wr-gchips">
              ${hitChips.map(x => `<span class="wr-gc hit">命中 · ${esc(x.raw)}</span>`).join('')}
              ${missChips.map(x => `<span class="wr-gc miss">${userList.length ? '漏判 · ' : ''}${esc(x.raw)}</span>`).join('')}
              ${extraChips.map(x => `<span class="wr-gc extra">多选 · ${esc(x)}</span>`).join('')}
            </div>
          </section>
          <div class="wr-sec"><span>标准析错要点（${(it.points || []).length} 个）</span></div>
          <ol class="wr-pts">
            ${(it.points || []).map((pt, i) => `<li><div class="wr-pt-h"><span>${String(i + 1).padStart(2, '0')}</span><b>${esc(pt[0] || '逻辑漏洞')}</b></div><p>${esc(pt[1])}</p></li>`).join('')}
          </ol>
          ${essayBlock(it.essay)}
          ${renderNoteHtml()}`;
        } else {
          ansBox.innerHTML = `<div class="wr-sec"><span>审题四步标准对照</span></div>
          <div class="wr-ana">${labelledHtml(it.shenti)}</div>
          <div class="wr-sec"><span>段落写作思路</span></div>
          <div class="wr-ana">${labelledHtml(it.silu)}</div>
          ${essayBlock(it.essay)}
          ${renderNoteHtml()}`;
        }
        bindNoteHandlers();
      }

      function renderNoteHtml() {
        const done = !!wr.read[it.id];
        return `<div class="wr-sec"><span>我的复盘笔记</span></div>
        <textarea class="wr-note" id="wrNote" placeholder="${isLz ? '记下我漏掉的漏洞类型和对应信号词…' : '记下我没想到的立意角度或金句…'}">${esc(wr.notes[it.id] || '')}</textarea>
        <div class="wr-end">
          <button type="button" class="wr-done-btn${done ? ' on' : ''}" id="wrMarkDone">${done ? '已精练 ✓（点此取消）' : '标为已精练'}</button>
        </div>`;
      }

      function bindNoteHandlers() {
        const ta = ansBox.querySelector('#wrNote');
        if (ta) {
          let t = 0;
          ta.oninput = () => {
            clearTimeout(t);
            t = setTimeout(() => {
              if (ta.value.trim()) wr.notes[it.id] = ta.value; else delete wr.notes[it.id];
              save();
            }, 350);
          };
        }
        const mk = ansBox.querySelector('#wrMarkDone');
        if (mk) mk.onclick = () => {
          if (wr.read[it.id]) delete wr.read[it.id]; else wr.read[it.id] = Date.now();
          save();
          const done = !!wr.read[it.id];
          mk.classList.toggle('on', done);
          mk.textContent = done ? '已精练 ✓（点此取消）' : '标为已精练';
        };
      }

      function renderWork() {
        if (isLz) {
          const chipPool = Array.from(new Set(FALLACIES.concat(it.chips || [])));
          workBox.innerHTML = `<section class="wr-box">
            <div class="wr-bh"><b>第一步：勾选你找出的谬误类型</b><span class="mono" id="wrPickCnt">已选 ${pickedSet.size} / 4</span></div>
            <div class="wr-pick-grid">
              ${chipPool.map(c => `<button type="button" class="wr-pk${pickedSet.has(c) ? ' on' : ''}" data-pk="${esc(c)}">${esc(c)}</button>`).join('')}
            </div>
            <textarea class="wr-draft" id="wrDraft" placeholder="可选：简记 4 个漏洞的「原文句 + 为什么推不出」…">${esc(wr.notes[it.id] || '')}</textarea>
            <div class="wr-wacts">
              <button type="button" class="go wr-submit" id="wrRevealBtn">${isOpen ? '重新核对并刷新' : '交卷核对漏洞与范文'}</button>
            </div>
          </section>`;
          workBox.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => {
            const c = b.dataset.pk;
            if (pickedSet.has(c)) pickedSet.delete(c); else pickedSet.add(c);
            b.classList.toggle('on', pickedSet.has(c));
            wr.picks[it.id] = [...pickedSet];
            save();
            const cnt = workBox.querySelector('#wrPickCnt');
            if (cnt) cnt.textContent = `已选 ${pickedSet.size} / 4`;
          });
          const df = workBox.querySelector('#wrDraft');
          if (df) {
            let t = 0;
            df.oninput = () => {
              clearTimeout(t);
              t = setTimeout(() => { if (df.value.trim()) wr.notes[it.id] = df.value; else delete wr.notes[it.id]; save(); }, 350);
            };
          }
          const rv = workBox.querySelector('#wrRevealBtn');
          if (rv) rv.onclick = () => {
            revealedId = it.id;
            if (!wr.read[it.id]) { wr.read[it.id] = Date.now(); save(); }
            renderAnswers();
            ansBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
          };
        } else {
          const d = Object.assign({ c1: '', c2: '', c3: '', c4: '', text: '' }, wr.drafts[it.id] || {});
          const cntChars = s => String(s || '').replace(/\s+/g, '').length;
          const nChar = cntChars(d.text);
          workBox.innerHTML = `<section class="wr-box">
            <div class="wr-bh"><b>审题四步拆解卡</b><span>自动保存，填完再对照标准解析</span></div>
            <div class="wr-4grid">
              <label><span>1. 核心概念与矛盾关系</span><input type="text" data-d="c1" value="${esc(d.c1)}" placeholder="如：全景视角 vs 局部决策"></label>
              <label><span>2. 辩证维度 / 切入角度</span><input type="text" data-d="c2" value="${esc(d.c2)}" placeholder="如：个人决策 / 企业管理 / 制度设计"></label>
              <label><span>3. 拟定标题</span><input type="text" data-d="c3" value="${esc(d.c3)}" placeholder="直击核心论点的对称或判断句标题"></label>
              <label><span>4. 分论点提纲（三段）</span><textarea rows="2" data-d="c4" placeholder="分论点1… / 分论点2… / 分论点3…">${esc(d.c4)}</textarea></label>
            </div>
            <details class="wr-fold wr-compose"${d.text ? ' open' : ''}>
              <summary><b>考场练笔正文（带 700 字红线监控）</b><span class="mono" id="wrWcTop">${nChar} / 700 字</span></summary>
              <div class="wr-comp-in">
                <textarea class="wr-draft wr-full" data-d="text" placeholder="可在此直接限时写完整篇论说文（目标 680–760 字）…">${esc(d.text)}</textarea>
                <div class="wr-wcbar"><i id="wrWcFill" style="width:${Math.min(100, Math.round(nChar / 700 * 100))}%"></i></div>
                <div class="wr-wcsub" id="wrWcHint">${nChar >= 650 && nChar <= 820 ? '字数处于考场黄金区间（650–820 字）' : nChar > 820 ? '字数偏多，注意考场时间控制' : `距离 700 字目标还差 ${Math.max(0, 700 - nChar)} 字`}</div>
              </div>
            </details>
            <div class="wr-wacts">
              <button type="button" class="go wr-submit" id="wrRevealBtn">${isOpen ? '刷新审题对照' : '对照标准审题与范文'}</button>
            </div>
          </section>`;
          let dt = 0;
          workBox.querySelectorAll('[data-d]').forEach(inp => inp.oninput = () => {
            d[inp.dataset.d] = inp.value;
            if (inp.dataset.d === 'text') {
              const n = cntChars(inp.value);
              const top = workBox.querySelector('#wrWcTop'), fill = workBox.querySelector('#wrWcFill'), hint = workBox.querySelector('#wrWcHint');
              if (top) top.textContent = `${n} / 700 字`;
              if (fill) { fill.style.width = Math.min(100, Math.round(n / 700 * 100)) + '%'; fill.classList.toggle('ok', n >= 650 && n <= 820); }
              if (hint) hint.textContent = n >= 650 && n <= 820 ? '字数处于考场黄金区间（650–820 字）' : n > 820 ? '字数偏多，注意考场时间控制' : `距离 700 字目标还差 ${Math.max(0, 700 - n)} 字`;
            }
            clearTimeout(dt);
            dt = setTimeout(() => { wr.drafts[it.id] = d; save(); }, 300);
          });
          const rv = workBox.querySelector('#wrRevealBtn');
          if (rv) rv.onclick = () => {
            wr.drafts[it.id] = d;
            revealedId = it.id;
            if (!wr.read[it.id]) wr.read[it.id] = Date.now();
            save();
            renderAnswers();
            ansBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
          };
        }
      }

      renderWork();
      if (isOpen) renderAnswers();
    }, foot, isLz ? 26 * 60 : 35 * 60);
    document.title = '写作 · ' + titleOf(it);
  }

  window.addEventListener('hashchange', function () {
    if ((location.hash || '').indexOf('#/writing') !== 0) { dropPg(); document.title = 'avanger'; }
  });
})();
