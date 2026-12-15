'use strict';
window.FieldGuanzong = (() => {
  const PART_NAME = { lz: '论证有效性分析', ls: '论说文' };

  const arr = v => Array.isArray(v) ? v : [];
  const txt = v => v == null ? '' : String(v);
  const E = s => {
    const t = s == null ? '' : String(s);
    if (typeof esc === 'function') return esc(t);
    return t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  };

  function btn(ctx, label, cls, value) {
    if (ctx && typeof ctx.button === 'function') {
      return ctx.button('lesson', label, cls || '', value || '');
    }
    return '<button type="button" class="' + E(cls || '') + '" data-do="lesson" data-v="' + E(value || '') + '">' + label + '</button>';
  }

  function featureCard(ctx, source, title, cue, actions) {
    if (ctx && typeof ctx.feature === 'function') {
      return ctx.feature(source, title, cue, actions);
    }
    return '<section class="fb-feature"><small>' + E(source) + '</small><h1>' + E(title) +
      '</h1><p>' + E(cue) + '</p><div class="fb-actions">' + actions + '</div></section>';
  }

  function section(title, meta, body, cls) {
    const metaHtml = meta ? '<span class="gz-sec-meta">' + E(meta) + '</span>' : '';
    return '<section class="gz-section' + (cls ? ' ' + cls : '') + '">' +
      '<div class="gz-sec-head"><h2>' + E(title) + '</h2>' + metaHtml + '</div>' +
      body + '</section>';
  }

  function backBar(ctx, source) {
    return '<div class="fb-line gz-back">' +
      btn(ctx, '‹ 写作目录', 'fb-link', 'back') +
      '<span>' + E(source) + '</span></div>';
  }

  function yearLabel(it) {
    if (it && it.y) return String(it.y) + ' 年';
    return '模拟' + (it && it.n ? ' ' + it.n : '');
  }

  function sourceLabel(it) {
    const pn = PART_NAME[it.part] || '写作';
    if (it.y) return yearLabel(it) + ' · ' + (it.kind || '') + ' · ' + pn;
    return yearLabel(it) + ' · ' + pn;
  }

  const isRead = (readMap, id) => !!(readMap && readMap[id]);
  const byYearDesc = (a, b) => ((b.y || 0) - (a.y || 0)) || ((a.n || 0) - (b.n || 0));

  function homeHtml(ctx) {
    const c = ctx || {};
    const part = c.part === 'ls' ? 'ls' : 'lz';
    const pn = PART_NAME[part];
    const readMap = c.read || {};
    const items = arr(window.WR && window.WR.items).filter(it => it && it.part === part);
    if (!items.length) {
      return '<div class="fb-line"><h2>管综写作</h2></div><p class="fb-note">写作真题数据尚未载入，请稍后再试。</p>';
    }

    const gItems = items.filter(it => it.kind === '管综').sort(byYearDesc);
    const jItems = items.filter(it => it.kind === '经综').sort(byYearDesc);
    const mItems = items.filter(it => it.kind === '模拟').sort(byYearDesc);
    const allSorted = gItems.concat(jItems, mItems);
    const next = gItems.find(it => !isRead(readMap, it.id)) || gItems[0] || allSorted[0];
    const nextId = next ? next.id : '';

    const fastActions = part === 'lz'
      ? btn(c, '看 4+4 模板 →', 'fb-go', 'wmethod:lz') +
        btn(c, '漏洞速测 →', 'fb-alt', 'wquiz:lz')
      : btn(c, '看模板与结构 →', 'fb-go', 'wmethod:ls') +
        (nextId ? btn(c, '看一篇范文 →', 'fb-alt', 'wlesson:' + nextId) : '');
    const feature = part === 'lz'
      ? featureCard(c, '论证有效性分析 · 速成', '4+4 骨架 + 七类漏洞',
          '考场只做三件事：圈连词 → 套漏洞类型 → 按骨架写四段。先背模板和万能理由，再拿真题练找漏洞。',
          fastActions)
      : featureCard(c, '论说文 · 速成', '审题立意 + 四种结构',
          '标题用原词+价值；正文三段按结构展开，过渡与论证句直接套四招。',
          fastActions);

    const kinds = '<div class="fb-tabs fb-kinds gz-kinds" aria-label="写作题型">' +
      btn(c, '论证有效性分析', part === 'lz' ? 'active' : '', 'wkind:lz') +
      btn(c, '论说文', part === 'ls' ? 'active' : '', 'wkind:ls') +
      '</div>';

    const method = (window.WR_METHOD && window.WR_METHOD[part]) || {};
    const methodSummary = txt(method.summary) || (part === 'lz'
      ? '万能理由、拆解步骤、七类漏洞与 4+4 成文模板。'
      : '审题立意、材料类型、四种结构与 4+4 成文模板。');
    const methodActions = '<div class="gz-method-actions">' +
      btn(c, '打开方法 →', 'fb-go', 'wmethod:' + part) +
      (part === 'lz' ? btn(c, '漏洞速测 →', 'fb-alt', 'wquiz:lz') : '') +
      '</div>';
    const methodCard = '<section class="gz-method-card gz-method-compact">' +
      '<div class="gz-method-copy">' +
      '<small>方法速查 · ' + E(pn) + '</small>' +
      '<h2>' + (part === 'lz' ? '方法 · 万能理由与模板' : '方法 · 审题与结构') + '</h2>' +
      '<p>' + E(methodSummary) + '</p>' +
      '</div>' +
      methodActions +
      '</section>';

    const rowHtml = it => {
      const read = isRead(readMap, it.id);
      const code = it.y ? String(it.y) : ('模拟' + (it.n || ''));
      const label = '<span class="fb-code">' + E(code) + '</span>' +
        '<strong>' + E(it.title || '未命名') + '</strong>' +
        '<span class="gz-state' + (read ? ' is-read' : '') + '">' + (read ? '已读' : '未读') + '　›</span>';
      return btn(c, label, 'fb-row fb-volume gz-row' + (read ? ' is-read' : ''), E('wlesson:' + it.id));
    };

    const groupBlock = (title, meta, list) => {
      if (!list.length) return '';
      return '<div class="fb-line gz-list-head"><h2>' + E(title) + '</h2><span>' + E(meta) + '</span></div>' +
        '<div class="fb-group gz-list">' + list.map(rowHtml).join('') + '</div>';
    };

    const readG = gItems.filter(it => isRead(readMap, it.id)).length;
    const totalG = gItems.length;
    const pct = totalG ? Math.round(readG / totalG * 100) : 0;

    const lists = groupBlock('管综真题 · 2021–2026', readG + ' / ' + totalG + ' 已读', gItems) +
      groupBlock('经综真题 · 2021–2026', jItems.length + ' 篇', jItems) +
      groupBlock('模拟练习', mItems.length + ' 篇', mItems);

    const progress = '<section class="gz-progress" aria-label="管综真题进度">' +
      '<div class="gz-progress-top"><strong>管综真题已读</strong><span>' + readG + ' / ' + totalG + '</span></div>' +
      '<div class="gz-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' +
      '</section>';

    const note = '<p class="fb-note">管综真题 ' + gItems.length + ' 篇 · 经综真题 ' + jItems.length +
      ' 篇 · 模拟 ' + mItems.length + ' 篇。每篇含材料全文、' +
      (part === 'lz' ? '漏洞定位' : '审题立意与结构思路') +
      '和参考范文；点「方法 · 万能理由」可随时回看。</p>';

    return feature + kinds + methodCard + lists + progress + note;
  }

  function lzChips(it) {
    const chips = arr(it.chips);
    if (!chips.length) return '';
    return '<div class="gz-chips"><span class="gz-chip-label">漏洞类型</span>' +
      chips.map(x => '<span class="gz-chip">' + E(x) + '</span>').join('') + '</div>';
  }

  function lsKeybox(it) {
    const kw = txt(it.kw), rel = txt(it.rel);
    if (!kw && !rel) return '';
    return '<dl class="gz-keybox">' +
      (kw ? '<div><dt>核心词</dt><dd>' + E(kw) + '</dd></div>' : '') +
      (rel ? '<div><dt>关系</dt><dd>' + E(rel) + '</dd></div>' : '') +
      '</dl>';
  }

  function materialBlock(it) {
    const mat = arr(it.material);
    if (!mat.length) return '';
    return '<details class="gz-fold gz-block-fold"><summary>材料原文<small>' + mat.length + ' 段 · 点开读题</small></summary>' +
      '<article class="gz-paper gz-material">' +
      mat.map(p => '<p>' + E(p) + '</p>').join('') +
      '</article></details>';
  }

  function lzPoints(it) {
    const points = arr(it.points);
    const body = points.length ? '<ol class="gz-points">' + points.map((p, i) => {
      const pair = arr(p);
      const type = txt(pair[0]) || '推理不当';
      const analysis = txt(pair[1]);
      return '<li class="gz-point">' +
        '<div class="gz-point-head"><span class="gz-point-no">' + String(i + 1).padStart(2, '0') +
        '</span><span class="gz-chip">' + E(type) + '</span></div>' +
        (analysis ? '<p>' + E(analysis) + '</p>' : '') +
        '</li>';
    }).join('') + '</ol>' : '<p class="fb-note">暂无漏洞拆解。</p>';
    return '<details class="gz-fold gz-block-fold" open><summary>漏洞定位<small>' + points.length + ' 处 · 对照错误类型</small></summary>' + body + '</details>';
  }

  function kvOrPara(s) {
    const m = s.match(/^([^：:]{2,12})[：:]\s*([\s\S]*)$/);
    if (m && !/[。；，,;]/.test(m[1]) && m[2]) {
      return '<div class="gz-kv"><span class="gz-kv-k">' + E(m[1]) + '</span><p>' + E(m[2]) + '</p></div>';
    }
    return '<p class="gz-para">' + E(s) + '</p>';
  }

  function richItem(raw) {
    const s = txt(raw).trim();
    if (!s) return '';
    const m = s.match(/^(\d+)[.、．]\s*([\s\S]*)$/);
    if (m) {
      const rest = m[2];
      const isTitle = rest.length <= 14 && !/[。；;]/.test(rest);
      return '<div class="gz-step' + (isTitle ? ' is-title' : '') + '">' +
        '<span class="gz-step-no">' + E(m[1]) + '</span>' +
        '<div class="gz-step-body">' + (isTitle ? '<h3>' + E(rest) + '</h3>' : kvOrPara(rest)) + '</div>' +
        '</div>';
    }
    return kvOrPara(s);
  }

  function proseSection(title, list) {
    const items = arr(list);
    if (!items.length) return '';
    return '<details class="gz-fold gz-block-fold"><summary>' + E(title) + '<small>' + items.length + ' 条 · 点开速查</small></summary>' +
      '<div class="gz-prose">' + items.map(richItem).join('') + '</div></details>';
  }

  function essayBlock(essay) {
    if (!essay || typeof essay !== 'object') return '';
    const paras = arr(essay.paras);
    if (!paras.length && !essay.title) return '';
    const count = essay.count != null && essay.count !== ''
      ? String(essay.count)
      : String(paras.join('').length);
    return '<details class="gz-fold gz-block-fold"><summary>成文示范（范文）<small>' +
      E(count) + ' 字 · 点开看整篇</small></summary>' +
      '<article class="gz-paper gz-essay">' +
      (essay.title ? '<h3 class="gz-essay-title">' + E(essay.title) + '</h3>' : '') +
      '<div class="gz-essay-body">' + paras.map(p => '<p>' + E(p) + '</p>').join('') + '</div>' +
      '</article></details>';
  }

  function lessonHtml(id, ctx) {
    const c = ctx || {};
    const items = arr(window.WR && window.WR.items);
    const it = items.find(x => x && x.id === id);
    if (!it) {
      return backBar(c, '写作') + '<p class="fb-note">未找到这篇真题，可能数据尚未载入。</p>';
    }
    const pn = PART_NAME[it.part] || '写作';
    const meta = sourceLabel(it);
    const hero = '<header class="gz-hero">' +
      '<p class="gz-kicker">' + E(meta) + '</p>' +
      '<h1>' + E(it.title || '') + '</h1>' +
      (it.part === 'lz' ? lzChips(it) : lsKeybox(it)) +
      '</header>';
    const body = materialBlock(it) +
      (it.part === 'lz'
        ? lzPoints(it)
        : proseSection('审题立意', it.shenti) + proseSection('结构思路', it.silu)) +
      essayBlock(it.essay);
    return backBar(c, meta) + hero + body;
  }

  function ironBlock(text, tag) {
    const s = txt(text);
    if (!s) return '';
    return '<div class="gz-iron"><span class="gz-iron-tag">' + E(tag || '铁律') +
      '</span><p>' + E(s) + '</p></div>';
  }

  function connectorsBlock(conn) {
    if (!conn || typeof conn !== 'object') return '';
    const full = arr(conn.full), concl = arr(conn.concl);
    if (!full.length && !concl.length) return '';
    const chips = list => list.map(x => '<span class="gz-conn-chip">' + E(x) + '</span>').join('');
    return '<details class="gz-fold"><summary>推理连词速查</summary><div class="gz-conn">' +
      (full.length ? '<h4>完整句式（' + full.length + '）</h4><div class="gz-conn-chips">' + chips(full) + '</div>' : '') +
      (concl.length ? '<h4>结论连词（' + concl.length + '）</h4><div class="gz-conn-chips">' + chips(concl) + '</div>' : '') +
      '</div></details>';
  }

  function reasonsBlock(reasons) {
    if (!reasons || typeof reasons !== 'object') return '';
    const groups = arr(reasons.groups);
    if (!groups.length) return '';
    const body = groups.map(g => {
      const rows = arr(g && g.rows).map(r => {
        const a = arr(r);
        return '<tr><th scope="row">' + E(a[0]) + '</th><td>' + E(a[1]) + '</td></tr>';
      }).join('');
      if (!rows) return '';
      const label = txt(g && g.name) || '万能理由';
      return '<div class="gz-reason-group">' +
        '<h3>' + E(label) + '</h3>' +
        '<div class="gz-table-wrap" role="region" aria-label="' + E(label) + '" tabindex="0">' +
        '<table class="gz-table gz-reasons"><thead><tr><th>维度</th><th>常用角度 / 关键词</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div></div>';
    }).join('');
    if (!body) return '';
    const maskBtn = '<div class="gz-mask-bar">' +
      '<button type="button" class="gz-mask-btn fb-link" data-do="lesson" data-v="wmask">遮住答案自测</button>' +
      '</div>';
    const note = reasons.note ? '<p class="gz-lead gz-reason-note">' + E(reasons.note) + '</p>' : '';
    return section(txt(reasons.title) || '论证有效性分析 · 常用万能理由', '万能理由',
      maskBtn + note + body, 'gz-method-key');
  }

  function demosBlock(demos) {
    const list = arr(demos);
    if (!list.length) return '';
    const body = list.map(d => {
      const mat = arr(d.material);
      const paras = arr(d.paras);
      const title = txt(d.title) || '实战示范';
      const tag = d.tag ? '<span class="gz-demo-tag">' + E(d.tag) + '</span>' : '';
      const matBlock = mat.length
        ? '<details class="gz-subfold"><summary>示范材料</summary><div class="gz-material">' +
          mat.map(p => '<p>' + E(p) + '</p>').join('') + '</div></details>'
        : '';
      const essay = (d.essayTitle || paras.length)
        ? '<h3 class="gz-essay-title">' + E(d.essayTitle || '') + '</h3>' +
          '<div class="gz-essay-body">' + paras.map(p => '<p>' + E(p) + '</p>').join('') + '</div>'
        : '';
      return '<details class="gz-demo"><summary><span>' + E(title) + '</span>' + tag +
        '</summary><div class="gz-demo-body">' + matBlock + essay + '</div></details>';
    }).join('');
    return section('实战示范', list.length + ' 篇', '<div class="gz-demos">' + body + '</div>');
  }

  function lzMethod(M) {
    const parts = [];
    parts.push(reasonsBlock(window.FieldWriting && window.FieldWriting.reasons));

    const steps = arr(M.steps);
    if (steps.length) {
      const cards = steps.map(s => '<article class="gz-step-card">' +
        '<div class="gz-step-top"><span class="gz-num">' + E(s.no) + '</span>' +
        '<span class="gz-time">' + E(s.time) + '</span></div>' +
        '<h3>' + E(s.title) + '</h3><p>' + E(s.desc) + '</p></article>').join('');
      parts.push(section('做题步骤', steps.length + ' 步',
        '<div class="gz-steps">' + cards + '</div>' + connectorsBlock(M.connectors)));
    }

    const types = arr(M.sevenTypes);
    if (types.length) {
      const cards = types.map(t => '<article class="gz-type">' +
        '<div class="gz-type-head"><span class="gz-badge">' + E(t.code) + '</span>' +
        '<h3>' + E(t.name) + '</h3><span class="gz-tag">' + E(t.lesion) + '</span></div>' +
        '<p class="gz-type-cue">' + E(t.cue) + '</p>' +
        '<p class="gz-type-how"><b>拆法</b>' + E(t.how) + '</p>' +
        '<p class="gz-type-ex"><b>例</b>' + E(t.ex) + '</p></article>').join('');
      parts.push(section('七类漏洞', types.length + ' 类', '<div class="gz-grid gz-types">' + cards + '</div>'));
    }

    const treasures = arr(M.fourTreasures);
    if (treasures.length) {
      const cards = treasures.map(t => '<article class="gz-treasure">' +
        '<div class="gz-treasure-head"><span class="gz-num">' + E(t.no) + '</span>' +
        '<h3>' + E(t.name) + '</h3><span class="gz-tag">' + E(t.tag) + '</span></div>' +
        '<p class="gz-treasure-cue">' + E(t.cue) + '</p>' +
        '<p>' + E(t.desc) + '</p>' +
        '<p class="gz-type-ex"><b>例</b>' + E(t.ex) + '</p></article>').join('');
      parts.push(section('反驳四宝', treasures.length + ' 招',
        '<div class="gz-grid gz-treasures">' + cards + '</div>'));
    }

    if (M.structure && typeof M.structure === 'object') {
      const st = M.structure;
      const rows = arr(st.rows).map(r => {
        const a = arr(r);
        return '<tr><th scope="row">' + E(a[0]) + '</th><td>' + E(a[1]) + '</td><td>' + E(a[2]) + '</td></tr>';
      }).join('');
      const table = rows ? '<div class="gz-table-wrap" role="region" aria-label="论证有效性分析结构模板" tabindex="0">' +
        '<table class="gz-table gz-struct-table"><thead><tr><th>部分</th><th>篇幅</th><th>模板</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>' : '';
      const tips = arr(st.tips).length
        ? '<ul class="gz-tips">' + arr(st.tips).map(t => '<li>' + E(t) + '</li>').join('') + '</ul>'
        : '';
      const lead = st.principle ? '<p class="gz-lead gz-section-lead">' + E(st.principle) + '</p>' : '';
      if (lead || table || tips) parts.push(section('结构模板', '4+4 原则', lead + table + tips));
    }

    if (M.comboRule && typeof M.comboRule === 'object') {
      const cr = M.comboRule;
      const pts = arr(cr.points).length
        ? '<ol class="gz-ol">' + arr(cr.points).map(x => '<li>' + E(x) + '</li>').join('') + '</ol>'
        : '';
      const when = cr.when ? '<p>' + E(cr.when) + '</p>' : '';
      if (when || pts) parts.push(section('组合反驳', '', '<div class="gz-callout">' + when + pts + '</div>'));
    }

    if (M.ironRule) {
      parts.push('<section class="gz-section">' + ironBlock(M.ironRule, '铁律') + '</section>');
    }

    parts.push(demosBlock(M.demos));
    return parts.join('');
  }

  function lsMethod(M) {
    const parts = [];

    const shentiSteps = arr(M.shentiSteps);
    if (shentiSteps.length) {
      const cards = shentiSteps.map(s => '<article class="gz-step-card">' +
        '<h3>' + E(s.step) + '</h3><p>' + E(s.desc) + '</p></article>').join('');
      parts.push(section('审题三步', shentiSteps.length + ' 步', '<div class="gz-steps">' + cards + '</div>'));
    }

    if (M.originRule && typeof M.originRule === 'object') {
      const o = M.originRule;
      const wrong = arr(o.wrongList);
      const wrongHtml = wrong.length
        ? '<div class="gz-wrong"><h3>跑题黑名单</h3><div class="gz-chips">' +
          wrong.map(x => '<span class="gz-chip gz-chip-bad">' + E(x) + '</span>').join('') +
          '</div></div>'
        : '';
      const bestHtml = o.bestThesis
        ? '<div class="gz-best"><h3>最稳妥立意</h3><p>' + E(o.bestThesis) + '</p></div>'
        : '';
      const rule = o.rule ? ironBlock(o.rule, '铁律') : '';
      const demoTitle = o.demoTitle ? '<p class="gz-subnote">' + E(o.demoTitle) + '</p>' : '';
      const origin = (wrongHtml || bestHtml) ? '<div class="gz-origin">' + wrongHtml + bestHtml + '</div>' : '';
      const body = rule + demoTitle + origin;
      if (body) parts.push(section('审题铁律', wrong.length ? wrong.length + ' 个反例' : '', body));
    }

    const mtypes = arr(M.materialTypes);
    if (mtypes.length) {
      const cards = mtypes.map(t => '<article class="gz-type">' +
        '<div class="gz-type-head"><h3>' + E(t.name) + '</h3></div>' +
        '<p>' + E(t.rule) + '</p>' +
        (t.ex ? '<p class="gz-type-ex"><b>例</b>' + E(t.ex) + '</p>' : '') +
        '</article>').join('');
      parts.push(section('材料类型', mtypes.length + ' 类', '<div class="gz-grid gz-mtypes">' + cards + '</div>'));
    }

    const structs = arr(M.fourStructs);
    if (structs.length) {
      const cards = structs.map(s => '<article class="gz-struct">' +
        '<div class="gz-type-head"><h3>' + E(s.name) + '</h3>' +
        (s.fit ? '<span class="gz-tag">' + E(s.fit) + '</span>' : '') + '</div>' +
        '<ol class="gz-flow">' +
        [s.p1, s.p2, s.p3].filter(Boolean).map(x => '<li>' + E(x) + '</li>').join('') +
        '</ol>' +
        (s.note ? '<p class="gz-struct-note">' + E(s.note) + '</p>' : '') +
        '</article>').join('');
      parts.push(section('四种结构', structs.length + ' 种',
        '<div class="gz-grid gz-structs">' + cards + '</div>'));
    }

    if (M.paraRule && typeof M.paraRule === 'object') {
      const pr = M.paraRule;
      const rows = arr(pr.rows).map(r => {
        const a = arr(r);
        return '<tr><th scope="row">' + E(a[0]) + '</th><td>' + E(a[1]) + '</td><td>' + E(a[2]) + '</td></tr>';
      }).join('');
      const table = rows ? '<div class="gz-table-wrap" role="region" aria-label="论说文段落模板" tabindex="0">' +
        '<table class="gz-table gz-struct-table"><thead><tr><th>部分</th><th>篇幅</th><th>写法</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>' : '';
      const lead = pr.principle ? '<p class="gz-lead gz-section-lead">' + E(pr.principle) + '</p>' : '';
      if (lead || table) parts.push(section('段落模板', '4+4 原则', lead + table));
    }

    const moves = arr(M.fourMoves);
    if (moves.length) {
      const cards = moves.map(m => {
        const neg = m.polarity === 'neg';
        return '<article class="gz-move ' + (neg ? 'is-neg' : 'is-pos') + '">' +
          '<div class="gz-type-head"><span class="gz-badge">' + (neg ? '反' : '正') + '</span>' +
          '<h3>' + E(m.label) + '</h3></div>' +
          (m.formula ? '<p class="gz-formula">' + E(m.formula) + '</p>' : '') +
          (m.desc ? '<p>' + E(m.desc) + '</p>' : '') +
          (m.sample ? '<p class="gz-sample">' + E(m.sample) + '</p>' : '') +
          '</article>';
      }).join('');
      parts.push(section('论证四招', moves.length + ' 招', '<div class="gz-grid gz-moves">' + cards + '</div>'));
    }

    parts.push(demosBlock(M.demos));
    return parts.join('');
  }

  function methodHtml(part, ctx) {
    const c = ctx || {};
    const p = part === 'ls' ? 'ls' : 'lz';
    const pn = PART_NAME[p];
    const M = (window.WR_METHOD && window.WR_METHOD[p]) || {};
    const head = backBar(c, pn + ' · 方法');
    if (!M || !Object.keys(M).length) {
      return head + '<p class="fb-note">方法数据尚未载入，请稍后再试。</p>';
    }
    const summary = M.summary ? '<p class="gz-lead">' + E(M.summary) + '</p>' : '';
    const hero = '<header class="gz-hero gz-method-hero">' +
      '<p class="gz-kicker">方法 · ' + E(pn) + '</p>' +
      '<h1>' + (p === 'lz' ? '论证有效性分析 · 方法' : '论说文 · 方法') + '</h1>' +
      summary + '</header>';
    return head + hero + (p === 'lz' ? lzMethod(M) : lsMethod(M));
  }

  return { homeHtml, lessonHtml, methodHtml };
})();
