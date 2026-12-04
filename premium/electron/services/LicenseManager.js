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

// premium/electron/services/LicenseManager.ts
var LicenseManager_exports = {};
__export(LicenseManager_exports, {
  LicenseManager: () => LicenseManager,
  OFFLINE_GRACE_MS: () => OFFLINE_GRACE_MS,
  offlineTooLong: () => offlineTooLong
});
module.exports = __toCommonJS(LicenseManager_exports);
var import_electron2 = require("electron");
var import_fs2 = __toESM(require("fs"));
var import_path3 = __toESM(require("path"));

// electron/audio/nativeModuleLoader.ts
var import_os = __toESM(require("os"));
var import_path2 = __toESM(require("path"));
var REQUIRED_METHODS = ["getHardwareId", "verifyGumroadKey", "getInputDevices", "getOutputDevices"];
var REQUIRED_CONSTRUCTORS = ["SystemAudioCapture", "MicrophoneCapture"];
var SOFT_REQUIRED_METHODS = ["verifyDodoKey", "validateDodoKey", "deactivateDodoKey"];
function validateNativeModule(mod) {
  for (const fn of REQUIRED_METHODS) {
    if (typeof mod[fn] !== "function") {
      throw new Error(`NativeModule: missing or invalid method "${fn}" (expected function, got ${typeof mod[fn]})`);
    }
  }
  for (const cls of REQUIRED_CONSTRUCTORS) {
    if (typeof mod[cls] !== "function") {
      throw new Error(`NativeModule: missing or invalid constructor "${cls}" (expected constructor, got ${typeof mod[cls]})`);
    }
  }
  for (const fn of SOFT_REQUIRED_METHODS) {
    if (typeof mod[fn] !== "function") {
      console.warn(
        `[nativeModuleLoader] WARNING: optional method "${fn}" not found in binary \u2014 Dodo license validation/deactivation will be unavailable until binary is rebuilt. Run \`npm run build:native\` to refresh the Rust native module.`
      );
    }
  }
  let result;
  try {
    result = mod.getHardwareId();
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new Error(`NativeModule: functional smoke-test threw (${msg}) \u2014 likely loaded asar stub instead of real binary`);
  }
  if (typeof result !== "string" || result.length === 0) {
    throw new Error(
      `NativeModule: getHardwareId() returned ${typeof result} (${result === "" ? "empty string" : "value"}) \u2014 likely loaded asar stub instead of real binary`
    );
  }
}
function getNativeBinaryName() {
  const { platform, arch } = process;
  const map = {
    win32: {
      x64: "index.win32-x64-msvc.node",
      ia32: "index.win32-ia32-msvc.node",
      arm64: "index.win32-arm64-msvc.node"
    },
    darwin: { x64: "index.darwin-x64.node", arm64: "index.darwin-arm64.node" },
    linux: { x64: "index.linux-x64-gnu.node", arm64: "index.linux-arm64-gnu.node" }
  };
  return map[platform]?.[arch] ?? `index.${platform}-${arch}.node`;
}
function describeLoadFailure(filePath, message, home = import_os.default.homedir()) {
  const firstLine = String(message).split("\n")[0].trim();
  const redact = (text) => home ? text.split(home).join("~") : text;
  return `${redact(filePath)}: ${redact(firstLine)}`;
}
var cached = void 0;
function loadNativeModule() {
  if (cached !== void 0) return cached;
  let appPath;
  let isDev = false;
  let verboseLogging = false;
  try {
    const { app: app3 } = require("electron");
    appPath = app3.getAppPath();
    isDev = process.env.NODE_ENV === "development" && !app3.isPackaged;
  } catch (e) {
    console.error("[nativeModuleLoader] app.getAppPath() not available:", e);
    cached = null;
    return null;
  }
  try {
    const { SettingsManager: SettingsManager2 } = (init_SettingsManager(), __toCommonJS(SettingsManager_exports));
    verboseLogging = !!SettingsManager2.getInstance().get("verboseLogging");
  } catch {
  }
  const binary = getNativeBinaryName();
  const packagedPath = process.resourcesPath ? import_path2.default.join(process.resourcesPath, "app.asar.unpacked", "native-module", binary) : null;
  const devPath = import_path2.default.join(appPath, "native-module", binary);
  const devFallbackPath = import_path2.default.join(appPath, "..", "native-module", binary);
  const candidates = isDev ? [devPath, devFallbackPath, ...packagedPath ? [packagedPath] : []] : [...packagedPath ? [packagedPath] : [], devPath, devFallbackPath];
  const failures = [];
  for (const filePath of candidates) {
    try {
      const mod = require(filePath);
      validateNativeModule(mod);
      cached = mod;
      if (verboseLogging) {
        console.log(`[nativeModuleLoader] Loaded ${binary} from: ${filePath}`);
      }
      return cached;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      failures.push(describeLoadFailure(filePath, msg));
      if (verboseLogging) {
        console.warn(`[nativeModuleLoader] Could not load from ${filePath}: ${msg}`);
      }
    }
  }
  console.error(
    `[nativeModuleLoader] Failed to load ${binary} from all ${candidates.length} candidate paths (${process.platform} ${process.arch}, ${process.getSystemVersion?.() ?? "unknown OS version"}):
  ` + failures.join("\n  ")
  );
  cached = null;
  return null;
}

