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
    const source = /按核心句式|高分范文/.test(raw) ? '仿写示范' : '参考范文';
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
    const filled = String(d.s).replace(/_{2,}(?:\s+_{2,})*/, String(d.a == null ? '' : d.a));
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
    '<div class="fb-line ew-topbar">' + btn(ctx, '‹ '+(ctx?.previous||'写作目录'), 'fb-link', 'back') +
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

  // 先判断写作任务，再找范文中真正值得迁移的句子。
  const routes = {
    'l-play2025':['邀请','介绍短剧和邀请参演是两个任务。先交代改编来源，再把对方的特长和一个具体角色连起来。','Would you like to play the lead role in our adaptation of Journey to the West?','c2','p8'],
    'l-invite2018':['邀请','毕业典礼有时间、地点，还要明确希望专家做什么。把发言主题写进邀请句。','We would be delighted if you could share your experience with our graduates.','c2','p8'],
    'l-food2022':['邀请','美食节的亮点要让收信人感兴趣。写一项能亲自参与的活动，再询问能否到场。','You can learn to make dumplings with students from different regions.','c2','p8'],
    'l-sale2013':['活动通知','义卖信先讲帮助谁，再列同学可以捐什么、送到哪里。','Please bring any books you wish to donate to the student center by Friday.','c2','p9'],
    'l-debate2019':['活动安排','题目问主题和安排。主题写成能辩论的问题，再说明两方怎样展开。','Each team will have three minutes to present its opening argument.','c2','p8'],
    'l-intro2017':['回复','先回应来信，再把宽泛的中国文化缩成演讲能讲清的一件事。','I plan to focus on how tea is served to guests in different parts of China.','c1','p12'],
    'l-reco2017':['推荐','两处景点各给一个不同理由。把理由和对方的兴趣联系起来。','If you are interested in imperial architecture, the Palace Museum is well worth a visit.','c3','p12'],
    'l-reco2023':['推荐','先写展览里能体验的具体项目，再解释为什么这位朋友会喜欢。','Since you enjoy programming, you might like the workshop on controlling a robotic arm.','c3','p12'],
    'l-complaint2012':['投诉','写清买了什么、哪里坏、影响是什么，末尾只提一个明确诉求。','The dictionary shuts down whenever I try to look up a word.','c8','p7'],
    'l-sugg2009':['建议','先表明对禁塑的态度，再给商家或顾客一个可操作的替代方案。','Shops could offer reusable bags at a small discount.','c4','p7'],
    'l-apply':['申请','从申请条件倒推证据。写做过什么，说明它如何证明你合适。','My experience as a volunteer tutor has prepared me to work with students from different backgrounds.','c7','p8'],
    'l-apolog2008':['道歉','先承认忘还 CD，再说哪天、用什么方式归还。解释原因不能代替补救。','I will send it back by express mail tomorrow and cover the postage.','c5','p7'],
    'l-notice2020':['告示','学校活动招募要写任务、条件、报名办法。告示面向多人，不用私人信件的称呼。','To sign up, please email your name and availability to the student union by Friday.','c2','p8','x2'],
    'l-camp2015':['告示','先写夏令营需要做什么，再反推志愿者要求。最后给出报名截止日。','Volunteers will lead group activities and help children practice English.','c7','p8','x2'],
    'l-minutes':['纪要','把讨论内容和最终决定分开。用过去时记结果，写清谁负责哪项工作。','The committee agreed to use the proceeds to buy books for children in need.','c2','p9','x3'],
    'l-memo':['备忘录','先列收件人和主题，再写一项成员从今天起可以执行的行动。','Please bring your own cup to our weekly meetings.','c4','p9','x4'],
    'l-thanks2010':['感谢与邀请','点名对方做过的事和实际帮助，再发出具体邀请。两个任务各留一句。','Without your guidance, I would have found it much harder to settle in.','c6','p6'],
    'l-reply2016':['回复与建议','先回应翻译学习的困难，再给一个能每天执行的练习和检查方法。','Try translating a short paragraph each day and comparing it with a published version.','c4','p7'],
    'l-inquire':['询问','把想知道的信息拆成两个可直接回答的问题。间接问句用陈述语序。','Could you tell me when tickets will go on sale and whether students can get a discount?','c8','p7'],
    'l-survey2024':['建议与询问','先提调查地点或分工，再问搭档的意见。别把合作邮件写成单方面通知。','I suggest we photograph the buildings first. Could you interview the local residents?','c4','p7'],
    'l-con2011':['祝贺与建议','先祝贺录取，点出对方为此付出的努力，再给一条大学生活建议。','Your hard work has paid off, and I am delighted to hear the news.','c8','p6'],
    'l-flat2014':['生活沟通','把生活习惯写成具体时间，再询问室友的偏好，给协商留余地。','I usually go to bed at eleven. Would that work for you?','c1','p6'],
    's-elder2025':['多选调查','看电视和散步的比例相加已超过 100%。按受访者分别报告活动，不能写成互斥的时间份额。','Watching TV was the most popular activity, reported by 90.8% of respondents, followed by walking at 68.3%.','c10','p2'],
    's-labor':['多选调查','一人可报告多种收获。先并列知识和能力两项，再解释为什么实践能把知识转成技能。','Over four in five students reported an improvement in their practical skills.','c10','p10'],
    's-ex2021':['多选调查','题目比较锻炼方式。找最常见的两项，从场地、器材或时间门槛解释差异。','One possible explanation is that some activities require little equipment.','c10','p3'],
    's-parttime2013':['分组比较','横轴是不同年级。比较大一和大四，不把横向调查写成同一批学生四年的变化。','Seniors were more likely than freshmen to have a part-time job.','c10','p10'],
    's-pay':['构成比例','先找同年的前两项，用倍数或百分点表达差距。','Mobile payments accounted for twice the share of credit card payments.','c10','p2'],
    's-commute':['构成比例','先按交通工具比较份额，再从费用、距离或换乘解释选择。','Travel time may influence how people choose to get to work.','c10','p3'],
    's-news':['构成比例','先写学生从哪里获取新闻，再解释渠道为什么适合碎片时间。','Students can check the latest headlines on their phones between classes.','c10','p10'],
    's-dining':['构成比例','先比较就餐选择，解释时紧扣上班族的午休时长与预算。','A short lunch break may make convenience a priority for office workers.','c10','p11'],
    's-spring2015':['构成比例','先看支出占比最大的项目。百分比描述预算分配，不代表每户实际花费。','The chart shows how households allocated their holiday budgets.','c10','p2'],
    's-ev':['双线变化','两条线一升一降，先核对单位和终点，再用 while 串起对照。','Sales of electric cars rose while those of fuel-powered cars fell.','c9','p1'],
    's-grad2019':['去向变化','时间只有两个节点。按去向对比占比变化，不把占比下降写成人数减少。','The proportion of graduates pursuing further study increased over the period.','c9','p1'],
    's-diet':['结构变化','先找下降最多的一类。49% 到 39% 减少了 10 个百分点。','The share of grain fell by ten percentage points.','c9','p1'],
    's-onlineedu':['规模变化','先核对人数单位，再选起点和终点。写原因时解释什么降低了上课门槛。','Online courses allow people to study without having to travel to a classroom.','c9','p4'],
    's-car2011':['份额变化','比较品牌市场份额的升降，不能由份额直接推出绝对销量。','The market share of domestic brands increased over the period.','c9','p1'],
    's-pop2014':['人口变化','抓住城乡人口两条线的方向，再判断终点是否已经交叉。','The urban population grew while the rural population declined.','c9','p1'],
    's-express2022':['总量与部分','先辨认农村业务量是全国总量的一部分。可以比较增速，不能把两者相加。','Parcel deliveries increased both nationwide and in rural areas.','c9','p4'],
    's-ev-combo':['图表与漫画','人物说的是个人体验，图表说的是市场趋势。把体验写成一种可能原因。','Lower running costs may help explain the increase in electric car sales.','c12','p5','t2'],
    's-hsr-combo':['图表与漫画','先写乘客感受，再写数据。个人评价不能直接当作所有乘客的共同态度。','The passenger’s comment illustrates one advantage of high-speed rail.','c12','p5','t2'],
    's-dream':['漫画寓意','先写人物做了什么，再从行动与困难的对照中提出观点。','The picture suggests that persistence matters most when progress seems slow.','c12','p5','t2']
  };
  function routeHtml(key,c){
    const route=routes[key];
    if(!route)return '';
    const [type,cue,line,group,task,template]=route;
    const tpl=template||(key.startsWith('l-')?'x1':'t1');
    return `<section class="fb-practice ew-route"><small>${esc(type)}　/　下笔前</small>
      <p>${esc(cue)}</p><p lang="en" class="fb-rule">${esc(line)}</p>
      <div class="fb-actions">${btn(c,'看格式','fb-link','ewtpl:'+tpl)}
        ${btn(c,'练句式','fb-link','ewdrill:'+group)}
        ${btn(c,'换题写一篇 →','fb-link','ewwrite:'+task)}</div></section>`;
  }

  function homeHtml(ctx) {
    if (ctx) lastCtx = ctx;
    const c = ctx || {};
    const kind = c.kind === 'big' ? 'big' : 'small';
    const seen = c.seen && typeof c.seen === 'object' ? c.seen : {};
    const W = data();
    const tpls = (kind === 'small' ? W.small : W.big) || [];
    const entries = kindEntries(kind);
    const infos = entries.map(([k, s]) => infoOf(k, s));
    const reals = infos.filter(i => i.isReal).sort((a, b) =>
      (Number(b.year) || 0) - (Number(a.year) || 0) || a.key.localeCompare(b.key));
    const preds = infos.filter(i => !i.isReal && i.isPred);
    const others = infos.filter(i => !i.isReal && !i.isPred);

    const feat = reals.find(i=>!seen[i.key]) || reals[0] || infos[0];

    let featureHtml = '';
    if (feat) {
      const kindName = kind === 'small' ? '小作文 · Part A' : '大作文 · Part B';
      const actions = btn(c, '看下笔示范 →', 'fb-go', 'ewsamp:' + feat.key) +
        (tpls[0] ? btn(c, '看模板', 'fb-alt', 'ewtpl:' + (routes[feat.key]?.[5]||tpls[0].id)) : '');
      const source = feat.label + '　/　' + kindName;
      const cue = routes[feat.key]?.[1] || '先读题目，再看范文怎么组织段落。';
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

    const note = '<p class="fb-note ew-note">范文用于拆解写法，词数按英文单词统计。</p>';

    return '<div class="ew-page ew-home">' + tabsHtml + (c.shortcuts||'') + featureHtml + tplHtml + realHtml + predHtml + otherHtml + note + '</div>';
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
      '<div class="ew-keybar"><span class="ew-legend">句库关联 ' + keyed.keyCount + ' / ' + keyed.total + ' · 下划线标出与句库相近的表达</span>' +
      '<label for="ewOnlyKey">只看关联句</label></div>';
    return '<div class="ew-page ew-sample-page">' + topbar(c, '范文阅读') +
      '<article class="fb-sheet fb-doc ew-sample">' +
      '<header class="ew-head-doc">' + kicker +
      '<h1 class="ew-title">' + esc(info.title) + '</h1>' + meta + '</header>' +
      routeHtml(key,c)+(keyed.keyCount ? keybar : '') +
      '<div class="ew-sample-body"><div class="ew-en">' + keyed.html + '</div>' + zhBlock(s.zh) + '</div>' +
      '<footer class="ew-foot">' + btn(c, '‹ 返回写作目录', 'fb-link', 'directory') + '</footer>' +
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
    html = html.replace(/<a href="#\/(drill|t)\/([\w-]+)"[^>]*>(.*?)<\/a>/g,
      (_,action,target,label)=>btn(c,label,'fb-link golink',(action==='drill'?'ewdrill:':'ewtpl:')+target));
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
