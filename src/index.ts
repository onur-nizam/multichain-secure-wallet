import type { GenerateOptions, WalletOutput } from './types';
import { generateMnemonic } from './bip39/generateMnemonic';
import { mnemonicToSeed } from './bip39/mnemonicToSeed';
import { derivePathFromSeed } from './bip32/derivePath';
import { CHAINS } from './chains/registry';
import { bytesToHex } from './utils/bytes';

export async function generateWallet(opts: GenerateOptions): Promise<WalletOutput> {
  const {
    language,
    blockchain,
    strength = 128,
    account = 0,
    change = 0,
    addressIndex = 0,
    passphrase = '',
    path
  } = opts;

  const chain = CHAINS[blockchain];
  if (!chain) throw new Error(`Unsupported blockchain: ${blockchain}`);

  const mnemonic = generateMnemonic(language, strength);
  const seed = mnemonicToSeed(mnemonic, passphrase);
  const usedPath = path ?? `m/44'/${chain.coinType}'/${account}'/${change}/${addressIndex}`;
  const node = derivePathFromSeed(usedPath, seed);
  const { publicKeyHex, address } = chain.addressFromPriv(node.key);

  return {
    mnemonic,
    seedHex: bytesToHex(seed),
    path: usedPath,
    coinType: chain.coinType,
    privateKeyHex: bytesToHex(node.key),
    publicKeyHex,
    address
  };
}

export type { GenerateOptions, WalletOutput };