// electron/rag/providers/probeError.ts
var KEY_LIKE_RE = /(sk-(?:or-|ant-|proj-)?|natively_sk_|pa-|AIza|gsk_|xai-|jina_|hf_|nvapi-|r8_|pplx-)[A-Za-z0-9_-]{6,}/g;
var BEARER_RE = /\b(Bearer|Basic|Token)\s+[A-Za-z0-9._~+/=-]{8,}/gi;
var JWT_RE = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}/g;
var LONG_TOKEN_RE = /\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{32,}\b/g;
function maskCredentials(text) {
  return text.replace(BEARER_RE, "$1 \u2026").replace(JWT_RE, "eyJ\u2026").replace(KEY_LIKE_RE, "$1\u2026").replace(LONG_TOKEN_RE, "\u2026");
}
function describeProbeError(error) {
  const message = maskCredentials(String(error?.message ?? error ?? "unknown error")).slice(0, 200);
  const cause = error?.cause ? maskCredentials(String(error.cause?.code ?? error.cause?.message ?? error.cause)).slice(0, 80) : "";
  return [
    error?.status ? `HTTP ${error.status}` : "",
    error?.name && error.name !== "Error" ? maskCredentials(String(error.name)).slice(0, 40) : "",
    error?.code ? maskCredentials(String(error.code)).slice(0, 40) : "",
    message,
    cause ? `cause: ${cause}` : ""
  ].filter(Boolean).join(" \xB7 ");
}

// premium/electron/services/licenseVerifyPolicy.ts
var ENTITLEMENT_LOST_ERRORS = /* @__PURE__ */ new Set([
  "subscription_inactive",
  // subscription expired / cancelled
  "key_not_found",
  // key deleted server-side (e.g. refund)
  "invalid_key_format"
  // key is no longer a valid key
]);
var HOLD_ERRORS = /* @__PURE__ */ new Set([
  "account_suspended"
  // payment-method hold; "contact support"
]);
var TRANSIENT_ERRORS = /* @__PURE__ */ new Set([
  "ip_blocked",
  // 429 rate-limit / DDoS edge throttle
  "rate_limited",
  "server_error"
]);
function classifyProVerify(status, data) {
  if (!status || status === 0) return "keep";
  if (data && data.ok === true && data.has_pro === true) return "active";
  if (status >= 500 || data == null) return "keep";
  const err = typeof data.error === "string" ? data.error : void 0;
  if (err && TRANSIENT_ERRORS.has(err)) return "keep";
  if (err && HOLD_ERRORS.has(err)) return "hold";
  if (data.has_pro === false || err && ENTITLEMENT_LOST_ERRORS.has(err)) return "revoke";
  return "keep";
}
function classifyGumroadVerify(status, data) {
  if (!status) return { decision: "keep", why: "no answer" };
  if (status === 429 || status >= 500 || data == null) return { decision: "keep", why: `HTTP ${status}` };
  if (data.success === true) {
    const p = data.purchase ?? {};
    if (p.refunded === true) return { decision: "revoke", why: "refunded" };
    if (p.chargebacked === true) return { decision: "revoke", why: "charged back" };
    if (p.disputed === true && p.dispute_won !== true) return { decision: "revoke", why: "disputed" };
    if (p.subscription_ended_at) return { decision: "revoke", why: "subscription ended" };
    if (p.subscription_failed_at) return { decision: "revoke", why: "subscription payment failed" };
    return { decision: "active", why: "valid" };
  }
  if (status === 404) return { decision: "revoke", why: "licence not found or disabled" };
  return { decision: "keep", why: `HTTP ${status}` };
}

