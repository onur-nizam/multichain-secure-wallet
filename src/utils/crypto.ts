import { createHash, createHmac, pbkdf2Sync, createECDH } from 'node:crypto';
import { bytesToHex } from './bytes';

export const sha256 = (msg: Uint8Array): Uint8Array =>
  createHash('sha256').update(msg).digest();

export const ripemd160 = (msg: Uint8Array): Uint8Array =>
  createHash('ripemd160').update(msg).digest();

export const hmacSHA512 = (key: Uint8Array | string, data: Uint8Array): Uint8Array =>
  createHmac('sha512', key).update(data).digest();

export const pbkdf2HmacSha512 = (
  password: string,
  salt: string,
  iterations = 2048,
  dkLen = 64
): Uint8Array =>
  pbkdf2Sync(Buffer.from(password, 'utf8'), Buffer.from(salt, 'utf8'), iterations, dkLen, 'sha512');

export const getSecp256k1PublicKey = (priv: Uint8Array, compressed: boolean): Uint8Array => {
  const ecdh = createECDH('secp256k1');
  ecdh.setPrivateKey(Buffer.from(priv));
  return ecdh.getPublicKey(undefined, compressed ? 'compressed' : 'uncompressed');
};

// checksum: 4 bytes of double SHA256
export const checksum4 = (payload: Uint8Array): Uint8Array =>
  sha256(sha256(payload)).slice(0, 4);

// helper: toHex
export const toHex = (u8: Uint8Array) => '0x' + bytesToHex(u8);
