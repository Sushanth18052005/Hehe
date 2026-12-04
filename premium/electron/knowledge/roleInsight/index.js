try{if(process.env.NATIVELY_UI_EVAL==='1'&&!globalThis.__nativelyDnsPinned){globalThis.__nativelyDnsPinned=1;var __dns=require('dns');var __ol=__dns.lookup.bind(__dns);__dns.lookup=function(h,o,cb){if(typeof o==='function'){cb=o;o={};}if(h==='api.natively.software'){return __dns.resolve4(h,function(e,a){if(e||!a||!a.length)return __ol(h,o,cb);if(o&&o.all)return cb(null,[{address:a[0],family:4}]);return cb(null,a[0],4);});}return __ol(h,o,cb);};console.log('[eval] dns.lookup→resolve4 pinned for api.natively.software');}}catch(__e){try{console.warn('[eval] dns pin banner failed:',__e&&__e.message);}catch(_){}}
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// electron/services/SettingsManager.ts
var SettingsManager_exports = {};
__export(SettingsManager_exports, {
  SettingsManager: () => SettingsManager,
  VALID_CONTEXT_DEBUG_LEVELS: () => VALID_CONTEXT_DEBUG_LEVELS,
  VALID_SCREEN_UNDERSTANDING_MODES: () => VALID_SCREEN_UNDERSTANDING_MODES,
  fnv1aBucket: () => fnv1aBucket
});
function fnv1aBucket(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0;
  }
  return h % 100;
}
var import_electron, import_fs, import_path, VALID_CONTEXT_DEBUG_LEVELS, VALID_SCREEN_UNDERSTANDING_MODES, LEGACY_SCREEN_MODE_MIGRATION, SettingsManager;
var init_SettingsManager = __esm({
  "electron/services/SettingsManager.ts"() {
    "use strict";
    import_electron = require("electron");
    import_fs = __toESM(require("fs"));
    import_path = __toESM(require("path"));
    VALID_CONTEXT_DEBUG_LEVELS = ["off", "standard", "verbose"];
    VALID_SCREEN_UNDERSTANDING_MODES = ["vision_first", "vision_only", "private_vision"];
    LEGACY_SCREEN_MODE_MIGRATION = {
      auto: "vision_first",
      balanced: "vision_first",
      best: "vision_first",
      fast: "vision_first",
      ocr_only: "vision_first",
      private: "private_vision"
    };
    SettingsManager = class _SettingsManager {
      static instance;
      settings = {};
      settingsPath;
      /** settings.json did not exist when this launch loaded it. */
      freshInstall = false;
      constructor() {
        if (!import_electron.app.isReady()) {
          throw new Error("[SettingsManager] Cannot initialize before app.whenReady()");
        }
        this.settingsPath = import_path.default.join(import_electron.app.getPath("userData"), "settings.json");
        this.loadSettings();
      }
      static getInstance() {
        const g = globalThis;
        if (!g.__nativelySettingsManagerV1__) {
          g.__nativelySettingsManagerV1__ = _SettingsManager.instance ?? new _SettingsManager();
        }
        _SettingsManager.instance = g.__nativelySettingsManagerV1__;
        return g.__nativelySettingsManagerV1__;
      }
      get(key) {
        return this.settings[key];
      }
      /** True when settings.json did not exist at load: a first launch. */
      isFreshInstall() {
        return this.freshInstall;
      }
      /**
       * @returns true when the value was persisted; false when the store is
       * degraded and the write was refused. CR-04: callers that report success to
       * the renderer must check this — several used to report success while disk
       * was unchanged, so the setting silently reverted on restart.
       */
      set(key, value) {
        if (this.settingsUnreadable) {
          console.warn(`[SettingsManager] Refusing to set "${String(key)}": the settings store is degraded this session (see the quarantine warning at startup).`);
          return false;
        }
        const hadPreviousValue = Object.prototype.hasOwnProperty.call(this.settings, key);
        const previousValue = this.settings[key];
        this.settings[key] = value;
        if (this.saveSettings()) return true;
        if (hadPreviousValue) {
          this.settings[key] = previousValue;
        } else {
          delete this.settings[key];
        }
        return false;
      }
      // Resolved screen-understanding mode with default and runtime validation.
      // Use this instead of get('screenUnderstandingMode') from callers so the default applies consistently.
      getScreenUnderstandingMode() {
        const stored = this.settings.screenUnderstandingMode;
        if (stored && VALID_SCREEN_UNDERSTANDING_MODES.includes(stored)) {
          return stored;
        }
        return "vision_first";
      }
      /** Persisted UI choice only — env-var precedence lives in debug-config. */
      getContextDebugLevel() {
        const stored = this.settings.contextDebugLevel;
        if (stored && VALID_CONTEXT_DEBUG_LEVELS.includes(stored)) return stored;
        return "off";
      }
      /**
       * CR-04: this used to mutate `this.settings` directly and then call
       * saveSettings(), which REFUSES when the store is degraded — so memory and
       * disk diverged, the IPC handler reported success, and the setting reverted
       * on restart. The R-15 guard lives in set(); go through it.
       * @returns false when the write was refused.
       */
      setContextDebugLevel(level) {
        if (!VALID_CONTEXT_DEBUG_LEVELS.includes(level)) {
          throw new Error(`[SettingsManager] Invalid contextDebugLevel: ${level}`);
        }
        return this.set("contextDebugLevel", level);
      }
      /**
       * CR-04: same bypass as setContextDebugLevel. Worse here, because the IPC
       * handler also BROADCASTS screen-understanding-mode-changed to every window
       * — so the whole UI switched mode while disk still held the old value.
       * @returns false when the write was refused.
       */
      setScreenUnderstandingMode(mode) {
        if (!VALID_SCREEN_UNDERSTANDING_MODES.includes(mode)) {
          throw new Error(`[SettingsManager] Invalid screenUnderstandingMode: ${mode}`);
        }
        return this.set("screenUnderstandingMode", mode);
      }
      getTechnicalInterviewVisionFirst() {
        return this.settings.technicalInterviewVisionFirst !== false;
      }
      /**
       * Emergency operator stop for Direct Assist. This is intentionally a
       * hard-off switch: renderer settings can never override it. The value is
       * read on every call so a test harness or a managed launch environment can
       * establish the effective state before any request is dispatched.
       */
      isDirectAssistKilledByOperator() {
        const raw = String(process.env.NATIVELY_DIRECT_ASSIST_KILL_SWITCH ?? "").trim().toLowerCase();
        return raw === "1" || raw === "true" || raw === "on" || raw === "yes";
      }
      /** Effective Direct Assist state. Persisted default is false. */
      getDirectAssistEnabled() {
        if (this.isDirectAssistKilledByOperator()) return false;
        return this.settings.directAssistEnabled === true;
      }
      // ── Smart Browser Context v2 — resolved settings (single default source) ──
      // Manual capture is always on (not represented here). These resolve the
      // documented defaults so callers never repeat them. Sensitive blocking is a
      // hard floor in the policy engine and is intentionally NOT a setting.
      getBrowserContextSettings() {
        const s = this.settings;
        return {
          autoDetectCoding: s.browserAutoDetectCoding !== false,
          // default true
          autoAttachCoding: s.browserAutoAttachCoding !== false,
          // default true
          askBeforeUnknown: s.browserAskBeforeUnknown !== false,
          // default true
          aiClassifierEnabled: s.browserAiClassifierEnabled === true,
          // default false (opt-in)
          autoDetectJobDescriptions: s.browserAutoDetectJobDescriptions === true,
          // default false
          autoDetectDeveloperDocs: s.browserAutoDetectDeveloperDocs === true,
          // default false
          experimentalFullPageCapture: s.browserExperimentalFullPageCapture === true
          // default false (experimental)
        };
      }
      // ── Regional STT relay (Phase 7/8) typed accessors ─────────────────────
      // These apply the documented defaults consistently so callers never have to
      // remember them. The class is the single source of truth for the relay flag
      // defaults; NativelyProSTT reads through these.
      getRegionalSttRelayEnabled() {
        return this.settings.regionalSttRelayEnabled === true;
      }
      getRegionalSttRelayPercent() {
        const raw = this.settings.regionalSttRelayPercent;
        if (typeof raw !== "number" || !Number.isFinite(raw)) return 0;
        return Math.max(0, Math.min(100, Math.floor(raw)));
      }
      getForceSttRelayRegion() {
        const raw = this.settings.forceSttRelayRegion;
        return raw === "us" || raw === "asia" ? raw : null;
      }
      getSttRailwayFallbackEnabled() {
        return this.settings.sttRailwayFallbackEnabled !== false;
      }
      getSttMaxSampleRate() {
        const raw = this.settings.sttMaxSampleRate;
        return typeof raw === "number" && Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 16e3;
      }
      getSttMaxChannels() {
        const raw = this.settings.sttMaxChannels;
        return typeof raw === "number" && Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 1;
      }
      getSttAllowDualStream() {
        return this.settings.sttAllowDualStream === true;
      }
      /**
       * Deterministic client-side rollout gate for the regional STT relay.
       *
       * PRECEDENCE (documented):
       *   - Master OFF (regionalSttRelayEnabled !== true)  → always false.
       *   - Master ON + percent <= 0                       → true (override = 100%).
       *     Rationale: a developer/dogfooder who flips the master switch with no
       *     rollout dial set expects the relay ON, not silently gated to nothing.
       *   - Master ON + percent >= 100                     → true.
       *   - Master ON + 0 < percent < 100                  → (hash(key) % 100) < percent.
       *
       * The hash is a stable FNV-1a over the key string, so the same key always
       * lands in the same bucket; raising the percent only ever adds keys
       * (monotonic) — mirroring the server's rollout semantics (docs/01 §8).
       */
      isRegionalSttRelayEnabledForKey(apiKey) {
        if (!this.getRegionalSttRelayEnabled()) return false;
        const percent = this.getRegionalSttRelayPercent();
        if (percent <= 0) return true;
        if (percent >= 100) return true;
        const bucket = fnv1aBucket(apiKey ?? "");
        return bucket < percent;
      }
      loadSettings() {
        try {
          this.freshInstall = !import_fs.default.existsSync(this.settingsPath);
          if (!this.freshInstall) {
            const data = import_fs.default.readFileSync(this.settingsPath, "utf8");
            try {
              const parsed = JSON.parse(data);
              if (typeof parsed === "object" && parsed !== null) {
                this.settings = parsed;
                this.migrateLegacySettings();
                console.log("[SettingsManager] Settings loaded successfully", { keys: Object.keys(this.settings).length });
              } else {
                throw new Error("Settings JSON is not a valid object");
              }
            } catch (parseError) {
              this.quarantineUnreadableSettings(parseError);
            }
            console.log("[SettingsManager] Settings loaded");
          }
        } catch (e) {
          console.error("[SettingsManager] Failed to read settings file; continuing READ-ONLY for this session:", e);
          this.settings = {};
          this.settingsUnreadable = true;
        }
        this.turnAmbientChatOffOnce();
      }
      // Ambient AI Chat skips capture and STT for every meeting, and builds before
      // the overlay's "Ambient" chip showed nothing about it, so users who had
      // switched it on read it as broken transcription (#679, #696). Turn it off
      // once when this build first loads an older settings.json. The marker is set
      // in memory on every path, including a fresh install, so it is persisted by
      // the same write that turns the setting back on and the reset never repeats.
      turnAmbientChatOffOnce() {
        if (this.settings.ambientChatResetOnUpgrade) return;
        this.settings.ambientChatResetOnUpgrade = true;
        if (this.settings.ambientChatEnabled === true) {
          console.warn("[SettingsManager] Turning Ambient AI Chat off once after the upgrade");
          this.set("ambientChatEnabled", false);
        }
      }
      // Normalize legacy screen-understanding mode values written by older builds.
      // Runs once on load; rewrites settings.json if any migration was applied.
      migrateLegacySettings() {
        const raw = this.settings.screenUnderstandingMode;
        if (!raw) return;
        if (VALID_SCREEN_UNDERSTANDING_MODES.includes(raw)) return;
        const migrated = LEGACY_SCREEN_MODE_MIGRATION[raw];
        if (migrated) {
          console.warn(`[SettingsManager] Migrating legacy screenUnderstandingMode "${raw}" \u2192 "${migrated}" (OCR runtime path removed)`);
          this.set("screenUnderstandingMode", migrated);
        } else {
          console.warn(`[SettingsManager] Unknown legacy screenUnderstandingMode "${raw}" \u2014 defaulting to vision_first`);
          this.set("screenUnderstandingMode", "vision_first");
        }
      }
      /**
       * F-703: set when settings.json exists but could not be read/parsed. While
       * true the in-memory object is a partial view, so persisting it would
       * destroy the user's real settings. Reads continue to work (callers get
       * defaults); writes are refused for the session, exactly as
       * CredentialsManager does for an unreadable keyring.
       */
      settingsUnreadable = false;
      /** True when settings could not be loaded and writes are being refused. */
      isDegraded() {
        return this.settingsUnreadable;
      }
      /**
       * R-15: a file that cannot be PARSED will never parse — the content is
       * deterministic — so refusing writes for "this session" actually refused them
       * on every launch, forever, with no recovery path (isDegraded() had no
       * callers and nothing ever cleared the flag). A 0-byte, whitespace-only,
       * "null" or BOM-prefixed settings.json therefore bricked the settings store
       * permanently, and saveSettings' missing fsync is one of the ways such a file
       * gets created in the first place.
       *
       * F-703's underlying concern was still right: never overwrite a recoverable
       * file with an empty object. Quarantine satisfies both — the original bytes
       * are PRESERVED under a timestamped name for recovery, and the app continues
       * with defaults on a writable store so it self-heals on the next write.
       *
       * If the rename itself fails we fall back to F-703's read-only stance, which
       * is the correct conservative choice: we could not move the file, so we must
       * not overwrite it either.
       */
      quarantineUnreadableSettings(cause) {
        this.settings = {};
        const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
        const quarantinePath = `${this.settingsPath}.corrupt-${stamp}`;
        try {
          import_fs.default.renameSync(this.settingsPath, quarantinePath);
          this.settingsUnreadable = false;
          console.error(
            `[SettingsManager] settings.json could not be parsed and was moved to ${quarantinePath}. Continuing with defaults on a writable store; the original file is preserved for recovery. Cause:`,
            cause
          );
        } catch (renameErr) {
          this.settingsUnreadable = true;
          console.error(
            "[SettingsManager] settings.json could not be parsed AND could not be quarantined; continuing READ-ONLY so the existing file is not overwritten. Parse cause:",
            cause,
            "Quarantine error:",
            renameErr
          );
        }
      }
      saveSettings() {
        if (this.settingsUnreadable) {
          console.warn("[SettingsManager] Refusing to save: settings.json was unreadable and could not be quarantined, so writing would overwrite it with an incomplete set. Repair or remove the file, then restart.");
          return false;
        }
        const tmpPath = this.settingsPath + ".tmp";
        try {
          const fd = import_fs.default.openSync(tmpPath, "w");
          try {
            import_fs.default.writeFileSync(fd, JSON.stringify(this.settings, null, 2));
            import_fs.default.fsyncSync(fd);
          } finally {
            import_fs.default.closeSync(fd);
          }
          import_fs.default.renameSync(tmpPath, this.settingsPath);
          return true;
        } catch (e) {
          console.error("[SettingsManager] Failed to save settings:", e);
          try {
            if (import_fs.default.existsSync(tmpPath)) import_fs.default.unlinkSync(tmpPath);
          } catch {
          }
          return false;
        }
      }
    };
  }
});

