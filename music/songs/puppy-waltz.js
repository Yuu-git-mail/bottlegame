// 子犬のワルツ（ショパン）。https://www.mutopiaproject.org/ftp/ChopinFF/O64/chopin_valse_op64_no1/ の MIDI（Public Domain）から music/tools/midi2song.mjs で取り込み（1〜68 小節）
Music.song({
  id: 'puppy-waltz', title: '子犬のワルツ', composer: 'ショパン', source: 'pd',
  bpm: 280, beats: 3, tags: ["げんき","かわいい","クラシック名曲"],
  credit: "Mutopia Project https://www.mutopiaproject.org/ftp/ChopinFF/O64/chopin_valse_op64_no1/ (Public Domain)",
  parts: [
    { role: 'melody', notes: `
      Ab4/4 G4/2 Ab4/2 C5/2 Bb4/2 | G4/2 Ab4/2 Bb4/2 Ab4/2 C5/2 Bb4/2 | G4/2 Ab4/2 C5/2 Bb4/2 G4/2 Ab4/2 | C5/2 Bb4/2 G4/2 Ab4/2 C5/2 Bb4/2 |
      G4/2 Ab4/2 C5/2 Bb4/2 G4/2 Ab4/2 | C5/2 Bb4/2 G4/2 Ab4/2 C5/2 Bb4/2 | G4/2 Ab4/2 C5/2 Bb4/2 G4/2 Ab4/2 | Bb4/2 C5/2 C#5/2 Eb5/2 F5/2 F#5/2 |
      Bb5/6 Ab5/2 F#5/2 F5/2 | F5/2 Eb5/2 Eb5/2 D5/2 Eb5/4 | Bb5/6 Ab5/2 F#5/2 F5/2 | F5/2 Eb5/2 D5/2 Eb5/2 F5/2 Bb4/2 |
      G4/2 Ab4/2 C5/2 Bb4/2 G4/2 Ab4/2 | C5/2 Bb4/2 G4/2 Ab4/2 C5/2 Bb4/2 | G4/2 Ab4/2 C5/2 Bb4/2 G4/2 Ab4/2 | Bb4/2 C5/2 C#5/2 Eb5/2 F5/2 F#5/2 |
      Bb5/6 Ab5/2 F#5/2 F5/2 | F5/2 Eb5/2 Eb5/2 D5/2 Eb5/4 | Bb5/6 Ab5/2 F#5/2 F5/2 | Eb5/2 F5/2 Eb5/2 D5/2 Eb5/2 E5/2 |
      F5/1.333 F#5/1.333 F5/1.333 E5/2 F5/2 Ab5/2 F#5/2 | F5/2 F#5/2 F5/2 E5/2 F5/2 Bb5/2 | Ab5/1.333 Bb5/1.333 Ab5/1.333 G5/2 Ab5/2 C6/2 Bb5/2 | Ab5/2 Bb5/2 Ab5/2 G5/2 Ab5/2 C#6/2 |
      C6/2 Bb5/2 Ab5/2 F#5/2 F5/2 Eb5/2 | C#5/2 C5/2 Bb4/2 Ab4/2 F#4/2 F4/2 | Eb4/2 C#4/2 C4/2 Eb4/2 Bb4/2 Ab4/2 | G4/2 Ab4/2 Bb4/2 C5/2 C#5/2 Eb5/2 |
      F5/1.333 F#5/1.333 F5/1.333 E5/2 F5/2 Ab5/2 F#5/2 | F5/2 F#5/2 F5/2 E5/2 F5/2 Bb5/2 | Ab5/1.333 Bb5/1.333 Ab5/1.333 G5/2 Ab5/2 C6/2 Bb5/2 | Ab5/2 Bb5/2 Ab5/2 G5/2 Ab5/2 F6/2 |
      Eb6/2 C#6/2 C6/2 Bb5/2 Ab5/2 F#5/2 | F5/2 Eb5/2 C#5/2 C5/2 Bb4/2 Ab4/2 | A4/2 C5/2 Bb4/2 F4/2 F#4/2 C4/2 | C#4/4 R/4 F5/4 |
      F5/1.333 F#5/1.333 F5/1.333 E5/2 F5/2 Ab5/2 F#5/2 | F5/2 F#5/2 F5/2 E5/2 F5/2 Bb5/2 | Ab5/1.333 Bb5/1.333 Ab5/1.333 G5/2 Ab5/2 C6/2 Bb5/2 | Ab5/2 Bb5/2 Ab5/2 G5/2 Ab5/2 C#6/2 |
      C6/2 Bb5/2 Ab5/2 F#5/2 F5/2 Eb5/2 | C#5/2 C5/2 Bb4/2 Ab4/2 F#4/2 F4/2 | Eb4/2 C#4/2 C4/2 Eb4/2 Bb4/2 Ab4/2 | G4/2 Ab4/2 Bb4/2 C5/2 C#5/2 Eb5/2 |
      F5/1.333 F#5/1.333 F5/1.333 E5/2 F5/2 Ab5/2 F#5/2 | F5/2 F#5/2 F5/2 E5/2 F5/2 Bb5/2 | Ab5/1.333 Bb5/1.333 Ab5/1.333 G5/2 Ab5/2 C6/2 Bb5/2 | Ab5/2 Bb5/2 Ab5/2 G5/2 Ab5/2 F6/2 |
      Eb6/2 C#6/2 C6/2 Bb5/2 Ab5/2 F#5/2 | F5/2 Eb5/2 C#5/2 C5/2 Bb4/2 Ab4/2 | A4/2 C5/2 Bb4/2 F4/2 F#4/2 C4/2 | C#4/4 R/4 Ab4/4~ |
      Ab4/8 Eb4/4 | Ab4/8 E4/4 | Ab4/8 F4/4 | F5/8 F5/4~ |
      F5/8 Bb4/4 | F5/8 C5/4 | Eb5/8 C#5/4 | C5/3 Eb5/3 C#5/3 Bb4/3 |
      Ab4/8 Eb4/4 | Ab4/8 E4/4 | Ab4/8 F4/4 | F5/12 |
      C5/4 B4/4 C5/4 | Ab5/4 Bb4/4 G5/4 | A4/4 F#5/4 Ab4/4 | F5/4 F4/4 Bb4/4 |` },
    { role: 'bass', notes: `
      R/12 | R/12 | R/12 | R/12 |
      C#3/4 Ab3/4 Ab3/4 | F3/4 Ab3/4 Ab3/4 | C#3/4 Ab3/4 Ab3/4 | F3/4 Ab3/4 Ab3/4 |
      Ab2/4 Ab3/4 Ab3/4 | Eb3/4 Ab3/4 Ab3/4 | Ab2/4 C4/4 C4/4 | Ab3/4 C4/4 C4/4 |
      C#3/4 Ab3/4 Ab3/4 | F3/4 Ab3/4 Ab3/4 | C#3/4 Ab3/4 Ab3/4 | F3/4 Ab3/4 Ab3/4 |
      Ab2/4 Ab3/4 Ab3/4 | Eb3/4 Ab3/4 Ab3/4 | Ab2/4 Ab3/4 Ab3/4 | Ab3/4 C4/4 Ab2/4 |
      A2/4 F3/4 F3/4 | Bb2/4 F3/4 F3/4 | C3/4 Ab3/4 Ab3/4 | C#3/4 Ab3/4 R/4 |
      F#3/4 Bb3/4 R/4 | Ab2/4 F3/4 R/4 | Ab2/4 F#3/4 F#3/4 | C#3/4 Ab3/4 R/4 |
      A3/12 | Bb3/12 | C4/12 | C#4/4 R/8 |
      F#3/4 R/8 | Ab2/4 F3/4 R/4 | Ab2/4 F#3/4 F#3/4 | C#3/4 Ab3/4 R/4 |
      A2/4 F3/4 F3/4 | Bb2/4 F3/4 F3/4 | C3/4 Ab3/4 Ab3/4 | C#3/4 Ab3/4 R/4 |
      F#3/4 Bb3/4 R/4 | Ab2/4 F3/4 R/4 | Ab2/4 F#3/4 F#3/4 | C#3/4 Ab3/4 R/4 |
      A3/12 | Bb3/12 | C4/12 | C#4/4 R/8 |
      F#3/4 R/8 | Ab2/4 F3/4 R/4 | Ab2/4 F#3/4 F#3/4 | C#3/4 Ab3/4 R/4 |
      Ab2/4 F#3/4 F#3/4 | F#3/4 F#3/4 F#3/4 | C#3/4 Ab3/4 Ab3/4 | Ab2/4 Ab3/4 Ab3/4 |
      Eb3/4 Ab3/4 Ab3/4 | Ab2/4 Ab3/4 Ab3/4 | C#3/4 Ab3/4 Ab3/4 | F3/4 Ab3/4 Ab3/4 |
      C3/4 F#3/4 F#3/4 | Ab2/4 F#3/4 F#3/4 | C#3/4 Ab3/4 Ab3/4 | B2/4 Ab3/4 Ab3/4 |
      C3/4 Ab3/4 Ab3/4 | C2/4 G3/4 R/4 | F2/4 R/4 F3/4 | R/12 |` }
  ]
});
