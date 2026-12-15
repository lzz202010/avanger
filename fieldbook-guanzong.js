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

  function featureCard(ctx, source, title, cue, actions) {
    if (ctx && typeof ctx.feature === 'function') {
      return ctx.feature(source, title, cue, actions);
    }
    return '<section class="fb-feature"><small>' + E(source) + '</small><h1>' + E(title) +
      '</h1><p>' + E(cue) + '</p><div class="fb-actions">' + actions + '</div></section>';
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
    const lz=part==='lz';
    const feature=featureCard(c,sourceLabel(next),titleFor(next),
      lz?'盯住“由此可见”前后两句。先保留前提，试着让结论不成立，再把反例写成一段。':
         '先用材料里的词写一句判断。再追问为什么成立、怎样做到、什么情况下需要调整。',
      btn(c,'练这一篇 →','fb-go','wlesson:'+next.id)+
      btn(c,lz?'反驳模板':'立意与结构','fb-alt','wmethod:'+part)+
      (lz?btn(c,'漏洞速测','fb-link','wquiz:lz'):''));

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
    return kinds+feature+block('管综真题 · 2021–2026',gItems)+block('经综真题 · 2021–2026',jItems)+block('模拟练习',mItems);
  }

  function materialBlock(it) {
    const mat = arr(it.material);
    if (!mat.length) return '';
    return '<details class="gz-fold gz-block-fold"><summary>材料原文<small>' + mat.length + ' 段 · 点开读题</small></summary>' +
      '<article class="gz-paper gz-material">' +
      mat.map(p => '<p>' + E(p) + '</p>').join('') +
      '</article></details>';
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
      '即使一些年轻人愿意租用相机，其他群体仍可能偏好购买。仅凭这部分年轻人的选择，难以断定所有人的消费观念都已转变。','lz2022j'],
    lz2026j:[1,'有些获得','','有些|都会',0,
      ['有能力回报的人未必代表所有受助者','免费的项目也可能有运营成本','贡献不一定体现为财富增长'],
      '先看“有些”和“都”。即使承认这部分人做出了贡献，剩下的人呢？',
      '有些人受助后有能力工作，但也有人因病暂时无法工作。前者的表现不足以证明每一位受助者都会作出贡献。','lz2026g'],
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
    lz2023g:[1,'','','劳动的权利和义务|权利',1,
      ['一些老年人仍有劳动能力','可以继续工作与应该继续工作有差别','退休人员也可以参加志愿活动'],
      '先承认老年人有这项权利。由此能要求每个人都去行使吗？',
      '即使老年人有继续工作的权利，也可以依自身健康状况和意愿选择休息。仅凭享有权利，难以推出普遍的行动要求。','lz2021j'],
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
      ['懂得满足的人仍可能积极进取','现代社会也有竞争压力','生活成本因地区而不同'],
      '先问古人提倡的态度和作者推荐的行为能否分开出现。',
      '一个人可以满足于现有收入，同时主动学习新技术。知足并不必然意味着放弃努力，因而不能直接借古人的主张证明躺平合理。','lz2025g'],
    lzm3:[0,'全球化中','无论是','危机|击垮',2,
      ['部分企业也从国际贸易中获益','发达国家也会发生金融危机','高额外债和监管缺失也可能放大冲击'],
      '只分析经济为何迅速崩溃。面对相同冲击，哪些内部条件能让结果不同？',
      '外部危机出现时，短期外债过高或监管失灵也可能诱发经济动荡。未排除这些影响，便难以将经济崩溃完全归因于全球化。','lz2024j']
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
  function practiceHtml(it,c){
    const id=it.id, drill=critique[id], draft=c.drafts?.[id]||{};
    const [method,,sentence]=patterns[it.part].find(row=>row[3].split(' ').includes(id));
    let prompt='',sample='',label='',hint='';
    if(drill){
      const [para,start,end,words,,options,,model]=drill;
      const raw=it.material[para];
      let text=E(raw.slice(start?raw.indexOf(start):0,end?raw.indexOf(end):undefined));
      for(const w of words.split('|'))text=text.replace(w,'<mark>'+E(w)+'</mark>');
      if(id==='lz2023g')text=E(it.material[0])+text;
      prompt=`<small>材料节选　/　找出推理跳过的一步</small><p>${text}</p>
        <h2>哪一点最能质疑这个推断？</h2><div id="gzChoices">
        ${options.map((o,i)=>`<button type="button" class="fb-option" data-gz="${i}" aria-pressed="false">${E(o)}</button>`).join('')}</div>
        <div id="gzFeedback" role="status"></div>`;
      label='保留材料中的事实，写一句反驳';
      hint='即使……也可能……因此还不能断定……';
      sample=E(model);
    }else{
      const [,question,clue,claim,path]=outline[id];
      prompt=`<small>材料原文　/　先读材料再拟提纲</small><p>${E(it.material[0])}</p>
        <h2>${E(question)}</h2><details><summary>卡住时看提示</summary><p>${E(clue)}</p></details>`;
      label='写一句中心论点，再列三个段落要点';
      hint='我主张……\n为什么？\n如何做？\n什么情况下要调整？';
      sample='<b>'+E(claim)+'</b><br>'+E(path)+
        '</p><small>范文开头 · 对照从材料到论点的过渡</small><p>'+E(it.essay.paras[0]);
    }
    return `<section class="fb-sheet fb-practice gz-practice">${prompt}
      <div id="gzTry" ${drill?'hidden':''}>
        <details><summary>下笔句式 · ${E(method)}</summary><p class="gz-stencil">${E(sentence)}</p>
          ${btn(c,'查看其他句式与整篇结构','fb-link','wmethod:'+it.part)}</details>
        <label for="gzLine">${label}</label>
        <textarea id="gzLine" rows="${drill?3:6}" placeholder="${E(hint)}">${E(draft.line)}</textarea>
        <small id="gzCount"></small>
        <details><summary>对照示范</summary><p>${sample}</p>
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
      box.querySelector('#gzTry').hidden=!hit&&!draft.line;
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
    const nextId=[preferred,...related].find(k=>!c.drafts?.[k]?.line?.trim())||preferred;
    const next=items.find(x=>x.id===nextId);
    return backBar(c,meta)+'<h1>'+E(titleFor(it))+'</h1>'+practiceHtml(it,c)+
      (lz?materialBlock(it)+lzPoints(it):
        proseSection('审题立意',it.shenti)+proseSection('结构思路',it.silu))+
      essayBlock(it.essay)+
      '<div class="fb-actions gz-follow">'+
      (next?btn(c,'换题再练 · '+E(titleFor(next))+' →','fb-go','wlesson:'+next.id):'')+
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
      parts.push('<section class="gz-section">' + ironBlock(M.ironRule, '铁律') + '</section>');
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
    const summary = M.summary ? '<p class="gz-lead">' + E(M.summary) + '</p>' : '';
    const hero = '<header class="gz-hero gz-method-hero">' +
      '<p class="gz-kicker">方法 · ' + E(pn) + '</p>' +
      '<h1>' + (p === 'lz' ? '论证有效性分析 · 方法' : '论说文 · 方法') + '</h1>' +
      summary + '</header>';
    return head + hero + patternIndex(p,c) + (p === 'lz' ? lzMethod(M) : lsMethod(M));
  }

  return { homeHtml, lessonHtml, methodHtml, bind };
})();