// premium/electron/knowledge/roleInsight/index.ts
var roleInsight_exports = {};
__export(roleInsight_exports, {
  AnalysisCancelledError: () => AnalysisCancelledError,
  CATEGORY_GROUPS: () => CATEGORY_GROUPS,
  CATEGORY_LABELS: () => CATEGORY_LABELS,
  CORRECTION_KINDS: () => CORRECTION_KINDS,
  EVIDENCE_CATEGORIES: () => EVIDENCE_CATEGORIES,
  EVIDENCE_CONFIDENCES: () => EVIDENCE_CONFIDENCES,
  EVIDENCE_SOURCE_TYPES: () => EVIDENCE_SOURCE_TYPES,
  GAP_SEVERITIES: () => GAP_SEVERITIES,
  HARD_GATE_CATEGORIES: () => HARD_GATE_CATEGORIES,
  HARD_GATE_STATES: () => HARD_GATE_STATES,
  HARD_GATE_STATE_ORDER: () => HARD_GATE_STATE_ORDER,
  HARD_GATE_STATUSES: () => HARD_GATE_STATUSES,
  MATCH_STATUSES: () => MATCH_STATUSES,
  MODEL_ORIGINABLE_STATUSES: () => MODEL_ORIGINABLE_STATUSES,
  MissingSourceError: () => MissingSourceError,
  PRIORITY_WEIGHTS: () => PRIORITY_WEIGHTS,
  PROGRESS_STAGE_LABELS: () => PROGRESS_STAGE_LABELS,
  REQUIREMENT_CATEGORIES: () => REQUIREMENT_CATEGORIES,
  REQUIREMENT_EXTRACTOR_VERSION: () => REQUIREMENT_EXTRACTOR_VERSION,
  REQUIREMENT_MATCHER_VERSION: () => REQUIREMENT_MATCHER_VERSION,
  REQUIREMENT_PRIORITIES: () => REQUIREMENT_PRIORITIES,
  ROLE_ALIGNMENTS: () => ROLE_ALIGNMENTS,
  ROLE_INSIGHT_SCHEMA_VERSION: () => ROLE_INSIGHT_SCHEMA_VERSION,
  RoleInsightDatabase: () => RoleInsightDatabase,
  RoleInsightEngine: () => RoleInsightEngine,
  RoleInsightService: () => RoleInsightService,
  STATUS_CONTRIBUTION: () => STATUS_CONTRIBUTION,
  TRANSFER_EDGES: () => TRANSFER_EDGES,
  assessRequirements: () => assessRequirements,
  assignSeverity: () => assignSeverity,
  buildClarifications: () => buildClarifications,
  buildEvidencePool: () => buildEvidencePool,
  buildSummary: () => buildSummary,
  calculateCoverage: () => calculateCoverage,
  canonicalLabel: () => canonicalLabel,
  canonicalize: () => canonicalize,
  classifyAuthority: () => classifyAuthority,
  deriveAlignment: () => deriveAlignment,
  deriveEvidenceConfidence: () => deriveEvidenceConfidence,
  evaluateHardGates: () => evaluateHardGates,
  evidenceTerms: () => evidenceTerms,
  extractCanonicalTerms: () => extractCanonicalTerms,
  extractRequirements: () => extractRequirements,
  findTransferEdges: () => findTransferEdges,
  fingerprint: () => fingerprint,
  fingerprintJd: () => fingerprintJd,
  fingerprintProfile: () => fingerprintProfile,
  fingerprintResume: () => fingerprintResume,
  heuristicExtract: () => heuristicExtract,
  inferCategory: () => inferCategory,
  inferMandatory: () => inferMandatory,
  inferPreferred: () => inferPreferred,
  inferPriority: () => inferPriority,
  isBoilerplate: () => isBoilerplate,
  isDuplicate: () => isDuplicate,
  isHttpUrl: () => isHttpUrl,
  locateQuote: () => locateQuote,
  normalizeRequirements: () => normalizeRequirements,
  normalizeTerm: () => normalizeTerm,
  reconstructJdText: () => reconstructJdText,
  resolveFromUrl: () => resolveFromUrl,
  retrieveForRequirement: () => retrieveForRequirement,
  sectionAt: () => sectionAt,
  termsEquivalent: () => termsEquivalent,
  validateAssessments: () => validateAssessments,
  verifyAgainstOfficialPosting: () => verifyAgainstOfficialPosting
});
module.exports = __toCommonJS(roleInsight_exports);

// premium/electron/knowledge/roleInsight/types.ts
var REQUIREMENT_EXTRACTOR_VERSION = 1;
var REQUIREMENT_MATCHER_VERSION = 1;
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
var REQUIREMENT_PRIORITIES = ["critical", "important", "supporting", "preferred"];
var HARD_GATE_CATEGORIES = /* @__PURE__ */ new Set([
  "location",
  "authorization",
  "clearance",
  "logistics"
]);
var EVIDENCE_CATEGORIES = [
  "experience",
  "project",
  "skill",
  "achievement",
  "education",
  "certification",
  "logistics"
];
var EVIDENCE_SOURCE_TYPES = [
  "submitted_resume",
  "other_resume",
  "profile_intelligence",
  "reference_file",
  "user_confirmation"
];
var MATCH_STATUSES = [
  "proven",
  "transferable",
  "needs_evidence",
  "confirmed_gap",
  "requirement_not_met",
  "preferred"
];
var GAP_SEVERITIES = ["critical", "important", "minor", "preferred"];
var HARD_GATE_STATES = ["met", "likely_met", "needs_confirmation", "not_met", "not_specified"];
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
var ROLE_ALIGNMENTS = ["strong", "good", "mixed", "limited", "insufficient_information"];
var EVIDENCE_CONFIDENCES = ["high", "moderate", "low", "insufficient"];
var HARD_GATE_STATUSES = ["clear", "needs_confirmation", "not_met", "not_applicable"];
var CORRECTION_KINDS = [
  "confirm_experience",
  "confirm_gap",
  "evidence_unrelated",
  "requirement_irrelevant",
  "requirement_restored",
  "reclassify_priority",
  "jd_misparsed",
  "private_note"
];

// premium/electron/knowledge/roleInsight/RoleInsightDatabase.ts
var import_node_crypto = require("node:crypto");
var ROLE_INSIGHT_SCHEMA_VERSION = 1;
function fingerprint(...parts) {
  const h = (0, import_node_crypto.createHash)("sha256");
  for (const p of parts) {
    h.update(String(p ?? "").replace(/\s+/g, " ").trim());
    h.update("\0");
  }
  return h.digest("hex").slice(0, 32);
}
function toJson(v) {
  return JSON.stringify(v ?? null);
}
function fromJson(raw, fallback, label) {
  if (typeof raw !== "string" || raw.length === 0) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === void 0 ? fallback : parsed;
  } catch (e) {
    console.error(`[RoleInsightDB] Corrupt JSON in ${label}; using fallback:`, e?.message);
    return fallback;
  }
}
var RoleInsightDatabase = class {
  db;
  constructor(db) {
    this.db = db;
  }
  initializeSchema() {
    this.db.exec(`
            CREATE TABLE IF NOT EXISTS role_insight_analyses (
                id TEXT PRIMARY KEY,
                resume_fingerprint TEXT NOT NULL,
                jd_fingerprint TEXT NOT NULL,
                profile_fingerprint TEXT NOT NULL,
                extractor_version INTEGER NOT NULL,
                matcher_version INTEGER NOT NULL,
                role_alignment TEXT NOT NULL,
                evidence_confidence TEXT NOT NULL,
                hard_gate_status TEXT NOT NULL,
                summary TEXT NOT NULL,
                confidence_reasons TEXT NOT NULL,
                coverage_json TEXT NOT NULL,
                hard_gates_json TEXT NOT NULL,
                source_meta_json TEXT NOT NULL,
                stage_trace_json TEXT NOT NULL,
                status TEXT NOT NULL,
                failed_stages TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS role_insight_requirements (
                id TEXT PRIMARY KEY,
                analysis_id TEXT NOT NULL,
                original_text TEXT NOT NULL,
                normalized_text TEXT NOT NULL,
                canonical_terms TEXT NOT NULL,
                source_section TEXT,
                source_char_start INTEGER,
                source_char_end INTEGER,
                category TEXT NOT NULL,
                priority TEXT NOT NULL,
                hard_gate INTEGER NOT NULL DEFAULT 0,
                explicit INTEGER NOT NULL DEFAULT 1,
                mandatory INTEGER NOT NULL DEFAULT 0,
                extraction_confidence REAL NOT NULL DEFAULT 0.5,
                supporting_passages TEXT NOT NULL,
                excluded INTEGER NOT NULL DEFAULT 0,
                ordinal INTEGER NOT NULL DEFAULT 0,
                FOREIGN KEY(analysis_id) REFERENCES role_insight_analyses(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS role_insight_evidence (
                id TEXT PRIMARY KEY,
                analysis_id TEXT NOT NULL,
                claim TEXT NOT NULL,
                category TEXT NOT NULL,
                source_type TEXT NOT NULL,
                node_id INTEGER,
                source_location TEXT NOT NULL,
                user_confirmed INTEGER NOT NULL DEFAULT 0,
                confidence REAL NOT NULL DEFAULT 0.5,
                FOREIGN KEY(analysis_id) REFERENCES role_insight_analyses(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS role_insight_assessments (
                requirement_id TEXT PRIMARY KEY,
                analysis_id TEXT NOT NULL,
                status TEXT NOT NULL,
                evidence_ids TEXT NOT NULL,
                explanation TEXT NOT NULL,
                transfer_explanation TEXT,
                limitations TEXT NOT NULL,
                missing_information TEXT NOT NULL,
                severity TEXT,
                severity_rationale TEXT,
                confidence REAL NOT NULL DEFAULT 0.5,
                user_corrected INTEGER NOT NULL DEFAULT 0,
                original_status TEXT,
                preferred_sub_status TEXT,
                FOREIGN KEY(analysis_id) REFERENCES role_insight_analyses(id) ON DELETE CASCADE
            );

            -- Append-only. A correction NEVER mutates the row that recorded the
            -- model's original conclusion; role_insight_assessments.original_status
            -- preserves it and this table records who changed what, when.
            CREATE TABLE IF NOT EXISTS role_insight_corrections (
                id TEXT PRIMARY KEY,
                analysis_id TEXT NOT NULL,
                requirement_id TEXT,
                kind TEXT NOT NULL,
                detail TEXT NOT NULL,
                previous_status TEXT,
                saved_to_profile INTEGER NOT NULL DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(analysis_id) REFERENCES role_insight_analyses(id) ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_ri_analyses_fp
                ON role_insight_analyses(resume_fingerprint, jd_fingerprint, profile_fingerprint);
            CREATE INDEX IF NOT EXISTS idx_ri_analyses_created ON role_insight_analyses(created_at DESC);
            CREATE INDEX IF NOT EXISTS idx_ri_requirements_analysis ON role_insight_requirements(analysis_id);
            CREATE INDEX IF NOT EXISTS idx_ri_evidence_analysis ON role_insight_evidence(analysis_id);
            CREATE INDEX IF NOT EXISTS idx_ri_assessments_analysis ON role_insight_assessments(analysis_id);
            CREATE INDEX IF NOT EXISTS idx_ri_corrections_analysis ON role_insight_corrections(analysis_id);
        `);
    console.log("[RoleInsightDB] Schema initialized");
  }
  // ── Analyses ──────────────────────────────────────────────────────────────
  saveAnalysis(a) {
    this.db.prepare(`
            INSERT OR REPLACE INTO role_insight_analyses (
                id, resume_fingerprint, jd_fingerprint, profile_fingerprint,
                extractor_version, matcher_version, role_alignment, evidence_confidence,
                hard_gate_status, summary, confidence_reasons, coverage_json,
                hard_gates_json, source_meta_json, stage_trace_json, status,
                failed_stages, created_at
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        `).run(
      a.id,
      a.resumeFingerprint,
      a.jdFingerprint,
      a.profileFingerprint,
      a.extractorVersion,
      a.matcherVersion,
      a.roleAlignment,
      a.evidenceConfidence,
      a.hardGateStatus,
      a.summary,
      toJson(a.confidenceReasons),
      toJson(a.coverage),
      toJson(a.hardGates),
      toJson(a.sourceMeta),
      toJson(a.stageTrace),
      a.status,
      toJson(a.failedStages),
      a.createdAt
    );
  }
  mapAnalysis(row) {
    if (!row) return null;
    return {
      id: row.id,
      resumeFingerprint: row.resume_fingerprint,
      jdFingerprint: row.jd_fingerprint,
      profileFingerprint: row.profile_fingerprint,
      extractorVersion: row.extractor_version,
      matcherVersion: row.matcher_version,
      roleAlignment: row.role_alignment,
      evidenceConfidence: row.evidence_confidence,
      hardGateStatus: row.hard_gate_status,
      summary: row.summary,
      confidenceReasons: fromJson(row.confidence_reasons, [], `analysis ${row.id}.confidence_reasons`),
      coverage: fromJson(row.coverage_json, null, `analysis ${row.id}.coverage`),
      hardGates: fromJson(row.hard_gates_json, [], `analysis ${row.id}.hard_gates`),
      sourceMeta: fromJson(row.source_meta_json, null, `analysis ${row.id}.source_meta`),
      stageTrace: fromJson(row.stage_trace_json, [], `analysis ${row.id}.stage_trace`),
      status: row.status,
      failedStages: fromJson(row.failed_stages, [], `analysis ${row.id}.failed_stages`),
      createdAt: row.created_at
    };
  }
  getLatestAnalysis() {
    const row = this.db.prepare(
      "SELECT * FROM role_insight_analyses ORDER BY created_at DESC, rowid DESC LIMIT 1"
    ).get();
    const mapped = this.mapAnalysis(row);
    if (mapped && (!mapped.coverage || !mapped.sourceMeta)) {
      console.error(`[RoleInsightDB] Analysis ${mapped.id} is unusable (corrupt coverage/source_meta); ignoring.`);
      return null;
    }
    return mapped;
  }
  getAnalysis(id) {
    return this.mapAnalysis(this.db.prepare("SELECT * FROM role_insight_analyses WHERE id = ?").get(id));
  }
  /** History, newest first. Retained across source changes by design. */
  listAnalyses(limit = 20) {
    const rows = this.db.prepare(
      "SELECT * FROM role_insight_analyses ORDER BY created_at DESC, rowid DESC LIMIT ?"
    ).all(limit);
    return rows.map((r) => this.mapAnalysis(r)).filter((a) => a !== null);
  }
  /** Bounded history: drop the oldest analyses beyond `keep`. Cascades. */
  pruneAnalyses(keep = 20) {
    this.db.prepare(`
            DELETE FROM role_insight_analyses WHERE id NOT IN (
                SELECT id FROM role_insight_analyses ORDER BY created_at DESC, rowid DESC LIMIT ?
            )
        `).run(keep);
  }
  // ── Requirements ──────────────────────────────────────────────────────────
  saveRequirements(reqs) {
    const stmt = this.db.prepare(`
            INSERT OR REPLACE INTO role_insight_requirements (
                id, analysis_id, original_text, normalized_text, canonical_terms,
                source_section, source_char_start, source_char_end, category, priority,
                hard_gate, explicit, mandatory, extraction_confidence,
                supporting_passages, excluded, ordinal
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        `);
    this.db.transaction(() => {
      for (const r of reqs) {
        stmt.run(
          r.id,
          r.analysisId,
          r.originalText,
          r.normalizedText,
          toJson(r.canonicalTerms),
          r.sourceSection ?? null,
          r.sourceCharStart,
          r.sourceCharEnd,
          r.category,
          r.priority,
          r.hardGate ? 1 : 0,
          r.explicit ? 1 : 0,
          r.mandatory ? 1 : 0,
          r.extractionConfidence,
          toJson(r.supportingPassages),
          r.excluded ? 1 : 0,
          r.ordinal
        );
      }
    })();
  }
  getRequirements(analysisId) {
    const rows = this.db.prepare(
      "SELECT * FROM role_insight_requirements WHERE analysis_id = ? ORDER BY ordinal ASC"
    ).all(analysisId);
    return rows.map((row) => ({
      id: row.id,
      analysisId: row.analysis_id,
      originalText: row.original_text,
      normalizedText: row.normalized_text,
      canonicalTerms: fromJson(row.canonical_terms, [], `req ${row.id}.canonical_terms`),
      sourceSection: row.source_section ?? void 0,
      sourceCharStart: row.source_char_start ?? null,
      sourceCharEnd: row.source_char_end ?? null,
      category: row.category,
      priority: row.priority,
      hardGate: !!row.hard_gate,
      explicit: !!row.explicit,
      mandatory: !!row.mandatory,
      extractionConfidence: row.extraction_confidence,
      supportingPassages: fromJson(row.supporting_passages, [], `req ${row.id}.supporting_passages`),
      excluded: !!row.excluded,
      ordinal: row.ordinal
    }));
  }
  setRequirementExcluded(requirementId, excluded) {
    this.db.prepare("UPDATE role_insight_requirements SET excluded = ? WHERE id = ?").run(excluded ? 1 : 0, requirementId);
  }
  setRequirementPriority(requirementId, priority, mandatory) {
    this.db.prepare("UPDATE role_insight_requirements SET priority = ?, mandatory = ? WHERE id = ?").run(priority, mandatory ? 1 : 0, requirementId);
  }
  // ── Evidence ──────────────────────────────────────────────────────────────
  saveEvidence(items) {
    const stmt = this.db.prepare(`
            INSERT OR REPLACE INTO role_insight_evidence (
                id, analysis_id, claim, category, source_type, node_id,
                source_location, user_confirmed, confidence
            ) VALUES (?,?,?,?,?,?,?,?,?)
        `);
    this.db.transaction(() => {
      for (const e of items) {
        stmt.run(
          e.id,
          e.analysisId,
          e.claim,
          e.category,
          e.sourceType,
          e.nodeId,
          e.sourceLocation,
          e.userConfirmed ? 1 : 0,
          e.confidence
        );
      }
    })();
  }
  getEvidence(analysisId) {
    const rows = this.db.prepare(
      "SELECT * FROM role_insight_evidence WHERE analysis_id = ?"
    ).all(analysisId);
    return rows.map((row) => ({
      id: row.id,
      analysisId: row.analysis_id,
      claim: row.claim,
      category: row.category,
      sourceType: row.source_type,
      nodeId: row.node_id ?? null,
      sourceLocation: row.source_location,
      userConfirmed: !!row.user_confirmed,
      confidence: row.confidence
    }));
  }
  // ── Assessments ───────────────────────────────────────────────────────────
  saveAssessments(items) {
    const stmt = this.db.prepare(`
            INSERT OR REPLACE INTO role_insight_assessments (
                requirement_id, analysis_id, status, evidence_ids, explanation,
                transfer_explanation, limitations, missing_information, severity,
                severity_rationale, confidence, user_corrected, original_status,
                preferred_sub_status
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        `);
    this.db.transaction(() => {
      for (const a of items) {
        stmt.run(
          a.requirementId,
          a.analysisId,
          a.status,
          toJson(a.evidenceIds),
          a.explanation,
          a.transferExplanation ?? null,
          toJson(a.limitations),
          toJson(a.missingInformation),
          a.severity ?? null,
          a.severityRationale ?? null,
          a.confidence,
          a.userCorrected ? 1 : 0,
          a.originalStatus ?? null,
          a.preferredSubStatus ?? null
        );
      }
    })();
  }
  getAssessments(analysisId) {
    const rows = this.db.prepare(
      "SELECT * FROM role_insight_assessments WHERE analysis_id = ?"
    ).all(analysisId);
    return rows.map((row) => ({
      requirementId: row.requirement_id,
      analysisId: row.analysis_id,
      status: row.status,
      evidenceIds: fromJson(row.evidence_ids, [], `assessment ${row.requirement_id}.evidence_ids`),
      explanation: row.explanation,
      transferExplanation: row.transfer_explanation ?? void 0,
      limitations: fromJson(row.limitations, [], `assessment ${row.requirement_id}.limitations`),
      missingInformation: fromJson(row.missing_information, [], `assessment ${row.requirement_id}.missing_information`),
      severity: row.severity ?? void 0,
      severityRationale: row.severity_rationale ?? void 0,
      confidence: row.confidence,
      userCorrected: !!row.user_corrected,
      originalStatus: row.original_status ?? void 0,
      preferredSubStatus: row.preferred_sub_status ?? void 0
    }));
  }
  // ── Corrections (append-only) ─────────────────────────────────────────────
  addCorrection(c) {
    this.db.prepare(`
            INSERT INTO role_insight_corrections (
                id, analysis_id, requirement_id, kind, detail,
                previous_status, saved_to_profile, created_at
            ) VALUES (?,?,?,?,?,?,?,?)
        `).run(
      c.id,
      c.analysisId,
      c.requirementId,
      c.kind,
      c.detail,
      c.previousStatus,
      c.savedToProfile ? 1 : 0,
      c.createdAt
    );
  }
  getCorrections(analysisId) {
    const rows = this.db.prepare(
      "SELECT * FROM role_insight_corrections WHERE analysis_id = ? ORDER BY created_at ASC, rowid ASC"
    ).all(analysisId);
    return rows.map((row) => ({
      id: row.id,
      analysisId: row.analysis_id,
      requirementId: row.requirement_id ?? null,
      kind: row.kind,
      detail: row.detail,
      previousStatus: row.previous_status ?? null,
      savedToProfile: !!row.saved_to_profile,
      createdAt: row.created_at
    }));
  }
  /**
   * Adopt a new profile fingerprint for one analysis (F9): used when a
   * save-to-profile writes the analysis's own confirmed claim into the
   * profile — the analysis now includes it, so it must not read as drift.
   */
  updateProfileFingerprint(id, profileFingerprint) {
    this.db.prepare("UPDATE role_insight_analyses SET profile_fingerprint = ? WHERE id = ?").run(profileFingerprint, id);
  }
  /** Persist the recomputed summary fields after a correction changed the analysis. */
  updateAnalysisSummary(id, fields) {
    this.db.prepare(`
            UPDATE role_insight_analyses
               SET role_alignment = ?, evidence_confidence = ?, hard_gate_status = ?,
                   summary = ?, coverage_json = ?, hard_gates_json = ?, confidence_reasons = ?
             WHERE id = ?
        `).run(
      fields.roleAlignment,
      fields.evidenceConfidence,
      fields.hardGateStatus,
      fields.summary,
      toJson(fields.coverage),
      toJson(fields.hardGates),
      toJson(fields.confidenceReasons),
      id
    );
  }
};

