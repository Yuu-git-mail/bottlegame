// 区間 4: ねこのやねまち（ゆうやけの屋根の町）
(function () {
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill(); }
  function wrap(a, n) { return ((a % n) + n) % n; }
  function face(ctx, y, s) { // ねむい顔
    ctx.strokeStyle = '#6b3a2a'; ctx.lineWidth = 1.8; ctx.beginPath();
    ctx.arc(-6 * s, y, 3 * s, 0.2, 2.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(6 * s, y, 3 * s, 0.2, 2.9); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,120,.45)'; circ(ctx, -11 * s, y + 5 * s, 3 * s); circ(ctx, 11 * s, y + 5 * s, 3 * s);
  }
  function poly(ctx, v) { ctx.beginPath(); v.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath(); }

  CLIMB.zone({
    key: 'town',
    name: 'ねこのやねまち',
    sky: ['#b79ae0', '#ffb98a'],
    ground: { fill: '#d9703f', top: '#ffd6a8', line: '#8f3f22' },
    mix: { normal: 5, oneway: 2, bounce: 1, moving: 2, crumble: 2, seesaw: 1, spinner: 1 },
    dropEvery: [3, 6],

    decor: function (ctx, v) {
      var i, x, w;
      // 夕日
      ctx.fillStyle = 'rgba(255,230,160,.8)'; circ(ctx, v.w * 0.72, v.h * 0.62 - v.y * 0.02, 46);
      // ほそ長い雲
      ctx.fillStyle = 'rgba(255,220,230,.5)';
      for (i = 0; i < 4; i++) {
        x = wrap(i * 190 - v.x * 0.05 + v.t * 4, v.w + 240) - 120;
        rr(ctx, x, 60 + i * 70 + wrap(-v.y * 0.03, 40), 110, 14, 7); ctx.fill();
      }
      // 遠い家のシルエット 2 層
      for (var L = 0; L < 2; L++) {
        var k = L ? 0.35 : 0.18, n = L ? 7 : 6, sp = L ? 120 : 150;
        var tot = n * sp;
        ctx.fillStyle = L ? '#7b4f8a' : '#a583bd';
        var by = v.h - (L ? 30 : 90) + wrap(-v.y * 0.05, 30);
        for (i = 0; i < n; i++) {
          x = wrap(i * sp - v.x * k, tot + sp) - sp;
          w = sp - 14;
          var hh = 70 + ((i * 53 + L * 31) % 60);
          ctx.fillRect(x, by - hh, w, hh + 200);
          ctx.beginPath(); ctx.moveTo(x - 6, by - hh); ctx.lineTo(x + w / 2, by - hh - 30); ctx.lineTo(x + w + 6, by - hh); ctx.fill();
          if (L) { // あかりの窓
            ctx.fillStyle = '#ffd36e';
            ctx.fillRect(x + 14, by - hh + 16, 14, 18);
            if ((i + 1) % 3) ctx.fillRect(x + w - 28, by - hh + 44, 14, 18);
            ctx.fillStyle = '#7b4f8a';
          }
        }
      }
      // せんたく物のロープ
      var lx = wrap(-v.x * 0.5, 300);
      ctx.strokeStyle = 'rgba(90,50,70,.6)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-10, 150); ctx.lineTo(v.w + 10, 190); ctx.stroke();
      var cols = ['#fff', '#7ee0d8', '#ffe27a', '#ff9ec7'];
      for (i = 0; i < 5; i++) {
        var px = wrap(i * 100 - lx + 40, v.w + 100) - 20, py = 150 + (px / v.w) * 40;
        ctx.fillStyle = cols[i % 4]; ctx.fillRect(px, py, 16, 20 + (i % 2) * 6);
      }
    },

    drawPlatform: function (ctx, p) {
      var w = p.w, h = p.h, x;
      if (p.kind === 'normal' || p.kind === 'crumble') {
        var cr = p.kind === 'crumble';
        ctx.fillStyle = cr ? '#b0623c' : '#d9703f'; rr(ctx, -w / 2, -h / 2, w, h, 5); ctx.fill();
        ctx.fillStyle = cr ? '#c98558' : '#ee8a52'; // 瓦のうろこ
        for (x = -w / 2 + 6; x < w / 2 - 4; x += 14) { ctx.beginPath(); ctx.arc(x, -h / 2 + 4, 7, 0, 3.14); ctx.fill(); }
        ctx.fillStyle = p.rest ? '#ffe3b8' : '#ffd0a0'; rr(ctx, -w / 2, -h / 2, w, 4, 2); ctx.fill();
        ctx.strokeStyle = '#8f3f22'; ctx.lineWidth = 1.5;
        for (x = -w / 2 + 13; x < w / 2 - 4; x += 14) { ctx.beginPath(); ctx.moveTo(x, -h / 2 + 5); ctx.lineTo(x, h / 2 - 2); ctx.stroke(); }
        if (cr) { ctx.strokeStyle = '#4a2418'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, -h / 2 + 2); ctx.lineTo(-2, 1); ctx.lineTo(-10, h / 2 - 1); ctx.moveTo(14, -h / 2 + 2); ctx.lineTo(8, 3); ctx.stroke(); }
        return true;
      }
      if (p.kind === 'moving') { // しましまのひさし
        ctx.fillStyle = '#fff4e0'; rr(ctx, -w / 2, -h / 2, w, h, 6); ctx.fill();
        ctx.fillStyle = '#2fb5a8';
        for (x = -w / 2; x < w / 2; x += 24) ctx.fillRect(x, -h / 2, Math.min(12, w / 2 - x), h);
        ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(-w / 2 + 3, -h / 2, w - 6, 3);
        return true;
      }
      return false;
    },

    props: [
      { name: 'ねむりねこ', shape: 'circle', r: 24, density: 0.0016, friction: 0.7, restitution: 0.15,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffb066'; circ(ctx, 0, 0, o.r);
          ctx.beginPath(); ctx.moveTo(-20, -10); ctx.lineTo(-17, -24); ctx.lineTo(-6, -20); ctx.fill();
          ctx.beginPath(); ctx.moveTo(20, -10); ctx.lineTo(17, -24); ctx.lineTo(6, -20); ctx.fill();
          ctx.fillStyle = '#ffd9a8'; circ(ctx, 0, 8, 11);
          ctx.fillStyle = '#e8873a'; ctx.fillRect(-3, -22, 2, 7); ctx.fillRect(2, -21, 2, 6);
          face(ctx, -2, 1);
          ctx.fillStyle = '#ff7a8a'; circ(ctx, 0, 4, 2);
        } },
      { name: 'けいとだま', shape: 'circle', r: 17, density: 0.0012, friction: 0.5, restitution: 0.35,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ff6f91'; circ(ctx, 0, 0, o.r);
          ctx.strokeStyle = '#ffc2d1'; ctx.lineWidth = 2;
          for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 6 + i * 4, i, i + 2.4); ctx.stroke(); }
          ctx.fillStyle = 'rgba(255,255,255,.7)'; circ(ctx, -6, -7, 3);
        } },
      { name: 'おさかな', shape: 'box', w: 50, h: 22, chamfer: 9, density: 0.0012, friction: 0.5, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#6ec6f5'; rr(ctx, -25, -11, 36, 22, 10); ctx.fill();
          ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(25, -11); ctx.lineTo(25, 11); ctx.fill();
          ctx.fillStyle = '#d7f1ff'; rr(ctx, -20, 1, 26, 7, 3); ctx.fill();
          ctx.fillStyle = '#333'; circ(ctx, -15, -3, 2.5); ctx.fillStyle = '#fff'; circ(ctx, -14.3, -3.7, 0.9);
        } },
      { name: 'はなばこ', shape: 'box', w: 62, h: 34, chamfer: 4, density: 0.0018, friction: 0.8, restitution: 0.05,
        draw: function (ctx, o) {
          ctx.fillStyle = '#4caf50'; circ(ctx, -18, -14, 6); circ(ctx, 0, -17, 7); circ(ctx, 18, -14, 6);
          ctx.fillStyle = '#ff6f91'; circ(ctx, -18, -17, 5); ctx.fillStyle = '#ffe27a'; circ(ctx, 0, -20, 5); ctx.fillStyle = '#fff'; circ(ctx, 18, -17, 5);
          ctx.fillStyle = '#b5643c'; rr(ctx, -31, -8, 62, 25, 4); ctx.fill();
          ctx.fillStyle = '#8f3f22'; ctx.fillRect(-31, -3, 62, 3);
          ctx.fillStyle = '#ffd0a0'; ctx.fillRect(-28, -8, 56, 2);
        } },
      { name: 'だんぼーる', shape: 'box', w: 56, h: 46, chamfer: 3, density: 0.0014, friction: 0.9, restitution: 0.02,
        draw: function (ctx, o) {
          ctx.fillStyle = '#d9a566'; rr(ctx, -28, -23, 56, 46, 3); ctx.fill();
          ctx.fillStyle = '#c28d4e'; ctx.fillRect(-28, -23, 56, 8);
          ctx.fillStyle = '#e8c48c'; ctx.fillRect(-6, -23, 12, 8);
          ctx.fillStyle = '#6b3a2a'; ctx.beginPath(); ctx.arc(-9, 4, 2.5, 0, 6.28); ctx.arc(9, 4, 2.5, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#ff7a8a'; circ(ctx, 0, 9, 2);
        } },
      { name: 'ポスト', shape: 'box', w: 34, h: 48, chamfer: 10, density: 0.0022, friction: 0.7, restitution: 0.05,
        draw: function (ctx, o) {
          ctx.fillStyle = '#e8453c'; rr(ctx, -17, -24, 34, 48, 10); ctx.fill();
          ctx.fillStyle = '#4a1a14'; rr(ctx, -10, -12, 20, 5, 2); ctx.fill();
          ctx.fillStyle = '#ffe27a'; ctx.fillRect(-17, 6, 34, 4);
          ctx.fillStyle = 'rgba(255,255,255,.5)'; rr(ctx, -13, -20, 5, 14, 2); ctx.fill();
        } },
      { name: 'せんたくかご', shape: 'box', w: 66, h: 36, chamfer: 6, density: 0.0010, friction: 0.7, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#fff'; circ(ctx, -14, -14, 9); ctx.fillStyle = '#9ad8ff'; circ(ctx, 6, -16, 10); ctx.fillStyle = '#ffd1e0'; circ(ctx, 22, -13, 8);
          ctx.fillStyle = '#e0b46a'; rr(ctx, -33, -12, 66, 30, 6); ctx.fill();
          ctx.strokeStyle = '#a97c3a'; ctx.lineWidth = 2;
          for (var x = -24; x <= 24; x += 12) { ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x, 16); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(-31, 3); ctx.lineTo(31, 3); ctx.stroke();
        } },
      { name: 'ミルクびん', shape: 'box', w: 20, h: 40, chamfer: 6, density: 0.0035, friction: 0.5, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#eaf6ff'; rr(ctx, -10, -20, 20, 40, 6); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.fillRect(-8, -6, 16, 24);
          ctx.fillStyle = '#ff7a8a'; ctx.fillRect(-10, -20, 20, 5);
          ctx.fillStyle = '#6b3a2a'; circ(ctx, -3, 4, 1.5); circ(ctx, 3, 4, 1.5);
        } }
    ],

    statics: [
      { name: 'えんとつ', shape: 'poly', verts: [{ x: -45, y: 60 }, { x: 45, y: 60 }, { x: 40, y: -50 }, { x: -40, y: -50 }], angle: 0, friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#b5523a'; poly(ctx, o.verts); ctx.fill();
          ctx.strokeStyle = '#7a2f20'; ctx.lineWidth = 2;
          for (var y = -30; y < 60; y += 22) { ctx.beginPath(); ctx.moveTo(-43, y); ctx.lineTo(43, y); ctx.stroke(); }
          ctx.fillStyle = '#d97a5a'; ctx.fillRect(-40, -50, 80, 8);
          ctx.fillStyle = '#4a2418'; ctx.fillRect(-28, -49, 56, 4);
          ctx.fillStyle = '#ffd0a0'; circ(ctx, 0, 20, 14); ctx.fillStyle = '#6b3a2a'; circ(ctx, -5, 18, 2); circ(ctx, 5, 18, 2);
        } },
      { name: 'とけい', shape: 'circle', r: 56, friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#c9893a'; circ(ctx, 0, 0, o.r);
          ctx.fillStyle = '#fff6e0'; circ(ctx, 0, 0, o.r - 7);
          ctx.fillStyle = '#6b3a2a';
          for (var i = 0; i < 12; i++) { var a = i * 0.5236; circ(ctx, Math.cos(a) * 40, Math.sin(a) * 40, i % 3 ? 2 : 3.5); }
          ctx.strokeStyle = '#3a2a4a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, 8); ctx.stroke();
          ctx.fillStyle = '#e8453c'; circ(ctx, 0, 0, 4);
        } },
      { name: 'みずのタンク', shape: 'poly', verts: [{ x: -50, y: 55 }, { x: 50, y: 55 }, { x: 56, y: -20 }, { x: 30, y: -50 }, { x: -30, y: -50 }, { x: -56, y: -20 }], friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#6fb7a8'; poly(ctx, o.verts); ctx.fill();
          ctx.strokeStyle = '#3d7f73'; ctx.lineWidth = 3; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-54, -4); ctx.lineTo(54, -4); ctx.moveTo(-52, 26); ctx.lineTo(52, 26); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.45)'; rr(ctx, -42, -34, 10, 24, 4); ctx.fill();
          ctx.fillStyle = '#ffb066'; circ(ctx, 0, 40, 9); // 顔つき
          ctx.fillStyle = '#6b3a2a'; circ(ctx, -3, 39, 1.5); circ(ctx, 3, 39, 1.5);
        } }
    ]
  });
})();
