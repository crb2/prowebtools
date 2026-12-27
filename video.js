const fileInput = document.getElementById("videoPlayerFile");
const closeBtn = document.getElementById("vpCloseBtn");
const settingsBtn = document.getElementById("vpSettingsBtn");
const settingsPopover = document.getElementById("vpSettingsPopover");
const videoTitleEl = document.getElementById("vpVideoTitle");
const ambientBtn = document.getElementById("vpAmbientBtn");
const ambientCanvas = document.getElementById("vpAmbientCanvas");
const innerAmbientCanvas = document.getElementById("vpInnerAmbientCanvas");
const dropZone = document.getElementById("videoPlayerDrop");
const video = document.getElementById("localVideo");
const playBtn = document.getElementById("vpPlayBtn");
const muteBtn = document.getElementById("vpMuteBtn");
const loopBtn = document.getElementById("vpLoopBtn");
const captionToggleBtn = document.getElementById("vpCaptionToggleBtn");
const timeText = document.getElementById("vpTime");
const seek = document.getElementById("vpSeek");
const volume = document.getElementById("vpVolume");
const bass = document.getElementById("vpBass");
const speed = document.getElementById("vpSpeed");
const pipBtn = document.getElementById("vpPipBtn");
const fsBtn = document.getElementById("vpFsBtn");
const audioTrackSelect = document.getElementById("vpAudioTrack");
const audioTrackPctEl = document.getElementById("vpAudioTrackPct");
const captionFileInput = document.getElementById("vpCaptionFile");
const captionLangSelect = document.getElementById("vpCaptionLang");
const loadCaptionBtn = document.getElementById("vpLoadCaptionBtn");
const statusEl = document.getElementById("vpStatus");
const playerShell = document.querySelector(".player-shell");

const primaryOut = document.getElementById("vpPrimaryOut");
const secondaryOut = document.getElementById("vpSecondaryOut");
const scanOutputsBtn = document.getElementById("vpScanOutputsBtn");
const dualToggleBtn = document.getElementById("vpDualToggleBtn");

let videoUrl = "";
let dualEnabled = false;
let auxAudio = null;

let userMuted = false;
let userVolume = 1;
let vpLoopMode = "off"; // "off" | "one" | "all"
const speedSteps = [0.5, 0.75, 1, 1.25, 1.5, 2];

const VP_SETTINGS_KEY = "pwt_local_video_settings";
const VP_DB_NAME = "pwt_local_video_db";
const VP_DB_VERSION = 2;
const VP_DB_STORE = "media";
const VP_PLAYLIST_STORE = "playlist";

const queuePanel = document.getElementById("vpQueuePanel");
const queueToggleBtn = document.getElementById("vpQueueToggleBtn");
const queueCountEl = document.getElementById("vpQueueCount");
const queueListEl = document.getElementById("vpQueueList");
const addMoreBtn = document.getElementById("vpAddMoreBtn");
const clearQueueBtn = document.getElementById("vpClearQueueBtn");
const addFilesInput = document.getElementById("vpAddFilesInput");

let vpPlaylist = [];
let vpActiveIndex = -1;
let vpQueueCollapsed = false;
let vpDraggedQueueIdx = null;
let vpDropInsertBeforeIdx = null;

let vpRestoreCancelled = false;
let vpPendingResumeTime = 0;
let vpLastTimeSaveAt = 0;
let vpCurrentFileName = "";
let vpCaptionEnabledPref = true;
let vpAmbientEnabled = true;
let vpAmbientRaf = 0;
let vpAmbientLastDraw = 0;
const vpAmbientCtx = ambientCanvas && ambientCanvas.getContext ? ambientCanvas.getContext("2d", { alpha: false }) : null;
const vpInnerAmbientCtx = innerAmbientCanvas && innerAmbientCanvas.getContext ? innerAmbientCanvas.getContext("2d", { alpha: false }) : null;
let vpSubExtractToken = 0;

function syncAmbientButton() {
    if (!ambientBtn) return;
    const isActive = Boolean(vpAmbientEnabled && video && video.src);
    ambientBtn.classList.toggle("is-on", Boolean(vpAmbientEnabled));
    ambientBtn.title = vpAmbientEnabled ? "Ambient Mode On (A)" : "Ambient Mode Off (A)";
    ambientBtn.setAttribute("aria-pressed", vpAmbientEnabled ? "true" : "false");
    if (ambientCanvas) {
        ambientCanvas.classList.toggle("is-active", isActive);
    }
    if (innerAmbientCanvas) {
        innerAmbientCanvas.classList.toggle("is-active", isActive);
    }
    if (playerShell) {
        playerShell.classList.toggle("has-ambient-on", isActive);
    }
}

function drawAmbientFrame(force = false) {
    if (!vpAmbientEnabled || !vpAmbientCtx || !ambientCanvas || !video || !video.src) return;
    if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;
    const now = performance.now();
    if (!force && now - vpAmbientLastDraw < 100) return;
    vpAmbientLastDraw = now;
    try {
        vpAmbientCtx.drawImage(video, 0, 0, ambientCanvas.width, ambientCanvas.height);
        if (vpInnerAmbientCtx && innerAmbientCanvas) {
            vpInnerAmbientCtx.drawImage(ambientCanvas, 0, 0, innerAmbientCanvas.width, innerAmbientCanvas.height);
        }
    } catch (_) {}
}

function stopAmbientLoop() {
    if (vpAmbientRaf) {
        cancelAnimationFrame(vpAmbientRaf);
        vpAmbientRaf = 0;
    }
}

function startAmbientLoop() {
    stopAmbientLoop();
    if (!vpAmbientEnabled || !vpAmbientCtx || !video || !video.src || video.paused || video.ended) return;
    const tick = () => {
        if (!vpAmbientEnabled || video.paused || video.ended || !video.src) {
            vpAmbientRaf = 0;
            return;
        }
        drawAmbientFrame(false);
        vpAmbientRaf = requestAnimationFrame(tick);
    };
    vpAmbientRaf = requestAnimationFrame(tick);
}

function clearAmbientCanvas() {
    stopAmbientLoop();
    if (vpAmbientCtx && ambientCanvas) {
        try {
            vpAmbientCtx.fillStyle = "#000000";
            vpAmbientCtx.fillRect(0, 0, ambientCanvas.width, ambientCanvas.height);
        } catch (_) {}
        ambientCanvas.classList.remove("is-active");
    }
    if (vpInnerAmbientCtx && innerAmbientCanvas) {
        try {
            vpInnerAmbientCtx.fillStyle = "#000000";
            vpInnerAmbientCtx.fillRect(0, 0, innerAmbientCanvas.width, innerAmbientCanvas.height);
        } catch (_) {}
        innerAmbientCanvas.classList.remove("is-active");
    }
    if (playerShell) playerShell.classList.remove("has-ambient-on");
}

function toggleAmbientMode() {
    vpAmbientEnabled = !vpAmbientEnabled;
    writeVpSettings({ ambientEnabled: vpAmbientEnabled });
    syncAmbientButton();
    if (vpAmbientEnabled && video && video.src) {
        drawAmbientFrame(true);
        if (!video.paused) startAmbientLoop();
    } else {
        stopAmbientLoop();
    }
}
const VP_SUB_MAX_BYTES = 250 * 1024 * 1024; // Fallback cap only when WORKERFS is unavailable
const VP_LANG_NAMES = {
    en: "English", eng: "English",
    hi: "Hindi", hin: "Hindi",
    es: "Spanish", spa: "Spanish",
    fr: "French", fra: "French", fre: "French",
    de: "German", deu: "German", ger: "German",
    it: "Italian", ita: "Italian",
    pt: "Portuguese", por: "Portuguese",
    ru: "Russian", rus: "Russian",
    ja: "Japanese", jpn: "Japanese",
    ko: "Korean", kor: "Korean",
    zh: "Chinese", zho: "Chinese", chi: "Chinese",
    ar: "Arabic", ara: "Arabic",
    bn: "Bengali", ben: "Bengali",
    ta: "Tamil", tam: "Tamil",
    te: "Telugu", tel: "Telugu",
    mr: "Marathi", mar: "Marathi",
    gu: "Gujarati", guj: "Gujarati",
    pa: "Punjabi", pan: "Punjabi",
    kn: "Kannada", kan: "Kannada",
    ml: "Malayalam", mal: "Malayalam",
    or: "Odia", ori: "Odia",
    as: "Assamese", asm: "Assamese",
    ne: "Nepali", nep: "Nepali",
    si: "Sinhala", sin: "Sinhala",
    ur: "Urdu", urd: "Urdu",
    tr: "Turkish", tur: "Turkish",
    id: "Indonesian", ind: "Indonesian",
    ms: "Malay", msa: "Malay", may: "Malay", zsm: "Malay",
    fil: "Filipino", tl: "Tagalog", tgl: "Tagalog",
    vi: "Vietnamese", vie: "Vietnamese",
    th: "Thai", tha: "Thai",
    pl: "Polish", pol: "Polish",
    nl: "Dutch", nld: "Dutch", dut: "Dutch",
    sv: "Swedish", swe: "Swedish",
    da: "Danish", dan: "Danish",
    no: "Norwegian", nor: "Norwegian", nb: "Norwegian Bokmal", nn: "Norwegian Nynorsk",
    fi: "Finnish", fin: "Finnish",
    uk: "Ukrainian", ukr: "Ukrainian",
    cs: "Czech", ces: "Czech", cze: "Czech",
    sk: "Slovak", slk: "Slovak", slo: "Slovak",
    ro: "Romanian", ron: "Romanian", rum: "Romanian",
    hu: "Hungarian", hun: "Hungarian",
    el: "Greek", ell: "Greek", gre: "Greek",
    he: "Hebrew", heb: "Hebrew", iw: "Hebrew",
    fa: "Persian", fas: "Persian", per: "Persian",
    bg: "Bulgarian", bul: "Bulgarian",
    hr: "Croatian", hrv: "Croatian",
    sr: "Serbian", srp: "Serbian",
    sl: "Slovenian", slv: "Slovenian",
    ca: "Catalan", cat: "Catalan",
    et: "Estonian", est: "Estonian",
    lv: "Latvian", lav: "Latvian",
    lt: "Lithuanian", lit: "Lithuanian",
    sw: "Swahili", swa: "Swahili",
    af: "Afrikaans", afr: "Afrikaans",
    my: "Burmese", mya: "Burmese", bur: "Burmese",
    km: "Khmer", khm: "Khmer",
    lo: "Lao", lao: "Lao",
    ka: "Georgian", kat: "Georgian", geo: "Georgian",
    hy: "Armenian", hye: "Armenian", arm: "Armenian",
    az: "Azerbaijani", aze: "Azerbaijani",
    kk: "Kazakh", kaz: "Kazakh",
    uz: "Uzbek", uzb: "Uzbek",
    mn: "Mongolian", mon: "Mongolian",
    am: "Amharic", amh: "Amharic",
    und: ""
};
let vpLangDisplayNames = null;
try {
    if (typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function") {
        vpLangDisplayNames = new Intl.DisplayNames(["en"], { type: "language" });
    }
} catch (_) {}
const VP_IMAGE_SUB_CODECS = new Set(["hdmv_pgs_subtitle", "pgssub", "dvd_subtitle", "dvdsub", "dvb_subtitle", "dvbsub", "xsub", "vobsub"]);

let vpCurrentFile = null;
let vpEmbeddedAudioTracks = [];
let vpEmbeddedSubTracks = [];
let vpSelectedEmbeddedAudio = 0;
let vpDefaultEmbeddedAudio = 0;
let vpAltAudioEl = null;
let vpAltAudioActive = false;
let vpAltAudioToken = 0;
let vpAltAudioCache = new Map();
let vpFfmpegQueue = Promise.resolve();

function bytesContainAscii(bytes, needle) {
    const len = needle.length;
    outer: for (let i = 0; i <= bytes.length - len; i++) {
        for (let j = 0; j < len; j++) {
            if (bytes[i + j] !== needle.charCodeAt(j)) continue outer;
        }
        return true;
    }
    return false;
}

function bytesContainSeq(bytes, seq) {
    const len = seq.length;
    outer: for (let i = 0; i <= bytes.length - len; i++) {
        for (let j = 0; j < len; j++) {
            if (bytes[i + j] !== seq[j]) continue outer;
        }
        return true;
    }
    return false;
}

async function detectEmbeddedSubtitleHint(file) {
    if (!file || !file.size) return false;
    const ext = (file.name || "").toLowerCase();
    const headSize = Math.min(file.size, 4 * 1024 * 1024);
    const chunks = [new Uint8Array(await file.slice(0, headSize).arrayBuffer())];
    // MP4/MOV can place the moov atom at the end of the file
    if (file.size > headSize && /\.(mp4|m4v|mov)$/i.test(ext)) {
        const tailStart = Math.max(headSize, file.size - 4 * 1024 * 1024);
        chunks.push(new Uint8Array(await file.slice(tailStart, file.size).arrayBuffer()));
    }
    const asciiMarkers = ["S_TEXT/UTF8", "S_TEXT/ASS", "S_TEXT/SSA", "S_TEXT/WEBVTT", "sbtl", "subt", "tx3g", "wvtt"];
    const mkvSubType = [0x83, 0x81, 0x11]; // EBML TrackType = 17 (subtitle)
    for (const buf of chunks) {
        if (bytesContainSeq(buf, mkvSubType)) return true;
        for (const m of asciiMarkers) {
            if (bytesContainAscii(buf, m)) return true;
        }
    }
    return false;
}

function attachVttCaptionTrack(vttText, { name = "Subtitles", lang = "", enable = true, persist = false } = {}) {
    const clean = String(vttText || "").trim();
    if (!clean || !clean.includes("-->")) return false;
    const normalized = clean.startsWith("WEBVTT") ? clean : `WEBVTT\n\n${clean}`;
    const blob = new Blob([normalized], { type: "text/vtt" });
    const track = document.createElement("track");
    track.kind = "subtitles";
    track.label = name || `Caption ${captionCounter + 1}`;
    track.srclang = lang || "en";
    track.src = URL.createObjectURL(blob);
    track.default = Boolean(enable);
    video.appendChild(track);
    captionCounter += 1;

    if (persist) {
        void idbPut("caption", { vttText: normalized, name: track.label, lang: track.srclang });
    }

    const activate = () => {
        refreshCaptionSelector();
        const tracks = Array.from(video.textTracks || []);
        const idx = tracks.length - 1;
        if (idx >= 0 && enable) {
            applyCaptionSelection(String(idx));
        } else {
            syncCaptionToggleButton();
        }
    };
    track.addEventListener("load", activate, { once: true });
    setTimeout(activate, 60);
    return true;
}

function vpCleanTrackName(value) {
    const s = String(value || "").replace(/\0/g, "").replace(/\s+/g, " ").trim();
    if (!s) return "";
    // Ignore generic muxer/handler placeholder strings
    if (/^(sound\s*handler|video\s*handler|subtitle\s*handler|core\s*media\s*(audio|video)|iso\s*media\s*file|gpac\b|mainconcept\b|ffmpeg\b|lavf\b|track\s*handler|audio\s*handler|media\s*handler|und|unknown)$/i.test(s)) {
        return "";
    }
    return s;
}

function vpFormatLang(code) {
    const raw = String(code || "").replace(/\0/g, "").trim();
    if (!raw || /^(und|unk|unknown|none|zxx)$/i.test(raw)) return "";
    const lower = raw.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(VP_LANG_NAMES, lower)) {
        return VP_LANG_NAMES[lower];
    }
    const base = lower.split(/[-_]/)[0];
    if (vpLangDisplayNames) {
        try {
            const normalized = raw.replace(/_/g, "-");
            const out = vpLangDisplayNames.of(normalized);
            if (out && out.toLowerCase() !== normalized.toLowerCase() && !/^unknown/i.test(out)) {
                return out;
            }
        } catch (_) {}
        try {
            if (base && base !== lower) {
                const out = vpLangDisplayNames.of(base);
                if (out && out.toLowerCase() !== base && !/^unknown/i.test(out)) {
                    return out;
                }
            }
        } catch (_) {}
    }
    if (base && Object.prototype.hasOwnProperty.call(VP_LANG_NAMES, base)) {
        return VP_LANG_NAMES[base];
    }
    return raw.length <= 8 ? raw.toUpperCase() : raw;
}

function vpTrackDisplayLabel(track, idx, kindLabel) {
    const title = vpCleanTrackName(track && track.title);
    const handler = vpCleanTrackName(track && track.handlerName);
    const bestTitle = title || handler;
    const lang = vpFormatLang(track && track.lang);
    let label = "";
    if (bestTitle && lang && !bestTitle.toLowerCase().includes(lang.toLowerCase())) {
        label = `${lang} — ${bestTitle}`;
    } else {
        label = bestTitle || lang || `${kindLabel} ${idx + 1}`;
    }
    if (track && track.codec && kindLabel === "Audio" && track.codec !== "aac") {
        label += ` (${track.codec.toUpperCase()})`;
    }
    return label;
}

function vpFinalizeTrackLabels(tracks, kindLabel) {
    tracks.forEach((t, i) => { t.label = vpTrackDisplayLabel(t, i, kindLabel); });
    const counts = new Map();
    for (const t of tracks) {
        counts.set(t.label, (counts.get(t.label) || 0) + 1);
    }
    const seen = new Map();
    for (const t of tracks) {
        if ((counts.get(t.label) || 0) <= 1) continue;
        if (kindLabel === "Audio" && t.channels) {
            const candidate = `${t.label} (${t.channels})`;
            if (!tracks.some((other) => other !== t && other.label === candidate)) {
                t.label = candidate;
                continue;
            }
        }
        const n = (seen.get(t.label) || 0) + 1;
        seen.set(t.label, n);
        t.label = `${t.label} (${n})`;
    }
}

