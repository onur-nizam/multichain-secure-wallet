import { pbkdf2HmacSha512 } from '../utils/crypto';

/**
 * Mnemonic → Seed dönüşümü (BIP-39)
 * @param mnemonic Kelime dizisi
 * @param passphrase Ekstra parola (opsiyonel)
 */
export function mnemonicToSeed(mnemonic: string, passphrase = ''): Uint8Array {
  const norm = mnemonic.normalize('NFKD');
  const salt = ('mnemonic' + passphrase).normalize('NFKD');
  return pbkdf2HmacSha512(norm, salt, 2048, 64);
}
