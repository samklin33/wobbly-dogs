// 亂戳亂推，確認物理不會爆炸、被推也拿不到成績： node tools/smash.js
const S = require('../js/sim.js');
const r = S.rng(42); let ufo = 0, gap = 0, top = 0, runs = 0, stolen = 0, nan = 0;
for (const k of S.TERRAINS) { const T = S.makeTerrain(k);
  for (let n = 0; n < 60; n++) {
    const g = Array.from({ length: S.NG }, () => r()), f = { leg: 0.5 + r() * 1.3, body: 0.6 + r() * 1.4, head: 0.6 + r() * 1.8 }, d = S.makeDog(g, f, T); runs++;
    const rough = n % 2; let hand = 0;
    for (let i = 0; i < 960; i++) {
      if (rough && i % 11 === 0 && S.poke(d, d.torso.x, d.torso.y, r() * 9 - 2, r() * 6 - 1, 0.5)) hand++;
      const before = d.dist; S.step(d, T); if (d.poked > 0 && d.dist > before) stolen++;
      top = Math.max(top, d.dist / Math.max(1, d.t));
      if (d.bodies.some((b) => !isFinite(b.x + b.y + b.a))) nan++;
      for (const j of d.joints) { const a = j.A, b = j.B; gap = Math.max(gap, Math.hypot(a.x + Math.cos(a.a) * j.ax - Math.sin(a.a) * j.ay - b.x - Math.cos(b.a) * j.bx + Math.sin(b.a) * j.by, a.y + Math.sin(a.a) * j.ax + Math.cos(a.a) * j.ay - b.y - Math.sin(b.a) * j.bx - Math.cos(b.a) * j.by)); }
    }
    if (d.out === 'ufo') ufo++;
  }
}
console.log({ runs, ufo, nan, 最大關節脫開公尺: +gap.toFixed(3), 最快平均速度: +top.toFixed(2), 被推時偷到成績的次數: stolen });
