// node test/lab.test.js [從第幾批] [到第幾批]：實驗課的結論是不是大多數時候都成立
const { LESSONS, Run } = require('../js/lab.js');
const [, , a = 1, b = 7, only] = process.argv; let bad = 0;
for (const L of LESSONS) {
  if (only && L.id !== only) continue;
  let ok = 0; const t = Date.now(), says = [];
  for (let s = +a; s < +b; s++) { const r = new Run(L, s * 10007); while (!r.work(1e4)); if (r.out.usual) ok++; else says.push(r.out.say); if (s === +a) says.push('例：' + r.out.say); }
  const n = b - a; console.log(`${L.id}: ${ok}/${n} 次符合課文，每次 ${((Date.now() - t) / n / 1000).toFixed(1)} 秒`); says.forEach((x) => console.log('   ', x)); if (ok < n * 0.75) bad++;
}
process.exit(bad ? 1 : 0);
