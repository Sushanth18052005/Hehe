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

// premium/electron/knowledge/MockInterviewGenerator.ts
var MockInterviewGenerator_exports = {};
__export(MockInterviewGenerator_exports, {
  generateMockQuestions: () => generateMockQuestions
});
module.exports = __toCommonJS(MockInterviewGenerator_exports);

// premium/electron/knowledge/llmUtils.ts
var DEFAULT_LLM_TIMEOUT_MS = 3e4;
function extractJSONArray(raw) {
  const match = raw.match(/\[[\s\S]*\]/);
  if (match) {
    return JSON.parse(match[0]);
  }
  throw new Error(`No JSON array found in LLM response (${raw.length} chars)`);
}
async function callWithTimeout(fn, timeoutMs = DEFAULT_LLM_TIMEOUT_MS) {
  return Promise.race([
    fn(),
    new Promise(
      (_, reject) => setTimeout(() => reject(new Error(`LLM call timed out after ${timeoutMs}ms`)), timeoutMs)
    )
  ]);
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

// premium/electron/knowledge/MockInterviewGenerator.ts
async function generateMockQuestions(resumeDoc, jdDoc, dossier, gapAnalysis, generateContentFn) {
  const resume = resumeDoc.structured_data;
  const jd = jdDoc.structured_data;
  console.log("[MockInterviewGenerator] Generating mock interview questions...");
  const candidateProfile = `
Name: ${resume.identity.name}
Current/Last Role: ${resume.experience?.[0]?.role || "N/A"} at ${resume.experience?.[0]?.company || "N/A"}
Skills: ${(resume.skills_flat ?? flattenSkills(resume.skills)).slice(0, 15).join(", ")}
Experience Count: ${resume.experience?.length || 0} roles
Projects: ${resume.projects?.map((p) => p.name).join(", ") || "None listed"}`;
  const jobContext = `
Title: ${jd.title}
Company: ${jd.company}
Level: ${jd.level || "mid"}
Requirements: ${jd.requirements?.join(", ")}
Technologies: ${jd.technologies?.join(", ")}
Responsibilities: ${jd.responsibilities?.slice(0, 5).join(", ")}`;
  let gapContext = "";
  if (gapAnalysis && gapAnalysis.gaps.length > 0) {
    const gapSkills = gapAnalysis.gaps.slice(0, 5).map((g) => `${g.skill} (${g.gap_type})`).join(", ");
    gapContext = `
Skill Gaps: ${gapSkills}`;
  }
  let companyContext = "";
  if (dossier) {
    companyContext = `
Company Focus: ${dossier.interview_focus || "General"}`;
    if (dossier.core_values && dossier.core_values.length > 0) {
      companyContext += `
Core Values: ${dossier.core_values.join(", ")}`;
    }
  }
  const prompt = `You are an experienced hiring manager for ${jd.company}. Generate the 10 most likely interview questions this candidate will face.

Candidate:
${candidateProfile}

Job:
${jobContext}
${gapContext}
${companyContext}

Generate a MIX of question types:
- 3-4 technical questions (aligned with required technologies/skills)
- 2-3 behavioral questions (STAR format triggers like "Tell me about a time...")
- 1-2 system design questions (if senior/staff level)
- 1-2 culture fit questions (aligned with company values if known)

Focus on GAPS between the resume and JD \u2014 interviewers probe weaknesses.

Return a JSON array (no markdown fences, no explanation):
[
  {
    "question": "...",
    "category": "technical|behavioral|system_design|culture_fit",
    "difficulty": "easy|medium|hard",
    "rationale": "Why this question is likely (1 sentence)",
    "suggested_answer_key": "Key points to hit from the resume (1-2 sentences)"
  }
]

Return EXACTLY 10 questions. Return ONLY the JSON array.`;
  try {
    const response = await callWithTimeout(
      () => generateContentFn([{ text: prompt }]),
      3e4
    );
    const parsed = extractJSONArray(response);
    const validated = parsed.slice(0, 10).map((q) => ({
      question: q.question || "",
      category: ["technical", "behavioral", "system_design", "culture_fit"].includes(q.category) ? q.category : "technical",
      difficulty: ["easy", "medium", "hard"].includes(q.difficulty) ? q.difficulty : "medium",
      rationale: q.rationale || "",
      suggested_answer_key: q.suggested_answer_key || ""
    }));
    console.log(`[MockInterviewGenerator] \u2705 Generated ${validated.length} mock questions`);
    return validated;
  } catch (error) {
    console.error("[MockInterviewGenerator] Failed to generate questions:", error.message);
    return [];
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  generateMockQuestions
});
//# sourceMappingURL=MockInterviewGenerator.js.map
