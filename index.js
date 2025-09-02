'use strict';

// Derlenmiş kodu dist klasöründen export ediyor.
// CommonJS uyumluluğu için require kullanıyoruz.
const api = require('./dist/index.js');

module.exports = api;
module.exports.default = api;
