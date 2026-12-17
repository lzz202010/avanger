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
    const source = papers[key] ? "独立示范" : /按核心句式|高分范文/.test(raw) ? '仿写示范' : '参考范文';
    const label = extras[key] ? '拓展' : year ? year + ' 真题' : (isPred ? '预测' : (isReal ? '真题' : (/纯漫画/.test(raw) ? '纯漫画' : '范文')));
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
    'l-invite2018':['邀请','毕业典礼有时间、地点，还要明确希望专家做什么。把发言主题写进邀请句。','We would be delighted if you could share your experience with our graduates.','c2','p8'],
    'l-debate2019':['活动安排','题目问主题和安排。主题写成能辩论的问题，再说明两方怎样展开。','Each team will have three minutes to present its opening argument.','c2','p8'],
    'l-reco2017':['推荐','两处景点各给一个不同理由。把理由和对方的兴趣联系起来。','If you are interested in imperial architecture, the Palace Museum is well worth a visit.','c3','p12'],
    'l-sugg2009':['建议','先表明对禁塑的态度，再给商家或顾客一个可操作的替代方案。','Shops could offer reusable bags at a small discount.','c4','p7'],
    'l-apply':['申请','从申请条件倒推证据。写做过什么，说明它如何证明你合适。','My experience as a volunteer tutor has prepared me to work with students from different backgrounds.','c7','p8'],
    'l-apolog2008':['道歉','先承认忘还 CD，再说哪天、用什么方式归还。解释原因不能代替补救。','I will send it back by express mail tomorrow and cover the postage.','c5','p7'],
    'l-notice2020':['告示','先写目的句，再写活动两句和志愿者三句，最后联系方式与机构落款。日期写在标题下一行右侧。','This notice is written to inform the international students about the "Hope" singing competition.','c2','p8','x2'],
    'l-minutes':['纪要','全部左顶格写 Subject、Date、Location、Present，再写 The minutes are as follows: 和三个要点。','The minutes are as follows:','c2','p9','x3'],
    'l-memo':['备忘录','左顶格写 To、From、Date、Subject 四行头，正文借告示的活动三句和联系方式句。','We are going to hold several activities for a Green Culture and a Low-Carbon campus.','c2','p9','x4'],
    'l-inquire':['询问','把想知道的信息拆成两个可直接回答的问题。间接问句用陈述语序。','Could you tell me when tickets will go on sale and whether students can get a discount?','c8','p7'],
    's-pay':['构成比例','先找同年的前两项，用倍数或百分点表达差距。','Mobile payments accounted for twice the share of credit card payments.','c10','p2'],
    's-commute':['构成比例','先按交通工具比较份额，再从费用、距离或换乘解释选择。','Travel time may influence how people choose to get to work.','c10','p3'],
    's-news':['构成比例','先写学生从哪里获取新闻，再解释渠道为什么适合碎片时间。','Students can check the latest headlines on their phones between classes.','c10','p10'],
    's-dining':['构成比例','先比较就餐选择，解释时紧扣上班族的午休时长与预算。','A short lunch break may make convenience a priority for office workers.','c10','p11'],
    's-ev':['双线变化','两条线一升一降，先核对单位和终点，再用 while 串起对照。','Sales of electric cars rose while those of fuel-powered cars fell.','c9','p1'],
    's-diet':['结构变化','先找下降最多的一类。49% 到 39% 减少了 10 个百分点。','The share of grain fell by ten percentage points.','c9','p1'],
    's-onlineedu':['规模变化','先核对人数单位，再选起点和终点。写原因时解释什么降低了上课门槛。','Online courses allow people to study without having to travel to a classroom.','c9','p4'],
    's-ev-combo':['图表与漫画','人物说的是个人体验，图表说的是市场趋势。把体验写成一种可能原因。','Lower running costs may help explain the increase in electric car sales.','c12','p5','t2'],
    's-hsr-combo':['图表与漫画','先写乘客感受，再写数据。个人评价不能直接当作所有乘客的共同态度。','The passenger’s comment illustrates one advantage of high-speed rail.','c12','p5','t2'],
    's-dream':['漫画寓意','先写人物做了什么，再从行动与困难的对照中提出观点。','The picture suggests that persistence matters most when progress seems slow.','c12','p5','t2']
  };
  // 英二题目以 e2/d/<年>.js 的 w47 和 w48 为准。沿用同题旧键，避免串用其他卷的已读记录。
  // signal 只摘任务动词。日期、活动和例子是范文自拟，不能反推成题干条件。
  const papers = {};
  function letter(key,year,title,signal,cue,recipient,opening,body,end,group,task,name='Li Ming'){
    const en=recipient ? 'Dear '+recipient+',\n\n'+[opening,body,end].join('\n\n')+'\n\nYours sincerely,\n'+name
      : 'Notice\nJune 10th, '+year+'\n\n'+[opening,body,end].join('\n\n')+'\n\nThe Student Union';
    papers[key]={title:year+' 真题 · '+title,signal,en};
    routes[key]=[recipient?'邮件 / 书信':'告示',cue,opening,group,task,recipient?'x1':'x2'];
  }
  letter('l-play2025',2025,'名著短剧邀请','introduce the play → invite John to take part',
    'take part 要给 John 一件能做的事。先写原著和一幕情节，再用他的特长引出角色。只请他坐台下看会漏掉第二问。',
    'John','We are putting on a short play based on Journey to the West. Would you like to play the Monkey King?',
    'In our play, the Monkey King must find a way to borrow a magic fan to put out a fire. I thought of you because you made everyone laugh in our last English class. The part calls for exactly that sense of humor.',
    'We will rehearse in the school hall on Friday afternoon. Can you join us? I can send you the script today. You could change some lines to suit your style.','c2','p8');
  letter('l-survey2024',2024,'古镇老屋保护调研','put forward your plan → ask for his opinion',
    'plan 要能执行。选两栋老屋，问维修难点，整理成表。收尾让 Jack 评价取样方案，别只给他派活。',
    'Jack','For our survey on protecting old houses, I suggest we start with two homes in the same street.',
    'We could choose one that has been restored and another that still needs repairs. With permission, we could take photos and ask the owners about the cost of repairs. I can then put the answers in a table so that we can compare the problems they face.',
    'What do you think of this plan? Should we also talk to a local builder before our visit? I would be glad to hear any other ideas you have.','c4','p7');
  letter('l-reco2023',2023,'艺术展还是机器人展','make a suggestion → give your reasons',
    'David 在两个展中选一个。先替他选，再把兴趣和现场能做的事接起来。比写“很有名”多一个能打动他的理由。',
    'David','If you have time for only one show this Sunday, I would go to the robot show.',
    'You told me that your little robot still has trouble picking things up. At the show you can try operating a robotic arm and see how the fingers close around different objects. You can even ask the engineers how to keep the arm from dropping a glass.',
    'I think you will come home with a few ideas for your own project. Would you like me to go with you? We could meet at the entrance at ten.','c3','p12');
  letter('l-food2022',2022,'校园美食节邀请','introduce the food festival → invite international students',
    '收件人是一群留学生，题面仍要求 email。交代活动时间和地点，再写亲手包饺子、分享食谱等参与方式。',
    'international students','Please join us for our campus food festival in the main square at ten this Saturday morning.',
    'Students from different parts of China will prepare their favorite dishes and tell the stories behind them. At our table, you can learn to make dumplings and try two different fillings. We will provide all the ingredients.',
    'You are also welcome to bring a recipe from home and teach us how to make it. Please let me know by Thursday if you would like a table. We look forward to tasting your favorite dishes together.','c2','p8');
  letter('l-online2021',2021,'邀请 Jack 参加线上会议','invite him to participate → tell him the details',
    'online 决定细节。把地点换成入会链接，给 Jack 一个具体发言任务，再说清时间和时区。',
    'Jack','Would you like to join our online meeting on campus life this Friday at 7 pm Beijing time?',
    'We hope to find ways to help new international students settle in. Could you spend five minutes talking about your first week here? Your experience of finding a place to live would be especially useful. We will then take questions and collect suggestions for a short guide.',
    'The meeting will last about forty minutes. If you are free, please reply by Wednesday and I will send you the link. I hope you can join us.','c2','p8');
  letter('l-tour2020',2020,'介绍古迹与游览提示','tell them about the site → give tips for the tour',
    '先给古迹一个看点。再由现场条件推注意事项，路远就穿舒服的鞋、户外就带水。这是写给留学生的邮件。',
    'international students','On Saturday we will visit the Palace Museum in Beijing, once home to Chinese emperors.',
    'We will walk through the main halls and end our tour in the imperial garden. Look closely at the small animals on the roofs. Our guide will explain why some buildings have more of them than others.',
    'Please wear comfortable shoes as we will be walking for two hours. Bring some water and a hat, too. Let us meet at the school gate at eight in the morning. Our guide will be there to answer your questions.','c4','p7');
  letter('l-traffic2019',2019,'城市交通辩论赛方案','city traffic → suggest a topic with reasons → arrangements',
    '题面把范围锁在城市交通。用 Should 开头拟一个正反都能说的题，解释争议，再安排时间与赛制。',
    'Professor Smith','For our debate on city traffic, I suggest the question “Should cars be banned from the city center on weekends?”',
    'This issue affects many students. Some want safer streets for walking and cycling, while others depend on cars to visit family. Both sides should have plenty to say.',
    'I have booked the lecture hall for Friday afternoon. Each team will have three minutes to present its case, followed by questions from the audience. Please let me know if this arrangement works for you. I can send both teams the rules tomorrow morning.','c2','p8','Zhang Wei');
  letter('l-cancel2018',2018,'取消拜访与改约','apologize and explain → suggest a future meeting',
    '第一问有两个动作，道歉后要交代原因。第二问给出可选的新日期，让教授能直接回复。',
    'Professor Smith','I am sorry that I have to cancel my trip and cannot visit you as planned next Friday.',
    'My university has moved a final exam to that morning, so I must stay on campus. I know you set aside time to discuss my research, and I apologize for the trouble this change may cause.',
    'Would it be possible to meet the following Monday afternoon instead? If another time suits you better, I would be happy to change my plans. Thank you for your understanding. I look forward to seeing you soon.','c5','p7');
  letter('l-intro2017',2017,'接受中国文化演讲邀请','accept the invitation → introduce the key points',
    '先明确答应。key points 用一个主题拆两个要点，比如以茶待客，讲如何泡茶、如何敬茶。',
    'Professor Williams','Thank you for inviting me to speak to your international students. I would be delighted to give a talk on Chinese tea culture.',
    'I will first show how to prepare green tea and explain why the temperature of the water matters. Then I will describe how families welcome guests with tea. Two students can help me demonstrate how to offer and receive a cup politely.',
    'I hope this will give everyone a chance to take part. Could you please arrange a small table for the demonstration? I will bring the cups and tea.','c1','p12');
  letter('l-reply2016',2016,'感谢祝贺与翻译建议','thank him → give advice on translation',
    '第一句感谢 Jack 祝贺获奖。建议写成可重复的练习，每天译一段，和译本比，再改一句。',
    'Jack','Thank you for your kind words about my translation prize. I am glad you want to try translating too.',
    'Start with a short story that you enjoy. Translate one paragraph each day without looking at the published translation. Then compare the two versions and underline one sentence that sounds more natural in the book. Try to work out why the translator chose those words.',
    'The next morning, translate that sentence again from memory. Send me your first attempt if you would like some feedback. I would love to read your work.','c4','p7');
  letter('l-camp2015',2015,'夏令营招募志愿者','write a notice → introduce activities → call for volunteers',
    'notice 用标题，省去 Dear。先介绍高中生能参加的活动，再招人带队，把任职条件和报名办法写清。',
    '','Our university is looking for volunteers for a summer camp for high school students from July 10 to 15.',
    'Campers will visit laboratories, attend short lectures and work in teams to build model bridges. We need volunteers to guide groups around campus and help students test their bridges. Applicants should be patient, enjoy working with teenagers and be available throughout the camp.',
    'To apply, please bring a short introduction to the student union office by June 25. We will hold a training session on July 5. Come and help our visitors feel at home!','c7','p8');
  letter('l-flat2014',2014,'与室友沟通生活习惯','tell him about your habits → ask for advice about living there',
    '习惯给出具体作息，再向当地室友请教生活问题。只问他能不能接受你的作息，还没问到当地生活建议。',
    'John','I am looking forward to sharing an apartment with you. Let me tell you a little about my daily routine.',
    'I usually get up at seven and go to bed before eleven. I like cooking dinner at home and always clean the kitchen afterwards. If I study late, I use headphones so that I do not disturb anyone.',
    'Since you know the neighborhood well, could you recommend a good place to buy fresh vegetables? I would also appreciate any advice on getting to campus by bus. Thanks for helping me settle in.','c1','p6');
  letter('l-sale2013',2013,'班级慈善义卖邮件','inform them about the details → encourage participation',
    '向同学发邮件，开头点明钱帮谁。给有闲置物品和没有物品的同学各一种参与办法。',
    'classmates','Our class will hold a charity sale on the school square this Saturday to buy books for children in need.',
    'The sale will run from nine in the morning until noon. If you have books or toys in good condition, please bring them to our classroom by Friday. We will sort them and put a price on each item that afternoon.',
    'Even if you have nothing to donate, you can help us set up tables or sell books. Please join us and invite your friends along. Every book we sell will make a difference.','c2','p9');
  letter('l-complaint2012',2012,'投诉电子词典','make a complaint → demand a prompt solution',
    'prompt 要体现在时间上。说明故障如何复现和影响，再明确要求限期换货，避免只抱怨服务。',
    'Sir or Madam','I am writing about the electronic dictionary I bought from your online store last week.',
    'The screen goes blank whenever I try to look up a word. I have charged the battery fully and restarted the dictionary several times, but the problem remains. I need it for a translation course starting next Monday.',
    'Please arrange a replacement this week and send me a return label for the faulty unit. I have attached my receipt and a photo of the screen. I look forward to your prompt reply.','c8','p7','Zhang Wei');
  letter('l-con2011',2011,'祝贺升学与入学准备','congratulate Li Ming → prepare for university life',
    '祝贺一句就够，建议要能在入学前行动。题中 Li Ming 是收件人，署名要与称呼分开。',
    'Li Ming','Congratulations on getting into university! I know how hard you worked for this opportunity.',
    'Before you leave home, try making a budget for your first month. List the cost of meals, books and transport, and set aside a little money for emergencies. I also suggest you look at the campus map and find your dormitory and classrooms in advance.',
    'These small preparations will make your first week easier. If you have any questions, give me a call. I am so happy for you! I hope we can celebrate together this weekend.','c8','p6','Zhang Wei');
  letter('l-thanks2010',2010,'感谢接待并邀请来华','express thanks → welcome a visit to China',
    '写出对方帮过的一件事，再说它解决了什么困难。第二问把 welcome 落成一次具体的来华邀请。',
    'Paul','Now that I am back in China, I want to thank you for making me feel at home during our exchange program.',
    'I still remember how you met me at the airport and showed me around the office. Thanks to your introductions, I quickly got to know the team and felt comfortable speaking English at work.',
    'I hope you can visit China this autumn. I would love to show you around Beijing and take you to my favorite local restaurant. Please let me know when you are free. My family would love to meet you.','c6','p6','Zhang Wei');
  function chart(key,year,title,signal,cue,lead,why,close,task){
    const page=year>=2020?14:year===2012||year===2015?16:15;
    papers[key]={title:year+' 真题 · '+title,signal,fig:'e2/figs/'+year+'-w48-p'+page+'.webp',en:[lead,why,close].join('\n\n')};
    routes[key]=[year<=2012?'至少 150 词':'约 150 词',cue,lead.split(/(?<=\.) /)[0],[2010,2011,2014,2017,2019,2022,2023].includes(year)?'c9':'c10',task];
  }
  chart('s-elder2025',2025,'老年人休闲活动调查','多选调查 · 看电视 90.8% / 散步 68.3%',
    '前两项相加超过 100%，分母是受访者。两件事都能独自做，拿下棋需要搭档作对照，最后就知道社区能帮什么。',
    'In a survey of older residents in one community, 90.8% reported watching TV and 68.3% reported going for walks. Gardening and reading were less common, at 34.7% and 31.8% respectively. Only 18.4% said they played chess.',
    'One reason for the popularity of the first two activities may be that people can do either of them at short notice. Someone with half an hour to spare can turn on the TV or take a walk around the block. A game of chess, on the other hand, usually requires a partner. Finding someone who is free at the same time can be difficult.',
    'The community could set up a chess corner with regular meeting hours. This would give residents a chance to meet new friends and try a different activity without having to make plans in advance. A volunteer could welcome beginners and introduce them to other players of a similar level.','p2');
  chart('s-labor',2024,'劳动实践课的收获','多选调查 · 知识 91.3% / 动手 84.8%',
    '按标签读数，心情舒畅 54.4%，合作能力 32.6%。用种菜解释前两项为什么常一起出现，再针对合作这一低项提建议。',
    'Among the students surveyed at one university, 91.3% said they had gained knowledge from practical labor classes and 84.8% reported better practical skills. A smaller group felt happier after class (54.4%), while 32.6% reported better teamwork skills.',
    'A simple gardening lesson may explain why the first two benefits often go together. Students learn how much water a plant needs and then put that knowledge to use. If the leaves turn yellow, they must check the soil and adjust the amount of water. This process helps them understand the lesson and develop a useful skill. Yet a student can do all this alone.',
    'To encourage teamwork, teachers could ask groups to care for a shared garden. Students would need to agree on a schedule, divide the work and report any problems to one another. At the end of each week, each group could explain how one joint decision helped its plants grow.','p10');
  chart('s-health2023',2023,'我国居民健康素养水平','单线变化 · 2012 年 8.80% → 2021 年 25.40%',
    '只有一条线，找中间的 14.18% 拆成两段。终点约四分之一，可以同时写进步和继续普及的必要。',
    'The proportion of Chinese residents with adequate health literacy rose from 8.80% in 2012 to 25.40% in 2021. The increase was particularly marked in the second half of the period. The figure reached 14.18% in 2017 and gained over eleven percentage points in the next four years.',
    'One possible explanation is that useful information has become easier to find. For example, a short video can show people how to read the instructions on a medicine label. They can pause the video and watch a difficult part again. A clear demonstration like this may be easier to remember than a long list of technical terms.',
    'Even by 2021, however, only about one in four residents met the standard. Community centers could offer practical workshops where people can ask questions and learn to check the source of information. Participants could bring a leaflet from home and practice identifying who wrote it and when it was published.','p4');
  chart('s-express2022',2022,'全国及农村快递业务量','总量与部分 · 2018–2020 年 / 十亿件',
    '农村已经算在全国内。用 15 到 30 写翻倍，单位直接用 billion。想到村里寄货也收货，就能写出两个场景。',
    'The number of parcels handled in China rose from 51 billion in 2018 to 83 billion in 2020. Rural deliveries grew from 12 billion to 30 billion over the same period. In the last year alone, the rural figure doubled from 15 billion to 30 billion.',
    'The growth in rural areas may reflect changes on both sides of a sale. A family living far from town can order a replacement part online instead of spending a day looking for it in shops. Meanwhile, a farmer can sell fruit directly to customers in distant cities if a delivery service collects orders nearby.',
    'Reliable local collection points are therefore important. A shop that handles parcels for several nearby villages could reduce travel time for buyers and make it easier for small producers to reach customers. Posting a regular collection schedule would also help farmers pack fresh fruit just before the driver arrives.','p4');
  chart('s-ex2021',2021,'居民锻炼方式','多选调查 · 独自 54.3% / 和朋友 47.7%',
    '同一个人可以独自跑步，也可以周末约朋友。把两者共同的灵活性与团体活动固定的时间对照。',
    'In a survey of how people exercise in one city, 54.3% said they exercised alone and 47.7% did so with friends. The figures for exercising with family members and joining group activities were 23.9% and 15.8% respectively.',
    'Flexibility may help explain these differences. A person who finishes work late can still go for a short run without waiting for anyone. On weekends, the same person might enjoy a walk with a friend. Arranging a game for a whole team is more difficult because each member has a different schedule. A fixed starting time may leave some people out.',
    'Local sports centers could offer short sessions that people can join without booking. This would allow busy residents to enjoy the company of others while keeping control of their own time. For example, a walking group could leave the park entrance every thirty minutes on Saturday and Sunday mornings.','p3');
  chart('s-read2020',2020,'大学生手机阅读目的','目的分布 · 学习 59.5% / 消磨时间 21.3%',
    '图上写的是阅读目的，别换成手机使用时长。拿课间查词举例，收尾说明怎样把零碎阅读接回课本。',
    'Learning was the main purpose of reading on a phone for 59.5% of the students surveyed at one university. Passing the time came second at 21.3%, followed by finding information at 17%. Other purposes accounted for the remaining 2.2%.',
    'A phone makes it possible to deal with a question the moment it comes up. After a lecture, for instance, a student can look up a new word on the way to lunch and read several examples of how it is used. The same device also offers short stories and articles to fill a few spare minutes while waiting for a bus.',
    'To make these short reading sessions more useful, students could save unfamiliar words and review them alongside their textbooks at the end of the day. This would help connect scattered examples with a longer lesson. They could also share one useful example with a classmate and explain how the word fits the context.','p10');
  chart('s-grad2019',2019,'本科毕业生去向','两年对比 · 就业占比下降 / 升学占比上升',
    '先写两条反向变化。创业从 1.3% 到 2.6%，翻倍后仍是小项。占比下降无法推出就业人数下降。',
    'At one university, the share of graduates entering employment fell from 68.1% in 2013 to 60.7% in 2018, while the share continuing their studies rose from 26.3% to 34%. The proportion starting a business doubled but remained small at 2.6%.',
    'The appeal of further study may depend on the kind of work students hope to do. A student who enjoys laboratory research, for example, may need more training before joining a research team. Another student may already have the practical skills an employer needs and prefer to start earning a salary immediately. For many graduates, starting a business also involves financial risks.',
    'Universities could invite recent graduates from each group to discuss their first year after college. Hearing what each choice involves would help students make decisions that suit their own goals. The speakers could also explain how much time and money they needed to get started and what surprised them.','p1');
  chart('s-food2018',2018,'选择餐厅的关注因素','构成比例 · 特色 36.3% / 价格 8.4%',
    '特色排第一但不到一半，写 largest share，别写 majority。让一桌朋友选餐厅，解释为何特色比价格更容易被提起。',
    'Distinctive features accounted for the largest share of responses in a survey of how people chose restaurants in a city in 2017. The figure was 36.3%, followed by service at 26.8% and the dining environment at 23.8%. Price accounted for only 8.4% of responses.',
    'When friends decide where to meet, a dish that they cannot easily make at home may give them a reason to choose one restaurant over another. Once they arrive, friendly service and a quiet table can make it easier to enjoy a long conversation. A small difference in price may matter less on such an occasion.',
    'A restaurant owner with a limited budget could start by improving one signature dish and training staff to explain what makes it special. This may attract customers without relying on constant discounts. For instance, a short story about the local ingredients could give visitors something to remember after they leave.','p11');
  chart('s-museums2017',2017,'博物馆数量与参观人次','双单位 · 2013–2015 年 / 家与十万人次',
    '图例比线的高低更重要。7800 个十万人次约 7.8 亿人次。用约数写各自变化，不能直接把两条线相减。',
    'From 2013 to 2015, museum visits in China rose from roughly 640 million to about 780 million. The number of museums also increased, from around 4,200 to about 4,600. Between 2014 and 2015, visits continued to rise while the number of museums changed very little.',
    'An existing museum can attract more visitors by giving people reasons to return. For example, a family that has already seen the permanent collection may come back for a special exhibition on local history. Weekend workshops can also bring the same children back several times. Each visit adds to the total even if the building stays the same.',
    'In my view, museums should devote resources to changing exhibitions and educational activities as well as new buildings. A varied program can keep a familiar place interesting for local families. They might even invite visitors to vote on the next exhibition and suggest topics for future workshops.','p4');
  chart('s-tour2016',2016,'大学生旅游目的','构成比例 · 欣赏风景 37% / 缓解压力 33%',
    '前两项只差 4 个百分点，合计 70%。用一次周末徒步把看风景和减压串起来，再给出行建议。',
    'Enjoying the scenery and reducing stress together accounted for 70% of the reasons given for travel by students at one university. The two figures were close, at 37% and 33% respectively. Making friends accounted for 9% and becoming more independent for 6%.',
    'It is easy to see why scenery and relaxation appeal to students. After a week of classes and assignments, even a short walk by a lake can offer a welcome change from a crowded library. A quiet afternoon outdoors also gives students time to talk to friends without thinking about deadlines. An expensive trip is hardly necessary for these purposes.',
    'Student clubs could organize short weekend trips to nearby parks. Leaving time for a slow walk and a picnic may meet these needs better than rushing from one attraction to another. Asking students to choose the route together would also give them a chance to practice making decisions.','p2');
  chart('s-spring2015',2015,'春节假期花销','构成比例 · 礼物 40% / 其余各 20%',
    '三个 20% 合用 each。花销分布没有时间轴，评论从送礼的场景落到量力而行，不猜明年总额。',
    'Gifts accounted for 40% of spending during the Spring Festival in one Chinese city. Meals with family and friends, transport and other expenses each made up 20%. Residents therefore spent as much on gifts as on meals and transport combined.',
    'A visit to relatives often involves choosing something for several generations of a family. Someone returning home may buy tea for grandparents, fruit for parents and books for children. Even when each item costs little, the total can grow quickly. By contrast, several family members may share the cost of a meal or travel together in one car.',
    'In my view, the value of a gift lies in the thought behind it. Setting a budget before shopping can help people choose something personal while leaving enough money for the trip home. For example, a carefully chosen book may mean more to a child than a much more expensive toy.','p2');
  chart('s-pop2014',2014,'城乡人口变化','两线靠近 · 2010 年城镇 666 / 乡村 674 百万人',
    '末年再做一次减法，乡村仍多 800 万。最省事的表达是 the gap narrowed，别写城镇已经反超。',
    'Between 1990 and 2010, the urban population of China rose from 300 million to 666 million, while the rural population fell from 834 million to 674 million. The gap narrowed to just eight million in 2010, with the rural population still slightly larger.',
    'Work and education may explain part of this shift. A young person may move to a city to study and then stay after finding a job nearby. If other family members later move there as well, demand for housing and schools can grow quickly. Meanwhile, people who remain in villages still need access to basic services.',
    'In my view, planning should take both groups into account. Cities need affordable homes near workplaces, while reliable transport links can help rural residents reach schools and hospitals without moving away. Regular buses between towns and villages would also make it easier for families living apart to visit each other.','p1');
  chart('s-parttime2013',2013,'学生兼职情况','分组比较 · 大一 67.77% / 大四 88.24%',
    '四个年级各有自己的分母。先比较首尾两组，拿毕业前求职解释差距，别写成跟踪了同一批人四年。',
    'At one university, 88.24% of seniors had a part-time job, compared with 67.77% of freshmen. The figures for students in their second and third years were very similar, at 71.13% and 71.93% respectively.',
    'The difference between seniors and freshmen may have something to do with the approaching job search. A senior applying for a teaching position can use experience as a tutor to show how they explain difficult ideas. A freshman, meanwhile, may still be learning to manage a full course schedule and find time for other activities. Earning some extra money may appeal to both groups.',
    'The university could offer a list of jobs with flexible hours and clear descriptions of the skills involved. This would help students choose work that supports their studies without taking too much time away from class. It could also ask employers to offer shorter shifts during exam periods, when students need more time to prepare.','p10');
  chart('s-satisfaction2012',2012,'不同年龄组的工作满意度','同列比较 · 41–50 岁不满意 64% / 50 岁以上 10%',
    '锁定“不满意”这一列。中间组满意是零，另有 36% 说不清，所以不能写全员不满。先调查原因再提改进。',
    'The table compares job satisfaction among three age groups in a company. Dissatisfaction was highest among employees aged 41 to 50, at 64%, compared with 33.3% among those aged 40 or younger and 10% among those over 50. None of the employees in the middle group reported being satisfied, although 36% were unsure.',
    'One possible explanation is that experienced employees in their forties may be asked to train new staff while keeping up with their own work. If the extra effort receives little recognition, some may feel that their contribution is overlooked. The table alone, however, cannot tell us whether this is what happened at the company.',
    'Managers could begin by asking employees in each age group to describe their biggest concerns in an anonymous survey. They could then discuss possible changes to workloads and repeat the survey after a few months to see whether the changes have helped. Publishing a brief summary of the responses would show employees that the company takes their concerns seriously.','p11');
  chart('s-car2011',2011,'轿车品牌市场份额','两年对比 · 国产与日系品牌排名互换',
    '纵轴是份额，柱顶没有精确数值，用 about。先报两年的领先者，再解释买车后在哪里修车如何影响选择。',
    'In 2008, Japanese brands held about 35% of the Chinese car market, compared with roughly 26% for domestic brands. By 2009, domestic brands had moved ahead with just over 30%, while the Japanese share had fallen to around 26%. American brands saw only a slight change in their share of the market.',
    'One factor that may influence buyers is the cost of owning a car over several years. A family choosing between two similar models might prefer the one that can be repaired close to home. If spare parts for a domestic model are easy to obtain, the family may save both time and money whenever the car needs repairs.',
    'In my view, manufacturers should pay as much attention to service after a sale as to the price in the showroom. A dependable repair network can give new customers confidence and encourage existing customers to recommend a brand to friends. A clear estimate of repair costs could be a useful first step towards building that trust.','p1');
  chart('s-phone2010',2010,'手机订阅量变化','双组比较 · 2000–2008 年 / 十亿份订阅',
    '先读横轴起点 2000，再找两组交换位置的 2003。2008 年约为四倍。subscriptions 指订阅量，一个人可能有多个号码。',
    'The chart compares mobile phone subscriptions in developing and developed countries from 2000 to 2008. Developing countries started with fewer subscriptions but moved ahead in 2003. By 2008, they had about four billion subscriptions, roughly four times the figure for developed countries.',
    'The rapid growth in developing countries may reflect the value of a mobile phone in places where fixed telephone lines are hard to install. A shop owner, for example, can use a mobile phone to check prices and arrange deliveries without having to travel to a nearby town. As basic phones become less expensive, more small businesses may find that the savings on travel easily cover the cost of a subscription.',
    'In my view, the next challenge is to make sure people can use their phones reliably. Extending network coverage to remote villages and offering affordable plans would help more families and businesses benefit from easier communication. A connection that works only in town is of limited use to a farmer working far away.','p4');
  // 保留跨卷练习的原 id 与已读状态，去掉“英二真题”暗示。
  const extras = {
    'l-invite2018':'毕业典礼邀请','l-reco2017':'推荐长城和故宫','l-debate2019':'低碳辩论安排',
    'l-notice2020':'唱歌比赛告示','l-sugg2009':'禁塑令建议','l-apolog2008':'忘还音乐 CD 道歉信'
  };
  const cartoon = {
    title:'纯漫画 · 坚持梦想',
    en:'In the picture, two climbers are resting on a mountain. One is so tired that he wants to give up. His companion suggests taking a short break and then continuing the climb. They face the same difficulty but see different ways of dealing with it.\n\nThe second climber understands that feeling tired is often a reason to change our pace. A student struggling to read a long novel in English may have a similar experience. Trying to finish a chapter every night can soon become discouraging. Reading two pages a day instead may allow the student to enjoy the story and gradually build the habit of reading.\n\nTo me, the lesson is simple. When a goal seems out of reach, we can choose a smaller step, take the rest we need and try again tomorrow.',
    zh:'画中，两位登山者正在山上休息。一人累得想放弃，同伴建议稍事休息再继续。同样的困难，两人看到了不同的应对办法。\n\n第二位登山者明白，疲惫常常意味着需要调整节奏。艰难阅读英文长篇小说的学生可能也有类似经历。每晚硬读一章很快就会让人泄气。改为每天两页，反而能享受故事，逐渐养成阅读习惯。\n\n我得到的启发很简单。目标看似遥远时，我们可以缩小步子，充分休息，明天再试。'
  };
  function sampleMap(){
    const map={...data().samples,...papers,'s-dream':cartoon};
    for(const [key,title] of Object.entries(extras)){
      if(map[key])map[key]={...map[key],title};
    }
    return map;
  }
  const titleOf=key=>sampleMap()[key]?.title;
  const templateEdits={
    x1:['书信与邮件','称呼、两个任务与落款'],
    x2:['告示','活动介绍与招募 · 2015 夏令营'],
    t1:['图表作文','先判分母与时间，再选数据句'],
    t2:['漫画与组合题','人物动作、图表证据与评论'],
    c12:['图表收尾与漫画','从图中挑一项作建议，谨慎预测']
  };
  const templateItem=item=>templateEdits[item.id]?{...item,title:templateEdits[item.id][0],tag:templateEdits[item.id][1]}:item;

  function conciseTemplate(key,c){
    const link=(id,label)=>btn(c,label,'fb-link','ewtpl:'+id);
    const example=(id,label)=>btn(c,label+' →','fb-link','ewsamp:'+id);
    const row=(label,cn,line,action)=>'<h3>'+label+'</h3><p>'+cn+'</p><p class="fb-rule" lang="en">'+line+'</p>'+action;
    if(key==='x1')return '<div class="wfmt">Dear John,<br><br>第一问　目的与具体内容<br>第二问　对方要做什么，或你能提供什么<br><br>Yours sincerely,<br>Li Ming</div><p>姓名和署名以卷面为准。给熟人直接说事，给不知姓名的客服用 Dear Sir or Madam。</p>'+
      row('invite / participate','活动写一幕就够，重点给对方一个具体角色。','Would you like to play the Monkey King in our school play?',example('l-play2025','看短剧邀请'))+
      row('suggest / plan / ask for an opinion','给建议写做法和效果。共同制订计划时，再问对方是否同意。','I suggest we interview the owners first. What do you think of this plan?',example('l-survey2024','看调研计划'))+
      row('recommend / give reasons','先选，再把朋友的兴趣接到一项具体体验。','Since you enjoy building robots, you might like to try the robotic arm.',example('l-reco2023','看二选一'))+
      row('apologize / suggest a meeting','交代原因后给出新的可选时间。','Would it be possible to meet next Monday instead?',example('l-cancel2018','看取消拜访'))+
      '<h3>按任务查句</h3><div class="fb-actions">'+['书信骨架','活动','推荐','建议','道歉','感谢','人物','投诉与询问'].map((t,i)=>link('c'+(i+1),t)).join('')+'</div>';
    if(key==='x2')return '<div class="wfmt">Notice<br>May 1st, 2022 <i>（标题下一行右侧，月日年）</i><br><br>This notice is written to + 目的（题干找）<br>活动 2 句（时间地点 / 目的）+ 志愿者 3 句<br>Those who are interested… + Come on and join us now!<br><br>The Student Union <i>（题干指定机构就照抄）</i></div>'+
      row('先看 write a notice','多人收信也可能要求 email。明确写 notice 才省略 Dear，标题居中、日期写标题下一行右侧。','We are looking for volunteers to guide high school students around campus.',example('l-camp2015','看夏令营告示'))+
      row('第一段的高级开头','想升级就把 This notice is written to… 换成这句：组织活动用 organizing，提供信息用 providing sb with sth。','Attention all students! We are delighted to announce that the university is organizing a summer camp for high school students. This notice contains essential information that may interest you.',example('l-notice2020','看 2020 告示范文'))+
      row('让人知道如何行动','把报名动作、地点和时间放在同一句里。日期可按题设调整。','Please sign up at the student union office by June 25.',link('c7','查志愿者条件'))+
      '<div class="fb-actions">'+example('l-food2022','对照多人邮件')+'</div>';
    if(key==='t1')return '<p class="wlead">先读图题、横轴和单位。首段用两项数字说清差别，中段拿一个生活场景解释，末段给一个可做的建议。</p>'+
      row('有年份 · 看起点和终点','两组反向变化用 while。末年数值接近时，先做减法再判断有没有反超。','The urban population rose from 300 million to 666 million, while the rural population fell from 834 million to 674 million.',example('s-pop2014','看城乡人口'))+
      row('同一整体 · 比份额','能加成一个整体时用 account for。遇到相同的数字用 each 合写。','Gifts accounted for 40% of spending. Meals, transport and other expenses each made up 20%.',example('s-spring2015','看春节花销'))+
      row('多选调查 · 分别报人数比例','两项相加超过 100%，改用受访者作主语。','Of those surveyed, 90.8% reported watching TV and 68.3% reported walking.',example('s-elder2025','看老年休闲'))+
      row('中段与收尾 · 解释差距','从低项倒推困难。下棋需要搭档，社区就可以安排固定活动。','Finding a partner can be difficult. The community could set up a chess corner with regular meeting hours.',link('c12','查评论句'))+
      '<div class="fb-actions">'+link('c9','动态数据')+link('c10','静态数据')+link('c11','原因表达')+'</div>';
    if(key==='c12'||key==='t2')return row('图表评论 · 谁能做什么','只有单次调查时，未来趋势缺乏依据。挑一个小项，写改善它的具体建议。','Teachers could ask students to care for a shared garden to help them learn to work together.',example('s-labor','看劳动实践课'))+
      row('组合题 · 区分人物和数据','车主说省钱是个人体验，销量增长是图表信息。用 may 把二者连成一种可能的解释。','One driver says that an electric car saves her money. Lower running costs may help explain the rise in sales.',example('s-ev-combo','看电动车组合题'))+
      row('纯漫画 · 把动作换成自己的例子','一人想放弃，一人要休息后继续。把登山换成每天读两页书，说明坚持也能调整节奏。','When a goal seems out of reach, we can choose a smaller step and try again tomorrow.',example('s-dream','看登山漫画'))+
      '<div class="fb-actions">'+btn(c,'练预测与漫画句','fb-link','ewdrill:c12')+'</div>';
    return '';
  }

  // 三行依次对应示范的三个自然段。方括号只标记换题时替换的内容。
  const outlines={
    'l-play2025':[
      ['邀 John 演孙悟空','Would you like to play [the Monkey King]?'],
      ['借扇灭火，点出他有幽默感','The part calls for [exactly that sense of humor].'],
      ['约周五排练，先发剧本','I can send you [the script] today.']],
    'l-survey2024':[
      ['同街选两栋，一栋修好一栋待修','I suggest we start with [two homes in the same street].'],
      ['问维修费，列表比较','ask the owners about [the cost of repairs]'],
      ['问 Jack 要不要先访工匠','Should we also talk to [a local builder] before our visit?']],
    'l-reco2023':[
      ['周日只看一个，选机器人展','I would go to [the robot show].'],
      ['他抓取有困难，现场试机械臂','you can try [operating a robotic arm]'],
      ['带回改进思路，约十点同行','We could meet [at the entrance at ten].']],
    'l-food2022':[
      ['周六十点，约大家到广场','Please join us for [our campus food festival]'],
      ['现场学包饺子，尝两种馅','you can learn to [make dumplings]'],
      ['请大家带家乡食谱，周四前订摊','You are also welcome to [bring a recipe from home]']],
    'l-online2021':[
      ['邀 Jack 周五晚谈校园生活','Would you like to join [our online meeting on campus life]'],
      ['请他用五分钟讲初来时如何找房','Could you spend five minutes talking about [your first week here]?'],
      ['周三前回信，再发链接','please reply by [Wednesday] and I will send you the link.']],
    'l-tour2020':[
      ['周六去故宫，点明皇帝旧居','we will visit [the Palace Museum in Beijing]'],
      ['穿过大殿，数屋顶小兽','Look closely at [the small animals on the roofs].'],
      ['步行两小时，穿舒适的鞋','Please wear [comfortable shoes] as we will be walking for two hours.']],
    'l-traffic2019':[
      ['辩题定为周末市中心是否禁车','Should cars be banned from [the city center] on weekends?'],
      ['一边要安全，一边要开车探亲','while others depend on cars to [visit family]'],
      ['周五报告厅，每队陈述三分钟再答问','Each team will have [three minutes] to present its case']],
    'l-cancel2018':[
      ['道歉，取消下周五拜访','I am sorry that I have to [cancel my trip]'],
      ['期末考改期，必须留校','My university has moved [a final exam] to that morning'],
      ['问能否改到原定日期后的周一下午','Would it be possible to meet [the following Monday afternoon] instead?']],
    's-elder2025':[
      ['电视和散步居前，下棋仅占 18.4%','Only [18.4%] said they played chess.'],
      ['前两项随时可做，下棋得找人','usually requires [a partner]'],
      ['建议社区定时开放棋角','The community could set up [a chess corner]']],
    's-labor':[
      ['知识和动手领先，合作最少','[32.6%] reported better teamwork skills'],
      ['种菜学浇水，再用叶色判断水量','put [that knowledge] to use'],
      ['小组共管菜园，轮值分工','teachers could ask groups to [care for a shared garden]']],
    's-health2023':[
      ['先报起止值，再写后四年涨得快','rose from [8.80% in 2012] to [25.40% in 2021]'],
      ['短视频能反复演示怎么看药品说明','a short video can show people how to [read the instructions on a medicine label]'],
      ['约每四人有一人达标，社区可办讲座','Community centers could offer [practical workshops]']],
    's-express2022':[
      ['全国增长，农村最后一年翻倍','doubled from [15 billion] to [30 billion]'],
      ['村民网购配件，农户寄水果进城','a farmer can sell [fruit] directly to customers'],
      ['设收寄点，公布固定取件时间','Posting [a regular collection schedule] would also help farmers']],
    's-ex2021':[
      ['独练最多，朋友结伴其次','[54.3%] said they exercised alone'],
      ['加班后能独跑，团队难凑时间','each member has [a different schedule]'],
      ['建议开设免预约短课','offer [short sessions] that people can join without booking']],
    's-read2020':[
      ['学习居首，消磨时间第二','[Passing the time] came second at 21.3%'],
      ['去吃饭路上顺手查生词','a student can [look up a new word] on the way to lunch'],
      ['存下生词，晚上对照课本复习','students could save [unfamiliar words] and review them']],
    's-grad2019':[
      ['就业占比降，升学占比升','while the share [continuing their studies] rose from 26.3% to 34%'],
      ['想做研究，可能得深造','may need [more training] before joining a research team'],
      ['请校友讲毕业第一年的经历','Universities could invite [recent graduates]']],
    's-food2018':[
      ['特色排首位，价格仅占 8.4%','[Distinctive features] accounted for the largest share'],
      ['聚餐想吃家里做不出的菜','a dish that they cannot easily make [at home]'],
      ['建议店家先打磨一道招牌菜','could start by improving [one signature dish]']]
  };
  function outlineHtml(key){
    const rows=outlines[key];
    if(!rows)return '';
    const items=rows.map(([idea,phrase])=>'<li>'+esc(idea)+'<br><span lang="en">'+
      esc(phrase).replace(/\[([^\]]+)\]/g,'<mark>$1</mark>')+'</span></li>').join('');
    return '<details class="ew-outline"'+(window.matchMedia?.('(min-width: 960px)').matches?' open':'')+
      '><summary>三段怎么写 · 换题时改高亮部分</summary><div class="ew-fold"><ol>'+items+'</ol></div></details>';
  }

  function routeHtml(key,c){
    const route=routes[key];
    if(!route)return '';
    const [type,cue,line,group,task,template]=route;
    const tpl=template||(key.startsWith('l-')?'x1':'t1');
    const paper=papers[key];
    const taskName=data().preds?.find(p=>p.id===task)?.title;
    const figure=paper?.fig?`<details class="ew-chart"><summary>看原图</summary><img src="${paper.fig}" alt="${esc(paper.title+' '+paper.signal)}"></details>`:'';
    const head=paper ? `<small>${esc(type)}　·　${paper.fig?'读图':'题意提炼'}</small><p class="ew-signal" lang="${paper.fig?'zh':'en'}">${esc(paper.signal)}</p>${figure}` : `<small>${esc(type)}　/　下笔前</small>`;
    return `<section class="fb-practice ew-route">${head}
      <p>${esc(cue)}</p>${outlineHtml(key)||'<p lang="en" class="fb-rule">'+esc(line)+'</p>'}
      <div class="fb-actions">${btn(c,'看格式','fb-link','ewtpl:'+tpl)}
        ${btn(c,'练句式','fb-link','ewdrill:'+group)}
        ${btn(c,taskName?'练笔 · '+esc(taskName)+' →':'换题写一篇 →','fb-link','ewwrite:'+task)}</div></section>`;
  }

  function homeHtml(ctx) {
    if (ctx) lastCtx = ctx;
    const c = ctx || {};
    const kind = c.kind === 'big' ? 'big' : 'small';
    const seen = c.seen && typeof c.seen === 'object' ? c.seen : {};
    const W = data();
    const tpls = ((kind === 'small' ? W.small : W.big) || []).map(templateItem);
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
      ? groupHead('英语二真题 · ' + reals.length + ' 篇', '按年份倒序') +
        '<div class="fb-group">' + reals.map(i => sampRow(c, i.key, i, seen)).join('') + '</div>'
      : '';
    const predHtml = preds.length
      ? groupHead('预测范文 · ' + preds.length + ' 篇', '考前练手') +
        '<div class="fb-group">' + preds.map(i => sampRow(c, i.key, i, seen)).join('') + '</div>'
      : '';
    const otherHtml = others.length
      ? groupHead('拓展范文 · ' + others.length + ' 篇', '') +
        '<div class="fb-group">' + others.map(i => sampRow(c, i.key, i, seen)).join('') + '</div>'
      : '';

    const note = '<p class="fb-note ew-note">真题按本地英语二试卷归类，拓展练习单列。词数为估算。</p>';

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
      '</p>';
    const keyed = enKeyParas(s.en, drillKeys());
    const keybar = '<input type="checkbox" id="ewOnlyKey" class="ew-only-chk">' +
      '<div class="ew-keybar"><span class="ew-legend">句库关联 ' + keyed.keyCount + ' / ' + keyed.total + ' · 下划线标出与句库相近的表达</span>' +
      '<label for="ewOnlyKey">只看关联句</label></div>';
    return '<div class="ew-page ew-sample-page">' + topbar(c, '范文阅读') +
      '<article class="fb-sheet fb-doc ew-sample fb-twin"><div>' +
      '<header class="ew-head-doc">' + kicker +
      '<h1 class="ew-title">' + esc(info.title) + '</h1>' + meta + '</header>' +
      routeHtml(key,c)+'</div><div>'+(keyed.keyCount ? keybar : '') +
      '<div class="ew-sample-body">' + (papers[key]?'<h3>完整示范</h3>':'')+'<div class="ew-en">' + keyed.html + '</div>' + zhBlock(s.zh) + '</div>' +
      '<footer class="ew-foot">' + btn(c, '‹ 返回写作目录', 'fb-link', 'directory') + '</footer>' +
      '</div></article></div>';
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
    const displayItem=templateItem(item);
    let html = conciseTemplate(key,c) || String(item.html || '');
    html = html.replace(/<a href="#\/(drill|t)\/([\w-]+)"[^>]*>(.*?)<\/a>/g,
      (_,action,target,label)=>btn(c,label,'fb-link golink',(action==='drill'?'ewdrill:':'ewtpl:')+target));
    html = html.replace(/<div class="wsample"[^>]*data-sample="([^"]+)"[^>]*>\s*<\/div>/g, (m, k) => embeddedSample(k, c));
    const head = '<header class="ew-doc-head">' +
      '<h1 class="ew-title">' + esc(displayItem.title || item.id) + '</h1>' +
      '<p class="ew-meta"><span class="ew-pill ew-pill-kind">' + esc(item.no || item.id) + '</span>' +
      (displayItem.tag ? '<span class="ew-dot" aria-hidden="true">·</span><span>' + esc(displayItem.tag) + '</span>' : '') +
      '</p></header>';
    return '<div class="ew-page ew-tpl-page">' + topbar(c, '模板 / 句库') +
      '<div class="fb-twin ew-tpl-twin"><div>'+head+'<div class="ew-wide-index">'+all.map(x=>btn(c,esc(templateItem(x).title||x.id),x.id===key?'fb-link active':'fb-link','ewtpl:'+x.id)).join('')+'</div></div><article class="fb-sheet fb-doc">' + html + '</article></div></div>';
  }

  function coreHtml(ctx) {
    const c = ctx || lastCtx;
    const core = data().core || [];
    const rows = core.map(x => tplRow(c, templateItem(x), 'ew-core-row')).join('');
    return '<div class="ew-page ew-core-page">' + topbar(c, '核心句库') +
      '<h1 class="ew-title">核心句库 · ' + (core.length || 12) + ' 组</h1>' +
      '<p class="fb-note ew-lead">12 组背诵句覆盖小作文骨架与素材包、大作文数据句、原因与收尾。模板和范文中反复复现，先背句，再按题干拼装。</p>' +
      '<div class="fb-group">' + rows + '</div>' +
      '<p class="fb-note ew-note">每组的英文句型可直接抄进考场作文，中文注释说明用法与替换位置。</p></div>';
  }

  return { homeHtml, sampleHtml, tplHtml, coreHtml, titleOf, sampleText:key=>papers[key]?.en };
})();
