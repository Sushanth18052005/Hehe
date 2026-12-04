try{if(process.env.NATIVELY_UI_EVAL==='1'&&!globalThis.__nativelyDnsPinned){globalThis.__nativelyDnsPinned=1;var __dns=require('dns');var __ol=__dns.lookup.bind(__dns);__dns.lookup=function(h,o,cb){if(typeof o==='function'){cb=o;o={};}if(h==='api.natively.software'){return __dns.resolve4(h,function(e,a){if(e||!a||!a.length)return __ol(h,o,cb);if(o&&o.all)return cb(null,[{address:a[0],family:4}]);return cb(null,a[0],4);});}return __ol(h,o,cb);};console.log('[eval] dns.lookup→resolve4 pinned for api.natively.software');}}catch(__e){try{console.warn('[eval] dns pin banner failed:',__e&&__e.message);}catch(_){}}
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// premium/electron/knowledge/NativelySearchProvider.ts
var NativelySearchProvider_exports = {};
__export(NativelySearchProvider_exports, {
  NativelySearchProvider: () => NativelySearchProvider
});
module.exports = __toCommonJS(NativelySearchProvider_exports);
var import_crypto = require("crypto");
var NativelySearchProvider = class {
  apiKey;
  trialToken;
  endpoint = "https://api.natively.software/v1/search";
  // One UUID per instance = one UUID per company research button click.
  // The server bills 1 credit for the first query in a session; the rest are free.
  sessionId = (0, import_crypto.randomUUID)();
  /** True if any search call was rejected with search_quota_exceeded (429). */
  quotaExhausted = false;
  constructor(apiKey, trialToken) {
    this.apiKey = apiKey;
    this.trialToken = trialToken;
  }
  async search(query, numResults = 5) {
    const authHeaders = this.trialToken ? { "x-trial-token": this.trialToken } : { "x-natively-key": this.apiKey };
    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ query, depth: "advanced", session_id: this.sessionId }),
        signal: AbortSignal.timeout(12e3)
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        if (response.status === 429) {
          this.quotaExhausted = true;
          console.warn("[NativelySearch] Search quota exceeded \u2014 falling back to LLM-only research.");
        } else {
          console.error(`[NativelySearch] Error ${response.status}: ${err.error || "unknown"}`);
        }
        return [];
      }
      const data = await response.json();
      if (data.quota != null) {
        console.log(`[NativelySearch] Search quota remaining: ${data.quota.remaining}`);
      }
      const results = (data.results || []).slice(0, numResults).map((item) => ({
        title: item.title || "",
        link: item.url || "",
        snippet: item.content || ""
      }));
      console.log(`[NativelySearch] Got ${results.length} results for: "${query}"`);
      return results;
    } catch (error) {
      console.error(`[NativelySearch] Request failed: ${error.message}`);
      return [];
    }
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  NativelySearchProvider
});
//# sourceMappingURL=NativelySearchProvider.js.map
