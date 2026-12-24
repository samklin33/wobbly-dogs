/* 歪狗演化場：全部用程式畫的插圖。風格是套色沒對準的里民運動會海報。 */
(function (root) {
  'use strict';
  const INK = '#2b211c', PAPER = '#fbeecb', RED = '#e2452a', GOLD = '#f4b52e', GREEN = '#2e8b57', BLUE = '#2459a6', PINK = '#f3a0a2', WHITE = '#fffaf0';
  const FUR = ['#eeb044', '#574840', '#fff6e3', '#b0643a', '#93b3b5', '#f2a79d', '#8dbb66', '#dc5a34'];
  const FUR_DARK = ['#c98a24', '#3a2e29', '#dccfb4', '#824423', '#6b8c90', '#cf7d74', '#67944a', '#ab3c1d'];
  const FONT = '"Huninn","jf-openhuninn","PingFang TC","Microsoft JhengHei","Noto Sans TC","WenQuanYi Zen Hei",sans-serif';
  const TAU = Math.PI * 2;
  const hash = (n) => { let x = Math.imul((n | 0) ^ 0x5bd1e995, 0x27d4eb2d); x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; return (x >>> 0) / 4294967296; };
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); };
  const oval = (c, x, y, a, b, t) => { c.beginPath(); c.ellipse(x, y, a, b, t || 0, 0, TAU); };

  const THEME = {
    flat: { sky: '#f9dfa4', sun: RED, far: '#a9d2bd', mid: '#5fae92', top: '#dc6a45', lane: '#f7c9a6', front: '#a83f25', edge: '#fff3dc', dust: '#eab08d' },
    hills: { sky: '#c9e8dc', sun: GOLD, far: '#94cfa0', mid: '#4f9f68', top: '#8cc152', lane: '#a9d670', front: '#4d7d2c', edge: '#e2f3b4', dust: '#c9e39a' },
    ice: { sky: '#f7cfc6', sun: '#fff6e3', far: '#f2aaa6', mid: '#d9767a', top: '#d6f1f3', lane: '#f4fdfd', front: '#7fbcc9', edge: '#ffffff', dust: '#ffffff' },
    stairs: { sky: '#f6c667', sun: '#fff0c2', far: '#e58a4f', mid: '#c4512f', top: '#cbbfa8', lane: '#e2d8c3', front: '#85745f', edge: '#f4ecdb', dust: '#e2d8c3' },
  };
  const SIGNS = ['阿珠麵店', '老王輪胎', '歡迎里長蒞臨', '禁止餵香腸', '跌倒不收費', '好狗命銀樓', '大腿海產', '安全第一', '慢慢來比較快', '本里零貓咪'];

  let dots = null;
  function halftone(c) {
    if (dots) return dots;
    const k = document.createElement('canvas'); k.width = k.height = 10;
    const g = k.getContext('2d'); g.fillStyle = 'rgba(43,33,28,.16)';
    circ(g, 2.5, 2.5, 1.5); g.fill(); circ(g, 7.5, 7.5, 1.5); g.fill();
    return (dots = c.createPattern(k, 'repeat'));
  }

  /* ---------- 背景 ---------- */
  function sky(c, W, H, horizon, cam, z, kind, time, calm) {
    const T = THEME[kind];
    c.fillStyle = T.sky; c.fillRect(0, 0, W, H);
    const u = Math.min(1.25, Math.max(0.62, H / 640)), sx = W * 0.74, sy = horizon * 0.36, r = 92 * u;
    // 太陽放射線，像舊海報
    c.save(); c.globalAlpha = 0.28; c.fillStyle = kind === 'ice' ? '#fff' : '#fff6da';
    const spin = calm ? 0 : time * 0.02;
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU + spin, R = W + H;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a) * R, sy + Math.sin(a) * R); c.lineTo(sx + Math.cos(a + 0.2) * R, sy + Math.sin(a + 0.2) * R); c.fill();
    }
    c.restore();
    c.fillStyle = T.sun; circ(c, sx, sy, r); c.fill();
    c.fillStyle = halftone(c); circ(c, sx + 5, sy + 5, r); c.fill();
    // 雲
    for (let i = 0; i < 4; i++) {
      const w = 300, span = W + w * 2, x = ((hash(i + 5) * span + i * 340 - cam * z * 0.06 + (calm ? 0 : time * 6)) % span + span) % span - w, y = horizon * (0.1 + 0.13 * i);
      c.fillStyle = WHITE; c.beginPath();
      c.ellipse(x, y, 52 * u, 15 * u, 0, 0, TAU); c.ellipse(x + 26 * u, y - 13 * u, 28 * u, 18 * u, 0, 0, TAU); c.ellipse(x - 18 * u, y - 9 * u, 22 * u, 13 * u, 0, 0, TAU); c.fill();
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
  // 鐵皮屋、水塔、檳榔樹
  function town(c, W, base, off, u, kind) {
    const step = 118 * u, i0 = Math.floor(off / step) - 1, n = Math.ceil(W / step) + 3;
    c.lineWidth = 2.5; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round';
    for (let i = i0; i < i0 + n; i++) {
      const h = hash(i * 13 + 3), x = i * step - off, y = base + 14;
      if (h < 0.42) {
        const w = 82 * u, ht = (44 + hash(i) * 52) * u, col = ['#fbe3b1', '#9fd0c5', '#f1a48d', '#fff4dc'][(hash(i + 9) * 4) | 0];
        c.fillStyle = col; c.fillRect(x + 3, y - ht + 3, w, ht + 30); c.strokeRect(x, y - ht, w, ht + 30);
        c.fillStyle = ['#e2452a', '#2459a6', '#2e8b57'][(hash(i + 31) * 3) | 0];
        c.beginPath(); c.moveTo(x - 7 * u, y - ht); c.lineTo(x + w * 0.3, y - ht - 20 * u); c.lineTo(x + w + 7 * u, y - ht); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = INK;
        for (let k = 0; k < 2; k++) c.fillRect(x + (14 + k * 32) * u, y - ht + 14 * u, 17 * u, 15 * u);
        if (h < 0.24) { // 不鏽鋼水塔
          const tx = x + w * 0.76, ty = y - ht - 12 * u;
          c.fillStyle = '#dfe6e2'; c.beginPath(); c.rect(tx - 10 * u, ty - 22 * u, 20 * u, 22 * u); c.fill(); c.stroke();
          c.beginPath(); c.ellipse(tx, ty - 22 * u, 10 * u, 5 * u, 0, Math.PI, 0); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(tx - 8 * u, ty); c.lineTo(tx - 8 * u, ty + 11 * u); c.moveTo(tx + 8 * u, ty); c.lineTo(tx + 8 * u, ty + 12 * u); c.stroke();
        }
      } else if (h < 0.85) {
        for (let k = 0; k < (h < 0.6 ? 1 : 2); k++) palm(c, x + (30 + k * 38) * u, y + 20, (92 + hash(i * 3 + k) * 60) * u, u, kind);
      }
    }
  }
  function palm(c, x, y, h, u, kind) {
    c.save(); c.lineWidth = 7 * u; c.strokeStyle = INK; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5 * u, y - h / 2, x, y - h); c.stroke();
    c.lineWidth = 3 * u; c.strokeStyle = '#e8d3a0'; c.stroke();
    c.fillStyle = kind === 'ice' ? '#fff' : '#2e7d4f'; c.strokeStyle = INK; c.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + (i + 0.5) / 6 * Math.PI, L = 34 * u, ex = x + Math.cos(a) * L, ey = y - h + Math.sin(a) * L * 0.7 + 10 * u;
      c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + Math.cos(a) * L * 0.6, y - h + Math.sin(a) * L - 5 * u, ex, ey); c.quadraticCurveTo(x + Math.cos(a) * L * 0.4, y - h + Math.sin(a) * L * 0.35, x, y - h); c.fill(); c.stroke();
    }
    c.restore();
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
      const t = (hash(i + 40) * 5) | 0;
      if (t === 0) { c.fillStyle = '#4b3a33'; for (let k = 0; k < 7; k++) { const a = Math.PI * (0.9 + k / 6 * 1.2); circ(c, x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, r * 0.42); c.fill(); } } // 阿姨捲捲頭
      c.fillStyle = skin; circ(c, x, y, r); c.fill(); c.stroke();
      if (t === 1) { c.fillStyle = '#f0d58a'; oval(c, x, y - r * 0.55, r * 1.65, r * 0.32); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - r * 0.9, y - r * 0.6); c.lineTo(x, y - r * 1.7); c.lineTo(x + r * 0.9, y - r * 0.6); c.fill(); c.stroke(); } // 斗笠
      if (t === 2) { c.fillStyle = [RED, GREEN, BLUE][(h * 97 | 0) % 3]; c.beginPath(); c.arc(x, y - r * 0.25, r * 0.98, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x, y - r * 0.25); c.lineTo(x + r * 1.6, y - r * 0.2); c.stroke(); } // 選舉帽
      if (t === 3) { c.fillStyle = INK; c.beginPath(); c.arc(x, y - r * 0.15, r, Math.PI * 1.02, -0.05); c.quadraticCurveTo(x, y - r * 0.5, x - r, y - r * 0.15); c.fill(); }
      c.fillStyle = INK; const look = r * 0.12;
      circ(c, x - r * 0.35 + look, y, r * 0.11); c.fill(); circ(c, x + r * 0.35 + look, y, r * 0.11); c.fill();
      c.beginPath(); if (cheer > 0.1) { c.ellipse(x + look, y + r * 0.45, r * 0.25, r * 0.28, 0, 0, TAU); c.fillStyle = '#b3352a'; c.fill(); } else c.arc(x + look, y + r * 0.3, r * 0.22, 0.2, Math.PI - 0.2); c.stroke();
    }
    // 贊助商布條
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
    band(0, D, K.top);
    c.lineJoin = 'round';
    c.strokeStyle = K.lane; c.lineWidth = Math.max(2, V.z * 0.03);
    for (let k = 1; k < 4; k++) { c.beginPath(); line(D * k / 4); c.stroke(); }
    const x0 = Math.floor(V.left), n = Math.ceil(V.right);
    for (let x = x0; x <= n; x++) for (let k = 0; k < 3; k++) {
      const h = hash(x * 31 + k * 7), wx = x + h, py = Y(T.height(wx)) + D * (0.1 + 0.8 * hash(x * 17 + k));
      if (kind === 'hills') { c.strokeStyle = '#4d7d2c'; c.lineWidth = 2; c.beginPath(); const g = V.z * 0.05; c.moveTo(X(wx) - g, py - g); c.lineTo(X(wx), py); c.lineTo(X(wx) + g, py - g * 1.3); c.stroke(); }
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
    c.fillStyle = 'rgba(43,33,28,.13)'; oval(c, 0, r * 1.15, hl + r, r * 0.55); c.fill();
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
    c.fillStyle = 'rgba(251,238,203,.62)'; c.fillRect(0, 0, W, H);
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
    c.fillStyle = WHITE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${w * 0.095}px ${FONT}`; c.fillText('狗 日 子 過 很 快', W / 2, y - 14 + h * 0.085);
  }

  root.WobblyArt = { INK, PAPER, RED, GOLD, GREEN, BLUE, PINK, WHITE, FUR, THEME, FONT, hash, sky, crowd, ground, flag, dog, shout, star, hand, calendar, oval, circ };
})(window);
