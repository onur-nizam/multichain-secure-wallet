import { getSecp256k1PublicKey, ripemd160, sha256 } from '../utils/crypto';
import { base58Encode } from '../utils/base58';
import { concatBytes, bytesToHex } from '../utils/bytes';

// Litecoin P2PKH mainnet version byte = 0x30 (48 dec) → genellikle 'L' ile başlar
const LTC_P2PKH = 0x30;

export function ltcAddressFromPriv(priv: Uint8Array): { publicKeyHex: string; address: string } {
  const pubCompressed = getSecp256k1PublicKey(priv, true);
  const h160 = ripemd160(sha256(pubCompressed));
  const verPayload = concatBytes(new Uint8Array([LTC_P2PKH]), h160);
  const check = sha256(sha256(verPayload)).slice(0, 4);
  const addr = base58Encode(concatBytes(verPayload, check));
  return { publicKeyHex: bytesToHex(pubCompressed), address: addr };
}
