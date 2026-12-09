# そらまでのぼろう（games/climb）

2D の横スクロール＋縦にのぼるアクション。足場をジャンプで渡り、上から落ちてくる物（物理演算）に押されたり、積もった物を足場にしたりしながら 1200m のてっぺんを目指す。iPhone の Safari で入れずに遊べる（2026-12-09）。

- index.html … 画面の骨格。zones/*.js を読んでから engine.js
- engine.js … 本体（物理・足場の生成・カメラ・主人公「ぽこ」・保存）
- matter.min.js … 物理演算 matter-js 0.20.0（MIT、matter.LICENSE.txt）
- zones/*.js … 区間（120m ごと）の見た目と落ちてくる物。順番は engine.js の ZONE_ORDER
- 保存は localStorage の gamehub:climb:*（seed・best・pos・goal）。足場は seed から毎回同じに作り直す

むずかしさとアイテム（2026-12-09 夜、ユーザーの案）
- かんたん: 2だんジャンプ・スロー・ストップが使い放題。ふつう: 最初に 3/1/1、経路の足場の 9% にシャボン玉。むずかしい: 最初に 1/0/0、2.5%
- 2だんジャンプは空中でジャンプ。スローは物理の時間ごと 0.4 倍で 6 秒（自キャラも、12/09 ユーザーの希望）。ストップは物を 4 秒その場に固定（乗れる）、足場も止まる
- 保存: mode・inv・got（拾ったシャボン玉の id）・best_<mode>

監督用フック window.__dbg: state() / tp(m) で高さ m の足場へ / drop(n) で物を落とす / input.l/r/j

## 区間ファイルの書き方（zones/<key>.js）

見本は zones/candy.js。1 ファイル 1 区間、`CLIMB.zone({...})` を 1 回呼ぶだけ。外のファイルや画像は読まない（絵は canvas の命令で描く）。

```js
(function () {
  CLIMB.zone({
    key: 'toybox',              // ファイル名と同じ
    name: 'おもちゃばこ',        // 看板とトーストに出る。ひらがな多めで短く
    sky: ['#上の色', '#下の色'], // 空のグラデーション。#rrggbb のみ
    ground: { fill, top, line }, // 既定の足場の色（drawPlatform で描かない種類に使う）
    mix: { normal: 6, oneway: 2, bounce: 1, moving: 1, crumble: 1, ice: 0, seesaw: 0, spinner: 0 }, // 足場の種類の重み
    dropEvery: [3, 6],          // 物が落ちてくる間隔(秒)の幅
    decor: function (ctx, v) {},          // 背景
    drawPlatform: function (ctx, p) {},   // 足場の見た目（任意）
    props: [ ... ],             // 上から落ちてくる物（5〜8 種）
    statics: [ ... ]            // 区間の名物、大きな固定の物（2〜3 種）。上に乗れる
  });
})();
```

### 座標と大きさ
- 1m = 32px。主人公は幅 24・高さ 30。ジャンプは約 4m（130px）上がる。足場は幅 60〜220、厚さ 16〜26
- 世界の横幅 1400px、画面に見えるのは幅 440 前後 × 高さ 600 前後（論理 px）

### decor(ctx, v)
- 画面座標で描く（原点は画面の左上、幅 v.w・高さ v.h）。空のグラデーションは本体が塗った後
- v.x, v.y はカメラの中心の世界座標（上へ行くほど v.y は小さい負の数）。視差は `-v.x * 0.1` のように係数を掛けて動かし、`((a % n) + n) % n` で回して途切れないようにする
- v.t は秒（ゆっくり動かすのに使う）、v.m はカメラの高さ(m)
- ctx の状態（globalAlpha など）は本体が save/restore する。区間の切り替わりで 2 つの decor が重ねて描かれるので、全面を不透明で塗りつぶさない
- 毎フレーム呼ばれる。図形は 60 個程度まで。shadowBlur・filter は使わない（iPhone で重い）

### drawPlatform(ctx, p) → true / false
- ctx は足場の中心に移動・回転済み。p = { kind, w, h, t, crumble(0..1), boing(0..1), rest(区間入口の広い足場), seed(0..1) }
- 描いたら true を返す。false を返すと本体の既定の絵（ground の色）になる
- kind: normal（ふつう）, moving（動く）, crumble（乗ると崩れる。ひびを見せる）, ice（すべる。水色っぽく）, oneway（下からすり抜け。雲・薄い板）, bounce（ばね。上に乗ると大ジャンプ）, seesaw（シーソー）, spinner（回る板）
- 当たりは w×h の角丸の長方形。絵が上にはみ出すと乗れる高さを見誤るので、上面は -h/2 にそろえる。bounce・oneway は本体の絵で分かりやすいので、凝るなら色だけ変える程度に

### props と statics の 1 件
```js
{ name: 'つみき', shape: 'box', w: 40, h: 40, chamfer: 6,  // 箱（chamfer は角の丸み、任意）
  density: 0.0015, friction: 0.6, restitution: 0.1,        // 重さ・まさつ・はね（statics は friction だけ）
  draw: function (ctx, o) { ... } }
{ shape: 'circle', r: 20, ... }
{ shape: 'poly', verts: [{x,y}, ...], ... }                // 凸の多角形だけ（へこみがあると外形の凸包になる）
```
- draw の ctx は物の中心に移動・回転済み。o = { w, h, r, verts, t, vx, vy, sleeping }。box は (-w/2,-h/2)〜(w/2,h/2)、circle は半径 r、poly は書いた verts の座標そのまま（本体が原点を合わせる）
- 絵は当たりの形にほぼ重ねる。当たりより大きく描くと、浮いて見える・めり込んで見える
- 大きさ: props は 20〜70px。statics は 80〜160px（上に乗れる名物。斜面や丸で「乗りにくいけど乗れる」もの）。statics の angle を書くと傾きを固定、書かなければ少し傾く
- 重さの目安: 主人公は density 0.002 × 24×30。density 0.001〜0.003。大きくて重い物ほど主人公を押しのける。丸い物は転がって落ちていく、平たい物は積もって足場になる。両方まぜる
- restitution 0.5 以上は跳ねすぎて落ち着かないので 1 種だけまで

### 見た目の決まり
- かわいい・ポップ。太めの輪郭 or 縁の明るい線、ハイライトの小さな白、ほっぺ・顔をつけてよい（物に顔があるとかわいい）
- 区間ごとにはっきり違う配色と題材。同じ物を別の区間で出さない
- 文字は描かない（看板は本体が描く）
- 外部の画像・フォント・絵文字（端末で見た目が変わる）は使わない
