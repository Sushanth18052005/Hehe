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

// premium/electron/knowledge/StructuredExtractor.ts
var StructuredExtractor_exports = {};
__export(StructuredExtractor_exports, {
  extractStructuredData: () => extractStructuredData
});
module.exports = __toCommonJS(StructuredExtractor_exports);

// electron/context-intelligence/debug/debug-config.ts
var CONTEXT_DEBUG_ENV = "NATIVELY_CONTEXT_DEBUG";
var CONTEXT_DEBUG_CONTENT_ENV = "NATIVELY_CONTEXT_DEBUG_INCLUDE_CONTENT";
function parseDebugLevel(raw) {
  if (typeof raw !== "string") return null;
  const v = raw.trim().toLowerCase();
  if (v === "off" || v === "0" || v === "false" || v === "none") return "off";
  if (v === "standard" || v === "on" || v === "1" || v === "true") return "standard";
  if (v === "verbose" || v === "2" || v === "full" || v === "debug") return "verbose";
  return null;
}
function resolveDebugLevel(inputs) {
  const fromEnv = parseDebugLevel(inputs.envValue);
  if (fromEnv !== null) return fromEnv;
  const fromStore = parseDebugLevel(inputs.storedValue);
  if (fromStore !== null) return fromStore;
  return "off";
}
function resolveContentInclusion(inputs) {
  if (inputs.isProductionBuild) return false;
  if (inputs.level !== "verbose") return false;
  return String(inputs.envValue ?? "").trim() === "1";
}
var CONFIG_KEY = "__nativelyContextDebugConfigV1__";
function bound() {
  const g = globalThis;
  let s = g[CONFIG_KEY];
  if (!s) {
    s = { readStoredLevel: null, isProductionBuild: null };
    g[CONFIG_KEY] = s;
  }
  return s;
}
function getContextDebugLevel() {
  let stored;
  try {
    stored = bound().readStoredLevel?.();
  } catch {
    stored = void 0;
  }
  return resolveDebugLevel({ envValue: process.env[CONTEXT_DEBUG_ENV], storedValue: stored });
}
function getContentInclusionEnabled(level) {
  return resolveContentInclusion({
    envValue: process.env[CONTEXT_DEBUG_CONTENT_ENV],
    level: level ?? getContextDebugLevel(),
    isProductionBuild: bound().isProductionBuild ?? true
  });
}
function logSafeText(text) {
  const s = text == null ? "" : String(text);
  let open = false;
  try {
    open = getContentInclusionEnabled();
  } catch {
    open = false;
  }
  return open ? s : `<${s.length} chars>`;
}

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
var VALID_JD_LEVELS = ["intern", "entry", "mid", "senior", "staff", "principal"];
var VALID_JD_EMPLOYMENT_TYPES = ["full_time", "part_time", "contract", "internship"];

// premium/electron/knowledge/llmUtils.ts
var DEFAULT_LLM_TIMEOUT_MS = 3e4;
async function callWithTimeout(fn, timeoutMs = DEFAULT_LLM_TIMEOUT_MS) {
  return Promise.race([
    fn(),
    new Promise(
      (_, reject) => setTimeout(() => reject(new Error(`LLM call timed out after ${timeoutMs}ms`)), timeoutMs)
    )
  ]);
}
async function callWithRetry(fn, timeoutMs = DEFAULT_LLM_TIMEOUT_MS) {
  try {
    return await callWithTimeout(fn, timeoutMs);
  } catch (firstError) {
    console.warn(`[llmUtils] First attempt failed: ${firstError.message}. Retrying...`);
    await new Promise((resolve) => setTimeout(resolve, 1e3));
    return await callWithTimeout(fn, timeoutMs);
  }
}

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

