import cors from "cors";
import express from "express";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const app = express();
const PORT = process.env.PORT || 3000;
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
const DEFAULT_ALLOWED_ORIGINS = new Set([
    "https://prowebtools.in",
    "https://www.prowebtools.in"
]);
const MAX_UPLOAD_BYTES = 2 * 1024 ** 3;
const FFMPEG_BIN = process.env.FFMPEG_BIN || "ffmpeg";
const YT_DLP_TEMP_DIR = process.env.YT_DLP_TEMP_DIR || path.join(process.cwd(), ".yt-dlp-tmp");

function readPositiveIntEnv(key, fallback) {
    const raw = Number(process.env[key]);
    if (!Number.isFinite(raw) || raw <= 0) return fallback;
    return Math.floor(raw);
}

const FORMAT_CACHE_TTL_MS = readPositiveIntEnv("FORMAT_CACHE_TTL_MS", 5 * 60 * 1000);
const FORMAT_FETCH_BUDGET_MS = readPositiveIntEnv("FORMAT_FETCH_BUDGET_MS", 60000);
const FORMAT_FETCH_ATTEMPT_TIMEOUT_MS = readPositiveIntEnv("FORMAT_FETCH_ATTEMPT_TIMEOUT_MS", 45000);
const ENABLE_BROWSER_COOKIE_STRATEGIES = process.env.ENABLE_BROWSER_COOKIE_STRATEGIES === "1";
const FEEDBACK_TO = String(process.env.FEEDBACK_TO || "renoiomake103@gmail.com").trim();
const facebookFormatCache = new Map();
const youtubeFormatCache = new Map();
let feedbackMailerPromise = null;

function escapeHtml(input) {
    return String(input || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

async function getFeedbackMailer() {
    if (feedbackMailerPromise) return feedbackMailerPromise;

    feedbackMailerPromise = (async () => {
        const host = String(process.env.SMTP_HOST || "").trim();
        const port = Number(process.env.SMTP_PORT || 587);
        const user = String(process.env.SMTP_USER || "").trim();
        const pass = String(process.env.SMTP_PASS || "").trim();
        if (!host || !user || !pass) return null;

        const nodemailerModule = await import("nodemailer");
        const nodemailer = nodemailerModule?.default || nodemailerModule;
        const transporter = nodemailer.createTransport({
            host,
            port: Number.isFinite(port) && port > 0 ? port : 587,
            secure: Number(port) === 465,
            auth: { user, pass }
        });
        await transporter.verify();
        return transporter;
    })().catch(() => null);

    return feedbackMailerPromise;
}

function resolveWingetYtDlpPath(namePattern) {
    if (process.platform !== "win32") return "";
    const localAppData = process.env.LOCALAPPDATA;
    if (!localAppData) return "";
    const wingetPackagesDir = path.join(localAppData, "Microsoft", "WinGet", "Packages");
    try {
        const entries = fs.readdirSync(wingetPackagesDir, { withFileTypes: true });
        const packageDir = entries.find((entry) =>
            entry.isDirectory() && namePattern.test(entry.name)
        );
        if (!packageDir) return "";
        const packageExe = path.join(wingetPackagesDir, packageDir.name, "yt-dlp.exe");
        return fs.existsSync(packageExe) ? packageExe : "";
    } catch {
        return "";
    }
}

function findWindowsYtDlpCandidates() {
    if (process.platform !== "win32") return [];
    const homeDir = process.env.USERPROFILE || "";
    const results = [];
    const pushIf = (p) => {
        try { if (p && fs.existsSync(p)) results.push(p); } catch {}
    };

    const pyLocalDir = path.join(homeDir, "AppData", "Local", "Python");
    try {
        if (fs.existsSync(pyLocalDir)) {
            for (const sub of fs.readdirSync(pyLocalDir)) {
                pushIf(path.join(pyLocalDir, sub, "Scripts", "yt-dlp.exe"));
            }
        }
    } catch {}

    const pyProgramsDir = path.join(homeDir, "AppData", "Local", "Programs", "Python");
    try {
        if (fs.existsSync(pyProgramsDir)) {
            for (const sub of fs.readdirSync(pyProgramsDir)) {
                pushIf(path.join(pyProgramsDir, sub, "Scripts", "yt-dlp.exe"));
            }
        }
    } catch {}

    pushIf(path.join(homeDir, "AppData", "Roaming", "Odysync", "yt-dlp.exe"));
    pushIf(path.join(homeDir, "AppData", "Local", "Microsoft", "WindowsApps", "yt-dlp.exe"));
    pushIf(path.join(homeDir, "AppData", "Local", "bin", "yt-dlp.exe"));
    pushIf(path.join(process.cwd(), "yt-dlp.exe"));
    return results;
}

function resolveFfmpegBinary() {
    const fromEnv = String(process.env.FFMPEG_BIN || "").trim();
    if (fromEnv) return fromEnv;
    if (process.platform === "win32") {
        const homeDir = process.env.USERPROFILE || "";
        const wingetLink = path.join(homeDir, "AppData", "Local", "Microsoft", "WinGet", "Links", "ffmpeg.exe");
        try {
            if (fs.existsSync(wingetLink)) return wingetLink;
        } catch {}
    }
    return "ffmpeg";
}

const RESOLVED_FFMPEG_BIN = resolveFfmpegBinary();

function resolveYtDlpBinaryCandidates() {
    const fromEnv = String(process.env.YT_DLP_BIN || "").trim();
    if (fromEnv) return [fromEnv];

    const nightlyPath = resolveWingetYtDlpPath(/^yt-dlp\.yt-dlp\.nightly_/i);
    const stablePath = resolveWingetYtDlpPath(/^yt-dlp\.yt-dlp_/i);
    const windowsCandidates = findWindowsYtDlpCandidates();
    const homeDir = process.env.HOME || process.env.USERPROFILE || "";
    const posixCandidates = [
        path.join(homeDir, ".local", "bin", "yt-dlp"),
        "/opt/render/.local/bin/yt-dlp",
        "/opt/render/project/.local/bin/yt-dlp"
    ];
    const existingPosixCandidates = posixCandidates.filter((candidate) => {
        try {
            return Boolean(candidate) && fs.existsSync(candidate);
        } catch {
            return false;
        }
    });

    const candidates = [nightlyPath, stablePath, ...windowsCandidates, ...existingPosixCandidates, "yt-dlp"].filter(Boolean);
    return Array.from(new Set(candidates));
}

const YT_DLP_BIN_CANDIDATES = resolveYtDlpBinaryCandidates();
const YT_DLP_BIN = YT_DLP_BIN_CANDIDATES[0] || "yt-dlp";

try {
    fs.mkdirSync(YT_DLP_TEMP_DIR, { recursive: true });
} catch {
    // Keep running; spawn will fallback to system temp if this fails.
}

process.stdout?.on?.("error", () => {});
process.stderr?.on?.("error", () => {});

app.disable("x-powered-by");
app.set("trust proxy", 1);

// Security headers for every response
app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
    if (req.secure || req.get("x-forwarded-proto") === "https") {
        res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    res.setHeader(
        "Cross-Origin-Resource-Policy",
        req.path.startsWith("/api/fetch-") ? "cross-origin" : "same-site"
    );
    next();
});

// Lightweight in-memory rate limiter (no external dependency)
const rateBuckets = new Map();
function makeRateLimiter({ windowMs, max, keyPrefix }) {
    return (req, res, next) => {
        const now = Date.now();
        const ip = String(req.ip || req.socket?.remoteAddress || "unknown").slice(0, 64);
        const key = `${keyPrefix}:${ip}`;
        let entry = rateBuckets.get(key);
        if (!entry || now >= entry.resetAt) {
            entry = { count: 0, resetAt: now + windowMs };
            rateBuckets.set(key, entry);
        }
        entry.count += 1;
        if (rateBuckets.size > 5000) {
            for (const [k, v] of rateBuckets.entries()) {
                if (now >= v.resetAt) rateBuckets.delete(k);
            }
        }
        if (entry.count > max) {
            res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
            res.status(429).json({ error: "Too many requests. Please wait and try again." });
            return;
        }
        next();
    };
}

const feedbackLimiter = makeRateLimiter({ windowMs: 15 * 60 * 1000, max: 5, keyPrefix: "fb" });
const fetchLimiter = makeRateLimiter({ windowMs: 60 * 1000, max: 15, keyPrefix: "fetch" });
const tabLimiter = makeRateLimiter({ windowMs: 60 * 1000, max: 60, keyPrefix: "tab" });

const MAX_CONCURRENT_DOWNLOADS = Math.max(1, Number(process.env.MAX_CONCURRENT_DOWNLOADS) || 3);
const CONFIGURED_ALLOWED_ORIGINS = String(process.env.ALLOWED_ORIGINS || "https://prowebtools.in,https://www.prowebtools.in")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean);

