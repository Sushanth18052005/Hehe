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

// premium/electron/knowledge/roleInsight/HardGateEvaluator.ts
var HardGateEvaluator_exports = {};
__export(HardGateEvaluator_exports, {
  HARD_GATE_STATE_ORDER: () => HARD_GATE_STATE_ORDER,
  evaluateHardGates: () => evaluateHardGates
});
module.exports = __toCommonJS(HardGateEvaluator_exports);

// premium/electron/knowledge/roleInsight/skillOntology.ts
function normalizeTerm(raw) {
  return String(raw ?? "").toLowerCase().replace(/[‘’“”]/g, "'").replace(/[^a-z0-9+#.\/\s-]/g, " ").replace(/\s+/g, " ").trim();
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

// premium/electron/knowledge/roleInsight/HardGateEvaluator.ts
var DEGREE_RANK = [
  { re: /\b(high school|secondary|ged)\b/i, rank: 1, label: "high school" },
  { re: /\b(associate|a\.?a\.?s?\.?)\b/i, rank: 2, label: "associate's" },
  { re: /\b(bachelor|b\.?s\.?c?\.?|b\.?a\.?|b\.?tech|b\.?e\.?|undergraduate)\b/i, rank: 3, label: "bachelor's" },
  { re: /\b(master|m\.?s\.?c?\.?|m\.?a\.?|m\.?tech|mba|postgraduate)\b/i, rank: 4, label: "master's" },
  { re: /\b(ph\.?d|doctora|dphil)\b/i, rank: 5, label: "doctorate" }
];
function degreeRank(text) {
  for (let i = DEGREE_RANK.length - 1; i >= 0; i--) {
    if (DEGREE_RANK[i].re.test(text)) return { rank: DEGREE_RANK[i].rank, label: DEGREE_RANK[i].label };
  }
  return null;
}
var REMOTE_RE = /\b(fully remote|remote[- ]first|100% remote|work from home|wfh|remote)\b/i;
var ONSITE_RE = /\b(on-?site|in[- ]office|in person)\b/i;
var HYBRID_RE = /\bhybrid\b/i;
function labelFor(req) {
  switch (req.category) {
    case "authorization":
      return "Work authorization";
    case "clearance":
      return "Security clearance";
    case "location":
      return "Location";
    case "logistics":
      return "Logistics";
    case "education":
      return "Degree";
    case "certification":
      return "Certification";
    default:
      return "Requirement";
  }
}
function factEvidence(pool, categories) {
  return pool.items.filter((i) => categories.includes(i.category));
}
function evaluateHardGates(requirements, resume, pool, userConfirmations = /* @__PURE__ */ new Map()) {
  const checks = [];
  const gateRequirements = requirements.filter((r) => !r.excluded && (r.hardGate || (r.category === "education" || r.category === "certification") && r.mandatory));
  for (const req of gateRequirements) {
    const confirmed = userConfirmations.get(req.id);
    if (confirmed) {
      checks.push({
        requirementId: req.id,
        label: labelFor(req),
        state: confirmed.held ? "met" : "not_met",
        detail: confirmed.detail || (confirmed.held ? "You confirmed you meet this requirement." : "You confirmed you do not meet this requirement."),
        evidenceIds: []
      });
      continue;
    }
    checks.push(evaluateOne(req, resume, pool));
  }
  let status;
  if (checks.length === 0) status = "not_applicable";
  else if (checks.some((c) => c.state === "not_met")) status = "not_met";
  else if (checks.some((c) => c.state === "needs_confirmation")) status = "needs_confirmation";
  else status = "clear";
  return { checks, status };
}
function evaluateOne(req, resume, pool) {
  const text = `${req.originalText} ${req.normalizedText}`;
  const base = { requirementId: req.id, label: labelFor(req), evidenceIds: [] };
  switch (req.category) {
    case "authorization":
      return {
        ...base,
        state: "needs_confirmation",
        detail: "Natively does not hold your work-authorization status. Confirm it to complete this check."
      };
    case "clearance":
      return {
        ...base,
        state: "needs_confirmation",
        detail: "No clearance is recorded in your profile. Confirm whether you hold one."
      };
    case "location": {
      const candidateLocation = resume?.identity?.location?.trim();
      if (REMOTE_RE.test(text) && !HYBRID_RE.test(text) && !ONSITE_RE.test(text)) {
        return { ...base, state: "met", detail: "The role is remote, so location is not a constraint." };
      }
      if (!candidateLocation) {
        return {
          ...base,
          state: "needs_confirmation",
          detail: "No location is recorded on your r\xE9sum\xE9, so this cannot be checked."
        };
      }
      const evidence = factEvidence(pool, ["logistics"]).filter((e) => e.claim.includes(candidateLocation));
      const reqLoc = normalizeTerm(text);
      const tokens = normalizeTerm(candidateLocation).split(/[\s,]+/).filter((t) => t.length > 3);
      const overlap = tokens.some((t) => reqLoc.includes(t));
      if (overlap) {
        return {
          ...base,
          state: "likely_met",
          detail: `Your r\xE9sum\xE9 lists ${candidateLocation}, which matches the stated location. Confirm you can work from there on the required schedule.`,
          evidenceIds: evidence.map((e) => e.id)
        };
      }
      return {
        ...base,
        state: "needs_confirmation",
        detail: `The role specifies a location that does not obviously match your r\xE9sum\xE9 location (${candidateLocation}). Confirm whether you can meet it.`,
        evidenceIds: evidence.map((e) => e.id)
      };
    }
    case "education": {
      const required = degreeRank(text);
      if (!required) {
        return { ...base, state: "not_specified", detail: "No specific degree level is stated." };
      }
      const held = (resume?.education ?? []).map((e) => degreeRank(`${e.degree} ${e.field}`)).filter((d) => d !== null).sort((a, b) => b.rank - a.rank)[0];
      if (!held) {
        return {
          ...base,
          state: "needs_confirmation",
          detail: `The role requires a ${required.label} degree; no degree is recorded in your profile.`
        };
      }
      const evidence = factEvidence(pool, ["education"]).slice(0, 2).map((e) => e.id);
      if (held.rank >= required.rank) {
        return {
          ...base,
          state: "met",
          detail: `Your ${held.label} degree meets the stated ${required.label} requirement.`,
          evidenceIds: evidence
        };
      }
      return {
        ...base,
        state: "needs_confirmation",
        detail: `The role states a ${required.label} degree; your profile records a ${held.label}. Many employers accept equivalent experience \u2014 confirm how you want this treated.`,
        evidenceIds: evidence
      };
    }
    case "certification": {
      const certs = resume?.certifications ?? [];
      if (certs.length === 0) {
        return {
          ...base,
          state: "needs_confirmation",
          detail: "The role names a required certification; none is recorded in your profile."
        };
      }
      const reqText = normalizeTerm(text);
      const match = certs.find((c) => {
        const tokens = normalizeTerm(c.name).split(/\s+/).filter((t) => t.length > 3);
        return tokens.length > 0 && tokens.every((t) => reqText.includes(t));
      });
      const evidence = factEvidence(pool, ["certification"]).slice(0, 3).map((e) => e.id);
      if (match) {
        return {
          ...base,
          state: "met",
          detail: `Your profile records "${match.name}", which matches the stated requirement.`,
          evidenceIds: evidence
        };
      }
      return {
        ...base,
        state: "needs_confirmation",
        detail: "The named certification does not match any recorded in your profile. Confirm whether you hold it.",
        evidenceIds: evidence
      };
    }
    case "logistics":
    default:
      return {
        ...base,
        state: "needs_confirmation",
        detail: "This is a logistical condition Natively cannot verify from your profile. Confirm whether you can meet it."
      };
  }
}
var HARD_GATE_STATE_ORDER = {
  not_met: 0,
  needs_confirmation: 1,
  likely_met: 2,
  met: 3,
  not_specified: 4
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  HARD_GATE_STATE_ORDER,
  evaluateHardGates
});
//# sourceMappingURL=HardGateEvaluator.js.map
