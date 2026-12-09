// songs/*.js から一覧 songs/list.js を作る: node music/build-list.mjs
import fs from 'fs'; import path from 'path'; import url from 'url';
const dir = path.dirname(url.fileURLToPath(import.meta.url));
const files = fs.readdirSync(path.join(dir, 'songs')).filter(f => f.endsWith('.js') && f !== 'list.js').map(f => f.replace(/\.js$/, '')).sort();
fs.writeFileSync(path.join(dir, 'songs', 'list.js'), '// node music/build-list.mjs が作る。手で書かない\nwindow.SONG_FILES = ' + JSON.stringify(files) + ';\n');
console.log(files.length + ' 曲');