// premium/electron/knowledge/StructuredExtractor.ts
var RESUME_SCHEMA = `{
  "identity": {
    "name": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "github": "",
    "website": "",
    "summary": ""
  },
  "skills": {
    "languages": [],
    "frameworks": [],
    "cloud": [],
    "databases": [],
    "ml": [],
    "devops": [],
    "tools": []
  },
  "experience": [
    {
      "company": "",
      "role": "",
      "start_date": "YYYY-MM",
      "end_date": "YYYY-MM or null",
      "bullets": []
    }
  ],
  "projects": [
    {
      "name": "",
      "description": "",
      "highlights": [],
      "technologies": [],
      "url": ""
    }
  ],
  "education": [
    {
      "institution": "",
      "degree": "",
      "field": "",
      "start_date": "YYYY-MM",
      "end_date": "YYYY-MM or null",
      "gpa": ""
    }
  ],
  "achievements": [
    {
      "title": "",
      "description": "",
      "date": ""
    }
  ],
  "certifications": [
    {
      "name": "",
      "issuer": "",
      "date": ""
    }
  ],
  "leadership": [
    {
      "role": "",
      "organization": "",
      "description": ""
    }
  ]
}`;
var JD_SCHEMA = `{
  "title": "",
  "company": "",
  "location": "City, Country",
  "description_summary": "",
  "level": "senior",
  "employment_type": "full_time",
  "min_years_experience": 0,
  "compensation_hint": "",
  "requirements": [],
  "nice_to_haves": [],
  "responsibilities": [],
  "technologies": [],
  "keywords": []
}`;
var VALID_LEVELS = VALID_JD_LEVELS;
var VALID_EMPLOYMENT = VALID_JD_EMPLOYMENT_TYPES;
function buildExtractionPrompt(type) {
  const schema = type === "resume" /* RESUME */ ? RESUME_SCHEMA : JD_SCHEMA;
  const documentName = type === "resume" /* RESUME */ ? "resume" : "job description";
  let extra = "";
  if (type === "job_description" /* JD */) {
    extra = `
Normalize level to one of: ${VALID_LEVELS.join(", ")}.
Normalize employment_type to one of: ${VALID_EMPLOYMENT.join(", ")}.
Normalize location to "City, Country" format.
For compensation_hint, extract any salary or compensation mentions as a string (e.g. "competitive", "$150k-$200k"). If none, use "".
For keywords, extract 5-10 key themes from the JD (e.g. "scalability", "event-driven", "leadership").`;
  } else {
    extra = `
For "skills", classify every skill the resume mentions into EXACTLY ONE bucket:
- "languages": programming languages (Python, TypeScript, Go, Java, SQL, C++, R...).
- "frameworks": libraries/frameworks (React, Next.js, Django, FastAPI, Spring, Node.js, Express, Flutter...).
- "cloud": cloud platforms/services (AWS, GCP, Azure, Vercel, Cloudflare, Firebase, Supabase...).
- "databases": data stores (PostgreSQL, MySQL, Redis, MongoDB, pgvector, Snowflake...).
- "ml": AI/ML tools (PyTorch, TensorFlow, LangChain, Hugging Face, RAG, LLMs, pandas, NumPy...).
- "devops": infra/CI-CD/observability (Docker, Kubernetes, Terraform, Jenkins, GitHub Actions, Kafka, Datadog...).
- "tools": anything that fits none of the above (Git, Jira, Figma, Postman...).
Rules: a tool that fits multiple buckets goes in the MOST SPECIFIC one (PyTorch \u2192 ml, not frameworks; Kubernetes \u2192 devops, not cloud). Put every skill somewhere; if truly uncertain, use "tools". Return an empty array [] for any category with no skills \u2014 never drop the key.`;
  }
  return `You are a strict ${documentName} parser.

Extract structured information from the text below into the exact JSON schema specified.
Normalize all dates to YYYY-MM format.
If an end date is ongoing or "Present", return null for end_date.
Do not fabricate identity, company names, dates, or contact information that is not explicitly stated.
For project descriptions: if a description is not explicitly provided, generate a concise 1-sentence summary based on the project name, technologies used, and any available context clues.
For project "highlights": if the resume lists MULTIPLE bullet points for a project (e.g. one bullet about a metric/outcome like "gained 4,000+ users", another about architecture, another about a specific engineering decision), put EACH bullet as its own string in "highlights" verbatim (lightly cleaned, not paraphrased) \u2014 do NOT compress them all into the single "description" sentence. "description" should be a 1-sentence summary; "highlights" preserves the individual bullets, especially any concrete numbers/metrics, so they are never lost. If the project has only one bullet total, "highlights" may be empty or contain that same bullet.${extra}
Return ONLY valid JSON. No markdown, no explanation, no commentary.

JSON Schema:
${schema}`;
}
function cleanJsonResponse(response) {
  let cleaned = response.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.slice(0, -3);
  }
  return cleaned.trim();
}
async function extractStructuredData(rawText, type, generateContent) {
  console.log(`[StructuredExtractor] Starting structured extraction for type: ${type}...`);
  const systemPrompt = buildExtractionPrompt(type);
  const documentName = type === "resume" /* RESUME */ ? "RESUME" : "JOB DESCRIPTION";
  const sanitizedText = rawText.replace(/---\s*(END\s+)?(RESUME|JOB DESCRIPTION)\s+TEXT\s*---/gi, "[REDACTED-DELIMITER]");
  const prompt = `${systemPrompt}

--- ${documentName} TEXT ---
${sanitizedText}
--- END ${documentName} TEXT ---

Return ONLY the JSON object. No markdown fences, no explanation.`;
  const response = await callWithRetry(
    () => generateContent([{ text: prompt }]),
    45e3
    // 45s timeout for structured extraction (larger docs need more time)
  );
  const cleaned = cleanJsonResponse(response);
  try {
    const parsed = JSON.parse(cleaned);
    if (type === "resume" /* RESUME */) {
      const resume = parsed;
      if (!resume.identity) {
        resume.identity = { name: "Unknown Candidate", email: "", phone: "", location: "", linkedin: "", github: "", website: "", summary: "" };
      }
      if (!resume.identity.name) {
        console.warn("[StructuredExtractor] Parsed resume missing name. Providing fallback.");
        resume.identity.name = "Unknown Candidate";
      }
      resume.skills = coerceSkills(resume.skills);
      resume.skills_flat = flattenSkills(resume.skills);
      resume.experience = resume.experience || [];
      resume.projects = resume.projects || [];
      resume.education = resume.education || [];
      resume.achievements = resume.achievements || [];
      resume.certifications = resume.certifications || [];
      resume.leadership = resume.leadership || [];
      console.log(`[StructuredExtractor] Successfully parsed resume for: ${logSafeText(resume.identity.name)}`);
    } else if (type === "job_description" /* JD */) {
      const jd = parsed;
      if (!jd.title && jd.role) {
        jd.title = jd.role;
      }
      if (!jd.title) {
        console.warn("[StructuredExtractor] Parsed JD missing title/role. Providing fallback.");
        jd.title = "Unknown Role";
      }
      jd.company = jd.company || "";
      jd.location = jd.location || "Unknown Location";
      jd.requirements = jd.requirements || [];
      jd.nice_to_haves = jd.nice_to_haves || [];
      jd.responsibilities = jd.responsibilities || [];
      jd.technologies = jd.technologies || [];
      jd.keywords = jd.keywords || [];
      jd.compensation_hint = jd.compensation_hint || "";
      jd.min_years_experience = jd.min_years_experience || 0;
      if (!VALID_LEVELS.includes(jd.level)) {
        jd.level = "mid";
      }
      if (!VALID_EMPLOYMENT.includes(jd.employment_type)) {
        jd.employment_type = "full_time";
      }
      console.log(`[StructuredExtractor] Successfully parsed JD for: ${jd.title} at ${jd.company || "Unknown"} (Level: ${jd.level})`);
    }
    return parsed;
  } catch (error) {
    console.error("[StructuredExtractor] Failed to parse LLM response as JSON:", error.message);
    console.error("[StructuredExtractor] Raw response (first 500 chars):", cleaned.substring(0, 500));
    throw new Error(`Data extraction failed: ${error.message}`);
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  extractStructuredData
});
//# sourceMappingURL=StructuredExtractor.js.map
