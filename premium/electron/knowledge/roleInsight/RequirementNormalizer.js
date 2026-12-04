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

// premium/electron/knowledge/roleInsight/RequirementNormalizer.ts
var RequirementNormalizer_exports = {};
__export(RequirementNormalizer_exports, {
  CATEGORY_GROUPS: () => CATEGORY_GROUPS,
  CATEGORY_LABELS: () => CATEGORY_LABELS,
  isDuplicate: () => isDuplicate,
  normalizeRequirements: () => normalizeRequirements
});
module.exports = __toCommonJS(RequirementNormalizer_exports);

// premium/electron/knowledge/roleInsight/types.ts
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
function normalizeTerm(raw) {
  return String(raw ?? "").toLowerCase().replace(/[‘’“”]/g, "'").replace(/[^a-z0-9+#.\/\s-]/g, " ").replace(/\s+/g, " ").trim();
}
function canonicalize(raw) {
  const n = normalizeTerm(raw);
  if (!n) return "";
  if (ALIASES[n]) return ALIASES[n];
  const singular = n.replace(/s$/, "");
  if (ALIASES[singular]) return ALIASES[singular];
  return n.replace(/[\s\/-]+/g, "_");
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

// premium/electron/knowledge/roleInsight/RequirementNormalizer.ts
function termOverlap(a, b) {
  if (a.length === 0 || b.length === 0) return 0;
  const sa = new Set(a.map(canonicalize));
  const sb = new Set(b.map(canonicalize));
  let inter = 0;
  for (const t of sa) if (sb.has(t)) inter++;
  const union = sa.size + sb.size - inter;
  return union === 0 ? 0 : inter / union;
}
function textSimilarity(a, b) {
  const wa = new Set(a.toLowerCase().split(/\W+/).filter((w) => w.length > 3));
  const wb = new Set(b.toLowerCase().split(/\W+/).filter((w) => w.length > 3));
  if (wa.size === 0 || wb.size === 0) return 0;
  let inter = 0;
  for (const w of wa) if (wb.has(w)) inter++;
  return inter / Math.min(wa.size, wb.size);
}
function isDuplicate(a, b) {
  if (a.category !== b.category) return false;
  if (a.hardGate || b.hardGate) {
    return a.originalText.trim().toLowerCase() === b.originalText.trim().toLowerCase();
  }
  const aPreferred = a.priority === "preferred" || a.category === "preferred";
  const bPreferred = b.priority === "preferred" || b.category === "preferred";
  if (aPreferred !== bPreferred) return false;
  const overlap = termOverlap(a.canonicalTerms, b.canonicalTerms);
  const textual = textSimilarity(a.normalizedText, b.normalizedText);
  return textual >= 0.8 || overlap >= 0.34 && textual >= 0.45;
}
function countResponsibilityLinks(target, all) {
  if (target.category === "core_responsibility") return 0;
  const terms = new Set(target.canonicalTerms.map(canonicalize).filter(Boolean));
  if (terms.size === 0) return 0;
  let links = 0;
  for (const r of all) {
    if (r === target || r.category !== "core_responsibility") continue;
    const rTerms = new Set(r.canonicalTerms.map(canonicalize));
    for (const t of terms) {
      if (rTerms.has(t)) {
        links++;
        break;
      }
    }
  }
  return links;
}
function normalizeRequirements(drafts) {
  const merged = [];
  let consolidated = 0;
  for (const draft of drafts) {
    const target = merged.find((m) => isDuplicate(m, draft));
    if (!target) {
      merged.push({ ...draft, supportingPassages: [...draft.supportingPassages] });
      continue;
    }
    consolidated++;
    const allQuotes = new Set([
      target.originalText,
      ...target.supportingPassages,
      draft.originalText,
      ...draft.supportingPassages
    ].filter(Boolean));
    const draftIsCanonical = draft.sourceCharStart !== null && target.sourceCharStart === null || draft.explicit && !target.explicit || draft.explicit === target.explicit && draft.sourceCharStart !== null === (target.sourceCharStart !== null) && draft.originalText.length > target.originalText.length * 1.3;
    const ordinal = Math.min(target.ordinal, draft.ordinal);
    const mandatory = target.mandatory || draft.mandatory;
    const explicit = target.explicit || draft.explicit;
    const confidence = Math.max(target.extractionConfidence, draft.extractionConfidence);
    const canonicalTerms = Array.from(/* @__PURE__ */ new Set([...target.canonicalTerms, ...draft.canonicalTerms]));
    if (draftIsCanonical) Object.assign(target, draft);
    allQuotes.delete(target.originalText);
    target.supportingPassages = Array.from(allQuotes);
    target.ordinal = ordinal;
    target.mandatory = mandatory;
    target.explicit = explicit;
    target.extractionConfidence = confidence;
    target.canonicalTerms = canonicalTerms;
  }
  const finalized = merged.map((r) => {
    const preferred = r.priority === "preferred";
    const priority = preferred ? "preferred" : inferPriority({
      text: `${r.originalText} ${r.supportingPassages.join(" ")}`,
      section: r.sourceSection,
      mandatory: r.mandatory,
      preferred: false,
      category: r.category,
      passageCount: 1 + r.supportingPassages.length,
      responsibilityLinks: countResponsibilityLinks(r, merged)
    });
    return { ...r, priority, hardGate: HARD_GATE_CATEGORIES.has(r.category) };
  });
  finalized.sort((a, b) => {
    const ax = a.sourceCharStart ?? Number.MAX_SAFE_INTEGER;
    const bx = b.sourceCharStart ?? Number.MAX_SAFE_INTEGER;
    if (ax !== bx) return ax - bx;
    return a.ordinal - b.ordinal;
  });
  finalized.forEach((r, i) => {
    r.ordinal = i;
  });
  return { requirements: finalized, consolidatedCount: consolidated };
}
var CATEGORY_LABELS = {
  core_responsibility: "Core responsibilities",
  technical_skill: "Technical skills",
  functional_skill: "Functional skills",
  experience: "Experience and seniority",
  domain: "Domain knowledge",
  leadership: "Leadership",
  communication: "Communication",
  education: "Education",
  certification: "Certifications",
  location: "Location",
  authorization: "Work authorization",
  clearance: "Clearance",
  logistics: "Logistics",
  preferred: "Preferred qualifications"
};
var CATEGORY_GROUPS = [
  { label: "Core responsibilities", categories: ["core_responsibility"] },
  { label: "Technical skills", categories: ["technical_skill"] },
  { label: "Experience and seniority", categories: ["experience", "functional_skill"] },
  { label: "Domain knowledge", categories: ["domain"] },
  { label: "Leadership and communication", categories: ["leadership", "communication"] },
  { label: "Education and certifications", categories: ["education", "certification"] },
  { label: "Logistics and hard requirements", categories: ["location", "authorization", "clearance", "logistics"] }
];
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  CATEGORY_GROUPS,
  CATEGORY_LABELS,
  isDuplicate,
  normalizeRequirements
});
//# sourceMappingURL=RequirementNormalizer.js.map
