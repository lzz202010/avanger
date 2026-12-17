// Run from the repository root with node scripts/check-fieldbook-lessons.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const YEARS = Array.from({length: 16}, (_, i) => 2010 + i);
const readingIds = year => [1, 2, 3, 4].map(n => `${year}-r${n}`);
const questionRange = unitId => {
  const r = Number(unitId.split('-r')[1]);
  return Array.from({length: 5}, (_, i) => 21 + (r - 1) * 5 + i);
};
const nonEmpty = v => typeof v === 'string' && v.trim().length > 0;

// 1. 英语二：16 年 × 4 篇阅读
const e2 = vm.createContext({window: {}});
for (const year of YEARS) {
  const file = `e2/d/${year}.js`;
  vm.runInContext(fs.readFileSync(file, 'utf8'), e2, {filename: file});
}
const E2DATA = e2.window.E2DATA;
assert(E2DATA && typeof E2DATA === 'object', 'window.E2DATA missing');

let texts = 0;
let questions = 0;
for (const year of YEARS) {
  const data = E2DATA[year];
  assert(data, `missing E2DATA[${year}]`);
  const units = data.units || [];
  const reading = units.filter(u => readingIds(year).includes(u.id));
  assert.equal(reading.length, 4, `${year}: expected 4 reading units`);
  for (const id of readingIds(year)) {
    const unit = reading.find(u => u.id === id);
    assert(unit, `${id}: missing`);
    texts += 1;
    const passage = unit.passage;
    assert(Array.isArray(passage), `${id}: passage must be array`);
    assert(passage.length >= 4 && passage.length <= 10, `${id}: passage length ${passage.length}`);
    for (const p of passage) assert(nonEmpty(p), `${id}: empty passage paragraph`);
    const qs = unit.qs;
    assert(Array.isArray(qs) && qs.length === 5, `${id}: expected 5 questions`);
    const expectedNs = questionRange(id);
    assert.equal(qs.map(q => q.n).join(','), expectedNs.join(','), `${id}: question numbers`);
    for (const q of qs) {
      const tag = `${id} q${q.n}`;
      questions += 1;
      assert(nonEmpty(q.stem), `${tag}: empty stem`);
      assert(Array.isArray(q.opts) && q.opts.length === 4, `${tag}: opts must have 4 items`);
      q.opts.forEach((opt, i) => {
        assert(nonEmpty(opt), `${tag}: empty opt`);
        assert.equal(opt.trim()[0], 'ABCD'[i], `${tag}: opt ${i} must start with ${'ABCD'[i]}`);
      });
      const note = q.note;
      assert(note && typeof note === 'object', `${tag}: missing note`);
      assert(typeof note.a === 'string' && /^[A-D]$/.test(note.a), `${tag}: note.a invalid`);
      assert(nonEmpty(note.key), `${tag}: note.key empty`);
      assert(note.w && typeof note.w === 'object' && !Array.isArray(note.w), `${tag}: note.w must be object`);
      assert(typeof note.loc === 'string' && note.loc.trim(), `${tag}: note.loc empty`);
      const paras = [...note.loc.matchAll(/¶(\d+)/g)].map(m => Number(m[1]));
      if (paras.length) {
        for (const p of paras) {
          assert(p >= 1 && p <= passage.length, `${tag}: note.loc ¶${p} > passage ${passage.length}`);
        }
      } else {
        assert(note.loc.includes('全文'), `${tag}: note.loc without ¶ must allow 全文`);
      }
    }
  }
}
assert.equal(texts, 64, 'expected 64 reading texts');
assert.equal(questions, 320, 'expected 320 reading questions');

