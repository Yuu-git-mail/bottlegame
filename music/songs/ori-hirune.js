// おひるねのうた（オリジナル）
(function () {
  const w = (a, b) => `${a}/8 ${b}/4 |`;
  const A = `
    A4/6 C5/3 F5/3 | E5/4 D5 C5 | D5/6 F5/3 D5/3 | E5/6 G5/3 E5/3 |
    A5/6 F5/3 C5/3 | D5/4 F5 A4 | D5/6 E5/6 | F5/12 |`;
  const B = `
    F5/6 A5/3 F5/3 | G5/4 Bb5 D6 | C6/6 G5/3 E5/3 | A5/6 F5/3 C5/3 |
    D5/4 F5 A5 | D6/6 C6/3 Bb5/3 | A5/6 G5/6 | G5/6 E5/3 G5/3 |`;
  const bA = [w('F3','C4'),w('F3','C4'),w('Bb2','F3'),w('C3','G3'),w('F3','C4'),w('D3','A3'),w('Bb2','F3')+' '+'',w('F3','C4')].join(' ');
  const bB = [w('D3','A3'),w('G2','D3'),w('C3','G3'),w('F3','C4'),w('D3','A3'),w('Bb2','F3'),w('C3','G3'),w('C3','G3')].join(' ');
  Music.song({
    id: 'ori-hirune', title: 'おひるねのうた', composer: 'おんがくばこ', source: 'original',
    bpm: 80, beats: 3, tags: ['のんびり', 'ねむい'],
    parts: [
      { role: 'melody', notes: [A,B,A].join(' ') },
      { role: 'bass', notes: [bA,bB,bA].join(' ') }
    ]
  });
})();