function isAllowedCorsOrigin(origin) {
    if (!origin) return true; // Same-origin / curl / non-browser requests
    const normalized = String(origin).trim().replace(/\/+$/, "");
    if (CONFIGURED_ALLOWED_ORIGINS.includes(normalized)) return true;
    try {
        const u = new URL(normalized);
        if ((u.hostname === "localhost" || u.hostname === "127.0.0.1") && /^https?:$/.test(u.protocol)) {
            return true;
        }
    } catch {
        return false;
    }
    return false;
}

app.use(express.json({ limit: "1mb" }));
app.use(express.text({ type: ["text/*", "text/plain"], limit: "1mb" }));
app.use(
    cors({
        exposedHeaders: [
            "X-File-Name",
            "X-Video-Title",
            "X-Original-Duration",
            "X-Original-Filesize",
            "Content-Disposition"
        ],
        origin(origin, callback) {
            if (isAllowedCorsOrigin(origin)) {
                callback(null, true);
                return;
            }
            callback(null, false);
        }
    })
);

// Block sensitive/backend files and dotfiles before express.static
const BLOCKED_STATIC_PATHS = /^\/(?:server\.js|package(?:-lock)?\.json|render\.yaml|start-server-silent\.vbs|node_modules(?:\/|$)|\.yt-dlp-)/i;
const BLOCKED_STATIC_EXT = /\.(?:env|part|tmp|pyd|vbs|log|bak|sh|bat)$/i;
app.use((req, res, next) => {
    const p = (() => {
        try { return decodeURIComponent(req.path || "/"); } catch { return ""; }
    })();
    if (!p || p.includes("\0") || p.includes("..")) {
        res.status(400).end();
        return;
    }
    if (p.split("/").some((seg) => seg.startsWith(".") && seg.length > 1) || BLOCKED_STATIC_PATHS.test(p) || BLOCKED_STATIC_EXT.test(p)) {
        res.status(404).end();
        return;
    }
    next();
});
app.use(express.static(process.cwd(), { dotfiles: "deny" }));

function matchesDomain(hostname, domain) {
    const host = (hostname || "").toLowerCase();
    return host === domain || host.endsWith(`.${domain}`);
}

function isSupportedVideoHost(hostname) {
    return (
        matchesDomain(hostname, "youtu.be") ||
        matchesDomain(hostname, "youtube.com") ||
        matchesDomain(hostname, "youtube-nocookie.com") ||
        matchesDomain(hostname, "fb.watch") ||
        matchesDomain(hostname, "facebook.com")
    );
}

function isFacebookHost(hostname) {
    return matchesDomain(hostname, "fb.watch") || matchesDomain(hostname, "facebook.com");
}

function isYouTubeHost(hostname) {
    return (
        matchesDomain(hostname, "youtu.be") ||
        matchesDomain(hostname, "youtube.com") ||
        matchesDomain(hostname, "youtube-nocookie.com")
    );
}

function sanitizeName(raw) {
    return (raw || "youtube_audio")
        .replace(/[\\/:*?"<>|]/g, "")
        .replace(/[\r\n\t]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/[. ]+$/g, "") || "youtube_audio";
}

function getLikelyMimeByExt(ext) {
    const safe = (ext || "").toLowerCase();
    if (safe === "mp3") return "audio/mpeg";
    if (safe === "m4a" || safe === "mp4") return "audio/mp4";
    if (safe === "webm") return "audio/webm";
    if (safe === "opus") return "audio/ogg";
    if (safe === "ogg") return "audio/ogg";
    if (safe === "flac") return "audio/flac";
    if (safe === "wav") return "audio/wav";
    return "application/octet-stream";
}

function shouldTryAlternativeYtDlp(errorText) {
    const text = String(errorText || "");
    return (
        /cannot parse data|please report this issue on https:\/\/github\.com\/yt-dlp\/yt-dlp\/issues/i.test(text) ||
        /unsupported url|unable to extract|cannot extract/i.test(text) ||
        /yt-dlp is not installed|ENOENT|not recognized as an internal or external command/i.test(text)
    );
}

function runYtDlpCaptureWithBinary(bin, args, timeoutMs = 120000) {
    return new Promise((resolve, reject) => {
        const proc = spawn(bin, args, {
            windowsHide: true,
            env: {
                ...process.env,
                TEMP: YT_DLP_TEMP_DIR,
                TMP: YT_DLP_TEMP_DIR
            }
        });
        let stdout = "";
        let stderr = "";
        let timedOut = false;
        const timeoutId = setTimeout(() => {
            timedOut = true;
            try {
                proc.kill("SIGKILL");
            } catch {
                // ignore kill errors
            }
        }, Math.max(1000, Number(timeoutMs) || 120000));

        proc.stdout.on("data", (chunk) => {
            stdout += chunk.toString();
        });
        proc.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });
        proc.on("error", (error) => {
            clearTimeout(timeoutId);
            reject(error);
        });
        proc.on("close", (code) => {
            clearTimeout(timeoutId);
            if (timedOut) {
                reject(new Error("yt-dlp timed out while fetching metadata/formats."));
                return;
            }
            if (code === 0) {
                resolve({ stdout, stderr, bin });
                return;
            }
            const err = new Error(stderr.trim() || `yt-dlp exited with code ${code}`);
            reject(err);
        });
    });
}

async function runYtDlpCapture(args, timeoutMs = 120000) {
    let lastError = null;
    for (const bin of YT_DLP_BIN_CANDIDATES) {
        try {
            return await runYtDlpCaptureWithBinary(bin, args, timeoutMs);
        } catch (error) {
            lastError = error;
            if (!shouldTryAlternativeYtDlp(error?.message || String(error))) {
                break;
            }
        }
    }
    throw (lastError || new Error("yt-dlp failed to fetch metadata/formats."));
}

function runYtDlpExitWithBinary(bin, args, timeoutMs = 480000) {
    return new Promise((resolve, reject) => {
        const proc = spawn(bin, args, {
            windowsHide: true,
            env: {
                ...process.env,
                TEMP: YT_DLP_TEMP_DIR,
                TMP: YT_DLP_TEMP_DIR
            }
        });
        let stderr = "";
        let timedOut = false;
        const timeoutId = setTimeout(() => {
            timedOut = true;
            try {
                proc.kill("SIGKILL");
            } catch {
                // ignore kill errors
            }
        }, Math.max(1000, Number(timeoutMs) || 480000));
        proc.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });
        proc.on("error", (error) => {
            clearTimeout(timeoutId);
            reject(error);
        });
        proc.on("close", (code) => {
            clearTimeout(timeoutId);
            if (timedOut) {
                reject(new Error("yt-dlp timed out while downloading/merging this format."));
                return;
            }
            if (code === 0) {
                resolve({ stderr, bin });
                return;
            }
            const err = new Error(stderr.trim() || `yt-dlp exited with code ${code}`);
            reject(err);
        });
    });
}

async function runYtDlpExit(args, timeoutMs = 480000) {
    let lastError = null;
    for (const bin of YT_DLP_BIN_CANDIDATES) {
        try {
            return await runYtDlpExitWithBinary(bin, args, timeoutMs);
        } catch (error) {
            lastError = error;
            if (!shouldTryAlternativeYtDlp(error?.message || String(error))) {
                break;
            }
        }
    }
    throw (lastError || new Error("yt-dlp failed while downloading/merging this format."));
}

function runFfmpegScale(inputPath, outputPath, targetHeight, timeoutMs = 480000) {
    return new Promise((resolve, reject) => {
        const height = Math.max(144, Math.min(4320, Math.round(Number(targetHeight) || 0)));
        const proc = spawn(FFMPEG_BIN, [
            "-y",
            "-i",
            inputPath,
            "-vf",
            `scale=-2:${height}:flags=lanczos`,
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "23",
            "-c:a",
            "aac",
            "-b:a",
            "128k",
            "-movflags",
            "+faststart",
            outputPath
        ], {
            windowsHide: true
        });

        let stderr = "";
        let timedOut = false;
        const timeoutId = setTimeout(() => {
            timedOut = true;
            try {
                proc.kill("SIGKILL");
            } catch {
                // ignore kill errors
            }
        }, Math.max(1000, Number(timeoutMs) || 480000));

        proc.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });
        proc.on("error", (error) => {
            clearTimeout(timeoutId);
            reject(error);
        });
        proc.on("close", (code) => {
            clearTimeout(timeoutId);
            if (timedOut) {
                reject(new Error("ffmpeg timed out while converting this format."));
                return;
            }
            if (code === 0) {
                resolve({ stderr });
                return;
            }
            const err = new Error(stderr.trim() || `ffmpeg exited with code ${code}`);
            reject(err);
        });
    });
}