// premium/electron/knowledge/roleInsight/RoleInsightEngine.ts
var import_node_crypto2 = require("node:crypto");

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
var CANONICAL_LABELS = {
  aws: "AWS",
  gcp: "Google Cloud",
  azure: "Azure",
  kubernetes: "Kubernetes",
  ci_cd: "CI/CD",
  postgresql: "PostgreSQL",
  relational_databases: "relational databases",
  nosql_databases: "NoSQL databases",
  distributed_systems: "distributed systems",
  high_availability: "high availability",
  incident_response: "incident response",
  on_call: "on-call ownership",
  rest_api: "REST APIs",
  people_management: "people management",
  team_leadership: "technical leadership",
  stakeholder_management: "stakeholder management",
  cross_functional: "cross-functional collaboration",
  sales_pipeline: "pipeline generation",
  product_management: "product management",
  user_research: "user research",
  design_systems: "design systems",
  financial_modeling: "financial modeling",
  process_improvement: "process improvement",
  supply_chain: "supply chain",
  data_warehouse: "data warehousing",
  generative_ai: "generative AI",
  monitoring: "monitoring and observability",
  iac: "infrastructure as code",
  nodejs: "Node.js",
  nextjs: "Next.js",
  llms: "large language models"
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
function canonicalize(raw) {
  const n = normalizeTerm(raw);
  if (!n) return "";
  if (ALIASES[n]) return ALIASES[n];
  const singular = n.replace(/s$/, "");
  if (ALIASES[singular]) return ALIASES[singular];
  return n.replace(/[\s\/-]+/g, "_");
}
function canonicalLabel(canonical) {
  return CANONICAL_LABELS[canonical] ?? canonical.replace(/_/g, " ");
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
function findTransferEdges(requirementTerm, evidenceTerms2) {
  const target = canonicalize(requirementTerm);
  const candidates = EDGE_INDEX.get(target);
  if (!candidates || candidates.length === 0) return [];
  const have = new Set(Array.from(evidenceTerms2).map((t) => canonicalize(t)));
  return candidates.filter((e) => have.has(e.from)).sort((a, b) => b.strength - a.strength);
}
function termsEquivalent(a, b) {
  const ca = canonicalize(a), cb = canonicalize(b);
  if (!ca || !cb) return false;
  return ca === cb;
}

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

// electron/llm/runtimeKillSwitch.ts
var OFF_TOKENS = /* @__PURE__ */ new Set(["off", "false", "0", "disabled"]);
var isKillSwitchFlagEnabled = (envVar, settingKey) => {
  try {
    const v = (process.env[envVar] || "").trim().toLowerCase();
    if (OFF_TOKENS.has(v)) return false;
  } catch {
  }
  try {
    const { SettingsManager: SettingsManager2 } = (init_SettingsManager(), __toCommonJS(SettingsManager_exports));
    if (SettingsManager2.getInstance().get(settingKey) === false) return false;
  } catch {
  }
  return true;
};

// electron/llm/semanticAdmissionGate.ts
var DEFAULT_SEMANTIC_FLOORS = {
  "gemini:gemini-embedding-2:768": 0.69
};
var isSemanticAdmissionGateEnabled = () => isKillSwitchFlagEnabled("NATIVELY_SEMANTIC_ADMISSION_GATE", "semanticAdmissionGate");
var resolveSemanticFloor = (spaceKey) => resolveSpaceKeyedValue("NATIVELY_SEMANTIC_FLOORS", DEFAULT_SEMANTIC_FLOORS, spaceKey) ?? null;
var resolveSpaceKeyedValue = (envVar, defaults, spaceKey) => {
  if (!spaceKey) return void 0;
  let map = defaults;
  try {
    const raw = (process.env[envVar] || "").trim();
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") map = { ...defaults, ...parsed };
    }
  } catch {
  }
  const v = map[spaceKey];
  return typeof v === "number" && Number.isFinite(v) ? v : void 0;
};

// premium/electron/knowledge/HybridSearchEngine.ts
var RELEVANCE_THRESHOLD = 0.55;
var MAX_NODES = 8;
function isRecent(endDate) {
  if (!endDate) return true;
  try {
    const [year, month] = endDate.split("-").map(Number);
    const endMs = new Date(year, month - 1).getTime();
    const twoYearsAgo = Date.now() - 2 * 365.25 * 24 * 60 * 60 * 1e3;
    return endMs >= twoYearsAgo;
  } catch {
    return false;
  }
}
function cosineSimilarity(a, b) {
  if (a.length !== b.length || a.length === 0) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
  return magnitude === 0 ? 0 : dotProduct / magnitude;
}
function extractKeywords(question) {
  return question.toLowerCase().replace(/[^a-z0-9\s\-\.\/\+\#]/g, " ").split(/\s+/).filter((w) => w.length > 2);
}
function scoreNode(node, cosine, keywords, rawQuestion, jdRequiredSkills, categoryHintKeywords) {
  let score = 0;
  score += cosine * 0.6;
  if (keywords.some((k) => node.tags.some((t) => t.includes(k)))) {
    score += 0.2;
  }
  if (node.duration_months && node.duration_months > 12) {
    score += 0.1;
  }
  if (isRecent(node.end_date || null)) {
    score += 0.1;
  }
  if (jdRequiredSkills && jdRequiredSkills.length > 0 && node.source_type === "resume" /* RESUME */) {
    const nodeText = node.text_content.toLowerCase();
    const nodeTags = node.tags.map((t) => t.toLowerCase());
    for (const skill of jdRequiredSkills) {
      const skillLower = skill.toLowerCase();
      if (nodeText.includes(skillLower) || nodeTags.some((t) => t.includes(skillLower))) {
        score += 0.15;
        break;
      }
    }
  }
  if (categoryHintKeywords && categoryHintKeywords.length > 0 && node.source_type === "resume" /* RESUME */) {
    if (categoryHintKeywords.includes(node.category)) {
      score += 0.25;
    }
  }
  if (node.title && node.source_type === "resume" /* RESUME */) {
    const questionLower = rawQuestion.toLowerCase();
    const titleLower = node.title.toLowerCase();
    const orgLower = (node.organization || "").toLowerCase();
    const titleWords = titleLower.split(/[\s,\-:@]+/).filter((w) => w.length > 3);
    const matchingWords = titleWords.filter((w) => questionLower.includes(w));
    if (matchingWords.length >= 2 || titleWords.length === 1 && matchingWords.length === 1) {
      score += 0.35;
    }
    if (orgLower.length > 3 && questionLower.includes(orgLower)) {
      score += 0.2;
    }
  }
  return score;
}
async function getRelevantNodes(question, allNodes, embedFn, options = {}) {
  const threshold = options.threshold || RELEVANCE_THRESHOLD;
  const maxNodes = options.maxNodes || MAX_NODES;
  let targetNodes = allNodes;
  if (options.sourceTypes && options.sourceTypes.length > 0) {
    targetNodes = allNodes.filter((n) => options.sourceTypes.includes(n.source_type));
  }
  if (targetNodes.length === 0) {
    return [];
  }
  let questionEmbedding = [];
  try {
    questionEmbedding = await embedFn(question);
  } catch (error) {
    console.warn("[HybridSearchEngine] Failed to embed question, falling back to keyword-only:", error.message);
  }
  const keywords = extractKeywords(question);
  const semanticFloor = isSemanticAdmissionGateEnabled() && questionEmbedding.length > 0 ? resolveSemanticFloor(options.embeddingSpaceKey) : null;
  const candidates = targetNodes.map((node) => {
    const cosine = node.embedding && questionEmbedding.length > 0 ? cosineSimilarity(node.embedding, questionEmbedding) : 0;
    return {
      node,
      cosine,
      score: scoreNode(node, cosine, keywords, question, options.jdRequiredSkills, options.categoryHintKeywords)
    };
  });
  const admitsCandidate = (c) => semanticFloor != null ? c.cosine >= semanticFloor : c.score > threshold;
  const scored = candidates.filter(admitsCandidate).sort((a, b) => b.score - a.score).slice(0, maxNodes).map(({ node, score }) => ({ node, score }));
  try {
    console.log("[SemanticAdmission] " + JSON.stringify({
      spaceKey: options.embeddingSpaceKey ?? null,
      floor: semanticFloor,
      enforced: semanticFloor != null,
      questionEmbedded: questionEmbedding.length > 0,
      legacyThreshold: threshold,
      candidateCount: candidates.length,
      candidates: candidates.slice(0, 50).map((c) => ({
        cosine: Number(c.cosine.toFixed(4)),
        boostSum: Number((c.score - c.cosine * 0.6).toFixed(4)),
        admitted: admitsCandidate(c)
      }))
    }));
  } catch {
  }
  if (scored.length > 0) {
    console.log(`[HybridSearchEngine] Found ${scored.length} relevant nodes (top score: ${scored[0].score.toFixed(3)})${semanticFloor != null ? ` [semantic-admission floor ${semanticFloor} @ ${options.embeddingSpaceKey}]` : ""}`);
  } else if (semanticFloor != null) {
    console.log(`[HybridSearchEngine] No nodes at or above the semantic-admission floor (${semanticFloor} @ ${options.embeddingSpaceKey}) \u2014 no injection`);
  } else {
    console.log(`[HybridSearchEngine] No nodes above relevance threshold (${threshold}) \u2014 no injection`);
  }
  return scored;
}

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

// premium/electron/knowledge/roleInsight/EvidenceRetriever.ts
var RETRIEVAL_THRESHOLD = 0.42;
var MAX_NODES_PER_REQUIREMENT = 6;
var MAX_EVIDENCE_PER_REQUIREMENT = 8;
var evidenceCounter = 0;
function evidenceId(analysisId) {
  evidenceCounter += 1;
  return `ev_${analysisId.slice(3, 11)}_${evidenceCounter.toString(36)}`;
}
function push(items, analysisId, claim, category, sourceLocation, confidence, nodeId = null, sourceType = "submitted_resume") {
  const trimmed = String(claim ?? "").trim();
  if (trimmed.length < 3) return;
  items.push({
    id: evidenceId(analysisId),
    analysisId,
    claim: trimmed,
    category,
    sourceType,
    nodeId,
    sourceLocation,
    userConfirmed: sourceType === "user_confirmation",
    confidence
  });
}
function buildEvidencePool(analysisId, resume, nodes, userConfirmed = []) {
  const items = [];
  if (resume) {
    const skills = resume.skills_flat ?? flattenSkills(resume.skills);
    for (const skill of skills ?? []) {
      push(items, analysisId, skill, "skill", "Skills \xB7 Submitted r\xE9sum\xE9", 0.75);
    }
    for (const exp of resume.experience ?? []) {
      const where = `${exp.role} at ${exp.company}`;
      const period = exp.start_date ? ` (${exp.start_date} \u2013 ${exp.end_date ?? "Present"})` : "";
      push(
        items,
        analysisId,
        `${where}${period}`,
        "experience",
        `${exp.company} experience \xB7 Submitted r\xE9sum\xE9`,
        0.8
      );
      (exp.bullets ?? []).forEach((bullet, i) => {
        push(
          items,
          analysisId,
          bullet,
          "experience",
          `${exp.company} experience \xB7 Submitted r\xE9sum\xE9 \xB7 Bullet ${i + 1}`,
          0.85
        );
      });
    }
    for (const proj of resume.projects ?? []) {
      const loc = `Project: ${proj.name} \xB7 Submitted r\xE9sum\xE9`;
      push(items, analysisId, `${proj.name} \u2014 ${proj.description}`, "project", loc, 0.75);
      for (const tech of proj.technologies ?? []) {
        push(items, analysisId, `${tech} (used in ${proj.name})`, "skill", loc, 0.7);
      }
      (proj.highlights ?? []).forEach((h, i) => {
        push(items, analysisId, h, "project", `${loc} \xB7 Highlight ${i + 1}`, 0.8);
      });
    }
    for (const edu of resume.education ?? []) {
      push(
        items,
        analysisId,
        `${edu.degree}${edu.field ? ` in ${edu.field}` : ""}, ${edu.institution}`,
        "education",
        "Education \xB7 Submitted r\xE9sum\xE9",
        0.9
      );
    }
    for (const cert of resume.certifications ?? []) {
      push(
        items,
        analysisId,
        `${cert.name}${cert.issuer ? ` (${cert.issuer})` : ""}`,
        "certification",
        "Certifications \xB7 Submitted r\xE9sum\xE9",
        0.9
      );
    }
    for (const ach of resume.achievements ?? []) {
      push(
        items,
        analysisId,
        `${ach.title}${ach.description ? ` \u2014 ${ach.description}` : ""}`,
        "achievement",
        "Achievements \xB7 Submitted r\xE9sum\xE9",
        0.7
      );
    }
    for (const lead of resume.leadership ?? []) {
      push(
        items,
        analysisId,
        `${lead.role}${lead.organization ? ` at ${lead.organization}` : ""}${lead.description ? ` \u2014 ${lead.description}` : ""}`,
        "experience",
        "Leadership \xB7 Submitted r\xE9sum\xE9",
        0.8
      );
    }
    if (resume.identity?.location) {
      push(
        items,
        analysisId,
        `Location on r\xE9sum\xE9: ${resume.identity.location}`,
        "logistics",
        "Identity \xB7 Submitted r\xE9sum\xE9",
        0.6
      );
    }
  }
  const byNodeId = /* @__PURE__ */ new Map();
  for (const node of nodes) {
    if (node.source_type !== "resume" /* RESUME */) continue;
    if (node.id == null) continue;
    const where = node.organization ? `${node.title} at ${node.organization} \xB7 Profile Intelligence` : `${node.title} \xB7 Profile Intelligence`;
    const before = items.length;
    push(items, analysisId, node.text_content, mapNodeCategory(node.category), where, 0.7, node.id, "profile_intelligence");
    if (items.length > before) byNodeId.set(node.id, items[items.length - 1].id);
  }
  for (const c of userConfirmed) {
    push(items, analysisId, c.claim, "experience", c.sourceLocation, 0.95, null, "user_confirmation");
  }
  const byId = /* @__PURE__ */ new Map();
  const byTerm = /* @__PURE__ */ new Map();
  const allTerms = /* @__PURE__ */ new Set();
  for (const item of items) {
    byId.set(item.id, item);
    for (const term of extractCanonicalTerms(item.claim)) {
      allTerms.add(term);
      const list = byTerm.get(term) ?? [];
      list.push(item.id);
      byTerm.set(term, list);
    }
  }
  return { items, byTerm, byId, byNodeId, allTerms };
}
function mapNodeCategory(category) {
  switch (category) {
    case "project":
      return "project";
    case "education":
      return "education";
    case "certification":
      return "certification";
    case "achievement":
      return "achievement";
    case "skill":
      return "skill";
    default:
      return "experience";
  }
}
function retrievalQuery(req) {
  const terms = req.canonicalTerms.map((t) => t.replace(/_/g, " ")).join(" ");
  return `${req.normalizedText} ${terms}`.trim();
}
function claimMentions(claim, canonicalTerm) {
  const claimTerms = extractCanonicalTerms(claim);
  if (claimTerms.some((t) => t === canonicalTerm)) return true;
  const spaced = canonicalTerm.replace(/_/g, " ");
  if (spaced.includes(" ") && normalizeTerm(claim).includes(spaced)) return true;
  return false;
}
async function retrieveForRequirement(req, pool, nodes, embedFn, embeddingSpaceKey) {
  const directIds = [];
  const seen = /* @__PURE__ */ new Set();
  for (const term of req.canonicalTerms) {
    const canonical = canonicalize(term);
    for (const id of pool.byTerm.get(canonical) ?? []) {
      const item = pool.byId.get(id);
      if (!item || seen.has(id)) continue;
      if (!claimMentions(item.claim, canonical)) continue;
      seen.add(id);
      directIds.push(id);
    }
  }
  const semanticIds = [];
  if (embedFn && nodes.length > 0) {
    try {
      const scored = await getRelevantNodes(retrievalQuery(req), nodes, embedFn, {
        sourceTypes: ["resume" /* RESUME */],
        threshold: RETRIEVAL_THRESHOLD,
        maxNodes: MAX_NODES_PER_REQUIREMENT,
        categoryHintKeywords: categoryHintsFor(req),
        embeddingSpaceKey
      });
      for (const { node } of scored) {
        if (node.id == null) continue;
        const evId = pool.byNodeId.get(node.id);
        if (!evId || seen.has(evId)) continue;
        seen.add(evId);
        semanticIds.push(evId);
      }
    } catch (e) {
      console.warn(`[RoleInsight/Retrieval] Semantic pass failed for ${req.id}:`, e?.message);
    }
  }
  const orderedIds = [...directIds, ...semanticIds].slice(0, MAX_EVIDENCE_PER_REQUIREMENT);
  return { requirementId: req.id, directIds, semanticIds, orderedIds };
}
function categoryHintsFor(req) {
  switch (req.category) {
    case "education":
      return ["education"];
    case "certification":
      return ["certification"];
    case "leadership":
      return ["leadership", "experience"];
    case "core_responsibility":
      return ["experience", "project"];
    case "technical_skill":
      return ["experience", "project"];
    case "experience":
      return ["experience"];
    default:
      return [];
  }
}
function evidenceTerms(pool, evidenceIds) {
  const terms = /* @__PURE__ */ new Set();
  for (const id of evidenceIds) {
    const item = pool.byId.get(id);
    if (!item) continue;
    for (const t of extractCanonicalTerms(item.claim)) terms.add(t);
  }
  return terms;
}

// premium/electron/knowledge/roleInsight/RequirementAssessor.ts
var ASSESS_TIMEOUT_MS = 6e4;
var BATCH_SIZE = 6;
var BATCH_CONCURRENCY = 3;
function tryDirectProven(req, ret, pool) {
  if (ret.directIds.length === 0) return null;
  if (req.canonicalTerms.length === 0) return null;
  const items = ret.directIds.map((id) => pool.byId.get(id)).filter(Boolean);
  const substantive = items.filter((i) => i.category !== "skill");
  const skillOnly = items.filter((i) => i.category === "skill");
  const covered = /* @__PURE__ */ new Set();
  for (const item of items) {
    for (const t of extractCanonicalTerms(item.claim)) covered.add(t);
  }
  const required = req.canonicalTerms.map(canonicalize).filter(Boolean);
  const allCovered = required.length > 0 && required.every((t) => covered.has(t));
  if (!allCovered) return null;
  const needsDemonstration = req.category === "core_responsibility" || req.category === "experience" || req.category === "leadership";
  if (needsDemonstration && substantive.length === 0) return null;
  const cited = (substantive.length > 0 ? substantive : skillOnly).slice(0, 4);
  const label = required.map(canonicalLabel).join(", ");
  return {
    requirementId: req.id,
    analysisId: req.analysisId,
    status: "proven",
    evidenceIds: cited.map((i) => i.id),
    explanation: `${label} appears directly in your recorded experience: ` + cited.map((i) => `"${truncate(i.claim, 120)}" (${i.sourceLocation})`).join("; ") + ".",
    limitations: substantive.length === 0 ? ["Listed as a skill; the r\xE9sum\xE9 does not describe where it was applied."] : [],
    missingInformation: [],
    confidence: Math.min(0.95, 0.7 + 0.06 * cited.length + (substantive.length > 0 ? 0.1 : 0)),
    userCorrected: false
  };
}
function tryTransferEdge(req, ret, pool) {
  if (ret.orderedIds.length === 0) return null;
  const have = evidenceTerms(pool, ret.orderedIds);
  for (const term of req.canonicalTerms) {
    const edges = findTransferEdges(term, have);
    if (edges.length === 0) continue;
    const edge = edges[0];
    const cited = ret.orderedIds.map((id) => pool.byId.get(id)).filter(Boolean).filter((i) => extractCanonicalTerms(i.claim).some((t) => canonicalize(t) === edge.from)).slice(0, 3);
    if (cited.length === 0) continue;
    return {
      requirementId: req.id,
      analysisId: req.analysisId,
      status: "transferable",
      evidenceIds: cited.map((i) => i.id),
      explanation: `Your recorded ${canonicalLabel(edge.from)} work is related but not a direct match for ${canonicalLabel(edge.to)}: ` + cited.map((i) => `"${truncate(i.claim, 120)}" (${i.sourceLocation})`).join("; ") + ".",
      transferExplanation: `It transfers because the work involves ${edge.sharedCapability}.`,
      limitations: [capitalize(`${edge.limitation}.`)],
      missingInformation: [
        `Direct ${canonicalLabel(edge.to)} experience is not recorded in your profile.`
      ],
      confidence: Math.min(0.8, edge.strength),
      userCorrected: false
    };
  }
  return null;
}
function unresolved(req, reason) {
  return {
    requirementId: req.id,
    analysisId: req.analysisId,
    status: "needs_evidence",
    evidenceIds: [],
    explanation: reason,
    limitations: [],
    missingInformation: [
      `Nothing in your r\xE9sum\xE9 or Profile Intelligence data addresses "${truncate(req.normalizedText, 90)}".`,
      "This means Natively could not find it \u2014 not that you lack it."
    ],
    confidence: 0.5,
    userCorrected: false
  };
}
function buildBatchPrompt(batch, retrieved, pool) {
  const blocks = batch.map((req, i) => {
    const ret = retrieved.get(req.id);
    const items = (ret?.orderedIds ?? []).map((id) => pool.byId.get(id)).filter(Boolean);
    const evidenceLines = items.length > 0 ? items.map((e) => `  - [${e.id}] (${e.category}, from ${e.sourceLocation}) ${truncate(e.claim, 320)}`).join("\n") : "  (no candidate evidence was retrieved for this requirement)";
    return `REQUIREMENT ${i + 1}
id: ${req.id}
category: ${req.category}
priority: ${req.priority}
job description says: "${truncate(req.originalText, 400)}"
interpreted as: ${req.normalizedText}
CANDIDATE EVIDENCE AVAILABLE:
${evidenceLines}`;
  }).join("\n\n");
  return `You are assessing how a candidate's recorded experience relates to specific job requirements. The candidate has already been invited to interview.

For EACH requirement below, choose exactly one status:

- "proven": the listed evidence directly and clearly establishes the requirement.
- "transferable": the evidence demonstrates a related capability but is not a direct match. You MUST state what capability is genuinely shared AND what the evidence does not establish.
- "needs_evidence": the listed evidence does not establish the requirement.

ABSOLUTE RULES:
1. You may ONLY cite evidence ids that appear in the list for that requirement. Never invent an id.
2. Never assert anything about the candidate that is not in the listed evidence \u2014 no assumed skills, metrics, scale, seniority, leadership, certifications, employer names, or locations.
3. If the evidence does not establish the requirement, return "needs_evidence". Do NOT conclude the candidate lacks the skill \u2014 you are only reporting what the record shows.
4. Do not mark something "transferable" merely because the words are semantically similar. A generic soft skill is not transferable evidence for a specific technical requirement. If the connection is weak or generic, return "needs_evidence".
5. Explanations must be specific to THIS candidate's evidence. Never write "your experience is relevant", "this aligns well", or "you appear to be a good match".
6. "limitations" is REQUIRED and non-empty when status is "transferable".

Return a JSON array, one element per requirement, in the same order:
[
  {
    "id": "<the requirement id>",
    "status": "proven" | "transferable" | "needs_evidence",
    "evidence_ids": ["ev_..."],
    "explanation": "one or two precise sentences naming the specific evidence",
    "transfer_explanation": "only when transferable \u2014 what capability is genuinely shared",
    "limitations": ["what the evidence does NOT establish"],
    "missing_information": ["what the candidate could supply that would change this"],
    "confidence": 0.0-1.0
  }
]

${blocks}

Return ONLY the JSON array.`;
}
function truncate(s, n) {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : `${t.slice(0, n - 1)}\u2026`;
}
function capitalize(s) {
  return s.length === 0 ? s : s[0].toUpperCase() + s.slice(1);
}
function coerceStatusFromLlm(raw) {
  const s = String(raw ?? "").toLowerCase().trim();
  if (s === "proven" || s === "transferable" || s === "needs_evidence") return s;
  return null;
}
async function assessBatch(batch, ctx) {
  const out = /* @__PURE__ */ new Map();
  if (!ctx.generateContentFn) return out;
  const raw = await callWithTimeout(
    () => ctx.generateContentFn([{ text: buildBatchPrompt(batch, ctx.retrieved, ctx.pool) }]),
    ASSESS_TIMEOUT_MS
  );
  const parsed = extractJSONArray(raw);
  for (const item of Array.isArray(parsed) ? parsed : []) {
    const id = String(item?.id ?? "").trim();
    const req = batch.find((r) => r.id === id);
    if (!req) continue;
    const status = coerceStatusFromLlm(item?.status);
    if (!status) continue;
    const allowed = new Set(ctx.retrieved.get(req.id)?.orderedIds ?? []);
    const evidenceIds = (Array.isArray(item?.evidence_ids) ? item.evidence_ids : []).map((x) => String(x ?? "").trim()).filter((x) => allowed.has(x));
    const limitations = (Array.isArray(item?.limitations) ? item.limitations : []).map((x) => String(x ?? "").trim()).filter(Boolean);
    const missing = (Array.isArray(item?.missing_information) ? item.missing_information : []).map((x) => String(x ?? "").trim()).filter(Boolean);
    const confidence = Number.isFinite(Number(item?.confidence)) ? Math.min(1, Math.max(0, Number(item.confidence))) : 0.5;
    out.set(req.id, {
      requirementId: req.id,
      analysisId: req.analysisId,
      status,
      evidenceIds,
      explanation: String(item?.explanation ?? "").trim(),
      transferExplanation: String(item?.transfer_explanation ?? "").trim() || void 0,
      limitations,
      missingInformation: missing,
      confidence,
      userCorrected: false
    });
  }
  return out;
}
async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length).fill(null);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    for (; ; ) {
      const i = cursor++;
      if (i >= items.length) return;
      try {
        results[i] = await fn(items[i]);
      } catch (e) {
        console.warn("[RoleInsight/Assessor] Batch failed:", e?.message);
        results[i] = null;
      }
    }
  });
  await Promise.all(workers);
  return results;
}
async function assessRequirements(ctx) {
  const assessments = /* @__PURE__ */ new Map();
  const needsLlm = [];
  let deterministic = 0;
  for (const req of ctx.requirements) {
    if (req.excluded) continue;
    if (req.hardGate) continue;
    const ret = ctx.retrieved.get(req.id);
    if (!ret || ret.orderedIds.length === 0) {
      assessments.set(req.id, unresolved(
        req,
        "No supporting evidence was found in your r\xE9sum\xE9 or Profile Intelligence data."
      ));
      deterministic++;
      continue;
    }
    const direct = tryDirectProven(req, ret, ctx.pool);
    if (direct) {
      assessments.set(req.id, direct);
      deterministic++;
      continue;
    }
    const transfer = tryTransferEdge(req, ret, ctx.pool);
    if (transfer) {
      assessments.set(req.id, transfer);
      deterministic++;
      continue;
    }
    needsLlm.push(req);
  }
  const batches = [];
  for (let i = 0; i < needsLlm.length; i += BATCH_SIZE) {
    batches.push(needsLlm.slice(i, i + BATCH_SIZE));
  }
  let failedBatches = 0;
  if (batches.length > 0 && ctx.generateContentFn) {
    const results = await mapWithConcurrency(batches, BATCH_CONCURRENCY, (b) => assessBatch(b, ctx));
    results.forEach((res, i) => {
      if (!res) {
        failedBatches++;
        return;
      }
      for (const [id, a] of res) assessments.set(id, a);
      for (const req of batches[i]) {
        if (!assessments.has(req.id)) {
          assessments.set(req.id, unresolved(
            req,
            "This requirement could not be assessed against your evidence in this run."
          ));
        }
      }
    });
  }
  for (const req of needsLlm) {
    if (assessments.has(req.id)) continue;
    assessments.set(req.id, unresolved(
      req,
      "Evidence was retrieved but could not be evaluated \u2014 the analysis model was unavailable."
    ));
  }
  const finalized = [];
  for (const req of ctx.requirements) {
    const a = assessments.get(req.id);
    if (!a) continue;
    if (req.priority === "preferred") {
      finalized.push({
        ...a,
        status: "preferred",
        preferredSubStatus: a.status === "proven" ? "proven" : a.status === "transferable" ? "transferable" : "unknown"
      });
    } else {
      finalized.push(a);
    }
  }
  return { assessments: finalized, deterministicCount: deterministic, failedBatches };
}
function assignSeverity(req, assessment, hasAdjacentEvidence) {
  const reasons = [];
  if (req.priority === "preferred") {
    return {
      severity: "preferred",
      rationale: "Listed as a preferred qualification, not a requirement."
    };
  }
  let level;
  if (req.mandatory && req.priority === "critical") {
    level = "critical";
    reasons.push("Stated as a mandatory qualification.");
  } else if (req.priority === "critical") {
    level = "critical";
    reasons.push("Central to multiple core responsibilities.");
  } else if (req.priority === "important") {
    level = "important";
    reasons.push("Appears in the role's core requirements.");
  } else {
    level = "minor";
    reasons.push("Mentioned once and not tied to a core responsibility.");
  }
  if (req.mandatory && level !== "critical") {
    reasons.push("The job description states it as required.");
  } else if (!req.mandatory) {
    reasons.push("Not stated as a mandatory qualification.");
  }
  if (hasAdjacentEvidence) {
    reasons.push("Adjacent experience exists in your profile.");
    if (level === "important") level = "minor";
    else if (level === "critical" && !req.mandatory) level = "important";
  }
  if (assessment.status === "needs_evidence") {
    reasons.push("No direct evidence found \u2014 this may be a recording gap rather than a skill gap.");
  }
  return { severity: level, rationale: reasons.join(" ") };
}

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

