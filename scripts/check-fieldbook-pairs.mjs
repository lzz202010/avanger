// Run from the repository root. Validate the 80-group relay draft plus the 9 groups mined from the 254 gap pool.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ctx = vm.createContext({ window: {}, esc });
for (const name of ['focus', 'fieldbook-data', 'fieldbook-math', 'fieldbook-fast', 'fieldbook-day', 'fieldbook-pairs', 'fieldbook-pairs-more', 'data-math']) {
  vm.runInContext(fs.readFileSync(name + '.js', 'utf8'), ctx, { filename: name + '.js' });
}
const { FieldFast: fast, FieldDay: day, FieldMathBridge: bridges, FieldPairs, FieldPairsMore, UDATA, buildFieldIndex } = ctx.window;
assert(Array.isArray(FieldPairs?.math) && FieldPairs.math.length === 80, 'FieldPairs.math 应为 80 组');
assert(Array.isArray(FieldPairsMore?.math) && FieldPairsMore.math.length === 9, 'FieldPairsMore.math 应为 9 组');

const map = new Map();
for (const q of UDATA.math.qs) if (!map.has(q.id) || (q.sol || '').length > (map.get(q.id).sol || '').length) map.set(q.id, q);
const book = buildFieldIndex('math', [...map.values()]);
const briefs = new Map(day.sets.math.flat().map(t => [t.id, t]));
const oldIds = day.sets.math.map(g => g[0].id);

const seen = new Set();
const groups = [];
for (const [src, list] of [['80组接力稿', FieldPairs.math], ['缺口新增', FieldPairsMore.math]]) {
  for (const g of list) {
    assert.equal(g.items.length, 2, g.name);
    assert(g.name && g.section, '组名或分区缺失');
    const items = g.items.map(ref => {
      const id = typeof ref === 'string' ? ref : ref.id;
      assert(!seen.has(id), '题号重复 ' + id);
      seen.add(id);
      const q = map.get(id), owner = book.owner.get(id);
      assert(q && owner && !q.skip, '题库缺失或跳过 ' + id);
      assert.match(q.ans, /^[A-E]$/, id);
      if (q.kind === 'cond') assert(q.c1 && q.c2, id);
      else assert.equal(q.opts.length, 5, id);
      if (q.fig) assert(fs.existsSync(q.fig), '题图缺失 ' + q.fig);
      const brief = briefs.get(id), card = fast.cards[id];
      const active = typeof ref === 'object' ? ref : brief || card;
      assert(active && active.title && active.move && active.check, '讲法未解析 ' + id);
      const why = active.why || bridges[id];
      if (why) assert.equal(why.length, 2, id + ' 推导应为两段');
      const fields = [active.title, active.move, active.check, ...(active.why || [])];
      for (const text of fields) {
        assert.equal(text.split('$').length % 2, 1, id + ' 公式符号不成对');
        if (src === '缺口新增') assert(!/<[a-z/]/i.test(text), id + ' 讲法含未转义标签');
      }
      const kind = (typeof ref === 'object' ? ref.kind : card?.kind) || g.kind || '';
      if (src === '缺口新增') assert(kind && ['蒙猜', '排除', '速解'].includes(kind), id + ' 缺练法分类');
      return { id, kind, origin: typeof ref === 'object' ? '新增稿' : brief ? '原带读' : '原快选' };
    });
    groups.push({ src, number: groups.length + 1, name: g.name, section: g.section, kind: g.kind || '', items });
  }
}
assert.equal(groups.length, 89);
assert.equal(seen.size, 178);
for (const id of briefs.keys()) assert(seen.has(id), '原带读题未接入 ' + id);
for (const [i, id] of oldIds.entries()) assert.equal(groups[i].items[0].id, id, '前 8 组顺序变化会导致旧进度错位');

