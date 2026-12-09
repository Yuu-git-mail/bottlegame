// トルコ行進曲（モーツァルト）。https://www.mutopiaproject.org/ftp/MozartWA/KV331/KV331_3_RondoAllaTurca/ の MIDI（Public Domain）から music/tools/midi2song.mjs で取り込み（1〜40 小節）
Music.song({
  id: 'turkish-march', title: 'トルコ行進曲', composer: 'モーツァルト', source: 'pd',
  bpm: 116, beats: 2, tags: ["げんき","クラシック名曲"],
  credit: "Mutopia Project https://www.mutopiaproject.org/ftp/MozartWA/KV331/KV331_3_RondoAllaTurca/ (Public Domain)",
  parts: [
    { role: 'melody', notes: `
      B4/1 A4/1 Ab4/1 A4/1 C5/2 R/2 | D5/1 C5/1 B4/1 C5/1 E5/2 R/2 | F5/1 E5/1 Eb5/1 E5/1 B5/1 A5/1 Ab5/1 A5/1 | B5/1 A5/1 Ab5/1 A5/1 C6/4 |
      A5/2 C6/1.667 G5/0.333 B5/2 A5/2 | G5/2 A5/1.667 G5/0.333 B5/2 A5/2 | G5/2 A5/1.667 G5/0.333 B5/2 A5/2 | G5/2 F#5/2 E5/4 |
      E5/2 F5/2 G5/2 G5/2 | A5/1 G5/1 F5/1 E5/1 D5/2 G4/2 | E5/2 F5/2 G5/2 G5/2 | A5/1 G5/1 F5/1 E5/1 D5/4 |
      C5/2 D5/2 E5/2 E5/2 | F5/1 E5/1 D5/1 C5/1 B4/2 E4/2 | C5/2 D5/2 E5/2 E5/2 | F5/1 E5/1 D5/1 C5/1 B4/4 |
      B4/1 A4/1 Ab4/1 A4/1 C5/2 R/2 | D5/1 C5/1 B4/1 C5/1 E5/2 R/2 | F5/1 E5/1 Eb5/1 E5/1 B5/1 A5/1 Ab5/1 A5/1 | B5/1 A5/1 Ab5/1 A5/1 C6/2 R/2 |
      A5/2 B5/2 C6/2 B5/2 | A5/2 Ab5/2 A5/2 E5/2 | F5/2 D5/2 C5/4 | B4/3 A4/0.667 B4/0.333 A4/4 |
      A5/2 B5/2 C#6/4 | A5/2 B5/2 C#6/2 B5/2 | A5/2 Ab5/2 F#5/2 Ab5/2 | A5/2 B5/2 Ab5/2 E5/2 |
      A5/2 B5/2 C#6/4 | A5/2 B5/2 C#6/2 B5/2 | A5/2 Ab5/2 F#5/2 B5/2 | Ab5/2 E5/2 A5/4 |
      C#6/1 D6/1 C#6/1 B5/1 A5/1 B5/1 A5/1 Ab5/1 | F#5/1 A5/1 Ab5/1 F#5/1 F5/1 F#5/1 Ab5/1 F5/1 | C#5/1 Eb5/1 F5/1 C#5/1 F#5/1 F5/1 F#5/1 Ab5/1 | A5/1 Ab5/1 A5/1 B5/1 C#6/1 C6/1 C#6/1 C6/1 |
      C#6/1 D6/1 C#6/1 B5/1 A5/1 B5/1 A5/1 Ab5/1 | F#5/1 A5/1 Ab5/1 F#5/1 E5/1 F#5/1 Ab5/1 E5/1 | C#5/1 Eb5/1 E5/1 C#5/1 Eb5/1 E5/1 F#5/1 Eb5/1 | C5/1 C#5/1 Eb5/1 C5/1 C#5/4 |` },
    { role: 'bass', notes: `
      R/4 A3/2 C4/2 | C4/2 C4/2 A3/2 C4/2 | C4/2 C4/2 A3/2 C4/2 | A3/2 C4/2 A3/2 C4/2 |
      C4/2 C4/2 E3/2 B3/2 | B3/2 B3/2 E3/2 B3/2 | B3/2 B3/2 E3/2 B3/2 | B2/2 B3/2 E3/4 |
      R/4 C3/2 C4/2 | E3/2 E4/2 G3/4 | R/4 C3/2 C4/2 | E3/2 E4/2 G3/4 |
      R/4 A2/2 A3/2 | C3/2 C4/2 E3/4 | R/4 A2/2 A3/2 | C3/2 C4/2 E3/4 |
      R/4 A3/2 C4/2 | C4/2 C4/2 A3/2 C4/2 | C4/2 C4/2 A3/2 C4/2 | A3/2 C4/2 F3/2 A3/2 |
      A3/2 A3/2 E3/2 A3/2 | D3/2 F3/2 C3/2 E3/2 | D3/2 F3/2 E3/2 E3/2 | E3/2 E3/2 A2/3.667 R/0.333 |
      R/3.667 A2/0.333 E3/0.333 R/1.667 A3/2 | A3/2 A3/1.667 A2/0.333 E3/0.333 R/1.667 A3/2 | A3/2 A3/1.667 D2/0.333 A2/0.333 R/1.667 D3/1.667 Eb2/0.333 | A2/0.333 R/1.667 Eb3/1.667 E2/0.333 B2/0.333 R/1.667 E3/2 |
      E3/2 E3/1.667 A2/0.333 E3/0.333 R/1.667 A3/2 | A3/2 A3/1.667 A2/0.333 E3/0.333 R/1.667 A3/2 | A3/2 A3/1.667 D2/0.333 A2/0.333 R/1.667 D3/1.667 E2/0.333 | B2/0.333 R/1.667 E3/2 A2/4 |
      R/4 F#3/2 A3/2 | A3/2 A3/2 Ab3/2 B3/2 | B3/2 B3/2 F#3/2 A3/2 | A3/2 A3/2 F3/2 Ab3/2 |
      Ab3/2 Ab3/2 F#3/2 A3/2 | A3/2 A3/2 Ab3/2 C#4/2 | C#4/2 C#4/2 Ab3/2 Eb4/2 | Eb4/2 Eb4/2 C#4/4 |` }
  ]
});
