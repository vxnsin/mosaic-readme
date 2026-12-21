// Small baseline JPEG decoder (huffman, 8 bit, any sampling, restart markers).
// Avatars and anime covers are baseline JPEGs; progressive ones throw and the
// card falls back to a "?" tile. No dependencies, so the action stays install-free.

const ZIGZAG = new Int32Array([
  0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28,
  35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63
]);

function buildHuffman(counts, symbols) {
  // map "length:code" -> symbol
  const table = new Map();
  let code = 0, k = 0;
  for (let len = 1; len <= 16; len++) {
    for (let i = 0; i < counts[len - 1]; i++) table.set((len << 16) | code++, symbols[k++]);
    code <<= 1;
  }
  return table;
}

// separable float idct, plenty fast for avatar-sized images
const COS = new Float64Array(64);
for (let x = 0; x < 8; x++) for (let u = 0; u < 8; u++) COS[x * 8 + u] = (u === 0 ? Math.SQRT1_2 : 1) * Math.cos(((2 * x + 1) * u * Math.PI) / 16);
function idct(block, out) {
  const tmp = new Float64Array(64);
  for (let y = 0; y < 8; y++) for (let u = 0; u < 8; u++) {
    let s = 0;
    for (let v = 0; v < 8; v++) s += COS[y * 8 + v] * block[v * 8 + u];
    tmp[y * 8 + u] = s / 2;
  }
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let s = 0;
    for (let u = 0; u < 8; u++) s += COS[x * 8 + u] * tmp[y * 8 + u];
    out[y * 8 + x] = Math.max(0, Math.min(255, Math.round(s / 2 + 128)));
  }
}

export function decodeJpeg(buf) {
  const d = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  if (d[0] !== 0xff || d[1] !== 0xd8) throw new Error('not a jpeg');
  const qt = [], dc = [], ac = [];
  let frame = null, restart = 0, pos = 2;
  const u16 = p => (d[p] << 8) | d[p + 1];

  while (pos < d.length) {
    if (d[pos] !== 0xff) { pos++; continue; }
    const marker = d[pos + 1];
    pos += 2;
    if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01 || marker === 0xff) continue;
    if (marker === 0xd9) break;
    const len = u16(pos), end = pos + len;
    let p = pos + 2;
    if (marker === 0xdb) {
      while (p < end) {
        const pq = d[p] >> 4, tq = d[p] & 15; p++;
        const t = new Int32Array(64);
        for (let i = 0; i < 64; i++) { t[ZIGZAG[i]] = pq ? u16(p) : d[p]; p += pq ? 2 : 1; }
        qt[tq] = t;
      }
    } else if (marker === 0xc4) {
      while (p < end) {
        const tc = d[p] >> 4, th = d[p] & 15; p++;
        const counts = d.subarray(p, p + 16); p += 16;
        const total = counts.reduce((a, b) => a + b, 0);
        const table = buildHuffman(counts, d.subarray(p, p + total)); p += total;
        (tc ? ac : dc)[th] = table;
      }
    } else if (marker === 0xc0 || marker === 0xc1) {
      const height = u16(p + 1), width = u16(p + 3), n = d[p + 5];
      const comps = [];
      for (let i = 0; i < n; i++) {
        const q = p + 6 + i * 3;
        comps.push({ id: d[q], h: d[q + 1] >> 4, v: d[q + 1] & 15, tq: d[q + 2] });
      }
      frame = { width, height, comps };
    } else if (marker === 0xc2 || marker === 0xc6 || marker === 0xca) {
      throw new Error('progressive jpeg not supported');
    } else if (marker === 0xdd) {
      restart = u16(p);
    } else if (marker === 0xda) {
      if (!frame) throw new Error('scan before frame');
      const ns = d[p]; p++;
      for (let i = 0; i < ns; i++) {
        const c = frame.comps.find(x => x.id === d[p]);
        c.td = d[p + 1] >> 4; c.ta = d[p + 1] & 15; p += 2;
      }
      pos = end;
      return decodeScan(d, pos, frame, qt, dc, ac, restart);
    }
    pos = end;
  }
  throw new Error('no image data');
}

