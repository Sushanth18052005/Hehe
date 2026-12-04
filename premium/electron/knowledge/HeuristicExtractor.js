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

// premium/electron/knowledge/HeuristicExtractor.ts
var HeuristicExtractor_exports = {};
__export(HeuristicExtractor_exports, {
  heuristicJDExtract: () => heuristicJDExtract,
  heuristicResumeExtract: () => heuristicResumeExtract
});
module.exports = __toCommonJS(HeuristicExtractor_exports);

// premium/electron/knowledge/types.ts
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

// premium/electron/knowledge/skillsUtil.ts
function emptySkills() {
  return { languages: [], frameworks: [], cloud: [], databases: [], ml: [], devops: [], tools: [] };
}
function dedupePreserveOrder(items) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const raw of items) {
    if (typeof raw !== "string") continue;
    const v = raw.trim();
    if (!v) continue;
    const key = v.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(v);
  }
  return out;
}
function flattenSkills(skills) {
  if (!skills) return [];
  const all = [];
  for (const cat of SKILL_CATEGORIES) {
    const arr = skills[cat];
    if (Array.isArray(arr)) all.push(...arr);
  }
  return dedupePreserveOrder(all);
}
var norm = (s) => s.toLowerCase().replace(/[\s._-]+/g, "");
var CATEGORY_RULES = [
  {
    cat: "languages",
    exact: new Set([
      "python",
      "typescript",
      "javascript",
      "js",
      "ts",
      "java",
      "go",
      "golang",
      "rust",
      "c",
      "cpp",
      "c++",
      "csharp",
      "c#",
      "ruby",
      "php",
      "swift",
      "kotlin",
      "scala",
      "r",
      "sql",
      "bash",
      "shell",
      "perl",
      "haskell",
      "elixir",
      "dart",
      "objectivec",
      "lua",
      "matlab",
      "solidity",
      "clojure",
      "erlang",
      "fsharp",
      "groovy",
      "html",
      "css"
    ].map(norm)),
    includes: []
  },
  {
    cat: "ml",
    exact: new Set([
      "pytorch",
      "tensorflow",
      "keras",
      "scikitlearn",
      "sklearn",
      "xgboost",
      "lightgbm",
      "huggingface",
      "transformers",
      "langchain",
      "llamaindex",
      "rag",
      "llm",
      "llms",
      "opencv",
      "spacy",
      "nltk",
      "pandas",
      "numpy",
      "jupyter",
      "mlflow",
      "onnx",
      "cuda",
      "ollama",
      "diffusers",
      "finetuning",
      "embeddings",
      "vectorsearch"
    ].map(norm)),
    includes: [
      "machinelearning",
      "deeplearning",
      "neuralnet",
      "nlp",
      "computervision",
      "genai",
      "generativeai",
      "gpt",
      "bert",
      "diffusion"
    ]
  },
  {
    cat: "cloud",
    exact: new Set([
      "aws",
      "gcp",
      "azure",
      "vercel",
      "netlify",
      "cloudflare",
      "heroku",
      "digitalocean",
      "lambda",
      "s3",
      "ec2",
      "cloudfront",
      "firebase",
      "supabase",
      "render",
      "fly",
      "cloudrun",
      "gke",
      "eks",
      "aks",
      "route53"
    ].map(norm)),
    includes: ["amazonwebservices", "googlecloud", "azurecloud"]
  },
  {
    cat: "databases",
    exact: new Set([
      "postgres",
      "postgresql",
      "mysql",
      "sqlite",
      "mongodb",
      "mongo",
      "redis",
      "cassandra",
      "dynamodb",
      "elasticsearch",
      "neo4j",
      "mariadb",
      "oracle",
      "mssql",
      "cockroachdb",
      "pgvector",
      "pinecone",
      "weaviate",
      "qdrant",
      "chroma",
      "snowflake",
      "bigquery",
      "clickhouse",
      "influxdb",
      "couchbase",
      "firestore"
    ].map(norm)),
    includes: ["database"]
  },
  {
    cat: "devops",
    exact: new Set([
      "docker",
      "kubernetes",
      "k8s",
      "terraform",
      "ansible",
      "jenkins",
      "githubactions",
      "gitlabci",
      "circleci",
      "travisci",
      "helm",
      "prometheus",
      "grafana",
      "datadog",
      "nginx",
      "apache",
      "kafka",
      "rabbitmq",
      "airflow",
      "argocd",
      "vault",
      "consul",
      "packer",
      "pulumi",
      "cicd"
    ].map(norm)),
    includes: ["cicd", "continuousintegration", "continuousdeployment", "infrastructure"]
  },
  {
    cat: "frameworks",
    exact: new Set([
      "react",
      "reactjs",
      "nextjs",
      "next",
      "vue",
      "vuejs",
      "nuxt",
      "angular",
      "svelte",
      "sveltekit",
      "django",
      "flask",
      "fastapi",
      "express",
      "expressjs",
      "nestjs",
      "spring",
      "springboot",
      "rails",
      "rubyonrails",
      "laravel",
      "symfony",
      "dotnet",
      "aspnet",
      "nodejs",
      "node",
      "deno",
      "bun",
      "electron",
      "flutter",
      "reactnative",
      "tailwind",
      "tailwindcss",
      "bootstrap",
      "graphql",
      "redux",
      "jquery",
      "gatsby",
      "remix",
      "astro",
      "vite",
      "webpack",
      "pytest",
      "jest",
      "vitest",
      "playwright",
      "cypress",
      "selenium"
    ].map(norm)),
    includes: []
  }
];
function classifySkill(skill) {
  const n = norm(skill);
  if (!n) return "tools";
  for (const rule of CATEGORY_RULES) {
    if (rule.exact.has(n)) return rule.cat;
  }
  for (const rule of CATEGORY_RULES) {
    for (const sub of rule.includes) {
      if (n.includes(sub)) return rule.cat;
    }
  }
  return "tools";
}
function categorizeFlatSkills(flat) {
  const out = emptySkills();
  if (!Array.isArray(flat)) return out;
  for (const skill of flat) {
    if (typeof skill !== "string" || !skill.trim()) continue;
    out[classifySkill(skill)].push(skill.trim());
  }
  for (const cat of SKILL_CATEGORIES) {
    out[cat] = dedupePreserveOrder(out[cat]);
  }
  return out;
}

