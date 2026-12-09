// 区間 7: ゆきのくに
(function () {
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function circ(ctx, x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill(); }
  function outline(ctx, c, w) { ctx.lineWidth = w || 2.5; ctx.strokeStyle = c; ctx.stroke(); }
  function poly(ctx, verts) { ctx.beginPath(); verts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath(); }
  function eyes(ctx, dx, y, r) { circ(ctx, -dx, y, r, '#2b3350'); circ(ctx, dx, y, r, '#2b3350'); circ(ctx, -dx + r * 0.3, y - r * 0.3, r * 0.35, '#fff'); circ(ctx, dx + r * 0.3, y - r * 0.3, r * 0.35, '#fff'); }
  function cheeks(ctx, dx, y, r) { ctx.globalAlpha = 0.5; circ(ctx, -dx, y, r, '#ff8fa3'); circ(ctx, dx, y, r, '#ff8fa3'); ctx.globalAlpha = 1; }
  function wrap(a, n) { return ((a % n) + n) % n; }

  CLIMB.zone({
    key: 'snow',
    name: 'ゆきのくに',
    sky: ['#9fb8d6', '#eaf3fb'],
    ground: { fill: '#7a8aa3', top: '#fff', line: '#4f5d78' },
    mix: { normal: 4, oneway: 1, bounce: 1, moving: 1, crumble: 2, ice: 3, seesaw: 1 },
    dropEvery: [3, 6],

    decor: function (ctx, v) {
      var i, x, y, w = v.w, h = v.h;
      // 遠い山
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      for (i = 0; i < 4; i++) {
        x = wrap(i * 190 - v.x * 0.05, w + 380) - 190;
        ctx.beginPath(); ctx.moveTo(x - 130, h + 5); ctx.lineTo(x, h - 190 + (i % 2) * 40); ctx.lineTo(x + 130, h + 5); ctx.fill();
      }
      ctx.fillStyle = 'rgba(120,150,190,.35)';
      for (i = 0; i < 4; i++) {
        x = wrap(i * 190 - v.x * 0.05, w + 380) - 190;
        ctx.beginPath(); ctx.moveTo(x, h - 190 + (i % 2) * 40); ctx.lineTo(x + 130, h + 5); ctx.lineTo(x + 30, h + 5); ctx.fill();
      }
      // 近いもみの木
      ctx.fillStyle = 'rgba(60,100,110,.45)';
      for (i = 0; i < 7; i++) {
        x = wrap(i * 110 - v.x * 0.2, w + 220) - 110;
        y = h + 10 - wrap(-v.y * 0.04, 20);
        for (var k = 0; k < 3; k++) {
          ctx.beginPath(); ctx.moveTo(x - 26 + k * 4, y - k * 22); ctx.lineTo(x, y - 36 - k * 22); ctx.lineTo(x + 26 - k * 4, y - k * 22); ctx.fill();
        }
        ctx.fillRect(x - 3, y, 6, 10);
      }
      // ふる雪（40こ）
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      for (i = 0; i < 40; i++) {
        var sp = 24 + (i % 5) * 9, sz = 1.5 + (i % 3) * 0.9;
        x = wrap(i * 53.7 + Math.sin(v.t * 0.8 + i) * 14 - v.x * (0.1 + (i % 3) * 0.05), w + 20) - 10;
        y = wrap(i * 71.3 + v.t * sp - v.y * (0.05 + (i % 3) * 0.04), h + 20) - 10;
        ctx.beginPath(); ctx.arc(x, y, sz, 0, 6.28); ctx.fill();
      }
    },

    drawPlatform: function (ctx, p) {
      var w = p.w, h = p.h, x;
      if (p.kind === 'ice') {
        ctx.fillStyle = '#6fb6e6'; rr(ctx, -w / 2, -h / 2 + 2, w, h - 2, 6); ctx.fill();
        ctx.fillStyle = '#b8e6ff'; rr(ctx, -w / 2, -h / 2, w, h - 5, 6); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)'; rr(ctx, -w / 2 + 5, -h / 2 + 2, w * 0.4, 3, 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-w * 0.1, -h / 2 + 7); ctx.lineTo(w * 0.05, h / 2 - 5); ctx.moveTo(w * 0.25, -h / 2 + 6); ctx.lineTo(w * 0.18, h / 2 - 6); ctx.stroke();
        rr(ctx, -w / 2, -h / 2, w, h, 6); outline(ctx, '#3f8fc4', 2);
        return true;
      }
      if (p.kind === 'moving') { // そり
        ctx.fillStyle = '#c0453a'; rr(ctx, -w / 2, -h / 2, w, h - 5, 6); ctx.fill();
        ctx.fillStyle = '#e8665a'; rr(ctx, -w / 2, -h / 2, w, 5, 4); ctx.fill();
        ctx.fillStyle = '#ffd24d'; ctx.fillRect(-w / 2 + 6, -h / 2 + 8, w - 12, 2);
        ctx.strokeStyle = '#6b7488'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-w / 2 + 2, h / 2 - 1); ctx.lineTo(w / 2 - 6, h / 2 - 1); ctx.quadraticCurveTo(w / 2 + 1, h / 2 - 1, w / 2 - 1, h / 2 - 6); ctx.stroke();
        return true;
      }
      if (p.kind === 'crumble') { // ゆきのかたまり
        var cr = p.crumble || 0;
        ctx.fillStyle = '#c9d8ea'; rr(ctx, -w / 2, -h / 2 + 3, w, h - 3, 9); ctx.fill();
        ctx.fillStyle = '#fff'; rr(ctx, -w / 2, -h / 2, w, h - 6, 9); ctx.fill();
        ctx.fillStyle = '#e4eef8';
        for (x = -w / 2 + 14; x < w / 2 - 8; x += 26) { ctx.beginPath(); ctx.arc(x, 2, 4, 0, 6.28); ctx.fill(); }
        if (cr > 0.05) { ctx.strokeStyle = '#7f95b3'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w * 0.2, -h / 2 + 2); ctx.lineTo(-w * 0.1, 2); ctx.lineTo(-w * 0.22, h / 2 - 2); ctx.moveTo(w * 0.2, -h / 2 + 2); ctx.lineTo(w * 0.28, 3); ctx.stroke(); }
        rr(ctx, -w / 2, -h / 2, w, h, 9); outline(ctx, '#9fb4cf', 2);
        return true;
      }
      if (p.kind === 'normal') { // ゆきをかぶった木の台
        ctx.fillStyle = p.rest ? '#8a6a4a' : '#9a7650'; rr(ctx, -w / 2, -h / 2, w, h, 5); ctx.fill();
        ctx.fillStyle = '#7a5a3c'; ctx.fillRect(-w / 2 + 4, h / 2 - 7, w - 8, 2);
        for (x = -w / 2 + 16; x < w / 2 - 6; x += 30) { ctx.fillStyle = '#6a4c32'; ctx.fillRect(x, -h / 2 + 8, 2, 3); }
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 7); ctx.lineTo(-w / 2, -h / 2 + 3);
        ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + 6, -h / 2); ctx.lineTo(w / 2 - 6, -h / 2); ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + 3); ctx.lineTo(w / 2, -h / 2 + 7);
        for (x = w / 2; x > -w / 2; x -= 14) ctx.quadraticCurveTo(x - 4, -h / 2 + 12, x - 8, -h / 2 + 7);
        ctx.fill();
        rr(ctx, -w / 2, -h / 2, w, h, 5); outline(ctx, '#5b4430', 2);
        return true;
      }
      return false;
    },

    props: [
      { name: 'ゆきだま', shape: 'circle', r: 22, density: 0.0014, friction: 0.3, restitution: 0.1,
        draw: function (ctx, o) {
          circ(ctx, 0, 0, o.r, '#fff'); ctx.beginPath(); ctx.arc(0, 0, o.r - 1, 0, 6.28); outline(ctx, '#a9bdd6', 2.5);
          circ(ctx, -6, -7, 4, '#dce8f5'); circ(ctx, 7, 6, 3, '#dce8f5'); circ(ctx, -8, -9, 2, '#fff');
        } },
      { name: 'ゆきだるまのあたま', shape: 'circle', r: 30, density: 0.0016, friction: 0.4, restitution: 0.1,
        draw: function (ctx, o) {
          circ(ctx, 0, 0, o.r, '#fff'); ctx.beginPath(); ctx.arc(0, 0, o.r - 1, 0, 6.28); outline(ctx, '#a9bdd6', 2.5);
          eyes(ctx, 10, -5, 3.2); cheeks(ctx, 16, 5, 4);
          ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, 7); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#2b3350'; ctx.beginPath(); ctx.arc(0, 14, 7, 0.3, 2.8); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 13, 6, 0.1, 3.0); ctx.fill();
        } },
      { name: 'プレゼント', shape: 'box', w: 44, h: 40, chamfer: 4, density: 0.0018, friction: 0.7, restitution: 0.1,
        draw: function (ctx, o) {
          var w = o.w, h = o.h;
          ctx.fillStyle = '#e04b4b'; rr(ctx, -w / 2, -h / 2, w, h, 4); ctx.fill();
          ctx.fillStyle = '#ffd24d'; ctx.fillRect(-4, -h / 2, 8, h); ctx.fillRect(-w / 2, -3, w, 7);
          ctx.fillStyle = '#ffd24d'; ctx.beginPath(); ctx.ellipse(-8, -h / 2 + 1, 8, 5, -0.5, 0, 6.28); ctx.ellipse(8, -h / 2 + 1, 8, 5, 0.5, 0, 6.28); ctx.fill();
          circ(ctx, 0, -h / 2 + 2, 3.5, '#f0a800');
          ctx.fillStyle = 'rgba(255,255,255,.5)'; rr(ctx, -w / 2 + 4, -h / 2 + 4, 6, 12, 2); ctx.fill();
          rr(ctx, -w / 2, -h / 2, w, h, 4); outline(ctx, '#a82f2f', 2);
        } },
      { name: 'てぶくろ', shape: 'box', w: 34, h: 44, chamfer: 12, density: 0.0011, friction: 0.8, restitution: 0.05,
        draw: function (ctx, o) {
          ctx.fillStyle = '#3aa56a'; rr(ctx, -17, -22, 34, 44, 12); ctx.fill();
          ctx.fillStyle = '#e8f6ee'; rr(ctx, -17, 10, 34, 12, 4); ctx.fill();
          ctx.fillStyle = '#e04b4b'; ctx.fillRect(-17, 4, 34, 3);
          ctx.fillStyle = '#2d8a55'; rr(ctx, -15, -6, 9, 14, 4); ctx.fill();
          circ(ctx, 6, -10, 3, '#fff'); circ(ctx, 6, 0, 3, '#fff');
          rr(ctx, -17, -22, 34, 44, 12); outline(ctx, '#1f6b40', 2);
        } },
      { name: 'こおりのブロック', shape: 'box', w: 40, h: 40, chamfer: 5, density: 0.0016, friction: 0.04, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#b8e6ff'; rr(ctx, -20, -20, 40, 40, 5); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.7)'; rr(ctx, -15, -15, 14, 5, 2); ctx.fill(); rr(ctx, -15, -15, 5, 14, 2); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(14, 12); ctx.stroke();
          rr(ctx, -20, -20, 40, 40, 5); outline(ctx, '#4a9ad0', 2.5);
        } },
      { name: 'ペンギン', shape: 'poly', verts: [{ x: -16, y: -26 }, { x: 16, y: -26 }, { x: 22, y: 0 }, { x: 16, y: 26 }, { x: -16, y: 26 }, { x: -22, y: 0 }], density: 0.0015, friction: 0.35, restitution: 0.15,
        draw: function (ctx, o) {
          ctx.fillStyle = '#2f3a58'; poly(ctx, o.verts); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 6, 14, 18, 0, 0, 6.28); ctx.fill();
          eyes(ctx, 7, -12, 3); cheeks(ctx, 13, -5, 3.2);
          ctx.fillStyle = '#ff9a2a'; ctx.beginPath(); ctx.moveTo(-5, -7); ctx.lineTo(5, -7); ctx.lineTo(0, 0); ctx.fill();
          ctx.fillStyle = '#ff9a2a'; ctx.fillRect(-16, 22, 12, 4); ctx.fillRect(4, 22, 12, 4);
          poly(ctx, o.verts); outline(ctx, '#1c2440', 2);
        } },
      { name: 'まつぼっくり', shape: 'box', w: 26, h: 38, chamfer: 11, density: 0.0012, friction: 0.7, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#8a5a34'; rr(ctx, -13, -19, 26, 38, 11); ctx.fill();
          ctx.strokeStyle = '#5e3c20'; ctx.lineWidth = 2;
          for (var r = 0; r < 4; r++) for (var c = 0; c < 2; c++) { ctx.beginPath(); ctx.arc(-6 + c * 12 + (r % 2) * 3 - 1, -11 + r * 9, 5, 0, 3.14); ctx.stroke(); }
          ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(-8, -14, 3, 0, 6.28); ctx.fill();
          rr(ctx, -13, -19, 26, 38, 11); outline(ctx, '#5e3c20', 2);
        } },
      { name: 'ココアのマグ', shape: 'box', w: 40, h: 32, chamfer: 6, density: 0.0022, friction: 0.6, restitution: 0.05,
        draw: function (ctx, o) {
          ctx.fillStyle = '#e04b4b'; rr(ctx, -16, -16, 32, 32, 6); ctx.fill();
          ctx.strokeStyle = '#e04b4b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(17, 0, 7, -1.5, 1.5); ctx.stroke();
          ctx.fillStyle = '#6b3a1e'; ctx.beginPath(); ctx.ellipse(0, -14, 14, 3.5, 0, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#fff'; circ(ctx, -5, -16, 4, '#fff'); circ(ctx, 4, -17, 4.5, '#fff'); circ(ctx, 0, -19, 3.5, '#fff');
          ctx.fillStyle = '#fff'; ctx.fillRect(-16, 2, 32, 4);
          eyes(ctx, 6, -2, 2.2);
          rr(ctx, -16, -16, 32, 32, 6); outline(ctx, '#a82f2f', 2);
        } },
      { name: 'どっしりゆきだるま', shape: 'circle', r: 36, density: 0.0034, friction: 0.5, restitution: 0.05,
        draw: function (ctx, o) {
          circ(ctx, 0, 0, o.r, '#f4f9ff'); ctx.beginPath(); ctx.arc(0, 0, o.r - 1, 0, 6.28); outline(ctx, '#8fa6c4', 3);
          circ(ctx, 0, -8, 3, '#2b3350'); circ(ctx, 0, 4, 3, '#2b3350'); circ(ctx, 0, 16, 3, '#2b3350');
          ctx.strokeStyle = '#e04b4b'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, o.r - 5, 3.7, 5.7); ctx.stroke();
          circ(ctx, -12, -18, 3, '#fff');
        } }
    ],

    statics: [
      { name: 'おおきなゆきだるま', shape: 'circle', r: 62, friction: 0.8,
        draw: function (ctx, o) {
          circ(ctx, 0, 0, o.r, '#fff'); ctx.beginPath(); ctx.arc(0, 0, o.r - 1.5, 0, 6.28); outline(ctx, '#8fa6c4', 3.5);
          ctx.fillStyle = '#e4eef8'; ctx.beginPath(); ctx.arc(0, 8, o.r - 12, 0.3, 2.8); ctx.fill();
          circ(ctx, 0, -14, 5, '#2b3350'); circ(ctx, 0, 6, 5, '#2b3350'); circ(ctx, 0, 26, 5, '#2b3350');
          ctx.strokeStyle = '#e04b4b'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, o.r - 8, 3.6, 5.8); ctx.stroke();
          circ(ctx, -26, -32, 6, 'rgba(255,255,255,.9)');
        } },
      { name: 'こおりのけっしょう', shape: 'poly', verts: [{ x: -34, y: 44 }, { x: 34, y: 44 }, { x: 42, y: -6 }, { x: 12, y: -50 }, { x: -12, y: -50 }, { x: -42, y: -6 }], friction: 0.08,
        draw: function (ctx, o) {
          ctx.fillStyle = '#a9dcf8'; poly(ctx, o.verts); ctx.fill();
          ctx.fillStyle = '#d4f0ff'; ctx.beginPath(); ctx.moveTo(-12, -50); ctx.lineTo(12, -50); ctx.lineTo(4, 44); ctx.lineTo(-10, 44); ctx.fill();
          ctx.fillStyle = '#7cc0ec'; ctx.beginPath(); ctx.moveTo(12, -50); ctx.lineTo(42, -6); ctx.lineTo(34, 44); ctx.lineTo(4, 44); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, -4); ctx.lineTo(-20, 30); ctx.moveTo(-8, -40); ctx.lineTo(-18, -14); ctx.stroke();
          poly(ctx, o.verts); outline(ctx, '#3f8fc4', 3);
        } },
      { name: 'かまくら', shape: 'poly', verts: [{ x: -78, y: 40 }, { x: 78, y: 40 }, { x: 70, y: 0 }, { x: 42, y: -30 }, { x: 0, y: -42 }, { x: -42, y: -30 }, { x: -70, y: 0 }], angle: 0, friction: 0.7,
        draw: function (ctx, o) {
          ctx.fillStyle = '#fff'; poly(ctx, o.verts); ctx.fill();
          ctx.strokeStyle = '#b8cbe2'; ctx.lineWidth = 2;
          for (var r = 0; r < 3; r++) { var y = -26 + r * 20; ctx.beginPath(); ctx.moveTo(-60 - r * 4, y); ctx.lineTo(60 + r * 4, y); ctx.stroke(); }
          for (var k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 18, -34); ctx.lineTo(k * 18 + 3, -14); ctx.stroke(); }
          ctx.fillStyle = '#ffb44a'; ctx.beginPath(); ctx.arc(0, 40, 24, 3.14, 6.28); ctx.fill();
          ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(0, 40, 14, 3.14, 6.28); ctx.fill();
          poly(ctx, o.verts); outline(ctx, '#8fa6c4', 3);
        } }
    ]
  });
})();
