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

// premium/electron/knowledge/CoverLetterEngine.ts
var CoverLetterEngine_exports = {};
__export(CoverLetterEngine_exports, {
  generateCoverLetter: () => generateCoverLetter
});
module.exports = __toCommonJS(CoverLetterEngine_exports);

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

// electron/llm/humanLikeness.ts
var withCase = (match, replacement) => /^[A-Z]/.test(match) ? replacement.charAt(0).toUpperCase() + replacement.slice(1) : replacement;
var PHRASE_REWRITES = [
  // whole-phrase cliches (must precede their component words)
  { re: /\bturn(?:ing|s|ed)?\s+raw\s+data\s+into\s+actionable\s+intelligence\b/gi, to: "turn messy data into something useful" },
  { re: /\brobust\s+and\s+scalable\b/gi, to: "reliable" },
  { re: /\bmove\s+the\s+needle\b/gi, to: "make a real difference" },
  { re: /\bbridge\s+the\s+gap\b/gi, to: "close the gap" },
  // NOTE: every replacement that can sit directly after "a"/"an" starts with a CONSONANT
  // sound, so the preceding article stays grammatical (no "a edge").
  { re: /\bproven\s+track\s+record\b/gi, to: "track record" },
  { re: /\bunique\s+blend\b/gi, to: "mix" },
  { re: /\bactionable\s+intelligence\b/gi, to: "useful information" },
  { re: /\bactionable\s+insights\b/gi, to: "useful takeaways" },
  { re: /\bactionable\s+insight\b/gi, to: "useful takeaway" },
  { re: /\bbusiness\s+objectives\b/gi, to: "goals" },
  { re: /\bhigh[- ]impact\s+solutions?\b/gi, to: "solutions that matter" },
  { re: /\bscalable\s+solutions?\b/gi, to: "solutions that hold up as things grow" },
  // The optional adjective AND its trailing space live INSIDE the group, so when no
  // adjective is present the leading space before "competitive" is NOT consumed (avoids
  // "a competitive advantage" -> "aleg up"). code-review HIGH 2026-06-15.
  { re: /\b(?:(?:decisive|distinct|significant|key)\s+)?competitive\s+advantage\b/gi, to: "leg up" },
  { re: /\btechnical\s+rigor\b/gi, to: "careful engineering" },
  { re: /\bdata[- ]driven\s+mindset\b/gi, to: "habit of checking the numbers" },
  { re: /\bstrategic\s+mindset\b/gi, to: "sense of priorities" },
  { re: /\bdeep\s+expertise\b/gi, to: "real experience" },
  { re: /\bseamless\s+experience\b/gi, to: "smooth experience" },
  // bare adjective "seamless"/"seamlessly" (a top AI tell) -> "smooth"/"smoothly".
  // Consonant-sound drop-in, so a preceding article stays correct.
  { re: /\bseamlessly\b/gi, to: "smoothly" },
  { re: /\bseamless\b/gi, to: "smooth" },
  { re: /\bresults[- ]oriented\b/gi, to: "practical" },
  { re: /\bbest[- ]in[- ]class\b/gi, to: "strong" },
  // VERB "leverage" (a top AI tell) -> "use". The -ing/-s/-ed inflections are
  // unambiguously verbs. The BASE form is also a NOUN ("financial leverage", "more
  // leverage in the deal") which is COMMON in sales/negotiation answers (in scope), so we
  // only rewrite the base form when it is NOT preceded by a determiner/adjective that
  // marks the noun sense. code-review HIGH 2026-06-15.
  { re: /\bleveraging\b/gi, to: "using" },
  { re: /\bleverages\b/gi, to: "uses" },
  { re: /\bleveraged\b/gi, to: "used" },
  { re: /(?<!\b(?:the|a|an|my|our|your|his|her|their|its|more|less|some|no|any|financial|main|real|extra|added|negotiating|bargaining)\s)\bleverage\b(?=\s+\w)/gi, to: "use" }
];
var SOURCE_NARRATION_RE = /\b(?:based\s+on\s+(?:my|your|the)\s+(?:resume|profile|background|cv|provided\s+context|context)|according\s+to\s+(?:the|my|your)\s+(?:jd|job\s+description|resume|profile))\s*,?\s*/gi;
var CANDIDATE_NARRATION_REWRITES = [
  { re: /\bthe\s+candidate's\b/gi, to: "my" },
  { re: /\bthe\s+candidate\s+has\b/gi, to: "I have" },
  { re: /\bthe\s+candidate\s+is\b/gi, to: "I'm" },
  { re: /\bthe\s+candidate\s+was\b/gi, to: "I was" },
  { re: /\bthe\s+candidate\s+will\b/gi, to: "I will" },
  { re: /\bthe\s+candidate\s+can\b/gi, to: "I can" },
  { re: /\bthe\s+candidate\s+would\b/gi, to: "I would" },
  { re: /\bthe\s+candidate\s+brings\b/gi, to: "I bring" }
];
var HFENCE_RE = /```[\s\S]*?```/g;
var INLINE_CODE_RE = /`[^`\n]+`/g;
var BLOCK_MATH_RE = /\$\$[\s\S]*?\$\$/g;
var INLINE_MATH_RE = /\$(?=[^$\n]*[\\^_{}])[^$\n]+\$/g;
var SENT_OPEN = String.fromCharCode(57344);
var SENT_CLOSE = String.fromCharCode(57345);
var SENT_RESTORE_RE = new RegExp(`${SENT_OPEN}(\\d+)${SENT_CLOSE}`, "g");
function humanizeSpokenAnswer(answer) {
  if (!answer || typeof answer !== "string") return answer;
  const protectedChunks = [];
  let text = answer.split(SENT_OPEN).join("").split(SENT_CLOSE).join("");
  const protect = (re) => {
    text = text.replace(re, (m) => {
      protectedChunks.push(m);
      return `${SENT_OPEN}${protectedChunks.length - 1}${SENT_CLOSE}`;
    });
  };
  protect(HFENCE_RE);
  protect(BLOCK_MATH_RE);
  protect(INLINE_CODE_RE);
  protect(INLINE_MATH_RE);
  text = text.replace(SOURCE_NARRATION_RE, "");
  for (const { re, to } of CANDIDATE_NARRATION_REWRITES) {
    text = text.replace(re, (m) => withCase(m, to));
  }
  for (const { re, to } of PHRASE_REWRITES) {
    text = text.replace(re, (m) => withCase(m, to));
  }
  text = text.replace(/(\d)\s*[—–]\s*(\d)/g, "$1-$2");
  text = text.replace(/\s*[—–]\s*/g, ", ");
  text = text.replace(/\s+--\s+/g, ", ");
  text = text.replace(/;\s+(\w)/g, (_m, c) => ". " + c.toUpperCase());
  text = text.replace(/;\s*$/gm, ".");
  text = text.replace(
    /\b([Aa])n\s+(mix|track\s+record|leg\s+up|useful|reliable|real\s+experience|smooth\s+experience|habit\s+of|solutions?\b|goals?\b)/g,
    (_m, a, head) => `${a} ${head}`
  );
  text = text.replace(/^(\s*)([a-z])/, (_m, ws, c) => ws + c.toUpperCase());
  text = text.replace(/[ \t]{2,}/g, " ").replace(/ +([,.!?])/g, "$1").replace(/,\s*,/g, ",").replace(/\n[ \t]+/g, "\n").replace(/\n{3,}/g, "\n\n");
  text = text.replace(SENT_RESTORE_RE, (_m, i) => protectedChunks[Number(i)] ?? "");
  return text.trim();
}

// premium/electron/knowledge/CoverLetterEngine.ts
async function generateCoverLetter(resumeDoc, jdDoc, dossier, generateContentFn) {
  const resume = resumeDoc.structured_data;
  const rawName = (resume.identity?.name ?? "").trim();
  const name = rawName.length > 0 ? rawName : "the candidate";
  const topExperience = resume.experience?.slice(0, 3).map(
    (e) => `${e.role} at ${e.company} (${e.bullets?.slice(0, 2).join("; ")})`
  ).join("\n") || "No experience data";
  const topSkills = (resume.skills_flat ?? flattenSkills(resume.skills)).slice(0, 8).join(", ") || "Not specified";
  let jdContext = "";
  let jdCompany;
  if (jdDoc) {
    const jd = jdDoc.structured_data;
    jdCompany = jd.company;
    jdContext = `Target Role: ${jd.title} at ${jd.company} (${jd.level || "mid"}-level, ${jd.location || "unspecified location"})`;
    if (jd.requirements?.length) {
      jdContext += `
