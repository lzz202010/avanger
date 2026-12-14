/* avanger · 考研英语二写作 1 天极限浓缩与 16 年真题攻防结构化知识库（数据与视图分离） */
window.AV_E2_WR_1DAY = {
  version: 'e2-wr-1day-1.0',

  /* 1. 1 天 4 小时极限冲刺路线 + 8 条考场零容错排雷清单 */
  phases: [
    { id: 'p1', step: 'Phase 1', title: '背死骨架', mins: '60 min',
      task: '默写小作文 4 外壳口诀（书信 / 告示 / 纪要 SDLPT / 备忘录 TFDS）+ 4 核心积木；默写大作文 3 段结构 + 客因 4 路由 + 负面开关',
      done: '闭眼能画出两张框架图，不漏段、不漏格式' },
    { id: 'p2', step: 'Phase 2', title: '词库与排雷', mins: '45 min',
      task: '背熟 11 个共享 smile bar 短语（to do 原形 / doing 动名词双态）；过一遍 8 条考场零容错语法雷区',
      done: '任给主题能 5 秒内挑出 3 个合理短语' },
    { id: 'p3', step: 'Phase 3', title: '盲写攻防 4 题', mins: '90 min',
      task: '答题纸限时盲写 4 篇拐点真题：小作文 2023 + 2024（各 15 min）；大作文 2019 + 2025（各 25 min）',
      done: '卡表写完，不看笔记，字数达标（小 ≥100 / 大 ≥150）' },
    { id: 'p4', step: 'Phase 4', title: '考前语法定型', mins: '45 min',
      task: '只查刚写的 4 篇中的三单、时态、单复数、介词与拼写；睡前再过一遍 SDLPT / TFDS 格式',
      done: '消灭低级语法扣分，不临时背生僻新词' }
  ],

  redlines8: [
    { id: 'r1', title: '结尾主语严格回指本题变量', rule: '写完检查第三段主语是否与本题图表核心词一致，严禁套用别年真题主语串台' },
    { id: 'r2', title: '二段定从回指与本段主题一致', rule: 'which explains why ... 后的动作必须写当题行为，不可残留旧模板动词' },
    { id: 'r3', title: '图表标签与数字 1:1 对齐', rule: '写完核对原图数值与项目名，绝不错配百分比或瞎编数据' },
    { id: 'r4', title: '询问信宾语从句强制陈述语序', rule: '用 could you please tell me when/where/how + 主语 + 谓语，严禁倒装成 how are ...' },
    { id: 'r5', title: '尾段趋势句绝不漏谓语', rule: '必须写 is projected to show 或 will continue，不可漏掉 is projected 直接写 to show' },
    { id: 'r6', title: '百分比强制用 percentage / proportion / figure', rule: '只要数字带 % 就绝不能写 the number of' },
    { id: 'r7', title: '人作先行词强制用 who', rule: '指代学生/居民/老人时必须用 who，严禁误写成 which' },
    { id: 'r8', title: '无招募要求绝不硬塞志愿者块', rule: '只有题干明确要求招募志愿者时才追加志愿者条件，防止偏题' }
  ],

  /* 2. 大小作文共享词库：smile bar 核心短语（原形 / 动名词双态） */
  smileBar: [
    { code: 's1', toDo: 'save time and energy', doing: 'saving time and energy', zh: '省时省力', scenes: '科技 / 快递 / 手机 / 独自锻炼 / 网购', fallback: false },
    { code: 's2', toDo: 'strengthen the bond with others', doing: 'strengthening the bond with others', zh: '增进人际关系', scenes: '社交 / 聚会 / 旅游 / 校园活动 / 老年休闲', fallback: false },
    { code: 'm1', toDo: 'make full use of fragmented time', doing: 'making full use of fragmented time', zh: '利用碎片时间', scenes: '手机阅读 / 学习 / 锻炼 / 自我提升', fallback: false },
    { code: 'm2', toDo: 'make daily life more convenient', doing: 'making daily life more convenient', zh: '让生活更便利', scenes: '快递 / 交通 / 科技 / 城市化 / 公共服务', fallback: false },
    { code: 'i1', toDo: 'improve study/work efficiency', doing: 'improving study/work efficiency', zh: '提升学习/工作效率', scenes: '科技工具 / 手机学习 / 实践课 / 建议信', fallback: false },
    { code: 'i2', toDo: 'improve living standards', doing: 'improving living standards', zh: '提升生活水平', scenes: '城市化 / 消费 / 汽车 / 餐饮 / 健康', fallback: false },
    { code: 'l',  toDo: 'lead a healthy/low-carbon lifestyle', doing: 'leading a healthy/low-carbon lifestyle', zh: '践行健康/低碳生活', scenes: '锻炼 / 环保 / 新能源 / 饮食 / 休闲', fallback: false },
    { code: 'e1', toDo: 'enrich our spiritual/campus life', doing: 'enriching our spiritual/campus life', zh: '丰富精神/校园生活', scenes: '几乎所有活动 / 博物馆 / 阅读 / 比赛 / 休闲', fallback: true },
    { code: 'e2', toDo: 'expand our horizons', doing: 'expanding our horizons', zh: '开阔视野', scenes: '旅游 / 阅读 / 留学 / 升学 / 博物馆 / 交流', fallback: true },
    { code: 'a',  toDo: 'acquire practical experience / cutting-edge knowledge', doing: 'acquiring practical experience / cutting-edge knowledge', zh: '获取实践经验/前沿知识', scenes: '兼职 / 劳动实践 / 升学 / 求职 / 竞赛', fallback: false },
    { code: 'r',  toDo: 'relieve daily pressure', doing: 'relieving daily pressure', zh: '缓解日常压力', scenes: '娱乐 / 运动 / 旅游 / 美食 / 电影 / 休闲', fallback: true }
  ],

  /* 3. 小作文模块（10 分）：4 外壳 × 4 核心积木 + 5 低频 1-2 句兜底 */
  partA: {
    shells: [
      { id: 'letter', name: '书信 / 邮件', freq: '86% (26/30)', cue: '顶格称呼 + 三段 + 右对齐落款',
        headLines: ['Dear Sir or Madam,  （机构） / Dear Professor Smith,  （尊称） / Dear Jack,  （平辈）'],
        footLines: ['Yours sincerely,', 'Li Ming'] },
      { id: 'notice', name: '告示 (Notice)', freq: '13% (4/30)', cue: '居中 Notice + 右对齐日期 + 右下落款',
        headLines: ['Notice', 'May 1st, 2026'],
        p1Fixed: 'This notice is written to [题干目的].',
        p3Fixed: 'Those who are interested in participating may contact 12345678 for further details. We look forward to your active participation!',
        footLines: ['The Student Union'] },
      { id: 'minutes', name: '纪要 (Minutes)', freq: '防突袭', cue: '左顶格口诀 SDLPT',
        headLines: ['Subject: [主题]', 'Date: May 1st, 2026', 'Location: No. 3 Meeting Hall', 'Present: [题干有则抄，无则省]', 'The minutes are as follows:'],
        footLines: [] },
      { id: 'memo', name: '备忘录 (Memo)', freq: '防突袭', cue: '左顶格口诀 TFDS（无需 Dear 和 Yours）',
        headLines: ['To: [接收对象]', 'From: Li Ming', 'Date: May 1st, 2026', 'Subject: [主题]'],
        footLines: [] }
    ],
    openings: {
      stranger: 'I am Li Ming, a student of our university (or: the president of the Student Union), and I am writing this email to [目的].',
      friend: 'I am delighted to hear from you / know that [题干背景], and I am writing to [目的].',
      purposes9: [
        { k: '感谢/道歉/祝贺/欢迎', v: 'express my sincere gratitude / apology / congratulations / welcome to you for [短语]' },
        { k: '建议', v: 'offer some practical suggestions on [n./doing]' },
        { k: '推荐', v: 'recommend [事物/人名] to you' },
        { k: '邀请', v: 'invite you to attend [活动] / serve as [身份] for [活动]' },
        { k: '申请', v: 'apply for [职位/项目/奖学金]' },
        { k: '询问', v: 'inquire about some details regarding [事物/活动]' },
        { k: '请求', v: 'ask if you could [题干动词短语]' },
        { k: '告知/辞职', v: 'inform you about [事项] / my decision to resign from [职位]' },
        { k: '投诉', v: 'make a complaint about [商品/服务]' }
      ]
    },
    coreBlocks: [
      { id: 'event', name: '活动事件块', tag: '邀请 / 告示 / 纪要 / 备忘录通用（4 选 3）',
        lines: [
          '[活动] is scheduled to be held [at the auditorium / on the playground / online] at 7 p.m. on May 1st.',
          'It aims to enrich our campus life, expand our horizons and relieve daily pressure.',
          'It includes several sessions, such as the opening remarks, the Q&A session and the award ceremony.',
          '（长辈邀请加）Your expertise is widely admired in our university, so your presence would be our great honor. / （平辈加）It is tailored to your interests, and I believe you will thoroughly enjoy it.'
        ],
        redline: '仅当题干明确要求招募志愿者时才追加志愿者要求，绝不可无故硬塞。' },
      { id: 'advice', name: '建议信块', tag: '3 句递进 + 固定从句与被动提分',
        lines: [
          'Here are some practical suggestions on [主题].',
          'First and foremost, it is advisable for you to [动宾1], which will greatly benefit you.',
          'In addition, you are supposed to [动宾2] so that you can [smile bar 原形].',
          'Last but not least, [名词3] should be [过去分词], as [简单原因].'
        ] },
      { id: 'thing', name: '事物优点块', tag: '推荐信 / 二选一建议通用',
        lines: [
          'The reasons why I recommend [事物] are as follows.',
          'First and foremost, from [事物], you can reap numerous benefits, such as enriching your spiritual life, expanding your horizons and relieving daily pressure.',
          'In addition, it enjoys a wide reputation for [核心特色].',
          'Last but not least, it is so engaging/impressive that it is bound to leave a lasting impression on you.'
        ] },
      { id: 'person', name: '人物优点块', tag: '切换 I / he / they 通吃申请 / 推荐人 / 志愿者',
        pronouns: {
          I: [
            'Over the past three years, I have maintained an excellent academic record in [专业/领域].',
            'I am warm-hearted, patient and creative, with strong communication and teamwork skills.',
            'Moreover, I have worked as [职位/身份] and gained adequate practical experience in this field.'
          ],
          he: [
            'Over the past three years, he has maintained an excellent academic record in [专业/领域].',
            'He is warm-hearted, patient and creative, with strong communication and teamwork skills.',
            'Moreover, he has worked as [职位/身份] and gained adequate practical experience in this field.'
          ],
          they: [
            'Applicants are expected to have maintained an excellent academic record in [专业/领域].',
            'They should be warm-hearted, patient and creative, with strong communication and teamwork skills.',
            'Moreover, those who have worked as [职位/身份] and gained adequate practical experience will be preferred.'
          ]
        } }
    ],
    fallbacks5: [
      { id: 'apology', name: '道歉信（原因+背锅+补救）', text: 'The mistake occurred because [原因]. I take full responsibility and assure you it will not happen again. To make up for it, I will [补救措施].' },
      { id: 'thanks', name: '感谢信（虚拟反面+正面）', text: 'Without your generous assistance, I could hardly have [结果]. With your timely support, I managed to [正面成果].' },
      { id: 'complaint', name: '投诉信（问题+服务+诉求）', text: 'Firstly, [商品/设施] failed to function properly shortly after purchase/arrival. Secondly, I am disappointed with your after-sales service. Therefore, I strongly request a prompt refund/replacement.' },
      { id: 'inquiry', name: '询问信（严格陈述语序！）', text: 'First and foremost, could you please tell me when/where/how [主语 + 谓语]? In addition, I would also like to inquire about [问题2].' },
      { id: 'congrats', name: '祝贺信', text: 'Your intelligence and diligence have well earned you this achievement, and I sincerely wish you even greater success in the future.' }
    ],
    closing: 'I sincerely hope that you can accept my [invitation / suggestions / recommendation / apology / request], and I look forward to your early reply.'
  },

  /* 4. 大作文模块（15 分）：1找2翻3填入 + 5图型首段 + 客因 4 路由 + 负面开关 */
  partB: {
    workflow: {
      steps3: ['1 找：图表名 B + 核心变量 A1–A5 + 时间 + 数值/比例', '2 翻：把中文标签转成简洁英文名词或动名词短语', '3 填入：按下方图型路由直接落笔'],
      skipTitle2: ['图表名生词太多不会翻', '图表名已完全包含变量内容 → 直接跳过总述句，从 From the chart... 开写'],
      downgrade4: ['定从解释（those who...）', '上下义词降级', '同义词平替（缓解压力→reduce pressure）', '抽象具体化']
    },
    p1Routes: [
      { id: 'dyn_multi', name: '动态图（多变量）', cue: '跨年份柱/折/双饼（如 2011/2014/2017/2019/2022）',
        text: '[可选总述] The bar/line chart illustrates the changes in [B] from [年1] to [年2].\nFrom the chart, a dramatic/gradual increase/decrease took place in the percentage/number of [A1], from [X1] in [年1] to [X2] in [年2]. On the contrary / Meanwhile, the figure for [A2] declined/rose steadily from [Y1] to [Y2] during the same period. [若有A3] And [A3] saw a slight climb/fall from [Z1] to [Z2] (or: remained stable at [Z]).' },
      { id: 'dyn_single', name: '动态图（单折线）', cue: '仅 1 个变量随时间变化（如 2023 健康素养）→ 切两段补字数',
        text: 'The line chart illustrates the changes in [B] from [年1] to [末年].\nFrom the chart, a steady increase took place in the percentage/figure of [A1], rising from [X1] in [年1] to [X3] in [末年]. Specifically, it climbed steadily from [X1] in [年1] to [X2] in [中间年], and then accelerated to [X3] in [末年].' },
      { id: 'stat_share', name: '静态图（占比 =100%）', cue: '饼图或总和=100% 柱图（如 2015/2016/2018/2020）',
        text: 'As is clearly shown, [A1] accounts for the largest proportion at [X1%], followed closely by [A2] at [X2%]. By contrast, [A3] and [A4] only represent [X3%] and [X4%] respectively.' },
      { id: 'stat_rank', name: '静态图（多选排名 >100%）', cue: '多选调查各项总和 >100%（如 2021/2024/2025）→ 禁用饼图瓜分句',
        text: 'As is clearly shown, [A1] ranks first at [X1%], followed closely by [A2] at [X2%]. By contrast, [A3] and [A4] stand at only [X3%] and [X4%] respectively.' },
      { id: 'combo', name: '图文混合（漫画+图表）', cue: '新题型组合',
        text: 'At the left/right side of the cartoon is [人物与动作]. Meanwhile, the chart illustrates that the percentage/number of [A1] increased/decreased from [X1] in [年1] to [X2] in [年2].' }
    ],
    p2Intro: 'Actually, several factors contribute to this phenomenon.',
    p2Subj: {
      stat: 'First and foremost, by [主题 doing], people/students can reap numerous benefits, such as enriching their spiritual life, expanding their horizons and relieving daily pressure, which explains why [主题] is highly favored.',
      dyn: 'First and foremost, by [主题 doing], people/students can reap numerous benefits, such as enriching their spiritual life, expanding their horizons and relieving daily pressure, which explains why an increasing number of people are choosing to [主题 do].'
    },
    p2ObjRoutes: [
      { id: 'r1', name: '路由 1 · 收入/财政', trigger: '一切花钱行为（买车 / 旅游 / 餐饮 / 城市化 / 建馆）',
        text: 'In addition, with the steady growth of China\'s economy and residents\' income, people (or: the government) now possess extra financial power to [不定式].' },
      { id: 'r2', name: '路由 2 · 行业发展', trigger: '科技 / 互联网 / 汽车 / 手机 / 快递 / 餐饮 / 教育',
        text: 'In addition, driven by technological advancements, the [X] industry has been flourishing, providing consumers with better services and more choices.' },
      { id: 'r3', name: '路由 3 · 反面自编', trigger: '专门解释下降项或小份额项（2019 就业降 / 2021 少和父母锻炼）',
        text: 'In addition, nowadays it is difficult for many people to [下降项/小份额项] because [一句话原因].' },
      { id: 'r4', name: '路由 4 · 政策扶持', trigger: '公共民生 / 健康 / 劳动教育 / 养老 / 升学 / 环保',
        text: 'In addition, the government has spared no effort to encourage residents/students to [不定式] through supportive policies.' }
    ],
    p3Routes: {
      trend: { name: '路线 A · 趋势预测（动态图优先）', text: 'Considering all these factors, it is reasonable to predict that [A1] will continue its upward trend in the foreseeable future.' },
      importance: { name: '路线 B · 强调重要性（静态/图文优先 · 去模板提质版）', text: 'Undoubtedly, this chart conveys a clear message: the significance of [主题] is increasingly recognized. Empirical studies also confirm that individuals/countries valuing [主题] tend to outperform others in long-term development.' }
    },
    negSwitch: {
      trigger: '当图表呈现负面趋势或警示现象（如 2012 年轻员工满意度低、过度依赖手机、近视率上升、浪费严重）时，一键联动替换二段原因 1 与三段结尾：',
      p2Replace: 'First and foremost, this concerning trend mainly stems from [excessive pressure / lack of self-discipline / inadequate support], which prevents people from [正面行为].',
      p3Replace: 'Therefore, it is high time that both individuals and authorities took effective measures to curb this issue and foster a healthier environment.'
    }
  },

  /* 5. 六大高危真题攻防沙盒（含 Phase 3 盲写 4 篇拐点真题） */
  sandboxes6: [
    { id: 'sb-2025-48', badge: '高危攻防 1 · Phase 3 必写', title: '2025 大作文 #48 · 社区老年人日常休闲活动（多选柱图 >100%）', part: '大作文 15分',
      prompt: '某社区老年人主要日常休闲活动调查：看电视 90.8%、散步 68.3%、养花 34.7%、阅读 31.8%（多项选择，总和远超 100%）。',
      attack: '数据总和远超 100%，且话题不涉及商业消费。',
      breakPoint: '误用瓜分 100% 蛋糕的占比句式；硬套收入增长或行业发展容易跑题。',
      patch: '首段切换「静态多选排名型」（ranks first at 90.8%, followed by 68.3%...）；二段客因切「路由 4 · 政策扶持」或「路由 1 · 生活水平」；严格核对原图标签与数字。',
      parts: [
        { k: '第一段 · 多选排名首段', v: 'As is clearly shown, watching TV ranks first at 90.8%, followed by taking a walk at 68.3%. By contrast, growing flowers and reading stand at only 34.7% and 31.8% respectively.' },
        { k: '第二段 · 主观 smile bar + 政策/生活', v: 'Actually, several factors contribute to this phenomenon. First and foremost, by engaging in these daily leisure activities, senior citizens can reap numerous benefits, such as enriching their spiritual life, strengthening the bond with others and relieving daily pressure, which explains why these activities are highly favored. In addition, the government has spared no effort to encourage residents to lead a healthy lifestyle through supportive community policies.' },
        { k: '第三段 · 重要性收尾', v: 'Undoubtedly, this chart conveys a clear message: the significance of healthy leisure for the elderly is increasingly recognized. Empirical studies also confirm that individuals valuing a balanced lifestyle tend to enjoy higher well-being in long-term life.' }
      ] },
    { id: 'sb-2019-48', badge: '高危攻防 2 · Phase 3 必写', title: '2019 大作文 #48 · 某高校毕业生去向 2013–2018（主项下降动态图）', part: '大作文 15分',
      prompt: '2013–2018 某高校本科毕业生去向：就业 68.1% → 60.7%（下降），升学 26.3% → 34.0%（上升），创业 1.3% → 2.6%（翻倍）。',
      attack: '占比最大的主项「就业」反而下降，次项「升学/创业」上升。',
      breakPoint: '生套正向获益易把主语写反（错写成“就业的好处”）；尾段易漏谓语。',
      patch: '首段先写就业下降，再 On the contrary 写升学上升；二段主观写「升学获益（acquire cutting-edge knowledge / expand horizons）」，客因用「路由 3 · 反面自编」解释直接就业竞争激烈；尾段补全 will continue / is projected to show。',
      parts: [
        { k: '第一段 · 动态一降两升', v: 'The bar chart illustrates the changes in the post-graduation choices of university graduates from 2013 to 2018. From the chart, a gradual decrease took place in the percentage of graduates choosing employment, from 68.1% in 2013 to 60.7% in 2018. On the contrary, the figure for pursuing further study rose steadily from 26.3% to 34.0% during the same period, and entrepreneurship saw a slight climb from 1.3% to 2.6%.' },
        { k: '第二段 · 升学获益 + 路由 3 反面自编', v: 'Actually, several factors contribute to this phenomenon. First and foremost, by pursuing further study, students can reap numerous benefits, such as acquiring cutting-edge knowledge, expanding their horizons and improving future career competitiveness, which explains why an increasing number of graduates are choosing to study further. In addition, nowadays it is difficult for many undergraduates to secure an ideal job directly because competition in the job market has become increasingly intense.' },
        { k: '第三段 · 趋势预测（不漏谓语）', v: 'Considering all these factors, it is reasonable to predict that the percentage of graduates pursuing further study will continue its upward trend in the foreseeable future.' }
      ] },
    { id: 'sb-2023-48', badge: '高危攻防 3', title: '2023 大作文 #48 · 我国居民健康素养水平 2012–2021（单折线图）', part: '大作文 15分',
      prompt: '2012–2021 年我国居民健康素养水平持续上升：2012 年 8.80% → 2017 年 14.18% → 2021 年 25.40%（仅 1 条折线）。',
      attack: '仅有 1 条线，套用多变量模板会直接缺句、首段字数告急。',
      breakPoint: '一句话写完 8.80%→25.40% 后无话可写。',
      patch: '首段必须用 Specifically, it climbed steadily from ... to ..., and then accelerated to ... 按时间切两段补足字数；二段套「路由 4 · 政策扶持」或「路由 1 · 生活水平」。',
      parts: [
        { k: '第一段 · 单折线切两段', v: 'The line chart illustrates the changes in the health literacy level of Chinese residents from 2012 to 2021. From the chart, a dramatic increase took place in the percentage of residents with health literacy, rising from 8.80% in 2012 to 25.40% in 2021. Specifically, it climbed steadily from 8.80% in 2012 to 14.18% in 2017, and then accelerated to 25.40% in 2021.' },
        { k: '第二段 · 健康获益 + 路由 4 政策', v: 'Actually, several factors contribute to this phenomenon. First and foremost, by improving health literacy, people can reap numerous benefits, such as leading a healthy lifestyle, relieving daily pressure and improving living standards, which explains why an increasing number of citizens value health knowledge. In addition, the government has spared no effort to encourage residents to adopt healthier habits through supportive public health policies.' },
        { k: '第三段 · 趋势预测', v: 'Considering all these factors, it is reasonable to predict that residents\' health literacy will continue its upward trend in the foreseeable future.' }
      ] },
    { id: 'sb-2012-48', badge: '高危攻防 4 · 负面开关', title: '2012 大作文 #48 · 某公司不同年龄段员工满意度（表格 + 负面结论）', part: '大作文 15分',
      prompt: '某公司员工工作满意度调查表格：40岁以下不满意高达 64.0%（满意仅 16.7%），41–50岁不清楚占 64.0%，50岁以上满意占 40.0%。',
      attack: '多维年龄分组表格 + 明显负面结论（年轻员工高度不满意）。',
      breakPoint: '套正向获益（reap numerous benefits）和上升预测 100% 逻辑崩盘。',
      patch: '首段只抓极值对比（40岁以下不满意 64% vs 50岁以上满意 40%）；二、三段立刻拨动「负面开关」：压力/支持不足 → 呼吁企业与个人共治。',
      parts: [
        { k: '第一段 · 表格极值对比', v: 'The table reflects the survey of employee job satisfaction across different age groups in a certain company. As is clearly shown, among employees aged 40 and under, the percentage of those dissatisfied ranks highest at 64.0%, while only 16.7% feel satisfied. By contrast, satisfaction among staff over 50 reaches 40.0%.' },
        { k: '第二段 · 切换负面开关 + 路由 3 反面', v: 'Actually, several factors contribute to this phenomenon. First and foremost, this concerning trend mainly stems from excessive workplace pressure and limited career support, which prevents young employees from maintaining high job satisfaction. In addition, nowadays it is difficult for many young staff to balance heavy workloads with personal life because living costs and competition remain high.' },
        { k: '第三段 · 负面应急呼吁结尾', v: 'Therefore, it is high time that both individuals and authorities took effective measures to curb this issue and foster a healthier working environment.' }
      ] },
    { id: 'sb-2023-47', badge: '高危攻防 5 · Phase 3 必写', title: '2023 小作文 #47 · 艺术展 vs 机器人展（二选一 + 复合推荐）', part: '小作文 10分',
      prompt: '朋友 David 写信说打算在艺术展和机器人展中选一个去，请你回信帮他选一个并给出理由。',
      attack: '二选一抉择 + 推荐理由，单一邀请或建议模板盖不住。',
      breakPoint: '两个都夸陷入骑墙，或没体现针对另一个选项的简单对比。',
      patch: '积木串联：首段熟人开场直接亮明推荐机器人展；二段直接套「事物优点块」+ 补 1 句对比艺术展；尾段 1 句通用收尾。',
      parts: [
        { k: '第一段 · 熟人开场 + 直接拍板', v: 'Dear David,\nI am delighted to hear from you and know that you are choosing between the art show and the robot exhibition. I am writing to recommend the robot exhibition to you.' },
        { k: '第二段 · 事物优点块 + 一句对比', v: 'The reasons why I recommend the robot exhibition are as follows. First and foremost, from visiting it, you can reap numerous benefits, such as expanding your horizons, acquiring cutting-edge knowledge and relieving daily pressure. In addition, it enjoys a wide reputation for interactive hands-on displays, which feels fresher and more engaging than a traditional art show. Last but not least, it is so impressive that it is bound to leave a lasting impression on you.' },
        { k: '第三段 · 通用收尾', v: 'I sincerely hope that you can accept my recommendation, and I look forward to your early reply.\nYours,\nLi Ming' }
      ] },
    { id: 'sb-2024-47', badge: '高危攻防 6 · Phase 3 必写', title: '2024 小作文 #47 · 古建筑保护调研计划 + 征求意见（非典型方案信）', part: '小作文 10分',
      prompt: '你和 Jack 计划做一项校园附近古建筑保护调研，写邮件告知你的具体计划并征求他的看法与建议。',
      attack: '不属于传统邀请/推荐/道歉任何一类，死背模板容易哑火。',
      breakPoint: '不知怎么写“调研计划”，且末尾征求意见容易把询问句写错语序。',
      patch: '外壳降维：把调研计划装进「活动流程块」（Our plan consists of three steps...），末尾拼 1 句「询问块」（陈述语序）征求意见。',
      parts: [
        { k: '第一段 · 熟人开场 + 告知+询问双目的', v: 'Dear Jack,\nI am delighted to know that we are going to conduct a survey on the protection of old houses near our campus. I am writing to inform you about my preliminary plan and ask for your advice.' },
        { k: '第二段 · 活动流程块降维 + 陈述语序询问', v: 'Our plan is scheduled to start at 9 a.m. this Saturday and aims to expand our horizons and acquire practical experience. Specifically, it consists of three steps: taking photos of the old houses, interviewing local residents about their history, and summarizing practical protection measures. Could you please tell me what you think of this arrangement and whether any step should be adjusted?' },
        { k: '第三段 · 通用收尾', v: 'I sincerely hope that you can share your thoughts with me, and I look forward to your early reply.\nYours,\nLi Ming' }
      ] }
  ],

  /* 6. 2010–2025 英语二大作文 16 年全路由矩阵 */
  matrix16y: [
    { y: 2025, chart: '柱状图', mode: '静态(多选)', topic: '社区老年人主要日常休闲活动', p1: '静态多选排名型 (>100%)', obj: '路由 4(养老政策) / 路由 1(生活水平)', defense: '总和 >100%，禁用占比句，严核原图数据', highRisk: true, sbId: 'sb-2025-48' },
    { y: 2024, chart: '柱状图', mode: '静态(多选)', topic: '高校劳动实践课主要收获', p1: '静态多选排名型 (>100%)', obj: '路由 4(教育政策)', defense: '总和 >100%，90% 知识 + 80% 动手能力', highRisk: true },
    { y: 2023, chart: '折线图', mode: '动态(单线)', topic: '我国居民健康素养水平', p1: '单折线切两段补字数', obj: '路由 4(政策) / 路由 1(生活水平)', defense: '只有 1 条线，必须切前后两阶段展开', highRisk: true, sbId: 'sb-2023-48' },
    { y: 2022, chart: '柱状图', mode: '动态', topic: '我国快递业务量变动', p1: '动态同升（全国+农村）', obj: '路由 2(互联网/电商行业)', defense: '农村增速快，可顺带提政策/基建', highRisk: false },
    { y: 2021, chart: '柱状图', mode: '静态(多选)', topic: '某市居民体育锻炼方式', p1: '静态多选排名型 (>100%)', obj: '路由 3(难与父母同练)', defense: '总和 >100%，禁用饼图占比句', highRisk: true },
    { y: 2020, chart: '饼状图', mode: '静态(占比)', topic: '某高校学生手机阅读目的', p1: '静态占比型 (=100%)', obj: '路由 2(手机/互联网行业)', defense: '学习 58% + 查资料 28%，先行词为人用 who', highRisk: false },
    { y: 2019, chart: '柱状图', mode: '动态', topic: '某高校毕业生去向 (2013-2018)', p1: '动态一降两升', obj: '路由 3(就业难) / 路由 4(政策)', defense: '主项就业下降，二段主观写升学获益，尾段勿漏谓语', highRisk: true, sbId: 'sb-2019-48' },
    { y: 2018, chart: '饼状图', mode: '静态(占比)', topic: '消费者选择餐厅关注因素', p1: '静态占比型 (=100%)', obj: '路由 2(餐饮业) / 路由 1(收入)', defense: '勿犯 reflects + 完整句子的语法错', highRisk: false },
    { y: 2017, chart: '折线图', mode: '动态', topic: '我国博物馆数量与参观人数', p1: '动态双升', obj: '路由 1(财政) / 路由 4(政策)', defense: '双指标单位不同（座 vs 亿人次），结尾勿串台', highRisk: false },
    { y: 2016, chart: '饼状图', mode: '静态(占比)', topic: '某高校学生旅游目的', p1: '静态占比型 (=100%)', obj: '路由 1(收入) / 路由 2(旅游业)', defense: '总和=100%，欣赏风景 37% + 减压 33%', highRisk: false },
    { y: 2015, chart: '饼状图', mode: '静态(占比)', topic: '某市居民春节花销比例', p1: '静态占比型 (=100%)', obj: '路由 1(收入增长)', defense: '总和=100%，首项新年礼物 40%', highRisk: false },
    { y: 2014, chart: '柱状图', mode: '动态', topic: '20 年城乡人口变化', p1: '动态一升一降', obj: '路由 1(经济收入)', defense: '单位为百万 (million)，注意数量级', highRisk: false },
    { y: 2013, chart: '柱状图', mode: '动态/静态', topic: '某高校学生兼职比例（按年级）', p1: '动态/静态皆可', obj: '路由 3(大四就业压力)', defense: '按年级递增，大四飙升至 88.24%', highRisk: false },
    { y: 2012, chart: '表格', mode: '静态(负面)', topic: '某公司不同年龄段员工满意度', p1: '表格极值对比', obj: '切换负面开关 + 路由 3(反面)', defense: '高危负面题：40岁以下不满意 64%，严禁套正向获益', highRisk: true, sbId: 'sb-2012-48' },
    { y: 2011, chart: '柱状图', mode: '动态', topic: '国内轿车品牌市场份额', p1: '动态三变量（升/降/稳）', obj: '路由 2(汽车行业)', defense: '百分比强制用 percentage，美系用 remained stable', highRisk: false },
    { y: 2010, chart: '柱状图', mode: '动态', topic: '发达/发展中国家手机订阅量', p1: '动态多变量', obj: '路由 1(收入) / 路由 2(手机行业)', defense: '对比两组增速差异', highRisk: false }
  ]
};
