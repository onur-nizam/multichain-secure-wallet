import { BIP32Node, deriveChild, fromSeed } from './secp256k1';

/**
 * "m/44'/60'/0'/0/0" tarzı path'i parse eder → index listesi
 */
function parsePath(path: string): number[] {
  if (!path.startsWith('m')) throw new Error('Path must start with m');
  const parts = path.split('/');
  const idxs: number[] = [];
  for (let i = 1; i < parts.length; i++) {
    let p = parts[i].trim();
    if (p === '') continue;
    const hardened = p.endsWith("'") || p.endsWith('h') || p.endsWith('H');
    if (hardened) p = p.slice(0, -1);
    const n = parseInt(p, 10);
    if (!Number.isFinite(n) || n < 0) throw new Error(`Invalid index: ${parts[i]}`);
    idxs.push(hardened ? (n + 0x80000000) : n);
  }
  return idxs;
}

/**
 * Seed → path üzerinden BIP32 child node üretir
 */
export function derivePathFromSeed(path: string, seed: Uint8Array): BIP32Node {
  let node: BIP32Node = fromSeed(seed);
  const idxs = parsePath(path);
  for (const i of idxs) node = deriveChild(node, i);
  return node;
}
