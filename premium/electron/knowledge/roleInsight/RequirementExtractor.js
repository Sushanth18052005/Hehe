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

// premium/electron/knowledge/roleInsight/RequirementExtractor.ts
var RequirementExtractor_exports = {};
__export(RequirementExtractor_exports, {
  extractRequirements: () => extractRequirements,
  heuristicExtract: () => heuristicExtract,
  inferCategory: () => inferCategory,
  inferMandatory: () => inferMandatory,
  inferPreferred: () => inferPreferred,
  inferPriority: () => inferPriority,
  isBoilerplate: () => isBoilerplate,
  locateQuote: () => locateQuote,
  sectionAt: () => sectionAt
});
module.exports = __toCommonJS(RequirementExtractor_exports);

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

// premium/electron/knowledge/roleInsight/types.ts
var REQUIREMENT_CATEGORIES = [
  "core_responsibility",
  "technical_skill",
  "functional_skill",
  "experience",
  "domain",
  "leadership",
  "communication",
  "education",
  "certification",
  "location",
  "authorization",
  "clearance",
  "logistics",
  "preferred"
];
var HARD_GATE_CATEGORIES = /* @__PURE__ */ new Set([
  "location",
  "authorization",
  "clearance",
  "logistics"
]);

// premium/electron/knowledge/roleInsight/skillOntology.ts
var ALIASES = {
  // Cloud
  "amazon web services": "aws",
  "aws cloud": "aws",
  "ec2": "aws",
  "amazon ec2": "aws",
  "s3": "aws",
  "amazon s3": "aws",
  "lambda": "aws",
  "aws lambda": "aws",
  "google cloud platform": "gcp",
  "google cloud": "gcp",
  "gce": "gcp",
  "microsoft azure": "azure",
  "azure cloud": "azure",
  // Containers / orchestration
  "k8s": "kubernetes",
  "kube": "kubernetes",
  "eks": "kubernetes",
  "gke": "kubernetes",
  "aks": "kubernetes",
  "openshift": "kubernetes",
  "docker containers": "docker",
  "containerization": "docker",
  "containers": "docker",
  // CI/CD
  "ci/cd": "ci_cd",
  "cicd": "ci_cd",
  "ci cd": "ci_cd",
  "continuous integration": "ci_cd",
  "continuous delivery": "ci_cd",
  "continuous deployment": "ci_cd",
  "github actions": "ci_cd",
  "gitlab ci": "ci_cd",
  "jenkins": "ci_cd",
  "circleci": "ci_cd",
  "build pipelines": "ci_cd",
  "ci pipelines": "ci_cd",
  // Databases
  "postgres": "postgresql",
  "psql": "postgresql",
  "postgre sql": "postgresql",
  "ms sql": "sql_server",
  "mssql": "sql_server",
  "microsoft sql server": "sql_server",
  "relational database": "relational_databases",
  "relational databases": "relational_databases",
  "rdbms": "relational_databases",
  "sql databases": "relational_databases",
  "nosql": "nosql_databases",
  "no-sql": "nosql_databases",
  "document database": "nosql_databases",
  "mongo": "mongodb",
  "dynamo": "dynamodb",
  "dynamo db": "dynamodb",
  // Languages
  "js": "javascript",
  "ecmascript": "javascript",
  "node": "nodejs",
  "node.js": "nodejs",
  "ts": "typescript",
  "golang": "go",
  "c sharp": "csharp",
  "c#": "csharp",
  "c++": "cpp",
  "objective c": "objective_c",
  "py": "python",
  // Frontend
  "react.js": "react",
  "reactjs": "react",
  "react js": "react",
  "next.js": "nextjs",
  "next js": "nextjs",
  "vue.js": "vue",
  "vuejs": "vue",
  "angular.js": "angular",
  "angularjs": "angular",
  // ML / AI
  "machine learning": "ml",
  "deep learning": "deep_learning",
  "artificial intelligence": "ai",
  "llm": "llms",
  "large language models": "llms",
  "large language model": "llms",
  "genai": "generative_ai",
  "gen ai": "generative_ai",
  "generative ai": "generative_ai",
  "natural language processing": "nlp",
  "retrieval augmented generation": "rag",
  "retrieval-augmented generation": "rag",
  "computer vision": "cv",
  "pytorch": "pytorch",
  "tensorflow": "tensorflow",
  // Infra concepts
  "infrastructure as code": "iac",
  "iac": "iac",
  "terraform": "terraform",
  "observability": "monitoring",
  "apm": "monitoring",
  "application performance monitoring": "monitoring",
  "site reliability engineering": "sre",
  "sre": "sre",
  "distributed system": "distributed_systems",
  "distributed systems": "distributed_systems",
  "micro services": "microservices",
  "micro-services": "microservices",
  "high availability": "high_availability",
  "highly available": "high_availability",
  "ha": "high_availability",
  "incident response": "incident_response",
  "on call": "on_call",
  "on-call": "on_call",
  "oncall": "on_call",
  "postmortem": "incident_response",
  "post-mortem": "incident_response",
  "root cause analysis": "incident_response",
  "rca": "incident_response",
  // APIs
  "restful": "rest_api",
  "rest apis": "rest_api",
  "rest api": "rest_api",
  "restful apis": "rest_api",
  "graph ql": "graphql",
  "grpc": "grpc",
  "web sockets": "websockets",
  "websocket": "websockets",
  // Practice / people
  "people management": "people_management",
  "line management": "people_management",
  "team lead": "team_leadership",
  "tech lead": "team_leadership",
  "technical leadership": "team_leadership",
  "team leadership": "team_leadership",
  "mentoring": "mentorship",
  "mentorship": "mentorship",
  "coaching": "mentorship",
  "stakeholder management": "stakeholder_management",
  "cross functional": "cross_functional",
  "cross-functional": "cross_functional",
  "agile": "agile",
  "scrum": "agile",
  "kanban": "agile",
  // Business / GTM (non-engineering roles matter too)
  "customer relationship management": "crm",
  "salesforce": "crm",
  "hubspot": "crm",
  "business to business": "b2b",
  "business-to-business": "b2b",
  "account executive": "sales",
  "quota carrying": "sales",
  "quota-carrying": "sales",
  "pipeline generation": "sales_pipeline",
  "lead generation": "sales_pipeline",
  "full cycle sales": "sales",
  "full-cycle sales": "sales",
  "talent acquisition": "recruiting",
  "technical recruiting": "recruiting",
  "full cycle recruiting": "recruiting",
  "sourcing": "recruiting",
  "applicant tracking system": "ats",
  "greenhouse": "ats",
  "lever": "ats",
  "product management": "product_management",
  "roadmapping": "product_management",
  "product roadmap": "product_management",
  "user research": "user_research",
  "usability testing": "user_research",
  "design systems": "design_systems",
  "figma": "figma",
  "sketch": "figma",
  "financial modeling": "financial_modeling",
  "fp&a": "fpa",
  "financial planning and analysis": "fpa",
  "generally accepted accounting principles": "gaap",
  "gaap": "gaap",
  "process improvement": "process_improvement",
  "six sigma": "process_improvement",
  "lean": "process_improvement",
  "supply chain": "supply_chain",
  "logistics operations": "supply_chain",
  // Data
  "business intelligence": "bi",
  "power bi": "bi",
  "tableau": "bi",
  "looker": "bi",
  "etl": "etl",
  "elt": "etl",
  "data pipelines": "etl",
  "data pipeline": "etl",
  "data warehouse": "data_warehouse",
  "snowflake": "data_warehouse",
  "bigquery": "data_warehouse",
  "redshift": "data_warehouse",
  // Security
  "information security": "security",
  "infosec": "security",
  "cyber security": "security",
  "cybersecurity": "security",
  "application security": "appsec",
  "appsec": "appsec",
  "penetration testing": "pentesting",
  "pen testing": "pentesting",
  // Real-time
  "web rtc": "webrtc",
  "real time": "realtime",
  "real-time": "realtime"
};
var STOPWORDS = /* @__PURE__ */ new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "of",
  "in",
  "on",
  "with",
  "for",
  "to",
  "at",
  "by",
  "experience",
  "experienced",
  "strong",
  "solid",
  "proven",
  "demonstrated",
  "excellent",
  "good",
  "deep",
  "hands",
  "hand",
  "plus",
  "years",
  "year",
  "yrs",
  "minimum",
  "least",
  "working",
  "knowledge",
  "ability",
  "able",
  "familiarity",
  "familiar",
  "understanding",
  // 2026-08-04: filler that blocked the direct-proven pass. "Proficiency with
  // PostgreSQL or another relational database" produced canonical terms
  // {proficiency, postgresql, another, relational_databases}; allCovered then
  // required evidence for "proficiency" and "another", which no résumé ever
  // supplies — observed against real Gemini (0 proven on the SWE fixture).
  "proficiency",
  "proficient",
  "another",
  "other",
  "comparable",
  "similar",
  "skills",
  "skill",
  "using",
  "use",
  "such",
  "as",
  "etc",
  "including",
  "related",
  "equivalent",
  "preferred",
  "required",
  "must",
  "have",
  "is",
  "are",
  "be",
  "you",
  "your",
  "we",
  "our",
  "their",
  "this",
  "that",
  "will",
  "can",
  "should",
  "would"
]);
function normalizeTerm(raw) {
  return String(raw ?? "").toLowerCase().replace(/[‘’“”]/g, "'").replace(/[^a-z0-9+#.\/\s-]/g, " ").replace(/\s+/g, " ").trim();
}
function extractCanonicalTerms(text) {
  const n = normalizeTerm(text);
  if (!n) return [];
  const found = /* @__PURE__ */ new Set();
  const phrases = Object.keys(ALIASES).filter((k) => k.includes(" ")).sort((a, b) => b.length - a.length);
  let residual = ` ${n} `;
  for (const phrase of phrases) {
    if (residual.includes(` ${phrase} `)) {
      found.add(ALIASES[phrase]);
      residual = residual.split(` ${phrase} `).join(" ");
    }
  }
  for (const tok of residual.split(/[\s,\/]+/)) {
    const t = tok.trim().replace(/^[.\-]+|[.\-]+$/g, "");
    if (!t || t.length < 2 || STOPWORDS.has(t)) continue;
    if (/^\d+\+?$/.test(t)) continue;
    found.add(ALIASES[t] ?? ALIASES[t.replace(/s$/, "")] ?? t);
  }
  return Array.from(found);
}
var TRANSFER_EDGES = [
  {
    from: "webrtc",
    to: "distributed_systems",
    sharedCapability: "real-time network coordination across independent peers, session lifecycle management, and handling connection failure and recovery",
    limitation: "does not establish consensus algorithms, data partitioning, replication, or very large service scale",
    strength: 0.55
  },
  {
    from: "webrtc",
    to: "realtime",
    sharedCapability: "sub-second bidirectional media and data transport with latency and jitter as first-order constraints",
    limitation: "does not establish experience with high-throughput event streaming or message-broker architectures",
    strength: 0.8
  },
  {
    from: "aws",
    to: "cloud_infrastructure",
    sharedCapability: "provisioning, configuring, and operating compute and storage on a managed cloud provider",
    limitation: "provider-specific; does not establish equivalent depth on GCP or Azure",
    strength: 0.85
  },
  {
    from: "gcp",
    to: "cloud_infrastructure",
    sharedCapability: "provisioning, configuring, and operating compute and storage on a managed cloud provider",
    limitation: "provider-specific; does not establish equivalent depth on AWS or Azure",
    strength: 0.85
  },
  {
    from: "azure",
    to: "cloud_infrastructure",
    sharedCapability: "provisioning, configuring, and operating compute and storage on a managed cloud provider",
    limitation: "provider-specific; does not establish equivalent depth on AWS or GCP",
    strength: 0.85
  },
  {
    from: "docker",
    to: "kubernetes",
    sharedCapability: "building and running containerized workloads, image layering, and container-level configuration",
    limitation: "does not establish cluster orchestration, scheduling, service meshes, or operator patterns",
    strength: 0.45
  },
  {
    from: "aws",
    to: "kubernetes",
    sharedCapability: "deploying and operating services on managed cloud compute",
    limitation: "does not establish container orchestration, pod scheduling, or cluster operations specifically",
    strength: 0.3
  },
  {
    from: "people_management",
    to: "team_leadership",
    sharedCapability: "direct responsibility for other people's work, priorities, and development",
    limitation: "does not by itself establish technical direction-setting or architecture ownership",
    strength: 0.75
  },
  {
    from: "team_leadership",
    to: "people_management",
    sharedCapability: "coordinating and directing the work of other engineers",
    limitation: "does not establish formal reporting-line responsibility such as performance reviews, hiring, or compensation decisions",
    strength: 0.55
  },
  {
    from: "mentorship",
    to: "team_leadership",
    sharedCapability: "raising the capability of other team members through direct guidance",
    limitation: "does not establish ownership of team direction, delivery, or staffing",
    strength: 0.4
  },
  {
    from: "postgresql",
    to: "relational_databases",
    sharedCapability: "schema design, SQL querying, indexing, and transactional semantics in a relational engine",
    limitation: "engine-specific tuning and operational behaviour differ from MySQL, Oracle, or SQL Server",
    strength: 0.9
  },
  {
    from: "mysql",
    to: "relational_databases",
    sharedCapability: "schema design, SQL querying, indexing, and transactional semantics in a relational engine",
    limitation: "engine-specific tuning and operational behaviour differ from PostgreSQL, Oracle, or SQL Server",
    strength: 0.9
  },
  {
    from: "ci_cd",
    to: "devops",
    sharedCapability: "automating build, test, and release so changes reach production repeatably",
    limitation: "does not establish infrastructure provisioning, capacity planning, or production on-call ownership",
    strength: 0.6
  },
  {
    from: "monitoring",
    to: "incident_response",
    sharedCapability: "instrumenting services and detecting abnormal production behaviour",
    limitation: "detection is not resolution \u2014 does not establish incident command, mitigation, or postmortem ownership",
    strength: 0.45
  },
  {
    from: "on_call",
    to: "incident_response",
    sharedCapability: "personal responsibility for responding to production failures within a defined rotation",
    limitation: "does not establish the scale or severity of incidents handled, or formal postmortem practice",
    strength: 0.8
  },
  {
    from: "customer_support",
    to: "incident_response",
    sharedCapability: "diagnosing live user-affecting failures under time pressure and communicating status",
    limitation: "does not establish direct system remediation, rollback authority, or infrastructure-level recovery",
    strength: 0.35
  },
  {
    from: "microservices",
    to: "distributed_systems",
    sharedCapability: "designing services with independent lifecycles that coordinate over a network, including failure isolation",
    limitation: "does not establish consensus, replication, or partition-tolerance design",
    strength: 0.65
  },
  {
    from: "high_availability",
    to: "distributed_systems",
    sharedCapability: "designing for redundancy and graceful degradation under component failure",
    limitation: "does not establish data-consistency or coordination-protocol design",
    strength: 0.6
  },
  {
    from: "rag",
    to: "llms",
    sharedCapability: "building production systems around large language models, including retrieval, prompting, and evaluation",
    limitation: "does not establish model training, fine-tuning, or serving-infrastructure work",
    strength: 0.75
  },
  {
    from: "ml",
    to: "deep_learning",
    sharedCapability: "the modelling workflow \u2014 data preparation, training, evaluation, and error analysis",
    limitation: "does not establish neural-architecture design or GPU-scale training",
    strength: 0.5
  },
  {
    from: "etl",
    to: "data_warehouse",
    sharedCapability: "moving, reshaping, and loading data between systems on a schedule with correctness guarantees",
    limitation: "does not establish dimensional modelling, warehouse cost management, or query-performance tuning",
    strength: 0.6
  },
  {
    from: "bi",
    to: "data_analysis",
    sharedCapability: "turning raw data into decision-ready views for non-technical stakeholders",
    limitation: "does not establish statistical inference, experiment design, or causal analysis",
    strength: 0.6
  },
  {
    from: "sales",
    to: "sales_pipeline",
    sharedCapability: "owning revenue outcomes and moving opportunities through defined stages",
    limitation: "does not establish outbound prospecting volume or top-of-funnel generation specifically",
    strength: 0.5
  },
  {
    from: "recruiting",
    to: "stakeholder_management",
    sharedCapability: "aligning multiple decision-makers with competing priorities toward a shared outcome",
    limitation: "does not establish executive-level or commercial stakeholder ownership",
    strength: 0.4
  },
  {
    from: "product_management",
    to: "stakeholder_management",
    sharedCapability: "negotiating scope and priority across engineering, design, and commercial stakeholders",
    limitation: "does not establish the seniority of the stakeholders involved",
    strength: 0.65
  },
  {
    from: "user_research",
    to: "product_management",
    sharedCapability: "grounding product decisions in observed user behaviour rather than assumption",
    limitation: "does not establish roadmap ownership, prioritisation authority, or commercial accountability",
    strength: 0.4
  },
  {
    from: "agile",
    to: "process_improvement",
    sharedCapability: "running and adapting a defined delivery process with feedback loops",
    limitation: "does not establish formal process-improvement methodology or measured efficiency outcomes",
    strength: 0.35
  },
  {
    from: "rest_api",
    to: "graphql",
    sharedCapability: "designing and versioning network API contracts consumed by other teams",
    limitation: "does not establish schema-federation, resolver performance, or query-cost management specific to GraphQL",
    strength: 0.4
  },
  {
    from: "typescript",
    to: "javascript",
    sharedCapability: "the same runtime, standard library, and asynchronous execution model",
    limitation: "none material \u2014 TypeScript is a superset of JavaScript",
    strength: 0.95
  },
  {
    from: "react",
    to: "nextjs",
    sharedCapability: "the React component model, hooks, and rendering lifecycle that Next.js is built on",
    limitation: "does not establish server-side rendering, routing conventions, or build-pipeline specifics of Next.js",
    strength: 0.6
  }
];
var EDGE_INDEX = (() => {
  const byTarget = /* @__PURE__ */ new Map();
  for (const e of TRANSFER_EDGES) {
    const list = byTarget.get(e.to) ?? [];
    list.push(e);
    byTarget.set(e.to, list);
  }
  return byTarget;
})();

// premium/electron/knowledge/roleInsight/RequirementExtractor.ts
var EXTRACTION_TIMEOUT_MS = 6e4;
var MAX_JD_CHARS = 24e3;
var BOILERPLATE_PATTERNS = [
  /\bequal opportunity\b/i,
  /\bwithout regard to\b/i,
  /\bregardless of race\b/i,
  /\baffirmative action\b/i,
  /\breasonable accommodation\b/i,
  /\bE-Verify\b/i,
  /\bbackground check\b/i,
  /\bdrug (screen|test)\b/i,
  /\bwe (offer|provide)\b.*\b(insurance|401k|pto|vacation|benefits|equity|stipend)\b/i,
  /\b(health|dental|vision|life) insurance\b/i,
  /\b401\s?\(?k\)?\b/i,
  /\bunlimited (pto|vacation)\b/i,
  /\bparental leave\b/i,
  /\bcompetitive (salary|compensation|pay)\b/i,
  /\bstock options?\b/i,
  /\bour (mission|values|culture) is\b/i,
  /\bwe (believe|value|celebrate|embrace)\b/i,
  /\babout (us|the company|our team)\b/i,
  /\bjoin (us|our team)\b/i,
  /\bwhy (work|join)\b/i,
  /\bapply (now|today)\b/i,
  /\bsubmit your (application|resume)\b/i,
  /\bfollow us on\b/i,
  /\b(privacy policy|cookie|terms of service)\b/i,
  // Scraped-page navigation debris
  /^(home|careers?|jobs?|search|menu|sign in|log ?in|back to)$/i,
  /^\s*(share|save|print|email)\s+(this\s+)?job\s*$/i
];
function isBoilerplate(line) {
  const t = line.trim();
  if (t.length < 8) return true;
  if (t.length > 400) return true;
  return BOILERPLATE_PATTERNS.some((re) => re.test(t));
}
function locateQuote(source, quote) {
  if (!source || !quote) return null;
  const q = quote.trim();
  if (q.length < 6) return null;
  const exact = source.indexOf(q);
  if (exact >= 0) return { start: exact, end: exact + q.length };
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  try {
    const m = new RegExp(escaped, "i").exec(source);
    if (m && m.index >= 0) return { start: m.index, end: m.index + m[0].length };
  } catch {
  }
  const tokens = q.split(/\s+/).filter((t) => t.replace(/\W/g, "").length > 3);
  if (tokens.length >= 2) {
    const lower = source.toLowerCase();
    const first = tokens[0].replace(/[^\w]/g, "").toLowerCase();
    const last = tokens[tokens.length - 1].replace(/[^\w]/g, "").toLowerCase();
    const middle = tokens.slice(1, -1).map((t) => t.replace(/[^\w]/g, "").toLowerCase()).filter(Boolean);
    const maxSpan = q.length * 1.6 + 40;
    let best = null;
    for (let startIdx = lower.indexOf(first); startIdx >= 0; startIdx = lower.indexOf(first, startIdx + 1)) {
      const endIdx = lower.indexOf(last, startIdx + first.length);
      if (endIdx <= startIdx) continue;
      const end = endIdx + last.length;
      if (end - startIdx > maxSpan) continue;
      const window = lower.slice(startIdx, end);
      const hits = middle.filter((t) => window.includes(t)).length;
      if (middle.length > 0 && hits < Math.ceil(middle.length / 2)) continue;
      const sizeDelta = Math.abs(end - startIdx - q.length);
      if (!best || hits > best.hits || hits === best.hits && sizeDelta < best.sizeDelta) {
        best = { start: startIdx, end, hits, sizeDelta };
      }
    }
    if (best) return { start: best.start, end: best.end };
  }
  return null;
}
function sectionAt(source, offset) {
  if (offset < 0 || offset > source.length) return void 0;
  const before = source.slice(0, offset);
  const lines = before.split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (!line || line.length > 80) continue;
    const isHeading = /^#{1,6}\s+/.test(line) || // markdown
    /^[A-Z][A-Za-z0-9 &/'’-]{2,60}:?$/.test(line) && !/[.!?]$/.test(line);
    if (isHeading) {
      return line.replace(/^#{1,6}\s+/, "").replace(/:$/, "").trim();
    }
  }
  return void 0;
}
var MANDATORY_MARKERS = /\b(must have|must be|required|requirement|minimum qualification|basic qualification|you (will )?need|non-?negotiable|mandatory|essential)\b/i;
var PREFERRED_MARKERS = /\b(nice to have|preferred|bonus|plus|a plus|desirable|ideal(ly)?|would be great|not required|advantageous)\b/i;
var PREFERRED_SECTIONS = /(nice[- ]to[- ]have|preferred|bonus|desirable|good to have|pluses)/i;
var MANDATORY_SECTIONS = /(minimum|basic|required|requirements|must[- ]have|qualifications|what you.ll need|who you are)/i;
function inferMandatory(text, section) {
  if (PREFERRED_MARKERS.test(text)) return false;
  if (MANDATORY_MARKERS.test(text)) return true;
  if (section && PREFERRED_SECTIONS.test(section)) return false;
  if (section && MANDATORY_SECTIONS.test(section)) return true;
  return false;
}
function inferPreferred(text, section) {
  if (PREFERRED_MARKERS.test(text)) return true;
  if (section && PREFERRED_SECTIONS.test(section)) return true;
  return false;
}
var CATEGORY_HINTS = [
  { re: /\b(work authorization|authorized to work|visa|sponsorship|right to work|work permit|citizen(ship)?|green card|eligib(le|ility) to work)\b/i, category: "authorization" },
  { re: /\b(security clearance|clearance|ts\/sci|secret clearance|public trust)\b/i, category: "clearance" },
  { re: /\b(on-?site|onsite|hybrid|remote|relocat\w+|based in|located in|commut\w+|office \d+ days)\b/i, category: "location" },
  { re: /\b(travel|shift|weekend|overnight|on-?call rotation|schedule|hours per week|overtime)\b/i, category: "logistics" },
  { re: /\b(bachelor|master|phd|degree|b\.?s\.?|m\.?s\.?|mba|diploma|university|graduat\w+)\b/i, category: "education" },
  { re: /\b(certif\w+|licen[cs]\w+|accredit\w+|cpa|pmp|cissp|aws certified|scrum master cert)\b/i, category: "certification" },
  { re: /\b(manage|lead|mentor|coach|direct reports?|hiring|people leader|team of)\b/i, category: "leadership" },
  { re: /\b(communicat\w+|present\w+|stakeholder|writing|written|verbal|collaborat\w+|interpersonal)\b/i, category: "communication" },
  { re: /\b(\d+\+?\s*(years|yrs)|seniority|senior|staff|principal|track record)\b/i, category: "experience" },
  { re: /\b(industry|domain|sector|fintech|healthcare|e-?commerce|regulat\w+|compliance|hipaa|gdpr|sox)\b/i, category: "domain" },
  { re: /\b(language|fluent|proficient in (english|spanish|french|german|mandarin|japanese))\b/i, category: "communication" }
];
function inferCategory(text, section) {
  for (const { re, category } of CATEGORY_HINTS) {
    if (re.test(text)) return category;
  }
  if (section && /(responsibilit|what you.ll do|the role|day to day|about the job)/i.test(section)) {
    return "core_responsibility";
  }
  if (/^(design|build|develop|own|drive|deliver|implement|maintain|architect|create|manage|partner|collaborate|scale|operate)\b/i.test(text.trim())) {
    return "core_responsibility";
  }
  if (extractCanonicalTerms(text).length > 0) return "technical_skill";
  return "functional_skill";
}
function inferPriority(args) {
  const { text, mandatory, preferred, category, passageCount, responsibilityLinks } = args;
  if (preferred) return "preferred";
  if (category === "preferred") return "preferred";
  if (HARD_GATE_CATEGORIES.has(category)) {
    return mandatory ? "critical" : "important";
  }
  let score = 0;
  if (mandatory) score += 3;
  if (category === "core_responsibility") score += 2;
  if (responsibilityLinks >= 2) score += 2;
  else if (responsibilityLinks === 1) score += 1;
  if (passageCount >= 3) score += 2;
  else if (passageCount === 2) score += 1;
  if (/\b(deep|extensive|expert|strong|proven|significant|substantial)\b/i.test(text)) score += 1;
  if (/\b(exposure|awareness|some|basic|familiar)\b/i.test(text)) score -= 1;
  if (score >= 5) return "critical";
  if (score >= 2) return "important";
  return "supporting";
}
function truncateAtBoundary(text, max) {
  if (text.length <= max) return { text, truncated: false };
  const head = text.slice(0, max);
  const lastBreak = Math.max(head.lastIndexOf("\n\n"), head.lastIndexOf("\n"));
  return { text: lastBreak > max * 0.6 ? head.slice(0, lastBreak) : head, truncated: true };
}
function buildPrompt(jdText) {
  return `You are analysing a job description to produce a structured requirement list for a candidate who has ALREADY been invited to interview.

Return a JSON array. Each element describes ONE requirement the employer states or clearly implies about the candidate.

CRITICAL RULES:
1. "quote" MUST be copied CHARACTER-FOR-CHARACTER from the job description below. Do not fix typos, do not normalise whitespace, do not merge lines, do not paraphrase. If you cannot copy it exactly, omit the requirement.
2. Do NOT emit employer branding, benefits, perks, compensation, equal-opportunity or legal boilerplate, company values, application instructions, or page navigation text. Those are not candidate requirements.
3. Do NOT invent requirements that are not in the text.
4. Consolidate genuine duplicates into ONE element and list every supporting quote in "additional_quotes".
5. Separate what the employer REQUIRES from what it PREFERS. Use the document's own language ("must have", "minimum qualifications" vs "nice to have", "bonus").

Fields per element:
- "quote": exact source text (see rule 1)
- "additional_quotes": array of other exact quotes supporting the same requirement (may be empty)
- "normalized": one plain sentence stating what the candidate must be able to do or have
- "category": one of ${REQUIREMENT_CATEGORIES.join(" | ")}
- "mandatory": true if stated as required/minimum, false if preferred/optional
- "hard_gate": true ONLY for eligibility conditions \u2014 work authorization, security clearance, physical location or relocation, required licence, mandatory travel or shift, required language. Skills are NEVER hard gates.
- "central": true if other listed responsibilities depend on this one
- "confidence": 0.0\u20131.0, how certain you are this is a real stated requirement

JOB DESCRIPTION:
"""
${jdText}
"""

Return ONLY the JSON array.`;
}
function coerceCategory(raw, text, section) {
  const s = String(raw ?? "").toLowerCase().trim();
  if (REQUIREMENT_CATEGORIES.includes(s)) return s;
  return inferCategory(text, section);
}
function coerceConfidence(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0.5;
  return Math.min(1, Math.max(0, n));
}
async function extractRequirements(jdRawText, generateContentFn) {
  const { text: promptText, truncated } = truncateAtBoundary(jdRawText, MAX_JD_CHARS);
  if (generateContentFn) {
    try {
      const raw = await callWithTimeout(
        () => generateContentFn([{ text: buildPrompt(promptText) }]),
        EXTRACTION_TIMEOUT_MS
      );
      const parsed = extractJSONArray(raw);
      const built = buildFromLlm(parsed, jdRawText);
      if (built.requirements.length > 0) {
        return { ...built, mode: "llm", truncated };
      }
      console.warn("[RoleInsight/Extractor] LLM returned no usable requirements; falling back to heuristic.");
    } catch (e) {
      console.warn("[RoleInsight/Extractor] LLM extraction failed, falling back to heuristic:", e?.message);
    }
  }
  return { ...heuristicExtract(jdRawText), mode: "heuristic", truncated };
}
function buildFromLlm(items, source) {
  const out = [];
  let unanchored = 0;
  let ordinal = 0;
  for (const item of Array.isArray(items) ? items : []) {
    const quote = String(item?.quote ?? "").trim();
    if (!quote || isBoilerplate(quote)) continue;
    const span = locateQuote(source, quote);
    if (!span) unanchored++;
    const section = span ? sectionAt(source, span.start) : void 0;
    const additional = Array.isArray(item?.additional_quotes) ? item.additional_quotes.map((q) => String(q ?? "").trim()).filter((q) => q.length > 0 && !isBoilerplate(q)) : [];
    const normalized = String(item?.normalized ?? "").trim() || quote;
    const category = coerceCategory(item?.category, quote, section);
    const preferred = inferPreferred(quote, section);
    const mandatory = preferred ? false : item?.mandatory === true || inferMandatory(quote, section);
    const hardGate = HARD_GATE_CATEGORIES.has(category);
    out.push({
      originalText: quote,
      normalizedText: normalized,
      canonicalTerms: extractCanonicalTerms(`${quote} ${normalized}`),
      sourceSection: section,
      sourceCharStart: span ? span.start : null,
      sourceCharEnd: span ? span.end : null,
      category,
      // Priority is finalized in RequirementNormalizer once consolidation
      // and responsibility linkage are known; this is the provisional pass.
      priority: inferPriority({
        text: quote,
        section,
        mandatory,
        preferred,
        category,
        passageCount: 1 + additional.length,
        responsibilityLinks: item?.central === true ? 2 : 0
      }),
      hardGate,
      explicit: true,
      mandatory,
      extractionConfidence: coerceConfidence(item?.confidence),
      supportingPassages: additional,
      excluded: false,
      ordinal: ordinal++
    });
  }
  return { requirements: out, unanchoredCount: unanchored };
}
function heuristicExtract(source) {
  const out = [];
  const lines = source.split("\n");
  let offset = 0;
  let ordinal = 0;
  let currentSection;
  const seen = /* @__PURE__ */ new Set();
  for (const rawLine of lines) {
    const lineStart = offset;
    offset += rawLine.length + 1;
    const line = rawLine.trim();
    if (!line) continue;
    const headingMatch = /^#{1,6}\s+(.*)$/.exec(line) ?? null;
    if (headingMatch) {
      currentSection = headingMatch[1].trim();
      continue;
    }
    if (line.length <= 80 && /^[A-Z][A-Za-z0-9 &/'’-]{2,60}:?$/.test(line) && !/[.!?]$/.test(line)) {
      currentSection = line.replace(/:$/, "").trim();
      continue;
    }
    const bullet = /^\s*([-*•·‣▪●]|\d+[.)])\s+(.*)$/.exec(rawLine);
    const body = bullet ? bullet[2].trim() : line;
    const isRequirementShaped = bullet || MANDATORY_MARKERS.test(body) || currentSection !== void 0 && (MANDATORY_SECTIONS.test(currentSection) || PREFERRED_SECTIONS.test(currentSection));
    if (!isRequirementShaped) continue;
    if (isBoilerplate(body)) continue;
    const key = body.toLowerCase().replace(/\W+/g, " ").trim();
    if (seen.has(key)) continue;
    seen.add(key);
    const bodyOffsetInLine = rawLine.indexOf(body);
    const start = bodyOffsetInLine >= 0 ? lineStart + bodyOffsetInLine : lineStart;
    const category = inferCategory(body, currentSection);
    const preferred = inferPreferred(body, currentSection);
    const mandatory = !preferred && inferMandatory(body, currentSection);
    out.push({
      originalText: body,
      normalizedText: body,
      canonicalTerms: extractCanonicalTerms(body),
      sourceSection: currentSection,
      sourceCharStart: start,
      sourceCharEnd: start + body.length,
      category,
      priority: inferPriority({
        text: body,
        section: currentSection,
        mandatory,
        preferred,
        category,
        passageCount: 1,
        responsibilityLinks: 0
      }),
      hardGate: HARD_GATE_CATEGORIES.has(category),
      // Heuristic extraction cannot distinguish a stated requirement from
      // an inferred one, so nothing it produces claims to be explicit.
      explicit: false,
      mandatory,
      // Lower ceiling than the LLM path: this is pattern matching, and the
      // confidence number feeds evidence-confidence downstream.
      extractionConfidence: bullet ? 0.6 : 0.45,
      supportingPassages: [],
      excluded: false,
      ordinal: ordinal++
    });
  }
  return { requirements: out, unanchoredCount: 0 };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  extractRequirements,
  heuristicExtract,
  inferCategory,
  inferMandatory,
  inferPreferred,
  inferPriority,
  isBoilerplate,
  locateQuote,
  sectionAt
});
//# sourceMappingURL=RequirementExtractor.js.map
