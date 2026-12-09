// てっぺんについた！（オリジナル）
(function () {
  const ob = (a, b) => `${a}/4 ${b} ${a} ${b} |`;
  const J = `
    D5/2 G5/2 B5/2 D6/2 G6/8 | E6/4 D6/4 B5/4 G5/4 |
    A5/2 B5/2 C6/2 D6/2 E6/4 F#6/4 | G6/6 D6/2 B5/4 G5/4 |`;
  const A = `
    B5/2 D6/2 G6/4 D6/2 B5/2 D6/4 | E6/2 D6/2 B5/4 G5/8 |
    C6/2 E6/2 G6/4 E6/2 C6/2 E6/4 | F#6/2 E6/2 D6/4 A5/4 R/4 |
    B5/2 D6/2 G6/4 A6/2 G6/2 D6/4 | E6/2 G6/2 B6/4 G6/2 E6/2 B5/4 |
    C6/4 E6/4 G6/4 E6/4 | F#6/4 A6/4 D6/4 R/4 |`;
  const B = `
    G6/4 G6/2 F#6/2 E6/4 B5/4 | E6/4 E6/2 D6/2 C6/4 G5/4 |
    D6/4 D6/2 E6/2 D6/4 B5/4 | A5/4 D6/4 F#6/4 A6/4 |
    G6/4 G6/2 A6/2 B6/4 G6/4 | E6/4 G6/4 C7/4 G6/4 |
    F#6/4 E6/4 D6/4 C6/4 | B5/4 A5/4 D6/4 R/4 |`;
  const bJ = ob('G2','G3') + ' ' + ob('C3','G3') + ' ' + ob('D3','A3') + ' ' + ' G2/8 D3/4 G3/4 |';
  const bA = [ob('G2','D3'),ob('G2','D3'),ob('C3','G3'),ob('D3','A3'),ob('G2','D3'),ob('E2','B2'),ob('C3','G3'),ob('D3','A3')].join(' ');
  const bB = [ob('E2','B2'),ob('C3','G3'),ob('G2','D3'),ob('D3','A3'),ob('E2','B2'),ob('C3','G3'),ob('D3','A3'),ob('D3','A3')].join(' ');
  Music.song({
    id: 'ori-tsuita', title: 'てっぺんについた！', composer: 'おんがくばこ', source: 'original',
    bpm: 130, beats: 4, tags: ['げんき', 'ゲーム', 'おまつり'],
    parts: [
      { role: 'melody', notes: [J,A,B,A].join(' ') },
      { role: 'bass', notes: [bJ,bA,bB,bA].join(' ') }
    ]
  });
})();
