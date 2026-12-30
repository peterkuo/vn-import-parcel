// Custom crimson parcel icon for vn-import-parcel (180, 192, 512 px).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n - 0.5;
      const ny = (y + 0.5) / n - 0.5;
      const inBox = Math.abs(nx) < 0.28 && Math.abs(ny) < 0.25;
      const tapeV = Math.abs(nx) < 0.045 && Math.abs(ny) < 0.25;
      const tapeH = Math.abs(ny + 0.06) < 0.035 && Math.abs(nx) < 0.28;
      let color = 0x9c2b23; // Vietnam crimson background
      if (inBox) color = 0xf6f3ee; // warm paper parcel
      if (tapeV || tapeH) color = 0xd9a13b; // gold ribbon/tape
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