// 2. 2025 精讲
const engScope = vm.createContext({window: {}});
vm.runInContext(fs.readFileSync('fieldbook-english.js', 'utf8'), engScope, {filename: 'fieldbook-english.js'});
// 检查题干词、原文落点和课堂对照，避免跨年错贴或高亮落空。
vm.runInContext(fs.readFileSync('patches/e2-plus.js','utf8'),engScope);
const {FieldReading,FieldLocator,AV_E2_PLUS}=engScope.window;
let mapped=0, examples=0;
for(const year of YEARS){
  for(const id of readingIds(year)){
    const unit=FieldReading.restore(E2DATA[year].units.find(u=>u.id===id));
    for(const q of unit.qs){
      const key=year+'-'+q.n;
      const g=FieldLocator(year,q);
      assert(g?.title && g.method && g.cue && g.keys.length,key);
      assert(g.keys.every(k=>k && q.stem.includes(k)),key+' 题干词不匹配');
      const hits=g.example?g.example.parts.map(text=>({n:g.example.n,text})):
        FieldReading.evidence(year,unit,q,AV_E2_PLUS?.reading?.[year]?.[key]);
      assert(hits.length && hits.every(x=>x.text.trim() && unit.passage[x.n-1]?.includes(x.text)),key+' 原文依据不匹配');
      const walk=engScope.window.FieldWalk?.[key];
      assert.equal(!!walk,year>=2018,key+' 带读范围');
      if(walk){
        assert(walk.ask && walk.contrast && /^[ABCD]{2}$/.test(walk.drop) && new Set(walk.drop).size===2 && !walk.drop.includes(q.note.a),key+' 排除错误');
        assert(walk.core.every(w=>hits.some(h=>h.text.includes(w))),key+' 原文关键词');
        q.opts.forEach((opt,i)=>{
          assert(walk.words[i] && walk.choices[i].every(w=>opt.includes(w)),key+' 选项关键词');
          if('ABCD'[i]!==q.note.a)assert(walk.wrong?.['ABCD'[i]]||q.note.w?.['ABCD'[i]],key+' 错项反馈');
        });
      }
      if(g.lesson){
        assert(unit.passage.some(p=>p.includes(g.lesson[2])),key+' 课堂原句不匹配');
        assert(q.opts['ABCD'.indexOf(q.note.a)].includes(g.lesson[3]),key+' 选项不匹配');
      }
      mapped++;
      if(g.lesson||g.example)examples++;
    }
  }
}
assert.equal(mapped,320);
console.log('阅读定位',mapped,'题，课堂材料可核对',examples,'题');
const FieldEnglish = engScope.window.FieldEnglish;
assert(FieldEnglish && typeof FieldEnglish === 'object', 'window.FieldEnglish missing');
const englishKeys = Object.keys(FieldEnglish).map(Number).sort((a, b) => a - b);
const expected2025 = Array.from({length: 20}, (_, i) => 21 + i);
assert.deepEqual(englishKeys, expected2025, 'FieldEnglish must cover exactly 21..40');
const y2025 = E2DATA[2025];
for (const n of expected2025) {
  const entry = FieldEnglish[n];
  const tag = `FieldEnglish[${n}]`;
  assert(entry && typeof entry === 'object', `${tag}: missing`);
  for (const field of ['skill', 'quote', 'why', 'trap']) {
    assert(nonEmpty(entry[field]), `${tag}: ${field} empty`);
  }
  const unit = y2025.units.find(u => u.id === `2025-r${Math.floor((n - 21) / 5) + 1}`);
  assert(unit, `${tag}: matching 2025 unit missing`);
  assert(
    unit.passage.some(p => p.includes(entry.quote)),
    `${tag}: quote not found verbatim in 2025 reading passage`
  );
}

