/* 歪狗演化場：實驗課。每一課都真的養狗來比，不是播動畫；結論看當次的數字寫。 */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const S = node ? require('./sim.js') : root.WobblySim, E = node ? require('./evo.js') : root.WobblyEvo;
  const GENS = 12, REPS = 3;
  const mid = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
  const m = (x) => (Math.abs(x) < 0.05 ? 0 : x).toFixed(1);

  /** 讓一組基因在某個場地單獨跑一次 */
  function trial(genes, form, place) {
    const T = S.makeTerrain(place), d = S.makeDog(genes, form, T);
    for (let i = 0; i < E.LIMIT / S.DT && !d.out; i++) S.step(d, T);
    return d.dist;
  }

  const LESSONS = [
    {
      id: 'select', title: '沒人教，狗為什麼會跑？',
      q: '兩邊一開始是同一批笨狗，也一樣會突變。差別只有一個：誰可以生小孩。十二屆後，抽籤組會怎樣？',
      arms: [{ k: '跑贏的生', rule: {} }, { k: '抽籤決定', rule: { select: 'random' } }],
      guess: ['一樣會越跑越遠', '會進步，只是比較慢', '幾乎沒有進步'], right: 2,
      holds: (v) => v[0] - v[1] > 3 && v[1] < 2,
      say: (v) => `跑贏組的普通狗跑 ${m(v[0])} 公尺，抽籤組只有 ${m(v[1])} 公尺。`,
      term: '天擇 selection',
      why: '突變是亂變的，沒有方向。是「誰留下後代」把有用的變化一代一代留住。',
      myth: '沒有一隻狗在比賽中變強，牠一輩子的基因都沒變。變的是下一屆有哪些狗。',
    },
    {
      id: 'goal', title: '改成比誰不跌倒',
      q: '跑太快會跌，那改規則：不比遠了，撐最久沒跌倒的可以生小孩。十二屆後，狗會變成怎樣？',
      arms: [{ k: '比誰遠', rule: {} }, { k: '比誰不跌倒', rule: { goal: 'stand' } }],
      guess: ['跑得又穩又遠', '跑得慢，但很穩', '乾脆不跑了'], right: 2,
      holds: (v) => v[0] > 3 && Math.abs(v[1]) < 1,
      say: (v, d) => `改規則後，普通狗只走了 ${m(v[1])} 公尺，可是 32 隻裡大約有 ${d.up[1]} 隻沒跌倒。規則完全達成！`,
      term: '獎勵漏洞 reward hacking',
      why: '演化只認得你給的規則，不懂你心裡想要什麼。站著不動是最簡單的滿分。',
      myth: '這不是狗才會。訓練 AI 也一樣：有個賽艇 AI 發現一直繞圈撿分數，比跑完比賽還划算。',
    },
    {
      id: 'mutate', title: '突變越多越好嗎？',
      q: '突變會帶來新招式。那不突變、突變一點點、突變超多，哪一組的普通狗跑最遠？',
      arms: [{ k: '不突變', rule: { mut: 0 } }, { k: '一點點', rule: {} }, { k: '超多', rule: { mut: 6 } }],
      guess: ['不突變，才不會變壞', '一點點', '超多，新招最多'], right: 1,
      holds: (v) => v[1] > v[0] && v[1] > v[2],
      say: (v, d) => `普通狗分別跑 ${v.map(m).join('、')} 公尺。超多組的冠軍其實有 ${m(d.best[2])} 公尺，但牠的小孩常常學不到。`,
      term: '突變率 mutation rate',
      why: '不突變，全村很快變成同一隻狗，再也沒有新招。突變太多，好招式又傳不下去。',
      myth: '這叫「探索」和「利用」的拉扯，調 AI 的學習速度也常遇到同一件事。',
    },
    {
      id: 'place', title: '操場冠軍去溜冰',
      q: '一組在操場練，一組在溜冰場練。把操場冠軍抓去溜冰場比，牠會怎樣？',
      arms: [{ k: '操場練的', rule: {}, place: 'flat' }, { k: '溜冰場練的', rule: {}, place: 'ice' }],
      guess: ['冠軍到哪都是冠軍', '成績掉一截', '滑起來反而更遠'], right: 1, swap: true,
      holds: (v, d) => d.away[0] < d.home[0] * 0.85,
      say: (v, d) => `操場冠軍在家跑 ${m(d.home[0])} 公尺，到溜冰場剩 ${m(d.away[0])} 公尺。溜冰場冠軍在那裡跑 ${m(d.home[1])} 公尺${d.home[1] > d.away[0] ? '，贏過外來的' : '，這次沒贏過外來的'}。`,
      term: '適應 adaptation',
      why: '沒有「最強的狗」，只有「最適合這裡的狗」。環境換了，原本的優點可能變成缺點。',
      myth: 'AI 也會這樣：在練習題上很強，換成沒看過的情況就變差，叫作分布偏移。',
    },
  ];

  /** 一次實驗：每組 REPS 批狗，各組同一批用同一個起點。work(ms) 做一小段，做完回傳 true */
  class Run {
    constructor(lesson, seed) {
      this.lesson = lesson; this.form = { leg: 1, body: 1, head: 1 }; this.jobs = [];
      lesson.arms.forEach((a, arm) => { for (let rep = 0; rep < REPS; rep++) this.jobs.push({ arm, rep, med: [], evo: new E.Evo(seed + rep * 977, this.form, a.place || 'flat', Object.assign({ plain: true }, a.rule)) }); });
      this.at = 0; this.done = false; this.out = null;
    }
    get progress() { return this.jobs.reduce((a, j) => a + j.med.length, 0) / (this.jobs.length * (GENS + 1)); }
    work(ms) {
      const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()), until = now() + ms;
      while (!this.done && now() < until) {
        const j = this.jobs[this.at];
        for (let i = 0; i < 40 && !j.evo.done; i++) j.evo.step();
        if (!j.evo.done) continue;
        j.med.push(mid(j.evo.pop.map((d) => d.dist)));
        if (j.med.length <= GENS) j.evo.next();
        this.at = (this.at + 1) % this.jobs.length; // 輪流跑，圖上的線會一起長
        if (this.jobs.every((x) => x.med.length > GENS)) this.finish();
      }
      return this.done;
    }
    finish() {
      const L = this.lesson, per = (f) => L.arms.map((_, a) => mid(this.jobs.filter((j) => j.arm === a).map(f)));
      const d = { up: per((j) => j.evo.pop.filter((x) => !x.sim.out || x.sim.out === 'bored').length), best: per((j) => Math.max(...j.evo.pop.map((x) => x.dist))) };
      if (L.swap) {
        for (const j of this.jobs) { j.home = trial(j.evo.champ.genes, this.form, L.arms[j.arm].place); j.away = trial(j.evo.champ.genes, this.form, L.arms[1 - j.arm].place); }
        d.home = per((j) => j.home); d.away = per((j) => j.away);
      }
      const v = per((j) => j.med[GENS]);
      this.out = { v, d, usual: L.holds(v, d), say: L.say(v, d) }; this.done = true;
    }
  }

  const api = { LESSONS, Run, GENS, REPS, trial, mid };
  if (node) module.exports = api; else root.WobblyLab = api;
})(typeof self !== 'undefined' ? self : this);
