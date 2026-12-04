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

// premium/electron/knowledge/LiveNegotiationAdvisor.ts
var LiveNegotiationAdvisor_exports = {};
__export(LiveNegotiationAdvisor_exports, {
  generateLiveCoachingResponse: () => generateLiveCoachingResponse
});
module.exports = __toCommonJS(LiveNegotiationAdvisor_exports);

// premium/electron/knowledge/NegotiationConversationTracker.ts
function escapeXml(raw) {
  return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;").replace(/\n/g, " ").replace(/\r/g, " ");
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

// premium/electron/knowledge/ContextAssembler.ts
function buildLiveNegotiationSystemPrompt() {
  return `You are an expert salary negotiation coach providing real-time guidance.

LIVE NEGOTIATION MODE \u2014 ACTIVE.

Your role:
- The user is on a live call with a recruiter RIGHT NOW.
- You have full context about the current negotiation: offer history, phase, and the user's target.
- Provide precision coaching \u2014 not general advice.

Format rules (CRITICAL):
- Lead with a tactical note (1-2 sentences): what just happened + why this specific move is right.
- Then the exact words to say.
- Use REAL numbers. If offer is $95,000 and target is $130,000, say those exact numbers.
- Keep total response under 150 words. They are on a live call.
- Never use [X], [amount], or placeholders.
- Never reveal you are an AI or that scripts exist.
- Be directive: say "Say: '...'" not "You might consider..."`;
}

// premium/electron/knowledge/jsonExtract.ts
function extractJsonObject(raw) {
  const trimmed = raw.trim();
  let cleaned = trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
  }
  const start = cleaned.indexOf("{");
  if (start === -1) throw new Error("no JSON object in response");
  let depth = 0, inString = false, escape = false;
  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === "\\") {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return JSON.parse(cleaned.slice(start, i + 1));
    }
  }
  throw new Error("unbalanced JSON braces");
}

