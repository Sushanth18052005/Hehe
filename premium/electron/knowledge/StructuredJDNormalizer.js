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

// premium/electron/knowledge/StructuredJDNormalizer.ts
var StructuredJDNormalizer_exports = {};
__export(StructuredJDNormalizer_exports, {
  normalizeStructuredJD: () => normalizeStructuredJD
});
module.exports = __toCommonJS(StructuredJDNormalizer_exports);

// premium/electron/knowledge/types.ts
var VALID_JD_LEVELS = ["intern", "entry", "mid", "senior", "staff", "principal"];
var VALID_JD_EMPLOYMENT_TYPES = ["full_time", "part_time", "contract", "internship"];

// premium/electron/knowledge/StructuredJDNormalizer.ts
var strings = (value) => Array.isArray(value) ? value.filter((item) => typeof item === "string").map((item) => item.trim()).filter(Boolean) : [];
var text = (value) => typeof value === "string" ? value : "";
function normalizeStructuredJD(input) {
  const raw = input && typeof input === "object" ? input : {};
  return {
    ...raw,
    title: text(raw.title) || "Unknown Role",
    company: text(raw.company),
    location: text(raw.location) || "Unknown Location",
    description_summary: text(raw.description_summary),
    level: VALID_JD_LEVELS.includes(raw.level) ? raw.level : "mid",
    employment_type: VALID_JD_EMPLOYMENT_TYPES.includes(raw.employment_type) ? raw.employment_type : "full_time",
    min_years_experience: typeof raw.min_years_experience === "number" && Number.isFinite(raw.min_years_experience) ? raw.min_years_experience : 0,
    compensation_hint: text(raw.compensation_hint),
    requirements: strings(raw.requirements),
    nice_to_haves: strings(raw.nice_to_haves),
    responsibilities: strings(raw.responsibilities),
    technologies: strings(raw.technologies),
    keywords: strings(raw.keywords)
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  normalizeStructuredJD
});
//# sourceMappingURL=StructuredJDNormalizer.js.map
