/** A short, soft tune made in code, so the lab needs no media file. Returns a blob: URL for <audio>. */
export function createHoldMusic(): string {
  const rate = 8000;
  const notes = [262, 330, 392, 523, 392, 330, 294, 349, 440, 587, 440, 349];
  const perNote = rate / 2;
  const samples = notes.length * perNote;
  const view = new DataView(new ArrayBuffer(44 + samples));
  const text = (at: number, value: string) => [...value].forEach((char, i) => view.setUint8(at + i, char.charCodeAt(0)));

  // WAV header: PCM, mono, 8 bit.
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, 'data');
  view.setUint32(40, samples, true);

  for (let i = 0; i < samples; i++) {
    const note = notes[Math.floor(i / perNote)] ?? 0;
    const fade = 1 - (i % perNote) / perNote;
    view.setUint8(44 + i, 128 + Math.round(24 * fade * Math.sin((2 * Math.PI * note * i) / rate)));
  }
  return URL.createObjectURL(new Blob([view], { type: 'audio/wav' }));
}