// 3. 管综写作：WR 真题 + WR_METHOD 方法 + 万能理由
const wrScope = vm.createContext({window: {}});
for (const f of ['writing-data.js', 'writing-method-data.js', 'fieldbook-writing.js', 'fieldbook-guanzong-samples.js', 'fieldbook-guanzong.js']) {
  vm.runInContext(fs.readFileSync(f, 'utf8'), wrScope, {filename: f});
}
const {WR, WR_METHOD, FieldWriting, FieldGuanzong} = wrScope.window;
assert(WR && Array.isArray(WR.items), 'window.WR.items missing');
assert(WR_METHOD && WR_METHOD.lz && WR_METHOD.ls, 'window.WR_METHOD missing');
assert(FieldWriting && FieldWriting.reasons && Array.isArray(FieldWriting.reasons.groups), 'FieldWriting.reasons missing');
assert(FieldWriting.reasons.groups.length > 0, 'FieldWriting.reasons.groups empty');
for (const g of FieldWriting.reasons.groups) {
  assert(nonEmpty(g.name), 'reasons group name empty');
  assert(Array.isArray(g.rows) && g.rows.length > 0, `reasons ${g.name}: rows empty`);
  for (const r of g.rows) assert(Array.isArray(r) && r.length === 2 && nonEmpty(r[0]) && nonEmpty(r[1]), `reasons ${g.name}: invalid row`);
}
assert(FieldGuanzong && ['homeHtml', 'lessonHtml', 'methodHtml'].every(k => typeof FieldGuanzong[k] === 'function'), 'FieldGuanzong API incomplete');
const wrById = new Map(WR.items.map(item => [item.id, item]));
assert.equal(wrById.size, WR.items.length, 'duplicate WR item ids');
for (const it of WR.items) {
  const tag = `WR.${it.id}`;
  assert(['lz', 'ls'].includes(it.part), `${tag}: invalid part`);
  assert(['管综', '经综', '模拟'].includes(it.kind), `${tag}: invalid kind`);
  assert(nonEmpty(it.title), `${tag}: empty title`);
  assert(Array.isArray(it.material) && it.material.length > 0, `${tag}: material empty`);
  for (const p of it.material) assert(nonEmpty(p), `${tag}: empty material paragraph`);
  assert(it.essay && nonEmpty(it.essay.title), `${tag}: essay.title empty`);
  assert(Array.isArray(it.essay.paras) && it.essay.paras.length > 0, `${tag}: essay.paras empty`);
  for (const p of it.essay.paras) assert(nonEmpty(p), `${tag}: empty essay paragraph`);
  if (it.part === 'lz') {
    assert(Array.isArray(it.chips) && it.chips.length > 0, `${tag}: chips empty`);
    assert(Array.isArray(it.points) && it.points.length > 0, `${tag}: points empty`);
    for (const pt of it.points) assert(Array.isArray(pt) && pt.length === 2 && typeof pt[0] === 'string' && nonEmpty(pt[1]), `${tag}: invalid point`);
  } else {
    assert(Array.isArray(it.shenti) && it.shenti.length > 0, `${tag}: shenti empty`);
    assert(Array.isArray(it.silu) && it.silu.length > 0, `${tag}: silu empty`);
  }
}
for (const part of ['lz', 'ls']) {
  const M = WR_METHOD[part];
  assert(nonEmpty(M.summary), `WR_METHOD.${part}.summary empty`);
  assert(Array.isArray(M.demos) && M.demos.length > 0, `WR_METHOD.${part}.demos empty`);
}
for (const [part, field] of [['lz', 'sevenTypes'], ['lz', 'fourTreasures'], ['ls', 'shentiSteps'], ['ls', 'materialTypes'], ['ls', 'fourStructs'], ['ls', 'fourMoves']]) {
  assert(Array.isArray(WR_METHOD[part][field]) && WR_METHOD[part][field].length > 0, `WR_METHOD.${part}.${field} empty`);
}
// 管综渲染模块冒烟测试
const gzCtx = {
  part: 'lz', read: {},
  button: (act, label, cls, value) => `<button data-do="${act}" data-v="${value}">${label}</button>`,
  feature: (source, title, cue, actions) => `<section>${title}${actions}</section>`
};
for (const html of [FieldGuanzong.homeHtml(gzCtx), FieldGuanzong.lessonHtml('lz2026g', gzCtx), FieldGuanzong.lessonHtml('ls2026g', gzCtx), FieldGuanzong.methodHtml('lz', gzCtx), FieldGuanzong.methodHtml('ls', gzCtx)]) {
  assert(nonEmpty(html) && !html.includes('undefined'), 'FieldGuanzong rendered empty/undefined');
}
assert(FieldGuanzong.methodHtml('lz', gzCtx).includes('经济周期'), '万能理由未出现在论证有效性分析方法页');

