try{if(process.env.NATIVELY_UI_EVAL==='1'&&!globalThis.__nativelyDnsPinned){globalThis.__nativelyDnsPinned=1;var __dns=require('dns');var __ol=__dns.lookup.bind(__dns);__dns.lookup=function(h,o,cb){if(typeof o==='function'){cb=o;o={};}if(h==='api.natively.software'){return __dns.resolve4(h,function(e,a){if(e||!a||!a.length)return __ol(h,o,cb);if(o&&o.all)return cb(null,[{address:a[0],family:4}]);return cb(null,a[0],4);});}return __ol(h,o,cb);};console.log('[eval] dns.lookup→resolve4 pinned for api.natively.software');}}catch(__e){try{console.warn('[eval] dns pin banner failed:',__e&&__e.message);}catch(_){}}
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// premium/electron/knowledge/DocumentReader.ts
var DocumentReader_exports = {};
__export(DocumentReader_exports, {
  extractDocumentText: () => extractDocumentText
});
module.exports = __toCommonJS(DocumentReader_exports);
var import_path = __toESM(require("path"));

// electron/services/SafeDocumentTextExtractor.ts
var crypto = __toESM(require("crypto"));
var fs = __toESM(require("fs"));
var path = __toESM(require("path"));
var import_url = require("url");
var SAFE_DOCUMENT_EXTENSIONS = /* @__PURE__ */ new Set([
  ".txt",
  ".md",
  ".markdown",
  ".json",
  ".csv",
  ".tsv",
  ".xml",
  ".html",
  ".htm",
  ".log",
  ".pdf",
  ".docx",
  // Source and config files (2026-09-10). A code-review mode could attach its
  // notes, its error log and its test results but NOT the code under review:
  // `debug_code_snippet.ts` was refused with `reference_upload_failed` while
  // the four files describing it uploaded fine. These are plain UTF-8 text and
  // go through the same parseTextFile / binary-sniff path as `.txt`.
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".py",
  ".go",
  ".java",
  ".kt",
  ".rs",
  ".c",
  ".h",
  ".cpp",
  ".hpp",
  ".cs",
  ".rb",
  ".php",
  ".swift",
  ".scala",
  ".sql",
  ".sh",
  ".ps1",
  ".yaml",
  ".yml",
  ".toml",
  ".ini",
  ".cfg",
  ".conf",
  ".graphql",
  ".proto",
  ".dart",
  ".lua",
  ".r",
  ".tf"
]);
var HTML_EXTENSIONS = /* @__PURE__ */ new Set([".html", ".htm"]);
var HTML_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "\u2013",
  mdash: "\u2014",
  hellip: "\u2026",
  copy: "\xA9",
  reg: "\xAE",
  trade: "\u2122",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201C",
  rdquo: "\u201D",
  bull: "\u2022",
  middot: "\xB7",
  deg: "\xB0",
  euro: "\u20AC",
  pound: "\xA3",
  yen: "\xA5"
};
var decodeHtmlEntities = (text) => text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (whole, body) => {
  if (body[0] === "#") {
    const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
    return Number.isFinite(code) && code > 0 && code <= 1114111 ? String.fromCodePoint(code) : whole;
  }
  const named = HTML_ENTITIES[body.toLowerCase()];
  return named ?? whole;
});
var htmlToText = (html) => {
  if (!/<[a-zA-Z!/]/.test(html)) return html;
  let s = html;
  s = s.replace(/<!--[\s\S]*?-->/g, " ");
  s = s.replace(/<(script|style|noscript|template|svg|canvas)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ");
  s = s.replace(/<head\b[^>]*>[\s\S]*?<\/head\s*>/gi, (head) => {
    const title = head.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
    return title ? `${title[1]}
` : " ";
  });
  s = s.replace(/<\/t[dh]\s*>\s*<t[dh]\b[^>]*>/gi, " | ");
  s = s.replace(/<t[dh]\b[^>]*>/gi, "");
  s = s.replace(/<\/t[dh]\s*>/gi, "");
  s = s.replace(/<\/tr\s*>/gi, "\n");
  s = s.replace(/<\/thead\s*>/gi, "\n");
  s = s.replace(/<li\b[^>]*>/gi, "\n- ");
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<\/(p|div|h[1-6]|li|ul|ol|table|tr|section|article|header|footer|blockquote|pre|dt|dd|figcaption)\s*>/gi, "\n");
  s = s.replace(/<(p|div|h[1-6]|ul|ol|table|section|article|header|footer|blockquote|pre|hr)\b[^>]*>/gi, "\n");
  s = s.replace(/<[^>]+>/g, " ");
  s = decodeHtmlEntities(s);
  s = s.replace(/ /g, " ");
  s = s.split("\n").map((line) => line.replace(/[ \t\r\f\v]+/g, " ").replace(/\s*\|\s*/g, " | ").trim()).join("\n");
  s = s.replace(/\n{3,}/g, "\n\n").trim();
  return s ? `${s}
` : s;
};
var SAFE_DOCUMENT_MAX_BYTES = 50 * 1024 * 1024;
var MIN_PARSE_TIMEOUT_MS = 3e4;
var MAX_PARSE_TIMEOUT_MS = 5 * 6e4;
var PARSE_TIMEOUT_MS_PER_MB = 2e3;
var PARSE_TIMEOUT_MS_OVERRIDE = process.env.NATIVELY_PARSE_TIMEOUT_MS ? Number(process.env.NATIVELY_PARSE_TIMEOUT_MS) : void 0;
var computeParseTimeoutMs = (fileSizeBytes) => {
  if (PARSE_TIMEOUT_MS_OVERRIDE !== void 0) return PARSE_TIMEOUT_MS_OVERRIDE;
  const sizeMb = fileSizeBytes / (1024 * 1024);
  return Math.min(MAX_PARSE_TIMEOUT_MS, Math.max(MIN_PARSE_TIMEOUT_MS, sizeMb * PARSE_TIMEOUT_MS_PER_MB));
};
var pdfjsWorkerSrcPinned = false;
var withTimeout = (promise, label, timeoutMs, onTimeout) => new Promise((resolve2, reject) => {
  let settled = false;
  const timer = setTimeout(() => {
    if (settled) return;
    settled = true;
    onTimeout?.();
    promise.catch(() => {
    });
    reject(new Error(`${label} timed out after ${timeoutMs}ms`));
  }, timeoutMs);
  promise.then(
    (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve2(value);
    },
    (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    }
  );
});
var pinPdfjsWorkerSrcOnce = async () => {
  if (pdfjsWorkerSrcPinned) return;
  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const current = pdfjsLib?.GlobalWorkerOptions?.workerSrc;
  let currentIsBroken = !current || current === "./pdf.worker.mjs";
  if (current && !currentIsBroken) {
    try {
      const candidatePath = current.startsWith("file://") ? (0, import_url.fileURLToPath)(current) : current;
      currentIsBroken = !fs.existsSync(candidatePath);
    } catch {
      currentIsBroken = true;
    }
  }
  if (currentIsBroken) {
    const workerPath = require.resolve("pdfjs-dist/legacy/build/pdf.worker.mjs");
    pdfjsLib.GlobalWorkerOptions.workerSrc = (0, import_url.pathToFileURL)(workerPath).href;
  }
  pdfjsWorkerSrcPinned = true;
};
var parseTextFile = (buffer, fileName, ext) => {
  if (buffer.length === 0) throw new Error(`${fileName} is empty`);
  if (buffer.length >= 2 && buffer[0] === 255 && buffer[1] === 254) {
    return buffer.subarray(2).toString("utf16le");
  }
  if (buffer.length >= 2 && buffer[0] === 254 && buffer[1] === 255) {
    const swapped = Buffer.allocUnsafe(buffer.length - 2);
    for (let index = 2; index + 1 < buffer.length; index += 2) {
      swapped[index - 2] = buffer[index + 1];
      swapped[index - 1] = buffer[index];
    }
    return swapped.toString("utf16le");
  }
  if (buffer.length >= 3 && buffer[0] === 239 && buffer[1] === 187 && buffer[2] === 191) {
    return buffer.subarray(3).toString("utf8");
  }
  if (buffer.subarray(0, Math.min(2048, buffer.length)).includes(0)) {
    throw new Error(`${fileName} looks binary despite ${ext}`);
  }
  return buffer.toString("utf8");
};
var extractSafeDocumentText = async (inputFilePath) => {
  const filePath = path.resolve(inputFilePath);
  const fileName = path.basename(filePath);
  const extension = path.extname(fileName).toLowerCase();
  if (!SAFE_DOCUMENT_EXTENSIONS.has(extension)) {
    throw new Error(`unsupported file type ${extension || "none"}`);
  }
  const stats = await fs.promises.lstat(filePath);
  if (!stats.isFile()) throw new Error("selected path is not a regular file");
  if (stats.size > SAFE_DOCUMENT_MAX_BYTES) throw new Error("file exceeds 50 MB limit");
  const binary = await fs.promises.readFile(filePath);
  const binarySha256 = crypto.createHash("sha256").update(binary).digest("hex");
  const parseTimeoutMs = computeParseTimeoutMs(stats.size);
  let content = "";
  let pageCount;
  let extractedPageCount;
  if (extension === ".pdf") {
    await pinPdfjsWorkerSrcOnce();
    const { PDFParse } = require("pdf-parse");
    const parser = new PDFParse({ data: binary });
    try {
      const data = await withTimeout(
        parser.getText(),
        "PDF parse",
        parseTimeoutMs,
        () => {
          parser.destroy().catch(() => {
          });
        }
      );
      pageCount = typeof data?.total === "number" && data.total > 0 ? data.total : Array.isArray(data?.pages) ? data.pages.length : void 0;
      if (Array.isArray(data?.pages) && data.pages.length > 0) {
        extractedPageCount = data.pages.filter(
          (page) => typeof page?.text === "string" && page.text.trim()
        ).length;
        content = data.pages.map(
          (page) => `[Page ${page.num}]
${typeof page.text === "string" ? page.text : ""}`
        ).join("\n\n");
      } else {
        content = String(data?.text || "");
      }
    } finally {
      await parser.destroy().catch(() => {
      });
    }
  } else if (extension === ".docx") {
    const mammoth = require("mammoth");
    const data = await withTimeout(
      mammoth.extractRawText({ path: filePath }),
      "DOCX parse",
      parseTimeoutMs
    );
    content = String(data?.value || "");
  } else {
    content = parseTextFile(binary, fileName, extension);
    if (HTML_EXTENSIONS.has(extension)) content = htmlToText(content);
  }
  if (!content.trim()) throw new Error("file parsed to empty text");
  return {
    filePath,
    fileName,
    extension,
    content,
    binarySha256,
    pageCount,
    extractedPageCount
  };
};

