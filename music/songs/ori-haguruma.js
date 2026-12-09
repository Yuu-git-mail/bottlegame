// はぐるまのとう（オリジナル）
(function () {
  const st = n => `${n}/1 R/1`;                       // 短く切った 8 分
  const tk = (a, b) => [a, b, a, b, a, b, a, b].map(st).join(' ') + ' |';
  const hm = d => `${d}/4 R/4 ${d}/4 R/4 |`;
  const A1 = `
    A4/2 C5 E5 C5 A5/4 E5/4 | C5/2 E5 A5 E5 C6/4 A5/4 |
    A4/2 C5 F5 C5 A5/4 F5/4 | G#4/2 B4 E5 B4 D5/4 B4/4 |
    A4/2 C5 E5 C5 A5/4 C6/4 | D6/4 C6/4 A5/4 F5/4 |
    E5/4 F5/4 A5/4 C6/4 | B5/4 G#5/4 E5/8 |`;
  const A2 = `
    A4/2 C5 E5 C5 A5/4 E5/4 | C5/2 E5 A5 E5 C6/4 A5/4 |
    A4/2 C5 F5 C5 A5/4 F5/4 | G#4/2 B4 E5 B4 D5/4 B4/4 |
    A4/2 C5 E5 C5 A5/4 C6/4 | D6/4 C6/4 A5/4 F5/4 |
    C6/4 A5/4 F5/4 A5/4 | G#5/2 B5 E6/4 E6/8 |`;
  const B = `
    E5/2 G5 C6 G5 E6/4 C6/4 | D6/2 B5 G5 B5 D6/8 |
    C6/2 E6 A5 C6 E6/4 C6/4 | A5/2 C6 F6 C6 A5/4 F5/4 |
    E5/2 G5 C6 G5 E6/4 G6/4 | F6/4 D6/4 B5/4 G5/4 |
    A5/4 C6/4 F6/4 A5/4 | G#5/4 B5/4 E6/8 |`;
  const bA = [['A2','E3'],['A2','E3'],['F2','C3'],['E2','B2'],['A2','E3'],['D2','A2'],['F2','C3'],['E2','B2']].map(x => tk(...x)).join(' ');
  const bB = [['C3','G3'],['G2','D3'],['A2','E3'],['F2','C3'],['C3','G3'],['G2','D3'],['F2','C3'],['E2','B2']].map(x => tk(...x)).join(' ');
  const hA = ['C4+E4','C4+E4','C4+F4','G#3+D4','C4+E4','D4+F4','C4+F4','G#3+D4'].map(hm).join(' ');
  const hB = ['E4+G4','B3+D4','C4+E4','C4+F4','E4+G4','B3+D4','C4+F4','G#3+D4'].map(hm).join(' ');
  Music.song({
    id: 'ori-haguruma', title: 'はぐるまのとう', composer: 'おんがくばこ', source: 'original',
    bpm: 116, beats: 4, tags: ['ふしぎ', 'ゲーム'],
    parts: [
      { role: 'melody', notes: [A1, A2, B, A1].join(' ') },
      { role: 'bass', notes: [bA, bA, bB, bA].join(' ') },
      { role: 'harmony', notes: [hA, hA, hB, hA].join(' '), vol: 0.5 }
    ]
  });
})();
