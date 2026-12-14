'use strict';

/* 首组与逐题对照。其余组从现有历年卷连续选取。 */
const FOCUS_TRIAL = {
  math: {
    title: '百分比变化',
    goal: '每次涨跌或倒出，先说清楚百分比是对谁算的。',
    ids: ['zt2023-1', 'zt2024-1', 'zt2026-2']
  },
  logic: {
    title: '支持题',
    goal: '先找出结论缺少哪条证据，再比较两个最像的选项。',
    ids: ['g2025-30', 'g2024-34', 'g2026-35']
  }
};

const FOCUS_LINKS = {
  'zt2023-1': [
    ['还原原价', '油价上涨 $5\\%$ 后，加一箱油比原来多花 $20$ 元', '把原价记作 $x$。多花的 20 元只对应涨幅，所以 $0.05x=20$，得到 $x=400$。'],
    ['换基准', '一个月后油价下降了 $4\\%$', '降价前一箱已经是 420 元。现在的 4% 对应 $420×0.04=16.8$ 元，减完还要 403.2 元。']
  ],
  'zt2024-1': [
    ['各自换算', '甲股票上涨 $20\\%$ 后价格与乙股票下跌 $20\\%$ 后的价格相等', '设两股原价分别为 $a,b$。甲变成 $1.2a$，乙变成 $0.8b$。相等发生在涨跌之后，故 $1.2a=0.8b$。'],
    ['核对方向', '甲、乙股票的原价格之比', '要的是 $a/b$，所以用 $0.8/1.2=2/3$。甲要涨才能追平乙，原价就应更低。']
  ],
  'zt2026-2': [
    ['第一次', '倒出 $\\frac{1}{3}$ 瓶后加满水', '加水恢复了总体积，酒精量只剩最初的 $2/3$。若原浓度为 $c$，现在就是 $2c/3$。'],
    ['第二次', '再倒出 $\\frac{1}{3}$ 瓶后加满水', '这次倒掉的是稀释后的溶液。余下的酒精再乘 $2/3$，浓度变成 $4c/9$。'],
    ['倒推', '得到了浓度为 $24\\%$ 的酒精溶液', '题目给的是末次浓度，所以 $4c/9=24\\%$，反推 $c=54\\%$。']
  ],
  'g2025-30': [
    ['锁定观点', '其实也看重鹅的药用价值', '要支持的是王羲之本人养鹅的动机。即使鹅有药效，还缺两点：他是否有用药需求，又是否知道鹅能缓解症状？'],
    ['比较 C 和 D', '东晋时期大书法家王羲之', 'C 说的是后世医家的发现。D 同时交代他服用丹药、亲自发现鹅能缓解燥热，两条证据都落在他本人身上。']
  ],
  'g2024-34': [
    ['找阻力', '最早建有大型水利工程的城池', '既然有水利工程，只有强降雨的记录，还解释不了洪水如何冲破防线。'],
    ['比较 D 和 E', '良渚古城的摧毁很可能与洪水的暴发存在关联', 'D 说明当时雨很大。E 进一步把降雨量和当地水坝、运河的承受极限作比较，补上了防线为何失效这一环。']
  ],
  'g2026-35': [
    ['区分事实与推断', '一具脊柱完好的婴儿遗骸', '能看到的是骨骼保存状况。要推翻只有智人才会埋葬死者的说法，还要支持这里发生过刻意掩埋。'],
    ['比较 B 和 D', '每节脊椎骨都完好无损', '结合脊柱整体完好，骨头没有散落。按 B，若非刻意掩埋就会散落，逆否可推出刻意掩埋。D 只谈缺少水流搬运的证据。']
  ]
};

