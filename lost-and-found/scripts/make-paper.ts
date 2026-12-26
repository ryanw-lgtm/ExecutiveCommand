/** Generates public/grain.png: a tileable paper grain, transparent black laid over flat colour. */
import fs from 'node:fs';
import zlib from 'node:zlib';

const N = 512;
let seed = 7;
const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const px = new Float32Array(N * N).fill(0);

// Soft mottling: tileable value noise at a few scales.
for (const [cells, amp] of [[8, 5], [24, 5], [96, 6], [256, 7]]) {
  const g = Array.from({length: cells * cells}, () => rnd() - 0.5);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x / N) * cells, v = (y / N) * cells;
    const i = Math.floor(u), j = Math.floor(v);
    const s = (q: number) => q * q * (3 - 2 * q);
    const a = s(u - i), b = s(v - j);
    const at = (p: number, q: number) => g[(q % cells) * cells + (p % cells)];
    px[y * N + x] += 2 * amp * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b);
  }
}
// Fibres.
for (let k = 0; k < 900; k++) {
  let x = rnd() * N, y = rnd() * N, a = rnd() * 6.283;
  const tone = rnd() < 0.6 ? -9 : 7;
  for (let s = 0; s < 14 + rnd() * 26; s++) {
    px[((Math.floor(y) + N) % N) * N + ((Math.floor(x) + N) % N)] += tone;
    a += (rnd() - 0.5) * 0.4;
    x += Math.cos(a); y += Math.sin(a);
  }
}

const raw = Buffer.alloc((2 * N + 1) * N);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) raw[y * (2 * N + 1) + 2 + 2 * x] = 255 - Math.max(0, Math.min(255, 238 + px[y * N + x]));
const chunk = (type: string, data: Buffer) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(body));
  return Buffer.concat([len, body, crc]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 4; // grey + alpha: black grain at the strength a multiply would give
fs.writeFileSync(new URL('../public/grain.png', import.meta.url), Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, {level: 9})), chunk('IEND', Buffer.alloc(0)),
]));
