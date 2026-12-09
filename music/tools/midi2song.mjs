// MIDI → おんがくばこの楽譜: node music/tools/midi2song.mjs <file.mid> [--bars 1-24] [--sec 70] [--id x --title x --composer x --tags a,b --url x --license x] [--tracks 1,2] [--transpose n] [--harmony]
// 上の声をメロディ、下の声を低音にして 3 連符まで扱える細かさ（4 分の 1/12）で拾う。著作権の切れた楽譜の MIDI だけに使う
import fs from 'fs';
const argv = process.argv.slice(2);
const file = argv[0];
const opt = {}; for (let i = 1; i < argv.length; i++) if (argv[i].startsWith('--')) { const k = argv[i].slice(2); const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; opt[k] = v; }
const buf = fs.readFileSync(file);
let p = 0;
const u32 = () => { const v = buf.readUInt32BE(p); p += 4; return v; }, u16 = () => { const v = buf.readUInt16BE(p); p += 2; return v; };
const vlq = () => { let v = 0, b; do { b = buf[p++]; v = (v << 7) | (b & 0x7f); } while (b & 0x80); return v; };
if (buf.toString('ascii', 0, 4) !== 'MThd') throw new Error('MIDI ではない');
p = 8; const fmt = u16(), ntr = u16(), ppq = u16();
p = 8 + buf.readUInt32BE(4);
let tempo = null, tsig = null; const notes = [];
for (let tr = 0; tr < ntr; tr++) {
  while (buf.toString('ascii', p, p + 4) !== 'MTrk') p++;
  p += 4; const len = u32(), end = p + len; let t = 0, run = 0; const open = {};
  while (p < end) {
    t += vlq(); let st = buf[p];
    if (st & 0x80) { p++; run = st; } else st = run;
    const type = st & 0xf0, ch = st & 0x0f;
    if (st === 0xff) { const mt = buf[p++], ml = vlq(); if (mt === 0x51 && tempo == null) tempo = buf.readUIntBE(p, 3); if (mt === 0x58 && tsig == null) tsig = [buf[p], 1 << buf[p + 1]]; p += ml; continue; }
    if (st === 0xf0 || st === 0xf7) { p += vlq(); continue; }
    if (type === 0x90 || type === 0x80) { const n = buf[p++], v = buf[p++]; const key = ch + ':' + n;
      if (type === 0x90 && v > 0) { (open[key] = open[key] || []).push(t); }
      else if (open[key] && open[key].length) { const s = open[key].shift(); notes.push({ s, e: t, n, tr, ch: ch }); } continue; }
    if (type === 0xc0 || type === 0xd0) { p += 1; continue; }
    p += 2;
  }
  p = end;
}
const bpmSrc = tempo ? 60e6 / tempo : 120;
const [num, den] = tsig || [4, 4];
const barTicks = ppq * 4 * num / den, grid = ppq / 12; // 1 目盛 = 16 分の 1/3
let use = notes.filter(n => n.ch !== 9);
if (opt.tracks) { const ts = String(opt.tracks).split(',').map(Number); use = use.filter(n => ts.includes(n.tr)); }
const tp = Number(opt.transpose || 0);
if (opt.info) { const by = {}; use.forEach(n => { const b = by[n.tr] = by[n.tr] || { n: 0, sum: 0 }; b.n++; b.sum += n.n; }); Object.keys(by).forEach(k => console.error('track', k, by[k].n, '音 平均', Math.round(by[k].sum / by[k].n))); }
// 小節の範囲
let b0 = 1, b1 = Infinity;
if (opt.bars) { const m = String(opt.bars).split('-').map(Number); b0 = m[0]; b1 = m[1] || m[0]; }
const firstOn = Math.min(...use.map(n => n.s));
const origin = Math.floor(firstOn / barTicks) * barTicks; // 最初の音がある小節を 1 小節目に
const bpm = Math.round(Number(opt.bpm || bpmSrc));
const secPerBar = 60 / bpm * num * 4 / den;
if (!opt.bars && opt.sec) b1 = b0 + Math.max(4, Math.round(Number(opt.sec) / secPerBar)) - 1;
const lastBar = Math.ceil((Math.max(...use.map(n => n.e)) - origin) / barTicks);
b1 = Math.min(b1, lastBar);
const T0 = origin + (b0 - 1) * barTicks, T1 = origin + b1 * barTicks;
const steps = Math.round((T1 - T0) / grid), stepsPerBar = Math.round(barTicks / grid);
const q = t => Math.round((t - T0) / grid);
const sel = use.map(n => ({ s: q(n.s), e: Math.max(q(n.s) + 1, q(n.e)), n: n.n + tp })).filter(n => n.s >= 0 && n.s < steps);
// 声部を拾う: 各目盛で始まる音の最高音 → メロディ、最低音（メロディより 5 半音以上下）→ 低音
function voice(pickTop, other) {
  const at = {};
  sel.forEach(n => { (at[n.s] = at[n.s] || []).push(n); });
  const ev = [];
  Object.keys(at).map(Number).sort((a, b) => a - b).forEach(s => {
    const c = at[s].slice().sort((a, b) => a.n - b.n);
    let pick = pickTop ? c[c.length - 1] : c[0];
    if (!pickTop && other) { const top = other[s]; if (top != null && pick.n > top - 5) return; }
    ev.push({ s, e: pick.e, n: pick.n });
  });
  for (let i = 0; i < ev.length; i++) { const nx = ev[i + 1] ? ev[i + 1].s : steps; ev[i].e = Math.min(ev[i].e, nx, steps); }
  return ev;
}
// --mel 1 --bass 2 でトラックを分けて拾う（ピアノの右手・左手）。無ければ全部から上下で分ける
let mel, bass;
if (opt.mel) {
  const all = sel, mt = String(opt.mel).split(',').map(Number), bt = String(opt.bass || '').split(',').map(Number);
  const tag = use.map(n => n.tr);
  const withTr = use.map((n, i) => ({ s: q(n.s), e: Math.max(q(n.s) + 1, q(n.e)), n: n.n + tp, tr: n.tr })).filter(n => n.s >= 0 && n.s < steps);
  const keep = withTr;
  sel.length = 0; keep.filter(n => mt.includes(n.tr)).forEach(n => sel.push(n)); mel = voice(true);
  sel.length = 0; keep.filter(n => bt.includes(n.tr)).forEach(n => sel.push(n)); bass = voice(false, null);
} else {
  mel = voice(true); const topAt = {}; mel.forEach(e => topAt[e.s] = e.n);
  bass = voice(false, topAt);
}
if (opt.bassTp) bass.forEach(e => e.n += Number(opt.bassTp));
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const nm = m => NAMES[m % 12] + (Math.floor(m / 12) - 1);
const L = st => { const v = st / 3; return Number.isInteger(v) ? String(v) : v.toFixed(3); };
// 文字にする。小節をまたぐ音は ~ でつなぐ
function render(ev) {
  const out = []; let cur = 0, line = [];
  const push = (tok, st) => {
    while (st > 0) {
      const room = stepsPerBar - (cur % stepsPerBar), take = Math.min(room, st);
      line.push(tok + '/' + L(take) + (take < st && tok !== 'R' ? '~' : ''));
      cur += take; st -= take;
      if (cur % stepsPerBar === 0) { out.push(line.join(' ') + ' |'); line = []; }
    }
  };
  ev.forEach(e => { if (e.s > cur) push('R', e.s - cur); push(nm(e.n), e.e - e.s); });
  if (cur < steps) push('R', steps - cur);
  return out.map((l, i) => (i % 4 === 0 ? '\n      ' : ' ') + l).join('');
}
const id = opt.id || 'song';
const src = `// ${opt.title || id}（${opt.composer || ''}）。${opt.url || ''} の MIDI（${opt.license || 'Public Domain'}）から music/tools/midi2song.mjs で取り込み（${b0}〜${b1} 小節）
Music.song({
  id: '${id}', title: '${opt.title || id}', composer: '${opt.composer || ''}', source: 'pd',
  bpm: ${bpm}, beats: ${num}${den === 8 ? ', beatUnit: 8' : ''}, tags: ${JSON.stringify(String(opt.tags || '').split(',').filter(Boolean))},
  credit: ${JSON.stringify((opt.url ? 'Mutopia Project ' + opt.url : '') + ' (' + (opt.license || 'Public Domain') + ')')},
  parts: [
    { role: 'melody', notes: \`${render(mel)}\` },
    { role: 'bass', notes: \`${render(bass)}\` }
  ]
});
`;
if (opt.out) fs.writeFileSync(opt.out, src); else process.stdout.write(src);
console.error(`ppq ${ppq} 拍子 ${num}/${den} bpm ${bpm} 小節 ${b0}-${b1}（全 ${lastBar}） 約 ${Math.round((b1 - b0 + 1) * secPerBar)} 秒 メロディ ${mel.length} 音 低音 ${bass.length} 音`);
