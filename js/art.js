/* 歪狗演化場：全部用程式畫的插圖。
 * 畫法：不描黑線，用受光面、暗面和高光做出烤漆、碳纖和鋁件。光從左上方來。 */
(function (root) {
  'use strict';
  const INK = '#1d242a', PAPER = '#f5f6f4', RED = '#d8432f', GOLD = '#e8a91c', GREEN = '#2f9e6e', BLUE = '#2f6f9f', PINK = '#d9826b', WHITE = '#ffffff', ORANGE = '#f0641a';
  const GLASS = '#0d1317', LED = '#7ff0dc', STEEL = '#aeb7bd', CARBON = '#2b3238', CARBON_FAR = '#20262b';
  const SHELL = ['#e8661f', '#4a64b8', '#e6e9ea', '#e3ab22', '#2b94a6', '#cf5a6d', '#5da15b', '#7b67b3'];
  const FONT = '"Saira Semi Condensed","Noto Sans TC","PingFang TC","Microsoft JhengHei","WenQuanYi Zen Hei",sans-serif';
  const TAU = Math.PI * 2;
  const hash = (n) => { let x = Math.imul((n | 0) ^ 0x5bd1e995, 0x27d4eb2d); x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; return (x >>> 0) / 4294967296; };
  const memo = new Map();
  const mix = (a, b, t) => { const k = a + b + t; let v = memo.get(k); if (!v) { v = '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join(''); memo.set(k, v); } return v; };
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); };
  const oval = (c, x, y, a, b, t) => { c.beginPath(); c.ellipse(x, y, a, b, t || 0, 0, TAU); };
  const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r || 0); };
  const line = (c, ...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const slab = (c, x, y, w, h, r, col) => { c.fillStyle = col; box(c, x, y, w, h, r); c.fill(); };
  const fall = (c, y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; };
  // 倒角多邊形：機殼都用這個切
  const poly = (c, r, ...p) => { const n = p.length / 2; c.beginPath(); c.moveTo((p[0] + p[2 * n - 2]) / 2, (p[1] + p[2 * n - 1]) / 2); for (let i = 0; i < n; i++) { const j = (i + 1) % n; c.arcTo(p[2 * i], p[2 * i + 1], (p[2 * i] + p[2 * j]) / 2, (p[2 * i + 1] + p[2 * j + 1]) / 2, r); } c.closePath(); };
  // 一頭粗一頭細的連桿
  const taper = (c, x0, y0, r0, x1, y1, r1) => { const a = Math.atan2(y1 - y0, x1 - x0); c.beginPath(); c.arc(x0, y0, r0, a + Math.PI / 2, a - Math.PI / 2); c.arc(x1, y1, r1, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); };

  const THEME = {
    flat: { wall: '#d3dadd', deep: '#98a5ab', top: '#48545c', back: '#323c43', front: '#1f262b', mark: '#f0641a', dust: '#c8d0d3' },
    hills: { wall: '#dedad1', deep: '#aaa396', top: '#c39a6a', back: '#94714a', front: '#6b4f33', mark: '#ffffff', dust: '#e6d4bb' },
    ice: { wall: '#d2dde4', deep: '#93a7b5', top: '#d9e5ea', back: '#a3b9c4', front: '#64808f', mark: '#1f6f9c', dust: '#ffffff' },
    stairs: { wall: '#d6d9d5', deep: '#9ca39d', top: '#b4b8b5', back: '#868c89', front: '#565c5a', mark: '#f0b01c', dust: '#e4e7e4' },
  };
  const SIGNS = ['先猜再測', '跌倒不扣薪', '請勿餵食電池', '有問題先重開機', '一次不算數', '禁止偷改數據', '這不是 bug', '要有對照組', '小心機器狗', '昨天還會動'];

  /* ---------- 測試廠 ---------- */
  function sky(c, W, H, horizon, cam, z, kind, time, calm) {
    const T = THEME[kind], u = Math.min(1.25, Math.max(0.62, H / 640)), base = horizon + 20;
    c.fillStyle = fall(c, 0, base, T.deep, T.wall, T.wall); c.fillRect(0, 0, W, H); c.lineJoin = c.lineCap = 'butt';
    // 高窗：遠處一整排，光從這裡進來
    const off = cam * z * 0.1, step = 250 * u, wy = 74 * u, wh = Math.max(40, base - 250 * u);
    for (let i = Math.floor(off / step) - 1; i * step - off < W; i++) {
      const x = i * step - off; c.fillStyle = fall(c, wy, wy + wh, '#f7faf9', mix(T.wall, '#ffffff', 0.45)); c.fillRect(x, wy, 206 * u, wh);
      c.fillStyle = mix(T.deep, '#ffffff', 0.25); for (let k = 1; k < 4; k++) c.fillRect(x + 51.5 * u * k - 1.5, wy, 3, wh); c.fillRect(x, wy + wh * 0.5, 206 * u, 3);
      c.fillStyle = mix(T.deep, INK, 0.1); c.fillRect(x + 222 * u, 0, 11 * u, base); c.fillStyle = mix(T.wall, '#ffffff', 0.3); c.fillRect(x + 222 * u, 0, 2.5 * u, base);
    }
    // 天花板：暗的，掛兩排條燈
    c.fillStyle = fall(c, 0, 60 * u, '#3a444a', mix(T.deep, '#3a444a', 0.45)); c.fillRect(0, 0, W, 50 * u);
    const o2 = cam * z * 0.2, s2 = 330 * u; for (let i = Math.floor(o2 / s2) - 1; i * s2 - o2 < W; i++) { const x = i * s2 - o2; c.fillStyle = 'rgba(255,255,255,.22)'; box(c, x - 8 * u, 16 * u, 226 * u, 22 * u, 11 * u); c.fill(); slab(c, x, 20 * u, 210 * u, 9 * u, 2, '#1f262b'); slab(c, x + 3, 26 * u, 210 * u - 6, 4 * u, 2, '#ffffff'); }
    lab(c, W, base, cam * z * 0.42, u, calm ? 0 : time);
    c.globalAlpha = 0.3; c.fillStyle = T.wall; c.fillRect(0, 60 * u, W, base); c.globalAlpha = 1; // 空氣感：後面退一層
  }
  // 牆邊的設備：機櫃、六軸手臂、監視螢幕、充電座、列印機、工具車
  function lab(c, W, y, off, u, t) {
    const step = 230 * u, i0 = Math.floor(off / step) - 1, n = (v) => v * u, D = '#39434a', D2 = '#2a3339', HI = '#5d6970';
    for (let i = i0; i * step - off < W; i++) {
      const x = i * step - off + hash(i + 60) * 30 * u, k = (((i % 6) + 6) % 6);
      if (k === 0) {
        for (let q = 0; q < 2; q++) { const rx = x + n(q * 60); slab(c, rx, y - n(176), n(56), n(200), 2, D); c.fillStyle = HI; c.fillRect(rx, y - n(176), n(2.5), n(200)); slab(c, rx + n(6), y - n(168), n(44), n(150), 1, GLASS); for (let r = 0; r < 9; r++) { c.fillStyle = '#1f2a30'; c.fillRect(rx + n(8), y - n(165 - r * 16), n(40), n(12)); for (let d = 0; d < 4; d++) if (hash(i * 9 + q * 40 + r * 7 + d + Math.floor(t * 2.2 + hash(r + d * 5) * 9) * 31) > 0.45) { c.fillStyle = d === 3 ? '#ffb84a' : LED; c.fillRect(rx + n(11 + d * 6), y - n(160.5 - r * 16), n(3), n(2.5)); } } }
      } else if (k === 1) {
        const a = -1.9 + Math.sin(t * 0.7 + i) * 0.22, b = a + 1.75 + Math.sin(t * 0.9 + i) * 0.25, bx = x + n(50), p = [bx, y - n(48)], q = [p[0] + Math.cos(a) * n(88), p[1] + Math.sin(a) * n(88)], r = [q[0] + Math.cos(b) * n(78), q[1] + Math.sin(b) * n(78)];
        poly(c, 3, bx - n(20), y - n(52), bx + n(20), y - n(52), bx + n(36), y + 20, bx - n(36), y + 20); c.fillStyle = D2; c.fill();
        for (const [d, col, f] of [[0, '#b8511c', 1], [-n(2.4), '#ef7a36', 0.72]]) { c.fillStyle = col; taper(c, q[0] + d, q[1] + d, n(11) * f, r[0] + d, r[1] + d, n(6.5) * f); c.fill(); taper(c, p[0] + d, p[1] + d, n(16) * f, q[0] + d, q[1] + d, n(12) * f); c.fill(); }
        for (const [j, R] of [[p, 12], [q, 9]]) { c.fillStyle = D2; circ(c, j[0], j[1], n(R)); c.fill(); c.fillStyle = HI; circ(c, j[0] - n(1.5), j[1] - n(1.5), n(R * 0.5)); c.fill(); }
        c.save(); c.translate(...r); c.rotate(b); c.strokeStyle = D2; c.lineWidth = n(5); line(c, 0, 0, n(12), 0); c.lineWidth = n(3.5); line(c, n(12), -n(8), n(12), n(8)); line(c, n(12), -n(8), n(25), -n(6)); line(c, n(12), n(8), n(25), n(6)); c.restore();
      } else if (k === 2) {
        c.fillStyle = D2; c.fillRect(x + n(74), y - n(90), n(7), n(110)); slab(c, x, y - n(178), n(156), n(94), 3, D2); slab(c, x + n(4), y - n(174), n(148), n(86), 2, GLASS); c.strokeStyle = 'rgba(127,240,220,.16)'; c.lineWidth = 1; for (let g = 1; g < 4; g++) line(c, x + n(10), y - n(174 - g * 21), x + n(146), y - n(174 - g * 21));
        for (const [s, col] of [[0, LED], [2.1, '#ffb84a']]) { c.strokeStyle = col; c.lineWidth = n(1.8); c.beginPath(); for (let q = 0; q <= 44; q++) { const v = q * 0.42 + t * 2.4 + i + s; c.lineTo(x + n(12 + q * 3), y - n(131 + 24 * Math.sin(v) * Math.sin(v * 0.31))); } c.stroke(); }
      } else if (k === 3) {
        slab(c, x, y - n(26), n(130), n(46), 3, D); c.fillStyle = HI; c.fillRect(x, y - n(26), n(130), n(2.5)); slab(c, x + n(100), y - n(112), n(26), n(90), 3, D2); slab(c, x + n(107), y - n(100), n(12), n(22), 2, GLASS); c.fillStyle = LED; c.fillRect(x + n(109), y - n(98 - 16 * ((t * 0.3 + i * 0.37) % 1)), n(8), n(3));
        const col = SHELL[(hash(i + 3) * 8) | 0]; slab(c, x + n(16), y - n(56), n(76), n(26), 5, mix(col, INK, 0.25)); slab(c, x + n(16), y - n(56), n(76), n(12), 5, col); slab(c, x + n(24), y - n(34), n(18), n(9), 3, D2); slab(c, x + n(66), y - n(34), n(18), n(9), 3, D2);
      } else if (k === 4) {
        const hx = x + n(26) + (Math.sin(t * 1.7 + i) + 1) * n(28); slab(c, x, y - n(136), n(112), n(156), 3, D); slab(c, x + n(9), y - n(124), n(94), n(104), 2, '#cfd9dc'); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(x + n(20), y - n(124)); c.lineTo(x + n(48), y - n(124)); c.lineTo(x + n(22), y - n(20)); c.lineTo(x + n(9), y - n(20)); c.lineTo(x + n(9), y - n(84)); c.fill();
        slab(c, x + n(32), y - n(44), n(46), n(22), 3, SHELL[(hash(i) * 8) | 0]); c.fillStyle = D2; c.fillRect(x + n(9), y - n(84), n(94), n(3.5)); slab(c, hx, y - n(92), n(16), n(20), 2, D2); c.beginPath(); c.moveTo(hx + n(4), y - n(72)); c.lineTo(hx + n(12), y - n(72)); c.lineTo(hx + n(8), y - n(64)); c.fill(); slab(c, x + n(80), y - n(133), n(20), n(5), 1, LED);
      } else {
        slab(c, x, y - n(84), n(124), n(96), 3, '#b8472e'); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x, y - n(84), n(124), n(3)); for (let q = 0; q < 4; q++) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + n(5), y - n(64 - q * 19), n(114), 1.5); slab(c, x + n(42), y - n(75 - q * 19), n(40), n(4), 2, STEEL); }
        slab(c, x + n(10), y - n(100), n(46), n(16), 2, D2); slab(c, x + n(66), y - n(112), n(40), n(28), 2, D); slab(c, x + n(69), y - n(109), n(34), n(20), 1, GLASS); c.fillStyle = LED; c.fillRect(x + n(73), y - n(103), n(18), n(2)); c.fillRect(x + n(73), y - n(98), n(12), n(2));
      }
    }
  }

  /* ---------- 工程師和護欄 ---------- */
  function crowd(c, V, T, kind, cheer, time) {
    const { X, Y, z } = V, i0 = Math.floor(V.left / 0.92), i1 = Math.ceil(V.right / 0.92);
    for (let i = i0; i <= i1; i++) {
      const h = hash(i * 7 + 1); if (h < 0.4) continue;
      const wx = i * 0.92 + hash(i + 77) * 0.25, hop = cheer > 0 ? Math.abs(Math.sin(time * 6 + h * 20)) * 0.07 * cheer : Math.sin(time * 1.3 + h * 30) * 0.006;
      const x = X(wx), y = Y(T.height(wx) + 0.93 + hop), r = 0.118 * z, skin = ['#dcae88', '#a8714c', '#e8c2a0'][(hash(i + 8) * 3) | 0], coat = ['#e8ecec', '#e8ecec', '#35506b', '#3a4248'][(hash(i + 200) * 4) | 0], dark = mix(coat, '#26323b', 0.32), hair = ['#1f1b1b', '#3a2a22', '#8a8c8c'][(hash(i + 31) * 3) | 0], up = cheer > 0.1 && h > 0.62, f = h > 0.7 ? 1 : -1;
      if (up) for (const s of [-1, 1]) { c.fillStyle = s > 0 ? dark : coat; taper(c, x + s * r * 1.75, y + r * 2.3, r * 0.52, x + s * r * 2.1, y - r * 0.1, r * 0.4); c.fill(); taper(c, x + s * r * 2.1, y - r * 0.1, r * 0.4, x + s * r * 1.5, y - r * 1.9, r * 0.32); c.fill(); c.fillStyle = skin; circ(c, x + s * r * 1.45, y - r * 2.15, r * 0.34); c.fill(); }
      poly(c, r * 0.7, x - r * 0.7, y + r * 1.35, x + r * 0.7, y + r * 1.35, x + r * 2.2, y + r * 1.95, x + r * 2.35, y + r * 7, x - r * 2.35, y + r * 7, x - r * 2.2, y + r * 1.95); c.fillStyle = coat; c.fill();
      c.save(); c.clip(); c.fillStyle = dark; c.fillRect(x + r * 0.75, y, r * 2, r * 8); c.restore();
      c.fillStyle = coat === '#e8ecec' ? '#5b7f9c' : '#d5dadb'; c.beginPath(); c.moveTo(x - r * 0.5, y + r * 1.35); c.lineTo(x + r * 0.5, y + r * 1.35); c.lineTo(x, y + r * 2.8); c.fill();
      c.fillStyle = mix(skin, '#5a2c22', 0.32); c.fillRect(x - r * 0.42, y + r * 0.6, r * 0.84, r * 1.05); // 脖子
      c.fillStyle = skin; oval(c, x, y, r * 0.84, r * 1.08); c.fill(); c.save(); c.clip(); c.fillStyle = mix(skin, '#5a2c22', 0.25); c.fillRect(x + f * r * 0.3 - (f < 0 ? r : 0), y - r * 1.2, r, r * 2.5); c.restore();
      const hat = hash(i + 40);
      if (hat < 0.5) { c.fillStyle = hat < 0.25 ? '#e9edec' : ORANGE; c.beginPath(); c.arc(x, y - r * 0.38, r * 1.02, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - r * 1.12, y - r * 0.44, r * 2.24, r * 0.16); }
      else { c.fillStyle = hair; c.beginPath(); c.moveTo(x - r * 0.9, y + r * 0.1); c.bezierCurveTo(x - r * 1.15, y - r * 1.5, x + r * 1.15, y - r * 1.5, x + r * 0.9, y + r * 0.1); c.bezierCurveTo(x + r * 0.7, y - r * 0.6, x - r * 0.2, y - r * 0.5, x - r * 0.9, y + r * 0.1); c.fill(); }
      if (h > 0.55) { c.fillStyle = 'rgba(20,32,40,.72)'; box(c, x - r * 0.72, y - r * 0.18, r * 1.44, r * 0.34, r * 0.12); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x - r * 0.55, y - r * 0.12, r * 0.4, r * 0.08); } // 護目鏡
      if (!up && h > 0.76) { slab(c, x - r * 0.2, y + r * 2.7, r * 2, r * 1.4, r * 0.12, '#1b2227'); slab(c, x - r * 0.06, y + r * 2.84, r * 1.72, r * 1.12, r * 0.06, '#17333a'); c.fillStyle = LED; c.fillRect(x + r * 0.1, y + r * 3.05, r * 1.1, r * 0.1); c.fillRect(x + r * 0.1, y + r * 3.35, r * 0.7, r * 0.1); }
    }
    const L = 2.6, j0 = Math.floor(V.left / L), j1 = Math.ceil(V.right / L);
    for (let j = j0; j <= j1; j++) {
      const a = j * L, b = a + L, ha = T.height(a), hb = T.height(b);
      let up = 0; for (let q = 1; q < 13; q++) up = Math.max(up, T.height(a + (b - a) * q / 13) - ha - (hb - ha) * q / 13); // 掛高一點，別被階梯吃掉
      const xa = X(a), xb = X(b), dark = ((j % 3) + 3) % 3 === 1; c.save(); c.translate(xa, Y(ha + up)); c.transform(1, (Y(hb) - Y(ha)) / (xb - xa), 0, 1, 0, 0); const w = xb - xa, hh = 0.44 * z;
      c.fillStyle = dark ? '#2b343a' : '#e4e8e8'; c.fillRect(0, -hh, w + 1, hh + up * z + 2); c.fillStyle = dark ? '#20282d' : '#c9d0d1'; c.fillRect(0, -hh * 0.3, w + 1, hh * 0.3 + up * z + 2); c.fillStyle = ORANGE; c.fillRect(0, -hh, w + 1, Math.max(2, 0.035 * z));
      c.fillStyle = dark ? '#e4e8e8' : '#38434a'; c.font = `700 ${(0.15 * z).toFixed(1)}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(SIGNS[((j % 10) + 10) % 10], 0.22 * z, -hh * 0.58, w * 0.8);
      c.restore(); const pw = Math.max(3, 0.06 * z), py = Y(hb + up) - hh * 1.12; c.fillStyle = '#8d979c'; c.fillRect(xb - pw / 2, py, pw, hh * 1.12 + up * z); c.fillStyle = '#dfe5e6'; c.fillRect(xb - pw / 2, py, pw * 0.35, hh * 1.12 + up * z);
    }
  }

  /* ---------- 測試跑道 ---------- */
  function ground(c, V, T, kind, D) {
    const K = THEME[kind], { X, Y, H, z } = V, pts = [];
    let i = T.seg(V.left - 1); pts.push([V.left - 1, T.height(V.left - 1)]);
    for (i++; i < T.xs.length && T.xs[i] < V.right + 1; i++) pts.push([T.xs[i], T.ys[i]]);
    pts.push([V.right + 1, T.height(V.right + 1)]);
    const path = (off) => { for (const p of pts) c.lineTo(X(p[0]), Y(p[1]) + off); };
    const band = (a, b) => { c.beginPath(); path(a); for (let k = pts.length - 1; k >= 0; k--) c.lineTo(X(pts[k][0]), Y(pts[k][1]) + b); c.closePath(); c.fill(); };
    c.beginPath(); path(D); c.lineTo(X(V.right + 1), H + 5); c.lineTo(X(V.left - 1), H + 5); c.closePath(); c.fillStyle = K.front; c.fill();
    for (let k = 0; k < 7; k++) { c.fillStyle = mix(K.back, K.top, k / 6); band(D * k / 7, D * (k + 1) / 7 + 1); } // 越靠近鏡頭越亮
    if (T.tiles) for (let x = Math.max(0, Math.floor(V.left)); x < V.right; x++) { const q = Math.round(Math.log(T.tiles[x] || 1) / Math.log(0.11) * 20) / 20; c.fillStyle = fall(c, Y(0), Y(0) + D, mix('#323c43', '#a3b9c4', q), mix('#48545c', '#dfe9ed', q)); c.fillRect(X(x), Y(0), z + 1, D); } // 拼接地板：越淺越滑
    c.lineJoin = 'round'; const x0 = Math.floor(V.left), n = Math.ceil(V.right);
    if (kind === 'ice') for (let x = x0; x <= n; x++) { const h = hash(x * 31); if (h < 0.35) continue; const w = z * (0.25 + 0.5 * h), xx = X(x + h * 0.6), y = Y(T.height(x)); c.fillStyle = 'rgba(255,255,255,.34)'; c.beginPath(); c.moveTo(xx, y); c.lineTo(xx + w, y); c.lineTo(xx + w * 0.8 - D * 0.18, y + D); c.lineTo(xx - D * 0.18, y + D); c.fill(); } // 窗光倒影
    c.strokeStyle = kind === 'flat' ? 'rgba(255,255,255,.1)' : kind === 'ice' ? 'rgba(60,100,120,.16)' : 'rgba(0,0,0,.13)'; c.lineWidth = Math.max(1, z * 0.009);
    if (kind !== 'stairs') { for (let k = 1; k < 3; k++) { c.beginPath(); path(D * (k / 3) ** 0.85); c.stroke(); } for (let x = x0; x <= n; x++) { const y = Y(T.height(x)); line(c, X(x), y, X(x), y + D); } }
    if (kind === 'hills') { c.fillStyle = 'rgba(60,35,15,.45)'; for (let x = x0; x <= n; x++) for (const k of [0.1, 0.52, 0.93]) { const y = Y(T.height(x + 0.08)) + D * k; oval(c, X(x + 0.08), y, z * 0.018, z * 0.012); c.fill(); } }
    if (kind === 'stairs') for (let k = 1; k < pts.length; k++) { const p = pts[k - 1], q = pts[k]; if (Math.abs(q[0] - p[0]) < 0.06 && Math.abs(q[1] - p[1]) > 0.02) { const hi = q[1] > p[1] ? q : p, lo = q[1] > p[1] ? p : q; c.fillStyle = 'rgba(0,0,0,.24)'; c.fillRect(X(hi[0]) - 1, Y(hi[1]), Math.max(2, z * 0.02), D); c.fillStyle = K.mark; c.fillRect(X(hi[0]) + z * 0.03, Y(hi[1]) + 1, z * 0.055, D - 1); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(X(lo[0]) - z * 0.09, Y(lo[1]), z * 0.09, D); } }
    c.fillStyle = 'rgba(10,16,20,.22)'; band(0, D * 0.05); // 護欄的影子
    c.fillStyle = mix(K.top, '#ffffff', 0.35); band(D - 1, D + Math.max(2, z * 0.022)); c.fillStyle = 'rgba(0,0,0,.25)'; band(D + z * 0.022, D + z * 0.07);
    const sx = X(0.75); if (sx > -60) { c.fillStyle = K.mark; c.fillRect(sx - 0.05 * z, Y(0), 0.05 * z, D); c.fillRect(sx - 0.13 * z, Y(0), 0.02 * z, D); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let m = Math.max(5, Math.ceil(V.left / 5) * 5); m < V.right + 1; m += 5) { const x = X(m), y = Y(T.height(m)); c.globalAlpha = 0.85; c.fillStyle = K.mark; c.fillRect(x - z * 0.012, y, z * 0.024, D); c.globalAlpha = 1; c.fillStyle = '#ffffff'; c.font = `700 ${(0.24 * z).toFixed(1)}px ${FONT}`; c.fillText(m + ' 公尺', x, y + D + 0.29 * z); }
  }

  function flag(c, x, y, z, text, big, time, lift) {
    const h = (big ? 1.7 : 0.62) * z * lift, w = (big ? 1.02 : 0.52) * z, fh = (big ? 0.36 : 0.2) * z, pw = Math.max(2, z * (big ? 0.045 : 0.025));
    c.fillStyle = 'rgba(10,16,20,.3)'; oval(c, x + pw, y, z * 0.12, z * 0.025); c.fill(); c.fillStyle = '#7d888e'; c.fillRect(x - pw / 2, y - h, pw, h); c.fillStyle = '#e6ebec'; c.fillRect(x - pw / 2, y - h, pw * 0.35, h);
    slab(c, x - (big ? w * 0.08 : 0), y - h, w, fh, z * 0.03, big ? '#1b2227' : ORANGE); if (big) { slab(c, x - w * 0.08 + z * 0.03, y - h + z * 0.03, w - z * 0.06, fh - z * 0.06, z * 0.015, GLASS); const on = Math.sin(time * 6) > 0; if (on) { c.fillStyle = 'rgba(255,90,60,.25)'; circ(c, x, y - h - z * 0.04, z * 0.12); c.fill(); } c.fillStyle = on ? '#ff6a4d' : '#7a2c1e'; circ(c, x, y - h - z * 0.03, z * 0.04); c.fill(); }
    c.fillStyle = big ? LED : '#1d120a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${(big ? 0.21 : 0.14) * z}px ${FONT}`; c.fillText(text, x + w * (big ? 0.42 : 0.5), y - h + fh * 0.54, w * 0.86);
  }

  /* ---------- 機器狗 ---------- */
  const at = (V, b, lx, ly) => [V.X(b.x + Math.cos(b.a) * lx - Math.sin(b.a) * ly), V.Y(b.y + Math.sin(b.a) * lx + Math.cos(b.a) * ly)];
  // 關節模組：深色外環、鋁蓋、一道刻線看得出在轉
  function motor(c, x, y, r, far, a, ring) {
    c.fillStyle = far ? '#181d21' : '#1c2227'; circ(c, x, y, r); c.fill(); if (far) return;
    c.fillStyle = '#4b565d'; circ(c, x - r * 0.08, y - r * 0.08, r * 0.8); c.fill(); c.fillStyle = '#252c31'; circ(c, x, y, r * 0.66); c.fill(); c.strokeStyle = ring; c.lineWidth = r * 0.13; c.beginPath(); c.arc(x, y, r * 0.5, a - 0.9, a + 0.9); c.stroke(); c.fillStyle = STEEL; circ(c, x - r * 0.04, y - r * 0.04, r * 0.22); c.fill();
  }
  // V 提供 X()、Y()、z；mood: run | face | flip | belly | bored | ufo | proud
  function dog(c, V, sim, look, st) {
    const z = V.z, S = sim.S, t = st.time, col = SHELL[look.fur], two = look.fur2 === look.fur ? SHELL[(look.fur + 2) % 8] : SHELL[look.fur2], mood = st.mood, dead = !!sim.out && sim.out !== 'bored', d = z * 0.012;
    c.lineJoin = c.lineCap = 'round';
    const lite = dead ? '#ff5a44' : mood === 'bored' ? '#ffb84a' : LED;
    const leg = (L, far) => {
      const a = at(V, L.th, 0, S.thigh / 2), k = at(V, L.sh, 0, S.shin / 2), p = at(V, L.sh, 0, -S.shin / 2 + 0.01), up = look.mark === 4 ? two : col, base = far ? mix(up, '#161c21', 0.62) : mix(up, '#161c21', 0.42);
      // 小腿：碳管、橡膠腳
      c.fillStyle = far ? CARBON_FAR : '#1f262b'; taper(c, ...k, z * 0.046, ...p, z * 0.03); c.fill(); if (!far) { c.fillStyle = '#56626a'; taper(c, k[0] - d, k[1], z * 0.017, p[0] - d * 0.8, p[1] - z * 0.05, z * 0.008); c.fill(); }
      c.fillStyle = far ? '#14181b' : '#12171a'; circ(c, p[0], p[1], z * 0.05); c.fill(); if (!far) { c.fillStyle = '#3d474d'; circ(c, p[0] - d, p[1] - d * 1.3, z * 0.022); c.fill(); }
      // 大腿：烤漆殼，左上受光
      c.fillStyle = base; taper(c, ...a, z * 0.088, ...k, z * 0.056); c.fill(); if (!far) { c.fillStyle = up; taper(c, a[0] - d, a[1] - d, z * 0.07, k[0] - d, k[1] - d, z * 0.04); c.fill(); c.fillStyle = mix(up, '#ffffff', 0.42); taper(c, a[0] - d * 3.6, a[1] - d * 2, z * 0.014, k[0] - d * 2.6, k[1] - d * 2, z * 0.007); c.fill(); }
      motor(c, k[0], k[1], z * 0.05, far, -L.sh.a, STEEL); motor(c, a[0], a[1], z * 0.098, far, -L.th.a, lite);
    };
    leg(sim.legs[1], true); leg(sim.legs[3], true);
    const T = sim.torso, r = S.r * z * 1.05, hl = S.len / 2 * z + r * 0.75;
    c.save(); c.translate(V.X(T.x), V.Y(T.y)); c.rotate(-T.a);
    // 尾巴：捲線、插頭線、圓球天線、拖車鉤
    const wag = mood === 'run' || mood === 'proud' ? Math.sin(t * 16 + st.seed) * 0.25 : dead ? -0.8 : -0.25;
    c.save(); c.translate(-hl + r * 0.15, -r * 0.4); c.rotate(wag); c.strokeStyle = '#1d2429';
    if (look.tail === 0) { c.lineWidth = r * 0.13; c.beginPath(); for (let q = 0; q <= 40; q++) { const A = q / 40 * TAU * 5; c.lineTo(-q / 40 * r * 1.2 + Math.cos(A) * r * 0.08, -q / 40 * r * 1.1 + Math.sin(A) * r * 0.2); } c.stroke(); }
    else if (look.tail === 1) { c.lineWidth = r * 0.16; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * 1.2, r * 0.3, -r * 0.5, -r * 1.3, -r * 1.35, -r * 1.05); c.stroke(); c.translate(-r * 1.35, -r * 1.05); c.rotate(0.3); c.fillStyle = STEEL; c.fillRect(-r * 0.75, -r * 0.18, r * 0.4, r * 0.08); c.fillRect(-r * 0.75, r * 0.1, r * 0.4, r * 0.08); slab(c, -r * 0.45, -r * 0.24, r * 0.5, r * 0.48, r * 0.1, '#2b343a'); slab(c, -r * 0.45, -r * 0.24, r * 0.5, r * 0.16, r * 0.08, '#5a666d'); }
    else if (look.tail === 2) { c.lineWidth = r * 0.1; line(c, 0, 0, -r * 0.75, -r * 1.3); c.fillStyle = mix(two, INK, 0.3); circ(c, -r * 0.77, -r * 1.36, r * 0.2); c.fill(); c.fillStyle = two; circ(c, -r * 0.8, -r * 1.4, r * 0.14); c.fill(); }
    else { slab(c, -r * 0.5, -r * 0.1, r * 0.6, r * 0.2, r * 0.05, '#4a555c'); c.strokeStyle = '#7b878d'; c.lineWidth = r * 0.13; c.beginPath(); c.arc(-r * 0.62, -r * 0.08, r * 0.2, -0.2, 4.4); c.stroke(); }
    c.restore();
    // 底盤、電池、上殼
    slab(c, -hl * 0.9, r * 0.1, hl * 1.8, r * 0.88, r * 0.24, '#1a2025'); slab(c, -hl * 0.74, r * 0.8, hl * 1.48, r * 0.09, r * 0.04, '#434e55');
    const bw = hl * (0.7 + look.fluff * 0.4), bx = -bw * 0.62; slab(c, bx, -r * 1.3, bw, r * 0.6, r * 0.12, '#2a3238'); slab(c, bx + r * 0.05, -r * 1.3, bw - r * 0.1, r * 0.1, r * 0.05, '#6a767d'); c.fillStyle = '#171c20'; for (let q = 0; q < 3; q++) c.fillRect(bx + bw - r * (0.5 + q * 0.2), -r * 1.14, r * 0.09, r * 0.22);
    const shell = () => poly(c, r * 0.22, -hl, -r * 0.3, -hl + r * 0.62, -r, hl - r * 0.55, -r, hl, -r * 0.35, hl, r * 0.3, hl - r * 0.42, r * 0.62, -hl + r * 0.5, r * 0.62, -hl, r * 0.25);
    shell(); c.fillStyle = col; c.fill(); c.save(); c.clip();
    c.fillStyle = two; if (look.mark === 1) { c.fillStyle = '#20272c'; for (let q = -1; q < 4; q++) { const x = -hl * 0.72 + q * r * 0.42; c.beginPath(); c.moveTo(x, r * 0.7); c.lineTo(x + r * 0.2, r * 0.7); c.lineTo(x + r * 0.95, -r); c.lineTo(x + r * 0.75, -r); c.fill(); } }
    if (look.mark === 2) { c.beginPath(); c.moveTo(-hl, -r); c.lineTo(-hl * 0.1, -r); c.lineTo(-hl * 0.42, r); c.lineTo(-hl, r); c.fill(); }
    if (look.mark === 4) c.fillRect(-hl, -r * 0.3, hl * 2, r * 0.26);
    c.fillStyle = fall(c, -r, r * 0.62, 'rgba(255,255,255,.5)', 'rgba(255,255,255,.06)', 'rgba(10,18,26,.12)', 'rgba(10,18,26,.5)'); c.fillRect(-hl, -r, hl * 2, r * 1.7); // 整顆殼的受光
    if (look.mark === 3) for (let k = 0; k < 5; k++) slab(c, -hl * 0.1 + k * r * 0.26, -r * 0.42, r * 0.12, r * 0.62, r * 0.05, '#1a2025');
    c.strokeStyle = 'rgba(10,18,26,.45)'; c.lineWidth = Math.max(0.8, r * 0.045); line(c, hl * 0.52, -r, hl * 0.4, r * 0.62); line(c, -hl, r * 0.34, hl, r * 0.34); c.strokeStyle = 'rgba(255,255,255,.3)'; line(c, hl * 0.52 + r * 0.05, -r, hl * 0.4 + r * 0.05, r * 0.3);
    if (look.brow > 0.72) { c.save(); c.translate(hl * 0.08, r * 0.1); c.rotate(-0.4); c.fillStyle = 'rgba(214,220,222,.92)'; c.fillRect(-r * 0.5, -r * 0.13, r, r * 0.26); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(-r * 0.5, r * 0.04, r, r * 0.09); c.restore(); } // 膠帶
    c.restore();
    c.fillStyle = lite; c.globalAlpha = 0.28; box(c, -hl * 0.86, -r * 0.62, r * 0.86, r * 0.3, r * 0.15); c.fill(); c.globalAlpha = 1; slab(c, -hl * 0.86 + r * 0.1, -r * 0.52, r * 0.66, r * 0.1, r * 0.05, lite); // 狀態燈條
    if (st.bib) { slab(c, -r * 0.42, -r * 0.66, r * 0.84, r * 0.84, r * 0.12, '#f7c948'); c.fillStyle = '#2a2110'; c.font = `800 ${r * 0.78}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1', 0, -r * 0.2); }
    c.restore();
    // 脖子：一節致動器
    const nk = at(V, T, S.len / 2 + 0.02, 0.07), hd = [V.X(sim.head.x), V.Y(sim.head.y)]; c.fillStyle = '#1b2126'; taper(c, ...nk, z * 0.072, ...hd, z * 0.055); c.fill(); c.fillStyle = '#5c686f'; taper(c, nk[0] - d * 1.4, nk[1] - d, z * 0.02, hd[0] - d * 1.4, hd[1] - d, z * 0.016); c.fill();
    leg(sim.legs[0], false); leg(sim.legs[2], false);
    head(c, hd[0], hd[1], -sim.head.a, S.head * z, look, st, col, two, Math.max(-1, Math.min(1, sim.head.vy * 0.25)));
  }

  function head(c, x, y, a, R, look, st, col, two, vy) {
    const mood = st.mood, t = st.time, off = mood === 'face' || mood === 'flip' || mood === 'belly' || mood === 'ufo', lit = off ? '#ff6d57' : mood === 'bored' ? '#ffb84a' : LED;
    c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = c.lineCap = 'round';
    // 頭頂：天線、光達、雙天線、警示燈
    const e = look.ear; c.save(); c.translate(-R * 0.3, -R * 0.8);
    if (e === 0 || e === 2) for (const s of e ? [0, 1] : [0]) { c.save(); c.translate(R * s * 0.55, 0); c.rotate(-vy * 0.4 - 0.22 + s * 0.3); c.strokeStyle = '#1d2429'; c.lineWidth = R * 0.12; line(c, 0, 0, 0, -R * 0.95); slab(c, -R * 0.11, -R * 0.28, R * 0.22, R * 0.34, R * 0.06, '#48535a'); c.fillStyle = e ? '#6c787f' : '#ff6d57'; circ(c, 0, -R * 0.97, R * 0.11); c.fill(); c.restore(); }
    else if (e === 1) { slab(c, -R * 0.24, -R * 0.16, R * 0.92, R * 0.24, R * 0.05, '#39434a'); slab(c, -R * 0.16, -R * 0.5, R * 0.76, R * 0.38, R * 0.08, '#12181c'); const q = Math.sin(t * 9 + st.seed) * R * 0.26; c.fillStyle = lit; c.fillRect(R * 0.17 + q, -R * 0.42, R * 0.1, R * 0.22); slab(c, -R * 0.2, -R * 0.62, R * 0.84, R * 0.16, R * 0.06, '#5a666d'); }
    else { const on = off && Math.sin(t * 14) > 0; if (on) { c.fillStyle = 'rgba(255,90,60,.3)'; circ(c, R * 0.2, -R * 0.2, R * 0.62); c.fill(); } slab(c, -R * 0.16, -R * 0.06, R * 0.74, R * 0.16, R * 0.04, '#2b343a'); c.fillStyle = off ? (on ? '#ff6b52' : '#8a2a1c') : '#f0a92a'; c.beginPath(); c.arc(R * 0.2, -R * 0.06, R * 0.28, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; oval(c, R * 0.1, -R * 0.2, R * 0.05, R * 0.09, 0.5); c.fill(); }
    c.restore();
    // 鏡頭模組
    const nl = R * (0.14 + look.snout * 0.24); slab(c, R * 0.8, R * 0.04, nl + R * 0.28, R * 0.5, R * 0.1, '#20272c'); slab(c, R * 0.9, R * 0.06, nl + R * 0.14, R * 0.1, R * 0.04, '#59656c'); slab(c, R * 1.03 + nl, R * 0.08, R * 0.13, R * 0.42, R * 0.06, off ? '#39434a' : '#3f87b0'); if (!off) { c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(R * 1.06 + nl, R * 0.13, R * 0.05, R * 0.1); }
    // 頭殼和面罩
    const skull = () => poly(c, R * 0.26, -R, -R * 0.35, -R * 0.6, -R * 0.9, R * 0.72, -R * 0.9, R * 1.05, -R * 0.45, R * 1.02, R * 0.5, R * 0.7, R * 0.84, -R * 0.62, R * 0.84, -R, R * 0.4);
    skull(); c.fillStyle = col; c.fill(); c.save(); c.clip(); if (look.mark) { c.fillStyle = look.mark === 1 ? '#20272c' : two; c.fillRect(-R, -R, R * 0.34, R * 2); } c.fillStyle = fall(c, -R * 0.9, R * 0.84, 'rgba(255,255,255,.5)', 'rgba(255,255,255,.05)', 'rgba(10,18,26,.48)'); c.fillRect(-R, -R, R * 2.1, R * 2); c.restore();
    poly(c, R * 0.2, -R * 0.52, -R * 0.62, R * 0.7, -R * 0.62, R * 0.94, -R * 0.3, R * 0.9, R * 0.36, R * 0.62, R * 0.56, -R * 0.52, R * 0.56); c.fillStyle = GLASS; c.fill();
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(R * 0.32, -R * 0.6); c.lineTo(R * 0.64, -R * 0.6); c.lineTo(R * 0.2, R * 0.54); c.lineTo(-R * 0.12, R * 0.54); c.fill();
    const ey = -R * 0.04, er = R * 0.2, blink = !st.calm && mood === 'run' && (t * 0.7 + st.seed * 0.37) % 1 > 0.94;
    const eyes = () => { for (const ex of [-R * 0.15, R * 0.5]) {
      if (mood === 'bored' || blink) line(c, ex - er * 0.8, ey, ex + er * 0.8, ey);
      else if (mood === 'proud') { c.beginPath(); c.arc(ex, ey + er * 0.4, er * 0.85, Math.PI * 1.1, -Math.PI * 0.1); c.stroke(); }
      else if (mood === 'belly') { line(c, ex - er * 0.65, ey - er * 0.65, ex + er * 0.65, ey + er * 0.65); line(c, ex + er * 0.65, ey - er * 0.65, ex - er * 0.65, ey + er * 0.65); }
      else if (mood === 'face') { const s = ex < 0 ? -1 : 1; line(c, ex + s * er * 0.6, ey - er * 0.75, ex - s * er * 0.5, ey, ex + s * er * 0.6, ey + er * 0.75); }
      else if (off) { const s = st.calm ? 0 : t * 6; c.beginPath(); c.arc(ex, ey, er * 0.75, s, s + 4.6); c.stroke(); }
      else { const s = ex < 0 ? 1 : -1, tilt = look.brow > 0.45 ? er * 0.5 : 0; c.beginPath(); c.moveTo(ex - er * 0.5, ey - er * 1.05 + (s < 0 ? tilt : 0) - vy * er * 0.3); c.lineTo(ex + er * 0.5, ey - er * 1.05 + (s > 0 ? tilt : 0) - vy * er * 0.3); c.lineTo(ex + er * 0.5, ey + er); c.lineTo(ex - er * 0.5, ey + er); c.closePath(); c.fill(); }
    } };
    c.strokeStyle = c.fillStyle = lit; c.globalAlpha = 0.25; c.lineWidth = Math.max(3, R * 0.3); eyes(); c.globalAlpha = 1; c.lineWidth = Math.max(1.4, R * 0.11); eyes();
    if (off && st.fresh && !st.calm) for (let k = 0; k < 3; k++) { const p = (t * 0.8 + k / 3) % 1; c.globalAlpha = 0.32 * (1 - p); c.fillStyle = '#5c676e'; circ(c, -R * 0.5 + Math.sin(k * 3 + t * 2) * R * 0.2, -R * (1 + p * 1.6), R * (0.18 + p * 0.4)); c.fill(); }
    c.restore();
  }

  /* ---------- 透視：畫的都是物理引擎裡真的數字 ---------- */
  const heat = (v) => v < 0.5 ? LED : v < 0.85 ? '#ffc23d' : '#ff5a3c';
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
      two(4, '#ffb020', [x, y, tx, ty]); two(4, '#ffb020', [tx - Math.cos(a - 0.6) * h, ty - Math.sin(a - 0.6) * h, tx, ty, tx - Math.cos(a + 0.6) * h, ty - Math.sin(a + 0.6) * h]); }
    // 重心
    const p = mass(sim), x = V.X(p[0]), y = V.Y(p[1]), r = z * 0.075; c.fillStyle = WHITE; c.strokeStyle = INK; c.lineWidth = 2.5; circ(c, x, y, r); c.fill(); c.fillStyle = INK; for (const q of [0, Math.PI]) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, q, q + Math.PI / 2); c.closePath(); c.fill(); } circ(c, x, y, r); c.stroke();
    c.restore();
  }
  function mass(sim) { let x = 0, y = 0, m = 0; for (const b of sim.bodies) { x += b.x * b.m; y += b.y * b.m; m += b.m; } return [x / m, y / m]; }

  // 機器狗自己回報的狀態：深色字卡，左邊一條狀態色
  function shout(c, x, y, size, text, col, rot, alpha) {
    c.save(); c.globalAlpha = alpha; c.translate(x, y); size *= 0.82; c.font = `700 ${size}px ${FONT}`; const w = c.measureText(text).width + size * 1.15, h = size * 1.62;
    c.strokeStyle = 'rgba(20,28,33,.75)'; c.lineWidth = 1.5; line(c, 0, h / 2, 0, h / 2 + size * 0.7); slab(c, -w / 2, -h / 2, w, h, 3, 'rgba(20,28,33,.92)'); c.fillStyle = col; c.fillRect(-w / 2, -h / 2, Math.max(3, size * 0.2), h);
    c.fillStyle = '#f5f7f6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, size * 0.1, size * 0.06); c.restore();
  }

  // 玩家的工具：前端包橡膠的推桿（真的實驗室也會拿桿子推機器狗）
  function hand(c, x, y, s, press) {
    c.save(); c.translate(x, y); c.rotate(-0.62); c.scale(s, s); c.translate(0, press ? -4 : 0); slab(c, -5, 20, 10, 135, 3, '#76828a'); slab(c, -5, 20, 3.5, 135, 2, '#e4e9ea'); slab(c, -7, 84, 14, 52, 4, '#20272c'); for (let i = 0; i < 5; i++) { c.fillStyle = '#434e55'; c.fillRect(-7, 91 + i * 9, 14, 2.5); }
    slab(c, -9, 14, 18, 12, 2, '#39434a'); slab(c, -21, -4, 42, 20, 8, '#a63d12'); slab(c, -21, -4, 42, 13, 7, ORANGE); slab(c, -16, -2, 26, 3.5, 2, 'rgba(255,255,255,.45)'); c.restore();
  }

  // 快轉十代時的螢幕：代數和成績都是背景裡真的算出來的
  function flash(c, W, H, num, part, note) {
    const w = Math.min(430, W * 0.86), h = Math.min(H * 0.72, w * 0.5), x = (W - w) / 2, y = (H - h) / 2, n = 40, g = w * 0.86 / n;
    c.fillStyle = 'rgba(20,28,33,.5)'; c.fillRect(0, 0, W, H); slab(c, x - 6, y - 6, w + 12, h + 12, 8, '#4d585f'); slab(c, x, y, w, h, 4, GLASS);
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#a9b8bd'; c.font = `500 ${h * 0.095}px ${FONT}`; c.fillText('模擬器加速中', x + w * 0.07, y + h * 0.17); c.fillStyle = WHITE; c.font = `700 ${h * 0.3}px ${FONT}`; c.fillText('第 ' + num + ' 代', x + w * 0.07, y + h * 0.42);
    for (let i = 0; i < n; i++) { c.fillStyle = i < part * n ? LED : '#22343a'; c.fillRect(x + w * 0.07 + i * g, y + h * 0.64, g * 0.6, h * 0.09); } c.fillStyle = '#ffb84a'; c.font = `700 ${h * 0.105}px ${FONT}`; c.fillText(note, x + w * 0.07, y + h * 0.86);
  }

  root.WobblyArt = { INK, PAPER, RED, GOLD, GREEN, BLUE, PINK, WHITE, ORANGE, GLASS, LED, THEME, FONT, hash, heat, sky, crowd, ground, flag, dog, xray, shout, hand, flash, oval, circ, box, line };
})(window);