// 管综写作 2021–2026 十二篇逐句成文示例（奶龙写作带读）
const GZ_SAMPLES = wrScope.window.GZ_SAMPLES;
assert(GZ_SAMPLES && GZ_SAMPLES.items && GZ_SAMPLES.order, 'GZ_SAMPLES missing');
assert.equal(GZ_SAMPLES.order.lz.join(','), 'lz2026g,lz2025g,lz2024g,lz2023g,lz2022g,lz2021g', 'GZ_SAMPLES lz order');
assert.equal(GZ_SAMPLES.order.ls.join(','), 'ls2026g,ls2025g,ls2024g,ls2023g,ls2022g,ls2021g', 'GZ_SAMPLES ls order');
assert.equal(Object.keys(GZ_SAMPLES.items).length, 12, 'GZ_SAMPLES expected 12 items');
for (const part of ['lz', 'ls']) {
  for (const id of GZ_SAMPLES.order[part]) {
    const d = GZ_SAMPLES.items[id], item = wrById.get(id), tag = 'GZ_SAMPLES.' + id;
    assert(d && item, tag + ': item missing');
    assert(d.part === part && d.year === item.y, tag + ': part/year mismatch');
    assert(nonEmpty(d.title) && d.essay && nonEmpty(d.essay.title), tag + ': title empty');
    assert(Array.isArray(d.steps) && d.steps.length >= 4, tag + ': steps too few');
    for (const st of d.steps) {
      assert(nonEmpty(st.title) && Array.isArray(st.rows) && st.rows.length >= 2, tag + ': bad step');
      for (const [k, v] of st.rows) assert(nonEmpty(k) && nonEmpty(v), tag + ': empty step row');
      if (!st.title.startsWith('备用')) assert(st.rows.some(([k]) => /可以(直接)?写/.test(k)), tag + ': step missing write hint');
    }
    assert(Array.isArray(d.essay.paragraphs) && d.essay.paragraphs.length >= 5, tag + ': essay paragraphs too few');
    for (const p of d.essay.paragraphs) assert(nonEmpty(p), tag + ': empty essay paragraph');
    const chars = d.essay.paragraphs.join('').replace(/\s/g, '').length;
    const claimed = Number((d.words.match(/\d+/) || [])[0]);
    assert(claimed && Math.abs(chars - claimed) <= 6, tag + ': word count mismatch ' + chars + ' vs ' + claimed);
    assert(Array.isArray(d.checks) && d.checks.length >= 4, tag + ': checks too few');
    assert(Array.isArray(d.sourceRows) && d.sourceRows.length >= 1, tag + ': sourceRows empty');
    assert(d.read && (d.read.lead || (d.read.rows && d.read.rows.length) || (d.read.reasons && d.read.reasons.length)), tag + ': read empty');
    assert(!JSON.stringify(d).includes('题库材料.json'), tag + ': internal filename leaked');
  }
}
const gzDayCtx = (part, position) => ({ ...gzCtx, part, day: true, position, drafts: {}, read: {} });
const gzDayLz = FieldGuanzong.homeHtml(gzDayCtx('lz', 0));
assert(nonEmpty(gzDayLz) && !gzDayLz.includes('undefined'), 'gz day lz empty/undefined');
for (const s of ['以租代买未必让生活更美好', '题库材料', '读题', '一次只推进一个判断', '考场成文', '逐条检查', '来源说明与边界', '旧版示例', 'data-v="wlesson:lz2026g"', 'data-gz-page="1"', '1 / 6'])
  assert(gzDayLz.includes(s), 'gz day lz missing: ' + s);