// premium/electron/knowledge/DocumentReader.ts
var MIN_PROFILE_DOCUMENT_CHARS = 50;
var MAX_PROFILE_DOCUMENT_CHARS = 2e5;
async function extractDocumentText(filePath) {
  const extracted = await extractSafeDocumentText(filePath);
  const text = extracted.content.trim();
  const kind = extracted.extension === ".pdf" ? "PDF" : extracted.extension === ".docx" ? "DOCX" : "document";
  if (text.length < MIN_PROFILE_DOCUMENT_CHARS) {
    throw new Error(`${kind} appears to contain very little text. It may be a scanned or corrupt document.`);
  }
  if (text.length > MAX_PROFILE_DOCUMENT_CHARS) {
    throw new Error(
      `${kind} is too long (${text.length.toLocaleString()} characters) to be a resume or job description \u2014 the limit is ${MAX_PROFILE_DOCUMENT_CHARS.toLocaleString()}. Please upload a shorter document. If this is meant to be a reference document, add it as a reference file under Modes Manager instead: long documents have no such limit there and stay fully searchable.`
    );
  }
  console.log(`[DocumentReader] Extracted ${text.length} chars from ${import_path.default.basename(filePath)}`);
  return text;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  extractDocumentText
});
//# sourceMappingURL=DocumentReader.js.map
