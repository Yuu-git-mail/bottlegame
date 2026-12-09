// ねこのやねまち（オリジナル）
(function () {
  const A = `
    A4/2 C5 R A4 C5/4 E5/4 | F5/4 E5/2 D5 C5/4 A4/4 |
    D5/2 F5 R D5 F5/4 A5/4 | G5/4 E5/2 D5 C5/4 R/4 |
    A4/2 C5 R A4 C5/4 E5/4 | A5/4 G5/2 E5 C5/4 E5/4 |
    D5/4 F5/4 G5/4 Bb5/4 | G5/2 E5 G5/4 C5/4 R/4 |`;
  const B = `
    D6/4 C6/2 Bb5 A5/4 F5/4 | E6/4 D6/2 C6 A5/4 C6/4 |
    Bb5/4 A5/2 G5 F5/4 D5/4 | E5/2 G5 Bb5 G5 E5/4 R/4 |
    D6/4 C6/2 Bb5 A5/4 C6/4 | D6/2 C6 A5 F5 D5/4 F5/4 |
    G5/4 Bb5/4 D6/4 Bb5/4 | C6/2 Bb5 G5 E5 C5/4 R/4 |`;
  const bs = (r, f) => `${r}/6 ${f}/2 ${f}/6 ${r}/2 |`;
  const bA = [bs('F2','C3'),bs('D3','A2'),bs('G2','D3'),bs('C3','G2'),bs('F2','C3'),bs('A2','E3'),bs('G2','D3'),bs('C3','G2')].join(' ');
  const bB = [bs('Bb2','F3'),bs('A2','E3'),bs('G2','D3'),bs('C3','G2'),bs('Bb2','F3'),bs('D3','A2'),bs('G2','D3'),bs('C3','G2')].join(' ');
  const st = c => `R/4 ${c}/2 R/2 R/4 ${c}/2 R/2 |`;
  const hA = [st('A3+E4'),st('F3+C4'),st('Bb3+F4'),st('E3+Bb3'),st('A3+E4'),st('E4+G4'),st('Bb3+F4'),st('E3+Bb3')].join(' ');
  const hB = [st('D4+A4'),st('E4+G4'),st('Bb3+F4'),st('E3+Bb3'),st('D4+A4'),st('F3+C4'),st('Bb3+F4'),st('E3+Bb3')].join(' ');
  Music.song({
    id: 'ori-nekomachi', title: 'ねこのやねまち', composer: 'おんがくばこ', source: 'original',
    bpm: 104, beats: 4, tags: ['のんびり', 'かわいい', 'ゲーム'],
    parts: [
      { role: 'melody', notes: [A,A,B,A].join(' ') },
      { role: 'bass', notes: [bA,bA,bB,bA].join(' ') },
      { role: 'harmony', notes: [hA,hA,hB,hA].join(' '), vol: 0.5, oct: 0 }
    ]
  });
})();