assert.equal((gzDayLz.match(/class="gz-sp-step"/g) || []).length, GZ_SAMPLES.items.lz2026g.steps.length, 'gz day lz step cards');
assert((gzDayLz.match(/class="is-write"/g) || []).length >= 5, 'gz day lz write hints');
const gzDayLs = FieldGuanzong.homeHtml(gzDayCtx('ls', 0));
assert(gzDayLs.includes('评价之前，先走进他的赛场') && gzDayLs.includes('1 / 6') && gzDayLs.includes('论说文'), 'gz day ls first sample');
const gzDayLzLast = FieldGuanzong.homeHtml(gzDayCtx('lz', 5));
assert(gzDayLzLast.includes('眼见者未必实吗') && gzDayLzLast.includes('6 / 6') && gzDayLzLast.includes('回到第一组'), 'gz day lz last sample');
const gzDayLsLast = FieldGuanzong.homeHtml(gzDayCtx('ls', 5));
assert(gzDayLsLast.includes('一肩道义，一肩科学') && gzDayLsLast.includes('6 / 6'), 'gz day ls last sample');
const gzDayLegacy = FieldGuanzong.homeHtml(gzDayCtx('lz', 6));
assert(gzDayLegacy.includes('旧版示例') && gzDayLegacy.includes('新稿示例') && gzDayLegacy.includes('换题') && !gzDayLegacy.includes('undefined'), 'gz day legacy page');
const gzDayLegacyLs = FieldGuanzong.homeHtml(gzDayCtx('ls', 10));
assert(gzDayLegacyLs.includes('旧版示例') && gzDayLegacyLs.includes('回到新稿示例') && !gzDayLegacyLs.includes('undefined'), 'gz day ls legacy last page');
console.log('管综写作小样 12 篇：2021–2026 lz/ls 逐句推进、成文、检查与旧版入口正常');

// 4. 英语二写作：WR2 模板 / 句库 / 范文
const ewScope = vm.createContext({window: {}});
for (const f of ['e2/writing-data.js', 'fieldbook-english-writing.js']) {
  vm.runInContext(fs.readFileSync(f, 'utf8'), ewScope, {filename: f});
}
const {WR2, FieldEnglishWriting} = ewScope.window;
assert(WR2 && WR2.samples && WR2.core && WR2.small && WR2.big, 'WR2 missing');
assert.equal(WR2.core.length, 12, 'WR2.core expected 12');
assert.equal(WR2.small.length, 4, 'WR2.small expected 4');
assert.equal(WR2.big.length, 2, 'WR2.big expected 2');
const sampleKeys = Object.keys(WR2.samples);
assert(sampleKeys.length >= 40, `WR2.samples too few: ${sampleKeys.length}`);
for (const [k, s] of Object.entries(WR2.samples)) {
  assert(nonEmpty(s.title) && nonEmpty(s.en), `WR2.samples.${k}: title/en empty`);
}
assert(FieldEnglishWriting && ['homeHtml', 'sampleHtml', 'tplHtml', 'coreHtml'].every(k => typeof FieldEnglishWriting[k] === 'function'), 'FieldEnglishWriting API incomplete');
const ewCtx = {kind: 'small', seen: {}, button: gzCtx.button, feature: gzCtx.feature};
for (const html of [FieldEnglishWriting.homeHtml(ewCtx), FieldEnglishWriting.homeHtml({...ewCtx, kind: 'big'}), FieldEnglishWriting.sampleHtml('s-labor'), FieldEnglishWriting.tplHtml('x1'), FieldEnglishWriting.coreHtml()]) {
  assert(nonEmpty(html) && !html.includes('undefined'), 'FieldEnglishWriting rendered empty/undefined');
}

const years = [...new Set(WR.items.map(i => i.y))].sort((a, b) => a - b);
const lzCount = WR.items.filter(i => i.part === 'lz').length;
const lsCount = WR.items.filter(i => i.part === 'ls').length;