const FOCUS_GOALS = {
  'm-ratio': '先定基准量，再把变化写成乘法。',
  'm-work': '把总量、效率和时间放在同一行。',
  'm-move': '先画出相遇或追及那一刻的位置。',
  'm-avg': '先算总量，留意有没有重复计算。',
  'm-eqapp': '先写出限制，再试最接近边界的值。',
  'm-real': '先分清正负，再处理绝对值和根式。',
  'm-alg': '看清要求的式子，试着整体代入。',
  'm-ineq': '先定取值范围，再看等号能否成立。',
  'm-seq': '把前几项写出来，找相邻两项的关系。',
  'm-plane': '先标出相等的边、角和面积。',
  'm-ana': '把位置关系写成坐标或距离。',
  'm-solid': '先画截面，标出真正的高。',
  'm-comb': '先分清是否有序，再检查重复计数。',
  'm-prob': '先写出所有可能，再数符合条件的情况。',
  'm-stat': '先看数据怎么变，再看哪个统计量会变。',
  'l-cond': '写出推理方向，再把首尾相接的条件串起来。',
  'l-truth': '找一对互相矛盾的话，再分配真假。',
  'l-order': '先排固定位置，再看谁能填空位。',
  'l-match': '先找限制最多的对象，看它还剩哪些选择。',
  'l-num': '先看总数与名额，找出上下限。',
  'l-weak': '哪条新证据能让原来的结论站不住？',
  'l-sup': '找出论据和结论之间缺的那一步。',
  'l-assm': '把选项否定一次，看看推理还能否成立。',
  'l-expl': '先找出看似矛盾的两件事，再试着同时解释。',
  'l-struct': '去掉具体人名和事例，比较推理方向。',
  'l-infer': '逐项检查范围，排除说得过满的结论。'
};
function isFocusReal(q) {
  return q.real && /^(?:zt|g|j)\d{4}-\d+$/.test(q.id);
}
function sameFocusGroup(a, b) {
  return a.ids.length === b.ids.length && a.ids.every((id, i) => id === b.ids[i]);
}
function firstFocusGroup(subj) {
  const trial = FOCUS_TRIAL[subj];
  const wrong = trial.ids.filter(id => S.cards[id] && isWrongC(S.cards[id]));
  return {
    ids: [...wrong, ...trial.ids.filter(id => !wrong.includes(id))],
    title: trial.title, why: wrong.length ? `这组有 ${wrong.length} 道旧错题，先重做，再换题检验。` : trial.goal,
    ans: {}, number: 1, used: []
  };
}

// 按整份材料选题。预览不写进度，点击下一组时才替换当前组。
function nextFocusGroup(subj, d, last) {
  const bank = d.qs.filter(q => isFocusReal(q) && !q.skip);
  const used = new Set([...(last.used || []), ...last.ids]);
  const newest = Math.max(...bank.map(q => +q.y));
  const tier = q => q.id.startsWith('j') ? 2 : q.y > newest - 8 ? 0 : 1;
  let rest = bank.filter(q => !used.has(q.id));
  const restart = !rest.length;
  if (restart) { used.clear(); rest = bank; }
  const phase = Math.min(...rest.map(tier));
  const pool = rest.filter(q => tier(q) === phase);
  const misses = last.ids.filter(id => !last.ans[id]?.ok);
  const weak = new Set(misses.map(id => d.byId[id]?.t));
  const recent = new Set(last.ids.map(id => d.byId[id]?.t));
  const reinforce = !restart && !last.reinforce && misses.length >= 2;
  const sizes = {};
  for (const q of pool) sizes[q.t] = (sizes[q.t] || 0) + 1;
  const rank = q => reinforce && weak.has(q.t) ? 0 : recent.has(q.t) ? 2 : 1;
  const order = (a, b) => rank(a) - rank(b) || sizes[b.t] - sizes[a.t] ||
    !!S.cards[a.id] - !!S.cards[b.id] || a.lv - b.lv || b.y - a.y || qNoOf(a) - qNoOf(b);
  pool.sort(order);
  const tid = pool[0].t;
  pool.sort((a,b) => (b.t === tid) - (a.t === tid));
  const ids = [], limit = pool.length === 4 ? 2 : 3;
  for (const q of pool) {
    if (ids.includes(q.id)) continue;
    const block = q.grp ? d.grp[q.grp].filter(id => !d.byId[id].skip) : [q.id];
    if (ids.length + block.length > limit) continue;
    ids.push(...block);
    if (ids.length === limit) break;
  }
  const topics = [...new Set(ids.map(id => d.byId[id].t))];
  const title = topics.length > 1 ? topics.map(t => topicName(subj,t).split(' · ')[0]).join('与')
    : topicName(subj, tid);
  const again = reinforce && weak.has(tid);
  const why = topics.length > 1 ? '跨考点练习，先判断每道题该用什么方法。' : FOCUS_GOALS[tid];
  return {
    ids, title, why, ans: {}, used: [...used], number: restart ? 1 : (last.number || 1) + 1,
    phase, reinforce: again, label: restart ? '新一轮' : again ? '同类巩固' : '接着练',
    previous: { ids: last.ids, title: last.title || FOCUS_TRIAL[subj].title, ans: last.ans }
  };
}

