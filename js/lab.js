/* 歪狗演化場：實驗課。每一課都真的訓練好幾批機器狗來比，不是播動畫；結論看當次的數字寫。 */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const S = node ? require('./sim.js') : root.WobblySim, E = node ? require('./evo.js') : root.WobblyEvo;
  const GENS = 12, REPS = 3;
  const mid = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
  const m = (x) => (Math.abs(x) < 0.05 ? 0 : x).toFixed(1);

  /** 讓一組參數在某個場地單獨跑一次；mu 可以另外指定地板滑度 */
  function trial(genes, form, place, mu) {
    const T = S.makeTerrain(place); if (mu) T.mu = mu; const d = S.makeDog(genes, form, T);
    for (let i = 0; i < E.LIMIT / S.DT && !d.out; i++) S.step(d, T);
    return d.dist;
  }

  const FLOORS = [0.15, 0.25, 0.4, 0.6]; // 考試用的地板滑度
  const LESSONS = [
    {
      id: 'select', title: '沒人寫走路程式，為什麼會跑？',
      q: '兩組一開始是同一批亂動的機器狗，每一代也都會隨機亂調參數。差別只有一個：複製誰的參數。十二代後，抽籤組會怎樣？',
      arms: [{ k: '複製跑最遠的', rule: {} }, { k: '抽籤決定', rule: { select: 'random' } }],
      guess: ['一樣會越跑越遠', '會進步，只是比較慢', '幾乎沒有進步'], right: 2,
      holds: (v) => v[0] - v[1] > 3 && v[1] < 2,
      say: (v) => `挑過的那組，中間那隻跑 ${m(v[0])} 公尺，抽籤組${v[1] < 0.3 ? '幾乎還在原地' : `只有 ${m(v[1])} 公尺`}。`,
      term: '演化搜尋 evolutionary search',
      why: '亂調沒有方向，有好有壞。是「留下跑得遠的」把好的參數一代一代存下來。',
      real: '這招是跟生物的天擇學的。真的機器狗現在多半用強化學習，方法不同，但一樣是在模擬器裡試很多次、把有用的留下來。',
    },
    {
      id: 'goal', title: '改成比誰不跌倒',
      q: '機器狗很貴，摔了要賠。那改規則：不比遠了，撐最久沒跌倒的拿高分。十二代後會變成怎樣？',
      arms: [{ k: '比誰遠', rule: {} }, { k: '比誰不跌倒', rule: { goal: 'stand' } }],
      guess: ['跑得又穩又遠', '跑得慢，但很穩', '乾脆不跑了'], right: 2,
      holds: (v) => v[0] > 3 && Math.abs(v[1]) < 1,
      say: (v, d) => `改規則後，中間那隻${Math.abs(v[1]) < 0.3 ? '幾乎沒動' : `只走了 ${m(v[1])} 公尺`}，可是 32 隻裡大約有 ${d.up[1]} 隻沒跌倒。規則完全達成！`,
      term: '獎勵漏洞 reward hacking',
      why: '電腦只看你給的分數，不懂你心裡想要什麼。站著不動是最簡單的滿分。',
      real: '有個玩賽艇的 AI 發現一直繞圈撿分數，比跑完比賽還划算。所以設計分數常常比寫程式還難。',
    },
    {
      id: 'mutate', gens: 20, title: '參數要調多大力？',
      q: '每次複製參數都會加一點亂數。完全不加、加一點點、加超多，二十代後哪一組的中間那隻跑最遠？',
      arms: [{ k: '不亂調', rule: { mut: 0 } }, { k: '一點點', rule: {} }, { k: '超多', rule: { mut: 6 } }],
      guess: ['不亂調，才不會變壞', '一點點', '超多，新招最多'], right: 1,
      holds: (v) => v[1] > v[0] && v[1] > v[2],
      say: (v, d) => `中間那隻分別跑 ${v.map(m).join('、')} 公尺。超多組的冠軍其實有 ${m(d.best[2])} 公尺，但複製給下一代時常常被調壞。`,
      term: '探索與利用 exploration vs exploitation',
      why: '不亂調，大家很快變成同一隻，再也沒有新招。調太多，好招式又留不下來。',
      real: '訓練 AI 時的學習率、隨機嘗試的比例，也是在找這個剛剛好。',
    },
    {
      id: 'place', title: '換到打蠟地板上',
      q: '一組在止滑墊上練，一組在打蠟地板上練。把止滑墊冠軍的程式原封不動搬到打蠟地板，會怎樣？',
      arms: [{ k: '止滑墊練的', rule: {}, place: 'flat' }, { k: '打蠟地板練的', rule: {}, place: 'ice' }],
      guess: ['冠軍到哪都是冠軍', '成績掉一截', '滑起來反而更遠'], right: 1, swap: true,
      holds: (v, d) => d.away[0] < d.home[0] * 0.85,
      say: (v, d) => `止滑墊冠軍在家跑 ${m(d.home[0])} 公尺，到打蠟地板剩 ${m(d.away[0])} 公尺。打蠟地板冠軍在那裡跑 ${m(d.home[1])} 公尺${d.home[1] > d.away[0] ? '，贏過外來的' : '，這次沒贏過外來的'}。`,
      term: '模擬與現實的落差 sim-to-real gap',
      why: '參數會剛好適合練習的那塊地板。地板一換，原本的優點可能變成缺點。',
      real: '真的機器狗也怕這個：在電腦裡跑得很漂亮，搬到真的地板上就摔。電腦裡的摩擦力、重量、馬達，永遠跟現實差一點。',
    },
    {
      id: 'mix', title: '那地板一直換呢？',
      q: '這次一組永遠在止滑墊上練，另一組的跑道用滑度不同的地板拼成，每一代重拼，範圍慢慢放寬。最後兩邊各派前五名，去考四種整片一樣滑的地板，誰跑得遠？',
      arms: [{ k: '只練止滑墊', rule: {} }, { k: '地板一直換', rule: { floor: 'mix' } }],
      guess: ['只練止滑墊，基本功扎實', '地板一直換', '差不多'], right: 1, exam: true,
      holds: (v, d) => d.exam[1] > d.exam[0] * 1.03,
      say: (v, d) => `四種地板平均下來，只練止滑墊的跑 ${m(d.exam[0])} 公尺，地板一直換的 ${m(d.exam[1])} 公尺。${d.grip[0] > d.grip[1] ? `不過回到止滑墊上，是 ${m(d.grip[0])} 比 ${m(d.grip[1])}，專門練的還是比較快。` : ''}`,
      term: '領域隨機化 domain randomization',
      why: '每一步都可能踩到不一樣的地板，只適合某一種地板的招式就活不下來，留下來的是到哪都還能跑的。',
      real: '這是機器狗從模擬器搬到現實常用的方法：地板、重量、馬達力氣全部隨機亂改，練到現實只像是「又換了一種」。代價是在單一地板上通常沒那麼快。',
    },
  ];

  /** 一次實驗：每組 REPS 批，各組同一批用同一個起點。work(ms) 做一小段，做完回傳 true */
  class Run {
    constructor(lesson, seed) {
      this.lesson = lesson; this.gens = lesson.gens || GENS; this.form = { leg: 1, body: 1, head: 1 }; this.jobs = [];
      lesson.arms.forEach((a, arm) => { for (let rep = 0; rep < REPS; rep++) this.jobs.push({ arm, rep, med: [], evo: new E.Evo(seed + rep * 977, this.form, a.place || 'flat', Object.assign({ plain: true }, a.rule)) }); });
      this.at = 0; this.done = false; this.out = null;
    }
    get progress() { return this.jobs.reduce((a, j) => a + j.med.length, 0) / (this.jobs.length * (this.gens + 1)); }
    work(ms) {
      const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()), until = now() + ms;
      while (!this.done && now() < until) {
        const j = this.jobs[this.at];
        for (let i = 0; i < 40 && !j.evo.done; i++) j.evo.step();
        if (!j.evo.done) continue;
        j.med.push(mid(j.evo.pop.map((d) => d.dist)));
        if (j.med.length <= this.gens) j.evo.next();
        this.at = (this.at + 1) % this.jobs.length; // 輪流跑，圖上的線會一起長
        if (this.jobs.every((x) => x.med.length > this.gens)) this.finish();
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
      if (L.exam) {
        const avg = (a) => a.reduce((x, y) => x + y) / a.length; // 每組派前五名去考，只考一隻運氣成分太大
        for (const j of this.jobs) { const five = j.evo.rank.slice(0, 5).map((x) => x.genes), on = (mu) => avg(five.map((g) => trial(g, this.form, 'flat', mu))); j.exam = avg(FLOORS.map(on)); j.grip = on(1); }
        d.exam = per((j) => j.exam); d.grip = per((j) => j.grip);
      }
      const v = per((j) => j.med[this.gens]);
      this.out = { v, d, usual: L.holds(v, d), say: L.say(v, d) }; this.done = true;
    }
  }

  const api = { LESSONS, Run, GENS, REPS, trial, mid };
  if (node) module.exports = api; else root.WobblyLab = api;
})(typeof self !== 'undefined' ? self : this);
