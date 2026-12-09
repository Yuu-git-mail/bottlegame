// 区間 9: おばけのもり（夜の森。こわくない、まるいおばけたち）
(function () {
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); }
  function poly(ctx, vs) { ctx.beginPath(); vs.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath(); }
  function eyes(ctx, x, y, d, r, c) { ctx.fillStyle = c || '#2a1a4a'; circ(ctx, x - d, y, r); ctx.fill(); circ(ctx, x + d, y, r); ctx.fill(); ctx.fillStyle = '#fff'; circ(ctx, x - d + r * .35, y - r * .35, r * .35); ctx.fill(); circ(ctx, x + d + r * .35, y - r * .35, r * .35); ctx.fill(); }
  function smile(ctx, x, y, w, c) { ctx.strokeStyle = c || '#2a1a4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, w, 0.2, 2.94); ctx.stroke(); }
  function cheeks(ctx, x, y, d, r) { ctx.fillStyle = 'rgba(255,90,170,.55)'; circ(ctx, x - d, y, r); ctx.fill(); circ(ctx, x + d, y, r); ctx.fill(); }
  function outline(ctx, c, w) { ctx.lineWidth = w || 2.5; ctx.strokeStyle = c; ctx.stroke(); }
  function wrap(a, n) { return ((a % n) + n) % n; }

  CLIMB.zone({
    key: 'ghost',
    name: 'おばけのもり',
    sky: ['#1a1245', '#17484f'],
    ground: { fill: '#4a3a7a', top: '#b9ff6a', line: '#241a46' },
    mix: { normal: 4, oneway: 2, bounce: 1, moving: 2, crumble: 2, spinner: 1, seesaw: 1, ice: 1 },
    dropEvery: [3, 6],

    decor: function (ctx, v) {
      var W = v.w, H = v.h, i, x, y;
      // 星
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      for (i = 0; i < 14; i++) {
        x = wrap(i * 97 - v.x * 0.03, W + 20) - 10; y = wrap(i * 61 - v.y * 0.02, H * 0.7);
        var s = 1 + (i % 3) * 0.5 + Math.sin(v.t * 2 + i) * 0.4;
        ctx.fillRect(x, y, s, s);
      }
      // 大きな月
      var mx = W * 0.72 - v.x * 0.02, my = H * 0.2 - v.y * 0.02;
      ctx.fillStyle = 'rgba(255,240,170,.18)'; circ(ctx, mx, my, 62); ctx.fill();
      ctx.fillStyle = '#fff2b0'; circ(ctx, mx, my, 42); ctx.fill();
      ctx.fillStyle = 'rgba(230,200,110,.5)'; circ(ctx, mx - 12, my - 6, 8); ctx.fill(); circ(ctx, mx + 14, my + 10, 6); ctx.fill();
      // 遠い木のシルエット（曲がった木）
      for (var L = 0; L < 2; L++) {
        var par = L ? 0.3 : 0.15, n = L ? 4 : 5, per = L ? 300 : 240;
        ctx.fillStyle = L ? 'rgba(14,12,40,.75)' : 'rgba(30,24,80,.55)';
        for (i = 0; i < n; i++) {
          x = wrap(i * per - v.x * par, n * per) - 80; var base = H + 10;
          var hh = (L ? 330 : 280) + (i % 3) * 40;
          ctx.beginPath(); ctx.moveTo(x - 16, base); ctx.quadraticCurveTo(x - 4, base - hh * .5, x + 14, base - hh);
          ctx.lineTo(x + 24, base - hh); ctx.quadraticCurveTo(x + 8, base - hh * .5, x + 18, base); ctx.fill();
          ctx.beginPath(); ctx.moveTo(x + 10, base - hh * .65); ctx.quadraticCurveTo(x + 40, base - hh * .75, x + 60, base - hh * .72);
          ctx.lineTo(x + 58, base - hh * .67); ctx.quadraticCurveTo(x + 36, base - hh * .68, x + 10, base - hh * .58); ctx.fill();
          ctx.beginPath(); ctx.moveTo(x + 12, base - hh * .8); ctx.quadraticCurveTo(x - 20, base - hh * .88, x - 44, base - hh * .86);
          ctx.lineTo(x - 42, base - hh * .81); ctx.quadraticCurveTo(x - 18, base - hh * .82, x + 12, base - hh * .72); ctx.fill();
          circ(ctx, x + 18, base - hh - 8, 26); ctx.fill();
        }
      }
      // ほたる
      for (i = 0; i < 16; i++) {
        x = wrap(i * 131 - v.x * 0.25 + Math.sin(v.t * .7 + i) * 14, W + 40) - 20;
        y = wrap(i * 83 - v.y * 0.2 + Math.cos(v.t * .6 + i * 2) * 10, H + 40) - 20;
        var a = 0.35 + 0.65 * Math.max(0, Math.sin(v.t * 2.2 + i * 1.7));
        ctx.fillStyle = 'rgba(190,255,100,' + (a * .25).toFixed(2) + ')'; circ(ctx, x, y, 6); ctx.fill();
        ctx.fillStyle = 'rgba(230,255,150,' + a.toFixed(2) + ')'; circ(ctx, x, y, 2); ctx.fill();
      }
    },

    drawPlatform: function (ctx, p) {
      var w = p.w, h = p.h, x;
      if (p.kind === 'oneway') {
        ctx.fillStyle = 'rgba(190,160,255,.55)'; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
        ctx.fillStyle = 'rgba(235,225,255,.85)'; rr(ctx, -w / 2 + 3, -h / 2, w - 6, 4, 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        for (x = -w / 2 + 14; x < w / 2 - 8; x += 26) { circ(ctx, x, 2, 4); ctx.fill(); }
        return true;
      }
      if (p.kind === 'crumble') {
        ctx.fillStyle = '#6b4a3a'; rr(ctx, -w / 2, -h / 2, w, h, 3); ctx.fill();
        ctx.fillStyle = '#c9a07a'; ctx.fillRect(-w / 2 + 2, -h / 2, w - 4, 3);
        ctx.strokeStyle = '#2b1a14'; ctx.lineWidth = 1.5;
        for (x = -w / 2 + 16; x < w / 2 - 6; x += 30) { ctx.beginPath(); ctx.moveTo(x, -h / 2 + 3); ctx.lineTo(x - 3, 0); ctx.lineTo(x + 3, h / 2 - 2); ctx.stroke(); }
        ctx.fillStyle = '#1a0f0c'; circ(ctx, -w / 2 + 6, 0, 1.8); ctx.fill(); circ(ctx, w / 2 - 6, 0, 1.8); ctx.fill();
        return true;
      }
      if (p.kind === 'moving') {
        ctx.fillStyle = '#7a4a2a'; rr(ctx, -w / 2, -h / 2, w, h, 5); ctx.fill();
        ctx.fillStyle = '#ffb347'; rr(ctx, -w / 2, -h / 2, w, 4, 2); ctx.fill();
        for (x = -w / 2 + 14; x < w / 2 - 6; x += 38) {
          ctx.fillStyle = 'rgba(255,200,80,.35)'; circ(ctx, x, 3, 8); ctx.fill();
          ctx.fillStyle = '#ffe27a'; circ(ctx, x, 3, 4.5); ctx.fill();
        }
        return true;
      }
      if (p.kind === 'normal') {
        var stone = p.seed > 0.5;
        ctx.fillStyle = stone ? '#59508a' : '#5a3f35'; rr(ctx, -w / 2, -h / 2, w, h, stone ? 7 : h / 2); ctx.fill();
        ctx.fillStyle = stone ? '#3d3566' : '#3e2a24'; ctx.fillRect(-w / 2 + 6, h / 2 - 5, w - 12, 3);
        if (!stone) { ctx.fillStyle = '#7a574a'; for (x = -w / 2 + 14; x < w / 2 - 8; x += 24) { circ(ctx, x, 2, 3); ctx.fill(); } }
        // こけの光る上面
        ctx.fillStyle = p.rest ? '#d4ff8a' : '#a6f05a'; rr(ctx, -w / 2, -h / 2, w, 6, 3); ctx.fill();
        ctx.fillStyle = '#e8ffb8'; rr(ctx, -w / 2 + 4, -h / 2, w - 8, 2, 1); ctx.fill();
        ctx.fillStyle = '#7fd43a';
        for (x = -w / 2 + 10; x < w / 2 - 6; x += 20) { circ(ctx, x, -h / 2 + 7, 2.5); ctx.fill(); }
        return true;
      }
      return false;
    },

    props: [
      { name: 'おばけ', shape: 'circle', r: 24, density: 0.0012, friction: 0.5, restitution: 0.25,
        draw: function (ctx, o) {
          ctx.fillStyle = '#f4f0ff'; circ(ctx, 0, 0, o.r); ctx.fill(); outline(ctx, '#b9a6ff');
          eyes(ctx, 0, -3, 7, 3.2); smile(ctx, 0, 4, 5); cheeks(ctx, 0, 6, 12, 3.5);
        } },
      { name: 'かぼちゃ', shape: 'circle', r: 26, density: 0.0018, friction: 0.7, restitution: 0.15,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ff8a1f'; circ(ctx, 0, 0, o.r); ctx.fill();
          ctx.strokeStyle = '#d95f00'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-9, 0, 7, o.r - 2, 0, 0, 6.28); ctx.stroke(); ctx.beginPath(); ctx.ellipse(9, 0, 7, o.r - 2, 0, 0, 6.28); ctx.stroke();
          ctx.fillStyle = '#4a8a2a'; ctx.fillRect(-2, -o.r - 1, 5, 7);
          ctx.fillStyle = '#2a1a4a'; poly(ctx, [{ x: -10, y: -6 }, { x: -4, y: -6 }, { x: -7, y: -12 }]); ctx.fill(); poly(ctx, [{ x: 4, y: -6 }, { x: 10, y: -6 }, { x: 7, y: -12 }]); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(-5, 10); ctx.lineTo(0, 5); ctx.lineTo(5, 10); ctx.lineTo(10, 4); ctx.lineTo(10, 8); ctx.lineTo(0, 15); ctx.lineTo(-10, 8); ctx.fill();
        } },
      { name: 'ろうそく', shape: 'box', w: 20, h: 44, chamfer: 4, density: 0.0014, friction: 0.6, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#fff3dc'; rr(ctx, -10, -14, 20, 36, 4); ctx.fill(); outline(ctx, '#d9c3a0', 2);
          ctx.fillStyle = '#ffd7a0'; ctx.fillRect(-6, -10, 3, 20);
          eyes(ctx, 0, -2, 4, 2); smile(ctx, 0, 4, 3);
          ctx.fillStyle = '#2a1a4a'; ctx.fillRect(-1, -19, 2, 5);
          ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.ellipse(0, -25, 5, 8, 0, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#fff59a'; ctx.beginPath(); ctx.ellipse(0, -23, 2.5, 4.5, 0, 0, 6.28); ctx.fill();
        } },
      { name: 'ポーション', shape: 'box', w: 30, h: 38, chamfer: 8, density: 0.0014, friction: 0.5, restitution: 0.2,
        draw: function (ctx, o) {
          ctx.fillStyle = '#b36bff'; rr(ctx, -15, -6, 30, 25, 10); ctx.fill();
          ctx.fillStyle = '#e8d2ff'; ctx.fillRect(-6, -19, 12, 14);
          ctx.fillStyle = '#c28a4a'; ctx.fillRect(-7, -19, 14, 5);
          ctx.fillStyle = 'rgba(255,255,255,.5)'; rr(ctx, -11, -2, 5, 12, 2); ctx.fill();
          ctx.fillStyle = '#b9ff6a'; circ(ctx, 6, -1, 2); ctx.fill(); circ(ctx, 3, 5, 1.5); ctx.fill();
          eyes(ctx, 0, 6, 5, 2); smile(ctx, 0, 9, 3);
        } },
      { name: 'こうもり', shape: 'circle', r: 22, density: 0.0011, friction: 0.4, restitution: 0.55,
        draw: function (ctx, o) {
          ctx.fillStyle = '#5b2f9a';
          poly(ctx, [{ x: -6, y: -2 }, { x: -20, y: -10 }, { x: -17, y: 0 }, { x: -12, y: 4 }, { x: -6, y: 6 }]); ctx.fill();
          poly(ctx, [{ x: 6, y: -2 }, { x: 20, y: -10 }, { x: 17, y: 0 }, { x: 12, y: 4 }, { x: 6, y: 6 }]); ctx.fill();
          ctx.fillStyle = '#7b4fc4'; circ(ctx, 0, 0, 14); ctx.fill(); outline(ctx, '#2a1a4a', 2);
          poly(ctx, [{ x: -10, y: -8 }, { x: -6, y: -17 }, { x: -2, y: -11 }]); ctx.fill(); poly(ctx, [{ x: 10, y: -8 }, { x: 6, y: -17 }, { x: 2, y: -11 }]); ctx.fill();
          eyes(ctx, 0, -2, 5, 2.8, '#ffe14a'); ctx.fillStyle = '#fff'; ctx.fillRect(-4, 5, 2, 3); ctx.fillRect(2, 5, 2, 3);
        } },
      { name: 'まほうの本', shape: 'box', w: 56, h: 18, chamfer: 3, density: 0.0016, friction: 0.8, restitution: 0.05,
        draw: function (ctx, o) {
          ctx.fillStyle = '#b02a6e'; rr(ctx, -28, -9, 56, 18, 3); ctx.fill(); outline(ctx, '#5a0f38', 2);
          ctx.fillStyle = '#fff1d6'; ctx.fillRect(-24, -6, 46, 3); ctx.fillRect(-24, 3, 46, 3);
          ctx.fillStyle = '#ffd24a'; circ(ctx, 8, 0, 4); ctx.fill(); ctx.fillStyle = '#b02a6e'; circ(ctx, 8, 0, 1.6); ctx.fill();
          ctx.fillStyle = '#ff6fb0'; ctx.fillRect(-28, -9, 5, 18);
        } },
      { name: 'まじょのぼうし', shape: 'poly', verts: [{ x: 0, y: -32 }, { x: 14, y: 4 }, { x: 34, y: 12 }, { x: 34, y: 20 }, { x: -34, y: 20 }, { x: -34, y: 12 }, { x: -14, y: 4 }], density: 0.0013, friction: 0.7, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#3a2a7a'; poly(ctx, o.verts); ctx.fill(); outline(ctx, '#1c1245', 2);
          ctx.fillStyle = '#ffb02e'; ctx.fillRect(-14, 2, 28, 5);
          ctx.fillStyle = '#ffe27a'; circ(ctx, 0, 4.5, 2.5); ctx.fill();
          eyes(ctx, 0, 13, 7, 2, '#fff');
        } },
      { name: 'おおきなきのこ', shape: 'box', w: 58, h: 40, chamfer: 14, density: 0.0034, friction: 0.7, restitution: 0.05,
        draw: function (ctx, o) {
          ctx.fillStyle = '#f2ecd8'; rr(ctx, -12, 0, 24, 20, 6); ctx.fill();
          ctx.fillStyle = '#c2358a'; rr(ctx, -29, -20, 58, 28, 14); ctx.fill(); outline(ctx, '#7a1a58', 2);
          ctx.fillStyle = '#b9ff6a'; circ(ctx, -14, -10, 4); ctx.fill(); circ(ctx, 6, -14, 3.5); ctx.fill(); circ(ctx, 18, -5, 3); ctx.fill();
          eyes(ctx, 0, 8, 5, 2); smile(ctx, 0, 12, 3);
        } }
    ],

    statics: [
      { name: 'おおきなかぼちゃ', shape: 'circle', r: 64, friction: 0.9,
        draw: function (ctx, o) {
          var r = o.r;
          ctx.fillStyle = '#ff8a1f'; circ(ctx, 0, 0, r); ctx.fill(); outline(ctx, '#c85200', 3);
          ctx.strokeStyle = '#d95f00'; ctx.lineWidth = 3;
          [-30, 0, 30].forEach(function (dx) { ctx.beginPath(); ctx.ellipse(dx, 0, 12, r - 4, 0, 0, 6.28); ctx.stroke(); });
          ctx.fillStyle = '#ffb25a'; ctx.beginPath(); ctx.ellipse(-26, -34, 12, 6, -0.6, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#ffe27a'; poly(ctx, [{ x: -28, y: -12 }, { x: -10, y: -12 }, { x: -19, y: -30 }]); ctx.fill(); poly(ctx, [{ x: 10, y: -12 }, { x: 28, y: -12 }, { x: 19, y: -30 }]); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-32, 8); ctx.lineTo(-18, 24); ctx.lineTo(-6, 10); ctx.lineTo(6, 10); ctx.lineTo(18, 24); ctx.lineTo(32, 8); ctx.lineTo(30, 30); ctx.lineTo(0, 44); ctx.lineTo(-30, 30); ctx.fill();
        } },
      { name: 'まほうのかま', shape: 'poly', verts: [{ x: -70, y: -30 }, { x: 70, y: -30 }, { x: 58, y: 36 }, { x: -58, y: 36 }], angle: 0, friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#2f2b4a'; poly(ctx, o.verts); ctx.fill(); outline(ctx, '#15112a', 3);
          ctx.fillStyle = '#4a4670'; rr(ctx, -70, -30, 140, 10, 5); ctx.fill();
          ctx.fillStyle = '#b9ff6a'; ctx.beginPath(); ctx.ellipse(0, -30, 56, 7, 0, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#e8ffb8'; circ(ctx, -20, -33, 4); ctx.fill(); circ(ctx, 18, -32, 3); ctx.fill();
          eyes(ctx, 0, 4, 14, 5, '#b9ff6a'); smile(ctx, 0, 14, 10, '#b9ff6a');
          ctx.fillStyle = 'rgba(255,255,255,.18)'; rr(ctx, -52, -12, 8, 34, 4); ctx.fill();
        } },
      { name: 'ふるいもん', shape: 'poly', verts: [{ x: -80, y: 30 }, { x: 80, y: 30 }, { x: 72, y: -30 }, { x: -72, y: -30 }], angle: 0, friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#6a5fa0'; poly(ctx, o.verts); ctx.fill(); outline(ctx, '#2e2660', 3);
          ctx.fillStyle = '#a6f05a'; rr(ctx, -72, -30, 144, 7, 3.5); ctx.fill();
          ctx.fillStyle = '#1d1640'; rr(ctx, -34, -8, 68, 38, 30); ctx.fill();
          ctx.fillStyle = '#7fd43a'; for (var x = -60; x < 70; x += 30) { circ(ctx, x, -20, 3); ctx.fill(); }
          ctx.fillStyle = '#ffe27a'; circ(ctx, -50, 8, 5); ctx.fill(); circ(ctx, 50, 8, 5); ctx.fill();
        } }
    ]
  });
})();
