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

// premium/electron/services/licenseVerifyPolicy.ts
var licenseVerifyPolicy_exports = {};
__export(licenseVerifyPolicy_exports, {
  classifyGumroadVerify: () => classifyGumroadVerify,
  classifyProVerify: () => classifyProVerify
});
module.exports = __toCommonJS(licenseVerifyPolicy_exports);
var ENTITLEMENT_LOST_ERRORS = /* @__PURE__ */ new Set([
  "subscription_inactive",
  // subscription expired / cancelled
  "key_not_found",
  // key deleted server-side (e.g. refund)
  "invalid_key_format"
  // key is no longer a valid key
]);
var HOLD_ERRORS = /* @__PURE__ */ new Set([
  "account_suspended"
  // payment-method hold; "contact support"
]);
var TRANSIENT_ERRORS = /* @__PURE__ */ new Set([
  "ip_blocked",
  // 429 rate-limit / DDoS edge throttle
  "rate_limited",
  "server_error"
]);
function classifyProVerify(status, data) {
  if (!status || status === 0) return "keep";
  if (data && data.ok === true && data.has_pro === true) return "active";
  if (status >= 500 || data == null) return "keep";
  const err = typeof data.error === "string" ? data.error : void 0;
  if (err && TRANSIENT_ERRORS.has(err)) return "keep";
  if (err && HOLD_ERRORS.has(err)) return "hold";
  if (data.has_pro === false || err && ENTITLEMENT_LOST_ERRORS.has(err)) return "revoke";
  return "keep";
}
function classifyGumroadVerify(status, data) {
  if (!status) return { decision: "keep", why: "no answer" };
  if (status === 429 || status >= 500 || data == null) return { decision: "keep", why: `HTTP ${status}` };
  if (data.success === true) {
    const p = data.purchase ?? {};
    if (p.refunded === true) return { decision: "revoke", why: "refunded" };
    if (p.chargebacked === true) return { decision: "revoke", why: "charged back" };
    if (p.disputed === true && p.dispute_won !== true) return { decision: "revoke", why: "disputed" };
    if (p.subscription_ended_at) return { decision: "revoke", why: "subscription ended" };
    if (p.subscription_failed_at) return { decision: "revoke", why: "subscription payment failed" };
    return { decision: "active", why: "valid" };
  }
  if (status === 404) return { decision: "revoke", why: "licence not found or disabled" };
  return { decision: "keep", why: `HTTP ${status}` };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  classifyGumroadVerify,
  classifyProVerify
});
//# sourceMappingURL=licenseVerifyPolicy.js.map