console.log(
  `english ${texts} texts / ${questions} questions / 2025 notes ${englishKeys.length}` +
  ` / guanzong WR ${WR.items.length} items (lz ${lzCount}, ls ${lsCount}; years ${years.join(',')}) + methods` +
  ` / english writing WR2 ${sampleKeys.length} samples + ${WR2.core.length + WR2.small.length + WR2.big.length} templates`
);

// 近八年各专项按实际试卷渲染，旧年份及主动关闭时均不提示。
engScope.esc=String;
engScope.window.E2DATA=E2DATA;
for(const file of ['patches/e2-slices.js','patches/e2-trans-ref.js','fieldbook-special.js'])
  vm.runInContext(fs.readFileSync(file,'utf8'),engScope,{filename:file});
const special=engScope.window.FieldSpecial;
const volumes={c:0,b:0,t:0};
for(const year of YEARS)for(const k of Object.keys(volumes)){
  const unit=special.paper(k,year);
  for(const [i,q] of unit.qs.entries()){
    const id=k+year+'-'+q.n;
    const html=(enabled,choice)=>special.exercise(k,year,unit,{done:choice?{[i]:choice}:{}},i,(_,label)=>label,enabled);
    const view=html(true);
    assert(!view.includes('undefined'),id);
    assert.equal(view.includes('关闭带读'),year>=2018,id);
    if(year<2018)continue;
    assert(!html(false).includes('qg-gloss'),id);
    assert(view.includes('qg-gloss'),id);
    if(k==='t')assert(view.includes('qg-core')&&html(true,'seen').includes(q.zh),id);
    else {
      assert.equal((view.match(/class="fs-gloss"/g)||[]).length,q.choices.length,id);
      if(k==='b')assert(view.includes('qg-core'),id);
      for(const v of q.choices)assert(!html(true,v.k).includes('undefined'),id+v.k);
    }
    volumes[k]++;
  }
}
assert.deepEqual(volumes,{c:160,b:40,t:68});
console.log('带读 2018–2025',Object.keys(engScope.window.FieldWalk).length,'阅读',volumes);

for(const item of WR.items){
  const html=FieldGuanzong.lessonHtml(item.id,gzCtx);
  assert.equal((html.match(/data-gz-start=/g)||[]).length,item.y>=2021?(item.part==='lz'?4:5):0,item.id);
}
for(const id of ['l-play2025','l-survey2024','l-reco2023','l-food2022','l-online2021','l-tour2020','l-traffic2019','l-cancel2018','s-elder2025','s-labor','s-health2023','s-express2022','s-ex2021','s-read2020','s-grad2019','s-food2018']){
  const html=FieldEnglishWriting.sampleHtml(id,ewCtx);
  assert(html.includes('三段怎么写') && (html.match(/<mark>/g)||[]).length>=3,id);
}

// 速成首屏直接读方法，不写入首答记录。验证切换方法、打开范文、返回和原有题库入口。
let savedState,rendered='';
const controls={};
const sprintScope=vm.createContext({
  window:{...ewScope.window,scrollTo(){}},esc:String,load:(_,fallback)=>fallback,store:(_,obj)=>savedState=obj,
  ensureStyleSheet:async()=>{},console
});
for(const file of ['fieldbook-english-plans.js','fieldbook-sprint.js','fieldbook-lessons.js'])
  vm.runInContext(fs.readFileSync(file,'utf8'),sprintScope,{filename:file});
const {FieldSprint,FieldLessons}=sprintScope.window;
const lib=FieldLessons({s:'english',root:{querySelector:sel=>controls[sel]??={},querySelectorAll:()=>[]},
  live:()=>true,button:gzCtx.button,tabs:()=>'',paint:html=>rendered=html});
