export type SupportedLanguage = 'english' | 'turkish';
export type SupportedChain = 'btc' | 'eth' | 'ltc' | 'doge' | 'bsc' | 'matic';

export interface GenerateOptions {
  language: SupportedLanguage;
  blockchain: SupportedChain;
  strength?: 128 | 160 | 192 | 224 | 256;
  account?: number;
  change?: 0 | 1;
  addressIndex?: number;
  passphrase?: string;
  path?: string;
}

export interface WalletOutput {
  mnemonic: string;
  seedHex: string;
  path: string;
  coinType: number;
  privateKeyHex: string;
  publicKeyHex: string;
  address: string;
}
