/* 歪狗演化場：天擇、取名、長相遺傳。一樣不碰畫面。 */
(function (root) {
  'use strict';
  const S = typeof module !== 'undefined' && module.exports ? require('./sim.js') : root.WobblySim;

  const POP = 32, LIMIT = 8;

  const NAME = ['布丁', '阿嚕', '饅頭', '鹹酥雞', '米血', '芋圓', '滷蛋', '阿肥', '豆花', '貢丸', '麻糬', '碗粿', '油條', '地瓜球', '香腸', '黑輪', '肉圓', '仙草', '蛋餅', '阿呆', '旺財', '來福', '小籠包', '控肉', '鳳梨酥', '蔥抓餅', '甜不辣', '菜頭', '土豆', '珍奶', '麵線', '刈包'];
  const PRE = ['暴衝', '腿軟', '迷路', '沒睡飽', '自信', '想回家', '愛面子', '剛吃飽', '佛系', '假會', '崩潰', '落漆', '逆風', '有點急', '不甘願', '隔壁', '裝死', '超時工作', '三分鐘熱度', '嘴硬'];
  const EARS = 4, TAILS = 4, MARKS = 5, FURS = 8;

  const pick = (r, a) => a[(r() * a.length) | 0];
  const cl = (v) => v < 0 ? -v * 0.5 : v > 1 ? Math.max(0, 1 - (v - 1) * 0.5) : v;

  function newLook(r) {
    return { fur: (r() * FURS) | 0, fur2: (r() * FURS) | 0, ear: (r() * EARS) | 0, tail: (r() * TAILS) | 0, mark: (r() * MARKS) | 0, brow: r(), snout: r(), fluff: r() };
  }
  function childLook(r, a, b) {
    const o = {};
    for (const k in a) o[k] = r() < 0.78 ? a[k] : b[k];
    if (r() < 0.1) o.fur2 = (r() * FURS) | 0;
    if (r() < 0.06) o.mark = (r() * MARKS) | 0;
    if (r() < 0.05) o.ear = (r() * EARS) | 0;
    if (r() < 0.05) o.tail = (r() * TAILS) | 0;
    if (r() < 0.03) o.fur = (r() * FURS) | 0;
    for (const k of ['brow', 'snout', 'fluff']) o[k] = Math.max(0, Math.min(1, o[k] + r.gauss() * 0.08));
    return o;
  }

  class Evo {
    // rule：做實驗用的規則。select 誰能生小孩、mut 突變幾倍、goal 比什麼、fresh 每屆都全部重抽
    constructor(seed, form, terrain, rule) {
      this.r = S.rng(seed);
      this.rule = Object.assign({ select: 'best', mut: 1, goal: 'far', plain: false }, rule);
      this.form = Object.assign({ leg: 1, body: 1, head: 1 }, form);
      this.T = S.makeTerrain(terrain || 'flat');
      this.gen = 0; this.uid = 0;
      this.shake = 0;             // 換環境後先放大突變，加快重新適應
      this.pop = [];
      for (let i = 0; i < POP; i++) this.pop.push(this.stray());
      this.start();
    }
    // 路邊撿來的狗：基因全亂數
    stray() {
      const r = this.r, g = new Float64Array(S.NG);
      for (let i = 0; i < S.NG; i++) { const u = r(); g[i] = r() < 0.85 ? 0.5 - 0.5 * Math.cos(Math.PI * u) : u; } // 偏極端，所以很會跌
      return { id: this.uid++, genes: g, look: newLook(r), sur: pick(r, NAME), pre: pick(r, PRE), nth: 1, born: this.gen, dad: null, mom: null, dist: 0, wins: 0 };
    }
    child(a, b, sigma) {
      const r = this.r, g = new Float64Array(S.NG), mix = r() < 0.45, few = r() < 0.5;
      for (let i = 0; i < S.NG; i++) {
        let v = a.genes[i];
        if (mix) { const u = r(); v += (b.genes[i] - v) * (u < 0.5 ? 0 : u * 1.1); }
        if (!few || r() < 0.3) v += r.gauss() * sigma;
        g[i] = cl(v);
      }
      return { id: this.uid++, genes: g, look: childLook(r, a.look, b.look), sur: a.sur, pre: pick(r, PRE), nth: a.nth + 1, born: this.gen, dad: a, mom: b === a ? null : b, dist: 0, wins: 0 };
    }
    start() {
      this.t = 0; this.done = false;
      for (const d of this.pop) { d.sim = S.makeDog(d.genes, this.form, this.T); d.fit = 0; }
    }
    // 跑一個固定時間步；整屆跑完回傳 true
    step() {
      if (this.done) { for (const d of this.pop) S.step(d.sim, this.T); return true; }
      this.t += S.DT;
      let alive = 0;
      for (const d of this.pop) { S.step(d.sim, this.T); if (!d.sim.out) alive++; }
      if (!alive || this.t >= LIMIT) this.finish();
      return this.done;
    }
    finish() {
      this.done = true;
      for (const d of this.pop) {
        d.dist = d.sim.dist; d.fit = this.score(d.sim);
        // 終點時還在跑的狗就停下來喘；被玩家碰過的成績已在 judge 裡扣掉
      }
      this.rank = this.pop.slice().sort((a, b) => b.fit - a.fit);
      this.champ = this.rank[0]; this.champ.wins++;
    }
    // 評審規則：比誰遠，或只看誰撐最久沒跌倒
    score(sim) {
      if (this.rule.goal === 'stand') return (sim.out && sim.out !== 'bored' ? sim.outT : LIMIT) - 0.02 * Math.abs(sim.dist);
      return S.fitness(sim);
    }
    next() {
      const r = this.r, R = this.rank, out = [];
      this.gen++;
      if (this.rule.plain) return this.nextPlain();
      if (this.champ.wins > 2) this.shake = Math.max(this.shake, 0.08); // 同一隻一直贏＝卡住了
    const s0 = Math.max(0.045, 0.15 * Math.pow(0.93, this.gen)), wild = this.shake; // wild 只給四成的小孩，其他的穩穩微調
      this.shake *= 0.72;
      const keep = 3;
      for (let i = 0; i < keep; i++) out.push(R[i]);
      const mu = 7;
      while (out.length < POP) {
        const a = R[Math.min(mu - 1, (Math.pow(r(), 1.7) * mu) | 0)], b = R[(r() * mu) | 0];
        out.push(this.child(a, b, s0 * Math.exp(r.gauss() * 0.6) + (out.length % 5 < 2 ? wild : 0)));
      }
      if (this.gen <= 4 || this.shake > 0.02) out[POP - 1] = this.stray();
      // 族譜只留 6 代，免得開整天吃光記憶體
      for (const d of out) { let p = d, n = 0; while (p && n++ < 6) p = p.dad; if (p) p.dad = null; d.mom = null; }
      this.pop = out; this.start();
    }
    // 對照實驗專用的換代：規則單純，各組只差一個條件
    nextPlain() {
      const r = this.r, R = this.rank, out = [], u = this.rule, best = u.select === 'best';
      if (best) out.push(R[0], R[1], R[2]);
      const s0 = Math.max(0.045, 0.15 * Math.pow(0.93, this.gen)) * u.mut;
      while (out.length < POP) {
        const a = best ? R[Math.min(6, (Math.pow(r(), 1.7) * 7) | 0)] : this.pop[(r() * POP) | 0], b = best ? R[(r() * 7) | 0] : this.pop[(r() * POP) | 0];
        out.push(this.child(a, b, s0));
      }
      for (const d of out) { d.dad = d.mom = null; }
      this.pop = out; this.start();
    }
    change(form, terrain) {
      if (form) Object.assign(this.form, form);
      if (terrain) this.T = S.makeTerrain(terrain);
      this.shake = 0.1;
      this.start();
    }
  }

  const fullName = (d) => d.pre + '的' + d.sur + (d.nth > 1 ? ' ' + zh(d.nth) + '世' : '');
  function zh(n) {
    const c = '零一二三四五六七八九';
    if (n < 10) return c[n];
    if (n < 20) return '十' + (n % 10 ? c[n % 10] : '');
    if (n < 100) return c[(n / 10) | 0] + '十' + (n % 10 ? c[n % 10] : '');
    return String(n);
  }

  const api = { POP, LIMIT, Evo, fullName, zh, newLook, NAME, PRE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WobblyEvo = api;
})(typeof self !== 'undefined' ? self : this);
