// 月の光（ドビュッシー）。https://www.mutopiaproject.org/ftp/DebussyC/L75/debussy_Ste_Bergamesq_Clair/ の MIDI（Public Domain）から music/tools/midi2song.mjs で取り込み（1〜14 小節）
Music.song({
  id: 'clair-de-lune', title: '月の光', composer: 'ドビュッシー', source: 'pd',
  bpm: 60, beats: 9, beatUnit: 8, tags: ["ねむい","よる","クラシック名曲"],
  credit: "Mutopia Project https://www.mutopiaproject.org/ftp/DebussyC/L75/debussy_Ste_Bergamesq_Clair/ (Public Domain)",
  parts: [
    { role: 'melody', notes: `
      R/4 Ab5/8 F5/6~ | F5/2 Eb5/2 F5/2 Eb5/12~ | Eb5/2 C#5/2 Eb5/2 C#5/3 F5/6 C#5/3~ | C#5/2 C5/2 C#5/2 C5/12 |
      F#4/2 Bb4/2 C5/2 Bb4/2 Eb5/2 Bb4/2 Ab4/2 Bb4/2 Ab4/2 | Eb4/2 F#4/2 Ab4/2 F#4/6 F4/6 | C#4/2 F4/2 F#4/2 F4/2 Bb4/2 F4/2 Eb4/2 F4/2 Eb4/2 | Bb3/2 C#4/2 Eb4/2 C#4/6 C4/6 |
      R/2 Ab3/4 Ab5/6 F5/6~ | F5/2 Eb5/2 F5/2 Eb5/12~ | Eb5/2 C#5/2 Eb5/2 Ab5/6 F5/6~ | F5/2 Eb5/2 F5/2 Eb5/6 C#5/6~ |
      C#5/2 C#5/2 Eb5/2 Bb5/3 Ab5/6 F4/3 | F5/2 Eb5/2 F5/2 Eb5/3 C#5/6 R/3 |` },
    { role: 'bass', notes: `
      R/2 F4/16 | F#4/18 | F4/18 | Eb4/18 |
      C#4/12 C4/6 | Bb3/12 A3/6 | Ab3/12 F#3/6 | F3/12 Eb3/3 Ab2/3 |
      C#2/2 R/2 F4/14 | F#2/2 F#3/16 | F2/2 F3/4 C#4/6 Ab3/6 | F#2/2 F#3/16 |
      Ab2/2 F3/4 B3/8 R/4 | Bb2/2 F3/7 C#4/9 |` }
  ]
});
