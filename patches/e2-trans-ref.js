/* 英语二翻译 · 近五年真题逐句参考译文（2021–2025，共 39 句）
   说明：主站 e2-slices.js 的 171 句切片只有英文、没有中文参考，火种翻译节点据此补齐近五年。
   字段：zh = 参考译文；tip = 译点（长难句结构 / 被动处理 / 生词降级 / 采分关键词）。
   skip = 切片里混入的「小作文题干」噪声，不是翻译句子，需排除。
   extra = 切片漏切的一句（2023 第 2 段首句 Poetry is powerful.）。 */
window.AV_E2_TRANS_REF = {
  version: 'e2-tref-1.0',
  span: '2021–2025',
  total: 39,

  skip: ['2022-t-4-1', '2022-t-4-2', '2022-t-5-1', '2022-t-6-1'],

  extra: [
    {
      id: '2023-t-2-1', y: 2023, pIdx: 2, sIdx: 1,
      text: 'Poetry is powerful.',
      zh: '诗歌是有力量的。',
      tip: 'powerful 此处是「有力量的」，不要译成「强大的」；一句话独立成段，直译即可。'
    }
  ],

  items: {
    /* ── 2021 · 与陌生人交谈 ── */
    '2021-t-1-1': {
      zh: '我们往往认为，朋友和家人是我们获得联结感、欢笑与温暖的最大来源。',
      tip: 'tend to = 往往；sources of 后面三个名词并列，中文按顺序译即可。'
    },
    '2021-t-1-2': {
      zh: '尽管这或许确实不假，但研究人员最近还发现，与陌生人互动其实能改善情绪、提升归属感，这一点出乎我们的意料。',
      tip: 'While 在句首表让步，译「尽管」；may well be = 很可能、确实；that we didn\u2019t expect 是定语从句，中文后置成「这一点出乎意料」。'
    },
    '2021-t-2-1': {
      zh: '在一系列研究中，研究人员要求芝加哥地区乘坐公共交通的通勤者与身边的人攀谈。',
      tip: 'instruct sb to do = 要求某人做；using public transportation 是现在分词作定语，译成「乘坐公共交通的」；strike up a conversation = 攀谈。'
    },
    '2021-t-2-2': {
      zh: '平均而言，遵从这一指示的参与者比那些被要求默默站着或坐着的人感觉更好。',
      tip: 'On average = 平均而言；两个 who 定语从句都比较短，直接前置译成「……的参与者 / ……的人」。'
    },
    '2021-t-2-3': {
      zh: '研究人员还指出，我们之所以回避与陌生人的随意交流，往往是因为一种错位的焦虑——担心对方可能并不想和我们说话。',
      tip: 'argue 在这里不是「争论」，译「指出 / 认为」；shy away from = 回避；it is due to 是形式主语，真正原因是后面；misplaced = 错位的。'
    },
    '2021-t-2-4': {
      zh: '然而，大多数时候，这种看法是错误的。',
      tip: 'Much of the time = 大多数时候；however 提到句首译「然而」。'
    },
    '2021-t-2-5': {
      zh: '事实证明，很多人其实非常乐意交谈——甚至可能因受到你的关注而感到受宠若惊。',
      tip: 'As it turns out = 事实证明；perfectly willing = 非常乐意；be flattered = 感到荣幸 / 受宠若惊，不要直译「被奉承」。'
    },

    /* ── 2022 · 画画与意外结果 ── */
    '2022-t-1-1': {
      zh: '尽管我们竭尽全力，有时画出来的效果却很少能如最初所愿。',
      tip: 'try our best = 竭尽全力；turn out = 结果是；rarely 是否定词，译「很少」。'
    },
    '2022-t-1-2': {
      zh: '光线的变化、绘画材料的局限，以及经验与技巧的不足，都意味着你最初想要达到的效果，可能无法以你期望的方式呈现出来。',
      tip: '三个并列主语很长，先各自译成名词短语再加「都意味着」；mean that 后接宾语从句；come to life = 呈现出来 / 活起来；the way that = 以……的方式。'
    },
    '2022-t-2-1': {
      zh: '尽管这令人沮丧、令人失望，但事实证明，这其实可能对你大有好处。',
      tip: 'Although 让步；两个 it 都是形式主语，第二个 it turns out that 译「事实证明」。'
    },
    '2022-t-2-2': {
      zh: '意外的结果有两点好处：你会很快学会应对失望，并认识到一扇门关上时，另一扇门会打开。',
      tip: 'two benefits 后面用冒号引出两项，中文保留冒号；pretty quickly = 相当快；when one door closes, another opens 是谚语，意译即可。'
    },
    '2022-t-2-3': {
      zh: '你还会很快学会随机应变，为画作呈现的问题想出富有创意的解决办法，而跳出常规思考将成为你的第二天性。',
      tip: 'adapt = 随机应变；come up with = 想出；the problems the painting presents 是省略了关系词的定语从句；thinking outside the box = 跳出常规思考；second nature = 第二天性。'
    },
    '2022-t-3-1': {
      zh: '事实上，创造性地解决问题的能力在日常生活中极其有用，拥有这种能力，问题出现时你更有可能找到解决办法。',
      tip: 'creative problem-solving skills 是「创造性解决问题的能力」，不是「创造性问题和解决技巧」；with which 引导定语从句，中文拆成「拥有这种能力，……」；arise = 出现。'
    },

    /* ── 2023 · 诗歌 ── */
    '2023-t-1-1': {
      zh: '18 世纪晚期，威廉·华兹华斯因书写自然的诗作而声名鹊起。',
      tip: 'the late 18th century = 18 世纪晚期（不是「已故的 18 世纪」）；become famous for = 因……而闻名。'
    },
    '2023-t-1-2': {
      zh: '他也是「浪漫主义」这一运动的创始人之一，该运动赞美自然世界的奇妙。',
      tip: 'which 引导非限定定语从句，中文另起一句用「该运动」承接；celebrate 在这里是「赞美 / 歌颂」，不是「庆祝」。'
    },
    '2023-t-2-1': {
      zh: '诗歌是有力量的。',
      tip: 'powerful = 有力量的，不要译「强大的」；独立成句直译即可。'
    },
    '2023-t-2-2': {
      zh: '诗歌的能量与韵律能够抓住读者，把他们带入另一个世界，让他们以不同的方式看待事物。',
      tip: 'Its 指 poetry，译时要还原成「诗歌的」；三个动词 capture / transport / make 并列，中文顺译；them 指读者。'
    },
    '2023-t-2-3': {
      zh: '通过精心挑选的词语和短语，诗歌可以富有戏剧性，可以诙谐、优美、动人、催人奋进。',
      tip: '五个并列形容词，中文补一个「可以」避免生硬；moving = 动人的；inspiring = 鼓舞人心的 / 催人奋进的。'
    },
    '2023-t-3-1': {
      zh: '没有人确切知道诗歌起源于何时，但它已经存在了数千年，甚至早于人类学会书写。',
      tip: 'for sure = 确切地；has been around = 已经存在；even before people could write 译「甚至早于人类学会书写」。'
    },
    '2023-t-3-2': {
      zh: '它是讲述故事、传承历史的一种方式。',
      tip: 'pass down = 传承 / 流传下来；两个不定式并列共用一个 a way to。'
    },
    '2023-t-3-3': {
      zh: '诗歌与歌曲密切相关，即使以书面形式写成，通常也是为了大声朗诵而创作的。',
      tip: 'even when written 是省略结构（= even when it is written），译「即使写成文字」；be performed out loud = 被大声朗诵。'
    },
    '2023-t-3-4': {
      zh: '诗歌只有在被朗诵时才真正焕发生机。',
      tip: 'come to life = 焕发生机；when they are recited 被动，中文可用「被朗诵」或「朗诵出来」。'
    },
    '2023-t-3-5': {
      zh: '这也有助于理解诗歌，因为词的韵律与声音会变得更清晰。',
      tip: 'help with = 有助于；them 指 poems，中文要还原成「诗歌」；become clearer = 变得更清晰。'
    },

    /* ── 2024 · 农夫市集 ── */
    '2024-t-1-1': {
      zh: '空气中飘着咖啡和新烤面包的香气，摊位上堆满了色彩缤纷的蔬菜和诱人的奶酪，还有友好交谈的嗡嗡声——农夫市集是一场感官的盛宴。',
      tip: 'With 引导三个并列的复合结构（with + 宾语 + 分词 / 介词短语），中文拆成三个小句；bursting with = 充满；tempting = 诱人的；the buzz of friendly chats = 友好交谈的嗡嗡声；a feast for the senses = 感官盛宴。'
    },
    '2024-t-1-2': {
      zh: '它们还提供了一个机会，让你能与种植或饲养你食物的人交谈、支持本地经济、选购新鲜的应季农产品——而这一切可以同时完成。',
      tip: 'responsible for growing or raising your food 是后置定语，译「种植或饲养你食物的人」；produce 在此是名词「农产品」；破折号后的 all at the same time 单独成句。'
    },
    '2024-t-2-1': {
      zh: '农夫市集通常每周或每月举办一次，多为露天摊位，让农民或生产者直接把食物卖给顾客。',
      tip: 'weekly or monthly events 译「每周或每月举办的活动」；which 引导定语从句，先行词是 stalls / markets，译「让……」。'
    },
    '2024-t-2-2': {
      zh: '市集的规模或举办频率会随季节变化，取决于当地的农事日历；一年中不同时节，你能买到的农产品也不相同。',
      tip: 'regularity = 规律性 / 举办频率；vary from season to season = 随季节变化；agricultural calendar = 农事日历；on sale = 出售。'
    },
    '2024-t-2-3': {
      zh: '通过省去中间商，农民为自己的农产品争取到更多利润。',
      tip: 'By cutting out 是方式状语，中文前置；cut out = 省去；middleman = 中间商；secure = 获得 / 争取到。'
    },
    '2024-t-2-4': {
      zh: '购物者也能受益，因为他们能确切看到自己的钱去了哪里、给了谁。',
      tip: 'benefit from = 受益于；where—and to who—是插入成分，中文合并成「去了哪里、给了谁」。'
    },

    /* ── 2025 · 对话中的沉默 ── */
    '2025-t-1-1': {
      zh: '你熟悉这一刻——谈话慢了下来，接着出现停顿。',
      tip: 'the moment 指后文描述的那个瞬间；pause 是名词「停顿」，不是动词。'
    },
    '2025-t-1-2': {
      zh: '这很尴尬，尴尬到有些人会慌了神，随便说点什么。',
      tip: 'so awkward that = 如此尴尬以至于；panic 作动词「慌乱」；say anything = 随便说点什么（不是「说什么都行」）。'
    },
    '2025-t-1-3': {
      zh: '我们是否都觉得这样的沉默如此令人紧张？',
      tip: 'find sth + adj = 觉得某事如何；stressful = 令人紧张的，主语是「沉默」。'
    },
    '2025-t-2-1': {
      zh: '研究人员分析了对话中超过 2 秒的间隔出现的频率及其影响，并综述了以往的研究；这些研究表明，对尴尬沉默的恐惧可能极其强烈，以至于人们会回避与陌生人交谈，尽管这样做很可能是一段愉快的经历。',
      tip: '长难句，先找主干：Researchers analysed the frequency and impact。gaps greater than 2 seconds 是后置定语；including 引出附加成分，可另起一句译「并综述了」；so extreme that = 如此……以至于；even though 让步；doing so 指「与陌生人交谈」。'
    },
    '2025-t-3-1': {
      zh: '在间隔较短的对话中，人们会觉得与谈话对象更有联结感。',
      tip: 'feel connected to = 与……有联结感；conversation partners = 谈话对象 / 对话伙伴。'
    },
    '2025-t-3-2': {
      zh: '但一旦进入长间隔，这种联结感会明显下降。',
      tip: 'markedly = 明显地；dip = 下降（不是「浸泡」）；when entering 是分词状语，中文补出主语「一旦进入」。'
    },
    '2025-t-3-3': {
      zh: '陌生人之间的长间隔之后，往往会跟着话题的转换。',
      tip: 'be likely to = 往往 / 很可能；be followed by = 之后是（被动句，中文换成主动更顺）。'
    },
    '2025-t-4-1': {
      zh: '但对朋友之间的对话而言，情况似乎恰恰相反。',
      tip: 'the opposite = 相反的情况；seem to be true = 似乎成立，中文意译成「情况似乎恰恰相反」。'
    },
    '2025-t-4-2': {
      zh: '在朋友之间，长间隔反而带来了更强的联结感。',
      tip: 'there 指「朋友之间的对话」；saw 是拟人用法，译「出现 / 带来」；increased connection = 联结感增强。'
    },
    '2025-t-4-3': {
      zh: '在朋友之间，较长的间隔似乎为思考和表达提供了自然的时机。',
      tip: 'provide sth for sth = 为……提供；reflection = 思考 / 反思；expression = 表达；moments 译「时机」比「时刻」更贴。'
    }
  }
};
