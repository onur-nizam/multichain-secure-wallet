import { getSecp256k1PublicKey, ripemd160, sha256 } from '../utils/crypto';
import { base58Encode } from '../utils/base58';
import { concatBytes, bytesToHex } from '../utils/bytes';

export function btcAddressFromPriv(priv: Uint8Array): { publicKeyHex: string; address: string } {
  const pubCompressed = getSecp256k1PublicKey(priv, true);
  const h160 = ripemd160(sha256(pubCompressed));
  const verPayload = concatBytes(new Uint8Array([0x00]), h160); // mainnet P2PKH
  const check = sha256(sha256(verPayload)).slice(0, 4);
  const addr = base58Encode(concatBytes(verPayload, check));
  return { publicKeyHex: bytesToHex(pubCompressed), address: addr };
}
