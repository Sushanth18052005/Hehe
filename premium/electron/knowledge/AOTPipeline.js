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

// premium/electron/knowledge/AOTPipeline.ts
var AOTPipeline_exports = {};
__export(AOTPipeline_exports, {
  AOTPipeline: () => AOTPipeline
});
module.exports = __toCommonJS(AOTPipeline_exports);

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

// premium/electron/knowledge/CompanyResearchEngine.ts
function jdContextFromStructured(jd) {
  return {
    title: jd.title || jd.role || "Unknown Role",
    location: jd.location || "Unknown Location",
    level: jd.level,
    employment_type: jd.employment_type,
    technologies: jd.technologies,
    requirements: jd.requirements,
    responsibilities: jd.responsibilities,
    keywords: jd.keywords,
    compensation_hint: jd.compensation_hint,
    min_years_experience: jd.min_years_experience,
    description_summary: jd.description_summary
  };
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

// premium/electron/knowledge/GapAnalysisEngine.ts
async function analyzeGaps(resume, jd, skillExperienceMap, generateContentFn) {
  console.log("[GapAnalysisEngine] Starting gap analysis...");
  const candidateSkillsLower = new Set(
    (resume.skills_flat ?? flattenSkills(resume.skills)).map((s) => s.toLowerCase().trim())
  );
  const bulletText = (resume.experience || []).flatMap((e) => e.bullets).join(" ").toLowerCase();
  const { jdSkills, nonSkillRequirements } = buildJdSkillUniverse(
    jd,
    resume.skills_flat ?? flattenSkills(resume.skills)
  );
  const matched = [];
  const rawGaps = [];
  for (const skill of jdSkills) {
    const skillLower = skill.toLowerCase().trim();
    const experienceMonths = findSkillExperience(skillLower, skillExperienceMap);
    if (candidateSkillsLower.has(skillLower) || experienceMonths > 6) {
      matched.push(skill);
    } else if (bulletText.includes(skillLower) || experienceMonths > 0) {
      rawGaps.push({ skill, gap_type: "weak" });
    } else {
      rawGaps.push({ skill, gap_type: "missing" });
    }
  }
  const totalSkills = matched.length + rawGaps.length;
  const matchPercentage = totalSkills > 0 ? Math.round(matched.length / totalSkills * 100) : 100;
  console.log(`[GapAnalysisEngine] Match: ${matched.length}/${totalSkills} (${matchPercentage}%), Gaps: ${rawGaps.length}`);
  if (nonSkillRequirements.length > 0) {
    console.log(`[GapAnalysisEngine] ${nonSkillRequirements.length} non-skill requirement(s) excluded from the skill match: ` + nonSkillRequirements.map((r) => JSON.stringify(r)).join(", "));
  }
  let gaps = [];
  if (rawGaps.length > 0) {
    gaps = await generatePivotScripts(rawGaps, resume, generateContentFn);
  }
  console.log(`[GapAnalysisEngine] \u2705 Gap analysis complete`);
  return {
    matched_skills: matched,
    gaps,
    match_percentage: matchPercentage
  };
}
var MAX_SKILL_TOKEN_WORDS = 4;
function isSkillToken(entry) {
  const trimmed = entry.trim();
  if (!trimmed) return false;
  if (trimmed.split(/\s+/).length > MAX_SKILL_TOKEN_WORDS) return false;
  if (/[;:]/.test(trimmed)) return false;
  if (/\.(\s|$)/.test(trimmed)) return false;
  return true;
}
var escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function mentionsToken(haystack, token) {
  const needle = token.trim();
  if (!needle) return false;
  try {
    return new RegExp(`(?<![a-z0-9+#.])${escapeRegExp(needle)}(?![a-z0-9+#])`, "i").test(haystack);
  } catch {
    return haystack.toLowerCase().includes(needle.toLowerCase());
  }
}
function dedupeByLower(values) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const value of values) {
    const key = value.toLowerCase().trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(value.trim());
  }
  return out;
}
function buildJdSkillUniverse(jd, candidateSkills) {
  const technologies = (jd.technologies || []).filter((t) => typeof t === "string").map((t) => t.trim()).filter(Boolean);
  const vocabulary = dedupeByLower([...technologies, ...candidateSkills]);
  const jdSkills = [...technologies];
  const nonSkillRequirements = [];
  for (const requirement of jd.requirements || []) {
    if (typeof requirement !== "string") continue;
    const entry = requirement.trim();
    if (!entry) continue;
    if (isSkillToken(entry)) {
      jdSkills.push(entry);
      continue;
    }
    const mined = vocabulary.filter((term) => mentionsToken(entry, term));
    if (mined.length === 0) {
      nonSkillRequirements.push(entry);
      continue;
    }
    jdSkills.push(...mined);
  }
  return { jdSkills: dedupeByLower(jdSkills), nonSkillRequirements };
}
function findSkillExperience(skillLower, map) {
  for (const [key, months] of Object.entries(map)) {
    if (key.toLowerCase() === skillLower) return months;
  }
  for (const [key, months] of Object.entries(map)) {
    if (key.toLowerCase().includes(skillLower) || skillLower.includes(key.toLowerCase())) {
      return months;
    }
  }
  return 0;
}
async function generatePivotScripts(rawGaps, resume, generateContentFn) {
  const candidateSkills = (resume.skills_flat ?? flattenSkills(resume.skills)).join(", ");
  const topExperience = (resume.experience || []).slice(0, 3).map(
    (e) => `${e.role} at ${e.company}: ${e.bullets.slice(0, 2).join("; ")}`
  ).join("\n");
  const gapList = rawGaps.map(
    (g, i) => `${i + 1}. "${g.skill}" (${g.gap_type})`
  ).join("\n");
  const prompt = `You are a career coach helping a candidate handle skill gap questions in interviews.

Candidate's Skills: ${candidateSkills}
Top Experience:
${topExperience}

For each missing/weak skill below, generate a realistic "pivot script" \u2014 a confident 2-3 sentence response that:
- Acknowledges the gap honestly (if missing) or positions limited experience positively (if weak)
- Pivots to specific transferable skills from the candidate's actual background
- Shows willingness and ability to learn quickly

Gaps:
${gapList}

Return a JSON array (no markdown fences):
[
  {
    "index": 1,
    "pivot_script": "...",
    "transferable_skills": ["skill1", "skill2"]
  }
]

Return ONLY the JSON array.`;
  try {
    const response = await callWithTimeout(
      () => generateContentFn([{ text: prompt }]),
      3e4
    );
    const parsed = extractJSONArray(response);
    return parsed.map((item, idx) => {
      const gap = rawGaps[idx];
      return {
        skill: gap.skill,
        gap_type: gap.gap_type,
        pivot_script: item.pivot_script || "",
        transferable_skills: item.transferable_skills || []
      };
    });
  } catch (error) {
    console.error("[GapAnalysisEngine] Failed to generate pivot scripts:", error.message);
    return rawGaps.map((g) => ({
      skill: g.skill,
      gap_type: g.gap_type,
      pivot_script: `While I haven't worked extensively with ${g.skill}, I have strong experience with related technologies and can ramp up quickly.`,
      transferable_skills: []
    }));
  }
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

// premium/electron/knowledge/CultureValuesMapper.ts
var BATCH_SIZE = 5;
var KNOWN_FRAMEWORKS = {
  "amazon": [
    "Customer Obsession",
    "Ownership",
    "Invent and Simplify",
    "Are Right, A Lot",
    "Learn and Be Curious",
    "Hire and Develop the Best",
    "Insist on the Highest Standards",
    "Think Big",
    "Bias for Action",
    "Frugality",
    "Earn Trust",
    "Dive Deep",
    "Have Backbone; Disagree and Commit",
    "Deliver Results",
    "Strive to be Earth's Best Employer",
    "Success and Scale Bring Broad Responsibility"
  ],
  "google": [
    "Focus on the user",
    "Fast is better than slow",
    "Democracy on the web works",
    "Great just isn't good enough",
    "You can be serious without a suit",
    "You can make money without doing evil",
    "There's always more information out there"
  ],
  "netflix": [
    "Judgment",
    "Selflessness",
    "Courage",
    "Communication",
    "Inclusion",
    "Integrity",
    "Passion",
    "Innovation",
    "Curiosity"
  ],
  "meta": [
    "Move Fast",
    "Focus on Long-Term Impact",
    "Build Awesome Things",
    "Live in the Future",
    "Be Direct and Respect Your Colleagues",
    "Meta, Pair, Whole"
  ],
  "microsoft": [
    "Growth Mindset",
    "Customer Obsession",
    "Diversity and Inclusion",
    "One Microsoft",
    "Making a Difference"
  ]
};
function resolveCompanyValues(companyName, dossier) {
  const normalized = companyName.toLowerCase().trim();
  for (const [key, values] of Object.entries(KNOWN_FRAMEWORKS)) {
    if (normalized.includes(key)) {
      return values;
    }
  }
  if (dossier?.core_values && dossier.core_values.length > 0) {
    return dossier.core_values;
  }
  return [];
}
async function mapStoriesToValues(stories, coreValues, companyName, generateContentFn) {
  if (coreValues.length === 0 || stories.length === 0) {
    return {
      company: companyName,
      core_values: coreValues,
      mappings: [],
      unmapped_values: coreValues,
      mapped_at: (/* @__PURE__ */ new Date()).toISOString()
    };
  }
  console.log(`[CultureValuesMapper] Mapping ${stories.length} STAR stories to ${coreValues.length} core values for ${companyName}...`);
  const allMappings = [];
  for (let i = 0; i < stories.length; i += BATCH_SIZE) {
    const batch = stories.slice(i, i + BATCH_SIZE);
    const storySummaries = batch.map((story, idx) => {
      return `Story ${i + idx + 1}: [${story.parent_role} @ ${story.parent_company}] ${story.original_bullet}
Narrative: ${story.full_narrative}`;
    }).join("\n\n");
    const prompt = `You are an expert career coach specializing in behavioral interviews and company culture fit.

COMPANY: ${companyName}
CORE VALUES / LEADERSHIP PRINCIPLES:
${coreValues.map((v, idx) => `${idx + 1}. ${v}`).join("\n")}

CANDIDATE'S STAR STORIES:
${storySummaries}

For each STAR story, identify which core value(s) it best demonstrates. Return a JSON array of mappings:

[
  {
    "story_index": 0,
    "original_bullet": "the original bullet text",
    "value_name": "the exact core value name from the list above",
    "alignment_score": 0.85,
    "alignment_rationale": "Why this story demonstrates this value",
    "speaking_tip": "When asked about this value, frame your answer by emphasizing..."
  }
]

RULES:
- Each story can map to 1-3 values (pick only strong alignments, score > 0.6)
- alignment_score is 0.0 to 1.0 \u2014 be honest, don't inflate
- speaking_tip should be a concrete, 1-sentence coaching tip on HOW to frame the answer
- Use the EXACT value names from the list above
- If a story doesn't strongly align with any value, skip it
- Return ONLY the JSON array`;
    try {
      const response = await generateContentFn([{ text: prompt }]);
      const mappings = extractJSONArray(response);
      for (const m of mappings) {
        const storyIdx = m.story_index ?? 0;
        const story = batch[storyIdx] || batch[0];
        allMappings.push({
          story_id: `${story.parent_company}_${story.parent_role}_${i + storyIdx}`,
          original_bullet: m.original_bullet || story.original_bullet,
          parent_role: story.parent_role,
          parent_company: story.parent_company,
          value_name: m.value_name,
          alignment_score: Math.min(1, Math.max(0, m.alignment_score || 0)),
          alignment_rationale: m.alignment_rationale || "",
          speaking_tip: m.speaking_tip || ""
        });
      }
    } catch (error) {
      console.error(`[CultureValuesMapper] Batch ${Math.floor(i / BATCH_SIZE) + 1} failed:`, error.message);
    }
  }
  const mappedValueNames = new Set(allMappings.map((m) => m.value_name.toLowerCase()));
  const unmappedValues = coreValues.filter((v) => !mappedValueNames.has(v.toLowerCase()));
  console.log(`[CultureValuesMapper] \u2705 Created ${allMappings.length} mappings. ${unmappedValues.length} values unmapped.`);
  return {
    company: companyName,
    core_values: coreValues,
    mappings: allMappings,
    unmapped_values: unmappedValues,
    mapped_at: (/* @__PURE__ */ new Date()).toISOString()
  };
}

// premium/electron/knowledge/ContextAssembler.ts
async function generateCandidateIntro(resumeDoc, jdDoc, generateContentFn) {
  const resume = resumeDoc.structured_data;
  const latestRole = resume.experience?.[0];
  const skills = (resume.skills_flat ?? flattenSkills(resume.skills)).slice(0, 5).join(", ") || "";
  const totalExperienceYears = computeTotalExperience(resume);
  let prompt = `Generate a natural, spoken interview self-introduction for a candidate named ${resume.identity.name}.

This should sound like a REAL PERSON speaking in an interview \u2014 relaxed, confident, conversational.

Candidate background:
- Current/Latest role: ${latestRole?.role || "Professional"} at ${latestRole?.company || "a company"}
- Total roles: ${resume.experience?.length || 0}${totalExperienceYears > 0 ? `
- Total years of professional experience: ${totalExperienceYears}` : ""}
- Key skills: ${skills}`;
  if (jdDoc) {
    const jd = jdDoc.structured_data;
    prompt += `
- Interviewing for: ${jd.title} at ${jd.company}`;
    prompt += `

Subtly connect their background to the target role without being obvious about it.`;
  }
  prompt += `

RULES:
- First person ("I", "my", "I've")
- ~80-120 words, speakable in ~30-40 seconds
- OPEN WITH THE CANDIDATE'S NAME \u2014 a self-introduction states who you are. Lead with
  "I'm ${resume.identity.name?.split(" ")[0] || resume.identity.name}, ..." (first name is fine),
  then flow into the rest. This is a self-INTRODUCTION; omitting the name is wrong.${totalExperienceYears > 0 ? `
- STATE THE EXACT YEARS OF EXPERIENCE ABOVE (${totalExperienceYears}) \u2014 say it as a whole
  number if it rounds cleanly (e.g. "10 years", not "10.3 years"). Do NOT replace it with a
  vague phrase like "the last few years" or "several years" when a specific figure is given.` : ""}
- Then: what they do now \u2192 1-2 highlights from their career \u2192 what excites them about this opportunity
- Sound like a confident professional talking, NOT reading a bio
- NO "How can I assist you" or "What would you like to know?"
- NO "I'm excited to be here today" or overly formal phrasing
- NO self-referential phrases like "as my resume shows" or "as mentioned in my CV"
- NO offer to help or ask questions back
- End naturally \u2014 just stop talking, don't add a question or offer

BAD example (DO NOT generate anything like this):
"Hello, it's nice to meet you. I'm [Name] and I'm excited to be here today to discuss the [Role] position. How can I assist you today?"

GOOD example pattern:
"I'm [Name] \u2014 I'm currently a [role] at [company], where I've been focused on [key thing]. Before that, I spent [time] at [company] doing [key achievement]. I've been mostly working in [domain] and [domain], and the [target role] here really caught my eye because [natural reason]."

Output ONLY the spoken text. No quotes, no labels, no markdown.`;
  try {
    const response = await generateContentFn([{ text: prompt }]);
    return response.trim();
  } catch {
    const first = resume.identity.name?.split(" ")[0] || resume.identity.name || "";
    return `${first ? `I'm ${first} \u2014 ` : ""}I'm currently working as a ${latestRole?.role || "developer"} at ${latestRole?.company || "my current company"}, and I've been in this space for a few years now.`;
  }
}

// premium/electron/knowledge/AOTPipeline.ts
var AOTPipeline = class {
  db;
  companyResearch;
  generateContentFn = null;
  status = {
    companyResearch: "pending",
    negotiationScript: "pending",
    gapAnalysis: "pending",
    starMapping: "pending"
  };
  // Cached results
  cachedDossier = null;
  cachedNegotiationScript = null;
  cachedGapAnalysis = null;
  cachedCultureMapping = null;
  constructor(db, companyResearch) {
    this.db = db;
    this.companyResearch = companyResearch;
  }
  setGenerateContentFn(fn) {
    this.generateContentFn = fn;
  }
  getStatus() {
    return { ...this.status };
  }
  getCachedDossier() {
    return this.cachedDossier;
  }
  getCachedNegotiationScript() {
    return this.cachedNegotiationScript;
  }
  getCachedGapAnalysis() {
    return this.cachedGapAnalysis;
  }
  getCachedCultureMapping() {
    return this.cachedCultureMapping;
  }
  /**
   * Run the full AOT pipeline for a newly uploaded JD.
   * All tasks run concurrently. Failures in one don't block others.
   */
  async runForJD(jdDoc, resumeDoc) {
    if (!this.generateContentFn) {
      console.warn("[AOTPipeline] No generateContentFn set, skipping pipeline");
      return;
    }
    const jd = jdDoc.structured_data;
    console.log(`[AOTPipeline] \u26A1 Starting AOT pipeline for ${jd.title || jd.role || "Unknown"} at ${jd.company || "Unknown"}...`);
    this.status = {
      companyResearch: "running",
      negotiationScript: resumeDoc ? "running" : "pending",
      gapAnalysis: resumeDoc ? "running" : "pending",
      starMapping: "pending"
      // STAR mapping is handled during resume ingestion
    };
    await this.preComputeCompanyResearch(jd);
    if (resumeDoc) {
      await Promise.allSettled([
        this.preComputeNegotiationScript(jdDoc, resumeDoc),
        this.preComputeGapAnalysis(jdDoc, resumeDoc),
        this.preComputeIntro(jdDoc, resumeDoc)
      ]);
    }
    if (resumeDoc) {
      await this.preComputeMockQuestions(jdDoc, resumeDoc);
    }
    if (resumeDoc) {
      await this.preComputeCultureMapping(jdDoc, resumeDoc);
    }
    console.log("[AOTPipeline] \u2705 AOT pipeline complete. Status:", JSON.stringify(this.status));
  }
  async preComputeCompanyResearch(jd) {
    try {
      this.status.companyResearch = "running";
      const dossier = await this.companyResearch.researchCompany(
        jd.company,
        jdContextFromStructured(jd)
      );
      this.cachedDossier = dossier;
      this.status.companyResearch = "done";
      console.log(`[AOTPipeline] Company research complete for ${jd.company}`);
    } catch (error) {
      this.status.companyResearch = "failed";
      console.error(`[AOTPipeline] Company research failed: ${error.message}`);
    }
  }
  async preComputeNegotiationScript(jdDoc, resumeDoc) {
    try {
      this.status.negotiationScript = "running";
      const dossier = this.cachedDossier || this.companyResearch.getCachedDossier(
        jdDoc.structured_data.company
      );
      const script = await generateNegotiationScript(
        resumeDoc,
        jdDoc,
        dossier,
        this.generateContentFn
      );
      if (script) {
        this.cachedNegotiationScript = script;
        this.db.saveNegotiationScript(jdDoc.id, script);
      }
      this.status.negotiationScript = "done";
      console.log("[AOTPipeline] Negotiation script pre-computed");
    } catch (error) {
      this.status.negotiationScript = "failed";
      console.error(`[AOTPipeline] Negotiation script failed: ${error.message}`);
    }
  }
  /**
   * Precompute the JD-tailored self-introduction and store it keyed by the JD
   * document id. Served instantly at query time for "tell me about yourself",
   * removing a live LLM round-trip from the hot path. Best-effort: a failure
   * here is non-fatal — the query path falls back to JIT generation.
   */
  async preComputeIntro(jdDoc, resumeDoc) {
    try {
      const intro = await generateCandidateIntro(resumeDoc, jdDoc, this.generateContentFn);
      if (intro && intro.trim() && jdDoc.id != null) {
        this.db.saveIntro(jdDoc.id, intro.trim());
        console.log("[AOTPipeline] Intro pre-computed (JD-tailored)");
      }
    } catch (error) {
      console.error(`[AOTPipeline] Intro pre-compute failed: ${error.message}`);
    }
  }
  async preComputeGapAnalysis(jdDoc, resumeDoc) {
    try {
      this.status.gapAnalysis = "running";
      const resume = resumeDoc.structured_data;
      const jd = jdDoc.structured_data;
      const { skillExperienceMap } = processResume(resume);
      const analysis = await analyzeGaps(resume, jd, skillExperienceMap, this.generateContentFn);
      this.cachedGapAnalysis = analysis;
      this.db.saveGapAnalysis(jdDoc.id, analysis);
      this.status.gapAnalysis = "done";
      console.log(`[AOTPipeline] Gap analysis complete: ${analysis.match_percentage}% match`);
    } catch (error) {
      this.status.gapAnalysis = "failed";
      console.error(`[AOTPipeline] Gap analysis failed: ${error.message}`);
    }
  }
  async preComputeMockQuestions(jdDoc, resumeDoc) {
    try {
      const questions = await generateMockQuestions(
        resumeDoc,
        jdDoc,
        this.cachedDossier,
        this.cachedGapAnalysis,
        this.generateContentFn
      );
      if (questions.length > 0) {
        this.db.saveMockQuestions(jdDoc.id, questions);
      }
      console.log(`[AOTPipeline] Mock questions pre-computed: ${questions.length} questions`);
    } catch (error) {
      console.error(`[AOTPipeline] Mock questions failed: ${error.message}`);
    }
  }
  async preComputeCultureMapping(jdDoc, resumeDoc) {
    try {
      this.status.starMapping = "running";
      const jd = jdDoc.structured_data;
      const coreValues = resolveCompanyValues(jd.company, this.cachedDossier);
      if (coreValues.length === 0) {
        console.log(`[AOTPipeline] No core values found for ${jd.company}, skipping culture mapping`);
        this.status.starMapping = "done";
        return;
      }
      const starNodes = this.db.getNodesBySourceType("resume" /* RESUME */).filter((n) => n.category === "star_story");
      if (starNodes.length === 0) {
        console.log("[AOTPipeline] No STAR stories found, skipping culture mapping");
        this.status.starMapping = "done";
        return;
      }
      const stories = starNodes.map((node) => ({
        original_bullet: node.text_content,
        situation: "",
        task: "",
        action: "",
        result: "",
        full_narrative: node.text_content,
        parent_role: node.title.replace("STAR: ", "").split(" at ")[0] || "",
        parent_company: node.organization || "",
        timeline: node.start_date ? `${node.start_date}\u2013${node.end_date || "Present"}` : ""
      }));
      const mapping = await mapStoriesToValues(
        stories,
        coreValues,
        jd.company,
        this.generateContentFn
      );
      this.cachedCultureMapping = mapping;
      this.db.saveCultureMappings(jdDoc.id, mapping);
      this.status.starMapping = "done";
      console.log(`[AOTPipeline] Culture mapping complete: ${mapping.mappings.length} mappings, ${mapping.unmapped_values.length} unmapped values`);
    } catch (error) {
      this.status.starMapping = "failed";
      console.error(`[AOTPipeline] Culture mapping failed: ${error.message}`);
    }
  }
  /**
   * Reset cached state (e.g., when a new JD is uploaded).
   */
  reset() {
    this.cachedDossier = null;
    this.cachedNegotiationScript = null;
    this.cachedGapAnalysis = null;
    this.cachedCultureMapping = null;
    this.status = {
      companyResearch: "pending",
      negotiationScript: "pending",
      gapAnalysis: "pending",
      starMapping: "pending"
    };
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AOTPipeline
});
//# sourceMappingURL=AOTPipeline.js.map
