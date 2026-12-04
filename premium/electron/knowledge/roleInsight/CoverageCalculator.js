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

// premium/electron/knowledge/roleInsight/CoverageCalculator.ts
var CoverageCalculator_exports = {};
__export(CoverageCalculator_exports, {
  buildSummary: () => buildSummary,
  calculateCoverage: () => calculateCoverage,
  deriveAlignment: () => deriveAlignment,
  deriveEvidenceConfidence: () => deriveEvidenceConfidence
});
module.exports = __toCommonJS(CoverageCalculator_exports);

// premium/electron/knowledge/roleInsight/types.ts
var MATCH_STATUSES = [
  "proven",
  "transferable",
  "needs_evidence",
  "confirmed_gap",
  "requirement_not_met",
  "preferred"
];
var GAP_SEVERITIES = ["critical", "important", "minor", "preferred"];
var PRIORITY_WEIGHTS = {
  critical: 4,
  important: 2,
  supporting: 1,
  preferred: 0
};
var STATUS_CONTRIBUTION = {
  proven: 1,
  transferable: 0.5,
  confirmed_gap: 0,
  requirement_not_met: 0
};

// premium/electron/knowledge/roleInsight/skillOntology.ts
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

// premium/electron/knowledge/roleInsight/RequirementNormalizer.ts
var CATEGORY_GROUPS = [
  { label: "Core responsibilities", categories: ["core_responsibility"] },
  { label: "Technical skills", categories: ["technical_skill"] },
  { label: "Experience and seniority", categories: ["experience", "functional_skill"] },
  { label: "Domain knowledge", categories: ["domain"] },
  { label: "Leadership and communication", categories: ["leadership", "communication"] },
  { label: "Education and certifications", categories: ["education", "certification"] },
  { label: "Logistics and hard requirements", categories: ["location", "authorization", "clearance", "logistics"] }
];

