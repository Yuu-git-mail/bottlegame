// 区間 8: はぐるまのとう（真ちゅう・銅・青錆の夕暮れ）
(function () {
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function outline(ctx, c, w) { ctx.lineWidth = w || 2.5; ctx.strokeStyle = c; ctx.stroke(); }
  function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); }
  function polyPath(ctx, vs) { ctx.beginPath(); vs.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath(); }
  function face(ctx, x, y, s) {
    ctx.fillStyle = '#3a2418'; circ(ctx, x - 5 * s, y, 2.2 * s); ctx.fill(); circ(ctx, x + 5 * s, y, 2.2 * s); ctx.fill();
    ctx.fillStyle = 'rgba(255,140,120,.7)'; circ(ctx, x - 8 * s, y + 4 * s, 2.2 * s); ctx.fill(); circ(ctx, x + 8 * s, y + 4 * s, 2.2 * s); ctx.fill();
    ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y + 3 * s, 3 * s, 0.2, 2.94); ctx.stroke();
  }
  // 歯車（歯は半径 r の内側におさめる）
  function gear(ctx, r, n, fill, hole) {
    var ri = r * 0.82;
    ctx.fillStyle = fill; ctx.beginPath();
    for (var i = 0; i < n * 2; i++) {
      var a = i * Math.PI / n, rad = (i % 2 === 0) ? r : ri;
      var a2 = a + Math.PI / n * 0.5;
      ctx.lineTo(Math.cos(a - Math.PI / n * 0.25) * rad, Math.sin(a - Math.PI / n * 0.25) * rad);
      ctx.lineTo(Math.cos(a2 - Math.PI / n * 0.25) * rad, Math.sin(a2 - Math.PI / n * 0.25) * rad);
    }
    ctx.closePath(); ctx.fill();
    if (hole) { ctx.fillStyle = hole; circ(ctx, 0, 0, r * 0.25); ctx.fill(); }
  }
  var HEX = [0, 1, 2, 3, 4, 5].map(function (i) { var a = i * Math.PI / 3; return { x: Math.round(Math.cos(a) * 22), y: Math.round(Math.sin(a) * 22) }; });

  CLIMB.zone({
    key: 'machine',
    name: 'はぐるまのとう',
    sky: ['#3a2440', '#b4673a'],
    ground: { fill: '#c58a35', top: '#ffd98a', line: '#7a4a18' },
    mix: { normal: 4, oneway: 1, bounce: 1, moving: 2, crumble: 2, spinner: 2, seesaw: 2 },
    dropEvery: [3, 6],

    decor: function (ctx, v) {
      var i, k;
      // 遠くの大きな歯車（シルエット）
      var gs = [[0.2, 0.3, 110, 12, 1], [0.75, 0.55, 150, 14, -1], [0.45, 0.9, 90, 10, -1], [1.0, 0.1, 80, 10, 1]];
      for (i = 0; i < gs.length; i++) {
        var g = gs[i], d = 0.12 + i * 0.03;
        var gx = g[0] * v.w - v.x * d, gy = ((g[1] * v.h - v.y * d * 0.8) % (v.h * 1.6) + v.h * 1.6) % (v.h * 1.6) - v.h * 0.3;
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(v.t * 0.12 * g[4] + i);
        gear(ctx, g[2], g[3], 'rgba(40,20,45,' + (0.28 + i * 0.04) + ')', 'rgba(120,70,60,.25)');
        ctx.restore();
      }
      // パイプ
      ctx.fillStyle = 'rgba(60,110,110,.28)';
      for (i = 0; i < 3; i++) {
        var px = ((i * 190 - v.x * 0.25) % (v.w + 120) + v.w + 120) % (v.w + 120) - 60;
        ctx.fillRect(px, 0, 14, v.h);
        ctx.fillStyle = 'rgba(200,150,70,.3)'; ctx.fillRect(px - 3, ((i * 131 - v.y * 0.2) % v.h + v.h) % v.h, 20, 8);
        ctx.fillStyle = 'rgba(60,110,110,.28)';
      }
      // 蒸気
      ctx.fillStyle = 'rgba(255,230,210,.18)';
      for (k = 0; k < 5; k++) {
        var sx = ((k * 97 - v.x * 0.2) % (v.w + 80) + v.w + 80) % (v.w + 80) - 40;
        var ph = (v.t * 0.12 + k * 0.2) % 1;
        var sy = v.h - ph * (v.h + 60);
        circ(ctx, sx + Math.sin(v.t + k) * 8, sy, 10 + ph * 18); ctx.fill();
      }
    },

    drawPlatform: function (ctx, p) {
      var w = p.w, h = p.h, x, i;
      if (p.kind === 'normal') {
        ctx.fillStyle = '#7a4a18'; rr(ctx, -w / 2, -h / 2 + 3, w, h, 5); ctx.fill();
        ctx.fillStyle = p.rest ? '#ffd98a' : '#d9a441'; rr(ctx, -w / 2, -h / 2, w, h - 2, 5); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(-w / 2 + 5, -h / 2 + 2, w - 10, 2);
        ctx.fillStyle = '#8c5a1c';
        for (x = -w / 2 + 9; x < w / 2 - 4; x += 20) { circ(ctx, x, 1, 2.6); ctx.fill(); }
        ctx.fillStyle = '#ffe9b0';
        for (x = -w / 2 + 9; x < w / 2 - 4; x += 20) { circ(ctx, x - 0.7, 0.2, 0.9); ctx.fill(); }
        return true;
      }
      if (p.kind === 'moving') {
        ctx.fillStyle = '#2f6e6a'; rr(ctx, -w / 2, -h / 2 + 3, w, h, 5); ctx.fill();
        ctx.fillStyle = '#4fb3a8'; rr(ctx, -w / 2, -h / 2, w, h - 2, 5); ctx.fill();
        ctx.fillStyle = '#ffd98a'; ctx.fillRect(-w / 2 + 4, -h / 2 + 2, w - 8, 3);
        ctx.fillStyle = '#e6b84a'; // 注意のしましま
        for (x = -w / 2 + 6; x < w / 2 - 12; x += 16) { ctx.beginPath(); ctx.moveTo(x, h / 2 - 3); ctx.lineTo(x + 6, h / 2 - 3); ctx.lineTo(x + 10, 3); ctx.lineTo(x + 4, 3); ctx.fill(); }
        return true;
      }
      if (p.kind === 'crumble') {
        ctx.fillStyle = '#6b3a22'; rr(ctx, -w / 2, -h / 2, w, h, 4); ctx.fill();
        ctx.fillStyle = '#a65f35'; rr(ctx, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 3); ctx.fill();
        ctx.fillStyle = '#3d2216';
        for (x = -w / 2 + 8; x < w / 2 - 4; x += 12) ctx.fillRect(x, -h / 2 + 4, 5, h - 8);
        ctx.fillStyle = '#c98a55'; ctx.fillRect(-w / 2 + 3, -h / 2 + 1, w - 6, 2);
        if (p.crumble > 0) { ctx.strokeStyle = '#2a140c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w * 0.2, -h / 2); ctx.lineTo(-w * 0.1, 0); ctx.lineTo(-w * 0.25, h / 2); ctx.moveTo(w * 0.25, -h / 2); ctx.lineTo(w * 0.15, 2); ctx.lineTo(w * 0.3, h / 2); ctx.stroke(); }
        return true;
      }
      if (p.kind === 'spinner') {
        ctx.fillStyle = '#7a4a18'; rr(ctx, -w / 2, -h / 2 + 2, w, h, h / 2); ctx.fill();
        ctx.fillStyle = '#e0a640'; rr(ctx, -w / 2, -h / 2, w, h - 2, h / 2 - 1); ctx.fill();
        ctx.fillStyle = '#8c5a1c'; circ(ctx, 0, 0, h * 0.42); ctx.fill();
        ctx.save(); ctx.rotate(p.t * 2);
        ctx.fillStyle = '#ffe9b0';
        for (i = 0; i < 6; i++) { ctx.rotate(1.047); ctx.fillRect(h * 0.2, -1.2, h * 0.2, 2.4); }
        ctx.restore();
        ctx.fillStyle = '#ffd98a'; circ(ctx, 0, 0, 2.5); ctx.fill();
        ctx.fillStyle = '#8c5a1c'; circ(ctx, -w / 2 + h / 2, 0, 2); ctx.fill(); circ(ctx, w / 2 - h / 2, 0, 2); ctx.fill();
        return true;
      }
      if (p.kind === 'seesaw') {
        ctx.fillStyle = '#1f5a58'; rr(ctx, -w / 2, -h / 2 + 2, w, h, 5); ctx.fill();
        ctx.fillStyle = '#4fb3a8'; rr(ctx, -w / 2, -h / 2, w, h - 2, 5); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(-w / 2 + 5, -h / 2 + 2, w - 10, 2);
        ctx.fillStyle = '#ffd98a'; circ(ctx, 0, 0, h * 0.36); ctx.fill(); outline(ctx, '#7a4a18', 1.5);
        ctx.fillStyle = '#7a4a18'; circ(ctx, 0, 0, 2); ctx.fill();
        return true;
      }
      return false;
    },

    props: [
      { name: 'はぐるま', shape: 'circle', r: 24, density: 0.0018, friction: 0.7, restitution: 0.2,
        draw: function (ctx, o) { gear(ctx, o.r, 9, '#d9a441', '#6b3a22'); circ(ctx, 0, 0, o.r * 0.55); outline(ctx, '#8c5a1c', 2); } },
      { name: 'ぜんまいロボ', shape: 'box', w: 40, h: 46, chamfer: 8, density: 0.0016, friction: 0.7, restitution: 0.1,
        draw: function (ctx, o) {
          var w = o.w, h = o.h;
          ctx.fillStyle = '#7a4a18'; ctx.fillRect(-1.5, -h / 2 - 0, 3, 0);
          ctx.fillStyle = '#4fb3a8'; rr(ctx, -w / 2, -h / 2, w, h, 9); ctx.fill(); outline(ctx, '#1f5a58', 2.5);
          ctx.fillStyle = '#ffe9c8'; rr(ctx, -w / 2 + 6, -h / 2 + 7, w - 12, 20, 6); ctx.fill();
          face(ctx, 0, -h / 2 + 16, 1);
          ctx.fillStyle = '#e6b84a'; circ(ctx, 0, h / 2 - 8, 4); ctx.fill();
          ctx.fillStyle = '#c58a35'; circ(ctx, -w / 2 + 4, 4, 2); ctx.fill(); circ(ctx, w / 2 - 4, 4, 2); ctx.fill();
        } },
      { name: 'ナット', shape: 'poly', verts: HEX, density: 0.0022, friction: 0.6, restitution: 0.1,
        draw: function (ctx, o) {
          polyPath(ctx, o.verts); ctx.fillStyle = '#b87333'; ctx.fill(); outline(ctx, '#6b3a22', 2.5);
          ctx.fillStyle = '#3a2440'; circ(ctx, 0, 0, 9); ctx.fill();
          ctx.fillStyle = '#e0a070'; circ(ctx, 0, 0, 7); ctx.fill();
          ctx.fillStyle = '#3a2440'; circ(ctx, 0, 0, 5); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-12, -17, 10, 2);
        } },
      { name: 'ばねコイル', shape: 'box', w: 48, h: 26, chamfer: 8, density: 0.0012, friction: 0.5, restitution: 0.35,
        draw: function (ctx, o) {
          var w = o.w, h = o.h, x;
          ctx.fillStyle = '#c0c8cc'; rr(ctx, -w / 2, -h / 2, 6, h, 3); ctx.fill(); rr(ctx, w / 2 - 6, -h / 2, 6, h, 3); ctx.fill();
          ctx.lineWidth = 4; ctx.strokeStyle = '#8fa0a8';
          for (x = -w / 2 + 9; x < w / 2 - 6; x += 7) { ctx.beginPath(); ctx.moveTo(x, h / 2 - 2); ctx.lineTo(x + 5, -h / 2 + 2); ctx.stroke(); }
          ctx.lineWidth = 1.5; ctx.strokeStyle = '#fff';
          for (x = -w / 2 + 9; x < w / 2 - 6; x += 7) { ctx.beginPath(); ctx.moveTo(x + 3, -h / 2 + 5); ctx.lineTo(x + 5, -h / 2 + 2); ctx.stroke(); }
        } },
      { name: 'ちいさなとけい', shape: 'circle', r: 21, density: 0.0014, friction: 0.6, restitution: 0.25,
        draw: function (ctx, o) {
          ctx.fillStyle = '#c58a35'; circ(ctx, 0, 0, o.r); ctx.fill();
          ctx.fillStyle = '#fff4dc'; circ(ctx, 0, 0, o.r - 4); ctx.fill();
          ctx.fillStyle = '#7a4a18'; for (var i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * 1.571); ctx.fillRect(-1, -o.r + 5, 2, 4); ctx.restore(); }
          ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -9); ctx.moveTo(0, 0); ctx.lineTo(6, 3); ctx.stroke();
          ctx.fillStyle = '#d9534f'; circ(ctx, 0, 0, 2); ctx.fill();
        } },
      { name: 'あぶらさし', shape: 'box', w: 44, h: 34, chamfer: 8, density: 0.0015, friction: 0.6, restitution: 0.1,
        draw: function (ctx, o) {
          var w = o.w, h = o.h;
          ctx.fillStyle = '#d9534f'; rr(ctx, -w / 2 + 2, -h / 2 + 8, w - 12, h - 8, 7); ctx.fill(); outline(ctx, '#8f2a28', 2);
          ctx.fillStyle = '#d9534f'; ctx.beginPath(); ctx.moveTo(w / 2 - 10, -2); ctx.lineTo(w / 2, -h / 2 + 2); ctx.lineTo(w / 2, -h / 2 + 8); ctx.lineTo(w / 2 - 10, 6); ctx.fill();
          ctx.fillStyle = '#c0c8cc'; ctx.fillRect(-8, -h / 2 + 3, 12, 6);
          face(ctx, -3, h / 2 - 12, 0.9);
          ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-w / 2 + 6, -h / 2 + 11, 3, 8);
        } },
      { name: 'でんきゅう', shape: 'circle', r: 20, density: 0.001, friction: 0.5, restitution: 0.3,
        draw: function (ctx, o) {
          ctx.fillStyle = '#c0c8cc'; ctx.fillRect(-7, 8, 14, 10); ctx.fillStyle = '#8fa0a8'; ctx.fillRect(-7, 11, 14, 2); ctx.fillRect(-7, 15, 14, 2);
          ctx.fillStyle = '#fff2a8'; circ(ctx, 0, -2, 16); ctx.fill(); outline(ctx, '#e6b84a', 2);
          face(ctx, 0, -3, 0.9);
          ctx.fillStyle = 'rgba(255,255,255,.8)'; circ(ctx, -8, -10, 3); ctx.fill();
        } },
      { name: 'おおきなこぐるま', shape: 'circle', r: 34, density: 0.003, friction: 0.8, restitution: 0.05,
        draw: function (ctx, o) { gear(ctx, o.r, 12, '#8c5a1c', '#3a2418'); circ(ctx, 0, 0, o.r * 0.6); ctx.fillStyle = '#b87333'; ctx.fill(); outline(ctx, '#3a2418', 2.5); face(ctx, 0, -2, 1.2); } }
    ],

    statics: [
      { name: 'きょだいはぐるま', shape: 'circle', r: 64, friction: 0.9,
        draw: function (ctx, o) {
          gear(ctx, o.r, 14, '#c58a35', null);
          ctx.fillStyle = '#e0a640'; circ(ctx, 0, 0, o.r * 0.7); ctx.fill(); outline(ctx, '#7a4a18', 3);
          ctx.fillStyle = '#4fb3a8'; circ(ctx, 0, 0, o.r * 0.32); ctx.fill(); outline(ctx, '#1f5a58', 2.5);
          face(ctx, 0, -2, 1.4);
          ctx.fillStyle = '#7a4a18'; for (var i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * 1.047 + 0.5); circ(ctx, o.r * 0.52, 0, 3); ctx.fill(); ctx.restore(); }
        } },
      { name: 'とけいのもじばん', shape: 'circle', r: 56, friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#b87333'; circ(ctx, 0, 0, o.r); ctx.fill(); outline(ctx, '#6b3a22', 3);
          ctx.fillStyle = '#fff4dc'; circ(ctx, 0, 0, o.r - 8); ctx.fill();
          ctx.fillStyle = '#7a4a18'; for (var i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * 0.5236); ctx.fillRect(-1.5, -o.r + 10, 3, i % 3 ? 5 : 9); ctx.restore(); }
          face(ctx, 0, 14, 1.3);
          ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.moveTo(0, 0); ctx.lineTo(18, -10); ctx.stroke(); ctx.lineCap = 'butt';
          ctx.fillStyle = '#d9534f'; circ(ctx, 0, 0, 4); ctx.fill();
        } },
      { name: 'おおきなかなとこ', shape: 'poly', verts: [{ x: -66, y: -26 }, { x: 66, y: -26 }, { x: 40, y: -8 }, { x: 26, y: 26 }, { x: -26, y: 26 }, { x: -40, y: -8 }], angle: 0, friction: 0.9,
        draw: function (ctx, o) {
          polyPath(ctx, o.verts); ctx.fillStyle = '#5a5f78'; ctx.fill(); outline(ctx, '#2c2f44', 3);
          ctx.fillStyle = '#8a90ad'; ctx.fillRect(-60, -24, 120, 4);
          face(ctx, 0, 2, 1.5);
          ctx.fillStyle = 'rgba(255,255,255,.35)'; circ(ctx, -50, -17, 2.5); ctx.fill();
        } }
    ]
  });
})();