// premium/electron/knowledge/HeuristicExtractor.ts
var lines = (text) => (text || "").replace(/\r\n?/g, "\n").split("\n").map((l) => l.trimEnd());
var nonEmpty = (ls) => ls.map((l) => l.trim()).filter(Boolean);
var EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
var PHONE_RE = /(?:\+?\d[\d\s().-]{7,}\d)/;
var GITHUB_RE = /(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_.-]+/i;
var LINKEDIN_RE = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[A-Za-z0-9_/.-]+/i;
var URL_RE = /\bhttps?:\/\/[^\s|]+/i;
var SECTION_WORDS = /* @__PURE__ */ new Set([
  "resume",
  "cv",
  "curriculum vitae",
  "summary",
  "objective",
  "profile",
  "about",
  "skills",
  "technical skills",
  "experience",
  "work experience",
  "employment",
  "projects",
  "education",
  "achievements",
  "certifications",
  "awards",
  "interests",
  "contact",
  "references",
  "leadership",
  "publications",
  "languages"
]);
var NON_NAME_TOKENS = /* @__PURE__ */ new Set([
  "resume",
  "cv",
  "summary",
  "objective",
  "profile",
  "about",
  "professional",
  "skills",
  "experience",
  "employment",
  "projects",
  "education",
  "achievements",
  "certifications",
  "awards",
  "interests",
  "contact",
  "references",
  "leadership",
  "publications",
  "languages",
  "email",
  "phone",
  "mobile",
  "tel",
  "address",
  "linkedin",
  "github",
  "portfolio",
  "website",
  "info",
  "information",
  "details",
  "engineer",
  "developer",
  "manager",
  "analyst",
  "consultant",
  "nurse",
  "designer"
]);
var CREDENTIAL_TOKEN_RE = /^(RN|BSN|MSN|CCRN|CNA|LPN|NP|DNP|MD|PhD|Ph\.?D\.?|MBA|CPA|PE|PMP|CFA|JD|Esq\.?|CISSP|PMI|MPH|DO)\.?$/i;
var stripCredentials = (l) => {
  const parts = l.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length <= 1) return l;
  const kept = [parts[0]];
  for (let i = 1; i < parts.length; i++) {
    if (!CREDENTIAL_TOKEN_RE.test(parts[i])) kept.push(parts[i]);
  }
  return kept.join(", ");
};
var looksLikeName = (raw) => {
  const l = stripCredentials(raw.trim());
  if (!l || l.length > 60) return false;
  if (EMAIL_RE.test(l) || PHONE_RE.test(l) || URL_RE.test(l) || GITHUB_RE.test(l) || LINKEDIN_RE.test(l) || l.includes("@")) return false;
  if (/\d/.test(l)) return false;
  const lower = l.toLowerCase().replace(/[:•|]/g, "").trim();
  if (SECTION_WORDS.has(lower)) return false;
  const tokens = l.split(/\s+/).filter(Boolean);
  if (tokens.length < 1 || tokens.length > 5) return false;
  if (tokens.some((t) => NON_NAME_TOKENS.has(t.toLowerCase().replace(/[^a-z]/g, "")))) return false;
  const looksTitleCased = tokens.every((t) => {
    const c = t.replace(/^["'“”‘’(]+/, "");
    return /^[A-Z]/.test(c) || /^[A-Z]\./.test(c) || t.length <= 3;
  });
  return looksTitleCased;
};
var nameFromEmail = (email) => {
  const local = email.split("@")[0] || "";
  const parts = local.split(/[._-]+/).filter(Boolean).filter((p) => !NON_NAME_TOKENS.has(p.toLowerCase()) && !/^\d+$/.test(p));
  if (parts.length === 0) return "";
  return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");
};
var SECTION_HEADERS = [
  { key: "summary", re: /^\s*(summary|objective|profile|about(?:\s+me)?)\s*:?\s*$/i },
  // Skills header — accepts a one-word qualifier ("CORE SKILLS", "KEY SKILLS",
  // "TECHNICAL SKILLS") so variants beyond the exact phrases still parse.
  { key: "skills", re: /^\s*(?:[a-z]+\s+)?(technical\s+skills|skills|technologies|tech\s+stack|core\s+competencies|competencies)\s*:?\s*$/i },
  // Experience header — accepts a domain qualifier ("CLINICAL EXPERIENCE",
  // "RELEVANT EXPERIENCE", "NURSING EXPERIENCE", "TEACHING EXPERIENCE") so
  // non-tech résumés (nurse, educator) still get their experience parsed. The
  // qualifier is optional and bounded to one word so it can't swallow prose.
  { key: "experience", re: /^\s*(?:[a-z]+\s+)?(work\s+experience|professional\s+experience|clinical\s+experience|experience|employment(?:\s+history)?|work\s+history|career\s+history)\s*:?\s*$/i },
  { key: "projects", re: /^\s*(projects|personal\s+projects|selected\s+projects|side\s+projects)\s*:?\s*$/i },
  { key: "education", re: /^\s*(education|academics?)\s*:?\s*$/i },
  { key: "achievements", re: /^\s*(achievements|awards|honors)\s*:?\s*$/i },
  { key: "certifications", re: /^\s*(certifications?|licenses?)\s*:?\s*$/i }
];
var detectSection = (line) => {
  for (const h of SECTION_HEADERS) {
    if (h.re.test(line)) return h.key;
  }
  return null;
};
var groupBySection = (ls) => {
  const groups = /* @__PURE__ */ new Map();
  let current = "other";
  for (const raw of ls) {
    const hit = detectSection(raw.trim());
    if (hit) {
      current = hit;
      if (!groups.has(current)) groups.set(current, []);
      continue;
    }
    if (!groups.has(current)) groups.set(current, []);
    groups.get(current).push(raw);
  }
  return groups;
};
var isBullet = (l) => /^\s*([-•*‣◦·]|\d+\.)\s+/.test(l);
var stripBullet = (l) => l.replace(/^\s*([-•*‣◦·]|\d+\.)\s+/, "").trim();
var parseSkills = (sectionLines) => {
  const flat = [];
  for (const raw of sectionLines) {
    let line = stripBullet(raw).trim();
    if (!line) continue;
    const catLabelMatch = line.match(/^([A-Za-z][A-Za-z &/]{1,24})\s{2,}(?=▪|·|[A-Z])/);
    if (catLabelMatch) line = line.slice(catLabelMatch[0].length);
    const afterColon = line.includes(":") ? line.slice(line.indexOf(":") + 1) : line;
    const protectedLine = afterColon.replace(/\([^)]*\)/g, (m) => m.replace(/[,/]/g, "\0"));
    for (const rawPart of protectedLine.split(/[,•▪|/·]|\s{2,}/)) {
      const s = rawPart.replace(/ /g, ",").trim().replace(/\.$/, "");
      if (!s || /[.!?]$/.test(s)) continue;
      if (s.length <= 40 && s.split(/\s+/).length <= 6) {
        flat.push(s);
      } else {
        const lead = s.match(/^([A-Za-z0-9+.#\- ]{1,24}?)\s*\(/);
        if (lead && lead[1].trim()) flat.push(lead[1].trim());
      }
    }
  }
  return flat;
};
var DATE_RANGE_RE = /\(?\s*((?:19|20)\d{2}(?:-\d{2})?|\d{1,2}\/(?:19|20)?\d{2,4}|\b[A-Za-z]{3,9}\.?\s+\d{4})\s*[-–—to]+\s*((?:19|20)\d{2}(?:-\d{2})?|\d{1,2}\/(?:19|20)?\d{2,4}|present|current|now|[A-Za-z]{3,9}\.?\s+\d{4})\s*\)?/i;
var parseExperience = (sectionLines) => {
  const entries = [];
  let cur = null;
  const push = () => {
    if (cur && (cur.role || cur.company)) entries.push(cur);
    cur = null;
  };
  const ensure = () => cur ??= { company: "", role: "", start_date: "", end_date: null, bullets: [] };
  let lastWasBullet = false;
  for (const raw of sectionLines) {
    const line = raw.trim();
    if (!line) {
      continue;
    }
    if (/^[─—–\-_=]{5,}$/.test(line)) continue;
    if (isBullet(line) || /^[►▪]/.test(line)) {
      if (cur) cur.bullets.push(stripBullet(line.replace(/^[►▪]\s*/, "")));
      lastWasBullet = true;
      continue;
    }
    const priorBulletUnfinished = cur && cur.bullets.length > 0 && !/[.!?]$/.test(cur.bullets[cur.bullets.length - 1]);
    if (lastWasBullet && priorBulletUnfinished && !DATE_RANGE_RE.test(line) && !/[—–]/.test(line) && !ROLE_NOUN_RE.test(line) && !COMPANY_SUFFIX_RE.test(line)) {
      cur.bullets[cur.bullets.length - 1] += " " + line;
      continue;
    }
    lastWasBullet = false;
    if (line.length > 90 && /[.!?]$/.test(line) && cur?.role) continue;
    let head = line;
    let start = "";
    let end = null;
    const dm = line.match(DATE_RANGE_RE);
    if (dm) {
      head = line.replace(dm[0], "").trim().replace(/[|,]\s*$/, "");
      start = normalizeDate(dm[1]);
      end = /present|current|now/i.test(dm[2]) ? null : normalizeDate(dm[2]);
      if (cur && (!head || head.length < 30 && !ROLE_NOUN_RE.test(head))) {
        cur.start_date ||= start;
        if (end !== null) cur.end_date = end;
        else if (cur.end_date === void 0) cur.end_date = null;
        continue;
      }
    }
    const CITY_STATE_RE = /^[A-Za-z .]+,\s*[A-Z]{2}$/;
    const atSplit = head.split(/\s+(?:at|@|[-–—|,])\s+/);
    let lineRole = "";
    let lineCompany = "";
    if (atSplit.length >= 2 && !CITY_STATE_RE.test(atSplit.slice(1).join(" ").trim())) {
      const [a, b] = [atSplit[0].trim(), atSplit.slice(1).join(" ").trim()];
      if (ROLE_NOUN_RE.test(b) && !ROLE_NOUN_RE.test(a)) {
        lineCompany = a;
        lineRole = b;
      } else if (ROLE_NOUN_RE.test(a) && !ROLE_NOUN_RE.test(b)) {
        lineRole = a;
        lineCompany = b;
      } else if (ROLE_NOUN_RE.test(a) || ROLE_NOUN_RE.test(b)) {
        lineRole = a;
        lineCompany = b;
      } else {
        lineCompany = head;
      }
    } else if (ROLE_NOUN_RE.test(head)) {
      lineRole = head;
    } else {
      lineCompany = head;
    }
    if (cur && cur.role && cur.company && CITY_STATE_RE.test(head)) continue;
    if (cur && cur.role && cur.company) {
      push();
    }
    const e = ensure();
    if (lineRole && !e.role) e.role = lineRole;
    if (lineCompany && !e.company) e.company = lineCompany;
    if (!lineRole && !lineCompany && head) {
      if (!e.role) e.role = head;
      else if (!e.company) e.company = head;
    }
    if (start) e.start_date ||= start;
    if (end !== null) e.end_date ??= end;
  }
  push();
  return entries;
};
var normalizeDate = (d) => {
  const s = (d || "").trim();
  const ym = s.match(/^((?:19|20)\d{2})-(\d{2})$/);
  if (ym) return `${ym[1]}-${ym[2]}`;
  const slash = s.match(/^(\d{1,2})\/(\d{2,4})$/);
  if (slash) {
    const mm2 = slash[1].padStart(2, "0");
    const yy = slash[2].length === 2 ? `20${slash[2]}` : slash[2];
    return `${yy}-${mm2}`;
  }
  const y = s.match(/((?:19|20)\d{2})/);
  if (!y) return "";
  const monMatch = s.match(/([A-Za-z]{3,9})/);
  const months = {
    jan: "01",
    feb: "02",
    mar: "03",
    apr: "04",
    may: "05",
    jun: "06",
    jul: "07",
    aug: "08",
    sep: "09",
    oct: "10",
    nov: "11",
    dec: "12"
  };
  const mm = monMatch ? months[monMatch[1].slice(0, 3).toLowerCase()] : void 0;
  return mm ? `${y[1]}-${mm}` : y[1];
};
var BARE_DOMAIN_RE = /\b(?:github\.com|gitlab\.com|linkedin\.com|npmjs\.com|pypi\.org)\/\S+/i;
var isMetadataOnlyLine = (line) => {
  const stripped = line.replace(URL_RE, "").replace(BARE_DOMAIN_RE, "").replace(/[|,·•]/g, " ").replace(/\s+/g, " ").trim();
  if ((URL_RE.test(line) || BARE_DOMAIN_RE.test(line)) && stripped.length < 40) return true;
  if (DATE_RANGE_RE.test(line) && line.replace(DATE_RANGE_RE, "").replace(/[|,·•\s]/g, "").length < 20) return true;
  return false;
};
var parseProjects = (sectionLines) => {
  const entries = [];
  for (const raw of sectionLines) {
    let line = stripBullet(raw).trim();
    if (!line) continue;
    const colTail = line.match(/^(.{2,60}?)\s{2,}(?=open source|proprietary|internal|\d{4}|[A-Za-z]{3,9}\.?\s+\d{4})/i);
    if (colTail) line = colTail[1].trim();
    if (/^[─—–\-_=]{5,}$/.test(line)) continue;
    if (isMetadataOnlyLine(line) && entries.length > 0) {
      const url2 = (line.match(URL_RE) || line.match(BARE_DOMAIN_RE) || [""])[0];
      if (url2 && !entries[entries.length - 1].url) entries[entries.length - 1].url = url2;
      continue;
    }
    let name = "";
    let description = "";
    const parenProtected = line.replace(/\([^)]*\)/g, (m) => m.replace(/[:—–-]/g, " "));
    const sepMatch = parenProtected.match(/^([^:—–-]{2,60}?)\s*[:—–-]\s+(.*)$/);
    if (sepMatch) {
      name = line.slice(0, sepMatch[1].length).trim();
      description = line.slice(sepMatch[0].length - sepMatch[2].length).trim();
    } else {
      name = line.slice(0, 60).trim();
    }
    const url = (line.match(URL_RE) || [""])[0];
    const technologies = [];
    const techTail = description.match(/[.,]?\s*([A-Z][\w.+#]*(?:\s*,\s*[A-Z][\w.+#]*)+)\s*$/);
    if (techTail) {
      for (const t of techTail[1].split(/\s*,\s*/)) {
        const tv = t.trim();
        if (tv) technologies.push(tv);
      }
    }
    if (name) entries.push({ name, description, technologies, url });
  }
  return entries;
};
var DEGREE_RE = /\b(b\.?\s?s\.?|b\.?\s?a\.?|b\.?\s?e\.?|b\.?\s?tech|m\.?\s?s\.?|m\.?\s?a\.?|m\.?\s?e\.?|m\.?\s?tech|mba|ph\.?\s?d\.?|bachelor'?s?|master'?s?|doctorate|associate'?s?|diploma|b\.?sc|m\.?sc)\b/i;
var INSTITUTION_RE = /\b(university|college|institute|school|academy|polytechnic|conservatory)\b/i;
var GPA_RE = /\bgpa[:\s]*([0-4](?:\.\d{1,2})?(?:\s*\/\s*[0-5](?:\.\d{1,2})?)?)/i;
var HONORS_RE = /\b(with honors|with distinction|cum laude|magna cum laude|summa cum laude|dean'?s list)\b/i;
var parseEducation = (sectionLines) => {
  const entries = [];
  let cur = null;
  const flush = () => {
    if (cur && (cur.degree || cur.institution)) entries.push(cur);
    cur = null;
  };
  const ensure = () => cur ??= { institution: "", degree: "", field: "", start_date: "", end_date: null };
  for (const raw of sectionLines) {
    const line = stripBullet(raw).trim();
    if (!line) continue;
    if (line.includes("|") && DEGREE_RE.test(line) && INSTITUTION_RE.test(line)) {
      const segs = line.split("|").map((s) => s.trim()).filter(Boolean);
      const dm2 = line.match(DATE_RANGE_RE);
      if (cur && cur.degree) flush();
      const e = ensure();
      const degSeg = segs.find((s) => DEGREE_RE.test(s)) || segs[0];
      const instSeg = segs.find((s) => INSTITUTION_RE.test(s)) || "";
      const dParts = degSeg.replace(HONORS_RE, "").split(",").map((s) => s.trim()).filter(Boolean);
      e.degree = dParts[0];
      if (dParts[1]) e.field = dParts[1].replace(/concentration.*/i, "").trim();
      if (instSeg) e.institution = instSeg.split(",")[0].trim();
      if (dm2) {
        e.start_date = normalizeDate(dm2[1]);
        e.end_date = /present|current|now/i.test(dm2[2]) ? null : normalizeDate(dm2[2]);
      }
      const g = line.match(GPA_RE);
      if (g) e.gpa = g[1].trim();
      flush();
      continue;
    }
    let head = line;
    const dm = line.match(DATE_RANGE_RE);
    let start = "";
    let end = null;
    if (dm) {
      head = line.replace(dm[0], "").trim().replace(/[|,]\s*$/, "");
      start = normalizeDate(dm[1]);
      end = /present|current|now/i.test(dm[2]) ? null : normalizeDate(dm[2]);
    }
    const gpaM = head.match(GPA_RE);
    if (gpaM && head.replace(GPA_RE, "").replace(/[|,;\s]/g, "").length < 4) {
      const e = ensure();
      e.gpa = gpaM[1].trim();
      if (start) e.start_date ||= start;
      if (end) e.end_date ??= end;
      continue;
    }
    if (/(senior thesis|thesis|dissertation|relevant coursework|coursework|activities)\b/i.test(head) && !DEGREE_RE.test(head) && !INSTITUTION_RE.test(head)) {
      const g2 = head.match(GPA_RE);
      if (g2 && cur && !cur.gpa) cur.gpa = g2[1].trim();
      continue;
    }
    const isInstLine = INSTITUTION_RE.test(head);
    const isDegreeLine = DEGREE_RE.test(head) && !isInstLine;
    const cleanHead = head.replace(HONORS_RE, "").replace(/[,\s]+$/, "").trim();
    if (isDegreeLine) {
      if (cur && cur.degree) flush();
      const e = ensure();
      const inMatch = cleanHead.match(/^(.*?)\bin\b\s+(.*?)(?:,\s*(.*))?$/i);
      if (inMatch) {
        e.degree = inMatch[1].trim();
        e.field = (inMatch[2] || "").replace(/,.*$/, "").trim();
        const inst = (inMatch[3] || "").trim();
        const instIsDate = /^(?:(?:19|20)\d{2}|[a-z]{3,9}\.?\s+\d{4}|\d{1,2}\/\d{2,4})$/i.test(inst);
        if (inst && !instIsDate && !e.institution) e.institution = inst;
        else if (instIsDate) {
          const dd = inst.match(/((?:19|20)\d{2})/);
          if (dd && !e.end_date) e.end_date = dd[1];
        }
      } else {
        const beforePipe = cleanHead.split("|")[0].trim();
        const dMatch = beforePipe.match(DEGREE_RE);
        e.degree = (dMatch ? beforePipe.slice(0, dMatch.index + dMatch[0].length) : beforePipe).replace(/\s+\./g, ".").trim();
        const rest = dMatch ? beforePipe.slice(dMatch.index + dMatch[0].length).replace(/^[\s,]+/, "").trim() : "";
        if (rest && !e.field) e.field = rest.replace(/,.*$/, "").trim();
      }
      const gLine = head.match(GPA_RE);
      if (gLine && !e.gpa) e.gpa = gLine[1].trim();
      if (start) e.start_date ||= start;
      if (end) e.end_date ??= end;
    } else if (isInstLine || !cur?.institution && /^[A-Z]/.test(cleanHead) && cleanHead.split(",").length <= 3 && !DEGREE_RE.test(cleanHead)) {
      const e = ensure();
      if (!e.institution) e.institution = cleanHead.split(",")[0].trim();
      if (start) e.start_date ||= start;
      if (end) e.end_date ??= end;
    } else if (cur) {
      if (start) cur.start_date ||= start;
      if (end) cur.end_date ??= end;
    }
  }
  flush();
  return entries;
};
function heuristicResumeExtract(rawText) {
  const allLines = lines(rawText);
  const ne = nonEmpty(allLines);
  const joined = rawText || "";
  const email = (joined.match(EMAIL_RE) || [""])[0];
  const phone = (joined.match(PHONE_RE) || [""])[0].trim();
  const github = (joined.match(GITHUB_RE) || [""])[0];
  const linkedin = (joined.match(LINKEDIN_RE) || [""])[0];
  let name = "";
  for (const l of ne.slice(0, 5)) {
    if (looksLikeName(l)) {
      name = stripCredentials(l.trim());
      break;
    }
  }
  if (!name && email) name = nameFromEmail(email);
  const identity = {
    name: name || "",
    email: email || "",
    phone: phone || "",
    location: "",
    linkedin: linkedin || "",
    github: github || "",
    website: "",
    summary: ""
  };
  const groups = groupBySection(allLines);
  if (groups.has("summary")) {
    identity.summary = nonEmpty(groups.get("summary")).join(" ").slice(0, 600);
  }
  const flatSkills = groups.has("skills") ? parseSkills(groups.get("skills")) : [];
  const skills = categorizeFlatSkills(flatSkills);
  const experience = groups.has("experience") ? parseExperience(groups.get("experience")) : [];
  const projects = groups.has("projects") ? parseProjects(groups.get("projects")) : [];
  const education = groups.has("education") ? parseEducation(groups.get("education")) : [];
  const resume = {
    identity,
    skills,
    skills_flat: flattenSkills(skills),
    experience,
    projects,
    education,
    achievements: [],
    certifications: [],
    leadership: [],
    _extraction_mode: "heuristic",
    _schema_version: PROFILE_SCHEMA_VERSION
  };
  return resume;
}
var LEVEL_FROM_TEXT = (t) => {
  const s = t.toLowerCase();
  if (/\bprincipal\b/.test(s)) return "principal";
  if (/\bstaff\b/.test(s)) return "staff";
  if (/\bsenior\b|\bsr\.?\b|\blead\b/.test(s)) return "senior";
  if (/\bintern(ship)?\b/.test(s)) return "intern";
  if (/\bentry|junior|\bjr\.?\b|graduate\b/.test(s)) return "entry";
  return "mid";
};
var EMPLOYMENT_FROM_TEXT = (t) => {
  const s = t.toLowerCase();
  if (/\bintern(ship)?\b/.test(s)) return "internship";
  if (/\bcontract(or)?\b|\bfreelance\b/.test(s)) return "contract";
  if (/\bpart[-\s]?time\b/.test(s)) return "part_time";
  return "full_time";
};
var ROLE_NOUN_RE = /\b(engineer|developer|manager|director|coordinator|designer|analyst|scientist|architect|lead|specialist|consultant|nurse|administrator|coordinator|officer|associate|intern|technician|vp|vice president|president|ceo|cto|coo|cfo|founder|head\s+of|chief)\b/i;
var COMPANY_SUFFIX_RE = /\b(inc\.?|llc|ltd\.?|corp\.?|co\.?|technologies|systems|networks|analytics|logistics|health(?:\s*network)?|group|solutions|labs?)\b\.?$/i;
var TECH_KEYWORDS = [
  "Python",
  "Java",
  "JavaScript",
  "TypeScript",
  "Go",
  "Golang",
  "Rust",
  "C++",
  "C#",
  "Ruby",
  "Scala",
  "Kotlin",
  "Swift",
  "React",
  "Vue",
  "Angular",
  "Node.js",
  "Node",
  "Django",
  "Flask",
  "Spring",
  "Rails",
  "Express",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "Cassandra",
  "DynamoDB",
  "Elasticsearch",
  "Kafka",
  "RabbitMQ",
  "AWS",
  "GCP",
  "Azure",
  "Kubernetes",
  "Docker",
  "Terraform",
  "Jenkins",
  "CI/CD",
  "GitHub Actions",
  "SQL",
  "NoSQL",
  "GraphQL",
  "REST",
  "gRPC",
  "Spark",
  "Hadoop",
  "Airflow",
  "Snowflake",
  "BigQuery",
  "Tableau",
  "TensorFlow",
  "PyTorch",
  "scikit-learn",
  "pandas",
  "NumPy",
  "Figma",
  "Sketch",
  "Salesforce",
  "HL7",
  "FHIR",
  "Epic"
];
function heuristicJDExtract(rawText) {
  const allLines = lines(rawText);
  const ne = nonEmpty(allLines).map(stripMd);
  const collectSection = (re) => {
    const out = [];
    let capturing = false;
    for (const raw of allLines) {
      const line = stripMd(raw.trim());
      if (re.test(line)) {
        capturing = true;
        continue;
      }
      if (capturing) {
        if (detectJDHeader(line)) break;
        if (line) out.push(stripBullet(line));
      }
    }
    return out;
  };
  const requirements = collectSection(/^\s*(requirements|qualifications|what you'?ll need|what you bring|must haves?|you have)\s*(?:\([^)]*\))?\s*:?\s*$/i);
  const nice = collectSection(/^\s*(nice to haves?|bonus|preferred|pluses?)\s*:?\s*$/i);
  const responsibilities = collectSection(/^\s*(responsibilities|what you'?ll do|the role|day to day)\s*:?\s*$/i);
  let title = "";
  let company = "";
  const labeledCompany = ne.slice(0, 5).find((l) => /^company\s*:/i.test(l));
  if (labeledCompany) company = labeledCompany.replace(/^company\s*:\s*/i, "").trim();
  const line0 = ne[0] || "";
  const line1 = ne[1] || "";
  const dashSplit = (l) => l.split(/\s+[—–]\s+/).map((s) => s.trim()).filter(Boolean);
  if (/—|–/.test(line0) && dashSplit(line0).length >= 2) {
    const [a, b] = dashSplit(line0);
    if (ROLE_NOUN_RE.test(b) && !ROLE_NOUN_RE.test(a)) {
      company = company || a;
      title = b;
    } else {
      title = a;
      company = company || b;
    }
  } else if (!labeledCompany && line1 && !/^company\s*:|^location\s*:/i.test(line1) && ROLE_NOUN_RE.test(line1) && !ROLE_NOUN_RE.test(line0) && COMPANY_SUFFIX_RE.test(line0)) {
    company = company || line0;
    title = line1;
  } else {
    title = line0;
  }
  title = (title || line0 || "Unknown Role").replace(/^job\s*(?:description|title|posting)\s*:\s*/i, "").slice(0, 80);
  if (!company) {
    const companyLine = ne.slice(1, 4).find((l) => /—|\bat\b|·|\|/.test(l) && !/^location\s*:/i.test(l));
    if (companyLine) company = companyLine.split(/—|\bat\b|·|\|/)[0].trim();
  }
  company = company.replace(/^company\s*:\s*/i, "").trim();
  const technologies = TECH_KEYWORDS.filter((t) => new RegExp(`\\b${t.replace(/[.+#]/g, "\\$&")}\\b`, "i").test(rawText));
  const jd = {
    title,
    company: company || "",
    location: "",
    description_summary: ne.slice(0, 3).join(" ").slice(0, 400),
    level: LEVEL_FROM_TEXT(`${title} ${rawText.slice(0, 400)}`),
    employment_type: EMPLOYMENT_FROM_TEXT(rawText.slice(0, 800)),
    min_years_experience: (() => {
      const m = rawText.match(/(\d+)\+?\s*years?/i);
      return m ? Number(m[1]) : 0;
    })(),
    compensation_hint: (rawText.match(/\$\s?\d[\d,]*\s?[kK]?(?:\s*[-–]\s*\$?\s?\d[\d,]*\s?[kK]?)?/) || [""])[0],
    requirements,
    nice_to_haves: nice,
    responsibilities,
    technologies,
    // Keywords feed jd_alignment scoring (ContextAssembler.kwLower) and company
    // research context — leaving this hardcoded [] silently weakened those paths
    // on every heuristic-extracted JD. Technologies are the highest-signal
    // keywords; title/level words add a little more without becoming noisy.
    keywords: [.../* @__PURE__ */ new Set([...technologies, ...title.split(/\s+/).filter((w) => w.length > 3 && !ROLE_NOUN_RE.test(w))])].slice(0, 15),
    _extraction_mode: "heuristic",
    _schema_version: PROFILE_SCHEMA_VERSION
  };
  return jd;
}
var stripMd = (l) => l.replace(/\*{1,3}/g, "").trim();
var JD_HEADER_RE = /^\s*(about(?:\s+the\s+role)?|requirements|qualifications|nice to haves?|bonus|preferred|responsibilities|what you'?ll do|what you bring|what you'?ll need|the role|benefits|perks|how to apply|compensation)\s*(?:\([^)]*\))?\s*:?\s*$/i;
var detectJDHeader = (line) => JD_HEADER_RE.test(stripMd(line));
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  heuristicJDExtract,
  heuristicResumeExtract
});
//# sourceMappingURL=HeuristicExtractor.js.map