function mapYtDlpError(errorText) {
    const text = String(errorText || "");
    if (/cannot parse data|please report this issue on https:\/\/github\.com\/yt-dlp\/yt-dlp\/issues/i.test(text)) {
        return {
            status: 502,
            message: "Facebook changed this page format. Try opening the post publicly in browser and copy the direct /videos/ URL."
        };
    }
    if (/failed to decrypt with dpapi|dpapi/i.test(text)) {
        return {
            status: 400,
            message: "This Facebook link appears private, unavailable, or login-only. Please try a publicly accessible link."
        };
    }
    if (/timed out|timeout/i.test(text)) {
        return { status: 504, message: "This quality is taking too long to process. Try 1080p/720p or retry in a minute." };
    }
    if (/ffmpeg.*not found|ffmpeg is not recognized|no such file or directory.*ffmpeg/i.test(text)) {
        return { status: 500, message: "ffmpeg is required for converted quality downloads. Install ffmpeg and restart backend." };
    }
    if (/ffmpeg|avconv|postprocessing: ffprobe and ffmpeg not found/i.test(text)) {
        return { status: 500, message: "High-quality Facebook formats require ffmpeg to merge video+audio. Install ffmpeg and restart backend." };
    }
    if (/HTTP Error 429/i.test(text)) {
        return { status: 429, message: "YouTube is rate-limiting this network right now (429). Please wait a few minutes and try again, or change network." };
    }
    if (/HTTP Error 403/i.test(text)) {
        return { status: 403, message: "YouTube denied access to this video (403). Try another video, switch network, or use upload fallback." };
    }
    if (/not found|ENOENT|is not recognized as an internal or external command/i.test(text)) {
        return { status: 500, message: "yt-dlp is not installed or not in PATH. Install it and restart backend." };
    }
    if (/login required|private|not available|unsupported url|cannot extract/i.test(text)) {
        return {
            status: 400,
            message: "This Facebook link may be private, expired, or requires login. Try opening the video publicly and copy the direct video page URL."
        };
    }
    return { status: 500, message: text || "yt-dlp failed to fetch this link." };
}

function buildExactHeightSelector(height) {
    const h = Math.max(144, Math.min(4320, Math.round(Number(height) || 0)));
    return `best[height=${h}]/bestvideo[height=${h}]+bestaudio/best[height=${h}]`;
}

function resolveRequestedFormatSelector(requestedFormatId) {
    const raw = String(requestedFormatId || "").trim();
    if (!raw) return "";
    const heightMatch = raw.match(/^h:(\d{3,4})$/i);
    if (heightMatch) {
        return buildExactHeightSelector(Number(heightMatch[1] || 0));
    }
    if (raw.startsWith("-") || !/^[a-zA-Z0-9._+:\/\[\]-]{1,80}$/.test(raw)) {
        return "";
    }
    return raw;
}

async function resolveShareUrl(urlText) {
    let parsed;
    try {
        parsed = new URL(urlText);
    } catch {
        return urlText;
    }

    const host = (parsed.hostname || "").toLowerCase();
    if (!isFacebookHost(host)) return parsed.toString();

    const path = (parsed.pathname || "").toLowerCase();
    const isFacebookShare = path.startsWith("/share/");
    const isFacebookRedirector = (host === "l.facebook.com" || host === "lm.facebook.com") && path.startsWith("/l.php");
    const isFbWatch = host === "fb.watch";

    const normalizeFacebookUrl = (rawUrl) => {
        try {
            const raw = new URL(rawUrl);
            const rawHost = (raw.hostname || "").toLowerCase();
            if ((rawHost === "l.facebook.com" || rawHost === "lm.facebook.com") && raw.pathname.toLowerCase() === "/l.php") {
                const redirected = raw.searchParams.get("u");
                if (redirected) {
                    try {
                        const decoded = new URL(redirected);
                        if (isFacebookHost(decoded.hostname)) {
                            decoded.hash = "";
                            return decoded.toString();
                        }
                    } catch {
                        // keep the original URL if u= is not a valid absolute URL
                    }
                }
            }
            const pathLower = (raw.pathname || "").toLowerCase();
            const pruned = new URL(raw.toString());
            const keepOnly = (allowedKeys = []) => {
                const nextParams = new URLSearchParams();
                for (const key of allowedKeys) {
                    const value = pruned.searchParams.get(key);
                    if (value) nextParams.set(key, value);
                }
                pruned.search = nextParams.toString() ? `?${nextParams.toString()}` : "";
            };

            // Normalize known Facebook video/reel patterns to canonical, extractor-friendly URLs.
            if (/^\/reel\/\d+\/?$/i.test(pathLower) || /^\/[^/]+\/reels\/\d+\/?$/i.test(pathLower)) {
                keepOnly([]);
            } else if (/\/videos\/\d+\/?$/i.test(pathLower)) {
                keepOnly([]);
            } else if (pathLower === "/watch" || pathLower === "/watch/") {
                keepOnly(["v"]);
            } else if (pathLower.startsWith("/share/")) {
                // share links are transient wrappers; drop tracking noise.
                keepOnly([]);
            } else {
                // Generic cleanup: remove known tracking params.
                const trackingParams = [
                    "rdid",
                    "share_url",
                    "mibextid",
                    "sfnsn",
                    "refsrc",
                    "ref",
                    "locale2",
                    "__tn__",
                    "paipv",
                    "s",
                    "notif_id",
                    "notif_t",
                    "fs",
                    "hoisted_section_header_type",
                    "eid",
                    "_rdr"
                ];
                for (const key of trackingParams) {
                    pruned.searchParams.delete(key);
                }
                pruned.search = pruned.searchParams.toString() ? `?${pruned.searchParams.toString()}` : "";
            }
            raw.search = pruned.search;
            raw.hash = "";
            return raw.toString();
        } catch {
            return rawUrl;
        }
    };

    const extractFacebookCanonicalFromHtml = (htmlText) => {
        const html = String(htmlText || "");
        if (!html) return "";
        const candidates = [
            /<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)["']/i,
            /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i,
            /"canonical_url":"([^"]+)"/i,
            /"video_url":"([^"]+)"/i
        ];
        for (const pattern of candidates) {
            const match = html.match(pattern);
            if (!match || !match[1]) continue;
            const decoded = match[1].replace(/\\\//g, "/").replace(/&amp;/g, "&");
            try {
                const parsedCandidate = new URL(decoded);
                if (isFacebookHost(parsedCandidate.hostname)) {
                    return normalizeFacebookUrl(parsedCandidate.toString());
                }
            } catch {
                // keep searching
            }
        }
        return "";
    };

    const addFacebookHostVariants = (inputUrl, target) => {
        let base;
        try {
            base = new URL(inputUrl);
        } catch {
            return;
        }
        const baseHost = (base.hostname || "").toLowerCase();
        if (!isFacebookHost(baseHost) || baseHost === "fb.watch") {
            target.add(base.toString());
            return;
        }
        for (const variantHost of ["www.facebook.com", "m.facebook.com", "mbasic.facebook.com", "basic.facebook.com"]) {
            const next = new URL(base.toString());
            next.hostname = variantHost;
            next.hash = "";
            target.add(next.toString());
        }
    };

    if (!isFacebookShare && !isFacebookRedirector && !isFbWatch) {
        return normalizeFacebookUrl(parsed.toString());
    }

    const attemptUrls = new Set();
    addFacebookHostVariants(parsed.toString(), attemptUrls);

    try {
        for (const candidateUrl of attemptUrls) {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 8000);
            try {
                const response = await fetch(candidateUrl, {
                    method: "GET",
                    redirect: "follow",
                    signal: controller.signal,
                    headers: {
                        "user-agent": "Mozilla/5.0"
                    }
                });
                clearTimeout(timeout);
                let resolvedRaw = response.url || candidateUrl;
                let resolved = normalizeFacebookUrl(resolvedRaw);

                // Some /share/r links stay on a shell URL; parse canonical/og:url from HTML (Facebook hosts only, bounded read).
                let resolvedHostCheck = "";
                try { resolvedHostCheck = new URL(resolved).hostname; } catch {}
                if (isFacebookHost(resolvedHostCheck) && /\/share\//i.test(new URL(resolved).pathname)) {
                    try {
                        const html = (await response.text()).slice(0, 512 * 1024);
                        const canonical = extractFacebookCanonicalFromHtml(html);
                        if (canonical) {
                            resolved = canonical;
                        }
                    } catch {
                        // ignore HTML parse errors and use redirect result
                    }
                } else {
                    try {
                        await response.body?.cancel();
                    } catch {
                        // ignore stream cancel errors
                    }
                }
                try {
                    const resolvedParsed = new URL(resolved);
                    const resolvedHost = (resolvedParsed.hostname || "").toLowerCase();
                    if (/^(m|mbasic|basic)\.facebook\.com$/i.test(resolvedHost)) {
                        resolvedParsed.hostname = "www.facebook.com";
                    }
                    resolvedParsed.hash = "";
                    return resolvedParsed.toString();
                } catch {
                    return resolved;
                }
            } catch {
                clearTimeout(timeout);
                // try next variant
            }
        }
    } catch {
        // fall through to normalized original below
    }

    return normalizeFacebookUrl(parsed.toString());
}