lib.home();
assert(rendered.includes('八哥写作保命'));
let methodsRead=0;
for(const [group,items] of Object.entries(FieldSprint.groups)){
  controls['#esKind'].onchange({target:{value:group}});
  for(const [n,item] of items.entries()){
    controls['#esMethod'].onchange({target:{value:String(n)}});
    assert(rendered.includes(item[0])&&!rendered.includes('undefined'),item[0]);
    assert.equal(savedState.engSprint[group],n);
    if(item.length===7)assert(!FieldEnglishWriting.sampleHtml(item[5],ewCtx).includes('未找到'),item[5]);
    methodsRead++;
  }
}
assert.equal(methodsRead,40);
// 209 告示/纪要/备忘录：速成页、范文与模板的版式、日期、落款保持一致。
const smallItems=FieldSprint.groups.small;
const noticeItem=smallItems.find(x=>x[6].includes('告示板书'));
assert(noticeItem[3].some(s=>s[2].includes('This notice is written to'))&&noticeItem[3].some(s=>s[2].includes('Come on and join us now!')));
assert(noticeItem[3][0][2].includes('May 1st, 2022')&&noticeItem[3].map(s=>s[1]+s[2]).join('\n').includes('Postgraduate Association')&&noticeItem[3].map(s=>s[1]+s[2]).join('\n').includes('The Student Union'));
const minutesItem=smallItems.find(x=>x[6].includes('纪要板书'));
const minutesText=minutesItem[3].map(s=>s[2]).join('\n');
assert(minutesText.includes('Subject:')&&minutesItem[3][0][2].includes('Present:')&&minutesText.includes('The minutes are as follows:')&&minutesItem[4].includes('write a minute'));
const memoItem=smallItems.find(x=>x[6].includes('备忘录板书'));
const memoText=memoItem[3].map(s=>s[2]).join('\n');
assert(memoText.includes('To:')&&memoText.includes('Date: [May 1st, 2022]')&&memoText.includes('Subject:'));
const camp=FieldEnglishWriting.sampleHtml('l-camp2015',ewCtx);
assert(camp.includes('June 10th, 2015')&&camp.includes('The Student Union'));
const noticeTpl=FieldEnglishWriting.tplHtml('x2',ewCtx);
assert(noticeTpl.includes('Attention all students')&&noticeTpl.includes('May 1st, 2022'));
assert(WR2.small.find(x=>x.id==='x2').html.includes('Attention all students'));
const minutesSample=FieldEnglishWriting.sampleHtml('l-minutes',ewCtx);
assert(minutesSample.includes('Subject: A Charity Sale')&&minutesSample.includes('The minutes are as follows:'));
const memoSample=FieldEnglishWriting.sampleHtml('l-memo',ewCtx);
assert(memoSample.includes('To: All club members')&&memoSample.includes('Subject: Creating Green Culture'));
const plans=sprintScope.window.FieldEnglishPlans;
assert(plans.p8.sample.includes('May 5th, 2025')&&plans.p8.sample.includes('This notice is written to')&&plans.p8.sample.includes('The Student Union'));
assert(plans.p9.sample.startsWith('Subject:')&&plans.p9.sample.includes('The minutes are as follows:')&&!plans.p9.sample.includes('Minutes of the Class Meeting'));
lib.act('esGroup:small');
lib.act('esMove:0');
lib.act('ewsamp:l-survey2024');
await new Promise(resolve=>setImmediate(resolve));
assert(rendered.includes('三段怎么写'));
lib.back(0);
assert(rendered.includes('提方案，再问意见'));
lib.act('esBank');
assert(rendered.includes('速成方法'));
lib.act('esHome');
assert(rendered.includes('提方案，再问意见'));
assert.equal(Object.keys(savedState.texts).length,0);
console.log('英语二速成',methodsRead,'招，范文和返回目录正常');

