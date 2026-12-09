// 区間 6: くものおしろ
(function () {
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function poly(ctx, vs) { ctx.beginPath(); vs.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath(); }
  function face(ctx, x, y, s) {
    ctx.fillStyle = '#5a4a7a'; ctx.beginPath(); ctx.arc(x - 5 * s, y, 1.8 * s, 0, 6.28); ctx.arc(x + 5 * s, y, 1.8 * s, 0, 6.28); ctx.fill();
    ctx.fillStyle = 'rgba(255,150,190,.7)'; ctx.beginPath(); ctx.arc(x - 9 * s, y + 3 * s, 2.5 * s, 0, 6.28); ctx.arc(x + 9 * s, y + 3 * s, 2.5 * s, 0, 6.28); ctx.fill();
  }
  function wrap(a, n) { return ((a % n) + n) % n; }
  var RB = ['#ff9ec7', '#ffd27a', '#fff3a0', '#9fe8b8', '#9fd4ff', '#c9b0ff'];

  CLIMB.zone({
    key: 'clouds',
    name: 'くものおしろ',
    sky: ['#cfe6ff', '#efe3ff'],
    ground: { fill: '#f1ecf8', top: '#fff', line: '#d8a93a' },
    mix: { normal: 4, oneway: 4, bounce: 1, moving: 2, crumble: 1, spinner: 1, seesaw: 1 },
    dropEvery: [3, 6],

    decor: function (ctx, v) {
      var i, x, y;
      // 遠くの塔
      ctx.fillStyle = 'rgba(190,175,230,.35)';
      for (i = 0; i < 6; i++) {
        x = wrap(i * 150 - v.x * 0.05, v.w + 200) - 100;
        var th = 90 + (i * 37 % 80), bw = 34 + (i % 3) * 8, by = v.h - wrap(v.y * 0.03, 40) + 10;
        ctx.fillRect(x, by - th, bw, th + 40);
        ctx.beginPath(); ctx.moveTo(x - 4, by - th); ctx.lineTo(x + bw / 2, by - th - 30); ctx.lineTo(x + bw + 4, by - th); ctx.fill();
      }
      // くも 2 層
      for (var L = 0; L < 2; L++) {
        ctx.fillStyle = L ? 'rgba(255,255,255,.8)' : 'rgba(255,255,255,.5)';
        var k = L ? 0.2 : 0.1, n = L ? 4 : 5, s = L ? 1 : 0.7;
        for (i = 0; i < n; i++) {
          x = wrap(i * 190 - v.x * k + v.t * (4 + L * 5), v.w + 260) - 130;
          y = wrap(i * 131 + L * 60 - v.y * k * 0.6, v.h + 100) - 50;
          ctx.beginPath(); ctx.arc(x, y, 20 * s, 0, 6.28); ctx.arc(x + 24 * s, y - 10 * s, 26 * s, 0, 6.28); ctx.arc(x + 50 * s, y, 20 * s, 0, 6.28); ctx.fill();
        }
      }
      // きらきら
      for (i = 0; i < 12; i++) {
        x = wrap(i * 97 - v.x * 0.25, v.w); y = wrap(i * 61 - v.y * 0.15, v.h);
        var tw = 0.5 + 0.5 * Math.sin(v.t * 2 + i * 1.7), r = 1.5 + tw * 3;
        ctx.fillStyle = 'rgba(255,230,140,' + (0.4 + tw * 0.5) + ')';
        ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.4, y - r * 0.4); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.4, y + r * 0.4);
        ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.4, y + r * 0.4); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.4, y - r * 0.4); ctx.fill();
      }
    },

    drawPlatform: function (ctx, p) {
      var w = p.w, h = p.h, x;
      if (p.kind === 'normal' || p.kind === 'crumble') {
        ctx.fillStyle = '#d9d2ea'; rr(ctx, -w / 2, -h / 2 + 3, w, h - 3, 6); ctx.fill();
        ctx.fillStyle = p.rest ? '#fffdf6' : '#f4f0fb'; rr(ctx, -w / 2, -h / 2, w, h - 3, 6); ctx.fill();
        ctx.fillStyle = '#e3b84a'; rr(ctx, -w / 2, -h / 2, w, 5, 3); ctx.fill();
        ctx.fillStyle = '#fff3b0'; ctx.fillRect(-w / 2 + 5, -h / 2 + 1, w * 0.3, 1.5);
        ctx.fillStyle = '#e3b84a'; ctx.fillRect(-w / 2, h / 2 - 5, w, 3);
        ctx.strokeStyle = 'rgba(160,140,200,.5)'; ctx.lineWidth = 1.5;
        if (p.kind === 'crumble') {
          ctx.lineWidth = 2; ctx.strokeStyle = '#8f7fae'; ctx.beginPath();
          ctx.moveTo(-w * 0.2, -h / 2 + 5); ctx.lineTo(-w * 0.1, 0); ctx.lineTo(-w * 0.25, h / 2 - 4);
          ctx.moveTo(w * 0.2, -h / 2 + 5); ctx.lineTo(w * 0.12, 2); ctx.lineTo(w * 0.25, h / 2 - 4); ctx.stroke();
        } else { ctx.beginPath(); ctx.moveTo(-w * 0.15, -h / 2 + 7); ctx.lineTo(-w * 0.05, h / 2 - 7); ctx.stroke(); }
        return true;
      }
      if (p.kind === 'moving') {
        ctx.fillStyle = '#ffe6f4'; rr(ctx, -w / 2, -h / 2, w, h, 8); ctx.fill();
        ctx.fillStyle = '#fff'; rr(ctx, -w / 2, -h / 2, w, h * 0.5, 8); ctx.fill();
        ctx.fillStyle = '#e3b84a'; rr(ctx, -w / 2, -h / 2, w, 4, 2); ctx.fill();
        for (x = -w / 2 + 10; x < w / 2 - 6; x += 16) { ctx.fillStyle = RB[((x + w) / 16 | 0) % 6]; ctx.beginPath(); ctx.arc(x, h / 2 - 5, 3, 0, 6.28); ctx.fill(); }
        return true;
      }
      return false;
    },

    props: [
      { name: 'ひつじぐも', shape: 'circle', r: 24, density: 0.0012, friction: 0.5, restitution: 0.25,
        draw: function (ctx, o) {
          var r = o.r;
          ctx.fillStyle = '#fff'; ctx.strokeStyle = '#cdbfe8'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, 6.28); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f2ebff'; ctx.beginPath(); ctx.arc(-9, -10, 7, 0, 6.28); ctx.arc(9, -11, 7, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#ffe9d6'; ctx.beginPath(); ctx.ellipse(0, 4, 13, 11, 0, 0, 6.28); ctx.fill();
          face(ctx, 0, 2, 1);
        } },
      { name: 'はねまくら', shape: 'box', w: 56, h: 30, chamfer: 12, density: 0.0011, friction: 0.9, restitution: 0.05,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffd6ea'; rr(ctx, -28, -15, 56, 30, 12); ctx.fill(); outlineSimple(ctx, '#e59ac0');
          ctx.fillStyle = '#fff'; rr(ctx, -22, -10, 12, 4, 2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-4, 4); ctx.quadraticCurveTo(8, -8, 20, 6); ctx.quadraticCurveTo(8, 2, -4, 4); ctx.fill();
        } },
      { name: 'にじのかけら', shape: 'poly', verts: [{ x: -32, y: 15 }, { x: -22, y: -8 }, { x: 0, y: -17 }, { x: 22, y: -8 }, { x: 32, y: 15 }], density: 0.0015, friction: 0.6, restitution: 0.1,
        draw: function (ctx, o) {
          for (var i = 0; i < 6; i++) {
            var R = 33 - i * 4.5;
            ctx.fillStyle = RB[i]; ctx.beginPath(); ctx.moveTo(-R, 15); ctx.quadraticCurveTo(-R * 0.9, -17 - 1 * i, 0, -19 + i * 3.5); ctx.quadraticCurveTo(R * 0.9, -17 - i, R, 15); ctx.fill();
          }
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-9, 15); ctx.quadraticCurveTo(-9, 0, 0, -2); ctx.quadraticCurveTo(9, 0, 9, 15); ctx.fill();
          ctx.fillStyle = '#f6efff'; ctx.fillRect(-32, 12, 64, 3);
        } },
      { name: 'かみひこうき', shape: 'poly', verts: [{ x: -34, y: -8 }, { x: 34, y: 0 }, { x: -34, y: 10 }], density: 0.0005, friction: 0.3, restitution: 0.1, frictionAir: 0.06,
        draw: function (ctx, o) {
          ctx.fillStyle = '#fff'; poly(ctx, o.verts); ctx.fill(); outlineSimple(ctx, '#9fb4e8');
          ctx.fillStyle = '#d6e4ff'; ctx.beginPath(); ctx.moveTo(-34, 10); ctx.lineTo(34, 0); ctx.lineTo(-20, 5); ctx.fill();
        } },
      { name: 'ききゅう', shape: 'poly', verts: [{ x: -19, y: -32 }, { x: 19, y: -32 }, { x: 25, y: -10 }, { x: 14, y: 28 }, { x: -14, y: 28 }, { x: -25, y: -10 }], density: 0.0014, friction: 0.6, restitution: 0.15,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ff9ec7'; ctx.beginPath(); ctx.ellipse(0, -14, 24, 20, 0, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.ellipse(0, -14, 9, 20, 0, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#9fd4ff'; ctx.beginPath(); ctx.ellipse(0, -14, 24, 20, 0, 3.6, 5.8); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-10, -22, 4, 7, 0.5, 0, 6.28); ctx.fill();
          ctx.strokeStyle = '#a07838'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(-11, 12); ctx.moveTo(10, 4); ctx.lineTo(11, 12); ctx.stroke();
          ctx.fillStyle = '#e8b86a'; rr(ctx, -14, 12, 28, 16, 3); ctx.fill();
          ctx.fillStyle = '#c99445'; ctx.fillRect(-14, 17, 28, 2);
        } },
      { name: 'たこ', shape: 'poly', verts: [{ x: 0, y: -30 }, { x: 22, y: 0 }, { x: 0, y: 30 }, { x: -22, y: 0 }], density: 0.0006, friction: 0.4, restitution: 0.1, frictionAir: 0.05,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffd27a'; poly(ctx, o.verts); ctx.fill();
          ctx.fillStyle = '#ff9ec7'; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(22, 0); ctx.lineTo(0, 0); ctx.fill();
          ctx.fillStyle = '#9fd4ff'; ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(-22, 0); ctx.lineTo(0, 0); ctx.fill();
          outlineSimple(ctx, '#d89a3a', o.verts); face(ctx, 0, -2, 0.9);
        } },
      { name: 'おうかん', shape: 'box', w: 44, h: 28, chamfer: 4, density: 0.0028, friction: 0.7, restitution: 0.05,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffcf4a'; ctx.beginPath();
          ctx.moveTo(-22, 14); ctx.lineTo(-22, -6); ctx.lineTo(-11, 2); ctx.lineTo(0, -14); ctx.lineTo(11, 2); ctx.lineTo(22, -6); ctx.lineTo(22, 14); ctx.closePath(); ctx.fill();
          outlineSimple(ctx, '#c98f1a');
          ctx.fillStyle = '#ff7eb6'; ctx.beginPath(); ctx.arc(0, 6, 4, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#9fd4ff'; ctx.beginPath(); ctx.arc(-13, 8, 2.5, 0, 6.28); ctx.arc(13, 8, 2.5, 0, 6.28); ctx.fill();
        } },
      { name: 'かざりだま', shape: 'circle', r: 17, density: 0.0016, friction: 0.5, restitution: 0.4,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffd96a'; ctx.beginPath(); ctx.arc(0, 0, o.r, 0, 6.28); ctx.fill(); outlineSimple(ctx, '#c98f1a');
          ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 10, 0.3, 2.8); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-6, -7, 3, 0, 6.28); ctx.fill();
        } }
    ],

    statics: [
      { name: 'はしらのあたま', shape: 'poly', verts: [{ x: -70, y: -24 }, { x: 70, y: -24 }, { x: 70, y: -8 }, { x: 36, y: 12 }, { x: 36, y: 34 }, { x: -36, y: 34 }, { x: -36, y: 12 }, { x: -70, y: -8 }], angle: 0, friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#f4f0fb'; poly(ctx, o.verts); ctx.fill(); outlineSimple(ctx, '#c9bde6');
          ctx.fillStyle = '#e3b84a'; ctx.fillRect(-70, -24, 140, 6);
          ctx.strokeStyle = '#d9d2ea'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-18, 14); ctx.lineTo(-18, 32); ctx.moveTo(0, 14); ctx.lineTo(0, 32); ctx.moveTo(18, 14); ctx.lineTo(18, 32); ctx.stroke();
          ctx.fillStyle = '#e3b84a'; ctx.beginPath(); ctx.arc(-52, -6, 5, 0, 6.28); ctx.arc(52, -6, 5, 0, 6.28); ctx.fill();
        } },
      { name: 'おおきなかね', shape: 'poly', verts: [{ x: -26, y: -52 }, { x: 26, y: -52 }, { x: 50, y: 10 }, { x: 62, y: 46 }, { x: -62, y: 46 }, { x: -50, y: 10 }], friction: 0.8,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffd96a'; poly(ctx, o.verts); ctx.fill(); outlineSimple(ctx, '#c98f1a');
          ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.moveTo(-18, -44); ctx.lineTo(-34, 6); ctx.lineTo(-24, 6); ctx.lineTo(-10, -44); ctx.fill();
          ctx.fillStyle = '#e3a52a'; ctx.fillRect(-62, 38, 124, 8);
          ctx.fillStyle = '#ff9ec7'; ctx.beginPath(); ctx.arc(-12, 14, 4, 0, 6.28); ctx.arc(12, 14, 4, 0, 6.28); ctx.fill();
          face(ctx, 0, 14, 1.3);
        } },
      { name: 'とうのやね', shape: 'poly', verts: [{ x: -66, y: 36 }, { x: 66, y: 36 }, { x: 20, y: -56 }, { x: -20, y: -56 }], friction: 0.5,
        draw: function (ctx, o) {
          ctx.fillStyle = '#b9a4ee'; poly(ctx, o.verts); ctx.fill(); outlineSimple(ctx, '#8a74c8');
          ctx.strokeStyle = '#d6c8f8'; ctx.lineWidth = 3; ctx.beginPath();
          for (var y = -36; y < 36; y += 18) { var d = (y + 56) / 92; ctx.moveTo(-20 - 46 * d, y); ctx.lineTo(20 + 46 * d, y); } ctx.stroke();
          ctx.fillStyle = '#ffd96a'; ctx.fillRect(-20, -58, 40, 5);
          ctx.fillStyle = '#ff7eb6'; ctx.beginPath(); ctx.arc(0, 6, 7, 0, 6.28); ctx.fill();
        } }
    ]
  });

  function outlineSimple(ctx, c, vs) { if (vs) poly(ctx, vs); ctx.lineWidth = 2.5; ctx.strokeStyle = c; ctx.stroke(); }
})();
