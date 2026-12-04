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

// premium/electron/knowledge/SalaryIntelligenceEngine.ts
var SalaryIntelligenceEngine_exports = {};
__export(SalaryIntelligenceEngine_exports, {
  SalaryIntelligenceEngine: () => SalaryIntelligenceEngine
});
module.exports = __toCommonJS(SalaryIntelligenceEngine_exports);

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

// premium/electron/knowledge/SalaryIntelligenceEngine.ts
var SalaryIntelligenceEngine = class _SalaryIntelligenceEngine {
  cachedEstimate = null;
  cachedResumeKey = "";
  inFlightPromise = null;
  /**
   * Generate a salary estimate from resume data alone.
   * Uses candidate's location, skills, experience, and latest role to estimate market rate.
   */
  /**
   * The résumé-identity key that scopes the cache AND the DB persistence
   * row (2026-08-02). Public/static so KnowledgeOrchestrator can validate a
   * persisted estimate against the CURRENT active résumé on cold start —
   * a stale row for a replaced résumé must be detected, never served.
   */
  static cacheKeyFor(resume) {
    const latestRole = resume.experience?.[0]?.role || "Professional";
    const latestCompany = resume.experience?.[0]?.company || "";
    return `${resume.identity?.name ?? ""}|${latestRole}|${latestCompany}`;
  }
  /**
   * Seed the in-memory cache from a persisted estimate (2026-08-02 cold-start
   * fix). The caller (orchestrator) has already validated the key against the
   * active résumé; priming here means every downstream reader — legacy salary
   * context AND the V3 PROFILE_FACT source — sees one consistent value.
   */
  primeCache(cacheKey, estimate) {
    this.cachedEstimate = estimate;
    this.cachedResumeKey = cacheKey;
  }
  async estimateFromResume(resume, totalExperienceYears, generateContentFn) {
    const cacheKey = _SalaryIntelligenceEngine.cacheKeyFor(resume);
    if (this.cachedEstimate && this.cachedResumeKey === cacheKey) {
      console.log("[SalaryIntelligence] Returning cached resume-based salary estimate");
      return this.cachedEstimate;
    }
    if (this.inFlightPromise && this.cachedResumeKey === cacheKey) {
      console.log("[SalaryIntelligence] Awaiting in-flight estimation");
      return this.inFlightPromise;
    }
    this.cachedResumeKey = cacheKey;
    this.inFlightPromise = this._doEstimate(resume, totalExperienceYears, generateContentFn, cacheKey);
    try {
      const result = await this.inFlightPromise;
      return result;
    } finally {
      this.inFlightPromise = null;
    }
  }
  /**
   * Internal: perform the actual LLM-based salary estimation.
   */
  async _doEstimate(resume, totalExperienceYears, generateContentFn, cacheKey) {
    const latestRole = resume.experience?.[0]?.role || "Professional";
    const latestCompany = resume.experience?.[0]?.company || "";
    const location = resume.identity.location || "Unknown";
    const topSkills = (resume.skills_flat ?? flattenSkills(resume.skills)).slice(0, 10).join(", ") || "Not specified";
    const experienceSummary = resume.experience?.slice(0, 3).map(
      (e) => `${e.role} at ${e.company} (${e.start_date}\u2013${e.end_date || "Present"})`
    ).join("; ") || "No experience data";
    const educationSummary = resume.education?.slice(0, 2).map(
      (e) => `${e.degree} in ${e.field} from ${e.institution}`
    ).join("; ") || "";
    const prompt = `You are a compensation analyst. Based on the candidate profile below, estimate a fair market salary range for their current level and location.

Candidate Profile:
- Name: ${resume.identity.name}
- Location: ${location}
- Total Experience: ${totalExperienceYears} years
- Current/Latest Role: ${latestRole}${latestCompany ? ` at ${latestCompany}` : ""}
- Key Skills: ${topSkills}
- Experience History: ${experienceSummary}
${educationSummary ? `- Education: ${educationSummary}` : ""}

IMPORTANT:
- Detect the country from the location and use the LOCAL CURRENCY (e.g., INR for India, GBP for UK, EUR for Europe, USD for USA).
- Base the estimate on the local job market for that region, NOT global/US rates.
- Consider the candidate's experience level, skills, and domain.
- Be realistic and conservative.

Return EXACTLY this JSON (no markdown, no fences):
{
  "role": "the role title you are estimating for",
  "location": "normalized city, country",
  "currency": "3-letter currency code",
  "min": 0,
  "max": 0,
  "confidence": "low or medium",
  "justification_factors": ["factor1", "factor2", "factor3"]
}

Rules:
- min and max should be ANNUAL salary as integers (no decimals).
- justification_factors: list 3-5 factors that influenced the estimate (e.g., "5+ years Python experience", "Bangalore tech market", "Senior-level role").
- confidence should be "low" if location is vague, "medium" if you have good location + skills data.
- Return JSON only.`;
    try {
      const response = await callWithRetry(
        () => generateContentFn([{ text: prompt }]),
        3e4
      );
      let cleaned = response.trim();
      if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
      if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
      if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
      const parsed = JSON.parse(cleaned.trim());
      parsed.estimated_at = (/* @__PURE__ */ new Date()).toISOString();
      if (!parsed.min || !parsed.max || !parsed.currency) {
        console.warn("[SalaryIntelligence] Invalid estimate, missing required fields");
        return null;
      }
      this.cachedEstimate = parsed;
      this.cachedResumeKey = cacheKey;
      console.log(`[SalaryIntelligence] Resume-based estimate: ${parsed.currency} ${parsed.min.toLocaleString()}-${parsed.max.toLocaleString()} (${parsed.confidence})`);
      return parsed;
    } catch (error) {
      console.error("[SalaryIntelligence] Failed to generate resume-based estimate:", error.message);
      return null;
    }
  }
  /**
   * Format salary intelligence into a context block for LLM injection.
   * Works for both resume-only and JD-based estimates.
   */
  static buildSalaryContextBlock(resumeEstimate, negotiationScript, hasJD) {
    const lines = [];
    if (resumeEstimate) {
      lines.push(`Market Salary Estimate for ${resumeEstimate.role} in ${resumeEstimate.location}:`);
      lines.push(`  Range: ${resumeEstimate.currency} ${resumeEstimate.min.toLocaleString()} - ${resumeEstimate.max.toLocaleString()} per year`);
      lines.push(`  Confidence: ${resumeEstimate.confidence}`);
      if (resumeEstimate.justification_factors.length > 0) {
        lines.push(`  Key Factors: ${resumeEstimate.justification_factors.join(", ")}`);
      }
      if (!hasJD) {
        lines.push(`  Note: This is a general market estimate based on the candidate's profile. No specific company/role JD was provided.`);
      }
    }
    if (negotiationScript) {
      lines.push("");
      lines.push("Pre-computed Negotiation Script:");
      lines.push(`  Opening: ${negotiationScript.opening_line}`);
      lines.push(`  Justification: ${negotiationScript.justification}`);
      lines.push(`  Counter-offer fallback: ${negotiationScript.counter_offer_fallback}`);
      if (negotiationScript.salary_range) {
        const sr = negotiationScript.salary_range;
        lines.push(`  Company-specific range: ${sr.currency} ${sr.min.toLocaleString()}-${sr.max.toLocaleString()} (confidence: ${sr.confidence})`);
      }
      if (negotiationScript.sources.length > 0) {
        lines.push(`  Sources: ${negotiationScript.sources.join(", ")}`);
      }
    }
    if (lines.length === 0) return "";
    return `<salary_intelligence>
${lines.join("\n")}
</salary_intelligence>`;
  }
  /**
   * Clear cached estimate (e.g., when resume is deleted).
   */
  clearCache() {
    this.cachedEstimate = null;
    this.cachedResumeKey = "";
  }
  /**
   * Get cached estimate without triggering computation.
   */
  getCachedEstimate() {
    return this.cachedEstimate;
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SalaryIntelligenceEngine
});
//# sourceMappingURL=SalaryIntelligenceEngine.js.map
