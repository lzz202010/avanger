'use strict';
/* 英语二预测小样（本地预览）：2 篇写作预测（自拟）+ 1 篇阅读迁移（2023 真题）+ 总览。
   与真题记录分开：状态由 fieldbook-lessons.js 存进 av.field.lessons.v1 的 pred 字段。
   渲染只产出 HTML，动作统一走 data-do="lesson" data-v="predAct:..."。 */
window.FieldEnglishPred = (() => {
  const esc = s => {
    const g = typeof globalThis !== 'undefined' ? globalThis : window;
    if (typeof g.esc === 'function') return g.esc(s == null ? '' : s);
    return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  };
  const rich = t => esc(t).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>');
  const plain = t => String(t || '').replace(/[\[\]]/g, '');
  const wc = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;

  // ── 写作预测 1：邮件（自拟）────────────────────────────────────────────
  const MAIL = {
    id: 'mail',
    title: '先写清活动是什么，再把邀请问出口',
    cue: '题里给了活动名 paper-cutting workshop。开头把它原样放进 invite you to 后面；中间补时间、地点和能做什么；第二问是 invite，结尾就要真的问出口，再给对方一个回复动作。',
    prompt: 'Directions: Suppose your university is going to hold a paper-cutting workshop for students. Write an email to your friend John to\n1) [introduce the workshop], and\n2) [invite him to take part in it].\nWrite your answer in about 100 words on the ANSWER SHEET.',
    meta: '称呼照题面：Dear John,　署名：Yours sincerely, Li Ming',
    en: 'Dear John,\n\nI am writing to invite you to a paper-cutting workshop at our university. It is one of the activities of our Culture Week and will be held in Room 302 of the Student Center from 2:00 to 4:00 this Saturday afternoon.\n\nA local artist will teach us how to cut red paper into flowers and animals. All the materials are free, and no experience is needed.\n\nWould you like to join me? I am sure you will enjoy it. Please let me know by Thursday so that I can save a seat for you.\n\nYours sincerely,\nLi Ming',
    paragraphs: [
      ['开头：把活动名原样接在 invite you to 后面', 'I am writing to invite you to', '写信邀请你参加学校的剪纸工作坊。它是校园文化周的活动之一，周六下午 2 点到 4 点在学生中心 302 室举行。', '题里给的活动名 a paper-cutting workshop 直接放在 invite you to 后面，不改写、不换词。第二句用 It 指代工作坊，用 will be held 交代时间和地点。Culture Week 是自拟细节，可换成任意活动归属。'],
      ['介绍：一句写做什么，一句拆掉顾虑', 'teach us how to cut', '本地艺人会教我们把红纸剪成花朵和动物。所有材料免费，也不需要任何经验。', '介绍活动别只写 interesting。写一个看得见的动作：teach us how to cut red paper into flowers and animals；再补一句 no experience is needed，零基础的人也知道自己能来。'],
      ['第二问：直接邀请，再给一个具体动作', 'Would you like to join me?', '你愿意和我一起去吗？我相信你会喜欢。请在周四前告诉我，这样我能帮你留个座位。', '第二问是 invite him to take part in it，结尾必须真的发出邀请。Would you like to...? 是直接问句；再加一个具体动作 Please let me know by Thursday so that I can save a seat for you，邀请就落到可执行的一步。']
    ],
    why: '题目把两个任务写得很清楚：introduce + invite。介绍只要三样：是什么（paper-cutting workshop）、什么时候在哪里（周六下午、学生中心 302）、能做什么（学剪纸、材料免费）。第二问是邀请，所以结尾用问句把邀请问出口，再给一个回复期限和具体动作。',
    short: 'Dear John,\n\nI am writing to invite you to a paper-cutting workshop at our university. It will be held in Room 302 of the Student Center from 2:00 to 4:00 this Saturday afternoon. A local artist will teach us how to cut red paper into flowers and animals, and all the materials are free.\n\nWould you like to join me? Please let me know by Thursday so that I can save a seat for you.\n\nYours sincerely,\nLi Ming',
    shortNote: '只剩几分钟时，保留：邀请句 + 时间地点 + 做什么 + 免费 + 直接邀请 + 回复动作。删掉 Culture Week、no experience 和 I am sure you will enjoy it。',
    slots: [
      ['活动名', 'paper-cutting workshop', 'tea art workshop / kite-making class / calligraphy class', '题里给什么就用什么，原样放进 invite you to 后面。'],
      ['时间地点', 'Room 302 of the Student Center；2:00–4:00 this Saturday afternoon', 'the Art Building, Room 105；3:00–5:00 this Friday afternoon', '用 will be held in + 地点 + from + 时间 + to + 时间 + 日期。'],
      ['活动内容与门槛', 'cut red paper into flowers and animals；all the materials are free, no experience is needed', 'make tea and taste different kinds of tea / paint a kite and fly it；bring a pair of scissors if you have one', '写一个看得见的动作，再拆掉对方的一个顾虑；两句都别写 interesting。'],
      ['邀请与回复动作', 'Would you like to join me? Please let me know by Thursday so that I can save a seat for you.', 'Would you like to come with me? Please tell me by Wednesday so that I can book a place for you.', '第二问是 invite：先直接问，再给期限 + 一个具体动作。']
    ],
    second: [
      ['invite him to take part in it / invite him to participate', '明确发出邀请 + 一个回复动作', 'Would you like to join me? Please let me know by Thursday so that I can save a seat for you.', '2025 短剧、2022 美食节、2021 线上会议'],
      ['ask for his opinion', '问他的看法，不是邀请', 'What do you think of this plan? Would you like to add anything?', '2024 古镇调研'],
      ['give your reason(s)', '给出理由，不是邀请', 'I recommend ... because ... / The main reason is that ...', '2023 艺展还是机器人展'],
      ['tell him about your arrangements', '时间、地点、规则', 'We could hold it on Friday afternoon in Room 201. Each speaker will have three minutes.', '2019 城市交通辩论'],
      ['give them some tips', '两条具体注意事项', "You'd better wear comfortable shoes and bring some water.", '2020 古迹游览'],
      ['suggest a future meeting', '提出新时间，把决定留给对方', 'Would it be possible for us to meet next Monday?', '2018 取消拜访']
    ],
    swap: {
      prompt: 'Suppose your university is collecting ideas for Culture Week. Write an email to the organizer, Ms. Wang, to 1) suggest an activity, and 2) explain your reasons.',
      lines: [
        'I am writing to suggest that we organize a paper-cutting workshop during Culture Week.',
        'First and foremost, students can learn about traditional Chinese culture by cutting red paper into flowers and animals, which would broaden their horizons. In addition, a local artist can be invited to teach us, so that everyone can join in without any experience.'
      ],
      note: '第二问从 invite 换成 explain your reasons，结尾的 Would you like...? 就要换成理由句；2023 艺展题就是这种问法。'
    },
    exams: [
      ['2025 · 小作文 · 名著短剧邀请', 'Write your friend John an email to: 1) introduce the play, and 2) invite him to take part in it.', '同样 introduce + invite；2025 请 John 参演（play a role），这题请他来参加工作坊（join / take part in）；开头都能用 I am writing this email to introduce ... and invite you to ...'],
      ['2022 · 小作文 · 校园美食节', 'Write an e-mail to the international students ... to 1) introduce the food festival, and 2) invite them to participate.', '对象是复数 international students，称呼 Dear international students,；结尾 invite them to participate。'],
      ['2024 · 小作文 · 古镇调研', 'Write him an email to 1) put forward your plan, and 2) ask for his opinion.', '第二问是问意见，结尾用 What do you think of this plan?，不能套 Would you like to join me?'],
      ['2019 · 小作文 · 城市交通辩论', 'Write him an email to 1) suggest a specific topic with your reasons, and 2) tell him about your arrangements.', '第二问是告知安排，写时间、地点、规则；没有邀请。'],
      ['2023 · 小作文 · 艺展还是机器人展', 'Write him an email to 1) make a suggestion, and 2) give your reason(s).', '建议 + 理由；用 I recommend ... because ...'],
      ['2021 · 小作文 · 线上会议', 'Write an email to Jack ... to 1) invite him to participate, and 2) tell him the details.', '先邀请再补细节；细节用 will be held / will start。'],
      ['2020 · 小作文 · 古迹游览', 'Write an email to 1) tell them about the site, and 2) give them some tips for the tour.', '介绍 + 注意事项；tips 用 You’d better ... / It is advisable to ...'],
      ['2018 · 小作文 · 取消拜访', 'Write him an email to 1) apologize and explain the situation, and 2) suggest a future meeting.', '道歉 + 改约；用 Would it be possible for us to ...?']
    ],
    record: [
      ['年份 / 题号', '预测练习 · 自拟（无真题年份与题号）'],
      ['触发词', 'Write an email to ... to 1) introduce ... and 2) invite him to take part in it.'],
      ['可能误判', '第二问写成 ask for opinion；或只写 I hope you can come，没有直接问句和回复动作。'],
      ['最低成本核验', '圈出第二问动词：invite → 结尾必须有 Would you like ...? 或明确邀请；ask for opinion → 结尾必须是 What do you think ...?'],
      ['来源', '题面自拟；句式核对八哥 207/208 板书；真题题面对照站内 e2/d/2018–2025.js 的 w47 条。']
    ],
    source: '预测练习 · 自拟：题面、范文与批注均为本站自拟，不是真题，也不是八哥原话。句式参考八哥保命课 207（邀请信：I am writing this email to invite you to ...）与 208（建议/目的扩展：so that you can ...；which would bring convenience to you）的板书整理。'
  };

  // ── 写作预测 2：图表（自拟数据）───────────────────────────────────────
  const CHART = {
    id: 'chart',
    title: '先看横轴有没有年份，再决定用哪种句式',
    cue: '图里有 2020 和 2024 两个年份，是动态变化：第一段用 from / to 和 rose / fell 写升降；第二段用 may 写可能的原因；第三段给城市一个具体动作。46% 到 28% 是降了 18 个百分点，不是 18%。',
    prompt: 'Directions: Write an essay based on the chart below. In your writing, you should\n1) [interpret the chart], and\n2) [give your comments].\nYou should write about 150 words on the ANSWER SHEET. (15 points)',
    en: 'The bar chart shows how residents in a certain city mainly got to work in 2020 and 2024. In 2020, private cars were the most common choice, accounting for 46%, compared with 38% for public transport and 16% for walking or cycling. In 2024, the share of public transport rose to 51% and that of walking or cycling to 21%, while private cars fell to 28%.\n\nTwo factors may explain this shift. First, the city has expanded its subway and bus networks in recent years, which makes public transport faster and more convenient. Second, higher parking fees and growing concern about air quality may have encouraged more residents to leave their cars at home. The 18-percentage-point fall in car use shows how strong this shift is.\n\nThis trend is likely to continue. The city could further improve bike lanes and bus services so that more people can travel in a greener and cheaper way.',
    paragraphs: [
      ['第一段：两个年份 → 用 from / to 和 rose / fell', 'rose to 51%', '柱状图显示某市居民在 2020 年和 2024 年主要怎么通勤。2020 年私家车最多，占 46%；公共交通 38%，步行或骑行 16%。2024 年公共交通升到 51%，步行或骑行升到 21%，私家车降到 28%。', '横轴有两个年份，是动态变化。先交代图在比什么，再按“最大项 → 其余项”写 2020，最后写 2024 的升降。46%→28% 是下降 18 个百分点（18 percentage points），不是下降 18%；38%→51% 同理。'],
      ['第二段：图上只有比例，原因用 may 留余地', 'may explain this shift', '两个因素可以解释这个变化。第一，城市近几年扩建了地铁和公交网络，公共交通更快更方便。第二，停车费上涨、对空气质量的担心，可能让更多居民把车留在家里。私家车占比下降 18 个百分点，说明这个变化不小。', '图上只给比例，不给原因。用 Two factors may explain ... 和 may have encouraged 留余地。每条原因都要能贴回数据：公交升 ↔ 地铁公交扩建；私家车降 ↔ 停车费、空气质量。'],
      ['第三段：给城市一个具体动作，不喊口号', 'so that more people can', '这个趋势可能继续。城市可以进一步完善自行车道和公交服务，让更多人用更绿色、更省钱的方式出行。', '第三段别只写 It is important。给一个城市能做的动作：improve bike lanes and bus services；再用 so that 写结果。趋势用 is likely to continue，比 will 稳。']
    ],
    why: '图表题第一步不是背模板，而是看结构：横轴有没有年份？单位是 % 还是数量？几个选项能不能相加？这题有两个年份、三项互斥、相加正好 100%，所以第一段用动态句式；第二段解释原因要留余地；第三段评论要落到可执行的动作。',
    numbers: [
      ['46% → 28%', '下降 18 个百分点（fall by 18 percentage points）；相对降幅约 39%（18 ÷ 46）。', '写 from 46% to 28% 或 by 18 percentage points 最稳；别写 decreased by 18%，那会被读成相对降幅。'],
      ['38% → 51%', '上升 13 个百分点（rise by 13 percentage points）；51 ÷ 38 ≈ 1.34 倍。', '别写 rose by 13%；要写百分点的变化就加 percentage points。'],
      ['16% → 21%', '上升 5 个百分点（rise by 5 percentage points）。', '小变化不用硬说 dramatic，用 slightly / modestly 即可。'],
      ['三项相加', '2020：46 + 38 + 16 = 100%；2024：28 + 51 + 21 = 100%。', '互斥选项可以写 accounting for 46%；可多选调查（2021、2024、2025）各项相加超过 100%，不能相加，也不能把某一项说成“大多数人”。']
    ],
    switchCases: [
      ['静态调查（无年份，只有几项占比；如 2025、2021、2024、2018、2020）', '一般现在时；用 Of those surveyed, X% ... / while Y% ...；不要写 from ... to ...。', 'The bar chart shows a survey of how 1,000 college students learn English outside class. Of those surveyed, 62% watched short videos, followed by 48% who read English articles online. Only 19% took online courses.（自拟数字，仅示范句式）'],
      ['年份变化（如 2023 折线）', '先交代时间跨度；用 rose from X in 2012 to Y in 2021, an increase of Z percentage points。', 'The line chart shows the change in health literacy from 2012 to 2021. The figure rose steadily from 8.8% to 25.4%, an increase of 16.6 percentage points.'],
      ['包含关系（如 2022 总体与农村）', '总体和农村分开写，不能相加；用 while 并列。', 'Rural deliveries rose from 12 billion to 30 billion pieces, while the national total grew from 51 billion to 83 billion. Rural areas are part of the national total, so the two figures cannot be added.'],
      ['数量而不是百分比', '用 the number of + 复数名词 + rose / fell；别丢单位（billion pieces、percent）。', 'The number of rural delivery parcels rose from 12 billion to 30 billion pieces.']
    ],
    exams: [
      ['2025 · 48 · 老年人休闲活动', '5 项活动，%：看电视 90.8、散步 68.3、养花 34.7、阅读 31.8、下棋 18.4；相加 244%，可多选。', 'reported watching TV；respectively 对应两个并列数字；每一项都是“选该项的人占受访者比例”，不能相加，也不能说 90.8% 的人只看电视。'],
      ['2021 · 48 · 居民体育锻炼方式', '4 项，%：独自 54.3、和朋友 47.7、和家人 23.9、团体 15.8；相加 141.7%，可多选。', 'Of those surveyed, 54.3% exercised alone and 47.7% did so with friends.'],
      ['2024 · 48 · 劳动实践课收获', '4 项，%：提升动手能力 84.8、学习相关知识 91.3、增强合作能力 32.6、心情舒畅 54.4；相加 263.1%，可多选。', '最高项是学习相关知识 91.3%，不是动手能力 84.8%；按数字排序再写。'],
      ['2023 · 48 · 健康素养水平', '2012–2021 折线：8.80% → 25.40%，跨年变化。', 'rose from 8.8% in 2012 to 25.4% in 2021, an increase of 16.6 percentage points（不是 16.6%）。'],
      ['2022 · 48 · 快递业务量', '2018–2020，单位十亿件：总体 51 / 64 / 83，农村 12 / 15 / 30；包含关系。', 'Rural deliveries rose from 12 billion to 30 billion pieces, while the national total grew from 51 billion to 83 billion.'],
      ['2019 · 48 · 本科毕业生去向', '2013 vs 2018，%：就业 68.1 → 60.7、升学 26.3 → 34.0、创业 1.3 → 2.6。', '一升一降用 while 串：employment fell from 68.1% to 60.7%, while further study rose from 26.3% to 34.0%.'],
      ['2018 · 48 · 选择餐厅的关注因素', '饼图，%：特色 36.3、服务 26.8、价格 23.8、环境 8.4、其他 4.7；相加 100%。', 'accounted for the largest share at 36.3%；静态图不用 from ... to ...。'],
      ['2020 · 48 · 手机阅读目的', '饼图，%：学习知识 59.5、消磨时间 21.3、获取信息 17.0、其他 2.2；相加 100%。', 'Learning accounted for the largest share at 59.5%；用百分数作主语。']
    ],
    record: [
      ['年份 / 题号', '预测练习 · 自拟（图表与数据自拟）'],
      ['触发词', 'Write an essay based on the chart below ... 1) interpret the chart, and 2) give your comments.'],
      ['可能误判', '把 46%→28% 写成 decreased by 18%；把可多选调查各项相加；把 may 的原因写成必然结论。'],
      ['最低成本核验', '先看横轴：有年份 → from ... to ... / by X percentage points；无年份 → Of those surveyed ...；再看单位（% 还是 billion）和是否可多选或包含。'],
      ['来源', '图表与数据自拟；真题对照数字逐张核对 e2/figs/2018–2025-w48-p14/15.webp。']
    ],
    source: '预测练习 · 自拟：图表、数据、范文与批注均为本站自拟，非真题。句式参考八哥大作文 210/211/297 板书整理（From the chart ... / First and foremost ... / may ... 等为本站改写，不是教师原话）。'
  };

  // ── 阅读迁移：2023 Text 3 第 33 题（真题）──────────────────────────────
  const READ = {
    id: 'read2',
    key: 'read',
    title: '先问这题在问谁，再回原文找那句',
    name: '互联网与记忆',
    passage: [
      'The Internet may be changing merely what we remember, not our capacity to do so, suggests Columbia University psychology professor Betsy Sparrow. In 2011, Sparrow led a study in which participants were asked to record 40 factoids in a computer (“an ostrich’s eye is bigger than its brain,” for example). Half of the participants were told the information would be erased, while the other half were told it would be saved. Guess what? The latter group made no effort to recall the information when quizzed on it later, because they knew they could find it on their computers. In the same study, a group was asked to remember both the information and the folders it was stored in. They didn’t remember the information, but they remembered how to find the folders. In other words, human memory is not deteriorating but “adapting to new communications technology,” Sparrow says.',
      'In a very practical way, the Internet is becoming an external hard drive for our memories, a process known as “cognitive offloading.” Traditionally, this role was fulfilled by data banks, libraries, and other humans. Your father may never remember birthdays because your mother does, for instance. Some worry that this is having a destructive effect on society, but Sparrow sees an upside. Perhaps, she suggests, the trend will change our approach to learning from a focus on individual facts and memorization to an emphasis on more conceptual thinking—something that is not available on the Internet. “I personally have never seen all that much intellectual value in memorizing things,” Sparrow says, adding that we haven’t lost our ability to do it.',
      'Still other experts say it’s too soon to understand how the Internet affects our brains. There is no experimental evidence showing that it interferes with our ability to focus, for instance, wrote psychologists Christopher Chabris and Daniel J. Simons. And surfing the web exercised the brain more than reading did among computer-savvy older adults in a 2008 study involving 24 participants at the Semel Institute for Neuroscience and Human Behavior at the University of California, Los Angeles.',
      '“There may be costs associated with our increased reliance on the Internet, but I’d have to imagine that overall the benefits are going to outweigh those costs,” observes psychology professor Benjamin Storm. “It seems pretty clear that memory is changing, but is it changing for the better? At this point, we don’t know.”'
    ],
    stem: 'Which of the following would Sparrow support about the Internet?',
    stemZh: 'Sparrow 会支持下面哪一项关于互联网的说法？',
    opts: [
      ['A', 'It may reform our learning approach.'],
      ['B', 'It may impact our society negatively.'],
      ['C', 'It may enhance our adaptability to technology.'],
      ['D', 'It may interfere with our conceptual thinking.']
    ],
    answer: 'A',
    evidence: 'Perhaps, she suggests, the trend will change our approach to learning from a focus on individual facts and memorization to an emphasis on more conceptual thinking—something that is not available on the Internet.',
    trap: 'adapting to new communications technology',
    s1: [
      ['author', '作者对互联网的态度'],
      ['sparrow', 'Sparrow 支持的观点'],
      ['cause', '互联网改变记忆的原因'],
      ['change', '记忆变化带来的结果']
    ],
    s1fb: {
      author: '题干里的人名是 Sparrow，不是 the author。先锁定 Sparrow，别把作者或别人的态度算到她头上。',
      cause: '题干没有 why / because / cause，问的是她 would support 哪一项，是观点题，不是原因题。',
      change: '题干没有 before / now 或 from ... to ... 的对比，不是变化题；would Sparrow support 问的是她支持哪一项，是观点题。'
    },
    s2fb: {
      1: '¶1 确实有 Sparrow，但讲的是她的实验：受试者记住的是文件夹位置，结论是记忆在适应技术。题干问的是她对互联网的整体判断，继续往后找她正面表态的那句。',
      3: '¶3 是 Still other experts（Chabris、Simons 等）的看法，不是 Sparrow。',
      4: '¶4 说话的是 Benjamin Storm，不是 Sparrow。'
    },
    wrong: {
      B: 'B 与 Sparrow 相反：¶2 说 Some worry that this is having a destructive effect on society, but Sparrow sees an upside。她看到的是好处，不是负面影响。',
      C: 'C 看起来最像：原文 ¶1 末句确实有 adapting to new communications technology。但原句的主语是 human memory（记忆在适应技术），C 的主语是 It（互联网），还把 adapting 换成了 our adaptability（我们的适应力）。主体变了：记忆适应技术 ≠ 互联网提升我们的适应力。回 ¶2 看 Sparrow 正面评价互联网的那句，再选一次。',
      D: 'D 与 ¶2 相反：她说趋势会把学习重点转向 more conceptual thinking（概念思维），不是干扰概念思维；¶3 还说没有实验证据表明互联网干扰专注力。'
    },
    solved: [
      ['A', '同义替换', 'change our approach to learning → reform our learning approach。她支持的是学习方式会改变。'],
      ['C', '最强干扰 · 主体变化', '原文 ¶1：human memory is not deteriorating but “adapting to new communications technology”。主语是 memory（记忆在适应技术），C 把主语换成 It（互联网），把 adapting 变成 our adaptability（我们的适应力）。'],
      ['B', '与原文相反', '¶2：Some worry ... destructive effect on society, but Sparrow sees an upside。她看到的是好处。'],
      ['D', '与原文相反', '¶2 说趋势会转向 an emphasis on more conceptual thinking，不是干扰概念思维；¶3 也说没有实验证据表明它干扰专注力。']
    ],
    record: [
      ['年份 / 题号', '2023 · Text 3 · 第 33 题（真题）'],
      ['触发词', 'Which of the following would Sparrow support about the Internet?'],
      ['可能误判', '被 C 的 adapting 原词吸走，忽略主语从 memory 变成 the Internet / our adaptability。'],
      ['最低成本核验', '先锁题干人名 Sparrow → 回 ¶2 找 she suggests 后的正面判断 → 再比对选项主语和动词。'],
      ['来源', '站内 e2/d/2023.js，2023-r3；原文仅修正题库 OCR 的三处空格/连写。']
    ],
    source: '真题对照：2023 年英语二 Text 3（站内 e2/d/2023.js，2023-r3）第 33 题。原文只修正题库 OCR 的三处空格/连写（iton → it on；ifs → it’s；isitchanging → it is changing），选项与答案未改。'
  };

  // ── 渲染工具 ────────────────────────────────────────────────────────
  function modelBlocks(model, en, letter) {
    const parts = en.split(/\n\n/);
    const body = letter ? parts.slice(1, -1) : parts;
    const sal = letter ? parts[0] : '', sig = letter ? parts[parts.length - 1] : '';
    return model.paragraphs.map(([title, focus, zh, note], i) => {
      let line = body[i] || '';
      if (letter && i === 0) line = sal + '\n\n' + line;
      if (letter && i === model.paragraphs.length - 1) line += '\n\n' + sig;
      const marked = esc(line).replace(esc(focus), '<mark>' + esc(focus) + '</mark>');
      return '<div><h2>' + esc(title) + '</h2><p lang="en">' + marked + '</p><p class="es-zh">' + esc(zh) +
        '</p><p class="es-note">' + esc(note) + '</p></div>';
    }).join('');
  }

  function modelHead(en, label) {
    return '<div class="es-mode"><small>本站示范 · ' + wc(en) + ' 词</small><label><input type="checkbox">只看英文</label></div>' +
      '<div class="es-intro"><h1>' + esc(label.title) + '</h1><p>' + esc(label.cue) + '</p></div>';
  }

  function table(rows, head) {
    return '<div class="rp-table-wrap"><table class="rp-table"><thead><tr>' +
      head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map(r => '<tr>' + r.map((c, i) => '<td' + (i === 0 ? ' class="rp-k"' : '') + '>' + esc(c) + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>';
  }

  function itemList(rows, kind) {
    return '<div class="rp-list">' + rows.map(r => {
      if (kind === 'second') {
        const [q, need, en, exam] = r;
        return '<div class="rp-item"><div class="rp-item-h"><b lang="en">' + esc(q) + '</b><span>' + esc(exam) + '</span></div>' +
          '<p class="rp-item-need">' + esc(need) + '</p><p class="rp-item-en" lang="en">' + esc(en) + '</p></div>';
      }
      if (kind === 'slot') {
        const [pos, cur, alt, note] = r;
        return '<div class="rp-item"><div class="rp-item-h"><b>' + esc(pos) + '</b><span>' + esc(cur) + '</span></div>' +
          '<p class="rp-item-en" lang="en">→ ' + esc(alt) + '</p><p class="rp-item-need">' + esc(note) + '</p></div>';
      }
      if (kind === 'number') {
        const [num, read, write] = r;
        return '<div class="rp-item"><div class="rp-item-h"><b>' + esc(num) + '</b></div>' +
          '<p class="rp-item-need">' + esc(read) + '</p><p class="rp-item-en">' + esc(write) + '</p></div>';
      }
      const [title, how, ex] = r;
      return '<div class="rp-item"><div class="rp-item-h"><b>' + esc(title) + '</b></div>' +
        '<p class="rp-item-need">' + esc(how) + '</p><p class="rp-item-en" lang="en">' + esc(ex) + '</p></div>';
    }).join('') + '</div>';
  }

  function recordList(rows) {
    return '<dl class="rp-dl">' + rows.map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>').join('') + '</dl>';
  }

  // ── 邮件页 ──────────────────────────────────────────────────────────
  function mailHtml(st, link) {
    const m = MAIL;
    const blocks = modelBlocks(m, m.en, true);
    const second = itemList(m.second, 'second');
    const slots = itemList(m.slots, 'slot');
    const examItem = ([t, p, note]) => '<li><b>' + esc(t) + '</b><p lang="en">' + esc(p) + '</p><p>' + esc(note) + '</p></li>';
    const exams = '<ul class="rp-exams">' + m.exams.slice(0, 4).map(examItem).join('') + '</ul>' +
      '<details class="rp-more"><summary>其余四年真题（2023 / 2021 / 2020 / 2018）</summary><ul class="rp-exams">' +
      m.exams.slice(4).map(examItem).join('') + '</ul></details>';
    const swap = '<div class="rp-box"><p class="rp-box-t">换成“建议 + 理由”的题面（自拟）</p>' +
      '<p lang="en">' + esc(m.swap.prompt) + '</p>' +
      m.swap.lines.map(l => '<p lang="en" class="rp-line">' + esc(l) + '</p>').join('') +
      '<p class="rp-hint">' + esc(m.swap.note) + '</p></div>';
    return '<div class="es-book es-transfer rp-book">' +
      '<div class="es-line"><span>英语二 · 写作 · 预测练习</span><span class="rp-nav-links">' +
        link('pred', '预测总览', 'fb-link') + link('pred:chart', '下一篇：图表 ›', 'fb-link') + '</span></div>' +
      '<article class="es-page"><div class="es-prompt"><div class="es-scene">' +
        '<small>预测练习 · 自拟 · 约 100 词</small>' +
        '<p class="es-excerpt" lang="en">' + rich(m.prompt) + '</p>' +
        '<p class="rp-meta">' + esc(m.meta) + '</p>' +
        '<p class="rp-selfnote">题面自拟，不是真题</p>' +
      '</div></div><div class="es-flow"><div class="es-model">' +
        modelHead(m.en, m) +
        '<div class="es-model-lines">' + blocks + '</div>' +
        '<section class="rp-sec"><h2>为什么这么写</h2><p>' + esc(m.why) + '</p></section>' +
        '<section class="rp-sec"><h2>第二问怎么接：先看题干最后一句</h2>' + second +
          '<p class="rp-hint">同一套开头和介绍，第二问变了，结尾就跟着换。只写 Looking forward to your reply 不算完成第二问。</p></section>' +
        '<section class="rp-sec"><h2>换场景怎么改</h2>' + slots + '</section>' +
        '<details class="rp-more"><summary>如果题面换成“建议 + 理由”</summary>' + swap + '</details>' +
        '<details class="rp-fold"><summary>只剩几分钟：删减版（' + wc(m.short) + ' 词）</summary>' +
          '<p lang="en" class="rp-short">' + esc(m.short) + '</p><p class="rp-hint">' + esc(m.shortNote) + '</p></details>' +
        '<details class="rp-more"><summary>八哥保命句式怎么套这题（207 / 208 板书）</summary><div class="rp-box">' +
          '<p class="rp-box-t">邀请句（207）</p><p lang="en">I am writing this email to invite you to a paper-cutting workshop at our university.</p>' +
          '<p class="rp-box-t">介绍 + 目的 / 好处（208：so that / which would）</p>' +
          '<p lang="en">First and foremost, a local artist will teach us how to cut red paper into flowers and animals, so that everyone can make a piece of work of their own.</p>' +
          '<p lang="en">All the materials are free, which would bring convenience to you.</p>' +
          '<p class="rp-box-t">结尾邀请（207）</p><p lang="en">I really hope you can be part of this event. I am looking forward to seeing you soon.</p>' +
          '<p class="rp-hint">以上按 207/208 板书句型套入本题；套用句由本站改写，不是教师原话。</p></div></details>' +
        '<section class="rp-sec"><h2>真题对照（2018–2025 小作文）</h2>' + exams + '</section>' +
        '<section class="rp-sec rp-record"><h2>可迁移记录</h2>' + recordList(m.record) + '</section>' +
        '<p class="rp-source">' + esc(m.source) + '</p>' +
      '</div></div></article></div>';
  }

  // ── 图表页 ──────────────────────────────────────────────────────────
  function chartSvg() {
    const W = 480, H = 300, left = 46, right = 462, top = 46, base = 238;
    const max = 60, scale = (base - top) / max;
    const y = v => (base - v * scale).toFixed(1);
    const cats = [['公共交通', 38, 51], ['私家车', 46, 28], ['步行或骑行', 16, 21]];
    const grid = [0, 10, 20, 30, 40, 50, 60].map(v =>
      '<line x1="' + left + '" x2="' + right + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--line)" stroke-width="1"/>' +
      '<text x="' + (left - 8) + '" y="' + (Number(y(v)) + 4) + '" text-anchor="end" font-size="11" fill="var(--soft)">' + v + '</text>').join('');
    const bars = cats.map(([name, a, b], i) => {
      const cx = left + (right - left) * (i + 0.5) / 3;
      const bw = 40, gap = 10;
      const xa = cx - bw - gap / 2, xb = cx + gap / 2;
      const bar = (x, v, fill, extra) =>
        '<rect x="' + x + '" y="' + y(v) + '" width="' + bw + '" height="' + (base - Number(y(v))).toFixed(1) + '" rx="2" fill="' + fill + '"' + extra + '/>' +
        '<text x="' + (x + bw / 2) + '" y="' + (Number(y(v)) - 5) + '" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">' + v + '%</text>';
      return bar(xa, a, 'var(--acc)', ' fill-opacity=".32"') + bar(xb, b, 'var(--acc)', '') +
        '<text x="' + cx + '" y="' + (base + 20) + '" text-anchor="middle" font-size="12" fill="var(--ink)">' + name + '</text>';
    }).join('');
    return '<svg class="rp-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="某市居民主要通勤方式：2020 年公共交通 38%、私家车 46%、步行或骑行 16%；2024 年分别为 51%、28%、21%">' +
      '<text x="' + W / 2 + '" y="22" text-anchor="middle" font-size="14" font-weight="600" fill="var(--ink)">某市居民主要通勤方式（2020 年与 2024 年）</text>' +
      grid + bars +
      '<rect x="300" y="34" width="12" height="12" rx="2" fill="var(--acc)" fill-opacity=".32"/><text x="318" y="44" font-size="12" fill="var(--soft)">2020 年</text>' +
      '<rect x="384" y="34" width="12" height="12" rx="2" fill="var(--acc)"/><text x="402" y="44" font-size="12" fill="var(--soft)">2024 年</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="var(--soft)">占比（%），受访居民为单选</text>' +
      '</svg>';
  }

  function chartHtml(st, link) {
    const m = CHART;
    const blocks = modelBlocks(m, m.en, false);
    const nums = itemList(m.numbers, 'number');
    const sw = itemList(m.switchCases.slice(0, 1), 'switch') +
      '<details class="rp-more"><summary>另外三种口径：年份变化 / 包含关系 / 数量</summary>' + itemList(m.switchCases.slice(1), 'switch') + '</details>';
    const examItem = ([t, data, note]) => '<li><b>' + esc(t) + '</b><p>' + esc(data) + '</p><p lang="en">' + esc(note) + '</p></li>';
    const exams = '<ul class="rp-exams">' + m.exams.slice(0, 4).map(examItem).join('') + '</ul>' +
      '<details class="rp-more"><summary>其余四年真题（2024 / 2019 / 2018 / 2020）</summary><ul class="rp-exams">' +
      m.exams.slice(4).map(examItem).join('') + '</ul></details>';
    const dataRows = [['公共交通', '38%', '51%', '+13 个百分点'], ['私家车', '46%', '28%', '−18 个百分点'], ['步行或骑行', '16%', '21%', '+5 个百分点'], ['合计', '100%', '100%', '—']];
    const data = table(dataRows, ['通勤方式', '2020 年', '2024 年', '变化']);
    return '<div class="es-book es-transfer rp-book">' +
      '<div class="es-line"><span>英语二 · 写作 · 预测练习</span><span class="rp-nav-links">' +
        link('pred', '预测总览', 'fb-link') + link('pred:read2', '下一篇：阅读迁移 ›', 'fb-link') + '</span></div>' +
      '<article class="es-page"><div class="es-prompt"><div class="es-scene">' +
        '<small>预测练习 · 自拟 · 约 150 词</small>' +
        chartSvg() +
        '<details class="rp-data"><summary>图中数据（自拟）</summary>' + data + '</details>' +
        '<p class="es-excerpt" lang="en">' + rich(m.prompt) + '</p>' +
        '<p class="rp-selfnote">图表与数据均为自拟，不是真题</p>' +
      '</div></div><div class="es-flow"><div class="es-model">' +
        modelHead(m.en, m) +
        '<div class="es-model-lines">' + blocks + '</div>' +
        '<section class="rp-sec"><h2>为什么这么写</h2><p>' + esc(m.why) + '</p></section>' +
        '<section class="rp-sec"><h2>数字别写混：差值、百分点、百分比</h2>' + nums + '</section>' +
        '<section class="rp-sec"><h2>换图怎么办：先看横轴和分母</h2>' + sw + '</section>' +
        '<details class="rp-more"><summary>八哥终极模板怎么套这题（210 / 211 / 297 板书）</summary><div class="rp-box">' +
          '<p class="rp-box-t">第一段（210）</p>' +
          '<p lang="en">From the chart, we can clearly see that an increase took place in the percentage of public transport, from 38% in 2020 to 51% in 2024. Meanwhile, the proportion of private cars declined from 46% to 28% during the same period.</p>' +
          '<p class="rp-box-t">第二段（211）</p>' +
          '<p lang="en">First and foremost, from better public transport, residents can get numerous benefits, such as saving time, saving money and protecting the environment, which would explain what appears in the chart. In addition, it can be attributed to the city’s strong planning for green travel, which explains what appears in the chart.</p>' +
          '<p class="rp-box-t">第三段（297）</p>' +
          '<p lang="en">With due consideration of all these factors, we may make a rational prediction: the share of public transport is projected to show an upward trend.</p>' +
          '<p class="rp-hint">模板句按 210/211/297 板书整理并填入本题数据；套用句由本站改写，不是教师原话。写的时候别漏掉 2024 年的数字，也别把 18 个百分点写成 18%。</p></div></details>' +
        '<section class="rp-sec"><h2>真题对照：先看口径，再套句式（数据已核对原图）</h2>' + exams + '</section>' +
        '<section class="rp-sec rp-record"><h2>可迁移记录</h2>' + recordList(m.record) + '</section>' +
        '<p class="rp-source">' + esc(m.source) + '</p>' +
      '</div></div></article></div>';
  }

  // ── 阅读迁移页 ────────────────────────────────────────────────────────
  function readHtml(st, link) {
    const r = READ;
    const s1 = st.s1, s2 = st.s2, pick = st.pick;
    const solved = pick === 'A';
    const showTrap = st.tried.includes('C') || solved;
    const paras = r.passage.map((text, i) => {
      const n = i + 1;
      let html = esc(text);
      if (n === 2 && s2 === 'ok') html = html.replace(esc(r.evidence), '<mark>' + esc(r.evidence) + '</mark>');
      if (n === 1 && showTrap) html = html.replace(esc(r.trap), '<mark class="rp-warn">' + esc(r.trap) + '</mark>');
      return '<div id="fbP' + n + '" class="fb-para' + (n === 2 && s2 === 'ok' ? ' cited' : '') + '">' +
        '<span class="rp-pnum" aria-hidden="true">' + n + '</span><p lang="en">' + html + '</p></div>';
    }).join('');

    const s1Html = '<div class="rp-step" data-step="1"><h2><span>1</span>先预判：这题要你找什么？</h2>' +
      '<p class="rp-lead">阅读先看题干问谁、问什么：态度题找作者的评价词；原因题找 because / lead to；变化题找 before / now；观点题先锁定题干里的人名。</p>' +
      '<div class="rp-choices">' + r.s1.map(([k, label]) =>
        '<button type="button" class="rp-choice' + (s1 === 'ok' && k === 'sparrow' ? ' is-ok' : st.s1bad.includes(k) ? ' is-bad' : '') +
        '" data-do="lesson" data-v="predAct:read2:s1:' + k + '"' + (s1 === 'ok' ? ' disabled' : '') + '>' + esc(label) + '</button>').join('') + '</div>' +
      (s1 === 'ok'
        ? '<div class="rp-fb is-ok"><b>判断对了。</b>would Sparrow support = 她本人会同意哪一项。先锁定人名 Sparrow，再找她正面表态的句子。</div>'
        : st.s1bad.map(k => '<div class="rp-fb is-bad">' + esc(r.s1fb[k]) + '</div>').join('')) +
      '</div>';

    const s2Html = s1 !== 'ok' ? '' :
      '<div class="rp-step" data-step="2"><h2><span>2</span>再定位：Sparrow 的观点主要在哪一段？</h2>' +
      '<p class="rp-lead">题干出现人名，先回原文找她本人说的话；找到后再看选项。</p>' +
      '<div class="rp-paras">' + [1, 2, 3, 4].map(n =>
        '<button type="button" class="rp-para-btn' + (s2 === 'ok' && n === 2 ? ' is-ok' : st.s2bad.includes(n) ? ' is-bad' : '') +
        '" data-do="lesson" data-v="predAct:read2:s2:' + n + '"' + (s2 === 'ok' ? ' disabled' : '') + '>¶' + n + '</button>').join('') + '</div>' +
      (s2 === 'ok'
        ? '<div class="rp-fb is-ok"><b>对，在 ¶2。</b>Sparrow sees an upside 之后，she suggests 引出她的判断：学习方式会从背事实转向概念思考。 ' + link('goto:2', '看原文第 2 段 ↗', 'fb-link') + '</div>'
        : st.s2bad.map(n => '<div class="rp-fb is-bad">' + esc(r.s2fb[n]) + '</div>').join('')) +
      '</div>';

    const optHtml = r.opts.map(([a, text]) => {
      const cls = solved ? (a === 'A' ? ' correct' : ' is-dim') : st.tried.includes(a) ? ' wrong' : '';
      const dis = solved || st.tried.includes(a);
      return '<button type="button" class="fb-option rp-opt' + cls + '" data-do="lesson" data-v="predAct:read2:pick:' + a + '"' + (dis ? ' disabled' : '') + '>' +
        '<b>' + a + '</b><span lang="en">' + esc(text) + '</span></button>';
    }).join('');

    const s3Html = s2 !== 'ok' ? '' :
      '<div class="rp-step" data-step="3"><h2><span>3</span>对选项：先自己判断，再看换词和干扰项</h2>' +
      '<blockquote class="rp-quote" lang="en">' + (solved
        ? esc(r.evidence).replace(esc('change our approach to learning'), '<mark>change our approach to learning</mark>')
        : esc(r.evidence)) + '</blockquote>' +
      (solved ? '' : '<p class="rp-lead">对照原文和四个选项：可能换词不换意思，也可能原词重现但主语变了。选一个你认为 Sparrow 会支持的选项。</p>') +
      '<div class="rp-opts">' + optHtml + '</div>' +
      (solved
        ? '<div class="rp-result"><div class="rp-answer"><span>判断正确</span><b>答案 A</b></div>' +
          '<div class="rp-pairs">' +
            '<div><span lang="en">change our approach to learning</span><b>→</b><span lang="en">reform our learning approach</span><small>A 项 · 同义替换</small></div>' +
            '<div><span lang="en">“adapting to new communications technology”</span><b>→</b><span lang="en">our adaptability to technology</span><small>C 项 · 主语被换</small></div>' +
            '<div><span lang="en">sees an upside</span><b>→</b><span lang="en">destructive effect on society（相反）</span><small>B 项 · 反义</small></div>' +
            '<div><span lang="en">an emphasis on more conceptual thinking</span><b>→</b><span lang="en">interfere with our conceptual thinking</span><small>D 项 · 相反</small></div>' +
          '</div>' +
          r.solved.map(([a, tag, text]) => '<p class="rp-why' + (a === 'A' ? ' is-ok' : '') + '"><b>' + a + ' · ' + esc(tag) + '</b>' + esc(text) + '</p>').join('') +
          '<p class="rp-hint">同一招换一篇：2024 Text 3 第 33 题（According to Dugan ...）也是先锁题干人名再定位；干扰项 D 把 ¶2 的医生/法律内容套到 Dugan 头上。回看只说明可迁移，不算预测成绩。</p>' +
          '<p class="rp-next"><a class="fb-link" href="?day=1&amp;s=english&amp;sample=read">上一站：2025 Text 1 第 22 题（前后两句证据）›</a></p>' +
          '<section class="rp-sec rp-record"><h2>可迁移记录</h2>' + recordList(r.record) + '</section></div>'
        : st.tried.map(a => '<div class="rp-fb is-bad"><b>再想想：</b>' + esc(r.wrong[a]) + '</div>').join('')) +
      '</div>';

    return '<div class="fb-rail qg-nav rq-nav rp-nav">' +
      link('back', '‹ 返回', 'fb-link') +
      '<span class="rp-title">2023 · Text 3 · 第 33 题</span>' +
      link('rqText', '全文', 'fb-link rq-toggle') + '</div>' +
      '<section class="qg-split rq-reader rp-read"><article class="qg-read" tabindex="0" aria-label="阅读原文">' +
      '<small>2023　·　Text 3　' + esc(r.name) + '</small>' + paras + '</article>' +
      '<section class="qg-ask fr-paper fb-sheet" tabindex="0" aria-label="第 33 题">' +
      '<div class="qg-tools"><span>阅读迁移 · 真题</span>' +
        (s1 === 'ok' ? link('predAct:read2:reset', '重做', 'fb-link') : '') + '</div>' +
      '<p class="fr-question" lang="en">' + esc(r.stem) + '</p>' +
      '<p class="rp-cue">' + esc(r.stemZh) + '　·　先判断，再看证据；选对了才显示答案。</p>' +
      s1Html + s2Html + s3Html +
      '<p class="rp-source">' + esc(r.source) + '</p>' +
      '</section></section>';
  }

  // ── 总览 ────────────────────────────────────────────────────────────
  function hubHtml(st, link) {
    const cards = [
      ['pred:mail', '小作文 · 预测练习 · 自拟', '邮件：介绍活动 + 邀请', '题面里的活动名怎么嵌进第一句；第二问换成问意见、给理由或告安排时，结尾怎么跟着换。'],
      ['pred:chart', '大作文 · 预测练习 · 自拟', '图表：年份变化 + 换图备选', '先看横轴、单位和分母决定句式；差值、百分点、百分比别写混；给一条换图思路。'],
      ['pred:read2', '阅读 · 迁移 · 2023 真题', '阅读：先判题型，再找那句', '2023 Text 3 第 33 题：同义替换 + 主体变化干扰项；答案在判断后才出现。']
    ];
    return '<div class="rp-hub">' +
      '<div class="fb-line">' + link('back', '‹ 返回', 'fb-link') + '<span>英语二 · 预测小样</span></div>' +
      '<h1>先练遇到某种问法时怎么判断</h1>' +
      '<p class="fb-note">3 篇本地小样：2 篇写作预测（题面与数据自拟）+ 1 篇阅读迁移（2023 真题）。预测练习单独存放，不写入真题首答记录；没有命中率，也不把改写说成老师原话。</p>' +
      '<div class="rp-cards">' + cards.map(([v, tag, title, desc]) =>
        link(v, '<small>' + esc(tag) + '</small><strong>' + esc(title) + '</strong><span>' + esc(desc) + '</span><em>打开 ›</em>', 'rp-card')).join('') + '</div>' +
      '<div class="rp-gap"><b>本轮范围与缺口</b><p>先做邮件、图表、阅读三篇小样；完形、新题型、翻译的预测式引导还没做。琦哥专项课、冲刺课与“方法技巧”原件不在本包、外置盘未挂载，站内方法注记未与原件复核；八哥 209 后半段不在本包（本轮没有用到告示、纪要、备忘录）。</p></div>' +
      '<p class="rp-hint">已有真题小样：<a class="fb-link" href="?day=1&amp;s=english&amp;sample=small">2024 古镇调研邮件</a>　<a class="fb-link" href="?day=1&amp;s=english&amp;sample=big">2025 老年人休闲图表</a>　<a class="fb-link" href="?day=1&amp;s=english&amp;sample=read">2025 Text 1 第 22 题</a></p>' +
      '</div>';
  }

  function html(id, st, link) {
    if (id === 'mail') return mailHtml(st, link);
    if (id === 'chart') return chartHtml(st, link);
    if (id === 'read2') return readHtml(st, link);
    return hubHtml(st, link);
  }

  return { html, wc, ids: ['mail', 'chart', 'read2'], data: { MAIL, CHART, READ } };
})();
