/* 英语二翻译 · 16 年真题逐句参考译文与译点拆解（2010–2025，共 133 句纯翻译真题）
   字段：zh = 参考译文；tip = 意群断句 / 句法主干 / 被动处理 / 熟词僻义采分点。
   skip = 原切片里混入的「小作文题干」噪声（2010–2019、2022），加载时自动剔除。
   extra = 原切片因长度阈值漏切的 6 句真实短句，按段落顺序补回。
   textFix = 修正原扫描 OCR 粘连空格（如 Ihad → I had / itis → it is）。 */
window.AV_E2_TRANS_REF = {
  version: 'e2-tref-2.0',
  span: '2010–2025',
  total: 133,

  skip: [
    '2010-t-4-1', '2010-t-4-2', '2010-t-5-1', '2010-t-6-1', '2010-t-7-1',
    '2011-t-4-1', '2011-t-4-2', '2011-t-5-1', '2011-t-6-1', '2011-t-7-1',
    '2012-t-3-1', '2012-t-3-2', '2012-t-5-1', '2012-t-6-1',
    '2013-t-3-1', '2013-t-3-2', '2013-t-4-1', '2013-t-5-1', '2013-t-6-1',
    '2014-t-3-1', '2014-t-4-1', '2014-t-5-1', '2014-t-6-1',
    '2015-t-4-1', '2015-t-5-1', '2015-t-7-1',
    '2016-t-2-1', '2016-t-5-1',
    '2017-t-2-1', '2017-t-3-1', '2017-t-4-1', '2017-t-5-1',
    '2018-t-3-1', '2018-t-4-1', '2018-t-5-1', '2018-t-6-1',
    '2019-t-2-1', '2019-t-3-1', '2019-t-4-1', '2019-t-5-1',
    '2022-t-4-1', '2022-t-4-2', '2022-t-5-1', '2022-t-6-1'
  ],

  extra: [
    { id: '2010-t-3-1', y: 2010, pIdx: 3, sIdx: 1, text: 'It didn’t go well.' },
    { id: '2010-t-3-3', y: 2010, pIdx: 3, sIdx: 3, text: '“I was miserable.' },
    { id: '2014-t-2-4', y: 2014, pIdx: 2, sIdx: 4, text: 'Next is reconstruction.' },
    { id: '2019-t-1-5', y: 2019, pIdx: 1, sIdx: 5, text: 'Easily said.' },
    { id: '2019-t-1-6', y: 2019, pIdx: 1, sIdx: 6, text: 'Not so easily done.' },
    { id: '2023-t-2-1', y: 2023, pIdx: 2, sIdx: 1, text: 'Poetry is powerful.' }
  ],

  textFix: {
    '2010-t-3-4': 'I had so much anxiety that I would wake up in the middle of the night and stare at the ceiling.',
    '2013-t-2-3': 'When I think of a sad memory, I do what everybody does – try to put it to one side.',
    '2014-t-1-4': 'According to Ben-Shahar, realistic optimists are those who make the best of things that happen, but not those who believe everything happens for the best.',
    '2015-t-1-3': 'Whichever it is, you know every twist and turn like the back of your hand.',
    '2017-t-1-5': 'But, to be honest, I said it because I thought that fashion and me together was just a dream – I knew that no one could imagine me in the fashion industry at all! So I decided to look for some fashion-related courses that included writing.',
    '2017-t-1-6': 'This is when I noticed the course “Fashion Media & Promotion.”',
    '2018-t-1-3': 'The boy is convinced that if he reads enough, he can explore as many career paths as he likes.',
    '2019-t-1-7': 'James Herriot, contrary to popular opinion, did not find it easy in his early days of, as he put it, “having a go at the writing game”.',
    '2021-t-2-3': 'The researchers also argued that when we shy away from casual interactions with strangers, it is often due to a misplaced anxiety that they might not want to talk to us.',
    '2023-t-3-3': 'It is closely related to song and even when written it is usually created to be performed out loud.'
  },

  items: {
    /* ── 2010 · 可持续发展与人生选择 ── */
    '2010-t-1-1': {
      zh: '如今，“可持续发展”已成为一个流行词，但对特德·宁而言，这一概念始终有着特殊的个人意义。',
      tip: 'these days = 如今；to sb = 对某人而言；personal meaning = 个人意义。'
    },
    '2010-t-1-2': {
      zh: '在自己的人生中熬过一段痛苦的“不可持续”时期，让他明白：以可持续发展为导向的价值观，必须通过日常行动与选择来体现。',
      tip: 'Having endured... 动名词完成式作主语；made it clear to him that... 中 it 是形式宾语；must be expressed 被动转主动译「必须通过……来体现」。'
    },
    '2010-t-2-1': {
      zh: '宁回忆起 20 世纪 90 年代末靠卖保险度过的迷茫一年。',
      tip: 'recall doing = 回忆起做过某事；in the late 1990s = 20 世纪 90 年代末；spend... doing = 度过……做某事。'
    },
    '2010-t-2-2': {
      zh: '他经历过互联网行业的繁荣与泡沫破裂，当时急于找份工作，便与博尔德的一家代理公司签了约。',
      tip: 'dot-com boom and burst = 互联网热潮与泡沫破裂；desperate for a job 形容词短语作伴随/原因状语；sign on with = 与……签约。'
    },
    '2010-t-3-1': {
      zh: '事情进展并不顺利。',
      tip: 'go well = 进展顺利；it 指代前文卖保险的工作。'
    },
    '2010-t-3-2': {
      zh: '“那真是个糟糕的决定，因为那并非我的热爱所在，”宁说道；对这份工作的纠结心理，不出所料地导致了业绩惨淡。',
      tip: 'bad move = 糟糕的举动/决定；whose 引导非限定定语从句，拆成独立分句；translate into = 转化为/导致；a lack of sales = 业绩惨淡。'
    },
    '2010-t-3-3': {
      zh: '“我当时痛苦不堪。',
      tip: 'miserable = 痛苦的、难受的。'
    },
    '2010-t-3-4': {
      zh: '我焦虑万分，常常半夜惊醒，盯着天花板发呆。',
      tip: 'so much... that = 如此……以至于；would 表示过去常常；stare at the ceiling = 盯着天花板。'
    },
    '2010-t-3-5': {
      zh: '我手头拮据，又需要这份工作。',
      tip: 'had no money = 没钱/手头拮据，顺译即可。'
    },
    '2010-t-3-6': {
      zh: '所有人都说：‘再等等，你会迎来转机的，多给点时间。’”',
      tip: 'turn the corner = 度过难关 / 迎来转机，切忌直译成「拐弯」。'
    },

    /* ── 2011 · IT 行业的碳排放 ── */
    '2011-t-1-1': {
      zh: '谁能想到，从全球范围来看，IT 行业产生的温室气体量与全球航空业大致相当——约占全部二氧化碳排放量的 2%？',
      tip: 'Who would have thought that... = 谁能想到……；the same volume... as... = 与……大致相同的量；破折号后作同位补充。'
    },
    '2011-t-2-1': {
      zh: '许多日常事务都会对环境造成惊人的损耗。',
      tip: 'take a toll on = 对……造成损耗/代价（高频固定搭配，不可直译「收费」）。'
    },
    '2011-t-2-2': {
      zh: '一次谷歌搜索会排放 0.2 至 7.0 克二氧化碳，具体取决于需要尝试多少次才能找到“正确”答案。',
      tip: 'leak 在此意译「排放/释放」；depending on = 取决于；are needed 被动译成「需要尝试多少次」。'
    },
    '2011-t-2-3': {
      zh: '那么，为了快速向用户呈现搜索结果，谷歌不得不在世界各地维护庞大的数据中心，里面装满了高性能计算机。',
      tip: 'To deliver... 目的状语前置；packed with... 过去分词作定语，中文后置拆句「里面装满了……」。'
    },
    '2011-t-2-4': {
      zh: '这些计算机在产生大量二氧化碳的同时，还会散发大量热量，因此数据中心必须配备良好的空调制冷，而这又会消耗更多能源。',
      tip: 'While doing = 在……的同时；need to be well air-conditioned 被动转主动「必须配备良好空调」；which 指代前整件事。'
    },
    '2011-t-3-1': {
      zh: '不过，谷歌和其他大型科技服务商都在密切监测自身能效，并不断做出改进。',
      tip: 'monitor... closely = 密切监测；make improvements = 做出改进。'
    },
    '2011-t-3-2': {
      zh: '监测只是迈向减排的第一步，但还有大量工作要做，而且不能仅仅依靠大公司。',
      tip: 'on the road to = 在通往……的路上；there is much more to be done = 还有更多事要做；not just by = 不仅靠。'
    },

    /* ── 2012 · 发展中国家的人才流失 ── */
    '2012-t-1-1': {
      zh: '当发展中国家的人们担忧移民问题时，他们通常担心的是本国最优秀的人才流向硅谷，或者流向发达国家的医院和高校。',
      tip: 'be concerned at the prospect of = 担心……的前景；best and brightest = 最优秀的人才；departure 名词转动词译作「流向/离开」。'
    },
    '2012-t-1-2': {
      zh: '而英国、加拿大、澳大利亚等国家，正是想通过优待大学毕业生的移民政策，来吸引这类人才。',
      tip: '两个 that 定语从句套嵌：先译外层「正是……试图吸引的这类人才」，再将 privilege college graduates 译为「优待大学毕业生的」。'
    },
    '2012-t-2-1': {
      zh: '大量研究发现，发展中国家受过良好教育的人尤其容易移民海外。',
      tip: 'be likely to = 容易/有可能；emigrate = 移居国外。'
    },
    '2012-t-2-2': {
      zh: '2004 年一项针对印度家庭的大型调查发现，近 40% 的海外移民拥有高中以上学历，相比之下，在 25 岁以上的全体印度人中，这一比例仅为 3.3% 左右。',
      tip: 'compared with = 相比之下；中文补出「这一比例」使对比清晰对称。'
    },
    '2012-t-2-3': {
      zh: '这种“人才流失”长期困扰着贫困国家的政策制定者。',
      tip: 'brain drain = 人才流失（固定术语）；policymakers = 政策制定者。'
    },
    '2012-t-2-4': {
      zh: '他们担心这会损害本国经济，夺走本国急需的专业人才——这些人原本可以在本国大学任教、在医院行医，或是为本国工厂研发巧妙的新产品。',
      tip: 'depriving them of = 剥夺/夺走；who 定语从句太长，拆成破折号独立分句；could have done 虚拟语气译「原本可以」。'
    },

    /* ── 2013 · 超强记忆力 ── */
    '2013-t-1-1': {
      zh: '我可以从过去 53 年中任选一个日期，立刻想起当时自己身在何处、新闻里发生了什么，甚至那天是星期几。',
      tip: 'know 后面并列三个宾语（where 从句 + what 从句 + 名词短语），按中文习惯顺译即可。'
    },
    '2013-t-1-2': {
      zh: '我从四岁起就具备了这种能力。',
      tip: 'have been able to... since... = 从……起就能够。'
    },
    '2013-t-2-1': {
      zh: '大脑吸收的信息量再大，我也从未觉得不堪重负。',
      tip: 'feel overwhelmed with = 因……感到不堪重负；my brain absorbs 是省略关系词的定语从句，前置修饰 information。'
    },
    '2013-t-2-2': {
      zh: '我的头脑似乎应付自如，这些信息也存放得井井有条。',
      tip: 'cope = 应付/处理；is stored away neatly 被动语态转主动译「存放得井井有条」。'
    },
    '2013-t-2-3': {
      zh: '每当想起一段伤心的往事，我都会像所有人一样——试着把它抛到一边。',
      tip: 'do what everybody does = 像所有人一样去做；put it to one side = 把它搁置一旁/抛到一边。'
    },
    '2013-t-2-4': {
      zh: '我并不觉得仅仅因为记忆更清晰，这件事对我来说就会更难。',
      tip: '否定转移：don’t think... just because... 译「并不认为仅因为……就……」。'
    },
    '2013-t-2-5': {
      zh: '强大的记忆力并没有让我的情绪变得更加敏锐或强烈。',
      tip: 'acute or vivid 修饰 emotions，译「敏锐或强烈/鲜明」，比直译「生动」更贴合情绪。'
    },
    '2013-t-2-6': {
      zh: '我能记起祖父去世的那一天，以及前一天我们去医院时我感到的悲伤。',
      tip: '两个省略关系词的定语从句分别修饰 the day 与 the sadness，中文均前置翻译。'
    },
    '2013-t-2-7': {
      zh: '我也记得音乐剧《毛发》同一天在百老汇首演——这两件事会以完全相同的方式涌入我的脑海。',
      tip: 'opened 修饰音乐剧，译「首演/开演」；pop into my mind = 涌入脑海。'
    },

    /* ── 2014 · 现实乐观主义 ── */
    '2014-t-1-1': {
      zh: '大多数人会把乐观定义为永无止境的快乐，仿佛眼前的杯子永远都是半满的。',
      tip: 'define A as B = 将 A 定义为 B；with a glass... 喻指「只看积极一面」，直译意象清晰即可。'
    },
    '2014-t-1-2': {
      zh: '但这恰恰是积极心理学家所不推荐的那种虚假快乐。',
      tip: 'false cheerfulness = 虚假的快乐；that 定语从句前置修饰「虚假快乐」。'
    },
    '2014-t-1-3': {
      zh: '哈佛大学教授泰勒·本-沙哈尔说：“健康的乐观主义意味着脚踏实地、面对现实。”',
      tip: 'be in touch with reality = 立足现实/面对现实；引语说话人可提到句首或放句尾。'
    },
    '2014-t-1-4': {
      zh: '在本-沙哈尔看来，现实的乐观主义者是尽力把已发生的事往好处做的人，而不是相信一切发生都是最好安排的人。',
      tip: '经典对称结构：make the best of = 尽力做好/充分利用；for the best = 都是最好的安排。'
    },
    '2014-t-2-1': {
      zh: '本-沙哈尔采用了三种乐观练习法。',
      tip: 'optimistic exercises = 乐观练习法，领起后文三步。'
    },
    '2014-t-2-2': {
      zh: '当他情绪低落时——比如讲砸了一场课之后——他会允许自己像普通人一样有情绪。',
      tip: 'say 在破折号中作插入语，译「比如」；grant oneself permission to be human = 允许自己作为凡人有情绪/有不足。'
    },
    '2014-t-2-3': {
      zh: '他提醒自己，并非每堂课都能达到诺贝尔奖水准；有些课的效果难免不如其他课。',
      tip: 'not every = 并非每……都（部分否定）；Nobel winner 在此意译「诺奖级水准/完美无瑕」。'
    },
    '2014-t-2-4': {
      zh: '接下来是重建。',
      tip: '第二步：从失败中复盘重建。'
    },
    '2014-t-2-5': {
      zh: '他会剖析那堂效果欠佳的课，总结经验教训，看清未来哪些做法行之有效、哪些行不通。',
      tip: 'learning lessons... 现在分词作伴随状语；what works and what doesn’t = 什么有效、什么无效。'
    },
    '2014-t-2-6': {
      zh: '最后是大局视角，也就是要承认：放在人生的大局中来看，一堂课其实微不足道。',
      tip: 'perspective = 视角/大局观；in the grand scheme of life = 在人生的宏大格局中；doesn’t matter = 无关紧要。'
    },

    /* ── 2015 · 熟路效应 ── */
    '2015-t-1-1': {
      zh: '设想一下驾车行驶在一条非常熟悉的路上。',
      tip: 'Think about = 设想一下；that’s very familiar 短定从前置。'
    },
    '2015-t-1-2': {
      zh: '它可能是你的上班通勤路、进城的路，或是回家的路。',
      tip: 'commute to work = 上班通勤路；三项并列顺译。'
    },
    '2015-t-1-3': {
      zh: '不管是哪一条路，你对沿途的每一个弯道都了如指掌。',
      tip: 'every twist and turn = 每一个转弯/弯道；know... like the back of your hand = 了如指掌。'
    },
    '2015-t-1-4': {
      zh: '在这类行程中，开车时很容易走神，对沿途掠过的风景也不太留意。',
      tip: 'it’s easy to... 译「很容易……」；lose concentration = 走神/注意力不集中；passing scenery = 掠过的风景。'
    },
    '2015-t-1-5': {
      zh: '结果就是，你会感觉这趟行程花的时间比实际要短。',
      tip: 'consequence = 结果；perceive that = 感觉/察觉到；less time than it actually has = 比实际耗时更短。'
    },
    '2015-t-2-1': {
      zh: '这就是“熟路效应”：人们往往会低估走一条熟悉路线所需的时间。',
      tip: 'well-travelled road effect = 熟路效应；tend to = 往往；underestimate = 低估。'
    },
    '2015-t-3-1': {
      zh: '这一效应是由我们分配注意力的方式造成的。',
      tip: 'is caused by = 是由……造成的；allocate our attention = 分配注意力。'
    },
    '2015-t-3-2': {
      zh: '当我们走熟悉的路线时，由于无需高度集中注意力，时间似乎流逝得更快。',
      tip: 'When... 和 because... 双状语从句前置，顺理成章引出主句。'
    },
    '2015-t-3-3': {
      zh: '事后回想起来，由于当时没怎么留心，我们对这段路程记不太清。',
      tip: 'come to think back on = 回想起来；because 原因前置更符合中文逻辑。'
    },
    '2015-t-3-4': {
      zh: '于是我们便以为这段路用时更短。',
      tip: 'assume = 以为/假定；shorter 承接前文指时间更短。'
    },

    /* ── 2016 · 超市购物与决策疲劳 ── */
    '2016-t-1-1': {
      zh: '超市的布局设计旨在吸引顾客在店内逗留尽可能长的时间。',
      tip: 'be designed to = 旨在/设计用来；lure sb into doing = 吸引/诱使某人做；within its doors 意译「在店内」。'
    },
    '2016-t-1-2': {
      zh: '原因很简单：你在店里待得越久，看到的商品就越多；看到的商品越多，买得也就越多。',
      tip: 'the more..., the more... 递进结构，保留中文「越……越……」的节奏感。'
    },
    '2016-t-1-3': {
      zh: '而超市里的商品琳琅满目。',
      tip: 'a lot of stuff 可直译「很多商品」，或微润色为「商品非常多」。'
    },
    '2016-t-1-4': {
      zh: '据食品营销协会统计，一家普通超市备有约 44,000 种不同商品，而许多超市的品类还要多出数万种。',
      tip: 'average = 普通的；according to 插入语前置；carry 在商业语境下译「备有/出售」，不要译「搬运」。'
    },
    '2016-t-1-5': {
      zh: '可供选择的商品数量如此之大，足以让购物者陷入信息过载的状态。',
      tip: 'sheer volume = 庞大的数量；send sb into a state of = 让某人陷入……状态；information overload = 信息过载。'
    },
    '2016-t-1-6': {
      zh: '脑部扫描实验表明，如此繁重的决策需求很快就会让我们不堪重负。',
      tip: 'the demands of so much decision-making = 如此多决策带来的消耗/需求；become too much for us = 让我们吃不消。'
    },
    '2016-t-1-7': {
      zh: '购物大约 40 分钟后，大多数人便不再努力保持理性挑选，转而开始情绪化购物——正是在这个时候，我们往购物车里装进了那一半原本根本没打算买的东西。',
      tip: '经典长难句！先译主句（stop... and instead begin...），破折号后 which is the point at which 译「正是在这个时候」，that we never intended buying 前置修饰 50 percent of stuff。'
    },

    /* ── 2017 · 时尚与出版梦想 ── */
    '2017-t-1-1': {
      zh: '我的梦想一直是从事一份介于时尚与出版之间的工作。',
      tip: 'somewhere in an area between A and B = 介于 A 与 B 之间的某个领域。'
    },
    '2017-t-1-2': {
      zh: '中学毕业前两年，我报了一门缝纫与设计课，心想之后就可以继续攻读服装设计专业。',
      tip: 'secondary school = 中学；thinking that 现在分词作伴随状语，译「原以为/心想」；move on to = 继续学习。'
    },
    '2017-t-1-3': {
      zh: '然而，在学习这门课的过程中，我意识到自己在这个领域不够出色，将来难以与其他富有创造力的人才竞争，于是我认定那并不是适合我的道路。',
      tip: 'not good enough... to... = 不够优秀以至于无法……；creative personalities = 有创造力的人；not the right path = 不是适合的路。'
    },
    '2017-t-1-4': {
      zh: '申请大学之前，我告诉所有人我要学新闻专业，因为写作过去是、现在依然是我最喜爱的活动之一。',
      tip: 'was, and still is = 过去是、现在依然是，保留时态对比的强调感。'
    },
    '2017-t-1-5': {
      zh: '不过说实话，我之所以这么说，是因为我觉得自己与时尚结缘只是个白日梦——我知道根本没人能想象我置身时尚界！于是，我决定寻找一些包含写作内容的时尚相关课程。',
      tip: 'to be honest = 说实话；fashion and me together = 我与时尚结缘；fashion-related courses that included writing 定从前置。'
    },
    '2017-t-1-6': {
      zh: '正是在那时，我注意到了“时尚传媒与推广”这门课程。',
      tip: 'This is when = 正是在这时；课程专名加引号音意兼顾即可。'
    },

    /* ── 2018 · 比尔·盖茨的阅读习惯 ── */
    '2018-t-1-1': {
      zh: '一名五年级小学生接到一项家庭作业：从职业列表中选出自己未来的职业道路。',
      tip: 'fifth grader = 五年级学生；to select... 不定式作定语说明作业内容，用冒号引出更顺畅。'
    },
    '2018-t-1-2': {
      zh: '他勾选了“宇航员”，但很快又在列表上加上了“科学家”，并同样勾选了它。',
      tip: 'tick 作动词「打勾/勾选」；as well = 也/同样。'
    },
    '2018-t-1-3': {
      zh: '这个男孩深信，只要书读得足够多，就能随心所欲地探索各种职业道路。',
      tip: 'be convinced that = 深信；if 条件从句嵌入宾语从句；as many... as he likes = 想探索多少就探索多少。'
    },
    '2018-t-1-4': {
      zh: '于是他博览群书——从百科全书到科幻小说，无所不读。',
      tip: 'everything from A to B = 从 A 到 B 无所不包。'
    },
    '2018-t-1-5': {
      zh: '他读书如此痴迷，以至于父母不得不在餐桌上立下“禁止阅读”的规矩。',
      tip: 'so passionately that = 如此投入/痴迷以至于；institute = 制定/立下（规则）。'
    },
    '2018-t-2-1': {
      zh: '那个男孩就是比尔·盖茨，他至今仍未停止阅读——哪怕在成为地球上最成功的人士之一后也依然如此。',
      tip: 'not even after = 甚至在……之后也没有；on the planet = 全球/地球上。'
    },
    '2018-t-2-2': {
      zh: '如今，他的读物已不再局限于科幻小说和工具书：他最近透露，自己每年至少阅读 50 本非虚构类书籍。',
      tip: 'reference books = 参考书/工具书；nonfiction books = 非虚构类书籍（关键术语）。'
    },
    '2018-t-2-3': {
      zh: '盖茨选择非虚构类图书，是因为它们阐释了世界是如何运转的。',
      tip: 'titles 在出版语境中指「书籍/图书」；how the world works = 世界如何运转。'
    },
    '2018-t-2-4': {
      zh: '盖茨说：“每一本书都开辟了新的知识路径，等待我们去探索。”',
      tip: 'avenues of knowledge = 知识之路/知识路径；to explore 拆成后置分句更自然。'
    },

    /* ── 2019 · 英国作家詹姆斯·赫里奥特 ── */
    '2019-t-1-1': {
      zh: '人们很容易低估英国作家詹姆斯·赫里奥特。',
      tip: 'It is easy to... 补泛指主语「人们」；underestimate = 低估。'
    },
    '2019-t-1-2': {
      zh: '他的文风如此轻松惬意、通俗易读，以至于人们可能会以为谁都能模仿得来。',
      tip: 'pleasant, readable style = 轻松易读的文风；such... that = 如此……以至于；one = 人们。'
    },
    '2019-t-1-3': {
      zh: '我听过多少次人们这样说：“我也能写一本书。',
      tip: 'How many times 感叹/反问语序，按中文习惯顺译即可。'
    },
    '2019-t-1-4': {
      zh: '我只是没时间罢了。”',
      tip: 'just 译「只是……罢了」，口语感自然。'
    },
    '2019-t-1-5': {
      zh: '说起来容易。',
      tip: '短句对照，简洁直译。'
    },
    '2019-t-1-6': {
      zh: '做起来可没那么容易。',
      tip: '与上句构成「说易行难」。'
    },
    '2019-t-1-7': {
      zh: '与普遍看法相反，詹姆斯·赫里奥特在早期——用他自己的话说——“尝试写作这一行”的日子里，并不觉得轻松。',
      tip: 'contrary to popular opinion = 与普遍看法相反；as he put it = 用他的话说；have a go at = 尝试；the writing game = 写作这一行。'
    },
    '2019-t-1-8': {
      zh: '虽然他显然极具天赋，但他留给世人的精雕细琢之作，实则是多年练习、反复修改和广泛阅读的结晶。',
      tip: 'While 句首表让步「虽然」；an abundance of natural talent = 极高的天赋；polished = 精雕细琢/打磨成熟的；the result of = ……的结果/结晶。'
    },
    '2019-t-1-9': {
      zh: '和大多数作家一样，他一路走来也不得不承受诸多失望与退稿，但这些挫折反而让他更加坚定了成功的决心。',
      tip: 'rejections 在作家语境中译「退稿/拒绝」；all the more = 更加；determined to succeed = 决心成功。'
    },
    '2019-t-1-10': {
      zh: '他一生所取得的一切成就都是历经艰辛换来的，他在文学领域的成功也不例外。',
      tip: 'was earned the hard way 被动转「历经艰辛换来的」；no exception = 也不例外。'
    },

    /* ── 2020 · 如何看待失败 ── */
    '2020-t-1-1': {
      zh: '人的一生中几乎不可能不经历某种形式的失败。',
      tip: 'go through life = 度过一生；双重否定（impossible... without...）可保留或译「几乎难免会经历」。'
    },
    '2020-t-1-2': {
      zh: '但失败的美妙之处在于，如何看待它完全取决于我们自己。',
      tip: 'be up to sb to do = 取决于某人做某事；look at = 看待。'
    },
    '2020-t-2-1': {
      zh: '我们可以选择把失败视作“世界末日”。',
      tip: 'see A as B = 把 A 视作 B；the end of the world = 世界末日。'
    },
    '2020-t-2-2': {
      zh: '或者，我们也可以把失败看作一次宝贵的学习经历——它往往本就如此。',
      tip: 'that it often is 定语从句修饰 experience，后置拆句译作「它往往本就如此」，更自然流畅。'
    },
    '2020-t-2-3': {
      zh: '每次在某件事上失败时，我们都可以选择去寻找我们应当从中汲取的教训。',
      tip: 'we’re meant to learn 省略关系词的定语从句，译「我们应当学到的」。'
    },
    '2020-t-2-4': {
      zh: '这些教训非常重要；它们是我们成长的方式，也是我们避免重蹈覆辙的途径。',
      tip: 'keep from doing = 避免/防止做某事；making that same mistake again = 重蹈覆辙/再犯同样的错。'
    },
    '2020-t-2-5': {
      zh: '只有当我们听任失败阻挡自己时，它才会让我们止步不前。',
      tip: 'only if = 只有当……才；let them 省略了 stop us，中文补全语意。'
    },
    '2020-t-3-1': {
      zh: '失败还能让我们看清自己的某些方面，如果不经历失败，我们永远不会了解这些。',
      tip: 'that 定语从句较长，后置拆句；otherwise 暗含虚拟条件「如果不经历失败」。'
    },
    '2020-t-3-2': {
      zh: '例如，失败能帮助你发现自己究竟有多坚强。',
      tip: 'how strong a person you are 宾语从句，简洁译「自己有多坚强」。'
    },
    '2020-t-3-3': {
      zh: '在某件事上受挫，能帮你看清谁是最真诚的朋友，或是帮你找到意想不到的成功动力。',
      tip: 'Failing at something 动名词作主语；truest friends = 最真诚的朋友；unexpected motivation = 意想不到的动力。'
    },

    /* ── 2021 · 与陌生人交谈 ── */
    '2021-t-1-1': {
      zh: '我们往往认为，朋友和家人是我们获得联结感、欢笑与温暖的最大来源。',
      tip: 'tend to = 往往；sources of 后面三个名词并列，中文按顺序译即可。'
    },
    '2021-t-1-2': {
      zh: '尽管这或许确实不假，但研究人员最近还发现，与陌生人互动其实能改善情绪、提升归属感，这一点出乎我们的意料。',
      tip: 'While 在句首表让步，译「尽管」；may well be = 很可能、确实；that we didn’t expect 是定语从句，中文后置成「这一点出乎意料」。'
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
      tip: 'argue 在这里不是「争论」，译「指出 / 认为」；shy away from = 回避；it 指代前文「回避与陌生人随意交流」这件事；due to = 因为；misplaced = 错位的。'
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
      tip: 'Although 表让步；this 指代前文「画作未达预期」；it turns out that = 事实证明（it 为形式主语）。'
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
      zh: '他也是“浪漫主义”运动的创始人之一，这一运动赞美自然世界的奇妙。',
      tip: 'which 引导非限定定语从句，中文另起一句用「这一运动」承接；celebrate 在这里是「赞美 / 歌颂」，不是「庆祝」。'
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
      zh: '诗歌与歌曲密切相关，即便写成文字，通常也是为了大声朗诵而创作的。',
      tip: 'even when written 是省略结构（= even when it is written），译「即便写成文字」；be performed out loud = 被大声朗诵。'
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
      zh: '空气中飘着咖啡和新烤面包的香气，摊位上堆满了色彩缤纷的蔬菜和诱人的奶酪，耳边满是亲切交谈的热闹声——农夫市集是一场感官盛宴。',
      tip: 'With 引导三个并列的复合结构（with + 宾语 + 分词 / 介词短语），中文拆成三个小句；bursting with = 充满；tempting = 诱人的；the buzz of friendly chats = 亲切交谈的热闹声；a feast for the senses = 感官盛宴。'
    },
    '2024-t-1-2': {
      zh: '它们还提供了一个机会，让你能与种养这些食物的农户交谈、支持本地经济、选购新鲜的应季农产品——而这一切可以同时完成。',
      tip: 'responsible for growing or raising your food 是后置定语，意译「种养这些食物的农户」避免生硬；produce 在此是名词「农产品」；破折号后的 all at the same time 单独成句。'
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
      zh: '陌生人之间出现较长停顿后，往往会随之转换话题。',
      tip: 'be likely to = 往往 / 很可能；be followed by = 随之出现（被动句转主动更顺）。'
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
