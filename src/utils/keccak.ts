// Minimal Keccak-256 implementasyonu (Ethereum adresleri için)

const RC = [
  1n, 32898n, 9223372036854808714n, 9223372036854742908n, 32907n, 2147483649n,
  9223372039002292224n, 9223372039002259466n, 2147516416n, 2147483649n,
  9223372036854808585n, 9223372036854771712n, 2147483649n, 9223372036854771712n,
  9223372036854808577n, 9223372039002292353n, 32778n, 9223372039002259456n,
  9223372036854771712n, 2147483649n, 9223372036854808704n, 9223372036854808577n,
  2147516545n, 9223372036854743040n
];

const ROT = [
  [0, 36, 3, 41, 18],
  [1, 44, 10, 45, 2],
  [62, 6, 43, 15, 61],
  [28, 55, 25, 21, 56],
  [27, 20, 39, 8, 14]
];

function ROL(x: bigint, n: number): bigint {
  n %= 64;
  return ((x << BigInt(n)) | (x >> BigInt(64 - n))) & ((1n << 64n) - 1n);
}

export function keccak256(msg: Uint8Array): Uint8Array {
  const rate = 136; // Keccak[r=1088,c=512]
  const state = new BigUint64Array(25);

  // pad10*1
  const padded = new Uint8Array(Math.ceil((msg.length + 1 + 1) / rate) * rate);
  padded.set(msg);
  padded[msg.length] = 0x01;
  padded[padded.length - 1] |= 0x80;

  for (let i = 0; i < padded.length; i += rate) {
    for (let j = 0; j < rate / 8; j++) {
      let v = 0n;
      for (let k = 0; k < 8; k++) v |= BigInt(padded[i + j * 8 + k]) << BigInt(8 * k);
      state[j] ^= v;
    }
    keccakF(state);
  }

  // Squeeze 32 bytes
  const out = new Uint8Array(32);
  let o = 0;
  for (let j = 0; j < rate / 8 && o < 32; j++) {
    const v = state[j];
    for (let k = 0; k < 8 && o < 32; k++) {
      out[o++] = Number((v >> BigInt(8 * k)) & 0xffn);
    }
  }
  return out;
}

function keccakF(A: BigUint64Array) {
  for (let round = 0; round < 24; round++) {
    // θ
    const C = new BigUint64Array(5);
    for (let x = 0; x < 5; x++) C[x] = A[x] ^ A[x + 5] ^ A[x + 10] ^ A[x + 15] ^ A[x + 20];
    const D = new BigUint64Array(5);
    for (let x = 0; x < 5; x++) D[x] = C[(x + 4) % 5] ^ ROL(C[(x + 1) % 5], 1);

    for (let i = 0; i < 25; i += 5) {
      for (let x = 0; x < 5; x++) A[i + x] ^= D[x];
    }

    // ρ and π
    const B = new BigUint64Array(25);
    for (let x = 0; x < 5; x++) {
      for (let y = 0; y < 5; y++) {
        const X = y;
        const Y = (2 * x + 3 * y) % 5;
        B[Y * 5 + X] = ROL(A[x + y * 5], ROT[y][x]);
      }
    }

    // χ
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        A[x + y * 5] = B[x + y * 5] ^ ((~B[((x + 1) % 5) + y * 5]) & B[((x + 2) % 5) + y * 5]);
      }
    }

    // ι
    A[0] ^= RC[round];
  }
}
