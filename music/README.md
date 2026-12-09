# おんがくばこ（music/）

ゲームの BGM と試聴ページの共通の置き場（2026-12-09）。音のファイルは使わず、文字の楽譜を Web Audio でその場で鳴らす。
公開: https://yuu-git-mail.github.io/bottlegame/music/ （試聴ページ。BGM として流しっぱなしにもできる）

- player.js … 鳴らす部品 window.Music。音色（オルゴール・ピコピコ・やわらかピアノ・フルート・ベル）は楽譜と別なので、どの曲もどの音色でも鳴る
- songs/<id>.js … 1 曲 1 ファイル。`Music.song({...})` を 1 回呼ぶ
- songs/list.js … 一覧。`node music/build-list.mjs` が作る（手で書かない）
- check.mjs … `node music/check.mjs [id…]` 楽譜が読めるか・パートの長さ・小節の長さ・音域・長さを見る
- index.html … 試聴ページ

## ゲームから使う

```html
<script src="../../music/player.js"></script>
<script src="../../music/songs/puppy-waltz.js"></script>
<script>
  Music.setSession('ambient');            // iPhone のマナースイッチに従う（ゲームはこれ）
  // 最初のタップの中で
  Music.unlock(); Music.play('puppy-waltz', { inst: 'musicbox', volume: 0.5, loop: true });
  Music.setRate(0.5);                     // スローなど。位置は保つ
  Music.setMuted(true); Music.setVolume(0.3); Music.pause(); Music.resume(); Music.stop();
</script>
```

## 曲の書き方（songs/<id>.js）

```js
// 子犬のワルツ（ショパン、1847）
Music.song({
  id: 'puppy-waltz',            // ファイル名と同じ。英小文字とハイフン
  title: '子犬のワルツ',
  composer: 'ショパン',          // 民謡なら「フランス民謡」、オリジナルは「おんがくばこ」
  source: 'pd',                 // pd（著作権の切れた曲）か original
  bpm: 120,                     // 4 分音符の速さ
  beats: 3,                     // 1 小節の 4 分音符の数（3/4 拍子なら 3）
  pickup: false,                // 最初と最後の小節が半端（弱起）なら true
  tags: ['げんき', 'かわいい'],   // 試聴ページの絞り込み。下の語から選ぶ
  parts: [
    { role: 'melody', notes: `…` },
    { role: 'bass',   notes: `…` },        // 低音。vol 0.7 が既定
    { role: 'harmony', notes: `…`, vol: 0.5, oct: 0 }  // 和音や対旋律（任意）
  ]
});
```

### 楽譜の文字
- 音の後ろに `~` を付けると次の同じ音とつながる（鳴らし直さない）。小節をまたぐ長い音に使う
- 1 音 = `音名/長さ`。音名は `C D E F G A B` ＋ `#` か `b` ＋ オクターブ（中央のド = `C4`、ラ 440Hz = `A4`）。例 `F#5/4`
- 長さは 16 分音符いくつ分: `/16` 全音符、`/8` 2 分、`/4` 4 分、`/2` 8 分、`/1` 16 分、`/6` 付点 2 分、`/3` 付点 4 分…。3 連符は `/1.333`（8 分の 3 連）・`/2.667`（4 分の 3 連）
- 長さを省くと直前と同じ長さ。`C5/2 D5 E5` は全部 8 分
- 休符は `R/4`。和音は `+` でつなぐ `C4+E4+G4/8`
- `|` は小節線（無くても鳴るが、check.mjs が拍子を確かめるので入れる）
- くりかえしは `[ … ]x2`（入れ子も可）
- 全部のパートの合計の長さをそろえる（ループのつなぎ目がずれないように）

### クラシックは楽譜の MIDI から取り込む（記憶で書かない）
12/09 に Sonnet へ記憶で書かせたところ、どの曲も正しさ 2〜6 割で使えなかった。クラシックは必ず楽譜から取り込む。
- 取り込み元: Mutopia Project（https://www.mutopiaproject.org/）のうち、ライセンスが Public Domain のもの（CC-BY-SA などは使わない）。探すのは `make-table.cgi?searchingfor=<語>` の表
- `node music/tools/midi2song.mjs <file.mid> --info` でトラックを見て、ピアノなら右手 `--mel 1`・左手 `--bass 2`
- `--bars 1-24` で切り取る小節（曲の区切り＝A の部分の終わりで切るとループが自然）、`--bpm` で速さ、`--transpose 12` / `--bassTp -12` で音域、`--id --title --composer --tags --url --out`
- 上の声をメロディ、下の声を低音として拾う。3 連符まで扱える（4 分音符の 1/12 の目盛）。小節をまたぐ音は `~` でつなぐ
- MIDI そのものはリポジトリに置かない（変換した楽譜と出どころの credit だけ残す）

### 決まり
- 著作権: 作曲者が亡くなって 70 年以上たった曲（日本の基準。亡くなった年＋70 年の年末まで保護）だけ。編曲者・録音の権利があるものを写さない。旋律は自分で書き起こす。迷うものは入れない（ラヴェル、ハチャトゥリアン、ガーシュウィン、近年のアニメ・ゲーム・童謡の作曲者は入れない）
- 長さ: 30 秒〜2 分。BGM はループするので、終わりから頭へ自然につながるように
- 音域: メロディは C4〜C7 あたり、低音は C2〜C4。1 音ずつ聞いて不自然な跳びが無いように
- タグの語（増やすときは既存の語を先に見る）: げんき / のんびり / かわいい / ふしぎ / ねむい / ゲーム / こども / きせつ / よる / うちゅう / ゆき / うみ / おばけ / おまつり / クラシック名曲
- 書いたら `node music/check.mjs <id>` が ok になるまで直し、`node music/build-list.mjs` で一覧を作り直す
