/* 歪狗演化場：右邊那本自然習作。實驗課、成績單、基因。 */
(function () {
  'use strict';
  const S = window.WobblySim, L = window.WobblyLab, G = window.WobblyGame, A = window.WobblyArt, E = window.WobblyEvo;
  const $ = (id) => document.getElementById(id);
  const COL = ['#ee3f55', '#3f7fe0', '#23925a'];
  const h = (tag, at, ...kids) => { const e = document.createElement(tag); for (const k in at || {}) { if (k === 'on') e.onclick = at.on; else if (k === 'style') e.style.cssText = at[k]; else if (at[k] === true) e.setAttribute(k, ''); else if (at[k] !== false && at[k] != null) e.setAttribute(k, at[k]); } for (const c of kids.flat(5)) if (c != null && c !== false) e.append(c); return e; };
  const fill = (el, ...kids) => el.replaceChildren(...kids.flat(5).filter((c) => c != null && c !== false));
  const sv = (tag, at, text) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; return e; };
  let tab = 'lab', now = null, stamps = {};
  try { stamps = JSON.parse(localStorage.getItem('wobbly-lab') || '{}') || {}; } catch (e) { /* 存不了就算了 */ }

  const TABS = ['lab', 'chart', 'gene'];
  function open(t) { tab = t; for (const k of TABS) { $('t-' + k).setAttribute('aria-selected', k === t); $('t-' + k).tabIndex = k === t ? 0 : -1; $('p-' + k).hidden = k !== t; } refresh(); }
  TABS.forEach((k, i) => { $('t-' + k).onclick = () => open(k); $('t-' + k).onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: 2 }[e.key]; if (d) { const n = TABS[(i + d) % 3]; open(n); $('t-' + n).focus(); } }; });

  /* ---------- 實驗課 ---------- */
  function contents() {
    now = null;
    $('p-lab').replaceChildren(h('h2', {}, '先猜，再養狗'), h('p', {}, '每一課都真的養好幾批狗來比，跑出什麼就是什麼。'),
      h('ol', { class: 'lessons' }, L.LESSONS.map((x, i) => h('li', {}, h('button', { type: 'button', on: () => lesson(i) }, h('b', {}, '第' + '一二三四'[i] + '課'), h('span', {}, x.title), stamps[x.id] && h('em', {}, stamps[x.id] === 2 ? '猜對' : '做完'))))));
  }
  function lesson(i) {
    const x = L.LESSONS[i]; now = { i, x, pick: -1, run: null }; draw(); $('p-lab').scrollTop = 0; $('p-lab').querySelector('h2').focus({ preventScroll: true });
  }
  function draw() {
    const { i, x, pick, run } = now, end = run && run.done, o = end && run.out, right = pick === x.right;
    const arm = (a, k) => h('span', { class: 'arm', style: 'color:' + COL[k] }, a.k);
    fill($('p-lab'),
      h('button', { type: 'button', class: 'back', on: contents }, '← 目錄'),
      h('h2', { tabindex: -1 }, x.title),
      !end && h('p', {}, x.q),
      !end && h('p', { class: 'arms' }, x.arms.map(arm)),
      !end && h('div', { class: 'guess', role: 'group', 'aria-label': '你猜' }, x.guess.map((g, k) => h('button', { type: 'button', disabled: !!run, 'aria-pressed': String(pick === k), on: () => { now.pick = k; start(); } }, h('b', {}, '甲乙丙'[k]), g))),
      !run && h('p', { class: 'small' }, '選一個答案，就開始養狗。'),
      run && h('figure', { id: 'plot' }),
      run && !end && h('p', { class: 'small', id: 'prog', role: 'status' }, ''),
      end && [
        h('p', { class: 'mark ' + (right ? 'ok' : 'no') }, h('b', {}, right ? '猜對了' : '沒猜中'), right ? x.guess[x.right] + '。' : `你猜「${x.guess[pick]}」，通常是「${x.guess[x.right]}」。`),
        h('p', {}, o.say),
        !o.usual && h('p', { class: 'odd' }, '咦，這次跟大多數時候不一樣。每批狗運氣不同，所以科學家不會只做一次。再做一次看看！'),
        h('section', { class: 'note' }, h('h3', {}, x.term), h('p', {}, x.why), h('p', {}, x.myth)),
        h('p', { class: 'small' }, '把那組狗放到操場上看：'),
        h('div', { class: 'row' }, x.arms.map((a, k) => h('button', { type: 'button', class: 'pen', style: 'color:' + COL[k], on: () => show(k) }, a.k))),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'go', on: () => (i < 3 ? lesson(i + 1) : contents()) }, i < 3 ? '下一課' : '回目錄'), h('button', { type: 'button', class: 'pen', on: start }, '換一批狗再做')),
      ]);
    if (run) plot(true);
  }
  function show(k) {
    const { x, run } = now, js = run.jobs.filter((j) => j.arm === k).sort((a, b) => a.med[L.GENS] - b.med[L.GENS]), j = js[js.length >> 1];
    G.borrow(j.evo, x.arms[k].k, x.arms[k].place || 'flat'); if (innerWidth < 900) scrollTo({ top: 0, behavior: 'smooth' });
  }
  // 每條細線是一批狗，看普通狗（中位數）跑多遠
  function plot(first) {
    const box = $('plot'); if (!box || !now || !now.run) return; const { x, run } = now;
    const W = Math.max(260, Math.min(480, box.clientWidth || 330)), H = 206, l = 34, b = 30, R = 98, top = Math.max(6, ...run.jobs.flatMap((j) => j.med)) * 1.08;
    const X = (g) => l + g / L.GENS * (W - l - R), Y = (v) => H - b - Math.max(0, v) / top * (H - b - 14);
    const g = sv('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': '各組普通狗每一屆的距離' });
    const step = top > 24 ? 10 : top > 11 ? 5 : 2;
    for (let v = 0; v < top; v += step) g.append(sv('line', { x1: l, x2: W - R, y1: Y(v), y2: Y(v), class: 'grid' }), sv('text', { x: l - 6, y: Y(v) + 5, 'text-anchor': 'end' }, v));
    for (const q of [0, 6, 12]) g.append(sv('text', { x: X(q), y: H - 9, 'text-anchor': 'middle' }, q === 6 ? '第 6 屆' : q));
    const ends = [];
    x.arms.forEach((a, k) => {
      const js = run.jobs.filter((j) => j.arm === k);
      for (const j of js) if (j.med.length) g.append(sv('polyline', { points: j.med.map((v, q) => X(q) + ',' + Y(v)).join(' '), fill: 'none', stroke: COL[k], 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-opacity': 0.75 }));
      ends.push({ k, y: Y(L.mid(js.map((j) => j.med[j.med.length - 1] || 0))) });
    });
    ends.sort((p, q) => p.y - q.y); ends.forEach((e, i) => { if (i) e.y = Math.max(e.y, ends[i - 1].y + 19); }); const over = ends[ends.length - 1].y - (H - b); if (over > 0) for (const e of ends) e.y -= over;
    const n = Math.max(1, ...run.jobs.map((j) => j.med.length)) - 1;
    for (const e of ends) g.append(sv('text', { x: X(n) + 8, y: e.y + 5, fill: COL[e.k], class: 'lab' }, x.arms[e.k].k));
    box.replaceChildren(g, h('figcaption', {}, '普通狗跑幾公尺。每組養 3 批，一條線一批。'));
    const p = $('prog'); if (p) p.textContent = `養狗中，第 ${n} 屆，共 ${L.GENS} 屆`;
    if (first) seen = -1;
  }
  let seen = -1;
  // 養狗不跟著畫面更新跑：畫面慢的電腦也不會拖住實驗。每次算的時間跟畫一格差不多，就讓一下
  let share = 12, lastTick = 0; const bell = new MessageChannel(); let going = false;
  bell.port1.onmessage = () => { going = false; work(); };
  const ring = () => { if (!going) { going = true; bell.port2.postMessage(0); } };
  function start() { now.run = new L.Run(now.x, (Math.random() * 1e9) | 0); draw(); ring(); }
  function work() {
    const me = now; if (!me || !me.run || me.run.done) return;
    if (!me.run.work(share)) { ring(); return; }
    const { x, pick } = me; stamps[x.id] = pick === x.right ? 2 : Math.max(1, stamps[x.id] || 0);
    try { localStorage.setItem('wobbly-lab', JSON.stringify(stamps)); } catch (e) { /* 同上 */ }
    draw(); const t = $('p-lab').querySelector('.mark'); if (t && tab === 'lab') t.scrollIntoView({ block: 'nearest' });
  }

  function tick() {
    const t = performance.now(); share = Math.max(12, Math.min(60, (t - lastTick) * 0.6)); lastTick = t;
    if (!now || !now.run || now.run.done) return;
    const c = now.run.jobs.reduce((a, j) => a + j.med.length, 0); if (c !== seen) { plot(false); seen = c; }
  }

  /* ---------- 成績單 ---------- */
  function chart() {
    const cv = $('chart'), W = cv.clientWidth || 320, H = 250, d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d;
    const c = cv.getContext('2d'); c.scale(d, d); const hs = G.history.slice(-40), from = G.history.length - hs.length, base = G.evo.gen - G.history.length + (G.evo.done ? 1 : 0);
    const top = Math.max(6, ...hs.flat()) * 1.08, l = 34, n = Math.max(8, hs.length), X = (i) => l + (i + 0.5) / n * (W - l - 8), Y = (v) => H - 30 - Math.max(0, v) / top * (H - 44);
    c.font = '15px ' + A.FONT; c.fillStyle = A.INK; c.strokeStyle = '#cfe6cf'; c.lineWidth = 1.5; const st = top > 24 ? 10 : top > 11 ? 5 : 2;
    c.textAlign = 'right'; for (let v = 0; v < top; v += st) { c.beginPath(); c.moveTo(l, Y(v)); c.lineTo(W, Y(v)); c.stroke(); c.fillText(v, l - 6, Y(v) + 5); }
    c.fillStyle = 'rgba(63,127,224,.5)'; hs.forEach((r, i) => r.forEach((v, k) => { A.circ(c, X(i) + (A.hash(k * 7) - 0.5) * Math.min(14, W / n * 0.6), Y(v), 2.6); c.fill(); }));
    c.strokeStyle = A.RED; c.lineWidth = 3.5; c.lineJoin = c.lineCap = 'round'; c.beginPath(); hs.forEach((r, i) => c.lineTo(X(i), Y(L.mid(r)))); c.stroke();
    c.fillStyle = A.INK; c.textAlign = 'center'; const e = Math.max(1, Math.ceil(n / 5)); hs.forEach((_, i) => { if (i % e === 0) c.fillText(Math.max(0, base + from + i), X(i), H - 9); });
    const N = $('chartnote'); N.replaceChildren();
    if (!hs.length) { N.append('這屆還沒跑完，等一下就有第一排點。'); return; }
    const a = L.mid(hs[0]), z = L.mid(hs[hs.length - 1]);
    N.append(h('span', { class: 'dotkey' }), '一點是一隻狗，', h('span', { class: 'linekey' }), `紅線是排中間的普通狗。普通狗從 ${G.meters(a)} 到 ${G.meters(z)}。`, h('br'), hs.length > 3 ? '看最底下：再怎麼會跑的一屆，還是有狗跌倒，因為每屆都有新的突變。' : '多跑幾屆，看整片點往哪裡移。');
  }

  /* ---------- 基因 ---------- */
  const WORD = { freq: ['腳步快慢', '慢', '快'], hipB: ['後腿站姿', '往後', '往前'], hipF: ['前腿站姿', '往後', '往前'], ampB: ['後腿跨多大', '小步', '大步'], ampF: ['前腿跨多大', '小步', '大步'], kneeB: ['後膝蓋', '直', '彎'], kneeF: ['前膝蓋', '直', '彎'], liftB: ['後腳抬多高', '拖地', '高抬'], liftF: ['前腳抬多高', '拖地', '高抬'], kphB: ['後腳抬腳時機', '早', '晚'], kphF: ['前腳抬腳時機', '早', '晚'], lrB: ['兩隻後腿', '一起動', '輪流動'], lrF: ['兩隻前腿', '一起動', '輪流動'], fb: ['前後腿錯開', '早', '晚'], pitchHip: ['快跌倒時腿怎麼救', '反著', '順著'], pitchKnee: ['快跌倒時膝蓋怎麼救', '反著', '順著'], spin: ['轉太快時怎麼救', '反著', '順著'], feel: ['踩到地就調步伐', '反著', '順著'], neck: ['頭', '低頭', '抬頭'] };
  let dog = null, edit = null, picked = false;
  function gene() {
    const P = $('p-gene'); if (!picked) dog = G.champ || G.evo.pop[0]; if (!edit || edit.of !== dog) edit = { of: dog, genes: Float64Array.from(dog.genes), res: '' };
    const dad = dog.dad, diff = S.GENES.map((g, i) => [i, dad ? dog.genes[i] - dad.genes[i] : 0]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    const moved = diff.filter((d) => Math.abs(d[1]) > 0.02), pic = h('canvas', { width: 260, height: 190, 'aria-hidden': 'true' }), name = h('b', {});
    const show = [...new Set([...diff.slice(0, dad ? 4 : 0).map((d) => d[0]), 0, 3, 7, 11, 18])].slice(0, 7);
    G.naming(name, dog); G.portrait(pic, dog, null, dog === G.champ, 'proud');
    const go = h('button', { type: 'button', class: 'go', disabled: true, on: () => { edit.res = '比賽中…'; res.textContent = edit.res; const who = edit; G.fight(dog, edit.genes, (a, b) => { who.res = `原版 ${G.meters(a)}，改過的 ${G.meters(b)}。` + (b > a + 0.3 ? '這個突變有用，牠的小孩可能會變多。' : b < a - 0.3 ? '這個突變有害。亂改通常會變差，好突變很少見。' : '這個突變沒什麼影響，很多突變都這樣。'); res.textContent = who.res; }); if (innerWidth < 900) scrollTo({ top: 0, behavior: 'smooth' }); } }, '跟原版單挑');
    const res = h('p', { role: 'status' }, edit.res);
    const can = () => { go.disabled = edit.genes.every((v, i) => Math.abs(v - dog.genes[i]) < 0.01); };
    P.replaceChildren(h('h2', {}, '這隻狗的基因'), h('div', { class: 'who' }, pic, h('p', {}, name, picked ? h('button', { type: 'button', class: 'pen', on: () => { picked = false; gene(); } }, '看冠軍') : '想看別隻？去戳牠一下。')),
      h('p', {}, '每隻狗有 19 個基因，決定怎麼走路，出生後就不會變。', dad ? (moved.length ? `牠跟阿爸有 ${moved.length} 個不一樣，灰色記號是阿爸的位置。` : '牠的基因跟阿爸幾乎一樣。') : '牠是路邊撿來的，爸媽不詳。'),
      h('div', { class: 'genes' }, show.map((i) => { const [k] = S.GENES[i], w = WORD[k], inp = h('input', { type: 'range', id: 'g-' + k, min: 0, max: 1, step: 0.01, value: edit.genes[i], 'aria-label': w[0] }); inp.oninput = () => { edit.genes[i] = +inp.value; can(); };
        return h('label', {}, h('b', {}, w[0], dad && Math.abs(dog.genes[i] - dad.genes[i]) > 0.02 && h('em', {}, '突變')), h('span', {}, h('i', {}, w[1]), h('span', { class: 'track' }, dad && h('u', { style: `left:${dad.genes[i] * 100}%` }), inp), h('i', {}, w[2]))); })),
      h('div', { class: 'row' }, go, h('button', { type: 'button', class: 'pen', on: () => { edit = null; gene(); } }, '改回來')), res);
    can();
  }

  function refresh() { if (tab === 'chart') chart(); if (tab === 'gene') gene(); if (tab === 'lab') plot(true); }
  // 玩家正在改基因時，不要因為換屆把滑桿抽走
  const busy = () => edit && edit.of === dog && !edit.genes.every((v, i) => Math.abs(v - dog.genes[i]) < 0.01);
  window.WobblyBook = { tick, changed() { if (tab === 'chart') chart(); if (tab === 'gene' && !picked && !busy() && !G.dueling) gene(); }, pick(d) { if (tab !== 'gene') return; picked = true; dog = d; gene(); } };
  window.addEventListener('resize', () => { if (tab !== 'gene') refresh(); });
  contents(); open('lab');
})();
