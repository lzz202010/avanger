'use strict';
/* 奶龙模式（Fieldbook）· 英语二写作渲染模块
   只负责把 window.WR2 渲染成 HTML，不绑定事件、不保存状态。
   接线：window.FieldEnglishWriting = { homeHtml(ctx), sampleHtml(id), tplHtml(id), coreHtml() } */
window.FieldEnglishWriting = (() => {
  let lastCtx = null;

  const esc = s => {
    const g = typeof globalThis !== 'undefined' ? globalThis : window;
    if (typeof g.esc === 'function') return g.esc(s == null ? '' : s);
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  };

  const defaultButton = (act, label, cls = '', value = '') =>
    '<button type="button" class="' + cls + '" data-do="' + act + '" data-v="' + esc(value) + '">' + label + '</button>';

  const btn = (ctx, label, cls, value) => {
    const c = ctx && typeof ctx.button === 'function' ? ctx : (lastCtx && typeof lastCtx.button === 'function' ? lastCtx : null);
    return (c ? c.button : defaultButton)('lesson', label, cls || '', value || '');
  };

  const data = () => window.WR2 || { core: [], big: [], small: [], samples: {} };
  const sampleMap = () => data().samples || {};

  const SUFFIX = /\s*[（(](?:校订版|按核心句式仿写|高分范文|原文|第一段标准示范|\d+\s*词)[）)]\s*$/;
  function cleanTitle(raw) {
    let t = String(raw == null ? '' : raw).trim();
    while (SUFFIX.test(t)) t = t.replace(SUFFIX, '').trim();
    return t;
  }
  const stripPrefix = t => String(t || '')
    .replace(/^\d{4}\s*真题\s*[·・]\s*/, '')
    .replace(/^预测\s*[·・]\s*/, '')
    .replace(/^纯漫画\s*[·・]\s*/, '')
    .trim();

  const wordCount = en => String(en || '').trim().split(/\s+/).filter(Boolean).length;

  function infoOf(key, s) {
    const raw = String(s && s.title || key);
    const title = cleanTitle(raw);
    const isReal = /真题/.test(raw);
    const isPred = /预测/.test(raw);
    const ym = raw.match(/(20\d{2})\s*真题/);
    const year = ym ? ym[1] : '';
    const kind = String(key).startsWith('l-') ? 'small' : 'big';
    const kindLabel = kind === 'small' ? '小作文' : '大作文';
    const part = kind === 'small' ? 'Part A' : 'Part B';
    const source = /按核心句式|高分范文/.test(raw) ? '仿写示范' : '标准范文';
    const label = year ? year + ' 真题' : (isPred ? '预测' : (isReal ? '真题' : (/纯漫画/.test(raw) ? '纯漫画' : '范文')));
    return {
      key: String(key), raw, title, topic: stripPrefix(title),
      year, isReal, isPred, kind, kindLabel, part, source, label,
      words: wordCount(s && s.en)
    };
  }

  const kindEntries = kind => {
    const map = sampleMap();
    return Object.keys(map).filter(k => (kind === 'small') === String(k).startsWith('l-')).map(k => [k, map[k]]);
  };

  const enParas = text => String(text || '').trim().split(/\n\s*\n/).filter(Boolean)
    .map(t => '<p lang="en">' + esc(t).replace(/\n/g, '<br>') + '</p>').join('');

  /* 必背句高亮：把 36 句 drill 的挖空句还原为完整句，规范化后与范文整句比对 */
  const normEn = s => String(s == null ? '' : s)
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”]/g, '"')
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const KEY_STOP = new Set(('the a an of to in and is are was were be been being by on at for with as that this these those ' +
    'it its we our you your they their he she his her i my me or but not so than then there here which who whom what when ' +
    'where how all any more most such only also can could may might will would shall should do does did have has had from ' +
    'into over about after before during while if because').split(' '));
  const drillKeys = () => ((data().drill) || []).filter(d => d && d.s).map(d => {
    const filled = String(d.s).replace(/_{2,}/g, String(d.a == null ? '' : d.a));
    const k = normEn(filled);
    return { k, toks: k.split(' ').filter(Boolean) };
  }).filter(x => x.k);
  function isKeySentence(norm, toks, drills) {
    if (!norm) return false;
    for (const d of drills) {
      if (d.k === norm) return true;
      if (norm.length >= 24 && d.k.length >= 24 && (norm.includes(d.k) || d.k.includes(norm))) return true;
      const dt = d.toks, nt = toks;
      for (let i = 0; i < dt.length; i++) {
        for (let j = 0; j < nt.length; j++) {
          let r = 0;
          while (i + r < dt.length && j + r < nt.length && dt[i + r] === nt[j + r]) r++;
          if (r >= 4) return true;
        }
      }
      const dc = dt.filter(t => !KEY_STOP.has(t));
      if (dc.length >= 3) {
        const ns = new Set(nt);
        let shared = 0;
        for (const t of dc) if (ns.has(t)) shared++;
        if (shared >= 3 && shared / dc.length >= 0.7) return true;
      }
    }
    return false;
  }
  function splitSentences(para) {
    const out = [];
    let start = 0;
    for (let i = 0; i < para.length; i++) {
      const ch = para[i];
      if (ch !== '.' && ch !== '!' && ch !== '?') continue;
      let j = i;
      while (j < para.length && /[.!?]/.test(para[j])) j++;
      while (j < para.length && /["'”’)\]]/.test(para[j])) j++;
      if (j < para.length && !/\s/.test(para[j])) { i = j - 1; continue; }
      if (ch === '.') {
        const before = para.slice(start, i);
        if (/\b(?:a\.m|p\.m|Mr|Mrs|Ms|Dr|St|No|etc|e\.g|i\.e)$/i.test(before)) { i = j - 1; continue; }
        if (/(?:^|[\s(])[A-Za-z]$/.test(before)) { i = j - 1; continue; }
      }
      out.push(para.slice(start, j));
      start = j;
      i = j - 1;
    }
    if (start < para.length) out.push(para.slice(start));
    return out;
  }
  function enKeyParas(text, drills) {
    const paras = String(text || '').trim().split(/\n\s*\n/).filter(Boolean);
    let keyCount = 0, total = 0;
    const html = paras.map(para => {
      const inner = splitSentences(para).map(chunk => {
        const m = chunk.match(/^(\s*)([\s\S]*?)(\s*)$/);
        const lead = m[1], core = m[2], trail = m[3];
        if (!core) return esc(chunk).replace(/\n/g, '<br>');
        const norm = normEn(core);
        const toks = norm.split(' ').filter(Boolean);
        const key = isKeySentence(norm, toks, drills);
        total++;
        if (key) keyCount++;
        return esc(lead).replace(/\n/g, '<br>') +
          '<span class="ew-sent' + (key ? ' is-key' : '') + '">' + esc(core).replace(/\n/g, '<br>') + '</span>' +
          esc(trail).replace(/\n/g, '<br>');
      }).join('');
      return '<p lang="en">' + inner + '</p>';
    }).join('');
    return { html, keyCount, total };
  }

  const zhBlock = text => {
    const body = String(text || '').trim();
    if (!body) return '';
    const paras = body.split(/\n\s*\n/).filter(Boolean)
      .map(t => '<p>' + esc(t).replace(/\n/g, '<br>') + '</p>').join('');
    return '<details class="ew-trans"><summary>看译文</summary><div class="ew-zh">' + paras + '</div></details>';
  };

  const topbar = (ctx, right) =>
    '<div class="fb-line ew-topbar">' + btn(ctx, '‹ 写作目录', 'fb-link', 'back') +
    (right ? '<span>' + esc(right) + '</span>' : '') + '</div>';

  function tplRow(ctx, item, extraCls) {
    const tag = item.tag ? '<small>' + esc(item.tag) + '</small>' : '';
    return btn(ctx,
      '<span class="fb-code ew-badge">' + esc(item.no || item.id) + '</span>' +
      '<span class="ew-row-main"><strong>' + esc(item.title || item.id) + '</strong>' + tag + '</span>' +
      '<span class="ew-chev" aria-hidden="true">›</span>',
      'fb-row ew-row ew-tpl' + (extraCls ? ' ' + extraCls : ''), 'ewtpl:' + item.id);
  }

  function sampRow(ctx, key, info, seen) {
    const read = seen && seen[key] ? '<small class="ew-read">已读</small>' : '';
    return btn(ctx,
      '<span class="fb-code ew-badge">' + esc(info.label) + '</span>' +
      '<span class="ew-row-main"><strong>' + esc(info.topic) + '</strong>' + read + '</span>' +
      '<span class="ew-wc">' + info.words + ' 词</span>' +
      '<span class="ew-chev" aria-hidden="true">›</span>',
      'fb-row ew-row ew-samp' + (seen && seen[key] ? ' is-seen' : ''), 'ewsamp:' + key);
  }

  function groupHead(title, hint) {
    return '<div class="fb-line ew-head"><h2>' + esc(title) + '</h2>' + (hint ? '<span>' + esc(hint) + '</span>' : '') + '</div>';
  }

  function homeHtml(ctx) {
    if (ctx) lastCtx = ctx;
    const c = ctx || {};
    const kind = c.kind === 'big' ? 'big' : 'small';
    const seen = c.seen && typeof c.seen === 'object' ? c.seen : {};
    const W = data();
    const tpls = (kind === 'small' ? W.small : W.big) || [];
    const entries = kindEntries(kind);
    const map = sampleMap();

    const infos = entries.map(([k, s]) => infoOf(k, s));
    const reals = infos.filter(i => i.isReal).sort((a, b) =>
      (Number(b.year) || 0) - (Number(a.year) || 0) || a.key.localeCompare(b.key));
    const preds = infos.filter(i => !i.isReal && i.isPred);
    const others = infos.filter(i => !i.isReal && !i.isPred);

    const wanted = kind === 'small' ? 'l-play2025' : 's-elder2025';
    let feat = map[wanted] ? infoOf(wanted, map[wanted]) : (reals[0] || infos[0] || null);

    let featureHtml = '';
    if (feat) {
      const kindName = kind === 'small' ? '小作文 · Part A' : '大作文 · Part B';
      const actions = btn(c, '读这篇范文 →', 'fb-go', 'ewsamp:' + feat.key) +
        (tpls[0] ? btn(c, '看模板', 'fb-alt', 'ewtpl:' + tpls[0].id) : '');
      const source = feat.label + '　/　' + kindName;
      const cue = feat.words + ' 词 · ' + feat.source + '。先通读全文找核心句，再展开译文逐段核对任务点。';
      featureHtml = typeof c.feature === 'function'
        ? c.feature(source, feat.topic, cue, actions)
        : '<section class="fb-feature"><small>' + esc(source) + '</small><h1>' + esc(feat.topic) +
          '</h1><p>' + esc(cue) + '</p><div class="fb-actions">' + actions + '</div></section>';
    }

    const tab = (k, label, pts) => btn(c,
      '<span class="ew-tab-l">' + label + '</span><span class="ew-tab-p">' + pts + '</span>',
      'ew-tab' + (kind === k ? ' active' : ''), 'ewkind:' + k);
    const tabsHtml = '<div class="fb-tabs fb-kinds ew-kinds" aria-label="写作题型">' +
      tab('small', '小作文 · Part A', '10 分') + tab('big', '大作文 · Part B', '15 分') + '</div>';

    const tplHtml = tpls.length
      ? groupHead('模板 · ' + (kind === 'small' ? '小作文' : '大作文') + ' ' + tpls.length + ' 个', '点开看格式与骨架') +
        '<div class="fb-group">' + tpls.map(x => tplRow(c, x)).join('') + '</div>'
      : '';
    const realHtml = reals.length
      ? groupHead('真题范文 · ' + reals.length + ' 篇', '按年份倒序') +
        '<div class="fb-group">' + reals.map(i => sampRow(c, i.key, i, seen)).join('') + '</div>'
      : '';
    const predHtml = preds.length
      ? groupHead('预测范文 · ' + preds.length + ' 篇', '考前练手') +
        '<div class="fb-group">' + preds.map(i => sampRow(c, i.key, i, seen)).join('') + '</div>'
      : '';
    const otherHtml = others.length
      ? groupHead('其他范文 · ' + others.length + ' 篇', '') +
        '<div class="fb-group">' + others.map(i => sampRow(c, i.key, i, seen)).join('') + '</div>'
      : '';

    const coreEntry = btn(c,
      '<span class="ew-core-ico" aria-hidden="true">Aa</span>' +
      '<span class="ew-core-main"><strong>核心句库 · ' + ((W.core || []).length || 12) + ' 组</strong>' +
      '<small>小作文骨架与素材包 · 大作文数据句、原因与收尾</small></span>' +
      '<span class="ew-chev" aria-hidden="true">›</span>',
      'ew-core-entry', 'ewcore');

    const note = '<p class="fb-note ew-note">英语二写作满分 25 分：小作文（Part A）10 分 + 大作文（Part B）15 分。范文含标准范文与仿写示范，词数按英文单词统计。</p>';

    return '<div class="ew-page ew-home">' + featureHtml + tabsHtml + tplHtml + realHtml + predHtml + otherHtml + coreEntry + note + '</div>';
  }

  function sampleHtml(id, ctx) {
    const key = String(id == null ? '' : id).replace(/^ewsamp:/, '');
    const s = sampleMap()[key];
    const c = ctx || lastCtx;
    if (!s) {
      return '<div class="ew-page">' + topbar(c, '范文阅读') +
        '<p class="fb-note">未找到这篇范文。</p></div>';
    }
    const info = infoOf(key, s);
    const kicker = '<div class="ew-kicker"><span class="ew-pill ew-pill-kind">' + esc(info.label) + '</span>' +
      '<span class="ew-pill ' + (info.source === '仿写示范' ? 'ew-pill-demo' : 'ew-pill-std') + '">' + esc(info.source) + '</span></div>';
    const meta = '<p class="ew-meta"><span>' + esc(info.kindLabel + ' · ' + info.part) + '</span>' +
      '<span class="ew-dot" aria-hidden="true">·</span><span>' + info.words + ' 词</span>' +
      '<span class="ew-dot" aria-hidden="true">·</span><span>' + esc(info.source) + '</span></p>';
    const keyed = enKeyParas(s.en, drillKeys());
    const keybar = '<input type="checkbox" id="ewOnlyKey" class="ew-only-chk">' +
      '<div class="ew-keybar"><span class="ew-legend">必背句 ' + keyed.keyCount + ' / ' + keyed.total + ' · 下划线为句库原句</span>' +
      '<label for="ewOnlyKey">只看必背句</label></div>';
    return '<div class="ew-page ew-sample-page">' + topbar(c, '范文阅读') +
      '<article class="fb-sheet fb-doc ew-sample">' +
      '<header class="ew-head-doc">' + kicker +
      '<h1 class="ew-title">' + esc(info.title) + '</h1>' + meta + '</header>' +
      keybar +
      '<div class="ew-sample-body"><div class="ew-en">' + keyed.html + '</div>' + zhBlock(s.zh) + '</div>' +
      '<footer class="ew-foot">' + btn(c, '‹ 返回写作目录', 'fb-link', 'back') + '</footer>' +
      '</article></div>';
  }

  function embeddedSample(key, ctx) {
    const s = sampleMap()[key];
    if (!s) return '';
    const info = infoOf(key, s);
    return '<div class="wsample ew-wsample">' +
      '<div class="ew-ws-head"><b>' + esc(info.title) + '</b><span>' + info.words + ' 词 · ' + esc(info.source) + '</span>' +
      btn(ctx, '打开范文 →', 'fb-link ew-ws-link', 'ewsamp:' + key) + '</div>' +
      '<div class="ew-ws-en">' + enParas(s.en) + '</div>' + zhBlock(s.zh) + '</div>';
  }

  function tplHtml(id, ctx) {
    const key = String(id == null ? '' : id).replace(/^ewtpl:/, '');
    const c = ctx || lastCtx;
    const W = data();
    const all = [].concat(W.core || [], W.big || [], W.small || []);
    const item = all.find(x => x && x.id === key);
    if (!item) {
      return '<div class="ew-page">' + topbar(c, '模板 / 句库') +
        '<p class="fb-note">未找到该模板或句库。</p></div>';
    }
    let html = String(item.html || '');
    html = html.replace(/href="#\/t\/([A-Za-z0-9_-]+)"/g, 'href="#/t/$1" data-do="lesson" data-v="ewtpl:$1"');
    html = html.replace(/href="#\/drill\/([A-Za-z0-9_-]+)"([^>]*)>/g, (m, n, rest) =>
      'href="#/t/' + n + '"' + rest.replace(/\s*data-do="[^"]*"|\s*data-v="[^"]*"/g, '') + ' data-do="lesson" data-v="ewtpl:' + n + '">');
    html = html.replace(/挖空默写/g, '查看句库');
    html = html.replace(/<div class="wsample"[^>]*data-sample="([^"]+)"[^>]*>\s*<\/div>/g, (m, k) => embeddedSample(k, c));
    const head = '<header class="ew-doc-head">' +
      '<h1 class="ew-title">' + esc(item.title || item.id) + '</h1>' +
      '<p class="ew-meta"><span class="ew-pill ew-pill-kind">' + esc(item.no || item.id) + '</span>' +
      (item.tag ? '<span class="ew-dot" aria-hidden="true">·</span><span>' + esc(item.tag) + '</span>' : '') +
      '</p></header>';
    return '<div class="ew-page ew-tpl-page">' + topbar(c, '模板 / 句库') + head +
      '<article class="fb-sheet fb-doc">' + html + '</article></div>';
  }

  function coreHtml(ctx) {
    const c = ctx || lastCtx;
    const core = data().core || [];
    const rows = core.map(x => tplRow(c, x, 'ew-core-row')).join('');
    return '<div class="ew-page ew-core-page">' + topbar(c, '核心句库') +
      '<h1 class="ew-title">核心句库 · ' + (core.length || 12) + ' 组</h1>' +
      '<p class="fb-note ew-lead">12 组背诵句覆盖小作文骨架与素材包、大作文数据句、原因与收尾。模板和范文中反复复现，先背句，再按题干拼装。</p>' +
      '<div class="fb-group">' + rows + '</div>' +
      '<p class="fb-note ew-note">每组的英文句型可直接抄进考场作文，中文注释说明用法与替换位置。</p></div>';
  }

  return { homeHtml, sampleHtml, tplHtml, coreHtml };
})();
