// おはなばたけのワルツ（オリジナル）
(function () {
  const bs = r => `${r}/4 R/4 R/4 |`;
  const hm = c => `R/4 ${c}/4 ${c}/4 |`;
  const A = `
    B5/2 D6 B5 G5 D5/4 | C6/2 E6 C6 A5 E5/4 |
    B5/2 D6 B5 G5 B5/4 | A5/2 C6 A5 F#5 D6/4 |
    G5/2 B5 D6 B5 G6/4 | E6/2 C6 A5 C6 E6/4 |
    D6/2 B5 A5 F#5 A5/4 | G5/8 R/4 |`;
  const B = `
    E5/4 G5/2 B5 E6/4 | D6/4 B5/2 G5 E5/4 |
    F#5/4 A5/2 C6 D6/4 | C6/4 A5/2 F#5 D5/4 |
    G5/2 A5 B5 C6 D6/4 | E6/2 D6 C6 B5 A5/4 |
    B5/2 A5 G5 F#5 A5/4 | D6/8 R/4 |`;
  const bA = ['G2','C3','G2','D3','G2','C3','D3','G2'].map(bs).join(' ');
  const bB = ['E2','E2','D3','D3','G2','C3','D3','D3'].map(bs).join(' ');
  const hA = ['B3+D4','C4+E4','B3+D4','A3+D4','B3+D4','C4+E4','A3+D4','B3+D4'].map(hm).join(' ');
  const hB = ['G3+B3','G3+B3','A3+D4','A3+D4','B3+D4','C4+E4','A3+D4','A3+D4'].map(hm).join(' ');
  Music.song({
    id: 'ori-ohanabatake', title: 'おはなばたけのワルツ', composer: 'おんがくばこ', source: 'original',
    bpm: 132, beats: 3, tags: ['のんびり', 'かわいい', 'ゲーム'],
    parts: [
      { role: 'melody', notes: [A,A,B,B,A].join(' ') },
      { role: 'bass', notes: [bA,bA,bB,bB,bA].join(' ') },
      { role: 'harmony', notes: [hA,hA,hB,hB,hA].join(' '), vol: 0.5 }
    ]
  });
})();
