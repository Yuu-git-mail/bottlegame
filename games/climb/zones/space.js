// 区間 10: ほしのうみ（最終区間）
(function () {
  var TAU = 6.2832;
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function poly(ctx, vs) { ctx.beginPath(); vs.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath(); }
  function outline(ctx, c, w) { ctx.lineWidth = w || 2.5; ctx.strokeStyle = c; ctx.stroke(); }
  function face(ctx, x, y, s) {
    ctx.fillStyle = '#2b1a55';
    ctx.beginPath(); ctx.arc(x - 5 * s, y, 2 * s, 0, TAU); ctx.arc(x + 5 * s, y, 2 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,110,170,.7)';
    ctx.beginPath(); ctx.arc(x - 9 * s, y + 4 * s, 2.5 * s, 0, TAU); ctx.arc(x + 9 * s, y + 4 * s, 2.5 * s, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2b1a55'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y + 2 * s, 2.5 * s, 0.2, 2.9); ctx.stroke();
  }
  var STARS = [];
  for (var si = 0; si < 60; si++) STARS.push({ x: (si * 97 % 61) / 61, y: (si * 53 % 59) / 59, r: 0.8 + (si % 4) * 0.4, ph: si * 1.3, c: ['#fff', '#aef6ff', '#ffe9a0', '#ffc2e6'][si % 4] });

  CLIMB.zone({
    key: 'space',
    name: 'ほしのうみ',
    sky: ['#0b1038', '#4a1f78'],
    ground: { fill: '#3a4a9a', top: '#7cf3ff', line: '#1a2260' },
    mix: { normal: 4, oneway: 2, bounce: 2, moving: 2, crumble: 2, spinner: 1, seesaw: 1, ice: 1 },
    dropEvery: [3, 6],

    decor: function (ctx, v) {
      var i, w = v.w, h = v.h;
      // ぼんやりした星雲
      var neb = [['rgba(255,90,190,.16)', 0.2, 0.3, 150], ['rgba(70,220,255,.14)', 0.75, 0.55, 170], ['rgba(160,100,255,.18)', 0.45, 0.85, 190]];
      for (i = 0; i < neb.length; i++) {
        var n = neb[i];
        var nx = ((n[1] * w - v.x * 0.05) % (w + 300) + w + 300) % (w + 300) - 150;
        var ny = ((n[2] * h - v.y * 0.04) % (h + 300) + h + 300) % (h + 300) - 150;
        ctx.fillStyle = n[0]; ctx.beginPath(); ctx.arc(nx, ny, n[3], 0, TAU); ctx.arc(nx + 70, ny + 30, n[3] * 0.7, 0, TAU); ctx.fill();
      }
      // 大きな惑星（ゆっくりただよう）
      var px = w * 0.78 + Math.sin(v.t * 0.1) * 12 - v.x * 0.03, py = h * 0.22 + Math.cos(v.t * 0.08) * 8 - v.y * 0.02;
      py = ((py % (h + 200)) + h + 200) % (h + 200) - 100;
      ctx.fillStyle = 'rgba(255,170,120,.55)'; ctx.beginPath(); ctx.arc(px, py, 52, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,230,160,.4)'; ctx.beginPath(); ctx.arc(px - 14, py - 14, 26, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(160,240,255,.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(px, py, 84, 18, -0.4, 0, TAU); ctx.stroke();
      // 星
      for (i = 0; i < STARS.length; i++) {
        var s = STARS[i], k = 0.3 + (i % 3) * 0.2;
        var sx = ((s.x * w - v.x * 0.1 * k) % w + w) % w;
        var sy = ((s.y * h - v.y * 0.1 * k) % h + h) % h;
        var tw = 0.55 + 0.45 * Math.sin(v.t * 2 + s.ph);
        ctx.globalAlpha = tw; ctx.fillStyle = s.c;
        ctx.beginPath(); ctx.arc(sx, sy, s.r * (0.8 + 0.4 * tw), 0, TAU); ctx.fill();
        if (s.r > 1.7) { ctx.fillRect(sx - 4, sy - 0.5, 8, 1); ctx.fillRect(sx - 0.5, sy - 4, 1, 8); }
      }
      ctx.globalAlpha = 1;
    },

    drawPlatform: function (ctx, p) {
      var w = p.w, h = p.h, x;
      if (p.kind === 'normal') {
        ctx.fillStyle = '#1a2260'; rr(ctx, -w / 2, -h / 2 + 3, w, h, 6); ctx.fill();
        ctx.fillStyle = p.rest ? '#6a7ae0' : '#4a5cc8'; rr(ctx, -w / 2, -h / 2, w, h, 6); ctx.fill();
        ctx.fillStyle = '#9af7ff'; rr(ctx, -w / 2, -h / 2, w, 4, 2); ctx.fill();
        ctx.fillStyle = '#2d3a96';
        for (x = -w / 2 + 14; x < w / 2 - 8; x += 24) ctx.fillRect(x, -h / 2 + 8, 14, h - 12);
        ctx.fillStyle = '#ffd93d';
        for (x = -w / 2 + 8; x < w / 2 - 4; x += 24) { ctx.beginPath(); ctx.arc(x, h / 2 - 5, 1.8, 0, TAU); ctx.fill(); }
        return true;
      }
      if (p.kind === 'moving') { // 小さなUFO
        ctx.fillStyle = '#b6f3ff'; ctx.beginPath(); ctx.ellipse(0, -h / 2 + 2, w * 0.2, h * 0.55, 0, Math.PI, TAU); ctx.fill();
        ctx.fillStyle = '#c9cff0'; rr(ctx, -w / 2, -h / 2 + 2, w, h - 2, h / 2.2); ctx.fill();
        ctx.fillStyle = '#fff'; rr(ctx, -w / 2 + 3, -h / 2, w - 6, 4, 2); ctx.fill();
        for (x = -w / 2 + 12; x < w / 2 - 6; x += 18) {
          ctx.fillStyle = (Math.floor(x / 18) + Math.floor(p.t * 3)) % 2 ? '#ff7ac8' : '#ffd93d';
          ctx.beginPath(); ctx.arc(x, 3, 2.4, 0, TAU); ctx.fill();
        }
        return true;
      }
      if (p.kind === 'crumble') { // 隕石
        var a = p.crumble || 0;
        ctx.fillStyle = '#6b5a7a'; rr(ctx, -w / 2, -h / 2, w, h, 8); ctx.fill();
        ctx.fillStyle = '#8c7a9c'; rr(ctx, -w / 2, -h / 2, w, 6, 4); ctx.fill();
        ctx.fillStyle = '#4a3c58';
        for (x = -w / 2 + 12; x < w / 2 - 8; x += 26) { ctx.beginPath(); ctx.arc(x + (p.seed * 9 % 7), 3, 3.5, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = '#ffb36b'; ctx.lineWidth = 1.5 + a * 2; ctx.beginPath();
        ctx.moveTo(-w * 0.15, -h / 2 + 2); ctx.lineTo(-w * 0.05, 0); ctx.lineTo(-w * 0.2, h / 2 - 2); ctx.stroke();
        return true;
      }
      if (p.kind === 'ice') { // 水晶
        ctx.fillStyle = '#7fd8ff'; rr(ctx, -w / 2, -h / 2, w, h, 6); ctx.fill();
        ctx.fillStyle = '#c8f3ff'; rr(ctx, -w / 2, -h / 2, w, 5, 3); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        for (x = -w / 2 + 10; x < w / 2 - 14; x += 30) { ctx.beginPath(); ctx.moveTo(x, h / 2 - 2); ctx.lineTo(x + 8, -h / 2 + 7); ctx.lineTo(x + 13, h / 2 - 2); ctx.fill(); }
        return true;
      }
      return false;
    },

    props: [
      { name: 'リングわくせい', shape: 'circle', r: 24, density: 0.0014, friction: 0.5, restitution: 0.25,
        draw: function (ctx, o) {
          ctx.fillStyle = '#b57cff'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, TAU); ctx.fill();
          ctx.fillStyle = '#d9b6ff'; ctx.beginPath(); ctx.arc(-5, -6, 7, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#7cf3ff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 24, 7, -0.4, 0, TAU); ctx.stroke();
          face(ctx, 0, 1, 0.9);
        } },
      { name: 'おほしさま', shape: 'poly', verts: [{ x: 0, y: -24 }, { x: 23, y: -8 }, { x: 15, y: 20 }, { x: -15, y: 20 }, { x: -23, y: -8 }], density: 0.0013, friction: 0.5, restitution: 0.2,
        draw: function (ctx) {
          var pts = []; for (var i = 0; i < 10; i++) { var r = i % 2 ? 11 : 25, a = -1.5708 + i * 0.6283; pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r + 1 }); }
          poly(ctx, pts); ctx.fillStyle = '#ffd93d'; ctx.fill(); outline(ctx, '#ff9f1c', 2);
          face(ctx, 0, 1, 0.9);
        } },
      { name: 'ヘルメット', shape: 'circle', r: 22, density: 0.0016, friction: 0.5, restitution: 0.2,
        draw: function (ctx, o) {
          ctx.fillStyle = '#f4f6ff'; ctx.beginPath(); ctx.arc(0, 0, o.r, 0, TAU); ctx.fill(); outline(ctx, '#9aa6e0', 2);
          ctx.fillStyle = '#2a3a8a'; rr(ctx, -15, -11, 30, 20, 9); ctx.fill();
          ctx.fillStyle = 'rgba(124,243,255,.6)'; rr(ctx, -12, -9, 12, 5, 3); ctx.fill();
          ctx.fillStyle = '#ff7ac8'; ctx.beginPath(); ctx.arc(-6, 3, 2, 0, TAU); ctx.arc(6, 3, 2, 0, TAU); ctx.fill();
        } },
      { name: 'ロケット', shape: 'poly', verts: [{ x: 0, y: -34 }, { x: 14, y: -10 }, { x: 14, y: 26 }, { x: -14, y: 26 }, { x: -14, y: -10 }], density: 0.0015, friction: 0.4, restitution: 0.1,
        draw: function () {
          ctx_rocket(arguments[0]);
        } },
      { name: 'UFO', shape: 'box', w: 60, h: 24, chamfer: 10, density: 0.0014, friction: 0.5, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#7cf3ff'; ctx.beginPath(); ctx.ellipse(0, -7, 14, 9, 0, Math.PI, TAU); ctx.fill();
          ctx.fillStyle = '#c9cff0'; rr(ctx, -30, -9, 60, 20, 10); ctx.fill(); outline(ctx, '#7a86c8', 2);
          ctx.fillStyle = '#ff7ac8'; ctx.beginPath(); ctx.arc(-17, 2, 3, 0, TAU); ctx.arc(0, 4, 3, 0, TAU); ctx.arc(17, 2, 3, 0, TAU); ctx.fill();
          face(ctx, 0, -8, 0.5);
        } },
      { name: 'つきのいし', shape: 'poly', verts: [{ x: -26, y: 12 }, { x: -18, y: -14 }, { x: 8, y: -20 }, { x: 28, y: -2 }, { x: 22, y: 18 }, { x: -6, y: 22 }], density: 0.0026, friction: 0.8, restitution: 0.05,
        draw: function (ctx, o) {
          poly(ctx, o.verts); ctx.fillStyle = '#b9b4cf'; ctx.fill(); outline(ctx, '#7a7494', 2);
          ctx.fillStyle = '#8f89aa'; ctx.beginPath(); ctx.arc(-6, 2, 6, 0, TAU); ctx.arc(12, 8, 4, 0, TAU); ctx.fill();
        } },
      { name: 'えいせい', shape: 'box', w: 56, h: 30, chamfer: 5, density: 0.0012, friction: 0.5, restitution: 0.15,
        draw: function (ctx, o) {
          ctx.fillStyle = '#2f6bff'; ctx.fillRect(-28, -8, 18, 14); ctx.fillRect(10, -8, 18, 14);
          ctx.strokeStyle = '#9af7ff'; ctx.lineWidth = 1.5; ctx.strokeRect(-28, -8, 18, 14); ctx.strokeRect(10, -8, 18, 14);
          ctx.fillStyle = '#ffd93d'; rr(ctx, -10, -13, 20, 26, 5); ctx.fill(); outline(ctx, '#d99a1c', 2);
          face(ctx, 0, -2, 0.7);
        } },
      { name: 'すいせい', shape: 'circle', r: 20, density: 0.0011, friction: 0.4, restitution: 0.3,
        draw: function (ctx, o) {
          ctx.fillStyle = 'rgba(124,243,255,.6)'; poly(ctx, [{ x: -4, y: -17 }, { x: -20, y: -4 }, { x: -20, y: 12 }, { x: 4, y: 17 }]); ctx.fill();
          ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(2, 0, 15, 0, TAU); ctx.fill(); outline(ctx, '#ffb347', 2);
          face(ctx, 2, 0, 0.8);
        } }
    ],

    statics: [
      { name: 'おおきなこわくせい', shape: 'poly', verts: [{ x: -70, y: 30 }, { x: -48, y: -26 }, { x: 10, y: -42 }, { x: 62, y: -14 }, { x: 72, y: 26 }, { x: 20, y: 44 }], friction: 0.9,
        draw: function (ctx, o) {
          poly(ctx, o.verts); ctx.fillStyle = '#7d6c92'; ctx.fill(); outline(ctx, '#bba8d6', 3);
          ctx.fillStyle = '#5e4f72'; ctx.beginPath(); ctx.arc(-24, 4, 12, 0, TAU); ctx.arc(30, 14, 9, 0, TAU); ctx.arc(14, -16, 6, 0, TAU); ctx.fill();
          ctx.fillStyle = '#7cf3ff'; ctx.fillRect(-20, -38, 30, 3);
        } },
      { name: 'パラボラ', shape: 'poly', verts: [{ x: -62, y: -10 }, { x: 62, y: -10 }, { x: 40, y: 36 }, { x: -40, y: 36 }], friction: 0.8,
        draw: function (ctx, o) {
          ctx.fillStyle = '#c9cff0'; ctx.beginPath(); ctx.moveTo(-62, -10); ctx.quadraticCurveTo(0, 56, 62, -10); ctx.closePath(); ctx.fill(); outline(ctx, '#7a86c8', 3);
          ctx.fillStyle = '#7cf3ff'; ctx.beginPath(); ctx.ellipse(0, -10, 62, 5, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = '#ff7ac8'; ctx.beginPath(); ctx.arc(0, 8, 5, 0, TAU); ctx.fill();
        } },
      { name: 'すいしょうのかたまり', shape: 'poly', verts: [{ x: -50, y: 40 }, { x: -34, y: -10 }, { x: -8, y: -50 }, { x: 18, y: -10 }, { x: 40, y: -26 }, { x: 56, y: 40 }], friction: 0.5,
        draw: function (ctx, o) {
          function cr(x0, x1, top, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x0, 40); ctx.lineTo((x0 + x1) / 2 - 4, top); ctx.lineTo((x0 + x1) / 2 + 4, top); ctx.lineTo(x1, 40); ctx.closePath(); ctx.fill(); outline(ctx, '#e8fbff', 2); }
          cr(-50, -14, -10, '#7fd8ff'); cr(30, 56, -26, '#b58cff'); cr(-30, 30, -50, '#ff9fe0');
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(-12, -34, 3, 20);
        } }
    ]
  });

  function ctx_rocket(ctx) {
    ctx.fillStyle = '#ff6b8a'; poly(ctx, [{ x: -14, y: 4 }, { x: -24, y: 26 }, { x: -12, y: 22 }]); ctx.fill();
    poly(ctx, [{ x: 14, y: 4 }, { x: 24, y: 26 }, { x: 12, y: 22 }]); ctx.fill();
    ctx.fillStyle = '#f4f6ff'; rr(ctx, -13, -22, 26, 46, 11); ctx.fill(); outline(ctx, '#9aa6e0', 2);
    ctx.fillStyle = '#ff6b8a'; ctx.beginPath(); ctx.moveTo(-12, -18); ctx.lineTo(0, -34); ctx.lineTo(12, -18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7cf3ff'; ctx.beginPath(); ctx.arc(0, -4, 7, 0, TAU); ctx.fill(); outline(ctx, '#2a3a8a', 2);
    ctx.fillStyle = '#ffd93d'; ctx.beginPath(); ctx.moveTo(-6, 24); ctx.lineTo(0, 30); ctx.lineTo(6, 24); ctx.fill();
  }
})();
