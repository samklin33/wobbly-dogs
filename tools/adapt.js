// 先在操場練 15 代，再突然換環境，看會不會重新適應： node tools/adapt.js [幾個種子]
const { Evo } = require('../js/evo.js');
const seeds = +(process.argv[2] || 6);
const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
const mid = (e) => med(e.pop.map((d) => d.dist));
const run = (e) => { while (!e.step()); };
for (const [name, form, place] of [['小山丘', null, 'hills'], ['溜冰場', null, 'ice'], ['廟口階梯', null, 'stairs'], ['長頸鹿腿', { leg: 1.8 }], ['柯基腿', { leg: 0.5 }], ['西瓜頭', { head: 2.4 }], ['法國麵包', { body: 2 }]]) {
  const a = [], b = [], c = []; let ok = 0;
  for (let s = 1; s <= seeds; s++) {
    const e = new Evo(s * 101, {}, 'flat');
    for (let g = 0; g < 15; g++) { run(e); e.next(); }
    run(e); a.push(mid(e)); e.next();
    e.change(form, place); run(e); b.push(mid(e));
    for (let g = 0; g < 10; g++) { e.next(); run(e); }
    c.push(mid(e)); if (c[c.length - 1] > b[b.length - 1] * 1.2) ok++;
  }
  console.log(`${name}：中位狗 換之前 ${med(a).toFixed(1)}m → 剛換 ${med(b).toFixed(1)}m → 再練 10 代 ${med(c).toFixed(1)}m（${ok}/${seeds} 個種子進步兩成以上）`);
}
