// よるのもりのさんぽ（オリジナル）
(function () {
  const bs = (a, b) => `[${a}/2 R/2 ${b}/2 R/2]x2 |`;
  const A = `
    A4/2 R/2 C5/2 R/2 B4/2 R/2 Bb4/2 R/2 | A4/2 R/2 E5/2 R/2 C5/2 R/2 A4/4 |
    D5/2 R/2 F5/2 R/2 E5/2 R/2 Eb5/2 R/2 | E5/2 R/2 G#5/2 R/2 B5/2 R/2 G#5/4 |
    A5/2 R/2 C6/2 R/2 B5/2 R/2 Bb5/2 R/2 | A5/2 R/2 G5/2 R/2 F5/2 R/2 E5/4 |
    E5/2 R/2 F5/2 R/2 E5/2 R/2 D#5/4 | E5/4 R/4 A4/4 R/4 |`;
  const B = `
    C5/2 R/2 F5/2 R/2 A5/2 R/2 F5/4 | B5/2 R/2 G5/2 R/2 D5/2 R/2 G5/4 |
    C6/2 R/2 A5/2 R/2 E5/2 R/2 A5/4 | G#5/2 R/2 B5/2 R/2 E6/2 R/2 B5/4 |
    F5/2 R/2 A5/2 R/2 C6/2 R/2 A5/4 | D6/2 R/2 A5/2 R/2 F5/2 R/2 D5/4 |
    E5/2 R/2 G#5/2 R/2 B5/2 R/2 D6/2 R/2 | E6/4 R/4 B5/4 R/4 |`;
  const bA = [bs('A2','A3'),bs('A2','A3'),bs('D3','D2'),bs('E2','E3'),bs('A2','A3'),bs('F2','F3'),bs('E2','E3'),bs('A2','A3')].join(' ');
  const bB = [bs('F2','F3'),bs('G2','G3'),bs('A2','A3'),bs('E2','E3'),bs('F2','F3'),bs('D3','D2'),bs('E2','E3'),bs('E2','E3')].join(' ');
  Music.song({
    id: 'ori-yoru-no-mori', title: 'よるのもりのさんぽ', composer: 'おんがくばこ', source: 'original',
    bpm: 110, beats: 4, tags: ['おばけ', 'ふしぎ', 'よる', 'ゲーム'],
    parts: [
      { role: 'melody', notes: [A,B,A].join(' ') },
      { role: 'bass', notes: [bA,bB,bA].join(' ') }
    ]
  });
})();
