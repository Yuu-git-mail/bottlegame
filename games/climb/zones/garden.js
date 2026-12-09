// 区間 3: おはなばたけ（虫の目線の花畑）
(function () {
  var TAU = 6.2832;
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function outline(ctx, c, w) { ctx.lineWidth = w || 2.5; ctx.strokeStyle = c; ctx.stroke(); }
  function path(ctx, vs) { ctx.beginPath(); vs.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath(); }
  function wrap(a, n) { return ((a % n) + n) % n; }
  function face(ctx, x, y, s) {
    ctx.fillStyle = '#3b2a2a';
    ctx.beginPath(); ctx.arc(x - 5 * s, y, 2 * s, 0, TAU); ctx.arc(x + 5 * s, y, 2 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,150,.55)';
    ctx.beginPath(); ctx.arc(x - 9 * s, y + 4 * s, 2.6 * s, 0, TAU); ctx.arc(x + 9 * s, y + 4 * s, 2.6 * s, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3b2a2a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y + 2 * s, 3 * s, 0.2, 2.9); ctx.stroke();
  }
  function flower(ctx, x, y, r, c1, c2) {
    ctx.fillStyle = c1;
    for (var i = 0; i < 6; i++) { var a = i * TAU / 6; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, 0, TAU); ctx.fill(); }
    ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(x, y, r * 0.75, 0, TAU); ctx.fill();
  }

  CLIMB.zone({
    key: 'garden',
    name: 'おはなばたけ',
    sky: ['#bfe9ff', '#e6fbe0'],
    ground: { fill: '#7ed957', top: '#c8f58a', line: '#3f9f3f' },
    mix: { normal: 5, oneway: 2, bounce: 2, moving: 1, crumble: 2, seesaw: 1 },
    dropEvery: [3, 6],

    decor: function (ctx, v) {
      var i, x, y;
      // 遠い丘
      ctx.fillStyle = 'rgba(150,225,150,.45)';
      for (i = 0; i < 4; i++) {
        x = wrap(i * 230 - v.x * 0.12, v.w + 400) - 200;
        ctx.beginPath(); ctx.ellipse(x, v.h + 30, 190, 130, 0, 0, TAU); ctx.fill();
      }
      // 大きな花のシルエット
      var py = wrap(-v.y * 0.1, 160);
      for (i = 0; i < 4; i++) {
        x = wrap(i * 190 + 60 - v.x * 0.2, v.w + 240) - 120;
        y = v.h - 40 - ((i * 70) % 160) + py * 0.5;
        ctx.strokeStyle = 'rgba(120,200,120,.4)'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, v.h + 40); ctx.stroke();
        flower(ctx, x, y, 17, i % 2 ? 'rgba(255,190,215,.5)' : 'rgba(255,240,150,.55)', 'rgba(255,225,120,.6)');
      }
      // ちょうちょ
      for (i = 0; i < 4; i++) {
        x = wrap(i * 130 + Math.sin(v.t * 0.7 + i) * 40 - v.x * 0.3 + v.t * 8, v.w + 100) - 50;
        y = wrap(i * 150 + Math.cos(v.t * 0.9 + i * 2) * 30 - v.y * 0.15, v.h + 100) - 50;
        var f = Math.sin(v.t * 9 + i) * 0.5 + 0.6;
        ctx.fillStyle = i % 2 ? 'rgba(255,170,210,.85)' : 'rgba(255,210,90,.85)';
        ctx.beginPath(); ctx.ellipse(x - 5, y, 6 * f, 8, -0.4, 0, TAU); ctx.ellipse(x + 5, y, 6 * f, 8, 0.4, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(90,60,60,.8)'; ctx.fillRect(x - 1, y - 6, 2, 12);
      }
    },

    drawPlatform: function (ctx, p) {
      var w = p.w, h = p.h;
      if (p.kind === 'normal') {
        ctx.fillStyle = '#3f9f3f'; rr(ctx, -w / 2, -h / 2 + 3, w, h, h / 2); ctx.fill();
        ctx.fillStyle = p.rest ? '#b8f08a' : '#7ed957'; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)'; rr(ctx, -w / 2 + 8, -h / 2 + 2, w - 16, 3, 2); ctx.fill();
        ctx.strokeStyle = '#4fb04a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-w / 2 + 8, 1); ctx.lineTo(w / 2 - 8, 1);
        for (var x = -w / 2 + 22; x < w / 2 - 14; x += 24) { ctx.moveTo(x, 1); ctx.lineTo(x + 7, h / 2 - 3); ctx.moveTo(x, 1); ctx.lineTo(x + 7, -h / 2 + 5); }
        ctx.stroke();
        return true;
      }
      if (p.kind === 'moving') {
        ctx.fillStyle = '#ff8fb8'; rr(ctx, -w / 2, -h / 2 + 3, w, h, h / 2); ctx.fill();
        ctx.fillStyle = '#ffc2da'; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
        ctx.strokeStyle = '#ff8fb8'; ctx.lineWidth = 1.5; ctx.beginPath();
        for (var k = -w / 2 + 16; k < w / 2 - 8; k += 18) { ctx.moveTo(k, -h / 2 + 5); ctx.lineTo(k - 3, h / 2 - 3); }
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; rr(ctx, -w / 2 + 8, -h / 2 + 2, w - 16, 3, 2); ctx.fill();
        return true;
      }
      if (p.kind === 'crumble') {
        ctx.fillStyle = '#9a6a2c'; rr(ctx, -w / 2, -h / 2 + 3, w, h, h / 2); ctx.fill();
        ctx.fillStyle = '#d8a850'; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
        ctx.strokeStyle = '#8a5a20'; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(-w / 4, -h / 2 + 3); ctx.lineTo(-w / 4 + 5, 0); ctx.lineTo(-w / 4 - 3, h / 2 - 3);
        ctx.moveTo(w / 5, -h / 2 + 3); ctx.lineTo(w / 5 - 5, 3); ctx.lineTo(w / 5 + 2, h / 2 - 3);
        ctx.stroke();
        return true;
      }
      return false;
    },

    props: [
      { name: 'てんとうむし', shape: 'circle', r: 22, density: 0.0016, friction: 0.5, restitution: 0.25,
        draw: function (ctx, o) {
          var r = o.r;
          ctx.fillStyle = '#ff4d5e'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); outline(ctx, '#7a1f2a');
          ctx.fillStyle = '#3b2a2a'; ctx.beginPath(); ctx.arc(0, -r + 6, 10, Math.PI, TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(-11, 8, 3.5, 0, TAU); ctx.arc(11, 8, 3.5, 0, TAU); ctx.arc(0, 15, 3, 0, TAU); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-5, -r + 9, 3, 0, TAU); ctx.arc(5, -r + 9, 3, 0, TAU); ctx.fill();
          ctx.fillStyle = '#3b2a2a'; ctx.beginPath(); ctx.arc(-5, -r + 9, 1.4, 0, TAU); ctx.arc(5, -r + 9, 1.4, 0, TAU); ctx.fill();
        } },
      { name: 'かたつむり', shape: 'circle', r: 27, density: 0.0014, friction: 0.7, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffb870'; ctx.beginPath(); ctx.arc(0, 0, o.r, 0, TAU); ctx.fill(); outline(ctx, '#c9742a');
          ctx.strokeStyle = '#fff2d8'; ctx.lineWidth = 4; ctx.beginPath();
          for (var a = 0; a < 11; a += 0.2) ctx.lineTo(Math.cos(a) * a * 2.1, Math.sin(a) * a * 2.1);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(-14, -14, 3, 0, TAU); ctx.fill();
        } },
      { name: 'どんぐり', shape: 'box', w: 28, h: 36, chamfer: 12, density: 0.0014, friction: 0.5, restitution: 0.3,
        draw: function (ctx, o) {
          ctx.fillStyle = '#c98a4b'; rr(ctx, -14, -8, 28, 26, 12); ctx.fill();
          ctx.fillStyle = '#8a5a2a'; rr(ctx, -14, -18, 28, 14, 7); ctx.fill();
          ctx.fillStyle = '#6b4220'; ctx.fillRect(-1.5, -18, 3, -0.1);
          ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-9, 0, 3, 8);
          face(ctx, 0, 8, 0.8);
        } },
      { name: 'いちご', shape: 'poly', verts: [{ x: -22, y: -18 }, { x: 22, y: -18 }, { x: 24, y: -4 }, { x: 8, y: 22 }, { x: -8, y: 22 }, { x: -24, y: -4 }], density: 0.0013, friction: 0.5, restitution: 0.2,
        draw: function (ctx, o) {
          path(ctx, o.verts); ctx.fillStyle = '#ff4d6d'; ctx.fill(); outline(ctx, '#b0243f', 2);
          ctx.fillStyle = '#ffe36e';
          [[-10, -6], [6, -8], [14, 2], [-4, 6], [-14, 4], [3, 14], [-1, -12]].forEach(function (s) { ctx.beginPath(); ctx.arc(s[0], s[1], 1.6, 0, TAU); ctx.fill(); });
          ctx.fillStyle = '#4caf50';
          for (var i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(i * 7, -18, 4, 6, i * 0.5, 0, TAU); ctx.fill(); }
        } },
      { name: 'はなびら', shape: 'box', w: 58, h: 16, chamfer: 8, density: 0.001, friction: 0.7, restitution: 0.05,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffa6c9'; rr(ctx, -29, -8, 58, 16, 8); ctx.fill(); outline(ctx, '#e0709f', 2);
          ctx.fillStyle = 'rgba(255,255,255,.6)'; rr(ctx, -20, -5, 26, 3, 2); ctx.fill();
        } },
      { name: 'じょうろ', shape: 'box', w: 64, h: 44, chamfer: 8, density: 0.003, friction: 0.7, restitution: 0.05,
        draw: function (ctx, o) {
          ctx.fillStyle = '#5ec8e8'; rr(ctx, -26, -14, 52, 36, 8); ctx.fill(); outline(ctx, '#2a8aaa');
          ctx.fillStyle = '#5ec8e8'; ctx.fillRect(24, -2, 8, 5);
          ctx.fillStyle = '#2a8aaa'; rr(ctx, 29, -8, 4, 16, 2); ctx.fill();
          ctx.strokeStyle = '#2a8aaa'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-4, -14, 14, Math.PI, TAU); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.55)'; rr(ctx, -21, -8, 4, 22, 2); ctx.fill();
          face(ctx, -3, 4, 0.9);
        } },
      { name: 'たんぽぽ', shape: 'circle', r: 19, density: 0.0006, friction: 0.3, restitution: 0.55,
        draw: function (ctx, o) {
          ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(0, 0, o.r, 0, TAU); ctx.fill(); outline(ctx, '#d8d098', 2);
          ctx.strokeStyle = '#d8d098'; ctx.lineWidth = 1.2; ctx.beginPath();
          for (var i = 0; i < 8; i++) { var a = i * TAU / 8; ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5); ctx.lineTo(Math.cos(a) * 15, Math.sin(a) * 15); }
          ctx.stroke();
          face(ctx, 0, 1, 0.7);
        } },
      { name: 'こきのこ', shape: 'box', w: 40, h: 32, chamfer: 10, density: 0.0015, friction: 0.6, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#fff3d8'; rr(ctx, -9, 0, 18, 16, 5); ctx.fill();
          ctx.fillStyle = '#ff6f7f'; ctx.beginPath(); ctx.moveTo(-20, 2); ctx.quadraticCurveTo(0, -36, 20, 2); ctx.closePath(); ctx.fill(); outline(ctx, '#c03c52', 2);
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-8, -6, 3.2, 0, TAU); ctx.arc(7, -9, 2.6, 0, TAU); ctx.arc(10, -1, 2, 0, TAU); ctx.fill();
          face(ctx, 0, 8, 0.6);
        } }
    ],

    statics: [
      { name: 'おおきなきのこ', shape: 'poly', verts: [{ x: -75, y: 10 }, { x: -52, y: -28 }, { x: -20, y: -42 }, { x: 20, y: -42 }, { x: 52, y: -28 }, { x: 75, y: 10 }, { x: 28, y: 20 }, { x: -28, y: 20 }], friction: 0.8,
        draw: function (ctx, o) {
          ctx.fillStyle = '#fff3d8'; rr(ctx, -20, 8, 40, 30, 8); ctx.fill();
          path(ctx, o.verts); ctx.fillStyle = '#ff6f8f'; ctx.fill(); outline(ctx, '#c03c62', 3);
          ctx.fillStyle = '#fff';
          [[-40, -6, 9], [-8, -26, 8], [30, -14, 10], [8, 0, 6], [-58, 2, 5]].forEach(function (s) { ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, TAU); ctx.fill(); });
          face(ctx, 0, 12, 1);
        } },
      { name: 'おおきなはちうえ', shape: 'poly', verts: [{ x: -62, y: -40 }, { x: 62, y: -40 }, { x: 46, y: 44 }, { x: -46, y: 44 }], angle: 0, friction: 0.9,
        draw: function (ctx, o) {
          path(ctx, o.verts); ctx.fillStyle = '#ee8a5a'; ctx.fill(); outline(ctx, '#b35527', 3);
          ctx.fillStyle = '#ffa676'; rr(ctx, -62, -40, 124, 14, 5); ctx.fill(); outline(ctx, '#b35527', 2);
          ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(ctx, -52, -20, 8, 50, 4); ctx.fill();
          face(ctx, 0, 8, 1.2);
        } },
      { name: 'こけのいし', shape: 'circle', r: 46, friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#b6b6c4'; ctx.beginPath(); ctx.arc(0, 0, o.r, 0, TAU); ctx.fill(); outline(ctx, '#80809a', 3);
          ctx.fillStyle = '#7ed957'; ctx.beginPath(); ctx.arc(0, 0, o.r - 1.5, Math.PI * 1.08, Math.PI * 1.92); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#a8f070'; ctx.beginPath(); ctx.arc(-14, -30, 6, 0, TAU); ctx.arc(10, -34, 5, 0, TAU); ctx.fill();
          face(ctx, 0, 12, 1.2);
        } }
    ]
  });
})();