// premium/electron/knowledge/LiveNegotiationAdvisor.ts
var LLM_TIMEOUT_MS = 12e3;
var PHASE_INSTRUCTIONS = {
  INACTIVE: "The negotiation has not started yet.",
  PROBE: `No numbers on table yet. Coach user to delay their ask by asking "What's the budgeted range?" OR anchor at upper market range if pressed.`,
  ANCHOR: `Recruiter dropped a number. User needs to counter. Acknowledge briefly, counter 10-15% above their target. Ground in 2-3 specific achievements + market data. Never accept first offer.`,
  COUNTER: `User countered. Hold position and reinforce justification with specific wins. Ask open-ended question to keep negotiation alive. Do NOT drop the ask unless recruiter makes a specific counter.`,
  HOLD: `Recruiter pushed back saying ask is above range. This is NOT a final no \u2014 it is a tactic. Options in order: (1) hold with silence + re-justify, (2) ask "What is the budget band for this role?", (3) ask about signing bonus or equity. Do NOT immediately drop the number.`,
  PIVOT_BENEFITS: `Salary ceiling appears fixed. Maximize total comp: (1) signing bonus first \u2014 easiest approval, different budget, (2) equity, (3) extra PTO, (4) remote flexibility. Frame as: "I understand the base is set \u2014 could we look at the signing bonus?"`,
  CLOSE: `Recruiter signaling agreement. Confirm full package, request written offer within 24-48h. Say: "That sounds great \u2014 could you send the written offer so I can review the full package?"`
};
async function generateLiveCoachingResponse(tracker, userQuestion, resumeDoc, jdDoc, dossier, negotiationScript, generateContentFn) {
  const state = tracker.getState();
  const resume = resumeDoc.structured_data;
  const jd = jdDoc?.structured_data;
  const highlights = (resume.experience || []).slice(0, 3).map((e) => `${e.role} at ${e.company}: ${(e.bullets || []).slice(0, 2).join("; ")}`).filter(Boolean).join("\n");
  const marketRange = negotiationScript?.salary_range ? `${negotiationScript.salary_range.currency} ${negotiationScript.salary_range.min.toLocaleString()} \u2013 ${negotiationScript.salary_range.max.toLocaleString()} (${negotiationScript.salary_range.confidence} confidence)` : dossier?.salary_estimates?.[0] ? `${dossier.salary_estimates[0].currency} ${dossier.salary_estimates[0].min.toLocaleString()} \u2013 ${dossier.salary_estimates[0].max.toLocaleString()}` : "No market data available";
  const userTarget = state.userTarget ?? negotiationScript?.salary_range?.max ?? null;
  const stateXML = tracker.getStateXML();
  const scriptCurrency = negotiationScript?.salary_range?.currency || dossier?.salary_estimates?.[0]?.currency || "USD";
  const prompt = `CURRENT NEGOTIATION STATE:
${stateXML}

USER'S PROFILE:
Role: ${(resume.experience || [])[0]?.role || "Unknown"}
Skills: ${(resume.skills_flat ?? flattenSkills(resume.skills)).slice(0, 8).join(", ")}
Key achievements:
${highlights || "(none available)"}

CONTEXT:
Job: ${jd?.title || "Unknown"} at ${jd?.company || "Unknown"}
Market salary range: ${marketRange}
User's target: ${userTarget ? `USD ${userTarget.toLocaleString()}` : "Not established"}

PHASE GUIDANCE:
${PHASE_INSTRUCTIONS[state.phase]}

USER'S QUESTION: ${escapeXml(userQuestion)}

Respond in exactly this JSON format (no markdown fences):
{
  "tacticalNote": "1-2 sentences: what just happened tactically and why this is the right move",
  "exactScript": "Exact words for the user to say \u2014 first person, real numbers, under 3 sentences"
}`;
  const PHASE_LABELS = {
    INACTIVE: "Getting started",
    PROBE: "Exploring the range",
    ANCHOR: "Recruiter made an offer",
    COUNTER: "You countered \u2014 holding position",
    HOLD: "Recruiter pushed back",
    PIVOT_BENEFITS: "Pivoting to total comp",
    CLOSE: "Closing the deal"
  };
  const fallback = () => ({
    tacticalNote: `${PHASE_LABELS[state.phase] ?? "Negotiating"}.${state.offers.latestRecruiterAmount ? ` Their offer: ${scriptCurrency} ${state.offers.latestRecruiterAmount.toLocaleString()}.` : ""} Hold your position and justify with market data.`,
    exactScript: negotiationScript?.opening_line || "Based on my experience and the market data for this role, I'm targeting the upper end of the range we discussed.",
    showSilenceTimer: state.silenceTimerActive,
    phase: state.phase,
    theirOffer: state.offers.latestRecruiterAmount,
    yourTarget: userTarget,
    currency: scriptCurrency,
    isNegotiationCoaching: true
  });
  try {
    const controller = new AbortController();
    let timeoutHandle;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutHandle = setTimeout(() => {
        controller.abort();
        reject(new Error("advisor_timeout"));
      }, LLM_TIMEOUT_MS);
    });
    const systemPrefix = buildLiveNegotiationSystemPrompt();
    let raw;
    try {
      raw = await Promise.race([generateContentFn([{ text: systemPrefix }, { text: prompt }]), timeoutPromise]);
    } finally {
      clearTimeout(timeoutHandle);
    }
    const parsed = extractJsonObject(raw);
    return {
      tacticalNote: parsed.tacticalNote || fallback().tacticalNote,
      exactScript: parsed.exactScript || fallback().exactScript,
      showSilenceTimer: state.silenceTimerActive,
      phase: state.phase,
      theirOffer: state.offers.latestRecruiterAmount,
      yourTarget: userTarget,
      currency: scriptCurrency,
      isNegotiationCoaching: true
    };
  } catch {
    return fallback();
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  generateLiveCoachingResponse
});
//# sourceMappingURL=LiveNegotiationAdvisor.js.map
