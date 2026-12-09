// そらまでのぼろう 本体。区間の見た目と落ちてくる物は zones/*.js（仕様は README.md）
(function () {
  'use strict';
  var M = window.Matter;
  var Engine = M.Engine, Bodies = M.Bodies, Body = M.Body, Composite = M.Composite, Events = M.Events, Constraint = M.Constraint;

  // ---------- 定数 ----------
  var PX = 32;               // 1m = 32px
  var ZONE_M = 120;          // 1 区間の高さ(m)
  var WORLD_W = 1400;        // 世界の横幅(px)
  var STEP = 1000 / 60;
  var GOAL_M = 1200;
  var MAX_PROPS = 42;
  var CAT_WORLD = 0x1, CAT_PLAYER = 0x2, CAT_PROP = 0x4, CAT_ONEWAY = 0x8;
  var RUN = 3.5, JUMP = 9.3, BOUNCE = 15.5;

  var ZONE_ORDER = ['candy', 'toybox', 'garden', 'town', 'beach', 'clouds', 'snow', 'machine', 'ghost', 'space'];
  // 読めなかった区間は手前の区間で埋める（並びと高さの対応を崩さない）
  var ZONES = [], lastZ = null;
  ZONE_ORDER.forEach(function (k) { var z = CLIMB.zones[k] || lastZ; ZONES.push(z); if (z) lastZ = z; });
  var firstZ = ZONES.filter(Boolean)[0] || fallbackZone();
  ZONES = ZONES.map(function (z) { return z || firstZ; });

  var store = GameHub.store('climb');
  var cv = document.getElementById('cv');
  var stage = document.getElementById('stage');
  var elH = document.getElementById('hgt'), elBest = document.getElementById('best'), elZone = document.getElementById('zone-name');

  // ---------- 状態 ----------
  var engine, world, player, seed;
  var things = [];      // 描く物 {body, type:'plat'|'prop'|'static', def, kind, zone, w,h,r,verts, data}
  var plats = [];       // 足場（動く・崩れる・一方通行の処理用）
  var props = [];       // 落ちてくる物
  var particles = [], floaters = [];
  var genZones = 0, walker = null;
  var best = 0, goalDone = false, curZoneIdx = -1;
  var input = { l: false, r: false, j: false };
  // むずかしさとアイテム
  var MODES = {
    easy:   { name: 'かんたん', start: { jump2: 0, slow: 0, stop: 0, back: 0 }, unlimited: true, itemRate: 0, springWin: 0.6 },
    normal: { name: 'ふつう', start: { jump2: 0, slow: 0, stop: 0, back: 0 }, placed: ['jump2', 'slow', 'jump2', 'back', 'stop', 'jump2', 'back'], unlimited: false, itemRate: 0.09, springWin: 0.5 },
    hard:   { name: 'むずかしい', start: { jump2: 0, slow: 0, stop: 0, back: 0 }, unlimited: false, itemRate: 0.025, springWin: 0.4 }
  };
  var ITEMS = { jump2: { name: '2だんジャンプ', c: '#ffd93d' }, slow: { name: 'スロー', c: '#9fe3ff' }, stop: { name: 'ストップ', c: '#b28dff' }, back: { name: 'もどる', c: '#5fd68a' } };
  var mode = 'normal', inv = { jump2: 0, slow: 0, stop: 0, back: 0 }, pickups = [], gotItems = {};
  var fxSlow = 0, fxStop = 0, ptime = 0, frozen = [];
  var SLOW_SEC = 6, STOP_SEC = 4, INV_MAX = 9, J2_SEC = 5, J2_COOL = 2;
  var fxJump2 = 0, j2Cool = 0;
  var pl = { ground: null, groundT: 0, coyote: 0, jbuf: 0, stun: 0, face: 1, squash: 0, blink: 0, landH: 0, wasGround: false, airMinY: 0, holdJump: false, airJump: 1, pressT: -9, springWin: 0, springMax: 1, noCut: false, springPad: null };
  var cam = { x: 0, y: 0 }, view = { w: 400, h: 600, scale: 1, cssW: 400, cssH: 600 };
  var respawns = [];
  var dropT = 2, time = 0, acc = 0, saveT = 0, lastSafe = null, safeRef = null, flag = null;
  var ctx = cv.getContext('2d');

  // ---------- 乱数 ----------
  function rngFor(n) { return GameHub.rng((seed * 2654435761 + n * 97531) >>> 0); }
  var fx = Math.random; // 見た目だけの乱数

  // ---------- 区間 ----------
  function zoneAt(i) { return ZONES[((i % ZONES.length) + ZONES.length) % ZONES.length]; }
  function zoneIdxAtY(y) { return Math.max(0, Math.floor(-y / PX / ZONE_M)); }
  function lapOf(i) { return Math.floor(i / ZONES.length); }

  // ---------- 世界を作る ----------
  function newWorld(s) {
    seed = s;
    if (engine) { Composite.clear(engine.world, false); Engine.clear(engine); }
    engine = Engine.create({ enableSleeping: true, positionIterations: 8, velocityIterations: 6 });
    engine.gravity.y = 1;
    world = engine.world;
    things = []; plats = []; props = []; particles = []; floaters = []; respawns = []; pickups = []; frozen = []; fxSlow = 0; fxStop = 0; fxJump2 = 0; j2Cool = 0;
    genZones = 0; walker = { x: WORLD_W / 2, y: 0 };
    // 地面と左右の壁
    var floor = Bodies.rectangle(WORLD_W / 2, 60, WORLD_W + 400, 120, { isStatic: true, friction: 0.8, label: 'floor' });
    var wl = Bodies.rectangle(-30, -60000, 60, 122000, { isStatic: true, friction: 0, label: 'wall' });
    var wr = Bodies.rectangle(WORLD_W + 30, -60000, 60, 122000, { isStatic: true, friction: 0, label: 'wall' });
    Composite.add(world, [floor, wl, wr]);
    things.push({ body: floor, type: 'floor', w: WORLD_W + 400, h: 120 });
    player = Bodies.rectangle(WORLD_W / 2, -30, 24, 30, {
      chamfer: { radius: 10 }, inertia: Infinity, friction: 0, frictionStatic: 0, frictionAir: 0, restitution: 0,
      density: 0.002, label: 'player', collisionFilter: { category: CAT_PLAYER, mask: CAT_WORLD | CAT_PROP | CAT_ONEWAY }
    });
    player.sleepThreshold = Infinity;
    Composite.add(world, player);
    Events.on(engine, 'collisionStart', onCollide);
    ensureZones(1);
    cam.x = player.position.x; cam.y = player.position.y - 100;
  }

  function ensureZones(n) { while (genZones <= n) genZone(genZones++); }

  function pickKind(z, r, i) {
    var mix = z.mix || { normal: 1 };
    if (i === 0 && lapOf(genZones) === 0) mix = { normal: 6, oneway: 1, bounce: 1 };
    var tot = 0, k;
    for (k in mix) tot += mix[k];
    var x = r() * tot;
    for (k in mix) { x -= mix[k]; if (x <= 0) return k; }
    return 'normal';
  }

  function genZone(i) {
    var z = zoneAt(i), r = rngFor(i + 1), lap = lapOf(i);
    var y0 = -i * ZONE_M * PX, y1 = -(i + 1) * ZONE_M * PX;
    var hard = Math.min(1, (i % ZONES.length) / Math.max(1, ZONES.length - 1) * 0.6 + lap * 0.3);
    // 区間の入口: 広い休憩所と看板
    if (i > 0) {
      var rw = 300, rp = reachable(rw, r);
      walker.x = rp.x; walker.y = rp.y; walker.w = rw;
      addPlat(z, i, 'normal', walker.x, walker.y, rw, 22, { sign: (i * ZONE_M) + 'm ' + z.name, rest: true });
    }
    if (i === 0 && MODES[mode].placed) {
      MODES[mode].placed.forEach(function (type, k) {
        var pid = -1 - k;
        var side = k % 2 ? 1 : -1, step = Math.floor((k + 1) / 2);
        if (!gotItems[pid]) pickups.push({ id: pid, type: type, x: WORLD_W / 2 + side * (80 + step * 70), y: -34, ph: k });
      });
    }
    var y = walker.y, x = walker.x, n = 0, prevW = walker.w || 200, ly = y, lx = x, cands = [];
    while (true) {
      var dy = 62 + r() * (24 + hard * 10); // ジャンプは約 150px 上がる。余裕を残す
      y -= dy;
      if (y < y1 + 80) break;
      var dir = r() < 0.5 ? -1 : 1;
      if (x < 260) dir = 1; else if (x > WORLD_W - 260) dir = -1;
      var kind = pickKind(z, r, n);
      var w = 160 - hard * 50 + r() * 60;
      if (kind === 'bounce') w = 64;
      if (kind === 'seesaw') w = 200;
      if (kind === 'spinner') w = 170;
      // 縁と縁のすき間は 95px まで（高く上がるほど狭く）
      var gapMax = 80 - Math.max(0, dy - 80) * 1.5;
      // 真上に重なると頭をぶつけるので、重なりは 30px まで
      var dx = (prevW + w) / 2 - 30 + r() * (gapMax + 30);
      if (x + dir * dx < w / 2 + 30 || x + dir * dx > WORLD_W - w / 2 - 30) dir = -dir;
      x = clamp(x + dir * dx, w / 2 + 30, WORLD_W - w / 2 - 30);
      prevW = w;
      addPlat(z, i, kind, x, y, w, kind === 'oneway' ? 16 : 20, { r: r(), path: true });
      ly = y; lx = x;
      var ir = r(), it = r();
      if (ir < MODES[mode].itemRate && kind !== 'bounce') {
        var pid = i * 1000 + n;
        if (!gotItems[pid]) pickups.push({ id: pid, type: it < 0.4 ? 'jump2' : it < 0.6 ? 'slow' : it < 0.8 ? 'stop' : 'back', x: x, y: y - 46, ph: it * 6 });
      }
      if (kind === 'bounce') { y -= 120; prevW = 240; ly = y; lx = x; }
      n++;
      // 寄り道の足場（広さを出す）
      if (r() < 0.45) {
        var sw = 90 + r() * 90;
        var sx = x + (r() < 0.5 ? -1 : 1) * ((w + sw) / 2 + 70 + r() * 250);
        if (sx < sw / 2 + 20 || sx > WORLD_W - sw / 2 - 20) sx = x - (sx - x);
        sx = clamp(sx, sw / 2 + 20, WORLD_W - sw / 2 - 20);
        var sk = r() < 0.5 ? 'normal' : pickKind(z, r, 1);
        if (sk === 'bounce' || sk === 'seesaw' || sk === 'spinner') sk = 'normal';
        if (Math.abs(sx - x) > (w + sw) / 2 + 40) addPlat(z, i, sk, sx, y - r() * 40, sw, sk === 'oneway' ? 16 : 20, { r: r(), side: true });
      }
      // 区間の名物（大きな固定の物）
      // 置き場所の候補だけ決め、区間を作り終えてから足場とぶつからない物だけ置く
      if (z.statics && z.statics.length && r() < 0.3) {
        var def = z.statics[Math.floor(r() * z.statics.length)];
        var ox = clamp(x + (r() < 0.5 ? -1 : 1) * (200 + r() * 180), 120, WORLD_W - 120);
        cands.push({ def: def, x: ox, y: y - 30 - r() * 40, a: (r() - 0.5) * 0.5 });
      }
    }
    // 名物: どの足場とも、横 70px・上 150px・下 60px 以上あけられる所だけ（足場をふさがない）
    var placed = 0;
    function fits(bb) {
      for (var k = 0; k < plats.length; k++) {
        var p = plats[k];
        if (p.zi < i - 1) continue;
        var ax = (p.mv ? p.mv.ax : 0) + 70, ay = (p.mv ? p.mv.ay : 0), hw = p.w / 2;
        if (bb.max.x > p.x0 - hw - ax && bb.min.x < p.x0 + hw + ax && bb.max.y > p.y0 - 150 - ay && bb.min.y < p.y0 + 60 + ay) return false;
      }
      for (k = 0; k < things.length; k++) {
        var o = things[k];
        if (o.type !== 'static') continue;
        var ob = o.body.bounds;
        if (bb.max.x > ob.min.x - 60 && bb.min.x < ob.max.x + 60 && bb.max.y > ob.min.y - 60 && bb.min.y < ob.max.y + 60) return false;
      }
      return bb.min.x > 10 && bb.max.x < WORLD_W - 10;
    }
    cands.forEach(function (c) {
      if (placed >= 3 || c.y < y1 + 260) return; // 次の区間の入口の足場に近すぎる
      var b = makeBody(c.def, c.x, c.y, { isStatic: true, friction: c.def.friction != null ? c.def.friction : 0.8, label: 'static' });
      if (!b) return;
      Body.setAngle(b, c.def.angle != null ? c.def.angle : c.a);
      // 横にずらしながら、足場をふさがない所を探す
      var offs = [0, 160, -160, 320, -320, 480, -480, 640, -640], ok = false, px = c.x;
      for (var t = 0; t < offs.length && !ok; t++) {
        var nx = c.x + offs[t];
        if (nx < 100 || nx > WORLD_W - 100) continue;
        Body.setPosition(b, { x: nx, y: c.y });
        if (fits(b.bounds)) ok = true;
      }
      if (!ok) return;
      placed++;
      Composite.add(world, b);
      things.push({ body: b, type: 'static', def: c.def, zone: z, zi: i, w: c.def.w, h: c.def.h, r: c.def.r, verts: b._lv });
    });
    walker.x = lx; walker.y = ly; walker.w = prevW; // 最後に置いた足場（ループを抜けた分の高さは捨てる）
    // てっぺん
    if (i === ZONES.length - 1 && lap === 0) {
      var gp = reachable(360, r);
      addPlat(z, i, 'normal', gp.x, gp.y, 360, 26, { goal: true, sign: 'てっぺん ' + GOAL_M + 'm' });
      walker.x = gp.x; walker.y = gp.y; walker.w = 360;
    }
  }

  // 前の足場（walker）から届く所に、幅 w の足場の位置を決める
  function reachable(w, r) {
    var dy = 66 + r() * 16;
    var dir = r() < 0.5 ? -1 : 1;
    var dx = ((walker.w || 200) + w) / 2 - 20 + r() * 50;
    if (walker.x + dir * dx < w / 2 + 30 || walker.x + dir * dx > WORLD_W - w / 2 - 30) dir = -dir;
    return { x: clamp(walker.x + dir * dx, w / 2 + 30, WORLD_W - w / 2 - 30), y: walker.y - dy };
  }

  function addPlat(z, zi, kind, x, y, w, h, data) {
    data = data || {};
    var opts = { isStatic: true, friction: 0.8, chamfer: { radius: Math.min(8, h / 2 - 1) }, label: 'plat' };
    if (kind === 'oneway') opts.collisionFilter = { category: CAT_ONEWAY, mask: CAT_PLAYER | CAT_PROP };
    if (kind === 'ice') { opts.friction = 0.01; }
    var b;
    if (kind === 'seesaw') {
      b = Bodies.rectangle(x, y, w, 16, { density: 0.0012, friction: 0.9, frictionAir: 0.04, label: 'plat', chamfer: { radius: 6 } });
      var c = Constraint.create({ pointA: { x: x, y: y }, bodyB: b, pointB: { x: 0, y: 0 }, length: 0, stiffness: 1 });
      Composite.add(world, [b, c]);
    } else {
      b = Bodies.rectangle(x, y, w, h, opts);
      Composite.add(world, b);
    }
    var p = { body: b, type: 'plat', kind: kind, zone: z, zi: zi, w: w, h: kind === 'seesaw' ? 16 : h, data: data, x0: x, y0: y };
    if (kind === 'moving') {
      var vert = data.r < 0.35;
      p.mv = { ax: vert ? 0 : 70 + data.r * 90, ay: vert ? 60 + data.r * 50 : 0, sp: 0.5 + data.r * 0.5, ph: data.r * 6.28 };
    }
    if (kind === 'spinner') p.spin = (data.r < 0.5 ? -1 : 1) * (0.35 + data.r * 0.4);
    if (kind === 'crumble') p.crumbleT = 0;
    b.plat = p;
    plats.push(p); things.push(p);
    // 置いてある物（近づいたら出す）
    if (!data.goal && kind !== 'bounce' && kind !== 'seesaw' && kind !== 'spinner' && (data.r * 7919 % 1) < 0.28) p.wantProp = true;
    return p;
  }

  function addStatic(z, zi, def, x, y, ang) {
    var b = makeBody(def, x, y, { isStatic: true, friction: def.friction != null ? def.friction : 0.8, label: 'static' });
    if (!b) return;
    if (def.angle != null) ang = def.angle;
    Body.setAngle(b, ang);
    Composite.add(world, b);
    var t = { body: b, type: 'static', def: def, zone: z, zi: zi, w: def.w, h: def.h, r: def.r, verts: b._lv };
    things.push(t);
  }

  function makeBody(def, x, y, opts) {
    opts.collisionFilter = opts.collisionFilter || { category: CAT_WORLD, mask: 0xffff };
    var b;
    if (def.shape === 'circle') b = Bodies.circle(x, y, def.r, opts);
    else if (def.shape === 'poly') {
      var lv = def.verts.map(function (v) { return { x: v.x, y: v.y }; });
      var off = M.Vertices.centre(lv);
      b = Bodies.fromVertices(x, y, [lv], opts);
      if (!b) return null;
      b._off = off; // 書き手の原点は物の中心から -off の所
      b._lv = def.verts;
    } else {
      if (def.chamfer) opts.chamfer = { radius: def.chamfer };
      b = Bodies.rectangle(x, y, def.w, def.h, opts);
    }
    return b;
  }

  function spawnProp(z, x, y, def) {
    def = def || z.props[Math.floor(fx() * z.props.length)];
    if (!def) return;
    var b = makeBody(def, x, y, {
      density: def.density || 0.0015, friction: def.friction != null ? def.friction : 0.5,
      restitution: def.restitution || 0.1, frictionAir: def.frictionAir || 0.005, label: 'prop',
      collisionFilter: { category: CAT_PROP, mask: CAT_WORLD | CAT_PLAYER | CAT_PROP | CAT_ONEWAY }
    });
    if (!b) return;
    Body.setAngle(b, fx() * 6.28);
    Body.setAngularVelocity(b, (fx() - 0.5) * 0.08);
    Composite.add(world, b);
    var t = { body: b, type: 'prop', def: def, zone: z, w: def.w, h: def.h, r: def.r, verts: b._lv, born: time };
    b.prop = t;
    props.push(t); things.push(t);
    trimProps();
  }

  function trimProps() {
    while (props.length > MAX_PROPS) {
      // いちばん遠い物から消す
      var far = 0, fd = -1;
      for (var i = 0; i < props.length; i++) {
        var d = Math.abs(props[i].body.position.y - player.position.y);
        if (d > fd) { fd = d; far = i; }
      }
      removeThing(props[far]);
    }
  }

  function removeThing(t) {
    Composite.remove(world, t.body);
    var i = things.indexOf(t); if (i >= 0) things.splice(i, 1);
    i = props.indexOf(t); if (i >= 0) props.splice(i, 1);
    i = plats.indexOf(t); if (i >= 0) plats.splice(i, 1);
  }

  // ---------- 衝突 ----------
  function onCollide(ev) {
    ev.pairs.forEach(function (pair) {
      var a = pair.bodyA.parent, b = pair.bodyB.parent;
      var other = a === player ? b : b === player ? a : null;
      // ばね
      [a, b].forEach(function (pb) {
        if (pb.plat && pb.plat.kind === 'bounce') {
          var o = pb === a ? b : a;
          if (o.isStatic) return;
          if (o.position.y < pb.position.y - 4) {
            pb.plat.boing = 1;
            if (o !== player) { Body.setVelocity(o, { x: o.velocity.x, y: -11 }); return; }
            // 主人公: 触れる少し前か、触れてから決まった秒数のうちにジャンプを押すと大ジャンプ
            if (time - pl.pressT <= SPRING_PRE) { bigSpring(pb.plat); }
            else {
              Body.setVelocity(player, { x: player.velocity.x, y: -SPRING_SMALL });
              pl.noCut = true; pl.springWin = MODES[mode].springWin; pl.springMax = pl.springWin; pl.springPad = pb.plat;
              GameHub.audio.beep(520, 0.06);
              puff(o.position.x, pb.position.y - 8, '#ff9ccf', 4); pl.squash = -0.3;
            }
          }
        }
      });
      if (!other) return;
      if (other.prop) {
        var rv = Math.hypot(other.velocity.x - player.velocity.x, other.velocity.y - player.velocity.y);
        if (rv > 4.5 && other.mass > 0.8) {
          pl.stun = Math.min(0.6, 0.15 + rv * 0.04);
          floatText(player.position.x, player.position.y - 30, pick(['わっ', 'きゃっ', 'ぽこっ', 'うわぁ']), '#ff5fa2');
          GameHub.audio.beep(300, 0.07);
          puff(player.position.x, player.position.y, '#fff', 5);
        }
      }
    });
  }

  var SPRING_PRE = 0.15, SPRING_SMALL = 6.5;
  function bigSpring(plat) {
    Body.setVelocity(player, { x: player.velocity.x, y: -BOUNCE });
    pl.noCut = true; pl.springWin = 0; pl.jbuf = 0; pl.pressT = -9;
    if (plat) plat.boing = 1;
    GameHub.audio.beep(880, 0.08); setTimeout(function () { GameHub.audio.beep(1320, 0.1); }, 60);
    puff(player.position.x, player.position.y + 15, '#ff9ccf', 10); pl.squash = -0.5;
    floatText(player.position.x, player.position.y - 34, 'びよーん！', '#ff5fa2');
  }
  // 足もとのすぐ下にばねがあるか（落ちながら早押ししたとき 2だんジャンプに化けないように）
  function springBelow() {
    if (player.velocity.y <= 0) return false;
    var fx0 = player.position.x, feet = player.position.y + 15;
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (p.kind !== 'bounce') continue;
      var b = p.body.position;
      if (Math.abs(b.x - fx0) < p.w / 2 + 14 && b.y - feet > -6 && b.y - feet < 60) return true;
    }
    return false;
  }

  // ---------- 案内の後ろで動くデモ ----------
  var demo = false, demoT = null, demoCd = 0, demoStuck = 0, demoBest = 0;
  function nextPathAbove(y) {
    var best = null;
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i], d = p.data;
      if (!d || !(d.path || d.rest) || p.kind === 'bounce' || p.kind === 'spinner' || p.kind === 'seesaw') continue;
      var py = p.body.position.y;
      if (py < y - 20 && (!best || py > best.body.position.y)) best = p;
    }
    return best;
  }
  function demoInput() {
    input.l = input.r = false;
    var g = pl.ground, y = player.position.y;
    if (g && (!demoT || plats.indexOf(demoT) < 0 || demoT.body.position.y > y - 20)) demoT = nextPathAbove(y);
    var t = demoT;
    if (!t) return;
    var tb = t.body.position, half = t.w / 2, dx = tb.x - player.position.x, feet = y + 15, ttop = tb.y - t.h / 2;
    var launchX = tb.x + (dx > 0 ? -1 : 1) * (half + 16);
    if (g) {
      var gx = g.position.x, gw = g.plat ? g.plat.w : 3000;
      var d = clamp(launchX, gx - gw / 2 + 6, gx + gw / 2 - 6) - player.position.x;
      if (Math.abs(d) > 5) { if (d > 0) input.r = true; else input.l = true; input.j = false; }
      else if (demoCd <= 0) { pl.jbuf = 0.14; pl.pressT = time; input.j = true; demoCd = 25; }
    } else {
      input.j = true;
      if (feet > ttop - 4 && Math.abs(dx) < half + 14) { if (dx > 0) input.l = true; else input.r = true; }
      else if (feet <= ttop - 4 || (player.velocity.y < 0 && Math.abs(dx) > half + 40)) { if (Math.abs(dx) > 6) { if (dx > 0) input.r = true; else input.l = true; } }
    }
    demoCd--;
    // 詰まったら次の足場へ（デモだけ）
    var h = heightM(y);
    if (h > demoBest) { demoBest = h; demoStuck = 0; } else demoStuck++;
    if (demoStuck > 60 * 4) { demoStuck = 0; Body.setPosition(player, { x: tb.x, y: tb.y - 40 }); Body.setVelocity(player, { x: 0, y: 0 }); }
  }
  function startDemo() {
    demo = true; demoT = null; demoBest = 0; demoStuck = 0;
    newWorld((Math.random() * 1e9) >>> 0);
    pickups = [];
    cam.x = player.position.x; cam.y = player.position.y - 100;
    pl.landH = 0; pl.airMinY = player.position.y; curZoneIdx = -1;
  }

  // ---------- 1 歩 ----------
  function step() {
    var prate = fxStop > 0 ? 0 : 1;
    ptime += STEP / 1000 * prate;
    var t = ptime;
    // 動く足場・回る足場
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (p.mv) {
        var nx = p.x0 + Math.sin(t * p.mv.sp + p.mv.ph) * p.mv.ax;
        var ny = p.y0 + Math.sin(t * p.mv.sp * 1.3 + p.mv.ph) * p.mv.ay;
        Body.setPosition(p.body, { x: nx, y: ny }, true);
      } else if (p.spin) {
        Body.setAngle(p.body, p.body.angle + p.spin * STEP / 1000 * prate, true);
      } else if (p.kind === 'seesaw') {
        var b = p.body;
        if (b.angle > 0.55) { Body.setAngle(b, 0.55); Body.setAngularVelocity(b, Math.min(0, b.angularVelocity) * -0.3); }
        if (b.angle < -0.55) { Body.setAngle(b, -0.55); Body.setAngularVelocity(b, Math.max(0, b.angularVelocity) * -0.3); }
        // ゆっくり水平に戻る
        Body.setAngularVelocity(b, b.angularVelocity - b.angle * 0.0015);
      }
      if (p.kind === 'oneway') {
        var top = p.body.position.y - p.h / 2;
        var feet = player.position.y + 15;
        var pass = feet > top + 6 || player.velocity.y < -0.5;
        p.body.collisionFilter.mask = pass ? CAT_PROP : (CAT_PLAYER | CAT_PROP);
      }
      if (p.boing) p.boing = Math.max(0, p.boing - 0.06);
    }
    // 主人公の操作
    if (demo) demoInput();
    var dir = (input.r ? 1 : 0) - (input.l ? 1 : 0);
    if (dir) pl.face = dir;
    var g = pl.ground, gv = 0;
    if (g) gv = g.velocity.x;
    var onIce = g && g.plat && g.plat.kind === 'ice';
    var a = pl.stun > 0 ? 0.03 : g ? (onIce ? 0.045 : 0.32) : 0.16;
    var target = dir * RUN + (g ? gv : 0);
    if (!g && !dir) target = player.velocity.x; // 空中で手を離したら慣性のまま
    var vx = player.velocity.x + (target - player.velocity.x) * a;
    var vy = player.velocity.y;
    // ばねに触れたあとの受付時間
    if (pl.springWin > 0) {
      pl.springWin = Math.max(0, pl.springWin - STEP / 1000);
      if (pl.jbuf > 0) { bigSpring(pl.springPad); vy = -BOUNCE; }
    }
    // ジャンプ（先行入力とコヨーテ）
    if (pl.jbuf > 0 && pl.coyote > 0 && pl.stun <= 0.2) {
      vy = -JUMP + Math.min(0, g ? g.velocity.y : 0);
      pl.jbuf = 0; pl.coyote = 0; pl.ground = null; pl.holdJump = true;
      pl.squash = -0.35;
      puff(player.position.x, player.position.y + 15, '#ffffff', 5);
      GameHub.audio.beep(620, 0.06);
    }
    else if (pl.jbuf > 0 && pl.airJump > 0 && pl.stun <= 0 && pl.coyote <= 0 && pl.springWin <= 0 && !springBelow() && fxJump2 > 0) {
      // 空中でもう 1 回（少し弱い）
      vy = -JUMP * 0.8; pl.jbuf = 0; pl.airJump = 0; pl.holdJump = true; pl.squash = -0.3;
      for (var q = 0; q < 6; q++) particles.push({ x: player.position.x, y: player.position.y + 12, vx: (fx() - 0.5) * 4, vy: fx() * 1.5, life: 0.5, max: 0.5, c: pick(['#ffd93d', '#ff9ec7', '#9fe3ff']), s: 3 + fx() * 2, star: true });
      GameHub.audio.beep(880, 0.05);
    }
    if (!input.j) pl.holdJump = false;
    if (vy >= 0) pl.noCut = false;
    if (vy < 0 && !pl.holdJump && !pl.noCut) vy += 0.42; // 短く押すと低く（ばねは別）
    if (vy > 15) vy = 15;
    Body.setVelocity(player, { x: vx, y: vy });

    Engine.update(engine, STEP);
    if (fxStop > 0) {
      for (var fi = 0; fi < frozen.length; fi++) {
        var fr = frozen[fi];
        if (!fr.b.prop) continue;
        Body.setPosition(fr.b, fr.p); Body.setAngle(fr.b, fr.a);
        Body.setVelocity(fr.b, { x: 0, y: 0 }); Body.setAngularVelocity(fr.b, 0);
      }
    }

    // 接地の判定
    var ground = null;
    var pairs = engine.pairs.list;
    for (var k = 0; k < pairs.length; k++) {
      var pr = pairs[k];
      if (!pr.isActive) continue;
      var A = pr.bodyA.parent, B = pr.bodyB.parent;
      if (A !== player && B !== player) continue;
      var o = A === player ? B : A;
      var col = pr.collision;
      for (var s = 0; s < col.supportCount; s++) {
        if (col.supports[s].y > player.position.y + 9) { ground = o; break; }
      }
      if (ground) break;
    }
    if (ground && player.velocity.y < -1 && !(ground.velocity && ground.velocity.y < -0.5)) ground = null;
    pl.ground = ground;
    // 崩れる足場
    if (ground && ground.plat && ground.plat.kind === 'crumble') {
      ground.plat.crumbleT += STEP / 1000;
      if (ground.plat.crumbleT > 1.0) crumble(ground.plat);
    }
    var dt = STEP / 1000;
    pl.coyote = ground ? 0.1 : Math.max(0, pl.coyote - dt);
    if (ground) pl.airJump = 1;
    pl.jbuf = Math.max(0, pl.jbuf - dt);
    pl.stun = Math.max(0, pl.stun - dt);
    if (!ground) pl.airMinY = Math.min(pl.airMinY, player.position.y);
    // 着地
    if (ground && !pl.wasGround) onLand(ground);
    pl.wasGround = !!ground;
    time += dt;
  }

  function doRespawn(i) {
    var rs = respawns[i];
    respawns.splice(i, 1);
    var np = addPlat(rs.z, rs.zi, 'crumble', rs.x, rs.y, rs.w, rs.h, rs.data);
    np.wantProp = false; np.pop = 1;
    puff(rs.x, rs.y, '#fff', 8);
  }
  // 戻り先の足もとの床が崩れて落ちていたら、すぐ元に戻す
  function restoreFloorAt(x, y) {
    var feet = y + 15;
    for (var i = respawns.length - 1; i >= 0; i--) {
      var rs = respawns[i];
      if (Math.abs(rs.x - x) < rs.w / 2 + 14 && Math.abs((rs.y - rs.h / 2) - feet) < 24) doRespawn(i);
    }
  }

  function crumble(p) {
    var b = p.body;
    Composite.remove(world, b);
    var nb = Bodies.rectangle(b.position.x, b.position.y, p.w, p.h, { density: 0.002, friction: 0.8, chamfer: { radius: 6 }, label: 'prop', collisionFilter: { category: CAT_PROP, mask: CAT_WORLD | CAT_PLAYER | CAT_PROP | CAT_ONEWAY } });
    Body.setAngle(nb, b.angle);
    Composite.add(world, nb);
    var i = plats.indexOf(p); if (i >= 0) plats.splice(i, 1);
    p.body = nb; p.crumbled = true; p.type = 'plat';
    nb.prop = p; nb.plat = null;
    p.def = null; props.push(p);
    respawns.push({ at: time + 5, z: p.zone, zi: p.zi, x: p.x0, y: p.y0, w: p.w, h: p.h, data: p.data });
    puff(b.position.x, b.position.y, '#d9b38c', 10);
    GameHub.audio.beep(180, 0.12);
  }

  function onLand(gb) {
    var hNow = heightM(player.position.y);
    var fell = pl.landH - hNow;
    var air = heightM(pl.airMinY) - hNow;
    if (fell >= 4) {
      floatText(player.position.x, player.position.y - 40, '-' + Math.round(fell) + 'm', '#7a8cff', 1.6);
      GameHub.audio.beep(220, 0.15);
    }
    if (air > 1 || fell > 1) { pl.squash = 0.4; puff(player.position.x, player.position.y + 15, '#fff', 4); }
    pl.landH = hNow; pl.airMinY = player.position.y;
    if (gb && (gb.plat || gb.label === 'floor' || gb.label === 'static')) {
      lastSafe = { x: player.position.x, y: player.position.y };
      safeRef = gb.plat && gb.plat.mv ? { p: gb.plat, ox: player.position.x - gb.position.x, oy: player.position.y - gb.position.y } : null;
      if (gb.plat && gb.plat.data && gb.plat.data.goal && !goalDone) onGoal();
    }
  }

  function onGoal() {
    goalDone = true; store.set('goal', true);
    bgmJingle('ori-tsuita');
    GameHub.audio.win();
    for (var i = 0; i < 40; i++) particles.push({ x: player.position.x, y: player.position.y - 20, vx: (fx() - 0.5) * 9, vy: -fx() * 9 - 2, life: 2, max: 2, c: pick(['#ff7eb6', '#ffd93d', '#7ee8fa', '#b28dff', '#8ff0a4']), s: 4 + fx() * 4, star: true });
    GameHub.overlay({ title: 'てっぺん！', big: GOAL_M + 'm', html: '<p>そらのてっぺんにとうちゃく！<br>この先もまだまだ続いています。</p>', buttons: [{ label: 'もっとのぼる', onClick: function () {} }] });
  }

  // ---------- 毎フレーム ----------
  function update(dt) {
    acc += Math.min(dt, 0.1) * (fxSlow > 0 ? 0.4 : 1);
    var n = 0;
    while (acc >= STEP / 1000 && n < 4) { step(); acc -= STEP / 1000; n++; }
    if (n === 4) acc = 0;
    var py = player.position.y;
    // 先の区間を作る
    ensureZones(zoneIdxAtY(py) + 1);
    // 落ちてくる物
    var zi = zoneIdxAtY(cam.y - view.h / 2);
    var z = zoneAt(zi);
    if (backCool > 0) {
      backCool = Math.max(0, backCool - dt);
      btnBack.classList.toggle('cool', backCool > 0);
      btnBack.querySelector('.cnt').textContent = backCool > 0 ? Math.ceil(backCool) + '' : (MODES[mode].unlimited ? '∞' : String(inv.back));
    }
    if (fxJump2 > 0) {
      fxJump2 -= dt;
      if (fxJump2 <= 0) { fxJump2 = 0; j2Cool = J2_COOL; }
      btnJ2.classList.add('on');
      btnJ2.querySelector('.cnt').textContent = Math.ceil(Math.max(0, fxJump2)) + '';
    } else if (j2Cool > 0) {
      j2Cool = Math.max(0, j2Cool - dt);
      btnJ2.classList.remove('on'); btnJ2.classList.toggle('cool', j2Cool > 0);
      if (j2Cool > 0) btnJ2.querySelector('.cnt').textContent = Math.ceil(j2Cool) + ''; else updateItemUI();
    }
    if (fxSlow > 0) { fxSlow -= dt; if (fxSlow <= 0) endSlow(); }
    if (fxStop > 0) { fxStop -= dt; if (fxStop <= 0) endStop(); }
    for (var pi = pickups.length - 1; pi >= 0; pi--) {
      var pk = pickups[pi];
      if (Math.abs(pk.x - player.position.x) < 26 && Math.abs(pk.y - player.position.y) < 30) {
        pickups.splice(pi, 1); gotItems[pk.id] = 1;
        if (!MODES[mode].unlimited) inv[pk.type] = Math.min(INV_MAX, inv[pk.type] + 1);
        floatText(pk.x, pk.y - 20, ITEMS[pk.type].name + ' +1', '#ff5fa2');
        for (var q = 0; q < 10; q++) particles.push({ x: pk.x, y: pk.y, vx: (fx() - 0.5) * 5, vy: (fx() - 0.8) * 4, life: 0.7, max: 0.7, c: ITEMS[pk.type].c, s: 3 + fx() * 3, star: true });
        GameHub.audio.good(); updateItemUI(); save();
      }
    }
    if (fxStop <= 0) dropT -= dt * (fxSlow > 0 ? 0.4 : 1);
    if (dropT <= 0 && z.props && z.props.length && py < -200) {
      var de = z.dropEvery || [2.5, 5];
      dropT = de[0] + fx() * (de[1] - de[0]);
      var sx = clamp(player.position.x + (fx() - 0.5) * view.w * 1.1, 60, WORLD_W - 60);
      spawnProp(z, sx, cam.y - view.h / 2 - 120);
    }
    // 置いてある物を近くで出す
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (p.wantProp && Math.abs(p.body.position.y - py) < 900 && p.zone.props && p.zone.props.length) {
        p.wantProp = false;
        var d = p.zone.props[Math.floor(rngFor(i * 31 + p.zi)() * p.zone.props.length)];
        spawnProp(p.zone, p.body.position.x + (fx() - 0.5) * p.w * 0.4, p.body.position.y - 60, d);
      }
    }
    // 崩れた足場を戻す（主人公が重なっていないとき）
    for (i = respawns.length - 1; i >= 0; i--) {
      var rs = respawns[i];
      if (time < rs.at) continue;
      if (Math.abs(player.position.x - rs.x) < rs.w / 2 + 20 && Math.abs(player.position.y - rs.y) < 40) continue;
      doRespawn(i);
    }
    // 遠く下に落ちた物を片付ける
    for (i = props.length - 1; i >= 0; i--) {
      var pb = props[i].body;
      if (pb.position.y > py + 1600 || pb.position.y > 200) removeThing(props[i]);
    }
    // カメラ
    var tx = player.position.x, ty = player.position.y - view.h * 0.12;
    cam.x += (tx - cam.x) * Math.min(1, dt * 6);
    cam.y += (ty - cam.y) * Math.min(1, dt * (ty > cam.y ? 9 : 5));
    cam.x = clamp(cam.x, view.w / 2 - 30, WORLD_W - view.w / 2 + 30);
    if (view.w > WORLD_W) cam.x = WORLD_W / 2;
    cam.y = Math.min(cam.y, 120 - view.h / 2);
    // 粒
    for (i = particles.length - 1; i >= 0; i--) {
      var q = particles[i];
      q.life -= dt; q.x += q.vx; q.y += q.vy; q.vy += 0.25; q.vx *= 0.97;
      if (q.life <= 0) particles.splice(i, 1);
    }
    for (i = floaters.length - 1; i >= 0; i--) {
      var f = floaters[i]; f.life -= dt; f.y -= 0.6;
      if (f.life <= 0) floaters.splice(i, 1);
    }
    pl.squash *= 0.85;
    pl.blink -= dt; if (pl.blink < -0.12) pl.blink = 2 + fx() * 3;
    // 表示
    var h = heightM(py);
    if (h > best && !demo) { best = h; }
    elH.textContent = h + 'm';
    elBest.textContent = best + 'm';
    var zNow = zoneIdxAtY(py - 20);
    if (zNow !== curZoneIdx) {
      if (curZoneIdx >= 0 && zNow > curZoneIdx && !demo) { GameHub.toast(zoneAt(zNow).name); GameHub.audio.good(); }
      curZoneIdx = zNow;
      elZone.textContent = zoneAt(zNow).name;
      bgmZone(zoneAt(zNow).key);
    }
    saveT -= dt;
    if (saveT <= 0) { saveT = 3; save(); }
  }

  // ---------- アイテム ----------
  function useItem(k, quiet) {
    if (!MODES[mode].unlimited) {
      if (inv[k] <= 0) { if (!quiet) { GameHub.toast(ITEMS[k].name + 'がありません'); GameHub.audio.bad(); } return false; }
      inv[k]--;
    }
    updateItemUI(); save();
    return true;
  }
  function startJump2() {
    if (fxJump2 > 0 || j2Cool > 0) { GameHub.audio.bad(); return; }
    if (!useItem('jump2')) return;
    fxJump2 = J2_SEC;
    floatText(player.position.x, player.position.y - 40, '2だんジャンプ 5びょう', '#e0a800', 1.2);
    GameHub.audio.beep(760, 0.1);
  }
  function startSlow() {
    if (fxSlow > 0 || fxStop > 0 || !useItem('slow')) return;
    fxSlow = SLOW_SEC; bgmRate(0.6);
    floatText(player.position.x, player.position.y - 40, 'スロー', '#4fb8ff', 1.2);
    GameHub.audio.beep(440, 0.2);
  }
  function endSlow() {
    fxSlow = 0; bgmRate(1);
  }
  function startStop() {
    if (fxStop > 0 || !useItem('stop')) return;
    if (fxSlow > 0) endSlow();
    fxStop = STOP_SEC; bgmPause(true);
    frozen = props.map(function (t) { return { b: t.body, p: { x: t.body.position.x, y: t.body.position.y }, a: t.body.angle }; });
    floatText(player.position.x, player.position.y - 40, 'ストップ！', '#8a6cff', 1.2);
    GameHub.audio.beep(330, 0.25);
  }
  function endStop() {
    fxStop = 0; bgmPause(false);
    frozen.forEach(function (f) { M.Sleeping.set(f.b, false); });
    frozen = [];
  }
  function warpTo(x, y, label) {
    restoreFloorAt(x, y);
    puff(player.position.x, player.position.y, '#5fd68a', 10);
    Body.setPosition(player, { x: x, y: y - 4 });
    Body.setVelocity(player, { x: 0, y: 0 });
    pl.stun = 0; pl.airMinY = player.position.y; pl.landH = heightM(player.position.y);
    for (var q = 0; q < 12; q++) particles.push({ x: x, y: y, vx: (fx() - 0.5) * 5, vy: (fx() - 0.7) * 4, life: 0.7, max: 0.7, c: pick(['#5fd68a', '#fff', '#ffd93d']), s: 3 + fx() * 3, star: true });
    floatText(x, y - 36, label, '#2fae62', 1.2);
    GameHub.audio.beep(660, 0.08); setTimeout(function () { GameHub.audio.beep(990, 0.12); }, 80);
  }
  function safePos() {
    // 動く足場の上なら、いまの足場の位置から
    if (safeRef && plats.indexOf(safeRef.p) >= 0) return { x: safeRef.p.body.position.x + safeRef.ox, y: safeRef.p.body.position.y + safeRef.oy };
    return lastSafe;
  }
  var BACK_COOL = 2, backCool = 0, flagRef = null;
  function flagPos() {
    if (flagRef && plats.indexOf(flagRef.p) >= 0) { flag.x = flagRef.p.body.position.x + flagRef.ox; flag.y = flagRef.p.body.position.y + flagRef.oy; }
    return flag;
  }
  function useBack() {
    if (backCool > 0) { GameHub.audio.bad(); return; }
    var g = !!pl.ground;
    if (flag) flagPos();
    var belowFlag = flag && player.position.y > flag.y + 2 * PX;
    if (flag && (belowFlag || !g)) {
      if (!useItem('back')) return;
      warpTo(flag.x, flag.y, 'はたへ もどった');
      backCool = BACK_COOL;
    } else if (!g) {
      var sp = safePos();
      if (!sp || !useItem('back')) return;
      warpTo(sp.x, sp.y, 'もどった');
      backCool = BACK_COOL;
    } else {
      var gp = pl.ground.plat;
      flag = { x: player.position.x, y: player.position.y };
      flagRef = gp && gp.mv ? { p: gp, ox: flag.x - gp.body.position.x, oy: flag.y - gp.body.position.y } : null;
      backCool = 0.6;
      floatText(flag.x, flag.y - 40, 'はたを たてた', '#2fae62', 1);
      GameHub.audio.beep(520, 0.08);
      save();
    }
  }
  var elMode = document.getElementById('mode-name');
  var btnSlow = document.getElementById('btn-slow'), btnStop = document.getElementById('btn-stop'), btnJ2 = document.getElementById('btn-j2'), btnBack = document.getElementById('btn-back');
  function updateItemUI() {
    var u = MODES[mode].unlimited;
    function lab(k) { return u ? '∞' : String(inv[k]); }
    btnSlow.querySelector('.cnt').textContent = lab('slow');
    btnStop.querySelector('.cnt').textContent = lab('stop');
    btnBack.querySelector('.cnt').textContent = lab('back');
    btnBack.classList.toggle('empty', !u && inv.back <= 0);
    if (fxJump2 <= 0 && j2Cool <= 0) btnJ2.querySelector('.cnt').textContent = lab('jump2');
    btnJ2.classList.toggle('empty', !u && inv.jump2 <= 0 && fxJump2 <= 0);
    btnSlow.classList.toggle('empty', !u && inv.slow <= 0);
    btnStop.classList.toggle('empty', !u && inv.stop <= 0);
  }
  GameHub.onTap(btnJ2, function () { startJump2(); });
  GameHub.onTap(btnSlow, function () { startSlow(); });
  GameHub.onTap(btnStop, function () { startStop(); });
  GameHub.onTap(btnBack, function () { useBack(); });

  function heightM(y) { return Math.max(0, Math.round((-y - 15) / PX)); }

  function save() {
    if (demo) return;
    store.set('seed', seed);
    store.set('best_' + mode, best);
    store.set('inv', inv);
    store.set('flag', flag);
    store.set('got', Object.keys(gotItems).map(Number));
    if (lastSafe) store.set('pos', lastSafe);
  }

  // ---------- 描く ----------
  function draw() {
    var W = view.w, H = view.h;
    ctx.setTransform(view.dpr * view.scale, 0, 0, view.dpr * view.scale, 0, 0);
    // 空
    var mTop = -(cam.y) / PX;
    var zf = Math.max(0, mTop / ZONE_M);
    var zi = Math.floor(zf), frac = zf - zi;
    var blend = clamp((frac - 0.85) / 0.15, 0, 1);
    var zA = zoneAt(zi), zB = zoneAt(zi + 1);
    var s0 = lerpColor(zA.sky[0], zB.sky[0], blend), s1 = lerpColor(zA.sky[1], zB.sky[1], blend);
    var gr = ctx.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, s0); gr.addColorStop(1, s1);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    var v = { x: cam.x, y: cam.y, w: W, h: H, m: mTop, t: time };
    drawDecor(zA, v, 1 - blend);
    if (blend > 0) drawDecor(zB, v, blend);
    // 世界
    ctx.save();
    ctx.translate(W / 2 - cam.x, H / 2 - cam.y);
    var top = cam.y - H / 2 - 120, bot = cam.y + H / 2 + 120, lft = cam.x - W / 2 - 200, rgt = cam.x + W / 2 + 200;
    // 壁
    drawWalls(top, bot);
    for (var i = 0; i < things.length; i++) {
      var t = things[i], b = t.body;
      var x = b.position.x, y = b.position.y;
      if (y < top - 200 || y > bot + 200 || x < lft - 300 || x > rgt + 300) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(b.angle);
      try {
        if (t.type === 'floor') drawFloor(t);
        else if (t.type === 'plat') drawPlat(t);
        else drawObj(t);
      } catch (e) { ctx.restore(); ctx.save(); }
      ctx.restore();
      if (t.type === 'plat' && t.kind === 'seesaw' && !t.crumbled) drawPivot(t);
      if (t.type === 'plat' && t.data && t.data.sign && !t.crumbled) drawSign(t);
    }
    drawPickups();
    if (flag) { flagPos(); drawFlag(flag.x, flag.y + 15); }
    if (pl.springWin > 0) {
      var k = pl.springWin / pl.springMax;
      ctx.strokeStyle = 'rgba(255,95,162,' + (0.35 + 0.5 * k) + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(player.position.x, player.position.y, 18 + 26 * k, 0, 6.28); ctx.stroke();
      ctx.font = '900 16px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#fff';
      ctx.strokeText('いま！', player.position.x, player.position.y - 32); ctx.fillStyle = '#ff5fa2'; ctx.fillText('いま！', player.position.x, player.position.y - 32);
    }
    drawPlayer();
    for (i = 0; i < particles.length; i++) {
      var q = particles[i];
      ctx.globalAlpha = Math.max(0, q.life / q.max);
      ctx.fillStyle = q.c;
      if (q.star) star(q.x, q.y, q.s, q.life * 4);
      else { ctx.beginPath(); ctx.arc(q.x, q.y, q.s * (0.5 + q.life / q.max * 0.5), 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < floaters.length; i++) {
      var f = floaters[i];
      ctx.globalAlpha = Math.min(1, f.life * 2);
      ctx.font = '900 ' + (f.big ? 26 : 18) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.strokeText(f.s, f.x, f.y);
      ctx.fillStyle = f.c; ctx.fillText(f.s, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    if (fxSlow > 0 || fxStop > 0) {
      var a = Math.min(1, (fxSlow > 0 ? fxSlow : fxStop) * 2);
      ctx.fillStyle = fxStop > 0 ? 'rgba(140,110,255,' + (0.14 * a) + ')' : 'rgba(80,180,255,' + (0.12 * a) + ')';
      ctx.fillRect(0, 0, W, H);
      // 残り時間の帯
      var left = fxStop > 0 ? fxStop / STOP_SEC : fxSlow / SLOW_SEC;
      ctx.fillStyle = fxStop > 0 ? '#8a6cff' : '#4fb8ff';
      ctx.fillRect(0, H - 6, W * left, 6);
    }
    // 落ちてくる物の予告（画面上端）
    for (i = 0; i < props.length; i++) {
      var pb = props[i].body;
      if (pb.position.y < cam.y - H / 2 - 10 && pb.position.y > cam.y - H / 2 - 400 && pb.velocity.y > 0) {
        var sx = pb.position.x - cam.x + W / 2;
        ctx.fillStyle = 'rgba(255,95,162,.85)';
        ctx.beginPath(); ctx.moveTo(sx - 8, 4); ctx.lineTo(sx + 8, 4); ctx.lineTo(sx, 16); ctx.closePath(); ctx.fill();
      }
    }
  }

  function drawPickups() {
    for (var i = 0; i < pickups.length; i++) {
      var p = pickups[i];
      if (Math.abs(p.y - cam.y) > view.h) continue;
      var y = p.y + Math.sin(time * 2.5 + p.ph) * 4, c = ITEMS[p.type].c;
      ctx.save(); ctx.translate(p.x, y);
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 6.28); ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = c; ctx.strokeStyle = c;
      drawItemIcon(ctx, p.type);
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(-6, -7, 3, 0, 6.28); ctx.fill();
      ctx.restore();
    }
  }
  function drawFlag(x, y) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#b07d4f'; ctx.fillRect(-1.5, -44, 3, 44);
    var wv = Math.sin(time * 4) * 3;
    ctx.fillStyle = '#5fd68a';
    ctx.beginPath(); ctx.moveTo(1, -44); ctx.quadraticCurveTo(14, -42 + wv, 24, -38); ctx.quadraticCurveTo(14, -32 - wv, 1, -30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(10, -37, 3, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#ffd93d'; ctx.beginPath(); ctx.arc(0, -46, 3.5, 0, 6.28); ctx.fill();
    ctx.restore();
  }
  function drawItemIcon(c, type) {
    if (type === 'back') {
      c.fillRect(-5, -8, 2.5, 16);
      c.beginPath(); c.moveTo(-2.5, -8); c.lineTo(7, -4.5); c.lineTo(-2.5, -1); c.closePath(); c.fill();
      return;
    }
    if (type === 'jump2') { // はね
      [-1, 1].forEach(function (s) { c.beginPath(); c.ellipse(s * 5, 0, 6, 3.5, s * -0.5, 0, 6.28); c.fill(); c.beginPath(); c.ellipse(s * 4, 4, 4, 2.5, s * -0.3, 0, 6.28); c.fill(); });
    } else if (type === 'slow') { // とけい
      c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 8, 0, 6.28); c.stroke();
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -5); c.moveTo(0, 0); c.lineTo(4, 2); c.stroke();
    } else { // 一時停止
      c.fillRect(-6, -7, 4, 14); c.fillRect(2, -7, 4, 14);
    }
  }

  function drawDecor(z, v, alpha) {
    if (!z.decor || alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha = alpha;
    try { z.decor(ctx, v); } catch (e) { if (!z._warned) { z._warned = 1; console.error(z.key, e); } }
    ctx.restore();
  }

  function drawWalls(top, bot) {
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.fillRect(-60, top, 60, bot - top);
    ctx.fillRect(WORLD_W, top, 60, bot - top);
  }

  function drawFloor(t) {
    var w = t.w, h = t.h;
    ctx.fillStyle = '#9be37a'; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = '#c6f5a6'; ctx.fillRect(-w / 2, -h / 2, w, 10);
    ctx.fillStyle = '#7cc95e';
    for (var x = -w / 2; x < w / 2; x += 40) { ctx.beginPath(); ctx.arc(x + 20, -h / 2 + 30, 6, 0, 6.28); ctx.fill(); }
  }

  function drawPlat(p) {
    var z = p.zone, w = p.w, h = p.h;
    var info = { kind: p.crumbled ? 'crumble' : p.kind, w: w, h: h, t: time, crumble: p.crumbleT ? Math.min(1, p.crumbleT) : 0, boing: p.boing || 0, rest: !!(p.data && p.data.rest), goal: !!(p.data && p.data.goal), seed: p.data ? p.data.r || 0 : 0 };
    if (info.crumble > 0.3 && !p.crumbled) ctx.translate((fx() - 0.5) * 3 * info.crumble, 0);
    if (info.goal) { defaultPlat(info, { fill: '#ffd93d', top: '#fff6b0', line: '#e0a800' }); return; }
    if (z.drawPlatform) {
      try { if (z.drawPlatform(ctx, info) === true) return; } catch (e) { if (!z._warnP) { z._warnP = 1; console.error(z.key, e); } }
    }
    defaultPlat(info, z.ground || {});
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function defaultPlat(info, col) {
    var w = info.w, h = info.h, k = info.kind;
    var fill = col.fill || '#ff9ec7', topc = col.top || '#fff', line = col.line || '#c2457f';
    if (k === 'oneway') {
      ctx.fillStyle = 'rgba(255,255,255,.95)';
      for (var i = 0; i < Math.ceil(w / 26); i++) { ctx.beginPath(); ctx.arc(-w / 2 + 13 + i * 26, 0, 13, 0, 6.28); ctx.fill(); }
      ctx.fillStyle = 'rgba(200,220,255,.6)'; rr(-w / 2, 2, w, 8, 4); ctx.fill();
      return;
    }
    if (k === 'bounce') {
      var sq = info.boing * 6;
      ctx.strokeStyle = '#ff5fa2'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (i = 0; i <= 6; i++) ctx.lineTo((i % 2 ? 10 : -10), -h / 2 + 4 + sq + i * (h + 6 - sq) / 6);
      ctx.stroke();
      ctx.fillStyle = '#ff7eb6'; rr(-w / 2, -h / 2 - 4 + sq, w, 9, 5); ctx.fill();
      ctx.fillStyle = '#fff'; rr(-w / 2 + 6, -h / 2 - 3 + sq, w - 12, 3, 2); ctx.fill();
      return;
    }
    if (k === 'ice') { fill = '#bfe9ff'; topc = '#f2fbff'; line = '#7cc6ee'; }
    if (k === 'crumble') { fill = '#e8c39e'; topc = '#f7e3cc'; line = '#b07d4f'; }
    if (k === 'seesaw') { fill = '#ffcf6e'; topc = '#fff1c9'; line = '#d39a2a'; }
    if (k === 'spinner') { fill = '#b8a2ff'; topc = '#e6dcff'; line = '#7d63d6'; }
    ctx.fillStyle = line; rr(-w / 2, -h / 2 + 3, w, h, 8); ctx.fill();
    ctx.fillStyle = fill; rr(-w / 2, -h / 2, w, h, 8); ctx.fill();
    ctx.fillStyle = topc; rr(-w / 2 + 3, -h / 2 + 2, w - 6, Math.min(6, h / 3), 4); ctx.fill();
    if (k === 'crumble') {
      ctx.strokeStyle = line; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.moveTo(-w * 0.2, -h / 2); ctx.lineTo(-w * 0.1, 0); ctx.lineTo(-w * 0.18, h / 2);
      ctx.moveTo(w * 0.25, -h / 2); ctx.lineTo(w * 0.15, h * 0.1); ctx.stroke();
    }
    if (k === 'moving') {
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.moveTo(-8, 2); ctx.lineTo(-14, 6); ctx.lineTo(-8, 10); ctx.fill();
      ctx.beginPath(); ctx.moveTo(8, 2); ctx.lineTo(14, 6); ctx.lineTo(8, 10); ctx.fill();
    }
  }

  function drawPivot(p) {
    ctx.fillStyle = '#d39a2a';
    ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x0 - 14, p.y0 + 26); ctx.lineTo(p.x0 + 14, p.y0 + 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x0, p.y0, 3, 0, 6.28); ctx.fill();
  }

  function drawSign(p) {
    var b = p.body, x = b.position.x - p.w / 2 + 40, y = b.position.y - p.h / 2;
    ctx.fillStyle = '#b07d4f'; ctx.fillRect(x - 3, y - 46, 6, 46);
    ctx.font = '800 13px system-ui, sans-serif';
    var tw = ctx.measureText(p.data.sign).width + 18;
    ctx.fillStyle = p.data.goal ? '#ffd93d' : '#fff';
    rr(x - 10, y - 66, tw, 26, 9); ctx.fill();
    ctx.strokeStyle = '#ff9ec7'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#d14a8b'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(p.data.sign, x - 1, y - 53);
    ctx.textBaseline = 'alphabetic';
  }

  function drawObj(t) {
    var d = t.def;
    if (!d) { defaultPlat({ kind: 'crumble', w: t.w, h: t.h }, {}); return; }
    if (t.body._off) ctx.translate(-t.body._off.x, -t.body._off.y);
    var o = { w: d.w, h: d.h, r: d.r, verts: t.verts, t: time, vx: t.body.velocity.x, vy: t.body.velocity.y, sleeping: t.body.isSleeping };
    if (d.draw) d.draw(ctx, o);
    else {
      ctx.fillStyle = d.color || '#ffd93d';
      if (d.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, d.r, 0, 6.28); ctx.fill(); }
      else if (d.shape === 'poly') { ctx.beginPath(); t.verts.forEach(function (v, i) { i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y); }); ctx.closePath(); ctx.fill(); }
      else { rr(-d.w / 2, -d.h / 2, d.w, d.h, d.chamfer || 4); ctx.fill(); }
    }
  }

  // 主人公「ぽこ」: まるいおもちのうさぎ
  function drawPlayer() {
    var x = player.position.x, y = player.position.y + 2;
    var vy = player.velocity.y;
    var sq = pl.squash + (pl.ground ? 0 : clamp(-vy * 0.02, -0.15, 0.15));
    var sx = 1 + sq * 0.5, sy = 1 - sq * 0.5;
    ctx.save();
    ctx.translate(x, y + 14);
    ctx.scale(sx, sy);
    ctx.translate(0, -14);
    // 影
    // 耳
    var ear = pl.ground ? 0 : clamp(vy * 0.04, -0.4, 0.4);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#f2a3c4'; ctx.lineWidth = 2;
    [-1, 1].forEach(function (s) {
      ctx.save(); ctx.translate(s * 6, -12); ctx.rotate(s * (0.25 + ear));
      ctx.beginPath(); ctx.ellipse(0, -9, 4.5, 10, 0, 0, 6.28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffc2dc'; ctx.beginPath(); ctx.ellipse(0, -9, 2, 6.5, 0, 0, 6.28); ctx.fill();
      ctx.restore();
    });
    // 2だんジャンプ中は小さなはね
    if (fxJump2 > 0) {
      var fl = Math.sin(time * 18) * 0.35, blink = fxJump2 < 1.2 && Math.floor(time * 8) % 2;
      if (!blink) {
        ctx.fillStyle = '#fff6c2'; ctx.strokeStyle = '#ffc93d'; ctx.lineWidth = 1.5;
        [-1, 1].forEach(function (sd) {
          ctx.save(); ctx.translate(sd * 13, 2); ctx.rotate(sd * (0.5 + fl));
          ctx.beginPath(); ctx.ellipse(sd * 7, 0, 9, 5, 0, 0, 6.28); ctx.fill(); ctx.stroke();
          ctx.restore();
        });
      }
    }
    // からだ
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(0, 1, 15, 15, 0, 0, 6.28); ctx.fill(); ctx.stroke();
    // 顔
    var fxo = pl.face * 3;
    ctx.fillStyle = '#ffb3d1';
    ctx.beginPath(); ctx.ellipse(-8 + fxo, 5, 3.5, 2.2, 0, 0, 6.28); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8 + fxo, 5, 3.5, 2.2, 0, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#4a3040';
    if (pl.stun > 0) {
      ctx.lineWidth = 2; ctx.strokeStyle = '#4a3040';
      [-5, 5].forEach(function (ex) { ctx.beginPath(); ctx.moveTo(ex + fxo - 2.5, -1); ctx.lineTo(ex + fxo + 2.5, 2); ctx.moveTo(ex + fxo + 2.5, -1); ctx.lineTo(ex + fxo - 2.5, 2); ctx.stroke(); });
    } else if (pl.blink < 0) {
      ctx.fillRect(-7 + fxo, 0, 4, 1.5); ctx.fillRect(3 + fxo, 0, 4, 1.5);
    } else {
      ctx.beginPath(); ctx.ellipse(-5 + fxo, 0, 2.2, 3, 0, 0, 6.28); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5 + fxo, 0, 2.2, 3, 0, 0, 6.28); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-4.3 + fxo, -1, 0.9, 0, 6.28); ctx.fill();
      ctx.beginPath(); ctx.arc(5.7 + fxo, -1, 0.9, 0, 6.28); ctx.fill();
    }
    ctx.strokeStyle = '#4a3040'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(fxo, 4, 2, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
  }

  function star(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.sin(a) * rad, -Math.cos(a) * rad); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  function puff(x, y, c, n) {
    for (var i = 0; i < n; i++) particles.push({ x: x, y: y, vx: (fx() - 0.5) * 3, vy: -fx() * 1.5, life: 0.5, max: 0.5, c: c, s: 3 + fx() * 3 });
  }
  function floatText(x, y, s, c, life) { floaters.push({ x: x, y: y, s: s, c: c, life: life || 1, big: !!life }); }

  // ---------- 道具 ----------
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(a) { return a[Math.floor(fx() * a.length)]; }
  function centroid(vs) { var x = 0, y = 0; vs.forEach(function (v) { x += v.x; y += v.y; }); return { x: x / vs.length, y: y / vs.length }; }
  function hexRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join(''); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function lerpColor(a, b, t) {
    if (t <= 0) return a; if (t >= 1) return b;
    var A = hexRgb(a), B = hexRgb(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')';
  }
  function fallbackZone() {
    return { key: 'plain', name: 'はじまり', sky: ['#ffd6ea', '#fff4d6'], mix: { normal: 5, oneway: 1, bounce: 1, moving: 1 }, props: [{ shape: 'box', w: 40, h: 40, color: '#ffd93d' }, { shape: 'circle', r: 20, color: '#7ee8fa' }] };
  }

  // ---------- 画面の大きさ ----------
  function layout() {
    var main = stage.parentElement.getBoundingClientRect();
    var w = Math.floor(main.width), h = Math.floor(main.height);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    stage.style.width = w + 'px'; stage.style.height = h + 'px';
    var scale = Math.min(w / 440, h / 600);
    view = { w: w / scale, h: h / scale, scale: scale, dpr: dpr, cssW: w, cssH: h };
    if (engine) draw();
  }
  GameHub.onResize(layout);

  // ---------- ボタンの調整（端末ごと） ----------
  (function () {
    var ctl = document.querySelector('.app-controls');
    var DEF = { lrw: 66, lrh: 62, lrgap: 10, lrleft: 0, jw: 120, swap: false };
    var cfg = Object.assign({}, DEF, store.get('buttons', {}));
    var keys = ['lrw', 'lrh', 'lrgap', 'lrleft', 'jw'];
    function apply() {
      keys.forEach(function (k) {
        ctl.style.setProperty('--' + k, cfg[k] + 'px');
        var inp = document.getElementById('adj-' + k), out = document.getElementById('out-' + k);
        if (inp) inp.value = cfg[k];
        if (out) out.textContent = cfg[k];
      });
      ctl.classList.toggle('swap', !!cfg.swap);
      var sw = document.getElementById('adj-swap'); if (sw) sw.checked = !!cfg.swap;
      layout();
    }
    keys.forEach(function (k) {
      var inp = document.getElementById('adj-' + k);
      if (!inp) return;
      inp.addEventListener('input', function () { cfg[k] = Number(inp.value); apply(); store.set('buttons', cfg); });
    });
    var sw = document.getElementById('adj-swap');
    if (sw) sw.addEventListener('change', function () { cfg.swap = sw.checked; apply(); store.set('buttons', cfg); });
    var rs = document.getElementById('adj-reset');
    if (rs) rs.addEventListener('click', function () { cfg = Object.assign({}, DEF); apply(); store.set('buttons', cfg); });
    apply();
  })();

  // ---------- 操作 ----------
  // 指の操作は「いま画面に触れている指の一覧」から毎回押し状態を決め直す。
  // iPhone の Safari はボタンごとの pointerup / touchend を取りこぼすことがあり（ずっと押されたまま）、
  // 2 本目の指で 1 本目が cancel されること（ジャンプ中に ◀▶ が効かない）もあるため。
  var padBtns = { l: document.getElementById('btn-l'), r: document.getElementById('btn-r'), j: document.getElementById('btn-j') };
  var padArea = document.querySelector('.app-controls');
  var touchHeld = { l: false, r: false, j: false };
  function setHeld(k, on) {
    if (touchHeld[k] === on) return;
    touchHeld[k] = on;
    padBtns[k].classList.toggle('pressed', on);
    input[k] = on;
    if (on && k === 'j') { pl.jbuf = 0.14; pl.pressT = time; }
  }
  function padFromTouches(list) {
    var want = { l: false, r: false, j: false }, rects = {}, k;
    for (k in padBtns) rects[k] = padBtns[k].getBoundingClientRect();
    for (var i = 0; i < list.length; i++) {
      var t = list[i], best = null, bd = 1e9;
      for (k in rects) {
        var b = rects[k], m = 10;
        if (t.clientX < b.left - m || t.clientX > b.right + m || t.clientY < b.top - m * 2 || t.clientY > b.bottom + m) continue;
        var d = Math.abs(t.clientX - (b.left + b.right) / 2);
        if (d < bd) { bd = d; best = k; }
      }
      if (best) want[best] = true;
    }
    for (k in want) setHeld(k, want[k]);
  }
  function padTouch(e) {
    if (e.cancelable) e.preventDefault();
    padFromTouches(e.touches);
  }
  ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (ev) { padArea.addEventListener(ev, padTouch, { passive: false }); });
  // 取りこぼしの保険: 画面のどこかで指が離れたら、残っている指で決め直す
  document.addEventListener('touchend', function (e) { padFromTouches(e.touches); }, true);
  document.addEventListener('touchcancel', function (e) { padFromTouches(e.touches); }, true);
  // マウス（PC）はボタンごと
  Object.keys(padBtns).forEach(function (k) {
    var b = padBtns[k];
    b.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; b.setPointerCapture && b.setPointerCapture(e.pointerId); setHeld(k, true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { b.addEventListener(ev, function (e) { if (e.pointerType === 'mouse') setHeld(k, false); }); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });
  function padReleaseAll() { setHeld('l', false); setHeld('r', false); setHeld('j', false); }
  document.addEventListener('keydown', function (e) { if (e.key === 'q' || e.key === 'Q') startSlow(); if (e.key === 'e' || e.key === 'E') startStop(); if (e.key === 'r' || e.key === 'R') useBack(); if (e.key === 'f' || e.key === 'F') startJump2(); });
  var keyMap = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ' ': 'j', ArrowUp: 'j', w: 'j', W: 'j' };
  document.addEventListener('keydown', function (e) {
    var k = keyMap[e.key]; if (!k) return;
    e.preventDefault();
    if (k === 'j' && !e.repeat) { pl.jbuf = 0.14; pl.pressT = time; }
    input[k] = true;
  });
  document.addEventListener('keyup', function (e) { var k = keyMap[e.key]; if (k) input[k] = false; });
  window.addEventListener('blur', function () { padReleaseAll(); input.l = input.r = input.j = false; });

  // ---------- 始める ----------
  function start(fresh) {
    var s = fresh ? (Math.random() * 1e9) >>> 0 : store.get('seed', null);
    if (s == null) { s = (Math.random() * 1e9) >>> 0; fresh = true; }
    mode = store.get('mode', 'normal');
    if (!MODES[mode]) mode = 'normal';
    if (fresh) { gotItems = {}; inv = JSON.parse(JSON.stringify(MODES[mode].start)); }
    else {
      gotItems = {}; store.get('got', []).forEach(function (id) { gotItems[id] = 1; });
      inv = store.get('inv', null) || JSON.parse(JSON.stringify(MODES[mode].start));
      if (inv.back == null) inv.back = MODES[mode].start.back;
    }
    newWorld(s);
    best = store.get('best_' + mode, mode === 'normal' ? store.get('best', 0) : 0);
    goalDone = store.get('goal', false);
    var pos = fresh ? null : store.get('pos', null);
    if (fresh) store.set('pos', null);
    if (pos && pos.y < -40) {
      ensureZones(zoneIdxAtY(pos.y) + 1);
      Body.setPosition(player, { x: pos.x, y: pos.y - 6 });
      Body.setVelocity(player, { x: 0, y: 0 });
      cam.x = pos.x; cam.y = pos.y - 100;
    }
    pl.landH = heightM(player.position.y); pl.airMinY = player.position.y;
    curZoneIdx = -1;
    lastSafe = { x: player.position.x, y: player.position.y }; safeRef = null;
    flag = fresh ? null : store.get('flag', null); flagRef = null; backCool = 0;
    elMode.textContent = MODES[mode].name; elMode.className = 'mode-tag ' + mode;
    updateItemUI();
    save();
  }

  // ---------- おんがく（music/player.js。面ごとの曲、音色は面が変わるたびにランダム） ----------
  var BGM = { candy: 'ori-pyonpyon', toybox: 'ori-omochabako', garden: 'ori-ohanabatake', town: 'ori-nekomachi', beach: 'ori-natsuumi', clouds: 'ori-kumonooshiro', snow: 'ori-yukinokuni', machine: 'ori-haguruma', ghost: 'ori-yoru-no-mori', space: 'ori-hoshizora' };
  var BGM_INSTS = ['musicbox', 'chip', 'piano', 'flute', 'bell'];
  var hasMusic = !!window.Music;
  var bgm = { ready: false, key: null, song: null, inst: null, vol: store.get('bgmVol', 50), muted: store.get('bgmMuted', false), holds: {}, jingle: false, rate: 1, timer: 0 };
  var bgmBtn = document.getElementById('bgm-btn'), bgmInstBox = document.getElementById('bgm-insts'), bgmVol = document.getElementById('bgm-vol'), bgmVolOut = document.getElementById('bgm-vol-out');
  function bgmApplyVol() { if (!hasMusic) return; Music.setVolume(bgm.vol / 100 * 0.8); Music.setMuted(bgm.muted); bgmBtn.classList.toggle('off', bgm.muted); bgmVol.value = bgm.vol; bgmVolOut.textContent = bgm.vol; }
  function bgmSongFor(key) { var id = BGM[key]; if (hasMusic && Music.songs[id]) return id; return hasMusic && Music.songs['ori-pyonpyon'] ? 'ori-pyonpyon' : null; }
  function bgmPickInst() { var c = BGM_INSTS.filter(function (k) { return k !== bgm.inst; }); return c[Math.floor(Math.random() * c.length)]; }
  function bgmStart() {
    if (!bgm.ready || !bgm.key || bgm.jingle) return;
    var id = bgmSongFor(bgm.key); if (!id) return;
    bgm.song = id;
    Music.play(id, { inst: bgm.inst, loop: true, rate: bgm.rate });
    if (Object.keys(bgm.holds).length) Music.pause();
  }
  // 面が変わった（落ちて戻った場合も）。境目でばたばたしないよう少し待つ
  function bgmZone(key) {
    if (!hasMusic || key === bgm.key) return;
    clearTimeout(bgm.timer);
    bgm.timer = setTimeout(function () {
      if (key === bgm.key) return;
      bgm.key = key; bgm.inst = bgmPickInst(); bgmRenderInsts(); bgmStart();
    }, bgm.key ? 900 : 0);
  }
  function bgmRate(r) { bgm.rate = r; if (hasMusic && bgm.ready && !bgm.jingle) Music.setRate(r); }
  function bgmPause(on, why) {
    if (!hasMusic) return;
    why = why || 'stop';
    if (on) bgm.holds[why] = 1; else delete bgm.holds[why];
    if (!bgm.ready) return;
    if (Object.keys(bgm.holds).length) Music.pause(); else Music.resume();
  }
  function bgmJingle(id) {
    if (!hasMusic || !bgm.ready || !Music.songs[id]) return;
    bgm.jingle = true;
    Music.play(id, { inst: 'musicbox', loop: false, rate: 1, onEnd: function () { bgm.jingle = false; bgmStart(); } });
  }
  function bgmRenderInsts() {
    if (!hasMusic) return;
    [bgmInstBox, document.getElementById('intro-insts')].forEach(function (box) {
      if (!box) return;
      box.innerHTML = '';
      BGM_INSTS.forEach(function (k) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = Music.INST[k].name; b.className = k === bgm.inst ? 'on' : '';
        b.onclick = function () { bgmUnlock(); bgm.inst = k; Music.setInst(k); bgmRenderInsts(); };
        box.appendChild(b);
      });
    });
  }
  // iPhone は最初の操作の中でしか音を出せないので、最初に触ったときに始める
  function bgmUnlock() {
    if (!hasMusic || bgm.ready) return;
    Music.setSession('ambient');
    Music.unlock(); bgm.ready = true; bgmApplyVol();
    if (!bgm.key) bgm.key = zoneAt(zoneIdxAtY(player.position.y)).key;
    if (!bgm.inst) bgm.inst = bgmPickInst();
    bgmRenderInsts(); bgmStart();
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(function (ev) { document.addEventListener(ev, bgmUnlock, { capture: true }); });
  if (hasMusic) {
    bgmBtn.onclick = function () { bgm.muted = !bgm.muted; store.set('bgmMuted', bgm.muted); bgmApplyVol(); };
    bgmVol.addEventListener('input', function () { bgm.vol = Number(bgmVol.value); store.set('bgmVol', bgm.vol); bgmApplyVol(); });
    bgmApplyVol(); bgmRenderInsts();
  } else bgmBtn.style.display = 'none';

  // ---------- はじめの案内（世界観 → ボタンの調整 → むずかしさ） ----------
  var intro = document.getElementById('intro'), introCard = document.getElementById('intro-card');
  var adjBox = document.getElementById('adj-box'), adjHome = adjBox ? adjBox.parentNode : null, adjNext = adjBox ? adjBox.nextSibling : null;
  var introFrom = 'first';
  function bounceTitle(t) {
    return '<h2 class="intro-title">' + t.split('').map(function (c, i) { return '<span style="animation-delay:' + (i * 0.07) + 's">' + c + '</span>'; }).join('') + '</h2>';
  }
  function dots(n) { return '<div class="intro-dots">' + (introFrom === 'first' ? [0, 1, 2, 3] : [0, 1, 2]).map(function (i) { return '<i' + (i === n ? ' class="on"' : '') + '></i>'; }).join('') + '</div>'; }
  function showCard(html, cls) {
    if (adjBox && adjBox.parentNode !== adjHome) adjHome.insertBefore(adjBox, adjNext);
    introCard.className = 'intro-card ' + (cls || '');
    introCard.innerHTML = html;
    void introCard.offsetWidth; introCard.classList.add('pop');
    intro.classList.remove('hidden');
  }
  function introStory() {
    if (!demo) startDemo();
    showCard(bounceTitle('そらまでのぼろう') +
      '<p class="intro-story">ぽこは ふわふわの しろいうさぎ。<br>そらの いちばん うえには、<br>ねがいが かなう ほしが あるんだって。<br>おかしの おかから うちゅうまで、<br>ぴょんぴょん のぼっていこう！</p>' +
      dots(0) + '<div class="intro-btns"><button type="button" class="ib main" id="ib-next">つぎへ</button></div>', 'story');
    document.getElementById('ib-next').onclick = introAdjust;
  }
  function introAdjust() {
    demo = false; input.l = input.r = input.j = false;
    showCard('<h3 class="intro-h">ボタンを 押しやすく</h3><p class="intro-sub">下のボタンで ぽこを動かして ためせます。<br>あとから「?」でも かえられます。</p><div id="adj-slot"></div>' +
      dots(1) + '<div class="intro-btns"><button type="button" class="ib" id="ib-back">もどる</button><button type="button" class="ib main" id="ib-next">つぎへ</button></div>', 'adjust');
    if (adjBox) document.getElementById('adj-slot').appendChild(adjBox);
    document.getElementById('ib-back').onclick = introFrom === 'reset' ? introMode : introStory;
    document.getElementById('ib-next').onclick = introMode;
  }
  function introMode() {
    if (introFrom === 'first' && !demo) startDemo();
    var desc = { easy: 'アイテム つかいほうだい', normal: 'スタートの アイテムを ひろって つかう', hard: 'アイテムは とちゅうで たまに' };
    showCard('<h3 class="intro-h">' + (introFrom === 'reset' ? 'さいしょから のぼる？' : 'むずかしさを えらんでね') + '</h3>' +
      (introFrom === 'reset' ? '<p class="intro-sub">足場の ならびも あたらしくなります。ベストは のこります。</p>' : '') +
      '<div class="mode-btns">' + ['easy', 'normal', 'hard'].map(function (m) {
        return '<button type="button" class="mode-btn ' + m + '" data-m="' + m + '"><b>' + MODES[m].name + '</b><small>' + desc[m] + '</small></button>';
      }).join('') + '</div>' +
      (hasMusic ? '<p class="intro-sub" style="margin:10px 0 4px">おんがくの おと（おすと かわるよ）</p><div class="bgm-insts intro-insts" id="intro-insts"></div>' : '') +
      dots(2) + '<div class="intro-btns">' + (introFrom === 'reset' ? '<button type="button" class="ib" id="ib-cancel">やめる</button><button type="button" class="ib" id="ib-adj">ボタンの調整</button>' : '<button type="button" class="ib" id="ib-back">もどる</button>') + '</div>', 'mode');
    Array.prototype.forEach.call(introCard.querySelectorAll('.mode-btn'), function (b) {
      b.onclick = function () {
        store.set('mode', b.getAttribute('data-m'));
        if (introFrom === 'first') { introHint(); return; }
        closeIntro(); store.set('seen2', true); start(true); GameHub.audio.good();
      };
    });
    bgmRenderInsts();
    var bb = document.getElementById('ib-back'); if (bb) bb.onclick = introAdjust;
    var ba = document.getElementById('ib-adj'); if (ba) ba.onclick = introAdjust;
    var bc = document.getElementById('ib-cancel'); if (bc) bc.onclick = closeIntro;
  }
  function helpBtn() {
    var bs = document.querySelectorAll('.app-bar button, .app-bar a');
    for (var i = 0; i < bs.length; i++) if (bs[i].textContent.trim() === '?' || bs[i].textContent.trim() === '？') return bs[i];
    return null;
  }
  var hintArrow = null;
  function showHelpPointer(on) {
    var hb = helpBtn();
    if (hb) hb.classList.toggle('help-pulse', on);
    if (hintArrow) { hintArrow.remove(); hintArrow = null; }
    if (on && hb) {
      var r = hb.getBoundingClientRect();
      hintArrow = document.createElement('div'); hintArrow.className = 'help-arrow';
      hintArrow.style.left = (r.left + r.width / 2 - 14) + 'px'; hintArrow.style.top = (r.bottom + 4) + 'px';
      document.body.appendChild(hintArrow);
    }
  }
  function introHint() {
    showCard('<h3 class="intro-h">こまったときは ？</h3>' +
      '<p class="intro-story" style="font-size:14px">みぎうえの <b class="q-mark">？</b> に<br>ボタンの おおきさと<br>おんがくの せっていが かくれているよ。<br>ゲームの とちゅうでも かえられます。</p>' +
      dots(3) + '<div class="intro-btns"><button type="button" class="ib" id="ib-back">もどる</button><button type="button" class="ib main" id="ib-go">はじめる</button></div>', 'hint');
    showHelpPointer(true);
    document.getElementById('ib-back').onclick = function () { showHelpPointer(false); introMode(); };
    document.getElementById('ib-go').onclick = function () { showHelpPointer(false); closeIntro(); store.set('seen2', true); start(true); GameHub.audio.good(); };
  }
  function closeIntro() {
    showHelpPointer(false);
    if (adjBox && adjBox.parentNode !== adjHome) adjHome.insertBefore(adjBox, adjNext);
    intro.classList.add('hidden');
    demo = false; input.l = input.r = input.j = false;
  }
  window.resetGame = function () { introFrom = 'reset'; introMode(); };

  layout();
  start(false);
  var loop = GameHub.loop(update, draw);
  GameHub.pauseWhenHidden(function () { save(); loop.pause(true); padReleaseAll(); input.l = input.r = input.j = false; bgmPause(true, 'hide'); }, function () { loop.pause(false); bgmPause(false, 'hide'); });
  loop.start();
  window.addEventListener('focus', function () { if (!document.hidden) { loop.pause(false); bgmPause(false, 'hide'); } });

  if (!store.get('seen2', false)) { introFrom = 'first'; introStory(); }

  // 監督用
  window.__dbg = {
    intro: function (n) { introFrom = 'first'; [introStory, introAdjust, introMode][n || 0](); }, demo: function () { return demo; },
    state: function () { return { x: Math.round(player.position.x), y: Math.round(player.position.y), m: heightM(player.position.y), best: best, ground: !!pl.ground, props: props.length, things: things.length, zones: genZones, zone: zoneAt(zoneIdxAtY(player.position.y)).key, loaded: Object.keys(CLIMB.zones) }; },
    tp: function (m) { var y = -m * PX; ensureZones(zoneIdxAtY(y) + 1); var bestP = null, bd = 1e9; plats.forEach(function (p) { var d = Math.abs(p.body.position.y - y); if (d < bd && p.kind !== 'bounce') { bd = d; bestP = p; } }); if (bestP) { Body.setPosition(player, { x: bestP.body.position.x, y: bestP.body.position.y - 40 }); Body.setVelocity(player, { x: 0, y: 0 }); cam.x = player.position.x; cam.y = player.position.y; } return this.state(); },
    jump: function () { pl.jbuf = 0.14; pl.pressT = time; input.j = true; }, pl: pl, player: function () { return player; },
    plats: function () { return plats; }, statics: function () { return things.filter(function (t) { return t.type === 'static'; }); }, cam: cam, back: function () { useBack(); }, j2: function () { startJump2(); }, flag: function () { return flag; }, inv: function () { return { mode: mode, inv: inv, pickups: pickups.length, slow: fxSlow, stop: fxStop, j2: fxJump2, j2Cool: j2Cool }; }, slow: function () { startSlow(); }, stopFx: function () { startStop(); },
    input: input, drop: function (n) { for (var i = 0; i < (n || 1); i++) spawnProp(zoneAt(zoneIdxAtY(player.position.y)), player.position.x + (fx() - 0.5) * 200, player.position.y - 300); },
    step: function (n) { for (var i = 0; i < n; i++) step(); }
  };
})();
