'use strict';
// Compatibility shim for the local, personal-use build.
//
// The premium bundle carried here (extracted from the installed 3.2.1 app so
// this 3.3.0 source tree can run its premium modules) exports the verify
// classifiers but not `normalizePastedKey`, which 3.3.0's Natively-key paste
// path calls (electron/ipcHandlers.ts). The real module is kept beside this
// file; this file re-exports it and adds the small normalizer so a key pasted
// with quotes, a leading "> " or zero-width characters is stored as the key.
const impl = require('./licenseVerifyPolicy.impl.js');

function normalizePastedKey(raw) {
  if (typeof raw !== 'string') return '';
  let s = raw.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
  s = s.replace(/^[>`]+/, '').trim();
  s = s.replace(/^["'`]+|["'`]+$/g, '').trim();
  return s;
}

module.exports = Object.assign({}, impl, { normalizePastedKey });