// Pure-JS MP4 moov/trak metadata reader for mdhd language, elng BCP-47 tag, hdlr name, and udta/name.
// Works on multi-GB files by reading only box headers and the moov atom via file.slice().
async function vpReadMp4TrackMeta(file) {
    const empty = { audio: [], subs: [] };
    if (!file || !file.size || !/\.(mp4|m4v|mov|m4a)$/i.test(file.name || "")) return empty;
    const readAscii = (u8, off, len) => {
        let s = "";
        for (let i = 0; i < len && off + i < u8.length; i++) s += String.fromCharCode(u8[off + i]);
        return s;
    };
    const td = new TextDecoder("utf-8", { fatal: false });
    const readU32 = (dv, off) => dv.getUint32(off, false);
    const readU64 = (dv, off) => Number(dv.getBigUint64(off, false));

    let moovBuf = null;
    try {
        let pos = 0;
        const total = file.size;
        for (let guard = 0; guard < 128 && pos + 8 <= total; guard++) {
            const hdr = new DataView(await file.slice(pos, Math.min(total, pos + 16)).arrayBuffer());
            let size = readU32(hdr, 0);
            const type = readAscii(new Uint8Array(hdr.buffer, hdr.byteOffset + 4, 4), 0, 4);
            let hdrSize = 8;
            if (size === 1) {
                if (hdr.byteLength < 16) break;
                size = readU64(hdr, 8);
                hdrSize = 16;
            } else if (size === 0) {
                size = total - pos;
            }
            if (size < hdrSize || pos + size > total) break;
            if (type === "moov") {
                // Guard against absurdly huge moov (> 64 MB)
                if (size - hdrSize > 64 * 1024 * 1024) return empty;
                moovBuf = new Uint8Array(await file.slice(pos + hdrSize, pos + size).arrayBuffer());
                break;
            }
            pos += size;
        }
    } catch (_) {
        return empty;
    }
    if (!moovBuf || moovBuf.length < 8) return empty;

    function iterBoxes(u8, start, end, fn) {
        const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
        let p = start;
        while (p + 8 <= end) {
            let sz = dv.getUint32(p, false);
            const ty = readAscii(u8, p + 4, 4);
            let hs = 8;
            if (sz === 1) {
                if (p + 16 > end) break;
                sz = Number(dv.getBigUint64(p + 8, false));
                hs = 16;
            } else if (sz === 0) {
                sz = end - p;
            }
            if (sz < hs || p + sz > end) break;
            fn(ty, p + hs, p + sz);
            p += sz;
        }
    }

    const decodeMdhdLang = (code16) => {
        const c1 = ((code16 >> 10) & 0x1F) + 0x60;
        const c2 = ((code16 >> 5) & 0x1F) + 0x60;
        const c3 = (code16 & 0x1F) + 0x60;
        if (c1 < 97 || c1 > 122 || c2 < 97 || c2 > 122 || c3 < 97 || c3 > 122) return "";
        const tag = String.fromCharCode(c1, c2, c3);
        return tag === "und" ? "" : tag;
    };

    const audio = [];
    const subs = [];
    iterBoxes(moovBuf, 0, moovBuf.length, (ty, s, e) => {
        if (ty !== "trak") return;
        let handlerType = "";
        let handlerName = "";
        let mdhdLang = "";
        let elngLang = "";
        let udtaName = "";

        iterBoxes(moovBuf, s, e, (t2, s2, e2) => {
            if (t2 === "mdia") {
                iterBoxes(moovBuf, s2, e2, (t3, s3, e3) => {
                    if (t3 === "mdhd" && e3 - s3 >= 24) {
                        const ver = moovBuf[s3];
                        const langOff = ver === 1 ? s3 + 32 : s3 + 20;
                        if (langOff + 2 <= e3) {
                            const code = (moovBuf[langOff] << 8) | moovBuf[langOff + 1];
                            mdhdLang = decodeMdhdLang(code);
                        }
                    } else if (t3 === "hdlr" && e3 - s3 >= 24) {
                        handlerType = readAscii(moovBuf, s3 + 8, 4);
                        const nameSlice = moovBuf.subarray(s3 + 24, e3);
                        handlerName = vpCleanTrackName(td.decode(nameSlice));
                    } else if (t3 === "elng" && e3 - s3 > 4) {
                        elngLang = td.decode(moovBuf.subarray(s3 + 4, e3)).replace(/\0.*$/, "").trim();
                    }
                });
            } else if (t2 === "udta") {
                iterBoxes(moovBuf, s2, e2, (t3, s3, e3) => {
                    if (t3 === "name" && e3 > s3) {
                        udtaName = vpCleanTrackName(td.decode(moovBuf.subarray(s3, e3)));
                    } else if (t3 === "meta" && e3 - s3 > 12) {
                        iterBoxes(moovBuf, s3 + 4, e3, (t4, s4, e4) => {
                            if (t4 !== "ilst") return;
                            iterBoxes(moovBuf, s4, e4, (t5, s5, e5) => {
                                if (t5 !== "\u00a9nam") return;
                                iterBoxes(moovBuf, s5, e5, (t6, s6, e6) => {
                                    if (t6 === "data" && e6 - s6 > 8) {
                                        const val = vpCleanTrackName(td.decode(moovBuf.subarray(s6 + 8, e6)));
                                        if (val && !udtaName) udtaName = val;
                                    }
                                });
                            });
                        });
                    }
                });
            }
        });

        const entry = {
            lang: elngLang || mdhdLang || "",
            title: udtaName || "",
            handlerName: handlerName || "",
        };
        if (handlerType === "soun") audio.push(entry);
        else if (handlerType === "sbtl" || handlerType === "subt" || handlerType === "text" || handlerType === "clcp") subs.push(entry);
    });

    return { audio, subs };
}

function vpEnqueueFfmpeg(task) {
    const next = vpFfmpegQueue.then(() => task(), () => task());
    vpFfmpegQueue = next.then(() => {}, () => {});
    return next;
}

async function vpWithMountedVideo(file, fn) {
    const ffmpeg = await window.MediaFfmpeg.ensureLoaded();
    const stamp = `${Date.now()}_${Math.floor(Math.random() * 1e5)}`;
    let mountDir = "";
    let inputPath = "";
    let wroteMemfs = false;
    const canMount = typeof ffmpeg.mount === "function" && typeof ffmpeg.createDir === "function" && file instanceof File;
    if (canMount) {
        try {
            mountDir = `/vpwk_${stamp}`;
            await ffmpeg.createDir(mountDir);
            await ffmpeg.mount("WORKERFS", { files: [file] }, mountDir);
            inputPath = `${mountDir}/${file.name}`;
        } catch (_) {
            if (mountDir) {
                try { await ffmpeg.unmount(mountDir); } catch {}
                try { await ffmpeg.deleteDir(mountDir); } catch {}
            }
            mountDir = "";
            inputPath = "";
        }
    }
    if (!inputPath) {
        if (file.size > VP_SUB_MAX_BYTES) {
            throw new Error("File too large for fallback buffer.");
        }
        const ext = window.MediaFfmpeg.extFromName(file.name, "mp4");
        inputPath = `vpin_${stamp}.${ext}`;
        await window.MediaFfmpeg.writeFile(ffmpeg, inputPath, file);
        wroteMemfs = true;
    }
    try {
        return await fn(ffmpeg, inputPath);
    } finally {
        if (mountDir) {
            try { await ffmpeg.unmount(mountDir); } catch {}
            try { await ffmpeg.deleteDir(mountDir); } catch {}
        }
        if (wroteMemfs) {
            try { await ffmpeg.deleteFile?.(inputPath); } catch {}
        }
    }
}

function vpParseProbeStreams(lines) {
    const audio = [];
    const subs = [];
    let cur = null;
    let inMeta = false;
    for (const raw of lines) {
        const line = String(raw || "");
        const sm = /^\s*Stream #(\d+:\d+)(?:\[[^\]]*\])?(?:\(([^)]+)\))?:\s*(Audio|Subtitle):\s*([a-z0-9_]+)/i.exec(line);
        if (sm) {
            inMeta = false;
            const kind = sm[3].toLowerCase();
            const codec = sm[4].toLowerCase();
            const rawLang = sm[2] ? sm[2].split(",")[0].trim() : "";
            const lang = rawLang && !/^(und|unk|unknown|zxx)$/i.test(rawLang) ? rawLang : "";
            const isDefault = /\(default\)/i.test(line);
            const chMatch = /\b(mono|stereo|2\.1|5\.1|7\.1|quad)\b/i.exec(line);
            if (kind === "audio") {
                cur = {
                    streamPos: audio.length,
                    mapSpec: `0:a:${audio.length}`,
                    codec,
                    lang,
                    title: "",
                    handlerName: "",
                    channels: chMatch ? chMatch[1] : "",
                    isDefault,
                };
                audio.push(cur);
            } else {
                cur = {
                    streamPos: subs.length,
                    mapSpec: `0:s:${subs.length}`,
                    codec,
                    lang,
                    title: "",
                    handlerName: "",
                    isDefault,
                    isText: !VP_IMAGE_SUB_CODECS.has(codec),
                    vttText: "",
                    attachedTrackIdx: -1,
                };
                subs.push(cur);
            }
            continue;
        }
        if (/^\s*Stream #/i.test(line) || /^\s*Output #/i.test(line) || /^\s*Chapter #/i.test(line)) {
            cur = null;
            inMeta = false;
            continue;
        }
        if (cur && /^\s*Metadata:/i.test(line)) {
            inMeta = true;
            continue;
        }
        if (cur && inMeta) {
            const tm = /^\s*(?:title(?:-[a-z]{2,3})?|name)\s*:\s*(.+)$/i.exec(line);
            if (tm && !cur.title) {
                const cleaned = vpCleanTrackName(tm[1]);
                if (cleaned) cur.title = cleaned;
            }
            const hm = /^\s*handler_name\s*:\s*(.+)$/i.exec(line);
            if (hm && !cur.handlerName) {
                const cleaned = vpCleanTrackName(hm[1]);
                if (cleaned) cur.handlerName = cleaned;
            }
            const lm = /^\s*(?:language|lang)\s*:\s*([a-z]{2,3}(?:[-_][a-z0-9]{2,8})*)/i.exec(line);
            if (lm && !cur.lang && !/^(und|unk|unknown|zxx)$/i.test(lm[1])) cur.lang = lm[1];
            const cm = /^\s*comment\s*:\s*(.+)$/i.exec(line);
            if (cm && !cur.title && !cur.handlerName) {
                const cleaned = vpCleanTrackName(cm[1]);
                if (cleaned && cleaned.length <= 42) cur.title = cleaned;
            }
        }
    }
    vpFinalizeTrackLabels(audio, "Audio");
    vpFinalizeTrackLabels(subs, "Caption");
    return { audio, subs };
}

function vpEnsureAltAudioEl() {
    if (vpAltAudioEl) return vpAltAudioEl;
    vpAltAudioEl = document.createElement("audio");
    vpAltAudioEl.preload = "auto";
    vpAltAudioEl.style.display = "none";
    document.body.appendChild(vpAltAudioEl);
    return vpAltAudioEl;
}

function vpStopAltAudio({ clearSrc = false } = {}) {
    vpAltAudioActive = false;
    if (!vpAltAudioEl) return;
    try { vpAltAudioEl.pause(); } catch {}
    if (clearSrc) {
        vpAltAudioEl.removeAttribute("src");
        try { vpAltAudioEl.load(); } catch {}
    }
}

function vpSetAudioTrackProgress(text) {
    if (!audioTrackPctEl) return;
    if (!text) {
        audioTrackPctEl.textContent = "";
        audioTrackPctEl.classList.add("hidden");
        return;
    }
    audioTrackPctEl.textContent = text;
    audioTrackPctEl.classList.remove("hidden");
}

function vpClearAltAudioCache() {
    vpSetAudioTrackProgress("");
    vpStopAltAudio({ clearSrc: true });
    for (const url of vpAltAudioCache.values()) {
        try { URL.revokeObjectURL(url); } catch {}
    }
    vpAltAudioCache.clear();
}

function vpSyncAltAudioToVideo({ forceSeek = false } = {}) {
    if (!vpAltAudioActive || !vpAltAudioEl) return;
    vpAltAudioEl.muted = userMuted;
    vpAltAudioEl.volume = userVolume;
    vpAltAudioEl.playbackRate = video.playbackRate || 1;
    const vt = Number(video.currentTime) || 0;
    const at = Number(vpAltAudioEl.currentTime) || 0;
    if (forceSeek || Math.abs(at - vt) > 0.16) {
        try { vpAltAudioEl.currentTime = vt; } catch {}
    }
    if (!video.paused && !video.ended && vpAltAudioEl.paused) {
        vpAltAudioEl.play().catch(() => {});
    } else if ((video.paused || video.ended) && !vpAltAudioEl.paused) {
        vpAltAudioEl.pause();
    }
}

function vpAudioFileKey(file) {
    if (!file) return "";
    return `${file.name}|${file.size}|${file.lastModified}`;
}

async function vpExtractEmbeddedSubtitleTrack(file, subTrack, token, { enable = true, persist = true } = {}) {
    if (!file || !subTrack || !subTrack.isText || !window.MediaFfmpeg) return false;
    if (subTrack.attachedTrackIdx >= 0) {
        if (enable) applyCaptionSelection(String(subTrack.attachedTrackIdx));
        return true;
    }
    if (subTrack.vttText) {
        const idxBefore = Array.from(video.textTracks || []).length;
        const ok = attachVttCaptionTrack(subTrack.vttText, {
            name: subTrack.label || "Embedded Subtitles",
            lang: subTrack.lang || "",
            enable,
            persist,
        });
        if (ok) subTrack.attachedTrackIdx = idxBefore;
        return ok;
    }
    return vpEnqueueFfmpeg(async () => {
        if (token !== vpSubExtractToken) return false;
        const vttText = await vpWithMountedVideo(file, async (ffmpeg, inputPath) => {
            const outName = `vpsub_${Date.now()}_${subTrack.streamPos}.vtt`;
            try {
                const rc = await ffmpeg.exec(["-y", "-i", inputPath, "-map", subTrack.mapSpec, "-c:s", "webvtt", outName]);
                if (typeof rc === "number" && rc !== 0) return "";
                const bytes = await window.MediaFfmpeg.readFile(ffmpeg, outName);
                if (!bytes || !bytes.length) return "";
                return new TextDecoder("utf-8").decode(bytes);
            } finally {
                try { await ffmpeg.deleteFile?.(outName); } catch {}
            }
        });
        if (token !== vpSubExtractToken || !vttText || !vttText.includes("-->")) return false;
        subTrack.vttText = vttText;
        const idxBefore = Array.from(video.textTracks || []).length;
        const ok = attachVttCaptionTrack(vttText, {
            name: subTrack.label || "Embedded Subtitles",
            lang: subTrack.lang || "",
            enable,
            persist,
        });
        if (ok) subTrack.attachedTrackIdx = idxBefore;
        return ok;
    });
}

async function vpExtractAndSwitchAudioTrack(trackIdx) {
    const file = vpCurrentFile;
    const track = vpEmbeddedAudioTracks[trackIdx];
    if (!file || !track) return;
    if (trackIdx === vpDefaultEmbeddedAudio) {
        vpAltAudioToken += 1;
        vpSetAudioTrackProgress("");
        vpSelectedEmbeddedAudio = trackIdx;
        vpStopAltAudio({ clearSrc: false });
        applyVolumeAndMute();
        setStatus(`Audio track: ${track.label}`, "success");
        setTimeout(() => { if (statusEl && statusEl.textContent.startsWith("Audio track:")) setStatus(""); }, 2200);
        return;
    }
    const token = ++vpAltAudioToken;
    const cacheKey = `${vpAudioFileKey(file)}|${track.mapSpec}`;
    const el = vpEnsureAltAudioEl();

    if (vpAltAudioCache.has(cacheKey)) {
        vpSetAudioTrackProgress("");
        vpSelectedEmbeddedAudio = trackIdx;
        vpAltAudioActive = true;
        el.src = vpAltAudioCache.get(cacheKey);
        el.load();
        applyVolumeAndMute();
        vpSyncAltAudioToVideo({ forceSeek: true });
        setStatus(`Audio track: ${track.label}`, "success");
        setTimeout(() => { if (statusEl && statusEl.textContent.startsWith("Audio track:")) setStatus(""); }, 2200);
        return;
    }

    vpSetAudioTrackProgress("0%");
    try {
        const blobUrl = await vpEnqueueFfmpeg(async () => {
            if (token !== vpAltAudioToken) return "";
            const extByCodec = { aac: "m4a", mp3: "mp3", opus: "ogg", vorbis: "ogg", flac: "flac" };
            const mimeByExt = { m4a: "audio/mp4", mp3: "audio/mpeg", ogg: "audio/ogg", flac: "audio/flac" };
            const canCopy = Object.prototype.hasOwnProperty.call(extByCodec, track.codec);
            const ext = canCopy ? extByCodec[track.codec] : "m4a";
            const mime = mimeByExt[ext] || "audio/mp4";
            const args = canCopy
                ? ["-vn", "-sn", "-dn", "-map", track.mapSpec, "-c:a", "copy"]
                : ["-vn", "-sn", "-dn", "-map", track.mapSpec, "-c:a", "aac", "-b:a", "192k"];

            const data = await vpWithMountedVideo(file, async (ffmpeg, inputPath) => {
                const outName = `vpaud_${Date.now()}_${track.streamPos}.${ext}`;
                let lastPct = -1;
                const onProg = ({ progress }) => {
                    if (token !== vpAltAudioToken) return;
                    const raw = Number(progress);
                    if (!Number.isFinite(raw)) return;
                    const pct = Math.max(0, Math.min(99, Math.round(raw * 100)));
                    if (pct !== lastPct) {
                        lastPct = pct;
                        vpSetAudioTrackProgress(`${pct}%`);
                    }
                };
                if (typeof ffmpeg.on === "function") ffmpeg.on("progress", onProg);
                try {
                    const rc = await ffmpeg.exec(["-y", "-i", inputPath, ...args, outName]);
                    if (typeof rc === "number" && rc !== 0) throw new Error(`Audio extract failed (${rc})`);
                    const bytes = await window.MediaFfmpeg.readFile(ffmpeg, outName);
                    if (!bytes || bytes.byteLength < 64) throw new Error("Empty audio track");
                    return bytes;
                } finally {
                    if (typeof ffmpeg.off === "function") ffmpeg.off("progress", onProg);
                    try { await ffmpeg.deleteFile?.(outName); } catch {}
                }
            });
            return URL.createObjectURL(new Blob([data], { type: mime }));
        });
        if (token !== vpAltAudioToken || !blobUrl) return;
        vpSetAudioTrackProgress("");
        vpAltAudioCache.set(cacheKey, blobUrl);
        vpSelectedEmbeddedAudio = trackIdx;
        vpAltAudioActive = true;
        el.src = blobUrl;
        el.load();
        applyVolumeAndMute();
        vpSyncAltAudioToVideo({ forceSeek: true });
        setStatus(`Audio track: ${track.label}`, "success");
        setTimeout(() => { if (statusEl && statusEl.textContent.startsWith("Audio track:")) setStatus(""); }, 2200);
    } catch (err) {
        if (token !== vpAltAudioToken) return;
        vpSetAudioTrackProgress("");
        if (audioTrackSelect) {
            audioTrackSelect.value = String(vpSelectedEmbeddedAudio);
            syncCustomSelectVisual(audioTrackSelect);
        }
        setStatus(`Could not switch audio track: ${(err && err.message) || "Unknown error"}`, "error");
    }
}

