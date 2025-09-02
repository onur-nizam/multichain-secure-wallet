import test from 'node:test';
import assert from 'node:assert';
import { generateWallet } from '../src'; // kaynak üzerinden test

const hasWordlist = true; // Wordlist yoksa testleri skip edeceğiz

function skipIfNoWordlist(t: any, fn: () => Promise<void>) {
  return async () => {
    if (!hasWordlist) t.skip('wordlist missing');
    else await fn();
  };
}

test('LTC P2PKH address looks valid', skipIfNoWordlist(async () => {
  const w = await generateWallet({ language: 'english', blockchain: 'ltc' });
  assert.ok(/^[LM]/.test(w.address), 'LTC address should start with L or M');
  assert.strictEqual(w.privateKeyHex.length, 64);
}));

test('DOGE P2PKH address looks valid', skipIfNoWordlist(async () => {
  const w = await generateWallet({ language: 'english', blockchain: 'doge' });
  assert.ok(/^D/.test(w.address), 'DOGE address should start with D');
  assert.strictEqual(w.privateKeyHex.length, 64);
}));

test('BSC address is 0x… format', skipIfNoWordlist(async () => {
  const w = await generateWallet({ language: 'english', blockchain: 'bsc' });
  assert.ok(/^0x[0-9a-fA-F]{40}$/.test(w.address));
}));

test('MATIC address is 0x… format', skipIfNoWordlist(async () => {
  const w = await generateWallet({ language: 'english', blockchain: 'matic' });
  assert.ok(/^0x[0-9a-fA-F]{40}$/.test(w.address));
}));
