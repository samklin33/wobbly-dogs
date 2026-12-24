/* 歪狗演化場：物理。只算數字、不碰畫面，瀏覽器和 Node 都能跑。
   自製 2D 剛體：10 個身體零件、9 個關節，用 sequential impulse 解。y 軸向上，單位是公尺。 */
(function (root) {
  'use strict';

  const DT = 1 / 120, ITERS = 8, G = 9.8;

  function rng(seed) {
    let s = seed >>> 0;
    const f = () => {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.gauss = () => {
      const u = 1 - f(), v = f();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * v);
    };
    return f;
  }

  /* ---------- 場地：一條折線 ---------- */
  const TERRAINS = ['flat', 'hills', 'ice', 'stairs'];
  const TRACK = 130;

  function makeTerrain(kind) {
    const xs = [-12], ys = [0];
    let mu = 1.0;
    const put = (x, y) => { xs.push(x); ys.push(y); };
    if (kind === 'hills') {
      put(1.6, 0);
      for (let x = 1.9; x < TRACK; x += 0.3) {
        const k = Math.min(1, (x - 1.6) / 6), t = x - 1.6;
        put(x, k * (0.15 * Math.sin(t * 1.15) + 0.2 * Math.sin(t * 0.53)));
      }
    } else if (kind === 'stairs') {
      let x = 2.2, y = 0, n = 0;
      put(x, 0);
      while (x < TRACK - 4) {
        const up = n % 14 < 6 ? 1 : n % 14 < 7 ? 0 : n % 14 < 13 ? -1 : 0;
        if (up) { y += up * 0.075; x += 0.02; put(x, y); }
        x += up ? 0.62 : 1.5; put(x, y); n++;
      }
    } else if (kind === 'ice') mu = 0.11;
    put(TRACK, ys[ys.length - 1]);
    put(TRACK + 30, ys[ys.length - 1]);
    // 每 0.25 公尺一格的索引，查地面用
    const cell = 0.25, idx = [];
    let s = 0;
    for (let x = xs[0]; x < TRACK + 30; x += cell) {
      while (s < xs.length - 2 && xs[s + 1] <= x) s++;
      idx.push(s);
    }
    const seg = (x) => {
      let i = idx[Math.max(0, Math.min(idx.length - 1, ((x - xs[0]) / cell) | 0))];
      while (i < xs.length - 2 && xs[i + 1] < x) i++;
      return i;
    };
    const height = (x) => {
      const i = seg(x);
      return ys[i] + (ys[i + 1] - ys[i]) * (x - xs[i]) / (xs[i + 1] - xs[i]);
    };
    return { kind, mu, xs, ys, seg, height, flat: kind === 'flat' || kind === 'ice' };
  }

  // 拼接地板：每 TILE 公尺一塊，滑度各自隨機。0.11 像打蠟，1 像止滑墊
  const TILE = 1;
  function tile(T, rand, wide) { T.tiles = Float64Array.from({ length: TRACK }, () => Math.pow(0.11, rand() * wide)); }
  const tileAt = (T, x) => T.tiles[Math.max(0, Math.min(T.tiles.length - 1, Math.floor(x / TILE)))];

  // 點到地面的有號距離，結果寫進 hit
  const hit = { d: 0, nx: 0, ny: 1 };
  function probe(T, x, y) {
    if (T.flat) { hit.d = y; hit.nx = 0; hit.ny = 1; return; }
    const { xs, ys } = T, c = T.seg(x);
    const below = y < T.height(x);
    let best = 1e9;
    for (let i = Math.max(0, c - 2); i <= c + 2 && i < xs.length - 1; i++) {
      const ax = xs[i], ay = ys[i], ex = xs[i + 1] - ax, ey = ys[i + 1] - ay;
      let t = ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - ax - ex * t, dy = y - ay - ey * t, q = dx * dx + dy * dy;
      if (q < best) {
        best = q;
        const L = Math.sqrt(ex * ex + ey * ey);
        if (!below && q > 1e-10) { const d = Math.sqrt(q); hit.nx = dx / d; hit.ny = dy / d; }
        else { hit.nx = -ey / L; hit.ny = ex / L; }
      }
    }
    hit.d = below ? -Math.sqrt(best) : Math.sqrt(best);
  }

  /* ---------- 參數 → 走路方式 ---------- */
  // [名稱, 最小, 最大]；參數本身是 0..1
  const GENES = [
    ['freq', 0.7, 4.0],
    ['hipB', -1.0, 1.0], ['hipF', -1.0, 1.0],
    ['ampB', 0.15, 1.15], ['ampF', 0.15, 1.15],
    ['kneeB', 0.1, 1.7], ['kneeF', 0.1, 1.7],
    ['liftB', 0, 1.4], ['liftF', 0, 1.4],
    ['kphB', -3.14, 3.14], ['kphF', -3.14, 3.14],
    ['lrB', 0, 3.14], ['lrF', 0, 3.14], ['fb', -3.14, 3.14],
    ['pitchHip', -2, 2], ['pitchKnee', -2.5, 2.5], ['spin', -0.25, 0.25],
    ['feel', -0.6, 0.6], ['neck', -0.6, 0.6],
  ];
  const NG = GENES.length;
  const decode = (g) => { const p = {}; for (let i = 0; i < NG; i++) p[GENES[i][0]] = GENES[i][1] + g[i] * (GENES[i][2] - GENES[i][1]); return p; };

  /* ---------- 組一隻機器狗 ---------- */
  function body(x, y, a, m, I) { return { x, y, a, vx: 0, vy: 0, w: 0, im: 1 / m, iI: 1 / I, m }; }

  function shapeOf(o) {
    const leg = 0.5 * o.leg, len = 0.78 * o.body, r = 0.15, head = 0.17 * o.head;
    return { leg, thigh: leg * 0.5, shin: leg * 0.5, len, r, head };
  }

  function makeDog(genes, form, T, jitter) {
    const S = shapeOf(form), p = decode(genes);
    const y0 = S.leg + 0.12, bodies = [], joints = [], pts = [];
    const mT = 7 * (0.35 + 0.65 * form.body), mH = 1.5 * Math.pow(form.head, 1.7);
    const mTh = 0.55 * (0.4 + 0.6 * form.leg), mS = 0.35 * (0.4 + 0.6 * form.leg);
    const torso = body(0, y0 + S.r * 0.4, 0, mT, mT * (S.len * S.len + 0.09) / 12);
    bodies.push(torso);
    const nx = S.len / 2 + 0.02, ny = 0.07, hx = S.head * 0.75 + 0.05, hy = S.head * 0.6 + 0.07;
    const head = body(nx + hx, torso.y + ny + hy, 0, mH, mH * S.head * S.head * 0.55);
    bodies.push(head);
    const joint = (A, B, ax, ay, bx, by, lo, hi, kp, tq) => {
      const j = { A, B, ax, ay, bx, by, lo, hi, kp, tq, target: 0, px: 0, py: 0, pm: 0, pl: 0, rax: 0, ray: 0, rbx: 0, rby: 0, k11: 0, k12: 0, k22: 0, cx: 0, cy: 0, mt: 0, mv: 0, ls: 0, lv: 0 };
      joints.push(j); return j;
    };
    const mass = mT + mH + 4 * (mTh + mS), W = mass * G;
    joint(torso, head, nx, ny, -hx, -hy, -0.7, 0.7, 16, mH * G * (hx + 0.1) * 3 + 2);
    const tq = W * Math.max(0.28, S.leg) * 0.62;
    const legs = [];
    for (let i = 0; i < 4; i++) {                // 0,1 後腿；2,3 前腿
      const front = i > 1, x = front ? S.len / 2 - 0.15 : 0.05 - S.len / 2, hyp = torso.y - S.r * 0.4;
      const th = body(x, hyp - S.thigh / 2, 0, mTh, mTh * S.thigh * S.thigh / 9);
      const sh = body(x, hyp - S.thigh - S.shin / 2, 0, mS, mS * S.shin * S.shin / 9);
      bodies.push(th, sh);
      const hip = joint(torso, th, x, -S.r * 0.4, 0, S.thigh / 2, -1.35, 1.35, 22, tq);
      const knee = front ? joint(th, sh, 0, -S.thigh / 2, 0, S.shin / 2, 0.05, 2.3, 24, tq * 0.8)
        : joint(th, sh, 0, -S.thigh / 2, 0, S.shin / 2, -2.3, -0.05, 24, tq * 0.8);
      legs.push({ hip, knee, th, sh, front, on: 0, phase: 0 });
      pts.push(pt(sh, 0, -S.shin / 2, 0.045, 0, i), pt(sh, 0, S.shin / 2, 0.035, 1, i));
    }
    pts.push(pt(torso, -S.len / 2, 0, S.r, 2, 0), pt(torso, 0, 0, S.r, 2, 0), pt(torso, S.len / 2, 0, S.r, 2, 0));
    pts.push(pt(head, 0, 0, S.head, 3, 0), pt(head, S.head * 1.0, -S.head * 0.3, S.head * 0.5, 3, 0));
    if (jitter) { torso.w = jitter * 0.4; }
    const d = {
      S, p, bodies, joints, legs, pts, torso, head, form, mass, theta: 0, t: 0, x0: torso.x,
      dist: 0, skip: 0, cheat: 0, bad: 0, knee: 0, tilt: 0, low: 0, out: '', outT: 0, best: 0, bestT: 0, bump: 0, poked: 0, asleep: false,
    };
    // 一開始就擺在自己的起手式
    drive(d); for (const L of legs) { L.hip.B.a = L.hip.target; }
    settle(d);
    return d;
  }
  function pt(b, lx, ly, r, kind, leg) { return { b, lx, ly, r, kind, leg, on: false, rx: 0, ry: 0, nx: 0, ny: 1, pn: 0, ptg: 0, kn: 0, kt: 0, bias: 0, mu: 1 }; }

  // 依關節目標把腿擺好，再把整隻放到地上方一點點
  function settle(d) {
    for (const L of d.legs) {
      const h = L.hip, k = L.knee, a = h.target, b = Math.max(k.lo, Math.min(k.hi, k.target)) + a;
      const hx = d.torso.x + h.ax, hy = d.torso.y + h.ay, t = d.S.thigh, s = d.S.shin;
      L.th.a = a; L.th.x = hx + Math.sin(a) * t / 2; L.th.y = hy - Math.cos(a) * t / 2;
      const kx = hx + Math.sin(a) * t, ky = hy - Math.cos(a) * t;
      L.sh.a = b; L.sh.x = kx + Math.sin(b) * s / 2; L.sh.y = ky - Math.cos(b) * s / 2;
    }
    let low = 1e9;
    for (const q of d.pts) low = Math.min(low, q.b.y + q.lx * Math.sin(q.b.a) + q.ly * Math.cos(q.b.a) - q.r);
    for (const b of d.bodies) b.y += 0.07 - low;
  }

  /* ---------- 小腦：節拍器 + 反射 ---------- */
  function drive(d) {
    const p = d.p, T = d.torso, w = p.freq * 6.283185307;
    d.theta += w * DT;
    const pitch = Math.max(-0.8, Math.min(0.8, T.a));
    const ramp = Math.min(1, d.t / 0.35);
    for (let i = 0; i < 4; i++) {
      const L = d.legs[i], f = L.front;
      const base = (f ? p.fb : 0) + (i & 1 ? (f ? p.lrF : p.lrB) : 0);
      L.phase += (w + p.feel * w * L.on * Math.cos(d.theta + base + L.phase - d.theta)) * DT * (d.out ? 0 : 1);
      const ph = L.phase + base;
      L.hip.target = (f ? p.hipF : p.hipB) + (f ? p.ampF : p.ampB) * ramp * Math.sin(ph) - p.pitchHip * pitch - p.spin * T.w;
      const lift = Math.max(0, Math.sin(ph + (f ? p.kphF : p.kphB)));
      let k = (f ? p.kneeF : p.kneeB) + (f ? p.liftF : p.liftB) * ramp * lift + (f ? 1 : -1) * p.pitchKnee * pitch;
      k = Math.max(0.06, Math.min(2.2, k));
      L.knee.target = f ? k : -k;
    }
    d.joints[0].target = p.neck - pitch * 0.6;
  }

  const HMAX = 14;
  function step(d, T) {
    if (d.asleep) return;
    const B = d.bodies, J = d.joints, P = d.pts;
    d.t += DT;
    drive(d);
    const limp = d.out ? 0.07 : 1;
    for (let i = 0; i < B.length; i++) B[i].vy -= G * DT;

    for (let i = 0; i < J.length; i++) {
      const j = J[i], a = j.A, b = j.B;
      const ca = Math.cos(a.a), sa = Math.sin(a.a), cb = Math.cos(b.a), sb = Math.sin(b.a);
      j.rax = ca * j.ax - sa * j.ay; j.ray = sa * j.ax + ca * j.ay;
      j.rbx = cb * j.bx - sb * j.by; j.rby = sb * j.bx + cb * j.by;
      const k11 = a.im + b.im + a.iI * j.ray * j.ray + b.iI * j.rby * j.rby;
      const k12 = -a.iI * j.rax * j.ray - b.iI * j.rbx * j.rby;
      const k22 = a.im + b.im + a.iI * j.rax * j.rax + b.iI * j.rbx * j.rbx;
      const det = 1 / (k11 * k22 - k12 * k12);
      j.k11 = k22 * det; j.k12 = -k12 * det; j.k22 = k11 * det;
      j.cx = (b.x + j.rbx - a.x - j.rax) * 0.2 / DT;
      j.cy = (b.y + j.rby - a.y - j.ray) * 0.2 / DT;
      const ang = b.a - a.a;
      j.mt = j.tq * DT * limp;
      j.mv = Math.max(-HMAX, Math.min(HMAX, (j.target - ang) * j.kp));
      j.ls = ang < j.lo ? 1 : ang > j.hi ? -1 : 0;
      j.lv = j.ls ? Math.max(-6, Math.min(6, ((ang < j.lo ? j.lo : j.hi) - ang) * 0.2 / DT)) : 0;
      if (!j.ls) j.pl = 0;
      j.pm = Math.max(-j.mt, Math.min(j.mt, j.pm));
      const w = j.pm + j.pl;
      a.vx -= a.im * j.px; a.vy -= a.im * j.py; a.w -= a.iI * (j.rax * j.py - j.ray * j.px + w);
      b.vx += b.im * j.px; b.vy += b.im * j.py; b.w += b.iI * (j.rbx * j.py - j.rby * j.px + w);
    }

    let badNow = 0, kneeNow = 0;
    for (let i = 0; i < 4; i++) d.legs[i].on = 0;
    for (let i = 0; i < P.length; i++) {
      const q = P[i], b = q.b, c = Math.cos(b.a), s = Math.sin(b.a);
      const rx = c * q.lx - s * q.ly, ry = s * q.lx + c * q.ly;
      probe(T, b.x + rx, b.y + ry);
      const sep = hit.d - q.r;
      if (sep > 0.03) { q.on = false; q.pn = q.ptg = 0; continue; }
      q.on = true;
      const nx = hit.nx, ny = hit.ny;
      q.nx = nx; q.ny = ny; q.rx = rx - nx * q.r; q.ry = ry - ny * q.r;
      const rn = q.rx * ny - q.ry * nx, rt = q.rx * nx + q.ry * ny; // 切線 = (ny,-nx)
      q.kn = 1 / (b.im + b.iI * rn * rn);
      q.kt = 1 / (b.im + b.iI * rt * rt);
      q.bias = sep > 0 ? -sep / DT : Math.min(2.5, Math.max(0, -sep - 0.004) * 0.2 / DT);
      const mu = T.tiles ? tileAt(T, b.x) : T.mu;
      q.mu = q.kind === 0 ? mu : Math.min(0.5, mu);
      if (sep < 0.006) {
        if (q.kind === 0) d.legs[q.leg].on = 1;
        else if (q.kind === 1) kneeNow++;
        else badNow = q.kind;
      }
      const ix = nx * q.pn + ny * q.ptg, iy = ny * q.pn - nx * q.ptg;
      b.vx += b.im * ix; b.vy += b.im * iy; b.w += b.iI * (q.rx * iy - q.ry * ix);
    }

    for (let it = 0; it < ITERS; it++) {
      for (let i = 0; i < J.length; i++) {
        const j = J[i], a = j.A, b = j.B, ks = 1 / (a.iI + b.iI);
        let l = (j.mv - (b.w - a.w)) * ks, o = j.pm;
        j.pm = Math.max(-j.mt, Math.min(j.mt, o + l)); l = j.pm - o;
        a.w -= a.iI * l; b.w += b.iI * l;
        if (j.ls) {
          l = (j.lv - (b.w - a.w)) * ks; o = j.pl;
          j.pl = j.ls > 0 ? Math.max(0, o + l) : Math.min(0, o + l); l = j.pl - o;
          a.w -= a.iI * l; b.w += b.iI * l;
        }
        const ex = -(b.vx - b.w * j.rby - a.vx + a.w * j.ray + j.cx);
        const ey = -(b.vy + b.w * j.rbx - a.vy - a.w * j.rax + j.cy);
        const px = j.k11 * ex + j.k12 * ey, py = j.k12 * ex + j.k22 * ey;
        j.px += px; j.py += py;
        a.vx -= a.im * px; a.vy -= a.im * py; a.w -= a.iI * (j.rax * py - j.ray * px);
        b.vx += b.im * px; b.vy += b.im * py; b.w += b.iI * (j.rbx * py - j.rby * px);
      }
      for (let i = 0; i < P.length; i++) {
        const q = P[i]; if (!q.on) continue;
        const b = q.b, nx = q.nx, ny = q.ny;
        let vx = b.vx - b.w * q.ry, vy = b.vy + b.w * q.rx;
        let l = -(vx * ny - vy * nx) * q.kt, o = q.ptg;
        const m = q.mu * q.pn;
        q.ptg = Math.max(-m, Math.min(m, o + l)); l = q.ptg - o;
        b.vx += b.im * ny * l; b.vy -= b.im * nx * l; b.w += b.iI * (-q.rx * nx - q.ry * ny) * l;
        vx = b.vx - b.w * q.ry; vy = b.vy + b.w * q.rx;
        l = (q.bias - vx * nx - vy * ny) * q.kn; o = q.pn;
        q.pn = Math.max(0, o + l); l = q.pn - o;
        b.vx += b.im * nx * l; b.vy += b.im * ny * l; b.w += b.iI * (q.rx * ny - q.ry * nx) * l;
      }
    }

    const px = d.torso.x;
    let sane = true;
    for (let i = 0; i < B.length; i++) {
      const b = B[i];
      if (!(Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.w) < 400)) sane = false;
      b.vx = Math.max(-18, Math.min(18, b.vx)); b.vy = Math.max(-18, Math.min(18, b.vy)); b.w = Math.max(-45, Math.min(45, b.w));
      b.x += b.vx * DT; b.y += b.vy * DT; b.a += b.w * DT;
    }
    if (!sane || !(d.torso.y < 30 && d.torso.y > -30)) { d.dist = 0; d.asleep = true; if (!d.out) fail(d, 'ufo'); return; }

    judge(d, T, px, badNow, kneeNow);
  }

  function fail(d, why) { d.out = why; d.outT = d.t; d.bump = 1; }

  // 裁判：量距離、抓跌倒、抓作弊
  function judge(d, T, px, badNow, kneeNow) {
    let dx = d.torso.x - px;
    if (d.poked > 0) { d.poked -= DT; if (!d.out) d.cheat += dx; dx = 0; }  // 被玩家碰的那段不算成績
    if (d.out) {
      d.bump = 0;
      if (d.t - d.outT > 3 && d.poked <= 0 && Math.abs(d.torso.vx) + Math.abs(d.torso.vy) < 0.15) d.asleep = true;
      return;
    }
    d.dist += dx;
    d.tilt += Math.abs(d.torso.a) * DT;
    const up = (d.torso.y - T.height(d.torso.x)) / (d.S.leg * 0.72 + 0.06);
    if (up < 1) d.low += (1 - up) * DT;
    if (kneeNow) d.knee += kneeNow * DT;
    if (badNow) d.bad += DT; else d.bad = Math.max(0, d.bad - DT * 0.3);
    if (d.bad > 0.22 || Math.abs(d.torso.a) > 1.7) return fail(d, badNow === 3 ? 'face' : Math.abs(d.torso.a) > 1.2 ? 'flip' : 'belly');
    if (d.dist > d.best + 0.12) { d.best = d.dist; d.bestT = d.t; }
    if (d.t - d.bestT > 2.2 && d.poked <= 0) return fail(d, 'bored');
  }

  // 天擇看的分數：距離為主，用膝蓋爬、趴低低、歪著跑要扣分
  function fitness(d) {
    const t = Math.max(0.5, d.out ? d.outT : d.t);
    let f = d.dist - Math.min(3, d.knee * 0.5) - 0.8 * d.tilt / t - Math.min(3, 7 * d.low / t);
    if (!d.out) f += 0.4;
    if (d.out === 'bored') f -= 0.3;
    return f;
  }

  // 玩家的手：戳一下 / 推一把
  function poke(d, x, y, ix, iy, reach) {
    let best = null, bd = reach;
    for (const b of d.bodies) {
      const r = b === d.torso ? Math.max(0, Math.abs(x - b.x) - d.S.len / 2) : Math.abs(x - b.x);
      const q = Math.hypot(r, y - b.y) - (b === d.head ? d.S.head : b === d.torso ? d.S.r : 0.03);
      if (q < bd) { bd = q; best = b; }
    }
    if (!best) return false;
    const m = best === d.torso || best === d.head ? d.torso : best;
    const k = m === d.torso ? d.mass * 0.8 : 1.2;
    m.vx += ix * k * m.im; m.vy += iy * k * m.im;
    m.w += Math.max(-7, Math.min(7, (x - m.x) * iy * 3 - (y - m.y) * ix * 3));
    d.poked = 0.8; d.asleep = false; d.bestT = d.t;
    return true;
  }

  const api = { DT, NG, GENES, TILE, tile, tileAt, TERRAINS, TRACK, rng, makeTerrain, makeDog, step, fitness, poke, shapeOf, decode };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WobblySim = api;
})(typeof self !== 'undefined' ? self : this);