function startFocusGroup(subj, plan, review = false) {
  if (S.cur?.mode === 'paper' && !S.cur.done) { toast('套卷正在计时，请先完成套卷'); return; }
  if (!review && S.cur?.focusDay && S.cur.subj === subj && sameFocusGroup(plan, S.cur)) {
    location.hash = '#/s'; return;
  }
  const ids = plan.ids.slice(), ans = { ...plan.ans };
  const i = ids.findIndex(id => review ? !ans[id]?.ok : !ans[id]);
  if (review) {
    startSession({ mode: 'review', subj, ids, ans, title: '回看 · ' + plan.title, i: Math.max(0,i), done: true });
    return;
  }
  if (!S.focusTrial) S.focusTrial = {};
  plan.day = dayKey();
  S.focusTrial[subj] = plan;
  startSession({ mode: 'list', subj, title: '第 ' + plan.number + ' 组 · ' + plan.title, ids, ans,
    focusDay: plan.day, i: i < 0 ? ids.length - 1 : i });
}

function paintFocusTrial(box, subj, d) {
  if (!box || !FOCUS_TRIAL[subj]) return;
  const saved = S.focusTrial?.[subj];
  const active = saved && saved.ids.every(id => d ? d.byId[id] : /^(zt|g|j)\d{4}-\d+$/.test(id));
  const current = active ? { ...firstFocusGroup(subj), ...saved } : firstFocusGroup(subj);
  const plan = current.done ? nextFocusGroup(subj, d, current) : current;
  const prev = plan.previous;
  const count = prev?.ids.filter(id => prev.ans[id]?.ok).length;
  const pending = roamStateOf(subj).pendingIds.length;
  const scope = ['近八年', '早年真题', '经综真题'][plan.phase || 0];
  const label = !active ? '今天先练' : current.done ? plan.label : '继续练习';
  box.innerHTML = `<section class="focus-home">
    <div class="focus-top"><span>${label} · 第 ${plan.number} 组 · ${scope}</span>
      <button type="button" id="homeRoamBtn">${pending ? '继续单题' : '自由刷题'} ›</button>
    </div>
    <div class="focus-main">
      <div><b>${esc(plan.title)}</b><p>${esc(plan.why)}</p></div>
      <button type="button" class="roam-go" id="focusStart">${current.done ? '下一组' : active ? '继续' : '开始'} →</button>
    </div>
    <div class="focus-stops" style="--stops:${plan.ids.length}">${plan.ids.map(id => {
      const [year, no] = id.replace(/^\D+/, '').split('-'), a = plan.ans[id];
      return `<span class="${a ? a.skip ? 'skip' : a.ok ? 'good' : 'miss' : ''}">${a ? a.skip ? '跳过 ' : a.ok ? '✓ ' : '× ' : ''}${year} · 第${no}题</span>`;
    }).join('')}</div>
    ${prev ? `<div class="focus-last"><span>${esc(prev.title)} · 答对 ${count}/${prev.ids.length}</span><button type="button" id="focusReview">回看上一组 ›</button></div>` : ''}
  </section>`;
  $('#homeRoamBtn').onclick = () => startRoam(subj);
  $('#focusStart').onclick = () => startFocusGroup(subj, plan);
  if (prev) $('#focusReview').onclick = () => startFocusGroup(subj, prev, true);
}
function saveFocusTrial(cur, done = false) {
  const plan = S.focusTrial?.[cur.subj];
  if (!cur.focusDay || !plan || plan.day !== cur.focusDay || !sameFocusGroup(plan, cur)) return;
  plan.ans = { ...cur.ans };
  plan.done = done;
}

