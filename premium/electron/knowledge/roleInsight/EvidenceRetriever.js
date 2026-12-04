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

// premium/electron/knowledge/roleInsight/EvidenceRetriever.ts
var EvidenceRetriever_exports = {};
__export(EvidenceRetriever_exports, {
  buildEvidencePool: () => buildEvidencePool,
  evidenceTerms: () => evidenceTerms,
  retrieveForRequirement: () => retrieveForRequirement
});
module.exports = __toCommonJS(EvidenceRetriever_exports);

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
function canonicalize(raw) {
  const n = normalizeTerm(raw);
  if (!n) return "";
  if (ALIASES[n]) return ALIASES[n];
  const singular = n.replace(/s$/, "");
  if (ALIASES[singular]) return ALIASES[singular];
  return n.replace(/[\s\/-]+/g, "_");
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildEvidencePool,
  evidenceTerms,
  retrieveForRequirement
});
//# sourceMappingURL=EvidenceRetriever.js.map
