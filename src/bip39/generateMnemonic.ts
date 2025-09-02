import { randomBytes } from 'node:crypto';
import { sha256 } from '../utils/crypto';
import { WORDLIST_EN } from './wordlists/english';

// Yardımcı
function bitsToInt(bits: number[]): number {
  return bits.reduce((acc, b) => (acc << 1) | b, 0);
}

/**
 * BIP-39 Mnemonic üretir
 * @param language Şimdilik sadece "english"
 * @param strength Entropy bits (128=12 kelime, 256=24 kelime)
 */
export function generateMnemonic(
  language: 'english' | 'turkish',
  strength: 128 | 160 | 192 | 224 | 256 = 128
): string {
  if (language !== 'english') {
    throw new Error(`Wordlist for ${language} not implemented yet`);
  }
  const wordlist = WORDLIST_EN;
  if (wordlist.length !== 2048) {
    throw new Error('English wordlist missing (2048 words required)');
  }

  const entropy = randomBytes(strength / 8);
  const hash = sha256(entropy);
  const csLen = strength / 32;

  const bits: number[] = [];
  for (const byte of entropy) {
    for (let i = 7; i >= 0; i--) {
      bits.push((byte >> i) & 1);
    }
  }
  const csBits: number[] = [];
  for (let i = 0; i < csLen; i++) {
    csBits.push((hash[Math.floor(i / 8)] >> (7 - (i % 8))) & 1);
  }

  const full = bits.concat(csBits);
  const words: string[] = [];
  for (let i = 0; i < full.length / 11; i++) {
    const chunk = full.slice(i * 11, i * 11 + 11);
    const idx = bitsToInt(chunk);
    words.push(wordlist[idx]);
  }
  return words.join(' ');
}