async function probeAndLoadEmbeddedTracks(file, token, { autoExtractSub = true } = {}) {
    if (!file || !window.MediaFfmpeg) return;
    // Wait briefly so native video metadata / textTracks register first
    await new Promise((r) => setTimeout(r, 250));
    if (token !== vpSubExtractToken) return;

    try {
        const parsed = await vpEnqueueFfmpeg(async () => {
            if (token !== vpSubExtractToken) return null;
            return vpWithMountedVideo(file, async (ffmpeg, inputPath) => {
                const lines = [];
                const onLog = ({ message }) => lines.push(message);
                ffmpeg.on("log", onLog);
                try {
                    await ffmpeg.exec(["-hide_banner", "-i", inputPath]);
                } catch (_) {
                    // Expected non-zero exit when no output file is passed
                } finally {
                    if (typeof ffmpeg.off === "function") ffmpeg.off("log", onLog);
                }
                return vpParseProbeStreams(lines);
            });
        });
        if (!parsed || token !== vpSubExtractToken) return;

        vpEmbeddedAudioTracks = parsed.audio || [];
        vpEmbeddedSubTracks = parsed.subs || [];
        const defIdx = vpEmbeddedAudioTracks.findIndex((t) => t.isDefault);
        vpDefaultEmbeddedAudio = defIdx >= 0 ? defIdx : 0;
        vpSelectedEmbeddedAudio = vpDefaultEmbeddedAudio;

        // Supplement any unnamed tracks with direct MP4 moov/trak metadata (mdhd, elng, hdlr, udta/name)
        try {
            const mp4Meta = await vpReadMp4TrackMeta(file);
            vpEmbeddedAudioTracks.forEach((t, i) => {
                const m = mp4Meta.audio[i];
                if (!m) return;
                if (!t.lang && m.lang) t.lang = m.lang;
                if (!t.title && m.title) t.title = m.title;
                if (!t.handlerName && m.handlerName) t.handlerName = m.handlerName;
            });
            vpEmbeddedSubTracks.forEach((t, i) => {
                const m = mp4Meta.subs[i];
                if (!m) return;
                if (!t.lang && m.lang) t.lang = m.lang;
                if (!t.title && m.title) t.title = m.title;
                if (!t.handlerName && m.handlerName) t.handlerName = m.handlerName;
            });
            vpFinalizeTrackLabels(vpEmbeddedAudioTracks, "Audio");
            vpFinalizeTrackLabels(vpEmbeddedSubTracks, "Caption");
        } catch (_) {}

        refreshAudioTrackSelector();
        refreshCaptionSelector();

        const hasNativeCaps = (video.textTracks && video.textTracks.length > 0) || Boolean(video.querySelector("track"));
        if (autoExtractSub && !hasNativeCaps) {
            const textSubs = vpEmbeddedSubTracks.filter((s) => s.isText);
            if (textSubs.length > 0) {
                const chosen = textSubs.find((s) => s.isDefault) || textSubs[0];
                const ok = await vpExtractEmbeddedSubtitleTrack(file, chosen, token, {
                    enable: vpCaptionEnabledPref !== false,
                    persist: true,
                });
                if (ok && token === vpSubExtractToken) {
                    setStatus("Embedded subtitles loaded.", "success");
                    setTimeout(() => { if (statusEl && statusEl.textContent === "Embedded subtitles loaded.") setStatus(""); }, 2500);
                }
            }
        }
    } catch (_) {
        // Leave native controls intact if FFmpeg cannot inspect the container
    }
}

async function extractEmbeddedSubtitlesIfPresent(file, token) {
    return probeAndLoadEmbeddedTracks(file, token, { autoExtractSub: true });
}

function readVpSettings() {
    try {
        const raw = localStorage.getItem(VP_SETTINGS_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
        return {};
    }
}

function writeVpSettings(patch) {
    try {
        const cur = readVpSettings();
        const next = { ...cur, ...patch };
        localStorage.setItem(VP_SETTINGS_KEY, JSON.stringify(next));
    } catch (_) {}
}

function syncCustomSelectVisual(sel) {
    if (!sel) return;
    if (sel.closest(".pwt-select-wrap")) {
        sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
}

function saveCurrentPlaybackTime(force = false) {
    if (!video || !video.src) return;
    const now = Date.now();
    if (!force && now - vpLastTimeSaveAt < 1000) return;
    vpLastTimeSaveAt = now;
    const t = Number(video.currentTime);
    if (Number.isFinite(t) && t >= 0) {
        writeVpSettings({ currentTime: t });
    }
}

function openVpDb() {
    return new Promise((resolve) => {
        if (typeof indexedDB === "undefined") return resolve(null);
        try {
            const req = indexedDB.open(VP_DB_NAME, VP_DB_VERSION);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains(VP_DB_STORE)) {
                    db.createObjectStore(VP_DB_STORE);
                }
                if (!db.objectStoreNames.contains(VP_PLAYLIST_STORE)) {
                    db.createObjectStore(VP_PLAYLIST_STORE, { keyPath: "id" });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(null);
        } catch (_) {
            resolve(null);
        }
    });
}

async function idbSavePlaylist() {
    const db = await openVpDb();
    if (!db) return false;
    return new Promise((resolve) => {
        try {
            const tx = db.transaction(VP_PLAYLIST_STORE, "readwrite");
            const store = tx.objectStore(VP_PLAYLIST_STORE);
            store.clear();
            vpPlaylist.forEach((item, idx) => {
                store.put({
                    id: item.id,
                    name: item.name,
                    displayTitle: item.displayTitle || "",
                    type: item.type || "video/mp4",
                    size: item.size || 0,
                    lastModified: item.lastModified || Date.now(),
                    duration: Number.isFinite(item.duration) && item.duration > 0 ? item.duration : null,
                    thumb: item.thumb || "",
                    order: idx,
                    blob: item.file
                });
            });
            tx.oncomplete = () => { db.close(); resolve(true); };
            tx.onerror = () => { db.close(); resolve(false); };
            tx.onabort = () => { db.close(); resolve(false); };
        } catch (_) {
            db.close();
            resolve(false);
        }
    });
}

async function idbUpdatePlaylistItem(item) {
    if (!item || !item.id) return;
    const db = await openVpDb();
    if (!db) return;
    return new Promise((resolve) => {
        try {
            const tx = db.transaction(VP_PLAYLIST_STORE, "readwrite");
            const store = tx.objectStore(VP_PLAYLIST_STORE);
            const req = store.get(item.id);
            req.onsuccess = () => {
                const rec = req.result;
                if (rec) {
                    rec.displayTitle = item.displayTitle || rec.displayTitle || "";
                    rec.duration = Number.isFinite(item.duration) && item.duration > 0 ? item.duration : rec.duration;
                    rec.thumb = item.thumb || rec.thumb || "";
                    store.put(rec);
                }
            };
            tx.oncomplete = () => { db.close(); resolve(); };
            tx.onerror = () => { db.close(); resolve(); };
        } catch (_) {
            db.close();
            resolve();
        }
    });
}

async function idbGetPlaylist() {
    const db = await openVpDb();
    if (!db) return [];
    return new Promise((resolve) => {
        try {
            if (!db.objectStoreNames.contains(VP_PLAYLIST_STORE)) {
                db.close();
                return resolve([]);
            }
            const tx = db.transaction(VP_PLAYLIST_STORE, "readonly");
            const req = tx.objectStore(VP_PLAYLIST_STORE).getAll();
            req.onsuccess = () => {
                db.close();
                const items = Array.isArray(req.result) ? req.result : [];
                items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
                resolve(items);
            };
            req.onerror = () => { db.close(); resolve([]); };
        } catch (_) {
            db.close();
            resolve([]);
        }
    });
}

async function idbClearPlaylist() {
    const db = await openVpDb();
    if (!db) return;
    return new Promise((resolve) => {
        try {
            if (!db.objectStoreNames.contains(VP_PLAYLIST_STORE)) {
                db.close();
                return resolve();
            }
            const tx = db.transaction(VP_PLAYLIST_STORE, "readwrite");
            tx.objectStore(VP_PLAYLIST_STORE).clear();
            tx.oncomplete = () => { db.close(); resolve(); };
            tx.onerror = () => { db.close(); resolve(); };
        } catch (_) {
            db.close();
            resolve();
        }
    });
}

async function idbPut(key, value) {
    const db = await openVpDb();
    if (!db) return false;
    return new Promise((resolve) => {
        try {
            const tx = db.transaction(VP_DB_STORE, "readwrite");
            tx.objectStore(VP_DB_STORE).put(value, key);
            tx.oncomplete = () => { db.close(); resolve(true); };
            tx.onerror = () => { db.close(); resolve(false); };
            tx.onabort = () => { db.close(); resolve(false); };
        } catch (_) {
            db.close();
            resolve(false);
        }
    });
}

async function idbGet(key) {
    const db = await openVpDb();
    if (!db) return null;
    return new Promise((resolve) => {
        try {
            const tx = db.transaction(VP_DB_STORE, "readonly");
            const req = tx.objectStore(VP_DB_STORE).get(key);
            req.onsuccess = () => { db.close(); resolve(req.result || null); };
            req.onerror = () => { db.close(); resolve(null); };
        } catch (_) {
            db.close();
            resolve(null);
        }
    });
}

async function idbDelete(key) {
    const db = await openVpDb();
    if (!db) return;
    return new Promise((resolve) => {
        try {
            const tx = db.transaction(VP_DB_STORE, "readwrite");
            tx.objectStore(VP_DB_STORE).delete(key);
            tx.oncomplete = () => { db.close(); resolve(); };
            tx.onerror = () => { db.close(); resolve(); };
        } catch (_) {
            db.close();
            resolve();
        }
    });
}

function applyStoredVpSettings() {
    const s = readVpSettings();
    if (Number.isFinite(Number(s.volume))) {
        userVolume = Math.max(0, Math.min(1, Number(s.volume)));
    }
    if (typeof s.muted === "boolean") {
        userMuted = s.muted;
    }
    if (volume) {
        volume.value = userMuted ? "0" : String(userVolume);
        setRangeProgress(volume);
    }
    if (s.loopMode === "one" || s.loopMode === "all" || s.loopMode === "off") {
        vpLoopMode = s.loopMode;
    } else if (typeof s.loop === "boolean") {
        vpLoopMode = s.loop ? "one" : "off";
    }
    video.loop = vpLoopMode === "one";
    const savedSpeed = Number(s.speed);
    if (Number.isFinite(savedSpeed) && savedSpeed > 0) {
        const nearest = speedSteps.reduce((best, cur) => (
            Math.abs(cur - savedSpeed) < Math.abs(best - savedSpeed) ? cur : best
        ), speedSteps[0]);
        video.playbackRate = nearest;
        if (speed) speed.value = String(nearest);
    }
    if (captionLangSelect && typeof s.captionLang === "string" && s.captionLang) {
        const exists = Array.from(captionLangSelect.options).some((o) => o.value === s.captionLang);
        if (exists) captionLangSelect.value = s.captionLang;
    }
    if (typeof s.captionEnabled === "boolean") {
        vpCaptionEnabledPref = s.captionEnabled;
    }
    if (typeof s.ambientEnabled === "boolean") {
        vpAmbientEnabled = s.ambientEnabled;
    }
    syncAmbientButton();
    applyVolumeAndMute();
    syncVolumeUi();
    syncButtons();
}

let audioCtx = null;
let sourceNode = null;
let bassFilter = null;
let compressorNode = null;
let outGain = null;
let graphReady = false;
let captionCounter = 0;
let firstInteractionScanDone = false;
let activeCaptionTrack = -1;
let vpSyncingCaptionSelect = false;

function setStatus(text, mode = "loading") {
    statusEl.textContent = text;
    if (mode === "success") {
        statusEl.style.color = "#22c55e";
    } else if (mode === "error") {
        statusEl.style.color = "#ef4444";
    } else {
        const isDark = document.body.classList.contains("dark-mode") || document.documentElement.getAttribute("data-theme") === "dark";
        statusEl.style.color = isDark ? "#fbfbfb" : "#2A2A2A";
    }
}

function fmt(seconds) {
    const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = Math.floor(safe % 60);
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return `${m}:${String(s).padStart(2, "0")}`;
}

function syncTime() {
    const d = Number.isFinite(video.duration) ? video.duration : 0;
    const c = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    seek.max = d > 0 ? String(d) : "0";
    seek.value = String(Math.min(c, d || 0));
    timeText.textContent = `${fmt(c)} / ${fmt(d)}`;
    updateSeekProgressVisual();
}

function updateSeekProgressVisual() {
    setRangeProgress(seek);
}

function setRangeProgress(el) {
    if (!el) return;
    const min = Number(el.min || 0);
    const max = Number(el.max || 0);
    const value = Number(el.value || 0);
    const range = max - min;
    const pct = range > 0 ? ((value - min) / range) * 100 : 0;
    const progress = Math.max(0, Math.min(100, pct));
    el.style.setProperty("--progress", `${progress}%`);
}

function syncVideoAspectRatio() {
    const w = Number(video.videoWidth) || 0;
    const h = Number(video.videoHeight) || 0;
    const ratio = w > 0 && h > 0 ? `${w} / ${h}` : "16 / 9";
    video.style.setProperty("--video-aspect", ratio);
}

const VP_PLAY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
const VP_PAUSE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
const VP_VOL_MUTE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-x"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>';
const VP_VOL_1_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-1"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
const VP_VOL_2_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
const VP_REPEAT_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-repeat"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>';
const VP_REPEAT_1_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-repeat-1"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><path d="M11 10h1v4"/></svg>';
const VP_FS_ENTER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-maximize"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';
const VP_FS_EXIT_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minimize"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>';

function getVpVolumeSvg() {
    if (userMuted || userVolume <= 0) return VP_VOL_MUTE_SVG;
    return userVolume < 0.5 ? VP_VOL_1_SVG : VP_VOL_2_SVG;
}

function syncVolumeUi() {
    if (!volume) return;
    volume.value = userMuted ? "0" : String(userVolume);
    setRangeProgress(volume);
}

function syncButtons() {
    playBtn.innerHTML = video.paused ? VP_PLAY_SVG : VP_PAUSE_SVG;
    playBtn.title = video.paused ? "Play" : "Pause";
    const volSvg = getVpVolumeSvg();
    muteBtn.innerHTML = volSvg;
    muteBtn.title = userMuted ? "Unmute" : "Mute";
    const isLoopActive = vpLoopMode !== "off";
    video.loop = vpLoopMode === "one";
    loopBtn.innerHTML = vpLoopMode === "one" ? VP_REPEAT_1_SVG : VP_REPEAT_SVG;
    loopBtn.dataset.loopMode = vpLoopMode;
    loopBtn.classList.toggle("is-on", isLoopActive);
    loopBtn.classList.toggle("is-loop-all", vpLoopMode === "all");
    loopBtn.setAttribute("aria-pressed", isLoopActive ? "true" : "false");
    const loopLabel = vpLoopMode === "one" ? "Loop One" : vpLoopMode === "all" ? "Loop All" : "Loop Off";
    loopBtn.title = loopLabel;
    loopBtn.setAttribute("aria-label", `${loopLabel} (R)`);
    if (typeof window.pwtSetShortcutTip === "function") {
        window.pwtSetShortcutTip(loopBtn, loopLabel, "R");
    }
    if (fsBtn) {
        const inFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
        fsBtn.innerHTML = inFs ? VP_FS_EXIT_SVG : VP_FS_ENTER_SVG;
        fsBtn.title = inFs ? "Exit Fullscreen" : "Fullscreen";
    }
}

function syncCaptionToggleButton() {
    if (!captionToggleBtn) return;
    const tracks = Array.from(video.textTracks || []);
    const showing = tracks.findIndex((t) => t.mode === "showing");
    const enabled = showing >= 0;
    if (enabled) activeCaptionTrack = showing;
    captionToggleBtn.classList.toggle("is-on", enabled);
    captionToggleBtn.textContent = "CC";
    captionToggleBtn.title = enabled ? "Captions On" : "Captions Off";
}

function ensureAux() {
    if (auxAudio) return auxAudio;
    auxAudio = document.createElement("audio");
    auxAudio.autoplay = false;
    auxAudio.playsInline = true;
    auxAudio.hidden = true;
    document.body.appendChild(auxAudio);
    return auxAudio;
}

function supportsSinkRouting() {
    return typeof HTMLMediaElement !== "undefined" && typeof HTMLMediaElement.prototype.setSinkId === "function";
}

function bassPercentToGainDb(percent) {
    const p = Math.max(0, Math.min(100, Number(percent) || 0));
    return Math.pow(p / 100, 1.15) * 16;
}

function applyVolumeAndMute() {
    const useGraph = graphReady && audioCtx && audioCtx.state === "running";
    if (vpAltAudioActive) {
        video.muted = true;
    } else if (!useGraph) {
        video.muted = userMuted;
        video.volume = userVolume;
    } else {
        video.muted = true;
        if (outGain) {
            const gainDb = bassFilter ? bassFilter.gain.value : 0;
            outGain.gain.value = userMuted ? 0 : Math.max(0.74, Math.min(1, userVolume * (1 - gainDb / 32)));
        }
    }
    if (vpAltAudioEl) {
        vpAltAudioEl.muted = userMuted;
        vpAltAudioEl.volume = userVolume;
    }
    if (auxAudio) {
        auxAudio.muted = userMuted;
        auxAudio.volume = userVolume;
    }
}

function applyBassValue() {
    if (!graphReady || !bassFilter || !bass) return;
    const gainDb = bassPercentToGainDb(bass.value);
    bassFilter.gain.value = gainDb;
    if (outGain) {
        // Keep output stable so higher bass does not collapse perceived loudness.
        outGain.gain.value = userMuted ? 0 : Math.max(0.74, Math.min(1, userVolume * (1 - gainDb / 32)));
    }
    if (gainDb > 10 && compressorNode) {
        compressorNode.threshold.value = -20;
        compressorNode.ratio.value = 4;
    } else if (compressorNode) {
        compressorNode.threshold.value = -16;
        compressorNode.ratio.value = 3;
    }
}

function ensureAudioGraph() {
    if (graphReady) return true;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) {
        setStatus("Bass boost is not supported in this browser.", "error");
        return false;
    }
    try {
        audioCtx = new Ctx();
        sourceNode = audioCtx.createMediaElementSource(video);
        bassFilter = audioCtx.createBiquadFilter();
        compressorNode = audioCtx.createDynamicsCompressor();
        outGain = audioCtx.createGain();

        bassFilter.type = "lowshelf";
        bassFilter.frequency.value = 180;
        compressorNode.threshold.value = -16;
        compressorNode.knee.value = 18;
        compressorNode.ratio.value = 3;
        compressorNode.attack.value = 0.003;
        compressorNode.release.value = 0.2;

        sourceNode.connect(bassFilter);
        bassFilter.connect(compressorNode);
        compressorNode.connect(outGain);
        outGain.connect(audioCtx.destination);

        graphReady = true;
        applyBassValue();
        applyVolumeAndMute();
        return true;
    } catch {
        setStatus("Could not initialize bass boost engine.", "error");
        return false;
    }
}

async function resumeGraphIfNeeded() {
    if (!graphReady || !audioCtx) return false;
    if (audioCtx.state === "running") return true;
    if (audioCtx.state !== "suspended") return false;
    try {
        await audioCtx.resume();
        return audioCtx.state === "running";
    } catch {
        return false;
    }
}

function disableGraphFallback() {
    applyVolumeAndMute();
}

function setPlaybackRate(rate) {
    const safe = Math.max(0.25, Math.min(4, Number(rate) || 1));
    video.playbackRate = safe;
    const nearest = speedSteps.reduce((best, cur) => (
        Math.abs(cur - safe) < Math.abs(best - safe) ? cur : best
    ), speedSteps[0]);
    speed.value = String(nearest);
}

function changeSpeedStep(direction) {
    const current = Number(speed.value) || 1;
    const idx = Math.max(0, speedSteps.indexOf(current));
    const nextIdx = Math.min(speedSteps.length - 1, Math.max(0, idx + direction));
    setPlaybackRate(speedSteps[nextIdx]);
}

function stepSeek(secondsDelta) {
    if (!video.src) return;
    const d = Number.isFinite(video.duration) ? video.duration : 0;
    const next = Math.max(0, Math.min(d || Infinity, (video.currentTime || 0) + secondsDelta));
    video.currentTime = next;
    if (auxAudio && Number.isFinite(auxAudio.duration)) {
        try {
            auxAudio.currentTime = next;
        } catch {}
    }
    syncTime();
}

function changeVolume(delta) {
    const nextVol = Math.max(0, Math.min(1, userVolume + delta));
    if (nextVol <= 0) {
        userVolume = 0;
        userMuted = true;
    } else {
        userVolume = nextVol;
        userMuted = false;
    }
    applyVolumeAndMute();
    syncVolumeUi();
    syncButtons();
    writeVpSettings({ volume: userVolume, muted: userMuted });
}

async function togglePlay() {
    if (!video.src) {
        setStatus("Load a local video first.", "error");
        return;
    }
    await resumeGraphIfNeeded();
    if (video.paused) {
        await video.play().catch(() => setStatus("Playback blocked by browser.", "error"));
    } else {
        video.pause();
    }
    syncButtons();
}

function toggleMute() {
    if (userMuted) {
        userMuted = false;
        if (userVolume <= 0) userVolume = 1;
    } else {
        userMuted = true;
    }
    applyVolumeAndMute();
    syncVolumeUi();
    syncButtons();
    writeVpSettings({ muted: userMuted, volume: userVolume });
}

function toggleLoop() {
    if (vpLoopMode === "off") {
        vpLoopMode = "one";
    } else if (vpLoopMode === "one") {
        vpLoopMode = "all";
    } else {
        vpLoopMode = "off";
    }
    video.loop = vpLoopMode === "one";
    syncButtons();
    writeVpSettings({ loopMode: vpLoopMode, loop: vpLoopMode === "one" });
}

async function togglePiP() {
    try {
        if (document.pictureInPictureElement) {
            await document.exitPictureInPicture();
        } else if (document.pictureInPictureEnabled && !video.disablePictureInPicture) {
            await video.requestPictureInPicture();
        } else {
            setStatus("Picture-in-Picture is not supported.", "error");
        }
    } catch {
        setStatus("Could not toggle Picture-in-Picture.", "error");
    }
}

function isLikelyMobileViewport() {
    try {
        if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return true;
    } catch (_) {}
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") || (window.innerWidth || 0) <= 900;
}

async function lockFullscreenOrientation() {
    if (!isLikelyMobileViewport()) return;
    const ori = window.screen && window.screen.orientation;
    if (!ori || typeof ori.lock !== "function") return;
    const vw = Number(video && video.videoWidth) || 0;
    const vh = Number(video && video.videoHeight) || 0;
    // Keep vertical videos (Shorts/Reels) in portrait; auto-rotate landscape/square videos to landscape
    const target = vh > vw && vw > 0 ? "portrait" : "landscape";
    try {
        await ori.lock(target);
    } catch (_) {}
}

function unlockFullscreenOrientation() {
    const ori = window.screen && window.screen.orientation;
    if (!ori || typeof ori.unlock !== "function") return;
    try {
        ori.unlock();
    } catch (_) {}
}

async function toggleFullscreen() {
    try {
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if (fsEl) {
            if (typeof document.exitFullscreen === "function") {
                await document.exitFullscreen();
            } else if (typeof document.webkitExitFullscreen === "function") {
                await document.webkitExitFullscreen();
            }
            unlockFullscreenOrientation();
        } else if (playerShell && typeof playerShell.requestFullscreen === "function") {
            await playerShell.requestFullscreen();
            await lockFullscreenOrientation();
        } else if (playerShell && typeof playerShell.webkitRequestFullscreen === "function") {
            await playerShell.webkitRequestFullscreen();
            await lockFullscreenOrientation();
        } else if (video && typeof video.requestFullscreen === "function") {
            await video.requestFullscreen();
            await lockFullscreenOrientation();
        } else if (video && typeof video.webkitEnterFullscreen === "function") {
            // iOS Safari native fullscreen handles rotation automatically
            video.webkitEnterFullscreen();
        }
    } catch {
        setStatus("Could not toggle fullscreen.", "error");
    }
}

// ==================== Mobile / Tablet Fullscreen YT-Style Overlay ====================
const VP_FS_HIDE_DELAY_MS = 3000;
let vpFsHideTimer = 0;
let vpFsMobileActive = false;
let vpLoopHomePlaceholder = null;
let vpSpeedHomePlaceholder = null;
let vpFsLoopRow = null;
let vpFsSpeedRow = null;
const vpSpeedInlineEl = document.querySelector(".vp-speed-inline");
const vpControlsEl = document.querySelector(".player-controls");

function isMobileOrTabletFullscreenTarget() {
    try {
        if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return true;
    } catch (_) {}
    if (/Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(navigator.userAgent || "")) return true;
    const w = window.innerWidth || 0;
    const h = window.innerHeight || 0;
    return w <= 1024 || Math.min(w, h) <= 820;
}

function clearVpFsHideTimer() {
    if (vpFsHideTimer) {
        clearTimeout(vpFsHideTimer);
        vpFsHideTimer = 0;
    }
}

function showVpFsControls({ scheduleHide = true } = {}) {
    if (!playerShell) return;
    playerShell.classList.remove("vp-fs-controls-hidden");
    clearVpFsHideTimer();
    if (!scheduleHide || !vpFsMobileActive) return;
    if (video.paused || video.ended) return;
    if (settingsPopover && !settingsPopover.hidden) return;
    if (document.querySelector(".pwt-select-menu.is-open")) return;
    vpFsHideTimer = setTimeout(() => {
        if (!vpFsMobileActive) return;
        if (video.paused || video.ended) return;
        if (settingsPopover && !settingsPopover.hidden) return;
        if (document.querySelector(".pwt-select-menu.is-open")) return;
        playerShell.classList.add("vp-fs-controls-hidden");
    }, VP_FS_HIDE_DELAY_MS);
}

function hideVpFsControlsNow() {
    if (!playerShell || !vpFsMobileActive) return;
    clearVpFsHideTimer();
    if (typeof closeVpSettingsPopover === "function") closeVpSettingsPopover();
    playerShell.classList.add("vp-fs-controls-hidden");
}

function moveLoopAndSpeedIntoSettings() {
    if (!settingsPopover) return;
    if (loopBtn && !vpLoopHomePlaceholder && loopBtn.parentNode) {
        vpLoopHomePlaceholder = document.createComment("vp-loop-home");
        loopBtn.parentNode.insertBefore(vpLoopHomePlaceholder, loopBtn);
    }
    if (vpSpeedInlineEl && !vpSpeedHomePlaceholder && vpSpeedInlineEl.parentNode) {
        vpSpeedHomePlaceholder = document.createComment("vp-speed-home");
        vpSpeedInlineEl.parentNode.insertBefore(vpSpeedHomePlaceholder, vpSpeedInlineEl);
    }
    if (!vpFsLoopRow) {
        vpFsLoopRow = document.createElement("div");
        vpFsLoopRow.className = "vp-popover-item vp-popover-row-inline vp-popover-fs-only";
        const lbl = document.createElement("span");
        lbl.className = "vp-popover-label";
        lbl.textContent = "Loop";
        vpFsLoopRow.appendChild(lbl);
    }
    if (!vpFsSpeedRow) {
        vpFsSpeedRow = document.createElement("div");
        vpFsSpeedRow.className = "vp-popover-item vp-popover-fs-only";
        const lbl = document.createElement("label");
        lbl.className = "vp-popover-label";
        lbl.setAttribute("for", "vpSpeed");
        lbl.textContent = "Speed";
        vpFsSpeedRow.appendChild(lbl);
    }
    if (loopBtn && loopBtn.parentNode !== vpFsLoopRow) {
        vpFsLoopRow.appendChild(loopBtn);
    }
    if (vpSpeedInlineEl && vpSpeedInlineEl.parentNode !== vpFsSpeedRow) {
        vpFsSpeedRow.appendChild(vpSpeedInlineEl);
    }
    // Insert Speed and Loop at top of Settings popover
    if (vpFsSpeedRow.parentNode !== settingsPopover) {
        settingsPopover.insertBefore(vpFsSpeedRow, settingsPopover.firstChild);
    }
    if (vpFsLoopRow.parentNode !== settingsPopover) {
        settingsPopover.insertBefore(vpFsLoopRow, settingsPopover.firstChild);
    }
}

function restoreLoopAndSpeedFromSettings() {
    if (loopBtn && vpLoopHomePlaceholder && vpLoopHomePlaceholder.parentNode) {
        vpLoopHomePlaceholder.parentNode.insertBefore(loopBtn, vpLoopHomePlaceholder.nextSibling);
    }
    if (vpSpeedInlineEl && vpSpeedHomePlaceholder && vpSpeedHomePlaceholder.parentNode) {
        vpSpeedHomePlaceholder.parentNode.insertBefore(vpSpeedInlineEl, vpSpeedHomePlaceholder.nextSibling);
    }
    if (vpFsLoopRow && vpFsLoopRow.parentNode) vpFsLoopRow.remove();
    if (vpFsSpeedRow && vpFsSpeedRow.parentNode) vpFsSpeedRow.remove();
}

function syncFullscreenMobileMode() {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    const isPlayerFs = Boolean(fsEl && playerShell && (fsEl === playerShell || playerShell.contains(fsEl)));
    const shouldActivate = isPlayerFs && isMobileOrTabletFullscreenTarget();

    if (shouldActivate && !vpFsMobileActive) {
        vpFsMobileActive = true;
        playerShell.classList.add("vp-fs-mobile");
        moveLoopAndSpeedIntoSettings();
        showVpFsControls({ scheduleHide: true });
    } else if (!shouldActivate && vpFsMobileActive) {
        vpFsMobileActive = false;
        clearVpFsHideTimer();
        playerShell.classList.remove("vp-fs-mobile", "vp-fs-controls-hidden");
        restoreLoopAndSpeedFromSettings();
        if (typeof closeVpSettingsPopover === "function") closeVpSettingsPopover();
    } else if (shouldActivate) {
        showVpFsControls({ scheduleHide: true });
    }
    syncButtons();
}

document.addEventListener("fullscreenchange", () => {
    const fsEl = document.fullscreenElement;
    if (fsEl) {
        void lockFullscreenOrientation();
    } else {
        unlockFullscreenOrientation();
    }
    syncFullscreenMobileMode();
});
document.addEventListener("webkitfullscreenchange", () => {
    const fsEl = document.webkitFullscreenElement;
    if (fsEl) {
        void lockFullscreenOrientation();
    } else {
        unlockFullscreenOrientation();
    }
    syncFullscreenMobileMode();
});
window.addEventListener("resize", () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
        syncFullscreenMobileMode();
    }
});

