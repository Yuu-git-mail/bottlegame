// ゆきのくにのすず（オリジナル）
(function () {
  const bell = (a,b) => `${a}/1 R/1 ${b}/1 R/1 ${a}/1 R/1 ${b}/1 R/1 ${a}/1 R/1 ${b}/1 R/1 ${a}/1 R/1 ${b}/1 R/1 |`;
  const ba = (a,b) => `${a}/4 ${b}/4 ${a}/4 ${b}/4 |`;
  const A = `
    E5/2 G5/2 C6/4 G5/2 E5/2 G5/4 | A5/4 C6/2 B5/2 A5/4 E5/4 | F5/2 A5/2 C6/4 A5/2 F5/2 A5/4 | D6/4 B5/4 G5/4 D5/4 |
    E5/2 G5/2 C6/4 E6/4 G6/4 | G5/4 B5/4 E6/8 | A5/2 C6/2 F6/4 E6/4 C6/4 | D6/4 B5/4 G5/8 |`;
  const B = `
    D6/4 F6/4 A5/4 D6/4 | B5/4 D6/4 G6/8 | E6/4 C6/4 G5/8 | C6/4 E6/4 A5/8 |
    A5/4 C6/4 F6/4 A5/4 | Ab5/4 C6/4 F6/8 | E6/4 D6/4 C6/8 | G5/4 B5/4 D6/8 |`;
  const hA = [bell('E5','G5'),bell('E5','A5'),bell('F5','A5'),bell('D5','G5'),bell('E5','G5'),bell('E5','B5'),bell('F5','A5'),bell('D5','G5')].join(' ');
  const hB = [bell('F5','A5'),bell('D5','G5'),bell('E5','G5'),bell('E5','A5'),bell('F5','A5'),bell('F5','Ab5'),bell('E5','G5'),bell('D5','G5')].join(' ');
  const bA = [ba('C3','G3'),ba('A2','E3'),ba('F2','C3'),ba('G2','D3'),ba('C3','G3'),ba('E2','B2'),ba('F2','C3'),ba('G2','D3')].join(' ');
  const bB = [ba('D3','A3'),ba('G2','D3'),ba('C3','G3'),ba('A2','E3'),ba('F2','C3'),ba('F2','C3'),ba('C3','G3'),ba('G2','D3')].join(' ');
  Music.song({
    id: 'ori-yukinokuni', title: 'ゆきのくにのすず', composer: 'おんがくばこ', source: 'original',
    bpm: 112, beats: 4, tags: ['ゆき', 'きせつ', 'かわいい', 'ゲーム'],
    parts: [
      { role: 'melody', notes: [A,A,B,A].join(' ') },
      { role: 'harmony', notes: [hA,hA,hB,hA].join(' '), vol: 0.5 },
      { role: 'bass', notes: [bA,bA,bB,bA].join(' ') }
    ]
  });
})();
