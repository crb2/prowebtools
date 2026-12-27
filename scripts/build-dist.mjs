import fs from "node:fs";
import path from "node:path";
import esbuild from "esbuild";

const ROOT = path.resolve(process.cwd());
const DIST = path.join(ROOT, "dist");
const OBFUSCATE = process.argv.includes("--obfuscate");

const EXCLUDED_DIRS = new Set([
  ".git",
  ".yt-dlp-tmp",
  ".yt-dlp-runtime-temp",
  "tmp_style_frames",
  "node_modules",
  "dist",
  "scripts"
]);

const EXCLUDED_ROOT_FILES = new Set([
  "server.js",
  "package.json",
  "package-lock.json",
  "render.yaml",
  "start-server-silent.vbs",
  ".gitignore"
]);

const EXCLUDED_EXTS = new Set([".part", ".tmp", ".pyd", ".vbs", ".log", ".bak", ".sh", ".bat"]);

let JavaScriptObfuscator = null;
if (OBFUSCATE) {
  const mod = await import("javascript-obfuscator");
  JavaScriptObfuscator = mod.default || mod;
}

function shouldSkip(relPosix, isDir) {
  const parts = relPosix.split("/");
  if (parts.some((p) => EXCLUDED_DIRS.has(p))) return true;
  if (isDir) return false;
  if (parts.length === 1 && EXCLUDED_ROOT_FILES.has(parts[0])) return true;
  if (parts[0].startsWith(".") && parts[0] !== ".htaccess") return true;
  const ext = path.extname(relPosix).toLowerCase();
  if (EXCLUDED_EXTS.has(ext)) return true;
  return false;
}

let jsBefore = 0;
let jsAfter = 0;
let cssBefore = 0;
let cssAfter = 0;
let fileCount = 0;
let jsCount = 0;
let cssCount = 0;

async function processFile(srcPath, destPath, relPosix) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const ext = path.extname(relPosix).toLowerCase();
  const isVendor = relPosix.startsWith("vendor/");

  if (ext === ".js" && !isVendor && !relPosix.endsWith(".min.js")) {
    const src = fs.readFileSync(srcPath, "utf8");
    jsBefore += Buffer.byteLength(src, "utf8");
    const min = await esbuild.transform(src, {
      loader: "js",
      minify: true,
      legalComments: "none",
      target: "es2020"
    });
    let out = min.code;
    if (OBFUSCATE && JavaScriptObfuscator) {
      try {
        out = JavaScriptObfuscator.obfuscate(out, {
          compact: true,
          renameGlobals: false,
          identifierNamesGenerator: "hexadecimal",
          stringArray: true,
          stringArrayEncoding: ["base64"],
          stringArrayThreshold: 0.75,
          controlFlowFlattening: false,
          deadCodeInjection: false,
          selfDefending: false
        }).getObfuscatedCode();
      } catch (err) {
        console.warn(`[warn] Obfuscation skipped for ${relPosix}, using minified output: ${err.message}`);
      }
    }
    fs.writeFileSync(destPath, out, "utf8");
    jsAfter += Buffer.byteLength(out, "utf8");
    jsCount += 1;
  } else if (ext === ".css" && !isVendor && !relPosix.endsWith(".min.css")) {
    const src = fs.readFileSync(srcPath, "utf8");
    cssBefore += Buffer.byteLength(src, "utf8");
    const min = await esbuild.transform(src, {
      loader: "css",
      minify: true,
      legalComments: "none"
    });
    fs.writeFileSync(destPath, min.code, "utf8");
    cssAfter += Buffer.byteLength(min.code, "utf8");
    cssCount += 1;
  } else {
    fs.copyFileSync(srcPath, destPath);
  }
  fileCount += 1;
}

async function walk(dir, relPrefix = "") {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const relPosix = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    const isDir = entry.isDirectory();
    if (shouldSkip(relPosix, isDir)) continue;
    const srcPath = path.join(dir, entry.name);
    const destPath = path.join(DIST, ...relPosix.split("/"));
    if (isDir) {
      await walk(srcPath, relPosix);
    } else {
      await processFile(srcPath, destPath, relPosix);
    }
  }
}

const fmtKb = (b) => `${(b / 1024).toFixed(1)} KB`;
const t0 = Date.now();
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
await walk(ROOT);

console.log(`Built dist/ (${OBFUSCATE ? "minified + obfuscated" : "minified + mangled"}) in ${Date.now() - t0} ms`);
console.log(`Files copied/built: ${fileCount}`);
console.log(`JS (${jsCount} files):  ${fmtKb(jsBefore)} -> ${fmtKb(jsAfter)}`);
console.log(`CSS (${cssCount} files): ${fmtKb(cssBefore)} -> ${fmtKb(cssAfter)}`);
console.log(`Excluded: server.js, package.json, package-lock.json, render.yaml, scripts/, .git/, node_modules/`);