// premium/electron/knowledge/roleInsight/CoverageCalculator.ts
function calculateCoverage(input) {
  const { requirements, assessments } = input;
  const byId = new Map(assessments.map((a) => [a.requirementId, a]));
  const active = requirements.filter((r) => !r.excluded);
  const explanation = [];
  const buckets = /* @__PURE__ */ new Map();
  for (const s of MATCH_STATUSES) buckets.set(s, { status: s, count: 0, weight: 0 });
  let countedWeight = 0;
  let earnedWeight = 0;
  let unresolvedWeight = 0;
  let unresolvedCount = 0;
  let preferredTotal = 0;
  let criticalTotal = 0, criticalProven = 0, criticalUnresolved = 0, criticalBlocked = 0;
  for (const req of active) {
    const a = byId.get(req.id);
    if (!a) continue;
    const weight = PRIORITY_WEIGHTS[req.priority];
    const bucket = buckets.get(a.status);
    bucket.count += 1;
    bucket.weight += weight;
    if (req.priority === "preferred" || a.status === "preferred") {
      preferredTotal += 1;
      continue;
    }
    if (req.hardGate) continue;
    if (req.priority === "critical") criticalTotal += 1;
    if (a.status === "needs_evidence") {
      unresolvedWeight += weight;
      unresolvedCount += 1;
      if (req.priority === "critical") criticalUnresolved += 1;
      continue;
    }
    const contribution = STATUS_CONTRIBUTION[a.status];
    if (contribution === void 0) continue;
    countedWeight += weight;
    earnedWeight += weight * contribution;
    if (req.priority === "critical") {
      if (a.status === "proven") criticalProven += 1;
      if (a.status === "confirmed_gap" || a.status === "requirement_not_met") criticalBlocked += 1;
    }
  }
  const weightedCoverage = countedWeight > 0 ? earnedWeight / countedWeight : null;
  const totalConsidered = countedWeight + unresolvedWeight;
  const unresolvedShare = totalConsidered > 0 ? unresolvedWeight / totalConsidered : 0;
  explanation.push(
    `Requirements are weighted by priority: critical \xD7${PRIORITY_WEIGHTS.critical}, important \xD7${PRIORITY_WEIGHTS.important}, supporting \xD7${PRIORITY_WEIGHTS.supporting}.`,
    `Proven contributes its full weight; transferable contributes half.`,
    `Requirements with no evidence found are excluded from this figure entirely \u2014 they measure what Natively could not find, not what you lack. ${unresolvedCount} requirement${unresolvedCount === 1 ? "" : "s"} (${Math.round(unresolvedShare * 100)}% of weight) ${unresolvedCount === 1 ? "is" : "are"} unresolved.`,
    `Preferred qualifications (${preferredTotal}) are shown separately and never counted here.`,
    `Mandatory eligibility conditions are checked separately and are never averaged into this figure.`
  );
  if (countedWeight === 0) {
    explanation.push("No requirement could be resolved from the available evidence, so no coverage figure is shown.");
  }
  const categories = [];
  for (const group of CATEGORY_GROUPS) {
    const inGroup = active.filter((r) => group.categories.includes(r.category));
    if (inGroup.length === 0) continue;
    let proven = 0, transferable = 0, needsEvidence = 0, confirmedGap = 0, notMet = 0, preferred = 0;
    let gCounted = 0, gEarned = 0;
    for (const req of inGroup) {
      const a = byId.get(req.id);
      if (!a) continue;
      const w = PRIORITY_WEIGHTS[req.priority] || 1;
      switch (a.status) {
        case "proven":
          proven++;
          gCounted += w;
          gEarned += w;
          break;
        case "transferable":
          transferable++;
          gCounted += w;
          gEarned += w * 0.5;
          break;
        case "needs_evidence":
          needsEvidence++;
          break;
        case "confirmed_gap":
          confirmedGap++;
          gCounted += w;
          break;
        case "requirement_not_met":
          notMet++;
          gCounted += w;
          break;
        case "preferred":
          preferred++;
          break;
      }
    }
    categories.push({
      category: group.categories[0],
      label: group.label,
      total: inGroup.length,
      proven,
      transferable,
      needsEvidence,
      confirmedGap,
      requirementNotMet: notMet,
      preferred,
      coverage: gCounted > 0 ? gEarned / gCounted : null
    });
  }
  const severityCounts = Object.fromEntries(GAP_SEVERITIES.map((s) => [s, 0]));
  for (const a of assessments) {
    const isGap = a.status === "needs_evidence" || a.status === "confirmed_gap" || a.status === "requirement_not_met";
    if (isGap && a.severity) severityCounts[a.severity] += 1;
  }
  return {
    weightedCoverage,
    countedWeight,
    unresolvedWeight,
    unresolvedCount,
    unresolvedShare,
    buckets: Array.from(buckets.values()),
    categories,
    severityCounts,
    criticalTotal,
    criticalProven,
    criticalUnresolved,
    criticalBlocked,
    preferredTotal,
    explanation
  };
}
function deriveAlignment(coverage) {
  if (coverage.weightedCoverage === null) return "insufficient_information";
  if (coverage.unresolvedShare > 0.5) return "insufficient_information";
  if (coverage.criticalBlocked > 0) {
    return coverage.criticalBlocked >= 2 ? "limited" : "mixed";
  }
  const c = coverage.weightedCoverage;
  let band = c >= 0.8 ? "strong" : c >= 0.6 ? "good" : c >= 0.35 ? "mixed" : "limited";
  if (coverage.unresolvedShare > 0.3) {
    if (band === "strong") band = "good";
    else if (band === "good") band = "mixed";
  }
  if (band === "strong" && coverage.criticalUnresolved > 0) band = "good";
  return band;
}
function deriveEvidenceConfidence(coverage, input) {
  const reasons = [];
  let score = 1;
  if (input.resumeHeuristic) {
    score -= 0.25;
    reasons.push("Your r\xE9sum\xE9 was parsed with the fallback text extractor, so some structure may be missing.");
  }
  if (input.extractionMode === "heuristic") {
    score -= 0.2;
    reasons.push("Requirements were extracted from the job description without the analysis model, so wording nuance may be lost.");
  }
  if (input.jdTruncated) {
    score -= 0.1;
    reasons.push("The job description was long and only the first portion was analysed.");
  }
  if (input.profileNodeCount === 0) {
    score -= 0.25;
    reasons.push("No searchable profile content is indexed, so only structured r\xE9sum\xE9 fields could be matched.");
  } else if (input.profileNodeCount < 8) {
    score -= 0.1;
    reasons.push("Your indexed profile is small, which limits how much supporting evidence can be found.");
  }
  if (input.failedStages.length > 0) {
    score -= 0.2;
    reasons.push(`Part of the analysis did not complete: ${input.failedStages.join(", ")}.`);
  }
  if (coverage.unresolvedShare > 0.5) {
    score -= 0.3;
    reasons.push(`Over half the weighted requirements (${coverage.unresolvedCount}) have no supporting evidence recorded.`);
  } else if (coverage.unresolvedShare > 0.25) {
    score -= 0.15;
    reasons.push(`${coverage.unresolvedCount} requirements have no supporting evidence recorded.`);
  }
  if (coverage.criticalUnresolved > 0) {
    score -= 0.1;
    reasons.push(`${coverage.criticalUnresolved} critical requirement${coverage.criticalUnresolved === 1 ? "" : "s"} could not be resolved from your profile.`);
  }
  if (reasons.length === 0) {
    reasons.push("Your r\xE9sum\xE9 parsed cleanly, the job description was fully analysed, and most requirements resolved against recorded evidence.");
  }
  const confidence = coverage.weightedCoverage === null ? "insufficient" : score >= 0.8 ? "high" : score >= 0.55 ? "moderate" : score >= 0.3 ? "low" : "insufficient";
  return { confidence, reasons };
}
function buildSummary(alignment, coverage, hardGateStatus, jdTitle) {
  const parts = [];
  const role = jdTitle ? `the ${jdTitle} role` : "this role";
  switch (alignment) {
    case "strong":
      parts.push(`Your recorded experience directly supports most of what ${role} asks for.`);
      break;
    case "good":
      parts.push(`Your recorded experience supports the majority of what ${role} asks for, with some areas resting on related rather than direct work.`);
      break;
    case "mixed":
      parts.push(`Your recorded experience supports part of ${role}, with several requirements met through related work rather than direct experience.`);
      break;
    case "limited":
      parts.push(`Little of your recorded experience directly addresses what ${role} asks for.`);
      break;
    case "insufficient_information":
      parts.push(`There is not enough recorded evidence to describe how your experience relates to ${role}.`);
      break;
  }
  if (coverage.unresolvedCount > 0) {
    parts.push(`${coverage.unresolvedCount} requirement${coverage.unresolvedCount === 1 ? "" : "s"} could not be matched to anything in your profile \u2014 confirming ${coverage.unresolvedCount === 1 ? "it" : "them"} would change this picture.`);
  }
  if (hardGateStatus === "not_met") {
    parts.push("One or more mandatory conditions are not met and need attention before anything else.");
  } else if (hardGateStatus === "needs_confirmation") {
    parts.push("Some mandatory conditions still need your confirmation.");
  }
  return parts.join(" ");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildSummary,
  calculateCoverage,
  deriveAlignment,
  deriveEvidenceConfidence
});
//# sourceMappingURL=CoverageCalculator.js.map
