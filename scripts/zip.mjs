/** Writes a zip with nothing but Node, so packing works the same on Windows, macOS and Linux. */
import { readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateRawSync } from 'node:zlib';

const DATE = (2026 - 1980) << 9 | 1 << 5 | 1; // one fixed date: the same files always give the same zip
const UTF8 = 0x800;

/** `names` are paths inside `dir`, with forward slashes. */
export function zip(out, dir, names) {
  const parts = [];
  const index = [];
  let at = 0;
  for (const name of [...names].sort()) {
    const path = Buffer.from(name);
    const data = readFileSync(`${dir}/${name}`);
    const packed = deflateRawSync(data, { level: 9 });
    // What the file's own header and its line in the index have in common.
    const info = Buffer.alloc(26);
    info.writeUInt16LE(20, 0);
    info.writeUInt16LE(UTF8, 2);
    info.writeUInt16LE(8, 4);
    info.writeUInt16LE(DATE, 8);
    info.writeUInt32LE(crc32(data), 10);
    info.writeUInt32LE(packed.length, 14);
    info.writeUInt32LE(data.length, 18);
    info.writeUInt16LE(path.length, 22);
    parts.push(Buffer.from('PK\x03\x04'), info, path, packed);
    const rest = Buffer.alloc(14);
    rest.writeUInt32LE(at, 10);
    index.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), info, rest, path);
    at += 30 + path.length + packed.length;
  }
  const list = Buffer.concat(index);
  const end = Buffer.alloc(22);
  end.write('PK\x05\x06', 'latin1');
  end.writeUInt16LE(names.length, 8);
  end.writeUInt16LE(names.length, 10);
  end.writeUInt32LE(list.length, 12);
  end.writeUInt32LE(at, 16);
  writeFileSync(out, Buffer.concat([...parts, list, end]));
}
