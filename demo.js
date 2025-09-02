'use strict';
const { generateWallet } = require('./dist');

(async () => {
  const eth = await generateWallet({ language: 'english', blockchain: 'eth', strength: 128 });
  console.log('ETH:', eth.address, eth.privateKeyHex);

  const btc = await generateWallet({ language: 'english', blockchain: 'btc', strength: 128 });
  console.log('BTC:', btc.address, btc.privateKeyHex);
})();
