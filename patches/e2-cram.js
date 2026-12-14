/* 英语二 · 考前抱佛脚（翻译保命 / 新题型两打法 / 完形五攻略）
   来源：英语二「小三门」暑期逆袭讲义（翻译 + 完形 + 新题型 2011–2020）
   设计原则：不建体系，只给考场上能立刻执行的判断规则。 */
window.AV_E2_CRAM = {
  version: 'e2-cram-1.0',

  /* ── 一、三档时间盒：按分值排，作文 25 分先吃 ── */
  boxes: [
    {
      id: 'h3',
      label: '考前 3 小时',
      tag: '作文 25 + 翻译 15 = 40 分',
      steps: [
        { m: '0–55', title: '小作文：成文顺序 + 4 壳 + 9 目的句', act: '默得出书信壳，随便给个题目都能选壳、选目的句、填满三段。', go: 'wr' },
        { m: '55–115', title: '大作文：5 图型首段 + 4 条客因', act: '给一张图，说得出是哪种图型、首段用哪条路由，二段能落笔。', go: 'wr' },
        { m: '115–145', title: '大作文：照图型硬写 2025 真题 1 篇', act: '150 词写完，首段描述、二段原因、三段收尾各就位。', href: '#/spark/e2/play/e-n6', hrefLabel: '去写这篇' },
        { m: '145–180', title: '翻译：四步法 + 被动三译法', act: '给一个被动句，能立刻说出三种译法里用哪种。', go: 'trans' }
      ]
    },
    {
      id: 'h1',
      label: '最后 1 小时',
      tag: '已经练过 · 只保不丢分',
      steps: [
        { m: '0–15', title: '小作文：4 壳头部行默写', act: '四种壳的称呼与落款一字不差，纪要用 SDLPT、备忘录用 TFDS。', go: 'wr' },
        { m: '15–35', title: '大作文：5 条首段开头句默写', act: '动态多变量、单折线、占比、排名、图文混合，5 条脱口而出。', go: 'wr' },
        { m: '35–50', title: '翻译：四步法 + 被动三译法默写', act: '默不出来就是没记住，回去再看。', go: 'trans' },
        { m: '50–60', title: '完形：概率规则 + 红花绿叶', act: '做 2–3 道最简单的，其余全选同一个字母。', go: 'cloze5' }
      ]
    },
    {
      id: 'm15',
      label: '进场前 15 分钟',
      tag: '只背开头和落款',
      steps: [
        { m: '0–5', title: '小作文三行', act: 'Dear Sir or Madam, → 目的句 → Yours sincerely, / Li Ming。', go: 'wr' },
        { m: '5–10', title: '大作文两句', act: 'As is clearly shown, … accounts for the largest proportion … / Actually, several factors contribute to this phenomenon.', go: 'wr' },
        { m: '10–15', title: '翻译与完形各一句', act: '「先数句子逐句译，长句四步拆。」「However、although、because、for example、while 看见就选。」', go: 'trans' }
      ]
    }
  ],

  /* ── 二、翻译：15 分，一段话，20 分钟 ── */
  trans: {
    score: '15 分 · 一段话（约 150 词）· 建议 20 分钟',
    truth: '翻译不是比谁译得美，是比谁「不漏、不乱、写得完」。写满就有基础分，空白直接 0 分。',
    steps: [
      { no: '1', t: '先数句子', d: '数清这段话有几句话，逐句翻译，一句一个句号，不要串译。' },
      { no: '2', t: '长句拆四步', d: '找主干 → 找并列 → 找从句 → 去修饰。主干先译成一句话，修饰再往里塞。' },
      { no: '3', t: '短句猛点小逗号', d: '短句不要硬译成长句，按中文习惯加逗号断开，读得顺就是对的。' },
      { no: '4', t: '写完通读一遍', d: '只检查两件事：有没有漏译、中文读不读得通。' }
    ],
    refs: {
      fourStep: { node: 'e-n7', id: '2025-t-2-1', label: '2025 翻译 · 60 词长句（含 which / so…that / even though）' },
      passive: { node: 'e-n7', id: '2023-t-3-3', label: '2023 翻译 · is created to be performed（被动）' },
      unknown: { node: 'e-n7', id: '2024-t-1-1', label: '2024 翻译 · a feast for the senses（生词降级）' }
    },
    fourStep: [
      { k: '找主干', v: '五大基本句型：主谓 / 主谓宾 / 主系表 / 主谓双宾 / 主谓宾补。先把主干译成一句完整中文。' },
      { k: '找并列', v: 'and / but / or / while 连接的并列成分，中文按顺序译，必要时重复主语。' },
      { k: '找从句', v: '主语从句、宾语从句、表语从句、同位语从句、定语从句、状语从句 —— 六类，先判断是哪一类，再决定放前面还是后面。' },
      { k: '去修饰', v: '定语、状语、同位语、插入语先摘出来，最后再按中文语序塞回去。' }
    ],
    passive3: [
      { k: '加主语', v: '用「我们 / 人们 / 有人 / 大家」充当主语。例：This issue has not yet been explored. → 我们还没有探究这个问题。' },
      { k: '换主语', v: '主宾颠倒，把 by 后面的动作执行者提到主语位置。→ 一些科学家还未探究该问题。' },
      { k: '换「被」字', v: '用「受（到）、遭（到）、得以、得到、加以、为…所、由…而来」替代「被」。→ 该问题还未得以探究。' }
    ],
    properNoun: [
      '会译的：按约定俗成译（Taylor 泰勒、Silicon Valley 硅谷）。',
      '不会译的：用发音相近的汉字音译（Tylor → 泰勒 / 泰乐）。',
      '万不得已：保留英文不译 —— 不推荐，但比译错好。'
    ],
    unknownWord: [
      '词汇降级：找它的上义词（范围更大的词）。克 / 斤 / 吨 → 单位、重量。',
      '语境猜义：靠上下文故事情节推。',
      '换代词：用「这 / 该 / 那」指代，句子照样通顺。'
    ],
    redlines: [
      '绝对不空白。哪怕只译出主干，也有分。',
      '逐句译，不要整段串译 —— 串译必漏。',
      '人名地名不会译就音译，别留英文。',
      '被动句必须有出路，不能写成「被…被…被…」。',
      '写满。字数明显偏少，阅卷直接降档。'
    ]
  },

  /* ── 三、新题型：10 分，两种打法 ── */
  partb: {
    score: '10 分 · 5 题 · 建议 18 分钟',
    types: [
      {
        id: 'match', name: '多项对应（7 选 5）', years: '2011 / 2012 / 2014 / 2017 / 2019 / 2023 / 2024',
        ref: { node: 'e-n8', id: '2024-41', label: '2024 新题型 · 多项对应（5 题）' },
        slogan: '左顾 · 右判 · 去找+比',
        steps: [
          { no: '左顾', t: '读左侧 5 个题干', d: '确定大写定位词（专有名词、数字、首字母缩写），每个题干只留 1–2 个。' },
          { no: '右判', t: '读右侧 7 个选项', d: '确定最关键的信息词（谓语动词 + 名词），找出 7 个选项的差异，每个选项旁标注 2–4 个简短汉语。' },
          { no: '找', t: '带定位词回原文', d: '用大写定位词在原文找到 1–3 处，做好标记。' },
          { no: '比', t: '逐项比对', d: '拿题干定位句与 7 个选项的关键词一一比较，认三种关系：复现 / 同义词替换 / 近义改写。' }
        ],
        rule: '先易后难。先把 100% 确定的 2–3 个填掉，剩下的用排除法。'
      },
      {
        id: 'title', name: '小标题（段落大意）', years: '2013 / 2015 / 2016 / 2018 / 2020 / 2021 / 2022',
        ref: { node: 'e-n8', id: '2025-41', label: '2025 新题型 · 小标题（5 题）' },
        slogan: '先上 · 后下 · 再对比',
        steps: [
          { no: '先上', t: '通读 7 个标题（5+2）', d: '找 7 个标题的差异，每个标注简短汉语。' },
          { no: '后下', t: '逐段读 5 个段落', d: '概括段落共性（相似信息、重复出现的信息），只读四个位置：论点性总结句、第 1 句、大写转折句、最后一句。' },
          { no: '再对比', t: '7 标题 vs 5 段落', d: '逐一对比，认同义替换 + 内容复现。两个多余标题通常有一个是「近义干扰」。' }
        ],
        rule: '先做内容最具体的段（有数字、专有名词的），把最像的标题先摘掉，剩下的自然收敛。'
      }
    ],
    redlines: [
      '7 选 5 一定有两个多余项，不要硬凑。',
      '只在原文定位句附近比对，不要通读全文再选。',
      '小标题题不要选「段落里出现过但只是细节」的标题。',
      '一题 2 分，卡住超过 3 分钟就跳过，最后用排除法。'
    ]
  },

  /* ── 四、完形：10 分，20 题 ── */
  cloze5: {
    score: '10 分 · 20 题 · 每题 0.5 分 · 建议 15 分钟',
    prob: [
      '四个选项在全文出现的次数大体相同（各 4–6 个）。',
      '先做 2–3 道最有把握的，其余全部选同一个字母。',
      '首句不设空，且与主题密切相关，先读首句定主题。'
    ],
    red: {
      title: '攻略一 · 红花绿叶词',
      good: ['However', 'not…yet（尚未）', 'although / though / despite（虽然）', 'because（因为）', 'for example / for instance', 'while（句首让步：虽然；句中：与此同时 / 而）'],
      bad: ['since（因为 / 自从）', 'now that（由于 / 既然）', 'if only（要是…就好了）', 'about / as for / as to / with regard to / with respect to / in reference to / in respect of / for fear that（表「关于」）'],
      note: '红花词看见就选，绿叶词看见就排除 —— 这是完形性价比最高的两条规则。',
      ref: { node: 'e-n4', id: '2025-3', label: '2025 完形 · 第 3 题（逻辑连接）' }
    },
    logic: {
      title: '攻略二 · 逻辑关系词',
      groups: [
        { k: '转折', v: 'however / but / yet / though（但是）；nevertheless / whereas（然而）；instead（反而 / 相反）；still（句首：尽管如此；句中：仍然）' },
        { k: '让步', v: 'even if / even though / although / while' },
        { k: '因果', v: '原因：because / since / in that / as；结果：therefore / hence / thus / consequently / so' },
        { k: '递进', v: 'indeed（确实）/ even（甚至）/ above all（最重要的是）/ moreover（此外）/ also / likewise / in addition' }
      ]
    },
    prep: {
      title: '攻略三 · 11 大介词（4A + 3O + TWBF）',
      groups: [
        { k: '4A', v: 'against 反对 / 对…不利；across 跨越 / 横越；around 在…周围；about 关于' },
        { k: '3O', v: 'off 离开 / 去掉 / 脱落；over 在…上面（无接触）/ 越过 / 遍及；on 在…上面（有接触）/ 某天 / 正开着' },
        { k: 'TW', v: 'toward 朝向；through 经过 / 贯穿 / 遍及；with 随着 / 伴随 / 凭借；within 在…内部' },
        { k: 'BF', v: 'by 被 / 通过 / 乘坐；from 来自 / 源于；for 为了 / 由于 / 对…来说' }
      ]
    },
    phrases: {
      title: '附录 · 高频固定搭配（认脸，不背）',
      ref: { node: 'e-n4', id: '2024-5', label: '2024 完形 · 第 5 题（固定搭配）' },
      list: [
        ['sweep across', '横扫 / 席卷'], ['link A to B', '把 A 与 B 联系起来'], ['chain A to B', '把 A 拴在 B 上（无法挣脱）'],
        ['direct A to B', '把 A 指向 B'], ['compare A to B', '把 A 比作 B'], ['set in', '到来 / 开始（多指不好的事）'],
        ['linger on', '逗留 / 继续存留'], ['carry on', '继续'], ['in vain', '徒劳'],
        ['in effect', '实际上'], ['in return', '作为回报'], ['in contrast', '相比之下'],
        ['hand out', '分发'], ['turn sth over to sb', '把某物移交某人'], ['bring back', '带回'],
        ['pass down', '世代相传'], ['in part', '部分地'], ['on the contrary', '恰恰相反'],
        ['by this means', '以这种方式'], ['by all means', '当然可以'], ['from the outset', '从一开始'],
        ['at that point', '那个时候'], ['tear away from', '脱离 / 被迫离开'], ['stick it out', '坚持到底'],
        ['call for', '呼吁 / 需要'], ['fight against', '与…作斗争'], ['adapt to', '适应'],
        ['cope with', '应付 / 对付'], ['in terms of', '依据 / 在…方面'], ['in case of', '万一 / 如果发生'],
        ['in favor of', '支持 / 赞同'], ['in essence', '本质上'], ['in turn', '相应地 / 反过来'],
        ['log in', '登录'], ['serve as', '充当 / 起…作用']
      ]
    },
    poly: {
      title: '附录 · 熟词僻义（认脸，不背）',
      ref: { node: 'e-n5', id: '2025-20', label: '2025 完形 · 第 20 题（词义辨析）' },
      list: [
        ['be subject to', '易受…影响 / 伤害'], ['disposable', '一次性的（disposable workers 临时工）'],
        ['average', '普通的 / 大众的（the average man 普通大众）'], ['mean', '普通的 / 大众的'],
        ['develop', '患（病）'], ['meet', '满足（meet the demand）'],
        ['perform / function / play a part in', '起作用'], ['shape', '对…产生影响'],
        ['claim', '索赔'], ['address', '解决 / 演讲'], ['accommodate', '适应'],
        ['in the company of', '伴随着'], ['let down', '使失望 / 失落'], ['cry', '口号'],
        ['draft', '草案'], ['side with', '支持'], ['credit sth to sb', '把某事归功于某人'],
        ['career', '成就（一生的事业）'], ['value', '重视'], ['share', '具有（share the view）'],
        ['a big picture', '整体 / 全局'], ['turn around', '使好转'], ['message', '主旨 / 中心思想'],
        ['A is behind B', 'A 是 B 的原因'], ['cover', '报道'], ['serve', '服役'],
        ['raise', '引起（raise concern）']
      ]
    },
    redlines: [
      '完形只有 10 分，不要超过 15 分钟。',
      '不会的题不要空，全部押同一个字母。',
      '先读首句定主题，再逐句做，不要通读全文。',
      '语法角度定成分 + 文意角度定含义，两者结合再选。'
    ]
  },

  redlines: [
    '英语二主观题（翻译 15 + 写作 25）合计 40 分，写满比写对更重要。',
    '翻译绝不空白；作文绝不跑题。',
    '新题型 10 分是纯技巧题，两种打法背下来就能拿 6 分以上。',
    '完形 10 分不要恋战，15 分钟封顶，剩下的交给概率。'
  ]
};
