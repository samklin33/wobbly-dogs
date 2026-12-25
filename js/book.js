/* 歪狗演化場：右邊那本測試筆記。實驗課、感測器、成績、參數。 */
(function () {
  'use strict';
  const S = window.WobblySim, L = window.WobblyLab, G = window.WobblyGame, A = window.WobblyArt, E = window.WobblyEvo;
  const $ = (id) => document.getElementById(id);
  const COL = ['#d9480f', '#2458d3', '#0c8560'];
  const h = (tag, at, ...kids) => { const e = document.createElement(tag); for (const k in at || {}) { if (k === 'on') e.onclick = at.on; else if (k === 'style') e.style.cssText = at[k]; else if (at[k] === true) e.setAttribute(k, ''); else if (at[k] !== false && at[k] != null) e.setAttribute(k, at[k]); } for (const c of kids.flat(5)) if (c != null && c !== false) e.append(c); return e; };
  const fill = (el, ...kids) => el.replaceChildren(...kids.flat(5).filter((c) => c != null && c !== false));
  const sv = (tag, at, text) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; return e; };
  let tab = 'lab', now = null, stamps = {};
  try { stamps = JSON.parse(localStorage.getItem('wobbly-lab') || '{}') || {}; } catch (e) { /* 存不了就算了 */ }

  const TABS = ['lab', 'sense', 'chart', 'gene'];
  function open(t) { tab = t; for (const k of TABS) { $('t-' + k).setAttribute('aria-selected', k === t); $('t-' + k).tabIndex = k === t ? 0 : -1; $('p-' + k).hidden = k !== t; } refresh(); }
  TABS.forEach((k, i) => { $('t-' + k).onclick = () => open(k); $('t-' + k).onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: 3 }[e.key]; if (d) { const n = TABS[(i + d) % 4]; open(n); $('t-' + n).focus(); } }; });

  /* ---------- 實驗課 ---------- */
  function contents() {
    now = null;
    $('p-lab').replaceChildren(h('h2', {}, '先猜，再測試'), h('p', {}, '每一課都真的訓練好幾批機器狗來比，跑出什麼就是什麼。'),
      h('ol', { class: 'lessons' }, L.LESSONS.map((x, i) => h('li', {}, h('button', { type: 'button', on: () => lesson(i) }, h('b', {}, '第' + '一二三四五'[i] + '課'), h('span', {}, x.title), stamps[x.id] && h('em', {}, stamps[x.id] === 2 ? '猜對' : '做完'))))));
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
      !run && h('p', { class: 'small' }, '選一個答案，就開始訓練。'),
      run && h('figure', { id: 'plot' }),
      run && !end && h('p', { class: 'small', id: 'prog', role: 'status' }, ''),
      end && [
        h('p', { class: 'mark ' + (right && o.usual ? 'ok' : 'no') }, h('b', {}, !o.usual ? '這次例外' : right ? '猜對了' : '沒猜中'), !o.usual ? right ? '你猜的通常會對，但這次不是。' : `通常是「${x.guess[x.right]}」，但這次不是。` : right ? x.guess[x.right] + '。' : `你猜「${x.guess[pick]}」，通常是「${x.guess[x.right]}」。`),
        h('p', {}, o.say),
        !o.usual && h('p', { class: 'odd' }, '咦，這次跟大多數時候不一樣。每批的亂數不同，運氣也不同，所以實驗不能只做一次。再做一次看看！'),
        h('section', { class: 'note' }, h('h3', {}, x.term), h('p', {}, x.why), h('p', {}, x.real)),
        h('p', { class: 'small' }, '把那組放到跑道上看：'),
        h('div', { class: 'row' }, x.arms.map((a, k) => h('button', { type: 'button', class: 'pen', style: 'color:' + COL[k], on: () => show(k) }, a.k))),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'go', on: () => (i < 4 ? lesson(i + 1) : contents()) }, i < 4 ? '下一課' : '回目錄'), h('button', { type: 'button', class: 'pen', on: start }, '換一批再做')),
      ]);
    if (run) plot(true);
  }
  function show(k) {
    const { x, run } = now, js = run.jobs.filter((j) => j.arm === k).sort((a, b) => a.med[run.gens] - b.med[run.gens]), j = js[js.length >> 1];
    G.borrow(j.evo, x.arms[k].k, x.arms[k].place || 'flat'); if (innerWidth < 900) scrollTo({ top: 0, behavior: 'smooth' });
  }
  // 每條細線是一批，看中間那隻（中位數）跑多遠
  function plot(first) {
    const box = $('plot'); if (!box || !now || !now.run) return; const { x, run } = now;
    const W = Math.max(260, Math.min(480, box.clientWidth || 330)), H = 206, l = 34, b = 30, R = 16 + 16 * Math.max(5, ...x.arms.map((a) => a.k.length)), top = Math.max(6, ...run.jobs.flatMap((j) => j.med)) * 1.08;
    const X = (g) => l + g / run.gens * (W - l - R), Y = (v) => H - b - Math.max(0, v) / top * (H - b - 14);
    const g = sv('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': '各組中間那隻每一代的距離' });
    const step = top > 24 ? 10 : top > 11 ? 5 : 2;
    for (let v = 0; v < top; v += step) g.append(sv('line', { x1: l, x2: W - R, y1: Y(v), y2: Y(v), class: 'grid' }), sv('text', { x: l - 6, y: Y(v) + 5, 'text-anchor': 'end' }, v));
    for (const q of [0, run.gens / 2, run.gens]) g.append(sv('text', { x: X(q), y: H - 9, 'text-anchor': 'middle' }, q === run.gens / 2 ? `第 ${q} 代` : q));
    const ends = [];
    x.arms.forEach((a, k) => {
      const js = run.jobs.filter((j) => j.arm === k);
      for (const j of js) if (j.med.length) g.append(sv('polyline', { points: j.med.map((v, q) => X(q) + ',' + Y(v)).join(' '), fill: 'none', stroke: COL[k], 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-opacity': 0.75 }));
      ends.push({ k, y: Y(L.mid(js.map((j) => j.med[j.med.length - 1] || 0))) });
    });
    ends.sort((p, q) => p.y - q.y); ends.forEach((e, i) => { if (i) e.y = Math.max(e.y, ends[i - 1].y + 19); }); const over = ends[ends.length - 1].y - (H - b); if (over > 0) for (const e of ends) e.y -= over;
    const n = Math.max(1, ...run.jobs.map((j) => j.med.length)) - 1;
    for (const e of ends) g.append(sv('text', { x: X(n) + 8, y: e.y + 5, fill: COL[e.k], class: 'lab' }, x.arms[e.k].k));
    box.replaceChildren(g, h('figcaption', {}, '排在中間那隻跑幾公尺。每組訓練 3 批，一條線一批。'));
    const p = $('prog'); if (p) p.textContent = `訓練中，第 ${n} 代，共 ${run.gens} 代`;
    if (first) seen = -1;
  }
  let seen = -1;
  // 訓練不跟著畫面更新跑：畫面慢的電腦也不會拖住實驗。每次算的時間跟畫一格差不多，就讓一下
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

  function tick(dt) {
    if (tab === 'sense') sense(dt || 0.016);
    const t = performance.now(); share = Math.max(12, Math.min(60, (t - lastTick) * 0.6)); lastTick = t;
    if (!now || !now.run || now.run.done) return;
    const c = now.run.jobs.reduce((a, j) => a + j.med.length, 0); if (c !== seen) { plot(false); seen = c; }
  }

  /* ---------- 成績 ---------- */
  function chart() {
    const cv = $('chart'), W = cv.clientWidth || 320, H = 250, d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d;
    const c = cv.getContext('2d'); c.scale(d, d); const hs = G.history.slice(-40), from = G.history.length - hs.length, base = G.evo.gen - G.history.length + (G.evo.done ? 1 : 0);
    const top = Math.max(6, ...hs.flat()) * 1.08, l = 34, n = Math.max(8, hs.length), X = (i) => l + (i + 0.5) / n * (W - l - 8), Y = (v) => H - 30 - Math.max(0, v) / top * (H - 44);
    c.font = '15px ' + A.FONT; c.fillStyle = A.INK; c.strokeStyle = '#d6dbdc'; c.lineWidth = 1.5; const st = top > 24 ? 10 : top > 11 ? 5 : 2;
    c.textAlign = 'right'; for (let v = 0; v < top; v += st) { c.beginPath(); c.moveTo(l, Y(v)); c.lineTo(W, Y(v)); c.stroke(); c.fillText(v, l - 6, Y(v) + 5); }
    c.fillStyle = 'rgba(47,111,159,.5)'; hs.forEach((r, i) => r.forEach((v, k) => { A.circ(c, X(i) + (A.hash(k * 7) - 0.5) * Math.min(14, W / n * 0.6), Y(v), 2.6); c.fill(); }));
    c.strokeStyle = A.RED; c.lineWidth = 3.5; c.lineJoin = c.lineCap = 'round'; c.beginPath(); hs.forEach((r, i) => c.lineTo(X(i), Y(L.mid(r)))); c.stroke();
    c.fillStyle = A.INK; c.textAlign = 'center'; const e = Math.max(1, Math.ceil(n / 5)); hs.forEach((_, i) => { if (i % e === 0) c.fillText(Math.max(0, base + from + i), X(i), H - 9); });
    const N = $('chartnote'); N.replaceChildren();
    if (!hs.length) { N.append('這一代還沒跑完，等一下就有第一排點。'); return; }
    const a = L.mid(hs[0]), z = L.mid(hs[hs.length - 1]);
    N.append(h('span', { class: 'dotkey' }), '一點是一隻機器狗，', h('span', { class: 'linekey' }), `紅線是排在中間的那隻，從 ${G.meters(a)} 到 ${G.meters(z)}。`, h('br'), hs.length > 3 ? '看最底下：再怎麼會跑的一代，還是有幾隻跌倒，因為每一代都會重新亂調。' : '多跑幾代，看整片點往哪裡移。');
  }

  /* ---------- 參數 ---------- */
  const WORD = { freq: ['腳步快慢', '慢', '快'], hipB: ['後腿站姿', '往後', '往前'], hipF: ['前腿站姿', '往後', '往前'], ampB: ['後腿跨多大', '小步', '大步'], ampF: ['前腿跨多大', '小步', '大步'], kneeB: ['後膝關節', '直', '彎'], kneeF: ['前膝關節', '直', '彎'], liftB: ['後腳抬多高', '拖地', '高抬'], liftF: ['前腳抬多高', '拖地', '高抬'], kphB: ['後腳抬腳時機', '早', '晚'], kphF: ['前腳抬腳時機', '早', '晚'], lrB: ['兩隻後腿', '一起動', '輪流動'], lrF: ['兩隻前腿', '一起動', '輪流動'], fb: ['前後腿錯開', '早', '晚'], pitchHip: ['快跌倒時腿怎麼救', '反著', '順著'], pitchKnee: ['快跌倒時膝關節怎麼救', '反著', '順著'], spin: ['轉太快時怎麼救', '反著', '順著'], feel: ['踩到地就調步伐', '反著', '順著'], neck: ['頭', '低頭', '抬頭'] };
  let dog = null, edit = null, picked = false;
  function gene() {
    const P = $('p-gene'); if (!picked) dog = G.champ || G.evo.pop[0]; if (!edit || edit.of !== dog) edit = { of: dog, genes: Float64Array.from(dog.genes), res: '' };
    const dad = dog.dad, diff = S.GENES.map((g, i) => [i, dad ? dog.genes[i] - dad.genes[i] : 0]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    const moved = diff.filter((d) => Math.abs(d[1]) > 0.02), pic = h('canvas', { width: 260, height: 190, 'aria-hidden': 'true' }), name = h('b', {});
    const show = [...new Set([...diff.slice(0, dad ? 4 : 0).map((d) => d[0]), 0, 3, 7, 11, 18])].slice(0, 7);
    G.naming(name, dog); G.portrait(pic, dog, null, dog === G.champ, 'proud');
    const go = h('button', { type: 'button', class: 'go', disabled: true, on: () => { edit.res = '比賽中…'; res.textContent = edit.res; const who = edit; G.fight(dog, edit.genes, (a, b) => { who.res = `原版 ${G.meters(a)}，改過的 ${G.meters(b)}。` + (b > a + 0.3 ? '這樣改有用，下一代可能會有更多隻用它。' : b < a - 0.3 ? '改壞了。亂改通常會變差，改對的時候很少。' : '沒什麼影響，很多參數都這樣。'); res.textContent = who.res; }); if (innerWidth < 900) scrollTo({ top: 0, behavior: 'smooth' }); } }, '跟原版單挑');
    const res = h('p', { role: 'status' }, edit.res);
    const can = () => { go.disabled = edit.genes.every((v, i) => Math.abs(v - dog.genes[i]) < 0.01); };
    P.replaceChildren(h('h2', {}, '這隻的走路參數'), h('div', { class: 'who' }, pic, h('p', {}, name, picked ? h('button', { type: 'button', class: 'pen', on: () => { picked = false; gene(); } }, '看冠軍') : '想看別隻？去戳它一下。')),
      h('p', {}, '每隻有 19 個參數，決定馬達怎麼動，出廠後就不會變。', dad ? (moved.length ? `跟上一版有 ${moved.length} 個不一樣，灰色記號是上一版的位置。` : '參數跟上一版幾乎一樣。') : dog.nth > 1 ? '這隻是從實驗課借來的，沒有留下上一版。' : '這是全新的，參數都是亂數抽的。'),
      h('div', { class: 'genes' }, show.map((i) => { const [k] = S.GENES[i], w = WORD[k], inp = h('input', { type: 'range', id: 'g-' + k, min: 0, max: 1, step: 0.01, value: edit.genes[i], 'aria-label': w[0] }); inp.oninput = () => { edit.genes[i] = +inp.value; can(); };
        return h('label', {}, h('b', {}, w[0], dad && Math.abs(dog.genes[i] - dad.genes[i]) > 0.02 && h('em', {}, '改過')), h('span', {}, h('i', {}, w[1]), h('span', { class: 'track' }, dad && h('u', { style: `left:${dad.genes[i] * 100}%` }), inp), h('i', {}, w[2]))); })),
      h('div', { class: 'row' }, go, h('button', { type: 'button', class: 'pen', on: () => { edit = null; gene(); } }, '改回來')), res);
    can();
  }

  /* ---------- 感測器：現在盯著的那隻，數字直接來自物理引擎 ---------- */
  const LEGS = [['左前', 3], ['右前', 2], ['左後', 1], ['右後', 0]], MOT = [['左前髖', 3, 'hip'], ['左前膝', 3, 'knee'], ['右前髖', 2, 'hip'], ['右前膝', 2, 'knee'], ['左後髖', 1, 'hip'], ['左後膝', 1, 'knee'], ['右後髖', 0, 'hip'], ['右後膝', 0, 'knee']];
  const SPAN = 1.5; let wait = 0, load = new Float64Array(8);
  function sense(dt) {
    const eye = G.eye, d = eye.d, cv = $('gait'); if (!d) return;
    const W = cv.clientWidth || 340, H = 214, k = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(W * k)) { cv.width = Math.round(W * k); cv.height = H * k; }
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = A.GLASS; c.fillRect(0, 0, W, H);
    const log = eye.log, t1 = log.length ? log[log.length - 1].t : 0, l = 50, X = (t) => W - 10 - (t1 - t) / SPAN * (W - l - 10); c.font = '500 15px ' + A.FONT; c.textBaseline = 'middle'; c.textAlign = 'left';
    LEGS.forEach(([n, i], r) => { const y = 24 + r * 27; c.fillStyle = '#fff'; c.fillText(n, 10, y); c.fillStyle = '#21404a'; c.fillRect(l, y - 9, W - l - 10, 18); c.fillStyle = A.LED; for (const p of log) if (p.on[i] && X(p.t) >= l) c.fillRect(X(p.t) - (W - l) / SPAN / 60, y - 9, (W - l) / SPAN / 60 + 0.7, 18); });
    c.fillStyle = '#fff'; c.fillText('傾斜', 10, 166); c.strokeStyle = '#3b6470'; c.lineWidth = 1.5; A.line(c, l, 166, W - 10, 166); c.strokeStyle = A.GOLD; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); for (const p of log) if (X(p.t) >= l) c.lineTo(X(p.t), 166 - Math.max(-1, Math.min(1, p.a)) * 32); c.stroke();
    c.fillStyle = '#a9c3cb'; c.fillText(SPAN + ' 秒前', l, 203); c.textAlign = 'right'; c.fillText('現在', W - 10, 203);
    d.sim.legs && MOT.forEach(([, i, j], n) => { const q = d.sim.legs[i][j], v = Math.min(1, Math.abs(q.pm) / (q.mt || 1)); load[n] += (v - load[n]) * Math.min(1, dt * 12); const b = $('m' + n); b.style.width = Math.round(load[n] * 100) + '%'; b.style.background = load[n] < 0.5 ? '#2f9e6e' : load[n] < 0.85 ? '#ffc61a' : '#f0442e'; });
    if ((wait -= dt) > 0) return; wait = 0.35;
    const live = log.filter((p) => !p.out), n = live.length || 1, air = live.filter((p) => !p.on.some(Boolean)).length / n, duty = live.reduce((a, p) => a + p.on[0] + p.on[1] + p.on[2] + p.on[3], 0) / 4 / n, v = live.reduce((a, p) => a + p.v, 0) / n, s = d.sim;
    if ($('eyename').dataset.id !== String(d.id)) { $('eyename').dataset.id = d.id; G.naming($('eyename'), d); }
    $('eyestate').textContent = s.out === 'bored' ? '停在原地太久，待機' : s.out ? '跌倒，馬達斷電' : live.length < 40 ? '收集資料中' : Math.abs(v) < 0.25 ? '幾乎沒在前進' : (duty > 0.5 ? '在走路' : '在跑步') + (air > 0.05 ? `，有 ${Math.round(air * 100)}% 的時間四腳離地` : '，腳幾乎沒有同時離地');
    $('eyenum').textContent = `速度 ${v.toFixed(1)} 公尺／秒，每條腿平均有 ${Math.round(duty * 100)}% 的時間踩著地。`;
  }
  function sensors() {
    fill($('p-sense'), h('h2', {}, '現在看的是 ', h('span', { id: 'eyename' })), h('p', {}, h('b', { id: 'eyestate' }, '等待訊號')), h('canvas', { id: 'gait', role: 'img', 'aria-label': '四條腿踩地的時間和機身傾斜' }), h('p', { class: 'small', id: 'eyenum' }),
      h('p', {}, '亮的地方是那隻腳正踩在地上。看四條腿怎麼輪流：這張圖叫步態圖，研究馬和機器狗的人都在用。一條腿踩地的時間超過一半算走，少於一半算跑。'),
      h('h3', {}, '馬達出力'), h('div', { class: 'motors' }, MOT.map(([n], i) => h('div', {}, h('span', {}, n), h('span', { class: 'bar' }, h('i', { id: 'm' + i }))))), h('p', {}, '滿格就是馬達已經用盡全力。一直滿格的機器狗，在真實世界會過熱、很耗電。'),
      h('h3', {}, '跑道上的記號'), h('p', {}, '黃色箭頭是地板推腳的力，圓圈是馬達出力，黑白圓點是重心。站著的時候，重心跑到腳的外側就會倒；跑步時常常在外側，靠下一步接住。戳別隻可以換一隻看。'));
    wait = 0; sense(0.016);
  }

  function refresh() { if (tab === 'sense') sensors(); if (tab === 'chart') chart(); if (tab === 'gene') gene(); if (tab === 'lab') plot(true); }
  // 玩家正在改參數時，不要因為換代把滑桿抽走
  const busy = () => edit && edit.of === dog && !edit.genes.every((v, i) => Math.abs(v - dog.genes[i]) < 0.01);
  window.WobblyBook = { tick, get sensing() { return tab === 'sense'; }, changed() { if (tab === 'chart') chart(); if (tab === 'gene' && !picked && !busy() && !G.dueling) gene(); }, pick(d) { if (tab !== 'gene') return; picked = true; dog = d; gene(); } };
  window.addEventListener('resize', () => { if (tab !== 'gene') refresh(); });
  contents(); open('lab');
})();