function buildFacebookCandidateUrls(...sources) {
    const result = new Set();
    const add = (candidate) => {
        let parsed;
        try {
            parsed = new URL(String(candidate || ""));
        } catch {
            return;
        }
        if (!isFacebookHost(parsed.hostname)) return;
        parsed.hash = "";
        const host = (parsed.hostname || "").toLowerCase();
        result.add(parsed.toString());
        if (host === "fb.watch") return;
        for (const variantHost of ["www.facebook.com", "m.facebook.com", "mbasic.facebook.com", "basic.facebook.com"]) {
            const variant = new URL(parsed.toString());
            variant.hostname = variantHost;
            variant.hash = "";
            result.add(variant.toString());
        }
    };

    sources.flat().forEach((source) => add(source));
    return Array.from(result);
}

// Auto-shutdown manager when all browser tabs are closed
const activeDownloaderTabs = new Map();
let activeDownloadsInProgress = 0;
let idleShutdownTimer = null;
let hasHadActiveTab = false;
const SERVER_STARTUP_TIME = Date.now();
const STARTUP_GRACE_MS = 60000; // Allow 60s initial grace period for browser to connect
const IDLE_SHUTDOWN_TIMEOUT_MS = 15000; // Auto-exit 15s after last tab closes

function scheduleIdleShutdownCheck() {
    const now = Date.now();
    if (!hasHadActiveTab && (now - SERVER_STARTUP_TIME < STARTUP_GRACE_MS)) return;

    for (const [id, lastSeen] of activeDownloaderTabs.entries()) {
        if (now - lastSeen > 12000) {
            activeDownloaderTabs.delete(id);
        }
    }

    if (activeDownloaderTabs.size === 0 && activeDownloadsInProgress === 0) {
        if (!idleShutdownTimer) {
            idleShutdownTimer = setTimeout(() => {
                if (activeDownloaderTabs.size === 0 && activeDownloadsInProgress === 0) {
                    console.log("No active browser tabs or downloads detected. Auto-closing backend server...");
                    process.exit(0);
                }
            }, IDLE_SHUTDOWN_TIMEOUT_MS);
        }
    } else {
        if (idleShutdownTimer) {
            clearTimeout(idleShutdownTimer);
            idleShutdownTimer = null;
        }
    }
}

// Periodic check every 4 seconds
setInterval(scheduleIdleShutdownCheck, 4000);

app.get("/api/health", (_req, res) => {
    res.json({ ok: true, activeTabs: activeDownloaderTabs.size, inProgress: activeDownloadsInProgress });
});

app.post("/api/heartbeat", tabLimiter, (req, res) => {
    let tabId = "tab_default";
    if (typeof req.body === "string") {
        try { tabId = String(JSON.parse(req.body)?.tabId || tabId); } catch (_) { tabId = req.body; }
    } else if (req.body && typeof req.body === "object") {
        tabId = String(req.body.tabId || tabId);
    }
    tabId = tabId.replace(/[\r\n]/g, "").slice(0, 64) || "tab_default";
    if (activeDownloaderTabs.size < 500 || activeDownloaderTabs.has(tabId)) {
        activeDownloaderTabs.set(tabId, Date.now());
    }
    hasHadActiveTab = true;
    if (idleShutdownTimer) {
        clearTimeout(idleShutdownTimer);
        idleShutdownTimer = null;
    }
    res.json({ ok: true, activeTabs: activeDownloaderTabs.size });
});

app.post("/api/tab-closed", tabLimiter, (req, res) => {
    let tabId = "";
    if (typeof req.body === "string") {
        try { tabId = String(JSON.parse(req.body)?.tabId || ""); } catch (_) { tabId = req.body; }
    } else if (req.body && typeof req.body === "object") {
        tabId = String(req.body.tabId || "");
    }
    tabId = tabId.replace(/[\r\n]/g, "").slice(0, 64);
    if (tabId) {
        activeDownloaderTabs.delete(tabId);
    }
    scheduleIdleShutdownCheck();
    res.json({ ok: true, activeTabs: activeDownloaderTabs.size });
});

app.get("/", (_req, res) => {
    res.status(200).send("Backend running");
});

app.post("/api/feedback", feedbackLimiter, async (req, res) => {
    const name = String(req.body?.name || "").replace(/[\r\n]+/g, " ").trim();
    const email = String(req.body?.email || "").replace(/[\r\n]+/g, "").trim();
    const message = String(req.body?.message || "").trim();

    if (!name || !email || !message) {
        res.status(400).json({ error: "Name, email, and message are required." });
        return;
    }
    if (name.length > 120) {
        res.status(400).json({ error: "Name is too long." });
        return;
    }
    if (email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) {
        res.status(400).json({ error: "Please provide a valid email address." });
        return;
    }
    if (message.length > 6000) {
        res.status(400).json({ error: "Feedback message is too long." });
        return;
    }

    const transporter = await getFeedbackMailer();
    if (!transporter) {
        res.status(503).json({ error: "Feedback email service is not configured yet." });
        return;
    }

    const escapedName = escapeHtml(name);
    const escapedEmail = escapeHtml(email);
    const escapedMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
    const submittedAt = new Date().toISOString();

    try {
        await transporter.sendMail({
            from: String(process.env.FEEDBACK_FROM || process.env.SMTP_USER || "no-reply@prowebtools.in"),
            to: FEEDBACK_TO,
            replyTo: email,
            subject: `New ProwebTools Feedback from ${name}`,
            text: `Name: ${name}\nEmail: ${email}\nSubmitted At: ${submittedAt}\n\nMessage:\n${message}`,
            html: `
                <h2>New Feedback Submission</h2>
                <p><strong>Name:</strong> ${escapedName}</p>
                <p><strong>Email:</strong> ${escapedEmail}</p>
                <p><strong>Submitted At:</strong> ${escapeHtml(submittedAt)}</p>
                <p><strong>Message:</strong></p>
                <p>${escapedMessage}</p>
            `
        });
        res.json({ ok: true });
    } catch (error) {
        console.error("Feedback send error:", error?.message || error);
        res.status(500).json({ error: "Failed to send feedback email." });
    }
});

app.post("/api/fetch-video", fetchLimiter, async (req, res) => {
    const urlText = String(req.body?.url || "").trim();
    if (!urlText) {
        res.status(400).json({ error: "URL is required." });
        return;
    }

    let parsed;
    try {
        parsed = new URL(urlText);
    } catch {
        res.status(400).json({ error: "Invalid URL." });
        return;
    }

    if (!/^https?:$/i.test(parsed.protocol)) {
        res.status(400).json({ error: "Only http/https links are supported." });
        return;
    }

    if (!isSupportedVideoHost(parsed.hostname)) {
        res.status(400).json({ error: "This endpoint supports YouTube and Facebook links." });
        return;
    }

    try {
        const sourceUrl = await resolveShareUrl(parsed.toString());

        const meta = await runYtDlpCapture([
            "--no-playlist",
            "-f",
            "bestaudio/best",
            "--print",
            "%(title)s",
            "--print",
            "%(ext)s",
            "--print",
            "%(duration)s",
            "--print",
            "%(filesize)s",
            "--print",
            "%(filesize_approx)s",
            sourceUrl
        ]);
        const lines = meta.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        const rawTitle = (lines[0] || "youtube_audio").replace(/[\r\n\t]/g, " ").replace(/\s+/g, " ").trim();
        const title = sanitizeName(rawTitle);
        const ext = sanitizeName(lines[1] || "m4a").replace(/\./g, "") || "m4a";
        const durationSec = Number(lines[2] || 0);
        const filesizeExact = Number(lines[3] || 0);
        const filesizeApprox = Number(lines[4] || 0);
        const originalSize = Number.isFinite(filesizeExact) && filesizeExact > 0 ? filesizeExact : filesizeApprox;
        const fileName = `${title}.${ext}`;

        res.setHeader("Content-Type", getLikelyMimeByExt(ext));
        res.setHeader("X-File-Name", encodeURIComponent(fileName));
        res.setHeader("X-Video-Title", encodeURIComponent(rawTitle || title));
        if (Number.isFinite(durationSec) && durationSec > 0) {
            res.setHeader("X-Original-Duration", String(Math.round(durationSec)));
        }
        if (Number.isFinite(originalSize) && originalSize > 0) {
            res.setHeader("X-Original-Filesize", String(Math.round(originalSize)));
        }
        res.setHeader("Content-Disposition", `inline; filename*=UTF-8''${encodeURIComponent(fileName)}`);
        res.setHeader("Cache-Control", "no-store");

        const proc = spawn(YT_DLP_BIN, [
            "--no-playlist",
            "-f",
            "bestaudio/best",
            "-o",
            "-",
            sourceUrl
        ], {
            windowsHide: true,
            env: {
                ...process.env,
                TEMP: YT_DLP_TEMP_DIR,
                TMP: YT_DLP_TEMP_DIR
            }
        });

        let streamedBytes = 0;
        let stderrText = "";
        let endedBySizeLimit = false;

        proc.stdout.on("data", (chunk) => {
            streamedBytes += chunk.length;
            if (streamedBytes > MAX_UPLOAD_BYTES) {
                endedBySizeLimit = true;
                proc.kill("SIGKILL");
                return;
            }
            if (!res.writableEnded) {
                res.write(chunk);
            }
        });

        proc.stderr.on("data", (chunk) => {
            stderrText += chunk.toString();
        });

        proc.on("error", (error) => {
            if (!res.headersSent) {
                const mapped = mapYtDlpError(error.message);
                res.status(mapped.status).json({ error: mapped.message });
            } else {
                res.end();
            }
        });

        proc.on("close", (code) => {
            if (endedBySizeLimit) {
                if (!res.headersSent) {
                    res.status(413).json({ error: "Downloaded file exceeds 2 GB limit." });
                } else {
                    res.end();
                }
                return;
            }
            if (code === 0) {
                if (!res.writableEnded) {
                    res.end();
                }
                return;
            }
            const mapped = mapYtDlpError(stderrText);
            if (!res.headersSent) {
                res.status(mapped.status).json({ error: mapped.message });
            } else {
                res.end();
            }
        });

        req.on("close", () => {
            if (!proc.killed) {
                proc.kill("SIGKILL");
            }
        });
    } catch (error) {
        const mapped = mapYtDlpError(error?.message || String(error));
        res.status(mapped.status).json({ error: mapped.message });
    }
});

