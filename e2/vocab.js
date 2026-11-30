/* e2 生词本 · 数据层
   存储:localStorage['e2.vocab.v1'] → 词条数组(新的在前)
   一条记录:
   {
     id:        'word-时间戳36进制',       // 唯一键
     word:      'reskilling',              // 原形(首字母大小写按原文)
     key:       'reskilling',              // 归一化小写,去重用
     sentence:  '...',                     // 真题语境例句(自动截取)
     gloss:     'adj. 社交的',             // 中文释义(内置表给出,可手动改)
     sentenceCn:'...',                    // 例句中文译文(可手动补充,默认空)
     source:    { type:'paper'|'manual', year:2021, section:'reading',
                  label:'阅读理解 Text 1', unitId:'2021-r1', qn:21 },
     note:      '',                        // 个人备注
     manual:    false,                     // 是否手动添加
     hits:      1,                          // 重复收藏次数
     createdAt: 1750000000000              // 收藏时间戳(毫秒)
   } */
(function (global) {
  'use strict';
  const KEY = 'e2.vocab.v1';
  const subs = [];
  const norm = w => String(w == null ? '' : w).toLowerCase()
    .replace(/[’']/g, "'").replace(/^[^a-z]+|[^a-z]+$/g, '');

  function read() {
    try {
      const a = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(a) ? a.filter(x => x && x.word) : [];
    } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); }
    catch (e) { console.warn('生词本写入失败', e); }
    subs.forEach(fn => { try { fn(list); } catch (e) {} });
    return list;
  }

  const api = {
    KEY,
    norm,
    all: read,
    count: () => read().length,
    has(word) {
      const k = norm(word);
      return !!k && read().some(x => x.key === k || norm(x.word) === k);
    },
    find(word) {
      const k = norm(word);
      return read().find(x => x.key === k || norm(x.word) === k) || null;
    },
    /* 收藏:同词去重,只累加 hits 并返回 dup */
    add(it) {
      const word = String((it && it.word) || '').trim();
      const key = norm(word);
      if (!key || !/^[a-z][a-z' -]*$/.test(key)) return { ok: false, reason: 'bad' };
      const list = read();
      const i = list.findIndex(x => x.key === key || norm(x.word) === key);
      if (i >= 0) {
        list[i].hits = (list[i].hits || 1) + 1;
        if (!list[i].sentence && it.sentence) list[i].sentence = it.sentence;
        if (!list[i].gloss && it.gloss) list[i].gloss = it.gloss;
        write(list);
        return { ok: false, reason: 'dup', item: list[i] };
      }
      const rec = {
        id: key + '-' + Date.now().toString(36),
        word,
        key,
        sentence: String(it.sentence || '').trim(),
        gloss: String(it.gloss || '').trim(),
        sentenceCn: String(it.sentenceCn || '').trim(),
        source: it.source || { type: 'manual' },
        note: '',
        manual: !!it.manual || !it.source || it.source.type === 'manual',
        hits: 1,
        createdAt: Date.now()
      };
      list.unshift(rec);
      write(list);
      return { ok: true, item: rec };
    },
    remove(id) {
      write(read().filter(x => x.id !== id));
    },
    /* 撤销删除用 */
    restore(rec) {
      const list = read();
      if (!list.some(x => x.id === rec.id)) { list.unshift(rec); write(list); }
    },
    update(id, patch) {
      const list = read();
      const it = list.find(x => x.id === id);
      if (!it) return null;
      Object.assign(it, patch);
      if (patch.word) it.key = norm(patch.word);
      write(list);
      return it;
    },
    /* q:关键词;sort: new | old | az */
    query(q, sort) {
      const kw = String(q || '').trim().toLowerCase();
      let list = read();
      if (kw) {
        list = list.filter(x =>
          x.word.toLowerCase().includes(kw) ||
          (x.sentence || '').toLowerCase().includes(kw) ||
          (x.note || '').toLowerCase().includes(kw));
      }
      const s = sort || 'new';
      list = list.slice().sort((a, b) => s === 'old' ? a.createdAt - b.createdAt
        : s === 'az' ? a.word.toLowerCase().localeCompare(b.word.toLowerCase())
          : b.createdAt - a.createdAt);
      return list;
    },
    on(fn) { if (typeof fn === 'function') subs.push(fn); },
    /* 极简 FSRS 遗忘概率复习调度 (grade: 1=忘了, 2=模糊, 3=记牢) */
    fsrsRecall(it, now) {
      const DAY = 86400000;
      if (!it || !it.lastRev) return 0;
      const dt = Math.max(0, ((now || Date.now()) - it.lastRev) / DAY);
      const st = (typeof it.fsS === 'number' && isFinite(it.fsS) && it.fsS > 0) ? it.fsS : 1.0;
      return Math.pow(1 + dt / (9 * st), -1);
    },
    previewNext(it, grade, now) {
      const g = Math.max(1, Math.min(3, grade | 0));
      const tNow = now || Date.now();
      let s, d;
      if (!it || !it.lastRev || !(it.fsS > 0)) {
        s = [0.6, 1.8, 4.2][g - 1];
        d = [6.8, 5.4, 4.2][g - 1];
      } else {
        const prevS = it.fsS;
        const prevD = (typeof it.fsD === 'number' && isFinite(it.fsD)) ? it.fsD : 5.0;
        const R = api.fsrsRecall(it, tNow);
        d = Math.max(1.0, Math.min(10.0, prevD - 0.7 * (g - 2) + 0.1 * (5 - prevD)));
        if (g === 1) {
          s = Math.max(0.5, Math.min(1.8, Math.pow(prevS, 0.45) * 0.55));
        } else {
          const mul = g === 2 ? 0.7 : 1.25;
          const gain = 1 + 0.45 * (11 - d) * Math.pow(prevS, -0.22) * (Math.exp(1.1 * (1 - R)) - 1 + 0.35) * mul;
          s = Math.max(0.8, Math.min(90, prevS * Math.max(g === 2 ? 1.08 : 1.35, gain)));
        }
      }
      const days = g === 1 ? 0.5 : Math.max(1, Math.min(45, Math.round(9 * s * (1 / 0.88 - 1) * 10) / 10));
      return { fsS: Math.round(s * 100) / 100, fsD: Math.round(d * 100) / 100, days };
    },
    review(id, grade) {
      const DAY = 86400000;
      const list = read();
      const it = list.find(x => x.id === id);
      if (!it) return null;
      const now = Date.now();
      const nx = api.previewNext(it, grade, now);
      it.fsS = nx.fsS;
      it.fsD = nx.fsD;
      it.lastRev = now;
      it.revN = (it.revN || 0) + 1;
      it.due = now + nx.days * DAY;
      write(list);
      return { item: it, days: nx.days };
    },
    dueList(now) {
      const tNow = now || Date.now();
      return read().filter(x => !x.due || x.due <= tNow || api.fsrsRecall(x, tNow) <= 0.88)
        .sort((a, b) => api.fsrsRecall(a, tNow) - api.fsrsRecall(b, tNow));
    },
    sourceText(src) {
      if (!src || src.type === 'manual') return '手动添加';
      const sec = { cloze: '完形填空', reading: '阅读理解', partb: '阅读 Part B',
        translation: '英译汉', writing: '写作' }[src.section] || '';
      let label = String(src.label || '').replace(/\s*·\s*\d+\s*[–-]\s*\d+\s*$/, '').trim();
      let name = label;
      if (sec && !label.toLowerCase().includes(sec.toLowerCase()) && !/^Part\s*B/i.test(label)) {
        name = label ? sec + ' ' + label : sec;
      }
      if (/^Part\s*B/i.test(label) && sec) name = sec;
      return [src.year ? src.year + ' 年' : '', name, src.qn ? '第 ' + src.qn + ' 题' : '']
        .filter(Boolean).join(' · ');
    },
    sourceHref(src) {
      if (!src || src.type === 'manual' || !src.year) return '';
      return 'index.html?y=' + src.year +
        (src.unitId ? '&u=' + encodeURIComponent(src.unitId) : '') + '&from=vocab';
    }
  };
  global.E2V = api;
})(window);
