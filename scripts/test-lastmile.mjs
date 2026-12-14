// Run with node scripts/test-lastmile.mjs. No dependencies or browser required.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const read = file => readFileSync(new URL('../lastmile/' + file, import.meta.url), 'utf8');
const source = ['deck.js','bank.js','study.js','planner.js','main.js'].map(read).join('\n') + '\nwindow.ALL=list;';

function session(initial = {}) {
  const storage = new Map(Object.entries(initial).map(([k,v]) => [k, JSON.stringify(v)]));
  const events = {};
  const next = {};
  let checked = [];
  const app = {
    addEventListener(name, callback) { events[name] = callback; },
    querySelector: () => next,
    querySelectorAll: () => checked
  };
  function reload() {
    const context = {
      document: {
        querySelector(selector) {
          if (selector === '#app') return app;
          if (selector === '#result') return { scrollIntoView() {} };
          return null;
        },
        addEventListener() {}
      },
      localStorage: {
        getItem: key => storage.get(key),
        setItem: (key, value) => storage.set(key, value)
      },
      navigator: {}, confirm: () => true, addEventListener() {}, scrollTo() {}, setInterval() {}
    };
    context.window = context;
    runInNewContext(source, context);
    return context.ALL;
  }
  return {
    deck: reload(), app, reload, storage,
    state: () => JSON.parse(storage.get('lastmile.session.v1')),
    click(act, value) { events.click({ target: { closest: () => ({ dataset: { act, value }, setAttribute() {} }) } }); },
    write(value) { events.input({ target: { id: 'draft', value } }); },
    check(count) {
      checked = Array.from({ length: count }, (_, value) => ({ value }));
      events.input({ target: { type: 'checkbox' } });
      return !next.disabled;
    }
  };
}

test('逐题判分、阅读依据、草稿恢复与复练', () => {
  const { deck, app, state, click, write, check, reload } = session();
  assert.ok(deck.length);
  assert.equal(new Set(deck.map(c => c.id)).size, deck.length);
  for (const c of deck) {
    click('one', c.id);
    assert.doesNotMatch(app.innerHTML, /undefined/);
    if(c.sub==='m')assert.doesNotMatch(app.innerHTML,/\$[^$]+\$/,c.id);
    if (c.choices) {
      assert.ok(c.choices['ABCDE'.indexOf(c.answer)], c.id);
      if (c.sub === 'e') assert.ok(c.evidence && c.text.includes(c.evidence), c.id);
      click('pick', c.answer);
      assert.match(app.innerHTML, /答对了/);
    } else {
      write('草稿 <test>');
      reload();
      assert.match(app.innerHTML, /草稿 &lt;test&gt;/);
      click('reveal');
      assert.equal(check(c.checks.length - 1), false);
      assert.equal(check(c.checks.length), true);
    }
    click('next');
    assert.equal(state().marks[c.id].again, false);
    click('one', c.id);
    assert.doesNotMatch(app.innerHTML, /草稿 &lt;test&gt;/);
    if (!c.hint) { click('skip'); continue; }
    click('hint');
    click('finish');
    assert.equal(state().marks[c.id].again, true);
  }
});

test('错答进入复练，独立答对后移出', () => {
  const { deck, click, state } = session();
  const c = deck.find(item => item.choices);
  click('one', c.id);
  click('pick', c.answer === 'A' ? 'B' : 'A');
  click('next');
  click('retry');
  assert.deepEqual(state().run.ids, [c.id]);
  click('pick', c.answer);
  click('next');
  assert.equal(state().marks[c.id].again, false);
});

