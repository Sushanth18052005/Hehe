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

// premium/electron/knowledge/types.ts
var types_exports = {};
__export(types_exports, {
  DocType: () => DocType,
  EMPTY_SKILLS: () => EMPTY_SKILLS,
  IntentType: () => IntentType,
  PROFILE_SCHEMA_VERSION: () => PROFILE_SCHEMA_VERSION,
  SKILL_CATEGORIES: () => SKILL_CATEGORIES,
  VALID_JD_EMPLOYMENT_TYPES: () => VALID_JD_EMPLOYMENT_TYPES,
  VALID_JD_LEVELS: () => VALID_JD_LEVELS
});
module.exports = __toCommonJS(types_exports);
var DocType = /* @__PURE__ */ ((DocType2) => {
  DocType2["RESUME"] = "resume";
  DocType2["JD"] = "job_description";
  DocType2["COMPANY_WIKI"] = "company_wiki";
  DocType2["GENERIC"] = "generic";
  return DocType2;
})(DocType || {});
var SKILL_CATEGORIES = [
  "languages",
  // Python, TypeScript, Go, SQL, Java...
  "frameworks",
  // React, Next.js, Django, Spring, FastAPI...
  "cloud",
  // AWS, GCP, Azure, Vercel, Cloudflare...
  "databases",
  // PostgreSQL, Redis, MongoDB, pgvector...
  "ml",
  // PyTorch, TensorFlow, LangChain, RAG, LLMs...
  "devops",
  // Docker, Kubernetes, Terraform, CI/CD, Jenkins...
  "tools"
  // Git, Jira, Figma, Datadog... (catch-all)
];
var PROFILE_SCHEMA_VERSION = 2;
var EMPTY_SKILLS = {
  languages: [],
  frameworks: [],
  cloud: [],
  databases: [],
  ml: [],
  devops: [],
  tools: []
};
var VALID_JD_LEVELS = ["intern", "entry", "mid", "senior", "staff", "principal"];
var VALID_JD_EMPLOYMENT_TYPES = ["full_time", "part_time", "contract", "internship"];
var IntentType = /* @__PURE__ */ ((IntentType2) => {
  IntentType2["TECHNICAL"] = "technical";
  IntentType2["INTRO"] = "intro";
  IntentType2["COMPANY_RESEARCH"] = "company_research";
  IntentType2["NEGOTIATION"] = "negotiation";
  IntentType2["PROFILE_DETAIL"] = "profile_detail";
  IntentType2["GENERAL"] = "general";
  return IntentType2;
})(IntentType || {});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DocType,
  EMPTY_SKILLS,
  IntentType,
  PROFILE_SCHEMA_VERSION,
  SKILL_CATEGORIES,
  VALID_JD_EMPLOYMENT_TYPES,
  VALID_JD_LEVELS
});
//# sourceMappingURL=types.js.map
