// 区間 2: おもちゃばこ
(function () {
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function outline(ctx, c, lw) { ctx.lineWidth = lw || 2.5; ctx.strokeStyle = c; ctx.stroke(); }
  function dot(ctx, x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill(); }
  function face(ctx, x, y, s) {
    dot(ctx, x - 6 * s, y, 2.2 * s, '#3a2a2a'); dot(ctx, x + 6 * s, y, 2.2 * s, '#3a2a2a');
    dot(ctx, x - 10 * s, y + 4 * s, 2.6 * s, 'rgba(255,90,90,.45)'); dot(ctx, x + 10 * s, y + 4 * s, 2.6 * s, 'rgba(255,90,90,.45)');
    ctx.strokeStyle = '#3a2a2a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y + 3 * s, 3 * s, 0.2, 2.9); ctx.stroke();
  }
  function poly(ctx, v) { ctx.beginPath(); v.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath(); }
  var COL = ['#ff5a5a', '#ffd23d', '#4a90ff', '#4fcf6b'];

  CLIMB.zone({
    key: 'toybox',
    name: 'おもちゃばこ',
    sky: ['#ffd9b8', '#fff3de'],
    ground: { fill: '#d9a066', top: '#f6cf94', line: '#a8703a' },
    mix: { normal: 6, oneway: 2, bounce: 1, moving: 2, crumble: 1, seesaw: 1 },
    dropEvery: [3, 6],

    decor: function (ctx, v) {
      // 水玉の壁紙
      var s = 70, ox = ((-v.x * 0.1) % s + s) % s, oy = ((-v.y * 0.1) % s + s) % s;
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      for (var y = -s + oy, r = 0; y < v.h + s; y += s, r++)
        for (var x = -s + ox + (r % 2 ? s / 2 : 0); x < v.w + s; x += s) { ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.28); ctx.fill(); }
      // 遠くのたな
      var sx = -v.x * 0.2, sy = ((-v.y * 0.15) % 260 + 260) % 260;
      for (var k = -1; k < 4; k++) {
        var by = sy + k * 260 - 40;
        ctx.fillStyle = 'rgba(200,140,90,.13)'; ctx.fillRect(0, by, v.w, 3); // 床に見えないよう薄く
        for (var i = 0; i < 6; i++) {
          var bx = ((i * 97 + sx) % (v.w + 120) + v.w + 120) % (v.w + 120) - 60;
          ctx.fillStyle = 'rgba(' + [ '255,90,90', '255,210,60', '70,140,255', '80,200,110' ][(i + k + 8) % 4] + ',.16)';
          var t = (i + k + 8) % 3;
          if (t === 0) ctx.fillRect(bx, by - 30, 30, 30);
          else if (t === 1) { ctx.beginPath(); ctx.arc(bx + 15, by - 15, 15, 0, 6.28); ctx.fill(); }
          else { ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 34, by); ctx.lineTo(bx + 17, by - 34); ctx.fill(); }
        }
      }
    },

    drawPlatform: function (ctx, p) {
      var w = p.w, h = p.h, x;
      if (p.kind === 'normal') {
        // ブロックの列
        var n = Math.max(2, Math.round(w / 34)), bw = w / n;
        for (var i = 0; i < n; i++) {
          var c = COL[(i + Math.floor(p.seed * 4)) % 4];
          ctx.fillStyle = c; rr(ctx, -w / 2 + i * bw + 0.5, -h / 2, bw - 1, h, 4); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.45)'; rr(ctx, -w / 2 + i * bw + 3, -h / 2 + 2, bw - 7, 3, 2); ctx.fill();
          ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(-w / 2 + i * bw + 1, h / 2 - 4, bw - 2, 3);
        }
        return true;
      }
      if (p.kind === 'moving') {
        // おもちゃの汽車の貨車
        ctx.fillStyle = '#3b3b4f'; dot(ctx, -w / 2 + 14, h / 2 - 3, 5, '#3b3b4f'); dot(ctx, w / 2 - 14, h / 2 - 3, 5, '#3b3b4f');
        ctx.fillStyle = '#4a90ff'; rr(ctx, -w / 2, -h / 2, w, h - 5, 5); ctx.fill();
        ctx.fillStyle = '#ffd23d'; ctx.fillRect(-w / 2, -h / 2, w, 4);
        ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-w / 2 + 4, -h / 2 + 7, w - 8, 2);
        for (x = -w / 2 + 12; x < w / 2 - 6; x += 18) dot(ctx, x, 2, 2.2, '#fff');
        dot(ctx, -w / 2 + 14, h / 2 - 3, 3, '#ffd23d'); dot(ctx, w / 2 - 14, h / 2 - 3, 3, '#ffd23d');
        return true;
      }
      if (p.kind === 'crumble') {
        // ぐらぐらのつみき
        var m = Math.max(2, Math.round(w / 28)), cw = w / m, cr = p.crumble || 0;
        for (var j = 0; j < m; j++) {
          ctx.save(); ctx.translate(-w / 2 + j * cw + cw / 2, 0); ctx.rotate(Math.sin(j * 3.1 + p.seed * 9) * (0.025 + cr * 0.12));
          ctx.fillStyle = ['#ffb066', '#ffe27a', '#9ad0ff', '#a6e8a0'][j % 4]; rr(ctx, -cw / 2 + 1, -h / 2, cw - 2, h, 3); ctx.fill();
          outline(ctx, 'rgba(120,70,20,.5)', 1.5);
          ctx.restore();
        }
        ctx.strokeStyle = 'rgba(90,50,20,.55)'; ctx.lineWidth = 1.5; ctx.beginPath();
        ctx.moveTo(-w / 6, -h / 2); ctx.lineTo(-w / 6 + 4, 0); ctx.lineTo(-w / 6 - 2, h / 2);
        ctx.moveTo(w / 4, -h / 2); ctx.lineTo(w / 4 - 4, 2); ctx.lineTo(w / 4 + 1, h / 2); ctx.stroke();
        return true;
      }
      return false;
    },

    props: [
      { name: 'つみき', shape: 'box', w: 38, h: 38, chamfer: 5, density: 0.0015, friction: 0.7, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ff5a5a'; rr(ctx, -19, -19, 38, 38, 5); ctx.fill(); outline(ctx, '#c93a3a');
          ctx.fillStyle = '#ffd23d'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, 6.28); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.6)'; rr(ctx, -15, -15, 12, 3, 2); ctx.fill();
        } },
      { name: 'ゴムボール', shape: 'circle', r: 22, density: 0.0012, friction: 0.5, restitution: 0.55,
        draw: function (ctx, o) {
          ctx.fillStyle = '#4a90ff'; ctx.beginPath(); ctx.arc(0, 0, o.r, 0, 6.28); ctx.fill();
          ctx.save(); ctx.beginPath(); ctx.arc(0, 0, o.r, 0, 6.28); ctx.clip();
          ctx.fillStyle = '#ffd23d'; ctx.fillRect(-o.r, -5, o.r * 2, 10);
          ctx.fillStyle = '#ff5a5a'; ctx.fillRect(-5, -o.r, 10, o.r * 2); ctx.restore();
          ctx.beginPath(); ctx.arc(0, 0, o.r - 1, 0, 6.28); outline(ctx, '#2a62b8');
          dot(ctx, -8, -9, 4, 'rgba(255,255,255,.7)');
        } },
      { name: 'ながいつみき', shape: 'box', w: 68, h: 20, chamfer: 4, density: 0.0014, friction: 0.7, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#4fcf6b'; rr(ctx, -34, -10, 68, 20, 4); ctx.fill(); outline(ctx, '#2f9a49');
          ctx.fillStyle = '#ffd23d'; for (var x = -22; x <= 22; x += 22) dot(ctx, x, 0, 4, '#ffd23d');
          ctx.fillStyle = 'rgba(255,255,255,.55)'; rr(ctx, -30, -8, 30, 3, 2); ctx.fill();
        } },
      { name: 'でっかいつみき', shape: 'box', w: 66, h: 66, chamfer: 7, density: 0.003, friction: 0.8, restitution: 0.05,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffd23d'; rr(ctx, -33, -33, 66, 66, 7); ctx.fill(); outline(ctx, '#d19a0c', 3);
          ctx.fillStyle = '#4a90ff'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(18, 12); ctx.lineTo(-18, 12); ctx.closePath(); ctx.fill();
          face(ctx, 0, 0, 1);
          ctx.fillStyle = 'rgba(255,255,255,.6)'; rr(ctx, -28, -28, 20, 4, 2); ctx.fill();
        } },
      { name: 'クレヨン', shape: 'box', w: 56, h: 14, chamfer: 3, density: 0.0012, friction: 0.5, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ff7ab0'; rr(ctx, -28, -7, 44, 14, 3); ctx.fill();
          ctx.fillStyle = '#ff7ab0'; ctx.beginPath(); ctx.moveTo(16, -7); ctx.lineTo(28, -3); ctx.lineTo(28, 3); ctx.lineTo(16, 7); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.fillRect(-18, -7, 8, 14);
          ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(-28 + 14, -5, 24, 2);
        } },
      { name: 'こま', shape: 'poly', verts: [{ x: -24, y: -18 }, { x: 24, y: -18 }, { x: 28, y: -2 }, { x: 0, y: 24 }, { x: -28, y: -2 }], density: 0.0014, friction: 0.5, restitution: 0.2,
        draw: function (ctx, o) {
          ctx.fillStyle = '#4fcf6b'; poly(ctx, o.verts); ctx.fill(); outline(ctx, '#2f9a49');
          ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.moveTo(-26, -8); ctx.lineTo(26, -8); ctx.lineTo(20, 2); ctx.lineTo(-20, 2); ctx.fill();
          ctx.fillStyle = '#ffd23d'; ctx.fillRect(-24, -18, 48, 6);
          dot(ctx, -8, -4, 2, '#fff'); dot(ctx, 8, -4, 2, '#fff');
        } },
      { name: 'ぬいぐるみ', shape: 'box', w: 46, h: 46, chamfer: 20, density: 0.0011, friction: 0.9, restitution: 0.1,
        draw: function (ctx, o) {
          ctx.fillStyle = '#c98a5a'; dot(ctx, -16, -16, 8, '#c98a5a'); dot(ctx, 16, -16, 8, '#c98a5a');
          dot(ctx, -16, -16, 4, '#f3c9a0'); dot(ctx, 16, -16, 4, '#f3c9a0');
          ctx.fillStyle = '#d99a6a'; rr(ctx, -23, -21, 46, 44, 20); ctx.fill(); outline(ctx, '#9a6038', 2);
          ctx.fillStyle = '#f3c9a0'; ctx.beginPath(); ctx.ellipse(0, 7, 10, 7, 0, 0, 6.28); ctx.fill();
          dot(ctx, 0, 4, 3, '#3a2a2a'); face(ctx, 0, -4, 1.1);
        } },
      { name: 'おおきなボール', shape: 'circle', r: 30, density: 0.0014, friction: 0.5, restitution: 0.2,
        draw: function (ctx, o) {
          var c = ['#ff5a5a', '#ffd23d', '#4a90ff', '#4fcf6b', '#ff8ad0', '#ffa03d'];
          ctx.save(); ctx.beginPath(); ctx.arc(0, 0, o.r, 0, 6.28); ctx.clip();
          for (var i = 0; i < 6; i++) { ctx.fillStyle = c[i]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, o.r + 2, i * 1.0472, (i + 1) * 1.0472); ctx.fill(); }
          ctx.restore(); dot(ctx, 0, 0, 5, '#fff');
          ctx.beginPath(); ctx.arc(0, 0, o.r - 1, 0, 6.28); outline(ctx, 'rgba(0,0,0,.25)', 2);
        } }
    ],

    statics: [
      { name: 'さんかくつみき', shape: 'poly', verts: [{ x: -70, y: 45 }, { x: 70, y: 45 }, { x: 0, y: -45 }], angle: 0, friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ff7a4a'; poly(ctx, o.verts); ctx.fill(); outline(ctx, '#c9482a', 3);
          ctx.fillStyle = '#ffd23d'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(18, 14); ctx.lineTo(-18, 14); ctx.closePath(); ctx.fill();
          face(ctx, 0, 25, 1.1);
        } },
      { name: 'でっかいボール', shape: 'circle', r: 62, friction: 0.9,
        draw: function (ctx, o) {
          var c = ['#4a90ff', '#ffd23d', '#ff5a5a', '#4fcf6b'];
          ctx.save(); ctx.beginPath(); ctx.arc(0, 0, o.r, 0, 6.28); ctx.clip();
          for (var i = 0; i < 8; i++) { ctx.fillStyle = c[i % 4]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, o.r + 2, i * 0.7854, (i + 1) * 0.7854); ctx.fill(); }
          ctx.restore(); dot(ctx, 0, 0, 12, '#fff');
          ctx.beginPath(); ctx.arc(0, 0, o.r - 1.5, 0, 6.28); outline(ctx, 'rgba(0,0,0,.25)', 3);
          dot(ctx, -24, -28, 7, 'rgba(255,255,255,.55)');
        } },
      { name: 'おおだいこ', shape: 'poly', verts: [{ x: -50, y: -40 }, { x: 50, y: -40 }, { x: 62, y: 0 }, { x: 50, y: 40 }, { x: -50, y: 40 }, { x: -62, y: 0 }], friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ff5a5a'; poly(ctx, o.verts); ctx.fill(); outline(ctx, '#b83030', 3);
          ctx.fillStyle = '#fff3d6'; rr(ctx, -50, -40, 100, 12, 5); ctx.fill();
          ctx.fillStyle = '#ffd23d'; ctx.beginPath();
          for (var x = -50; x <= 50; x += 20) { ctx.moveTo(x, -28); ctx.lineTo(x + 10, 36); ctx.lineTo(x + 20, -28); }
          ctx.lineWidth = 3; ctx.strokeStyle = '#ffd23d'; ctx.stroke();
          face(ctx, 0, 6, 1.3);
        } }
    ]
  });
})();