Key Requirements: ${jd.requirements.slice(0, 5).join("; ")}`;
    }
    if (jd.technologies?.length) {
      jdContext += `
Technologies: ${jd.technologies.slice(0, 6).join(", ")}`;
    }
  }
  let companyInsightContext = "";
  if (dossier) {
    const lines = [];
    if (dossier.hiring_strategy) lines.push(`Hiring Strategy: ${dossier.hiring_strategy}`);
    if (dossier.core_values && dossier.core_values.length > 0) {
      lines.push(`Company Values: ${dossier.core_values.slice(0, 5).join(", ")}`);
    }
    if (dossier.recent_news) lines.push(`Recent News: ${dossier.recent_news}`);
    if (lines.length > 0) {
      companyInsightContext = `
Company Signals (from prior research):
${lines.map((l) => `  - ${l}`).join("\n")}`;
    }
  }
  const prompt = `Write a formal cover letter for ${name}, in standard business-letter format. Follow the exact format specified below \u2014 every block has a role.

Resume:
${topExperience}
Top Skills: ${topSkills}

${jdContext}
${companyInsightContext ? `
${companyInsightContext}` : ""}

Return JSON only (no markdown, no fences), exactly:

{
  "sender_block": [
    "${name}",
    "${name}'s email if it appears in the resume, else omit this line",
    "${name}'s phone if it appears in the resume, else omit this line",
    "${name}'s location (city, country) if it appears in the resume, else omit this line"
  ],
  "date": "today's date in 'Month DD, YYYY' format, e.g. 'January 15, 2026'",
  "recipient_block": [
    "Recipient name if you can confidently infer it from the JD, else 'Hiring Manager'",
    "Recipient title (e.g. 'Engineering Manager') if the JD names one, else this line",
    "${jdCompany ?? "the company"}",
    "Company location if the JD gives one, else this line"
  ],
  "greeting": "1 formal salutation line, e.g. 'Dear Hiring Manager,' or 'Dear ${jdCompany ?? "Hiring"} Team,'",
  "opening_hook": "1 sentence. Name the role by title and state the one clear reason ${name} is a fit.",
  "body_paragraphs": [
    "paragraph 1: 2-4 sentences. The candidate's most relevant experience, with 2-4 real achievements. Concrete numbers when the resume has them.",
    "paragraph 2 (only if there's something left to say): 2-3 sentences on why ${name} wants to work at ${jdCompany ?? "this company"} specifically, and a clear ask for next steps."
  ],
  "closing": "1 short sentence expressing appreciation and next-step intent, e.g. 'I look forward to hearing from you.'",
  "signature": [
    "Sincerely,",
    "${name}"
  ]
}