app.post("/api/fetch-facebook-video", fetchLimiter, async (req, res) => {
    const urlText = String(req.body?.url || "").trim();
    if (!urlText) {
        res.status(400).json({ error: "URL is required." });
        return;
    }

    let parsed;
    try {
        parsed = new URL(urlText);
    } catch {
        res.status(400).json({ error: "Invalid URL." });
        return;
    }

    if (!/^https?:$/i.test(parsed.protocol)) {
        res.status(400).json({ error: "Only http/https links are supported." });
        return;
    }

    if (!isFacebookHost(parsed.hostname)) {
        res.status(400).json({ error: "This endpoint supports Facebook links only." });
        return;
    }

    try {
        const listFormats = Boolean(req.body?.listFormats);
        const requestedFormatId = String(req.body?.formatId || "").trim();
        const cacheKey = parsed.toString();
        const cached = facebookFormatCache.get(cacheKey);
        const hasFreshCache = Boolean(cached && (Date.now() - cached.at) < FORMAT_CACHE_TTL_MS);
        if (listFormats && hasFreshCache) {
            res.json({
                ok: true,
                title: cached.title,
                formats: cached.formats
            });
            return;
        }
        const sourceUrl = await resolveShareUrl(parsed.toString());
        const candidateUrls = buildFacebookCandidateUrls(sourceUrl, parsed.toString());
        const strategies = [
            {
                name: "facebook-mp4-edge-cookies",
                formatSelector: "best[ext=mp4]/best",
                args: [
                    "--no-playlist",
                    "--cookies-from-browser",
                    "edge",
                    "--add-header",
                    "Referer:https://www.facebook.com/",
                    "--add-header",
                    "User-Agent:Mozilla/5.0"
                ]
            },
            {
                name: "facebook-mp4-chrome-cookies",
                formatSelector: "best[ext=mp4]/best",
                args: [
                    "--no-playlist",
                    "--cookies-from-browser",
                    "chrome",
                    "--add-header",
                    "Referer:https://www.facebook.com/",
                    "--add-header",
                    "User-Agent:Mozilla/5.0"
                ]
            },
            {
                name: "facebook-mp4",
                formatSelector: "best[ext=mp4]/best",
                args: [
                    "--no-playlist",
                    "--add-header",
                    "Referer:https://www.facebook.com/",
                    "--add-header",
                    "User-Agent:Mozilla/5.0"
                ]
            },
            {
                name: "facebook-best-edge-cookies",
                formatSelector: "best",
                args: [
                    "--no-playlist",
                    "--cookies-from-browser",
                    "edge",
                    "--add-header",
                    "Referer:https://www.facebook.com/",
                    "--add-header",
                    "User-Agent:Mozilla/5.0"
                ]
            },
            {
                name: "facebook-best-chrome-cookies",
                formatSelector: "best",
                args: [
                    "--no-playlist",
                    "--cookies-from-browser",
                    "chrome",
                    "--add-header",
                    "Referer:https://www.facebook.com/",
                    "--add-header",
                    "User-Agent:Mozilla/5.0"
                ]
            },
            {
                name: "facebook-best",
                formatSelector: "best",
                args: [
                    "--no-playlist",
                    "--add-header",
                    "Referer:https://www.facebook.com/",
                    "--add-header",
                    "User-Agent:Mozilla/5.0"
                ]
            },
            {
                name: "generic-best",
                formatSelector: "best",
                args: [
                    "--no-playlist"
                ]
            }
        ];
        const strategiesFiltered = ENABLE_BROWSER_COOKIE_STRATEGIES
            ? strategies
            : strategies.filter((s) => !s.name.includes("cookies"));
        const strategyByName = new Map(strategiesFiltered.map((s) => [s.name, s]));
        const orderedDownloadStrategies = [
            "facebook-best",
            "generic-best",
            "facebook-mp4",
            "facebook-best-edge-cookies",
            "facebook-best-chrome-cookies",
            "facebook-mp4-edge-cookies",
            "facebook-mp4-chrome-cookies"
        ].map((name) => strategyByName.get(name)).filter(Boolean);

        function buildStrategyArgs(strategy, formatSelector) {
            const args = [...strategy.args];
            if (formatSelector) {
                args.push("-f", formatSelector);
            }
            return args;
        }

        function mapFormatsFromInfo(info) {
            const formats = Array.isArray(info?.formats) ? info.formats : [];
            const pickedByHeight = new Map();

            formats.forEach((fmt) => {
                const explicitWidth = Number(fmt?.width || 0);
                const explicitHeightRaw = Number(fmt?.height || 0);
                // Normalize portrait/landscape streams to "p" by shorter side
                // so 540x960 is treated as 540p (not 960p).
                const explicitHeight = explicitWidth > 0 && explicitHeightRaw > 0
                    ? Math.min(explicitWidth, explicitHeightRaw)
                    : explicitHeightRaw;
                const resolutionText = String(fmt?.resolution || "").toLowerCase();
                const formatNoteText = String(fmt?.format_note || "").toLowerCase();
                const formatText = String(fmt?.format || "").toLowerCase();
                const qualityText = String(fmt?.quality || "").toLowerCase();
                const formatIdText = String(fmt?.format_id || "").toLowerCase();
                let parsedHeight = 0;

                if (!explicitHeight) {
                    const noteMatch = formatNoteText.match(/(\d{3,4})p/);
                    if (noteMatch) parsedHeight = Number(noteMatch[1] || 0);
                }
                if (!explicitHeight && !parsedHeight) {
                    const anyLabel = `${formatText} ${qualityText} ${formatIdText}`;
                    const pMatch = anyLabel.match(/(\d{3,4})p/);
                    if (pMatch) parsedHeight = Number(pMatch[1] || 0);
                }
                if (!explicitHeight && !parsedHeight) {
                    const resMatch = resolutionText.match(/(\d{3,5})x(\d{3,5})/);
                    if (resMatch) {
                        const a = Number(resMatch[1] || 0);
                        const b = Number(resMatch[2] || 0);
                        parsedHeight = Math.min(a, b);
                    }
                }

                const height = explicitHeight || parsedHeight;
                const formatId = String(fmt?.format_id || "").trim();
                const hasVideo = fmt?.vcodec && fmt.vcodec !== "none";
                const hasAudio = fmt?.acodec && fmt.acodec !== "none";
                if (!height || !formatId || !hasVideo) return;

                const normalizedFmt = {
                    ...fmt,
                    _resolvedHeight: height
                };
                const existing = pickedByHeight.get(height);
                const currentScore = Number(normalizedFmt?.tbr || 0);
                const existingScore = existing ? Number(existing?.tbr || 0) : -1;
                const existingHasAudio = Boolean(existing?.acodec && existing.acodec !== "none");
                // Prefer variants that already include audio. If both are same class, pick higher bitrate.
                if (
                    !existing ||
                    (hasAudio && !existingHasAudio) ||
                    (hasAudio === existingHasAudio && currentScore > existingScore)
                ) {
                    pickedByHeight.set(height, normalizedFmt);
                }
            });

            return Array.from(pickedByHeight.values())
                .sort((a, b) => Number(b?._resolvedHeight || b?.height || 0) - Number(a?._resolvedHeight || a?.height || 0))
                .map((fmt) => {
                    const h = Number(fmt?._resolvedHeight || fmt?.height || 0);
                    const fps = Number(fmt?.fps || 0);
                    const ext = String(fmt?.ext || "mp4").toLowerCase();
                    const tbr = Number(fmt?.tbr || 0);
                    const acodecText = String(fmt?.acodec || "").toLowerCase();
                    const formatNoteText = String(fmt?.format_note || "").toLowerCase();
                    const formatText = String(fmt?.format || "").toLowerCase();
                    const hasAudio = !(
                        acodecText === "none" ||
                        /\bvideo only\b/.test(formatNoteText) ||
                        /\bvideo only\b/.test(formatText)
                    );
                    return {
                        id: `h:${h}`,
                        height: h,
                        resolution: String(fmt?.resolution || ""),
                        ext,
                        fps,
                        tbr,
                        hasAudio,
                        label: `${h}p${fps ? ` ${fps}fps` : ""} (${hasAudio ? "with audio" : "adaptive"})`
                    };
                });
        }

        if (listFormats) {
            let chosenInfo = null;
            let chosenTitle = "";
            let lastFormatError = "";
            let discoveredTitle = "";
            const rememberFormatError = (error) => {
                const text = String(error?.message || error || "");
                if (!text) return;
                if (/dpapi/i.test(text) && lastFormatError) return;
                lastFormatError = text;
            };
            let bestScore = -1;
            let stopEarly = false;
            const startedAt = Date.now();
            const candidatePriority = buildFacebookCandidateUrls(sourceUrl, parsed.toString());
            const prioritizedUrls = Array.from(new Set([...candidatePriority, ...candidateUrls]));
            const listStrategyOrder = [
                "facebook-best",
                "generic-best",
                "facebook-best-edge-cookies",
                "facebook-best-chrome-cookies",
                "facebook-mp4-edge-cookies",
                "facebook-mp4-chrome-cookies",
                "facebook-mp4"
            ];
            const listStrategies = listStrategyOrder
                .map((name) => strategyByName.get(name))
                .filter(Boolean);

            for (const candidateUrl of prioritizedUrls) {
                for (const strategy of listStrategies) {
                    if ((Date.now() - startedAt) > FORMAT_FETCH_BUDGET_MS) {
                        stopEarly = true;
                        break;
                    }
                    try {
                        const infoRaw = await runYtDlpCapture([
                            ...buildStrategyArgs(strategy, null),
                            "-J",
                            candidateUrl
                        ], FORMAT_FETCH_ATTEMPT_TIMEOUT_MS);
                        const parsedInfo = JSON.parse(infoRaw.stdout || "{}");
                        discoveredTitle = discoveredTitle || String(parsedInfo?.title || "").trim();
                        const mapped = mapFormatsFromInfo(parsedInfo);
                        if (!mapped.length) throw new Error("No downloadable video formats found.");
                        const maxHeight = mapped.reduce((max, f) => Math.max(max, Number(f?.height || 0)), 0);
                        const withAudioCount = mapped.reduce((acc, f) => acc + (f?.hasAudio ? 1 : 0), 0);
                        const score = (maxHeight * 10000) + (mapped.length * 100) + withAudioCount;
                        if (score > bestScore) {
                            bestScore = score;
                            chosenInfo = mapped;
                            chosenTitle = String(parsedInfo?.title || "facebook_video").trim();
                            if (maxHeight >= 1440 || (maxHeight >= 1080 && mapped.length >= 3)) {
                                stopEarly = true;
                            }
                        }
                    } catch (error) {
                        rememberFormatError(error);
                    }
                    if (stopEarly) break;
                }
                if (stopEarly) break;
            }

            if (!chosenInfo) {
                if (cached?.formats?.length) {
                    res.json({
                        ok: true,
                        title: cached.title || "facebook_video",
                        formats: cached.formats,
                        cached: true
                    });
                    return;
                }
                const mapped = mapYtDlpError(lastFormatError || "No formats found for this Facebook URL.");
                res.status(mapped.status).json({ error: mapped.message });
                return;
            }

            facebookFormatCache.set(cacheKey, {
                at: Date.now(),
                title: chosenTitle,
                formats: chosenInfo
            });
            if (facebookFormatCache.size > 100) {
                const oldestKey = facebookFormatCache.keys().next().value;
                if (oldestKey) facebookFormatCache.delete(oldestKey);
            }

            res.json({
                ok: true,
                title: chosenTitle,
                formats: chosenInfo
            });
            return;
        }

        let chosenStrategy = null;
        let chosenUrl = "";
        let chosenMetaLines = null;
        let lastMetaError = "";
        const rememberMetaError = (error) => {
            const text = String(error?.message || error || "");
            if (!text) return;
            if (/dpapi/i.test(text) && lastMetaError) return;
            lastMetaError = text;
        };

            for (const candidateUrl of candidateUrls) {
                for (const strategy of orderedDownloadStrategies) {
                    try {
                        const requestedSelector = resolveRequestedFormatSelector(requestedFormatId);
                        const selector = requestedSelector || strategy.formatSelector;
                        const meta = await runYtDlpCapture([
                            ...buildStrategyArgs(strategy, selector),
                            "--print",
                        "%(title)s",
                        "--print",
                        "%(ext)s",
                        "--print",
                        "%(duration)s",
                        "--print",
                        "%(filesize)s",
                        "--print",
                        "%(filesize_approx)s",
                        candidateUrl
                    ]);
                    const lines = meta.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
                    if (!lines.length) {
                        throw new Error("No metadata returned");
                    }
                    chosenStrategy = strategy;
                    chosenUrl = candidateUrl;
                    chosenMetaLines = lines;
                    break;
                } catch (error) {
                    rememberMetaError(error);
                }
            }
            if (chosenStrategy && chosenMetaLines) {
                break;
            }
        }

        if (!chosenStrategy || !chosenMetaLines) {
            const mapped = mapYtDlpError(lastMetaError || "Unable to extract Facebook video metadata.");
            res.status(mapped.status).json({ error: mapped.message });
            return;
        }

        const rawTitle = (chosenMetaLines[0] || "facebook_video").replace(/[\r\n\t]/g, " ").replace(/\s+/g, " ").trim();
        const title = sanitizeName(rawTitle);
        const ext = sanitizeName(chosenMetaLines[1] || "mp4").replace(/\./g, "") || "mp4";
        const durationSec = Number(chosenMetaLines[2] || 0);
        const filesizeExact = Number(chosenMetaLines[3] || 0);
        const filesizeApprox = Number(chosenMetaLines[4] || 0);
        const originalSize = Number.isFinite(filesizeExact) && filesizeExact > 0 ? filesizeExact : filesizeApprox;
        const fileName = `${title}.${ext}`;
        const responseExt = ext;
        const responseFileName = `${title}.${responseExt}`;

        res.setHeader("Content-Type", responseExt === "mp4" ? "video/mp4" : "application/octet-stream");
        res.setHeader("X-File-Name", encodeURIComponent(responseFileName));
        res.setHeader("X-Video-Title", encodeURIComponent(rawTitle || title));
        if (Number.isFinite(durationSec) && durationSec > 0) {
            res.setHeader("X-Original-Duration", String(Math.round(durationSec)));
        }
        if (Number.isFinite(originalSize) && originalSize > 0) {
            res.setHeader("X-Original-Filesize", String(Math.round(originalSize)));
        }
        res.setHeader("Content-Disposition", `inline; filename*=UTF-8''${encodeURIComponent(responseFileName)}`);
        res.setHeader("Cache-Control", "no-store");

        const proc = spawn(YT_DLP_BIN, [
            ...buildStrategyArgs(
                chosenStrategy,
                resolveRequestedFormatSelector(requestedFormatId) || chosenStrategy.formatSelector
            ),
            "-o",
            "-",
            chosenUrl
        ], {
            windowsHide: true,
            env: {
                ...process.env,
                TEMP: YT_DLP_TEMP_DIR,
                TMP: YT_DLP_TEMP_DIR
            }
        });

        let streamedBytes = 0;
        let stderrText = "";
        let endedBySizeLimit = false;
        let timedOut = false;
        const streamTimeoutId = setTimeout(() => {
            timedOut = true;
            try {
                proc.kill("SIGKILL");
            } catch {
                // ignore kill errors
            }
        }, 5 * 60 * 1000);

        proc.stdout.on("data", (chunk) => {
            streamedBytes += chunk.length;
            if (streamedBytes > MAX_UPLOAD_BYTES) {
                endedBySizeLimit = true;
                proc.kill("SIGKILL");
                return;
            }
            if (!res.writableEnded) {
                res.write(chunk);
            }
        });

        proc.stderr.on("data", (chunk) => {
            stderrText += chunk.toString();
        });

        proc.on("error", (error) => {
            clearTimeout(streamTimeoutId);
            if (!res.headersSent) {
                const mapped = mapYtDlpError(error.message);
                res.status(mapped.status).json({ error: mapped.message });
            } else {
                res.end();
            }
        });

        proc.on("close", (code) => {
            clearTimeout(streamTimeoutId);
            if (timedOut) {
                if (!res.headersSent) {
                    res.status(504).json({ error: "Preparing this quality took too long. Please try another quality." });
                } else {
                    res.end();
                }
                return;
            }
            if (endedBySizeLimit) {
                if (!res.headersSent) {
                    res.status(413).json({ error: "Downloaded file exceeds 2 GB limit." });
                } else {
                    res.end();
                }
                return;
            }
            if (code === 0) {
                if (!res.writableEnded) {
                    res.end();
                }
                return;
            }
            const mapped = mapYtDlpError(stderrText);
            if (!res.headersSent) {
                res.status(mapped.status).json({ error: mapped.message });
            } else {
                res.end();
            }
        });

        req.on("close", () => {
            clearTimeout(streamTimeoutId);
            if (!proc.killed) {
                proc.kill("SIGKILL");
            }
        });
    } catch (error) {
        const mapped = mapYtDlpError(error?.message || String(error));
        res.status(mapped.status).json({ error: mapped.message });
    }
});