async function scanOutputs(options = {}) {
    const silent = !!options.silent;
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
        if (!silent) setStatus("Audio output scan is not supported in this browser.", "error");
        return;
    }

    if (!primaryOut || !secondaryOut) return;
    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const outputs = devices.filter((d) => d.kind === "audiooutput");
        primaryOut.innerHTML = "";
        secondaryOut.innerHTML = "";

        const defaultOpt1 = document.createElement("option");
        defaultOpt1.value = "";
        defaultOpt1.textContent = "Default output";
        primaryOut.appendChild(defaultOpt1);

        const offOpt = document.createElement("option");
        offOpt.value = "";
        offOpt.textContent = "Disabled";
        secondaryOut.appendChild(offOpt);

        outputs.forEach((d, i) => {
            const label = d.label || `Output Device ${i + 1}`;
            const o1 = document.createElement("option");
            o1.value = d.deviceId;
            o1.textContent = label;
            primaryOut.appendChild(o1);

            const o2 = document.createElement("option");
            o2.value = d.deviceId;
            o2.textContent = label;
            secondaryOut.appendChild(o2);
        });

        if (!silent) setStatus(`Found ${outputs.length} audio output device(s).`, "success");
    } catch (err) {
        if (!silent) setStatus(`Could not scan outputs: ${err.message || "Unknown error"}`, "error");
    }
}

function getCaptionTrackLabel(track, idx) {
    const raw = String((track && track.label) || "").trim();
    if (raw) {
        // Clean DownSub / YouTube-style filenames like:
        // "[Hindi (auto-generated)] Shararat - 8K Video... [DownSub.com].srt" -> "Hindi (auto)"
        const bracketMatch = raw.match(/^\s*\[([^\]()]+?)(?:\s*\((auto-generated|auto)\))?\]/i);
        if (bracketMatch && bracketMatch[1]) {
            const langName = bracketMatch[1].trim();
            const isAuto = Boolean(bracketMatch[2]);
            if (langName && langName.length <= 28 && !/^downsub/i.test(langName)) {
                return isAuto ? `${langName} (auto)` : langName;
            }
        }
        let cleaned = window.pwtCleanFileName ? window.pwtCleanFileName(raw) : raw.replace(/\.[a-z0-9]{2,5}$/i, "");
        cleaned = cleaned.replace(/\s*\[DownSub\.com\]\s*/ig, " ").replace(/\s+/g, " ").trim();
        if (cleaned) return cleaned;
    }
    const lang = String((track && track.language) || "").trim();
    if (lang) return lang.toUpperCase();
    return `Caption ${idx + 1}`;
}

function syncCaptionSelectValue() {
    if (!captionLangSelect) return;
    const tracks = Array.from(video.textTracks || []);
    vpSyncingCaptionSelect = true;
    try {
        if (!tracks.length) {
            captionLangSelect.value = "none";
            captionLangSelect.disabled = true;
        } else {
            const showing = tracks.findIndex((t) => t.mode === "showing");
            captionLangSelect.disabled = false;
            captionLangSelect.value = showing >= 0 ? String(showing) : "off";
        }
        syncCustomSelectVisual(captionLangSelect);
    } finally {
        vpSyncingCaptionSelect = false;
    }
}

function refreshCaptionSelector() {
    const tracks = Array.from(video.textTracks || []);
    const pendingEmb = vpEmbeddedSubTracks
        .map((s, embIdx) => ({ s, embIdx }))
        .filter(({ s }) => s.isText && s.attachedTrackIdx < 0);
    if (captionLangSelect) {
        vpSyncingCaptionSelect = true;
        try {
            captionLangSelect.innerHTML = "";
            if (!tracks.length && !pendingEmb.length) {
                const noneOpt = document.createElement("option");
                noneOpt.value = "none";
                noneOpt.textContent = "None";
                captionLangSelect.appendChild(noneOpt);
                captionLangSelect.value = "none";
                captionLangSelect.disabled = true;
            } else {
                const offOpt = document.createElement("option");
                offOpt.value = "off";
                offOpt.textContent = "Off";
                captionLangSelect.appendChild(offOpt);
                tracks.forEach((t, i) => {
                    const opt = document.createElement("option");
                    opt.value = String(i);
                    opt.textContent = getCaptionTrackLabel(t, i);
                    captionLangSelect.appendChild(opt);
                });
                pendingEmb.forEach(({ s, embIdx }) => {
                    const opt = document.createElement("option");
                    opt.value = `emb:${embIdx}`;
                    opt.textContent = s.label || `Caption ${embIdx + 1}`;
                    captionLangSelect.appendChild(opt);
                });
                captionLangSelect.disabled = false;
            }
        } finally {
            vpSyncingCaptionSelect = false;
        }
    }
    if (!tracks.length) {
        activeCaptionTrack = -1;
        syncCaptionSelectValue();
        syncCaptionToggleButton();
        return;
    }
    const showing = tracks.findIndex((t) => t.mode === "showing");
    if (showing >= 0) {
        activeCaptionTrack = showing;
    } else if (activeCaptionTrack < 0 || activeCaptionTrack >= tracks.length) {
        activeCaptionTrack = 0;
    }
    syncCaptionSelectValue();
    syncCaptionToggleButton();
}

function applyCaptionSelection(value) {
    const tracks = Array.from(video.textTracks || []);
    tracks.forEach((t) => {
        t.mode = "disabled";
    });
    if (value === "off" || value === "none") {
        syncCaptionSelectValue();
        syncCaptionToggleButton();
        return;
    }
    const idx = Number(value);
    if (!Number.isFinite(idx) || !tracks[idx]) {
        syncCaptionSelectValue();
        syncCaptionToggleButton();
        return;
    }
    tracks[idx].mode = "showing";
    activeCaptionTrack = idx;
    syncCaptionSelectValue();
    syncCaptionToggleButton();
}

function toggleCaptionTrack() {
    const tracks = Array.from(video.textTracks || []);
    if (!tracks.length) {
        setStatus("No captions loaded.", "error");
        syncCaptionToggleButton();
        return;
    }
    const showing = tracks.findIndex((t) => t.mode === "showing");
    if (showing >= 0) {
        applyCaptionSelection("off");
        vpCaptionEnabledPref = false;
        writeVpSettings({ captionEnabled: false });
    } else {
        const idx = activeCaptionTrack >= 0 && activeCaptionTrack < tracks.length ? activeCaptionTrack : 0;
        applyCaptionSelection(String(idx));
        vpCaptionEnabledPref = true;
        writeVpSettings({ captionEnabled: true });
    }
}

function enableDefaultCaptionIfAvailable() {
    const tracks = Array.from(video.textTracks || []);
    if (!tracks.length) {
        activeCaptionTrack = -1;
        syncCaptionToggleButton();
        return;
    }
    if (vpCaptionEnabledPref === false) {
        tracks.forEach((t) => { t.mode = "disabled"; });
        if (activeCaptionTrack < 0 || activeCaptionTrack >= tracks.length) activeCaptionTrack = 0;
        syncCaptionSelectValue();
        syncCaptionToggleButton();
        return;
    }
    let target = tracks.findIndex((t) => t.mode === "showing");
    if (target < 0) target = 0;
    tracks.forEach((t, i) => {
        t.mode = i === target ? "showing" : "disabled";
    });
    activeCaptionTrack = target;
    syncCaptionSelectValue();
    syncCaptionToggleButton();
}

function toVttTimestamp(totalSeconds) {
    const sec = Math.max(0, Number(totalSeconds) || 0);
    const hours = Math.floor(sec / 3600);
    const minutes = Math.floor((sec % 3600) / 60);
    const seconds = Math.floor(sec % 60);
    const millis = Math.floor((sec - Math.floor(sec)) * 1000);
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
}

function parseTimeToSeconds(value) {
    if (!value) return NaN;
    const raw = String(value).trim().replace(",", ".");
    if (!raw) return NaN;
    if (/^\d+(\.\d+)?$/.test(raw)) return Number(raw);
    const parts = raw.split(":").map((p) => p.trim()).filter(Boolean);
    if (!parts.length) return NaN;
    const nums = parts.map((p) => Number(p));
    if (nums.some((n) => !Number.isFinite(n))) return NaN;
    if (nums.length === 3) return nums[0] * 3600 + nums[1] * 60 + nums[2];
    if (nums.length === 2) return nums[0] * 60 + nums[1];
    return nums[0];
}

function srtToVtt(text) {
    const normalized = String(text || "").replace(/\r/g, "").trim();
    if (!normalized) return "WEBVTT\n\n";
    const blocks = normalized.split(/\n{2,}/);
    const out = ["WEBVTT", ""];
    for (const block of blocks) {
        const lines = block.split("\n").map((l) => l.trimEnd());
        if (!lines.length) continue;
        let idx = 0;
        if (/^\d+$/.test(lines[0])) idx = 1;
        if (!lines[idx] || !lines[idx].includes("-->")) continue;
        const timing = lines[idx].replace(/,/g, ".");
        const payload = lines.slice(idx + 1).join("\n").trim();
        if (!payload) continue;
        out.push(timing);
        out.push(payload);
        out.push("");
    }
    return `${out.join("\n")}\n`;
}

function plainTextToVtt(text) {
    const lines = String(text || "")
        .replace(/\r/g, "")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
    const out = ["WEBVTT", ""];
    let start = 0;
    for (const line of lines) {
        const end = start + 3;
        out.push(`${toVttTimestamp(start)} --> ${toVttTimestamp(end)}`);
        out.push(line);
        out.push("");
        start = end;
    }
    return `${out.join("\n")}\n`;
}

