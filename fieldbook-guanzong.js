'use strict';
window.FieldGuanzong = (() => {
  const PART_NAME = { lz: '论证有效性分析', ls: '论说文' };

  const arr = v => Array.isArray(v) ? v : [];
  const txt = v => v == null ? '' : String(v);
  const E = s => {
    const t = s == null ? '' : String(s);
    if (typeof esc === 'function') return esc(t);
    return t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  };

  function btn(ctx, label, cls, value) {
    if (ctx && typeof ctx.button === 'function') {
      return ctx.button('lesson', label, cls || '', value || '');
    }
    return '<button type="button" class="' + E(cls || '') + '" data-do="lesson" data-v="' + E(value || '') + '">' + label + '</button>';
  }

  // 首页先讲一题，再用同一写法换题。下方目录继续沿用原来的读写进度。
  const firstPages={
    lz:{
      title:'承认材料说的事，找一个结论不成立的情形',
      source:'2026 管综 · 以租代买',
      material:'时下<mark>一些年轻人</mark>选择租物使用，租物范围越来越广。由此可见，现在人们的消费观念<mark>都</mark>转变了，从过去购买所有权转向购买使用权。',
      steps:[
        ['圈原文','在“由此可见”前找样本，后找结论。前面只看了<mark>一些年轻人</mark>，后面却说人们<mark>都</mark>变了。'],
        ['补漏洞','“都”把谁算进去了？游客一年用几次相机，租很划算。摄影师每天要用，也会租吗？'],
        ['写成段','由一些年轻人选择租用，尚不能断定所有人的消费观念都已转变。比如，游客偶尔出游可以租相机，职业摄影师却可能为了随时取用而购买。材料未考察后一类人的选择，结论因而言之过早。']
      ],
      frame:'材料只说了<mark>谁</mark>，却推到了<mark>谁</mark>。例如，另一群人可能因为……而……。因此，尚不能把这一判断推广到……。',
      transfer:'2022 经综 · 数字阅读',
      second:'把“一些年轻人”换成“大城市读者”，把“人们”换成“全国读者”。',
      result:'大城市数字阅读率上升，未必代表全国。若乡镇读者因使用习惯仍偏爱纸书，仅凭大城市的数据，就难以断定数字阅读即将成为国人的主要阅读方式。',
      more:'同一篇再找三处',
      swaps:[
        ['只有租才行','想一条别的路','即使不租相机，也可通过门店试用体验新品。原文没有说明租用为何不可替代。'],
        ['使用变成拥有','把两个词分开解释','租期届满就要归还，租赁赋予的是限期使用权。能够使用奢侈品，未必就拥有它。'],
        ['节约就能迅速增富','补上没算的成本','租赁还会增加运输和维修成本。即使扣除后仍有节约，节约的规模也未必足以使财富快速增长。']
      ]
    },
    ls:{
      title:'用一个场景写到底，让回应接住顾虑',
      source:'2022 管综 · 鸟类的身体结构',
      material:'鸟类会飞是因为它们在进化中不断优化了其身体结构……鸟类<mark>增加了</mark>翅膀、胸腔部位的功能又改进了呼吸系统，以便给肌肉持续提供氧气。同时，鸟类在进化过程中<mark>舍弃了</mark>那些沉重的、效率低的身体部件。',
      steps:[
        ['立意','鸟为飞行<mark>增加</mark>了供氧能力，又<mark>舍弃</mark>了沉重的部件。企业也应围绕目标，优化自身结构。'],
        ['正面','维修店想让顾客少等。与其一味催技师，不如合并重复的登记手续，增配常用零件。顾客少填一张表，技师也不用停工等配件。'],
        ['顾虑','有人担心，既然追求速度，会不会连安全检查也一起省了？'],
        ['回应','重复登记可以合并，交付前的安全检测却能发现隐患，必须保留。店里还可以同时记录维修时长和返修率，检验提速有没有牺牲质量。'],
        ['结尾','以目标决定取舍，以实际成效检验调整，企业才能越改越好。']
      ],
      frame:'为了<mark>目标</mark>，可以采取<mark>做法</mark>。有人担心这样会……。这个顾虑提醒我们，必须保留……，再用……检验效果。',
      transfer:'2024 管综 · 不同的答案',
      second:'仍写“少等一会儿”。把维修店换成食堂，把结构调整换成多想几种办法。',
      result:'为缩短午餐排队时间，食堂除了加窗口，还能试试分时取餐。有人担心方案越多，决定越慢。那就限定讨论时间，只挑两种各试一周，比较平均等候时间和成本。让想法接受检验，创新才有用。',
      more:'再换三道题，看顾虑怎样接',
      swaps:[
        ['2026 · 观众和球员','补足全局信息，是否会耽误现场决策？','车站调度室实时发布站台余量，检票员发现险情可立即限流。共享信息无须层层请示。'],
        ['2023 · 团队和乐队','统一指挥，会不会压制专业判断？','负责人约定上线时间和验收要求，排查故障由工程师决定。统一的是交接节点，保留的是专业裁量。'],
        ['2021 · 实业与教育','课程已排满，如何兼顾道德和科学？','让学生处理一次产品异常，既要用实验查清原因，也要说明怎样告知客户。同一份作业就能训练两种能力。']
      ]
    }
  };

  function quickPage(part){
    const p=firstPages[part],lz=part==='lz';
    const rows=p.steps.map(([name,body])=>`<div><dt>${name}</dt><dd>${body}</dd></div>`).join('');
    const swaps=p.swaps.map(([name,question,answer])=>`<details><summary><b>${name}</b><span>${question}</span></summary><p>${answer}</p></details>`).join('');
    return `<article class="gz-quick">
      <header><small>${p.source}</small><h1>${p.title}</h1></header>
      <div class="gz-spread">
        <section><h2>材料节选</h2><p>${p.material}</p></section>
        <dl>${rows}</dl>
      </div>
      <details class="gz-transfer"><summary>换一道题 · ${p.transfer}</summary>
        <p class="gz-frame">${p.frame}</p>
        <p class="gz-move">${p.second}</p><p>${p.result}</p>
      </details>
      <details><summary>${p.more}</summary>${swaps}</details>
      <footer>方法参考张乃心课程目录《重点总结》（AI 生成），示例由本站改写。</footer>
    </article>`;
  }

  function practiceLinks(part,c,next){
    const lz=part==='lz';
    return `    <div class="fb-actions gz-tools">
      ${btn(c,lz?'反驳模板与完整结构':'立意与结构','fb-alt','wmethod:'+part)}
      ${lz?btn(c,'漏洞速测','fb-link','wquiz:lz'):''}
      ${btn(c,'练一篇 · '+E(titleFor(next))+' →','fb-link','wlesson:'+next.id)}
    </div>`;
  }

  function section(title, meta, body, cls) {
    const metaHtml = meta ? '<span class="gz-sec-meta">' + E(meta) + '</span>' : '';
    return '<section class="gz-section' + (cls ? ' ' + cls : '') + '">' +
      '<div class="gz-sec-head"><h2>' + E(title) + '</h2>' + metaHtml + '</div>' +
      body + '</section>';
  }

  function backBar(ctx, source) {
    return '<div class="fb-line gz-back">' +
      btn(ctx, '‹ 返回', 'fb-link', 'back') +
      '<span>' + E(source) + '</span></div>';
  }

  function yearLabel(it) {
    if (it && it.y) return String(it.y) + ' 年';
    return '模拟' + (it && it.n ? ' ' + it.n : '');
  }

  function sourceLabel(it) {
    const pn = PART_NAME[it.part] || '写作';
    if (it.y) return yearLabel(it) + ' · ' + (it.kind || '') + ' · ' + pn;
    return yearLabel(it) + ' · ' + pn;
  }

  const isRead = (readMap, id) => !!(readMap && readMap[id]);
  const byYearDesc = (a, b) => ((b.y || 0) - (a.y || 0)) || ((a.n || 0) - (b.n || 0));

  function homeHtml(ctx) {
    const c = ctx || {};
    const part = c.part === 'ls' ? 'ls' : 'lz';
    const readMap = c.read || {};
    const items = arr(window.WR && window.WR.items).filter(it => it && it.part === part);
    if (!items.length) {
      return '<div class="fb-line"><h2>管综写作</h2></div><p class="fb-note">写作真题数据尚未载入，请稍后再试。</p>';
    }

    const gItems = items.filter(it => it.kind === '管综').sort(byYearDesc);
    const jItems = items.filter(it => it.kind === '经综').sort(byYearDesc);
    const mItems = items.filter(it => it.kind === '模拟').sort(byYearDesc);
    const allSorted = gItems.concat(jItems, mItems);
    const written=it=>!!c.drafts?.[it.id]?.line?.trim();
    const next=allSorted.find(it=>!written(it))||allSorted[0];
    const kinds = '<div class="fb-tabs fb-kinds gz-kinds" aria-label="写作题型">' +
      btn(c, '论证有效性分析', part === 'lz' ? 'active' : '', 'wkind:lz') +
      btn(c, '论说文', part === 'ls' ? 'active' : '', 'wkind:ls') +
      '</div>';

    const rowHtml = it => {
      const read = isRead(readMap, it.id);
      const code = it.y ? String(it.y) : ('模拟' + (it.n || ''));
      const label = '<span class="fb-code">' + E(code) + '</span>' +
        '<strong>' + E(titleFor(it)) + '</strong>' +
        '<span class="gz-state' + (read ? ' is-read' : '') + '">' + (written(it)?'已写':read?'已读':'未读') + '　›</span>';
      return btn(c, label, 'fb-row fb-volume gz-row' + (read ? ' is-read' : ''), E('wlesson:' + it.id));
    };

    const groupBlock = (title, meta, list) => {
      if (!list.length) return '';
      return '<div class="fb-line gz-list-head"><h2>' + E(title) + '</h2><span>' + E(meta) + '</span></div>' +
        '<div class="fb-group gz-list">' + list.map(rowHtml).join('') + '</div>';
    };

    const block=(name,list)=>groupBlock(name,list.filter(written).length+' / '+list.length+' 已写',list);
    return kinds+quickPage(part)+
      `<details class="gz-library"><summary>真题、模拟与写作模板<small>${allSorted.filter(written).length} / ${allSorted.length} 已写</small></summary>`+
      practiceLinks(part,c,next)+block('管综真题 · 2021–2026',gItems)+block('经综真题 · 2021–2026',jItems)+block('模拟练习',mItems)+'</details>';
  }

  function lzPoints(it) {
    const points = arr(it.points);
    const body = points.length ? '<ol class="gz-points">' + points.map((p, i) => {
      const pair = arr(p);
      const type = txt(pair[0]) || '推理不当';
      const analysis = txt(pair[1]);
      return '<li class="gz-point">' +
        '<div class="gz-point-head"><span class="gz-point-no">' + String(i + 1).padStart(2, '0') +
        '</span><span class="gz-chip">' + E(type) + '</span></div>' +
        (analysis ? '<p>' + E(analysis) + '</p>' : '') +
        '</li>';
    }).join('') + '</ol>' : '<p class="fb-note">暂无漏洞拆解。</p>';
    return '<details class="gz-fold gz-block-fold"><summary>漏洞定位<small>' + points.length + ' 处 · 对照错误类型</small></summary>' + body + '</details>';
  }

  function kvOrPara(s) {
    const m = s.match(/^([^：:]{2,12})[：:]\s*([\s\S]*)$/);
    if (m && !/[。；，,;]/.test(m[1]) && m[2]) {
      return '<div class="gz-kv"><span class="gz-kv-k">' + E(m[1]) + '</span><p>' + E(m[2]) + '</p></div>';
    }
    return '<p class="gz-para">' + E(s) + '</p>';
  }

  function richItem(raw) {
    const s = txt(raw).trim();
    if (!s) return '';
    const m = s.match(/^(\d+)[.、．]\s*([\s\S]*)$/);
    if (m) {
      const rest = m[2];
      const isTitle = rest.length <= 14 && !/[。；;]/.test(rest);
      return '<div class="gz-step' + (isTitle ? ' is-title' : '') + '">' +
        '<span class="gz-step-no">' + E(m[1]) + '</span>' +
        '<div class="gz-step-body">' + (isTitle ? '<h3>' + E(rest) + '</h3>' : kvOrPara(rest)) + '</div>' +
        '</div>';
    }
    return kvOrPara(s);
  }

  function proseSection(title, list) {
    const items = arr(list);
    if (!items.length) return '';
    return '<details class="gz-fold gz-block-fold"><summary>' + E(title) + '<small>' + items.length + ' 条 · 点开速查</small></summary>' +
      '<div class="gz-prose">' + items.map(richItem).join('') + '</div></details>';
  }

  function essayBlock(essay) {
    if (!essay || typeof essay !== 'object') return '';
    const paras = arr(essay.paras);
    if (!paras.length && !essay.title) return '';
    const count = essay.count != null && essay.count !== ''
      ? String(essay.count)
      : String(paras.join('').length);
    return '<details class="gz-fold gz-block-fold"><summary>成文示范（范文）<small>' +
      E(count) + ' 字 · 点开看整篇</small></summary>' +
      '<article class="gz-paper gz-essay">' +
      (essay.title ? '<h3 class="gz-essay-title">' + E(essay.title) + '</h3>' : '') +
      '<div class="gz-essay-body">' + paras.map(p => '<p>' + E(p) + '</p>').join('') + '</div>' +
      '</article></details>';
  }

  // 每道练习从原材料选一处转折，保留完整材料供回读。
  // 段号（从零起）、起止短语、标注词、正确项位置、三项、追问、示范、迁移题。
  const critique = {
    lz2026g:[0,'时下','','一些年轻人|现在人们',1,
      ['租赁不一定比购买便宜','选择租物的年轻人未必能代表所有人','租来的物品可能有损耗'],
      '价格和损耗都不涉及人群。比较前后两句，谈论的人变了吗？',
      '即使一些年轻人愿意短租相机，长期从事摄影的人也可能为方便随时使用而选择购买。仅凭这部分年轻人的选择，难以断定所有人的消费观念都已转变。','lz2022j'],
    lz2026j:[1,'有些获得','','有些|都会',0,
      ['回报社会的部分受助者未必代表所有受助者','免费的项目也可能有运营成本','贡献不一定体现为财富增长'],
      '先看“有些”和“都”。即使承认这部分人做出了贡献，剩下的人呢？',
      '材料仅举出受助后努力工作、回报社会的事例。至于其余受助者有无意愿和能力作出贡献，材料并未说明，因而不能把部分人的表现推广到全体。','lz2026g'],
    lz2025g:[0,'早在','','鱼儿|人们在相互沟通',2,
      ['审美可能随着时代而变','毛嫱的容貌难以考证','鱼受惊游走与人际理解缺少可比性'],
      '暂时接受故事的每个细节。故事中发生的行为与结论要解释的行为相同吗？',
      '鱼游走可能只是出于对陌生物体的警惕，未必涉及审美判断。由此很难说明人与人之间的主观立场会妨碍沟通。','lzm2'],
    lz2025j:[1,'','','硬件保障|全国各类教育资源',1,
      ['线上课程也需要教师备课','学校有设备，资源却可能未开放','纸质教材也有助于教学'],
      '试着构造一种设备已经到位、资源仍无法共享的情形。',
      '学校即使配齐了设备，部分课程仍可能受限于平台权限。因此，硬件普及尚不足以保证师生共享全国各类资源。','lz2023j'],
    lz2024g:[1,'即使','','从小学培养到大学毕业|自己单位来培养',0,
      ['单位培训可以直接从在岗员工开始','引进人才也可能费用不低','毕业生还需要积累经验'],
      '比较两次“培养”的起点。单位需要从小学阶段开始吗？',
      '从小学到大学是完整的学校教育，而单位可以对已有专业基础的员工进行短期培训。前者耗时长，不能说明后者无法解燃眉之急。','lz2021g'],
    lz2024j:[1,'','','夫妻离异|纠结',2,
      ['复合也有可能重蹈覆辙','俗语的本义与马有关','不复合也可能源于现实矛盾未解决'],
      '关注作者如何解释“不复合”这个决定。换一个动机，结果还会出现吗？',
      '双方可能因为生活目标长期不合而放弃复合，即使从未听过这句俗语也会如此。作者还需说明该观念确实影响了他们的决定。','lzm3'],
    lz2023g:[1,'','','应该继续工作|赋予他们的权利',1,
      ['一些老年人仍有劳动能力','可以继续工作与应该继续工作有差别','退休人员也可以参加志愿活动'],
      '先承认老年人有这项权利。由此能要求每个人都去行使吗？',
      '即使老年人有继续工作的权利，也可以依自身健康状况和意愿选择休息。原文引用的一般劳动义务，也没有直接说明所有老年人都应当继续在岗。','lz2021j'],
    lz2023j:[1,'因为','','原因之一|马上',0,
      ['学校作业量可能仍然不变','家长的期望有时可以激励孩子','普通人也能过上幸福生活'],
      '材料承认这只是一个原因。去掉它，其他原因会同步消失吗？',
      '即使家长降低期望，学校的作业与考试安排也可能维持原状。因此，学生的学习负担未必马上减轻。','lz2025j'],
    lz2022g:[0,'一种德行','退一步讲','必须借助大众媒体|才能',2,
      ['媒体报道善举需要核实事实','有些人不愿意接受采访','家庭示范和邻里模仿也能传播德行'],
      '“必须”排除了其他路径。找一条不经过媒体的传播路径。',
      '父母长期照料邻居，孩子可能耳濡目染并继续帮助他人。这样的传播无需大众媒体，因此不能把媒体报道视为唯一途径。','lz2025j'],
    lz2022j:[0,'','','大城市|国人主要',0,
      ['小城镇和农村的阅读情况尚不明确','手机阅读可能引起眼部疲劳','电子书也有付费内容'],
      '先看样本在哪里取得，再看结论覆盖了哪些人。',
      '即使大城市数字阅读率持续增长，其他地区仍可能以纸质阅读为主。还需各地有代表性的数据，才能判断全国的阅读趋势。','lz2026g'],
    lz2021g:[0,'','','眼见为实|真相',1,
      ['人们也可能听到可信的信息','亲见的表象真实与掌握全部真相不同','有些现象需要借助仪器观察'],
      '把两个“实”分别换成更具体的词，检查它们指的是同一件事吗？',
      '亲眼见到路面潮湿可以是真实的观察，却未必能断定刚下过雨。不能因为尚不清楚原因，就否认观察本身的可靠性。','lz2024g'],
    lz2021j:[1,'','','战胜邪恶|彻底消灭',2,
      ['诈骗会让受害者蒙受损失','打击诈骗需要社会参与','战胜某种恶行并不保证它永不再现'],
      '把“战胜”换成“遏制”，再看距离“根治”还差什么。',
      '现有骗局受到打击后，新的诈骗手段仍可能出现。即使正义能战胜邪恶，也不足以证明诈骗可以被彻底根治。','lz2023g'],
    lzm1:[1,'','内容创作的本质','通顺的文章|全面取代',1,
      ['生成图片的速度还在提高','生成成品未必涵盖选题和价值判断','不同工具的定价差异很大'],
      '从“能完成部分工作”到“取代整个人”，还有哪些任务没被讨论？',
      '即使工具能生成流畅文稿，确定采访方向、核实事实与判断公共价值仍可能需要人的参与。生成能力不足以证明创作者会被全面取代。','lz2024g'],
    lzm2:[1,'古人云','','知足常乐|躺平',0,
      ['知足的人仍可能选择高强度的工作','现代社会也有竞争压力','生活成本因地区而不同'],
      '把古人提倡的心态和作者推荐的生活方式分开，两者能否单独存在？',
      '一个人可以满足于现有收入，同时为了攻克难题自愿加班。知足关乎如何看待所得，躺平在文中则涉及工作和生活的安排。前者的好处未必适用于后者。','lz2025g'],
    lzm3:[0,'全球化中','无论是','危机|击垮',2,
      ['部分企业也从国际贸易中获益','发达国家也会发生金融危机','高额外债和监管缺失也可能放大冲击'],
      '只分析经济为何迅速崩溃。面对相同冲击，哪些内部条件能让结果不同？',
      '外部危机出现时，短期外债过高或监管失灵也可能诱发经济动荡。未排除这些影响，便难以将经济崩溃完全归因于全球化。','lz2024j']
  };

  // 每对短语都来自原题，按原文顺序定位。第三项是可独立展开的反驳理由。
  const argumentsById = {
    lz2026g:[
      ['一些年轻人','人们的消费观念都转变了','短期出游的人愿意租相机，职业摄影师却可能需要随时取用。样本没覆盖后者。'],
      ['若以租代买','不以租代买就无法','试用新品、向朋友借用也能及时体验。租用带来便利，不能据此排除其他途径。'],
      ['使用奢侈品','拥有奢侈品','租期一满就要归还。中低收入者获得的是限期使用权，所有权仍在出租方。'],
      ['避免很多浪费','财富将会快速增长','还要扣掉运输、清洁、维修等新增成本。即便有净节约，规模也未必足以支持“快速增长”。']
    ],
    lz2026j:[
      ['有些获得免费服务的人','都会对社会','材料只追踪了回报社会的那部分人，其他受助者的表现仍不清楚。'],
      ['70%的公园','所有的公园','剩下的公园可能要靠门票维持特殊设施。当前比例不能替代未来开放计划。'],
      ['博物馆、图书馆','体育场馆','场地预约、器材维护成本不同。前两类场所免费，体育场馆仍可能收费。'],
      ['有些企业没有提供','很难在激烈的市场竞争中活下来','付费产品若可靠且难以替代，同样能留住客户，免费服务并非生存的必要条件。']
    ],
    lz2025g:[
      ['鱼儿','主观立场会造成很大的障碍','鱼可能只是受惊。即使人和鱼反应不同，也没有展示人与人怎样发生误解。'],
      ['前见','偏见','既有知识也能帮助理解术语。作者还要说明为什么已有立场会变成不公正的判断。'],
      ['思维方式上','产生分歧与争议','两人各从成本与体验出发，可能选中同一方案。考虑角度不同，结论可以一致。'],
      ['更受一些美国人的喜爱','评判作家作品的高下','喜欢读谁与如何评价作品是两件事。读者偏爱不同，也可以认可彼此的评价。']
    ],
    lz2025j:[
      ['硬件保障','共享到全国各类教育资源','设备到位后仍需课程授权。未开放的资源，接通网络也无法获取。'],
      ['听到名师讲课','解决了偏远地区','听课后还要批改、答疑和跟踪。部分课程可远程观看，当地师资缺口仍可能存在。'],
      ['观看','准确掌握','学生或许只记住动画情节，却无法用概念解题，还需练习和反馈来验证理解。'],
      ['师生互动','设计一些师生问答','预录问答只能覆盖预设疑问，无法根据当前学生的错误即时调整讲解。']
    ],
    lz2024g:[
      ['从小学培养','自己单位来培养','单位可以直接培训有基础的员工。两种培养的起点不同，所需年限无法照搬。'],
      ['一些人才跳槽','只能是为他人作嫁衣裳','部分人离职前可能已创造收益，留任者也会持续贡献，不能抹掉这些回报。'],
      ['商鞅变法','就能使国家强大','案例中发挥作用的还有变法及其执行。引进之后若建议未被采纳，成效可能全无。'],
      ['不少单位','我国的人才数量','国内人才从甲单位转到乙单位，乙单位多一人，全国总数却没变。']
    ],
    lz2024j:[
      ['夫妻离异','纠结于','长期矛盾未解决也会让双方拒绝复合，作者没有说明俗语影响了他们的决定。'],
      ['更加熟悉','更容易获得成功','即便熟悉工作流程，原单位若没有合适岗位，回去也难施展专长。'],
      ['不愿吃回头草','面子上过不去','新岗位可能待遇更好、成长空间更大。留下来完全可以出于职业规划。'],
      ['回国','吃回头草不但','回国可能是第一次入职国内企业。回到祖国未必意味着重新选择曾放弃的岗位。']
    ],
    lz2023g:[
      ['应该继续工作','赋予他们的权利','享有劳动权保留了个人选择。若要推出人人都应继续工作，还要考虑健康与意愿。'],
      ['人均预期寿命','完全有能力','平均寿命不能衡量个人体力。即便寿命延长，仍有人难以胜任高强度工作。'],
      ['退出劳动力市场','社会劳动力短缺','若有新人补位，或技术进步使岗位需求减少，退休未必导致人手不足。'],
      ['工作实际上是一种','有益于其身体健康','工作也可能伴随夜班和过劳。只谈规律的好处，忽略了其他影响健康的因素。']
    ],
    lz2023j:[
      ['原因之一','马上','降低家长期望后，学校的作业量和考试安排可能照旧，负担未必马上减轻。'],
      ['赢在起跑线上','何必纠结','起步领先虽不能确保胜利，却可能提高胜算。要劝家长放下执念，还得比较抢跑的收益和代价。'],
      ['全面地实施素质教育','有效地减轻','若学校把各类才艺活动也变成考核项目，练习和备赛可能挤占原有休息时间。'],
      ['更为严格','减负就能获得成功','规则若缺少监督和配套措施，课外任务可能转入地下。严格程度不能代替执行效果。']
    ],
    lz2022g:[
      ['必须借助大众媒体','才能成为','家庭示范与邻里模仿也可代代相传、逐步扩散。作者还要排除这条传播途径。'],
      ['不事张扬','得不到传播','当事人不主动宣传，受助者仍可以讲述见闻。沉默只限制了其中一个传播者。'],
      ['为更多人所了解','失去了默默无闻的特性','报道可以隐去姓名，公众了解事迹的同时，奉献者仍可默默无闻。'],
      ['得到了回报','无私奉献呢','事后得到赞赏与事前索求回报不同。意外的赞赏不会改变奉献时的动机。']
    ],
    lz2022j:[
      ['大城市','国人主要','若小城镇和农村仍以纸书为主，大城市的变化就难以代表全国。'],
      ['不断地增长','即将成为','从很低的比例缓慢上升，也算增长。还需当前占比和增速才能判断何时占主导。'],
      ['绝对的优势','方便地购买','设备易买只反映获取便利。若比较批注、长时间阅读等体验，纸书也可能有优势。'],
      ['电子类','寿终正寝','同一读者可在路上看电子书、回家读纸书。数字供给增加不能证明纸质需求消失。']
    ],
    lz2021g:[
      ['表象','未必是真实的东西','看见路面潮湿可能完全属实，尚不清楚的是为何潮湿。解释有限不能否定观察本身。'],
      ['旭日东升','太阳绕地球转','前者描述观察到的位置变化，后者是对原因的推断。推断失误不能归给眼睛。'],
      ['有形的结构','实际效用','看得见的墙壁能遮风挡雨。即使空间也有用，功能大小和观察真假仍是不同问题。'],
      ['不讲究礼节','讲究礼节是感情不深','亲密的朋友也可因尊重彼此而保持礼节，一家人的习惯不足以概括所有关系。']
    ],
    lz2021j:[
      ['战胜邪恶','彻底消灭','现有骗局受挫后仍可能出现新手段。一次次战胜与永远消失之间还有距离。'],
      ['很多诈骗犯','根本无处藏身','材料只列落网者，尚不清楚未侦破案件的数量，不能据此断言无人漏网。'],
      ['无处藏身','谁还敢继续行骗','即使最终会被发现，也有人可能低估风险、心存侥幸，事后追责未必完全阻止尝试。'],
      ['不相信这些话','诈骗就无法得逞','避开列举的投资、培训和借款话术，仍可能受其他骗局影响，防范范围有限。']
    ],
    lzm1:[
      ['通顺的文章','全面取代','选题、核实和价值判断仍可能需要人工完成。生成成品只覆盖部分任务。'],
      ['工业革命','完全一致','机器替代体力劳动与生成内容面临的版权、真实性问题不同，治理经验不能照搬。'],
      ['技术本身是中性的','只能靠技术','即使工具中性，也可通过明确使用者责任减少滥用，处理问题还有制度途径。'],
      ['社会进步','任何负面影响','整体收益为正仍可能有部分人短期失业。净收益和毫无代价不能等同。']
    ],
    lzm2:[
      ['知足常乐','现代体现','满足于已有收入的人仍可自愿投入高强度研究。对所得知足与选择轻松生活有别。'],
      ['用工成本就会下降','提高待遇','若维持同样的工时需求，提高单位工时报酬反而会增加支出。作者还需交代成本如何下降。'],
      ['慢就业','接受躺平','延迟就业可能是备考、实习或寻找合适岗位，不能从入职时间判断生活态度。'],
      ['不是选择奋斗就是选择躺平','唯一的出路','还可以降低无效加班、保留有价值的学习，在两端之间作调整。']
    ],
    lzm3:[
      ['所带来的危机','击垮','高额短债和监管缺口也可能放大外部冲击，还需比较内部条件不同的经济体。'],
      ['规则的制定者','干预发展中国家的内政','没有主导制定规则仍可能参与协商并保留内部决策权，外部干预不是必然结果。'],
      ['精通京剧','文化不断丧失','精通戏曲需要多年训练。即使专家较少，观赏和传承仍可继续，更难由此概括各国文化。'],
      ['高污染、高能耗','可持续发展','若引入清洁工艺并严格执行排放标准，污染可受控制。存在风险不等于已经无法持续发展。']
    ]
  };

  // 使用中性题签，避免在打开材料前直接展示范文立意。
  const outline = {
    ls2026g:['观众和球员','同一个球场，为什么观众看得到的路线，球员未必能看见？','两者掌握的信息不同。把球场换成组织，谁能帮一线决策者补全视野？','决策要补足现场视野。','局部信息限制判断 → 汇集不同岗位的信息 → 紧急时保留现场裁量。','ls2023g'],
    ls2026j:['旋转的陀螺','旋转时什么在变，什么相对稳定？','先找现实中的“轴”。目标、原则与具体做法，哪些需要保持稳定？','方向稳定，行动才能灵活。','方向反复造成内耗 → 围绕长期目标调整手段 → 定期检验目标是否仍适用。','lsm2'],
    ls2025g:['认可与标准','接受评价标准给人带来什么？过度依赖认可又会怎样？','把规则分成公共底线和个人偏好，看看是否都要遵从。','争取认同时也要保留独立判断。','公共规则降低协作成本 → 盲从抑制创新 → 守住底线并允许合理异议。','ls2025j'],
    ls2025j:['猫和鱼的禁区','欲望促使猫和鱼行动，什么限制了它们？','人没有材料中那样明确的天然边界，可以靠什么约束自己？','追求目标要给欲望划界。','欲望激发行动 → 失控会透支资源 → 用预算和规则约束选择。','ls2021j'],
    ls2024g:['不同的答案','不同寻常的答案一定有用吗？从多种答案到可行方案还差什么？','把产生备选方案和筛选方案分开讨论。','创新既要打开思路，也要检验方案。','惯性遮蔽选择 → 鼓励多种假设 → 用小规模试验筛选。','lsm1'],
    ls2024j:['一生一件事','袁隆平始终坚持的是什么？具体研究办法是否也要一成不变？','区分长期目标与每次试验的方法。','专注让经验产生积累。','长期投入积累知识 → 失败提供反馈 → 调整路径而不轻易放弃目标。','ls2026j'],
    ls2023g:['团队和乐队','指挥不替所有人演奏，他具体协调了什么？','把乐谱、声部、节拍逐一换成团队里的目标、分工和节奏。','领导要让不同专长协同发力。','明确共同任务 → 按专长分工 → 在关键节点协调节奏。','ls2023j'],
    ls2023j:['春运难题','如果只增加车次，天气、接驳和客流问题会自动消失吗？','列出两个互相依赖的环节，再说明单个部门为何做不到。','跨部门协作需要明确的衔接机制。','局部优化可能转移拥堵 → 共享客流预警 → 明确牵头者与应急分工。','ls2023g'],
    ls2022g:['鸟类的身体结构','为了飞行，鸟类加强了什么，又舍弃了什么？','把“飞行”换成企业的目标，再看资源应该往哪里去。','围绕目标调整组织结构。','识别关键能力 → 补足瓶颈并精简冗余 → 检验调整后的整体效率。','lsm2'],
    ls2022j:['乘车与津贴','谁在免费乘车中真正受益？哪些老年人可能被遗漏？','区分福利的目的和实施方式，选择公平、便利或成本来比较。','衡量福利要看老年人能否实际受益。','免费乘车覆盖有限 → 津贴增加选择 → 为高频出行群体保留适当支持。','ls2023j'],
    ls2021g:['实业与教育','责任心和判断力分别能防止哪一种失误？','设想两名工程师，一位只重效率，一位只有好意。各自还缺什么？','培养实业人才要兼顾责任与科学判断。','责任决定行动边界 → 科学能力保障执行 → 项目教学同时考核二者。','ls2025g'],
    ls2021j:['三分钟的捕食','如果食蚁兽这次把蚁穴摧毁，下次会怎样？','把时间拉长，比较眼前多得的收益和以后失去的机会。','给资源留出恢复的时间。','过度获取损害后续供给 → 控制单次消耗 → 根据恢复速度调整限度。','ls2025j'],
    lsm1:['工具与创造','效率上升时，员工主动提出的方案为什么反而变少？','区分重复劳动和需要判断的任务，比较有无人工审核的环节。','提高自动化效率也要保留主动思考。','工具释放时间 → 直接采纳可能削弱判断 → 先独立提案再借助工具检验。','ls2024g'],
    lsm2:['两家企业的选择','当期利润与研发投入之间，为什么两家企业作出了不同选择？','把今天的成本放到下一轮技术更替中重新衡量。','企业应为未来竞争力保留投入。','短期考核挤压研发 → 持续投入形成技术储备 → 分阶段验证并兼顾现金流。','ls2024j'],
    lsm3:['努力与机会','个人付出的努力，评价者能直接看见多少？','区分做出成果、表达成果、识别成果三个环节。','让真实贡献得到看见与检验。','信息差影响评价 → 个人用成果说明贡献 → 组织用多方证据校准评价。','ls2026g']
  };
  // 题中词 → 关系 → 用同一个场景论证并回应异议。场景为写作示例。
  const expansions = {
    ls2026g:['瞬息万变','全景视角','处境限制视野，旁观者能补什么？',
      '球员忙于摆脱防守，可能看不到远端的空当。车站遇上客流高峰，检票员也只看得到眼前的长队，贸然放行反会加重站台拥堵。调度室若能同步各站台的余量，一线就有依据调整放行速度。',
      '凡事等调度室下令，岂不耽误时机？','可以让调度室共享全局信息，同时允许检票员在现场出现险情时立即限流。补足视野与及时行动并不矛盾。'],
    ls2026j:['轴向','相对稳定','哪些要稳，哪些可以变？',
      '陀螺持续转动，轴向却相对稳定。学校若把提高阅读理解能力作为长期目标，就可以让不同年级尝试分组讨论或独立批注。目标一致，各班的教学效果才有共同的尺度，经验也能逐年积累。',
      '目标定得太久，会不会失去调整能力？','每学期检验学生能否读懂新材料。方法无效就换方法，需求改变再重审目标，才把握住了“相对”二字。'],
    ls2025g:['被他人认可','评价标准','外部标准怎样改变行为？',
      '人们在意同伴的肯定，因而愿意遵守共同标准。比如设计团队约定用统一格式标注尺寸，新人也能顺利接手图纸。可若团队把某种配色也当成硬性标准，成员为了合群便可能放弃更适合客户的方案。',
      '人人都有自己的判断，团队还怎么协作？','交付规格统一执行，审美方案允许并排试用。以客户反馈检验新方案，让有依据的不同意见也有机会获得认可。'],
    ls2025j:['欲望','禁区','天然限制换成人的主动约束',
      '猫与鱼的欲望受到活动范围的限制，人却常要自己划出边界。店主渴望做大生意，因而肯花精力改善服务。若一见客流增长就把所有周转金都拿去开分店，淡季来临时，连原店的租金都可能难以支付。',
      '划定边界会不会错失扩张机会？','先留足必要的周转金，再用余款试开短期店。需求经得住淡季检验，再扩大投入，进取也有余地。'],
    ls2024g:['不依常规','多种答案','多想一步，怎样改变结果？',
      '食堂午间排队，惯常的思路是增开窗口。若把问题换成“人为什么集中到同一刻”，还会想到分时取餐。若追问“哪一步最耗时”，又能想到提前点单。改变提问的角度，有限的场地里便多了几种选择。',
      '想法越多，决策会不会越慢？','给讨论限定时间，再选两种方案各试行一周，比较等待时间和额外成本。发散拓宽选择，检验帮助取舍。'],
    ls2024j:['一生','杂交水稻研究','长期投入如何转化为积累？',
      '袁隆平长期研究杂交水稻，给人的启发在于持续深耕的价值。设想一位育种人员连续记录同一作物在不同年份的表现，他才有机会分辨哪些优势来自品种，哪些只是当年气候有利。一次次观察由此成为下一步判断的依据。',
      '一生只做一件事，岂不容易固守旧路？','研究方向可以稳定，试验方法却应随证据更新。保留过去的记录，也敢于放弃被反复否定的方案，积累才有价值。'],
    ls2023g:['领导一个团队','指挥一个乐队','指挥负责什么，成员负责什么？',
      '乐队里，演奏者熟悉自己的声部，指挥则要把握各声部进入的时机。产品上线也一样。研发完成后若无人通知客服更新说明，用户仍会拿着旧指南操作。负责人把培训和发布排进同一张时间表，专业分工才能合成完整的服务。',
      '统一指挥会压缩专业判断的空间吗？','负责人规定交付时间与验收要求，具体怎么排查问题、怎么向用户解释，交给最熟悉业务的人决定。'],
    ls2023j:['诸多因素','通力合作','找出一个部门无法独自完成的交接',
      '一列晚点列车到站时，末班公交可能已经开走。铁路即便增开列车，也只是把一部分拥堵从出发地转到到达站。若车站提前通报晚点时长和预计人数，公交部门便能据此安排接驳，让返乡旅客走完最后一程。',
      '临时协调多个部门，会不会反而更慢？','事先约定谁发出预警、谁安排车辆以及何时启动预案。常见情形按约定办理，例外情况再会商。'],
    ls2022g:['增加了','舍弃了','围绕同一目标做加法和减法',
      '鸟类为飞行强化供氧，也减去不必要的负担。企业要缩短维修周期，同样要分清哪里该增、哪里该减。若客户反复填表，技师却苦等备件，合并登记手续、补足常用备件就能同时减少两头的等待。',
      '精简流程会不会牺牲质量？','先辨别每一步的作用。重复录入可以合并，交付前的安全检测仍须保留。用维修时长和返修率一起检验调整效果。'],
    ls2022j:['无法享受','发放津贴','两种福利用同一尺度比较',
      '评价一项福利，先看需要帮助的人能否真正用上。住在公交站附近的老人可以常用免费乘车待遇，行动不便的老人却可能一次也用不上。若改发可自主支配的津贴，后者也能把这笔钱花在日常照护上。',
      '经常乘车的老人会不会反而多花钱？','可在预算允许时让老人从乘车优惠和津贴中择一，并定期开放调整。不同需求都能得到照顾，关怀才更有实效。'],
    ls2021g:['道德教育','科学教育','缺少任意一项会怎样？',
      '一批产品出现异常，工程师若只顾按时交货，即使看懂检测数据，也可能隐瞒隐患。反过来，愿意对用户负责却不会分析数据，也难以定位故障。责任心使人愿意正视问题，科学判断让人有能力解决问题。',
      '两种素养如何放进同一堂课？','让学生在模拟交付中处理异常数据，既要用实验说明故障原因，又要交代如何告知客户、承担责任，使两项能力在同一次决策中接受检验。'],
    ls2021j:['不超过3分钟','继续生存','这一次留余地，下一次靠什么受益？',
      '食蚁兽及时离开，工蚁才能修复蚁穴，蚁群也有了恢复的机会。果园若为一次丰收让幼树挂果过多，树势受损，来年产量反而可能下降。适当疏果，保住的正是今后持续结果的能力。',
      '每次都少取一些，会不会白白浪费资源？','取用限度应随恢复速度而变。树势旺盛时适度多留果，树势衰弱时及时减负，才能兼顾当期收成与来年生长。'],
    lsm1:['思维惰化','人工审核','效率提高后为何少了新想法？',
      '工具能迅速生成客服答复，员工若习惯直接发送，就少了追问投诉原因的机会。多名顾客反复询问退货入口时，逐条回复固然很快，却可能掩盖页面设计的问题。保留人工复盘，才有人把零散投诉转成改版建议。',
      '逐条复核会不会抵消效率优势？','常规咨询交给系统，集中出现的新问题留给员工分析。把节省下来的时间用于提出和检验改进方案。'],
    lsm2:['短期财报','基础研发','眼前省了什么，下一轮竞争会少什么？',
      '削减研发开支，当期利润可能好看，却也可能中断试验。比如电池企业停掉材料测试，一旦客户提高续航要求，就得从头积累数据。竞争者若已有多轮试验记录，便能更快拿出合适的样品。',
      '企业眼下就缺现金，还要坚持投入吗？','优先保留关键试验，按阶段检验成果，暂停与核心业务关系较弱的项目。守住现金流，长期研究才能持续。'],
    lsm3:['努力工作','光凭一张嘴','贡献如何进入评价者的视野？',
      '维护人员提前消除了故障，管理者看到的却可能只是系统一直正常。若把风险记录、改动过程和测试结果一并呈现，其他人才能复核这份贡献。清楚表达自己的工作，能让原本不易察觉的努力参与机会分配。',
      '鼓励展示会不会让善于包装的人占上风？','评价者还可核对工作记录，听取协作方的反馈。让表达提供线索，让证据决定判断，机会才更可能落到实干者手中。']
  };

  // 每个句式都对应已收录的题目，方法页和练习页共用。
  const patterns = {
    lz:[
      ['范围扩大','一些、局部 → 所有、普遍','材料只考察了〔样本〕，而〔遗漏的群体〕可能因〔差异〕作出不同选择。因此，尚不能把这一判断推广至〔总体〕。','lz2026g lz2022j lz2026j'],
      ['条件缺失','有了 A 就一定有 B','即使具备〔已有条件〕，若缺少〔另一条件〕，仍可能〔结果落空〕。可见，仅凭前者不足以保证后者。','lz2025j lz2023j lzm1'],
      ['另有原因','把一个结果归给一个原因','即使没有〔作者强调的因素〕，〔另一原因〕也可能导致〔同一结果〕。在排除这种可能之前，原文归因仍显仓促。','lz2024j lzm3'],
      ['概念变化','同一个词前后换了含义','前文的〔关键词〕指〔含义一〕，结论中却指〔含义二〕。二者在〔关键区别〕上并不相同，前者的特点未必适用于后者。','lz2024g lz2021g'],
      ['类比失当','从甲的情形推乙','甲和乙虽同样具有〔共性〕，但在〔影响结论的差异〕上并不相同。因此，甲的做法未必适合乙。','lz2025g lzm2'],
      ['结论过强','可以 → 应该，战胜 → 根治','承认〔较弱判断〕，也不等于承认〔更强判断〕。例如〔前者成立而后者落空的情形〕，原文尚需补充论据。','lz2023g lz2021j'],
      ['遗漏路径','只有这样才行','除了〔原有途径〕，还可以通过〔另一途径〕实现〔相同目标〕。因此，原文尚未证明该途径不可替代。','lz2022g']
    ],
    ls:[
      ['从现象找原因','同一场景，结果不同','面对〔共同情境〕，为何〔甲乙表现不同〕？关键在于〔条件差异〕。当〔具体机制〕时，便会〔后果〕。为此，〔主体〕可以〔行动〕。','ls2026g lsm3 lsm1'],
      ['从比喻落到行动','材料由动物、器物或艺术说起','材料中的〔做法〕之所以有效，在于〔作用机制〕。同理，〔现实主体〕若想〔目标〕，就需要〔行动〕，从而〔具体效果〕。','ls2026j ls2022g ls2023g ls2021j'],
      ['给主张划边界','一个选择有好处，也有代价','诚然，〔做法〕能带来〔好处〕。但若〔过度或条件变化〕，就可能〔代价〕。因此，应在〔边界〕内〔行动〕。','ls2025g ls2025j ls2022j lsm2'],
      ['拆成互补的两步','两个环节各自解决什么','〔第一环节〕解决的是〔问题一〕，却难以独自解决〔问题二〕。此时还需〔第二环节〕。二者通过〔具体协作方式〕共同实现〔目标〕。','ls2023j ls2021g ls2024g ls2024j']
    ]
  };
  function patternIndex(part,c){
    return '<section class="gz-index"><h2>从材料选句式</h2>'+
      patterns[part].map(([name,cue,line,ids])=>
        `<details class="gz-fold gz-block-fold"><summary>${E(name)}<small>${E(cue)}</small></summary>
         <p class="gz-stencil">${E(line)}</p><div class="fb-actions">${ids.split(' ').map(id=>{
           const it=window.WR?.items?.find(x=>x.id===id);
           return it?btn(c,'练 · '+E(titleFor(it)),'fb-link','wlesson:'+id):'';
         }).join('')}</div></details>`).join('')+'</section>';
  }

  const titleFor=it=>outline[it.id]?.[0]||it.title;
  function markWords(raw,words){
    // 只在纯文本上找位置，避免在已生成的 mark 标签内部再次替换。
    const spans=words.map(w=>[raw.indexOf(w),w]).filter(([i])=>i>=0).sort((a,b)=>a[0]-b[0]);
    let html='',pos=0;
    for(const [i,w] of spans){
      if(i<pos)continue;
      html+=E(raw.slice(pos,i))+'<mark>'+E(w)+'</mark>';
      pos=i+w.length;
    }
    return html+E(raw.slice(pos));
  }

  function materialBlock(it){
    const words=argumentsById[it.id].flatMap(([a,b])=>[a,b]);
    return `<details class="gz-fold gz-block-fold"><summary>材料原文<small>对照四处推断</small></summary>
      <article class="gz-paper gz-material">${it.material.map(p=>'<p>'+markWords(p,words)+'</p>').join('')}</article></details>`;
  }

  function fastPlan(it){
    const id=it.id;
    if(it.part==='lz'){
      return `<details class="gz-plan"><summary>整篇怎么写 · 圈词选四点</summary>
        <small>每组先看两个词。想得出具体理由再写，卡住就换一组。</small>
        <ol>${argumentsById[id].map(([a,b,why])=>{
          const positions=[...new Set([a,b].map(w=>it.material.findIndex(p=>p.includes(w))+1))].sort();
          return `<li><small>第 ${positions.join('、')} 段</small>
            <strong>${E(a)}　/　${E(b)}</strong><p>${E(why)}</p></li>`;
        }).join('')}</ol>
        <small>下笔时先交代作者从什么推到什么，再补上具体理由。收尾只说这个推断还缺依据。</small>
      </details>`;
    }
    const [a,b,relation,body,doubt,reply]=expansions[id];
    const [,,,claim,path]=outline[id];
    return `<details class="gz-plan"><summary>整篇怎么写 · 从立意到回应</summary>
      <small>抓住“${E(a)}”和“${E(b)}”</small>
      <p>${E(relation)}</p><strong>${E(claim)}</strong>
      <p class="gz-stencil">${E(path)}</p>
      <small>用一个场景写透理由</small><p>${E(body)}</p>
      <small>预想反方会问</small><p>${E(doubt)}</p>
      <small>沿用上文的场景回应</small><p>${E(reply)}</p>
    </details>`;
  }

  // 论效四句与 argumentsById 中的四处推断一一对应。只在真题中提供。
  const starts={
    lz2026g:['一些年轻人偏爱租用，未必意味着所有人的消费观念都已改变。','即使租用方便了体验新品，也难说非租不可。','能够使用奢侈品，未必意味着拥有它。','即使减少了浪费，社会财富也未必会快速增长。'],
    lz2026j:['部分受助者回报了社会，不能据此断定所有人都会如此。','目前七成公园免费，不能证明其余公园也将免费。','博物馆和图书馆的免费做法未必适用于体育场馆。','企业没有提供免费服务，也可能在竞争中生存。'],
    lz2025g:['鱼的反应难以说明人的主观立场会严重妨碍沟通。','原文将前见等同于偏见，尚缺依据。','思维方式不同，双方也可能得出相同的结论。','读者的个人喜好不足以表明他们如何评判作品的高下。'],
    lz2025j:['拥有网络设备，未必就能共享各类教育资源。','能听到名师讲课，偏远地区的师资问题也可能依然存在。','观看教学演示未必意味着准确掌握了知识。','预先设计的问答能否实现课堂互动的效果，仍值得商榷。'],
    lz2024g:['从小学开始培养人才所需的时间，未必适用于单位培训。','部分人才跳槽不能说明培养单位毫无所得。','商鞅变法的成效也不能全部归功于人才引进。','单位引进人才未必增加全国的人才总量。'],
    lz2024j:['离异后没有复合，未必是受到这句俗语的影响。','熟悉原单位的情况，也未必更容易成功。','不愿回原单位工作，可能另有考虑。','回国工作与重回原有岗位有所不同。'],
    lz2023g:['老年人享有劳动权，未必意味着他们都应继续工作。','人均预期寿命延长，不能证明每位老人都能胜任工作。','老年人退出劳动力市场后，社会也可能不缺人手。','即便工作能使生活规律，它对健康的整体影响仍不确定。'],
    lz2023j:['即使家长降低期望，学生的负担也未必马上减轻。','起步领先不能保证最终胜利，却可能影响胜算。','实施素质教育也可能带来新的学习负担。','管理规定更加严格，未必就能实现减负。'],
    lz2022g:['即使不借助大众媒体，一种德行也可能在社会中广泛流传。','奉献者不事张扬，其事迹仍有传播的可能。','事迹广为人知，奉献者本人也可能依旧默默无闻。','事后获得回报，未必意味着当初有所图。'],
    lz2022j:['大城市的数字阅读情况未必能代表全国。','数字阅读率持续上升，不能说明它即将占据主导。','购买方便只能说明数字阅读在某一方面占优。','即使电子读物增多，纸质读物仍可能有稳定的需求。'],
    lz2021g:['表象没有揭示全部真相，不能说明所见的表象就不真实。','看见旭日东升与判断太阳绕地球转属于两个环节。','有形结构的效用大小，难以说明观察结果的真假。','即使彼此讲究礼节，双方的感情也可能很深。'],
    lz2021j:['能够战胜邪恶，未必能够将其彻底消灭。','许多诈骗犯落网，无法证明其余人都无处藏身。','即使终将落网，也可能有人铤而走险。','识别出文中所列的几种话术，尚不足以防范所有骗局。']
  };
  // 论说的立场、顾虑沿用题内素材，这里补承接材料、展开理由、回应和收束。
  const bridges={
    ls2026g:['场边观众能看清球员错过的空当，可见身处现场也有观察的局限。','一线人员越要专心处理眼前的事，就越需要有人提供全局信息。','共享信息并不要求事事请示。','让看得全的人及时提醒，让离问题最近的人及时行动，决策才更可靠。'],
    ls2026j:['陀螺在旋转中保持轴向相对稳定，做事也要分清变与不变。','有了稳定的目标，不同尝试的效果才有可比较的尺度。','目标能否继续沿用，应由实际需求来检验。','守住仍有价值的方向，及时修正具体做法，行动才能有序而灵活。'],
    ls2025g:['渴望他人认可，常使我们主动接受周围的评价标准。','共同标准方便协作，然而把个人偏好也定为标准，就会压缩探索空间。','关键在于区分协作所需的规范和可以商量的偏好。','既对共同任务负责，又敢于提出不同意见，认可才有助于成长。'],
    ls2025j:['猫和鱼各有难以越过的禁区，人却常常需要主动约束自己。','发展的愿望能激发干劲，也容易让人低估失败的代价。','控制一次投入的规模，恰好能给下一次尝试留下余地。','把风险限制在能够承受的范围内，追求才有持续的可能。'],
    ls2024g:['同一个问题可以有多种答案，这提醒我们留意习惯之外的可能。','换个角度提问，才有机会发现原先被忽略的解决办法。','想方案和选方案可以分开限时完成。','敢于多想，再用事实检验，新想法才能解决真问题。'],
    ls2024j:['袁隆平一生深耕杂交水稻研究，启发我们思考专注的意义。','许多规律只有在反复观察和比较中才会显现。','长期坚持一个方向，恰恰能积累修正旧方法的证据。','把时间用在持续追问同一问题上，专注才会带来新的发现。'],
    ls2023g:['指挥要让不同声部合成一首乐曲，团队负责人也面临相似的任务。','各人都完成本职工作，团队仍可能在交接处出错。','协调的重点在共同交付的要求和时间。','分工尊重专长，协作把握节奏，团队才有合力。'],
    ls2023j:['春运牵涉多个环节，只靠一个部门往往难以保障全程顺畅。','旅客的上一段行程，决定了下一段的接驳需求。','把临时协商的事项提前约定，就能减少等待。','信息传得到，责任接得住，跨部门合作才能真正方便旅客。'],
    ls2022g:['鸟类在演化中有增有减，才形成了适于飞行的身体结构。','企业优化结构，既要强化影响成效的关键环节，也要减少重复劳动。','该减的是重复付出的成本，必要的保障仍要保留。','以整体成效衡量每一项增减，企业才能在发展中不断优化自身结构。'],
    ls2022j:['同样享有免费乘车资格，老人从中获得的便利却可能不同。','统一的福利形式容易遗漏需求不同的人。','要照顾不同出行频率的老人，可以保留选择的余地。','让老年人按实际需要获得帮助，才是福利政策应有的成效。'],
    ls2021g:['发展实业离不开人才，人才的培养又离不开道德教育和科学教育。','产品出现异常时，愿不愿正视问题和能不能解决问题同样重要。','可以把技术判断和责任选择放在同一项任务中训练。','以责任引导专业能力的运用，以科学方法兑现责任，实业发展才有坚实基础。'],
    ls2021j:['食蚁兽及时停止捕食，蚁群才有机会恢复。','眼下取用得越多，留给资源恢复的条件就可能越少。','合理的取用量取决于资源的恢复能力。','根据恢复速度调整当下用量，才能兼顾眼前所需与长久供给。']
  };
  function writingSteps(id){
    if(starts[id]){
      return starts[id].map((line,i)=>[['首先','其次','再次','最后'][i]+'，'+line,argumentsById[id][i][2]]);
    }
    if(!bridges[id])return [];
    const [intro,reason,reply,close]=bridges[id];
    const [,,,example,doubt,action]=expansions[id];
    return [[intro+outline[id][3],'从材料落到主张，题目可直接用主张。'],[reason,example],['有人可能会问，'+doubt,'把顾虑说具体，下一段只解决这个问题。'],[reply,action],[close,'收回到开头的主张，别再另举一例。']];
  }
  function startPanel(id){
    const rows=writingSteps(id);
    if(!rows.length)return '';
    const lz=!!starts[id];
    const labels=lz?['第一点','第二点','第三点','第四点']:['开头','正面理由','反方顾虑','回应','结尾'];
    return `<small>${lz?'先承认前提，再补一个结论落空的例子。':'先亮立场，写出好处，再替反方发问并回应。'}</small>
      <div class="fb-actions">${labels.map((name,i)=>`<button type="button" class="fb-link" data-gz-start="${i}">＋${name}</button>`).join('')}</div>
      <small>点段名追加起句，保留已有草稿</small><div id="gzContinue" aria-live="polite" hidden><small>接着写</small><p class="gz-stencil"></p></div>`;
  }

  function practiceHtml(it,c){
    const id=it.id, drill=critique[id], draft=c.drafts?.[id]||{};
    const [method,,sentence]=patterns[it.part].find(row=>row[3].split(' ').includes(id));
    let prompt='',sample='',label='',hint='';
    if(drill){
      const [para,start,end,words,,options,,model]=drill;
      const raw=it.material[para];
      const excerpt=(id==='lz2023g'?it.material[0]:'')+raw.slice(start?raw.indexOf(start):0,end?raw.indexOf(end):undefined);
      const text=markWords(excerpt,words.split('|'));
      prompt=`<small>材料节选　/　找出推理跳过的一步</small><p>${text}</p>
        ${fastPlan(it)}
        <details ${Number.isInteger(draft.pick)?'open':''}><summary>练选点 · 哪一项最能质疑？</summary><div id="gzChoices">
        ${options.map((o,i)=>`<button type="button" class="fb-option" data-gz="${i}" aria-pressed="false">${E(o)}</button>`).join('')}</div>
        <div id="gzFeedback" role="status"></div></details>`;
      label='保留材料中的事实，写一句反驳';
      hint='即使……也可能……因此还不能断定……';
      sample=E(model);
    }else{
      const [,question,clue]=outline[id];
      prompt=`<small>材料原文　/　先读材料再拟提纲</small><p>${markWords(it.material[0],expansions[id].slice(0,2))}</p>
        <h2>${E(question)}</h2><p class="gz-clue">${E(clue)}</p>${fastPlan(it)}`;
      label='写一句中心论点，再列三个段落要点';
      hint='我主张……\n为什么？\n如何做？\n什么情况下要调整？';
      sample=E(it.essay.paras[0]);
    }
    const panel=startPanel(id);
    if(panel){
      label=drill?'论效草稿 · 四点各写一段':'论说草稿 · 五段围绕一个主张';
      hint=writingSteps(id)[0][0];
    }
    return `<section class="fb-sheet fb-practice gz-practice fb-twin"><div>${prompt}</div>
      <div id="gzTry">
        <details><summary>下笔句式 · ${E(method)}</summary><p class="gz-stencil">${E(sentence)}</p>
          ${btn(c,'查看其他句式与整篇结构','fb-link','wmethod:'+it.part)}</details>
        ${panel}<label for="gzLine">${label}</label>
        <textarea id="gzLine" rows="${panel?8:drill?3:6}" placeholder="${E(hint)}">${E(draft.line)}</textarea>
        <small id="gzCount"></small>
        ${panel?'<small>据张乃心课程目录《重点总结》（AI 生成）整理，例句为站内改写。</small>':''}
        <details><summary>${drill?'对照示范 · 一段反驳':'范文开头 · 对照材料与立意'}</summary><p>${sample}</p>
          <small>${drill?'自查　有没有指出原文哪一步缺少依据？反例是否仍然符合原文的前提？':'自查　论点回应了哪句材料？三个要点各自推进了哪一步？其他立意也可以成立。'}</small>
        </details>
      </div></section>`;
  }

  function bind(root,id,drafts,save){
    const box=root.querySelector('.gz-practice');
    if(!box)return;
    const line=box.querySelector('#gzLine'),draft=drafts[id]||(drafts[id]={});
    const count=()=>{box.querySelector('#gzCount').textContent=line.value.replace(/\s/g,'').length+' 字 · 自动保存在本机';};
    count();
    line.oninput=()=>{draft.line=line.value;count();save();};
    const steps=writingSteps(id);
    const guide=box.querySelector('#gzContinue');
    box.querySelectorAll('[data-gz-start]').forEach(b=>{
      b.onclick=()=>{
        const [lead,idea]=steps[Number(b.dataset.gzStart)];
        guide.hidden=false;
        guide.querySelector('p').textContent=idea;
        // 再点同一段回到对应位置，不能因重复点击把草稿刷满。
        const at=line.value.indexOf(lead);
        line.focus();
        if(at<0){
          const end=line.value.length;
          const prefix=end&&!line.value.endsWith('\n')?'\n':'';
          line.setRangeText(prefix+lead,end,end,'end');
          line.oninput();
        }else{
          const end=line.value.indexOf('\n',at);
          const caret=end<0?line.value.length:end;
          line.setSelectionRange(caret,caret);
        }
      };
    });
    const drill=critique[id];
    if(!drill)return;
    const choices=box.querySelectorAll('[data-gz]');
    function pick(i){
      const hit=i===drill[4];
      choices.forEach((b,n)=>{
        b.setAttribute('aria-pressed',String(i===n));
        b.classList.toggle('correct',i===n&&hit);
        b.classList.toggle('wrong',i===n&&!hit);
      });
      box.querySelector('#gzFeedback').textContent=hit?'抓到了。试着用自己的话说明这条质疑为什么成立。':drill[6];
    }
    choices.forEach((b,i)=>{b.onclick=()=>{draft.pick=i;pick(i);save();};});
    if(Number.isInteger(draft.pick))pick(draft.pick);
  }

  function lessonHtml(id,ctx){
    const c=ctx||{},items=arr(window.WR?.items),it=items.find(x=>x.id===id);
    if(!it)return backBar(c,'写作')+'<p class="fb-note">未找到这篇真题。</p>';
    const lz=it.part==='lz',meta=sourceLabel(it);
    const related=patterns[it.part].find(row=>row[3].split(' ').includes(id))[3].split(' ').filter(k=>k!==id);
    const preferred=lz?critique[id][8]:outline[id][5];
    const candidates=[...new Set([...related,preferred])];
    const nextId=candidates.find(k=>!c.drafts?.[k]?.line?.trim())||candidates[0];
    const next=items.find(x=>x.id===nextId);
    return backBar(c,meta)+'<h1>'+E(titleFor(it))+'</h1>'+practiceHtml(it,c)+
      (lz?materialBlock(it)+lzPoints(it):
        proseSection('审题立意',it.shenti)+proseSection('结构思路',it.silu))+
      essayBlock(it.essay)+
      '<div class="fb-actions gz-follow">'+
      (next?btn(c,(related.includes(nextId)?'同一招再练 · ':'换题再练 · ')+E(titleFor(next))+' →','fb-go','wlesson:'+next.id):'')+
      btn(c,'写作目录','fb-link','directory')+'</div>';
  }

  function ironBlock(text, tag) {
    const s = txt(text);
    if (!s) return '';
    return '<div class="gz-iron"><span class="gz-iron-tag">' + E(tag || '铁律') +
      '</span><p>' + E(s) + '</p></div>';
  }

  function connectorsBlock(conn) {
    if (!conn || typeof conn !== 'object') return '';
    const full = arr(conn.full), concl = arr(conn.concl);
    if (!full.length && !concl.length) return '';
    const chips = list => list.map(x => '<span class="gz-conn-chip">' + E(x) + '</span>').join('');
    return '<details class="gz-fold"><summary>推理连词速查</summary><div class="gz-conn">' +
      (full.length ? '<h4>完整句式（' + full.length + '）</h4><div class="gz-conn-chips">' + chips(full) + '</div>' : '') +
      (concl.length ? '<h4>结论连词（' + concl.length + '）</h4><div class="gz-conn-chips">' + chips(concl) + '</div>' : '') +
      '</div></details>';
  }

  function reasonsBlock(reasons) {
    if (!reasons || typeof reasons !== 'object') return '';
    const groups = arr(reasons.groups);
    if (!groups.length) return '';
    const body = groups.map(g => {
      const rows = arr(g && g.rows).map(r => {
        const a = arr(r);
        return '<tr><th scope="row">' + E(a[0]) + '</th><td>' + E(a[1]) + '</td></tr>';
      }).join('');
      if (!rows) return '';
      const label = txt(g && g.name) || '万能理由';
      return '<div class="gz-reason-group">' +
        '<h3>' + E(label) + '</h3>' +
        '<div class="gz-table-wrap" role="region" aria-label="' + E(label) + '" tabindex="0">' +
        '<table class="gz-table gz-reasons"><thead><tr><th>维度</th><th>常用角度 / 关键词</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div></div>';
    }).join('');
    if (!body) return '';
    const maskBtn = '<div class="gz-mask-bar">' +
      '<button type="button" class="gz-mask-btn fb-link" data-do="lesson" data-v="wmask">遮住答案自测</button>' +
      '</div>';
    const note = reasons.note ? '<p class="gz-lead gz-reason-note">' + E(reasons.note) + '</p>' : '';
    return section(txt(reasons.title) || '论证有效性分析 · 常用万能理由', '万能理由',
      maskBtn + note + body, 'gz-method-key');
  }

  function demosBlock(demos) {
    const list = arr(demos);
    if (!list.length) return '';
    const body = list.map(d => {
      const mat = arr(d.material);
      const paras = arr(d.paras);
      const title = txt(d.title) || '实战示范';
      const tag = d.tag ? '<span class="gz-demo-tag">' + E(d.tag) + '</span>' : '';
      const matBlock = mat.length
        ? '<details class="gz-subfold"><summary>示范材料</summary><div class="gz-material">' +
          mat.map(p => '<p>' + E(p) + '</p>').join('') + '</div></details>'
        : '';
      const essay = (d.essayTitle || paras.length)
        ? '<h3 class="gz-essay-title">' + E(d.essayTitle || '') + '</h3>' +
          '<div class="gz-essay-body">' + paras.map(p => '<p>' + E(p) + '</p>').join('') + '</div>'
        : '';
      return '<details class="gz-demo"><summary><span>' + E(title) + '</span>' + tag +
        '</summary><div class="gz-demo-body">' + matBlock + essay + '</div></details>';
    }).join('');
    return section('实战示范', list.length + ' 篇', '<div class="gz-demos">' + body + '</div>');
  }

  function lzMethod(M) {
    const parts = [];

    const steps = arr(M.steps);
    if (steps.length) {
      const cards = steps.map(s => '<article class="gz-step-card">' +
        '<div class="gz-step-top"><span class="gz-num">' + E(s.no) + '</span>' +
        '<span class="gz-time">' + E(s.time) + '</span></div>' +
        '<h3>' + E(s.title) + '</h3><p>' + E(s.desc) + '</p></article>').join('');
      parts.push(section('做题步骤', steps.length + ' 步',
        '<div class="gz-steps">' + cards + '</div>' + connectorsBlock(M.connectors)));
    }

    const types = arr(M.sevenTypes);
    if (types.length) {
      const cards = types.map(t => '<article class="gz-type">' +
        '<div class="gz-type-head"><span class="gz-badge">' + E(t.code) + '</span>' +
        '<h3>' + E(t.name) + '</h3><span class="gz-tag">' + E(t.lesion) + '</span></div>' +
        '<p class="gz-type-cue">' + E(t.cue) + '</p>' +
        '<p class="gz-type-how"><b>拆法</b>' + E(t.how) + '</p>' +
        '<p class="gz-type-ex"><b>例</b>' + E(t.ex) + '</p></article>').join('');
      parts.push(section('七类漏洞', types.length + ' 类', '<div class="gz-grid gz-types">' + cards + '</div>'));
    }

    const treasures = arr(M.fourTreasures);
    if (treasures.length) {
      const cards = treasures.map(t => '<article class="gz-treasure">' +
        '<div class="gz-treasure-head"><span class="gz-num">' + E(t.no) + '</span>' +
        '<h3>' + E(t.name) + '</h3><span class="gz-tag">' + E(t.tag) + '</span></div>' +
        '<p class="gz-treasure-cue">' + E(t.cue) + '</p>' +
        '<p>' + E(t.desc) + '</p>' +
        '<p class="gz-type-ex"><b>例</b>' + E(t.ex) + '</p></article>').join('');
      parts.push(section('反驳四宝', treasures.length + ' 招',
        '<div class="gz-grid gz-treasures">' + cards + '</div>'));
    }

    if (M.structure && typeof M.structure === 'object') {
      const st = M.structure;
      const rows = arr(st.rows).map(r => {
        const a = arr(r);
        return '<tr><th scope="row">' + E(a[0]) + '</th><td>' + E(a[1]) + '</td><td>' + E(a[2]) + '</td></tr>';
      }).join('');
      const table = rows ? '<div class="gz-table-wrap" role="region" aria-label="论证有效性分析结构模板" tabindex="0">' +
        '<table class="gz-table gz-struct-table"><thead><tr><th>部分</th><th>篇幅</th><th>模板</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>' : '';
      const tips = arr(st.tips).length
        ? '<ul class="gz-tips">' + arr(st.tips).map(t => '<li>' + E(t) + '</li>').join('') + '</ul>'
        : '';
      const lead = st.principle ? '<p class="gz-lead gz-section-lead">' + E(st.principle) + '</p>' : '';
      if (lead || table || tips) parts.push(section('结构模板', '4+4 原则', lead + table + tips));
    }

    if (M.comboRule && typeof M.comboRule === 'object') {
      const cr = M.comboRule;
      const pts = arr(cr.points).length
        ? '<ol class="gz-ol">' + arr(cr.points).map(x => '<li>' + E(x) + '</li>').join('') + '</ol>'
        : '';
      const when = cr.when ? '<p>' + E(cr.when) + '</p>' : '';
      if (when || pts) parts.push(section('组合反驳', '', '<div class="gz-callout">' + when + pts + '</div>'));
    }

    if (M.ironRule) {
      parts.push('<section class="gz-section">' + ironBlock('拿不准错误名称时，直接写出原文从哪一句推到哪一句，再用具体情形说明推断为何不稳。','自查') + '</section>');
    }

    parts.push(demosBlock(M.demos));
    parts.push(reasonsBlock(window.FieldWriting && window.FieldWriting.reasons));
    return parts.join('');
  }

  function lsMethod(M) {
    const parts = [];

    const shentiSteps = arr(M.shentiSteps);
    if (shentiSteps.length) {
      const cards = shentiSteps.map(s => '<article class="gz-step-card">' +
        '<h3>' + E(s.step) + '</h3><p>' + E(s.desc) + '</p></article>').join('');
      parts.push(section('审题三步', shentiSteps.length + ' 步', '<div class="gz-steps">' + cards + '</div>'));
    }

    if (M.originRule && typeof M.originRule === 'object') {
      const o = M.originRule;
      const wrong = arr(o.wrongList);
      const wrongHtml = wrong.length
        ? '<div class="gz-wrong"><h3>跑题黑名单</h3><div class="gz-chips">' +
          wrong.map(x => '<span class="gz-chip gz-chip-bad">' + E(x) + '</span>').join('') +
          '</div></div>'
        : '';
      const bestHtml = o.bestThesis
        ? '<div class="gz-best"><h3>最稳妥立意</h3><p>' + E(o.bestThesis) + '</p></div>'
        : '';
      const rule = o.rule ? ironBlock(o.rule, '铁律') : '';
      const demoTitle = o.demoTitle ? '<p class="gz-subnote">' + E(o.demoTitle) + '</p>' : '';
      const origin = (wrongHtml || bestHtml) ? '<div class="gz-origin">' + wrongHtml + bestHtml + '</div>' : '';
      const body = rule + demoTitle + origin;
      if (body) parts.push(section('审题铁律', wrong.length ? wrong.length + ' 个反例' : '', body));
    }

    const mtypes = arr(M.materialTypes);
    if (mtypes.length) {
      const cards = mtypes.map(t => '<article class="gz-type">' +
        '<div class="gz-type-head"><h3>' + E(t.name) + '</h3></div>' +
        '<p>' + E(t.rule) + '</p>' +
        (t.ex ? '<p class="gz-type-ex"><b>例</b>' + E(t.ex) + '</p>' : '') +
        '</article>').join('');
      parts.push(section('材料类型', mtypes.length + ' 类', '<div class="gz-grid gz-mtypes">' + cards + '</div>'));
    }

    const structs = arr(M.fourStructs);
    if (structs.length) {
      const cards = structs.map(s => '<article class="gz-struct">' +
        '<div class="gz-type-head"><h3>' + E(s.name) + '</h3>' +
        (s.fit ? '<span class="gz-tag">' + E(s.fit) + '</span>' : '') + '</div>' +
        '<ol class="gz-flow">' +
        [s.p1, s.p2, s.p3].filter(Boolean).map(x => '<li>' + E(x) + '</li>').join('') +
        '</ol>' +
        (s.note ? '<p class="gz-struct-note">' + E(s.note) + '</p>' : '') +
        '</article>').join('');
      parts.push(section('四种结构', structs.length + ' 种',
        '<div class="gz-grid gz-structs">' + cards + '</div>'));
    }

    if (M.paraRule && typeof M.paraRule === 'object') {
      const pr = M.paraRule;
      const rows = arr(pr.rows).map(r => {
        const a = arr(r);
        return '<tr><th scope="row">' + E(a[0]) + '</th><td>' + E(a[1]) + '</td><td>' + E(a[2]) + '</td></tr>';
      }).join('');
      const table = rows ? '<div class="gz-table-wrap" role="region" aria-label="论说文段落模板" tabindex="0">' +
        '<table class="gz-table gz-struct-table"><thead><tr><th>部分</th><th>篇幅</th><th>写法</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>' : '';
      const lead = pr.principle ? '<p class="gz-lead gz-section-lead">' + E(pr.principle) + '</p>' : '';
      if (lead || table) parts.push(section('段落模板', '4+4 原则', lead + table));
    }

    const moves = arr(M.fourMoves);
    if (moves.length) {
      const cards = moves.map(m => {
        const neg = m.polarity === 'neg';
        return '<article class="gz-move ' + (neg ? 'is-neg' : 'is-pos') + '">' +
          '<div class="gz-type-head"><span class="gz-badge">' + (neg ? '反' : '正') + '</span>' +
          '<h3>' + E(m.label) + '</h3></div>' +
          (m.formula ? '<p class="gz-formula">' + E(m.formula) + '</p>' : '') +
          (m.desc ? '<p>' + E(m.desc) + '</p>' : '') +
          (m.sample ? '<p class="gz-sample">' + E(m.sample) + '</p>' : '') +
          '</article>';
      }).join('');
      parts.push(section('论证四招', moves.length + ' 招', '<div class="gz-grid gz-moves">' + cards + '</div>'));
    }

    parts.push(demosBlock(M.demos));
    return parts.join('');
  }

  function methodHtml(part, ctx) {
    const c = ctx || {};
    const p = part === 'ls' ? 'ls' : 'lz';
    const pn = PART_NAME[p];
    const M = (window.WR_METHOD && window.WR_METHOD[p]) || {};
    const head = backBar(c, pn + ' · 方法');
    if (!M || !Object.keys(M).length) {
      return head + '<p class="fb-note">方法数据尚未载入，请稍后再试。</p>';
    }
    const summary = '<p class="gz-lead">' + (p==='lz'
      ?'先找连词，再圈范围、主体和语气的变化。每处试写一个具体理由，留下最有把握的四处。'
      :'先问谁要做什么，再问这样做如何产生结果。试着提出一条反对意见，用具体做法回应。')+'</p>';
    const hero = '<header class="gz-hero gz-method-hero">' +
      '<p class="gz-kicker">方法 · ' + E(pn) + '</p>' +
      '<h1>' + (p === 'lz' ? '论证有效性分析 · 方法' : '论说文 · 方法') + '</h1>' +
      summary + '</header>';
    return head + '<div class="fb-twin"><div>'+hero+patternIndex(p,c)+'</div><div>'+(p==='lz'?lzMethod(M):lsMethod(M))+'</div></div>';
  }

  return { homeHtml, lessonHtml, methodHtml, bind };
})();
