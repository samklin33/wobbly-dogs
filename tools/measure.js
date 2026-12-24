// 不開畫面量演化有沒有真的變好： node tools/measure.js [幾個種子] [幾代] [場地] [腿] [身] [頭]
const { Evo } = require('../js/evo.js');
const [seeds = 6, gens = 25, terrain = 'flat', leg = 1, body = 1, head = 1] = process.argv.slice(2);
const PAUSE = 1.6; // 每屆之間畫面會停的秒數
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
const cols = [0, 1, 2, 4, 6, 8, 12, 16, 20, 25, 30, 40].filter((g) => g < gens);
let up = 0, mup = 0, m0 = [], m60 = [], at60 = [], g0 = [], last = [], cpu = Date.now(), simT = 0;
console.log('冠軍距離(公尺)，第 N 代：', cols.join(' / '));
for (let s = 1; s <= +seeds; s++) {
  const e = new Evo(s * 7919, { leg: +leg, body: +body, head: +head }, terrain);
  const row = [], mids = [], why = {}; let clock = 0, minute = null, bestSoFar = 0;
  for (let g = 0; g < +gens; g++) {
    while (!e.step());
    clock += e.t + PAUSE; simT += e.t;
    const best = Math.max(...e.pop.map((d) => d.dist));
    if (clock <= 60 || g === 0) minute = { g, best: Math.max(bestSoFar, best), mid: med(e.pop.map((d) => d.dist)) };
    bestSoFar = Math.max(bestSoFar, best);
    if (g === 0) for (const d of e.pop) why[d.sim.out || 'ok'] = (why[d.sim.out || 'ok'] || 0) + 1;
    row.push(e.champ.dist); mids.push(med(e.pop.map((d) => d.dist)));
    if (g < gens - 1) e.next();
  }
  g0.push(row[0]); at60.push(minute.best); last.push(row[row.length - 1]);
  m0.push(mids[0]); m60.push(minute.mid); if (minute.mid > mids[0] + 1) mup++;
  if (minute.best > row[0] * 1.5 && minute.best > row[0] + 1) up++;
  console.log(`seed ${s}:`, cols.map((c) => row[c].toFixed(1)).join(' / '), `| 中位 ${mids[0].toFixed(1)}→${mids[mids.length - 1].toFixed(1)} | 看一分鐘=第${minute.g}代 ${minute.best.toFixed(1)}m | 第0代`, JSON.stringify(why));
}
console.log(`中位數：第0代 ${med(g0).toFixed(2)}m，看一分鐘 ${med(at60).toFixed(2)}m，最後 ${med(last).toFixed(2)}m；一分鐘內明顯變好 ${up}/${seeds}`);
console.log(`整群中位狗：第0代 ${med(m0).toFixed(2)}m → 看一分鐘 ${med(m60).toFixed(2)}m，進步超過 1m 的種子 ${mup}/${seeds}`);
console.log(`模擬 ${simT.toFixed(0)}s 花了 ${((Date.now() - cpu) / 1000).toFixed(1)}s`);
