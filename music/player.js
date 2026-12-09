// おんがくばこ: 文字の楽譜を Web Audio で鳴らす共通の部品（音のファイルは使わない）
// 使い方:
//   <script src="…/music/player.js"></script> <script src="…/music/songs/xxx.js"></script>
//   Music.play('puppy-waltz', { inst: 'musicbox', volume: 0.6, loop: true });
//   Music.setInst('chip'); Music.setVolume(0.3); Music.setRate(0.5); Music.pause(); Music.stop();
// 楽譜の書き方は music/README.md
(function () {
  'use strict';
  var songs = {}, order = [];

  // ---------- 楽譜を読む ----------
  var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midiOf(p) {
    var m = /^([A-G])([#b]?)(-?\d)$/.exec(p);
    if (!m) throw new Error('音の名前が読めない: ' + p);
    return 12 * (Number(m[3]) + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }
  // [ … ]x2 のくりかえしを展開（入れ子も可）
  function expand(s) {
    var re = /\[([^\[\]]*)\]x(\d+)/;
    for (var guard = 0; re.test(s) && guard < 100; guard++) {
      s = s.replace(re, function (_, body, n) { var o = []; for (var i = 0; i < Number(n); i++) o.push(body); return o.join(' '); });
    }
    return s;
  }
  // 戻り値: { events: [{t, len, notes:[midi…]}], total, bars:[小節ごとの長さ] } 長さの単位は 16 分音符
  function parse(str) {
    var toks = expand(str).replace(/\n/g, ' ').split(/\s+/).filter(Boolean);
    var t = 0, len = 4, ev = [], bars = [], barStart = 0, tie = null;
    toks.forEach(function (tok) {
      if (tok === '|') { bars.push(t - barStart); barStart = t; return; }
      var tied = /~$/.test(tok); if (tied) tok = tok.slice(0, -1);
      var parts = tok.split('/');
      if (parts[1] != null) {
        len = Number(parts[1]); if (!(len > 0)) throw new Error('長さが読めない: ' + tok);
        var l3 = Math.round(len * 3); if (Math.abs(len * 3 - l3) < 0.02) len = l3 / 3; // 3 連符の 1.333 などを正確な 4/3 に
      }
      var head = parts[0];
      if (head !== 'R' && head !== 'r') {
        var ns = head.split('+').map(midiOf);
        // 前の音から ~ でつながっていれば伸ばすだけ（鳴らし直さない）
        if (tie && tie.notes.join() === ns.join() && Math.abs(tie.t + tie.len - t) < 1e-6) tie.len += len;
        else { tie = { t: t, len: len, notes: ns }; ev.push(tie); }
        if (!tied) tie = null;
      } else tie = null;
      t += len;
    });
    if (t > barStart) bars.push(t - barStart);
    return { events: ev, total: t, bars: bars };
  }

  function song(def) {
    def.parts.forEach(function (p) { p._p = parse(p.notes); });
    def.total = Math.max.apply(null, def.parts.map(function (p) { return p._p.total; }));
    if (!songs[def.id]) order.push(def.id);
    songs[def.id] = def;
    return def;
  }

  // ---------- 音色 ----------
  var ctx = null, master = null, comp = null;
  function ensureCtx() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = state.muted ? 0 : state.volume;
    master.connect(comp); comp.connect(ctx.destination);
    return ctx;
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function env(g, t, a, peak, d, sus, end, r) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak * sus), t + a + d);
    g.gain.setValueAtTime(Math.max(0.0001, peak * sus), end);
    g.gain.exponentialRampToValueAtTime(0.0001, end + r);
  }
  function osc(type, f, t, stop, dest, detune) {
    var o = ctx.createOscillator(); o.type = type; o.frequency.value = f;
    if (detune) o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(stop);
    return o;
  }
  // 1 音を鳴らす。dur は秒、v は 0..1
  var INST = {
    musicbox: { name: 'オルゴール', play: function (m, t, dur, v, out) {
      var f = hz(m + 12 * (m < 60 ? 1 : 0)), g = ctx.createGain(), end = t + 1.6;
      g.connect(out); env(g, t, 0.003, 0.32 * v, 1.4, 0.001, end, 0.05);
      osc('sine', f, t, end + 0.1, g);
      var g2 = ctx.createGain(); g2.gain.value = 0.18; g2.connect(g); osc('sine', f * 4.01, t, end, g2);
      var g3 = ctx.createGain(); g3.gain.value = 0.08; g3.connect(g); osc('sine', f * 2.0, t, end, g3);
    } },
    chip: { name: 'ピコピコ', play: function (m, t, dur, v, out, role) {
      var g = ctx.createGain(), end = t + Math.max(0.05, dur * 0.88);
      g.connect(out); env(g, t, 0.004, (role === 'bass' ? 0.22 : 0.13) * v, 0.08, 0.7, end, 0.03);
      osc(role === 'bass' ? 'triangle' : 'square', hz(m), t, end + 0.05, g);
    } },
    piano: { name: 'やわらかピアノ', play: function (m, t, dur, v, out) {
      var g = ctx.createGain(), end = t + Math.max(0.12, dur), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1800 + Math.min(1500, hz(m) * 2); lp.connect(out); g.connect(lp);
      env(g, t, 0.006, 0.34 * v, 0.5, 0.25, end, 0.35);
      osc('triangle', hz(m), t, end + 0.4, g);
      var g2 = ctx.createGain(); g2.gain.value = 0.35; g2.connect(g); osc('sine', hz(m) * 2, t, end + 0.4, g2, 3);
    } },
    flute: { name: 'フルート', play: function (m, t, dur, v, out, role) {
      var g = ctx.createGain(), end = t + Math.max(0.08, dur * 0.95);
      g.connect(out); env(g, t, 0.05, (role === 'bass' ? 0.2 : 0.24) * v, 0.1, 0.8, end, 0.12);
      var o = osc(role === 'bass' ? 'triangle' : 'sine', hz(m), t, end + 0.15, g);
      var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5; lg.gain.value = hz(m) * 0.006;
      lfo.connect(lg); lg.connect(o.frequency); lfo.start(t + 0.15); lfo.stop(end + 0.15);
    } },
    bell: { name: 'ベル', play: function (m, t, dur, v, out) {
      var f = hz(m), g = ctx.createGain(), end = t + 2.2;
      g.connect(out); env(g, t, 0.002, 0.22 * v, 2.0, 0.001, end, 0.05);
      [1, 2.76, 5.4].forEach(function (k, i) { var gg = ctx.createGain(); gg.gain.value = [1, 0.4, 0.15][i]; gg.connect(g); osc('sine', f * k, t, end + 0.1, gg); });
    } }
  };

  // ---------- 再生 ----------
  var state = { id: null, inst: 'musicbox', volume: 0.6, muted: false, rate: 1, loop: true, playing: false, onEnd: null };
  var pos = 0, lastCtxT = 0, timer = null, nextIdx = null, songOut = null;
  var LOOKAHEAD = 0.25;

  function secPer16(def) { return 60 / (def.bpm * state.rate) / 4; }

  function schedule() {
    var def = songs[state.id]; if (!def || !state.playing) return;
    var now = ctx.currentTime;
    // pos（16 分音符単位）を時計で進めながら、先の音を予約する
    var sp = secPer16(def);
    var horizon = now + LOOKAHEAD;
    while (true) {
      var tNext = lastCtxT + 0; // pos に当たる時刻
      var nextT = Infinity, nextPart = -1;
      for (var i = 0; i < def.parts.length; i++) {
        var evs = def.parts[i]._p.events, k = nextIdx[i];
        if (k < evs.length) { var et = evs[k].t; if (et < nextT) { nextT = et; nextPart = i; } }
      }
      if (nextPart < 0 || nextT >= def.total) {
        // 1 周終わり
        var endAt = lastCtxT + (def.total - pos) * sp;
        if (endAt > horizon) break;
        if (state.loop) { lastCtxT = endAt; pos = 0; nextIdx = def.parts.map(function () { return 0; }); continue; }
        state.playing = false; stopTimer();
        setTimeout(function () { if (state.onEnd) state.onEnd(def.id); }, Math.max(0, (endAt - now) * 1000));
        return;
      }
      var at = lastCtxT + (nextT - pos) * sp;
      if (at > horizon) break;
      var part = def.parts[nextPart], e = part._p.events[nextIdx[nextPart]];
      var shift = 12 * (part.oct || 0), vol = part.vol != null ? part.vol : (part.role === 'bass' ? 0.7 : part.role === 'melody' ? 1 : 0.55);
      if (at >= now - 0.02) {
        var inst = INST[state.inst] || INST.musicbox;
        e.notes.forEach(function (mm) { inst.play(mm + shift, Math.max(at, now), e.len * sp, vol, songOut, part.role); });
      }
      nextIdx[nextPart]++;
      // pos を at まで進める（時刻と位置の対応を保つ）
      lastCtxT = at; pos = nextT;
    }
  }
  function startTimer() { stopTimer(); timer = setInterval(schedule, 40); schedule(); }
  function stopTimer() { if (timer) clearInterval(timer); timer = null; }

  function play(id, opt) {
    opt = opt || {};
    if (!songs[id]) throw new Error('曲が無い: ' + id);
    ensureCtx();
    if (ctx.state === 'suspended') ctx.resume();
    if (opt.inst) state.inst = opt.inst;
    if (opt.volume != null) setVolume(opt.volume);
    if (opt.loop != null) state.loop = !!opt.loop;
    if (opt.rate) state.rate = opt.rate;
    state.onEnd = opt.onEnd || state.onEnd;
    hardStop();
    state.id = id; state.playing = true;
    songOut = ctx.createGain(); songOut.connect(master);
    pos = 0; lastCtxT = ctx.currentTime + 0.08;
    nextIdx = songs[id].parts.map(function () { return 0; });
    startTimer();
  }
  function hardStop() {
    stopTimer(); state.playing = false;
    if (songOut) { var o = songOut; try { o.gain.setTargetAtTime(0, ctx.currentTime, 0.05); setTimeout(function () { o.disconnect(); }, 400); } catch (e) {} songOut = null; }
  }
  function stop() { hardStop(); state.id = null; }
  // 一時停止: 今の位置を覚えて止める
  function pause() {
    if (!state.playing) return;
    var def = songs[state.id], sp = secPer16(def);
    var p = pos + (ctx.currentTime - lastCtxT) / sp;
    hardStop();
    state.pausedAt = Math.max(0, p);
  }
  function resume() {
    if (state.playing || !state.id) return;
    var def = songs[state.id], p = state.pausedAt || 0;
    ensureCtx(); if (ctx.state === 'suspended') ctx.resume();
    songOut = ctx.createGain(); songOut.connect(master);
    state.playing = true; pos = p; lastCtxT = ctx.currentTime + 0.05;
    nextIdx = def.parts.map(function (pt) { var evs = pt._p.events, k = 0; while (k < evs.length && evs[k].t < p) k++; return k; });
    startTimer();
  }
  function setVolume(v) {
    state.volume = Math.max(0, Math.min(1, v));
    if (master) master.gain.setTargetAtTime(state.muted ? 0 : state.volume, ctx.currentTime, 0.03);
  }
  function setMuted(m) { state.muted = !!m; setVolume(state.volume); }
  function setInst(k) { if (INST[k]) state.inst = k; }
  // テンポの倍率（ゲームのスローなど）。位置は保つ
  function setRate(r) {
    if (!state.playing) { state.rate = r; return; }
    var def = songs[state.id], sp = secPer16(def);
    var p = pos + (ctx.currentTime - lastCtxT) / sp;
    state.rate = r;
    hardStop(); state.pausedAt = p; resume();
  }
  // iPhone のマナースイッチに従うか（ゲームは ambient、試聴ページは playback）
  function setSession(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) {} }
  // 最初の操作で音を出せるようにする（iPhone は操作の中で resume が要る）
  function unlock() { ensureCtx(); if (ctx.state === 'suspended') ctx.resume(); }
  function position() { if (!state.id) return 0; if (!state.playing) return state.pausedAt || 0; var sp = secPer16(songs[state.id]); return Math.min(songs[state.id].total, pos + (ctx.currentTime - lastCtxT) / sp); }

  window.Music = {
    song: song, songs: songs, order: order, parse: parse, INST: INST,
    play: play, stop: stop, pause: pause, resume: resume, setVolume: setVolume, setMuted: setMuted, setInst: setInst, setRate: setRate,
    setSession: setSession, unlock: unlock, state: state, position: position,
    duration: function (id) { var d = songs[id]; return d ? d.total * 60 / d.bpm / 4 : 0; }
  };
})();
