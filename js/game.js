/* 歪狗演化場：把模擬、插圖和玩家的推桿接在一起。 */
(function () {
  'use strict';
  const S = window.WobblySim, E = window.WobblyEvo, A = window.WobblyArt;
  const $ = (id) => document.getElementById(id);
  const field = $('field'), c = field.getContext('2d');
  const calmQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const any = (a) => a[(Math.random() * a.length) | 0];

  const SHOUT = {
    face: ['咚！', '鏡頭！我的鏡頭！', '用臉煞車', '畫面全黑', '嗶——', '保固過了嗎'],
    flip: ['哇啊啊', '陀螺儀壞了', '翻車', '四腳朝天', '重力反了？'],
    belly: ['啪嘰', '找不到腿', '軟腳蝦', '請重新開機', '趴著也不錯'],
    bored: ['待機中', '不想跑了', '讀取中…', '我是充電座', '下班'],
    ufo: ['訊號中斷'],
  };
  const OUCH = ['欸！', '幹嘛啦', '嗶！？', '不要推', '警告！', '我要告工程師'];
  const START = {
    0: ['第一次開機，大家加油', '各就各位，預備，跌'],
    early: ['上一代跑最遠的，參數複製給新的一代', '會跑的留下來，不會的拆零件', '走路還是歪的，請多包涵'],
    late: ['這一代的更新有感', '請勿一邊跑一邊充電', '工程師請離開跑道', '跑輸的去當掃地機器人'],
  };
  const PLACE = { flat: '回到止滑墊，地是平的，沒有藉口', hills: '換波浪坡！會上坡不一定會下坡', ice: '地板剛打蠟，四隻腳各走各的', stairs: '爬樓梯，膝關節馬達保重' };
  const BRAG = [[45, '比泳池還長'], [30, '超過一節捷運車廂'], [22, '快跟一節捷運車廂一樣長'], [12, '一台公車那麼長'], [8, '大概兩台車'], [4, '一台車那麼長'], [2, '一張雙人床'], [0, '大概一步半']];

  let evo, W = 0, H = 0, dpr = 1, speed = 1, acc = 0, time = 0, hold = 0, rest = 0, last = 0;
  let cam = { x: 0, y: 0, z: 100 }, cheer = 0, quake = 0, leap = null, place = 'flat';
  let history = [], duel = null, rule = null; // rule：從實驗課借來的那組
  let flags = [], record = null, lastChamp = null, bits = [], words = [], open = false;
  const form = { leg: 1, body: 1, head: 1 };

  /* ---------- 聲音（預設關） ---------- */
  const snd = { on: false, ac: null, last: 0 };
  function tone(type, f0, f1, dur, vol, when) {
    const a = snd.ac, t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function play(what) {
    if (!snd.on || !snd.ac) return;
    const now = performance.now(); if (what !== 'win' && now - snd.last < 110) return; snd.last = now;
    const p = 0.8 + Math.random() * 0.6;
    if (what === 'face' || what === 'belly' || what === 'flip') { tone('sine', 170 * p, 45, 0.16, 0.25); tone('triangle', 720 * p, 260 * p, 0.42, 0.06, 0.1); }
    else if (what === 'poke') { tone('sawtooth', 380 * p, 760 * p, 0.07, 0.08); tone('sawtooth', 760 * p, 300 * p, 0.09, 0.08, 0.07); }
    else if (what === 'win') [523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, 0.16, 0.05, i * 0.1));
  }
  $('sound').onclick = () => {
    snd.on = !snd.on;
    try { if (snd.on && !snd.ac) snd.ac = new (window.AudioContext || window.webkitAudioContext)(); if (snd.ac && snd.on) snd.ac.resume(); } catch (e) { snd.on = false; }
    $('sound').setAttribute('aria-pressed', snd.on); play('poke');
  };

  /* ---------- 介面文字 ---------- */
  let sayT = 0;
  function say(text, secs) { $('say').textContent = text; sayT = secs || 3.2; }
  const meters = (d) => Math.max(0, d).toFixed(1) + ' 公尺';
  function hud() {
    $('gen').textContent = '第 ' + evo.gen + ' 代'; $('rule').hidden = !rule; $('rule').textContent = rule || '';
    $('far').textContent = record ? '最遠 ' + meters(record.dist) : evo.gen ? '這裡還沒有紀錄' : '還沒有誰會跑';
  }
  const brag = (d) => (BRAG.find((b) => d >= b[0]) || BRAG[BRAG.length - 1])[1];

  // 站好拍照
  const POSE = new Float64Array(S.NG).fill(0.5);
  POSE[1] = 0.62; POSE[2] = 0.44; POSE[5] = 0.22; POSE[6] = 0.18; POSE[18] = 0.6;
  const LEVEL = S.makeTerrain('flat');
  function portrait(cv, d, shape, champ, mood) {
    const g = cv.getContext('2d'), w = cv.width, h = cv.height, f = shape || evo.form;
    g.clearRect(0, 0, w, h);
    const sim = S.makeDog(POSE, f, LEVEL), Q = sim.S;
    const left = -Q.len / 2 - 0.42, right = sim.head.x + Q.head * 1.75, top = sim.head.y + Q.head * 2.1;
    const z = Math.min(w * 0.94 / (right - left), h * 0.9 / (top + 0.05)), mid = (left + right) / 2;
    const V = { z, X: (x) => w / 2 + (x - mid) * z, Y: (y) => h * 0.94 - (y - 0.06) * z };
    g.fillStyle = 'rgba(20,28,33,.22)'; A.oval(g, w / 2, h * 0.94, w * 0.38, h * 0.022); g.fill();
    A.dog(g, V, sim, d.look, { time: 1.32, mood: mood || 'proud', speed: 0, seed: 0, bib: champ, calm: true });
  }
  // 版本號不要被拆成兩行
  function naming(el, d) {
    const [a, n] = E.fullName(d).split(' '); el.textContent = a;
    if (n) { const s = document.createElement('span'); s.style.display = 'inline-block'; s.textContent = n; el.append(' ', s); }
  }
  function mug() {
    if (!lastChamp) { $('mugname').textContent = '冠軍從缺'; const g = $('mug').getContext('2d'); g.clearRect(0, 0, 176, 150); g.fillStyle = A.INK; g.font = '700 74px ' + A.FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('？', 88, 80); return; }
    portrait($('mug'), lastChamp, null, true); naming($('mugname'), lastChamp);
  }

  /* ---------- 版本紀錄 ---------- */
  const EAR = ['單支天線', '光達', '雙天線', '警示燈'], MARK = ['素面外殼', '警示斜紋', '雙色外殼', '散熱孔', '一條腰線'], TAIL = ['捲線尾巴', '插頭尾巴', '圓球天線', '拖車鉤'];
  function figure(d, title, note, cls, size) {
    const f = document.createElement('figure'), cv = document.createElement('canvas'), cap = document.createElement('figcaption'), b = document.createElement('b');
    cv.width = size; cv.height = Math.round(size * 0.84); if (cls) f.className = cls;
    if (title) { cap.append(title); }
    naming(b, d); cap.append(b, note); f.append(cv, cap); portrait(cv, d, null, cls === 'now', 'proud'); return f;
  }
  function kin(a, b) { let n = 0; for (const k of ['fur', 'fur2', 'ear', 'tail', 'mark']) if (a[k] === b[k]) n++; return n; }
  function showFamily() {
    const d = lastChamp, F = $('frames'), K = $('kids'); F.textContent = ''; K.textContent = '';
    open = true; $('family').hidden = false; $('family').scrollTop = 0;
    if (!d) { $('famnote').textContent = '還沒有冠軍。先等一隻跑贏再說。'; $('kidtitle').hidden = true; $('famclose').focus(); return; }
    const line = [d]; while (line[line.length - 1].dad && line.length < 5) line.push(line[line.length - 1].dad);
    const T = ['現任冠軍', '上一版', '上上版', '更早的版本', '很舊的版本'];
    line.slice().reverse().forEach((x, i) => { const k = line.length - 1 - i; F.append(figure(x, T[k], '跑了 ' + meters(x.dist), k ? '' : 'now', k ? 292 : 436)); });
    if (line.length < 2) $('famnote').textContent = d.nth > 1 ? '這隻是從實驗課借來的，之前的版本沒有留下來。' : '參數是亂數抽的，沒有上一版，但是很會跑。';
    else $('famnote').textContent = '這一系列的配備：' + EAR[d.look.ear] + '、' + TAIL[d.look.tail] + '、' + MARK[d.look.mark] + '。' + (kin(d.look, line[1].look) >= 4 ? '外型跟上一版幾乎一樣。' : '外型跟上一版不太一樣。');
    const rel = evo.pop.filter((x) => x !== d && x.sur === d.sur).slice(0, 8);
    $('kidtitle').hidden = !rel.length; $('kidtitle').textContent = '場上其他的「' + d.sur + '」';
    for (const x of rel) K.append(figure(x, '', x.dad === d ? '從冠軍複製的' : '同系列', '', 208));
    $('famclose').focus();
  }
  function hideFamily() { open = false; $('family').hidden = true; $('album').focus(); }
  $('album').onclick = showFamily; $('famclose').onclick = hideFamily;
  $('family').addEventListener('click', (e) => { if (e.target.id === 'family') hideFamily(); });

  /* ---------- 流程 ---------- */
  function tidy(resetRecord) {
    acc = 0; rest = 0; bits = []; words = [];
    if (resetRecord) { flags = []; record = null; }
    hud();
  }
  function newBunch() {
    duel = null; rule = null; history = []; evo = new E.Evo((Math.random() * 1e9) | 0, form, place); lastChamp = null; tell(); leap = null; tidy(true); mug(); camHome();
    say(any(START[0]), 3.5);
  }
  function camHome() { cam.x = camStart(); cam.y = 0; }
  const camStart = () => W / cam.z * 0.5 - (W < 600 ? 1.35 : 2.3);
  function changed(text) {
    endDuel(); if (rule) { rule = null; newBunch(); say(text, 3.5); return; }
    history = []; evo.change(form, place); leap = null; tidy(true); mug(); cam.x = camStart(); cam.y = 0; hold = 0.4; say(text, 3.5);
  }
  const tell = () => { if (window.WobblyBook) window.WobblyBook.changed(); };
  // 從實驗課搬一組到跑道上看
  function borrow(e, name, spot) {
    duel = null; leap = null; rule = name; place = spot; press('[data-place]', document.querySelector(`[data-place="${spot}"]`));
    for (const k in form) { form[k] = 1; $(k).value = 1; }
    evo = e; evo.form = Object.assign({}, form); evo.start(); history = []; lastChamp = evo.champ; tidy(true); mug(); camHome(); hold = 0.4; if (speed === 0) setSpeed(1);
    $('sign').dataset.rule = name; say('這是「' + name + '」那組的第 ' + evo.gen + ' 代' + (e.rule.floor ? '，顏色越淺的地板越滑' : ''), 5); tell();
  }
  // 單挑：原版對上改過參數的
  function fight(d, genes, done) {
    if (leap) return; const back = duel ? duel.back : evo;
    const e = new E.Evo(1, form, place), copy = (g, look, pre) => Object.assign({}, d, { genes: Float64Array.from(g), look, pre, id: e.uid++, wins: 0 });
    e.pop = [copy(d.genes, d.look, '原版'), copy(genes, Object.assign({}, d.look, { fur: (d.look.fur + 3) % 8 }), '改過')];
    e.gen = back.gen; e.start(); evo = e; duel = { back, done }; words = []; bits = []; rest = 0; hold = 0.3; camHome(); if (speed === 0) setSpeed(1); say('原版對上改過的，預備，跑！', 3);
  }
  function endDuel() { if (!duel) return; evo = duel.back; duel = null; if (!evo.done) evo.start(); rest = 0; words = []; }
  function finished(quiet) {
    if (duel) { const [a, b] = evo.pop, q = b.dist - a.dist; say(Math.abs(q) < 0.3 ? '差不多，這個參數改了沒差' : q > 0 ? '改過的贏了 ' + meters(q) : '改壞了，輸 ' + meters(-q), 4); duel.done(a.dist, b.dist); return; }
    history.push(evo.pop.map((d) => d.dist)); if (history.length > 400) history.shift();
    const w = evo.champ, far = evo.pop.reduce((a, b) => a.dist > b.dist ? a : b);
    lastChamp = w;
    const beat = !record || far.dist > record.dist + 0.25;
    if (far.dist > 0.5 && beat) {
      const old = record;
      record = { dist: far.dist, name: E.fullName(far), gen: evo.gen, t: time };
      if (old) flags.push({ x: old.dist, text: old.gen + '代', t: -9 });
      if (flags.length > 40) flags.shift();
      if (!quiet) {
        cheer = 1; play('win'); say('新紀錄！' + record.name + ' 跑了 ' + meters(far.dist) + '，' + brag(far.dist), 4);
        if (!calmQ.matches) for (let i = 0; i < 70; i++) bits.push({ k: 1, x: cam.x + (Math.random() - 0.5) * W / cam.z, y: cam.y + H / cam.z * 0.6 + Math.random() * 1.5, vx: (Math.random() - 0.5) * 1.5, vy: -0.6 - Math.random(), t: 0, life: 3.4, col: any([A.RED, A.GOLD, A.BLUE, A.GREEN, A.WHITE]), r: Math.random() * 6 });
      }
    } else if (!quiet) say(evo.pop.every((d) => d.sim.out) ? '全員當機。冠軍是倒最遠的' + E.fullName(w) : (w.wins > 1 ? E.fullName(w) + ' 衛冕成功' : '冠軍 ' + E.fullName(w) + '，' + meters(w.dist)), 3);
    hud(); mug(); if (!quiet) tell();
  }
  function nextRound() {
    if (duel) { endDuel(); camHome(); hold = 0.3; return; }
    evo.next(); rest = 0; words = []; hud(); hold = 0.25;
    if (evo.gen === 1 || Math.random() < 0.5) say(any(evo.gen < 6 ? START.early : START.late), 2.6);
  }

  function lane(i) { return (0.06 + 0.86 * ((i * 13) % E.POP) / (E.POP - 1)); }

  function simulate(dt) {
    if (hold > 0) { hold -= dt; return; }
    acc += dt * speed;
    let n = Math.min(60, Math.floor(acc / S.DT)); acc -= n * S.DT; if (acc > 0.1) acc = 0;
    while (n-- > 0) {
      const was = evo.done; evo.step(); sense();
      if (evo.done) {
        if (!was) { finished(false); rest = 0; }
        rest += S.DT; if (rest > 1.6) { nextRound(); return; }
      }
    }
    evo.pop.forEach((d, i) => { // 剛出事的
      const s = d.sim; if (!s.out || s.seen) return; s.seen = true; s.seenAt = time;
      const sx = X(s.head.x); if (sx < -40 || sx > W + 40) return;
      play(s.out);
      const wy = s.head.y + 0.3 + Math.random() * 0.3, px = X(s.head.x), py = Y(wy) + lane(i) * depth;
      if (px > 40 && px < W - 40 && words.length < 7 && words.every((w) => Math.abs(X(w.x) - px) > (W < 600 ? 85 : 150) || Math.abs(Y(w.y) + w.l * depth - py) > 40)) words.push({ x: s.head.x, y: wy, l: lane(i), text: any(SHOUT[s.out]), col: s.out === 'bored' ? '#ffb84a' : '#ff5a44', t: 0, rot: (Math.random() - 0.5) * 0.4 });
      if (s.out !== 'bored') { puff(s.head.x, s.head.y - 0.1, lane(i), 7); if (!calmQ.matches) quake = Math.min(1, quake + 0.25); }
    });
  }
  function puff(x, y, l, n) {
    if (calmQ.matches) n = Math.min(n, 2);
    for (let i = 0; i < n && bits.length < 220; i++) bits.push({ k: 0, x, y, l, vx: (Math.random() - 0.5) * 1.8, vy: Math.random() * 1.1, t: 0, life: 0.4 + Math.random() * 0.4, r: 0.04 + Math.random() * 0.07 });
  }

  // 快轉十代：真的在算，只是不畫；每格最多算 13 毫秒，頁面不會卡住
  function leaping() {
    const until = performance.now() + 13;
    while (performance.now() < until) {
      for (let k = 0; k < 24 && !evo.done; k++) evo.step();
      if (evo.done) {
        finished(true); leap.page = time;
        if (evo.gen >= leap.to) { tell(); const old = leap.from; leap = null; evo.next(); tidy(false); camHome(); cheer = record ? 1 : 0; hud(); say(record ? (old ? '十代過去了。以前 ' + meters(old) + '，現在 ' : '十代過去了，現在會跑 ') + meters(record.dist) : '十代過去了，還是很歪', 4.5); return; }
        evo.next();
      }
    }
  }

  /* ---------- 感測器：盯著一隻，記下物理引擎裡的數字 ---------- */
  const ghost = document.createElement('canvas'), eye = { d: null, keep: null, log: [], n: 0 }; let xOn = false;
  function sense() {
    let d = eye.d;
    if (!d || !evo.pop.includes(d) || d.sim !== eye.sim || (eye.keep && eye.keep !== d && evo.pop.includes(eye.keep)) || (d !== eye.keep && d.sim.out && !evo.done && d.sim.t - d.sim.outT > 1.2)) {
      d = eye.keep && evo.pop.includes(eye.keep) ? eye.keep : evo.pop.filter((x) => !x.sim.out).sort((a, b) => b.sim.dist - a.sim.dist)[0] || d || evo.pop[0];
      if (!evo.pop.includes(d)) d = evo.pop[0]; if (eye.d !== d || eye.sim !== d.sim) { eye.d = d; eye.sim = d.sim; eye.log = []; }
    }
    if (++eye.n % 2) return; const s = d.sim; if (s.asleep) return;
    eye.log.push({ t: s.t, on: s.legs.map((l) => l.on), a: s.torso.a, v: s.torso.vx, out: !!s.out }); if (eye.log.length > 180) eye.log.shift();
  }
  $('xray').onclick = () => { xOn = !xOn; $('xray').setAttribute('aria-pressed', xOn); if (xOn) say('黃色箭頭是地板推腳的力，圓圈是馬達出力。戳別隻可以換一隻看', 5); };

  /* ---------- 鏡頭 ---------- */
  let baseY = 0, depth = 0;
  const X = (x) => W / 2 + (x - cam.x) * cam.z, Y = (y) => baseY - (y - cam.y) * cam.z;
  const zoom = () => Math.min(W / 5.5, H / 5.5, 140);
  function camera(dt) {
    const f = evo.form, size = Math.max(0.9, 0.34 * f.leg + 0.3 * f.body + 0.24 * f.head);
    const want = zoom() / Math.pow(size, 0.75);
    cam.z += (want - cam.z) * Math.min(1, dt * 5);
    let lead = -9, who = null;
    for (const d of evo.pop) if (!d.sim.out && d.sim.torso.x > lead) { lead = d.sim.torso.x; who = d; }
    if (!who) for (const d of evo.pop) if (d.sim.dist > lead) { lead = d.sim.dist; who = d; }
    if ((xOn || (window.WobblyBook && window.WobblyBook.sensing)) && eye.d && evo.pop.includes(eye.d)) lead = eye.d.sim.torso.x; // 透視時鏡頭跟著被看的那隻
    const half = W / cam.z / 2, goal = Math.max(camStart(), lead - half * 0.42);
    const k = 1 - Math.exp(-dt * (speed > 1 ? 7 : 3.6));
    cam.x += (goal - cam.x) * k;
    cam.y += (evo.T.height(cam.x + half * 0.3) - cam.y) * (1 - Math.exp(-dt * 3));
    return who;
  }

  /* ---------- 畫面 ---------- */
  function draw(dt) {
    const calm = calmQ.matches, xr = xOn || (window.WobblyBook && window.WobblyBook.sensing); let who = camera(dt); const z = cam.z;
    depth = Math.min(2.4 * z, H * 0.3); baseY = H - depth - 0.5 * z;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (quake > 0.01 && !calm) c.translate(Math.sin(time * 70) * quake * 4, Math.cos(time * 57) * quake * 3);
    quake *= Math.exp(-dt * 7); cheer = Math.max(0, cheer - dt * 0.32);
    const V = { X, Y, z, W, H, left: cam.x - W / 2 / z - 0.2, right: cam.x + W / 2 / z + 0.2 };
    A.sky(c, W, H, baseY - 0.35 * z, cam.x, z, place, time, calm);
    A.crowd(c, V, evo.T, place, calm ? 0 : cheer, calm ? 0 : time);
    A.ground(c, V, evo.T, place, depth);
    for (const f of flags) if (f.x > V.left - 1 && f.x < V.right) A.flag(c, X(f.x), Y(evo.T.height(f.x)) + 2, z, f.text, false, calm ? 0 : time, 1);
    if (record && record.dist > V.left - 1.5 && record.dist < V.right) A.flag(c, X(record.dist), Y(evo.T.height(record.dist)) + 3, z, meters(record.dist), true, calm ? 0 : time, calm ? 1 : Math.min(1, (time - record.t) * 3 + 0.2));

    const order = evo.pop.map((d, i) => ({ d, l: lane(i) })).sort((a, b) => a.l - b.l);
    // 透視：其他隻先畫在另一張紙上，整張一起變淡，才不會糊成一團
    let g = c;
    if (xr) { if (ghost.width !== field.width || ghost.height !== field.height) { ghost.width = field.width; ghost.height = field.height; } g = ghost.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ghost.width, ghost.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); order.sort((a, b) => (a.d === eye.d) - (b.d === eye.d)); }
    const lay = () => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.24; c.drawImage(ghost, 0, 0); c.restore(); }; let laid = !xr;
    for (const o of order) {
      if (!laid && o.d === eye.d) { lay(); laid = true; }
      const s = o.d.sim, x = s.torso.x; if (x < V.left - 1.6 || x > V.right + 1.6) continue;
      const dy = o.l * depth, V2 = { z, X, Y: (y) => Y(y) + dy };
      const gy = Y(evo.T.height(x)) + dy; c.fillStyle = 'rgba(16,24,48,.28)'; A.oval(c, X(x), gy + 2, (s.S.len * 0.5 + 0.22) * z, 0.055 * z); c.fill();
      A.dog(xr && o.d !== eye.d ? g : c, V2, s, o.d.look, { time: calm ? time * 0.4 : time, mood: s.out || 'run', speed: s.torso.vx, seed: o.d.id, bib: o.d === lastChamp, calm, fresh: s.out && time - (s.seenAt || 0) < 4 });
      if (!s.out && s.torso.vx > 1.4 && speed > 0 && Math.random() < 0.05) puff(x - s.S.len / 2, evo.T.height(x), o.l, 1);
    }
    if (!laid) lay();
    if (xr && eye.d) { const i = evo.pop.indexOf(eye.d); if (i >= 0) A.xray(c, { z, X, Y: (y) => Y(y) + lane(i) * depth }, eye.d.sim, speed > 0 ? dt : 0); }
    // 領先的掛名牌
    if (xr && eye.d) who = eye.d;
    if (who && evo.t > 0.7) {
      const i = evo.pop.indexOf(who), s = who.sim; if (i < 0) return; tag(E.fullName(who), X(s.head.x), Y(s.head.y + s.S.head * 2.3 + 0.12) + lane(i) * depth);
    }
    for (const b of bits) {
      b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.k) { c.save(); c.translate(X(b.x), Y(b.y)); c.rotate(b.r + b.t * 4); c.fillStyle = b.col; c.fillRect(-6, -4 * Math.cos(b.t * 7 + b.r), 12, 8 * Math.cos(b.t * 7 + b.r)); c.restore(); }
      else { const q = b.t / b.life; const x = X(b.x), y = Y(b.y) + b.l * depth, r = b.r * z * (1.2 + q * 2.4), d = A.THEME[place].dust, k = c.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, d); k.addColorStop(1, d + '00'); c.globalAlpha = 0.42 * (1 - q); c.fillStyle = k; A.circ(c, x, y, r); c.fill(); c.globalAlpha = 1; }
    }
    bits = bits.filter((b) => b.t < b.life);
    for (const w of words) { w.t += dt; const p = calm ? 1 : Math.min(1, w.t * 7), size = Math.max(17, Math.min(34, 0.25 * z)) * (p < 1 ? 0.5 + p * 0.7 : 1); A.shout(c, X(w.x), Y(w.y + (calm ? 0 : w.t * 0.22)) + w.l * depth, size, w.text, w.col, w.rot, Math.max(0, Math.min(1, (1.7 - w.t) * 3))); }
    words = words.filter((w) => w.t < 1.7);
    if (ptr.show) A.hand(c, ptr.x, ptr.y, W < 600 ? 0.8 : 1, ptr.down);
  }
  function tag(text, x, y) {
    c.font = '700 ' + Math.max(14, Math.min(19, cam.z * 0.15)) + 'px ' + A.FONT; const w = c.measureText(text).width + 16;
    x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x)); y = Math.max(20, y);
    c.fillStyle = A.INK; c.beginPath(); c.moveTo(x - 6, y + 10); c.lineTo(x + 6, y + 10); c.lineTo(x, y + 20); c.fill();
    c.fillRect(x - w / 2, y - 13, w, 25); c.fillStyle = A.PAPER; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (open || document.hidden) return;
    if (window.WobblyBook) window.WobblyBook.tick(dt);
    if (sayT > 0 && (sayT -= dt) <= 0) $('say').textContent = '';
    time += dt;
    if (leap) {
      leaping();
      if (leap) { c.setTransform(dpr, 0, 0, dpr, 0, 0); A.sky(c, W, H, baseY, evo.gen * 3, cam.z, place, time, calmQ.matches); A.ground(c, { X, Y, z: cam.z, W, H, left: cam.x - W / 2 / cam.z, right: cam.x + W / 2 / cam.z }, evo.T, place, depth); A.flash(c, W, H, evo.gen, (evo.gen - leap.start) / (leap.to - leap.start + 1), record ? '最遠 ' + meters(record.dist) : '還在跌'); }
      return;
    }
    if (speed > 0) simulate(dt);
    draw(dt);
  }

  /* ---------- 手 ---------- */
  const ptr = { x: 0, y: 0, down: false, show: false, sx: 0, sy: 0, moved: false, t: 0 };
  const world = (x, y, l) => [cam.x + (x - W / 2) / cam.z, cam.y + (baseY + l * depth - y) / cam.z];
  function touchDogs(x, y, ix, iy, reach, max, push) {
    const list = evo.pop.map((d, i) => { const p = world(x, y, lane(i)); return { d, i, p, q: Math.hypot(d.sim.torso.x - p[0], (d.sim.torso.y - p[1]) * 1.3) }; }).sort((a, b) => a.q - b.q);
    let n = 0;
    for (const o of list) {
      if (n >= max) break; const s = o.d.sim;
      if (push && time - (s.pushed || -1) < 0.09) continue;
      if (!S.poke(s, o.p[0], o.p[1], ix, iy, reach)) continue;
      n++; s.pushed = time; if (!push && n === 1 && !duel) { eye.keep = o.d; eye.d = null; } if (!push && n === 1 && !duel && window.WobblyBook) window.WobblyBook.pick(o.d);
      if (words.length < 9 && (!push || time - (s.yelp || -9) > 1.2)) { s.yelp = time; words.push({ x: s.head.x, y: s.head.y + 0.4, l: lane(o.i), text: any(OUCH), col: A.LED, t: 0, rot: (Math.random() - 0.5) * 0.3 }); }
    }
    if (n) play('poke');
    return n;
  }
  const at = (e) => { const r = field.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  field.addEventListener('pointerdown', (e) => {
    if (leap) return; [ptr.x, ptr.y] = at(e); ptr.sx = ptr.x; ptr.sy = ptr.y; ptr.down = ptr.show = true; ptr.moved = false; ptr.t = e.timeStamp; ptr.touch = e.pointerType !== 'mouse';
    try { field.setPointerCapture(e.pointerId); } catch (_) { /* 沒差 */ }
  });
  field.addEventListener('pointermove', (e) => {
    const [x, y] = at(e), dt = Math.max(4, e.timeStamp - ptr.t) / 1000, dx = x - ptr.x, dy = y - ptr.y;
    ptr.show = true; ptr.x = x; ptr.y = y; ptr.t = e.timeStamp;
    if (!ptr.down || leap) return;
    if (Math.hypot(x - ptr.sx, y - ptr.sy) > 10) ptr.moved = true;
    if (ptr.moved && speed > 0) { const lim = (v) => Math.max(-4.5, Math.min(4.5, v)); touchDogs(x, y, lim(dx / dt / cam.z * 0.6), lim(-dy / dt / cam.z * 0.6), ptr.touch ? 0.28 : 0.16, 6, true); }
  });
  const up = () => {
    if (!ptr.down) return; ptr.down = false; if (ptr.touch) setTimeout(() => { if (!ptr.down) ptr.show = false; }, 260);
    if (!ptr.moved && speed > 0 && !leap) { const n = touchDogs(ptr.x, ptr.y, Math.random() < 0.5 ? 1.6 : -1.6, 4.2, ptr.touch ? 0.34 : 0.2, 3, false); if (n && !calmQ.matches) quake = 0.6; }
  };
  field.addEventListener('pointerup', up); field.addEventListener('pointercancel', () => { ptr.down = ptr.show = false; });
  field.addEventListener('pointerleave', () => { if (!ptr.down) ptr.show = false; });

  /* ---------- 控制台 ---------- */
  function press(sel, el) { return document.querySelectorAll(sel).forEach((b) => b.setAttribute('aria-pressed', b === el)); }
  document.querySelectorAll('[data-place]').forEach((b) => b.onclick = () => { if (place === b.dataset.place) return; place = b.dataset.place; press('[data-place]', b); changed(PLACE[place]); });
  const setSpeed = (v) => { speed = v; document.querySelectorAll('[data-speed]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.speed === v)); };
  document.querySelectorAll('[data-speed]').forEach((b) => b.onclick = () => setSpeed(+b.dataset.speed));
  const TALK = {
    leg: [[0.75, '換短腿，底盤快磨地'], [1.35, '標準腿，標準地跌'], [9, '換長腿，風大請小心']],
    body: [[0.8, '機身縮短，前腳追後腳'], [1.4, '機身標準，跑姿不標準'], [9, '加長型機身，轉彎請打燈']],
    head: [[0.8, '換小螢幕，想得比較少'], [1.4, '螢幕正常，畫面不正常'], [9, '裝了客廳電視，重心在臉上']],
  };
  for (const k of ['leg', 'body', 'head']) $(k).oninput = (e) => { form[k] = +e.target.value; changed(TALK[k].find((r) => form[k] < r[0])[1]); };
  $('leap').onclick = () => {
    if (leap) return; endDuel(); if (speed === 0) setSpeed(1);
    if (evo.done) evo.next(); leap = { start: evo.gen, to: evo.gen + 9, from: record ? record.dist : 0, page: time }; words = []; bits = []; hold = 0; say('');
  };
  $('fresh').onclick = newBunch;
  let before = 1;
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) hideFamily();
    if (open && e.key === 'Tab') { e.preventDefault(); $('famclose').focus(); }
    if (e.key === ' ' && !open && (e.target === document.body || e.target === field)) { e.preventDefault(); if (speed) { before = speed; setSpeed(0); } else setSpeed(before); }
  });

  function resize() {
    const r = $('stage').getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(150, r.height); dpr = Math.min(2, window.devicePixelRatio || 1);
    field.width = Math.round(W * dpr); field.height = Math.round(H * dpr);
    cam.z = zoom();
  }
  window.addEventListener('resize', resize); if (window.ResizeObserver) new ResizeObserver(resize).observe($('stage'));
  resize(); newBunch(); cam.x = camStart(); requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => mug());

  window.WobblyGame = { get evo() { return evo; }, get history() { return history; }, get champ() { return lastChamp; }, get dueling() { return !!duel; }, portrait, naming, borrow, fight, meters, eye, get mu() { return evo.T.mu; }, get rule() { return rule; } };
  // 測試用的小窗口
  window.wobbly = { get evo() { return evo; }, get record() { return record; }, get cam() { return cam; }, get busy() { return !!leap; }, screen: (d) => { const i = evo.pop.indexOf(d); return [X(d.sim.torso.x), Y(d.sim.torso.y) + lane(i) * depth]; } };
})();
