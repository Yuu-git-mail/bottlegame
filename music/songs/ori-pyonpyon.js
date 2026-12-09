// ぴょんぴょんクライム（オリジナル）
(function () {
  const ob = (a, b) => `${a}/4 ${b} ${a} ${b} |`;   // おんぱ型の低音 1 小節
  const A = `
    E5/2 G5 C6/4 G5/2 E5 G5/4 | A5/2 G5 E5/4 C5 R |
    F5/2 A5 C6/4 A5/2 F5 A5/4 | G5/2 B5 D6/4 B5/2 G5 G5/4 |
    E5/2 G5 C6/4 D6/2 C6 G5/4 | A5/2 C6 E6/4 C6/2 A5 E5/4 |
    F5/4 A5 C6 A5 | B5/4 D6 G5 R |`;
  const B = `
    C6/4 C6/2 B5 A5/4 E5 | A5/4 A5/2 G5 F5/4 C5 |
    G5/4 G5/2 A5 G5/4 E5 | D5/4 G5 B5 D6 |
    C6/4 C6/2 B5 A5/4 C6 | A5/4 C6 F6 C6 |
    B5/2 C6 D6 E6 D6/4 B5 | G5/4 B5 D6 R |`;
  const bA = [ob('C3','G3'),ob('C3','G3'),ob('F2','C3'),ob('G2','D3'),ob('C3','G3'),ob('A2','E3'),ob('F2','C3'),ob('G2','D3')].join(' ');
  const bB = [ob('A2','E3'),ob('F2','C3'),ob('C3','G3'),ob('G2','D3'),ob('A2','E3'),ob('F2','C3'),ob('G2','D3'),ob('G2','D3')].join(' ');
  Music.song({
    id: 'ori-pyonpyon', title: 'ぴょんぴょんクライム', composer: 'おんがくばこ', source: 'original',
    bpm: 150, beats: 4, tags: ['げんき', 'かわいい', 'ゲーム'],
    parts: [
      { role: 'melody', notes: [A,A,B,A].join(' ') },
      { role: 'bass', notes: [bA,bA,bB,bA].join(' ') }
    ]
  });
})();
