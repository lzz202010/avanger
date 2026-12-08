/* ── 考研英语二 · 全科核心方法论数据 (window.E2_METHODS) ─────────────── */
window.E2_METHODS = {
  tabs: [
    { id: 'reading', label: '阅读四步法 (40分)' },
    { id: 'small3', label: '小三门攻略 (35分)' },
    { id: 'syntax', label: '词汇与长难句 (地基)' }
  ],
  reading: {
    intro: '阅读 40 分的核心不是逐字翻译全文，而是「看 → 找 → 读 → 比」四步闭环：先读懂题干和选项共性，精准定位句子，去修饰抓主干，最后识别正确选项的 4 种变形。',
    steps: [
      { k: '1. 看', title: '看题干 + 4 个选项共性', desc: '先识别属于 6 大题型中的哪一类，同时提取题干的定语/状语修饰限定，以及 4 个选项共同指向的讨论对象（问题本质）。' },
      { k: '2. 找', title: '定位句子（定前 / 定中 / 定后）', desc: '定中注意同义替换与抽象-具体变形；定后看长度——题干变形句「短」时实际定位句常在上下句，「长」时多在本句中。' },
      { k: '3. 读', title: '去修饰抓主干（长难句四步法）', desc: '先找主谓宾主干，再看并列和从句，最后剥离定语/状语/同位语/插入语；看不懂的词先按上下文感情色彩走。' },
      { k: '4. 比', title: '识别正确选项 4 种变形', desc: '简单题 3 道：同义词、词性变化、句型/主被动变化；难题 2 道：双重否定（换种说法）、总结法（多→少/具体→抽象）、展开法、上下义词。' }
    ],
    types: [
      {
        name: '普通 / 因果 / 观点细节题',
        signal: '人名、地名、专有名词、数字、大写；因果题常为「题干给结果，选项问原因」',
        method: '动词往往替换、名词往往不替换；回文找同义改写或句型转换，警惕张冠李戴与偷换主被动。',
        drillHash: '#/e2/roam/reading/%E7%BB%86%E8%8A%82%E5%AE%9A%E4%BD%8D'
      },
      {
        name: '例证题（例子作用）',
        signal: 'example / case / mention...to show / illustrate / cite',
        method: '答案不在例子本身，而在例子前（90%）或例子后（10%）的观点句；就例子论例子的选项一律排除。',
        drillHash: '#/e2/roam/reading/%E8%AF%8D%E4%B9%89%E4%B8%8E%E4%BE%8B%E8%AF%81'
      },
      {
        name: '态度题',
        signal: 'attitude / tone / regard / feel / view',
        method: '重点盯形容词/副词褒贬与转折词（however / but / yet）后的内容；小墓碑词（biased / indifferent / subjective / puzzling）通常不选。',
        drillHash: '#/e2/roam/reading/%E6%80%81%E5%BA%A6%E4%B8%8E%E4%B8%BB%E6%97%A8'
      },
      {
        name: '推理题（细节 / 段落 / 全文）',
        signal: 'infer / imply / learn from / conclude',
        method: '本质是定位句的温和同义转述，不是天马行空的二次脑补；段落推理重点看首尾句与转折处。',
        drillHash: '#/e2/roam/reading/%E8%B7%A8%E5%8F%A5%E8%B7%A8%E6%AE%B5%E6%8E%A8%E6%96%AD'
      },
      {
        name: '语义题（猜词 / 猜句）',
        signal: 'By saying "...", the author means / indicates...',
        method: '80% 靠「逻辑 + 感情色彩」反推：顺承（并列/解释/举例）取同向，转折（句内/句间）取反向，注意 this/these/they 指代。',
        drillHash: '#/e2/roam/reading/%E8%AF%8D%E4%B9%89%E4%B8%8E%E4%BE%8B%E8%AF%81'
      },
      {
        name: '主旨题',
        signal: 'main idea / mainly about / best title / summarize',
        method: '四线合一：5 道题干串线 + 开篇方式（开门见山/古今对比/抛砖引玉）+ 全文高频主题词 + 情感方向；细节以偏概全必错。',
        drillHash: '#/e2/roam/reading/%E6%80%81%E5%BA%A6%E4%B8%8E%E4%B8%BB%E6%97%A8'
      }
    ]
  },
  small3: {
    intro: '小三门（完形 10 分 + 新题型 10 分 + 翻译 15 分 = 35 分）是英语二最容易靠「套路 + 词表」稳拿高分的板块。',
    cloze: {
      rule: '完形 = V(词汇) + S(结构) + R(阅读逻辑) + L(运气)。先读首句（首句不设空，定主题），再逐句结合语法成分与文意做题；考场时间紧时：先做最有把握的 4–6 题，其余统一选出现最少的同一选项。',
      redWords: ['however（然而）', 'although / though / despite（尽管）', 'while（句首表尽管 / 句中表对比）', 'because（因为）', 'for example / for instance（例如）', 'not...yet（尚未）'],
      greenWords: ['since（表原因/自从）', 'now that（既然）', 'if only（要是…就好了）', 'as for / as to / with regard to / in reference to（关于）', 'for fear that（唯恐）'],
      preps: [
        { k: '4A', v: 'against（反对/不利于） · across（横越） · around（围绕） · about（关于）' },
        { k: '3O', v: 'off（离开/脱落） · over（越过/遍及） · on（接触/持续状态）' },
        { k: 'TW BF', v: 'through（贯穿） / toward（朝向） · with（伴随） / within（内部） · by（被/通过） · from（源于） / for（为了/由于）' }
      ],
      phrases: [
        ['sweep across', '横扫/席卷'], ['set in', '到来/开始(坏事)'], ['linger on', '逗留/存留'],
        ['in vain', '徒劳无益'], ['in effect', '实际上'], ['in return', '作为回报'],
        ['in contrast', '相比之下'], ['on the contrary', '恰恰相反'], ['from the outset', '从一开始'],
        ['tear away from', '被迫离开'], ['stick it out', '坚持到底'], ['call for', '呼吁/要求'],
        ['adapt to', '适应'], ['cope with', '应付/处理'], ['in terms of', '依据/就…而言'],
        ['in favor of', '支持/赞同'], ['in essence', '本质上'], ['in turn', '相应地/转而']
      ],
      polysemy: [
        ['be subject to', '易受…影响（非「科目」）'], ['disposable', '一次性的；临时工'],
        ['average / mean', '普通的、大众的'], ['develop', '患（病）；养成'],
        ['meet', '满足（需求）'], ['shape', '对…产生影响'],
        ['credit A to B', '把 A 归功于 B'], ['value (v.)', '重视'],
        ['share (v.)', '共同具有'], ['a big picture', '整体局面'],
        ['cover (v.)', '报道（新闻）'], ['raise (v.)', '引起（问题/关注）']
      ]
    },
    partb: [
      {
        name: '多项对应（7选5：2011/12/14/17/19/23/24）',
        mantra: '口诀：左顾 → 右判 → 去「找 + 比」',
        steps: [
          '左顾：读左侧 5 个题干，圈出大写人名/机构定位词。',
          '右判：读右侧 7 个选项，划出核心谓语动词+名词差异，旁注简短中文。',
          '找+比：带大写词回原文标出 1–3 处，与右侧选项做复现/同义替换/近义改写比对，先易后难。'
        ],
        drillHash: '#/e2/roam/partb/%E4%BA%BA%E7%89%A9%E4%B8%8E%E7%BB%86%E8%8A%82%E5%AF%B9%E5%BA%94'
      },
      {
        name: '小标题（段落概括：2013/15/16/18/20/21/22）',
        mantra: '口诀：先上 → 后下 → 再对比',
        steps: [
          '先上：通读 7 个小标题，划核心差异并标简短中文。',
          '后下：逐段找共性（高频重复词），优先读 4 个黄金位置：论点总结句、段首句、转折句、段尾句。',
          '再对比：将段落核心词与 7 个标题逐一比对同义替换与内容复现。'
        ],
        drillHash: '#/e2/roam/partb/%E5%B0%8F%E6%A0%87%E9%A2%98%E4%B8%8E%E4%B8%BB%E6%97%A8'
      }
    ],
    translation: {
      steps: ['1. 先数句子，逐句翻译，不漏句。', '2. 长句子用「长难句四步法」先拆分断句，再按中文语序重组。', '3. 短句子顺译，多用小逗号断气，避免欧化长定语。'],
      tricks: [
        { k: '被动语态 3 译法', v: '① 加泛指主语（我们/人们/有人）；② 主宾颠倒，用 by 后执行者作主语；③ 换「被」字：用「为、加、由、得、遭、受」（口诀：未加油得遭受）。' },
        { k: '专有名词 3 法', v: '约定俗成直译 → 不会译则音译（如 Taylor 泰勒） → 万不得已才保留英文。' },
        { k: '生词不会译 3 招', v: '① 词汇降级用上义词（如克/斤/吨 → 重量/单位）；② 结合上下文故事猜词；③ 用代词「这/该/那」指代。' }
      ]
    }
  },
  syntax: {
    intro: '读不懂定位句的根本原因不是单词全不认识，而是被修饰语淹没了主干。长难句四步法帮你 10 秒剥出句子骨架。',
    steps: [
      { k: '第一步 · 找主干', desc: '先找核心谓语动词，锁定五大基本句型（主谓 / 主谓宾 / 主系表 / 主谓双宾 / 主谓宾补）。没找到真谓语前不要急着翻译。' },
      { k: '第二步 · 找并列', desc: '盯紧 and / but / or / as well as：从连接词往后看再往前找同词性成分。小并列（词/短语）直接打包，大并列（分句）直接断句拆成两句读。' },
      { k: '第三步 · 找从句', desc: '识别六大从句（主语/宾语/表语/同位语/定语/状语从句），用括号把从句框出来，先读主句再塞回从句意思。' },
      { k: '第四步 · 去修饰', desc: '划掉前置定语、后置定语（介词短语/分词/不定式）、状语、同位语和双逗号插入语——剩下的就是考题真正考的主干！' }
    ],
    vocabMethods: [
      { k: '形近词辨析', v: '把易混词放一起记：root(根) / doom(厄运) / boom(繁荣) / gloomy(低迷) / loom(逼近) / proof(证据) / overlook(忽视=ignore)。' },
      { k: '派生词深度', v: '抓核心词根词缀，一串记 4–5 个高频词（如 prosper = thrive = flourish ↔ recede / recession）。' },
      { k: '同义替换实战', v: '背词直接按「原文表达 ↔ 选项改写」成对记忆，这才是阅读 40 分的提分密码。' }
    ]
  }
};
