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

// premium/electron/knowledge/PostProcessor.ts
var PostProcessor_exports = {};
__export(PostProcessor_exports, {
  buildSkillExperienceMap: () => buildSkillExperienceMap,
  computeTotalExperience: () => computeTotalExperience,
  deduplicateSkills: () => deduplicateSkills,
  normalizeTimeline: () => normalizeTimeline,
  processResume: () => processResume
});
module.exports = __toCommonJS(PostProcessor_exports);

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
function coerceSkills(raw) {
  if (!raw) return emptySkills();
  if (Array.isArray(raw)) {
    return categorizeFlatSkills(raw);
  }
  if (typeof raw === "object") {
    const out = emptySkills();
    const leftover = [];
    for (const [key, val] of Object.entries(raw)) {
      if (!Array.isArray(val)) continue;
      const arr = val.filter((x) => typeof x === "string");
      if (SKILL_CATEGORIES.includes(key)) {
        out[key].push(...arr);
      } else {
        leftover.push(...arr);
      }
    }
    if (leftover.length) out.tools.push(...leftover);
    for (const cat of SKILL_CATEGORIES) {
      out[cat] = dedupePreserveOrder(out[cat]);
    }
    return out;
  }
  return emptySkills();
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

// premium/electron/knowledge/DocumentChunker.ts
function calculateDurationMonths(startDate, endDate) {
  if (!startDate) return 0;
  try {
    const [startYear, startMonth] = startDate.split("-").map(Number);
    let endYear, endMonth;
    if (endDate) {
      [endYear, endMonth] = endDate.split("-").map(Number);
    } else {
      const now = /* @__PURE__ */ new Date();
      endYear = now.getFullYear();
      endMonth = now.getMonth() + 1;
    }
    const months = (endYear - startYear) * 12 + (endMonth - startMonth);
    return Math.max(0, months);
  } catch {
    return 0;
  }
}

// premium/electron/knowledge/PostProcessor.ts
function computeTotalExperience(resume) {
  if (!resume.experience || resume.experience.length === 0) return 0;
  let totalMonths = 0;
  for (const exp of resume.experience) {
    totalMonths += calculateDurationMonths(exp.start_date, exp.end_date);
  }
  return Math.round(totalMonths / 12 * 10) / 10;
}
function buildSkillExperienceMap(resume) {
  const map = {};
  const flatSkills = resume.skills_flat ?? flattenSkills(resume.skills);
  for (const exp of resume.experience) {
    const duration = calculateDurationMonths(exp.start_date, exp.end_date);
    const allText = (exp.bullets || []).join(" ").toLowerCase();
    for (const skill of flatSkills) {
      const skillLower = skill.toLowerCase();
      if (allText.includes(skillLower)) {
        map[skill] = (map[skill] || 0) + duration;
      }
    }
  }
  if (resume.projects) {
    for (const project of resume.projects) {
      for (const tech of project.technologies || []) {
        const existing = map[tech] || 0;
        if (existing === 0) {
          map[tech] = 6;
        }
      }
    }
  }
  return map;
}
function normalizeTimeline(resume) {
  if (resume.experience) {
    resume.experience.sort((a, b) => {
      const aDate = a.start_date || "0000-00";
      const bDate = b.start_date || "0000-00";
      return bDate.localeCompare(aDate);
    });
  }
  if (resume.education) {
    resume.education.sort((a, b) => {
      const aDate = a.start_date || "0000-00";
      const bDate = b.start_date || "0000-00";
      return bDate.localeCompare(aDate);
    });
  }
  resume.skills = coerceSkills(resume.skills);
  resume.skills_flat = flattenSkills(resume.skills);
  return resume;
}
function deduplicateSkills(skills) {
  const seen = /* @__PURE__ */ new Set();
  const result = [];
  for (const skill of skills) {
    const key = skill.toLowerCase().trim();
    if (!seen.has(key) && key.length > 0) {
      seen.add(key);
      result.push(skill.trim());
    }
  }
  return result;
}
function processResume(resume) {
  console.log("[PostProcessor] Running deterministic post-processing...");
  const cloned = JSON.parse(JSON.stringify(resume));
  const normalized = normalizeTimeline(cloned);
  const totalExperienceYears = computeTotalExperience(normalized);
  const skillExperienceMap = buildSkillExperienceMap(normalized);
  console.log(`[PostProcessor] Total experience: ${totalExperienceYears} years`);
  console.log(`[PostProcessor] Skills mapped: ${Object.keys(skillExperienceMap).length}`);
  return {
    structured: normalized,
    totalExperienceYears,
    skillExperienceMap
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildSkillExperienceMap,
  computeTotalExperience,
  deduplicateSkills,
  normalizeTimeline,
  processResume
});
//# sourceMappingURL=PostProcessor.js.map