function parseCsvLine(line) {
    const out = [];
    let cur = "";
    let quoted = false;
    for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === "\"") {
            if (quoted && line[i + 1] === "\"") {
                cur += "\"";
                i += 1;
            } else {
                quoted = !quoted;
            }
            continue;
        }
        if (ch === "," && !quoted) {
            out.push(cur.trim());
            cur = "";
            continue;
        }
        cur += ch;
    }
    out.push(cur.trim());
    return out;
}

function csvToVtt(text) {
    const rows = String(text || "")
        .replace(/\r/g, "")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .map(parseCsvLine);
    if (!rows.length) return "WEBVTT\n\n";
    const header = rows[0].map((c) => c.toLowerCase());
    const startIdx = header.findIndex((h) => h === "start" || h === "start_time" || h === "from");
    const endIdx = header.findIndex((h) => h === "end" || h === "end_time" || h === "to");
    const textIdx = header.findIndex((h) => h === "text" || h === "caption" || h === "subtitle");
    const hasHeader = startIdx >= 0 && endIdx >= 0 && textIdx >= 0;
    const dataRows = hasHeader ? rows.slice(1) : rows;

    const out = ["WEBVTT", ""];
    let autoStart = 0;
    for (const row of dataRows) {
        let start;
        let end;
        let caption;
        if (hasHeader) {
            start = parseTimeToSeconds(row[startIdx]);
            end = parseTimeToSeconds(row[endIdx]);
            caption = row[textIdx] || "";
        } else {
            start = parseTimeToSeconds(row[0]);
            end = parseTimeToSeconds(row[1]);
            caption = row.slice(2).join(",") || row[0] || "";
        }
        if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
            start = autoStart;
            end = start + 3;
            caption = row.join(", ");
        }
        if (!caption.trim()) continue;
        out.push(`${toVttTimestamp(start)} --> ${toVttTimestamp(end)}`);
        out.push(caption.trim());
        out.push("");
        autoStart = end;
    }
    return `${out.join("\n")}\n`;
}

async function docxToVtt(file) {
    if (!window.mammoth || typeof window.mammoth.extractRawText !== "function") {
        throw new Error("DOCX captions need mammoth.js loaded in the page.");
    }
    const data = await file.arrayBuffer();
    const result = await window.mammoth.extractRawText({ arrayBuffer: data });
    return plainTextToVtt(result && result.value ? result.value : "");
}

const VP_CAPTION_EXT_RE = /\.(srt|vtt|ass|ssa|sub|sbv|ttml|dfxp|xml|lrc|smi|sami|txt|mpl2|rt|jss|stl)$/i;

function normalizeVttHeader(text) {
    const clean = String(text || "").replace(/^\uFEFF/, "").replace(/\r/g, "").trim();
    if (!clean) return "WEBVTT\n\n";
    return /^WEBVTT(?:\s|$)/i.test(clean) ? clean : `WEBVTT\n\n${clean}`;
}

function sbvToVtt(text) {
    const blocks = String(text || "").replace(/^\uFEFF/, "").replace(/\r/g, "").trim().split(/\n{2,}/);
    const out = ["WEBVTT", ""];
    for (const block of blocks) {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        if (lines.length < 2) continue;
        const m = lines[0].match(/^(\d+:\d{2}:\d{2}\.\d{1,3})\s*,\s*(\d+:\d{2}:\d{2}\.\d{1,3})$/);
        if (!m) continue;
        const s = parseTimeToSeconds(m[1]);
        const e = parseTimeToSeconds(m[2]);
        if (!Number.isFinite(s) || !Number.isFinite(e) || e <= s) continue;
        out.push(`${toVttTimestamp(s)} --> ${toVttTimestamp(e)}`);
        out.push(lines.slice(1).join("\n"));
        out.push("");
    }
    return out.join("\n");
}

function assToVtt(text) {
    const lines = String(text || "").replace(/^\uFEFF/, "").replace(/\r/g, "").split("\n");
    let startIdx = 1, endIdx = 2, textIdx = 9;
    let inEvents = false;
    const out = ["WEBVTT", ""];
    for (const raw of lines) {
        const line = raw.trim();
        if (/^\[events\]$/i.test(line)) { inEvents = true; continue; }
        if (/^\[.+\]$/.test(line)) { inEvents = false; continue; }
        if (inEvents && /^format\s*:/i.test(line)) {
            const cols = line.replace(/^format\s*:/i, "").split(",").map((c) => c.trim().toLowerCase());
            const si = cols.indexOf("start");
            const ei = cols.indexOf("end");
            const ti = cols.indexOf("text");
            if (si >= 0) startIdx = si;
            if (ei >= 0) endIdx = ei;
            if (ti >= 0) textIdx = ti;
            continue;
        }
        if (/^dialogue\s*:/i.test(line)) {
            const payload = line.replace(/^dialogue\s*:/i, "").trim();
            const parts = payload.split(",");
            if (parts.length <= textIdx) continue;
            const s = parseTimeToSeconds(parts[startIdx]);
            const e = parseTimeToSeconds(parts[endIdx]);
            if (!Number.isFinite(s) || !Number.isFinite(e) || e <= s) continue;
            const body = parts.slice(textIdx).join(",")
                .replace(/\{[^}]*\}/g, "")
                .replace(/\\N/g, "\n")
                .replace(/\\n/g, "\n")
                .replace(/\\h/g, " ")
                .trim();
            if (!body) continue;
            out.push(`${toVttTimestamp(s)} --> ${toVttTimestamp(e)}`);
            out.push(body);
            out.push("");
        }
    }
    return out.join("\n");
}

function microDvdOrSubViewerToVtt(text) {
    const raw = String(text || "").replace(/^\uFEFF/, "").replace(/\r/g, "");
    if (/^\d{1,2}:\d{2}:\d{2}[.,]\d{1,3}\s*,\s*\d{1,2}:\d{2}:\d{2}[.,]\d{1,3}/m.test(raw)) {
        return sbvToVtt(raw);
    }
    const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    let fps = 25;
    const out = ["WEBVTT", ""];
    for (const line of lines) {
        const m = line.match(/^\{(\d+)\}\{(\d+)\}(.+)$/);
        if (!m) continue;
        const sf = Number(m[1]), ef = Number(m[2]);
        const txt = m[3].trim();
        if (sf === 1 && ef === 1 && /^\d+(?:\.\d+)?$/.test(txt)) {
            fps = Number(txt) || 25;
            continue;
        }
        const s = sf / fps;
        const e = ef / fps;
        if (!Number.isFinite(s) || !Number.isFinite(e) || e <= s) continue;
        const body = txt.replace(/\|/g, "\n").replace(/\{[^}]*\}/g, "").trim();
        if (!body) continue;
        out.push(`${toVttTimestamp(s)} --> ${toVttTimestamp(e)}`);
        out.push(body);
        out.push("");
    }
    return out.join("\n");
}

function parseTtmlTime(val) {
    if (!val) return NaN;
    const s = String(val).trim();
    if (/^\d+(?:\.\d+)?ms$/i.test(s)) return parseFloat(s) / 1000;
    if (/^\d+(?:\.\d+)?s$/i.test(s)) return parseFloat(s);
    if (/^\d+(?:\.\d+)?m$/i.test(s)) return parseFloat(s) * 60;
    if (/^\d+(?:\.\d+)?h$/i.test(s)) return parseFloat(s) * 3600;
    return parseTimeToSeconds(s);
}

function ttmlToVtt(text) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(text || "").replace(/^\uFEFF/, ""), "text/xml");
    const nodes = Array.from(doc.querySelectorAll("p[begin]"));
    const out = ["WEBVTT", ""];
    for (const p of nodes) {
        const s = parseTtmlTime(p.getAttribute("begin"));
        let e = parseTtmlTime(p.getAttribute("end"));
        if (!Number.isFinite(e)) {
            const dur = parseTtmlTime(p.getAttribute("dur"));
            e = Number.isFinite(dur) ? s + dur : s + 3;
        }
        if (!Number.isFinite(s) || !Number.isFinite(e) || e <= s) continue;
        const html = (p.innerHTML || p.textContent || "").replace(/<br\s*\/?>/gi, "\n");
        const tmp = document.createElement("div");
        tmp.innerHTML = html;
        const body = (tmp.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
        if (!body) continue;
        out.push(`${toVttTimestamp(s)} --> ${toVttTimestamp(e)}`);
        out.push(body);
        out.push("");
    }
    return out.join("\n");
}

function lrcToVtt(text) {
    const lines = String(text || "").replace(/^\uFEFF/, "").replace(/\r/g, "").split("\n");
    const cues = [];
    for (const line of lines) {
        const matches = [...line.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
        if (!matches.length) continue;
        const lyric = line.replace(/\[[^\]]+\]/g, "").trim();
        if (!lyric) continue;
        for (const m of matches) {
            const min = Number(m[1]), sec = Number(m[2]);
            const fracRaw = m[3] || "0";
            const frac = Number(fracRaw) / (fracRaw.length === 3 ? 1000 : fracRaw.length === 2 ? 100 : 10);
            cues.push({ start: min * 60 + sec + frac, text: lyric });
        }
    }
    cues.sort((a, b) => a.start - b.start);
    const out = ["WEBVTT", ""];
    for (let i = 0; i < cues.length; i++) {
        const s = cues[i].start;
        const e = (i + 1 < cues.length && cues[i + 1].start > s + 0.2) ? cues[i + 1].start : s + 4;
        out.push(`${toVttTimestamp(s)} --> ${toVttTimestamp(e)}`);
        out.push(cues[i].text);
        out.push("");
    }
    return out.join("\n");
}

function samiToVtt(text) {
    const raw = String(text || "").replace(/^\uFEFF/, "").replace(/\r/g, "");
    const parts = raw.split(/<sync\s+start\s*=\s*(\d+)\s*>/gi);
    const cues = [];
    for (let i = 1; i < parts.length; i += 2) {
        const startMs = Number(parts[i]);
        const chunk = (parts[i + 1] || "").split(/<\/body>/i)[0];
        const tmp = document.createElement("div");
        tmp.innerHTML = chunk.replace(/<br\s*\/?>/gi, "\n");
        const body = (tmp.textContent || "").replace(/\u00a0/g, " ").trim();
        if (!Number.isFinite(startMs)) continue;
        cues.push({ start: startMs / 1000, text: body });
    }
    const out = ["WEBVTT", ""];
    for (let i = 0; i < cues.length; i++) {
        if (!cues[i].text) continue;
        const s = cues[i].start;
        const e = (i + 1 < cues.length && cues[i + 1].start > s + 0.1) ? cues[i + 1].start : s + 4;
        out.push(`${toVttTimestamp(s)} --> ${toVttTimestamp(e)}`);
        out.push(cues[i].text);
        out.push("");
    }
    return out.join("\n");
}

async function convertCaptionWithFfmpeg(file) {
    if (!window.MediaFfmpeg) return null;
    try {
        const ffmpeg = await window.MediaFfmpeg.ensureLoaded();
        const ext = window.MediaFfmpeg.extFromName(file.name, "sub");
        const inName = `cap_in_${Date.now()}.${ext}`;
        const outName = `cap_out_${Date.now()}.vtt`;
        await window.MediaFfmpeg.writeFile(ffmpeg, inName, file);
        await ffmpeg.exec(["-y", "-i", inName, "-c:s", "webvtt", outName]);
        const bytes = await window.MediaFfmpeg.readFile(ffmpeg, outName);
        try { await ffmpeg.deleteFile?.(inName); } catch {}
        try { await ffmpeg.deleteFile?.(outName); } catch {}
        if (!bytes || !bytes.length) return null;
        return normalizeVttHeader(new TextDecoder("utf-8").decode(bytes));
    } catch (_) {
        return null;
    }
}

async function convertCaptionFileToVtt(file) {
    const lower = (file.name || "").toLowerCase();
    const text = await file.text();
    let vtt = "";

    if (lower.endsWith(".vtt") || /^\uFEFF?\s*WEBVTT(?:\s|$)/i.test(text)) {
        vtt = normalizeVttHeader(text);
    } else if (lower.endsWith(".ass") || lower.endsWith(".ssa") || /\[events\]/i.test(text) || /^dialogue\s*:/im.test(text)) {
        vtt = assToVtt(text);
    } else if (lower.endsWith(".ttml") || lower.endsWith(".dfxp") || lower.endsWith(".xml") || /<tt[\s>]/i.test(text)) {
        vtt = ttmlToVtt(text);
    } else if (lower.endsWith(".smi") || lower.endsWith(".sami") || /<sami[\s>]/i.test(text) || /<sync\s+start=/i.test(text)) {
        vtt = samiToVtt(text);
    } else if (lower.endsWith(".lrc") || /^\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/m.test(text)) {
        vtt = lrcToVtt(text);
    } else if (lower.endsWith(".sbv") || /^\d+:\d{2}:\d{2}\.\d{1,3}\s*,\s*\d+:\d{2}:\d{2}\.\d{1,3}/m.test(text)) {
        vtt = sbvToVtt(text);
    } else if (lower.endsWith(".sub") || /^\{\d+\}\{\d+\}/m.test(text)) {
        vtt = microDvdOrSubViewerToVtt(text);
    } else if (lower.endsWith(".srt") || /-->/.test(text)) {
        vtt = srtToVtt(text);
    } else if (lower.endsWith(".txt")) {
        vtt = plainTextToVtt(text);
    }

    if (vtt && vtt.includes("-->")) {
        return vtt;
    }

    // Fallback: try local FFmpeg subtitle decoder for rare formats
    const ffVtt = await convertCaptionWithFfmpeg(file);
    if (ffVtt && ffVtt.includes("-->")) return ffVtt;

    throw new Error("Could not read subtitles from this file. Try SRT, VTT, ASS, SSA, SUB, SBV, TTML, LRC, or SAMI.");
}

function refreshAudioTrackSelector() {
    if (!audioTrackSelect) return;
    audioTrackSelect.innerHTML = "";
    const list = video.audioTracks;
    if (list && Number.isFinite(list.length) && list.length > 0) {
        const defaultOpt = document.createElement("option");
        defaultOpt.value = "default";
        defaultOpt.textContent = "Default";
        audioTrackSelect.appendChild(defaultOpt);
        audioTrackSelect.disabled = false;
        let enabledIndex = -1;
        for (let i = 0; i < list.length; i += 1) {
            const t = list[i];
            const o = document.createElement("option");
            o.value = String(i);
            o.textContent = t.label || t.language || `Track ${i + 1}`;
            if (t.enabled) enabledIndex = i;
            audioTrackSelect.appendChild(o);
        }
        if (enabledIndex >= 0) audioTrackSelect.value = String(enabledIndex);
        syncCustomSelectVisual(audioTrackSelect);
        return;
    }
    if (vpEmbeddedAudioTracks.length > 0) {
        vpEmbeddedAudioTracks.forEach((t, i) => {
            const o = document.createElement("option");
            o.value = `emb:${i}`;
            o.textContent = t.label || `Audio ${i + 1}`;
            audioTrackSelect.appendChild(o);
        });
        audioTrackSelect.disabled = vpEmbeddedAudioTracks.length <= 1;
        const safeIdx = vpSelectedEmbeddedAudio < vpEmbeddedAudioTracks.length ? vpSelectedEmbeddedAudio : 0;
        audioTrackSelect.value = `emb:${safeIdx}`;
        syncCustomSelectVisual(audioTrackSelect);
        return;
    }
    const defaultOpt = document.createElement("option");
    defaultOpt.value = "default";
    defaultOpt.textContent = "Default";
    audioTrackSelect.appendChild(defaultOpt);
    audioTrackSelect.value = "default";
    audioTrackSelect.disabled = true;
    syncCustomSelectVisual(audioTrackSelect);
}

function applyAudioTrackSelection(value) {
    if (typeof value === "string" && value.startsWith("emb:")) {
        const idx = Number(value.slice(4));
        if (Number.isFinite(idx) && idx >= 0 && idx < vpEmbeddedAudioTracks.length) {
            void vpExtractAndSwitchAudioTrack(idx);
        }
        return;
    }
    const list = video.audioTracks;
    if (!list || !Number.isFinite(list.length)) return;
    const idx = Number(value);
    if (!Number.isFinite(idx) || idx < 0 || idx >= list.length) return;
    for (let i = 0; i < list.length; i += 1) {
        list[i].enabled = i === idx;
    }
    setStatus(`Audio track changed to ${idx + 1}.`, "success");
}

async function applyDualOutput() {
    if (!primaryOut || !secondaryOut || !dualToggleBtn) return;
    if (!supportsSinkRouting()) {
        setStatus("Dual output is not supported in this browser. Try latest Chrome/Edge.", "error");
        return;
    }
    if (!video.src) {
        setStatus("Load a local video first.", "error");
        return;
    }

    const primaryId = primaryOut.value || "";
    const secondaryId = secondaryOut.value || "";

    try {
        if (primaryId && typeof video.setSinkId === "function") await video.setSinkId(primaryId);
        if (!secondaryId) {
            dualEnabled = false;
            dualToggleBtn.textContent = "Enable Dual Output";
            if (auxAudio) {
                auxAudio.pause();
                auxAudio.srcObject = null;
                auxAudio.removeAttribute("src");
                auxAudio.load();
            }
            setStatus("Dual output disabled.", "success");
            return;
        }

        if (primaryId && secondaryId && primaryId === secondaryId) {
            setStatus("Choose a different secondary output device.", "error");
            return;
        }

        const aux = ensureAux();
        const mediaSrc = video.currentSrc || video.src;
        if (!mediaSrc && typeof video.captureStream !== "function") {
            setStatus("Dual output failed: no playable media source found.", "error");
            return;
        }

        aux.pause();
        aux.srcObject = null;
        aux.removeAttribute("src");

        if (typeof video.captureStream === "function") {
            aux.srcObject = video.captureStream();
        } else {
            aux.src = mediaSrc;
            try {
                aux.currentTime = video.currentTime || 0;
            } catch {}
        }

        aux.playbackRate = video.playbackRate || 1;
        aux.volume = userVolume;
        aux.muted = userMuted;
        await aux.setSinkId(secondaryId);
        dualEnabled = true;
        dualToggleBtn.textContent = "Disable Dual Output";
        if (!video.paused) {
            await aux.play().catch(() => {});
        }
        setStatus("Dual audio output enabled.", "success");
    } catch (err) {
        setStatus(`Dual output failed: ${err.message || "Unknown error"} (check HTTPS/localhost and speaker permissions).`, "error");
    }
}

function isOpaqueVideoName(name) {
    const s = String(name || "").trim();
    if (!s) return true;
    return /^\d{5,}(?:[\s_-]\d+)*$/.test(s) || /^\d{5,}\s*\(\d+\)$/.test(s) || /^(video|media|file|untitled)$/i.test(s);
}

