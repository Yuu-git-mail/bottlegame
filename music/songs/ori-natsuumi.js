// なつのうみのそら（オリジナル）
(function () {
  const A = `
    E5/3 G5/3 C6/2 B5/3 G5/3 E5/2 | A5/3 C6/3 A5/2 F5/4 R/4 |
    E5/3 G5/3 C6/2 D6/3 C6/3 G5/2 | B5/3 A5/3 G5/2 D5/4 R/4 |
    E5/3 G5/3 C6/2 B5/3 G5/3 E5/2 | C6/3 B5/3 A5/2 E5/3 A5/3 C6/2 |
    A5/3 G5/3 F5/2 A5/4 C6/4 | D6/3 B5/3 G5/2 F5/4 R/4 |`;
  const B = `
    C6/3 C6/3 A5/2 C6/4 A5/4 | B5/3 B5/3 G5/2 B5/4 D6/4 |
    G5/3 B5/3 E6/2 D6/4 B5/4 | C6/3 B5/3 A5/2 E5/4 R/4 |
    C6/3 C6/3 A5/2 C6/4 F6/4 | D6/3 D6/3 B5/2 G5/4 B5/4 |
    A5/3 F5/3 D5/2 F5/4 A5/4 | B5/2 D6 G6/4 F6/4 R/4 |`;
  const bs = (r, f) => `R/2 ${r}/2 R/2 ${f}/2 R/2 ${r}/2 R/2 ${f}/2 |`;
  const bA = [bs('C3','G3'),bs('F2','C3'),bs('C3','G3'),bs('G2','D3'),bs('C3','G3'),bs('A2','E3'),bs('F2','C3'),bs('G2','D3')].join(' ');
  const bB = [bs('F2','C3'),bs('G2','D3'),bs('E2','B2'),bs('A2','E3'),bs('F2','C3'),bs('G2','D3'),bs('D3','A2'),bs('G2','D3')].join(' ');
  const st = c => `R/4 ${c}/4 R/4 ${c}/4 |`;
  const hA = [st('E4+G4'),st('F4+A4'),st('E4+G4'),st('D4+B4'),st('E4+G4'),st('E4+A4'),st('F4+A4'),st('D4+B4')].join(' ');
  const hB = [st('F4+A4'),st('D4+B4'),st('E4+B4'),st('E4+A4'),st('F4+A4'),st('D4+B4'),st('D4+A4'),st('D4+B4')].join(' ');
  Music.song({
    id: 'ori-natsuumi', title: 'なつのうみのそら', composer: 'おんがくばこ', source: 'original',
    bpm: 120, beats: 4, tags: ['げんき', 'うみ', 'きせつ', 'ゲーム'],
    parts: [
      { role: 'melody', notes: [A,A,B,A].join(' ') },
      { role: 'bass', notes: [bA,bA,bB,bA].join(' ') },
      { role: 'harmony', notes: [hA,hA,hB,hA].join(' '), vol: 0.5, oct: 0 }
    ]
  });
})();
