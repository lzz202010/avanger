/* avanger · 管综写作原生实战引擎 (路由 #/writing…)
   复用 writing-data.js (window.WR) 与 writing-method-data.js (window.WR_METHOD) 及主站主题系统。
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

  const WB = window.AV_PATCH_WRITING || {};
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

  const M = window.WR_METHOD || {};
  const PART = { lz: '论证有效性分析', ls: '论说文' };
  const PART_S = { lz: '论证', ls: '论说' };
  const normChip = s => String(s || '').replace(/[（(][^）)]*[）)]/g, '').trim();
  const FALLACY_MAP = Object.assign({}, (window.WR && WR.stats && WR.stats.types) ? Object.fromEntries(WR.stats.types) : {});
  extraItems.forEach(it => {
    if (it.part !== 'lz') return;
    const seenInIt = new Set();
    (it.points || []).forEach(([tp]) => {
      const k = normChip(tp);
      if (k && !seenInIt.has(k)) { seenInIt.add(k); FALLACY_MAP[k] = (FALLACY_MAP[k] || 0) + 1; }
    });
  });
  const FALLACIES = Object.keys(FALLACY_MAP).sort((a, b) => (FALLACY_MAP[b] || 0) - (FALLACY_MAP[a] || 0));
  const DOCS = {
    'guide-lz': ['论证有效性分析 · 原指南', () => WR.guide.lz],
    'guide-ls': ['论说文 · 原指南', () => WR.guide.ls],
    pattern: ['近六年规律与预测', () => WR.overview],
    cheat: ['考前一页纸', () => WR.cheat]
  };

  let scrollFn = null, wrTick = null, revealedId = null;
  let methodSub = { lz: 'intro', ls: 'shenti' };
  let ideaFilter = 'all';
  let realFilter = 'all';

  const label = it => it.kind === '模拟' ? '模拟' + '一二三'[it.n - 1] : it.y + ' ' + it.kind;
  const titleOf = it => it.title || PART[it.part];
  const track = it => ITEMS.filter(x => x.part === it.part && (x.kind === '模拟') === (it.kind === '模拟'));
  const go = h => { location.hash = h; };
  const normChip2 = normChip;
  const freqCls = f => f === 'high' ? 'is-hi' : f === 'mid' ? 'is-mid' : 'is-lo';
  const freqText = f => f === 'high' ? '高频' : f === 'mid' ? '中频' : '低频';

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
    if (parts[1] === 'method') return renderMethod(parts[2] === 'ls' ? 'ls' : 'lz');
    if (parts[1] === 'doc' && DOCS[parts[2]]) return renderDoc(parts[2]);
    if (parts[1] === 'fallacy' && parts[2]) return renderFallacyDrill(decodeURIComponent(parts[2]));
    if (parts[1] === 'cases') return renderCases();
    if (parts[1] === 'compare') return renderFallacyCompare();
    if (parts[1] === 'traps') return renderShentiTraps();
    if (parts[1] === 'templates') return renderTemplates();
    return renderHub();
  };

  /* ───────────── 随身写作方法抽屉 ───────────── */
  function drawerSectionHtml(key) {
    const lz = M.lz || {}, ls = M.ls || {};
    if (key === 'lz-ideas') {
      const ideas = lz.tenIdeas || [];
      return `<div class="fm-sec"><div class="fm-sh">措施目的类优先顺序</div><div class="fm-items">${(lz.measureOrder || []).map(s => `<div class="fm-item"><div class="wm-txt">${esc(s)}</div></div>`).join('')}</div></div>
        <div class="fm-sec"><div class="fm-sh">十大解题思路（点开看示范）</div><div class="fm-items">${ideas.map(it => `<details class="wm-det"><summary><span class="wm-no">${it.no}</span><b>${esc(it.name)}</b><em class="wr-badge ${freqCls(it.freq)}">${freqText(it.freq)}</em></summary><div class="wm-det-in"><p><b>适用：</b>${esc(it.when)}</p><p><b>破法：</b>${esc(it.how)}</p>${it.example ? `<div class="wm-ex"><span>${esc(it.example.src)}：</span>${esc(it.example.a)}</div>` : ''}</div></details>`).join('')}</div></div>`;
    }
    if (key === 'lz-five') {
      const types = lz.fiveTypes || [];
      return `<div class="fm-sec"><div class="fm-sh">找错三步</div><div class="fm-items">${((lz.steps && lz.steps.items) || []).map(([t, d]) => `<div class="fm-item"><div class="wm-hd"><b>${esc(t)}</b></div><div class="wm-txt">${esc(d)}</div></div>`).join('')}</div></div>
        <div class="fm-sec"><div class="fm-sh">五大逻辑漏洞排查顺序</div><div class="fm-items">${types.map(t => `<div class="fm-item"><div class="wm-hd"><span class="wm-no">${t.no}</span><b>${esc(t.name)}</b><em class="wr-badge ${freqCls(t.freq)}">${esc(t.freqLabel)}</em></div><div class="wm-txt">${esc(t.when)}<br><span class="wm-sub">怎么攻：${esc(t.how)}</span></div></div>`).join('')}</div></div>`;
    }
    if (key === 'lz-tpl') {
      const st = lz.structure || {};
      return `<div class="fm-sec"><div class="fm-sh">1+6 骨架与字数</div><div class="fm-items">${(st.table || []).map(([a, b, c]) => `<div class="fm-item"><div class="wm-hd"><b>${esc(a)}</b><span class="mono wm-sub">${esc(b)}</span></div><div class="wm-txt">${esc(c)}</div></div>`).join('')}</div></div>
        <div class="fm-sec"><div class="fm-sh">标题与首尾模板</div><div class="fm-items">
          <div class="fm-item"><div class="wm-hd"><b>标题公式</b></div><div class="wm-txt">${esc((st.title && st.title.formula) || '')}</div></div>
          <div class="fm-item"><div class="wm-hd"><b>开头模板</b></div><div class="wm-txt">${esc((st.openings && st.openings[0]) || '')}</div></div>
          <div class="fm-item"><div class="wm-hd"><b>结尾模板</b></div><div class="wm-txt">${esc((st.closings && st.closings[1]) || '')}</div></div>
        </div></div>
        <div class="fm-sec"><div class="fm-sh">评论句三式（穿插使用）</div><div class="fm-items">${(st.commentStyles || []).map(([k, v]) => `<div class="fm-item"><div class="wm-hd"><b>${esc(k)}</b></div><div class="wm-txt">${esc(v)}</div></div>`).join('')}</div></div>`;
    }
    if (key === 'lz-fac') {
      return (lz.factorBank || []).map(g => `<div class="fm-sec"><div class="fm-sh">${esc(g.group)}</div><div class="fm-items">${g.items.map(([k, v]) => `<div class="fm-item"><div class="wm-hd"><b>${esc(k)}</b></div><div class="wm-txt">${esc(v)}</div></div>`).join('')}</div></div>`).join('');
    }
    if (key === 'ls-shenti') {
      return `<div class="fm-sec"><div class="fm-sh">万能审题三步：措施/品质 + 有助于 + 目的</div><div class="fm-items">${(ls.shentiSteps || []).map(s => `<div class="fm-item"><div class="wm-hd"><b>${esc(s.step)}</b></div><div class="wm-txt">${esc(s.desc)}</div></div>`).join('')}</div></div>
        <div class="fm-sec"><div class="fm-sh">三大通用目的（材料未明说时直套）</div><div class="fm-items">${(ls.purposes || []).map(([k, v]) => `<div class="fm-item"><div class="wm-hd"><b>${esc(k)}</b></div><div class="wm-txt">${esc(v)}</div></div>`).join('')}</div></div>`;
    }
    if (key === 'ls-assoc') {
      const as = ls.assoc || {};
      return `<div class="fm-sec"><div class="fm-sh">联想法三步构思流（先事实，后好处）</div><div class="fm-items">${(as.steps || []).map(s => `<div class="fm-item"><div class="wm-txt">${esc(s)}</div></div>`).join('')}</div></div>
        <div class="fm-sec"><div class="fm-sh">四词口诀：不要困哟</div><div class="fm-items">${(as.fourWords || []).map(([k, v, ex]) => `<div class="fm-item"><div class="wm-hd"><b>${esc(k)}</b><span class="wm-sub">${esc(v)}</span></div><div class="wm-txt">${esc(ex)}</div></div>`).join('')}</div></div>`;
    }
    if (key === 'ls-types') {
      return `<div class="fm-sec"><div class="fm-sh">四大命题类型速判</div><div class="fm-items">${(ls.topicTypes || []).map(t => `<div class="fm-item"><div class="wm-hd"><b>${esc(t.name)}</b></div><div class="wm-txt">${esc(t.feature)}<br><span class="wm-sub">立意口诀：${esc(t.rule)}</span></div></div>`).join('')}</div></div>`;
    }
    if (key === 'ls-table') {
      const rows = (ls.realPoints || []).slice(0, 12);
      return `<div class="fm-sec"><div class="fm-sh">近年真题中心论点速览（2018–2026）</div><div class="fm-items">${rows.map(r => `<div class="fm-item"><div class="wm-hd"><b>${r.y} ${esc(r.kind)}</b><span class="wm-sub">${esc(r.measure)} → ${esc(r.purpose)}</span></div><div class="wm-txt">${esc(r.thesis)}</div></div>`).join('')}</div></div>`;
    }
    return '<div class="wr-empty">暂无方法数据</div>';
  }

  function openWrMethodDrawer(initKey) {
    if (typeof sheet !== 'function') return;
    const opts = [
      ['lz-ideas', '论效 · 十大解题思路速选'],
      ['lz-five', '论效 · 找错三步与五大漏洞'],
      ['lz-tpl', '论效 · 1+6 骨架与评论三式'],
      ['lz-fac', '论效 · 高频因素词库（国家/企业）'],
      ['ls-shenti', '论说 · 万能审题三步与通用目的'],
      ['ls-assoc', '论说 · 万能联想法（不足·要求·困难·优点）'],
      ['ls-types', '论说 · 四大命题类型速判'],
      ['ls-table', '论说 · 近年真题中心论点对照']
    ];
    let cur = opts.some(o => o[0] === initKey) ? initKey : 'lz-ideas';
    const selHtml = opts.map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${esc(v)}</option>`).join('');
    const d = sheet('写作速查', `<div class="fm-bar"><select id="wmSel" class="fm-sel" aria-label="选择写作方法">${selHtml}</select></div><div class="fm-body" id="wmBody"></div>`, '');
    const dlg = d.node.querySelector('.sheet.dlg');
    if (dlg) dlg.classList.add('fm-dlg');
    const sel = d.node.querySelector('#wmSel');
    const body = d.node.querySelector('#wmBody');
    const draw = k => {
      if (!body) return;
      body.innerHTML = drawerSectionHtml(k);
      body.scrollTop = 0;
    };
    if (sel) sel.onchange = () => draw(sel.value);
    draw(cur);
  }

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
      bodyHtml = `<div class="wr-fintro">基于 2011–2026 管综/经综真题统计，点任意谬误直接抽取考过该类型的真题片段专项连刷。</div>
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
        ['cheat', '考前一页纸', '考前 5 分钟速扫：谬误句式 + 审题公式'],
        ['pattern', '近六年规律与预测', '12 套真题漏洞分布与论说文高频立意落点'],
        ['guide-lz', '论证有效性分析 · 原指南', '26 分钟时间分配 · 找错三步 · 精批示范'],
        ['guide-ls', '论说文 · 原指南', '审题四步法 · 说理段落骨架 · 考场模板']
      ];
      bodyHtml = `<div class="wr-mgrid">
        <a class="wr-mhero" href="#/writing/method/lz">
          <span class="wr-kind lz">核心体系</span>
          <b>论证有效性分析 · 4 步速成</b>
          <span>找错三步 · 五大漏洞 · 1+6 模板 · 十大解题思路</span>
        </a>
        <a class="wr-mhero" href="#/writing/method/ls">
          <span class="wr-kind ls">核心体系</span>
          <b>论说文 · 3 步速成</b>
          <span>万能审题三步 · 四大命题类型 · 联想法 · 20 篇立意</span>
        </a>
      </div>
      <div class="wr-sec"><span>专项实战资料包</span></div>
      <div class="wr-dgrid">
        <a class="wr-dcard" href="#/writing/cases"><b>商业案例 &amp; 一材多用库</b><span>10 大高频母题 × 40 个鲜活案例与考场论证段</span></a>
        <a class="wr-dcard" href="#/writing/compare"><b>论证漏洞低分 vs 高分对比</b><span>15 类高频漏洞触发词、拆错骨架与真题升格示范</span></a>
        <a class="wr-dcard" href="#/writing/traps"><b>论说文审题快测与偏题雷区</b><span>20 道易偏题材料 1 分钟快刷 + 误读诊断</span></a>
        <a class="wr-dcard" href="#/writing/templates"><b>功能段落句式库</b><span>5 大功能模块 32 句克制型模板（含让步反驳段）</span></a>
      </div>
      <div class="wr-sec"><span>原有资料与考前速查</span></div>
      <div class="wr-dgrid">
        ${docCards.map(([id, t, sub]) => `<a class="wr-dcard" href="#/writing/doc/${id}">
          <b>${esc(t)}</b><span>${esc(sub)}</span>
        </a>`).join('')}
      </div>`;
    }

    $app.innerHTML = `<div class="wr-shell">
      <div class="wr-top">
        <a href="#/" class="wr-home-back">‹ 首页</a>
        <h1>管综写作实战</h1>
        <button type="button" class="wr-method-pill" id="wrHubMethod">速查抽屉</button>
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
        <button type="button" class="${tab === 'docs' ? 'on' : ''}" data-wt="docs">速成方法</button>
      </div>

      ${bodyHtml}
      <p class="ai-note">AI 辅助整理，请结合真题核对</p>
    </div>`;

    if (typeof syncSegThumbs === 'function') syncSegThumbs($app);
    const mb = $app.querySelector('#wrHubMethod');
    if (mb) mb.onclick = () => openWrMethodDrawer(flt === 'ls' ? 'ls-shenti' : 'lz-ideas');
    $app.querySelectorAll('[data-wt]').forEach(b => b.onclick = () => {
      wr.tab = b.dataset.wt; save(); renderHub();
    });
    $app.querySelectorAll('[data-wf]').forEach(b => b.onclick = () => {
      wr.filter = b.dataset.wf; save(); renderHub();
    });
    window.scrollTo(0, 0);
  }

  /* ───────────── 阅读/实战壳层 ───────────── */
  function mountFrame(barTitle, backHash, build, footHtml, timerSecs, methodKey) {
    $app.innerHTML = '';
    const shell = el('div', 'wr-read-shell');
    const bar = el('div', 'wr-bar');
    const back = el('button', 'wr-bback', '‹ 写作');
    back.onclick = () => go(backHash || '#/writing');
    const sp = el('span', 'wr-btitle', esc(barTitle));
    bar.append(back, sp);

    if (methodKey) {
      const mb = el('button', 'wr-bf wr-mbtn', '方法');
      mb.title = '打开写作速查抽屉';
      mb.onclick = () => openWrMethodDrawer(methodKey);
      bar.append(mb);
    }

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

  /* ───────────── 速成方法交互学习页 (#/writing/method/lz|ls) ───────────── */
  function renderMethod(trackName) {
    const isLz = trackName === 'lz';
    const sub = methodSub[trackName];
    const foot = el('div', 'wr-foot');
    const sw = el('a', 'wr-foot-lnk', isLz ? '切换到：论说文 3 步速成 →' : '← 切换到：论证有效性分析 4 步速成');
    sw.href = '#/writing/method/' + (isLz ? 'ls' : 'lz');
    const goList = el('a', 'wr-foot-lnk', '去练真题 →');
    goList.href = '#/writing';
    foot.append(sw, goList);

    mountFrame(isLz ? '论效 · 4 步速成' : '论说 · 3 步速成', '#/writing', function (body) {
      const lz = M.lz || {}, ls = M.ls || {}, meta = M.meta || {};
      const tabs = isLz
        ? [['intro', '入门找错'], ['ideas', '十大思路'], ['tpl', '1+6 模板'], ['prep', '备考常识']]
        : [['shenti', '万能审题'], ['assoc', '万能联想法'], ['types', '命题类型'], ['real', '历年立意']];
      const cur = tabs.some(t => t[0] === sub) ? sub : tabs[0][0];
      methodSub[trackName] = cur;

      let contentHtml = '';
      if (isLz) {
        if (cur === 'intro') {
          const sc = lz.scoring || {}, st = lz.steps || {};
          contentHtml = `<section class="wr-mcard">
            <div class="wr-mh"><b>评分铁律</b><span class="mono">${esc(sc.total || '')}</span></div>
            <div class="wr-msteps">${(sc.items || []).map(([k, v]) => `<div class="wr-mstep"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
          </section>
          <div class="wr-sec"><span>找错实战 3 步</span><small>先定论点，再画箭头，最后从左到右查</small></div>
          <section class="wr-mcard">
            <div class="wr-msteps">${(st.items || []).map(([k, v]) => `<div class="wr-mstep"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
            ${st.demo ? `<details class="wr-acc"><summary><b>${esc(st.demo.title)}</b></summary><div class="wr-acc-in">${(st.demo.chains || []).map(c => `<p>${esc(c)}</p>`).join('')}<p class="wr-ex-box">${esc(st.demo.sample)}</p></div></details>` : ''}
          </section>
          <div class="wr-sec"><span>五大逻辑漏洞类型（按排查顺序）</span><small>考场不必写类型名，找准位置更重要</small></div>
          <div class="wr-acclist">
            ${(lz.fiveTypes || []).map(t => `<details class="wr-acc">
              <summary><span class="wr-fno">${t.no}</span><b>${esc(t.name)}</b><em class="wr-badge ${freqCls(t.freq)}">${esc(t.freqLabel)}</em></summary>
              <div class="wr-acc-in">
                <p><b>何时出现：</b>${esc(t.when)}</p>
                <p><b>怎么攻击：</b>${esc(t.how)}</p>
                ${(t.examples || []).map(ex => `<p class="wr-ex-box">${esc(ex)}</p>`).join('')}
              </div>
            </details>`).join('')}
          </div>`;
        } else if (cur === 'ideas') {
          const all = lz.tenIdeas || [];
          const list = all.filter(it => {
            if (ideaFilter === 'high') return it.freq === 'high';
            if (ideaFilter === 'measure') return it.cat === 'measure';
            if (ideaFilter === 'cause') return it.cat === 'cause';
            return true;
          });
          contentHtml = `<section class="wr-mcard">
            <div class="wr-mh"><b>措施目的类 3 步思考顺序</b><span class="mono">先看材料是不是「采取某措施→达某目的」</span></div>
            <div class="wr-msteps">${(lz.measureOrder || []).map(s => `<div class="wr-mstep"><span>${esc(s)}</span></div>`).join('')}</div>
          </section>
          <div class="wr-flt">
            <button type="button" class="${ideaFilter === 'all' ? 'on' : ''}" data-if="all">全部 (${all.length})</button>
            <button type="button" class="${ideaFilter === 'high' ? 'on' : ''}" data-if="high">高频必会 (3)</button>
            <button type="button" class="${ideaFilter === 'measure' ? 'on' : ''}" data-if="measure">措施目的类 (3)</button>
            <button type="button" class="${ideaFilter === 'cause' ? 'on' : ''}" data-if="cause">因果论证类 (7)</button>
          </div>
          <div class="wr-acclist">
            ${list.map(it => `<details class="wr-acc">
              <summary><span class="wr-fno">${it.no}</span><b>${esc(it.name)}</b><em class="wr-badge ${freqCls(it.freq)}">${freqText(it.freq)}</em></summary>
              <div class="wr-acc-in">
                <p><b>适用情况：</b>${esc(it.when)}</p>
                <p><b>反驳思路：</b>${esc(it.how)}</p>
                <p><b>对应漏洞：</b>${esc(it.match)}</p>
                <p class="wr-tip-line">${esc(it.tip)}</p>
                ${it.example ? `<div class="wr-ex-box"><b>${esc(it.example.src)}：</b>${esc(it.example.q)}<br><b>破题：</b>${esc(it.example.a)}</div>` : ''}
              </div>
            </details>`).join('')}
          </div>
          <details class="wr-fold"><summary><b>附：其他因素法高频词库（国家 / 企业）</b><span>点此展开</span></summary><div class="wr-comp-in">${(lz.factorBank || []).map(g => `<div class="wr-fbank"><b>${esc(g.group)}</b>${g.items.map(([k, v]) => `<p><em>${esc(k)}：</em>${esc(v)}</p>`).join('')}</div>`).join('')}</div></details>`;
        } else if (cur === 'tpl') {
          const st = lz.structure || {};
          contentHtml = `<section class="wr-mcard">
            <div class="wr-mh"><b>1 标题 + 6 段落骨架</b><span class="mono">600–660 字</span></div>
            <div class="wr-tbl-wrap"><table class="wr-tbl"><thead><tr><th>部分</th><th>建议篇幅</th><th>作用</th></tr></thead><tbody>${(st.table || []).map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td class="mono">${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}</tbody></table></div>
          </section>
          <section class="wr-mcard">
            <div class="wr-mh"><b>标题写法与避雷</b></div>
            <p class="wr-lead">${esc((st.title && st.title.formula) || '')}</p>
            <div class="wr-msteps">${((st.title && st.title.avoid) || []).map(s => `<div class="wr-mstep"><span>${esc(s)}</span></div>`).join('')}</div>
          </section>
          <section class="wr-mcard">
            <div class="wr-mh"><b>开头与结尾（2 选 1 直接套用）</b></div>
            <div class="wr-msteps">
              ${(st.openings || []).map((s, i) => `<div class="wr-mstep"><b>开头模板 ${i + 1}</b><span>${esc(s)}</span></div>`).join('')}
              ${(st.closings || []).map((s, i) => `<div class="wr-mstep"><b>结尾模板 ${i + 1}</b><span>${esc(s)}</span></div>`).join('')}
            </div>
          </section>
          <section class="wr-mcard">
            <div class="wr-mh"><b>本论写法：评论三式与组合攻击</b></div>
            <div class="wr-msteps">${(st.commentStyles || []).map(([k, v]) => `<div class="wr-mstep"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
            <p class="wr-tip-line">${esc(st.comboRule || '')}</p>
          </section>
          <section class="wr-mcard">
            <div class="wr-mh"><b>考场细节</b></div>
            <div class="wr-msteps">${(st.details || []).map(s => `<div class="wr-mstep"><span>${esc(s)}</span></div>`).join('')}</div>
          </section>`;
        } else {
          contentHtml = `<section class="wr-mcard">
            <div class="wr-mh"><b>${esc(meta.title || '写作导学')}</b></div>
            <p class="wr-lead">${esc(meta.summary || '')}</p>
            <div class="wr-msteps">${(meta.myths || []).map(([k, v]) => `<div class="wr-mstep"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
          </section>`;
        }
      } else {
        if (cur === 'shenti') {
          const sc = ls.scoring || {};
          contentHtml = `<section class="wr-mcard">
            <div class="wr-mh"><b>核心公式</b><span class="mono">${esc(sc.total || '')}</span></div>
            <div class="wr-msteps">${(sc.points || []).map(([k, v]) => `<div class="wr-mstep"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
          </section>
          <div class="wr-sec"><span>万能审题立意 3 步</span><small>不跑题的底线公式</small></div>
          <section class="wr-mcard">
            <div class="wr-msteps">${(ls.shentiSteps || []).map(s => `<div class="wr-mstep"><b>${esc(s.step)}</b><span>${esc(s.desc)}</span></div>`).join('')}</div>
          </section>
          <div class="wr-sec"><span>三大通用目的速查表</span><small>材料未点明目的时直接套用</small></div>
          <section class="wr-mcard">
            <div class="wr-msteps">${(ls.purposes || []).map(([k, v]) => `<div class="wr-mstep"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
          </section>`;
        } else if (cur === 'assoc') {
          const as = ls.assoc || {};
          contentHtml = `<div class="wr-sec"><span>为什么写了分论点还是没话写？</span><small>三档写法对比</small></div>
          <div class="wr-cmplist">
            ${(as.levels || []).map(lv => `<section class="wr-cmp ${lv.cls}">
              <b>${esc(lv.tier)}</b>
              <p>${esc(lv.sample)}</p>
              <small>${esc(lv.note)}</small>
            </section>`).join('')}
          </div>
          <div class="wr-sec"><span>万能联想法 3 步 + 四词口诀</span></div>
          <section class="wr-mcard">
            <div class="wr-msteps">${(as.steps || []).map(s => `<div class="wr-mstep"><span>${esc(s)}</span></div>`).join('')}</div>
            <p class="wr-tip-line">${esc(as.mnemonic || '')}</p>
            <div class="wr-4words">${(as.fourWords || []).map(([k, v, ex]) => `<div class="wr-4w"><b>${esc(k)}</b><span>${esc(v)}</span><small>${esc(ex)}</small></div>`).join('')}</div>
          </section>
          <div class="wr-sec"><span>真题实战拆解示范</span><small>点开看「主体 → 客观特点 → 成型段落」</small></div>
          <div class="wr-acclist">
            ${(as.demos || []).map(d => `<details class="wr-acc">
              <summary><b>${esc(d.title)}</b></summary>
              <div class="wr-acc-in">${(d.rows || []).map(r => `<div class="wr-demo-blk">
                <div class="wr-demo-role">${esc(r.role)}</div>
                <p><b>客观特点：</b>${esc(r.fact)}</p>
                <p><b>主观好处：</b>${esc(r.benefit)}</p>
                <p class="wr-ex-box">${esc(r.para)}</p>
              </div>`).join('')}</div>
            </details>`).join('')}
          </div>`;
        } else if (cur === 'types') {
          contentHtml = `<div class="wr-acclist">
            ${(ls.topicTypes || []).map((t, i) => `<details class="wr-acc" open>
              <summary><span class="wr-fno">0${i + 1}</span><b>${esc(t.name)}</b></summary>
              <div class="wr-acc-in">
                <p><b>高频年份：</b>${esc(t.years)}</p>
                <p><b>命题特征：</b>${esc(t.feature)}</p>
                <p class="wr-tip-line"><b>立意铁律：</b>${esc(t.rule)}</p>
              </div>
            </details>`).join('')}
          </div>`;
        } else {
          const allR = ls.realPoints || [];
          const rows = allR.filter(r => realFilter === 'all' || r.kind === realFilter);
          contentHtml = `<div class="wr-flt">
            <button type="button" class="${realFilter === 'all' ? 'on' : ''}" data-rf="all">全部 (${allR.length})</button>
            <button type="button" class="${realFilter === '管综' ? 'on' : ''}" data-rf="管综">管综 (14)</button>
            <button type="button" class="${realFilter === '经综' ? 'on' : ''}" data-rf="经综">经综 (6)</button>
          </div>
          <div class="wr-tbl-wrap">
            <table class="wr-tbl">
              <thead><tr><th>年份</th><th>措施 / 品质</th><th>目的</th><th>中心论点参考</th></tr></thead>
              <tbody>${rows.map(r => `<tr><td class="mono">${r.y} ${esc(r.kind)}</td><td>${esc(r.measure)}</td><td>${esc(r.purpose)}</td><td>${esc(r.thesis)}</td></tr>`).join('')}</tbody>
            </table>
          </div>`;
        }
      }

      body.innerHTML = `<div class="wr-eye">${isLz ? '论证有效性分析 · 速成第 1–5 课' : '论说文 · 速成第 6–8 课'}</div>
        <h1>${isLz ? '论证有效性分析 · 4 步速成' : '论说文 · 3 步速成'}</h1>
        <div class="seg wr-mseg">
          ${tabs.map(([id, t]) => `<button type="button" class="${cur === id ? 'on' : ''}" data-ms="${id}">${esc(t)}</button>`).join('')}
        </div>
        ${contentHtml}
        <p class="ai-note">依据《2027 写作全程班》讲义整理，请结合真题实践</p>`;

      if (typeof syncSegThumbs === 'function') syncSegThumbs(body);
      body.querySelectorAll('[data-ms]').forEach(b => b.onclick = () => {
        methodSub[trackName] = b.dataset.ms;
        renderMethod(trackName);
      });
      body.querySelectorAll('[data-if]').forEach(b => b.onclick = () => {
        ideaFilter = b.dataset.if;
        renderMethod(trackName);
      });
      body.querySelectorAll('[data-rf]').forEach(b => b.onclick = () => {
        realFilter = b.dataset.rf;
        renderMethod(trackName);
      });
    }, foot, 0);
  }

  /* ───────────── 指南与考前一页纸 (#/writing/doc/...) ───────────── */
  function renderDoc(name) {
    const d = DOCS[name];
    mountFrame(d[0], '#/writing', function (body) {
      body.classList.add('wr-doc');
      body.innerHTML = `<div class="wr-eye">${name === 'cheat' ? '考前速查' : '写作方法'}</div>
        <h1>${esc(d[0])}</h1>
        <div class="wr-doc-body">${d[1]()}</div>
        <p class="ai-note">AI 辅助整理，请结合真题核对</p>`;
      body.querySelectorAll('.wr-doc-body h1').forEach(h => h.remove());
    }, null, 0, name === 'guide-ls' ? 'ls-shenti' : 'lz-ideas');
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
        <p class="ai-note">AI 辅助整理，请结合真题核对</p>`;

      body.querySelectorAll('[data-rev]').forEach(btn => btn.onclick = () => {
        const ans = body.querySelector('#fdAns' + btn.dataset.rev);
        if (!ans) return;
        const open = ans.hidden;
        ans.hidden = !open;
        btn.textContent = open ? '收起析错要点' : '显示析错要点';
      });
    }, null, 0, 'lz-ideas');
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
        <div class="wr-sec"><span>真题材料</span><small>${isLz ? '点击段落可标记疑似漏洞段' : '提取核心措施/品质与隐含目的'}</small></div>
        <div class="wr-mat" id="wrMat">
          ${(it.material || []).map((p, i) => `<p class="wr-mp${markedSet.has(i) ? ' is-mark' : ''}" data-pi="${i}"><em>¶${i + 1}</em>${esc(p)}</p>`).join('')}
        </div>
        <div id="wrWork"></div>
        <div id="wrAns"></div>
        <p class="ai-note">AI 辅助整理，请结合真题核对</p>`;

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
        <textarea class="wr-note" id="wrNote" placeholder="${isLz ? '记下我漏掉的漏洞类型和对应信号词…' : '记下我没想到的立意角度或客观事实句…'}">${esc(wr.notes[it.id] || '')}</textarea>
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
            <p class="wr-scan-hint">排查序：1.混淆概念 → 2.论据不成立 → 3.不支持结论 → 4.条件不充分 → 5.结论不成立</p>
            <div class="wr-pick-grid">
              ${chipPool.map(c => `<button type="button" class="wr-pk${pickedSet.has(c) ? ' on' : ''}" data-pk="${esc(c)}">${esc(c)}</button>`).join('')}
            </div>
            <textarea class="wr-draft" id="wrDraft" placeholder="可选：按「评论（A未必B）+ 分析（理想法/其他因素/前后词变化…）」简记 4 个漏洞…">${esc(wr.notes[it.id] || '')}</textarea>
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
            <div class="wr-bh"><b>审题与联想法构思卡</b><span>自动保存，填完再对照标准解析</span></div>
            <div class="wr-4grid">
              <label><span>1. 写作范围 + 措施/品质</span><input type="text" data-d="c1" value="${esc(d.c1)}" placeholder="范围（企业/社会/个人）+ 材料原词或必要条件"></label>
              <label><span>2. 目的 → 中心论点</span><input type="text" data-d="c2" value="${esc(d.c2)}" placeholder="措施 + 有助于 + 目的（如：企业长远发展 / 成就美好人生）"></label>
              <label><span>3. 拟定标题</span><input type="text" data-d="c3" value="${esc(d.c3)}" placeholder="由中心论点精炼，直击措施与目的"></label>
              <label><span>4. 联想法三段构思（主体 → 不足/要求/困难 → 分论点）</span><textarea rows="2" data-d="c4" placeholder="段1(B不足)… / 段2(C1要求)… / 段3(C2困难)…">${esc(d.c4)}</textarea></label>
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
    }, foot, isLz ? 26 * 60 : 35 * 60, isLz ? 'lz-ideas' : 'ls-shenti');
    document.title = '写作 · ' + titleOf(it);
  }

  /* ───────────── 增量写作资料包 4 个原生视图 ───────────── */
  function renderCases() {
    const data = WB.cases || { meta: {}, items: [] };
    const themes = (data.meta && data.meta.themes) || [];
    const items = data.items || [];
    let curTheme = 'all', curPol = 'all';

    mountFrame('商业案例库', '#/writing', function (box) {
      const paint = () => {
        const list = items.filter(x => (curTheme === 'all' || x.theme === curTheme || (x.tags || []).indexOf(curTheme) >= 0) && (curPol === 'all' || x.polarity === curPol));
        box.innerHTML = `<div class="wr-flt">
          <button type="button" class="${curPol === 'all' ? 'on' : ''}" data-pol="all">全部 (${items.length})</button>
          <button type="button" class="${curPol === '正' ? 'on' : ''}" data-pol="正">正面案例</button>
          <button type="button" class="${curPol === '反' ? 'on' : ''}" data-pol="反">反面教训</button>
        </div>
        <div class="wr-flt">
          <button type="button" class="${curTheme === 'all' ? 'on' : ''}" data-th="all">全部母题</button>
          ${themes.map(t => `<button type="button" class="${curTheme === t ? 'on' : ''}" data-th="${esc(t)}">${esc(t)}</button>`).join('')}
        </div>
        <div class="wr-pack-list">
          ${list.map(c => `<article class="wr-pack-card">
            <div class="wr-pack-top">
              <span class="wr-pol ${c.polarity === '正' ? 'is-pos' : 'is-neg'}">${esc(c.polarity)}面</span>
              <b>${esc(c.name)}</b>
              <span class="wr-yr">${esc(c.year || '')}</span>
            </div>
            <p class="wr-pack-fact">${esc(c.fact || '')}</p>
            <div class="wr-pack-para"><span>考场论证段</span><p>${esc(c.argPara || '')}</p></div>
            <div class="wr-tags"><span class="wr-tag is-main">${esc(c.theme)}</span>${(c.tags || []).map(t => `<span class="wr-tag">${esc(t)}</span>`).join('')}</div>
          </article>`).join('')}
        </div>`;
        box.querySelectorAll('[data-pol]').forEach(b => b.onclick = () => { curPol = b.dataset.pol; paint(); });
        box.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { curTheme = b.dataset.th; paint(); });
      };
      paint();
    }, '<a class="wr-foot-lnk" href="#/writing/templates">去背功能句式 →</a>', 0, 'ls-assoc');
    document.title = '商业案例库 · 写作';
  }

  function renderFallacyCompare() {
    const items = (WB.fallacies && WB.fallacies.items) || [];
    const cats = [...new Set(items.map(x => x.category).filter(Boolean))];
    let curCat = 'all';

    mountFrame('论证漏洞拆解对比', '#/writing', function (box) {
      const paint = () => {
        const list = items.filter(x => curCat === 'all' || x.category === curCat);
        box.innerHTML = `<div class="wr-flt">
          <button type="button" class="${curCat === 'all' ? 'on' : ''}" data-cat="all">全部 (${items.length})</button>
          ${cats.map(c => `<button type="button" class="${curCat === c ? 'on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>
        <div class="wr-pack-list">
          ${list.map(f => {
            const cmp = f.compare || {};
            return `<article class="wr-pack-card">
              <div class="wr-pack-top">
                <span class="wr-kind lz">${esc(f.category || '漏洞')}</span>
                <b>${esc(f.name)}</b>
              </div>
              <div class="wr-pack-sub"><b>触发特征：</b>${(f.triggers || []).map(esc).join('；')}</div>
              ${(f.skeletons || []).length ? `<div class="wr-skels">${f.skeletons.map((s, i) => `<p><b>骨架 ${i + 1}：</b>${esc(s)}</p>`).join('')}</div>` : ''}
              ${cmp.quote ? `<div class="wr-cmp-box">
                <div class="wr-cmp-src">${esc(cmp.src || '')}：${esc(cmp.quote)}</div>
                <div class="wr-cmp-grid">
                  <div class="wr-cmp-low"><b>低分敷衍</b><p>${esc(cmp.lowScore || '')}</p><small>${esc(cmp.lowWhy || '')}</small></div>
                  <div class="wr-cmp-hi"><b>高分拆透</b><p>${esc(cmp.highScore || '')}</p></div>
                </div>
              </div>` : ''}
            </article>`;
          }).join('')}
        </div>`;
        box.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { curCat = b.dataset.cat; paint(); });
      };
      paint();
    }, '<a class="wr-foot-lnk" href="#/writing">回真题实战 →</a>', 0, 'lz-ideas');
    document.title = '漏洞对比拆解 · 写作';
  }

  function renderShentiTraps() {
    const items = (WB.traps && WB.traps.items) || [];
    const types = [...new Set(items.map(x => x.type).filter(Boolean))];
    let curType = 'all';
    const opened = new Set();

    mountFrame('审题立意快测', '#/writing', function (box) {
      const paint = () => {
        const list = items.filter(x => curType === 'all' || x.type === curType);
        box.innerHTML = `<div class="wr-flt">
          <button type="button" class="${curType === 'all' ? 'on' : ''}" data-tp="all">全部 (${items.length})</button>
          ${types.map(t => `<button type="button" class="${curType === t ? 'on' : ''}" data-tp="${esc(t)}">${esc(t)}</button>`).join('')}
        </div>
        <div class="wr-pack-list">
          ${list.map(it => {
            const isOpen = opened.has(it.id);
            return `<article class="wr-pack-card">
              <div class="wr-pack-top">
                <span class="wr-kind ls">${esc(it.type)}</span>
                <b>${esc(it.title)}</b>
                <span class="wr-yr">${esc(it.src || '')}</span>
              </div>
              <p class="wr-pack-fact">${esc(it.material || '')}</p>
              <button type="button" class="wr-trap-tog" data-open="${esc(it.id)}">${isOpen ? '收起立意与雷区' : '查看精准立意与偏题雷区'}</button>
              ${isOpen ? `<div class="wr-trap-ans">
                <div class="wr-trap-good"><b>高分立意</b>${(it.goodTheses || []).map(g => `<p>${esc(g)}</p>`).join('')}</div>
                <div class="wr-trap-bad"><b>偏题雷区</b>${(it.traps || []).map(tr => `<p><span>误读：${esc(tr.wrong)}</span><small>原因：${esc(tr.why)}</small></p>`).join('')}</div>
              </div>` : ''}
            </article>`;
          }).join('')}
        </div>`;
        box.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { curType = b.dataset.tp; paint(); });
        box.querySelectorAll('[data-open]').forEach(b => b.onclick = () => {
          const id = b.dataset.open;
          if (opened.has(id)) opened.delete(id); else opened.add(id);
          paint();
        });
      };
      paint();
    }, '<a class="wr-foot-lnk" href="#/writing/cases">配套商业案例 →</a>', 0, 'ls-shenti');
    document.title = '审题快测 · 写作';
  }

  function renderTemplates() {
    const groups = (WB.templates && WB.templates.groups) || [];
    let curId = groups[0] ? groups[0].id : '';

    mountFrame('功能段落句式库', '#/writing', function (box) {
      const paint = () => {
        const g = groups.find(x => x.id === curId) || groups[0];
        if (!g) { box.innerHTML = '<div class="wr-empty">暂无模板数据</div>'; return; }
        box.innerHTML = `<div class="wr-flt">
          ${groups.map(x => `<button type="button" class="${x.id === g.id ? 'on' : ''}" data-gid="${esc(x.id)}">${esc(x.name.replace(/（.*）/, ''))}</button>`).join('')}
        </div>
        <div class="wr-fintro">${esc(g.desc || '')}</div>
        <div class="wr-pack-list">
          ${(g.items || []).map(it => `<article class="wr-pack-card">
            <div class="wr-pack-top"><b>${esc(it.scene || '')}</b></div>
            <div class="wr-tpl-pat">${esc(it.pattern || '').replace(/【([^】]+)】/g, '<em>【$1】</em>')}</div>
            <div class="wr-pack-para"><span>真题示范</span><p>${esc(it.example || '')}</p></div>
          </article>`).join('')}
        </div>`;
        box.querySelectorAll('[data-gid]').forEach(b => b.onclick = () => { curId = b.dataset.gid; paint(); });
      };
      paint();
    }, '<a class="wr-foot-lnk" href="#/writing/traps">去测审题防偏 →</a>', 0, 'ls-shenti');
    document.title = '功能段落句式 · 写作';
  }

  window.addEventListener('hashchange', function () {
    if ((location.hash || '').indexOf('#/writing') !== 0) { dropPg(); document.title = 'avanger'; }
  });
})();