app.post("/api/fetch-youtube-video", fetchLimiter, async (req, res) => {
    if (activeDownloadsInProgress >= MAX_CONCURRENT_DOWNLOADS) {
        res.status(429).json({ error: "Server is busy processing other videos. Please try again shortly." });
        return;
    }
    const urlText = String(req.body?.url || "").trim();
    if (!urlText) {
        res.status(400).json({ error: "URL is required." });
        return;
    }

    let parsed;
    try {
        parsed = new URL(urlText);
    } catch {
        res.status(400).json({ error: "Invalid URL." });
        return;
    }

    if (!/^https?:$/i.test(parsed.protocol)) {
        res.status(400).json({ error: "Only http/https links are supported." });
        return;
    }

    if (!isYouTubeHost(parsed.hostname)) {
        res.status(400).json({ error: "This endpoint supports YouTube links only." });
        return;
    }

    const listFormats = Boolean(req.body?.listFormats);
    const requestedFormatId = String(req.body?.formatId || "").trim();
    const requestedType = String(req.body?.type || "").toLowerCase().trim();
    const requestedQuality = String(req.body?.quality || "").toLowerCase().trim();
    const requestedExt = String(req.body?.ext || "").toLowerCase().trim();
    const sourceUrl = parsed.toString();
    const cacheKey = sourceUrl;

    if (listFormats) {
        const cached = youtubeFormatCache.get(cacheKey);
        if (cached && (Date.now() - cached.at) < FORMAT_CACHE_TTL_MS) {
            res.json({
                ok: true,
                title: cached.title,
                thumbnail: cached.thumbnail,
                duration: cached.duration,
                uploader: cached.uploader,
                videoFormats: cached.videoFormats,
                audioFormats: cached.audioFormats
            });
            return;
        }

        try {
            const ytArgs = [
                "--js-runtimes", "node",
                "--no-playlist",
                "-J",
                sourceUrl
            ];
            const meta = await runYtDlpCapture(ytArgs, FORMAT_FETCH_ATTEMPT_TIMEOUT_MS);
            const parsedInfo = JSON.parse(meta.stdout || "{}");
            const rawTitle = String(parsedInfo?.title || "youtube_video").trim();
            const cleanTitle = sanitizeName(rawTitle);
            const duration = Number(parsedInfo?.duration || 0);
            const uploader = String(parsedInfo?.uploader || parsedInfo?.channel || "").trim();
            const thumbnail = String(parsedInfo?.thumbnail || "").trim();

            const formats = Array.isArray(parsedInfo?.formats) ? parsedInfo.formats : [];

            const audioStreams = formats.filter((f) => f.acodec && f.acodec !== "none" && (!f.vcodec || f.vcodec === "none"));
            const bestM4a = audioStreams.find((f) => f.ext === "m4a") || audioStreams[0];
            const bestAudioSize = Number(bestM4a?.filesize || bestM4a?.filesize_approx || (bestM4a?.tbr ? bestM4a.tbr * 125 * duration : 0));

            const videoMap = new Map();
            formats.filter((f) => f.vcodec && f.vcodec !== "none" && f.height).forEach((f) => {
                const h = Number(f.height);
                if (!h || h < 144) return;
                const isHls = String(f.protocol || "").includes("m3u8");
                const isMp4 = f.ext === "mp4" || String(f.vcodec || "").startsWith("avc");
                const existing = videoMap.get(h);
                if (!existing) {
                    videoMap.set(h, f);
                } else {
                    const existingIsHls = String(existing.protocol || "").includes("m3u8");
                    const existingIsMp4 = existing.ext === "mp4" || String(existing.vcodec || "").startsWith("avc");

                    if (existingIsHls && !isHls) {
                        videoMap.set(h, f);
                    } else if (!existingIsHls && isHls) {
                        // Keep direct HTTPS stream over HLS
                    } else if (!existingIsMp4 && isMp4) {
                        videoMap.set(h, f);
                    } else if (existingIsMp4 === isMp4 && (Number(f.tbr) || 0) > (Number(existing.tbr) || 0)) {
                        videoMap.set(h, f);
                    }
                }
            });

            const videoFormats = Array.from(videoMap.entries())
                .sort((a, b) => b[0] - a[0])
                .map(([h, f]) => {
                    const rawSize = Number(f.filesize || f.filesize_approx || (f.tbr ? f.tbr * 125 * duration : 0));
                    const totalSize = rawSize ? Math.round(rawSize + bestAudioSize) : 0;
                    const fps = Number(f.fps || 0);
                    let qualityBadge = `${h}p`;
                    if (h >= 2160) qualityBadge = `${h}p 4K`;
                    else if (h >= 1440) qualityBadge = `${h}p 2K`;
                    else if (h >= 1080) qualityBadge = `${h}p FHD`;
                    else if (h >= 720) qualityBadge = `${h}p HD`;

                    const label = `${h}p${h >= 1080 ? (h >= 2160 ? " 4K Ultra HD" : h >= 1440 ? " 2K Quad HD" : " Full HD") : (h >= 720 ? " HD" : " Standard")}${fps > 30 ? ` (${fps}fps)` : ""} - MP4`;

                    return {
                        id: `video-${h}`,
                        formatId: String(f.format_id || `bestvideo[height<=${h}]`),
                        height: h,
                        quality: qualityBadge,
                        fps,
                        ext: "mp4",
                        filesize: totalSize,
                        label,
                        type: "video"
                    };
                });

            const mp3_320_size = duration > 0 ? Math.round(40000 * duration) : 0;
            const mp3_256_size = duration > 0 ? Math.round(32000 * duration) : 0;
            const mp3_128_size = duration > 0 ? Math.round(16000 * duration) : bestAudioSize;
            const wav_size = duration > 0 ? Math.round(176400 * duration) : 0;

            const bestWebm = audioStreams.find((f) => f.ext === "webm") || audioStreams.find((f) => String(f.acodec || "").includes("opus"));
            const webmSize = Number(bestWebm?.filesize || bestWebm?.filesize_approx || (bestWebm?.tbr ? bestWebm.tbr * 125 * duration : 0));

            const audioFormats = [
                {
                    id: "audio-mp3-320",
                    formatId: "mp3-320",
                    quality: "320 kbps",
                    ext: "mp3",
                    filesize: mp3_320_size,
                    label: "MP3 Audio - 320 kbps (Ultra High Quality)",
                    type: "audio"
                },
                {
                    id: "audio-mp3-256",
                    formatId: "mp3-256",
                    quality: "256 kbps",
                    ext: "mp3",
                    filesize: mp3_256_size,
                    label: "MP3 Audio - 256 kbps (High Quality)",
                    type: "audio"
                },
                {
                    id: "audio-mp3-128",
                    formatId: "mp3-128",
                    quality: "128 kbps",
                    ext: "mp3",
                    filesize: mp3_128_size,
                    label: "MP3 Audio - 128 kbps (Standard Quality)",
                    type: "audio"
                },
                {
                    id: "audio-m4a",
                    formatId: String(bestM4a?.format_id || "140"),
                    quality: "128 kbps AAC",
                    ext: "m4a",
                    filesize: bestAudioSize,
                    label: "M4A Audio - Original Stream (AAC)",
                    type: "audio"
                },
                {
                    id: "audio-webm",
                    formatId: String(bestWebm?.format_id || "251"),
                    quality: "160 kbps Opus",
                    ext: "webm",
                    filesize: webmSize,
                    label: "WebM Audio - Original Stream (Opus)",
                    type: "audio"
                },
                {
                    id: "audio-wav",
                    formatId: "wav",
                    quality: "Lossless",
                    ext: "wav",
                    filesize: wav_size,
                    label: "WAV Audio - Lossless Uncompressed",
                    type: "audio"
                }
            ];

            const result = {
                ok: true,
                title: rawTitle || cleanTitle,
                thumbnail,
                duration,
                uploader,
                videoFormats,
                audioFormats
            };

            youtubeFormatCache.set(cacheKey, {
                at: Date.now(),
                ...result
            });
            if (youtubeFormatCache.size > 100) {
                const oldest = youtubeFormatCache.keys().next().value;
                if (oldest) youtubeFormatCache.delete(oldest);
            }

            res.json(result);
            return;
        } catch (error) {
            const mapped = mapYtDlpError(error?.message || String(error));
            res.status(mapped.status).json({ error: mapped.message });
            return;
        }
    }

    try {
        let cached = youtubeFormatCache.get(cacheKey);
        let rawTitle = cached?.title || "";

        if (!rawTitle) {
            try {
                const meta = await runYtDlpCapture([
                    "--js-runtimes", "node",
                    "--no-playlist",
                    "--print", "%(title)s",
                    sourceUrl
                ], 15000);
                const lines = meta.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
                rawTitle = lines[0] || "youtube_video";
            } catch {
                rawTitle = "youtube_video";
            }
        }

        const title = sanitizeName(rawTitle);

        const isAudio =
            requestedType === "audio" ||
            requestedFormatId.startsWith("audio-") ||
            requestedFormatId.startsWith("mp3") ||
            requestedFormatId === "wav" ||
            requestedFormatId === "140" ||
            requestedFormatId === "251" ||
            requestedExt === "mp3" ||
            requestedExt === "wav" ||
            requestedExt === "m4a";

        const tempBase = `yt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        let tempExt = "mp4";
        let ytDownloadArgs = [];
        let contentType = "video/mp4";

        let targetHeight = 0;
        if (requestedQuality) {
            const qMatch = String(requestedQuality).match(/(\d{3,4})/);
            if (qMatch) targetHeight = Number(qMatch[1]);
        }
        if (!targetHeight && requestedFormatId && requestedFormatId.startsWith("video-")) {
            const vMatch = requestedFormatId.match(/^video-(\d{3,4})$/);
            if (vMatch) targetHeight = Number(vMatch[1]);
        }
        if (!targetHeight && cached?.videoFormats) {
            const foundFmt = cached.videoFormats.find((f) => f.formatId === requestedFormatId || f.id === requestedFormatId);
            if (foundFmt && foundFmt.height) {
                targetHeight = Number(foundFmt.height);
            }
        }
        const height = targetHeight;

        if (isAudio) {
            if (
                requestedFormatId.includes("mp3") ||
                requestedExt === "mp3" ||
                requestedFormatId === "audio-mp3-320" ||
                requestedFormatId === "audio-mp3-256" ||
                requestedFormatId === "audio-mp3-128"
            ) {
                tempExt = "mp3";
                contentType = "audio/mpeg";
                let bitrate = "320k";
                if (requestedFormatId.includes("256")) bitrate = "256k";
                else if (requestedFormatId.includes("128")) bitrate = "128k";

                ytDownloadArgs = [
                    "--js-runtimes", "node",
                    "--no-playlist",
                    "-f", "bestaudio/best",
                    "-x",
                    "--audio-format", "mp3",
                    "--audio-quality", bitrate,
                    "--ffmpeg-location", RESOLVED_FFMPEG_BIN
                ];
            } else if (requestedFormatId === "wav" || requestedFormatId === "audio-wav" || requestedExt === "wav") {
                tempExt = "wav";
                contentType = "audio/wav";
                ytDownloadArgs = [
                    "--js-runtimes", "node",
                    "--no-playlist",
                    "-f", "bestaudio/best",
                    "-x",
                    "--audio-format", "wav",
                    "--ffmpeg-location", RESOLVED_FFMPEG_BIN
                ];
            } else if (requestedExt === "webm" || requestedFormatId.includes("webm") || requestedFormatId === "251") {
                tempExt = "webm";
                contentType = "audio/webm";
                ytDownloadArgs = [
                    "--js-runtimes", "node",
                    "--no-playlist",
                    "-f", "251/bestaudio[ext=webm]/bestaudio"
                ];
            } else {
                tempExt = "m4a";
                contentType = "audio/mp4";
                ytDownloadArgs = [
                    "--js-runtimes", "node",
                    "--no-playlist",
                    "-f", "140/bestaudio[ext=m4a]/bestaudio"
                ];
            }
        } else {
            tempExt = "mp4";
            contentType = "video/mp4";

            let videoFormatSelector = "bestvideo+bestaudio/best";
            const isSpecificFormat = requestedFormatId && !requestedFormatId.startsWith("video-") && requestedFormatId !== "best";

            if (isSpecificFormat) {
                if (targetHeight) {
                    videoFormatSelector = `${requestedFormatId}+bestaudio[ext=m4a]/${requestedFormatId}+bestaudio/bestvideo[height=${targetHeight}]+bestaudio[ext=m4a]/bestvideo[height=${targetHeight}]+bestaudio/bestvideo[height<=${targetHeight}]+bestaudio[ext=m4a]/bestvideo[height<=${targetHeight}]+bestaudio/best`;
                } else {
                    videoFormatSelector = `${requestedFormatId}+bestaudio[ext=m4a]/${requestedFormatId}+bestaudio/bestvideo+bestaudio/best`;
                }
            } else if (targetHeight) {
                videoFormatSelector = `bestvideo[height=${targetHeight}]+bestaudio[ext=m4a]/bestvideo[height=${targetHeight}]+bestaudio/bestvideo[height<=${targetHeight}]+bestaudio[ext=m4a]/bestvideo[height<=${targetHeight}]+bestaudio/best`;
            }

            ytDownloadArgs = [
                "--js-runtimes", "node",
                "--no-playlist",
                "--no-progress",
                "-f", videoFormatSelector,
                "--merge-output-format", "mp4",
                "--ffmpeg-location", RESOLVED_FFMPEG_BIN
            ];
        }

        const tempFilePath = path.join(YT_DLP_TEMP_DIR, `${tempBase}.${tempExt}`);
        const qualitySuffix = (!isAudio && targetHeight) ? ` - ${targetHeight}p` : "";
        const fileName = `${title}${qualitySuffix}.${tempExt}`;

        ytDownloadArgs.push("-o", tempFilePath, sourceUrl);

        activeDownloadsInProgress++;
        const ytProc = spawn(YT_DLP_BIN, ytDownloadArgs, {
            windowsHide: true,
            env: { ...process.env, TEMP: YT_DLP_TEMP_DIR, TMP: YT_DLP_TEMP_DIR }
        });

        // Drain stdout continuously to prevent OS pipe buffer exhaustion from blocking yt-dlp
        ytProc.stdout.on("data", () => {});

        let stderrText = "";
        ytProc.stderr.on("data", (chunk) => {
            stderrText += chunk.toString();
        });

        let downloadDoneHandled = false;
        const onDownloadDone = () => {
            if (!downloadDoneHandled) {
                downloadDoneHandled = true;
                activeDownloadsInProgress = Math.max(0, activeDownloadsInProgress - 1);
                scheduleIdleShutdownCheck();
            }
        };

        const cleanupTemp = () => {
            try {
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
            } catch {}
            onDownloadDone();
        };

        ytProc.on("error", (err) => {
            cleanupTemp();
            if (!res.headersSent) {
                const mapped = mapYtDlpError(err.message);
                res.status(mapped.status).json({ error: mapped.message });
            } else {
                res.end();
            }
        });

        ytProc.on("close", (code) => {
            if (code !== 0 || !fs.existsSync(tempFilePath)) {
                cleanupTemp();
                if (!res.headersSent) {
                    const mapped = mapYtDlpError(stderrText || `Process exited with code ${code}`);
                    res.status(mapped.status).json({ error: mapped.message });
                } else {
                    res.end();
                }
                return;
            }

            const stats = fs.statSync(tempFilePath);
            res.setHeader("Content-Type", contentType);
            res.setHeader("Content-Length", stats.size);
            res.setHeader("X-File-Name", encodeURIComponent(fileName));
            res.setHeader("X-Video-Title", encodeURIComponent(rawTitle));
            res.setHeader("Content-Disposition", `inline; filename*=UTF-8''${encodeURIComponent(fileName)}`);
            res.setHeader("Cache-Control", "no-store");

            const stream = fs.createReadStream(tempFilePath);
            stream.pipe(res);
            stream.on("end", () => {
                cleanupTemp();
            });
            stream.on("error", () => {
                cleanupTemp();
                if (!res.writableEnded) res.end();
            });
        });

        res.on("close", () => {
            if (!res.writableEnded) {
                if (!ytProc.killed) {
                    try { ytProc.kill("SIGKILL"); } catch {}
                }
                cleanupTemp();
            }
        });
    } catch (error) {
        const mapped = mapYtDlpError(error?.message || String(error));
        if (!res.headersSent) {
            res.status(mapped.status).json({ error: mapped.message });
        } else {
            res.end();
        }
    }
});

// Global error handler ensuring all API routes return generic JSON errors without leaking internals
app.use((err, req, res, next) => {
    console.error("Unhandled server error:", err);
    if (res.headersSent) return next(err);
    const status = Number(err?.status || err?.statusCode) || 500;
    const safeMsg = status < 500 ? (err?.message || "Bad request") : "Internal server error";
    if (req.path.startsWith("/api/")) {
        res.status(status).json({ error: safeMsg });
    } else {
        res.status(status).send(safeMsg);
    }
});

function startServer(portToTry) {
    const server = app.listen(portToTry, "0.0.0.0", () => {
        console.log(`Video backend running on http://localhost:${portToTry}`);
        console.log(`Using yt-dlp binary: ${YT_DLP_BIN}`);
        console.log(`yt-dlp fallback candidates: ${YT_DLP_BIN_CANDIDATES.join(" | ")}`);
    });
    server.on("error", (err) => {
        if (err.code === "EADDRINUSE") {
            console.log(`Port ${portToTry} is already running. Exiting redundant instance.`);
            process.exit(0);
        } else {
            throw err;
        }
    });
}

startServer(PORT);