function sanitizeTitleCandidate(raw) {
    const cleaned = String(raw || "")
        .replace(/[\u0000-\u001F\u007F]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    if (!cleaned || cleaned.length < 2 || cleaned.length > 220) return "";
    if (/^\d{5,}$/.test(cleaned)) return "";
    // Reject strings with excessive replacement characters (binary false positive)
    const badChars = (cleaned.match(/\uFFFD/g) || []).length;
    if (badChars > 0) return "";
    return cleaned;
}

function findMp4TitleInBytes(bytes) {
    // Look for iTunes metadata atom: ©nam -> data -> UTF-8 string
    for (let i = 0; i + 24 < bytes.length; i++) {
        if (bytes[i] === 0xA9 && bytes[i + 1] === 0x6E && bytes[i + 2] === 0x61 && bytes[i + 3] === 0x6D) {
            // Check data child atom at offset +8 (typical: [size][data][typeFlag][locale][text])
            const d = i + 8;
            if (d + 16 <= bytes.length &&
                bytes[d] === 0x64 && bytes[d + 1] === 0x61 && bytes[d + 2] === 0x74 && bytes[d + 3] === 0x61) {
                const atomSize = (
                    ((bytes[d - 4] << 24) >>> 0) +
                    (bytes[d - 3] << 16) +
                    (bytes[d - 2] << 8) +
                    bytes[d - 1]
                );
                const textStart = d + 12;
                const textLen = atomSize - 16;
                if (textLen >= 2 && textLen <= 220 && textStart + textLen <= bytes.length) {
                    const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes.subarray(textStart, textStart + textLen));
                    const ok = sanitizeTitleCandidate(text);
                    if (ok) return ok;
                }
            }
        }
    }
    return "";
}

function findMkvTitleInBytes(bytes) {
    // Matroska Segment Info Title element ID: 0x7BA9 followed by 1-byte VINT length
    for (let i = 0; i + 5 < bytes.length; i++) {
        if (bytes[i] === 0x7B && bytes[i + 1] === 0xA9) {
            const vint = bytes[i + 2];
            if (vint >= 0x82 && vint <= 0xF8) {
                const len = vint & 0x7F;
                const start = i + 3;
                if (len >= 2 && len <= 120 && start + len <= bytes.length) {
                    const text = new TextDecoder("utf-8", { fatal: false }).decode(bytes.subarray(start, start + len));
                    const ok = sanitizeTitleCandidate(text);
                    if (ok) return ok;
                }
            }
        }
    }
    return "";
}

async function extractEmbeddedVideoTitle(file) {
    if (!file || typeof file.slice !== "function" || !file.size) return "";
    const CHUNK = 2 * 1024 * 1024;
    const ranges = file.size <= CHUNK * 2
        ? [[0, file.size]]
        : [[0, CHUNK], [file.size - CHUNK, file.size]];
    for (const [start, end] of ranges) {
        try {
            const buf = await file.slice(start, end).arrayBuffer();
            const bytes = new Uint8Array(buf);
            const mp4 = findMp4TitleInBytes(bytes);
            if (mp4) return mp4;
            const mkv = findMkvTitleInBytes(bytes);
            if (mkv) return mkv;
        } catch (_) {}
    }
    return "";
}

async function loadVideo(file, options = {}) {
    const isRestore = Boolean(options.isRestore);
    if (!file || (file.type && !file.type.startsWith("video/") && !/\.(mp4|webm|mov|mkv|m4v|avi|ogg|ogv)$/i.test(file.name || ""))) {
        if (!isRestore) setStatus("Please choose a valid video file.", "error");
        return;
    }
    // Cancel any previous embedded-subtitle extraction / audio switch
    vpSubExtractToken += 1;
    vpAltAudioToken += 1;
    const myExtractToken = vpSubExtractToken;
    vpCurrentFile = file;
    vpEmbeddedAudioTracks = [];
    vpEmbeddedSubTracks = [];
    vpSelectedEmbeddedAudio = 0;
    vpDefaultEmbeddedAudio = 0;
    vpClearAltAudioCache();

    if (!isRestore) {
        vpRestoreCancelled = true;
        vpPendingResumeTime = 0;
        writeVpSettings({ currentTime: 0 });
    } else if (Number.isFinite(Number(options.resumeTime)) && Number(options.resumeTime) > 0) {
        vpPendingResumeTime = Number(options.resumeTime);
    }

    if (videoUrl) URL.revokeObjectURL(videoUrl);
    videoUrl = URL.createObjectURL(file);
    vpCurrentFileName = file.name || "video";
    if (playerShell) playerShell.classList.remove("hidden");
    if (dropZone) dropZone.classList.add("hidden");

    // Clear previously attached caption tracks when loading a new video
    if (!isRestore) {
        Array.from(video.querySelectorAll("track")).forEach((t) => {
            if (t.src && t.src.startsWith("blob:")) {
                try { URL.revokeObjectURL(t.src); } catch {}
            }
            t.remove();
        });
        captionCounter = 0;
        activeCaptionTrack = -1;
        void idbDelete("caption");
    }

    video.src = videoUrl;
    if (options.thumb) {
        video.poster = options.thumb;
    } else {
        video.removeAttribute("poster");
    }
    video.style.setProperty("--video-aspect", "16 / 9");
    video.load();
    if (!isRestore) {
        video.currentTime = 0;
    }

    // Always keep user's saved settings (volume, mute, loop, speed, caption language)
    applyStoredVpSettings();
    refreshCaptionSelector();
    refreshAudioTrackSelector();
    dualEnabled = false;
    if (dualToggleBtn) dualToggleBtn.textContent = "Enable Dual Output";
    if (auxAudio) {
        auxAudio.pause();
        auxAudio.srcObject = null;
        auxAudio.removeAttribute("src");
        auxAudio.load();
    }
    disableGraphFallback();
    applyVolumeAndMute();
    if (graphReady) applyBassValue();
    syncVolumeUi();
    if (bass) setRangeProgress(bass);
    syncTime();
    syncButtons();
    const cleanName = window.pwtCleanFileName ? window.pwtCleanFileName(vpCurrentFileName) : String(vpCurrentFileName || "").replace(/\.[a-z0-9]{2,5}$/i, "");
    const savedDisplayTitle = typeof options.displayTitle === "string" ? sanitizeTitleCandidate(options.displayTitle) : "";
    const opaqueName = isOpaqueVideoName(cleanName);
    const initialTitle = savedDisplayTitle || (opaqueName ? "Local Video" : cleanName);
    if (videoTitleEl) {
        videoTitleEl.textContent = initialTitle;
        videoTitleEl.title = initialTitle;
    }
    setStatus("");

    if (!isRestore) {
        void idbPut("video", {
            blob: file,
            name: file.name || "video",
            displayTitle: initialTitle !== "Local Video" ? initialTitle : "",
            type: file.type || "video/mp4",
            size: file.size || 0,
            lastModified: file.lastModified || Date.now()
        });
        if (options.autoPlay !== false) {
            try {
                const playPromise = video.play();
                if (playPromise && typeof playPromise.then === "function") {
                    playPromise.then(() => syncButtons()).catch(() => syncButtons());
                }
            } catch (_) {
                syncButtons();
            }
        }
        // Automatically detect & extract embedded subtitle track (CC defaults ON)
        void extractEmbeddedSubtitlesIfPresent(file, myExtractToken);
    }

    // Android photo/media picker reports numeric IDs like "1001297988" as file.name.
    // Check embedded MP4/MKV metadata title so the real title displays when available.
    if (opaqueName && !savedDisplayTitle) {
        void extractEmbeddedVideoTitle(file).then((embeddedTitle) => {
            if (!embeddedTitle || myExtractToken !== vpSubExtractToken) return;
            if (videoTitleEl) {
                videoTitleEl.textContent = embeddedTitle;
                videoTitleEl.title = embeddedTitle;
            }
            if (vpActiveIndex >= 0 && vpPlaylist[vpActiveIndex] && vpPlaylist[vpActiveIndex].file === file) {
                vpPlaylist[vpActiveIndex].displayTitle = embeddedTitle;
                renderVpPlaylist();
                void idbUpdatePlaylistItem(vpPlaylist[vpActiveIndex]);
            }
            void idbPut("video", {
                blob: file,
                name: file.name || "video",
                displayTitle: embeddedTitle,
                type: file.type || "video/mp4",
                size: file.size || 0,
                lastModified: file.lastModified || Date.now()
            });
        });
    }
}

// ==================== Video Playlist & Queue + Thumbnails ====================
const VP_QUEUE_GRIP_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="5" r="1.8"/><circle cx="15" cy="5" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="19" r="1.8"/><circle cx="15" cy="19" r="1.8"/></svg>';
const VP_QUEUE_UP_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>';
const VP_QUEUE_DOWN_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
const VP_QUEUE_X_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
const VP_QUEUE_FILM_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><polygon points="10 9 15 12 10 15 10 9" fill="currentColor" stroke="none"/></svg>';
const VP_QUEUE_DND_TYPE = "application/x-pwt-vp-queue";

function isValidVideoFile(file) {
    if (!file) return false;
    return Boolean((file.type && file.type.startsWith("video/")) || /\.(mp4|webm|mov|mkv|m4v|avi|ogg|ogv)$/i.test(file.name || ""));
}

