// 曲の確かめ: node music/check.mjs [曲 id…]
// 楽譜が読めるか、パートの長さがそろうか、小節（| で区切った所）が拍子どおりかを見る
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import url from 'url';
const dir = path.dirname(url.fileURLToPath(import.meta.url));
const sb = { window: {}, navigator: {}, setTimeout, console };
vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(dir, 'player.js'), 'utf8'), sb);
sb.Music = sb.window.Music;
const want = process.argv.slice(2);
let bad = 0;
for (const f of fs.readdirSync(path.join(dir, 'songs')).filter(f => f.endsWith('.js') && f !== 'list.js').sort()) {
  const id = f.replace(/\.js$/, '');
  if (want.length && !want.includes(id)) continue;
  const msgs = [];
  try {
    vm.runInContext(fs.readFileSync(path.join(dir, 'songs', f), 'utf8'), sb);
    const s = sb.Music.songs[id];
    if (!s) { msgs.push('id がファイル名と違う'); }
    else {
      for (const k of ['title', 'composer', 'source', 'bpm', 'beats', 'parts']) if (s[k] == null) msgs.push(k + ' が無い');
      if (!['pd', 'original'].includes(s.source)) msgs.push('source は pd か original');
      const bar = s.beats * 4 * (s.beatUnit === 8 ? 0.5 : 1);
      const lens = s.parts.map(p => p._p.total);
      if (Math.max(...lens) - Math.min(...lens) > 1e-6) msgs.push('パートの長さが違う: ' + s.parts.map(p => p.role + '=' + p._p.total).join(' '));
      s.parts.forEach(p => {
        p._p.bars.forEach((b, i) => {
          const last = i === p._p.bars.length - 1;
          if (Math.abs(b - bar) > 1e-6 && !(i === 0 && s.pickup) && !(last && s.pickup)) msgs.push(`${p.role} の ${i + 1} 小節目が ${b}（${bar} のはず）`);
        });
        const ms = p._p.events.flatMap(e => e.notes.map(n => n + 12 * (p.oct || 0)));
        if (ms.length && (Math.min(...ms) < 24 || Math.max(...ms) > 108)) msgs.push(p.role + ' の音域が広すぎる');
      });
      const sec = s.total * 60 / s.bpm / 4;
      if (sec < 15) msgs.push(`短すぎる（${sec.toFixed(0)} 秒）`);
      console.log((msgs.length ? 'NG ' : 'ok ') + id.padEnd(22) + ' ' + Math.round(sec) + '秒 ' + s.parts.length + 'パート ' + s.title);
    }
  } catch (e) { msgs.push(String(e.message || e)); console.log('NG ' + id); }
  msgs.slice(0, 8).forEach(m => console.log('   - ' + m));
  if (msgs.length) bad++;
}
process.exit(bad ? 1 : 0);
