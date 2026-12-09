// エリーゼのために（ベートーヴェン）。https://www.mutopiaproject.org/ftp/BeethovenLv/WoO59/fur_Elise_WoO59/ の MIDI（Public Domain）から music/tools/midi2song.mjs で取り込み（1〜24 小節）
Music.song({
  id: 'fur-elise', title: 'エリーゼのために', composer: 'ベートーヴェン', source: 'pd',
  bpm: 72, beats: 3, beatUnit: 8, tags: ["のんびり","クラシック名曲"],
  credit: "Mutopia Project https://www.mutopiaproject.org/ftp/BeethovenLv/WoO59/fur_Elise_WoO59/ (Public Domain)",
  parts: [
    { role: 'melody', notes: `
      E5/1 Eb5/1 E5/1 Eb5/1 E5/1 B4/1 | D5/1 C5/1 A4/2 R/1 C4/1 | E4/1 A4/1 B4/2 R/1 E4/1 | Ab4/1 B4/1 C5/2 R/1 E4/1 |
      E5/1 Eb5/1 E5/1 Eb5/1 E5/1 B4/1 | D5/1 C5/1 A4/2 R/1 C4/1 | E4/1 A4/1 B4/2 R/1 E4/1 | C5/1 B4/1 A4/4 |
      A4/2 R/1 B4/1 C5/1 D5/1 | E5/3 G4/1 F5/1 E5/1 | D5/3 F4/1 E5/1 D5/1 | C5/3 E4/1 D5/1 C5/1 |
      B4/2 R/1 E4/1 E5/1 R/1 | R/1 E5/1 E6/1 R/2 Eb5/1 | E5/2 R/1 Eb5/1 E5/1 Eb5/1 | E5/1 Eb5/1 E5/1 B4/1 D5/1 C5/1 |
      A4/2 R/1 C4/1 E4/1 A4/1 | B4/2 R/1 E4/1 Ab4/1 B4/1 | C5/2 R/1 E4/1 E5/1 Eb5/1 | E5/1 Eb5/1 E5/1 B4/1 D5/1 C5/1 |
      A4/2 R/1 C4/1 E4/1 A4/1 | B4/2 R/1 E4/1 C5/1 B4/1 | A4/2 R/1 B4/1 C5/1 D5/1 | A4/2 R/1 C5/1 C5/1 C5/0.667 A4/0.333 |` },
    { role: 'bass', notes: `
      R/6 | R/2 A2/1 E3/1 A3/1 R/1 | R/2 E2/1 E3/1 Ab3/1 R/1 | R/2 A2/1 E3/1 A3/1 R/1 |
      R/6 | R/2 A2/1 E3/1 A3/1 R/1 | R/2 E2/1 E3/1 Ab3/1 R/1 | R/2 A2/1 E3/1 A3/1 R/1 |
      A2/1 E3/1 A3/1 R/3 | C3/1 G3/1 C4/1 R/3 | G2/1 G3/1 B3/1 R/3 | A2/1 E3/1 A3/1 R/3 |
      E2/1 E3/1 E4/1 R/2 E4/1 | E5/1 R/2 Eb5/1 E5/1 R/1 | R/1 Eb5/1 E5/1 R/3 | R/6 |
      A2/1 E3/1 A3/1 R/3 | E2/1 E3/1 Ab3/1 R/3 | A2/1 E3/1 A3/1 R/3 | R/6 |
      A2/1 E3/1 A3/1 R/3 | E2/1 E3/1 Ab3/1 R/3 | A2/1 E3/1 A3/1 R/3 | A2/1 E3/1 A3/1 Bb3/1 A3/1 G3/1 |` }
  ]
});
