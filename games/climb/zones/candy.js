// 区間 1: おかしのおか（見本。ほかの区間はこれと README.md の仕様に合わせる）
(function () {
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function outline(ctx, c) { ctx.lineWidth = 2.5; ctx.strokeStyle = c; ctx.stroke(); }

  CLIMB.zone({
    key: 'candy',
    name: 'おかしのおか',
    sky: ['#ffc6e0', '#fff1d0'],
    ground: { fill: '#ff9ec7', top: '#fff', line: '#d9558f' },
    mix: { normal: 6, oneway: 2, bounce: 1, moving: 1, crumble: 1 },
    dropEvery: [3, 6],

    // 背景（画面座標）。遠くの丘とわたあめ雲をゆっくり動かす
    decor: function (ctx, v) {
      var px = -v.x * 0.15, py = -v.y * 0.08;
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      for (var i = 0; i < 6; i++) {
        var cx = ((i * 173 + px) % (v.w + 200) + v.w + 200) % (v.w + 200) - 100;
        var cy = ((i * 97 + py * 0.6) % (v.h + 100) + v.h + 100) % (v.h + 100) - 50;
        ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 6.28); ctx.arc(cx + 22, cy - 8, 26, 0, 6.28); ctx.arc(cx + 46, cy, 20, 0, 6.28); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,160,200,.35)';
      for (i = 0; i < 4; i++) {
        var hx = ((i * 260 - v.x * 0.3) % (v.w + 300) + v.w + 300) % (v.w + 300) - 150;
        ctx.beginPath(); ctx.ellipse(hx, v.h + 40 - (py * 0.5 % 60), 160, 110, 0, 0, 6.28); ctx.fill();
      }
    },

    // ふつうの足場はビスケット、動く足場はウエハース。ほかは本体にまかせる
    drawPlatform: function (ctx, p) {
      var w = p.w, h = p.h;
      if (p.kind === 'normal' || p.kind === 'moving') {
        var wafer = p.kind === 'moving';
        ctx.fillStyle = wafer ? '#d99a5b' : '#c98a4b'; rr(ctx, -w / 2, -h / 2 + 3, w, h, 7); ctx.fill();
        ctx.fillStyle = wafer ? '#f6cf8f' : '#f2c27b'; rr(ctx, -w / 2, -h / 2, w, h, 7); ctx.fill();
        // 上のクリーム
        ctx.fillStyle = p.rest ? '#ffe3f0' : '#ffb3d6';
        ctx.beginPath(); ctx.moveTo(-w / 2 + 4, -h / 2 + 2);
        for (var x = -w / 2 + 4; x <= w / 2 - 4; x += 12) ctx.quadraticCurveTo(x + 6, -h / 2 + 9, x + 12, -h / 2 + 2);
        ctx.lineTo(w / 2 - 4, -h / 2 - 1); ctx.lineTo(-w / 2 + 4, -h / 2 - 1); ctx.fill();
        // 穴やもよう
        ctx.fillStyle = '#b8783c';
        if (wafer) { ctx.fillRect(-w / 2 + 6, 2, w - 12, 1.5); ctx.fillRect(-w / 2 + 6, 6, w - 12, 1.5); }
        else for (x = -w / 2 + 14; x < w / 2 - 8; x += 18) { ctx.beginPath(); ctx.arc(x, 4, 1.8, 0, 6.28); ctx.fill(); }
        return true;
      }
      return false;
    },

    props: [
      { name: 'ドーナツ', shape: 'circle', r: 20, density: 0.0016, friction: 0.7, restitution: 0.2,
        draw: function (ctx, o) {
          ctx.fillStyle = '#e0a060'; ctx.beginPath(); ctx.arc(0, 0, o.r, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#ff8cc6'; ctx.beginPath(); ctx.arc(0, 0, o.r - 3, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#fff3f8'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, 6.28); ctx.fill();
          var c = ['#fff', '#7ee8fa', '#ffd93d', '#8ff0a4'];
          for (var i = 0; i < 9; i++) { var a = i * 0.7; ctx.fillStyle = c[i % 4]; ctx.save(); ctx.rotate(a); ctx.fillRect(10, -1, 5, 2); ctx.restore(); }
        } },
      { name: 'キャンディ', shape: 'box', w: 50, h: 18, chamfer: 9, density: 0.0012, friction: 0.4, restitution: 0.3,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffd93d';
          ctx.beginPath(); ctx.moveTo(-o.w / 2, -9); ctx.lineTo(-o.w / 2 + 12, 0); ctx.lineTo(-o.w / 2, 9); ctx.fill();
          ctx.beginPath(); ctx.moveTo(o.w / 2, -9); ctx.lineTo(o.w / 2 - 12, 0); ctx.lineTo(o.w / 2, 9); ctx.fill();
          ctx.fillStyle = '#ff7eb6'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 6.28); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 6, 0.5, 4); ctx.stroke();
        } },
      { name: 'ケーキ', shape: 'box', w: 54, h: 42, chamfer: 6, density: 0.0022, friction: 0.8, restitution: 0.05,
        draw: function (ctx, o) {
          var w = o.w, h = o.h;
          ctx.fillStyle = '#ffe9c4'; rr(ctx, -w / 2, -h / 2 + 8, w, h - 8, 6); ctx.fill();
          ctx.fillStyle = '#ff9ec7'; ctx.fillRect(-w / 2, 2, w, 5);
          ctx.fillStyle = '#fff'; rr(ctx, -w / 2, -h / 2 + 4, w, 9, 5); ctx.fill();
          ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(0, -h / 2 + 2, 6, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#4caf50'; ctx.fillRect(-1, -h / 2 - 6, 2, 4);
        } },
      { name: 'マカロン', shape: 'box', w: 34, h: 26, chamfer: 12, density: 0.0014, friction: 0.6, restitution: 0.15,
        draw: function (ctx, o) {
          ctx.fillStyle = '#b8f2c9'; rr(ctx, -17, -13, 34, 11, 6); ctx.fill(); rr(ctx, -17, 2, 34, 11, 6); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.fillRect(-15, -3, 30, 5);
          ctx.fillStyle = 'rgba(255,255,255,.6)'; rr(ctx, -10, -11, 12, 3, 2); ctx.fill();
        } },
      { name: 'ぺろぺろキャンディ', shape: 'poly', verts: [{ x: -22, y: -22 }, { x: 22, y: -22 }, { x: 26, y: 2 }, { x: 4, y: 40 }, { x: -4, y: 40 }, { x: -26, y: 2 }], density: 0.0013, friction: 0.5, restitution: 0.2,
        draw: function (ctx, o) {
          // 当たりの形は丸＋棒をつつむ多角形。重心のずれは o.verts から
          var c = 0; o.verts.forEach(function (p) { c += p.y; }); c /= o.verts.length; // 0 のはず
          ctx.fillStyle = '#fff'; ctx.fillRect(-2.5, 4, 5, 34);
          ctx.fillStyle = '#7ee8fa'; ctx.beginPath(); ctx.arc(0, -6, 22, 0, 6.28); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath();
          for (var a = 0; a < 12; a += 0.2) ctx.lineTo(Math.cos(a) * a * 1.7, -6 + Math.sin(a) * a * 1.7);
          ctx.stroke();
        } }
    ],

    statics: [
      { name: '大きなプリン', shape: 'poly', verts: [{ x: -60, y: 40 }, { x: 60, y: 40 }, { x: 44, y: -30 }, { x: -44, y: -30 }], angle: 0, friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#ffd88a'; ctx.beginPath(); o.verts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath(); ctx.fill();
          outline(ctx, '#e0a040');
          var top = Math.min.apply(null, o.verts.map(function (p) { return p.y; }));
          ctx.fillStyle = '#8a4b1f'; ctx.beginPath(); ctx.ellipse(0, top + 4, 44, 10, 0, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, top - 6, 12, 0, 6.28); ctx.fill();
          ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(0, top - 18, 6, 0, 6.28); ctx.fill();
        } },
      { name: 'ロールケーキ', shape: 'circle', r: 46, friction: 0.9,
        draw: function (ctx, o) {
          ctx.fillStyle = '#e8a35c'; ctx.beginPath(); ctx.arc(0, 0, o.r, 0, 6.28); ctx.fill();
          ctx.strokeStyle = '#fff6e8'; ctx.lineWidth = 7; ctx.beginPath();
          for (var a = 0; a < 15; a += 0.15) ctx.lineTo(Math.cos(a) * a * 2.7, Math.sin(a) * a * 2.7);
          ctx.stroke();
        } }
    ]
  });
})();