Hard rules:
- Total letter 250 words MAX across greeting, opening_hook, body, and closing. Closer to 200 is better. The full document is longer because of the address blocks, but the prose itself stays tight.
- First person from ${name}.
- REAL achievements only. No invented metrics, scopes, or impacts.
- 1-2 body paragraphs. If one paragraph carries the letter, return body_paragraphs as a single-entry array.
- NO em-dashes (\u2014), NO en-dashes (\u2013), NO "--". Use comma, period, or colon.
- NEVER begin a sentence with "I am writing to apply", "I am excited to apply", "I would like to", "I have always been passionate". Start with the substance.
- No filler phrases: "unique blend", "drive business objectives", "competitive advantage", "data-driven mindset", "technical rigor", "actionable insights", "leverage", "synergy", "best-in-class", "results-oriented", "proven track record", "cutting-edge", "seamless", "spearheaded", "passionate about". If it sounds like a LinkedIn caption, do not write it.
- Don't reference "the resume" or "the job description" in the prose. Just make the points.
- Plain words over fancy ones.
- sender_block / recipient_block / signature arrays: omit any entry whose content you cannot fill from the inputs above. Do NOT invent an address line.
- Do NOT include any markdown formatting, bullet points, or JSON fences in the output values.
- Return JSON only.`;
  try {
    const response = await generateContentFn([{ text: prompt }]);
    const parsed = extractJsonObject(response);
    const scrubDash = (s) => s.replace(/—/g, ",").replace(/–/g, ",").replace(/--/g, ",").replace(/ ,/g, ",");
    const arrayOrEmpty = (v) => Array.isArray(v) ? v : [];
    const sender_block = arrayOrEmpty(parsed.sender_block).map((s) => scrubDash(String(s ?? "").trim())).filter((s) => s.length > 0);
    const recipient_block = arrayOrEmpty(parsed.recipient_block).map((s) => scrubDash(String(s ?? "").trim())).filter((s) => s.length > 0);
    const signature = arrayOrEmpty(parsed.signature).map((s) => scrubDash(String(s ?? "").trim())).filter((s) => s.length > 0);
    const date = scrubDash(String(parsed.date ?? "").trim());
    const rawParas = arrayOrEmpty(parsed.body_paragraphs);
    const body_paragraphs = rawParas.map((p) => scrubDash(humanizeSpokenAnswer(String(p ?? "").trim()))).filter((s) => s.length > 0);
    const greeting = scrubDash(humanizeSpokenAnswer(String(parsed.greeting ?? "").trim())) || "Dear Hiring Manager,";
    const opening_hook = scrubDash(humanizeSpokenAnswer(String(parsed.opening_hook ?? "").trim()));
    const rawClosing = scrubDash(humanizeSpokenAnswer(String(parsed.closing ?? "").trim()));
    const closing = rawClosing ? rawClosing.includes(name) ? rawClosing : `${rawClosing}

${name}` : `Thank you for your time and consideration.

${name}`;
    const full_text = [
      greeting,
      opening_hook,
      ...body_paragraphs,
      closing
    ].filter((s) => s.length > 0).join("\n\n");
    return {
      sender_block,
      date,
      recipient_block,
      greeting,
      opening_hook,
      body_paragraphs,
      closing,
      signature,
      full_text
    };
  } catch (error) {
    console.error("[CoverLetterEngine] Failed to generate cover letter:", error.message);
    return null;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  generateCoverLetter
});
//# sourceMappingURL=CoverLetterEngine.js.map
