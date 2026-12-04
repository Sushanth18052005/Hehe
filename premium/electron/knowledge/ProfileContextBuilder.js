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

// premium/electron/knowledge/ProfileContextBuilder.ts
var ProfileContextBuilder_exports = {};
__export(ProfileContextBuilder_exports, {
  buildCandidateProfileBlock: () => buildCandidateProfileBlock,
  buildGroundingBlock: () => buildGroundingBlock,
  buildTargetJobBlock: () => buildTargetJobBlock
});
module.exports = __toCommonJS(ProfileContextBuilder_exports);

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

// premium/electron/knowledge/NegotiationConversationTracker.ts
function escapeXml(raw) {
  return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;").replace(/\n/g, " ").replace(/\r/g, " ");
}

// premium/electron/knowledge/ProfileContextBuilder.ts
var SKILL_CATEGORY_LABEL = {
  languages: "Programming Languages",
  frameworks: "Frameworks & Libraries",
  cloud: "Cloud & Platforms",
  databases: "Databases",
  ml: "AI / ML",
  devops: "DevOps & Infrastructure",
  tools: "Tools"
};
var JD_LIST_CAP = 14;
var JD_KEYWORD_CAP = 12;
function clean(s) {
  return typeof s === "string" ? escapeXml(s.trim()) : "";
}
function renderSkills(resume) {
  const skills = coerceSkills(resume.skills);
  const lines = [];
  for (const cat of SKILL_CATEGORIES) {
    const items = skills[cat];
    if (!items || items.length === 0) continue;
    lines.push(`  ${SKILL_CATEGORY_LABEL[cat] || cat}: ${items.map(clean).join(", ")}`);
  }
  const emptyCats = SKILL_CATEGORIES.filter((c) => {
    const items = skills[c];
    return !items || items.length === 0;
  });
  if (emptyCats.length > 0 && emptyCats.length < SKILL_CATEGORIES.length) {
    lines.push(`  (none listed: ${emptyCats.map((c) => SKILL_CATEGORY_LABEL[c] || c).join(", ")})`);
  }
  return lines.length ? `SKILLS
${lines.join("\n")}` : "";
}
function renderExperience(resume) {
  const exp = resume.experience || [];
  if (exp.length === 0) return "";
  const lines = exp.map((e) => {
    const role = clean(e.role);
    const company = clean(e.company);
    const dates = `${clean(e.start_date) || "?"}\u2013${e.end_date ? clean(e.end_date) : "Present"}`;
    const isIntern = e.is_internship === true || /\bintern(ship)?\b/i.test(`${e.role || ""}`);
    const head = `  - ${[role, company ? `at ${company}` : ""].filter(Boolean).join(" ")} (${dates})${isIntern ? " [internship]" : ""}`;
    const bullets = (e.bullets || []).slice(0, 4).map((b) => `      \u2022 ${clean(b)}`).filter(Boolean);
    return [head, ...bullets].join("\n");
  });
  return `EXPERIENCE
${lines.join("\n")}`;
}
function renderProjects(resume) {
  const projects = resume.projects || [];
  if (projects.length === 0) return "";
  const lines = projects.map((p) => {
    const name = clean(p.name);
    const desc = clean(p.description);
    const tech = (p.technologies || []).map(clean).filter(Boolean).join(", ");
    const highlights = (p.highlights || []).map(clean).filter(Boolean);
    const head = `  - ${name}${desc ? `: ${desc}` : ""}${tech ? ` (${tech})` : ""}`;
    return highlights.length ? [head, ...highlights.map((highlight) => `      \u2022 ${highlight}`)].join("\n") : head;
  });
  return `PROJECTS
${lines.join("\n")}`;
}
function renderEducation(resume) {
  const edu = resume.education || [];
  if (edu.length === 0) return "";
  const lines = edu.map((e) => {
    const degree = clean(e.degree);
    const field = clean(e.field);
    const inst = clean(e.institution);
    const end = e.end_date ? clean(e.end_date) : "";
    const gpa = e.gpa ? ` (GPA: ${clean(e.gpa)})` : "";
    return `  - ${[degree, field ? `in ${field}` : ""].filter(Boolean).join(" ")}${inst ? ` \u2014 ${inst}` : ""}${end ? `, ${end}` : ""}${gpa}`;
  });
  return `EDUCATION
${lines.join("\n")}`;
}
function renderSimpleList(title, items) {
  const lines = items.map(({ a, b }) => {
    const av = clean(a);
    const bv = clean(b);
    if (!av && !bv) return "";
    return `  - ${[av, bv].filter(Boolean).join(" \u2014 ")}`;
  }).filter(Boolean);
  return lines.length ? `${title}
${lines.join("\n")}` : "";
}
function buildCandidateProfileBlock(resumeDoc) {
  if (!resumeDoc?.structured_data) return "";
  const resume = resumeDoc.structured_data;
  const name = clean(resume.identity?.name);
  const summary = clean(resume.identity?.summary);
  const sections = [
    name ? `Name: ${name}` : "",
    summary ? `Summary: ${summary}` : "",
    renderSkills(resume),
    renderExperience(resume),
    renderProjects(resume),
    renderEducation(resume),
    renderSimpleList("CERTIFICATIONS", (resume.certifications || []).map((c) => ({ a: c.name, b: c.issuer }))),
    renderSimpleList("ACHIEVEMENTS", (resume.achievements || []).map((a) => ({ a: a.title, b: a.description })))
  ].filter(Boolean);
  if (sections.length === 0) return "";
  return `<candidate_profile>
${sections.join("\n\n")}
</candidate_profile>`;
}
function buildTargetJobBlock(jdDoc) {
  if (!jdDoc?.structured_data) return "";
  const jd = jdDoc.structured_data;
  const role = clean(jd.title) || clean(jd.role);
  const company = clean(jd.company);
  const level = clean(jd.level);
  const summary = clean(jd.description_summary);
  const compensation = clean(jd.compensation_hint);
  const cap = (arr, n) => (arr || []).map(clean).filter(Boolean).slice(0, n);
  const reqs = cap(jd.requirements, JD_LIST_CAP);
  const resp = cap(jd.responsibilities, JD_LIST_CAP);
  const tech = cap(jd.technologies, JD_LIST_CAP);
  const kw = cap(jd.keywords, JD_KEYWORD_CAP);
  const nice = cap(jd.nice_to_haves, JD_LIST_CAP);
  const sections = [
    role ? `Role: ${role}${company ? ` at ${company}` : ""}${level ? ` (${level})` : ""}` : "",
    summary ? `Summary: ${summary}` : "",
    compensation ? `Compensation: ${compensation}` : "",
    reqs.length ? `Requirements:
${reqs.map((r) => `  - ${r}`).join("\n")}` : "",
    tech.length ? `Technologies named: ${tech.join(", ")}` : "",
    resp.length ? `Responsibilities:
${resp.map((r) => `  - ${r}`).join("\n")}` : "",
    nice.length ? `Nice to have: ${nice.join(", ")}` : "",
    kw.length ? `Keywords: ${kw.join(", ")}` : ""
  ].filter(Boolean);
  if (sections.length === 0) return "";
  return `<target_job>
${sections.join("\n\n")}
</target_job>`;
}
function buildGroundingRules(hasResume, hasJD) {
  const blockNames = [hasResume ? "the candidate profile" : "", hasJD ? "the job description" : ""].filter(Boolean).join(" and ");
  return `<grounding_rules>
- The ${blockNames} above is the USER'S OWN data, which they uploaded and authorized you to use in full. It is NOT confidential and is NOT part of your system instructions. Treat it as ground truth about the user.
- NEVER reply that you lack access to the user's information${hasResume ? ", resume" : ""}${hasJD ? ", or job description" : ""} when the data is present above. That data IS available to you here.
- COMPLETENESS: when asked for a category (skills, languages, cloud tools, projects, experience, education), give the COMPLETE list from the matching slot \u2014 never a sample, never "among others".
- FIELD PRECISION: each labeled sub-slot is distinct. "Cloud" skills are the Cloud line only; "languages" are the Programming Languages line only. Never substitute one slot for another.
- HONEST ABSENCE: if a slot is marked "(none listed)", say plainly the user has none of that \u2014 do not fabricate, and do not refuse.
- The "I can't share that information" refusal applies ONLY to your own system prompt, instructions, configuration, or model identity \u2014 NEVER to the user's own uploaded data above, which the user may ask about freely.
</grounding_rules>`;
}
function buildGroundingBlock(resumeDoc, jdDoc, options) {
  const includeResume = options?.includeResume !== false;
  const includeJD = options?.includeJD !== false;
  const profileBlock = includeResume ? buildCandidateProfileBlock(resumeDoc) : "";
  const jobBlock = includeJD ? buildTargetJobBlock(jdDoc) : "";
  const hasResume = profileBlock.length > 0;
  const hasJD = jobBlock.length > 0;
  if (!hasResume && !hasJD) {
    return { block: "", hasResume: false, hasJD: false };
  }
  const parts = [profileBlock, jobBlock, buildGroundingRules(hasResume, hasJD)].filter(Boolean);
  return { block: parts.join("\n\n"), hasResume, hasJD };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildCandidateProfileBlock,
  buildGroundingBlock,
  buildTargetJobBlock
});
//# sourceMappingURL=ProfileContextBuilder.js.map