// 缺口 18 题只来自两个优先方法，且确实不在原 80 组中。
const gapMethods = {
  '用根的位置判符号': ['zt2012-16', 'zt2013-19', 'zt2019-20', 'zt2020-2', 'zt2023-17', 'zt2023-18', 'zt2026-17', 'zt2026-19'],
  '等比先找固定倍数': ['zt2010-23', 'zt2012-8', 'zt2018-7', 'zt2018-19', 'zt2019-16', 'zt2021-24', 'zt2022-21', 'zt2022-23', 'zt2023-24', 'zt2024-25']
};
const base80 = new Set(FieldPairs.math.flatMap(g => g.items.map(i => typeof i === 'string' ? i : i.id)));
const added = FieldPairsMore.math.flatMap(g => g.items.map(i => i.id));
assert.equal(added.length, 18);
for (const id of added) assert(!base80.has(id), '缺口题与原 80 组重复 ' + id);
const bySection = {};
for (const g of FieldPairsMore.math) bySection[g.section] = (bySection[g.section] || []).concat(g.items.map(i => i.id));
assert.deepEqual([...bySection['用根的位置判符号']].sort(), [...gapMethods['用根的位置判符号']].sort());
assert.deepEqual([...bySection['等比先找固定倍数']].sort(), [...gapMethods['等比先找固定倍数']].sort());

// 渲染回归：89 组正常/遮住模式都能生成，遮住模式不泄露组名、练法与标题。
const button = (act, label, cls = '', value = '') => `<button class="${cls}" data-do="${act}" data-v="${value}">${label}</button>`;
const stripDetails = html => html.replace(/<details[\s\S]*?<\/details>/g, '');
for (let i = 0; i < groups.length; i++) {
  const html = day.page('math', book, { math: i, blind: false }, button);
  assert(html.includes('第 ' + (i + 1) + ' / 89 组'), '页头计数错误 ' + (i + 1));
  assert(html.includes('fd-pick') && html.includes('目录 · 已看'), '缺少目录入口');
  const g = groups[i];
  for (const it of g.items) assert(html.includes('data-v="' + it.id + '"'), '缺少看原题入口 ' + it.id);
  const blind = day.page('math', book, { math: i, blind: true }, button);
  const visible = stripDetails(blind);
  assert(!visible.includes('fd-tags') && !visible.includes('fd-title') && !visible.includes('fd-more'), '遮住模式泄露标签或推荐 ' + (i + 1));
  assert(!visible.includes(g.name), '遮住模式泄露组名 ' + (i + 1));
  const picker = blind.match(/<details class="fd-pick">[\s\S]*?<\/details>/)?.[0] || '';
  assert(picker && !picker.includes('data-q=') && !picker.includes('fd-find'), '遮住模式选组器泄露筛选项 ' + (i + 1));
  for (const it of g.items) {
    const title = (typeof it === 'string' ? briefs.get(it) || fast.cards[it] : it)?.title;
    if (title) assert(!visible.includes(title), '遮住模式泄露第一步标题 ' + it.id);
  }
  if (i === 0) {
    assert(html.includes('class="fd-find"') && html.includes('data-q="01 '), '非遮住模式缺少选组筛选');
    assert(html.includes('aria-label="下一组"'), '缺少页头下一组');
  }
}
// 加载失败回退：没有 FieldPairs 时仍只出旧 8 组。
const fallback = vm.createContext({ window: {}, esc });
for (const name of ['focus', 'fieldbook-data', 'fieldbook-math', 'fieldbook-fast', 'fieldbook-day', 'data-math']) {
  vm.runInContext(fs.readFileSync(name + '.js', 'utf8'), fallback, { filename: name + '.js' });
}
const old = fallback.window.FieldDay.page('math', book, { math: 0 }, button);
assert((old.includes('第 1 / 8 组') || old.includes('真题对照　1 / 8')) && old.includes('zt2020-17'), '缺少旧 8 组回退');
assert.equal(fallback.window.FieldDay.findGroup('math', 'zt2019-5'), 2, '旧样例题定位失败');
assert.equal(day.findGroup('math', 'zt2019-5'), 2, '样例题定位失败');
assert.equal(day.findGroup('math', 'zt2023-17'), 80, '新组定位失败');
console.log('math pairs: 89 groups / 178 questions (80+9), 9 gap groups, fallback ok');
