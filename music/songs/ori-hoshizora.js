// ほしぞらただよう（オリジナル）
(function () {
  const arp = (a,b,c,d) => `${a}/2 ${b} ${c} ${d} ${c} ${b} ${c} ${b} |`;
  const ba = (a,b) => `${a}/8 ${b}/8 |`;
  const F = arp('F4','A4','C5','E5'), Em = arp('E4','G4','B4','D5'), Dm = arp('D4','F4','A4','C5'),
        C = arp('C4','E4','G4','B4'), Am = arp('A3','C4','E4','G4'), Bb = arp('Bb3','D4','F4','A4'),
        Cs = arp('C4','E4','G4','C5');
  const A = `
    A5/8 C6/4 E6/4 | D6/8 B5/4 G5/4 | A5/8 F5/4 A5/4 | G5/8 E5/4 G5/4 |
    A5/8 C6/4 F6/4 | E6/8 C6/4 A5/4 | D6/8 F6/4 D6/4 | C6/12 R/4 |`;
  const B = `
    F6/8 E6/4 D6/4 | D6/8 C6/4 Bb5/4 | A5/8 C6/4 A5/4 | G5/8 C6/4 E6/4 |
    F6/8 A6/4 F6/4 | D6/8 F6/4 D6/4 | E6/8 D6/4 C6/4 | G5/8 B5/4 G5/4 |`;
  const hA = [F,Em,Dm,C,F,Am,Bb,Cs].join(' ');
  const hB = [Dm,Bb,F,C,Dm,Bb,Cs,Cs].join(' ');
  const bA = [ba('F2','C3'),ba('E2','B2'),ba('D2','A2'),ba('C2','G2'),ba('F2','C3'),ba('A2','E3'),ba('Bb2','F3'),ba('C2','G2')].join(' ');
  const bB = [ba('D2','A2'),ba('Bb2','F3'),ba('F2','C3'),ba('C2','G2'),ba('D2','A2'),ba('Bb2','F3'),ba('C2','G2'),ba('C2','G2')].join(' ');
  Music.song({
    id: 'ori-hoshizora', title: 'ほしぞらただよう', composer: 'おんがくばこ', source: 'original',
    bpm: 90, beats: 4, tags: ['うちゅう', 'ふしぎ', 'よる'],
    parts: [
      { role: 'melody', notes: [A,B,A].join(' ') },
      { role: 'harmony', notes: [hA,hB,hA].join(' '), vol: 0.5 },
      { role: 'bass', notes: [bA,bB,bA].join(' ') }
    ]
  });
})();
