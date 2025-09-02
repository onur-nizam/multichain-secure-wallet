import { getSecp256k1PublicKey } from '../utils/crypto';
import { keccak256 } from '../utils/keccak';
import { bytesToHex } from '../utils/bytes';

// EIP-55 checksum
function toChecksumAddress(lowerHexNo0x: string): string {
  const hash = bytesToHex(keccak256(new TextEncoder().encode(lowerHexNo0x))).slice(0); // hex string
  let out = '0x';
  for (let i = 0; i < lowerHexNo0x.length; i++) {
    const ch = lowerHexNo0x[i];
    const nibble = parseInt(hash[i], 16);
    out += (/[a-f]/.test(ch) && nibble >= 8) ? ch.toUpperCase() : ch;
  }
  return out;
}

export function ethAddressFromPriv(priv: Uint8Array): { publicKeyHex: string; address: string } {
  const pubUncompressed = getSecp256k1PublicKey(priv, false); // 65 bytes, 0x04 + X + Y
  const pub = pubUncompressed.slice(1); // drop 0x04
  const hash = keccak256(pub);          // keccak-256
  const addrLower = bytesToHex(hash.slice(-20)); // last 20 bytes
  const address = toChecksumAddress(addrLower);
  return { publicKeyHex: bytesToHex(pubUncompressed), address };
}
