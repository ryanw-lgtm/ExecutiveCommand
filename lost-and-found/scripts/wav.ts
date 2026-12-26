import fs from 'node:fs';

/** Mono 16-bit PCM only, which is all this studio writes. */
export const readWav = (file: string | URL): {rate: number; data: Float32Array} => {
  const b = fs.readFileSync(file);
  const rate = b.readUInt32LE(24);
  let p = 12;
  while (b.toString('latin1', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4);
  const n = Math.min(b.readUInt32LE(p + 4), b.length - p - 8) >> 1;
  const data = new Float32Array(n);
  for (let i = 0; i < n; i++) data[i] = b.readInt16LE(p + 8 + i * 2) / 32768;
  return {rate, data};
};

export const writeWav = (file: string | URL, data: Float32Array, rate: number) => {
  const pcm = Buffer.alloc(44 + data.length * 2);
  pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + data.length * 2, 4); pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(rate, 24);
  pcm.writeUInt32LE(rate * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(data.length * 2, 40);
  data.forEach((v, i) => pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32700), 44 + i * 2));
  fs.writeFileSync(file, pcm);
};
