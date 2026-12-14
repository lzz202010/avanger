/* avanger · 考研英语二写作线性精简知识库（v2.0 · 严格单列线性阅读 · 完整 SMILE BAR 8 字母体系 · 2010–2025 全 16 年真题与图表） */
window.AV_E2_WR_1DAY = {
  version: 'e2-wr-linear-2.0',

  /* 1. 完整 8 字母 SMILE BAR 共享语块体系（小作文 to do 原形 / 大作文 doing 动名词） */
  smileBar8: [
    {
      letter: 'S',
      small: { en: 'shorten the distance between us', zh: '拉近彼此距离', scene: '聚会 / 交流 / 邀请 / 校园活动' },
      big: [
        { en: 'saving time, money and energy', zh: '省时省钱省力', scene: '科技 / 网购 / 快递 / 手机 / 交通' },
        { en: 'shortening the distance among people', zh: '拉近人与人的距离', scene: '社交 / 旅游 / 老年休闲 / 社区活动' },
        { en: 'supporting national brands', zh: '支持国产品牌', scene: '国产汽车 / 消费升级 / 制造业' }
      ]
    },
    {
      letter: 'M',
      small: { en: 'make our campus life more colorful', zh: '丰富校园生活', scene: '短剧 / 美食节 / 社团 / 比赛 / 义卖' },
      big: [
        { en: 'making daily life more convenient', zh: '让日常生活更便利', scene: '快递 / 移动支付 / 交通 / 城市化' },
        { en: 'making full use of fragmented time', zh: '充分利用碎片时间', scene: '手机阅读 / 网课 / 独自锻炼 / 自学' },
        { en: 'making a contribution to society', zh: '为社会作出贡献', scene: '劳动实践 / 公益 / 创新创业 / 环保' }
      ]
    },
    {
      letter: 'I',
      small: { en: 'improve our study efficiency and practical ability', zh: '提升学习效率与实践能力', scene: '建议信 / 实践课 / 调研 / 比赛' },
      big: [
        { en: 'improving study and work efficiency', zh: '提升学习与工作效率', scene: '科技工具 / 手机学习 / 自动化 / 办公' },
        { en: 'improving living standards and a sense of happiness', zh: '提高生活水平与幸福感', scene: '城镇化 / 消费 / 餐饮 / 养老 / 旅游' }
      ]
    },
    {
      letter: 'L',
      small: { en: 'liberate our imagination and creativity', zh: '解放想象力与创造力', scene: '艺术展 / 机器人展 / 短剧 / 文化活动' },
      big: [
        { en: 'leading a healthy and low-carbon lifestyle', zh: '践行健康低碳生活', scene: '锻炼 / 健康素养 / 环保 / 新能源 / 饮食' },
        { en: 'learning more cutting-edge knowledge', zh: '学习更多前沿知识', scene: '升学 / 阅读 / 博物馆 / 科技展' },
        { en: 'lowering the consumption of resources', zh: '降低资源消耗', scene: '节能减排 / 共享出行 / 绿色消费' }
      ]
    },
    {
      letter: 'E',
      small: { en: 'enrich our spiritual life', zh: '丰富精神生活（万能保底）', scene: '几乎所有活动 / 文化 / 展览 / 交流', fallback: true },
      big: [
        { en: 'enriching our spiritual and campus life', zh: '丰富精神与校园生活（万能保底）', scene: '文化 / 博物馆 / 阅读 / 旅游 / 休闲', fallback: true },
        { en: 'expressing love, respect and gratitude', zh: '表达关爱、尊重与感激', scene: '春节送礼 / 家庭聚会 / 敬老公益' }
      ]
    },
    {
      letter: 'B',
      small: { en: 'broaden our horizons', zh: '开阔眼界（万能保底）', scene: '旅游 / 展览 / 交流 / 阅读 / 演讲', fallback: true },
      big: [
        { en: 'broadening our horizons', zh: '开阔眼界（万能保底）', scene: '旅游 / 博物馆 / 阅读 / 留学 / 升学', fallback: true },
        { en: 'building a good relationship with others', zh: '建立良好人际关系', scene: '社交 / 团建 / 社区活动 / 聚餐' },
        { en: 'bringing great convenience to our life', zh: '为生活带来极大便利', scene: '网购 / 快递 / 手机 / 交通工具' }
      ]
    },
    {
      letter: 'A',
      small: { en: 'arouse our interest in traditional culture / science', zh: '激发对文化/科学的兴趣', scene: '名著短剧 / 文化演讲 / 机器人展 / 夏令营' },
      big: [
        { en: 'acquiring practical experience and advanced knowledge', zh: '获取实践经验与前沿知识', scene: '劳动实践 / 兼职 / 升学 / 竞赛' },
        { en: 'arousing greater interest in learning and exploration', zh: '激发学习与探索兴趣', scene: '博物馆 / 阅读 / 课外实践 / 科普' }
      ]
    },
    {
      letter: 'R',
      small: { en: 'relieve our daily pressure', zh: '缓解日常压力（万能保底）', scene: '休闲 / 运动 / 美食节 / 旅游 / 文化活动', fallback: true },
      big: [
        { en: 'relieving daily pressure and relaxing ourselves', zh: '缓解日常压力、放松身心（万能保底）', scene: '运动 / 旅游 / 休闲 / 娱乐 / 美食', fallback: true },
        { en: 'realizing personal value and sustainable development', zh: '实现个人价值与可持续发展', scene: '就业升学 / 创业 / 环保 / 职业发展' }
      ]
    }
  ],

  /* 2. 大作文（15 分）：严格按 一段描图 → 二段主客观原因 → 三段收尾 → 4 条红线 线性排布 */
  partB: {
    p1Routes: [
      {
        id: 'stat_rank',
        name: '多选排名 (>100%)',
        cue: '适用 2021 / 2024 / 2025 等多项选择柱图，各项加总大于 100%，不能套用饼图的“占比”句式。',
        en: 'The bar chart illustrates the survey results regarding {主题}.\nAs is clearly shown, {项目1} ranks first at {数值1%}, followed closely by {项目2} at {数值2%}. By contrast, {项目3} and {项目4} stand at only {数值3%} and {数值4%} respectively.',
        zh: '该柱状图展示了关于{主题}的调查结果。清晰可见，{项目1}以{数值1%}位居第一，紧随其后的是占{数值2%}的{项目2}。相比之下，{项目3}和{项目4}分别仅为{数值3%}和{数值4%}。',
        rule: '只要数字带 %，主语一律用 percentage / proportion / figure，严禁写 the number of。'
      },
      {
        id: 'stat_share',
        name: '静态占比 (=100%)',
        cue: '适用 2015 / 2016 / 2018 / 2020 等饼图或总和为 100% 的静态分布图。',
        en: 'The pie chart illustrates the distribution of {主题}.\nAs is clearly shown, {项目1} accounts for the largest proportion at {数值1%}, followed by {项目2} at {数值2%}. By contrast, {项目3} and {项目4} only represent {数值3%} and {数值4%} respectively.',
        zh: '该饼图展示了{主题}的分布情况。清晰可见，{项目1}占比最大，达{数值1%}，其次是占{数值2%}的{项目2}。相比之下，{项目3}与{项目4}分别仅占{数值3%}和{数值4%}。',
        rule: '图表标题若生词过多或已包含具体变量，可直接省去第一句，从 As is clearly shown 开写。'
      },
      {
        id: 'dyn_multi',
        name: '动态多变量',
        cue: '适用 2010 / 2011 / 2014 / 2017 / 2019 / 2022 等跨年份多组对比柱/折线图。',
        en: 'The chart illustrates the changes in {主题} from {起始年} to {结束年}.\nFrom the chart, a steady increase took place in the percentage of {上升项}, which rose from {X1} in {起始年} to {X2} in {结束年}. On the contrary, the figure for {下降项} declined gradually from {Y1} to {Y2} during the same period.',
        zh: '该图展示了{起始年}至{结束年}{主题}的变化。从图中可见，{上升项}的比例稳步上升，从{X1}增至{X2}。相反，同期{下降项}的数值则从{Y1}逐步降至{Y2}。',
        rule: '若所有项同升，将 On the contrary 改为 Meanwhile，动词改为 rose / climbed steadily。'
      },
      {
        id: 'dyn_single',
        name: '动态单折线',
        cue: '适用 2023 健康素养等仅有 1 条变化线的图，按时间中点拆成两句补足首段字数。',
        en: 'The line chart illustrates the changes in {主题} from {起始年} to {结束年}.\nFrom the chart, a dramatic increase took place in {核心指标}, which rose from {X1} in {起始年} to {X3} in {结束年}. Specifically, it climbed steadily from {X1} to {X2} in {中间年}, and then accelerated to {X3} in {结束年}.',
        zh: '该折线图展示了{起始年}至{结束年}{主题}的变化。从图中可见，{核心指标}大幅提升，从{X1}升至{X3}。具体而言，它在{中间年}稳步攀升至{X2}，随后加速增至{X3}。',
        rule: '单线图切忌一句写完，挑一个中间拐点年份用 Specifically 展开即可自然凑够 55–65 词。'
      },
      {
        id: 'table_neg',
        name: '表格 / 分组对比',
        cue: '适用 2012 员工满意度等分组表格，只抓取最高值与最低值做极值对比，不要逐格报数。',
        en: 'The table reflects the survey of {主题} across different groups.\nAs is clearly shown, among {群体1}, the percentage of {主项} ranks highest at {数值1%}, whereas only {数值2%} {对比项}. By contrast, the figure among {群体2} reaches {数值3%}.',
        zh: '该表格反映了不同群体关于{主题}的调查。清晰可见，在{群体1}中，{主项}占比最高达{数值1%}，而{对比项}仅为{数值2%}。相比之下，{群体2}的对应比例达到{数值3%}。',
        rule: '表格数据通常多达 9–12 个，精选 3 个最能说明反差的极值数字即可。'
      }
    ],
    p2Intro: 'Actually, several factors contribute to this phenomenon.',
    p2Subj: {
      stat: {
        label: '静态图主观句',
        en: 'First and foremost, by {核心行为 doing}, people can reap numerous benefits, such as {SMILE BAR 短语 1}, {短语 2} and {短语 3}, which explains why {本题核心行为} is widely favored.',
        zh: '首先，通过{核心行为}，人们能够收获诸多益处，如……，这解释了为何{本题核心行为}广受欢迎。'
      },
      dyn: {
        label: '动态图主观句',
        en: 'First and foremost, by {核心行为 doing}, people can reap numerous benefits, such as {SMILE BAR 短语 1}, {短语 2} and {短语 3}, which explains why an increasing number of people are choosing to {本题核心动作}.',
        zh: '首先，通过{核心行为}，人们能够收获诸多益处，如……，这解释了为何越来越多人选择{本题核心动作}。'
      }
    },
    p2ObjRoutes: [
      {
        id: 'tech',
        name: '科技与行业',
        cue: '适用手机、网购、快递、汽车、餐饮、互联网服务等题材。',
        en: 'In addition, driven by rapid technological advancements, the {相关行业} industry has been flourishing, providing consumers with better services and more convenient choices.',
        zh: '此外，在科技快速进步的推动下，{相关行业}蓬勃发展，为消费者提供了更优质的服务与更便捷的选择。'
      },
      {
        id: 'econ',
        name: '经济与收入',
        cue: '适用旅游、买车、消费、送礼、城市化、博物馆建设等花钱或生活升级题材。',
        en: 'In addition, with the steady growth of the economy and residents’ disposable income, people now possess greater financial capacity to {不定式动作}.',
        zh: '此外，随着经济与居民可支配收入稳步增长，人们如今拥有了更强的经济能力去{不定式动作}。'
      },
      {
        id: 'policy',
        name: '政策与公共支持',
        cue: '适用劳动教育、健康素养、老年休闲、升学、环保、公共文化设施等民生题材。',
        en: 'In addition, the government and local communities have spared no effort to encourage residents to {不定式动作} through supportive policies and better public facilities.',
        zh: '此外，政府与社区通过扶持政策和更完善的公共设施，不遗余力地鼓励居民{不定式动作}。'
      },
      {
        id: 'contrast',
        name: '反面现实阻力',
        cue: '适用于主项下降或某项偏低的情况（如 2019 直接就业下降、2021 与家人同练偏少、2013 大四兼职激增）。',
        en: 'In addition, nowadays it is difficult for many people to {下降项或小份额项} because {一句话现实原因, 如 job competition has become increasingly intense}.',
        zh: '此外，如今许多人难以{下降项或小份额项}，因为{一句话现实原因}。'
      }
    ],
    p3Routes: [
      {
        id: 'trend',
        name: '正向趋势预测',
        cue: '动态上升图首选。',
        en: 'Considering all these factors, it is reasonable to predict that the percentage of {本题核心变量} will continue its upward trend in the foreseeable future.',
        zh: '综合以上因素，可以合理预测，在可预见的未来，{本题核心变量}的比例仍将保持上升趋势。',
        tip: '主语必须严格回指本题图表核心词，谓语写完整 will continue 或 is projected to show。'
      },
      {
        id: 'importance',
        name: '强调重要意义',
        cue: '静态柱图 / 饼图 / 民生教育类首选。',
        en: 'Undoubtedly, this chart conveys a clear message: the significance of {本题主题} is increasingly recognized. Individuals and society as a whole will surely benefit from valuing {本题主题} in the long run.',
        zh: '毫无疑问，该图传递了一个清晰信号：{本题主题}的重要性正日益得到认可。从长远看，重视{本题主题}必将使个人与全社会受益。',
        tip: '静态图无时间跨度，用“重要性”收尾比硬套“上升趋势”更贴合逻辑。'
      },
      {
        id: 'negative',
        name: '负面纠偏（含二段替换）',
        cue: '遇到满意度低、过度依赖、失衡等负面图表（如 2012）时，二段与三段同步切换：',
        p2Replace: 'First and foremost, this concerning trend mainly stems from excessive pressure and inadequate support, which prevents people from {正面状态/行为}.',
        en: 'Therefore, it is high time that both individuals and authorities took effective measures to address this issue and foster a healthier environment.',
        zh: '（二段替换）首先，这一令人担忧的趋势主要源于过大压力与支持不足……（尾段）因此，个人与相关部门亟须采取有效措施解决此问题，营造更健康的环境。',
        tip: '负面题严禁套用 reap numerous benefits，一旦看到“不满意/问题占比高”立刻改用这一写法。'
      }
    ],
    redlines4: [
      '带 % 的数据主语一律用 percentage / proportion / figure，严禁写成 the number of。',
      '定语从句指代人（students / residents / senior citizens）必须用 who，严禁误写成 which。',
      '二段 which explains why ... 后的动词与三段预测主语，必须严格回指本题核心词，严禁串台。',
      '尾段趋势句不可漏谓语：写 will continue its upward trend 或 is projected to show an upward trend。'
    ]
  },

  /* 3. 小作文（10 分）：严格按 外壳 → 首段 → 核心正文 → 尾段 线性排布 */
  partA: {
    shells: [
      {
        id: 'letter',
        name: '书信 / 邮件',
        cue: '考频最高（约 85%）。称呼顶格，落款右对齐。',
        lines: [
          { text: 'Dear Sir or Madam,  /  Dear Professor Smith,  /  Dear Jack,', align: 'left' },
          { text: '    [第一段：自我介绍或寒暄 + 写信目的]', align: 'body' },
          { text: '    [第二段：核心正文（2–3 句）]', align: 'body' },
          { text: '    [第三段：礼貌收尾 + 期待回复]', align: 'body' },
          { text: 'Yours sincerely,', align: 'right' },
          { text: 'Li Ming', align: 'right' }
        ]
      },
      {
        id: 'notice',
        name: '告示 (Notice)',
        cue: '历年考过（如 2015 年），务必熟记格式：标题居中，日期与落款右对齐，无 Dear 与 Yours。',
        lines: [
          { text: 'Notice', align: 'center' },
          { text: 'May 1st, 2026', align: 'right' },
          { text: '    This notice is written to inform students of [活动] / recruit volunteers for [活动].', align: 'body' },
          { text: '    [第二段：时间地点 + 目的（SMILE BAR to do）+ 环节或要求]', align: 'body' },
          { text: '    Those who are interested in participating may contact 12345678 for further details. We look forward to your active participation!', align: 'body' },
          { text: 'The Student Union', align: 'right' }
        ]
      },
      {
        id: 'minutes',
        name: '纪要 (Minutes)',
        cue: '口诀 SDLPT，全部左顶格，不写 Dear 和 Yours。',
        lines: [
          { text: 'Subject: [会议主题]', align: 'flush' },
          { text: 'Date: May 1st, 2026', align: 'flush' },
          { text: 'Location: No. 3 Meeting Hall', align: 'flush' },
          { text: 'Present: [题干给出则抄，未给可省略]', align: 'flush' },
          { text: 'The minutes are as follows:', align: 'flush' },
          { text: '    [正文：会议时间目的 + 达成的 2–3 项具体安排]', align: 'body' }
        ]
      },
      {
        id: 'memo',
        name: '备忘录 (Memo)',
        cue: '口诀 TFDS，全部左顶格，不写 Dear 和 Yours。',
        lines: [
          { text: 'To: [接收对象]', align: 'flush' },
          { text: 'From: Li Ming', align: 'flush' },
          { text: 'Date: May 1st, 2026', align: 'flush' },
          { text: 'Subject: [备忘录主题]', align: 'flush' },
          { text: '    [正文：背景目的 + 核心事项安排 + 期待反馈]', align: 'body' }
        ]
      }
    ],
    openings: {
      friend: {
        label: '写给熟人 / 朋友',
        en: 'I am delighted to hear from you and know that {题干背景}. I am writing this email to {写作目的}.',
        zh: '很高兴收到你的来信并得知{题干背景}。写这封邮件是为了{写作目的}。'
      },
      stranger: {
        label: '写给陌生人 / 教授 / 机构',
        en: 'I am Li Ming, a student of our university, and I am writing this email to {写作目的}.',
        zh: '我是本校学生李明，写这封邮件是为了{写作目的}。'
      },
      purposes9: [
        { k: '邀请', v: 'invite you to attend {活动} / take part in {活动}' },
        { k: '建议', v: 'offer some practical suggestions on {主题 n./doing}' },
        { k: '推荐', v: 'recommend {事物/地点/人选} to you' },
        { k: '告知 / 方案', v: 'inform you of my plan for {事项} and ask for your advice' },
        { k: '回复接受', v: 'accept your kind invitation to {活动} and share my key points' },
        { k: '道歉', v: 'express my sincere apology for {事由}' },
        { k: '感谢 / 祝贺', v: 'express my sincere gratitude / congratulations to you for {事由}' },
        { k: '询问', v: 'inquire about some details regarding {事项}' },
        { k: '投诉', v: 'make a complaint about {商品/服务}' }
      ]
    },
    blocks: [
      {
        id: 'event',
        name: '活动 / 邀请 / 告示',
        cue: '适用于邀请信、告示、活动通知与调研计划（4 句选 3 句即可写满 100 词）。',
        lines: [
          '{活动} is scheduled to be held {地点, 如 in the auditorium / online} at 7 p.m. on May 1st.',
          'It aims to enrich our campus life, broaden our horizons and relieve our daily pressure.',
          'Specifically, it includes several sessions, such as the opening remarks, interactive discussions and a Q&A session.',
          '（邀长辈）Your expertise is widely admired in our university, so your presence would be our great honor. / （邀朋友）It is tailored to your interests, and I believe you will thoroughly enjoy it.'
        ],
        note: '只有题干明确要求招募志愿者时，才追加志愿者条件，否则不要硬塞。'
      },
      {
        id: 'advice',
        name: '建议信',
        cue: '3 句递进，自带非限定定从、so that 目的从句与被动语态。',
        lines: [
          'Here are some practical suggestions on {主题}.',
          'First and foremost, it is advisable for you to {动宾短语 1}, which will greatly benefit you.',
          'In addition, you are supposed to {动宾短语 2} so that you can {SMILE BAR 原形短语}.',
          'Last but not least, {核心名词 3} should be given full attention, as it plays a vital role in {主题}.'
        ],
        note: '动宾短语用最平实准确的动词即可，避免生造搭配。'
      },
      {
        id: 'thing',
        name: '推荐事物 / 二选一',
        cue: '适用于推荐景点、展览、活动及二选一建议（二选一须明确定案，不骑墙）。',
        lines: [
          'The reasons why I recommend {事物} are as follows.',
          'First and foremost, from {事物}, you can reap numerous benefits, such as broadening your horizons, enriching your spiritual life and relieving daily pressure.',
          'In addition, it enjoys a wide reputation for {核心特色}, making it far more engaging than ordinary choices.',
          'Last but not least, it is so impressive that it is bound to leave a lasting impression on you.'
        ],
        note: '二选一题型（如 2023 艺术展 vs 机器人展）务必在首段直接拍板选一个，二段用 1 句对比另一项即可。'
      },
      {
        id: 'person',
        name: '人物介绍 (I / he / they)',
        cue: '切换主语即可用于申请信（I）、推荐人（he/she）与招募志愿者（they）。',
        pronouns: {
          I: [
            'Over the past three years, I have maintained an excellent academic record in {专业/领域}.',
            'I am warm-hearted, patient and creative, with strong communication and teamwork skills.',
            'Moreover, I have worked as {职位/经历} and gained adequate practical experience in this field.'
          ],
          he: [
            'Over the past three years, he has maintained an excellent academic record in {专业/领域}.',
            'He is warm-hearted, patient and creative, with strong communication and teamwork skills.',
            'Moreover, he has worked as {职位/经历} and gained adequate practical experience in this field.'
          ],
          they: [
            'Applicants are expected to have an excellent academic record and a strong sense of responsibility.',
            'They should be warm-hearted, patient and fluent in English, with good communication and teamwork skills.',
            'Moreover, those who have relevant volunteer experience will be given priority.'
          ]
        },
        note: '招募志愿者只写 Applicants / Those who...，人作先行词务必用 who。'
      },
      {
        id: 'fallback',
        name: '其他 5 类低频信件',
        cue: '道歉 / 感谢 / 投诉 / 询问 / 祝贺，每类熟记 2 句即可应对。',
        items: [
          { k: '道歉信', v: 'The change occurred because {原因}. I take full responsibility and sincerely apologize for any inconvenience caused. To make up for it, I would like to {补救/另约时间}.' },
          { k: '感谢信', v: 'Without your generous assistance and warm reception, I could hardly have {成果}. With your timely support, I truly enjoyed every moment of the experience.' },
          { k: '投诉信', v: 'Firstly, the {商品} failed to function properly shortly after arrival. Secondly, I am disappointed with the slow response from customer service. Therefore, I strongly request a prompt replacement or full refund.' },
          { k: '询问信', v: 'First and foremost, could you please tell me when and where {主语 + 谓语（陈述语序！）}? In addition, I would also like to inquire about {第二个问题}.' },
          { k: '祝贺信', v: 'Your intelligence and diligence have well earned you this remarkable achievement, and I sincerely wish you even greater success in the future.' }
        ],
        note: '询问信宾语从句强制陈述语序（how the event is arranged），严禁倒装成 how is ...。'
      }
    ],
    closing: {
      letter: 'I sincerely hope that you can accept my {invitation / suggestions / recommendation / apology}, and I look forward to your early reply.',
      notice: 'Those who are interested in participating may contact 12345678 for further details. We look forward to your active participation!'
    }
  },

  /* 4. 2010–2025 英语二真题 16 年全收录（大作文附高清原图 + 精简中文数据摘要 + 3 段范文；小作文附精准英二题干与范文） */
  exams16: {
    big: [
      {
        y: 2025,
        title: '社区老年人主要日常休闲活动调查',
        summary: '多项选择柱图（总和 >100%）：看电视 90.8%，散步 68.3%，养花 34.7%，阅读 31.8%。',
        fig: 'e2/figs/2025-w48-p14.webp',
        route: '多选排名首段 + SMILE BAR (E/B/R) + 政策与社区支持 + 重要性结尾',
        trap: '总和远超 100%，不能套用饼图占比句式；核对原图数值，不要套商业消费原因。',
        essay: [
          'The bar chart illustrates the survey results regarding the major daily leisure activities of senior citizens in a certain community. As is clearly shown, watching TV ranks first at 90.8%, followed closely by taking a walk at 68.3%. By contrast, growing flowers and reading stand at only 34.7% and 31.8% respectively.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by engaging in these accessible leisure activities, the elderly can reap numerous benefits, such as enriching their spiritual life, building a good relationship with neighbors and relieving daily pressure, which explains why watching TV and walking are widely favored. In addition, the government and local communities have spared no effort to encourage senior citizens to lead a healthy lifestyle through better public facilities and supportive policies.',
          'Undoubtedly, this chart conveys a clear message: the significance of healthy leisure for senior citizens is increasingly recognized. Individuals and society as a whole will surely benefit from valuing elderly well-being in the long run.'
        ],
        zh: '【第一段】该柱状图展示了某社区老年人主要日常休闲活动的调查结果。看电视以 90.8% 位居第一，散步以 68.3% 紧随其后；相比之下，养花和阅读仅占 34.7% 和 31.8%。\n【第二段】这一现象由多方面因素促成。首先，参与这些便利的休闲活动能丰富精神生活、增进邻里关系、缓解日常压力；此外，政府与社区不断完善公共设施与扶持政策，鼓励老年人践行健康生活。\n【第三段】毫无疑问，老年人健康休闲的重要性正日益得到认可，长期重视养老生活质量必将惠及个人与社会。'
      },
      {
        y: 2024,
        title: '某高校学生劳动实践课的主要收获',
        summary: '多项选择柱图（总和 >100%）：学习相关知识 91.3%，提升动手能力 84.8%，增强合作意识 54.4%，感受劳动快乐 32.6%。',
        fig: 'e2/figs/2024-w48-p14.webp',
        route: '多选排名首段 + SMILE BAR (A/I/B) + 政策与教育重视 + 重要性结尾',
        trap: '多项选择总和 >100%，用 ranks first / followed by 更严谨；人作先行词用 who。',
        essay: [
          'The bar chart illustrates the main gains of college students from labor practice courses at a certain university. As is clearly shown, gaining relevant knowledge ranks first at 91.3%, followed closely by improving practical ability at 84.8%. By contrast, enhancing teamwork awareness and feeling the joy of labor stand at 54.4% and 32.6% respectively.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by taking labor practice courses, students can reap numerous benefits, such as acquiring practical experience, broadening their horizons and building a good relationship with classmates, which explains why these courses are highly valued. In addition, the government and universities have spared no effort to encourage young people to develop hands-on skills through supportive educational policies.',
          'Undoubtedly, this chart conveys a clear message: the significance of labor education is increasingly recognized. Students who actively participate in practical courses will surely gain stronger competitiveness in their future development.'
        ],
        zh: '【第一段】该柱状图展示了某高校学生参加劳动实践课的主要收获：学习相关知识占 91.3% 位居第一，提升动手能力占 84.8% 紧随其后，增强合作意识与感受劳动快乐分别为 54.4% 和 32.6%。\n【第二段】首先，劳动实践课能帮助学生获取实践经验、开阔眼界并增进同学情谊；此外，国家与高校通过扶持政策积极推动实践育人。\n【第三段】劳动教育的重要性日益凸显，积极参与实践的学生必将在未来发展中更具竞争力。'
      },
      {
        y: 2023,
        title: '我国居民健康素养水平变化（2012–2021）',
        summary: '单折线动态上升图：2012 年 8.80% → 2017 年 14.18% → 2021 年 25.40%，十年间接近翻三倍。',
        fig: 'e2/figs/2023-w48-p14.webp',
        route: '单折线两阶段拆分 + SMILE BAR (L/I/R) + 公共卫生政策 + 正向趋势结尾',
        trap: '只有一条折线，首段务必选 2017 年作中点用 Specifically 拆成两句，避免字数不足。',
        essay: [
          'The line chart illustrates the changes in the health literacy level of Chinese residents from 2012 to 2021. From the chart, a dramatic increase took place in the percentage of residents with health literacy, which rose from 8.80% in 2012 to 25.40% in 2021. Specifically, it climbed steadily from 8.80% in 2012 to 14.18% in 2017, and then accelerated to 25.40% in 2021.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by improving health literacy, people can reap numerous benefits, such as leading a healthy lifestyle, improving living standards and relieving daily pressure, which explains why an increasing number of citizens value health knowledge. In addition, the government has spared no effort to encourage residents to adopt healthier habits through supportive public health policies and widespread education.',
          'Considering all these factors, it is reasonable to predict that the health literacy level of Chinese residents will continue its upward trend in the foreseeable future.'
        ],
        zh: '【第一段】该折线图展示了 2012–2021 年我国居民健康素养水平的变化：总体从 8.80% 大幅升至 25.40%，其中 2012–2017 年稳步攀升至 14.18%，随后加速升至 25.40%。\n【第二段】首先，提升健康素养有助于人们践行健康生活、提高生活质量与缓解压力；此外，政府通过公共卫生政策与科普教育大力推动全民健康。\n【第三段】综合来看，我国居民健康素养水平在可预见的未来仍将持续上升。'
      },
      {
        y: 2022,
        title: '我国快递业务量变动（2018–2020）',
        summary: '双柱动态上升图（单位：亿件）：全国 507 → 635 → 833；农村 120 → 150 → 300（农村增速更猛）。',
        fig: 'e2/figs/2022-w48-p14.webp',
        route: '动态同升首段 + SMILE BAR (S/M/B) + 科技与电商行业 + 正向趋势结尾',
        trap: '注意单位是亿件（billion）而非百分比，用 the number / volume of，不要写成 percentage。',
        essay: [
          'The bar chart illustrates the changes in China’s express delivery volume from 2018 to 2020. From the chart, a dramatic increase took place in the national delivery volume, which rose from 50.7 billion in 2018 to 83.3 billion in 2020. Meanwhile, the figure in rural areas climbed even faster, jumping from 12 billion to 30 billion during the same period.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by using express delivery services, people can reap numerous benefits, such as saving time and energy, making daily life more convenient and improving living standards in rural areas, which explains why an increasing number of consumers rely on online shopping. In addition, driven by rapid technological advancements, the e-commerce and logistics industries have been flourishing, providing consumers with faster services and wider choices.',
          'Considering all these factors, it is reasonable to predict that China’s express delivery volume will continue its upward trend in the foreseeable future.'
        ],
        zh: '【第一段】该柱状图展示了 2018–2020 年我国快递业务量的变化：全国总量从 507 亿件激增至 833 亿件，同期农村地区从 120 亿件跃升至 300 亿件。\n【第二段】首先，使用快递省时省力、极大便利城乡日常生活；此外，在科技进步推动下，电商与物流行业蓬勃发展，提供了更快捷多元的服务。\n【第三段】可以合理预测，我国快递业务量在未来仍将保持上升趋势。'
      },
      {
        y: 2021,
        title: '某市居民体育锻炼方式调查',
        summary: '柱状图（独自锻炼居首）：独自锻炼 54.3%，与朋友一起 47.7%，与家人一起 23.9%，参加团体/俱乐部 15.8%。',
        fig: 'e2/figs/2021-w48-p14.webp',
        route: '多选排名首段 + SMILE BAR (S/M/R) + 反面现实阻力（难凑齐时间）+ 重要性结尾',
        trap: '总和 >100%，禁用饼图占比句；二段可结合“独自锻炼更灵活（碎片时间）”与“约家人朋友难凑时间”。',
        essay: [
          'The bar chart illustrates the survey results regarding the ways residents in a certain city take physical exercise. As is clearly shown, exercising alone ranks first at 54.3%, followed closely by working out with friends at 47.7%. By contrast, exercising with family members and joining sports groups stand at only 23.9% and 15.8% respectively.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by exercising alone, people can reap numerous benefits, such as saving time and energy, making full use of fragmented time and relieving daily pressure, which explains why solo exercise is widely favored. In addition, nowadays it is difficult for many residents to work out with family members or clubs regularly because busy work schedules make it hard to coordinate free time.',
          'Undoubtedly, this chart conveys a clear message: the significance of regular physical exercise is increasingly recognized. Regardless of the form chosen, leading a healthy lifestyle will surely benefit residents in the long run.'
        ],
        zh: '【第一段】该柱状图展示了某市居民体育锻炼方式的调查结果：独自锻炼以 54.3% 位居第一，与朋友锻炼占 47.7% 紧随其后，与家人及参加团体分别仅为 23.9% 和 15.8%。\n【第二段】首先，独自锻炼省时省力、便于利用碎片时间并缓解压力；此外，现代人工作繁忙，很难与家人或团体固定协调锻炼时间。\n【第三段】规律锻炼的重要性日益得到认可，无论采取何种方式，践行健康生活都将令居民长远受益。'
      },
      {
        y: 2020,
        title: '某高校学生手机阅读目的调查',
        summary: '静态饼图（=100%）：学习知识 59.5%，获取信息 21.3%，消遣娱乐 17.0%，其他 2.2%。',
        fig: 'e2/figs/2020-w48-p14.webp',
        route: '静态占比首段 + SMILE BAR (M/I/B) + 科技与互联网行业 + 重要性结尾',
        trap: '饼图总和 100%，用 accounts for / represents；指代大学生用 who。',
        essay: [
          'The pie chart illustrates the main purposes of mobile phone reading among students at a certain university. As is clearly shown, acquiring knowledge accounts for the largest proportion at 59.5%, followed by obtaining information at 21.3%. By contrast, entertainment and leisure and other purposes only represent 17.0% and 2.2% respectively.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by reading on mobile phones, students who face tight schedules can reap numerous benefits, such as making full use of fragmented time, improving study efficiency and broadening their horizons, which explains why mobile reading for study is widely favored. In addition, driven by rapid technological advancements, the smartphone and digital reading industries have been flourishing, providing young learners with richer resources and more convenient access.',
          'Undoubtedly, this chart conveys a clear message: the significance of digital reading for self-improvement is increasingly recognized. Students who use smartphones wisely for learning will surely benefit in the long run.'
        ],
        zh: '【第一段】该饼图展示了某高校学生手机阅读的主要目的：学习知识占比最高达 59.5%，获取信息占 21.3%，消遣娱乐与其他分别仅占 17.0% 和 2.2%。\n【第二段】首先，手机阅读能帮助学生利用碎片时间、提升学习效率并开阔眼界；此外，科技进步推动智能手机与数字阅读行业蓬勃发展，提供了更丰富的学习资源。\n【第三段】数字阅读助力自我提升的重要性日益凸显，善用手机学习的学生必将长远受益。'
      },
      {
        y: 2019,
        title: '某高校本科毕业生去向（2013–2018）',
        summary: '动态三变量柱图（一降两升）：就业 68.1% → 60.7%（下降），升学 26.3% → 34.0%（上升），创业 1.3% → 2.6%（翻倍）。',
        fig: 'e2/figs/2019-w48-p15.webp',
        route: '动态一降两升首段 + 升学获益 (A/B/I) + 反面现实阻力（就业竞争激烈）+ 正向趋势结尾',
        trap: '最大项“就业”反而下降！二段主观必须写“升学的好处”，切忌写成“就业的好处”，且尾段不可漏谓语。',
        essay: [
          'The bar chart illustrates the changes in the post-graduation choices of university graduates from 2013 to 2018. From the chart, a gradual decrease took place in the percentage of graduates choosing employment, which declined from 68.1% in 2013 to 60.7% in 2018. On the contrary, the figure for pursuing further study rose steadily from 26.3% to 34.0% during the same period, and entrepreneurship climbed from 1.3% to 2.6%.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by pursuing further study, graduates can reap numerous benefits, such as acquiring advanced knowledge, broadening their horizons and realizing personal value, which explains why an increasing number of students are choosing to study further. In addition, nowadays it is difficult for many undergraduates to secure an ideal job directly because competition in the job market has become increasingly intense.',
          'Considering all these factors, it is reasonable to predict that the percentage of graduates pursuing further study will continue its upward trend in the foreseeable future.'
        ],
        zh: '【第一段】该柱状图展示了 2013–2018 年某高校本科毕业生去向的变化：选择就业的比例从 68.1% 逐步降至 60.7%，而同期升学比例从 26.3% 稳步升至 34.0%，创业比例由 1.3% 增至 2.6%。\n【第二段】首先，继续深造能让学生获取前沿知识、开阔眼界并实现个人价值；此外，当前就业市场竞争日趋激烈，本科生直接找到理想工作并非易事。\n【第三段】可以合理预测，选择继续升学的毕业生比例在未来仍将保持上升趋势。'
      },
      {
        y: 2018,
        title: '消费者选择餐厅时最关注的因素',
        summary: '静态饼图（=100%）：特色 36.3%，环境 23.8%，价格 8.4%，服务 26.8%，其他 4.7%（特色与服务排前二）。',
        fig: 'e2/figs/2018-w48-p15.webp',
        route: '静态占比首段 + SMILE BAR (I/E/R) + 经济收入与餐饮行业 + 重要性结尾',
        trap: 'reflects / illustrates 后接名词短语（the factors...），不可直接接完整主谓句。',
        essay: [
          'The pie chart illustrates the main factors consumers consider when choosing a restaurant in a certain city. As is clearly shown, distinctive features account for the largest proportion at 36.3%, followed by service quality at 26.8% and dining environment at 23.8%. By contrast, price and other factors only represent 8.4% and 4.7% respectively.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by choosing restaurants with unique features and attentive service, diners can reap numerous benefits, such as improving their quality of life, enriching their spiritual life and relieving daily pressure, which explains why experience matters more than low price. In addition, with the steady growth of the economy and residents’ disposable income, consumers now possess greater financial capacity to pursue higher-quality dining experiences.',
          'Undoubtedly, this chart conveys a clear message: the significance of quality and service in the catering industry is increasingly recognized. Restaurants that prioritize customer experience will surely win greater trust in the long run.'
        ],
        zh: '【第一段】该饼图展示了消费者选择餐厅时的主要关注因素：特色占 36.3% 居首，服务（26.8%）与环境（23.8%）紧随其后，而价格与其他仅占 8.4% 和 4.7%。\n【第二段】首先，选择有特色、服务周到的餐厅能提升生活品质、丰富体验并缓解压力；此外，随着经济与收入增长，消费者更有能力追求高品质餐饮体验。\n【第三段】餐饮业中品质与服务的重要性日益凸显，重视顾客体验的餐厅必将赢得长远信赖。'
      },
      {
        y: 2017,
        title: '我国博物馆数量与参观人数（2013–2015）',
        summary: '双折线动态上升图：博物馆数量 4,165 → 4,510 → 4,692 座；参观人数 6.378 → 7.178 → 7.811 亿人次。',
        fig: 'e2/figs/2017-w48-p15.webp',
        route: '动态双升首段 + SMILE BAR (E/B/A) + 政府财政与文化政策 + 正向趋势结尾',
        trap: '两条线单位不同（座 vs 亿人次），数字要写准，且结尾主语不要串台。',
        essay: [
          'The line charts illustrate the changes in the number of museums and visitors in China from 2013 to 2015. From the charts, a steady increase took place in the number of museums, which rose from 4,165 in 2013 to 4,692 in 2015. Meanwhile, the number of museum visitors climbed smoothly from 637.8 million to 781.1 million during the same period.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by visiting museums, citizens can reap numerous benefits, such as enriching their spiritual life, broadening their horizons and acquiring historical knowledge, which explains why an increasing number of people are choosing to explore museums. In addition, the government has spared no effort to encourage cultural participation through free admission policies and increased investment in public cultural facilities.',
          'Considering all these factors, it is reasonable to predict that both the number of museums and their visitors in China will continue their upward trend in the foreseeable future.'
        ],
        zh: '【第一段】该组折线图展示了 2013–2015 年我国博物馆数量与参观人数的变化：博物馆从 4,165 座稳步增至 4,692 座，同期参观人数从 6.378 亿人次增至 7.811 亿人次。\n【第二段】首先，逛博物馆能丰富精神生活、开阔眼界并汲取历史文化知识；此外，政府通过免费开放政策与加大公共文化投入，有力推动了民众参与。\n【第三段】可以合理预测，我国博物馆数量与参观人次在未来仍将保持上升趋势。'
      },
      {
        y: 2016,
        title: '某高校学生旅游目的调查',
        summary: '静态饼图（=100%）：欣赏风景 37%，缓解压力 33%，其他 15%，结交朋友 9%，培养独立能力 6%。',
        fig: 'e2/figs/2016-w48-p15.webp',
        route: '静态占比首段 + SMILE BAR (R/B/E) + 经济收入与旅游交通发展 + 重要性结尾',
        trap: '首项欣赏风景（37%）与次项缓解压力（33%）差距不大，表述时用 followed closely by 最贴切。',
        essay: [
          'The pie chart illustrates the main purposes of traveling among students at a certain university. As is clearly shown, enjoying scenery accounts for the largest proportion at 37%, followed closely by relieving pressure at 33%. By contrast, making friends, cultivating independence and other purposes represent 9%, 6% and 15% respectively.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by traveling during holidays, college students can reap numerous benefits, such as relieving daily pressure, broadening their horizons and enriching their spiritual life, which explains why sightseeing and relaxation are widely favored. In addition, with the steady growth of the economy and residents’ income, along with more convenient transportation, students now possess greater capacity to explore different places.',
          'Undoubtedly, this chart conveys a clear message: the significance of traveling for young people’s mental well-being and growth is increasingly recognized. Balancing study with meaningful travel will surely benefit students in the long run.'
        ],
        zh: '【第一段】该饼图展示了某高校学生旅游的主要目的：欣赏风景占 37% 居首，缓解压力以 33% 紧随其后；相比之下，交友（9%）、培养独立性（6%）及其他（15%）占比较小。\n【第二段】首先，假期出游能缓解日常压力、开阔眼界并丰富精神生活；此外，随着经济收入提高与交通日益便利，学生更有条件外出游历。\n【第三段】旅游对青年身心调节与成长的意义日益凸显，劳逸结合的出行必将使学生长远受益。'
      },
      {
        y: 2015,
        title: '我国某市居民春节假期花销比例',
        summary: '静态饼图（=100%）：新年礼物 40%，交通 20%，聚餐 20%，其他 20%。',
        fig: 'e2/figs/2015-w48-p16.webp',
        route: '静态占比首段 + SMILE BAR (E 表达情谊 / B 增进关系) + 经济与收入增长 + 重要性结尾',
        trap: '交通、聚餐、其他三项并列 20%，用 each represent 20% 简洁利落。',
        essay: [
          'The pie chart illustrates the holiday spending distribution of residents in a certain city during the Spring Festival. As is clearly shown, buying New Year gifts accounts for the largest proportion at 40%. By contrast, transportation, dining together and other expenses each represent 20% of the total spending.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by giving New Year gifts and gathering with relatives, people can reap numerous benefits, such as expressing love, respect and gratitude, building a good relationship with others and enriching their spiritual life, which explains why gift spending takes the lead. In addition, with the steady growth of the economy and residents’ disposable income, families now possess greater financial capacity to celebrate traditional festivals generously.',
          'Undoubtedly, this chart conveys a clear message: traditional family ties and festival rituals remain deeply valued in modern China. Rational and warm holiday spending will continue to enrich people’s lives.'
        ],
        zh: '【第一段】该饼图展示了某市居民春节假期的消费分配：新年礼物占比最大达 40%，而交通、聚餐与其他开支各占 20%。\n【第二段】首先，馈赠新年礼物与走亲聚餐能表达关爱与感恩、增进人际关系并丰富精神生活；此外，经济与居民可支配收入稳步增长，让家庭更有能力丰盛过节。\n【第三段】传统亲情与节日仪式在当代依然备受珍视，理性温暖的节日消费将继续丰富人们的生活。'
      },
      {
        y: 2014,
        title: '20 年间中国城镇与农村人口变化（1990–2010）',
        summary: '动态双柱图（一升一降，单位：百万）：城镇 300 → 459 → 666；农村 841 → 808 → 674。',
        fig: 'e2/figs/2014-w48-p15.webp',
        route: '动态一升一降首段 + SMILE BAR (I/M/A) + 经济发展与城镇化政策 + 正向趋势结尾',
        trap: '单位是 million（百万），300 million 即 3 亿；严禁误写为 percentage。',
        essay: [
          'The bar chart illustrates the changes in China’s urban and rural populations from 1990 to 2010. From the chart, a dramatic increase took place in the urban population, which rose from 300 million in 1990 to 666 million in 2010. On the contrary, the rural population declined steadily from 841 million to 674 million during the same period.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by moving to cities, people can reap numerous benefits, such as improving living standards, making daily life more convenient and acquiring better educational and career resources, which explains why an increasing number of rural residents choose to work and live in urban areas. In addition, rapid economic development and supportive urbanization policies have created abundant job opportunities in cities.',
          'Considering all these factors, it is reasonable to predict that China’s urban population will continue its upward trend in the foreseeable future.'
        ],
        zh: '【第一段】该柱状图展示了 1990–2010 年中国城乡人口的变化：城镇人口从 3 亿激增至 6.66 亿，而同期农村人口从 8.41 亿稳步降至 6.74 亿。\n【第二段】首先，迁往城市有助于提高生活水平、享受更便利的日常生活并获取更优质的教育与职业资源；此外，经济快速发展与城镇化政策创造了大量城市就业岗位。\n【第三段】可以合理预测，中国城镇人口在可预见的未来仍将保持上升趋势。'
      },
      {
        y: 2013,
        title: '某高校不同年级学生兼职情况',
        summary: '阶梯递增柱图：大一 67.77%，大二 71.93%，大三 71.13%，大四跃升至 88.24%。',
        fig: 'e2/figs/2013-w48-p15.webp',
        route: '动态/阶梯首段 + SMILE BAR (A/B/R) + 反面现实阻力（大四就业压力）+ 重要性结尾',
        trap: '突出大四（seniors）的 88.24% 显著高于低年级，原因紧扣“积累实践经验 + 毕业求职压力”。',
        essay: [
          'The bar chart illustrates the percentage of students taking part-time jobs across different grades at a certain university. As is clearly shown, the proportion stands at 67.77% for freshmen, around 71% for sophomores and juniors, and jumps sharply to 88.24% among seniors.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by taking part-time jobs, college students can reap numerous benefits, such as acquiring practical experience, broadening their horizons and building a good relationship with people in society, which explains why part-time work is widely favored. In addition, nowadays it is difficult for many graduating seniors to land an ideal job without hands-on experience because competition in the job market has become increasingly intense.',
          'Undoubtedly, this chart conveys a clear message: the significance of combining academic study with practical experience is increasingly recognized. Students who balance coursework and part-time practice wisely will surely benefit in their future careers.'
        ],
        zh: '【第一段】该柱状图展示了某高校不同年级学生兼职的比例：大一为 67.77%，大二、大三均在 71% 左右，大四则大幅跃升至 88.24%。\n【第二段】首先，做兼职能帮助大学生获取实践经验、开阔眼界并积累社会交往能力；此外，当前就业市场竞争激烈，大四毕业生缺乏实践经历很难顺利找到理想工作。\n【第三段】学业与实践相结合的重要性日益凸显，合理平衡学习与兼职的学生必将在未来职场受益。'
      },
      {
        y: 2012,
        title: '某公司不同年龄段员工工作满意度（负面题）',
        summary: '分组表格（负面信号）：≤40 岁不满意高达 64.0%（满意仅 16.7%）；41–50 岁“不清楚”占 64.0%；>50 岁满意占 40.0%。',
        fig: 'e2/figs/2012-w48-p16.webp',
        route: '表格极值对比 + 负面题写法（二段写压力与支持不足 + 三段呼吁改善）',
        trap: '高危负面题！绝不能套正向获益句式，必须切换负面纠偏路线。',
        essay: [
          'The table reflects the survey of employee job satisfaction across different age groups in a certain company. As is clearly shown, among employees aged 40 and under, the percentage of those dissatisfied ranks highest at 64.0%, while only 16.7% feel satisfied. By contrast, satisfaction among staff over 50 reaches 40.0%, whereas 64.0% of those aged 41 to 50 remain uncertain.',
          'Actually, several factors contribute to this phenomenon. First and foremost, this concerning trend mainly stems from excessive workplace pressure and inadequate career support, which prevents young employees from maintaining high job satisfaction. In addition, nowadays it is difficult for many younger staff to balance heavy workloads with family responsibilities because living costs and competition remain high.',
          'Therefore, it is high time that both companies and employees took effective measures to address this issue, improve workplace support and foster a healthier working environment.'
        ],
        zh: '【第一段】该表格反映了某公司不同年龄段员工的工作满意度：40 岁及以下员工不满意度高达 64.0%（满意仅 16.7%），而 50 岁以上员工满意度达 40.0%，41–50 岁员工中 64.0% 态度不明确。\n【第二段】首先，这一令人担忧的现状主要源于过大的职场压力与职业支持不足；此外，高昂的生活成本与竞争使年轻员工难以兼顾繁重工作与家庭。\n【第三段】因此，企业与员工亟须共同采取有效措施，改善支持体系，营造更健康的工作环境。'
      },
      {
        y: 2011,
        title: '国内轿车品牌市场份额变化（2008–2009）',
        summary: '动态三变量柱图（升/降/稳）：国产品牌 25% → 33%（升），日系 35% → 25%（降），美系稳定在 15% 左右。',
        fig: 'e2/figs/2011-w48-p15.webp',
        route: '动态三变量首段 + SMILE BAR (S 支持国货 / I 性价比) + 科技与汽车行业发展 + 正向趋势结尾',
        trap: '三组趋势各不相同：国产品牌上升、日系下降、美系 remained stable。',
        essay: [
          'The bar chart illustrates the changes in the market shares of domestic, Japanese and American car brands in China from 2008 to 2009. From the chart, a notable increase took place in the percentage of domestic brands, which rose from 25% in 2008 to 33% in 2009. On the contrary, the figure for Japanese brands declined from 35% to 25%, while American brands remained stable at around 15%.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by choosing domestic cars, consumers can reap numerous benefits, such as saving money, supporting national brands and improving living standards, which explains why an increasing number of buyers favor homegrown vehicles. In addition, driven by rapid technological advancements, China’s automobile industry has been flourishing, providing consumers with higher quality and more competitive prices.',
          'Considering all these factors, it is reasonable to predict that the market share of domestic car brands will continue its upward trend in the foreseeable future.'
        ],
        zh: '【第一段】该柱状图展示了 2008–2009 年国内轿车品牌市场份额的变化：国产品牌从 25% 显著升至 33%，日系品牌从 35% 降至 25%，美系品牌则稳定在 15% 左右。\n【第二段】首先，选择国产车能节省开支、支持国产品牌并提升生活品质；此外，在科技进步推动下，中国汽车工业蓬勃发展，提供了品质更高、价格更具竞争力的车型。\n【第三段】可以合理预测，国产品牌汽车的市场份额在未来仍将保持上升趋势。'
      },
      {
        y: 2010,
        title: '发达与发展中国家手机订阅量（1998–2008）',
        summary: '动态双柱图（双升，发展中国家暴涨反超）：发达国家稳升，发展中国家由极低基数爆发增长并远超发达国家。',
        fig: 'e2/figs/2010-w48-p15.webp',
        route: '动态双升首段 + SMILE BAR (S/M/B) + 科技与通讯行业发展 + 正向趋势结尾',
        trap: '突出发展中国家增速远快于发达国家，单位为数量而非百分比。',
        essay: [
          'The bar chart illustrates the changes in mobile phone subscriptions in developed and developing countries from 1998 to 2008. From the chart, a steady increase took place in developed countries over the decade. Meanwhile, subscriptions in developing countries experienced a dramatic surge, growing far faster and eventually surpassing those in developed nations.',
          'Actually, several factors contribute to this phenomenon. First and foremost, by using mobile phones, residents can reap numerous benefits, such as shortening the distance among people, saving time and energy and making daily life more convenient, which explains why mobile communication has spread so rapidly. In addition, driven by rapid technological advancements and economic growth, the telecommunications industry has been flourishing, making mobile phones far more affordable and accessible.',
          'Considering all these factors, it is reasonable to predict that mobile phone subscriptions in developing countries will continue their upward trend in the foreseeable future.'
        ],
        zh: '【第一段】该柱状图展示了 1998–2008 年发达国家与发展中国家手机订阅量的变化：发达国家稳步增长，而发展中国家则爆发式飙升并最终反超发达国家。\n【第二段】首先，手机通讯拉近人际距离、省时省力并极大便利日常生活；此外，科技进步与经济增长推动通信行业蓬勃发展，让手机变得更实惠普及。\n【第三段】可以合理预测，发展中国家的手机订阅量在未来仍将保持上升趋势。'
      }
    ],
    small: [
      {
        y: 2025,
        title: '邀请朋友 John 参加中国名著短剧',
        summary: '熟人邀请信（书信外壳）：1) 介绍基于中国古典名著改编的短剧；2) 邀请 John 参与演出。',
        route: '熟人开场 + 活动事件块 + SMILE BAR (E/B/A) + 通用收尾',
        trap: '紧扣 classic Chinese novel 与 friend John 语气，不要写得像官方生硬告示。',
        sampleKey: 'l-play2025'
      },
      {
        y: 2024,
        title: '古镇老屋保护调研计划 + 征求意见',
        summary: '熟人方案+询问信：1) 向 Jack 提出校园附近古镇老屋保护调研计划；2) 征求他的意见。',
        route: '熟人开场 + 借用活动流程句写计划 + 陈述语序询问句 + 通用收尾',
        trap: '末尾询问句务必用陈述语序（what you think of...），严禁倒装。',
        essay: [
          'Dear Jack,\nI am delighted to know that we are going to conduct a survey on the protection of old houses in the ancient town. I am writing this email to put forward my preliminary plan and ask for your opinion.',
          'Our survey is scheduled to start at 9 a.m. this Saturday and aims to broaden our horizons and acquire practical experience. Specifically, it consists of three steps: taking photos of the old houses, interviewing local residents about their history, and summarizing practical protection measures. Could you please tell me what you think of this arrangement and whether any step should be adjusted?',
          'I sincerely hope that you can share your valuable advice with me, and I look forward to your early reply.\nYours,\nLi Ming'
        ],
        zh: '亲爱的 Jack：很高兴我们要开展古镇老屋保护调研，特写信提出初步计划并征求你的看法。调研定于本周六上午九点开始，旨在开阔眼界、积累实践经验，具体分为拍照记录、采访当地居民和汇总保护建议三步。你能否告诉我你对这一安排的看法以及是否需要调整？期待早日回复。李明'
      },
      {
        y: 2023,
        title: '艺术展 vs 机器人展：给朋友 David 选一个',
        summary: '熟人二选一推荐信：1) 在艺术展与机器人展中帮 David 选一个；2) 说明理由。',
        route: '熟人开场直接拍板 + 事物优点块 + 1 句对比另一项 + 通用收尾',
        trap: '必须明确推荐其中一个，绝不能两边都夸陷入骑墙。',
        essay: [
          'Dear David,\nI am delighted to hear from you and know that you are choosing between the art exhibition and the robot show this Sunday. I am writing to recommend the robot show to you.',
          'The reasons why I recommend the robot show are as follows. First and foremost, from visiting it, you can reap numerous benefits, such as broadening your horizons, arousing your interest in science and relieving your daily pressure. In addition, it enjoys a wide reputation for interactive hands-on displays, which feels fresher and more engaging than a traditional art exhibition. Last but not least, it is so impressive that it is bound to leave a lasting impression on you.',
          'I sincerely hope that you can accept my recommendation, and I look forward to your early reply.\nYours,\nLi Ming'
        ],
        zh: '亲爱的 David：很高兴得知你周日在艺术展和机器人展之间犹豫，我写信向你推荐机器人展。首先，参观机器人展能开阔眼界、激发科学兴趣并缓解日常压力；其次，它以互动体验著称，比传统艺术展更新颖有趣；最后，它一定能给你留下深刻印象。希望你能采纳我的建议。李明'
      },
      {
        y: 2022,
        title: '邀请留学生参加校园美食节',
        summary: '活动邀请信：写信给本校留学生，1) 介绍校园美食节；2) 邀请参加。',
        route: '正式开场 + 活动事件块 + SMILE BAR (S/M/E) + 通用收尾',
        trap: '面向 international students，称呼用 Dear International Students, 即可。',
        sampleKey: 'l-food2022'
      },
      {
        y: 2021,
        title: '邀请留学生 Jack 参加线上会议',
        summary: '活动邀请信：1) 邀请留学生 Jack 参加线上会议；2) 告知具体安排细节。',
        route: '熟人/平辈开场 + 活动事件块（地点改 online）+ 通用收尾',
        trap: '注意是 online meeting，地点写 online via Zoom/Tencent Meeting，不要写成 auditorium。',
        essay: [
          'Dear Jack,\nI am delighted to write this email to invite you to participate in an online meeting on cross-cultural communication that I am organizing.',
          'The meeting is scheduled to be held online via Zoom at 7 p.m. this Friday. It aims to shorten the distance between international and Chinese students, broaden our horizons and enrich our campus life. Specifically, it includes several sessions, such as opening remarks, group discussions on campus study and a Q&A session. It is tailored to your interests, and I believe you will thoroughly enjoy it.',
          'I sincerely hope that you can accept my invitation, and I look forward to your early reply.\nYours sincerely,\nLi Ming'
        ],
        zh: '亲爱的 Jack：我很高兴写信邀请你参加我组织的跨文化交流线上会议。会议定于本周五晚 7 点在 Zoom 线上举行，旨在拉近中外学生距离、开阔眼界并丰富校园生活，包括开场致辞、小组讨论和问答环节。相信你会喜欢，期待回复。李明'
      },
      {
        y: 2020,
        title: '组织留学生参观历史古迹 + 注意事项',
        summary: '告知+建议信：1) 介绍即将游览的历史古迹；2) 给出游览实用提示。',
        route: '正式开场 + 事物介绍（2 句）+ 建议信块（2 句）+ 通用收尾',
        trap: '英语二 2020 是写给留学生的邮件（非告示），两项要点“介绍古迹 + 提示”都要落到。',
        essay: [
          'Dear International Students,\nI am Li Ming, a student of our university, and I am writing this email to tell you about our upcoming tour of the Great Wall and offer some practical tips.',
          'As one of the most famous historical sites in China, the Great Wall enjoys a wide reputation for its magnificent scenery and rich history, helping you broaden your horizons and enrich your spiritual life. To make the tour enjoyable, here are some tips. First and foremost, it is advisable for you to wear comfortable shoes and bring enough water, which will ensure a safe and comfortable trip. In addition, you are supposed to gather at the school gate at 8 a.m. this Saturday so that we can set off on time.',
          'I sincerely hope that you will enjoy this wonderful trip, and I look forward to your early reply.\nYours sincerely,\nLi Ming'
        ],
        zh: '亲爱的留学生们：我是李明，特写信介绍即将开展的长城古迹游览并提供实用建议。长城风景壮丽、历史悠久，有助于开阔眼界、丰富精神生活。为保证游玩愉快，建议穿舒适鞋子、带足饮水，并于本周六早 8 点在校门口准时集合。祝旅途愉快！李明'
      },
      {
        y: 2019,
        title: '向 Smith 教授汇报“城市交通”辩论赛方案',
        summary: '建议+告知信：1) 提出一个具体辩题并说明理由；2) 汇报具体筹备安排。',
        route: '正式/尊称开场 + 建议具体辩题 + 活动事件块（时间地点流程）+ 通用收尾',
        trap: '面向 Professor Smith 用尊称，具体辩题紧扣 city traffic（如是否鼓励低碳出行/限制私家车）。',
        sampleKey: 'l-debate2019'
      },
      {
        y: 2018,
        title: '因故取消行程向 Smith 教授道歉',
        summary: '道歉+另约信：1) 为取消行程无法拜访道歉并说明原因；2) 提议改期见面。',
        route: '尊称开场 + 道歉常用句（原因+致歉+改期建议）+ 通用收尾',
        trap: '先诚恳道歉说明合理原因（如突发学术任务/身体不适），再给出具体改期选项。',
        essay: [
          'Dear Professor Smith,\nI am Li Ming, a student from China, and I am writing this email to express my sincere apology for having to cancel my travel plan and miss our scheduled visit.',
          'The sudden change occurred because an urgent academic project at my university requires my immediate presence this week. I take full responsibility and sincerely apologize for any inconvenience this may cause you. To make up for it, I wonder if it would be convenient for you to meet sometime next month when my schedule is much more flexible.',
          'I sincerely hope that you can accept my apology, and I look forward to your early reply.\nYours sincerely,\nLi Ming'
        ],
        zh: '尊敬的 Smith 教授：我是来自中国的李明，写信向您致以诚挚歉意，我不得不取消本次行程，无法如约拜访您。原因是学校临时有一项紧急学术项目需我本周在场处理，由此带来的不便我深表歉意。为作弥补，不知您下月方便时能否另约见面？恳请谅解，期待回复。李明'
      },
      {
        y: 2017,
        title: '回复 Williams 教授接受中国文化演讲邀请',
        summary: '回复接受+介绍信：1) 接受向留学生做中国文化演讲的邀请；2) 介绍演讲要点。',
        route: '尊称开场接受邀请 + 演讲要点介绍（历史/美食/节日）+ 通用收尾',
        trap: '先明确表示接受邀请并致谢，再条理清晰列出 2–3 个文化要点。',
        sampleKey: 'l-intro2017'
      },
      {
        y: 2016,
        title: '回复 Jack 感谢祝贺并给翻译学习建议',
        summary: '感谢+建议信：1) 感谢 Jack 对翻译比赛获奖的祝贺；2) 给出翻译学习建议。',
        route: '熟人开场致谢 + 建议信块（3 句递进）+ 通用收尾',
        trap: '两项任务缺一不可：首段表达感谢，二段直接套建议信块。',
        sampleKey: 'l-reply2016'
      },
      {
        y: 2015,
        title: '高校中学生夏令营招募志愿者告示',
        summary: '告示 (Notice)：1) 简介夏令营活动；2) 招募志愿者。',
        route: 'Notice 居中外壳 + 活动事件块 + 人物优点块 (they) + 告示尾段',
        trap: '必须用 Notice 格式（无 Dear / Yours），且题干明确要求招募志愿者，可顺势用人物块。',
        sampleKey: 'l-camp2015'
      },
      {
        y: 2014,
        title: '出国留学前写信给室友 John',
        summary: '告知+询问信：1) 介绍自己的生活习惯；2) 询问当地生活建议。',
        route: '熟人开场 + 生活习惯（早睡早起/整洁/喜静）+ 陈述语序询问句 + 通用收尾',
        trap: '询问当地生活建议时注意陈述语序。',
        sampleKey: 'l-flat2014'
      },
      {
        y: 2013,
        title: '通知同学参加慈善义卖活动',
        summary: '活动通知信：1) 告知慈善义卖细节；2) 鼓励大家积极参与。',
        route: '熟人开场 + 活动事件块 + SMILE BAR (E/S) + 通用收尾',
        trap: '对象是 classmates，语气热情亲切。',
        sampleKey: 'l-sale2013'
      },
      {
        y: 2012,
        title: '网购电子词典有故障的投诉信',
        summary: '投诉信：写给客服中心，1) 投诉电子词典质量问题；2) 要求及时解决。',
        route: '正式开场（Dear Sir or Madam）+ 投诉常用句 + 通用收尾',
        trap: '语气礼貌而坚定，清楚写出故障现象与具体诉求（换货或退款）。',
        sampleKey: 'l-complaint2012'
      },
      {
        y: 2011,
        title: '祝贺表弟/表妹考上大学并给建议',
        summary: '祝贺+建议信：1) 祝贺考上大学；2) 给出适应大学生活的建议。',
        route: '熟人开场 + 祝贺常用句 + 建议信块（3 句递进）+ 通用收尾',
        trap: '先祝贺再提建议，切忌一上来就说教。',
        sampleKey: 'l-con2011'
      },
      {
        y: 2010,
        title: '感谢美国同行热情接待并欢迎来华',
        summary: '感谢+邀请信：1) 感谢访美期间的热情接待；2) 欢迎对方适时来华访问。',
        route: '熟人开场 + 感谢常用句 + 诚挚欢迎回访 + 通用收尾',
        trap: '注意落款要求（实考当年用 Zhang Wei，平时练习统一注意审题看清署名要求）。',
        sampleKey: 'l-thanks2010'
      }
    ]
  }
};
