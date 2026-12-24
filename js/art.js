/* 歪狗演化場：全部用程式畫的插圖。風格是小學生的蠟筆畫，貼在自然習作上。 */
(function (root) {
  'use strict';
  const INK = '#2c3566', PAPER = '#ffffff', RED = '#ee3f55', GOLD = '#ffd22e', GREEN = '#3bb273', BLUE = '#3f7fe0', PINK = '#ffa9c0', WHITE = '#ffffff';
  const FUR = ['#ffb938', '#6b6f9c', '#ffffff', '#c98352', '#8fc9ea', '#ff9fb6', '#9bd65c', '#ff7c4d'];
  const FUR_DARK = ['#e2932a', '#4e5282', '#dfe4f2', '#a2623a', '#64a6cf', '#e87896', '#76b33f', '#dc5a34'];
  const FONT = '"Iansui","BiauKai","DFKai-SB","PingFang TC","Microsoft JhengHei","Noto Sans TC","WenQuanYi Zen Hei",sans-serif';
  const TAU = Math.PI * 2;
  const hash = (n) => { let x = Math.imul((n | 0) ^ 0x5bd1e995, 0x27d4eb2d); x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; return (x >>> 0) / 4294967296; };
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); };
  const oval = (c, x, y, a, b, t) => { c.beginPath(); c.ellipse(x, y, a, b, t || 0, 0, TAU); };

  const THEME = {
    flat: { sky: '#bfe6fb', far: '#b6e39a', mid: '#7fce74', top: '#ff9e78', lane: '#ffffff', front: '#8fd873', edge: '#2c3566', dust: '#ffd9c4' },
    hills: { sky: '#cdeefc', far: '#c6ea9d', mid: '#8bd277', top: '#a4e070', lane: '#c9f09b', front: '#6cc063', edge: '#2c3566', dust: '#e3f8c0' },
    ice: { sky: '#dcd9fb', far: '#c3cdf6', mid: '#9fb6ee', top: '#e4f7ff', lane: '#ffffff', front: '#a5dcf2', edge: '#2c3566', dust: '#ffffff' },
    stairs: { sky: '#ffe6a6', far: '#ffcf87', mid: '#f7a96b', top: '#ded8ee', lane: '#f1edfa', front: '#b9b0d6', edge: '#2c3566', dust: '#ffffff' },
  };
  const SIGNS = ['三年二班', '先猜再做', '跌倒不扣分', '狗也要對照組', '下課十分鐘', '一次不算數', '失敗也是結果', '禁止偷改數據', '慢慢來比較快', '請寫姓名座號'];

  // 蠟筆塗過去的斜線，和圖畫紙露白的顆粒
  let dots = null, paper = null;
  const mk = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
  function halftone(c) {
    if (dots) return dots;
    const k = mk(98, 196), g = k.getContext('2d');
    for (let i = 0; i < 14; i++) {
      const x = i * 7, w = 1.5 + hash(i + 14) * 2.5; g.strokeStyle = hash(i * 3 + 90) < 0.5 ? 'rgba(255,255,255,.34)' : 'rgba(44,53,102,.055)'; g.lineWidth = w;
      for (const q of [-196, -98, 0, 98]) { g.beginPath(); g.moveTo(x + q - 2, 200); g.lineTo(x + q + 100, -4); g.stroke(); }
    }
    return (dots = c.createPattern(k, 'repeat'));
  }
  function grain(c, W, H) {
    if (!paper) {
      const k = mk(180, 180), g = k.getContext('2d'); g.fillStyle = '#fff';
      for (let i = 0; i < 1500; i++) { g.globalAlpha = 0.12 + hash(i) * 0.4; g.fillRect(hash(i + 4000) * 180, hash(i + 9000) * 180, 1 + hash(i + 100) * 1.6, 1 + hash(i + 200) * 1.2); }
      paper = c.createPattern(k, 'repeat');
    }
    c.fillStyle = paper; c.fillRect(0, 0, W, H);
  }

  /* ---------- 背景 ---------- */
  function sky(c, W, H, horizon, cam, z, kind, time, calm) {
    const T = THEME[kind], u = Math.min(1.25, Math.max(0.62, H / 640));
    c.fillStyle = T.sky; c.fillRect(0, 0, W, H); c.fillStyle = halftone(c); c.fillRect(0, 0, W, H);
    // 小朋友的太陽：永遠躲在角落，光芒一根一根畫
    const r = 84 * u, spin = calm ? 0 : Math.sin(time * 0.8) * 0.05;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#ff9d2e'; c.lineWidth = 7 * u;
    for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI / 2 + spin, L = i % 2 ? 1.62 : 1.42; c.beginPath(); c.moveTo(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18); c.lineTo(Math.cos(a + 0.03) * r * L, Math.sin(a + 0.03) * r * L); c.stroke(); }
    c.fillStyle = GOLD; circ(c, 0, 0, r); c.fill(); c.fillStyle = halftone(c); c.fill(); c.lineWidth = 4 * u; c.stroke();
    // 雲：只描邊，裡面留白
    for (let i = 0; i < 4; i++) {
      const w = 300, span = W + w * 2, x = ((hash(i + 5) * span + i * 340 - cam * z * 0.06 + (calm ? 0 : time * 6)) % span + span) % span - w, y = horizon * (0.16 + 0.12 * i), k = u * (0.8 + hash(i + 3) * 0.5);
      c.beginPath(); c.moveTo(x - 50 * k, y + 12 * k); c.bezierCurveTo(x - 76 * k, y - 14 * k, x - 36 * k, y - 26 * k, x - 26 * k, y - 14 * k); c.bezierCurveTo(x - 16 * k, y - 46 * k, x + 24 * k, y - 40 * k, x + 24 * k, y - 16 * k); c.bezierCurveTo(x + 52 * k, y - 30 * k, x + 72 * k, y + 2 * k, x + 48 * k, y + 13 * k); c.closePath();
      c.fillStyle = WHITE; c.fill(); c.strokeStyle = '#7fb9e6'; c.lineWidth = 3.5 * u; c.stroke();
    }
    hillsLayer(c, W, horizon, cam * z * 0.12, T.far, 118 * u, 0.0042 / u, 1);
    hillsLayer(c, W, horizon, cam * z * 0.22, T.mid, 64 * u, 0.0075 / u, 7);
    town(c, W, horizon, cam * z * 0.42, u, kind);
  }
  function hillsLayer(c, W, base, off, col, h, f, seed) {
    c.beginPath(); c.moveTo(0, base + 60);
    for (let x = 0; x <= W + 12; x += 12) {
      const t = (x + off) * f + seed;
      c.lineTo(x, base - h * (0.75 + 0.35 * Math.sin(t) + 0.2 * Math.sin(t * 2.3 + seed)));
    }
    c.lineTo(W, base + 60); c.closePath(); c.fillStyle = col; c.fill();
    c.fillStyle = halftone(c); c.fill();
  }
  // 三角形加正方形的房子、棒棒糖樹
  function town(c, W, base, off, u, kind) {
    const step = 128 * u, i0 = Math.floor(off / step) - 1, n = Math.ceil(W / step) + 3;
    c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round';
    for (let i = i0; i < i0 + n; i++) {
      const h = hash(i * 13 + 3), x = i * step - off, y = base + 14;
      if (h < 0.4) {
        const w = 74 * u, ht = (46 + hash(i) * 34) * u, col = ['#fff3b0', '#ffc6d5', '#c6e7ff', '#ffffff'][(hash(i + 9) * 4) | 0], roof = [RED, BLUE, '#ff9d2e'][(hash(i + 31) * 3) | 0];
        if (h < 0.22) { c.fillStyle = roof; c.beginPath(); c.rect(x + w * 0.68, y - ht - 40 * u, 12 * u, 32 * u); c.fill(); c.stroke(); }
        c.fillStyle = col; c.beginPath(); c.rect(x, y - ht, w, ht + 30); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(x - 11 * u, y - ht + 1); c.lineTo(x + w * 0.48, y - ht - 42 * u); c.lineTo(x + w + 11 * u, y - ht - 2); c.closePath(); c.fillStyle = roof; c.fill(); c.fillStyle = halftone(c); c.fill(); c.stroke();
        c.fillStyle = GOLD; c.beginPath(); c.rect(x + w * 0.27, y - ht + 11 * u, 32 * u, 24 * u); c.fill(); c.moveTo(x + w * 0.27 + 16 * u, y - ht + 11 * u); c.lineTo(x + w * 0.27 + 16 * u, y - ht + 35 * u); c.stroke();
      } else if (h < 0.86) for (let k = 0; k < (h < 0.62 ? 1 : 2); k++) {
        const tx = x + (30 + k * 52) * u, th = (54 + hash(i * 3 + k) * 34) * u, tr = (25 + hash(i * 5 + k) * 10) * u;
        c.fillStyle = '#c98352'; c.beginPath(); c.rect(tx - 6 * u, y - th, 12 * u, th + 20); c.fill(); c.stroke();
        c.beginPath(); for (let q = 0; q <= 40; q++) { const a = q / 40 * TAU, rr = tr * (1 + 0.09 * Math.sin(a * 8 + i)); c.lineTo(tx + Math.cos(a) * rr, y - th - tr * 0.5 + Math.sin(a) * rr); } c.closePath();
        c.fillStyle = kind === 'ice' ? '#ffffff' : kind === 'stairs' ? '#ff9d5c' : '#4cb95e'; c.fill(); c.fillStyle = halftone(c); c.fill(); c.stroke();
      }
    }
  }

  /* ---------- 觀眾和布條 ---------- */
  function crowd(c, V, T, kind, cheer, time) {
    const { X, Y, z, W } = V, i0 = Math.floor(V.left / 0.62), i1 = Math.ceil(V.right / 0.62);
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.lineWidth = Math.max(1.5, z * 0.022); c.strokeStyle = INK;
    for (let i = i0; i <= i1; i++) {
      const h = hash(i * 7 + 1); if (h < 0.24) continue;
      const wx = i * 0.62 + hash(i + 77) * 0.2, hop = cheer > 0 ? Math.abs(Math.sin(time * 9 + h * 20)) * 0.16 * cheer : Math.sin(time * 1.6 + h * 30) * 0.008;
      const kid = h > 0.84 ? 0.76 : 1, x = X(wx), y = Y(T.height(wx) + (0.68 + hop) * kid), r = 0.155 * z * kid;
      const cloth = [RED, BLUE, GREEN, GOLD, PINK, '#7a4b8c', WHITE][(hash(i + 200) * 7) | 0], skin = ['#f6cfa4', '#e9b483', '#fbdcb8'][(hash(i + 8) * 3) | 0];
      if (cheer > 0.1 && h > 0.45) { c.lineWidth = z * 0.075; c.beginPath(); c.moveTo(x - r, y + r * 1.6); c.lineTo(x - r * 1.7, y - r * 1.2); c.moveTo(x + r, y + r * 1.6); c.lineTo(x + r * 1.7, y - r * 1.2); c.stroke(); c.lineWidth = z * 0.035; c.strokeStyle = skin; c.stroke(); c.strokeStyle = INK; c.lineWidth = Math.max(1.5, z * 0.022); }
      c.fillStyle = cloth; c.beginPath(); c.ellipse(x, y + r * 2.5, r * 1.25, r * 1.6, 0, 0, TAU); c.fill(); c.stroke();
      const t = [2, 2, 0, 3, 2][(hash(i + 40) * 5) | 0];
      if (t === 0) { c.fillStyle = '#5a3f36'; for (let k = 0; k < 7; k++) { const a = Math.PI * (0.9 + k / 6 * 1.2); circ(c, x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, r * 0.42); c.fill(); } } // 捲捲頭
      c.fillStyle = skin; circ(c, x, y, r); c.fill(); c.stroke();
      if (t === 1) { c.fillStyle = '#f0d58a'; oval(c, x, y - r * 0.55, r * 1.65, r * 0.32); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - r * 0.9, y - r * 0.6); c.lineTo(x, y - r * 1.7); c.lineTo(x + r * 0.9, y - r * 0.6); c.fill(); c.stroke(); } // 斗笠
      if (t === 2) { c.fillStyle = GOLD; c.beginPath(); c.arc(x, y - r * 0.25, r * 0.98, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x, y - r * 0.25); c.lineTo(x + r * 1.6, y - r * 0.2); c.stroke(); } // 小黃帽
      if (t === 3) { c.fillStyle = INK; c.beginPath(); c.arc(x, y - r * 0.15, r, Math.PI * 1.02, -0.05); c.quadraticCurveTo(x, y - r * 0.5, x - r, y - r * 0.15); c.fill(); }
      c.fillStyle = INK; const look = r * 0.12;
      circ(c, x - r * 0.35 + look, y, r * 0.11); c.fill(); circ(c, x + r * 0.35 + look, y, r * 0.11); c.fill();
      c.beginPath(); if (cheer > 0.1) { c.ellipse(x + look, y + r * 0.45, r * 0.25, r * 0.28, 0, 0, TAU); c.fillStyle = '#b3352a'; c.fill(); } else c.arc(x + look, y + r * 0.3, r * 0.22, 0.2, Math.PI - 0.2); c.stroke();
    }
    // 班級布條
    const L = 2.6, j0 = Math.floor(V.left / L), j1 = Math.ceil(V.right / L);
    for (let j = j0; j <= j1; j++) {
      const a = j * L, b = a + L - 0.06, ha = T.height(a), hb = T.height(b);
      let up = 0; for (let q = 1; q < 13; q++) up = Math.max(up, T.height(a + (b - a) * q / 13) - ha - (hb - ha) * q / 13); // 布條掛高一點，別被階梯吃掉
      const ya = Y(ha + up), yb = Y(hb + up), hh = 0.4 * z, xa = X(a), xb = X(b);
      c.fillStyle = [WHITE, GOLD, RED, WHITE, GREEN][((j % 5) + 5) % 5];
      c.beginPath(); c.moveTo(xa, ya - hh); c.quadraticCurveTo((xa + xb) / 2, (ya + yb) / 2 - hh * 0.9, xb, yb - hh); c.lineTo(xb, yb + up * z + 2); c.lineTo(xa, ya + up * z + 2); c.closePath(); c.fill(); c.stroke();
      const dark = [0, 0, 1, 0, 1][((j % 5) + 5) % 5];
      c.save(); c.translate((xa + xb) / 2, (ya + yb) / 2 - hh * 0.42); c.rotate(Math.atan2(yb - ya, xb - xa));
      c.fillStyle = dark ? WHITE : RED; c.font = `bold ${(0.235 * z).toFixed(1)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(SIGNS[((j % SIGNS.length) + SIGNS.length) % SIGNS.length], 0, 0, (xb - xa) * 0.9); c.restore();
      c.fillStyle = INK; c.fillRect(xb, yb - hh * 1.12, Math.max(2, 0.05 * z), hh * 1.12);
    }
  }

  /* ---------- 跑道 ---------- */
  function ground(c, V, T, kind, D) {
    const K = THEME[kind], { X, Y, H } = V, pts = [];
    let i = T.seg(V.left - 1);
    pts.push([V.left - 1, T.height(V.left - 1)]);
    for (i++; i < T.xs.length && T.xs[i] < V.right + 1; i++) pts.push([T.xs[i], T.ys[i]]);
    pts.push([V.right + 1, T.height(V.right + 1)]);
    const line = (off) => { for (const p of pts) c.lineTo(X(p[0]), Y(p[1]) + off); };
    const band = (a, b, col) => {
      c.beginPath(); line(a); for (let k = pts.length - 1; k >= 0; k--) c.lineTo(X(pts[k][0]), Y(pts[k][1]) + b); c.closePath(); c.fillStyle = col; c.fill();
    };
    c.beginPath(); line(D); c.lineTo(X(V.right + 1), H + 5); c.lineTo(X(V.left - 1), H + 5); c.closePath(); c.fillStyle = K.front; c.fill();
    c.fillStyle = halftone(c); c.fill();
    band(0, D, K.top); c.fillStyle = halftone(c); c.fill();
    c.lineJoin = 'round';
    c.strokeStyle = K.lane; c.lineWidth = Math.max(2, V.z * 0.03);
    for (let k = 1; k < 4; k++) { c.beginPath(); line(D * k / 4); c.stroke(); }
    const x0 = Math.floor(V.left), n = Math.ceil(V.right);
    for (let x = x0; x <= n; x++) for (let k = 0; k < 3; k++) {
      const h = hash(x * 31 + k * 7), wx = x + h, py = Y(T.height(wx)) + D * (0.1 + 0.8 * hash(x * 17 + k));
      if (kind === 'hills') { c.strokeStyle = '#5cad4e'; c.lineWidth = 2; c.beginPath(); const g = V.z * 0.05; c.moveTo(X(wx) - g, py - g); c.lineTo(X(wx), py); c.lineTo(X(wx) + g, py - g * 1.3); c.stroke(); }
      else if (kind === 'ice') { c.strokeStyle = '#a5d8e0'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(wx), py); c.lineTo(X(wx) + V.z * (0.1 + 0.3 * h), py - V.z * 0.05); c.stroke(); }
      else { c.fillStyle = K.front; c.globalAlpha = 0.35; oval(c, X(wx), py, V.z * 0.03, V.z * 0.012); c.fill(); c.globalAlpha = 1; }
    }
    if (kind === 'stairs') { c.strokeStyle = K.front; c.lineWidth = 2; for (const p of pts) { c.beginPath(); c.moveTo(X(p[0]), Y(p[1])); c.lineTo(X(p[0]), Y(p[1]) + D); c.stroke(); } }
    c.strokeStyle = INK; c.lineWidth = Math.max(2.5, V.z * 0.032);
    c.beginPath(); line(0); c.stroke(); c.beginPath(); line(D); c.stroke();
    // 起跑線
    c.fillStyle = WHITE; const sx = X(0.75), sw = 0.16 * V.z;
    if (sx > -60) for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? INK : WHITE; c.fillRect(sx, Y(0) + D * k / 6, sw / 2, D / 6); c.fillStyle = k % 2 ? WHITE : INK; c.fillRect(sx + sw / 2, Y(0) + D * k / 6, sw / 2, D / 6); }
    // 每五公尺一個牌子，寫在地上
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let m = Math.max(5, Math.ceil(V.left / 5) * 5); m < V.right + 1; m += 5) {
      const x = X(m), y = Y(T.height(m)) + D;
      c.fillStyle = K.edge; c.font = `bold ${(0.3 * V.z).toFixed(1)}px ${FONT}`; c.fillText(m + ' 公尺', x, y + 0.32 * V.z);
      c.fillRect(x - 2, y + 3, 4, 0.1 * V.z);
    }
  }

  function flag(c, x, y, z, text, big, time, lift) {
    const h = (big ? 1.6 : 0.95) * z * lift, w = (big ? 0.95 : 0.5) * z, fh = (big ? 0.46 : 0.28) * z, wv = Math.sin(time * 5 + x * 0.01) * fh * 0.14;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(3, z * 0.05);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
    c.lineWidth = Math.max(1.5, z * 0.022); c.fillStyle = big ? RED : GOLD;
    c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + w * 0.5, y - h + wv, x + w, y - h + (big ? 0 : fh / 2) - wv);
    if (big) { c.lineTo(x + w * 0.86, y - h + fh / 2); c.lineTo(x + w, y - h + fh - wv); }
    c.quadraticCurveTo(x + w * 0.5, y - h + fh + wv, x, y - h + fh); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = big ? WHITE : INK; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `bold ${(big ? 0.24 : 0.17) * z}px ${FONT}`;
    c.fillText(text, x + z * 0.05, y - h + fh / 2, w * 0.82);
  }

  /* ---------- 狗 ---------- */
  // V 提供 X()、Y()、z；mood: run | face | flip | belly | bored | ufo | proud
  function dog(c, V, sim, look, st) {
    const z = V.z, S = sim.S, X = V.X, Y = V.Y, t = st.time, fur = FUR[look.fur], dk = FUR_DARK[look.fur];
    const two = look.fur2 === look.fur ? FUR[(look.fur + 2) % 8] : FUR[look.fur2], sock = look.mark === 4 ? two : fur;
    const ol = Math.max(1.6, z * 0.026), mood = st.mood, lw = z * 0.115;
    c.lineJoin = 'round'; c.lineCap = 'round';
    const end = (b, lx, ly) => [X(b.x + Math.cos(b.a) * lx - Math.sin(b.a) * ly), Y(b.y + Math.sin(b.a) * lx + Math.cos(b.a) * ly)];
    const leg = (L, far) => {
      const a = end(L.th, 0, S.thigh / 2), k = end(L.sh, 0, S.shin / 2), p = end(L.sh, 0, -S.shin / 2 + 0.01), up = far ? dk : fur, lo = far && sock === fur ? dk : sock;
      const trace = () => { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(k[0], k[1], k[0] * 0.55 + p[0] * 0.45, k[1] * 0.55 + p[1] * 0.45); c.lineTo(p[0], p[1]); };
      trace(); c.strokeStyle = INK; c.lineWidth = lw + ol * 2; c.stroke();
      const s = -L.sh.a, fx = p[0] + Math.cos(s) * z * 0.035, fy = p[1] + Math.sin(s) * z * 0.035;
      c.fillStyle = INK; oval(c, fx, fy, z * 0.092 + ol, z * 0.055 + ol, s); c.fill();
      trace(); c.strokeStyle = up; c.lineWidth = lw; c.stroke();
      if (lo !== up) { c.beginPath(); c.moveTo(k[0] * 0.4 + p[0] * 0.6, k[1] * 0.4 + p[1] * 0.6); c.lineTo(p[0], p[1]); c.strokeStyle = lo; c.stroke(); }
      c.fillStyle = lo; oval(c, fx, fy, z * 0.092, z * 0.055, s); c.fill();
    };
    leg(sim.legs[1], true); leg(sim.legs[3], true);

    const T = sim.torso, r = S.r * z * 1.08, hl = S.len / 2 * z, down = !!sim.out;
    c.save(); c.translate(X(T.x), Y(T.y)); c.rotate(-T.a);
    // 尾巴
    const wag = mood === 'run' || mood === 'proud' ? Math.sin(t * 16 + sim.x0 + st.seed) * 0.35 : -0.5;
    c.save(); c.translate(-hl - r * 0.7, -r * 0.4); c.rotate(wag + (down ? -0.6 : 0));
    const tail = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(r * 0.3, r * 0.2);
      if (look.tail === 0) c.bezierCurveTo(-r * 0.9, -r * 0.2, -r * 0.8, -r * 1.7, r * 0.05, -r * 1.35);
      else if (look.tail === 1) c.bezierCurveTo(-r * 0.8, 0, -r * 1.2, -r * 0.6, -r * 1.7, -r * 1.7);
      else if (look.tail === 2) c.lineTo(-r * 0.6, -r * 0.9); else c.lineTo(-r * 0.25, -r * 0.35); c.stroke(); };
    tail(z * 0.075 + ol * 2, INK); tail(z * 0.075, fur);
    if (look.tail === 2) { c.fillStyle = two; circ(c, -r * 0.75, -r * 1.15, r * 0.5); c.fill(); c.lineWidth = ol; c.strokeStyle = INK; c.stroke(); }
    c.restore();
    // 身體：屁股、肚子、胸口連成一顆歪歪的豆子
    const shape = () => { c.beginPath(); c.arc(-hl, 0, r, Math.PI * 0.5, Math.PI * 1.5); c.quadraticCurveTo(0, -r * 0.72, hl, -r * 1.12); c.arc(hl, 0, r * 1.12, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(0, r * (0.6 + look.fluff * 0.65), -hl, r); c.closePath(); };
    const ox = z * 0.02;
    c.save(); c.translate(ox, ox); shape(); c.fillStyle = fur; c.fill(); c.clip();
    c.fillStyle = two;
    if (look.mark === 1) for (let k = 0; k < 5; k++) { oval(c, -hl + (k + 0.3) / 4.4 * hl * 2, (k % 2 ? 0.45 : -0.45) * r, r * 0.36, r * 0.27, k); c.fill(); }
    if (look.mark === 2) { oval(c, -hl * 0.1, -r * 1.0, hl * 0.85 + r * 0.2, r * 0.85); c.fill(); }
    if (look.mark === 3) for (let k = -4; k < 5; k++) { c.save(); c.translate(k * r * 0.72, 0); c.rotate(0.25); c.fillRect(-r * 0.13, -r * 1.4, r * 0.26, r * 2.8); c.restore(); }
    c.fillStyle = 'rgba(44,53,102,.13)'; oval(c, 0, r * 1.15, hl + r, r * 0.55); c.fill();
    c.restore();
    shape(); c.strokeStyle = INK; c.lineWidth = ol; c.stroke();
    c.restore();
    leg(sim.legs[0], false); leg(sim.legs[2], false);
    if (st.bib) { // 冠軍背號布
      c.save(); c.translate(X(T.x), Y(T.y)); c.rotate(-T.a); c.fillStyle = WHITE; c.strokeStyle = INK; c.lineWidth = ol; c.beginPath(); c.rect(-r * 0.85, -r * 0.8, r * 1.7, r * 1.35); c.fill(); c.stroke();
      c.fillStyle = RED; c.font = `bold ${r * 1.05}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('冠', 0, -r * 0.08); c.restore();
    }
    head(c, X(sim.head.x), Y(sim.head.y), -sim.head.a, S.head * z, look, st, ol, Math.max(-1, Math.min(1, sim.head.vy * 0.25)));
  }

  function head(c, x, y, a, R, look, st, ol, vy) {
    const fur = FUR[look.fur], dk = FUR_DARK[look.fur], two = look.fur2 === look.fur ? FUR[(look.fur + 2) % 8] : FUR[look.fur2], mood = st.mood, t = st.time;
    c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = INK; c.lineWidth = ol;
    const flap = vy * 0.7;
    const ear = (px, far, type) => {
      c.save(); c.translate(px, -R * 0.62); c.fillStyle = far ? dk : (look.mark === 2 || look.mark === 1 ? two : dk); c.beginPath();
      if (type === 0) { c.rotate(-0.25 + flap * 0.3); c.moveTo(-R * 0.36, R * 0.2); c.quadraticCurveTo(-R * 0.35, -R * 0.75, -R * 0.02, -R * 0.95); c.quadraticCurveTo(R * 0.4, -R * 0.5, R * 0.36, R * 0.2); }
      else if (type === 1) { c.rotate(0.15 + flap); c.moveTo(R * 0.25, -R * 0.1); c.bezierCurveTo(-R * 0.5, -R * 0.45, -R * 1.05, R * 0.5, -R * 0.6, R * 1.15); c.bezierCurveTo(-R * 0.2, R * 1.35, R * 0.15, R * 0.6, R * 0.25, -R * 0.1); }
      else { c.rotate(-0.4 + flap * 0.4); c.moveTo(-R * 0.3, R * 0.2); c.bezierCurveTo(-R * 1.0, -R * 0.9, -R * 0.5, -R * 1.75, R * 0.05, -R * 1.5); c.bezierCurveTo(R * 0.6, -R * 1.1, R * 0.5, -R * 0.3, R * 0.35, R * 0.2); }
      c.closePath(); c.fill(); c.stroke(); c.restore();
    };
    const e = look.ear;
    ear(R * 0.3, true, e === 3 ? 0 : e);
    const sl = R * (0.95 + look.snout * 0.35), sy = R * 0.3;
    // 舌頭
    if (mood === 'run' && st.speed > 1.2 || mood === 'face' || mood === 'flip') {
      const f = Math.sin(t * 18 + st.seed) * 0.15 + (mood === 'run' ? 0.9 : 0.2);
      c.save(); c.translate(sl * 0.75, sy + R * 0.3); c.rotate(f); c.fillStyle = '#ee6f74'; c.beginPath(); c.rect(-R * 0.13, 0, R * 0.26, R * 0.4); c.arc(0, R * 0.4, R * 0.13, 0, Math.PI); c.fill(); c.beginPath(); c.moveTo(-R * 0.13, 0); c.lineTo(-R * 0.13, R * 0.4); c.arc(0, R * 0.4, R * 0.13, Math.PI, 0, true); c.lineTo(R * 0.13, 0); c.stroke(); c.restore();
    }
    const o = ol * 0.7;
    c.fillStyle = fur; circ(c, o, o, R); c.fill(); circ(c, 0, 0, R); c.stroke();
    if (look.mark === 1 || look.mark === 3) { c.save(); circ(c, 0, 0, R - ol / 2); c.clip(); c.fillStyle = two; oval(c, R * 0.35, -R * 0.35, R * 0.5, R * 0.55, 0.3); c.fill(); c.restore(); }
    c.fillStyle = look.mark ? (look.fur2 === 1 ? '#f5dfb8' : two) : '#fff3d8'; oval(c, sl * 0.72, sy, sl * 0.55, R * 0.4, 0.05); c.fill(); c.stroke();
    c.fillStyle = INK; oval(c, sl * 1.16, sy - R * 0.2, R * 0.2, R * 0.155, 0.2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)'; circ(c, sl * 1.18, sy - R * 0.26, R * 0.045); c.fill();
    c.beginPath();
    if (mood === 'run' || mood === 'proud') { c.arc(sl * 0.72, sy + R * 0.02, R * 0.26, 0.25, Math.PI * 0.75); }
    else { c.moveTo(sl * 0.4, sy + R * 0.22); c.quadraticCurveTo(sl * 0.55, sy + R * 0.08, sl * 0.7, sy + R * 0.2); c.quadraticCurveTo(sl * 0.85, sy + R * 0.3, sl * 0.98, sy + R * 0.14); }
    c.stroke();
    ear(-R * 0.42, false, e === 3 ? 1 : e);
    // 眼睛
    const er = R * 0.27;
    for (let k = 0; k < 2; k++) {
      const ex = k ? R * 0.52 : -R * 0.02, ey = -R * 0.24;
      if (mood === 'bored') { c.beginPath(); c.arc(ex, ey, er * 0.8, 0.15, Math.PI - 0.15); c.stroke(); continue; }
      c.fillStyle = '#fff'; circ(c, ex, ey, er); c.fill(); c.stroke();
      if (mood === 'face' || mood === 'flip' || mood === 'ufo') { // 漩渦眼
        c.beginPath(); const s0 = st.calm ? 0 : t * 5; for (let q = 0; q < 16; q++) { const A = q * 0.72 + s0, rr = er * 0.86 * q / 15; c.lineTo(ex + Math.cos(A) * rr, ey + Math.sin(A) * rr); } c.lineWidth = ol * 0.75; c.stroke(); c.lineWidth = ol;
      } else if (mood === 'belly') { c.beginPath(); const q = er * 0.5; c.moveTo(ex - q, ey - q); c.lineTo(ex + q, ey + q); c.moveTo(ex + q, ey - q); c.lineTo(ex - q, ey + q); c.stroke(); }
      else { c.fillStyle = INK; circ(c, ex + er * 0.3, ey + er * 0.1 - vy * er * 0.4, er * 0.52); c.fill(); c.fillStyle = '#fff'; circ(c, ex + er * 0.42, ey - er * 0.12 - vy * er * 0.4, er * 0.17); c.fill(); }
      if (look.brow > 0.45) { c.lineWidth = ol * (0.8 + look.brow * 1.6); c.beginPath(); const d = mood === 'run' ? 0.22 : -0.22; c.moveTo(ex - er * 0.8, ey - er * (1.45 + (k ? -d : d))); c.lineTo(ex + er * 0.8, ey - er * (1.45 - (k ? -d : d))); c.stroke(); c.lineWidth = ol; }
    }
    if (st.bib) { // 必勝頭帶
      c.save(); circ(c, 0, 0, R + ol / 2); c.clip(); c.fillStyle = RED; c.strokeStyle = INK; c.beginPath(); c.rect(-R * 1.1, -R * 0.86, R * 2.2, R * 0.3); c.fill(); c.stroke(); c.restore();
      c.fillStyle = RED; c.beginPath(); c.moveTo(-R * 0.75, -R * 0.7); c.lineTo(-R * 1.7, -R * (0.95 + flap * 0.4)); c.lineTo(-R * 1.5, -R * (0.55 + flap * 0.4)); c.closePath(); c.fill(); c.stroke();
    }
    if ((mood === 'face' || mood === 'flip') && st.fresh) { // 頭上轉星星
      for (let k = 0; k < 3; k++) { const A = (st.calm ? 0 : t * 4) + k * TAU / 3; star(c, Math.cos(A) * R * 1.15, -R * 1.45 + Math.sin(A) * R * 0.32, R * 0.24); }
    }
    c.restore();
  }
  function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = GOLD; c.fill(); c.stroke(); }

  function shout(c, x, y, size, text, col, rot, alpha) {
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(rot); c.font = `bold ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = INK; c.lineWidth = size * 0.3; c.strokeText(text, 0, 0); c.fillStyle = col; c.fillText(text, 0, 0); c.restore();
  }

  // 玩家的手
  function hand(c, x, y, s, press) {
    c.save(); c.translate(x, y); c.rotate(-0.35 + (press ? -0.12 : 0)); c.scale(s, s); c.translate(0, press ? -3 : 0); c.lineJoin = 'round'; c.lineWidth = 3.2; c.strokeStyle = INK; c.fillStyle = '#f7cfa6';
    c.beginPath(); c.moveTo(-6, 4); c.quadraticCurveTo(-6, -3, 0, -3); c.quadraticCurveTo(6, -3, 6, 4); c.lineTo(6, 26); c.quadraticCurveTo(14, 22, 17, 28); c.quadraticCurveTo(24, 25, 27, 32); c.quadraticCurveTo(35, 31, 34, 41); c.quadraticCurveTo(34, 58, 24, 64); c.lineTo(2, 64); c.quadraticCurveTo(-8, 54, -18, 44); c.quadraticCurveTo(-20, 36, -12, 37); c.lineTo(-6, 42); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(6, 28); c.lineTo(6, 36); c.moveTo(17, 30); c.lineTo(17, 38); c.moveTo(27, 34); c.lineTo(27, 41); c.stroke();
    c.fillStyle = BLUE; c.beginPath(); c.rect(-1, 64, 28, 16); c.fill(); c.stroke(); c.fillStyle = WHITE; c.fillRect(6, 66, 5, 12); c.fillRect(17, 66, 5, 12);
    c.restore();
  }

  // 撕日曆（快轉十屆時用）
  function calendar(c, W, H, num, phase, note, calm) {
    const w = Math.min(230, W * 0.56), h = w * 1.22, x = (W - w) / 2, y = Math.max(10, (H - h) / 2 - 8);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(0, 0, W, H);
    c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 4;
    const page = (n, dx, dy, rot, a) => {
      c.save(); c.globalAlpha = a; c.translate(x + w / 2 + dx, y + h / 2 + dy); c.rotate(rot); c.fillStyle = WHITE; c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.fill(); c.stroke();
      c.fillStyle = GREEN; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${w * 0.13}px ${FONT}`; c.fillText('第', -w * 0.36, -h * 0.02); c.fillText('屆', w * 0.36, -h * 0.02);
      c.fillStyle = RED; c.font = `bold ${w * (n > 99 ? 0.32 : 0.46)}px ${FONT}`; c.fillText(n, 0, 0);
      c.fillStyle = INK; c.font = `bold ${w * 0.085}px ${FONT}`; c.fillText(note, 0, h * 0.35, w * 0.9); c.restore();
    };
    page(num, 0, 0, 0, 1);
    if (!calm) page(num - 1 < 0 ? 0 : num - 1, phase * w * 0.7, -phase * phase * h * 0.5, phase * 0.9, 1 - phase);
    c.fillStyle = RED; c.beginPath(); c.rect(x - 6, y - 14, w + 12, h * 0.17); c.fill(); c.stroke();
    c.fillStyle = WHITE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${w * 0.095}px ${FONT}`; c.fillText('暑 假 過 很 快', W / 2, y - 14 + h * 0.085);
  }

  root.WobblyArt = { grain, INK, PAPER, RED, GOLD, GREEN, BLUE, PINK, WHITE, FUR, THEME, FONT, hash, sky, crowd, ground, flag, dog, shout, star, hand, calendar, oval, circ };
})(window);
