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

// premium/electron/knowledge/NegotiationEngine.ts
var NegotiationEngine_exports = {};
__export(NegotiationEngine_exports, {
  generateNegotiationScript: () => generateNegotiationScript
});
module.exports = __toCommonJS(NegotiationEngine_exports);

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

// premium/electron/knowledge/NegotiationEngine.ts
var COUNTRY_CURRENCY = {
  india: { code: "INR", symbol: "\u20B9", name: "Indian Rupees" },
  uk: { code: "GBP", symbol: "\xA3", name: "British Pounds" },
  "united kingdom": { code: "GBP", symbol: "\xA3", name: "British Pounds" },
  britain: { code: "GBP", symbol: "\xA3", name: "British Pounds" },
  england: { code: "GBP", symbol: "\xA3", name: "British Pounds" },
  germany: { code: "EUR", symbol: "\u20AC", name: "Euros" },
  france: { code: "EUR", symbol: "\u20AC", name: "Euros" },
  spain: { code: "EUR", symbol: "\u20AC", name: "Euros" },
  italy: { code: "EUR", symbol: "\u20AC", name: "Euros" },
  netherlands: { code: "EUR", symbol: "\u20AC", name: "Euros" },
  ireland: { code: "EUR", symbol: "\u20AC", name: "Euros" },
  portugal: { code: "EUR", symbol: "\u20AC", name: "Euros" },
  canada: { code: "CAD", symbol: "C$", name: "Canadian Dollars" },
  australia: { code: "AUD", symbol: "A$", name: "Australian Dollars" },
  "new zealand": { code: "NZD", symbol: "NZ$", name: "New Zealand Dollars" },
  singapore: { code: "SGD", symbol: "S$", name: "Singapore Dollars" },
  japan: { code: "JPY", symbol: "\xA5", name: "Japanese Yen" },
  china: { code: "CNY", symbol: "\xA5", name: "Chinese Yuan" },
  "hong kong": { code: "HKD", symbol: "HK$", name: "Hong Kong Dollars" },
  "south korea": { code: "KRW", symbol: "\u20A9", name: "Korean Won" },
  korea: { code: "KRW", symbol: "\u20A9", name: "Korean Won" },
  brazil: { code: "BRL", symbol: "R$", name: "Brazilian Real" },
  mexico: { code: "MXN", symbol: "MX$", name: "Mexican Pesos" },
  "south africa": { code: "ZAR", symbol: "R", name: "South African Rand" },
  uae: { code: "AED", symbol: "AED", name: "UAE Dirhams" },
  "united arab emirates": { code: "AED", symbol: "AED", name: "UAE Dirhams" },
  dubai: { code: "AED", symbol: "AED", name: "UAE Dirhams" },
  "saudi arabia": { code: "SAR", symbol: "SAR", name: "Saudi Riyals" },
  switzerland: { code: "CHF", symbol: "CHF", name: "Swiss Francs" },
  sweden: { code: "SEK", symbol: "kr", name: "Swedish Krona" },
  norway: { code: "NOK", symbol: "kr", name: "Norwegian Krone" },
  denmark: { code: "DKK", symbol: "kr", name: "Danish Krone" },
  poland: { code: "PLN", symbol: "z\u0142", name: "Polish Z\u0142oty" }
};
var CITY_TO_COUNTRY = {
  // India
  bengaluru: "india",
  bangalore: "india",
  mumbai: "india",
  bombay: "india",
  delhi: "india",
  "new delhi": "india",
  gurgaon: "india",
  gurugram: "india",
  noida: "india",
  hyderabad: "india",
  pune: "india",
  chennai: "india",
  madras: "india",
  kolkata: "india",
  calcutta: "india",
  ahmedabad: "india",
  kochi: "india",
  cochin: "india",
  jaipur: "india",
  chandigarh: "india",
  // UK
  london: "uk",
  manchester: "uk",
  edinburgh: "uk",
  glasgow: "uk",
  birmingham: "uk",
  bristol: "uk",
  cambridge: "uk",
  oxford: "uk",
  // EU
  berlin: "germany",
  munich: "germany",
  hamburg: "germany",
  paris: "france",
  lyon: "france",
  amsterdam: "netherlands",
  rotterdam: "netherlands",
  dublin: "ireland",
  madrid: "spain",
  barcelona: "spain",
  milan: "italy",
  rome: "italy",
  // Canada
  toronto: "canada",
  vancouver: "canada",
  montreal: "canada",
  ottawa: "canada",
  calgary: "canada",
  // Australia
  sydney: "australia",
  melbourne: "australia",
  brisbane: "australia",
  perth: "australia",
  auckland: "new zealand",
  wellington: "new zealand",
  // Asia
  tokyo: "japan",
  osaka: "japan",
  kyoto: "japan",
  beijing: "china",
  shanghai: "china",
  shenzhen: "china",
  seoul: "south korea",
  busan: "south korea",
  // Other
  "s\xE3o paulo": "brazil",
  "sao paulo": "brazil",
  rio: "brazil",
  zurich: "switzerland",
  geneva: "switzerland",
  stockholm: "sweden",
  oslo: "norway",
  copenhagen: "denmark",
  warsaw: "poland"
};
function inferCurrency(location, _company) {
  const hay = (location ?? "").toLowerCase();
  if (!hay) return { code: "USD", symbol: "$", name: "US Dollars" };
  for (const country of Object.keys(COUNTRY_CURRENCY)) {
    if (hay.includes(country)) return COUNTRY_CURRENCY[country];
  }
  for (const city of Object.keys(CITY_TO_COUNTRY)) {
    if (hay.includes(city)) return COUNTRY_CURRENCY[CITY_TO_COUNTRY[city]];
  }
  if (/\b(us|usa|united states|america|new york|nyc|san francisco|sf|seattle|austin|boston|chicago|denver|los angeles)\b/.test(hay)) {
    return { code: "USD", symbol: "$", name: "US Dollars" };
  }
  return { code: "USD", symbol: "$", name: "US Dollars" };
}
async function generateNegotiationScript(resumeDoc, jdDoc, dossier, generateContentFn) {
  const resume = resumeDoc.structured_data;
  const name = resume.identity.name;
  const topExperience = resume.experience?.slice(0, 3).map(
    (e) => `${e.role} at ${e.company} (${e.bullets?.slice(0, 2).join("; ")})`
  ).join("\n") || "No experience data";
  const topSkills = (resume.skills_flat ?? flattenSkills(resume.skills)).slice(0, 8).join(", ") || "Not specified";
  let jdContext = "";
  let jdLocation;
  let jdCompany;
  if (jdDoc) {
    const jd = jdDoc.structured_data;
    jdLocation = jd.location;
    jdCompany = jd.company;
    jdContext = `Target Role: ${jd.title} at ${jd.company} (${jd.level || "mid"}-level, ${jd.location || "unspecified location"})`;
  }
  const localCurrency = inferCurrency(jdLocation, jdCompany);
  let salaryContext = `No external salary data available. Use ${localCurrency.code} (${localCurrency.name}) market norms for this role and level.`;
  let salaryRange = null;
  const sources = [];
  if (dossier?.salary_estimates && dossier.salary_estimates.length > 0) {
    const estimates = dossier.salary_estimates;
    const avgMin = Math.round(estimates.reduce((s, e) => s + e.min, 0) / estimates.length);
    const avgMax = Math.round(estimates.reduce((s, e) => s + e.max, 0) / estimates.length);
    const dossierCurrency = (estimates[0].currency || "").toUpperCase();
    const currency = dossierCurrency && dossierCurrency !== "USD" ? dossierCurrency : localCurrency.code !== "USD" ? localCurrency.code : dossierCurrency || "USD";
    const avgConfidence = estimates[0].confidence || "low";
    salaryRange = { min: avgMin, max: avgMax, currency, confidence: avgConfidence };
    salaryContext = `Market data indicates compensation of ~${currency} ${avgMin.toLocaleString()}-${avgMax.toLocaleString()} (confidence: ${avgConfidence}).`;
    if (currency !== localCurrency.code) {
      salaryContext += ` Note: role is based in a ${localCurrency.code} market \u2014 quote the ask in ${localCurrency.code}.`;
    }
    sources.push(...estimates.filter((e) => e.source).map((e) => e.source));
  }
  const cultureLines = [];
  if (dossier?.culture_ratings) {
    const cr = dossier.culture_ratings;
    if (cr.overall > 0) cultureLines.push(`Overall employee rating: ${cr.overall.toFixed(1)}/5`);
    if (cr.work_life_balance > 0) cultureLines.push(`Work-life balance: ${cr.work_life_balance.toFixed(1)}/5`);
    if (cr.compensation > 0) cultureLines.push(`Compensation satisfaction: ${cr.compensation.toFixed(1)}/5`);
  }
  if (dossier?.critics && dossier.critics.length > 0) {
    const relevant = dossier.critics.filter(
      (c) => ["compensation", "pay", "salary", "work-life", "benefits", "workload", "hours"].some(
        (k) => c.category.toLowerCase().includes(k) || c.complaint.toLowerCase().includes(k)
      )
    );
    relevant.forEach((c) => cultureLines.push(`[${c.frequency.toUpperCase()} complaint] ${c.category}: ${c.complaint}`));
  }
  if (dossier?.benefits && dossier.benefits.length > 0) {
    cultureLines.push(`Known benefits: ${dossier.benefits.join(", ")}`);
  }
  const companyInsightContext = cultureLines.length > 0 ? `Company Culture & Compensation Signals:
${cultureLines.map((l) => `  - ${l}`).join("\n")}` : "";
  const prompt = `You are a career negotiation coach. Generate a negotiation script for ${name}.

Resume Highlights:
${topExperience}
Top Skills: ${topSkills}

${jdContext}

Local Compensation Currency: ${localCurrency.code} (${localCurrency.name}, symbol "${localCurrency.symbol}")
${salaryContext}
${companyInsightContext ? `
${companyInsightContext}` : ""}

Generate EXACTLY this JSON (no markdown, no fences):
{
  "opening_line": "2 sentences: what to say when the recruiter asks about expected salary",
  "justification": "1 paragraph linking 3 specific resume achievements to justify the ask",
  "counter_offer_fallback": "2 sentences: what to say if employer counters with a lower offer"
}

Rules:
- Use first person, confident but professional tone.
- Reference REAL achievements from the resume.
- CRITICAL: All salary, stipend, and compensation figures in opening_line, justification, and counter_offer_fallback MUST be quoted in ${localCurrency.code} (${localCurrency.symbol}). Do NOT use USD/dollars unless ${localCurrency.code} is USD. The role is based in a ${localCurrency.code} market \u2014 quoting the wrong currency makes the entire script useless.
- Use natural local formatting for ${localCurrency.code} (e.g., for INR use "\u20B9X LPA" or "\u20B9X lakh per annum" for annual figures; for GBP use "\xA3X" or "\xA3Xk"; for EUR use "\u20ACX"; etc.).
- If market data above is in a different currency than ${localCurrency.code}, do NOT convert with made-up rates \u2014 instead anchor your ask to typical ${localCurrency.code} market norms for this role/level/location.
- If salary data is available in ${localCurrency.code}, anchor the opening to the upper range.
- If work-life balance or compensation satisfaction scores are low (<3.5), acknowledge the demanding environment and justify a higher salary ask accordingly.
- If there are widespread or frequent complaints about compensation/workload, reference the market data as a floor, not a ceiling.
- If benefits appear limited, the counter_offer_fallback may suggest non-salary alternatives (equity, PTO, remote work).
- DO NOT fabricate achievements.
- Return JSON only.`;
  try {
    const response = await generateContentFn([{ text: prompt }]);
    const parsed = extractJsonObject(response);
    return {
      opening_line: parsed.opening_line || "",
      justification: parsed.justification || "",
      counter_offer_fallback: parsed.counter_offer_fallback || "",
      salary_range: salaryRange,
      sources: [...new Set(sources)]
    };
  } catch (error) {
    console.error("[NegotiationEngine] Failed to generate script:", error.message);
    return null;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  generateNegotiationScript
});
//# sourceMappingURL=NegotiationEngine.js.map
