// きらきら星（フランス民謡）。見本の曲
Music.song({
  id: 'twinkle', title: 'きらきら星', composer: 'フランス民謡', source: 'pd',
  bpm: 100, beats: 4, tags: ['のんびり', 'こども'],
  parts: [
    { role: 'melody', notes: `
      C5/4 C5 G5 G5 | A5 A5 G5/8 | F5/4 F5 E5 E5 | D5 D5 C5/8 |
      [G5/4 G5 F5 F5 | E5 E5 D5/8 |]x2
      C5/4 C5 G5 G5 | A5 A5 G5/8 | F5/4 F5 E5 E5 | D5 D5 C5/8 |` },
    { role: 'bass', notes: `
      C3/8 E3 | F3 C3 | F3 C3 | G3 C3 |
      [C3/8 F3 | C3 G3 |]x2
      C3/8 E3 | F3 C3 | F3 C3 | G3 C3 |` }
  ]
});
