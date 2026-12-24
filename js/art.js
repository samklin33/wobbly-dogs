/* 歪狗演化場：全部用程式畫的插圖。場景是機器狗測試廠，主角是螢幕臉的機器狗。 */
(function (root) {
  'use strict';
  const INK = '#1b2338', PAPER = '#ffffff', RED = '#f0442e', GOLD = '#ffc61a', GREEN = '#19b37d', BLUE = '#2f6bed', PINK = '#ff9ec4', WHITE = '#ffffff';
  const GLASS = '#10212b', LED = '#74f7d0', STEEL = '#c3ccd9', STEEL_DARK = '#8e9aae';
  const SHELL = ['#ff7a1a', '#5b6cf0', '#f6f7fa', '#ffc61a', '#35b9d6', '#ff7fae', '#58c96b', '#a06bea'];
  const SHELL_DARK = ['#cf5a08', '#3f4dc2', '#c9d0de', '#d89d00', '#1f90aa', '#d9578a', '#3a9c4c', '#7c48c4'];
  const FONT = '"Chiron GoRound TC","PingFang TC","Microsoft JhengHei","Noto Sans TC","WenQuanYi Zen Hei",sans-serif';
  const TAU = Math.PI * 2;
  const hash = (n) => { let x = Math.imul((n | 0) ^ 0x5bd1e995, 0x27d4eb2d); x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; return (x >>> 0) / 4294967296; };
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); };
  const oval = (c, x, y, a, b, t) => { c.beginPath(); c.ellipse(x, y, a, b, t || 0, 0, TAU); };
  const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r || 0); };
  const line = (c, ...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };

  const THEME = {
    flat: { wall: '#bfe0ea', panel: '#a9d2df', top: '#3f74e8', lane: '#8db2ff', front: '#2a52b4', edge: '#ffffff', dust: '#e4ecff' },
    hills: { wall: '#f6dcae', panel: '#ecc98d', top: '#e8963c', lane: '#ffc47d', front: '#b96a1d', edge: '#ffffff', dust: '#ffe6c2' },
    ice: { wall: '#d5d2f3', panel: '#c0bbea', top: '#e9f6fb', lane: '#ffffff', front: '#8fc3d8', edge: '#1b2338', dust: '#ffffff' },
    stairs: { wall: '#c6e5cf', panel: '#abd6b8', top: '#c3ccd9', lane: '#e3e8f0', front: '#7d899e', edge: '#ffffff', dust: '#ffffff' },
  };
  const SIGNS = ['先猜再測', '跌倒不扣薪', '請勿餵食電池', '有問題先重開機', '一次不算數', '禁止偷改數據', '這不是 bug', '要有對照組', '小心機器狗', '昨天還會動'];

  function hazard(c, x, y, w, h, s) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = GOLD; c.fillRect(x, y, w, h); c.fillStyle = INK;
    for (let q = x - h - s; q < x + w + h; q += s * 2) { c.beginPath(); c.moveTo(q, y + h); c.lineTo(q + s, y + h); c.lineTo(q + s + h, y); c.lineTo(q + h, y); c.fill(); } c.restore();
  }

  /* ---------- 測試廠 ---------- */
  function sky(c, W, H, horizon, cam, z, kind, time, calm) {
    const T = THEME[kind], u = Math.min(1.25, Math.max(0.62, H / 640)), base = horizon + 20;
    c.fillStyle = T.wall; c.fillRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
    // 牆板接縫
    const off = cam * z * 0.14, step = 190 * u; c.fillStyle = T.panel;
    for (let i = Math.floor(off / step) - 1; i * step - off < W; i++) { const x = i * step - off; c.fillRect(x, 0, 5 * u, base); if (((i % 3) + 3) % 3 === 0) { c.fillRect(x + 26 * u, 96 * u, 138 * u, Math.max(0, base - 260 * u)); } }
    // 屋頂桁架和吊燈
    const o2 = cam * z * 0.2, s2 = 116 * u, ty = 10 * u, by = 46 * u; c.strokeStyle = WHITE; c.lineWidth = 9 * u; line(c, 0, ty, W, ty); line(c, 0, by, W, by); c.lineWidth = 5 * u;
    for (let i = Math.floor(o2 / s2) - 1; i * s2 - o2 < W; i++) {
      const x = i * s2 - o2; line(c, x, by, x + s2 / 2, ty, x + s2, by);
      if (((i % 3) + 3) % 3 === 1) { const lx = x + s2 / 2, ly = by + 34 * u; c.strokeStyle = INK; c.lineWidth = 2.5; line(c, lx, by, lx, ly); c.fillStyle = INK; c.beginPath(); c.moveTo(lx - 12 * u, ly); c.lineTo(lx + 12 * u, ly); c.lineTo(lx + 32 * u, ly + 20 * u); c.lineTo(lx - 32 * u, ly + 20 * u); c.fill(); c.fillStyle = '#fff6c9'; oval(c, lx, ly + 21 * u, 27 * u, 7 * u); c.fill(); c.strokeStyle = WHITE; c.lineWidth = 5 * u; }
    }
    lab(c, W, base, cam * z * 0.42, u, calm ? 0 : time);
  }
  // 牆邊的設備：機櫃、機械手臂、螢幕、充電座、3D 列印機、維修架
  function lab(c, W, y, off, u, t) {
    const step = 210 * u, i0 = Math.floor(off / step) - 1;
    for (let i = i0; i * step - off < W; i++) {
      const x = i * step - off + hash(i + 60) * 30 * u, k = (((i % 6) + 6) % 6), n = (v) => v * u; c.lineWidth = 3; c.strokeStyle = INK;
      if (k === 0) { // 伺服器機櫃
        for (let q = 0; q < 2; q++) { c.fillStyle = '#39445f'; box(c, x + n(q * 62), y - n(168), n(56), n(190), 6); c.fill(); c.stroke(); for (let r = 0; r < 6; r++) { c.fillStyle = GLASS; box(c, x + n(q * 62 + 8), y - n(156 - r * 25), n(40), n(16), 3); c.fill(); for (let d = 0; d < 3; d++) { c.fillStyle = hash(i * 9 + q * 40 + r * 7 + d + Math.floor(t * 2.2 + hash(r + d * 5) * 9) * 31) > 0.42 ? [LED, GOLD, LED][d] : '#2b4a4d'; circ(c, x + n(q * 62 + 16 + d * 11), y - n(148 - r * 25), n(3)); c.fill(); } } }
      } else if (k === 1) { // 機械手臂
        const a = -1.9 + Math.sin(t * 0.7 + i) * 0.22, b = a + 1.75 + Math.sin(t * 0.9 + i) * 0.25, bx = x + n(50), p = [bx, y - n(38)], q = [p[0] + Math.cos(a) * n(82), p[1] + Math.sin(a) * n(82)], r = [q[0] + Math.cos(b) * n(72), q[1] + Math.sin(b) * n(72)];
        c.fillStyle = '#39445f'; box(c, bx - n(34), y - n(30), n(68), n(50), 6); c.fill(); c.stroke();
        for (const [w, col] of [[n(27), INK], [n(21), SHELL[3]]]) { c.strokeStyle = col; c.lineWidth = w; line(c, ...p, ...q); c.lineWidth = w * 0.76; line(c, ...q, ...r); }
        c.strokeStyle = INK; c.lineWidth = 3; for (const j of [p, q]) { c.fillStyle = STEEL; circ(c, j[0], j[1], n(15)); c.fill(); c.stroke(); c.fillStyle = INK; circ(c, j[0], j[1], n(4)); c.fill(); }
        c.lineWidth = n(6); c.save(); c.translate(...r); c.rotate(b); line(c, 0, 0, n(8), -n(11), n(24), -n(8)); line(c, 0, 0, n(8), n(11), n(24), n(8)); c.restore();
      } else if (k === 2) { // 大螢幕：心電圖一樣的波形
        c.fillStyle = INK; c.fillRect(x + n(62), y - n(80), n(10), n(100)); c.fillStyle = GLASS; box(c, x, y - n(166), n(134), n(92), 10); c.fill(); c.lineWidth = 5; c.stroke(); c.strokeStyle = LED; c.lineWidth = n(3.5); c.beginPath();
        for (let q = 0; q <= 44; q++) { const v = q * 0.42 + t * 2.4 + i; c.lineTo(x + n(12 + q * 2.5), y - n(120 + 17 * Math.sin(v) * Math.sin(v * 0.31))); } c.stroke();
      } else if (k === 3) { // 充電座，還有一隻在睡覺
        c.fillStyle = WHITE; box(c, x, y - n(70), n(118), n(90), 10); c.fill(); c.stroke(); hazard(c, x + n(4), y - n(18), n(110), n(12), n(9));
        c.fillStyle = GOLD; c.beginPath(); for (const p of [[60, -62], [44, -40], [56, -40], [50, -23], [73, -47], [60, -47]]) c.lineTo(x + n(p[0]), y + n(p[1])); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = SHELL[(hash(i + 3) * 8) | 0]; box(c, x + n(16), y - n(104), n(74), n(32), 12); c.fill(); c.stroke(); box(c, x + n(74), y - n(110), n(42), n(36), 10); c.fill(); c.stroke(); c.fillStyle = GLASS; box(c, x + n(84), y - n(103), n(27), n(21), 6); c.fill(); c.strokeStyle = LED; line(c, x + n(89), y - n(92), x + n(95), y - n(92)); line(c, x + n(101), y - n(92), x + n(107), y - n(92));
      } else if (k === 4) { // 3D 列印機
        const hx = x + n(24) + (Math.sin(t * 1.7 + i) + 1) * n(29); c.fillStyle = '#39445f'; box(c, x, y - n(126), n(110), n(146), 8); c.fill(); c.stroke(); c.fillStyle = '#e8f3f7'; box(c, x + n(11), y - n(112), n(88), n(96), 4); c.fill(); c.stroke();
        c.fillStyle = SHELL[(hash(i) * 8) | 0]; box(c, x + n(32), y - n(48), n(46), n(30), 6); c.fill(); c.stroke(); line(c, x + n(11), y - n(74), x + n(99), y - n(74)); c.fillStyle = RED; c.beginPath(); c.moveTo(hx, y - n(84)); c.lineTo(hx + n(18), y - n(84)); c.lineTo(hx + n(18), y - n(66)); c.lineTo(hx + n(9), y - n(54)); c.lineTo(hx, y - n(66)); c.closePath(); c.fill(); c.stroke();
      } else { // 工具牆
        c.fillStyle = '#fff'; box(c, x, y - n(158), n(128), n(82), 6); c.fill(); c.stroke(); c.fillStyle = RED; box(c, x + n(4), y - n(60), n(120), n(80), 6); c.fill(); c.stroke(); for (let q = 0; q < 3; q++) { line(c, x + n(4), y - n(40 - q * 20), x + n(124), y - n(40 - q * 20)); c.fillStyle = WHITE; box(c, x + n(50), y - n(54 - q * 20), n(28), n(7), 3); c.fill(); }
        c.lineWidth = n(8); line(c, x + n(24), y - n(142), x + n(24), y - n(98)); line(c, x + n(12), y - n(145), x + n(36), y - n(145)); c.strokeStyle = BLUE; line(c, x + n(58), y - n(128), x + n(58), y - n(96)); c.strokeStyle = INK; c.lineWidth = n(5); circ(c, x + n(58), y - n(136), n(9)); c.stroke(); circ(c, x + n(96), y - n(120), n(18)); c.strokeStyle = RED; c.stroke();
      }
    }
  }

  /* ---------- 工程師和護欄 ---------- */
  function crowd(c, V, T, kind, cheer, time) {
    const { X, Y, z } = V, i0 = Math.floor(V.left / 0.78), i1 = Math.ceil(V.right / 0.78), ol = Math.max(1.5, z * 0.022);
    c.lineJoin = c.lineCap = 'round';
    for (let i = i0; i <= i1; i++) {
      const h = hash(i * 7 + 1); if (h < 0.36) continue;
      const wx = i * 0.78 + hash(i + 77) * 0.25, hop = cheer > 0 ? Math.abs(Math.sin(time * 9 + h * 20)) * 0.16 * cheer : Math.sin(time * 1.6 + h * 30) * 0.008;
      const x = X(wx), y = Y(T.height(wx) + 0.74 + hop), r = 0.155 * z, skin = ['#f6cfa4', '#c98a5c', '#fbdcb8'][(hash(i + 8) * 3) | 0], coat = [WHITE, WHITE, SHELL[0], BLUE][(hash(i + 200) * 4) | 0];
      c.lineWidth = ol; c.strokeStyle = INK;
      const up = cheer > 0.1 && h > 0.5;
      if (up) for (const s of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = z * 0.085; line(c, x + s * r, y + r * 1.6, x + s * r * 1.7, y - r * 1.2); c.lineWidth = z * 0.05; c.strokeStyle = coat; c.stroke(); }
      c.strokeStyle = INK; c.lineWidth = ol; c.fillStyle = coat; box(c, x - r * 1.25, y + r * 0.85, r * 2.5, r * 4, r * 0.8); c.fill(); c.stroke();
      if (coat === WHITE) { c.fillStyle = BLUE; c.beginPath(); c.moveTo(x - r * 0.45, y + r * 0.9); c.lineTo(x + r * 0.45, y + r * 0.9); c.lineTo(x, y + r * 1.9); c.closePath(); c.fill(); c.stroke(); }
      if (!up && h > 0.72) { c.fillStyle = GLASS; box(c, x + r * 0.2, y + r * 1.35, r * 1.5, r * 1.1, r * 0.2); c.fill(); c.stroke(); c.fillStyle = LED; box(c, x + r * 0.42, y + r * 1.6, r * 0.8, r * 0.16); c.fill(); box(c, x + r * 0.42, y + r * 1.92, r * 0.5, r * 0.16); c.fill(); }
      c.fillStyle = skin; circ(c, x, y, r); c.fill(); c.stroke();
      const hat = hash(i + 40);
      if (hat < 0.62) { c.fillStyle = [GOLD, WHITE, SHELL[0]][(hat * 4.8) | 0]; c.beginPath(); c.arc(x, y - r * 0.22, r * 1.03, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.lineWidth = z * 0.045; line(c, x - r * 1.15, y - r * 0.2, x + r * 1.45, y - r * 0.2); c.lineWidth = ol; }
      else { c.fillStyle = hat < 0.8 ? INK : '#7a4a2c'; c.beginPath(); c.arc(x, y - r * 0.12, r * 1.03, Math.PI * 1.02, -0.05); c.quadraticCurveTo(x, y - r * 0.55, x - r, y - r * 0.12); c.fill(); }
      c.fillStyle = INK; const look = r * 0.12;
      for (const s of [-1, 1]) { circ(c, x + s * r * 0.36 + look, y + r * 0.08, r * 0.11); c.fill(); if (h > 0.6 && h < 0.8) { circ(c, x + s * r * 0.36 + look, y + r * 0.08, r * 0.28); c.stroke(); } }
      c.beginPath(); if (cheer > 0.1) { c.ellipse(x + look, y + r * 0.52, r * 0.24, r * 0.26, 0, 0, TAU); c.fillStyle = '#a3271a'; c.fill(); } else c.arc(x + look, y + r * 0.38, r * 0.2, 0.2, Math.PI - 0.2); c.stroke();
    }
    const L = 2.6, j0 = Math.floor(V.left / L), j1 = Math.ceil(V.right / L); c.strokeStyle = INK; c.lineWidth = ol;
    for (let j = j0; j <= j1; j++) {
      const a = j * L, b = a + L - 0.06, ha = T.height(a), hb = T.height(b);
      let up = 0; for (let q = 1; q < 13; q++) up = Math.max(up, T.height(a + (b - a) * q / 13) - ha - (hb - ha) * q / 13); // 掛高一點，別被階梯吃掉
      const xa = X(a), xb = X(b), m = ((j % 4) + 4) % 4;
      c.save(); c.translate(xa, Y(ha + up)); c.transform(1, (Y(hb) - Y(ha)) / (xb - xa), 0, 1, 0, 0); const w = xb - xa, hh = 0.42 * z;
      c.fillStyle = [WHITE, SHELL[0], WHITE, INK][m]; box(c, 0, -hh, w, hh + up * z + 2, 3); c.fill(); c.stroke(); hazard(c, 1, -hh + 1, w - 2, 0.07 * z, 0.09 * z);
      c.fillStyle = [INK, INK, INK, LED][m]; c.font = `800 ${(0.21 * z).toFixed(1)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(SIGNS[((j % 10) + 10) % 10], w / 2, -hh * 0.4, w * 0.9);
      c.restore(); c.fillStyle = INK; c.fillRect(xb, Y(hb + up) - hh * 1.14, Math.max(2, 0.05 * z), hh * 1.14 + up * z);
    }
  }

  /* ---------- 測試跑道 ---------- */
  function ground(c, V, T, kind, D) {
    const K = THEME[kind], { X, Y, H, z } = V, pts = [];
    let i = T.seg(V.left - 1); pts.push([V.left - 1, T.height(V.left - 1)]);
    for (i++; i < T.xs.length && T.xs[i] < V.right + 1; i++) pts.push([T.xs[i], T.ys[i]]);
    pts.push([V.right + 1, T.height(V.right + 1)]);
    const path = (off) => { for (const p of pts) c.lineTo(X(p[0]), Y(p[1]) + off); };
    c.beginPath(); path(D); c.lineTo(X(V.right + 1), H + 5); c.lineTo(X(V.left - 1), H + 5); c.closePath(); c.fillStyle = K.front; c.fill();
    c.beginPath(); path(0); for (let k = pts.length - 1; k >= 0; k--) c.lineTo(X(pts[k][0]), Y(pts[k][1]) + D); c.closePath(); c.fillStyle = K.top; c.fill();
    if (T.tiles) for (let x = Math.max(0, Math.floor(V.left)); x < V.right; x++) { const q = Math.log(T.tiles[x] || 1) / Math.log(0.11); c.fillStyle = `rgb(${63 + 180 * q},${116 + 134 * q},${232 + 22 * q})`; c.fillRect(X(x), Y(0), z + 1, D); } // 拼接地板：越淺越滑
    c.lineJoin = 'round'; c.strokeStyle = K.lane; c.lineWidth = Math.max(1.5, z * 0.018);
    for (let k = 1; k < 4; k++) { c.beginPath(); path(D * k / 4); c.stroke(); }
    const x0 = Math.floor(V.left), n = Math.ceil(V.right); // 半公尺一格的定位格線
    if (kind !== 'stairs') for (let x = x0 * 2; x <= n * 2; x++) { const y = Y(T.height(x / 2)); line(c, X(x / 2), y, X(x / 2), y + D); }
    for (let x = x0; x <= n; x++) {
      const h = hash(x * 31), y = Y(T.height(x + 0.25));
      if (kind === 'ice') { c.strokeStyle = '#a9d6e6'; c.lineWidth = 3; for (let k = 0; k < 3; k++) { const wx = x + hash(x * 31 + k * 7), py = Y(T.height(wx)) + D * (0.1 + 0.8 * hash(x * 17 + k)); line(c, X(wx), py, X(wx + 0.12 + 0.25 * h), py - z * 0.06); } }
      if (kind === 'flat' && !T.tiles && h < 0.42) tagMark(c, X(x + 0.08), y + D * (h < 0.2 ? 0.05 : 0.55), z * 0.34, D * 0.15, x);
    }
    if (kind === 'stairs') { c.strokeStyle = K.front; c.lineWidth = 2; for (const p of pts) line(c, X(p[0]), Y(p[1]), X(p[0]), Y(p[1]) + D); c.strokeStyle = K.lane; c.lineWidth = Math.max(2, z * 0.02); for (let x = x0 * 4; x <= n * 4; x++) for (let k = 0; k < 6; k++) { const wx = x / 4 + (k % 2) * 0.12, y = Y(T.height(wx)) + D * (k + 0.5) / 6, s = (x + k) % 2 ? 1 : -1; line(c, X(wx) - z * 0.03, y + s * z * 0.018, X(wx) + z * 0.03, y - s * z * 0.018); } }
    c.strokeStyle = INK; c.lineWidth = Math.max(2.5, z * 0.03); c.beginPath(); path(0); c.stroke(); c.beginPath(); path(D); c.stroke();
    const sx = X(0.75); if (sx > -60) { c.save(); c.translate(sx, Y(0)); c.rotate(Math.PI / 2); hazard(c, 0, -0.16 * z, D, 0.16 * z, 0.13 * z); c.restore(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let m = Math.max(5, Math.ceil(V.left / 5) * 5); m < V.right + 1; m += 5) { const x = X(m), y = Y(T.height(m)) + D; c.fillStyle = K.edge; c.font = `800 ${(0.28 * z).toFixed(1)}px ${FONT}`; c.fillText(m + ' 公尺', x, y + 0.3 * z); c.fillRect(x - 2, y + 3, 4, 0.1 * z); }
  }
  // 貼在地上的定位方塊，相機看了就知道自己在哪
  function tagMark(c, x, y, w, h, seed) {
    c.fillStyle = WHITE; c.fillRect(x, y, w, h); c.fillStyle = INK; c.fillRect(x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8); c.fillStyle = WHITE;
    for (let q = 0; q < 9; q++) if (hash(seed * 11 + q) > 0.5) c.fillRect(x + w * (0.245 + 0.17 * (q % 3)), y + h * (0.245 + 0.17 * ((q / 3) | 0)), w * 0.18, h * 0.18);
  }

  function flag(c, x, y, z, text, big, time, lift) {
    const h = (big ? 1.62 : 0.95) * z * lift, w = (big ? 1.05 : 0.5) * z, fh = (big ? 0.42 : 0.26) * z; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(3, z * 0.05); line(c, x, y, x, y - h);
    c.lineWidth = Math.max(1.5, z * 0.022); c.fillStyle = big ? GLASS : GOLD; box(c, x - (big ? w * 0.1 : 0), y - h, w, fh, z * 0.05); c.fill(); c.stroke();
    if (big) { c.fillStyle = Math.sin(time * 6) > 0 ? RED : '#7c2417'; circ(c, x, y - h - z * 0.07, z * 0.065); c.fill(); c.stroke(); }
    c.fillStyle = big ? LED : INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${(big ? 0.23 : 0.16) * z}px ${FONT}`; c.fillText(text, x + w * (big ? 0.4 : 0.5), y - h + fh * 0.53, w * 0.88);
  }

  /* ---------- 機器狗 ---------- */
  const at = (V, b, lx, ly) => [V.X(b.x + Math.cos(b.a) * lx - Math.sin(b.a) * ly), V.Y(b.y + Math.sin(b.a) * lx + Math.cos(b.a) * ly)];
  function motor(c, x, y, r, col, ol, a) {
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = ol; circ(c, x, y, r); c.fill(); c.stroke(); c.fillStyle = STEEL; circ(c, x, y, r * 0.55); c.fill(); c.strokeStyle = INK; c.lineWidth = ol * 0.9; line(c, x - Math.cos(a) * r * 0.36, y - Math.sin(a) * r * 0.36, x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36);
  }
  // V 提供 X()、Y()、z；mood: run | face | flip | belly | bored | ufo | proud
  function dog(c, V, sim, look, st) {
    const z = V.z, S = sim.S, t = st.time, col = SHELL[look.fur], dk = SHELL_DARK[look.fur], two = look.fur2 === look.fur ? SHELL[(look.fur + 2) % 8] : SHELL[look.fur2], ol = Math.max(1.6, z * 0.026), mood = st.mood, dead = !!sim.out && sim.out !== 'bored';
    c.lineJoin = c.lineCap = 'round';
    const leg = (L, far) => {
      const a = at(V, L.th, 0, S.thigh / 2), k = at(V, L.sh, 0, S.shin / 2), p = at(V, L.sh, 0, -S.shin / 2 + 0.01), up = far ? dk : look.mark === 4 ? two : col, metal = far ? STEEL_DARK : STEEL;
      const bar = (q, r, w, f) => { c.strokeStyle = INK; c.lineWidth = w + ol * 2; line(c, ...q, ...r); c.strokeStyle = f; c.lineWidth = w; line(c, ...q, ...r); };
      bar(k, p, z * 0.055, metal); c.fillStyle = INK; circ(c, p[0], p[1], z * 0.056); c.fill(); c.fillStyle = far ? '#444e68' : '#5d6a8a'; circ(c, p[0] - z * 0.012, p[1] - z * 0.014, z * 0.02); c.fill();
      bar(a, k, z * 0.105, up); motor(c, k[0], k[1], z * 0.062, metal, ol, -L.sh.a); motor(c, a[0], a[1], z * 0.098, up, ol, -L.th.a);
    };
    leg(sim.legs[1], true); leg(sim.legs[3], true);
    const T = sim.torso, r = S.r * z * 1.05, hl = S.len / 2 * z + r * 0.75;
    c.save(); c.translate(V.X(T.x), V.Y(T.y)); c.rotate(-T.a); c.strokeStyle = INK;
    // 尾巴：彈簧、插頭線、天線球、螺絲
    const wag = mood === 'run' || mood === 'proud' ? Math.sin(t * 16 + st.seed) * 0.3 : dead ? -1 : -0.3;
    c.save(); c.translate(-hl + r * 0.1, -r * 0.5); c.rotate(wag);
    if (look.tail === 0) { c.beginPath(); c.moveTo(0, 0); for (let q = 0; q <= 40; q++) { const A = q / 40 * TAU * 4; c.lineTo(-q / 40 * r * 1.35 + Math.cos(A) * r * 0.12, -q / 40 * r * 1.35 + Math.sin(A) * r * 0.3); } c.lineWidth = ol * 2.4; c.stroke(); c.strokeStyle = STEEL; c.lineWidth = ol; c.stroke(); }
    else if (look.tail === 1) { c.lineWidth = ol * 2.6; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * 1.3, r * 0.3, -r * 0.5, -r * 1.5, -r * 1.5, -r * 1.2); c.stroke(); c.save(); c.translate(-r * 1.5, -r * 1.2); c.rotate(0.3); c.lineWidth = ol; c.fillStyle = WHITE; box(c, -r * 0.5, -r * 0.3, r * 0.5, r * 0.6, r * 0.12); c.fill(); c.stroke(); c.lineWidth = ol * 1.6; line(c, -r * 0.5, -r * 0.14, -r * 0.85, -r * 0.14); line(c, -r * 0.5, r * 0.14, -r * 0.85, r * 0.14); c.restore(); }
    else if (look.tail === 2) { c.lineWidth = ol * 2; line(c, 0, 0, -r * 0.8, -r * 1.25); c.lineWidth = ol; c.fillStyle = two; circ(c, -r * 0.85, -r * 1.35, r * 0.32); c.fill(); c.stroke(); }
    else { c.lineWidth = ol; c.fillStyle = STEEL; box(c, -r * 0.6, -r * 0.18, r * 0.7, r * 0.36, r * 0.08); c.fill(); c.stroke(); box(c, -r * 0.85, -r * 0.4, r * 0.32, r * 0.8, r * 0.1); c.fill(); c.stroke(); }
    c.restore();
    // 電池背包、機身
    c.lineWidth = ol; c.fillStyle = '#39445f'; const bw = hl * (0.7 + look.fluff * 0.4); box(c, -bw * 0.62, -r * 1.36, bw, r * 0.6, r * 0.16); c.fill(); c.stroke();
    const shape = () => box(c, -hl, -r, hl * 2, r * 1.95, [r * 0.55, r * 0.75, r * 0.6, r * 0.8]);
    shape(); c.fillStyle = col; c.fill(); c.save(); c.clip(); c.fillStyle = two;
    if (look.mark === 1) hazard(c, -hl, r * 0.3, hl * 2, r * 0.38, r * 0.3);
    if (look.mark === 2) c.fillRect(-hl, -r, hl * 0.75, r * 2);
    if (look.mark === 3) { c.fillStyle = INK; for (let k = 0; k < 4; k++) { box(c, -hl * 0.05 + k * r * 0.34, -r * 0.35, r * 0.15, r * 0.75, r * 0.07); c.fill(); } }
    if (look.mark === 4) { c.fillRect(-hl, -r * 0.22, hl * 2, r * 0.36); }
    c.fillStyle = 'rgba(27,35,56,.16)'; c.fillRect(-hl, r * 0.62, hl * 2, r); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-hl, -r * 0.93, hl * 2, r * 0.17); c.restore();
    shape(); c.strokeStyle = INK; c.lineWidth = ol; c.stroke();
    if (look.brow > 0.72) { c.save(); c.translate(hl * 0.12, r * 0.12); c.rotate(-0.5); c.fillStyle = '#dfe4ec'; box(c, -r * 0.55, -r * 0.17, r * 1.1, r * 0.34, 2); c.fill(); c.lineWidth = ol * 0.6; c.stroke(); c.restore(); } // 膠帶
    c.fillStyle = dead ? RED : mood === 'bored' ? GOLD : LED; c.lineWidth = ol * 0.8; box(c, -hl * 0.78, -r * 0.56, r * 0.62, r * 0.2, r * 0.1); c.fill(); c.stroke(); // 狀態燈
    if (st.bib) { c.fillStyle = GOLD; c.lineWidth = ol; star(c, 0, -r * 0.02, r * 0.72); }
    c.restore();
    // 脖子是一根桿子
    const nk = at(V, T, S.len / 2 + 0.02, 0.07), hd = [V.X(sim.head.x), V.Y(sim.head.y)]; c.strokeStyle = INK; c.lineWidth = z * 0.09 + ol * 2; line(c, ...nk, ...hd); c.strokeStyle = STEEL; c.lineWidth = z * 0.09; line(c, ...nk, ...hd);
    leg(sim.legs[0], false); leg(sim.legs[2], false);
    head(c, hd[0], hd[1], -sim.head.a, S.head * z, look, st, ol, Math.max(-1, Math.min(1, sim.head.vy * 0.25)));
  }

  function head(c, x, y, a, R, look, st, ol, vy) {
    const col = SHELL[look.fur], dk = SHELL_DARK[look.fur], two = look.fur2 === look.fur ? SHELL[(look.fur + 2) % 8] : SHELL[look.fur2], mood = st.mood, t = st.time, off = mood === 'face' || mood === 'flip' || mood === 'belly' || mood === 'ufo';
    c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = INK; c.lineWidth = ol; c.lineJoin = c.lineCap = 'round';
    // 耳朵：天線、雷達碟、兔耳天線、警示燈
    const e = look.ear; c.save(); c.translate(-R * 0.3, -R * 0.85); c.rotate(-vy * 0.5);
    if (e === 0) { c.lineWidth = ol * 2; line(c, 0, 0, -R * 0.3, -R * 0.85); c.lineWidth = ol; c.fillStyle = RED; circ(c, -R * 0.32, -R * 0.95, R * 0.17); c.fill(); c.stroke(); }
    else if (e === 1) { c.lineWidth = ol * 2; line(c, 0, 0, 0, -R * 0.35); c.save(); c.translate(0, -R * 0.55); c.rotate(-0.75); c.lineWidth = ol; c.fillStyle = WHITE; c.beginPath(); c.arc(0, -R * 0.22, R * 0.52, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); line(c, 0, -R * 0.2, 0, -R * 0.55); c.fillStyle = RED; circ(c, 0, -R * 0.58, R * 0.1); c.fill(); c.restore(); }
    else if (e === 2) for (const s of [-1, 1]) { c.lineWidth = ol; c.save(); c.translate(R * (s > 0 ? 0.55 : 0), 0); c.rotate(s * 0.24); c.fillStyle = s > 0 ? dk : two; box(c, -R * 0.15, -R * 1.05, R * 0.3, R * 1.15, R * 0.15); c.fill(); c.stroke(); c.restore(); }
    else { const on = off && Math.sin(t * 14) > 0; c.fillStyle = off ? (on ? '#ff6b52' : '#a3271a') : GOLD; c.beginPath(); c.arc(R * 0.2, -R * 0.12, R * 0.32, Math.PI, 0); c.lineTo(R * 0.52, R * 0.05); c.lineTo(-R * 0.12, R * 0.05); c.closePath(); c.fill(); c.stroke(); c.fillStyle = INK; box(c, -R * 0.22, 0, R * 0.84, R * 0.16, 2); c.fill(); }
    c.restore();
    // 頭殼、鏡頭鼻子、螢幕
    const nl = R * (0.2 + look.snout * 0.28); c.fillStyle = '#39445f'; box(c, R * 0.95, R * 0.02, nl + R * 0.12, R * 0.52, R * 0.1); c.fill(); c.stroke(); c.fillStyle = off ? '#3a4a55' : BLUE; box(c, R * 0.95 + nl, R * 0.08, R * 0.2, R * 0.4, R * 0.1); c.fill(); c.stroke();
    c.fillStyle = col; box(c, -R, -R * 0.92, R * 2.06, R * 1.8, R * 0.46); c.fill(); c.stroke(); c.fillStyle = look.mark ? two : dk; box(c, -R * 0.86, -R * 0.3, R * 0.2, R * 0.55, R * 0.1); c.fill(); c.stroke();
    c.fillStyle = GLASS; box(c, -R * 0.52, -R * 0.68, R * 1.4, R * 1.24, R * 0.28); c.fill(); c.stroke();
    const lit = off ? '#ff7d66' : mood === 'bored' ? GOLD : LED, ey = -R * 0.17, er = R * 0.2, X = [-R * 0.14, R * 0.5]; c.strokeStyle = c.fillStyle = lit; c.lineWidth = Math.max(1.5, R * 0.13);
    const blink = !st.calm && mood === 'run' && (t * 0.7 + st.seed * 0.37) % 1 > 0.94;
    for (const ex of X) {
      if (mood === 'bored' || blink) line(c, ex - er * 0.8, ey, ex + er * 0.8, ey);
      else if (mood === 'proud') { c.beginPath(); c.arc(ex, ey + er * 0.4, er * 0.85, Math.PI * 1.1, -Math.PI * 0.1); c.stroke(); }
      else if (mood === 'belly') { line(c, ex - er * 0.7, ey - er * 0.7, ex + er * 0.7, ey + er * 0.7); line(c, ex + er * 0.7, ey - er * 0.7, ex - er * 0.7, ey + er * 0.7); }
      else if (mood === 'face') line(c, ex + (ex < 0 ? -1 : 1) * er * 0.7, ey - er * 0.8, ex + (ex < 0 ? 1 : -1) * er * 0.5, ey, ex + (ex < 0 ? -1 : 1) * er * 0.7, ey + er * 0.8);
      else if (off) { const s = st.calm ? 0 : t * 6; c.beginPath(); c.arc(ex, ey, er * 0.75, s, s + 4.6); c.stroke(); }
      else { box(c, ex - er * 0.6 + R * 0.03, ey - er - vy * er * 0.3, er * 1.2, er * 2, er * 0.55); c.fill(); }
      if (look.brow > 0.45 && !off && mood !== 'proud') { c.lineWidth = R * 0.09; const s = ex < 0 ? 1 : -1; line(c, ex - er * 0.9, ey - er * (1.45 + s * 0.25), ex + er * 0.9, ey - er * (1.45 - s * 0.25)); c.lineWidth = Math.max(1.5, R * 0.13); }
    }
    c.lineWidth = Math.max(1.2, R * 0.1); const my = R * 0.27;
    if (off) line(c, -R * 0.12, my, R * 0.04, my - R * 0.1, R * 0.18, my + R * 0.06, R * 0.32, my - R * 0.1, R * 0.48, my);
    else if (mood === 'bored') line(c, R * 0.05, my, R * 0.32, my); else { c.beginPath(); c.arc(R * 0.18, my - R * 0.1, R * 0.2, 0.25, Math.PI - 0.25); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(R * 0.35, -R * 0.64); c.lineTo(R * 0.62, -R * 0.64); c.lineTo(R * 0.22, R * 0.5); c.lineTo(-R * 0.05, R * 0.5); c.fill();
    if (off && st.fresh && !st.calm) for (let k = 0; k < 3; k++) { const p = (t * 0.8 + k / 3) % 1; c.globalAlpha = 0.6 * (1 - p); c.fillStyle = '#6b768d'; circ(c, -R * 0.5 + Math.sin(k * 3 + t * 2) * R * 0.2, -R * (1 + p * 1.6), R * (0.18 + p * 0.35)); c.fill(); }
    c.restore();
  }
  function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); }

  /* ---------- 透視：畫的都是物理引擎裡真的數字 ---------- */
  const heat = (v) => v < 0.5 ? LED : v < 0.85 ? GOLD : '#ff5a3c';
  function xray(c, V, sim, dt) {
    const z = V.z, S = sim.S, bone = (b, l) => [...at(V, b, 0, l / 2), ...at(V, b, 0, -l / 2)]; c.save(); c.lineCap = c.lineJoin = 'round';
    const two = (w, col, p) => { c.strokeStyle = GLASS; c.lineWidth = w + 4; line(c, ...p); c.strokeStyle = col; c.lineWidth = w; line(c, ...p); };
    two(3.5, WHITE, [...at(V, sim.torso, -S.len / 2, 0), ...at(V, sim.torso, S.len / 2, 0), V.X(sim.head.x), V.Y(sim.head.y)]);
    for (const L of sim.legs) { two(3.5, WHITE, bone(L.th, S.thigh)); two(3.5, WHITE, bone(L.sh, S.shin)); }
    // 馬達：出了多少力（佔最大力氣的比例）
    for (const L of sim.legs) for (const [j, p] of [[L.hip, at(V, L.th, 0, S.thigh / 2)], [L.knee, at(V, L.sh, 0, S.shin / 2)]]) {
      const v = Math.min(1, Math.abs(j.pm) / (j.mt || 1)); j.show = (j.show || 0) + (v - (j.show || 0)) * Math.min(1, dt * 14); const r = z * 0.085;
      c.fillStyle = GLASS; circ(c, p[0], p[1], r); c.fill(); c.strokeStyle = heat(j.show); c.lineWidth = r * 0.5; c.beginPath(); c.arc(p[0], p[1], r * 0.72, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.04, j.show)); c.stroke();
    }
    // 地面推腳的力：箭頭越長越大力
    const W = sim.mass * 9.8 / 120;
    for (const q of sim.pts) { const k = Math.min(1, dt * 18); q.sx = (q.sx || 0) + ((q.on ? q.nx * q.pn + q.ny * q.ptg : 0) - (q.sx || 0)) * k; q.sy = (q.sy || 0) + ((q.on ? q.ny * q.pn - q.nx * q.ptg : 0) - (q.sy || 0)) * k;
      const f = Math.hypot(q.sx, q.sy) / W; if (f < 0.12 || !q.on) continue; const s = Math.min(1, 1.5 / f) * z * 0.42 / W, x = V.X(q.b.x + q.rx), y = V.Y(q.b.y + q.ry), tx = x + q.sx * s, ty = y - q.sy * s, a = Math.atan2(ty - y, tx - x), h = z * 0.08;
      two(4, '#ffe04a', [x, y, tx, ty]); two(4, '#ffe04a', [tx - Math.cos(a - 0.6) * h, ty - Math.sin(a - 0.6) * h, tx, ty, tx - Math.cos(a + 0.6) * h, ty - Math.sin(a + 0.6) * h]); }
    // 重心
    const p = mass(sim), x = V.X(p[0]), y = V.Y(p[1]), r = z * 0.075; c.fillStyle = WHITE; c.strokeStyle = INK; c.lineWidth = 2.5; circ(c, x, y, r); c.fill(); c.fillStyle = INK; for (const q of [0, Math.PI]) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, q, q + Math.PI / 2); c.closePath(); c.fill(); } circ(c, x, y, r); c.stroke();
    c.restore();
  }
  function mass(sim) { let x = 0, y = 0, m = 0; for (const b of sim.bodies) { x += b.x * b.m; y += b.y * b.m; m += b.m; } return [x / m, y / m]; }

  function shout(c, x, y, size, text, col, rot, alpha) {
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(rot); c.font = `800 ${size * 0.86}px ${FONT}`; const w = c.measureText(text).width + size * 0.7, h = size * 1.3; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(2, size * 0.1); c.fillStyle = col;
    c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, size * 0.24); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-size * 0.2, h / 2 - 1); c.lineTo(-size * 0.05, h / 2 + size * 0.34); c.lineTo(size * 0.24, h / 2 - 1); c.fill(); c.stroke(); c.fillRect(-size * 0.18, h / 2 - size * 0.12, size * 0.4, size * 0.12);
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, size * 0.04); c.restore();
  }

  // 玩家的工具：綁著拳擊手套的推桿（真的實驗室也會拿桿子推機器狗）
  function hand(c, x, y, s, press) {
    c.save(); c.translate(x, y); c.rotate(-0.62); c.scale(s, s); c.translate(0, press ? -4 : 0); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 13; line(c, 0, 44, 0, 150); c.strokeStyle = GOLD; c.lineWidth = 7; line(c, 0, 44, 0, 150);
    c.strokeStyle = INK; c.lineWidth = 3.2; c.fillStyle = WHITE; c.beginPath(); c.roundRect(-11, 36, 22, 15, 4); c.fill(); c.stroke(); c.fillStyle = RED; c.beginPath(); c.moveTo(-12, 38); c.bezierCurveTo(-26, 26, -23, -4, 0, -4); c.bezierCurveTo(22, -4, 24, 22, 13, 38); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-19, 14); c.bezierCurveTo(-31, 10, -33, 28, -20, 31); c.bezierCurveTo(-11, 32, -8, 25, -9, 18); c.fill(); c.stroke(); c.restore();
  }

  // 快轉十代時的螢幕：代數和成績都是背景裡真的算出來的
  function flash(c, W, H, num, part, note) {
    const w = Math.min(430, W * 0.86), h = Math.min(H * 0.8, w * 0.56), x = (W - w) / 2, y = (H - h) / 2, n = 20, g = w * 0.86 / n;
    c.fillStyle = 'rgba(27,35,56,.45)'; c.fillRect(0, 0, W, H); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 5; c.fillStyle = STEEL; box(c, x - 10, y - 10, w + 20, h + 20, 20); c.fill(); c.stroke(); c.fillStyle = GLASS; box(c, x, y, w, h, 12); c.fill(); c.stroke();
    c.fillStyle = LED; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${h * 0.12}px ${FONT}`; c.fillText('虛擬測試場加速中', W / 2, y + h * 0.16); c.fillStyle = WHITE; c.font = `800 ${h * 0.3}px ${FONT}`; c.fillText('第 ' + num + ' 代', W / 2, y + h * 0.42);
    for (let i = 0; i < n; i++) { c.fillStyle = i < part * n ? LED : '#28434a'; c.fillRect(x + w * 0.07 + i * g, y + h * 0.65, g * 0.72, h * 0.1); } c.fillStyle = GOLD; c.font = `800 ${h * 0.1}px ${FONT}`; c.fillText(note, W / 2, y + h * 0.87);
  }

  root.WobblyArt = { INK, PAPER, RED, GOLD, GREEN, BLUE, PINK, WHITE, GLASS, LED, THEME, FONT, hash, heat, sky, crowd, ground, flag, dog, xray, shout, hand, flash, oval, circ, box, line };
})(window);