// 英语二预测小样：2 篇写作预测（自拟）+ 1 篇阅读迁移（2023 Text 3 第 33 题）。
const predScope = vm.createContext({window: {}});
vm.runInContext(fs.readFileSync('fieldbook-english-pred.js', 'utf8'), predScope, {filename: 'fieldbook-english-pred.js'});
const {FieldEnglishPred} = predScope.window;
assert(FieldEnglishPred && typeof FieldEnglishPred.html === 'function', 'FieldEnglishPred missing');
assert.equal(FieldEnglishPred.ids.join(','), 'mail,chart,read2', 'FieldEnglishPred.ids');
const pLink = (v, label) => '<button data-v="' + v + '">' + label + '</button>';
const predHtml = {
  hub: FieldEnglishPred.html('pred', {}, pLink),
  mail: FieldEnglishPred.html('mail', {}, pLink),
  chart: FieldEnglishPred.html('chart', {}, pLink),
  read: FieldEnglishPred.html('read2', {s1: null, s2: null, pick: null, s1bad: [], s2bad: [], tried: []}, pLink),
  readSolved: FieldEnglishPred.html('read2', {s1: 'ok', s2: 'ok', pick: 'A', s1bad: [], s2bad: [], tried: ['C']}, pLink)
};
for (const [k, html] of Object.entries(predHtml)) {
  assert(nonEmpty(html) && !html.includes('undefined'), 'FieldEnglishPred ' + k + ' empty/undefined');
}
const {MAIL, CHART, READ} = FieldEnglishPred.data;
assert.equal(FieldEnglishPred.wc(MAIL.en), 100, 'mail model word count');
assert(FieldEnglishPred.wc(MAIL.short) >= 70 && FieldEnglishPred.wc(MAIL.short) < FieldEnglishPred.wc(MAIL.en), 'mail short version');
assert(MAIL.prompt.includes('introduce the workshop') && MAIL.prompt.includes('invite him to take part in it'), 'mail prompt');
assert(predHtml.mail.includes('预测练习 · 自拟') && predHtml.mail.includes('不是真题'), 'mail self-made label');
assert(predHtml.mail.includes('第二问怎么接') && predHtml.mail.includes('真题对照'), 'mail sections');
assert(predHtml.mail.includes('2025 · 小作文') && predHtml.mail.includes('2024 · 小作文'), 'mail real-exam comparison');
assert(FieldEnglishPred.wc(CHART.en) >= 145 && FieldEnglishPred.wc(CHART.en) <= 160, 'chart model word count');
const chartRows = [[38, 51], [46, 28], [16, 21]];
assert.equal(chartRows.reduce((n, r) => n + r[0], 0), 100, 'chart 2020 sum');
assert.equal(chartRows.reduce((n, r) => n + r[1], 0), 100, 'chart 2024 sum');
assert(CHART.en.includes('rose to 51%') && CHART.en.includes('fell to 28%') && CHART.en.includes('18-percentage-point'), 'chart model data');
assert(predHtml.chart.includes('图表与数据均为自拟') && predHtml.chart.includes('percentage points'), 'chart self-made/pp note');
assert(predHtml.chart.includes('2023 · 48') && predHtml.chart.includes('2022 · 48'), 'chart real-exam comparison');
const q2023 = E2DATA[2023].units.find(u => u.id === '2023-r3').qs.find(q => q.n === 33);
assert.equal(READ.stem, q2023.stem, 'read stem');
assert.equal(READ.opts.map(o => o[1]).join('|'), q2023.opts.map(o => o.replace(/^[A-D][.、)]\s*/, '')).join('|'), 'read options');
assert.equal(READ.answer, q2023.note.a, 'read answer');
assert(READ.passage.length === 4 && READ.passage[1].includes(READ.evidence), 'read evidence in ¶2');
assert(READ.passage[0].includes(READ.trap), 'read trap in ¶1');
assert(predHtml.read.includes('2023 · Text 3 · 第 33 题'), 'read header');
assert(!predHtml.read.includes('答案 A') && !predHtml.read.includes('可迁移记录'), 'read answer hidden before judgment');
assert(predHtml.readSolved.includes('答案 A') && predHtml.readSolved.includes('可迁移记录') && predHtml.readSolved.includes('主语被换'), 'read solved reveal');
console.log('英语二预测小样 3 篇：邮件', FieldEnglishPred.wc(MAIL.en), '词 / 图表', FieldEnglishPred.wc(CHART.en), '词 / 阅读 2023-33 答案', READ.answer, '正常');
