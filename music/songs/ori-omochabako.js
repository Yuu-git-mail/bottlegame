// おもちゃばこのマーチ（オリジナル）
(function () {
  const ob = (a, b) => `${a}/4 ${b} ${a} ${b} |`;
  const hm = c => `R/4 ${c}/4 R/4 ${c}/4 |`;
  const A = `
    C5/2 E5 G5 E5 C5/4 R/4 | D5/2 F5 A5 F5 G5/4 R/4 |
    E5/2 G5 C6 G5 E5/2 G5 C6/4 | B5/2 G5 D5 G5 G5/4 R/4 |
    A5/2 A5 A5 G5 F5/4 A5/4 | G5/2 G5 G5 F5 E5/4 G5/4 |
    F5/2 A5 D6 A5 G5/2 B5 D6 B5 | C6/4 G5/4 E5/4 C5/4 |`;
  const B = `
    E5/2 E5 E5 G5 A5/4 G5/4 | F5/2 F5 F5 A5 C6/4 A5/4 |
    D5/2 D5 D5 F5 G5/4 F5/4 | G5/2 A5 B5 D6 G6/4 R/4 |
    E6/2 D6 C6 D6 E6/4 C6/4 | A5/2 C6 E6 C6 A5/4 R/4 |
    D6/2 C6 B5 A5 G5/4 B5/4 | G5/4 B5/4 D6/4 R/4 |`;
  const bA = [ob('C3','G3'),ob('D3','A3'),ob('C3','G3'),ob('G2','D3'),ob('F2','C3'),ob('C3','G3'),
    `D3/4 A3 G2 D3 |`,ob('C3','G3')].join(' ');
  const bB = [ob('A2','E3'),ob('F2','C3'),ob('D3','A3'),ob('G2','D3'),ob('C3','G3'),ob('A2','E3'),
    `G2/4 D3 G2 D3 |`,ob('G2','D3')].join(' ');
  const hA = ['E4+G4','F4+A4','E4+G4','D4+G4','F4+A4','E4+G4','F4+A4','E4+G4'].map(hm).join(' ');
  const hB = ['E4+A4','F4+A4','F4+A4','D4+G4','E4+G4','E4+A4','D4+G4','D4+G4'].map(hm).join(' ');
  Music.song({
    id: 'ori-omochabako', title: 'おもちゃばこのマーチ', composer: 'おんがくばこ', source: 'original',
    bpm: 126, beats: 4, tags: ['げんき', 'かわいい', 'ゲーム', 'こども'],
    parts: [
      { role: 'melody', notes: [A,A,B,A].join(' ') },
      { role: 'bass', notes: [bA,bA,bB,bA].join(' ') },
      { role: 'harmony', notes: [hA,hA,hB,hA].join(' '), vol: 0.5 }
    ]
  });
})();