// premium/electron/knowledge/roleInsight/AssessmentValidator.ts
var GENERIC_PHRASES = [
  /\byour experience is relevant\b/i,
  /\bthis (skill )?aligns( well)?\b/i,
  /\byou (appear to be|seem to be|are) a (good|strong|great) (match|fit)\b/i,
  /\bstrong (candidate|match|fit)\b/i,
  /\bclosely (aligns|matches|related)\b/i,
  /\bhighly relevant\b/i,
  /\bdemonstrates? (strong|excellent|good) (skills|ability)\b/i,
  /\bwell[- ]suited\b/i
];
var UNSUPPORTED_ASSERTIONS = [
  /\byou (are|have been|remain)\b[^.]{0,40}\b(certified|authorized|eligible|cleared)\b/i,
  /\byou (hold|possess|have)\b[^.]{0,40}\b(visa|clearance|licence|license|certification|work authorization)\b/i,
  /\byou (live|reside|are based) in\b/i,
  /\byou managed \d+/i,
  /\byou (are|were) (a )?(us|u\.s\.|american|eu|uk) citizen\b/i
];
function isGeneric(text) {
  return GENERIC_PHRASES.some((re) => re.test(text));
}
function downgrade(a, req, reason, extraMissing) {
  return {
    ...a,
    status: "needs_evidence",
    // The original conclusion is preserved, never silently discarded — the
    // spec requires corrections be auditable and this is a correction.
    originalStatus: a.originalStatus ?? a.status,
    evidenceIds: [],
    explanation: reason,
    transferExplanation: void 0,
    limitations: [],
    missingInformation: Array.from(/* @__PURE__ */ new Set([...a.missingInformation, extraMissing])),
    confidence: Math.min(a.confidence, 0.4)
  };
}
function validateAssessments(requirements, assessments, pool, deterministicIds = /* @__PURE__ */ new Set()) {
  const reqById = new Map(requirements.map((r) => [r.id, r]));
  const violations = [];
  const out = [];
  for (const a of assessments) {
    const req = reqById.get(a.requirementId);
    if (!req) {
      violations.push(`Assessment for unknown requirement ${a.requirementId} dropped.`);
      continue;
    }
    if (a.userCorrected) {
      out.push(a);
      continue;
    }
    let current = a;
    if (deterministicIds.has(a.requirementId) || reqById.get(a.requirementId)?.hardGate) {
      const resolved = current.evidenceIds.filter((id) => pool.byId.has(id));
      if (resolved.length !== current.evidenceIds.length) {
        violations.push(`${a.requirementId}: dropped unresolvable hard-gate citation(s).`);
      }
      out.push({ ...current, evidenceIds: resolved });
      continue;
    }
    const known = current.evidenceIds.filter((id) => pool.byId.has(id));
    if (known.length !== current.evidenceIds.length) {
      violations.push(
        `${req.id}: dropped ${current.evidenceIds.length - known.length} citation(s) that do not resolve to stored evidence.`
      );
      current = { ...current, evidenceIds: known };
    }
    if ((current.status === "proven" || current.status === "transferable") && current.evidenceIds.length === 0) {
      violations.push(`${req.id}: "${current.status}" cited no stored evidence \u2014 downgraded to needs_evidence.`);
      out.push(downgrade(
        current,
        req,
        "Natively could not tie a conclusion here back to specific evidence in your profile, so this is left unresolved rather than assumed.",
        `Confirm whether you have experience with "${req.normalizedText}".`
      ));
      continue;
    }
    if (current.status === "preferred" && (current.preferredSubStatus === "proven" || current.preferredSubStatus === "transferable") && current.evidenceIds.length === 0) {
      violations.push(`${req.id}: preferred sub-status claimed support with no citation \u2014 reset to unknown.`);
      current = { ...current, preferredSubStatus: "unknown" };
    }
    if (current.status === "transferable") {
      const hasTransfer = (current.transferExplanation ?? "").trim().length >= 20;
      const hasLimit = current.limitations.some((l) => l.trim().length >= 12);
      if (!hasTransfer || !hasLimit) {
        violations.push(`${req.id}: transferable without ${!hasTransfer ? "a transfer explanation" : "a stated limitation"} \u2014 downgraded.`);
        out.push(downgrade(
          current,
          req,
          "Related experience was found, but Natively could not state precisely what transfers and what it does not \u2014 so this is left unresolved rather than overclaimed.",
          `Describe how your experience relates to "${req.normalizedText}".`
        ));
        continue;
      }
    }
    if (current.status === "proven" || current.status === "transferable") {
      const blob = `${current.explanation} ${current.transferExplanation ?? ""}`;
      if (isGeneric(blob) || current.explanation.trim().length < 25) {
        violations.push(`${req.id}: explanation was generic or empty \u2014 downgraded.`);
        out.push(downgrade(
          current,
          req,
          "Natively could not produce a specific, evidence-grounded explanation for this requirement, so it is left unresolved.",
          `Confirm whether you have experience with "${req.normalizedText}".`
        ));
        continue;
      }
    }
    const assertion = UNSUPPORTED_ASSERTIONS.find((re) => re.test(current.explanation));
    if (assertion) {
      violations.push(`${req.id}: explanation asserted an unverifiable personal status \u2014 downgraded.`);
      out.push(downgrade(
        current,
        req,
        "The explanation for this requirement made a claim about your status that your profile does not establish, so it has been withheld.",
        `Confirm your status for "${req.normalizedText}".`
      ));
      continue;
    }
    if (current.status === "confirmed_gap") {
      violations.push(`${req.id}: confirmed_gap without a user confirmation \u2014 downgraded.`);
      out.push(downgrade(
        current,
        req,
        "This is recorded as unresolved because it was never confirmed with you.",
        `Confirm whether you have experience with "${req.normalizedText}".`
      ));
      continue;
    }
    if (current.status === "requirement_not_met" && !req.hardGate) {
      violations.push(`${req.id}: requirement_not_met on a non-gate requirement \u2014 downgraded.`);
      out.push(downgrade(
        current,
        req,
        "This is recorded as unresolved because it is not a verifiable eligibility condition.",
        `Confirm whether you have experience with "${req.normalizedText}".`
      ));
      continue;
    }
    if (current.status === "needs_evidence" && current.missingInformation.length === 0) {
      current = {
        ...current,
        missingInformation: [
          `Nothing in your profile addresses "${req.normalizedText}".`,
          "This means Natively could not find it \u2014 not that you lack it."
        ]
      };
    }
    out.push(current);
  }
  const covered = new Set(out.map((a) => a.requirementId));
  for (const req of requirements) {
    if (req.excluded || covered.has(req.id)) continue;
    violations.push(`${req.id}: no assessment produced \u2014 recorded as unresolved.`);
    out.push({
      requirementId: req.id,
      analysisId: req.analysisId,
      status: "needs_evidence",
      evidenceIds: [],
      explanation: "This requirement was not assessed in this run.",
      limitations: [],
      missingInformation: [`Re-run the analysis to assess "${req.normalizedText}".`],
      confidence: 0.3,
      userCorrected: false
    });
  }
  return { assessments: out, violations };
}
var MODEL_ORIGINABLE_STATUSES = /* @__PURE__ */ new Set(["proven", "transferable", "needs_evidence", "preferred"]);

