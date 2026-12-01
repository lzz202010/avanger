/* avanger · 2027 管综深度预测卷引擎 (路由 #/predict…)
   20 套完整全真预测卷 (每套: 数学 25 题 + 逻辑 30 题 + 写作 2 篇 = 1140 题)，按套按需懒加载 predict/p01.js..p20.js。
   数学/逻辑直接复用主站原生刷题引擎 (支持即时核对/限时模考、不剧透思路、结构化解析、条充验真)；
   写作复用段落标错 + 8大谬误核对 + 论说文审题四步卡 + 700字红线练笔台。 */
(function () {
  'use strict';

  const V_TAG = '26120106';
  const PKEY = 'ult.predict.v1';
  const FALLACIES = ['误用条件关系', '偷换概念', '以偏概全', '强加因果', '推不出', '绝对化', '不当类比', '自相矛盾'];
  const pState = Object.assign({ tier: 'all', mode: 'instant', wrDone: {}, wrHits: {}, wrPicks: {}, wrMarks: {}, wrDrafts: {}, wrNotes: {} }, load(PKEY, {}));
  ['wrDone', 'wrHits', 'wrPicks', 'wrMarks', 'wrDrafts', 'wrNotes'].forEach(k => { pState[k] = pState[k] || {}; });
  const saveP = () => store(PKEY, pState);

  const loaded = {};
  function loadScript(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src + '?v=' + V_TAG;
      s.onload = () => res();
      s.onerror = () => { delete loaded[src]; rej(new Error('加载失败: ' + src)); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }
  const ensureIdx = () => window.PRED_INDEX ? Promise.resolve(window.PRED_INDEX) : loadScript('predict/index.js').then(() => window.PRED_INDEX);
  const ensureSet = n => {
    const k = String(n).padStart(2, '0');
    if (window.PRED_SETS && window.PRED_SETS[k]) return Promise.resolve(window.PRED_SETS[k]);
    return loadScript('predict/p' + k + '.js').then(() => {
      const d = window.PRED_SETS && window.PRED_SETS[k];
      if (!d) throw new Error('预测卷 ' + k + ' 数据缺失');
      return d;
    });
  };

  let pTick = null, revealedKey = null;
  function dropTimer() { clearInterval(pTick); pTick = null; }
  const normChip = s => String(s || '').replace(/[（(][^）)]*[）)]/g, '').trim();

  function tierOf(n) {
    if (n <= 5) return { id: 't1', name: '基础稳盘', cls: 't1' };
    if (n <= 12) return { id: 't2', name: '真题对标', cls: 't2' };
    if (n <= 17) return { id: 't3', name: '热点押题', cls: 't3' };
    return { id: 't4', name: '压轴冲刺', cls: 't4' };
  }

  window.renderPredict = function (parts) {
    dropTimer();
    document.title = '预测 · avanger';
    const sub = parts[1] || '';
    if (sub === 'write' && /^\d+$/.test(parts[2] || '')) {
      return renderPredWrite(+parts[2], parts[3] === 'ls' ? 'ls' : 'lz');
    }
    return renderHub();
  };

  /* ───────────── 预测卷 20 套总览 (#/predict) ───────────── */
  async function renderHub() {
    $app.innerHTML = `<div class="pr-shell"><div class="e2n-loading">加载 20 套 2027 管综预测卷…</div></div>`;
    try {
      const idx = await ensureIdx();
      const papers = S.papers || {};
      let mDone = 0, mSum = 0, lDone = 0, lSum = 0, wDone = 0;
      idx.forEach(it => {
        const k = String(it.set).padStart(2, '0');
        const mr = papers['pred-m-' + k];
        const lr = papers['pred-l-' + k];
        if (mr && mr.n) { mDone++; mSum += mr.best; }
        if (lr && lr.n) { lDone++; lSum += lr.best; }
        if (pState.wrDone[k + '-lz']) wDone++;
        if (pState.wrDone[k + '-ls']) wDone++;
      });

      const list = idx.filter(it => pState.tier === 'all' || tierOf(it.set).id === pState.tier);
      const isExam = pState.mode === 'exam';

      $app.innerHTML = `<div class="pr-shell">
        <div class="pr-head">
          <div>
            <h1>2027 管综预测</h1>
            <p>20 套 · 1,140 题</p>
          </div>
          <div class="mode-sw pr-msw" role="tablist" aria-label="作答模式">
            <button type="button" class="${!isExam ? 'on' : ''}" data-pm="instant">逐题核对</button>
            <button type="button" class="${isExam ? 'on is-ex' : ''}" data-pm="exam">限时模考</button>
          </div>
        </div>

        <section class="pr-stats">
          <div><b>${mDone}<em>/20</em></b><span>数学已刷${mDone ? ` · 均 ${Math.round(mSum / mDone)}分` : ''}</span></div>
          <div><b>${lDone}<em>/20</em></b><span>逻辑已刷${lDone ? ` · 均 ${Math.round(lSum / lDone)}分` : ''}</span></div>
          <div><b>${wDone}<em>/40</em></b><span>写作已练篇数</span></div>
        </section>

        <div class="pr-flt">
          <button type="button" class="${pState.tier === 'all' ? 'on' : ''}" data-pt="all">全部 (20)</button>
          <button type="button" class="${pState.tier === 't1' ? 'on' : ''}" data-pt="t1">基础稳盘 (01–05)</button>
          <button type="button" class="${pState.tier === 't2' ? 'on' : ''}" data-pt="t2">真题对标 (06–12)</button>
          <button type="button" class="${pState.tier === 't3' ? 'on' : ''}" data-pt="t3">热点押题 (13–17)</button>
          <button type="button" class="${pState.tier === 't4' ? 'on' : ''}" data-pt="t4">压轴冲刺 (18–20)</button>
        </div>

        <div class="pr-list">
          ${list.map(it => {
            const k = String(it.set).padStart(2, '0');
            const tr = tierOf(it.set);
            const mr = papers['pred-m-' + k];
            const lr = papers['pred-l-' + k];
            const lzOk = !!pState.wrDone[k + '-lz'];
            const lsOk = !!pState.wrDone[k + '-ls'];
            return `<section class="pr-card">
              <div class="pr-ctop">
                <span class="pr-no">${k}</span>
                <div class="pr-cmeta">
                  <div class="pr-ctitle"><b>${esc(it.title)}</b><span class="pr-tier ${tr.cls}">${tr.name}</span></div>
                  <div class="pr-cfocus">${esc(it.focus)}</div>
                </div>
              </div>
              <div class="pr-acts">
                <button type="button" class="pr-btn${mr ? ' done' : ''}" data-run="math|${it.set}">
                  <b>数学 25 题</b>
                  <span>${mr ? `最高 ${mr.best}/75` : isExam ? '60分钟模考' : '即时解析'}</span>
                </button>
                <button type="button" class="pr-btn${lr ? ' done' : ''}" data-run="logic|${it.set}">
                  <b>逻辑 30 题</b>
                  <span>${lr ? `最高 ${lr.best}/60` : isExam ? '55分钟模考' : '即时解析'}</span>
                </button>
                <a class="pr-btn${lzOk ? ' done' : ''}" href="#/predict/write/${it.set}/lz">
                  <b>论证有效性</b>
                  <span>${typeof pState.wrHits[k + '-lz'] === 'number' ? `命中 ${pState.wrHits[k + '-lz']}%` : lzOk ? '已精练' : '26分钟'}</span>
                </a>
                <a class="pr-btn${lsOk ? ' done' : ''}" href="#/predict/write/${it.set}/ls">
                  <b>论说文</b>
                  <span>${lsOk ? '已审题练笔' : '35分钟'}</span>
                </a>
              </div>
            </section>`;
          }).join('')}
        </div>
        <p class="ai-note">AI 生成，请谨慎核对</p>
      </div>`;

      $app.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => {
        pState.mode = b.dataset.pm; saveP(); renderHub();
      });
      $app.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => {
        pState.tier = b.dataset.pt; saveP(); renderHub();
      });
      $app.querySelectorAll('[data-run]').forEach(b => b.onclick = () => {
        const [subj, setStr] = b.dataset.run.split('|');
        launchPredictPaper(subj, +setStr);
      });
      window.scrollTo(0, 0);
    } catch (e) {
      $app.innerHTML = `<div class="pr-shell"><div class="e2n-loading">${esc(e.message)}</div></div>`;
    }
  }

  /* ───────────── 接入主站原生刷题引擎 (数学 25 题 / 逻辑 30 题) ───────────── */
  async function launchPredictPaper(subj, setNo) {
    const k = String(setNo).padStart(2, '0');
    try {
      toast('正在加载预测卷 ' + k + '…');
      const [pset, d] = await Promise.all([ensureSet(setNo), loadData(subj)]);
      const qs = subj === 'math' ? pset.math : pset.logic;
      if (!qs || !qs.length) { toast('该套题目缺失'); return; }
      // 注入到主站 DATA[subj].byId，复用全套解析、思路提示、条充验真与交卷算分
      qs.forEach(q => {
        if (!q.sub && typeof classifySub === 'function') q.sub = classifySub(subj, q);
        d.byId[q.id] = q;
      });
      const ids = qs.map(q => q.id);
      const isExam = pState.mode === 'exam';
      const mins = subj === 'math' ? 60 : 55;
      const pid = 'pred-' + (subj === 'math' ? 'm-' : 'l-') + k;
      startSession({
        mode: isExam ? 'paper' : 'list',
        subj: subj,
        ids: ids,
        pid: pid,
        from: '#/predict',
        title: `预测卷 ${k} · ${subj === 'math' ? '数学' : '逻辑'}`,
        dl: isExam ? Date.now() + mins * 60000 : 0
      });
    } catch (e) {
      toast(e.message || '加载预测卷失败');
    }
  }

  /* ───────────── 预测卷写作实战台 (#/predict/write/<setNo>/lz|ls) ───────────── */
  async function renderPredWrite(setNo, part) {
    const k = String(setNo).padStart(2, '0');
    $app.innerHTML = `<div class="wr-read-shell"><div class="e2n-loading">加载预测卷 ${k} 写作…</div></div>`;
    try {
      const pset = await ensureSet(setNo);
      const isLz = part === 'lz';
      const it = isLz ? pset.lz : pset.ls;
      const itemKey = k + '-' + part;
      const timerSecs = isLz ? 26 * 60 : 35 * 60;
      const markedSet = new Set(pState.wrMarks[itemKey] || []);
      const pickedSet = new Set(pState.wrPicks[itemKey] || []);
      const isOpen = revealedKey === itemKey;

      $app.innerHTML = `<div class="wr-read-shell">
        <div class="wr-bar">
          <a href="#/predict" class="wr-bback">‹ 预测</a>
          <span class="wr-btitle">预测卷 ${k} · ${isLz ? '论证有效性' : '论说文'}</span>
          <button type="button" class="wr-timer" id="prWrTimer">${isLz ? '26:00' : '35:00'}</button>
          <a href="#/predict/write/${setNo}/${isLz ? 'ls' : 'lz'}" class="wr-bf">${isLz ? '去论说文' : '去论证'}</a>
        </div>
        <article class="wr-art">
          <div class="wr-eye">2027 预测卷 ${k} · ${isLz ? '论证有效性分析（30 分）' : '论说文（35 分）'}</div>
          <h1>${esc(it.title)}</h1>
          <div class="wr-sec"><span>预测题干材料</span><small>${isLz ? '点击段落可标红疑似漏洞段' : '提取核心概念与辩证关系'}</small></div>
          <div class="wr-mat">
            ${(it.material || []).map((p, i) => `<p class="wr-mp${markedSet.has(i) ? ' is-mark' : ''}" data-pi="${i}"><em>¶${i + 1}</em>${esc(p)}</p>`).join('')}
          </div>
          <div id="prWrWork"></div>
          <div id="prWrAns"></div>
          <p class="ai-note">本预测写作材料与范文为 AI 模拟生成，请结合真题评分标准核对</p>
        </article>
      </div>`;

      // 绑定计时器
      const tb = $('#prWrTimer');
      if (tb) {
        let left = timerSecs, on = false;
        const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
        tb.onclick = () => {
          if (left === 0) { left = timerSecs; on = true; } else on = !on;
          clearInterval(pTick); pTick = null;
          if (on) pTick = setInterval(() => {
            if (left > 0) left--;
            if (left === 0) { on = false; clearInterval(pTick); pTick = null; }
            tb.textContent = (left === 0 ? '超时 ' : on ? '计时 ' : '') + mmss(left);
            tb.className = 'wr-timer' + (left === 0 ? ' over' : on ? ' on' : '');
          }, 1000);
          tb.textContent = (left === 0 ? '超时 ' : on ? '计时 ' : '') + mmss(left);
          tb.className = 'wr-timer' + (left === 0 ? ' over' : on ? ' on' : '');
        };
      }

      if (isLz) {
        $app.querySelectorAll('.wr-mp').forEach(pEl => pEl.onclick = () => {
          const pi = +pEl.dataset.pi;
          if (markedSet.has(pi)) markedSet.delete(pi); else markedSet.add(pi);
          pEl.classList.toggle('is-mark', markedSet.has(pi));
          pState.wrMarks[itemKey] = [...markedSet]; saveP();
        });
      }

      const workBox = $('#prWrWork'), ansBox = $('#prWrAns');
      function drawAns() {
        if (isLz) {
          const ansNorms = (it.chips || []).map(c => ({ raw: c, norm: normChip(c) }));
          const userList = [...pickedSet];
          const hitC = ansNorms.filter(a => userList.some(u => normChip(u) === a.norm));
          const missC = ansNorms.filter(a => !userList.some(u => normChip(u) === a.norm));
          const extraC = userList.filter(u => !ansNorms.some(a => a.norm === normChip(u)));
          const pct = ansNorms.length ? Math.round(hitC.length / ansNorms.length * 100) : 0;
          if (userList.length) { pState.wrHits[itemKey] = pct; saveP(); }
          ansBox.innerHTML = `<section class="wr-grade">
            <div class="wr-gh"><b>漏洞定性核对</b><span class="mono ${pct >= 75 ? 'ok' : ''}">${userList.length ? `命中 ${hitC.length}/${ansNorms.length}（${pct}%）` : `共 ${ansNorms.length} 类漏洞`}</span></div>
            <div class="wr-gchips">
              ${hitC.map(x => `<span class="wr-gc hit">命中 · ${esc(x.raw)}</span>`).join('')}
              ${missC.map(x => `<span class="wr-gc miss">${userList.length ? '漏判 · ' : ''}${esc(x.raw)}</span>`).join('')}
              ${extraC.map(x => `<span class="wr-gc extra">多选 · ${esc(x)}</span>`).join('')}
            </div>
          </section>
          <div class="wr-sec"><span>标准析错要点</span></div>
          <ol class="wr-pts">${(it.points || []).map((pt, i) => `<li><div class="wr-pt-h"><span>${String(i + 1).padStart(2, '0')}</span><b>${esc(pt[0])}</b></div><p>${esc(pt[1])}</p></li>`).join('')}</ol>
          ${it.essay ? `<details class="wr-fold"><summary><b>参考范文：${esc(it.essay.title)}</b><span>点此展开</span></summary><div class="wr-essay"><h3>${esc(it.essay.title)}</h3>${(it.essay.paras || []).map(p => `<p>${esc(p)}</p>`).join('')}</div></details>` : ''}`;
        } else {
          const fmtLab = arr => (arr || []).map(p => {
            if (/^\d\./.test(p)) return '<h5>' + esc(p) + '</h5>';
            const m = p.match(/^([^：:]{2,14})[：:]([\s\S]*)$/);
            return m ? '<p><b>' + esc(m[1]) + '：</b>' + esc(m[2]) + '</p>' : '<p>' + esc(p) + '</p>';
          }).join('');
          ansBox.innerHTML = `<div class="wr-sec"><span>审题四步对照</span></div><div class="wr-ana">${fmtLab(it.shenti)}</div>
          <div class="wr-sec"><span>段落思路</span></div><div class="wr-ana">${fmtLab(it.silu)}</div>
          ${it.essay ? `<details class="wr-fold"><summary><b>参考范文：${esc(it.essay.title)}</b><span>点此展开</span></summary><div class="wr-essay"><h3>${esc(it.essay.title)}</h3>${(it.essay.paras || []).map(p => `<p>${esc(p)}</p>`).join('')}</div></details>` : ''}`;
        }
      }

      if (isLz) {
        const pool = Array.from(new Set(FALLACIES.concat(it.chips || [])));
        workBox.innerHTML = `<section class="wr-box">
          <div class="wr-bh"><b>勾选你找出的谬误类型</b><span class="mono" id="prPkCnt">已选 ${pickedSet.size} / 4</span></div>
          <div class="wr-pick-grid">${pool.map(c => `<button type="button" class="wr-pk${pickedSet.has(c) ? ' on' : ''}" data-pk="${esc(c)}">${esc(c)}</button>`).join('')}</div>
          <textarea class="wr-draft" id="prWrNote" placeholder="可选：写下漏洞对应原文句与反驳要点…">${esc(pState.wrNotes[itemKey] || '')}</textarea>
          <div class="wr-wacts"><button type="button" class="go wr-submit" id="prWrRev">交卷核对漏洞与范文</button></div>
        </section>`;
        workBox.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => {
          const c = b.dataset.pk;
          if (pickedSet.has(c)) pickedSet.delete(c); else pickedSet.add(c);
          b.classList.toggle('on', pickedSet.has(c));
          pState.wrPicks[itemKey] = [...pickedSet]; saveP();
          const elC = $('#prPkCnt'); if (elC) elC.textContent = `已选 ${pickedSet.size} / 4`;
        });
        const nt = $('#prWrNote');
        if (nt) nt.oninput = () => { pState.wrNotes[itemKey] = nt.value; saveP(); };
        $('#prWrRev').onclick = () => {
          revealedKey = itemKey; pState.wrDone[itemKey] = Date.now(); saveP(); drawAns();
          ansBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
      } else {
        const d = Object.assign({ c1: '', c2: '', c3: '', c4: '', text: '' }, pState.wrDrafts[itemKey] || {});
        const cntC = s => String(s || '').replace(/\s+/g, '').length;
        workBox.innerHTML = `<section class="wr-box">
          <div class="wr-bh"><b>审题四步拆解卡</b><span>自动保存</span></div>
          <div class="wr-4grid">
            <label><span>1. 核心概念与关系</span><input type="text" data-d="c1" value="${esc(d.c1)}" placeholder="提取材料核心矛盾"></label>
            <label><span>2. 辩证维度</span><input type="text" data-d="c2" value="${esc(d.c2)}" placeholder="企业管理 / 组织决策 / 个人成长"></label>
            <label><span>3. 拟定标题</span><input type="text" data-d="c3" value="${esc(d.c3)}" placeholder="鲜明亮出中心论点"></label>
            <label><span>4. 三个分论点</span><textarea rows="2" data-d="c4" placeholder="分论点一 / 二 / 三…">${esc(d.c4)}</textarea></label>
          </div>
          <details class="wr-fold"${d.text ? ' open' : ''}>
            <summary><b>正文练笔（700 字红线监控）</b><span class="mono" id="prWc">${cntC(d.text)} / 700 字</span></summary>
            <div class="wr-comp-in"><textarea class="wr-draft wr-full" data-d="text" placeholder="在此限时练笔…">${esc(d.text)}</textarea></div>
          </details>
          <div class="wr-wacts"><button type="button" class="go wr-submit" id="prWrRev">对照标准审题与范文</button></div>
        </section>`;
        workBox.querySelectorAll('[data-d]').forEach(inp => inp.oninput = () => {
          d[inp.dataset.d] = inp.value;
          if (inp.dataset.d === 'text') { const w = $('#prWc'); if (w) w.textContent = `${cntC(inp.value)} / 700 字`; }
          pState.wrDrafts[itemKey] = d; saveP();
        });
        $('#prWrRev').onclick = () => {
          revealedKey = itemKey; pState.wrDone[itemKey] = Date.now(); saveP(); drawAns();
          ansBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
      }
      if (isOpen) drawAns();
      window.scrollTo(0, 0);
    } catch (e) {
      $app.innerHTML = `<div class="wr-read-shell"><div class="e2n-loading">${esc(e.message)}</div></div>`;
    }
  }

  window.addEventListener('hashchange', function () {
    if ((location.hash || '').indexOf('#/predict') !== 0) dropTimer();
  });
})();
