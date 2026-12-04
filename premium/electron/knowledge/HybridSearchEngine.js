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

// premium/electron/knowledge/HybridSearchEngine.ts
var HybridSearchEngine_exports = {};
__export(HybridSearchEngine_exports, {
  detectCategoryHints: () => detectCategoryHints,
  formatContextBlock: () => formatContextBlock,
  formatDossierBlock: () => formatDossierBlock,
  getRelevantNodes: () => getRelevantNodes
});
module.exports = __toCommonJS(HybridSearchEngine_exports);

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
var CATEGORY_KEYWORD_MAP = {
  "project": ["project"],
  "projects": ["project"],
  "built": ["project"],
  "build": ["project"],
  "education": ["education"],
  "degree": ["education"],
  "university": ["education"],
  "college": ["education"],
  "school": ["education"],
  "certification": ["certification"],
  "certifications": ["certification"],
  "certified": ["certification"],
  "achievement": ["achievement"],
  "achievements": ["achievement"],
  "award": ["achievement"],
  "awards": ["achievement"],
  "leadership": ["leadership"],
  "led": ["leadership", "experience"],
  "managed": ["leadership", "experience"],
  "skill": ["experience", "project"],
  "skills": ["experience", "project"],
  "experience": ["experience"],
  // Grounding-campaign2 fix (2026-07-17): "expertise" was missing from this
  // map entirely, so a question phrased with it ("deep Go or Java expertise
  // — how do you stack up there?") got ZERO category hints and
  // buildStructuredCategoryPack returned an empty node list — live-confirmed
  // on the real backend (test/harness-longsession script-a press A9):
  // candidateProfileChars:0 reached the prompt despite the question being a
  // clear experience-level lookup. "Expertise" and "experience" are
  // synonyms for this classifier's purpose; both map to the same category.
  "expertise": ["experience"],
  "worked": ["experience"],
  "role": ["experience"],
  "roles": ["experience"],
  "job": ["experience"],
  "jobs": ["experience"],
  "company": ["experience"],
  "companies": ["experience"]
};
function detectCategoryHints(question) {
  const qLower = question.toLowerCase();
  const boostedCategories = /* @__PURE__ */ new Set();
  for (const [keyword, categories] of Object.entries(CATEGORY_KEYWORD_MAP)) {
    if (qLower.includes(keyword)) {
      categories.forEach((c) => boostedCategories.add(c));
    }
  }
  return Array.from(boostedCategories);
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
function formatContextBlock(scoredNodes) {
  if (scoredNodes.length === 0) return "";
  const jdNodes = scoredNodes.filter((sn) => sn.node.source_type === "job_description" /* JD */);
  const categoryGroups = {};
  for (const sn of scoredNodes) {
    if (sn.node.source_type !== "resume" /* RESUME */) continue;
    const cat = sn.node.category;
    if (!categoryGroups[cat]) categoryGroups[cat] = [];
    categoryGroups[cat].push(sn);
  }
  const categoryConfig = {
    "experience": {
      tag: "candidate_experience",
      prefix: (sn) => `[${sn.node.title} at ${sn.node.organization}]`
    },
    "star_story": {
      tag: "candidate_experience",
      prefix: (sn) => `[STAR Story: ${sn.node.title}]`
    },
    "project": {
      tag: "candidate_projects",
      prefix: (sn) => `[Project: ${sn.node.title}]`
    },
    "education": {
      tag: "candidate_education",
      prefix: (sn) => `[Education: ${sn.node.title}]`
    },
    "achievement": {
      tag: "candidate_achievements",
      prefix: (sn) => `[Achievement: ${sn.node.title}]`
    },
    "certification": {
      tag: "candidate_certifications",
      prefix: (sn) => `[Certification: ${sn.node.title}]`
    },
    "leadership": {
      tag: "candidate_leadership",
      prefix: (sn) => `[Leadership: ${sn.node.title}]`
    }
  };
  let blocks = [];
  const tagGroups = {};
  for (const [cat, nodes] of Object.entries(categoryGroups)) {
    const config = categoryConfig[cat] || {
      tag: `candidate_${cat}`,
      prefix: (sn) => `[${sn.node.category}: ${sn.node.title}]`
    };
    if (!tagGroups[config.tag]) tagGroups[config.tag] = [];
    tagGroups[config.tag].push({ nodes, getPrefix: config.prefix });
  }
  for (const [tag, groups] of Object.entries(tagGroups)) {
    const allNodes = groups.flatMap((g) => g.nodes);
    const lines = allNodes.map((sn, i) => {
      const group = groups.find((g) => g.nodes.includes(sn));
      return `${i + 1}. ${group.getPrefix(sn)} ${sn.node.text_content}`;
    });
    blocks.push(`<${tag}>
${lines.join("\n")}
</${tag}>`);
  }
  if (jdNodes.length > 0) {
    const jdLines = jdNodes.map((sn, i) => {
      return `${i + 1}. [${sn.node.category}] ${sn.node.text_content}`;
    });
    blocks.push(`<target_job_context>
${jdLines.join("\n")}
</target_job_context>`);
  }
  return blocks.join("\n\n");
}
function formatDossierBlock(dossier) {
  if (!dossier) return "";
  const lines = [];
  lines.push(`Company: ${dossier.company}`);
  if (dossier.hiring_strategy) {
    lines.push(`Hiring Strategy: ${dossier.hiring_strategy}`);
  }
  if (dossier.interview_focus) {
    const diffTag = dossier.interview_difficulty ? ` [Difficulty: ${dossier.interview_difficulty.replace("_", " ")}]` : "";
    lines.push(`Interview Focus${diffTag}: ${dossier.interview_focus}`);
  }
  if (dossier.salary_estimates && dossier.salary_estimates.length > 0) {
    const salaryLines = dossier.salary_estimates.map(
      (s) => `  - ${s.title} in ${s.location}: ${s.currency} ${s.min.toLocaleString()}-${s.max.toLocaleString()} (confidence: ${s.confidence}, source: ${s.source || "general knowledge"})`
    );
    lines.push(`Salary Estimates:
${salaryLines.join("\n")}`);
  }
  if (dossier.culture_ratings) {
    const cr = dossier.culture_ratings;
    const sourcesTag = cr.data_sources?.length > 0 ? ` (${cr.data_sources.join(", ")})` : "";
    const reviewCountTag = cr.review_count ? `, ${cr.review_count}` : "";
    lines.push(`Work Culture \u2014 Overall: ${cr.overall.toFixed(1)}/5${sourcesTag}${reviewCountTag}`);
    const subs = [];
    if (cr.work_life_balance > 0) subs.push(`Work-Life Balance: ${cr.work_life_balance.toFixed(1)}`);
    if (cr.career_growth > 0) subs.push(`Career Growth: ${cr.career_growth.toFixed(1)}`);
    if (cr.compensation > 0) subs.push(`Compensation: ${cr.compensation.toFixed(1)}`);
    if (cr.management > 0) subs.push(`Management: ${cr.management.toFixed(1)}`);
    if (cr.diversity > 0) subs.push(`Diversity & Inclusion: ${cr.diversity.toFixed(1)}`);
    if (subs.length > 0) lines.push(`  ${subs.join(" | ")}`);
  }
  if (dossier.employee_reviews && dossier.employee_reviews.length > 0) {
    const reviewLines = dossier.employee_reviews.map((r) => {
      const role = r.role ? ` (${r.role})` : "";
      return `  - [${r.sentiment.toUpperCase()}${role} via ${r.source}] "${r.quote}"`;
    });
    lines.push(`Employee Reviews:
${reviewLines.join("\n")}`);
  }
  if (dossier.critics && dossier.critics.length > 0) {
    const criticLines = dossier.critics.map(
      (c) => `  - [${c.frequency.toUpperCase()}] ${c.category}: ${c.complaint}`
    );
    lines.push(`Common Employee Complaints:
${criticLines.join("\n")}`);
  }
  if (dossier.benefits && dossier.benefits.length > 0) {
    lines.push(`Benefits & Perks: ${dossier.benefits.join(", ")}`);
  }
  if (dossier.core_values && dossier.core_values.length > 0) {
    lines.push(`Core Values: ${dossier.core_values.join(", ")}`);
  }
  if (dossier.competitors && dossier.competitors.length > 0) {
    lines.push(`Competitors: ${dossier.competitors.join(", ")}`);
  }
  if (dossier.recent_news) {
    lines.push(`Recent News: ${dossier.recent_news}`);
  }
  if (dossier.sources && dossier.sources.length > 0) {
    lines.push(`Sources: ${dossier.sources.filter(Boolean).join(", ")}`);
  }
  return `<company_research>
${lines.join("\n")}
</company_research>`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  detectCategoryHints,
  formatContextBlock,
  formatDossierBlock,
  getRelevantNodes
});
//# sourceMappingURL=HybridSearchEngine.js.map