function decodeScan(d, start, frame, qt, dcT, acT, restart) {
  const { width, height, comps } = frame;
  const hmax = Math.max(...comps.map(c => c.h)), vmax = Math.max(...comps.map(c => c.v));
  const mcuW = 8 * hmax, mcuH = 8 * vmax;
  const mcusX = Math.ceil(width / mcuW), mcusY = Math.ceil(height / mcuH);
  for (const c of comps) {
    c.bw = mcusX * c.h * 8; c.bh = mcusY * c.v * 8;
    c.pixels = new Uint8Array(c.bw * c.bh);
    c.pred = 0;
  }
  let pos = start, bitBuf = 0, bitCnt = 0;
  const readBit = () => {
    if (bitCnt === 0) {
      let b = d[pos++];
      if (b === 0xff) {
        const nx = d[pos];
        if (nx === 0) pos++;
        else if (nx >= 0xd0 && nx <= 0xd7) { b = 0; } // restart handled outside
      }
      bitBuf = b; bitCnt = 8;
    }
    bitCnt--;
    return (bitBuf >> bitCnt) & 1;
  };
  const receive = n => { let v = 0; for (let i = 0; i < n; i++) v = (v << 1) | readBit(); return v; };
  const extend = (v, n) => (n && v < 1 << (n - 1) ? v - (1 << n) + 1 : v);
  const decodeHuff = table => {
    let code = 0;
    for (let len = 1; len <= 16; len++) {
      code = (code << 1) | readBit();
      const s = table.get((len << 16) | code);
      if (s !== undefined) return s;
    }
    throw new Error('bad huffman code');
  };
  const block = new Float64Array(64), out = new Uint8Array(64);
  const decodeBlock = (c, bx, by) => {
    block.fill(0);
    const q = qt[c.tq];
    const t = decodeHuff(dcT[c.td]);
    c.pred += t ? extend(receive(t), t) : 0;
    block[0] = c.pred * q[0];
    for (let k = 1; k < 64;) {
      const rs = decodeHuff(acT[c.ta]), r = rs >> 4, s = rs & 15;
      if (!s) { if (r === 15) { k += 16; continue; } break; }
      k += r;
      if (k > 63) break;
      block[ZIGZAG[k]] = extend(receive(s), s) * q[ZIGZAG[k]];
      k++;
    }
    idct(block, out);
    for (let y = 0; y < 8; y++) c.pixels.set(out.subarray(y * 8, y * 8 + 8), (by * 8 + y) * c.bw + bx * 8);
  };
  let mcu = 0;
  const total = mcusX * mcusY;
  while (mcu < total) {
    const my = Math.floor(mcu / mcusX), mx = mcu % mcusX;
    for (const c of comps) for (let v = 0; v < c.v; v++) for (let h = 0; h < c.h; h++) decodeBlock(c, mx * c.h + h, my * c.v + v);
    mcu++;
    if (restart && mcu % restart === 0 && mcu < total) {
      bitCnt = 0;
      while (pos < d.length && !(d[pos] === 0xff && d[pos + 1] >= 0xd0 && d[pos + 1] <= 0xd7)) pos++;
      pos += 2;
      for (const c of comps) c.pred = 0;
    }
  }
  // upsample + color convert to rgba
  const rgba = new Uint8Array(width * height * 4);
  const sample = (c, x, y) => c.pixels[Math.floor((y * c.v) / vmax) * c.bw + Math.floor((x * c.h) / hmax)];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    if (comps.length === 1) { const g = sample(comps[0], x, y); rgba[i] = rgba[i + 1] = rgba[i + 2] = g; }
    else {
      const Y = sample(comps[0], x, y), cb = sample(comps[1], x, y) - 128, cr = sample(comps[2], x, y) - 128;
      rgba[i] = clamp(Y + 1.402 * cr); rgba[i + 1] = clamp(Y - 0.344136 * cb - 0.714136 * cr); rgba[i + 2] = clamp(Y + 1.772 * cb);
    }
    rgba[i + 3] = 255;
  }
  return { width, height, data: rgba };
}
const clamp = v => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
