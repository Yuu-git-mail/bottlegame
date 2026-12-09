// くものおしろ（オリジナル）
(function () {
  const arp = (a,b,c,d) => `${a}/2 ${b} ${c} ${d} ${c} ${b} |`;
  const C = arp('C4','E4','G4','C5'), G = arp('G3','B3','D4','G4'), Am = arp('A3','C4','E4','A4'),
        F = arp('F3','A3','C4','F4'), Dm = arp('D4','F4','A4','D5');
  const ba = (a,b) => `${a}/6 ${b}/6 |`;
  const A = `
    G5/6 E5/2 G5/2 C6/2 | B5/4 D6/4 G6/4 | E6/6 D6/2 C6/2 B5/2 | A5/6 C6/4 A5/2 |
    G5/6 E5/2 G5/2 C6/2 | D6/4 B5/4 G5/4 | A5/4 C6/4 F6/4 | D6/12 |`;
  const B = `
    A6/6 F6/4 C6/2 | G6/6 E6/4 C6/2 | F6/6 D6/4 A5/2 | E6/4 C6/4 A5/4 |
    F6/4 A6/4 C7/4 | G6/4 E6/4 G6/4 | B6/6 A6/2 G6/2 D6/2 | G6/12 |`;
  const hA = [C,G,Am,F,C,G,F,G].join(' ');
  const hB = [F,C,Dm,Am,F,C,G,G].join(' ');
  const bA = [ba('C2','G2'),ba('G2','D3'),ba('A2','E3'),ba('F2','C3'),ba('C2','G2'),ba('G2','D3'),ba('F2','C3'),ba('G2','D3')].join(' ');
  const bB = [ba('F2','C3'),ba('C2','G2'),ba('D2','A2'),ba('A2','E3'),ba('F2','C3'),ba('C2','G2'),ba('G2','D3'),ba('G2','D3')].join(' ');
  Music.song({
    id: 'ori-kumonooshiro', title: 'くものおしろ', composer: 'おんがくばこ', source: 'original',
    bpm: 100, beats: 6, beatUnit: 8, tags: ['ふしぎ', 'のんびり', 'ゲーム'],
    parts: [
      { role: 'melody', notes: [A,A,B,A].join(' ') },
      { role: 'harmony', notes: [hA,hA,hB,hA].join(' '), vol: 0.5 },
      { role: 'bass', notes: [bA,bA,bB,bA].join(' ') }
    ]
  });
})();