// 仅重排题库已有文字。题干与解析原文仍分别由原来的渲染器负责。
function focusText(s) {
  return String(s || '').replace(/<br\s*\/?>|<\/div>|<\/p>/gi, '\n')
    .replace(/<\/?[a-z][\w-]*(?:\s[^>]*)?>/gi, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ')
    .replace(/\n\s*\n/g, '\n').trim();
}
function focusSteps(q, answer) {
  if (FOCUS_LINKS[q.id]) return FOCUS_LINKS[q.id];
  if (!isFocusReal(q)) return [];
  const stem = focusText(q.stem);
  const fast = focusText(q.tracks?.fast || q.sol).replace(/（\d+秒）/g,'');
  if (q.kind === 'cond') {
    const sol = focusText(q.sol).split(/\n(?:收获|总结|启示)/)[0];
    const verdict = [q.ans + ' · ' + COND_OPTS[LET.indexOf(q.ans)].replace(/,/g,'，'), '', ''];
    if (q.id === 'zt2022-18') return [
      ['判断目标', stem, '总平均分更靠近哪个班的均分，哪个班的人就更多。'],
      ['条件 ①', q.c1, '知道两端，却不知道总平均分落在哪里。'],
      ['条件 ②', q.c2, '知道总平均分，却没有两个班的均分可供比较。'],
      ['联合判断', '', '两班各自的「人数 × 均分与总平均分的距离」相等。距离越小，人数越多。'],
      verdict
    ];
    // 原解析有多版编号。仅在两个条件都有明确的独立段落时拆开。
    const lines = sol.split('\n').map(x => x.trim().replace(/^(?:\d+\.\s*|[①-⑥•-]\s*)(?=(?:判断)?条件|联合)/,''));
    const one = lines.findIndex(x => /^【?(?:判断)?条件\s*[（(]1[)）]/.test(x));
    const two = lines.findIndex(x => /^【?(?:判断)?条件\s*[（(]2[)）]/.test(x));
    if (one >= 0 && two > one) {
      const both = lines.findIndex((x,i) => i > two && /^【?联合/.test(x));
      const part = (i,end) => lines.slice(i,end).join('\n')
        .replace(/^【?(?:判断)?条件\s*[（(][12][)）]\s*(?:判定)?】?[：:]?/, '')
        .replace(/^【联合[^】]*】|^联合(?:判定|（1）与（2）|\(1\)\+\(2\))?[：:]/,'').trim();
      const intro = lines.slice(0,one).join('\n').replace(/^(等价目标|目标等价|思路)[：:]/,'').replace(/【(?:单独判定|条件判定)】$|步骤$/,'');
      const rows = [
        ['判断目标', stem, intro],
        ['条件 ①', focusText(q.c1), part(one,two)],
        ['条件 ②', focusText(q.c2), part(two, both < 0 ? lines.length : both)]
      ];
      if (both >= 0) rows.push(['联合判断', '', part(both)]);
      return rows.concat([verdict]);
    }
    return [['判断目标', stem, ''], ['条件与推导', '① ' + focusText(q.c1) + '\n② ' + focusText(q.c2), fast], verdict];
  }
  const option = p => p + '　' + focusText(q.opts?.[LET.indexOf(p)]);
  const logic = q.id[0] !== 'z';
  const rows = [];
  if (logic && q.plus?.sym?.length && q.plus.point?.length) {
    const ask = q.ask || stem.split('\n').at(-1);
    rows.push(['题干关系', focusText(ask), q.plus.sym.join('\n')]);
    if (answer?.p && !answer.ok) rows.push(['你的选择', option(answer.p), '']);
    rows.push(['核对结论', option(q.ans), q.plus.point.join('\n')]);
  } else {
    const steps = fast.split('\n').filter(Boolean);
    const last = steps.length > 1 ? steps.pop() : '';
    rows.push([logic ? '题干关系' : '从已知出发', logic ? focusText(q.ask || stem.split('\n').at(-1)) : stem, steps.join('\n')]);
    if (logic && answer?.p && !answer.ok) rows.push(['你的选择', option(answer.p), '']);
    rows.push(['核对结果', option(q.ans), last]);
  }
  return rows;
}

function focusLinksHtml(q, answer) {
  const rows = focusSteps(q, answer);
  if (!rows.length) return '';
  return `<details class="focus-links">
    <summary>题目与解析对照<span>${q.kind === 'cond' ? '条件充分性' : rows.length + ' 步'}</span></summary>
    ${rows.map(([label, quote, why], i) => `<div class="focus-line${!quote && !why ? ' focus-result' : ''}">
      <b>${!quote && !why ? '' : '0' + (i+1) + '　'}${esc(label)}</b>
      ${quote ? `<blockquote>${esc(quote)}</blockquote>` : ''}
      ${why ? `<p>${esc(why)}</p>` : ''}
    </div>`).join('')}
  </details>`;
}