test('20 种科目与时长组合不超时、不重复、不串科', () => {
  for (const focus of ['all', 'm', 'e', 'w', 'l']) {
    for (const minutes of [5, 10, 20, 40]) {
      const { deck, click, state } = session();
      click('focus', focus);
      click('time', minutes);
      click('start');
      const { ids, limit, plan } = state().run;
      assert.ok(ids.length && limit <= minutes * 60);
      assert.equal(new Set(ids).size, ids.length);
      const cards = deck.filter(c => ids.includes(c.id));
      assert.ok(cards.every(c => focus === 'all' || c.sub === focus));
      assert.equal(limit, minutes * 60);
      assert.equal(plan.total, plan.items.reduce((sum,c) => sum+c.cost,0));
      assert.ok(plan.total <= limit);
      if(focus==='all') assert.ok(new Set(cards.map(c=>c.sub)).size >= (minutes>=10?4:2));
      click('skip');
      assert.equal(state().marks[ids[0]].again, true);
    }
  }
});

test('独立缓存清单覆盖入口资源，作用域不越界', () => {
  const scope = 'https://example.org/avanger/lastmile/';
  const self = { registration: { scope }, addEventListener() {} };
  const { urls, key } = runInNewContext(read('sw.js') + '\n;({urls,key})', { self, URL });
  assert.ok(source.includes("caches.open('" + key + "')"));
  for (const url of urls) {
    assert.ok(url.startsWith(scope));
    assert.ok(read(url.slice(scope.length) || 'index.html').length);
  }
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(new URL(manifest.scope, scope).href, scope);
  const assets = [...read('index.html').matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]);
  for (const file of [...assets, manifest.start_url, ...manifest.icons.map(i => i.src)]) {
    assert.ok(urls.includes(new URL(file, scope).href), file);
  }
});

test('只读主站历史，优先处理近期失分，剔除无效耗时', () => {
  const main = {cards:{
    'zt2025-11': {n:3, kind:'gap', st:0, lastSec:95},
    'zt2025-3': {n:1, slow:1, lastSec:9000}
  }};
  const english = {'2024':{'21':'A'}};
  const {click,state,storage,app} = session({'ult.v1':main,'e2.myans':english});
  assert.match(app.innerHTML,/已匹配主站 3 题/);
  click('review');
  assert.match(app.innerHTML,/主站错题/);
  assert.match(app.innerHTML,/主站答错/);
  click('home');
  click('focus','m');
  click('start');
  const plan=state().run.plan;
  assert.equal(plan.items[0].id,'zt2025-11');
  assert.ok(plan.items.every(x=>x.cost<360));
  click('skip');
  assert.deepEqual(JSON.parse(storage.get('ult.v1')),main);
  assert.deepEqual(JSON.parse(storage.get('e2.myans')),english);
});

test('拿不准的正确答案不计独立得分，同考点复测对照保留到历史', () => {
  const {deck,click,state,app,reload}=session();
  const first=deck.find(x=>x.id==='zt2025-11');
  click('one',first.id);
  click('guess');
  click('pick',first.answer);
  click('next');
  assert.equal(state().marks[first.id].reason,'拿不准');
  assert.match(app.innerHTML,/独立答对 0 \/ 3/);
  click('similar');
  const run=state().run;
  assert.ok(run.ids.length);
  for(const id of run.ids){
    const card=deck.find(x=>x.id===id);
    assert.notEqual(card.id,first.id);
    assert.equal(card.topic,first.topic);
    click('pick',card.answer);
    click('next');
  }
  assert.match(app.innerHTML,/同考点换题/);
  reload();
  click('records');
  assert.match(app.innerHTML,/上轮/);
  click('home');
  click('focus','m');
  click('start');
  assert.ok(state().run.plan.items.some(x=>x.reason.includes('换题通过')));
});

test('外语原句逐条可定位，公式不遗漏，重排选项与解析结论一致',()=>{
 const {deck}=session();
 for(const c of deck){
  if(c.sub==='e'&&c.choices){
   for(const quote of c.quotes||[c.evidence])assert.ok(c.text.includes(quote),c.id);
   if(c.errors)assert.ok(!c.errors[c.answer]);
  }
  const end=c.why.match(/选\s*([A-E])[。.]?$/);
  if(end)assert.equal(end[1],c.answer,c.id);
  assert.ok(!['m','l'].includes(c.sub)||c.topic!=='应用文');
 }
});