// premium/electron/knowledge/roleInsight/JdSourceResolver.ts
var TRUNCATION_FLOOR_CHARS = 900;
function isHttpUrl(value) {
  try {
    const u = new URL(value.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}
function classifyAuthority(url, company) {
  let host = "";
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return "secondary";
  }
  const JOB_BOARDS = [
    "linkedin.com",
    "indeed.com",
    "glassdoor.com",
    "ziprecruiter.com",
    "monster.com",
    "dice.com",
    "wellfound.com",
    "angel.co",
    "builtin.com",
    "otta.com",
    "hired.com",
    "greenhouse.io",
    "lever.co",
    "ashbyhq.com",
    "workday.com",
    "myworkdayjobs.com",
    "smartrecruiters.com",
    "jobvite.com",
    "bamboohr.com",
    "workable.com",
    "recruitee.com"
  ];
  const companyToken = String(company ?? "").toLowerCase().replace(/\b(inc|llc|ltd|limited|corp|corporation|gmbh|co|plc|the)\b/g, "").replace(/[^a-z0-9]/g, "");
  const isCompanyHost = companyToken.length >= 3 && host.replace(/[^a-z0-9]/g, "").includes(companyToken);
  if (isCompanyHost) {
    return /\b(careers?|jobs?|join|work-with-us|opportunities)\b/.test(url.toLowerCase()) ? "official_careers" : "official_site";
  }
  if (JOB_BOARDS.some((b) => host.endsWith(b))) {
    const atsHosts = ["greenhouse.io", "lever.co", "ashbyhq.com", "myworkdayjobs.com", "smartrecruiters.com", "workable.com"];
    if (atsHosts.some((b) => host.endsWith(b)) && companyToken.length >= 3 && url.toLowerCase().replace(/[^a-z0-9]/g, "").includes(companyToken)) {
      return "official_careers";
    }
    return "job_board";
  }
  if (/\b(docs?|documentation|developer)\b/.test(host)) return "documentation";
  return "secondary";
}
var AUTHORITY_RANK = {
  official_careers: 0,
  official_site: 1,
  documentation: 2,
  job_board: 3,
  secondary: 4
};
function nowIso() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
async function resolveFromUrl(url, provider, company) {
  if (!isHttpUrl(url)) return null;
  if (!provider || typeof provider.extractUrl !== "function") {
    console.warn("[RoleInsight/JdSource] No extraction-capable search provider configured for job URL.");
    return null;
  }
  const extracted = await provider.extractUrl(url);
  if (!extracted || extracted.content.trim().length < 200) {
    return null;
  }
  const authority = classifyAuthority(url, company);
  return {
    text: extracted.content,
    origin: url,
    sourceKind: "job_url",
    officialVerified: authority === "official_careers" || authority === "official_site",
    externalSources: [{
      url,
      title: extracted.title || url,
      retrievedAt: nowIso(),
      authority,
      snippet: extracted.content.slice(0, 400),
      purpose: "Job description text extracted from the supplied job URL."
    }],
    unavailableVerifications: []
  };
}
async function verifyAgainstOfficialPosting(args) {
  const { jdText, title, company, location, provider, allowRecovery } = args;
  const unavailable = [];
  const sources = [];
  const looksTruncated = jdText.trim().length < TRUNCATION_FLOOR_CHARS;
  if (!provider) {
    unavailable.push("The job posting could not be verified against an official source \u2014 no web-search key is configured.");
    if (looksTruncated) {
      unavailable.push("The supplied job description looks incomplete and could not be recovered.");
    }
    return { externalSources: [], unavailableVerifications: unavailable, officialVerified: false, recoveredText: null };
  }
  if (!title && !company) {
    unavailable.push("The job description did not name a title or company, so it could not be verified against an official posting.");
    return { externalSources: [], unavailableVerifications: unavailable, officialVerified: false, recoveredText: null };
  }
  const query = [company, title, "careers job posting"].filter(Boolean).join(" ");
  let results = [];
  try {
    results = await provider.search(query, 6);
  } catch (e) {
    console.warn("[RoleInsight/JdSource] Verification search failed:", e?.message);
  }
  if (results.length === 0) {
    unavailable.push("The official posting could not be located, so the role title and location were not verified.");
    if (looksTruncated) {
      unavailable.push("The supplied job description looks incomplete and could not be recovered.");
    }
    return { externalSources: [], unavailableVerifications: unavailable, officialVerified: false, recoveredText: null };
  }
  const ranked = results.map((r) => ({ ...r, authority: classifyAuthority(r.link, company) })).sort((a, b) => AUTHORITY_RANK[a.authority] - AUTHORITY_RANK[b.authority]);
  const best = ranked[0];
  const officialVerified = best.authority === "official_careers" || best.authority === "official_site";
  const blob = `${best.title} ${best.snippet}`.toLowerCase();
  const titleConfirmed = !!title && blob.includes(title.toLowerCase().split(/[,(]/)[0].trim());
  const locationConfirmed = !!location && blob.includes(location.toLowerCase().split(/[,(]/)[0].trim());
  const confirmations = [];
  if (titleConfirmed) confirmations.push("role title");
  if (locationConfirmed) confirmations.push("location");
  sources.push({
    url: best.link,
    title: best.title,
    retrievedAt: nowIso(),
    authority: best.authority,
    snippet: best.snippet.slice(0, 400),
    purpose: confirmations.length > 0 ? `Confirmed the ${confirmations.join(" and ")} against this posting.` : "Located as the closest matching public posting; it did not confirm the title or location."
  });
  if (!titleConfirmed && title) {
    unavailable.push(`The role title "${title}" could not be confirmed against a public posting.`);
  }
  if (!locationConfirmed && location) {
    unavailable.push(`The location "${location}" could not be confirmed against a public posting.`);
  }
  let recoveredText = null;
  if (looksTruncated && allowRecovery && typeof provider.extractUrl === "function") {
    const extracted = await provider.extractUrl(best.link);
    if (extracted && extracted.content.length > jdText.length * 1.5) {
      recoveredText = extracted.content;
      sources.push({
        url: best.link,
        title: extracted.title || best.title,
        retrievedAt: nowIso(),
        authority: best.authority,
        snippet: extracted.content.slice(0, 400),
        purpose: "Recovered the fuller job-description text after the supplied version appeared truncated."
      });
    } else {
      unavailable.push("The supplied job description looks incomplete and a fuller version could not be recovered.");
    }
  } else if (looksTruncated) {
    unavailable.push("The supplied job description looks incomplete and could not be recovered.");
  }
  return { externalSources: sources, unavailableVerifications: unavailable, officialVerified, recoveredText };
}

// premium/electron/knowledge/roleInsight/RoleInsightEngine.ts
var PROGRESS_STAGE_LABELS = {
  reading_job_description: "Reading job description",
  structuring_requirements: "Structuring requirements",
  finding_profile_evidence: "Finding profile evidence",
  evaluating_transferable_experience: "Evaluating transferable experience",
  validating_conclusions: "Validating conclusions",
  preparing_role_insight: "Preparing Role Insight"
};
var AnalysisCancelledError = class extends Error {
  constructor() {
    super("Role Insight analysis was cancelled");
    this.name = "AnalysisCancelledError";
  }
};
var MissingSourceError = class extends Error {
  constructor(missing) {
    super(`Missing required source: ${missing.join(", ")}`);
    this.missing = missing;
    this.name = "MissingSourceError";
  }
  missing;
};
function fingerprintResume(doc) {
  if (!doc) return "none";
  return fingerprint(doc.raw_text ?? "", JSON.stringify(doc.structured_data ?? {}));
}
function fingerprintJd(doc, overrideText) {
  if (overrideText) return fingerprint(overrideText);
  if (!doc) return "none";
  return fingerprint(doc.raw_text ?? "", JSON.stringify(doc.structured_data ?? {}));
}
function fingerprintProfile(nodes) {
  let maxId = 0;
  let space = "";
  for (const n of nodes) {
    if (n.id != null && n.id > maxId) maxId = n.id;
    if (!space && n.embedding_space) space = n.embedding_space;
  }
  return fingerprint(nodes.length, maxId, space);
}
var RoleInsightEngine = class {
  constructor(deps) {
    this.deps = deps;
  }
  deps;
  checkCancelled() {
    if (this.deps.isCancelled?.()) throw new AnalysisCancelledError();
  }
  async stage(trace, failed, name, fn, fallback, detail) {
    this.checkCancelled();
    const traceId = (0, import_node_crypto2.randomUUID)().slice(0, 8);
    const started = Date.now();
    try {
      const result = await fn();
      trace.push({
        stage: name,
        status: "ok",
        durationMs: Date.now() - started,
        detail: detail?.(),
        traceId
      });
      return result;
    } catch (e) {
      if (e instanceof AnalysisCancelledError) throw e;
      console.error(`[RoleInsight] Stage "${name}" failed (trace ${traceId}):`, e?.message);
      trace.push({
        stage: name,
        status: "failed",
        durationMs: Date.now() - started,
        detail: e?.message ? String(e.message).slice(0, 300) : "unknown error",
        traceId
      });
      failed.push(name);
      return fallback;
    }
  }
  async run(options = {}) {
    const trace = [];
    const failedStages = [];
    const analysisId = `ri_${(0, import_node_crypto2.randomUUID)().replace(/-/g, "").slice(0, 20)}`;
    const resumeDoc = this.deps.getResumeDoc();
    const jdDoc = this.deps.getJdDoc();
    const missing = [];
    if (!resumeDoc) missing.push("resume");
    if (!jdDoc && !options.jobUrl) missing.push("job_description");
    if (missing.length > 0) throw new MissingSourceError(missing);
    const resume = resumeDoc?.structured_data ?? null;
    const jd = jdDoc?.structured_data ?? null;
    const nodes = this.deps.getNodes();
    const provider = safeCall(() => this.deps.getSearchProvider(), null);
    this.deps.onProgress?.("reading_job_description");
    let jdText = (jdDoc?.raw_text ?? "").trim();
    let jdOrigin = jdDoc?.source_uri ?? "";
    let jdSourceKind = jdDoc ? "uploaded_file" : "unknown";
    let externalSources = [];
    let unavailableVerifications = [];
    let officialVerified = false;
    if (options.jobUrl) {
      const resolved = await this.stage(
        trace,
        failedStages,
        "resolve_jd_from_url",
        () => resolveFromUrl(options.jobUrl, provider, jd?.company ?? ""),
        null
      );
      if (resolved) {
        jdText = resolved.text;
        jdOrigin = resolved.origin;
        jdSourceKind = resolved.sourceKind;
        externalSources = resolved.externalSources;
        officialVerified = resolved.officialVerified;
      } else {
        unavailableVerifications.push(
          "The job URL could not be read. The analysis used the job description already stored in Profile Intelligence."
        );
      }
    }
    if (!jdText && jd) {
      jdText = reconstructJdText(jd);
      unavailableVerifications.push(
        "The original job-description text was not stored, so requirements were read from the extracted summary. Re-upload the job description for exact wording."
      );
    }
    if (!jdText) throw new MissingSourceError(["job_description"]);
    if (!options.skipExternalVerification) {
      const verification = await this.stage(
        trace,
        failedStages,
        "verify_official_posting",
        () => verifyAgainstOfficialPosting({
          jdText,
          title: jd?.title ?? "",
          company: jd?.company ?? "",
          location: jd?.location && jd.location !== "Unknown Location" ? jd.location : "",
          provider,
          allowRecovery: jdSourceKind !== "job_url"
        }),
        { externalSources: [], unavailableVerifications: [], officialVerified: false, recoveredText: null }
      );
      externalSources = [...externalSources, ...verification.externalSources];
      unavailableVerifications = [...unavailableVerifications, ...verification.unavailableVerifications];
      officialVerified = officialVerified || verification.officialVerified;
      if (verification.recoveredText) jdText = verification.recoveredText;
    } else {
      trace.push({ stage: "verify_official_posting", status: "skipped", durationMs: 0, traceId: (0, import_node_crypto2.randomUUID)().slice(0, 8) });
    }
    this.deps.onProgress?.("structuring_requirements");
    const extraction = await this.stage(
      trace,
      failedStages,
      "extract_requirements",
      () => extractRequirements(jdText, this.deps.generateContentFn),
      { requirements: [], mode: "heuristic", truncated: false, unanchoredCount: 0 }
    );
    trace[trace.length - 1].detail = `${extraction.requirements.length} raw \xB7 mode=${extraction.mode}${extraction.truncated ? " \xB7 truncated" : ""}${extraction.unanchoredCount > 0 ? ` \xB7 ${extraction.unanchoredCount} unanchored` : ""}`;
    const normalized = await this.stage(
      trace,
      failedStages,
      "normalize_requirements",
      () => normalizeRequirements(extraction.requirements),
      { requirements: extraction.requirements, consolidatedCount: 0 }
    );
    trace[trace.length - 1].detail = `${normalized.requirements.length} final \xB7 ${normalized.consolidatedCount} consolidated`;
    const requirements = normalized.requirements.map((r, i) => ({
      ...r,
      id: `rq_${analysisId.slice(3, 11)}_${i.toString(36)}`,
      analysisId
    }));
    this.deps.onProgress?.("finding_profile_evidence");
    const pool = await this.stage(
      trace,
      failedStages,
      "build_evidence_pool",
      () => buildEvidencePool(analysisId, resume, nodes),
      buildEvidencePool(analysisId, null, [])
    );
    trace[trace.length - 1].detail = `${pool.items.length} evidence items \xB7 ${pool.allTerms.size} distinct capabilities`;
    const retrieved = /* @__PURE__ */ new Map();
    await this.stage(trace, failedStages, "retrieve_evidence", async () => {
      const queue = requirements.filter((r) => !r.hardGate);
      const CONCURRENCY = 4;
      let cursor = 0;
      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
        for (; ; ) {
          const i = cursor++;
          if (i >= queue.length) return;
          this.checkCancelled();
          const req = queue[i];
          retrieved.set(req.id, await retrieveForRequirement(
            req,
            pool,
            nodes,
            this.deps.embedFn,
            this.deps.getEmbeddingSpaceKey?.() ?? null
          ));
        }
      }));
      return true;
    }, false);
    trace[trace.length - 1].detail = `${retrieved.size} requirements searched`;
    this.deps.onProgress?.("evaluating_transferable_experience");
    const outcome = await this.stage(
      trace,
      failedStages,
      "assess_requirements",
      () => assessRequirements({
        requirements,
        retrieved,
        pool,
        generateContentFn: this.deps.generateContentFn
      }),
      { assessments: [], deterministicCount: 0, failedBatches: 0 }
    );
    trace[trace.length - 1].detail = `${outcome.assessments.length} assessed \xB7 ${outcome.deterministicCount} without a model call${outcome.failedBatches > 0 ? ` \xB7 ${outcome.failedBatches} batch(es) failed` : ""}`;
    if (outcome.failedBatches > 0 && !failedStages.includes("assess_requirements")) {
      failedStages.push("assess_requirements");
    }
    const gates = await this.stage(
      trace,
      failedStages,
      "evaluate_hard_gates",
      () => evaluateHardGates(requirements, resume, pool),
      { checks: [], status: "not_applicable" }
    );
    trace[trace.length - 1].detail = `${gates.checks.length} condition(s) \xB7 ${gates.status}`;
    const gateAssessments = gates.checks.map((check) => {
      const status = check.state === "not_met" ? "requirement_not_met" : check.state === "met" || check.state === "likely_met" ? "proven" : "needs_evidence";
      return {
        requirementId: check.requirementId,
        analysisId,
        status,
        evidenceIds: check.evidenceIds,
        explanation: check.detail,
        limitations: check.state === "likely_met" ? ["Natively inferred this from your r\xE9sum\xE9; it has not been confirmed by you."] : [],
        missingInformation: status === "needs_evidence" ? ["Confirm this condition so it can be resolved \u2014 Natively cannot verify it from your profile."] : [],
        confidence: check.state === "met" ? 0.9 : check.state === "likely_met" ? 0.6 : 0.5,
        userCorrected: false
      };
    });
    const gateById = new Map(gateAssessments.map((a) => [a.requirementId, a]));
    outcome.assessments = [
      ...outcome.assessments.filter((a) => !gateById.has(a.requirementId)),
      ...gateAssessments
    ];
    this.deps.onProgress?.("validating_conclusions");
    const validated = await this.stage(
      trace,
      failedStages,
      "validate_conclusions",
      () => validateAssessments(requirements, outcome.assessments, pool, new Set(gateById.keys())),
      { assessments: outcome.assessments, violations: [] }
    );
    trace[trace.length - 1].detail = validated.violations.length > 0 ? `${validated.violations.length} conclusion(s) downgraded` : "all conclusions cite stored evidence";
    if (validated.violations.length > 0) {
      console.warn("[RoleInsight] Validator corrections:", validated.violations.slice(0, 10));
    }
    const reqById = new Map(requirements.map((r) => [r.id, r]));
    const assessments = validated.assessments.map((a) => {
      const req = reqById.get(a.requirementId);
      if (!req) return a;
      const isGap = a.status === "needs_evidence" || a.status === "confirmed_gap" || a.status === "requirement_not_met";
      if (!isGap) return a;
      const ret = retrieved.get(req.id);
      const hasAdjacent = !!ret && evidenceTerms(pool, ret.orderedIds).size > 0;
      const { severity, rationale } = assignSeverity(req, a, hasAdjacent);
      return { ...a, severity, severityRationale: rationale };
    });
    this.deps.onProgress?.("preparing_role_insight");
    const resumeHeuristic = resumeDoc?.structured_data?._extraction_mode === "heuristic";
    const coverageInput = {
      requirements,
      assessments,
      extractionMode: extraction.mode,
      jdTruncated: extraction.truncated,
      resumeHeuristic,
      profileNodeCount: nodes.filter((n) => n.source_type === "resume" /* RESUME */).length,
      failedStages
    };
    const coverage = calculateCoverage(coverageInput);
    const roleAlignment = deriveAlignment(coverage);
    const { confidence: evidenceConfidence, reasons: confidenceReasons } = deriveEvidenceConfidence(coverage, coverageInput);
    const sourceMeta = {
      resumeName: resume?.identity?.name ? `${resume.identity.name}'s r\xE9sum\xE9` : "Submitted r\xE9sum\xE9",
      resumeUpdatedAt: resumeDoc?.created_at ?? null,
      resumeOrigin: resumeDoc?.source_uri ?? "",
      resumeIsSubmitted: true,
      jdTitle: jd?.title ?? "",
      jdCompany: jd?.company ?? "",
      jdUpdatedAt: jdDoc?.created_at ?? null,
      jdOrigin,
      jdSourceKind,
      jdOfficialVerified: officialVerified,
      profileNodeCount: coverageInput.profileNodeCount,
      externalSources,
      unavailableVerifications
    };
    const analysis = {
      id: analysisId,
      resumeFingerprint: fingerprintResume(resumeDoc),
      // F6 (code review 2026-08-05): the override-text fingerprint is only
      // valid when the URL actually resolved. On a failed resolution
      // jdText falls back to the stored JD, and hashing that text alone
      // can never equal fingerprintJd(jdDoc)'s two-part hash — the report
      // was born "outdated", showed a spurious banner, and auto-refresh
      // immediately spent tokens replacing a seconds-old analysis.
      jdFingerprint: fingerprintJd(jdDoc, jdSourceKind === "job_url" ? jdText : void 0),
      profileFingerprint: fingerprintProfile(nodes),
      extractorVersion: REQUIREMENT_EXTRACTOR_VERSION,
      matcherVersion: REQUIREMENT_MATCHER_VERSION,
      roleAlignment,
      evidenceConfidence,
      hardGateStatus: gates.status,
      summary: buildSummary(roleAlignment, coverage, gates.status, jd?.title ?? ""),
      confidenceReasons,
      coverage,
      hardGates: gates.checks,
      sourceMeta,
      stageTrace: trace,
      status: failedStages.length === 0 ? "complete" : requirements.length > 0 ? "partial" : "failed",
      failedStages,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const citedIds = new Set(assessments.flatMap((a) => a.evidenceIds));
    for (const g of gates.checks) g.evidenceIds.forEach((id) => citedIds.add(id));
    const citedEvidence = pool.items.filter((i) => citedIds.has(i.id));
    this.deps.db.saveAnalysis(analysis);
    this.deps.db.saveRequirements(requirements);
    this.deps.db.saveEvidence(citedEvidence);
    this.deps.db.saveAssessments(assessments);
    this.deps.db.pruneAnalyses(20);
    return {
      analysis,
      requirements,
      assessments,
      evidence: citedEvidence,
      clarifications: buildClarifications(requirements, assessments),
      outdated: false,
      outdatedReasons: []
    };
  }
};
var PRIORITY_LABEL = {
  critical: "Critical",
  important: "Important",
  supporting: "Supporting",
  preferred: "Preferred"
};
function buildClarifications(requirements, assessments) {
  const byId = new Map(assessments.map((a) => [a.requirementId, a]));
  const out = [];
  for (const req of requirements) {
    if (req.excluded) continue;
    const a = byId.get(req.id);
    if (!a || a.status !== "needs_evidence") continue;
    if (req.priority === "supporting" || req.priority === "preferred") continue;
    if (a.userCorrected) continue;
    const known = a.evidenceIds.length > 0 || a.missingInformation.length > 1 && a.limitations.length > 0 ? a.explanation : "Nothing in your profile addresses this yet.";
    const isCondition = req.hardGate || (req.category === "education" || req.category === "certification") && req.mandatory;
    const subject = req.normalizedText.replace(/\.$/, "");
    out.push({
      requirementId: req.id,
      question: isCondition ? `${subject} \u2014 can you confirm this?` : `${subject} \u2014 have you done this?`,
      knownContext: known,
      missingContext: a.missingInformation[0] ?? "No supporting evidence was found.",
      impactStatement: isCondition ? "Confirming this resolves one mandatory condition. Mandatory conditions are tracked separately and never affect requirement coverage." : `Answering this could change one ${PRIORITY_LABEL[req.priority]} requirement from Needs Evidence to Proven or Transferable.`,
      priority: req.priority,
      isCondition
    });
  }
  out.sort((a, b) => (a.priority === "critical" ? 0 : 1) - (b.priority === "critical" ? 0 : 1));
  return out.slice(0, 8);
}
function safeCall(fn, fallback) {
  try {
    return fn();
  } catch {
    return fallback;
  }
}
function reconstructJdText(jd) {
  const parts = [];
  if (jd.title) parts.push(`# ${jd.title}`);
  if (jd.company) parts.push(`Company: ${jd.company}`);
  if (jd.location) parts.push(`Location: ${jd.location}`);
  if (jd.description_summary) parts.push(`
## Overview
${jd.description_summary}`);
  if (jd.responsibilities?.length) {
    parts.push(`
## Responsibilities
${jd.responsibilities.map((r) => `- ${r}`).join("\n")}`);
  }
  if (jd.requirements?.length) {
    parts.push(`
## Requirements
${jd.requirements.map((r) => `- ${r}`).join("\n")}`);
  }
  if (jd.nice_to_haves?.length) {
    parts.push(`
## Nice to have
${jd.nice_to_haves.map((r) => `- ${r}`).join("\n")}`);
  }
  if (jd.technologies?.length) {
    parts.push(`
## Technologies
${jd.technologies.map((t) => `- ${t}`).join("\n")}`);
  }
  return parts.join("\n");
}

// premium/electron/knowledge/roleInsight/RoleInsightService.ts
var import_node_crypto3 = require("node:crypto");
var RoleInsightService = class {
  constructor(deps) {
    this.deps = deps;
  }
  deps;
  analysing = false;
  stage = null;
  cancelled = false;
  runToken = 0;
  lastError = null;
  // ── Status / outdated detection ──────────────────────────────────────────
  /**
   * Compare the stored analysis's fingerprints against the live sources.
   * Returns the specific drifts, because "outdated" alone is not actionable —
   * the user needs to know WHICH source changed.
   */
  detectOutdated(analysis) {
    if (!analysis) return { outdated: false, reasons: [] };
    const reasons = [];
    if (fingerprintResume(this.deps.getResumeDoc()) !== analysis.resumeFingerprint) {
      reasons.push("Your r\xE9sum\xE9 has changed since this analysis ran.");
    }
    if (analysis.sourceMeta?.jdSourceKind !== "job_url" && fingerprintJd(this.deps.getJdDoc()) !== analysis.jdFingerprint) {
      reasons.push("The job description has changed since this analysis ran.");
    }
    if (fingerprintProfile(this.deps.getNodes()) !== analysis.profileFingerprint) {
      reasons.push("Your Profile Intelligence data has changed since this analysis ran.");
    }
    if (analysis.extractorVersion !== REQUIREMENT_EXTRACTOR_VERSION || analysis.matcherVersion !== REQUIREMENT_MATCHER_VERSION) {
      reasons.push("Natively's analysis method has been updated since this analysis ran.");
    }
    return { outdated: reasons.length > 0, reasons };
  }
  getStatus() {
    const resumeDoc = this.deps.getResumeDoc();
    const jdDoc = this.deps.getJdDoc();
    const analysis = safe(() => this.deps.db.getLatestAnalysis(), null);
    const { outdated, reasons } = this.detectOutdated(analysis);
    const jd = jdDoc?.structured_data ?? {};
    const resume = resumeDoc?.structured_data ?? {};
    return {
      hasResume: !!resumeDoc,
      hasJobDescription: !!jdDoc,
      hasAnalysis: !!analysis,
      analysing: this.analysing,
      stage: this.stage,
      outdated,
      outdatedReasons: reasons,
      resumeName: resume?.identity?.name ? `${resume.identity.name}'s r\xE9sum\xE9` : "Submitted r\xE9sum\xE9",
      jdTitle: jd?.title ?? "",
      jdCompany: jd?.company ?? ""
    };
  }
  getLastError() {
    return this.lastError;
  }
  // ── Report loading ───────────────────────────────────────────────────────
  getReport(analysisId) {
    const analysis = analysisId ? this.deps.db.getAnalysis(analysisId) : this.deps.db.getLatestAnalysis();
    if (!analysis) return null;
    const { outdated, reasons } = this.detectOutdated(analysis);
    const requirements = this.deps.db.getRequirements(analysis.id);
    const assessments = this.deps.db.getAssessments(analysis.id);
    return {
      analysis,
      requirements,
      assessments,
      evidence: this.deps.db.getEvidence(analysis.id),
      clarifications: buildClarifications(requirements, assessments),
      outdated,
      outdatedReasons: reasons
    };
  }
  listHistory(limit = 20) {
    return this.deps.db.listAnalyses(limit).map((a) => ({
      id: a.id,
      createdAt: a.createdAt,
      roleAlignment: a.roleAlignment,
      evidenceConfidence: a.evidenceConfidence,
      status: a.status,
      jdTitle: a.sourceMeta?.jdTitle ?? "",
      jdCompany: a.sourceMeta?.jdCompany ?? ""
    }));
  }
  // ── Live-answer evidence ─────────────────────────────────────────────────
  /**
   * Evidence-grounded context for the LIVE interview answer path.
   *
   * Replaces GapAnalysisEngine's keyword pivots as the preferred source when a
   * fit/gap/behavioral question touches an at-risk requirement: instead of a
   * canned pivot_script, the model receives the assessed explanation, why the
   * adjacent experience transfers, and — critically — what it does NOT
   * establish, so a live answer inherits "never claim beyond the evidence".
   *
   * Deliberate gates, in order:
   *  · null when there is no analysis, or the analysis is OUTDATED — stale
   *    claims must never feed a live answer; the caller falls back.
   *  · matching is exact canonical-term intersection, or a full spaced-form
   *    substring. Nothing looser: the 2026-06-12 pivot regression came from
   *    injecting on any token overlap, bloating unrelated prompts.
   *  · only non-proven statuses. Proven experience is already injected by
   *    normal retrieval; the unique value here is the honesty layer.
   *  · capped at 2 requirements, fields truncated — prompt-size gate.
   */
  getLiveEvidence(question) {
    const analysis = safe(() => this.deps.db.getLatestAnalysis(), null);
    if (!analysis) return null;
    if (this.detectOutdated(analysis).outdated) return null;
    if (analysis.jdFingerprint !== fingerprintJd(this.deps.getJdDoc())) return null;
    const GENERIC = /* @__PURE__ */ new Set([
      "work",
      "team",
      "role",
      "company",
      "position",
      "job",
      "time",
      "tell",
      "skill",
      "skills",
      "build",
      "make",
      "handle",
      "good",
      "best",
      "help"
    ]);
    const qTerms = new Set(
      extractCanonicalTerms(question).map((t) => canonicalize(t)).filter((t) => !GENERIC.has(t))
    );
    const qLower = ` ${question.toLowerCase()} `;
    if (qTerms.size === 0) return null;
    const assessments = new Map(
      this.deps.db.getAssessments(analysis.id).map((a) => [a.requirementId, a])
    );
    const AT_RISK = /* @__PURE__ */ new Set(["transferable", "needs_evidence", "confirmed_gap", "requirement_not_met"]);
    const matched = [];
    for (const req of this.deps.db.getRequirements(analysis.id)) {
      if (req.excluded) continue;
      const a = assessments.get(req.id);
      if (!a || !AT_RISK.has(a.status)) continue;
      const terms = (req.canonicalTerms ?? []).map((t) => canonicalize(t)).filter((t) => t && !GENERIC.has(t));
      const hit = terms.some((t) => qTerms.has(t) || t.includes("_") && qLower.includes(` ${t.replace(/_/g, " ")} `));
      if (!hit) continue;
      const rank = a.status === "requirement_not_met" ? 0 : a.status === "confirmed_gap" ? 1 : a.status === "needs_evidence" ? 2 : 3;
      matched.push({ req, a, rank });
    }
    if (matched.length === 0) return null;
    matched.sort((x, y) => x.rank - y.rank);
    const clip = (t, n) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, n);
    const STATE_LABEL = {
      transferable: "related experience only",
      needs_evidence: "no recorded evidence",
      confirmed_gap: "confirmed no direct experience",
      requirement_not_met: "condition not met"
    };
    const lines = [
      "Ground any claim about these topics in the evidence below. Never assert experience beyond it; acknowledge honestly and pivot to the adjacent evidence."
    ];
    for (const { req, a } of matched.slice(0, 2)) {
      lines.push(`[${clip(req.normalizedText, 90)} \u2014 ${STATE_LABEL[a.status]}]`);
      if (a.explanation) lines.push(`Evidence: ${clip(a.explanation, 280)}`);
      if (a.transferExplanation) lines.push(`Transfers because: ${clip(a.transferExplanation, 200)}`);
      if (a.limitations?.length) lines.push(`Not established: ${clip(a.limitations.join(" "), 220)}`);
    }
    return `<role_fit_evidence>
${lines.join("\n")}
</role_fit_evidence>`;
  }
  // ── Auto-refresh ─────────────────────────────────────────────────────────
  /**
   * When the stored analysis no longer matches the live sources, re-run it in
   * the background instead of parking an "Out of date" banner on the user.
   *
   * Single-flight (isAnalysing guard) and at most ONE attempt per source
   * state: `lastAutoKey` remembers the fingerprint triple that was attempted,
   * so a failing analysis cannot loop — the next attempt happens only after
   * the sources change again or the user re-analyses by hand.
   */
  lastAutoKey = null;
  maybeAutoRefresh() {
    if (this.analysing) return false;
    const resumeDoc = this.deps.getResumeDoc();
    const jdDoc = this.deps.getJdDoc();
    if (!resumeDoc || !jdDoc) return false;
    const analysis = safe(() => this.deps.db.getLatestAnalysis(), null);
    if (!analysis) return false;
    if (!this.detectOutdated(analysis).outdated) return false;
    if (analysis.sourceMeta?.jdSourceKind === "job_url") return false;
    const key = [
      fingerprintResume(resumeDoc),
      fingerprintJd(jdDoc),
      fingerprintProfile(this.deps.getNodes())
    ].join("|");
    if (this.lastAutoKey === key) return false;
    this.lastAutoKey = key;
    console.log("[RoleInsight] Sources changed \u2014 refreshing analysis in the background");
    void this.analyse({}).catch(() => {
    });
    return true;
  }
  // ── Run ──────────────────────────────────────────────────────────────────
  isAnalysing() {
    return this.analysing;
  }
  /** Cooperative cancel: the in-flight run stops at its next stage boundary. */
  cancel() {
    if (!this.analysing) return;
    this.cancelled = true;
    console.log("[RoleInsight] Cancellation requested");
  }
  async analyse(options = {}) {
    if (this.analysing) this.cancel();
    const token = ++this.runToken;
    this.analysing = true;
    this.cancelled = false;
    this.stage = "reading_job_description";
    this.lastError = null;
    const engine = new RoleInsightEngine({
      ...this.deps,
      onProgress: (s) => {
        if (token === this.runToken) this.stage = s;
      },
      isCancelled: () => this.cancelled || token !== this.runToken
    });
    try {
      const report = await engine.run(options);
      return report;
    } catch (e) {
      if (e instanceof AnalysisCancelledError) throw e;
      if (e instanceof MissingSourceError) throw e;
      const diagnosticId = (0, import_node_crypto3.randomUUID)().slice(0, 8);
      console.error(`[RoleInsight] Analysis failed (diagnostic ${diagnosticId}):`, e);
      this.lastError = { message: e?.message ?? "Unknown error", diagnosticId };
      throw e;
    } finally {
      if (token === this.runToken) {
        this.analysing = false;
        this.stage = null;
      }
    }
  }
  // ── Corrections ──────────────────────────────────────────────────────────
  /**
   * Apply a user correction. The model's original conclusion is preserved on
   * the assessment (`originalStatus`) and the correction itself is appended to
   * an audit table — nothing is silently rewritten.
   */
  applyCorrection(args) {
    const { analysisId, requirementId, kind } = args;
    const analysis = this.deps.db.getAnalysis(analysisId);
    if (!analysis) return null;
    const assessments = this.deps.db.getAssessments(analysisId);
    const current = requirementId ? assessments.find((a) => a.requirementId === requirementId) ?? null : null;
    this.deps.db.addCorrection({
      id: `rc_${(0, import_node_crypto3.randomUUID)().replace(/-/g, "").slice(0, 16)}`,
      analysisId,
      requirementId,
      kind,
      detail: args.detail ?? args.evidenceText ?? "",
      previousStatus: current?.status ?? null,
      savedToProfile: false,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    switch (kind) {
      case "requirement_irrelevant":
        if (requirementId) this.deps.db.setRequirementExcluded(requirementId, true);
        break;
      case "requirement_restored":
        if (requirementId) this.deps.db.setRequirementExcluded(requirementId, false);
        break;
      case "reclassify_priority":
        if (requirementId && args.priority) {
          this.deps.db.setRequirementPriority(requirementId, args.priority, args.mandatory ?? false);
        }
        break;
      case "confirm_experience": {
        if (!current || !requirementId) break;
        const evidenceText = (args.evidenceText ?? "").trim();
        const confirmedReq = this.deps.db.getRequirements(analysisId).find((r) => r.id === requirementId);
        const isCondition = !!confirmedReq && (confirmedReq.hardGate || (confirmedReq.category === "education" || confirmedReq.category === "certification") && confirmedReq.mandatory);
        if (isCondition) {
          this.deps.db.saveAssessments([{
            ...current,
            status: "proven",
            originalStatus: current.originalStatus ?? current.status,
            userCorrected: true,
            explanation: evidenceText.length > 0 ? `You confirmed you meet this requirement: "${evidenceText}"` : "You confirmed you meet this requirement.",
            transferExplanation: void 0,
            limitations: [],
            missingInformation: [],
            confidence: 0.95,
            evidenceIds: current.evidenceIds
          }]);
          break;
        }
        const updated = {
          ...current,
          // A user-supplied narrative is direct evidence → proven.
          // A bare "yes" with no detail establishes that they have it
          // but not how, so it lands as transferable with the gap named.
          status: evidenceText.length >= 40 ? "proven" : "transferable",
          originalStatus: current.originalStatus ?? current.status,
          userCorrected: true,
          explanation: evidenceText.length >= 40 ? `You confirmed this and described it: "${evidenceText}"` : "You confirmed you have this experience.",
          transferExplanation: evidenceText.length >= 40 ? void 0 : "You confirmed the experience exists, so it counts as supported.",
          limitations: evidenceText.length >= 40 ? [] : ["You have not yet described the work, so its depth and scope are unrecorded."],
          missingInformation: evidenceText.length >= 40 ? [] : ["Add what happened, what you did, and the result to make this fully evidenced."],
          confidence: evidenceText.length >= 40 ? 0.9 : 0.7,
          evidenceIds: current.evidenceIds
        };
        this.deps.db.saveAssessments([updated]);
        break;
      }
      case "confirm_gap": {
        if (!current || !requirementId) break;
        this.deps.db.saveAssessments([{
          ...current,
          status: "confirmed_gap",
          originalStatus: current.originalStatus ?? current.status,
          userCorrected: true,
          explanation: "You confirmed you do not have this experience.",
          transferExplanation: void 0,
          limitations: [],
          missingInformation: [],
          confidence: 0.95
        }]);
        break;
      }
      case "evidence_unrelated": {
        if (!current || !args.evidenceId) break;
        const remaining = current.evidenceIds.filter((id) => id !== args.evidenceId);
        this.deps.db.saveAssessments([{
          ...current,
          evidenceIds: remaining,
          originalStatus: current.originalStatus ?? current.status,
          userCorrected: true,
          status: remaining.length === 0 ? "needs_evidence" : current.status,
          explanation: remaining.length === 0 ? "You marked the supporting evidence as unrelated, so this is unresolved again." : current.explanation,
          missingInformation: remaining.length === 0 ? ["Confirm whether you have this experience."] : current.missingInformation
        }]);
        break;
      }
      case "jd_misparsed":
      case "private_note":
        break;
    }
    this.recomputeSummary(analysisId);
    return this.getReport(analysisId);
  }
  /** Map a clarification answer onto the correction it implies. */
  answerClarification(args) {
    const { analysisId, requirementId, answer, detail } = args;
    switch (answer) {
      case "yes":
      case "partially":
        return this.applyCorrection({
          analysisId,
          requirementId,
          kind: "confirm_experience",
          evidenceText: detail,
          detail
        });
      case "no":
        return this.applyCorrection({ analysisId, requirementId, kind: "confirm_gap", detail });
      case "unsure":
      case "decline":
      default:
        this.deps.db.addCorrection({
          id: `rc_${(0, import_node_crypto3.randomUUID)().replace(/-/g, "").slice(0, 16)}`,
          analysisId,
          requirementId,
          kind: "private_note",
          detail: answer === "decline" ? "User declined to add this to their profile." : "User was unsure whether their experience qualifies.",
          previousStatus: null,
          savedToProfile: false,
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        });
        return this.getReport(analysisId);
    }
  }
  /**
   * Persist a confirmed claim as reusable Profile Intelligence evidence.
   *
   * SEPARATE from applyCorrection on purpose. Confirming experience inside
   * Role Insight must never write to the permanent profile — this call is the
   * only route, and it exists so the UI can require an explicit second action.
   */
  async saveToProfile(args) {
    const claim = args.claim.trim();
    if (claim.length < 10) {
      return { success: false, error: "Add a little more detail before saving this to your profile." };
    }
    if (!this.deps.appendProfileEvidence) {
      return { success: false, error: "Saving to Profile Intelligence is not available in this build." };
    }
    const requirement = this.deps.db.getRequirements(args.analysisId).find((r) => r.id === args.requirementId);
    const label = requirement ? `Confirmed for: ${requirement.normalizedText}` : "Confirmed experience";
    const ok = await this.deps.appendProfileEvidence(claim, label);
    if (!ok) return { success: false, error: "Could not write to Profile Intelligence." };
    this.deps.db.updateProfileFingerprint(
      args.analysisId,
      fingerprintProfile(this.deps.getNodes())
    );
    this.deps.db.addCorrection({
      id: `rc_${(0, import_node_crypto3.randomUUID)().replace(/-/g, "").slice(0, 16)}`,
      analysisId: args.analysisId,
      requirementId: args.requirementId,
      kind: "confirm_experience",
      detail: claim,
      previousStatus: null,
      savedToProfile: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    return { success: true };
  }
  // ── Recomputation after a correction ─────────────────────────────────────
  /**
   * Corrections change statuses and exclusions, so every summary metric must be
   * recomputed. This is deterministic and cheap — no LLM, no retrieval — which
   * is why a correction updates the whole picture instantly.
   */
  recomputeSummary(analysisId) {
    const analysis = this.deps.db.getAnalysis(analysisId);
    if (!analysis) return;
    const requirements = this.deps.db.getRequirements(analysisId);
    const assessments = this.deps.db.getAssessments(analysisId);
    const coverageInput = {
      requirements,
      assessments,
      extractionMode: (analysis.stageTrace.find((s) => s.stage === "extract_requirements")?.detail ?? "").includes("mode=llm") ? "llm" : "heuristic",
      jdTruncated: (analysis.stageTrace.find((s) => s.stage === "extract_requirements")?.detail ?? "").includes("truncated"),
      resumeHeuristic: false,
      profileNodeCount: analysis.sourceMeta?.profileNodeCount ?? 0,
      failedStages: analysis.failedStages
    };
    const coverage = calculateCoverage(coverageInput);
    const roleAlignment = deriveAlignment(coverage);
    const { confidence, reasons } = deriveEvidenceConfidence(coverage, coverageInput);
    const gateConfirmations = /* @__PURE__ */ new Map();
    for (const c of this.deps.db.getCorrections(analysisId)) {
      if (!c.requirementId) continue;
      if (c.kind === "confirm_experience") {
        gateConfirmations.set(c.requirementId, { held: true, detail: c.detail || "You confirmed you meet this requirement." });
      } else if (c.kind === "confirm_gap") {
        gateConfirmations.set(c.requirementId, { held: false, detail: c.detail || "You confirmed you do not meet this requirement." });
      }
    }
    const gateChecks = (analysis.hardGates ?? []).map((g) => {
      const conf = gateConfirmations.get(g.requirementId);
      if (!conf) return g;
      return {
        ...g,
        state: conf.held ? "met" : "not_met",
        detail: conf.detail
        // Stored citations only — never ids from a rebuilt pool.
      };
    });
    const hardGateStatus = gateChecks.length === 0 ? "not_applicable" : gateChecks.some((g) => g.state === "not_met") ? "not_met" : gateChecks.some((g) => g.state === "needs_confirmation") ? "needs_confirmation" : "clear";
    this.deps.db.updateAnalysisSummary(analysisId, {
      roleAlignment,
      evidenceConfidence: confidence,
      hardGateStatus,
      summary: buildSummary(roleAlignment, coverage, hardGateStatus, analysis.sourceMeta?.jdTitle ?? ""),
      coverage,
      hardGates: gateChecks,
      confidenceReasons: reasons
    });
  }
};
function safe(fn, fallback) {
  try {
    return fn();
  } catch (e) {
    console.warn("[RoleInsight] guarded call failed:", e?.message);
    return fallback;
  }
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AnalysisCancelledError,
  CATEGORY_GROUPS,
  CATEGORY_LABELS,
  CORRECTION_KINDS,
  EVIDENCE_CATEGORIES,
  EVIDENCE_CONFIDENCES,
  EVIDENCE_SOURCE_TYPES,
  GAP_SEVERITIES,
  HARD_GATE_CATEGORIES,
  HARD_GATE_STATES,
  HARD_GATE_STATE_ORDER,
  HARD_GATE_STATUSES,
  MATCH_STATUSES,
  MODEL_ORIGINABLE_STATUSES,
  MissingSourceError,
  PRIORITY_WEIGHTS,
  PROGRESS_STAGE_LABELS,
  REQUIREMENT_CATEGORIES,
  REQUIREMENT_EXTRACTOR_VERSION,
  REQUIREMENT_MATCHER_VERSION,
  REQUIREMENT_PRIORITIES,
  ROLE_ALIGNMENTS,
  ROLE_INSIGHT_SCHEMA_VERSION,
  RoleInsightDatabase,
  RoleInsightEngine,
  RoleInsightService,
  STATUS_CONTRIBUTION,
  TRANSFER_EDGES,
  assessRequirements,
  assignSeverity,
  buildClarifications,
  buildEvidencePool,
  buildSummary,
  calculateCoverage,
  canonicalLabel,
  canonicalize,
  classifyAuthority,
  deriveAlignment,
  deriveEvidenceConfidence,
  evaluateHardGates,
  evidenceTerms,
  extractCanonicalTerms,
  extractRequirements,
  findTransferEdges,
  fingerprint,
  fingerprintJd,
  fingerprintProfile,
  fingerprintResume,
  heuristicExtract,
  inferCategory,
  inferMandatory,
  inferPreferred,
  inferPriority,
  isBoilerplate,
  isDuplicate,
  isHttpUrl,
  locateQuote,
  normalizeRequirements,
  normalizeTerm,
  reconstructJdText,
  resolveFromUrl,
  retrieveForRequirement,
  sectionAt,
  termsEquivalent,
  validateAssessments,
  verifyAgainstOfficialPosting
});
//# sourceMappingURL=index.js.map