// premium/electron/services/LicenseManager.ts
var DODO_NETWORK_PREFIX = "ERR:dodo:network:";
var dodoNetworkReason = (result) => maskCredentials(result.slice(DODO_NETWORK_PREFIX.length)).slice(0, 200);
var _nativeMod = loadNativeModule();
var getHardwareId = _nativeMod?.getHardwareId ?? void 0;
var verifyGumroadKey = _nativeMod?.verifyGumroadKey ?? void 0;
var verifyDodoKeyNative = _nativeMod?.verifyDodoKey ?? void 0;
var validateDodoKeyNative = _nativeMod?.validateDodoKey ?? void 0;
var deactivateDodoKeyNative = _nativeMod?.deactivateDodoKey ?? void 0;
if (!_nativeMod) {
  console.warn("[LicenseManager] Native module not available \u2014 license features disabled.");
} else {
  if (!verifyDodoKeyNative) {
    console.warn(
      "[LicenseManager] verifyDodoKey not available in binary \u2014 Dodo Payments activation disabled. Rebuild the native module."
    );
  }
  if (!validateDodoKeyNative) {
    console.warn(
      "[LicenseManager] validateDodoKey not available in binary \u2014 startup revocation check disabled. Rebuild the native module."
    );
  }
  if (!deactivateDodoKeyNative) {
    console.warn(
      "[LicenseManager] deactivateDodoKey not available in binary \u2014 server-side deactivation disabled. Rebuild the native module."
    );
  }
}
var LICENSE_PATH = import_path3.default.join(import_electron2.app.getPath("userData"), "license.enc");
var OFFLINE_GRACE_MS = 14 * 24 * 60 * 60 * 1e3;
var SEEN_WRITE_EVERY_MS = 60 * 60 * 1e3;
function offlineTooLong(license, nowMs) {
  const verified = Date.parse(license.verifiedAt ?? "");
  if (!Number.isFinite(verified)) return false;
  const seen = Math.max(nowMs, Date.parse(license.seenAt ?? "") || 0);
  return seen - verified > OFFLINE_GRACE_MS;
}
var NATIVELY_API_BASE = (process.env.NATIVELY_API_URL || "https://api.natively.software").replace(/\/+$/, "");
var GUMROAD_PRODUCT_IDS = ["1HETxGKGYYf6DNDp5SnWVw==", "mzhzpt"];
async function gumroadStanding(key) {
  let notFound = 0;
  let lastWhy = "no answer";
  for (const productId of GUMROAD_PRODUCT_IDS) {
    let status = 0;
    let data = null;
    try {
      const res = await fetch("https://api.gumroad.com/v2/licenses/verify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ product_id: productId, license_key: key, increment_uses_count: "false" }).toString(),
        signal: AbortSignal.timeout(8e3)
      });
      status = res.status;
      try {
        data = await res.json();
      } catch {
        data = null;
      }
    } catch (e) {
      return { verdict: "keep", why: `network error: ${describeProbeError(e)}` };
    }
    const { decision, why } = classifyGumroadVerify(status, data);
    if (decision === "active") return { verdict: "active", why };
    if (decision === "keep") return { verdict: "keep", why };
    if (status !== 404) return { verdict: "revoke", why };
    notFound++;
    lastWhy = why;
  }
  return notFound === GUMROAD_PRODUCT_IDS.length ? { verdict: "revoke", why: lastWhy } : { verdict: "keep", why: lastWhy };
}
function describeKeyRejection(code, data) {
  const serverMessage = typeof data?.message === "string" ? data.message.trim() : "";
  if (serverMessage) return serverMessage;
  switch (code) {
    case "subscription_inactive":
      return "Your Natively subscription is not active. Renew at natively.software/api";
    case "account_suspended":
      return "This account is suspended. Contact support@natively.software";
    case "key_not_found":
      return "This Natively API key was not recognised. Check it at natively.software/api";
    case "invalid_key_format":
      return "That does not look like a Natively API key \u2014 it should start with natively_sk_.";
    default: {
      const retry = Number(data?.retry_after);
      if (Number.isFinite(retry) && retry > 0) {
        return `Too many attempts. Try again in ${Math.ceil(retry)}s.`;
      }
      return `Natively did not accept this API key (${code}).`;
    }
  }
}
var LicenseManager = class _LicenseManager {
  static instance;
  cachedPremium = null;
  /**
   * Mutex: prevents two concurrent activateLicense() calls from creating a race condition
   * where both succeed the network check but one overwrites the other's stored file.
   */
  activationInFlight = false;
  constructor() {
  }
  static getInstance() {
    const g = globalThis;
    if (!g.__nativelyLicenseManagerV1__) {
      g.__nativelyLicenseManagerV1__ = _LicenseManager.instance ?? new _LicenseManager();
    }
    _LicenseManager.instance = g.__nativelyLicenseManagerV1__;
    return g.__nativelyLicenseManagerV1__;
  }
  /**
   * Activate a license key (supports Dodo Payments and legacy Gumroad).
   * 1. Tries Dodo Payments verification first
   * 2. Falls back to Gumroad verification
   * 3. Encrypts and stores the license on success (with HWID + instanceId)
   *
   * Race condition guard: concurrent calls are rejected.
   */
  async activateLicense(key) {
    const trimmedKey = key.trim();
    if (!trimmedKey) {
      return { success: false, error: "License key cannot be empty." };
    }
    if (trimmedKey.startsWith("natively_sk_")) {
      console.log("[LicenseManager] activateLicense: Natively API key detected, delegating to activateWithApiKey...");
      const apiResult = await this.activateWithApiKey(trimmedKey);
      if (apiResult.success) {
        return { success: true };
      }
      if (apiResult.skipped && !apiResult.error) {
        console.log("[LicenseManager] activateLicense: perpetual license already active \u2014 key not applied.");
        return {
          success: false,
          error: "Pro is already active from your lifetime license, so this key was not applied. Save it under Natively Key if you want it used for API access."
        };
      }
      return { success: false, error: apiResult.error || "Failed to activate with API key." };
    }
    if (!getHardwareId) {
      return { success: false, error: "Premium features not available in this build." };
    }
    if (this.activationInFlight) {
      return { success: false, error: "Activation already in progress. Please wait." };
    }
    this.activationInFlight = true;
    this.cachedPremium = null;
    try {
      if (verifyDodoKeyNative) {
        const deviceLabel = `Natively Pro (${getHardwareId().slice(0, 32)})`;
        let dodoResult;
        try {
          dodoResult = await verifyDodoKeyNative(trimmedKey, deviceLabel);
        } catch (e) {
          dodoResult = `ERR:dodo:${e?.message ?? "native binding error"}`;
        }
        if (dodoResult.startsWith("OK:")) {
          const instanceId = dodoResult.slice(3);
          console.log("[LicenseManager] Dodo activation succeeded.");
          return await this.storeLicense(trimmedKey, "dodo", instanceId, void 0, { replacePerpetual: true });
        }
        if (dodoResult.startsWith("ERR:dodo:duplicate")) {
          const existingId = dodoResult.startsWith("ERR:dodo:duplicate:") ? dodoResult.slice("ERR:dodo:duplicate:".length) : "";
          console.log("[LicenseManager] Dodo 409 duplicate activation detected.");
          if (existingId) {
            return await this.storeLicense(trimmedKey, "dodo", existingId, void 0, { replacePerpetual: true });
          }
          return await this.storeLicense(trimmedKey, "dodo", void 0, void 0, { replacePerpetual: true });
        }
        if (dodoResult === "ERR:dodo:limit_reached") {
          console.log("[LicenseManager] Dodo 422 activation limit reached \u2014 validating key ownership...");
          if (validateDodoKeyNative) {
            let validateResult;
            try {
              validateResult = await validateDodoKeyNative(trimmedKey);
            } catch (e) {
              validateResult = `ERR:dodo:${e?.message ?? "binding error"}`;
            }
            if (validateResult === "OK") {
              console.log("[LicenseManager] Dodo validate confirmed key is valid \u2014 storing without new slot.");
              return await this.storeLicense(trimmedKey, "dodo", void 0, void 0, { replacePerpetual: true });
            }
            if (validateResult === "REVOKED") {
              return { success: false, error: "This license key has been revoked." };
            }
          }
          console.warn("[LicenseManager] Dodo 422: could not validate key \u2014 storing optimistically.");
          const stored = await this.storeLicense(trimmedKey, "dodo", void 0);
          if (stored.skipped && !stored.error) {
            return {
              success: false,
              error: "Pro is already active from the lifetime license on this device, so this key was not applied."
            };
          }
          return stored;
        }
        const isDodoNetworkErr = dodoResult.startsWith(DODO_NETWORK_PREFIX);
        if (!isDodoNetworkErr) {
          console.log("[LicenseManager] Dodo rejected key (non-network) \u2014 trying Gumroad fallback...");
        } else {
          console.log(`[LicenseManager] Dodo network error (${dodoNetworkReason(dodoResult)}) \u2014 trying Gumroad fallback...`);
        }
      }
      if (verifyGumroadKey) {
        let gumroadResult;
        try {
          gumroadResult = await verifyGumroadKey(trimmedKey);
        } catch (e) {
          gumroadResult = `ERR:gumroad:${e?.message ?? "native binding error"}`;
        }
        if (gumroadResult === "OK") {
          const standing = await gumroadStanding(trimmedKey);
          if (standing.verdict === "revoke") {
            console.warn(`[LicenseManager] Gumroad key verified but the purchase is ${standing.why} \u2014 not activated.`);
            return { success: false, error: "This Gumroad purchase was refunded or reversed, so it no longer unlocks Pro. Contact support@natively.software if this is wrong." };
          }
          return await this.storeLicense(trimmedKey, "gumroad", void 0, void 0, { replacePerpetual: true });
        }
        const gumroadErr = gumroadResult.startsWith("ERR:gumroad:") ? gumroadResult.replace("ERR:gumroad:", "") : "License key not recognized.";
        return { success: false, error: gumroadErr };
      }
      return { success: false, error: "License verification unavailable in this build." };
    } catch (error) {
      console.error("[LicenseManager] Activation error:", error?.message ?? error);
      return { success: false, error: error?.message || "Activation failed." };
    } finally {
      this.activationInFlight = false;
    }
  }
  /**
   * Activate Natively Pro using a Natively API subscription key (pro/max/ultra plans).
   * Called automatically when a user saves an API key in settings.
   *
   * Edge cases:
   *   - Existing Gumroad/Dodo lifetime license → skip (never overwrite a perpetual license)
   *   - Existing natively_api license → overwrite (allows reactivation after reinstall)
   *   - Plan is standard → return failure (no Pro entitlement), keyRejected FALSE
   *   - Key refused by the server (4xx) → return failure with keyRejected TRUE
   *   - Server fault (5xx) or network error → return failure, keyRejected FALSE
   *
   * `keyRejected` is the load-bearing distinction for callers. A standard-plan
   * key still authenticates against /v1/chat (the server gates only
   * /v1/pro/verify on PRO_PLANS), so "no Pro" must NOT change how the app
   * routes requests. A REFUSED key authenticates nowhere, so a caller that
   * auto-promoted anything on the strength of that key has to undo it.
   *
   * The skip result carries `error` ONLY when the stored perpetual license is
   * unverifiable on this device. Callers must treat `skipped` without `error` as
   * benign ("you already have Pro") and `skipped` with `error` as user-visible
   * ("you have Pro from neither credential, and here is why").
   */
  async activateWithApiKey(apiKey) {
    const guard = this.perpetualLicenseGuard();
    if (guard) return guard;
    try {
      const res = await fetch(`${NATIVELY_API_BASE}/v1/pro/verify`, {
        headers: { "x-natively-key": apiKey },
        signal: AbortSignal.timeout(8e3)
      });
      const data = await res.json().catch(() => ({}));
      const httpOk = res.status >= 200 && res.status < 300;
      if (res.status >= 500) {
        console.warn(
          `[LicenseManager] activateWithApiKey: /v1/pro/verify returned ${res.status} \u2014 treating as transient`
        );
        return { success: false, status: res.status, error: "Natively could not verify your key right now. Please try again." };
      }
      if (!httpOk || data?.ok === false) {
        const code = typeof data?.error === "string" ? data.error : `http_${res.status}`;
        console.warn(
          `[LicenseManager] activateWithApiKey: key REFUSED by server \u2014 status=${res.status} error=${code}`
        );
        return {
          success: false,
          keyRejected: true,
          code,
          status: res.status,
          error: describeKeyRejection(code, data)
        };
      }
      if (data?.ok !== true) {
        console.warn(
          "[LicenseManager] activateWithApiKey: unexpected /v1/pro/verify body on a 2xx \u2014 treating as transient"
        );
        return { success: false, status: res.status, error: "Natively could not verify your key right now. Please try again." };
      }
      if (!data.has_pro) {
        console.log("[LicenseManager] activateWithApiKey: plan has no Pro \u2014", data.plan);
        return { success: false, error: "Your plan does not include Natively Pro." };
      }
      return await this.storeLicense(apiKey, "natively_api", void 0, data.plan);
    } catch (e) {
      console.error("[LicenseManager] activateWithApiKey network error:", describeProbeError(e));
      return { success: false, error: "Could not reach server. Please try again." };
    }
  }
  /**
   * Overwrite protection for perpetual (Gumroad/Dodo) licenses.
   * Returns the caller's result when the stored license must NOT be replaced,
   * or null when the path is clear.
   *
   * peekStoredProvider, NOT readStoredLicense: this is overwrite protection,
   * not an entitlement check. readStoredLicense() returns null for an
   * HWID-bound license it cannot verify — correct for entitlement, wrong here,
   * because it makes a perpetual Gumroad/Dodo license look ABSENT and so
   * eligible to be clobbered by storeLicense() on any machine where the native
   * module fails to load. Never overwrite a perpetual license.
   *
   * Cheap and side-effect free, so callers re-run it immediately before a write
   * rather than trusting a verdict taken before a network round trip.
   */
  perpetualLicenseGuard() {
    const existingProvider = this.peekStoredProvider();
    if (!existingProvider || existingProvider === "natively_api") return null;
    if (getHardwareId) {
      console.log("[LicenseManager] existing Gumroad/Dodo license is active \u2014 refusing to replace it.");
      return { success: false, skipped: true };
    }
    console.warn(
      "[LicenseManager] stored Gumroad/Dodo license cannot be verified (native module unavailable) \u2014 refusing to overwrite it. Pro is inactive on this device."
    );
    return {
      success: false,
      skipped: true,
      // Caller-neutral wording on purpose: this same string is surfaced by
      // activateLicense() (license box, where nothing was saved) and logged by
      // the set-natively-api-key handler (where the key WAS persisted). It must
      // not assert anything about the key's fate.
      error: "A lifetime license is stored on this device but cannot be verified \u2014 the hardware verification component failed to load, so Pro cannot be activated. Reinstall the app or contact support."
    };
  }
  /**
   * Store the verified license securely using atomic write (tmp → rename).
   *
   * @param key        The raw license key (never logged)
   * @param provider   'dodo', 'gumroad', or 'natively_api'
   * @param instanceId Dodo activation instance ID ("lki_xxx"); undefined for Gumroad/natively_api
   */
  async storeLicense(key, provider, instanceId, plan, options = {}) {
    if (provider !== "natively_api" && !getHardwareId) {
      return { success: false, error: "Hardware ID unavailable." };
    }
    if (!options.replacePerpetual) {
      const guard = this.perpetualLicenseGuard();
      if (guard) return guard;
    }
    try {
      if (!import_electron2.safeStorage.isEncryptionAvailable()) {
        return { success: false, error: "OS encryption not available." };
      }
      const hwid = provider === "natively_api" ? "" : getHardwareId ? getHardwareId() : "";
      const payload = {
        key,
        hwid,
        activatedAt: (/* @__PURE__ */ new Date()).toISOString(),
        verifiedAt: (/* @__PURE__ */ new Date()).toISOString(),
        provider,
        ...instanceId ? { instanceId } : {},
        ...plan ? { plan } : {}
      };
      const encrypted = import_electron2.safeStorage.encryptString(JSON.stringify(payload));
      const tmpPath = LICENSE_PATH + ".tmp";
      import_fs2.default.writeFileSync(tmpPath, encrypted);
      import_fs2.default.renameSync(tmpPath, LICENSE_PATH);
      this.cachedPremium = true;
      console.log(
        `[LicenseManager] ${provider} license activated.` + (instanceId ? " (instance_id stored)" : " (no instance_id)")
      );
      return { success: true };
    } catch (error) {
      console.error("[LicenseManager] storeLicense error:", error?.message ?? error);
      try {
        if (import_fs2.default.existsSync(LICENSE_PATH + ".tmp")) import_fs2.default.unlinkSync(LICENSE_PATH + ".tmp");
      } catch {
      }
      return { success: false, error: "Failed to store license securely." };
    }
  }
  /**
   * Read and validate the stored license from disk.
   * Returns null on any failure (file not found, decryption error, HWID mismatch).
   * Never throws.
   */
  readStoredLicense() {
    try {
      if (!import_fs2.default.existsSync(LICENSE_PATH)) return null;
      if (!import_electron2.safeStorage.isEncryptionAvailable()) return null;
      const encrypted = import_fs2.default.readFileSync(LICENSE_PATH);
      const decrypted = import_electron2.safeStorage.decryptString(encrypted);
      const license = JSON.parse(decrypted);
      if (license.provider !== "natively_api") {
        if (!getHardwareId) return null;
        const currentHwid = getHardwareId();
        if (license.hwid !== currentHwid) {
          console.warn("[LicenseManager] HWID mismatch \u2014 license belongs to a different device.");
          return null;
        }
      }
      return license;
    } catch (error) {
      console.error("[LicenseManager] readStoredLicense error:", error?.message ?? error);
      return null;
    }
  }
  /**
   * Which provider owns the stored license, read WITHOUT the HWID gate.
   * Returns null when no license file exists or it cannot be decrypted.
   *
   * Deliberately narrow — this must NEVER be used to grant entitlement. It
   * answers only "is a license already on disk, and whose is it?", so an
   * API-key activation cannot silently overwrite a perpetual license.
   *
   * A file predating the `provider` field reports 'legacy' rather than null:
   * absent an explicit natively_api marker it must be treated as protected,
   * not as free space.
   *
   * A license we can PROVE belongs to another device reports null. Protection
   * is for licenses whose ownership is unverifiable (no native module), not
   * for ones positively shown to be foreign: a stale license.enc restored from
   * another machine's backup grants nothing here, and treating it as protected
   * would block the user's own API-key activation with no visible error.
   *
   * A file that cannot be DECRYPTED also reports null — this check is
   * decrypt-based and has nothing to go on. Refusing on a file nobody can read
   * would lock the user out of activating at all, with no local way to clear it.
   */
  peekStoredProvider() {
    try {
      if (!import_fs2.default.existsSync(LICENSE_PATH)) return null;
      if (!import_electron2.safeStorage.isEncryptionAvailable()) return null;
      const decrypted = import_electron2.safeStorage.decryptString(import_fs2.default.readFileSync(LICENSE_PATH));
      const license = JSON.parse(decrypted);
      const provider = license.provider ?? "legacy";
      if (provider !== "natively_api" && getHardwareId && license.hwid !== getHardwareId()) {
        return null;
      }
      if (license.revokedAt) return null;
      return provider;
    } catch {
      return null;
    }
  }
  /**
   * Synchronous premium check. Uses in-memory cache for the session after the first call.
   * Performs:
   *   1. HWID binding check (compiled Rust — not patchable from JS)
   *   2. License file decrypt + parse
   * Does NOT make any network calls — use isPremiumAsync() for revocation detection.
   */
  isPremium() {
    if (this.cachedPremium !== null) return this.cachedPremium;
    const license = this.readStoredLicense();
    this.cachedPremium = license !== null && !license.revokedAt && !offlineTooLong(license, Date.now());
    if (license && !license.revokedAt && !this.cachedPremium) {
      console.warn("[LicenseManager] licence not confirmed by the seller for over 14 days \u2014 Pro locked until a check gets through.");
    }
    return this.cachedPremium;
  }
  /**
   * What is on disk, for decisions that must not treat a licence the seller
   * no longer stands behind as one the user holds (the expired-trial wipe):
   *   'none'       no licence file;
   *   'valid'      readable, not held, inside the offline limit;
   *   'held'       readable, but held as revoked (revokedAt) or past the
   *                offline limit: grants nothing;
   *   'unreadable' a file that could not be read here (a decrypt failure, a
   *                device mismatch, no native module): it may be a real
   *                licence this session cannot see.
   * Never grants anything itself.
   */
  storedLicenceState() {
    try {
      if (!import_fs2.default.existsSync(LICENSE_PATH)) return "none";
    } catch {
      return "unreadable";
    }
    const license = this.readStoredLicense();
    if (!license) return "unreadable";
    if (license.revokedAt || offlineTooLong(license, Date.now())) return "held";
    return "valid";
  }
  /**
   * The standalone licence key, for the one server call that must prove Pro by
   * itself: the Auto Answer decider model download (natively-api
   * /v1/models/auto-answer-decider/download confirms it with Dodo or Gumroad).
   * Only a Dodo or Gumroad licence that grants Pro right now; a natively_api
   * licence is the API key, which the caller sends instead. Never logged.
   */
  getProLicenceForDownload() {
    if (!this.isPremium()) return null;
    const license = this.readStoredLicense();
    if (!license || license.revokedAt) return null;
    if (license.provider !== "dodo" && license.provider !== "gumroad") return null;
    return { key: license.key, provider: license.provider };
  }
  /**
   * Synchronous check that also returns plan details.
   */
  getLicenseDetails() {
    const license = this.readStoredLicense();
    if (!license) return { isPremium: false };
    if (license.revokedAt || this.cachedPremium === false || offlineTooLong(license, Date.now())) return { isPremium: false };
    let plan = license.plan;
    if (!plan) {
      if (license.provider === "gumroad") plan = "lifetime";
      else if (license.provider === "dodo") plan = "lifetime";
    }
    return {
      isPremium: true,
      plan,
      provider: license.provider
    };
  }
  /**
   * Async premium check with server-side revocation detection.
   * Called a few seconds after launch, every 6 hours, on wake from sleep and
   * after a usage read that shows a plan without Pro (electron/services/
   * licenceRecheck.ts), and by the license:check-premium-async IPC handler.
   *
   * Algorithm:
   *   1. Run the sync check (HWID + file) — if no local license, return false immediately
   *   2. For Dodo licenses: call the Dodo validate endpoint (Rust, libuv thread)
   *      - "OK"      → return true (valid)
   *      - "REVOKED" → lock: mark the licence held (revokedAt) and return false;
   *                    a later "OK" (a held payment that cleared) restores it
   *      - network error → fail-open (return true; don't punish offline users)
   *   3. For Gumroad licenses (or if validateDodoKey not in binary): return sync result
   *
   * Security note: network errors always fail-open to prevent denial-of-service from
   * an attacker cutting the network. Only a definitive "REVOKED" response clears the license.
   */
  async isPremiumAsync() {
    const license = this.readStoredLicense();
    if (!license) {
      this.cachedPremium = false;
      return false;
    }
    const heldRevoked = !!license.revokedAt;
    const stale = offlineTooLong(license, Date.now());
    if (!heldRevoked && !stale && !this.isPremium()) return false;
    const who = license.provider ?? "legacy";
    const nowMs = Date.now();
    const seenMs = Math.max(nowMs, Date.parse(license.seenAt ?? "") || 0);
    const unanswered = () => {
      if (!heldRevoked) {
        const noLimitYet = !Number.isFinite(Date.parse(license.verifiedAt ?? ""));
        const seenMoved = seenMs - (Date.parse(license.seenAt ?? "") || 0) >= SEEN_WRITE_EVERY_MS;
        if (noLimitYet || seenMoved) {
          this.rewriteStoredLicense({
            ...license,
            ...noLimitYet ? { verifiedAt: new Date(seenMs).toISOString() } : {},
            seenAt: new Date(seenMs).toISOString()
          });
        }
      }
      const keep = !heldRevoked && !stale;
      if (stale && !heldRevoked) {
        console.warn(`[LicenseManager] ${who} licence not confirmed for over 14 days and the check got no answer \u2014 Pro locked until one does.`);
      }
      this.cachedPremium = keep;
      return keep;
    };
    const valid = (provider) => {
      const at = new Date(seenMs).toISOString();
      const { revokedAt: _was, ...rest } = license;
      const confirmed = { ...rest, verifiedAt: at, seenAt: at, ...provider ? { provider } : {} };
      const lastVerified = Date.parse(license.verifiedAt ?? "") || 0;
      const worthWriting = heldRevoked || stale || !!provider || seenMs - lastVerified >= 12 * 60 * 60 * 1e3;
      if (worthWriting && !this.rewriteStoredLicense(confirmed)) {
        console.warn(`[LicenseManager] ${who} license valid, but license.enc could not be rewritten.`);
      } else if (heldRevoked || stale) {
        console.log(`[LicenseManager] ${who} license confirmed again \u2014 Pro restored.`);
      }
      this.cachedPremium = true;
      return true;
    };
    const hold = (why) => {
      if (!heldRevoked) {
        console.warn(`[LicenseManager] ${who} license no longer valid (${why}) \u2014 Pro locked on this device.`);
        if (!this.rewriteStoredLicense({ ...license, revokedAt: (/* @__PURE__ */ new Date()).toISOString() })) {
          this.removeLocalLicenseFile();
        }
      }
      try {
        if (import_fs2.default.existsSync(LICENSE_PATH + ".tmp")) import_fs2.default.unlinkSync(LICENSE_PATH + ".tmp");
      } catch {
      }
      this.cachedPremium = false;
      return false;
    };
    if (license.provider === "dodo") {
      if (!validateDodoKeyNative) return unanswered();
      let result;
      try {
        result = await validateDodoKeyNative(license.key);
      } catch (e) {
        console.warn("[LicenseManager] validateDodoKey binding error (fail-open):", e?.message ?? e);
        return unanswered();
      }
      if (result === "OK") return valid();
      if (result === "REVOKED") return hold("Dodo: not valid");
      if (result.startsWith(DODO_NETWORK_PREFIX)) {
        console.log(`[LicenseManager] Dodo validate: network error (${dodoNetworkReason(result)}) \u2014 fail-open.`);
        return unanswered();
      }
      console.warn("[LicenseManager] Dodo validate unexpected result \u2014 fail-open:", result);
      return unanswered();
    }
    if (license.provider === "natively_api") {
      let status = 0;
      let data = null;
      try {
        const res = await fetch(`${NATIVELY_API_BASE}/v1/pro/verify`, {
          headers: { "x-natively-key": license.key },
          signal: AbortSignal.timeout(8e3)
        });
        status = res.status;
        try {
          data = await res.json();
        } catch {
          data = null;
        }
      } catch (e) {
        console.log(`[LicenseManager] natively_api verify: network error (${describeProbeError(e)}) \u2014 fail-open.`);
        return unanswered();
      }
      const decision = classifyProVerify(status, data);
      if (decision === "active") return valid();
      if (decision === "hold") return hold(`Natively API: ${data?.error ?? "payment hold"}`);
      if (decision === "revoke") {
        console.warn(
          `[LicenseManager] Natively API Pro entitlement lost (${data?.error ?? "plan downgraded"}) \u2014 revoking locally.`
        );
        this.removeLocalLicenseFile();
        this.cachedPremium = false;
        return false;
      }
      console.log(
        `[LicenseManager] natively_api verify non-definitive (status ${status}, error ${data?.error ?? "none"}) \u2014 fail-open (no revoke).`
      );
      return unanswered();
    }
    if (license.provider === "gumroad") {
      const decision = await gumroadStanding(license.key);
      if (decision.verdict === "active") return valid();
      if (decision.verdict === "revoke") return hold(`Gumroad: ${decision.why}`);
      console.log(`[LicenseManager] Gumroad verify non-definitive (${decision.why}) \u2014 fail-open.`);
      return unanswered();
    }
    const gum = await gumroadStanding(license.key);
    if (gum.verdict === "active") return valid("gumroad");
    let dodo = "ERR:dodo:unavailable";
    if (validateDodoKeyNative) {
      try {
        dodo = await validateDodoKeyNative(license.key);
      } catch {
        dodo = "ERR:dodo:binding";
      }
    }
    if (dodo === "OK") return valid("dodo");
    if (gum.verdict === "revoke" && dodo === "REVOKED") return hold(`legacy licence: neither Gumroad (${gum.why}) nor Dodo stands behind it`);
    console.log(`[LicenseManager] legacy licence check non-definitive (Gumroad: ${gum.why}; Dodo: ${dodo.startsWith("ERR:") ? "no answer" : dodo}) \u2014 fail-open.`);
    return unanswered();
  }
  /**
   * Rewrite license.enc with this payload (same atomic tmp → rename as
   * storeLicense, no overwrite guard: it is the same licence). False when the
   * write failed; the old file is then still in place.
   */
  rewriteStoredLicense(license) {
    const tmpPath = LICENSE_PATH + ".tmp";
    try {
      if (!import_electron2.safeStorage.isEncryptionAvailable()) return false;
      import_fs2.default.writeFileSync(tmpPath, import_electron2.safeStorage.encryptString(JSON.stringify(license)));
      import_fs2.default.renameSync(tmpPath, LICENSE_PATH);
      return true;
    } catch (error) {
      console.error("[LicenseManager] rewriteStoredLicense error:", error?.message ?? error);
      try {
        if (import_fs2.default.existsSync(tmpPath)) import_fs2.default.unlinkSync(tmpPath);
      } catch {
      }
      return false;
    }
  }
  /**
   * Remove the local license file without contacting the server.
   * Used internally for server-confirmed revocations (isPremiumAsync).
   *
   * Removes license.enc. storeLicense() also writes license.enc.tmp and unlinks
   * it on failure, but that unlink is best-effort: on Windows the same lock that
   * makes the rename fail (AV scanner, a second instance holding the handle) can
   * make the unlink fail too, leaving a decryptable copy behind. So this deletes
   * the .tmp as well — a revocation must not leave a file that can be renamed
   * back into a working license.
   */
  removeLocalLicenseFile() {
    for (const target of [LICENSE_PATH, LICENSE_PATH + ".tmp"]) {
      try {
        if (import_fs2.default.existsSync(target)) {
          import_fs2.default.unlinkSync(target);
        }
      } catch (error) {
        console.error("[LicenseManager] Failed to remove license file:", error?.message ?? error);
      }
    }
  }
  /**
   * Deactivate the license on this device.
   *
   * For Dodo licenses: calls the Dodo deactivate API to free the activation slot,
   * enabling the user to re-activate on a new machine. This is atomic from the user's
   * perspective — the local file is ALWAYS removed after the attempt (success or failure),
   * so users are never stuck in an "activated but license not working" state.
   *
   * For Gumroad licenses: removes the local file only (no server call needed).
   *
   * Network failures are non-fatal: the local file is still removed so the user
   * can clear their activation. The Dodo slot may remain occupied until the next
   * server-side sweep, but the user's premium access is correctly revoked locally.
   */
  async deactivate() {
    const license = this.readStoredLicense();
    if (license && license.provider === "dodo" && license.instanceId && deactivateDodoKeyNative) {
      try {
        const result = await deactivateDodoKeyNative(license.key, license.instanceId);
        if (result === "OK") {
          console.log("[LicenseManager] Dodo activation slot freed on server.");
        } else if (result.startsWith(DODO_NETWORK_PREFIX)) {
          console.warn(
            `[LicenseManager] Dodo deactivate: network error (${dodoNetworkReason(result)}); removing local file anyway. Activation slot may persist on server until next sweep.`
          );
        } else {
          console.warn("[LicenseManager] Dodo deactivate server error:", result);
        }
      } catch (e) {
        console.error("[LicenseManager] deactivateDodoKey binding error:", e?.message ?? e);
      }
    } else if (license && license.provider === "dodo" && !license.instanceId) {
      console.warn(
        "[LicenseManager] Dodo deactivate: no instanceId in stored license (activated before instance_id was captured). Local file only removal."
      );
    } else if (license && license.provider === "dodo" && !deactivateDodoKeyNative) {
      console.warn(
        "[LicenseManager] deactivateDodoKey not in binary \u2014 skipping server deactivation. Rebuild the native module."
      );
    }
    this.removeLocalLicenseFile();
    this.cachedPremium = false;
    console.log("[LicenseManager] License deactivated locally.");
  }
  /**
   * Get the hardware ID for display to the user (for support purposes).
   */
  getHardwareId() {
    return getHardwareId ? getHardwareId() : "unavailable";
  }
  /**
   * Clear the in-memory cache (forces re-read from disk on next isPremium call).
   */
  clearCache() {
    this.cachedPremium = null;
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LicenseManager,
  OFFLINE_GRACE_MS,
  offlineTooLong
});
//# sourceMappingURL=LicenseManager.js.map