function makePlaylistId() {
    return `vp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function getPlaylistItemLabel(item) {
    if (!item) return "Local Video";
    if (item.displayTitle) return item.displayTitle;
    const raw = item.name || "";
    const clean = window.pwtCleanFileName
        ? window.pwtCleanFileName(raw)
        : String(raw).replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_+/g, " ").trim();
    if (isOpaqueVideoName(clean)) return "Local Video";
    return clean || "Local Video";
}

function readUint32BE(bytes, off) {
    return ((bytes[off] << 24) | (bytes[off + 1] << 16) | (bytes[off + 2] << 8) | bytes[off + 3]) >>> 0;
}

function extractMp4CoverBlob(bytes) {
    for (let i = 4; i < bytes.length - 24; i++) {
        if (bytes[i] === 0x63 && bytes[i + 1] === 0x6f && bytes[i + 2] === 0x76 && bytes[i + 3] === 0x72) {
            const covrSize = readUint32BE(bytes, i - 4);
            if (covrSize < 24 || i - 4 + covrSize > bytes.length) continue;
            const dataIdx = i + 4;
            if (bytes[dataIdx + 4] === 0x64 && bytes[dataIdx + 5] === 0x61 && bytes[dataIdx + 6] === 0x74 && bytes[dataIdx + 7] === 0x61) {
                const dataSize = readUint32BE(bytes, dataIdx);
                const typeFlag = readUint32BE(bytes, dataIdx + 8);
                const imgStart = dataIdx + 16;
                const imgEnd = dataIdx + dataSize;
                if (imgEnd > imgStart && imgEnd <= bytes.length) {
                    const mime = typeFlag === 14 ? "image/png" : "image/jpeg";
                    return new Blob([bytes.subarray(imgStart, imgEnd)], { type: mime });
                }
            }
        }
    }
    return null;
}

function blobToThumbDataUrl(blob, maxW = 320, maxH = 180) {
    return new Promise((resolve) => {
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
            try {
                const ratio = Math.min(maxW / (img.naturalWidth || maxW), maxH / (img.naturalHeight || maxH), 1);
                const w = Math.max(1, Math.round((img.naturalWidth || maxW) * ratio));
                const h = Math.max(1, Math.round((img.naturalHeight || maxH) * ratio));
                const c = document.createElement("canvas");
                c.width = w;
                c.height = h;
                c.getContext("2d").drawImage(img, 0, 0, w, h);
                resolve(c.toDataURL("image/jpeg", 0.84));
            } catch (_) {
                resolve("");
            } finally {
                URL.revokeObjectURL(url);
            }
        };
        img.onerror = () => { URL.revokeObjectURL(url); resolve(""); };
        img.src = url;
    });
}

function captureVideoFrameAndDuration(file, needThumb = true) {
    return new Promise((resolve) => {
        const probe = document.createElement("video");
        const url = URL.createObjectURL(file);
        let done = false;
        let duration = null;
        const finish = (thumb = "") => {
            if (done) return;
            done = true;
            try { probe.pause(); probe.removeAttribute("src"); probe.load(); } catch (_) {}
            URL.revokeObjectURL(url);
            resolve({ thumb, duration });
        };
        probe.muted = true;
        probe.playsInline = true;
        probe.preload = "metadata";
        probe.src = url;
        probe.onloadedmetadata = () => {
            if (Number.isFinite(probe.duration) && probe.duration > 0) duration = probe.duration;
            if (!needThumb) return finish("");
            try {
                probe.currentTime = Math.min(2, Math.max(0.1, (probe.duration || 0) * 0.15));
            } catch (_) {
                finish("");
            }
        };
        probe.onseeked = () => {
            try {
                if (!probe.videoWidth || !probe.videoHeight) return finish("");
                const targetW = 240;
                const targetH = 135;
                const canvas = document.createElement("canvas");
                canvas.width = targetW;
                canvas.height = targetH;
                const ctx = canvas.getContext("2d");
                const srcRatio = probe.videoWidth / probe.videoHeight;
                const dstRatio = targetW / targetH;
                let sx = 0, sy = 0, sw = probe.videoWidth, sh = probe.videoHeight;
                if (srcRatio > dstRatio) {
                    sw = sh * dstRatio;
                    sx = (probe.videoWidth - sw) / 2;
                } else {
                    sh = sw / dstRatio;
                    sy = (probe.videoHeight - sh) / 2;
                }
                ctx.drawImage(probe, sx, sy, sw, sh, 0, 0, targetW, targetH);
                finish(canvas.toDataURL("image/jpeg", 0.82));
            } catch (_) {
                finish("");
            }
        };
        probe.onerror = () => finish("");
        setTimeout(() => finish(""), 5000);
    });
}

async function probePlaylistItemThumb(item) {
    if (!item || !item.file) return;
    let thumb = item.thumb || "";
    let changed = false;
    try {
        // Resolve real embedded title when mobile picker gives opaque numeric IDs like "1001298123.mp4"
        const rawClean = window.pwtCleanFileName
            ? window.pwtCleanFileName(item.name || "")
            : String(item.name || "").replace(/\.[a-z0-9]{2,5}$/i, "").trim();
        if (!item.displayTitle && isOpaqueVideoName(rawClean)) {
            const embeddedTitle = await extractEmbeddedVideoTitle(item.file);
            if (embeddedTitle && embeddedTitle !== item.displayTitle) {
                item.displayTitle = embeddedTitle;
                changed = true;
            }
        }
        if (!thumb) {
            const sliceLen = Math.min(item.file.size || 0, 4 * 1024 * 1024);
            if (sliceLen > 64) {
                const buf = await item.file.slice(0, sliceLen).arrayBuffer();
                const coverBlob = extractMp4CoverBlob(new Uint8Array(buf));
                if (coverBlob) thumb = await blobToThumbDataUrl(coverBlob);
            }
        }
        const needFrame = !thumb;
        const { thumb: frameThumb, duration } = await captureVideoFrameAndDuration(item.file, needFrame);
        if (!thumb && frameThumb) thumb = frameThumb;
        if (thumb && thumb !== item.thumb) {
            item.thumb = thumb;
            changed = true;
        }
        if (Number.isFinite(duration) && duration > 0 && item.duration !== duration) {
            item.duration = duration;
            changed = true;
        }
        if (changed) {
            if (vpPlaylist[vpActiveIndex] && vpPlaylist[vpActiveIndex].id === item.id) {
                if (item.thumb) video.poster = item.thumb;
                if (item.displayTitle && videoTitleEl) {
                    videoTitleEl.textContent = item.displayTitle;
                    videoTitleEl.title = item.displayTitle;
                }
            }
            updatePlaylistRowInPlace(item);
            void idbUpdatePlaylistItem(item);
        }
    } catch (_) {}
}

function updatePlaylistRowInPlace(item) {
    if (!queueListEl || !item) return;
    const row = queueListEl.querySelector(`.vp-queue-item[data-id="${item.id}"]`);
    if (!row) return;
    const label = getPlaylistItemLabel(item);
    const nameEl = row.querySelector(".vp-queue-name");
    if (nameEl && nameEl.textContent !== label) {
        nameEl.textContent = label;
    }
    const playArea = row.querySelector(".vp-queue-item-main");
    if (playArea) playArea.setAttribute("aria-label", `Play ${label}`);
    const meta = row.querySelector(".vp-queue-meta");
    if (meta) {
        meta.textContent = Number.isFinite(item.duration) && item.duration > 0 ? fmt(item.duration) : "--:--";
    }
    const thumbWrap = row.querySelector(".vp-queue-thumb");
    if (thumbWrap && item.thumb) {
        let img = thumbWrap.querySelector("img");
        if (!img) {
            const numBadge = thumbWrap.querySelector(".vp-queue-thumb-num");
            thumbWrap.innerHTML = "";
            img = document.createElement("img");
            img.alt = "";
            thumbWrap.appendChild(img);
            if (numBadge) thumbWrap.appendChild(numBadge);
        }
        if (img.src !== item.thumb) img.src = item.thumb;
    }
}

function syncVpQueueHeader() {
    if (!queuePanel) return;
    queuePanel.classList.toggle("hidden", vpPlaylist.length === 0);
    queuePanel.classList.toggle("is-collapsed", vpQueueCollapsed);
    if (queueCountEl) queueCountEl.textContent = String(vpPlaylist.length);
    if (queueToggleBtn) {
        queueToggleBtn.setAttribute("aria-expanded", vpQueueCollapsed ? "false" : "true");
        queueToggleBtn.setAttribute("title", vpQueueCollapsed ? "Expand playlist" : "Collapse playlist");
    }
}

function clearVpQueueDropIndicators() {
    if (!queueListEl) return;
    queueListEl.querySelectorAll(".is-drop-before, .is-drop-after").forEach((el) => {
        el.classList.remove("is-drop-before", "is-drop-after");
    });
}

function isVpQueueReorderDrag(e) {
    if (vpDraggedQueueIdx !== null) return true;
    const types = e.dataTransfer?.types;
    if (!types) return false;
    for (let i = 0; i < types.length; i++) {
        if (types[i] === VP_QUEUE_DND_TYPE) return true;
    }
    return false;
}

function reorderVpPlaylist(fromIdx, insertBeforeIdx) {
    if (fromIdx < 0 || fromIdx >= vpPlaylist.length) return;
    let target = Math.max(0, Math.min(vpPlaylist.length, insertBeforeIdx));
    if (target === fromIdx || target === fromIdx + 1) return;
    const activeId = vpPlaylist[vpActiveIndex]?.id || null;
    const [moved] = vpPlaylist.splice(fromIdx, 1);
    if (fromIdx < target) target -= 1;
    vpPlaylist.splice(target, 0, moved);
    if (activeId) vpActiveIndex = vpPlaylist.findIndex((it) => it.id === activeId);
    renderVpPlaylist();
    void idbSavePlaylist();
}

function moveVpPlaylistItem(idx, delta) {
    const next = idx + delta;
    if (next < 0 || next >= vpPlaylist.length) return;
    const activeId = vpPlaylist[vpActiveIndex]?.id || null;
    const [moved] = vpPlaylist.splice(idx, 1);
    vpPlaylist.splice(next, 0, moved);
    if (activeId) vpActiveIndex = vpPlaylist.findIndex((it) => it.id === activeId);
    renderVpPlaylist();
    void idbSavePlaylist();
}

async function selectPlaylistIndex(idx, options = {}) {
    if (idx < 0 || idx >= vpPlaylist.length) return;
    vpActiveIndex = idx;
    const item = vpPlaylist[idx];
    writeVpSettings({ activePlaylistId: item.id, currentTime: Number(options.resumeTime) || 0 });
    renderVpPlaylist();
    await loadVideo(item.file, {
        isRestore: Boolean(options.isRestore),
        resumeTime: Number(options.resumeTime) || 0,
        displayTitle: item.displayTitle || "",
        thumb: item.thumb || "",
        autoPlay: options.autoPlay !== false
    });
}

async function removePlaylistItem(idx) {
    if (idx < 0 || idx >= vpPlaylist.length) return;
    const wasActive = idx === vpActiveIndex;
    vpPlaylist.splice(idx, 1);
    if (vpPlaylist.length === 0) {
        await clearVpPlaylist();
        return;
    }
    if (wasActive) {
        const nextIdx = Math.min(idx, vpPlaylist.length - 1);
        await selectPlaylistIndex(nextIdx, { autoPlay: !video.paused });
    } else if (idx < vpActiveIndex) {
        vpActiveIndex -= 1;
        renderVpPlaylist();
    } else {
        renderVpPlaylist();
    }
    void idbSavePlaylist();
}

async function clearVpPlaylist() {
    vpPlaylist = [];
    vpActiveIndex = -1;
    vpSubExtractToken += 1;
    vpRestoreCancelled = true;
    vpPendingResumeTime = 0;
    vpCurrentFileName = "";
    if (videoTitleEl) {
        videoTitleEl.textContent = "";
        videoTitleEl.title = "";
    }
    video.pause();
    if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
        videoUrl = "";
    }
    video.removeAttribute("poster");
    Array.from(video.querySelectorAll("track")).forEach((t) => {
        if (t.src && t.src.startsWith("blob:")) {
            try { URL.revokeObjectURL(t.src); } catch {}
        }
        t.remove();
    });
    vpSubExtractToken += 1;
    vpAltAudioToken += 1;
    vpCurrentFile = null;
    vpEmbeddedAudioTracks = [];
    vpEmbeddedSubTracks = [];
    vpSelectedEmbeddedAudio = 0;
    vpDefaultEmbeddedAudio = 0;
    vpClearAltAudioCache();
    captionCounter = 0;
    activeCaptionTrack = -1;
    refreshCaptionSelector();
    refreshAudioTrackSelector();
    video.removeAttribute("src");
    video.load();
    clearAmbientCanvas();
    if (playerShell) playerShell.classList.add("hidden");
    if (dropZone) dropZone.classList.remove("hidden");
    if (fileInput) fileInput.value = "";
    if (addFilesInput) addFilesInput.value = "";
    writeVpSettings({ currentTime: 0, activePlaylistId: "" });
    void idbDelete("video");
    void idbDelete("caption");
    void idbClearPlaylist();
    renderVpPlaylist();
    setStatus("");
    syncTime();
    syncButtons();
}

function renderVpPlaylist() {
    syncVpQueueHeader();
    if (!queueListEl) return;
    queueListEl.innerHTML = "";
    const isTouchLayout = () => Boolean(
        window.matchMedia &&
        window.matchMedia("(max-width: 1080px), (hover: none), (pointer: coarse)").matches
    );
    vpPlaylist.forEach((item, idx) => {
        const row = document.createElement("div");
        row.className = `vp-queue-item${idx === vpActiveIndex ? " is-active" : ""}`;
        row.setAttribute("role", "listitem");
        row.dataset.id = item.id;

        if (vpPlaylist.length > 1) {
            row.draggable = true;
            row.addEventListener("dragstart", (e) => {
                vpDraggedQueueIdx = idx;
                row.classList.add("is-dragging");
                if (e.dataTransfer) {
                    e.dataTransfer.effectAllowed = "move";
                    try { e.dataTransfer.setData(VP_QUEUE_DND_TYPE, String(idx)); } catch {}
                }
            });
            row.addEventListener("dragend", () => {
                row.classList.remove("is-dragging");
                clearVpQueueDropIndicators();
                vpDraggedQueueIdx = null;
                vpDropInsertBeforeIdx = null;
            });
            const dragHandle = document.createElement("span");
            dragHandle.className = "vp-queue-drag-handle";
            dragHandle.setAttribute("aria-hidden", "true");
            dragHandle.innerHTML = VP_QUEUE_GRIP_SVG;
            row.appendChild(dragHandle);
        }

        const playArea = document.createElement("button");
        playArea.type = "button";
        playArea.className = "vp-queue-item-main";
        const label = getPlaylistItemLabel(item);
        playArea.setAttribute("aria-label", `Play ${label}`);

        const thumbWrap = document.createElement("span");
        thumbWrap.className = "vp-queue-thumb";
        if (item.thumb) {
            const img = document.createElement("img");
            img.src = item.thumb;
            img.alt = "";
            thumbWrap.appendChild(img);
        } else {
            thumbWrap.innerHTML = VP_QUEUE_FILM_SVG;
        }
        const numBadge = document.createElement("span");
        numBadge.className = "vp-queue-thumb-num";
        numBadge.textContent = String(idx + 1);
        thumbWrap.appendChild(numBadge);

        const info = document.createElement("span");
        info.className = "vp-queue-info";
        const nameEl = document.createElement("span");
        nameEl.className = "vp-queue-name";
        nameEl.textContent = label;
        const metaEl = document.createElement("span");
        metaEl.className = "vp-queue-meta";
        metaEl.textContent = Number.isFinite(item.duration) && item.duration > 0 ? fmt(item.duration) : "--:--";
        info.appendChild(nameEl);
        info.appendChild(metaEl);

        playArea.appendChild(thumbWrap);
        playArea.appendChild(info);

        playArea.addEventListener("click", () => {
            if (isTouchLayout()) void selectPlaylistIndex(idx, { autoPlay: true });
        });
        playArea.addEventListener("dblclick", (e) => {
            if (isTouchLayout()) return;
            e.preventDefault();
            void selectPlaylistIndex(idx, { autoPlay: true });
        });
        playArea.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                void selectPlaylistIndex(idx, { autoPlay: true });
            }
        });

        const actions = document.createElement("div");
        actions.className = "vp-queue-item-actions";

        const upBtn = document.createElement("button");
        upBtn.type = "button";
        upBtn.className = "vp-queue-icon-btn";
        upBtn.title = "Move up";
        upBtn.setAttribute("aria-label", `Move ${label} up`);
        upBtn.disabled = idx === 0;
        upBtn.innerHTML = VP_QUEUE_UP_SVG;
        upBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            moveVpPlaylistItem(idx, -1);
        });

        const downBtn = document.createElement("button");
        downBtn.type = "button";
        downBtn.className = "vp-queue-icon-btn";
        downBtn.title = "Move down";
        downBtn.setAttribute("aria-label", `Move ${label} down`);
        downBtn.disabled = idx === vpPlaylist.length - 1;
        downBtn.innerHTML = VP_QUEUE_DOWN_SVG;
        downBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            moveVpPlaylistItem(idx, 1);
        });

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "vp-queue-icon-btn vp-queue-remove-btn";
        removeBtn.title = "Remove video";
        removeBtn.setAttribute("aria-label", `Remove ${label}`);
        removeBtn.innerHTML = VP_QUEUE_X_SVG;
        removeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            void removePlaylistItem(idx);
        });

        actions.appendChild(upBtn);
        actions.appendChild(downBtn);
        actions.appendChild(removeBtn);

        row.appendChild(playArea);
        row.appendChild(actions);
        queueListEl.appendChild(row);
    });
}

async function addFilesToPlaylist(files, options = {}) {
    const valid = Array.from(files || []).filter(isValidVideoFile);
    if (!valid.length) {
        if (!options.silent) setStatus("Please choose a valid video file.", "error");
        return;
    }
    const startIdx = vpPlaylist.length;
    const newItems = valid.map((file) => ({
        id: makePlaylistId(),
        file,
        name: file.name || "video.mp4",
        displayTitle: "",
        type: file.type || "video/mp4",
        size: file.size || 0,
        lastModified: file.lastModified || Date.now(),
        duration: null,
        thumb: ""
    }));
    vpPlaylist.push(...newItems);
    const shouldPlayNew = Boolean(options.playFirst || vpActiveIndex < 0);
    renderVpPlaylist();
    await idbSavePlaylist();
    if (shouldPlayNew) {
        await selectPlaylistIndex(startIdx, { autoPlay: true });
    }
    // Extract thumbnails & durations in background without blocking playback
    newItems.forEach((it) => { void probePlaylistItemThumb(it); });
}

if (queueToggleBtn) {
    queueToggleBtn.addEventListener("click", () => {
        vpQueueCollapsed = !vpQueueCollapsed;
        syncVpQueueHeader();
        writeVpSettings({ queueCollapsed: vpQueueCollapsed });
    });
}
if (addMoreBtn && addFilesInput) {
    addMoreBtn.addEventListener("click", () => addFilesInput.click());
    addFilesInput.addEventListener("change", () => {
        const files = addFilesInput.files;
        if (files && files.length) void addFilesToPlaylist(files, { playFirst: vpActiveIndex < 0 });
        addFilesInput.value = "";
    });
}
if (clearQueueBtn) {
    clearQueueBtn.addEventListener("click", () => { void clearVpPlaylist(); });
}
if (queueListEl) {
    queueListEl.addEventListener("dragover", (e) => {
        if (!isVpQueueReorderDrag(e)) return;
        e.preventDefault();
        e.stopPropagation();
        const rows = Array.from(queueListEl.querySelectorAll(".vp-queue-item"));
        if (!rows.length) return;
        let targetEl = null;
        let insertAfter = false;
        for (let i = 0; i < rows.length; i++) {
            const rect = rows[i].getBoundingClientRect();
            if (e.clientY < rect.top + rect.height / 2) {
                targetEl = rows[i];
                insertAfter = false;
                vpDropInsertBeforeIdx = i;
                break;
            }
        }
        if (!targetEl) {
            targetEl = rows[rows.length - 1];
            insertAfter = true;
            vpDropInsertBeforeIdx = rows.length;
        }
        clearVpQueueDropIndicators();
        targetEl.classList.add(insertAfter ? "is-drop-after" : "is-drop-before");
    });
    queueListEl.addEventListener("drop", (e) => {
        if (!isVpQueueReorderDrag(e)) return;
        e.preventDefault();
        e.stopPropagation();
        const fromIdx = vpDraggedQueueIdx;
        const insertIdx = vpDropInsertBeforeIdx;
        clearVpQueueDropIndicators();
        vpDraggedQueueIdx = null;
        vpDropInsertBeforeIdx = null;
        if (fromIdx !== null && insertIdx !== null) reorderVpPlaylist(fromIdx, insertIdx);
    });
    queueListEl.addEventListener("dragleave", (e) => {
        if (!isVpQueueReorderDrag(e)) return;
        if (!queueListEl.contains(e.relatedTarget)) clearVpQueueDropIndicators();
    });
}
if (queuePanel) {
    ["dragenter", "dragover"].forEach((name) => {
        queuePanel.addEventListener(name, (e) => {
            if (isVpQueueReorderDrag(e)) return;
            e.preventDefault();
            e.stopPropagation();
            queuePanel.classList.add("is-dragover");
        });
    });
    ["dragleave", "dragend", "drop"].forEach((name) => {
        queuePanel.addEventListener(name, (e) => {
            if (name !== "drop" && isVpQueueReorderDrag(e)) return;
            queuePanel.classList.remove("is-dragover");
        });
    });
    queuePanel.addEventListener("drop", (e) => {
        if (isVpQueueReorderDrag(e)) return;
        e.preventDefault();
        e.stopPropagation();
        const files = Array.from(e.dataTransfer?.files || []).filter(isValidVideoFile);
        if (files.length) void addFilesToPlaylist(files, { playFirst: vpActiveIndex < 0 });
    });
}

function isTypingTarget(target) {
    if (!target) return false;
    const tag = (target.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}

if (closeBtn) {
    closeBtn.addEventListener("click", () => {
        if (typeof closeVpSettingsPopover === "function") closeVpSettingsPopover();
        void clearVpPlaylist();
    });
}

fileInput.addEventListener("change", () => {
    const files = fileInput.files;
    if (files && files.length) void addFilesToPlaylist(files, { playFirst: true });
    fileInput.value = "";
});

dropZone.addEventListener("click", () => fileInput.click());
dropZone.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        fileInput.click();
    }
});

["dragenter", "dragover"].forEach((name) => {
    dropZone.addEventListener(name, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.add("is-dragover");
    });
});

["dragleave", "dragend", "drop"].forEach((name) => {
    dropZone.addEventListener(name, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.remove("is-dragover");
    });
});

dropZone.addEventListener("drop", async (e) => {
    const files = Array.from(e.dataTransfer && e.dataTransfer.files ? e.dataTransfer.files : []);
    const vidFiles = files.filter(isValidVideoFile);
    const subFile = files.find((f) => VP_CAPTION_EXT_RE.test(f.name || ""));
    if (vidFiles.length) {
        await addFilesToPlaylist(vidFiles, { playFirst: true });
    }
    if (subFile && video.src) {
        try {
            const vttText = await convertCaptionFileToVtt(subFile);
            attachVttCaptionTrack(vttText, {
                name: subFile.name,
                lang: "",
                enable: vpCaptionEnabledPref !== false,
                persist: true
            });
        } catch (_) {}
    }
});

playBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    void togglePlay();
    if (vpFsMobileActive) showVpFsControls({ scheduleHide: true });
});
video.addEventListener("click", () => {
    if (!video.src) return;
    if (vpFsMobileActive) {
        if (settingsPopover && !settingsPopover.hidden) {
            closeVpSettingsPopover();
            showVpFsControls({ scheduleHide: true });
            return;
        }
        if (playerShell && playerShell.classList.contains("vp-fs-controls-hidden")) {
            showVpFsControls({ scheduleHide: true });
        } else {
            hideVpFsControlsNow();
        }
        return;
    }
    void togglePlay();
});
if (vpControlsEl) {
    ["pointerdown", "touchstart", "input", "click"].forEach((evt) => {
        vpControlsEl.addEventListener(evt, () => {
            if (vpFsMobileActive) showVpFsControls({ scheduleHide: true });
        }, { passive: true });
    });
}
muteBtn.addEventListener("click", toggleMute);
loopBtn.addEventListener("click", toggleLoop);

seek.addEventListener("input", () => {
    const t = Number(seek.value);
    if (!Number.isFinite(t)) return;
    video.currentTime = t;
    if (auxAudio && Number.isFinite(auxAudio.duration)) {
        try {
            auxAudio.currentTime = t;
        } catch {}
    }
    syncTime();
    updateSeekProgressVisual();
});

volume.addEventListener("input", () => {
    const nextVol = Math.max(0, Math.min(1, Number(volume.value)));
    if (nextVol <= 0) {
        userVolume = 0;
        userMuted = true;
    } else {
        userVolume = nextVol;
        userMuted = false;
    }
    applyVolumeAndMute();
    syncVolumeUi();
    syncButtons();
    writeVpSettings({ volume: userVolume, muted: userMuted });
});

if (bass) {
    bass.addEventListener("input", async () => {
        if (!ensureAudioGraph()) return;
        const running = await resumeGraphIfNeeded();
        if (!running) {
            applyVolumeAndMute();
            setStatus("Bass boost is not supported on this browser/device.", "error");
            return;
        }
        applyBassValue();
        applyVolumeAndMute();
        setRangeProgress(bass);
        setStatus(`Bass boost set to ${Math.round(Number(bass.value) || 0)}%.`, "success");
    });
}

speed.addEventListener("change", () => {
    const r = Number(speed.value);
    if (!Number.isFinite(r) || r <= 0) return;
    setPlaybackRate(r);
    writeVpSettings({ speed: r });
});

if (captionLangSelect) {
    captionLangSelect.addEventListener("change", () => {
        if (vpSyncingCaptionSelect) return;
        const val = captionLangSelect.value;
        if (!val || val === "none") return;
        if (val.startsWith("emb:")) {
            const embIdx = Number(val.slice(4));
            const subTrack = vpEmbeddedSubTracks[embIdx];
            if (subTrack && vpCurrentFile) {
                setStatus(`Loading caption: ${subTrack.label}...`, "loading");
                void vpExtractEmbeddedSubtitleTrack(vpCurrentFile, subTrack, vpSubExtractToken, {
                    enable: true,
                    persist: true,
                }).then((ok) => {
                    if (ok) {
                        vpCaptionEnabledPref = true;
                        writeVpSettings({ captionEnabled: true });
                        setStatus(`Caption loaded: ${subTrack.label}`, "success");
                        setTimeout(() => { if (statusEl && statusEl.textContent.startsWith("Caption loaded:")) setStatus(""); }, 2200);
                    } else {
                        setStatus("Could not load this subtitle track.", "error");
                        refreshCaptionSelector();
                    }
                });
            }
            return;
        }
        if (val === "off") {
            applyCaptionSelection("off");
            vpCaptionEnabledPref = false;
            writeVpSettings({ captionEnabled: false });
        } else {
            applyCaptionSelection(val);
            vpCaptionEnabledPref = true;
            writeVpSettings({ captionEnabled: true });
        }
    });
}

pipBtn.addEventListener("click", togglePiP);
fsBtn.addEventListener("click", toggleFullscreen);
if (ambientBtn) ambientBtn.addEventListener("click", toggleAmbientMode);
if (scanOutputsBtn) scanOutputsBtn.addEventListener("click", scanOutputs);
if (dualToggleBtn) dualToggleBtn.addEventListener("click", applyDualOutput);

if (captionToggleBtn) {
    captionToggleBtn.addEventListener("click", () => {
        toggleCaptionTrack();
    });
}

if (audioTrackSelect) {
    audioTrackSelect.addEventListener("change", () => {
        const value = audioTrackSelect.value;
        if (value === "default" || value === "na") return;
        applyAudioTrackSelection(value);
    });
}

if (loadCaptionBtn && captionFileInput) {
    loadCaptionBtn.addEventListener("click", () => {
        captionFileInput.click();
    });
    captionFileInput.addEventListener("change", () => {
        void (async () => {
        const file = captionFileInput.files && captionFileInput.files[0] ? captionFileInput.files[0] : null;
        if (!file) return;
        captionFileInput.value = "";
        if (!video.src) {
            setStatus("Load a video first, then add captions.", "error");
            return;
        }
        try {
            const vttText = await convertCaptionFileToVtt(file);
            attachVttCaptionTrack(vttText, {
                name: file.name || `Caption ${captionCounter + 1}`,
                lang: "",
                enable: true,
                persist: true
            });
            writeVpSettings({ captionEnabled: true });
            vpCaptionEnabledPref = true;
            setStatus("");
        } catch (error) {
            setStatus(`Caption load failed: ${error.message || "Unknown error"}`, "error");
        }
        })();
    });
}

video.addEventListener("loadedmetadata", () => {
    if (vpPendingResumeTime > 0 && Number.isFinite(video.duration) && video.duration > 0) {
        const clamped = Math.max(0, Math.min(Math.max(0, video.duration - 0.5), vpPendingResumeTime));
        try { video.currentTime = clamped; } catch {}
        vpPendingResumeTime = 0;
    }
    syncTime();
});
video.addEventListener("loadedmetadata", syncVideoAspectRatio);
video.addEventListener("loadedmetadata", () => {
    syncAmbientButton();
    drawAmbientFrame(true);
});
video.addEventListener("loadeddata", () => {
    syncAmbientButton();
    drawAmbientFrame(true);
});
video.addEventListener("timeupdate", () => drawAmbientFrame(false));
video.addEventListener("seeked", () => drawAmbientFrame(true));
video.addEventListener("loadedmetadata", refreshCaptionSelector);
video.addEventListener("loadedmetadata", enableDefaultCaptionIfAvailable);
video.addEventListener("canplay", enableDefaultCaptionIfAvailable);
video.addEventListener("loadedmetadata", refreshAudioTrackSelector);
video.addEventListener("loadedmetadata", () => {
    const cur = vpPlaylist[vpActiveIndex];
    if (cur && Number.isFinite(video.duration) && video.duration > 0 && cur.duration !== video.duration) {
        cur.duration = video.duration;
        updatePlaylistRowInPlace(cur);
        void idbUpdatePlaylistItem(cur);
    }
});
if (video.textTracks && typeof video.textTracks.addEventListener === "function") {
    video.textTracks.addEventListener("addtrack", () => {
        refreshCaptionSelector();
        enableDefaultCaptionIfAvailable();
    });
}
video.addEventListener("timeupdate", syncTime);
video.addEventListener("timeupdate", () => saveCurrentPlaybackTime(false));
video.addEventListener("seeked", () => saveCurrentPlaybackTime(true));
video.addEventListener("timeupdate", () => {
    if (vpAltAudioActive) vpSyncAltAudioToVideo({ forceSeek: false });
    if (!dualEnabled || !auxAudio || auxAudio.paused) return;
    const drift = Math.abs((auxAudio.currentTime || 0) - (video.currentTime || 0));
    if (drift > 0.4) {
        try {
            auxAudio.currentTime = video.currentTime || 0;
        } catch {}
    }
});
video.addEventListener("play", async () => {
    if (graphReady && bass && (Number(bass.value) || 0) > 0) {
        const running = await resumeGraphIfNeeded();
        if (!running) {
            setStatus("Bass boost engine could not resume. Tap again to allow audio processing.", "error");
        }
        applyVolumeAndMute();
    }
    if (vpAltAudioActive) vpSyncAltAudioToVideo({ forceSeek: true });
    if (dualEnabled && auxAudio) {
        auxAudio.playbackRate = video.playbackRate || 1;
        try {
            auxAudio.currentTime = video.currentTime || 0;
        } catch {}
        await auxAudio.play().catch(() => {});
    }
    syncButtons();
    syncAmbientButton();
    drawAmbientFrame(true);
    startAmbientLoop();
});
video.addEventListener("ratechange", () => {
    if (vpAltAudioActive && vpAltAudioEl) vpAltAudioEl.playbackRate = video.playbackRate || 1;
    if (!dualEnabled || !auxAudio) return;
    auxAudio.playbackRate = video.playbackRate || 1;
});
video.addEventListener("seeking", () => {
    if (vpAltAudioActive) vpSyncAltAudioToVideo({ forceSeek: true });
});
video.addEventListener("seeked", () => {
    if (vpAltAudioActive) vpSyncAltAudioToVideo({ forceSeek: true });
});
video.addEventListener("play", () => {
    startAmbientLoop();
    syncButtons();
    if (vpFsMobileActive) showVpFsControls({ scheduleHide: true });
});
video.addEventListener("pause", () => {
    if (vpAltAudioEl) vpAltAudioEl.pause();
    if (auxAudio) auxAudio.pause();
    stopAmbientLoop();
    drawAmbientFrame(true);
    saveCurrentPlaybackTime(true);
    syncButtons();
    if (vpFsMobileActive) showVpFsControls({ scheduleHide: false });
});
video.addEventListener("ended", () => {
    // Repeat One: restart current video (with fallback if native loop stalls on blob/WebAudio URLs)
    if ((vpLoopMode === "one" || video.loop) && video.src) {
        try {
            video.currentTime = 0;
            const p = video.play();
            if (p && typeof p.then === "function") {
                p.then(() => {
                    startAmbientLoop();
                    syncButtons();
                }).catch(() => syncButtons());
            }
            return;
        } catch (_) {}
    }
    // Auto-advance to the next video in playlist when available
    if (vpActiveIndex >= 0 && vpActiveIndex < vpPlaylist.length - 1) {
        void selectPlaylistIndex(vpActiveIndex + 1, { autoPlay: true });
        return;
    }
    // Repeat All: wrap back to the first video (or restart the single video)
    if (vpLoopMode === "all" && vpPlaylist.length > 0) {
        if (vpPlaylist.length === 1 && video.src) {
            try {
                video.currentTime = 0;
                const p = video.play();
                if (p && typeof p.then === "function") {
                    p.then(() => {
                        startAmbientLoop();
                        syncButtons();
                    }).catch(() => syncButtons());
                }
                return;
            } catch (_) {}
        }
        void selectPlaylistIndex(0, { autoPlay: true });
        return;
    }
    if (auxAudio) auxAudio.pause();
    stopAmbientLoop();
    syncButtons();
});

document.addEventListener("keydown", async (event) => {
    if (isTypingTarget(event.target)) return;

    const key = (event.key || "").toLowerCase();

    if (event.code === "Space" || key === "k") {
        const tag = event.target && event.target.tagName ? event.target.tagName.toLowerCase() : "";
        if (event.code === "Space" && (tag === "button" || tag === "a" || tag === "summary") && event.target !== playBtn) return;
        event.preventDefault();
        if (video.src) {
            await togglePlay();
        } else {
            setStatus("Load a local video first.", "error");
        }
        return;
    }

    if (!video.src) return;

    if (event.key === "Escape" && closeBtn) {
        if (document.querySelector(".nav-drawer.is-open") || document.querySelector(".pwt-kbd-modal-overlay.is-open")) return;
        event.preventDefault();
        closeBtn.click();
        return;
    }

    if (event.shiftKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
        event.preventDefault();
        changeVolume(event.key === "ArrowUp" ? 0.05 : -0.05);
        return;
    }

    if (event.ctrlKey && event.key === "ArrowUp") {
        event.preventDefault();
        changeSpeedStep(1);
        return;
    }
    if (event.ctrlKey && event.key === "ArrowDown") {
        event.preventDefault();
        changeSpeedStep(-1);
        return;
    }

    if (key === "+" || key === "=") {
        event.preventDefault();
        changeSpeedStep(1);
        return;
    }
    if (key === "-" || key === "_") {
        event.preventDefault();
        changeSpeedStep(-1);
        return;
    }

    if (key === "f") {
        event.preventDefault();
        await toggleFullscreen();
        return;
    }
    if (key === "p") {
        event.preventDefault();
        await togglePiP();
        return;
    }
    if (key === "l" || key === "r") {
        event.preventDefault();
        toggleLoop();
        return;
    }
    if (key === "j") {
        event.preventDefault();
        stepSeek(-5);
        return;
    }
    if (key === "m") {
        event.preventDefault();
        toggleMute();
        return;
    }
    if (event.key === "ArrowRight") {
        event.preventDefault();
        stepSeek(5);
        return;
    }
    if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepSeek(-5);
        return;
    }
    if (event.key === "ArrowUp") {
        event.preventDefault();
        changeVolume(0.05);
        return;
    }
    if (event.key === "ArrowDown") {
        event.preventDefault();
        changeVolume(-0.05);
        return;
    }
    if (key === "a") {
        event.preventDefault();
        toggleAmbientMode();
        return;
    }
    if (key === "c") {
        event.preventDefault();
        toggleCaptionTrack();
    }
}, true);

window.addEventListener("pagehide", () => saveCurrentPlaybackTime(true));
window.addEventListener("beforeunload", () => {
    saveCurrentPlaybackTime(true);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
});

setStatus("");
setRangeProgress(seek);
applyStoredVpSettings();
syncCustomSelectVisual(speed);
refreshCaptionSelector();
if (bass) setRangeProgress(bass);

// ==================== Settings Gear Popover ====================
function positionVpSettingsPopover() {
    if (!settingsBtn || !settingsPopover || settingsPopover.hidden) return;
    const rect = settingsBtn.getBoundingClientRect();
    const controlsEl = document.querySelector(".player-controls");
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const popW = Math.min(200, vw - 16);
    settingsPopover.style.width = `${popW}px`;
    const popH = settingsPopover.offsetHeight || 220;
    let left = (vpFsMobileActive || !controlsEl) ? rect.right - popW : controlsEl.getBoundingClientRect().right - popW;
    if (left < 8) left = 8;
    if (left + popW > vw - 8) left = Math.max(8, vw - popW - 8);
    settingsPopover.style.left = `${Math.round(left)}px`;
    if (vpFsMobileActive) {
        // In mobile/tablet fullscreen, Settings gear is upper-right — open cleanly below it
        settingsPopover.style.top = `${Math.round(rect.bottom + 8)}px`;
        settingsPopover.style.bottom = "auto";
        return;
    }
    const seekTop = seek ? seek.getBoundingClientRect().top : 0;
    const anchorTop = seekTop > 0 ? Math.min(rect.top, seekTop) : rect.top;
    const spaceAbove = anchorTop - 8;
    if (spaceAbove >= popH || spaceAbove >= vh - rect.bottom - 8) {
        settingsPopover.style.bottom = `${Math.round(vh - anchorTop + 6)}px`;
        settingsPopover.style.top = "auto";
    } else {
        settingsPopover.style.top = `${Math.round(rect.bottom + 6)}px`;
        settingsPopover.style.bottom = "auto";
    }
}

function closeVpSettingsPopover() {
    if (!settingsPopover || !settingsBtn) return;
    settingsPopover.hidden = true;
    settingsBtn.classList.remove("is-open");
    settingsBtn.setAttribute("aria-expanded", "false");
    if (vpFsMobileActive) showVpFsControls({ scheduleHide: true });
}

function toggleVpSettingsPopover() {
    if (!settingsPopover || !settingsBtn) return;
    if (settingsPopover.hidden) {
        settingsPopover.hidden = false;
        settingsBtn.classList.add("is-open");
        settingsBtn.setAttribute("aria-expanded", "true");
        positionVpSettingsPopover();
        if (vpFsMobileActive) showVpFsControls({ scheduleHide: false });
    } else {
        closeVpSettingsPopover();
    }
}

if (settingsBtn && settingsPopover) {
    settingsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleVpSettingsPopover();
    });
    settingsPopover.addEventListener("click", (e) => {
        e.stopPropagation();
    });
    document.addEventListener("click", (e) => {
        if (settingsPopover.hidden) return;
        const target = e.target;
        if (target && (settingsPopover.contains(target) || settingsBtn.contains(target) || (target.closest && target.closest(".pwt-select-menu")))) {
            return;
        }
        closeVpSettingsPopover();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !settingsPopover.hidden && !document.querySelector(".pwt-select-menu.is-open")) {
            closeVpSettingsPopover();
        }
    });
    window.addEventListener("resize", positionVpSettingsPopover);
    window.addEventListener("scroll", positionVpSettingsPopover, true);
}

// ==================== Video Player Keyboard Shortcuts & Hover Tooltips ====================
window.__pwtExtraShortcuts = [
    {
        title: "Video Player",
        items: [
            ["Play / Pause", "Space / K"],
            ["Seek backward / forward 5s", "← / →"],
            ["Rewind 5s", "J"],
            ["Mute / Unmute", "M"],
            ["Volume up / down", "↑ / ↓"],
            ["Loop Off / One / All", "R / L"],
            ["Captions On / Off", "C"],
            ["Ambient Mode On / Off", "A"],
            ["Picture-in-Picture", "P"],
            ["Fullscreen", "F"],
            ["Playback speed", "+ / -"],
            ["Close video", "Esc"]
        ]
    }
];

function bindVpShortcutTooltips() {
    if (typeof window.pwtSetShortcutTip !== "function") return;
    window.pwtSetShortcutTip(playBtn, video.paused ? "Play" : "Pause", "Space");
    window.pwtSetShortcutTip(muteBtn, userMuted ? "Unmute" : "Mute", "M");
    const loopLabel = vpLoopMode === "one" ? "Loop One" : vpLoopMode === "all" ? "Loop All" : "Loop Off";
    window.pwtSetShortcutTip(loopBtn, loopLabel, "R");
    window.pwtSetShortcutTip(captionToggleBtn, "Captions", "C");
    window.pwtSetShortcutTip(ambientBtn, "Ambient Mode", "A");
    window.pwtSetShortcutTip(pipBtn, "Picture-in-Picture", "P");
    window.pwtSetShortcutTip(fsBtn, "Fullscreen", "F");
    window.pwtSetShortcutTip(seek, "Seek", "← / →");
    window.pwtSetShortcutTip(volume, "Volume", "↑ / ↓");
    window.pwtSetShortcutTip(closeBtn, "Close", "Esc");
}
bindVpShortcutTooltips();
setTimeout(bindVpShortcutTooltips, 180);

// Restore saved playlist (or legacy single video) & caption from IndexedDB on reload / reopen tab
void (async () => {
    const savedSettings = readVpSettings();
    vpQueueCollapsed = savedSettings.queueCollapsed === true;
    const savedPlaylist = await idbGetPlaylist();
    if (vpRestoreCancelled) return;

    if (savedPlaylist.length > 0) {
        vpPlaylist = savedPlaylist.map((rec) => {
            const restoredFile = rec.blob instanceof File
                ? rec.blob
                : new File([rec.blob], rec.name || "video.mp4", {
                    type: rec.type || "video/mp4",
                    lastModified: rec.lastModified || Date.now()
                });
            return {
                id: rec.id || makePlaylistId(),
                file: restoredFile,
                name: rec.name || "video.mp4",
                displayTitle: rec.displayTitle || "",
                type: rec.type || "video/mp4",
                size: rec.size || restoredFile.size || 0,
                lastModified: rec.lastModified || Date.now(),
                duration: Number.isFinite(rec.duration) && rec.duration > 0 ? rec.duration : null,
                thumb: rec.thumb || ""
            };
        });
        const targetIdx = savedSettings.activePlaylistId
            ? Math.max(0, vpPlaylist.findIndex((it) => it.id === savedSettings.activePlaylistId))
            : 0;
        await selectPlaylistIndex(targetIdx, {
            isRestore: true,
            resumeTime: Number(savedSettings.currentTime) || 0,
            autoPlay: false
        });
        // Backfill thumbnails, durations, or embedded titles for any item missing them
        vpPlaylist.forEach((it) => {
            const rawClean = window.pwtCleanFileName
                ? window.pwtCleanFileName(it.name || "")
                : String(it.name || "").replace(/\.[a-z0-9]{2,5}$/i, "").trim();
            if (!it.thumb || !it.duration || (!it.displayTitle && isOpaqueVideoName(rawClean))) {
                void probePlaylistItemThumb(it);
            }
        });
    } else {
        // Legacy single-video migration
        const savedVideo = await idbGet("video");
        if (vpRestoreCancelled || !savedVideo || !savedVideo.blob) return;
        const restoredFile = savedVideo.blob instanceof File
            ? savedVideo.blob
            : new File([savedVideo.blob], savedVideo.name || "video.mp4", {
                type: savedVideo.type || "video/mp4",
                lastModified: savedVideo.lastModified || Date.now()
            });
        const migratedItem = {
            id: makePlaylistId(),
            file: restoredFile,
            name: savedVideo.name || "video.mp4",
            displayTitle: savedVideo.displayTitle || "",
            type: savedVideo.type || "video/mp4",
            size: savedVideo.size || restoredFile.size || 0,
            lastModified: savedVideo.lastModified || Date.now(),
            duration: null,
            thumb: ""
        };
        vpPlaylist = [migratedItem];
        await selectPlaylistIndex(0, {
            isRestore: true,
            resumeTime: Number(savedSettings.currentTime) || 0,
            autoPlay: false
        });
        void idbSavePlaylist();
        void probePlaylistItemThumb(migratedItem);
    }

    const activeItem = vpPlaylist[vpActiveIndex];
    const savedCap = await idbGet("caption");
    if (vpRestoreCancelled || !activeItem) return;
    if (!savedCap || !savedCap.vttText) {
        void extractEmbeddedSubtitlesIfPresent(activeItem.file, vpSubExtractToken);
        return;
    }
    try {
        attachVttCaptionTrack(savedCap.vttText, {
            name: savedCap.name || `Caption ${captionCounter + 1}`,
            lang: savedCap.lang || "",
            enable: vpCaptionEnabledPref !== false,
            persist: false
        });
    } catch (_) {}
    void probeAndLoadEmbeddedTracks(activeItem.file, vpSubExtractToken, { autoExtractSub: false });
})();

function runFirstInteractionScan() {
    if (firstInteractionScanDone) return;
    firstInteractionScanDone = true;
    document.removeEventListener("pointerdown", runFirstInteractionScan, true);
    document.removeEventListener("keydown", runFirstInteractionScan, true);
    document.removeEventListener("touchstart", runFirstInteractionScan, true);
    void scanOutputs({ silent: true });
}

document.addEventListener("pointerdown", runFirstInteractionScan, true);
document.addEventListener("keydown", runFirstInteractionScan, true);
document.addEventListener("touchstart", runFirstInteractionScan, true);

// ==================== YouTube-style Title & Controls Auto-Hide ====================
(() => {
    const frameEl = document.querySelector(".vp-player-frame");
    const headerEl = document.querySelector(".vp-player-header");
    const controlsEl = document.querySelector(".player-controls");
    if (!frameEl || !playerShell) return;

    const WEB_HIDE_MS = 2500;
    let webHideTimer = 0;

    const isOverlayAutoHide = () => window.innerWidth >= 521 && !vpFsMobileActive;
    const isMenuOpen = () => (
        (settingsPopover && !settingsPopover.hidden) ||
        Boolean(document.querySelector(".pwt-select-menu.is-open"))
    );

    function clearWebHideTimer() {
        if (webHideTimer) {
            clearTimeout(webHideTimer);
            webHideTimer = 0;
        }
    }

    function showWebControls(delayMs = WEB_HIDE_MS) {
        playerShell.classList.remove("vp-web-controls-hidden");
        clearWebHideTimer();
        if (!isOverlayAutoHide() || !video || !video.src || video.paused || video.ended) return;
        if (isMenuOpen()) return;
        webHideTimer = setTimeout(() => {
            if (!isOverlayAutoHide() || !video || !video.src || video.paused || video.ended) return;
            if (isMenuOpen()) return;
            playerShell.classList.add("vp-web-controls-hidden");
        }, delayMs);
    }

    // Any mouse/touch movement or interaction wakes overlays and resets the idle timer,
    // even if the cursor stays still on Play or the title bar (just like YouTube).
    frameEl.addEventListener("pointerenter", () => showWebControls());
    frameEl.addEventListener("pointermove", () => showWebControls());
    frameEl.addEventListener("pointerdown", () => showWebControls());
    frameEl.addEventListener("touchstart", () => showWebControls(), { passive: true });
    frameEl.addEventListener("pointerleave", () => {
        if (!isOverlayAutoHide() || !video || !video.src || video.paused || video.ended) return;
        if (isMenuOpen()) return;
        clearWebHideTimer();
        webHideTimer = setTimeout(() => {
            if (!isOverlayAutoHide() || !video || !video.src || video.paused || video.ended) return;
            if (isMenuOpen()) return;
            playerShell.classList.add("vp-web-controls-hidden");
        }, 350);
    });

    [headerEl, controlsEl].forEach((el) => {
        if (!el) return;
        el.addEventListener("pointermove", () => showWebControls());
        el.addEventListener("pointerdown", () => showWebControls());
        el.addEventListener("input", () => showWebControls(), true);
        el.addEventListener("click", () => showWebControls());
    });

    if (video) {
        video.addEventListener("play", () => showWebControls());
        video.addEventListener("pause", () => {
            clearWebHideTimer();
            playerShell.classList.remove("vp-web-controls-hidden");
        });
        video.addEventListener("ended", () => {
            clearWebHideTimer();
            playerShell.classList.remove("vp-web-controls-hidden");
        });
    }

    document.addEventListener("keydown", () => {
        if (isOverlayAutoHide() && video && video.src) showWebControls();
    });
    window.addEventListener("resize", () => {
        if (!isOverlayAutoHide()) {
            clearWebHideTimer();
            playerShell.classList.remove("vp-web-controls-hidden");
        }
    });
})();
