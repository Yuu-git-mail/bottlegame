// 区間 5: なつのうみ（480-600m）
(function () {
  var T = 6.2832;
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function outline(ctx, c, lw) { ctx.lineWidth = lw || 2.5; ctx.strokeStyle = c; ctx.stroke(); }
  function circ(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, T); ctx.fill(); }
  function face(ctx, y, s) {
    circ(ctx, -s * 0.9, y, s * 0.35, '#3a2a2a'); circ(ctx, s * 0.9, y, s * 0.35, '#3a2a2a');
    circ(ctx, -s * 0.8, y - s * 0.12, s * 0.12, '#fff'); circ(ctx, s * 1.0, y - s * 0.12, s * 0.12, '#fff');
    ctx.strokeStyle = '#3a2a2a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, y + s * 0.5, s * 0.45, 0.2, 2.9); ctx.stroke();
    ctx.fillStyle = 'rgba(255,110,130,.55)';
    ctx.beginPath(); ctx.arc(-s * 1.7, y + s * 0.6, s * 0.4, 0, T); ctx.arc(s * 1.7, y + s * 0.6, s * 0.4, 0, T); ctx.fill();
  }
  function polyPath(ctx, vs) { ctx.beginPath(); vs.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath(); }
  function star5(r0, r1) { var a = []; for (var i = 0; i < 10; i++) { var r = i % 2 ? r1 : r0, t = -1.5708 + i * 0.6283; a.push({ x: Math.cos(t) * r, y: Math.sin(t) * r }); } return a; }
  // 星形は凹むので当たりは五角形（外側の頂点）、絵は星
  function pent(r) { var a = []; for (var i = 0; i < 5; i++) { var t = -1.5708 + i * 1.2566; a.push({ x: Math.cos(t) * r, y: Math.sin(t) * r }); } return a; }
  function wrap(a, n) { return ((a % n) + n) % n; }

  CLIMB.zone({
    key: 'beach',
    name: 'なつのうみ',
    sky: ['#4fd6ee', '#fff3b8'],
    ground: { fill: '#f6d58a', top: '#ffeebb', line: '#d9a850' },
    mix: { normal: 5, oneway: 2, bounce: 2, moving: 2, crumble: 1, seesaw: 1, ice: 0 },
    dropEvery: [3, 6],

    decor: function (ctx, v) {
      var w = v.w, h = v.h, i, x, y;
      // たいよう
      var sx = w * 0.78 - v.x * 0.02, sy = 70 - v.y * 0.03 * 0 ;
      ctx.fillStyle = 'rgba(255,240,150,.4)'; ctx.beginPath(); ctx.arc(sx, sy, 52, 0, T); ctx.fill();
      circ(ctx, sx, sy, 34, '#ffe45e');
      ctx.strokeStyle = '#ffe45e'; ctx.lineWidth = 4;
      for (i = 0; i < 10; i++) { var a = i * 0.628 + v.t * 0.2; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 42, sy + Math.sin(a) * 42); ctx.lineTo(sx + Math.cos(a) * 54, sy + Math.sin(a) * 54); ctx.stroke(); }
      // 雲
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      for (i = 0; i < 4; i++) {
        x = wrap(i * 190 - v.x * 0.08 + v.t * 4, w + 200) - 100; y = wrap(i * 131 - v.y * 0.05, h + 80) - 40;
        ctx.beginPath(); ctx.arc(x, y, 16, 0, T); ctx.arc(x + 18, y - 7, 20, 0, T); ctx.arc(x + 38, y, 15, 0, T); ctx.fill();
      }
      // 水平線のうみ
      var hy = h * 0.62 + wrap(-v.y * 0.04, 40) * 0;
      ctx.fillStyle = 'rgba(30,150,200,.45)'; ctx.fillRect(0, hy, w, h - hy);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(0, hy, w, 2);
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
      for (i = 0; i < 6; i++) {
        x = wrap(i * 90 - v.x * 0.12 + v.t * 8, w + 80) - 40; y = hy + 12 + (i % 3) * 22;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - 6, x + 16, y); ctx.quadraticCurveTo(x + 24, y + 6, x + 32, y); ctx.stroke();
      }
      // ヨット
      for (i = 0; i < 2; i++) {
        x = wrap(i * 260 + v.t * 6 - v.x * 0.1, w + 120) - 60; y = hy + 6 + i * 24;
        ctx.fillStyle = '#ff7f6e'; ctx.beginPath(); ctx.moveTo(x - 10, y - 4); ctx.lineTo(x + 12, y - 4); ctx.lineTo(x + 7, y + 4); ctx.lineTo(x - 7, y + 4); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, y - 24); ctx.lineTo(x + 12, y - 6); ctx.fill();
      }
      // かもめ
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
      for (i = 0; i < 3; i++) {
        x = wrap(i * 170 + v.t * 14 - v.x * 0.2, w + 100) - 50; y = h * 0.3 + i * 38 + Math.sin(v.t * 1.5 + i) * 8;
        var f = Math.sin(v.t * 6 + i) * 3;
        ctx.beginPath(); ctx.moveTo(x - 9, y + f); ctx.quadraticCurveTo(x - 4, y - 5, x, y); ctx.quadraticCurveTo(x + 4, y - 5, x + 9, y + f); ctx.stroke();
      }
    },

    drawPlatform: function (ctx, p) {
      var w = p.w, h = p.h, x;
      if (p.kind === 'normal') {
        if (p.seed > 0.5 && !p.rest) { // サーフボード
          ctx.fillStyle = p.seed > 0.75 ? '#ff7f6e' : '#35c6e0'; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
          outline(ctx, '#fff', 2);
          ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2 + 12, -1, w - 24, 3);
          ctx.fillStyle = '#ffe45e'; ctx.fillRect(-w / 2 + 12, -h / 2 + 3, w - 24, 2);
        } else { // すな板
          ctx.fillStyle = '#c99a58'; rr(ctx, -w / 2, -h / 2 + 3, w, h - 3, 5); ctx.fill();
          ctx.fillStyle = '#f7dc96'; rr(ctx, -w / 2, -h / 2, w, 9, 4); ctx.fill();
          ctx.fillStyle = '#e3bd6c'; for (x = -w / 2 + 10; x < w / 2 - 6; x += 16) { ctx.beginPath(); ctx.arc(x, -h / 2 + 4, 1.4, 0, T); ctx.fill(); }
          ctx.fillStyle = '#a97c3e'; ctx.fillRect(-w / 2 + 6, 6, w - 12, 1.5);
        }
        return true;
      }
      if (p.kind === 'moving') { // うきわ・フロート
        ctx.fillStyle = '#ff7f6e'; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
        ctx.fillStyle = '#fff';
        for (x = -w / 2 + 14; x < w / 2 - 14; x += 44) rr(ctx, x, -h / 2, 20, h, 4), ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.7)'; rr(ctx, -w / 2 + 8, -h / 2 + 2, w - 16, 3, 2); ctx.fill();
        return true;
      }
      if (p.kind === 'crumble') { // すなのお城ブロック
        ctx.fillStyle = '#e8c274'; rr(ctx, -w / 2, -h / 2, w, h, 4); ctx.fill();
        ctx.fillStyle = '#f7dc96'; rr(ctx, -w / 2, -h / 2, w, 6, 3); ctx.fill();
        ctx.fillStyle = '#c99a58'; for (x = -w / 2 + 8; x < w / 2 - 8; x += 20) ctx.fillRect(x, -h / 2 + 8, 10, 2);
        ctx.strokeStyle = '#9a6e30'; ctx.lineWidth = 1.5;
        var k = 3 + p.crumble * 6; ctx.beginPath(); ctx.moveTo(-6, -h / 2 + 2); ctx.lineTo(-2, 0); ctx.lineTo(-8, h / 2 - 2);
        if (p.crumble > 0.2) { ctx.moveTo(10, -h / 2 + 2); ctx.lineTo(6 + k * 0.3, 2); ctx.lineTo(12, h / 2 - 2); }
        ctx.stroke();
        return true;
      }
      return false;
    },

    props: [
      { name: 'ビーチボール', shape: 'circle', r: 24, density: 0.0006, friction: 0.3, restitution: 0.6,
        draw: function (ctx, o) {
          var cs = ['#ff5d73', '#fff', '#ffd93d', '#fff', '#35c6e0', '#fff'];
          for (var i = 0; i < 6; i++) { ctx.fillStyle = cs[i]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, o.r, i * 1.047, (i + 1) * 1.047); ctx.fill(); }
          ctx.beginPath(); ctx.arc(0, 0, o.r, 0, T); outline(ctx, '#e0486a', 2);
          circ(ctx, 0, 0, 4, '#fff'); circ(ctx, -o.r * 0.45, -o.r * 0.5, 3, 'rgba(255,255,255,.9)');
        } },
      { name: 'スイカ', shape: 'poly', verts: [{ x: -28, y: -14 }, { x: 28, y: -14 }, { x: 18, y: 14 }, { x: -18, y: 14 }], density: 0.0016, friction: 0.7, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#3fae4f'; ctx.beginPath(); ctx.moveTo(-28, -14); ctx.lineTo(28, -14); ctx.quadraticCurveTo(26, 20, 0, 16); ctx.quadraticCurveTo(-26, 20, -28, -14); ctx.fill();
          ctx.fillStyle = '#eaf7d0'; ctx.beginPath(); ctx.moveTo(-25, -14); ctx.lineTo(25, -14); ctx.quadraticCurveTo(23, 13, 0, 11); ctx.quadraticCurveTo(-23, 13, -25, -14); ctx.fill();
          ctx.fillStyle = '#ff5d73'; ctx.beginPath(); ctx.moveTo(-22, -14); ctx.lineTo(22, -14); ctx.quadraticCurveTo(20, 9, 0, 8); ctx.quadraticCurveTo(-20, 9, -22, -14); ctx.fill();
          ctx.fillStyle = '#2b2b2b'; [-12, -3, 6, 14].forEach(function (x, i) { ctx.beginPath(); ctx.ellipse(x, -6 + (i % 2) * 5, 1.6, 2.6, 0, 0, T); ctx.fill(); });
        } },
      { name: 'バケツ', shape: 'poly', verts: [{ x: -20, y: -20 }, { x: 20, y: -20 }, { x: 14, y: 20 }, { x: -14, y: 20 }], density: 0.0012, friction: 0.5, restitution: 0.2,
        draw: function (ctx, o) {
          ctx.strokeStyle = '#8a8a8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -20, 14, 3.14, 6.28); ctx.stroke();
          ctx.fillStyle = '#ffd93d'; polyPath(ctx, o.verts); ctx.fill(); outline(ctx, '#e0a020', 2);
          ctx.fillStyle = '#ff7f6e'; ctx.beginPath(); ctx.moveTo(-18, -20); ctx.lineTo(18, -20); ctx.lineTo(17, -13); ctx.lineTo(-17, -13); ctx.fill();
          face(ctx, 3, 3);
        } },
      { name: 'ヒトデ', shape: 'poly', verts: pent(24), density: 0.0013, friction: 0.7, restitution: 0.1,
        draw: function (ctx, o) {
          polyPath(ctx, star5(26, 11)); ctx.fillStyle = '#ff9a6e'; ctx.fill(); ctx.lineJoin = 'round'; outline(ctx, '#e8603c', 3);
          ctx.fillStyle = '#ffd0b0'; [[0, -14], [10, -5], [-10, -5], [6, 8], [-6, 8]].forEach(function (d) { circ(ctx, d[0], d[1], 1.4, '#ffd0b0'); });
          face(ctx, 1, 2.6);
        } },
      { name: 'カニ', shape: 'box', w: 46, h: 28, chamfer: 12, density: 0.0014, friction: 0.5, restitution: 0.15,
        draw: function (ctx, o) {
          ctx.strokeStyle = '#e8503a'; ctx.lineWidth = 3;
          for (var s = -1; s <= 1; s += 2) { for (var j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(s * 14, 4 + j * 3); ctx.lineTo(s * 22, 8 + j * 3); ctx.stroke(); } }
          circ(ctx, -17, -9, 6, '#ff6b52'); circ(ctx, 17, -9, 6, '#ff6b52');
          ctx.fillStyle = '#ff6b52'; rr(ctx, -20, -8, 40, 22, 11); ctx.fill(); outline(ctx, '#e8503a', 2);
          circ(ctx, -5, -10, 4, '#fff'); circ(ctx, 5, -10, 4, '#fff'); circ(ctx, -5, -10, 2, '#222'); circ(ctx, 5, -10, 2, '#222');
          ctx.strokeStyle = '#7a2a20'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 2, 5, 0.3, 2.8); ctx.stroke();
        } },
      { name: 'かいがら', shape: 'poly', verts: [{ x: -22, y: 14 }, { x: 22, y: 14 }, { x: 24, y: -2 }, { x: 12, y: -16 }, { x: -12, y: -16 }, { x: -24, y: -2 }], density: 0.0015, friction: 0.6, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffd6e0'; ctx.beginPath(); ctx.moveTo(-22, 14); ctx.lineTo(-24, -2); ctx.quadraticCurveTo(-20, -18, 0, -17); ctx.quadraticCurveTo(20, -18, 24, -2); ctx.lineTo(22, 14); ctx.closePath(); ctx.fill();
          outline(ctx, '#f08aa5', 2.5);
          ctx.strokeStyle = '#f5a3ba'; ctx.lineWidth = 2;
          for (var i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 3, 13); ctx.lineTo(i * 9, -14); ctx.stroke(); }
        } },
      { name: 'アイス', shape: 'poly', verts: [{ x: -16, y: -26 }, { x: 16, y: -26 }, { x: 18, y: -8 }, { x: 3, y: 28 }, { x: -3, y: 28 }, { x: -18, y: -8 }], density: 0.0012, friction: 0.5, restitution: 0.15,
        draw: function (ctx, o) {
          ctx.fillStyle = '#e8b36a'; ctx.beginPath(); ctx.moveTo(-15, -4); ctx.lineTo(15, -4); ctx.lineTo(0, 28); ctx.fill();
          ctx.strokeStyle = '#c4883c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(6, 18); ctx.moveTo(8, 0); ctx.lineTo(-6, 18); ctx.stroke();
          circ(ctx, 0, -8, 17, '#7ee8fa'); circ(ctx, 0, -20, 12, '#ffb3d6');
          circ(ctx, 0, -32, 3, '#ff4d6d');
          face(ctx, -8, 2.6);
        } },
      { name: 'ココナッツ', shape: 'circle', r: 30, density: 0.0028, friction: 0.5, restitution: 0.1,
        draw: function (ctx, o) {
          circ(ctx, 0, 0, o.r, '#8a5a35'); outline(ctx, '#5e3a1f', 3);
          ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(-10, -12, 9, 5, -0.6, 0, T); ctx.fill();
          circ(ctx, -9, -4, 3.4, '#3a2418'); circ(ctx, 9, -4, 3.4, '#3a2418'); circ(ctx, 0, 6, 3.4, '#3a2418');
        } }
    ],

    statics: [
      { name: 'すなのおしろ', shape: 'poly', verts: [{ x: -70, y: 50 }, { x: 70, y: 50 }, { x: 70, y: -10 }, { x: 30, y: -10 }, { x: 30, y: -50 }, { x: -30, y: -50 }, { x: -30, y: -10 }, { x: -70, y: -10 }], angle: 0, friction: 0.9,
        draw: function (ctx, o) { /* 上の形は凸包（台形）になる */
          ctx.fillStyle = '#f0cd82'; polyPath(ctx, [{ x: -70, y: 50 }, { x: 70, y: 50 }, { x: 70, y: -10 }, { x: 30, y: -50 }, { x: -30, y: -50 }, { x: -70, y: -10 }]); ctx.fill();
          ctx.lineJoin = 'round'; outline(ctx, '#c99a58', 3);
          ctx.fillStyle = '#e3b768'; ctx.fillRect(-60, 6, 120, 3); 
          ctx.fillStyle = '#7a4a22'; ctx.beginPath(); ctx.moveTo(-12, 50); ctx.lineTo(-12, 28); ctx.quadraticCurveTo(0, 14, 12, 28); ctx.lineTo(12, 50); ctx.fill();
          ctx.fillStyle = '#c99a58'; for (var x = -26; x <= 18; x += 18) ctx.fillRect(x, -50, 8, 3);
          ctx.fillStyle = '#ff7f6e'; ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(0, -66); ctx.lineTo(14, -60); ctx.lineTo(0, -56); ctx.fill();
          ctx.fillStyle = '#7a4a22'; ctx.fillRect(-1, -66, 2, 16);
          face(ctx, -22, 4);
        } },
      { name: 'ヤシの島', shape: 'poly', verts: [{ x: -70, y: -12 }, { x: 70, y: -12 }, { x: 50, y: 22 }, { x: 0, y: 40 }, { x: -50, y: 22 }], friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#d9a860'; polyPath(ctx, o.verts); ctx.fill(); outline(ctx, '#b9873c', 2.5);
          ctx.fillStyle = '#f7dc96'; rr(ctx, -70, -14, 140, 10, 5); ctx.fill();
          // 幹とはっぱ（当たりの上に少しはみ出さない範囲：葉は左右に垂らす）
          ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-6, -12); ctx.quadraticCurveTo(-14, -28, -8, -42); ctx.stroke();
          ctx.fillStyle = '#35b66a';
          [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.moveTo(-8, -42); ctx.quadraticCurveTo(-8 + s * 22, -56, -8 + s * 36, -34); ctx.quadraticCurveTo(-8 + s * 18, -44, -8, -42); ctx.fill(); });
          circ(ctx, -12, -38, 4, '#8a5a35'); circ(ctx, -4, -38, 4, '#8a5a35');
          face(ctx, 14, 4);
        } },
      { name: 'おおきな貝', shape: 'poly', verts: [{ x: -62, y: 36 }, { x: 62, y: 36 }, { x: 56, y: -10 }, { x: 30, y: -38 }, { x: -30, y: -38 }, { x: -56, y: -10 }], friction: 0.8,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffd0dc'; ctx.beginPath(); ctx.moveTo(-62, 36); ctx.lineTo(-56, -10); ctx.quadraticCurveTo(-46, -40, 0, -39); ctx.quadraticCurveTo(46, -40, 56, -10); ctx.lineTo(62, 36); ctx.closePath(); ctx.fill();
          ctx.lineJoin = 'round'; outline(ctx, '#f08aa5', 3);
          ctx.strokeStyle = '#f5a3ba'; ctx.lineWidth = 3;
          for (var i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 5, 34); ctx.lineTo(i * 15, -34); ctx.stroke(); }
          circ(ctx, 0, 20, 7, '#fff');
        } }
    ]
  });
})();
