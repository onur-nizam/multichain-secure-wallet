import { btcAddressFromPriv } from './bitcoin';
import { ethAddressFromPriv } from './ethereum';
import { ltcAddressFromPriv } from './litecoin';
import { dogeAddressFromPriv } from './dogecoin';
import { bscAddressFromPriv } from './bsc';
import { polygonAddressFromPriv } from './polygon';

export interface ChainInfo {
  name: 'btc' | 'eth' | 'ltc' | 'doge' | 'bsc' | 'matic';
  coinType: number;          // SLIP-44 coin_type
  defaultPath: string;       // m/44'/coin_type'/0'/0/0
  addressFromPriv: (priv: Uint8Array) => { publicKeyHex: string; address: string };
}

export const CHAINS: Record<string, ChainInfo> = {
  btc: {
    name: 'btc',
    coinType: 0,
    defaultPath: "m/44'/0'/0'/0/0",
    addressFromPriv: btcAddressFromPriv
  },
  eth: {
    name: 'eth',
    coinType: 60,
    defaultPath: "m/44'/60'/0'/0/0",
    addressFromPriv: ethAddressFromPriv
  },
  ltc: {
    name: 'ltc',
    coinType: 2, // Litecoin
    defaultPath: "m/44'/2'/0'/0/0",
    addressFromPriv: ltcAddressFromPriv
  },
  doge: {
    name: 'doge',
    coinType: 3, // Dogecoin
    defaultPath: "m/44'/3'/0'/0/0",
    addressFromPriv: dogeAddressFromPriv
  },
  bsc: {
    name: 'bsc',
    // Uygulama uyumluluğu için 60 kullanıyoruz (ETH ile aynı).
    // (SLIP-44'te BNB coin_type 714'tür; burada EVM cüzdan uyumluluğu öncelenmiştir.)
    coinType: 60,
    defaultPath: "m/44'/60'/0'/0/0",
    addressFromPriv: bscAddressFromPriv
  },
  matic: {
    name: 'matic',
    coinType: 966, // Polygon (SLIP-44)
    defaultPath: "m/44'/966'/0'/0/0",
    addressFromPriv: polygonAddressFromPriv
  }
};
