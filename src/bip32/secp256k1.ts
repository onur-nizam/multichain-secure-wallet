import { createHmac, createHash } from 'node:crypto';
import { getSecp256k1PublicKey } from '../utils/crypto';
import { concatBytes, u32BE } from '../utils/bytes';

// secp256k1 order
const CURVE_N = BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141');

// ---- helpers ----
function ser256(i: bigint): Uint8Array {
  const b = new Uint8Array(32);
  for (let j = 31; j >= 0; j--) {
    b[j] = Number(i & 0xffn);
    i >>= 8n;
  }
  return b;
}

function parse256(b: Uint8Array): bigint {
  let n = 0n;
  for (let i = 0; i < b.length; i++) n = (n << 8n) | BigInt(b[i]);
  return n;
}

// HASH160 = RIPEMD160(SHA256(x))
function hash160(buf: Uint8Array): Uint8Array {
  const sha = createHash('sha256').update(buf).digest();
  return createHash('ripemd160').update(sha).digest();
}

// ---- types ----
export interface BIP32Node {
  key: Uint8Array;       // 32-byte private key
  chainCode: Uint8Array; // 32-byte chain code
  depth: number;
  index: number;
  parentFingerprint: number;
}

// ---- master from seed ----
export function fromSeed(seed: Uint8Array): BIP32Node {
  const I = createHmac('sha512', 'Bitcoin seed').update(seed).digest();
  const key = I.subarray(0, 32);
  const chainCode = I.subarray(32);
  const k = parse256(key);
  if (k === 0n || k >= CURVE_N) throw new Error('Invalid master key');
  return { key, chainCode, depth: 0, index: 0, parentFingerprint: 0x00000000 };
}

// parent fingerprint: first 4 bytes of HASH160(compressed pubkey)
export function fingerprint(node: BIP32Node): number {
  const pub = getSecp256k1PublicKey(node.key, true);
  const h = hash160(pub);
  return (h[0] << 24) | (h[1] << 16) | (h[2] << 8) | h[3];
}

// ---- child derivation ----
export function deriveChild(node: BIP32Node, index: number): BIP32Node {
  const hardened = index >= 0x80000000;
  let data: Uint8Array;

  if (hardened) {
    // data = 0x00 || ser256(kpar) || ser32(index)
    data = concatBytes(new Uint8Array([0x00]), node.key, u32BE(index));
  } else {
    // data = serP(point(kpar)) || ser32(index)  (compressed pubkey)
    const pub = getSecp256k1PublicKey(node.key, true);
    data = concatBytes(pub, u32BE(index));
  }

  const I = createHmac('sha512', node.chainCode).update(data).digest();
  const IL = I.subarray(0, 32);
  const IR = I.subarray(32);

  const il = parse256(IL);
  if (il >= CURVE_N) {
    // invalid, skip to next index (simple retry per BIP-32 guidance)
    return deriveChild(node, index + 1);
  }

  const ki = (il + parse256(node.key)) % CURVE_N;
  if (ki === 0n) {
    // invalid, skip to next index
    return deriveChild(node, index + 1);
  }

  const childKey = ser256(ki);
  return {
    key: childKey,
    chainCode: IR,
    depth: node.depth + 1,
    index,
    parentFingerprint: fingerprint(node)
  };
}
