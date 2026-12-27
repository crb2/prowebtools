const convertForm = document.getElementById("convertForm");
const videoFileInput = document.getElementById("videoFile");
const dropZone = document.getElementById("dropZone");
const videoUrlInput = document.getElementById("videoUrl");
const audioFormatSelect = document.getElementById("audioFormat");
const startTimeInput = document.getElementById("startTime");
const endTimeInput = document.getElementById("endTime");
const startTimeLabel = document.getElementById("startTimeLabel");
const endTimeLabel = document.getElementById("endTimeLabel");
const fileStatsInput = document.getElementById("fileStats");
const fileDetailsMeta = document.getElementById("fileDetailsMeta");
const fileNameHint = document.getElementById("fileNameHint");
const audioFormatTrigger = document.getElementById("audioFormatTrigger");
const audioFormatMenu = document.getElementById("audioFormatMenu");
const audioFormatOptions = Array.from(document.querySelectorAll(".custom-format-option"));
const audioFormatBackdrop = document.getElementById("audioFormatBackdrop");
const outputBaseNameInput = document.getElementById("outputBaseName");
const outputExtSpan = document.getElementById("outputExt");
const convertInfo = document.getElementById("convertInfo");
const convertStatus = document.getElementById("convertStatus");
const convertBtn = document.getElementById("convertBtn");
const downloadBtn = document.getElementById("downloadBtn");
const downloadBassBtn = document.getElementById("downloadBassBtn");
const previewWrap = document.getElementById("previewWrap");
const audioPreview = document.getElementById("audioPreview");
const previewPlayBtn = document.getElementById("previewPlayBtn");
const previewSeek = document.getElementById("previewSeek");
const previewTime = document.getElementById("previewTime");
const previewVolumeBtn = document.getElementById("previewVolumeBtn");
const previewVolumeWrap = document.getElementById("previewVolumeWrap");
const previewVolumePanel = document.getElementById("previewVolumePanel");
const previewVolume = document.getElementById("previewVolume");
const previewBass = document.getElementById("previewBass");
const previewMeta = document.getElementById("previewMeta");
const backendStatusNote = document.getElementById("backendStatusNote");
const BACKEND_FETCH_ENDPOINTS = ["/api/fetch-video", "http://127.0.0.1:3000/api/fetch-video", "http://localhost:3000/api/fetch-video"];
const BACKEND_HEALTH_ENDPOINTS = ["/api/health", "http://127.0.0.1:3000/api/health", "http://localhost:3000/api/health"];

let outputBlob = null;
let outputFileName = "";
let outputCacheKey = "";
let isConverting = false;
let convertCancelled = false;
let convertRowEl = null;
let convertCancelBtn = null;
let isProbingCodec = false;
let ffmpeg = null;
let ffmpegLoaded = false;
let selectedFile = null;
let selectedDurationSeconds = 0;
let previewObjectUrl = "";
let currentOutputExt = ".mp3";
let currentResultMeta = null;
let clipboardAutoFilled = false;
let youtubeBackendOnline = false;
let selectedDisplayName = "";
let selectedOriginalMeta = null;
let timeUsesHours = false;
let previewAudioContext = null;
let previewSourceNode = null;
let previewBassFilter = null;
let previewCompressor = null;
let previewOutputGain = null;

const MAX_UPLOAD_BYTES = 2 * 1024 ** 3;

const formatConfig = {
    mp3: {
        ext: "mp3",
        mime: "audio/mpeg",
        copyCodecs: ["mp3"],
        argSets: [
            ["-vn", "-sn", "-dn", "-map", "0:a:0", "-c:a", "libmp3lame", "-q:a", "2"],
            ["-vn", "-sn", "-dn", "-map", "0:a:0", "-c:a", "mp3", "-q:a", "2"]
        ]
    },
    wav: {
        ext: "wav",
        mime: "audio/wav",
        copyCodecs: ["pcm_s16le", "pcm_s24le", "pcm_s32le", "pcm_f32le", "pcm_u8"],
        argSets: [
            ["-vn", "-sn", "-dn", "-map", "0:a:0", "-c:a", "pcm_s16le"]
        ]
    },
    aac: {
        ext: "m4a",
        mime: "audio/mp4",
        copyCodecs: ["aac", "alac"],
        argSets: [
            ["-vn", "-sn", "-dn", "-map", "0:a:0", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"]
        ]
    },
    flac: {
        ext: "flac",
        mime: "audio/flac",
        copyCodecs: ["flac"],
        argSets: [
            ["-vn", "-sn", "-dn", "-map", "0:a:0", "-c:a", "flac", "-sample_fmt", "s16", "-compression_level", "5"]
        ]
    },
    ogg: {
        ext: "ogg",
        mime: "audio/ogg",
        copyCodecs: ["vorbis", "opus"],
        argSets: [
            ["-vn", "-sn", "-dn", "-map", "0:a:0", "-c:a", "libvorbis", "-q:a", "5"],
            ["-vn", "-sn", "-dn", "-map", "0:a:0", "-c:a", "libopus", "-b:a", "128k"]
        ]
    }
};

const PWT_CANCEL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

function ensureConvertProcessingRow() {
    if (!convertStatus) return { row: null, cancelBtn: null };
    if (convertRowEl && convertCancelBtn) return { row: convertRowEl, cancelBtn: convertCancelBtn };
    let row = convertStatus.closest(".pwt-processing-row");
    if (!row) {
        row = document.createElement("div");
        row.className = "pwt-processing-row";
        if (convertStatus.parentNode) {
            convertStatus.parentNode.insertBefore(row, convertStatus);
            row.appendChild(convertStatus);
        }
    }
    let cancelBtn = row.querySelector(".pwt-cancel-btn");
    if (!cancelBtn) {
        cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "pwt-cancel-btn hidden";
        cancelBtn.title = "Cancel processing";
        cancelBtn.setAttribute("aria-label", "Cancel processing");
        cancelBtn.innerHTML = PWT_CANCEL_SVG;
        cancelBtn.addEventListener("click", cancelActiveConversion);
        row.appendChild(cancelBtn);
    }
    convertRowEl = row;
    convertCancelBtn = cancelBtn;
    return { row, cancelBtn };
}

function setConvertProcessingUi(active) {
    const { row, cancelBtn } = ensureConvertProcessingRow();
    const on = Boolean(active);
    if (row) row.classList.toggle("is-processing", on);
    if (cancelBtn) cancelBtn.classList.toggle("hidden", !on);
}

function cancelActiveConversion() {
    if (!isConverting) return;
    convertCancelled = true;
    isConverting = false;
    if (ffmpeg && typeof ffmpeg.terminate === "function") {
        try { ffmpeg.terminate(); } catch {}
    }
    ffmpeg = null;
    ffmpegLoaded = false;
    setConvertProcessingUi(false);
    if (convertBtn) convertBtn.disabled = false;
    if (downloadBtn) downloadBtn.disabled = false;
    setStatus("");
}

function setStatus(message, isError = false) {
    convertStatus.textContent = message;
    convertStatus.classList.remove("is-converting", "is-loading");
    if (isError === true) {
        convertStatus.style.color = "#ef4444";
        return;
    }
    if (isError === "success") {
        convertStatus.style.color = "#22c55e";
        return;
    }
    convertStatus.style.color = "#fbfbfb";
}

function bytesToReadable(bytes) {
    if (bytes >= 1024 ** 3) {
        return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
    }
    if (bytes >= 1024 ** 2) {
        return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
    }
    return `${(bytes / 1024).toFixed(2)} KB`;
}

function bytesToReadableCompact(bytes) {
    if (bytes >= 1024 ** 3) {
        return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
    }
    if (bytes >= 1024 ** 2) {
        return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
    }
    return `${(bytes / 1024).toFixed(1)} KB`;
}

function buildOutputSummary(bytes, bitrateKbps, formatKey) {
    const sizeText = bytesToReadableCompact(bytes);
    if (!(bitrateKbps > 0)) return sizeText;
    const base = `${sizeText} - ${bitrateKbps} kb/s`;
    if (formatKey === "wav") {
        return `${base} (WAV uncompressed, quality not upscaled)`;
    }
    return base;
}

function getBaseName(filename) {
    const lastDot = filename.lastIndexOf(".");
    if (lastDot <= 0) {
        return filename;
    }
    return filename.slice(0, lastDot);
}

function getDownloadBaseName(filename) {
    const raw = getBaseName(filename);
    const cleaned = raw
        .replace(/[\\/:*?"<>|]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/[. ]+$/g, "");
    return cleaned || "audio_output";
}

function sanitizeBaseName(value) {
    const cleaned = (value || "")
        .replace(/[\\/:*?"<>|]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/[. ]+$/g, "");
    return cleaned || "audio_output";
}

function basenameFromPathLike(pathLike) {
    const raw = String(pathLike || "").trim();
    if (!raw) return "";
    const normalized = raw.replace(/\\/g, "/");
    const leaf = normalized.split("/").pop() || "";
    return leaf.trim();
}

function looksLikeGenericNumericName(name) {
    const base = getBaseName(name || "");
    return /^\d{7,}$/.test(base);
}

function resolveLocalDisplayName(file) {
    const candidates = [];
    if (file && file.name) {
        candidates.push(file.name);
    }
    if (file && file.webkitRelativePath) {
        candidates.push(basenameFromPathLike(file.webkitRelativePath));
    }
    if (videoFileInput && videoFileInput.value) {
        const fromInput = basenameFromPathLike(videoFileInput.value);
        if (fromInput && !/^fakepath$/i.test(fromInput)) {
            candidates.push(fromInput);
        }
    }

    const cleaned = candidates
        .map((item) => basenameFromPathLike(item))
        .filter(Boolean);
    if (!cleaned.length) return file && file.name ? file.name : "video_file";

    const better = cleaned.find((name) => !looksLikeGenericNumericName(name));
    return better || cleaned[0];
}

function updateFileNameHint(name, isLinkedSource) {
    if (!fileNameHint) return;
    if (isLinkedSource) {
        fileNameHint.textContent = "";
        fileNameHint.classList.add("hidden");
        fileNameHint.classList.remove("is-error");
        return;
    }
    if (looksLikeGenericNumericName(name)) {
        fileNameHint.textContent = "Gallery provided a temporary filename. For exact original name, use File Manager/Files app or Rename Video.";
        fileNameHint.classList.remove("hidden");
        fileNameHint.classList.add("is-error");
        return;
    }
    fileNameHint.textContent = "";
    fileNameHint.classList.add("hidden");
    fileNameHint.classList.remove("is-error");
}

function getOutputExtByFormat(format) {
    const config = formatConfig[format] || formatConfig.mp3;
    return config.ext;
}

function updateOutputExtUi() {
    if (outputExtSpan) {
        outputExtSpan.textContent = currentOutputExt;
    }
}

function getComposedOutputName() {
    const file = getActiveFile();
    const rawBase = outputBaseNameInput
        ? outputBaseNameInput.value
        : (file ? getDownloadBaseName(selectedDisplayName || file.name) : "");
    const base = sanitizeBaseName(rawBase);
    return `${base}${currentOutputExt}`;
}

function isYoutubeUrl(url) {
    const host = (url.hostname || "").toLowerCase();
    return host === "youtu.be" || host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com");
}

function isLikelyVideoLink(urlText) {
    try {
        const parsed = new URL(urlText);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
        if (isYoutubeUrl(parsed)) return true;
        return /\.(mp4|m4v|mov|webm|mkv|avi|mpeg|mpg|3gp|ts|m2ts)(\?.*)?$/i.test(parsed.pathname);
    } catch {
        return false;
    }
}

async function tryAutofillVideoUrlFromClipboard() {
    if (!videoUrlInput || !navigator.clipboard || !window.isSecureContext) return;
    if ((videoUrlInput.value || "").trim()) return;
    try {
        const clip = (await navigator.clipboard.readText() || "").trim();
        if (!clip || !isLikelyVideoLink(clip)) return;
        videoUrlInput.value = clip;
        clipboardAutoFilled = true;
        setStatus("Video link auto-filled from clipboard.");
    } catch {
        // Clipboard access may be blocked by browser permission; ignore silently.
    }
}

async function fetchVideoViaBackend(urlText) {
    let lastError = null;
    for (const endpoint of BACKEND_FETCH_ENDPOINTS) {
        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ url: urlText })
            });

            if (!response.ok) {
                const payload = await response.json().catch(() => null);
                const reason = payload && payload.error ? payload.error : `Backend failed (${response.status})`;
                throw new Error(reason);
            }

            const blob = await response.blob();
            if (!blob || blob.size <= 0) {
                throw new Error("Backend returned an empty file.");
            }
            if (blob.size > MAX_UPLOAD_BYTES) {
                throw new Error("Downloaded file exceeds 2 GB limit.");
            }
            const headerRawName = response.headers.get("X-File-Name") || "";
            const titleRaw = response.headers.get("X-Video-Title") || "";
            const durationRaw = response.headers.get("X-Original-Duration") || "";
            const filesizeRaw = response.headers.get("X-Original-Filesize") || "";
            let headerName = headerRawName;
            if (headerRawName) {
                try {
                    headerName = decodeURIComponent(headerRawName);
                } catch {
                    headerName = headerRawName;
                }
            }
            let videoTitle = titleRaw;
            if (titleRaw) {
                try {
                    videoTitle = decodeURIComponent(titleRaw);
                } catch {
                    videoTitle = titleRaw;
                }
            }
            videoTitle = cleanDisplayName(videoTitle);
            const fallbackName = getFileNameFromUrl(urlText, blob.type || "video/mp4");
            const headerExt = getExtFromName(headerName);
            const fallbackExt = headerExt || getExtFromName(fallbackName) || getExtFromMime(blob.type || "video/mp4");
            const preferredName = videoTitle ? `${videoTitle}.${fallbackExt}` : (headerName || fallbackName);
            const fileName = sanitizeFileName(preferredName, fallbackExt);
            selectedDisplayName = cleanDisplayName(videoTitle ? `${videoTitle}.${fallbackExt}` : fileName);
            const originalDurationSec = Number(durationRaw || 0);
            const originalFilesize = Number(filesizeRaw || 0);
            selectedOriginalMeta = {
                durationSec: Number.isFinite(originalDurationSec) && originalDurationSec > 0 ? originalDurationSec : 0,
                filesize: Number.isFinite(originalFilesize) && originalFilesize > 0
                    ? originalFilesize
                    : (blob.size > 0 ? blob.size : 0)
            };
            return new File([blob], fileName, { type: blob.type || "video/mp4" });
        } catch (error) {
            lastError = error;
        }
    }

    throw lastError || new Error("Link service is not reachable.");
}

function setBackendStatusUi(online) {
    youtubeBackendOnline = false;
    if (!backendStatusNote) return;
    backendStatusNote.textContent = "";
    backendStatusNote.classList.add("hidden");
    backendStatusNote.classList.remove("is-error");
    void online;
}

async function refreshBackendHealth() {
    let online = false;
    for (const endpoint of BACKEND_HEALTH_ENDPOINTS) {
        try {
            const res = await fetch(endpoint, { method: "GET", cache: "no-store" });
            if (res.ok) {
                online = true;
                break;
            }
        } catch {}
    }
    setBackendStatusUi(online);
}

function getExtFromMime(mimeType) {
    const map = {
        "video/mp4": "mp4",
        "video/webm": "webm",
        "video/quicktime": "mov",
        "video/x-matroska": "mkv",
        "video/x-msvideo": "avi",
        "video/mpeg": "mpeg"
    };
    return map[mimeType] || "mp4";
}

function getFileNameFromUrl(urlText, mimeType) {
    try {
        const url = new URL(urlText);
        const namePart = decodeURIComponent(url.pathname.split("/").pop() || "").trim();
        const base = sanitizeBaseName(getBaseName(namePart || "linked_video"));
        const hasExt = /\.[a-zA-Z0-9]{2,5}$/.test(namePart);
        if (hasExt) return `${base}${namePart.slice(namePart.lastIndexOf("."))}`;
        return `${base}.${getExtFromMime(mimeType)}`;
    } catch {
        return `linked_video.${getExtFromMime(mimeType)}`;
    }
}

function getExtFromName(fileName) {
    const name = (fileName || "").trim();
    const idx = name.lastIndexOf(".");
    if (idx <= 0 || idx === name.length - 1) return "";
    return name.slice(idx + 1).toLowerCase();
}

function sanitizeFileName(value, fallbackExt = "mp4") {
    const raw = String(value || "").trim();
    const cleaned = raw
        .replace(/[\\/:*?"<>|]/g, "")
        .replace(/[\r\n\t]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/[. ]+$/g, "");
    if (!cleaned) return `video_file.${fallbackExt}`;
    const hasExt = /\.[a-zA-Z0-9]{2,5}$/.test(cleaned);
    if (hasExt) return cleaned;
    return `${cleaned}.${fallbackExt}`;
}

function cleanDisplayName(value) {
    return String(value || "")
        .replace(/\uFFFD/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function syncCustomFormatUi() {
    if (!audioFormatSelect || !audioFormatTrigger || !audioFormatOptions.length) return;
    const current = audioFormatSelect.value || "mp3";
    let matched = null;
    for (const option of audioFormatOptions) {
        const isActive = option.dataset.value === current;
        option.classList.toggle("is-active", isActive);
        option.setAttribute("aria-selected", isActive ? "true" : "false");
        if (isActive) matched = option;
    }
    if (matched) {
        audioFormatTrigger.textContent = matched.textContent || "Select format";
    }
}

function closeCustomFormatMenu() {
    if (!audioFormatMenu || !audioFormatTrigger) return;
    audioFormatMenu.classList.add("hidden");
    audioFormatMenu.classList.remove("is-modal");
    if (audioFormatBackdrop) {
        audioFormatBackdrop.classList.add("hidden");
    }
    audioFormatTrigger.setAttribute("aria-expanded", "false");
}

function openCustomFormatMenu() {
    if (!audioFormatMenu || !audioFormatTrigger) return;
    audioFormatMenu.classList.remove("hidden");
    audioFormatMenu.classList.remove("is-modal");
    if (audioFormatBackdrop) {
        audioFormatBackdrop.classList.add("hidden");
    }
    audioFormatTrigger.setAttribute("aria-expanded", "true");
}

function updateReadyOutputLabel() {
    const file = getActiveFile();
    if (!file) {
        return;
    }
    const outputName = getComposedOutputName();
    if (outputBlob) {
        outputFileName = outputName;
    }
    if (convertInfo) {
        if (currentResultMeta) {
            convertInfo.textContent = `${currentResultMeta.prefix}${currentResultMeta.detail}`;
        } else if (outputBlob) {
            convertInfo.textContent = "Ready to download audio.";
        } else {
            convertInfo.textContent = "Ready to convert.";
        }
    }
}

function clearOutput() {
    outputBlob = null;
    outputFileName = "";
    outputCacheKey = "";
    currentResultMeta = null;
    if (downloadBtn && !isConverting) {
        downloadBtn.disabled = false;
    }
    if (downloadBassBtn) {
        downloadBassBtn.disabled = true;
    }
    if (audioPreview) {
        audioPreview.pause();
        audioPreview.removeAttribute("src");
        audioPreview.load();
    }
    if (previewPlayBtn) {
        previewPlayBtn.textContent = "Play";
    }
    if (previewSeek) {
        previewSeek.value = "0";
    }
    if (previewTime) {
        previewTime.textContent = "0:00 / 0:00";
    }
    if (previewVolumePanel) {
        previewVolumePanel.classList.add("hidden");
    }
    if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl = "";
    }
    if (previewWrap) {
        previewWrap.classList.add("hidden");
    }
    if (previewMeta) {
        previewMeta.textContent = "";
        previewMeta.classList.add("hidden");
    }
}

function autoResizeFileStats() {
    if (!fileStatsInput) return;
    fileStatsInput.style.height = "auto";
    fileStatsInput.style.height = `${Math.max(92, fileStatsInput.scrollHeight)}px`;
}

function getActiveFile() {
    return selectedFile || (videoFileInput.files && videoFileInput.files[0] ? videoFileInput.files[0] : null);
}

function safeErrorMessage(error) {
    if (!error) return "Unknown error";
    if (typeof error === "string") return error;
    if (error && typeof error.message === "string") return error.message;
    return "Unexpected encoder failure";
}

function formatPlayerTime(seconds) {
    const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
    const m = Math.floor(safe / 60);
    const s = Math.floor(safe % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
}

function formatMinutesSeconds(totalSeconds) {
    const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? totalSeconds : 0;
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const seconds = Math.floor(safe % 60);
    if (hours > 0) {
        return `${hours}h ${minutes}m ${seconds}s`;
    }
    return `${minutes}m ${seconds}s`;
}

function setTimeInputMode(durationSeconds) {
    const useHours = Number.isFinite(durationSeconds) && durationSeconds >= 3600;
    timeUsesHours = useHours;
    const labelText = useHours ? "HH:MM:SS" : "MM:SS";
    const placeholder = useHours ? "00:00:00" : "00:00";
    if (startTimeLabel) startTimeLabel.textContent = `Start Time (${labelText})`;
    if (endTimeLabel) endTimeLabel.textContent = `End Time (${labelText})`;
    if (startTimeInput) {
        startTimeInput.placeholder = placeholder;
        startTimeInput.value = normalizeTimeInput(startTimeInput.value, useHours);
    }
    if (endTimeInput) {
        endTimeInput.placeholder = placeholder;
        endTimeInput.value = normalizeTimeInput(endTimeInput.value, useHours);
    }
}

function bassPercentToGainDb(percent) {
    const p = Math.max(0, Math.min(100, Number(percent) || 0));
    return Math.pow(p / 100, 1.15) * 10;
}

function applyBassBoost() {
    if (!previewBassFilter || !previewBass) return;
    const gainDb = bassPercentToGainDb(previewBass.value);
    previewBassFilter.gain.value = gainDb;
    if (previewOutputGain) {
        previewOutputGain.gain.value = Math.max(0.78, 1 - gainDb / 30);
    }
}

function ensurePreviewAudioGraph() {
    if (!audioPreview) return false;
    if (previewAudioContext && previewSourceNode && previewBassFilter && previewCompressor && previewOutputGain) {
        applyBassBoost();
        return true;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    try {
        previewAudioContext = new Ctx();
        previewSourceNode = previewAudioContext.createMediaElementSource(audioPreview);
        previewBassFilter = previewAudioContext.createBiquadFilter();
        previewCompressor = previewAudioContext.createDynamicsCompressor();
        previewOutputGain = previewAudioContext.createGain();
        previewBassFilter.type = "lowshelf";
        previewBassFilter.frequency.value = 180;
        previewCompressor.threshold.value = -16;
        previewCompressor.knee.value = 18;
        previewCompressor.ratio.value = 3;
        previewCompressor.attack.value = 0.003;
        previewCompressor.release.value = 0.2;
        previewSourceNode.connect(previewBassFilter);
        previewBassFilter.connect(previewCompressor);
        previewCompressor.connect(previewOutputGain);
        previewOutputGain.connect(previewAudioContext.destination);
        applyBassBoost();
        return true;
    } catch {
        return false;
    }
}

function syncPreviewUi() {
    if (!audioPreview || !previewSeek || !previewTime) return;
    const duration = Number.isFinite(audioPreview.duration) ? audioPreview.duration : 0;
    const current = Number.isFinite(audioPreview.currentTime) ? audioPreview.currentTime : 0;
    previewSeek.max = duration > 0 ? String(duration) : "0";
    previewSeek.value = String(Math.min(current, duration || 0));
    previewTime.textContent = `${formatPlayerTime(current)} / ${formatPlayerTime(duration)}`;
}

function setPreviewFromBlob(blob) {
    if (!audioPreview || !previewWrap) return;
    if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl = "";
    }
    previewObjectUrl = URL.createObjectURL(blob);
    audioPreview.src = previewObjectUrl;
    audioPreview.volume = 0.5;
    if (previewVolume) {
        previewVolume.value = "0.5";
    }
    if (previewBass) {
        previewBass.value = "0";
    }
    applyBassBoost();
    audioPreview.currentTime = 0;
    syncPreviewUi();
    if (previewPlayBtn) {
        previewPlayBtn.textContent = "Play";
    }
    if (previewVolumePanel) {
        previewVolumePanel.classList.remove("hidden");
    }
    previewWrap.classList.remove("hidden");
}

function encodeWav(audioBuffer) {
    const channels = audioBuffer.numberOfChannels;
    const sampleRate = audioBuffer.sampleRate;
    const samples = audioBuffer.length;
    const bytesPerSample = 2;
    const blockAlign = channels * bytesPerSample;
    const dataSize = samples * blockAlign;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    function writeString(offset, text) {
        for (let i = 0; i < text.length; i += 1) {
            view.setUint8(offset + i, text.charCodeAt(i));
        }
    }

    writeString(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeString(36, "data");
    view.setUint32(40, dataSize, true);

    const channelData = [];
    for (let channel = 0; channel < channels; channel += 1) {
        channelData.push(audioBuffer.getChannelData(channel));
    }

    let offset = 44;
    for (let i = 0; i < samples; i += 1) {
        for (let channel = 0; channel < channels; channel += 1) {
            const value = Math.max(-1, Math.min(1, channelData[channel][i]));
            const int16 = value < 0 ? value * 0x8000 : value * 0x7fff;
            view.setInt16(offset, int16, true);
            offset += 2;
        }
    }

    return new Blob([buffer], { type: "audio/wav" });
}

async function convertToWavFallback(file) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const arrayBuffer = await file.arrayBuffer();
    const decoded = await audioContext.decodeAudioData(arrayBuffer.slice(0));
    const wavBlob = encodeWav(decoded);
    await audioContext.close();
    return wavBlob;
}

async function renderBassBoostedWav(sourceBlob, bassDb) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || typeof OfflineAudioContext === "undefined") {
        throw new Error("Bass boost export is not supported in this browser.");
    }
    const audioCtx = new Ctx();
    try {
        const sourceBuffer = await sourceBlob.arrayBuffer();
        const decoded = await audioCtx.decodeAudioData(sourceBuffer.slice(0));
        const channels = decoded.numberOfChannels;
        const sampleRate = decoded.sampleRate;
        const length = decoded.length;
        const offline = new OfflineAudioContext(channels, length, sampleRate);
        const source = offline.createBufferSource();
        source.buffer = decoded;
        const bass = offline.createBiquadFilter();
        const compressor = offline.createDynamicsCompressor();
        const outGain = offline.createGain();
        bass.type = "lowshelf";
        bass.frequency.value = 180;
        bass.gain.value = Math.max(0, Math.min(10, Number.isFinite(bassDb) ? bassDb : 0));
        compressor.threshold.value = -16;
        compressor.knee.value = 18;
        compressor.ratio.value = 3;
        compressor.attack.value = 0.003;
        compressor.release.value = 0.2;
        outGain.gain.value = Math.max(0.78, 1 - bass.gain.value / 30);
        source.connect(bass);
        bass.connect(compressor);
        compressor.connect(outGain);
        outGain.connect(offline.destination);
        source.start(0);
        const rendered = await offline.startRendering();
        return encodeWav(rendered);
    } finally {
        await audioCtx.close();
    }
}

async function getVideoDuration(file) {
    return new Promise((resolve) => {
        const tempUrl = URL.createObjectURL(file);
        const media = document.createElement("video");
        media.preload = "metadata";
        media.src = tempUrl;
        media.onloadedmetadata = () => {
            const duration = Number.isFinite(media.duration) ? media.duration : 0;
            URL.revokeObjectURL(tempUrl);
            resolve(duration);
        };
        media.onerror = () => {
            URL.revokeObjectURL(tempUrl);
            resolve(0);
        };
    });
}

async function showSelectedFile(file) {
    if (!file) {
        setTimeInputMode(0);
        if (fileStatsInput) {
            fileStatsInput.value = "";
            fileStatsInput.title = "";
        }
        autoResizeFileStats();
        if (fileDetailsMeta) {
            fileDetailsMeta.textContent = "Size: -- | Duration: --";
        }
        updateFileNameHint("", false);
        if (convertInfo) {
            convertInfo.textContent = "Choose a video and click convert.";
        }
        return;
    }

    const seconds = await getVideoDuration(file);
    selectedDurationSeconds = seconds || 0;
    const shownDuration = selectedOriginalMeta && selectedOriginalMeta.durationSec > 0 ? selectedOriginalMeta.durationSec : seconds;
    setTimeInputMode(shownDuration || 0);
    const usingLinkMeta = Boolean(selectedOriginalMeta);
    const shownSize = usingLinkMeta
        ? (selectedOriginalMeta && selectedOriginalMeta.filesize > 0 ? selectedOriginalMeta.filesize : 0)
        : (file && file.size > 0 ? file.size : 0);
    const minuteText = shownDuration ? formatMinutesSeconds(shownDuration) : "unknown duration";
    const isLinkedSource = Boolean(selectedOriginalMeta);
    const localName = resolveLocalDisplayName(file);
    const rawDisplayName = isLinkedSource ? cleanDisplayName(selectedDisplayName || file.name) : localName;
    const finalDisplayName = window.pwtCleanFileName ? window.pwtCleanFileName(rawDisplayName) : rawDisplayName;
    if (fileStatsInput) {
        fileStatsInput.value = finalDisplayName;
        fileStatsInput.title = fileStatsInput.value;
    }
    updateFileNameHint(finalDisplayName, isLinkedSource);
    autoResizeFileStats();
    if (fileDetailsMeta) {
        const sizeText = shownSize > 0 ? bytesToReadable(shownSize) : "unknown size";
        fileDetailsMeta.textContent = `Size: ${sizeText} | Duration: ${minuteText}`;
    }
    if (outputBaseNameInput) {
        outputBaseNameInput.value = getDownloadBaseName(selectedDisplayName || file.name);
    }
    currentOutputExt = `.${getOutputExtByFormat(audioFormatSelect.value)}`;
    updateOutputExtUi();
    updateReadyOutputLabel();
}

async function setSelectedFile(file, keepVideoUrl = false, options = {}) {
    if (file && file.type && !file.type.startsWith("video/") && !file.type.startsWith("audio/")) {
        selectedFile = null;
        selectedDurationSeconds = 0;
        setTimeInputMode(0);
        if (fileStatsInput) {
            fileStatsInput.value = "";
            fileStatsInput.title = "";
        }
        autoResizeFileStats();
        if (fileDetailsMeta) {
            fileDetailsMeta.textContent = "Size: -- | Duration: --";
        }
        updateFileNameHint("", false);
        if (convertInfo) {
            convertInfo.textContent = "Choose a video and click convert.";
        }
        setStatus("Only video or audio source files are supported for conversion.", true);
        return;
    }
    selectedFile = file;
    if (!keepVideoUrl) {
        selectedDisplayName = "";
        selectedOriginalMeta = null;
    }
    if (videoUrlInput && file && !keepVideoUrl) {
        videoUrlInput.value = "";
    }
    clearOutput();
    setStatus("");
    if (typeof window.__cvSetPlayerFile === "function") {
        window.__cvSetPlayerFile(file, options);
    }
    await showSelectedFile(file);
}

async function loadVideoFromUrl(urlText) {
    let parsed;
    try {
        parsed = new URL(urlText);
    } catch {
        throw new Error("Please enter a valid URL starting with http:// or https://");
    }

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new Error("Only http:// or https:// links are supported.");
    }

    if (isYoutubeUrl(parsed)) {
        throw new Error("Please upload a local video file from your device.");
    }

    setStatus("Fetching video from link...");
    const response = await fetch(parsed.toString());
    if (!response.ok) {
        throw new Error(`Link fetch failed (${response.status}).`);
    }

    const blob = await response.blob();
    if (blob.size <= 0) {
        throw new Error("Could not read video data from this link.");
    }
    if (blob.size > MAX_UPLOAD_BYTES) {
        throw new Error("File exceeds max upload size of 2 GB.");
    }

    const mime = blob.type || "";
    const looksLikeVideo = mime.startsWith("video/");
    const pathLooksVideo = /\.(mp4|m4v|mov|webm|mkv|avi|mpeg|mpg|3gp|ts|m2ts)(\?.*)?$/i.test(parsed.pathname);
    if (!looksLikeVideo && !pathLooksVideo) {
        throw new Error("This link does not look like a direct video file URL.");
    }

    const fileName = getFileNameFromUrl(parsed.toString(), mime || "video/mp4");
    const file = new File([blob], fileName, { type: mime || "video/mp4" });
    await setSelectedFile(file, true);
    setStatus("Video link loaded. You can now convert.", "success");
}

function hasFfmpegGlobals() {
    return Boolean(window.FFmpegWASM);
}

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[data-ffmpeg-src="${src}"]`);
        if (existing) {
            if (existing.getAttribute("data-loaded") === "true") {
                resolve();
                return;
            }
            existing.addEventListener("load", () => resolve(), { once: true });
            existing.addEventListener("error", () => reject(new Error(`Failed script: ${src}`)), { once: true });
            return;
        }

        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.setAttribute("data-ffmpeg-src", src);
        script.addEventListener("load", () => {
            script.setAttribute("data-loaded", "true");
            resolve();
        });
        script.addEventListener("error", () => reject(new Error(`Failed script: ${src}`)));
        document.head.appendChild(script);
    });
}

function getConvertLocalFfmpegDir() {
    try {
        const tag = document.querySelector('script[src$="convert.js"], script[src*="/convert.js"]');
        const src = tag?.getAttribute("src");
        if (src) return new URL("vendor/ffmpeg/", new URL("./", new URL(src, window.location.href))).href.replace(/\/$/, "");
    } catch (_) {}
    return new URL("vendor/ffmpeg/", window.location.href).href.replace(/\/$/, "");
}

async function ensureFfmpegScripts() {
    if (hasFfmpegGlobals()) {
        return;
    }

    const localFfmpegDir = getConvertLocalFfmpegDir();
    const sources = [
        {
            ffmpeg: `${localFfmpegDir}/ffmpeg.js`
        },
        {
            ffmpeg: "https://unpkg.com/@ffmpeg/ffmpeg@0.12.15/dist/umd/ffmpeg.js"
        },
        {
            ffmpeg: "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.15/dist/umd/ffmpeg.js"
        }
    ];

    let lastError = null;
    for (const source of sources) {
        try {
            await loadScript(source.ffmpeg);
            if (hasFfmpegGlobals()) {
                return;
            }
        } catch (error) {
            lastError = error;
        }
    }

    throw lastError || new Error("Unable to load ffmpeg runtime scripts");
}

async function fetchArrayBuffer(path) {
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`Failed to fetch ${path} (${response.status})`);
    }
    return response.arrayBuffer();
}

async function toBlobURLFromPath(path, mime) {
    const content = await fetchArrayBuffer(path);
    return URL.createObjectURL(new Blob([content], { type: mime }));
}

async function fileToUint8Array(file) {
    return new Uint8Array(await file.arrayBuffer());
}

function parseTimeToSeconds(raw, withHours = timeUsesHours) {
    const value = (raw || "").trim();
    if (!value) return null;
    if (withHours) {
        if (!/^\d{1,2}:\d{2}:\d{2}$/.test(value)) return NaN;
        const [hh, mm, ss] = value.split(":").map(Number);
        if (Number.isNaN(hh) || Number.isNaN(mm) || Number.isNaN(ss) || mm > 59 || ss > 59) return NaN;
        return hh * 3600 + mm * 60 + ss;
    }
    if (!/^\d{1,2}:\d{2}$/.test(value)) return NaN;
    const [mm, ss] = value.split(":").map(Number);
    if (Number.isNaN(mm) || Number.isNaN(ss) || ss > 59) return NaN;
    return mm * 60 + ss;
}

function normalizeTimeInput(raw, withHours = timeUsesHours) {
    const value = (raw || "").trim();
    if (!value) return withHours ? "00:00:00" : "00:00";
    if (withHours) {
        const parts = value.split(":");
        if (parts.length === 3) {
            const hhRaw = parts[0].replace(/\D/g, "");
            const mmRaw = parts[1].replace(/\D/g, "");
            const ssRaw = parts[2].replace(/\D/g, "");
            const hh = hhRaw ? Number(hhRaw) : 0;
            let mm = 0;
            let ss = 0;
            if (mmRaw.length === 1) mm = Number(mmRaw) * 10;
            else if (mmRaw.length >= 2) mm = Number(mmRaw.slice(0, 2));
            if (ssRaw.length === 1) ss = Number(ssRaw) * 10;
            else if (ssRaw.length >= 2) ss = Number(ssRaw.slice(0, 2));
            if (!Number.isFinite(hh) || !Number.isFinite(mm) || !Number.isFinite(ss) || hh < 0 || mm < 0 || ss < 0) return "00:00:00";
            return `${String(hh).padStart(2, "0")}:${String(Math.min(mm, 59)).padStart(2, "0")}:${String(Math.min(ss, 59)).padStart(2, "0")}`;
        }
        if (parts.length === 2) {
            const mmRaw = parts[0].replace(/\D/g, "");
            const ssRaw = parts[1].replace(/\D/g, "");
            const mm = mmRaw ? Number(mmRaw) : 0;
            let ss = 0;
            if (ssRaw.length === 1) ss = Number(ssRaw) * 10;
            else if (ssRaw.length >= 2) ss = Number(ssRaw.slice(0, 2));
            if (!Number.isFinite(mm) || !Number.isFinite(ss) || mm < 0 || ss < 0) return "00:00:00";
            return `00:${String(Math.min(mm, 59)).padStart(2, "0")}:${String(Math.min(ss, 59)).padStart(2, "0")}`;
        }
        const digits = value.replace(/\D/g, "");
        if (!digits) return "00:00:00";
        let hh = 0;
        let mm = 0;
        let ss = 0;
        if (digits.length <= 2) {
            hh = Number(digits);
        } else if (digits.length <= 4) {
            mm = Number(digits.slice(0, -2));
            ss = Number(digits.slice(-2));
        } else if (digits.length === 5) {
            hh = Number(digits.slice(0, 1));
            mm = Number(digits.slice(1, 3));
            ss = Number(digits.slice(3, 5));
        } else {
            hh = Number(digits.slice(0, digits.length - 4));
            mm = Number(digits.slice(digits.length - 4, digits.length - 2));
            ss = Number(digits.slice(digits.length - 2));
        }
        if (!Number.isFinite(hh) || !Number.isFinite(mm) || !Number.isFinite(ss) || hh < 0 || mm < 0 || ss < 0) return "00:00:00";
        return `${String(hh).padStart(2, "0")}:${String(Math.min(mm, 59)).padStart(2, "0")}:${String(Math.min(ss, 59)).padStart(2, "0")}`;
    }
    const parts = value.split(":");
    if (parts.length === 2) {
        const left = parts[0].replace(/\D/g, "");
        const right = parts[1].replace(/\D/g, "");
        const mm = left ? Number(left) : 0;
        let ss = 0;
        if (right.length === 1) {
            ss = Number(right) * 10;
        } else if (right.length >= 2) {
            ss = Number(right.slice(0, 2));
        }
        if (!Number.isFinite(mm) || !Number.isFinite(ss) || mm < 0 || ss < 0) return "00:00";
        return `${String(mm).padStart(2, "0")}:${String(Math.min(ss, 59)).padStart(2, "0")}`;
    }

    const digitsOnly = value.replace(/\D/g, "");
    if (!digitsOnly) return "00:00";

    // Mobile-friendly compact typing:
    // 2    -> 02:00
    // 22   -> 22:00
    // 022  -> 00:22
    // 1256 -> 12:56
    if (digitsOnly.length <= 2) {
        const mm = Number(digitsOnly);
        if (!Number.isFinite(mm) || mm < 0) return "00:00";
        return `${String(mm).padStart(2, "0")}:00`;
    }

    const left = digitsOnly.slice(0, -2);
    const right = digitsOnly.slice(-2);
    const mm = Number(left);
    const ss = Number(right);
    if (!Number.isFinite(mm) || !Number.isFinite(ss) || mm < 0 || ss < 0) return "00:00";
    return `${String(mm).padStart(2, "0")}:${String(Math.min(ss, 59)).padStart(2, "0")}`;
}

function secondsToFfmpegTime(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function buildTrimArgs(startRaw, endRaw) {
    const normalizedStart = normalizeTimeInput(startRaw, timeUsesHours);
    const normalizedEnd = normalizeTimeInput(endRaw, timeUsesHours);
    const startSec = parseTimeToSeconds(normalizedStart, timeUsesHours);
    const endSec = parseTimeToSeconds(normalizedEnd, timeUsesHours);

    if (Number.isNaN(startSec) || Number.isNaN(endSec)) {
        throw new Error(`Invalid time format. Use ${timeUsesHours ? "HH:MM:SS" : "MM:SS"}.`);
    }

    if (startSec === 0 && endSec === 0) {
        return [];
    }

    if (startSec !== null && endSec !== null && endSec <= startSec) {
        throw new Error("End time must be greater than start time.");
    }

    const args = [];
    if (startSec !== null) {
        args.push("-ss", secondsToFfmpegTime(startSec));
    }
    if (endSec !== null) {
        args.push("-to", secondsToFfmpegTime(endSec));
    }

    return args;
}

async function ensureFfmpegLoaded() {
    if (ffmpegLoaded) {
        return;
    }

    await ensureFfmpegScripts();

    setStatus("Loading...");
    if (convertInfo) {
        convertInfo.textContent = "First run may take a little longer while encoder files are loaded.";
    }

    const { FFmpeg } = window.FFmpegWASM;
    ffmpeg = new FFmpeg();

    ffmpeg.on("progress", ({ progress }) => {
        if (convertCancelled || !isConverting || isProbingCodec) return;
        const pct = Math.max(0, Math.min(99, Math.round(progress * 100)));
        setStatus(`Converting... ${pct}%`);
    });

    const localFfmpegDir = getConvertLocalFfmpegDir();
    const bases = [
        { url: localFfmpegDir, remote: false },
        { url: "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd", remote: true },
        { url: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd", remote: true }
    ];
    let loaded = false;
    let lastError = null;

    for (const entry of bases) {
        try {
            if (entry.remote) {
                await ffmpeg.load({
                    coreURL: await toBlobURLFromPath(`${entry.url}/ffmpeg-core.js`, "text/javascript"),
                    wasmURL: await toBlobURLFromPath(`${entry.url}/ffmpeg-core.wasm`, "application/wasm")
                });
            } else {
                await ffmpeg.load({
                    coreURL: `${entry.url}/ffmpeg-core.js`,
                    wasmURL: `${entry.url}/ffmpeg-core.wasm`
                });
            }
            loaded = true;
            break;
        } catch (error) {
            lastError = error;
        }
    }

    if (!loaded) {
        throw lastError || new Error("Unable to load ffmpeg core files");
    }

    ffmpegLoaded = true;
}

async function probeInputAudioCodec(inputPath) {
    let detected = "";
    const onLog = ({ message }) => {
        if (detected) return;
        const m = /Stream #\d+:\d+.*:\s*Audio:\s*([a-z0-9_]+)/i.exec(String(message || ""));
        if (m) detected = m[1].toLowerCase();
    };
    isProbingCodec = true;
    ffmpeg.on("log", onLog);
    try {
        await ffmpeg.exec(["-hide_banner", "-i", inputPath]);
    } catch {
        // ffmpeg exits non-zero when no output file is specified; expected.
    } finally {
        isProbingCodec = false;
        if (typeof ffmpeg.off === "function") ffmpeg.off("log", onLog);
    }
    return detected;
}

async function convertWithFfmpeg(file, format, trimArgs = []) {
    const config = formatConfig[format] || formatConfig.wav;
    const stamp = Date.now();
    const safeName = `job_${stamp}`;
    const downloadBaseName = sanitizeBaseName(outputBaseNameInput ? outputBaseNameInput.value : getDownloadBaseName(file.name));
    const internalOutputName = `output_${stamp}.${config.ext}`;
    const downloadName = `${downloadBaseName}.${config.ext}`;

    // Prefer zero-copy WORKERFS mount so large videos aren't copied into WASM RAM.
    let mountDir = "";
    let inputPath = "";
    let wroteMemfs = false;
    const canMount = typeof ffmpeg.mount === "function" && typeof ffmpeg.createDir === "function" && file instanceof File;
    if (canMount) {
        try {
            mountDir = `/wk_${stamp}`;
            await ffmpeg.createDir(mountDir);
            await ffmpeg.mount("WORKERFS", { files: [file] }, mountDir);
            inputPath = `${mountDir}/${file.name}`;
        } catch {
            if (mountDir) {
                try { await ffmpeg.unmount(mountDir); } catch {}
                try { await ffmpeg.deleteDir(mountDir); } catch {}
            }
            mountDir = "";
            inputPath = "";
        }
    }

    if (!inputPath) {
        inputPath = `input_${stamp}_${safeName}`;
        await ffmpeg.writeFile(inputPath, await fileToUint8Array(file));
        wroteMemfs = true;
    }

    try {
        const srcCodec = await probeInputAudioCodec(inputPath);
        const allowCopy = Boolean(srcCodec && Array.isArray(config.copyCodecs) && config.copyCodecs.includes(srcCodec));
        const attempts = [];
        if (allowCopy) {
            const copyArgs = ["-vn", "-sn", "-dn", "-map", "0:a:0", "-c:a", "copy"];
            if (config.ext === "m4a") copyArgs.push("-movflags", "+faststart");
            attempts.push(copyArgs);
        }
        attempts.push(...config.argSets);

        let encoded = false;
        let usedCopy = false;
        let lastError = null;
        let data = null;

        for (let i = 0; i < attempts.length; i++) {
            const args = attempts[i];
            try {
                try { await ffmpeg.deleteFile(internalOutputName); } catch {}
                const rc = await ffmpeg.exec(["-y", "-i", inputPath, ...trimArgs, ...args, internalOutputName]);
                if (typeof rc === "number" && rc !== 0) {
                    lastError = new Error(`FFmpeg exited with code ${rc}`);
                    continue;
                }
                const out = await ffmpeg.readFile(internalOutputName);
                if (!out || out.byteLength < 64) {
                    lastError = new Error("Empty output generated");
                    continue;
                }
                data = out;
                encoded = true;
                usedCopy = Boolean(allowCopy && i === 0);
                break;
            } catch (error) {
                lastError = error;
            }
        }

        if (!encoded || !data) {
            throw lastError || new Error("No working encoder found for selected format");
        }

        const blob = new Blob([data], { type: config.mime });
        return { blob, outputName: downloadName, srcCodec, usedCopy };
    } finally {
        try { await ffmpeg.deleteFile(internalOutputName); } catch {}
        if (mountDir) {
            try { await ffmpeg.unmount(mountDir); } catch {}
            try { await ffmpeg.deleteDir(mountDir); } catch {}
        }
        if (wroteMemfs) {
            try { await ffmpeg.deleteFile(inputPath); } catch {}
        }
    }
}

videoFileInput.addEventListener("change", async () => {
    const file = videoFileInput.files && videoFileInput.files[0] ? videoFileInput.files[0] : null;
    await setSelectedFile(file);
});
if (videoUrlInput) {
    videoUrlInput.addEventListener("focus", async () => {
        if (!clipboardAutoFilled) {
            await tryAutofillVideoUrlFromClipboard();
        }
    });
    videoUrlInput.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        if (!isConverting) {
            convertForm.requestSubmit();
        }
    });
}

function getOutputCacheKey(file, format) {
    if (!file) return "";
    return `${file.name}|${file.size}|${file.lastModified}|${format}`;
}

function triggerAudioDownload(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName || "audio.bin";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
}

convertForm.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const target = event.target;
    if (target instanceof HTMLTextAreaElement) return;
    if (target instanceof HTMLButtonElement) return;
    if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) {
        event.preventDefault();
        if (!isConverting) {
            convertForm.requestSubmit();
        }
    }
});

window.addEventListener("focus", async () => {
    await tryAutofillVideoUrlFromClipboard();
    await refreshBackendHealth();
});

setTimeout(() => {
    tryAutofillVideoUrlFromClipboard();
}, 250);
setTimeout(() => {
    refreshBackendHealth();
}, 350);

if (dropZone) {
    dropZone.addEventListener("click", () => videoFileInput.click());
    dropZone.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            videoFileInput.click();
        }
    });

    const dragEvents = ["dragenter", "dragover"];
    dragEvents.forEach((eventName) => {
        dropZone.addEventListener(eventName, (event) => {
            event.preventDefault();
            event.stopPropagation();
            dropZone.classList.add("is-dragover");
        });
    });

    ["dragleave", "dragend", "drop"].forEach((eventName) => {
        dropZone.addEventListener(eventName, (event) => {
            event.preventDefault();
            event.stopPropagation();
            dropZone.classList.remove("is-dragover");
        });
    });

    dropZone.addEventListener("drop", async (event) => {
        const files = event.dataTransfer && event.dataTransfer.files ? event.dataTransfer.files : null;
        const file = files && files[0] ? files[0] : null;
        if (!file) {
            return;
        }
        await setSelectedFile(file);
    });
}

convertForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isConverting) {
        return;
    }

    let file = getActiveFile();
    if (!file && videoUrlInput && (videoUrlInput.value || "").trim()) {
        try {
            await loadVideoFromUrl(videoUrlInput.value.trim());
            file = getActiveFile();
        } catch (error) {
            const rawReason = safeErrorMessage(error);
            let reason = rawReason;
            let hint = "Direct links may be blocked by website policy.";
            try {
                const parsed = new URL((videoUrlInput.value || "").trim());
                if (isYoutubeUrl(parsed)) {
                    hint = "";
                    if (/rate-limiting this network right now \\(429\\)/i.test(rawReason)) {
                        hint = " Try again in a few minutes, switch network/hotspot, or upload file directly.";
                    }
                    if (/youtube link mode is offline/i.test(rawReason)) {
                        hint = " Start the link service and retry.";
                    }
                    if (/failed to fetch/i.test(rawReason)) {
                        reason = "Cannot connect to local YouTube backend.";
                        hint = " Start the link service and retry.";
                    }
                }
            } catch {}
            const suffix = hint || "";
            setStatus(`Unable to load link: ${reason}${suffix}`, true);
            return;
        }
    }

    if (!file) {
        setStatus("Please choose a video file first.", true);
        return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
        setStatus("File exceeds max upload size of 2 GB.", true);
        return;
    }

    const chosenFormat = audioFormatSelect.value;
    if (!formatConfig[chosenFormat]) {
        setStatus("Unsupported format selected.", true);
        return;
    }

    const cacheKey = getOutputCacheKey(file, chosenFormat);
    if (outputBlob && outputCacheKey === cacheKey) {
        triggerAudioDownload(outputBlob, outputFileName || getComposedOutputName());
        setStatus("Audio downloaded successfully.", "success");
        return;
    }

    clearOutput();

    let trimArgs = [];
    let trimDurationSeconds = selectedDurationSeconds || 0;
    try {
        const normalizedStart = normalizeTimeInput(startTimeInput ? startTimeInput.value : "");
        const normalizedEnd = normalizeTimeInput(endTimeInput ? endTimeInput.value : "");
        if (startTimeInput) startTimeInput.value = normalizedStart;
        if (endTimeInput) endTimeInput.value = normalizedEnd;

        trimArgs = buildTrimArgs(
            normalizedStart,
            normalizedEnd
        );
        const startSec = parseTimeToSeconds(normalizedStart);
        const endSec = parseTimeToSeconds(normalizedEnd);
        const from = startSec !== null ? startSec : 0;
        const to = endSec !== null ? endSec : (selectedDurationSeconds || 0);
        if (to > from) {
            trimDurationSeconds = to - from;
        }
    } catch (timeError) {
        setStatus(safeErrorMessage(timeError), true);
        return;
    }

    convertCancelled = false;
    isConverting = true;
    if (convertBtn) convertBtn.disabled = true;
    if (downloadBtn) downloadBtn.disabled = true;
    setConvertProcessingUi(true);
    setStatus("Preparing conversion...");
    if (convertInfo) {
        convertInfo.textContent = "Processing your file locally in browser.";
    }

    try {
        await ensureFfmpegLoaded();
        if (convertCancelled) return;
        const result = await convertWithFfmpeg(file, chosenFormat, trimArgs);
        if (convertCancelled) return;
        outputBlob = result.blob;
        outputCacheKey = cacheKey;
        currentOutputExt = `.${getOutputExtByFormat(chosenFormat)}`;
        updateOutputExtUi();
        const durationForBitrate = trimDurationSeconds > 0 ? trimDurationSeconds : selectedDurationSeconds;
        const bitrateKbps = durationForBitrate > 0 ? Math.max(1, Math.round((outputBlob.size * 8) / durationForBitrate / 1000)) : 0;
        const summaryText = buildOutputSummary(outputBlob.size, bitrateKbps, chosenFormat);
        currentResultMeta = null;
        if (previewMeta) {
            previewMeta.textContent = summaryText;
            previewMeta.classList.remove("hidden");
        }
        outputFileName = getComposedOutputName();
        updateReadyOutputLabel();
        setPreviewFromBlob(outputBlob);
        triggerAudioDownload(outputBlob, outputFileName);
        setStatus("Audio downloaded successfully.", "success");
        if (downloadBassBtn) {
            downloadBassBtn.disabled = false;
        }
    } catch (error) {
        if (convertCancelled) return;
        const reason = safeErrorMessage(error);
        try {
            const fallbackBlob = await convertToWavFallback(file);
            if (convertCancelled) return;
            outputBlob = fallbackBlob;
            outputCacheKey = cacheKey;
            currentOutputExt = ".wav";
            updateOutputExtUi();
            const fallbackBitrate = selectedDurationSeconds > 0
                ? Math.max(1, Math.round((outputBlob.size * 8) / selectedDurationSeconds / 1000))
                : 0;
            const summaryText = buildOutputSummary(outputBlob.size, fallbackBitrate, "wav");
            currentResultMeta = { prefix: "Fallback ready", detail: ` - ${summaryText}` };
            if (previewMeta) {
                previewMeta.textContent = summaryText;
                previewMeta.classList.remove("hidden");
            }
            outputFileName = getComposedOutputName();
            updateReadyOutputLabel();
            setPreviewFromBlob(outputBlob);
            triggerAudioDownload(outputBlob, outputFileName);
            setStatus(`Primary encoder failed (${reason}). Downloaded WAV fallback instead.`, true);
            if (downloadBassBtn) {
                downloadBassBtn.disabled = false;
            }
        } catch (fallbackError) {
            if (convertCancelled) return;
            clearOutput();
            const fallbackReason = safeErrorMessage(fallbackError);
            if (convertInfo) {
                convertInfo.textContent = "Conversion failed. Try a smaller file or a different browser.";
            }
            setStatus(`Encoder failed: ${reason}. Fallback failed: ${fallbackReason}.`, true);
        }
    } finally {
        const wasCancelled = convertCancelled;
        isConverting = false;
        convertCancelled = false;
        setConvertProcessingUi(false);
        if (convertBtn) convertBtn.disabled = false;
        if (downloadBtn) downloadBtn.disabled = false;
        if (wasCancelled) setStatus("");
    }
});

audioFormatSelect.addEventListener("change", () => {
    syncCustomFormatUi();
    currentOutputExt = `.${getOutputExtByFormat(audioFormatSelect.value)}`;
    updateOutputExtUi();
    try {
        const cur = JSON.parse(localStorage.getItem("pwt_convert_settings") || "{}");
        cur.format = audioFormatSelect.value;
        localStorage.setItem("pwt_convert_settings", JSON.stringify(cur));
    } catch (_) {}
    if (outputBlob) {
        clearOutput();
        setStatus("Format changed. Convert again to generate new output.");
    }
    updateReadyOutputLabel();
});

if (outputBaseNameInput) {
    outputBaseNameInput.addEventListener("input", () => {
        if (!selectedFile) return;
        updateReadyOutputLabel();
    });
    outputBaseNameInput.addEventListener("blur", () => {
        outputBaseNameInput.value = sanitizeBaseName(outputBaseNameInput.value);
        if (selectedFile) updateReadyOutputLabel();
    });
}

if (audioFormatTrigger && audioFormatMenu && audioFormatOptions.length && audioFormatSelect) {
    audioFormatTrigger.addEventListener("click", () => {
        const isOpen = !audioFormatMenu.classList.contains("hidden");
        if (isOpen) {
            closeCustomFormatMenu();
        } else {
            openCustomFormatMenu();
        }
    });

    for (const option of audioFormatOptions) {
        option.addEventListener("click", () => {
            const next = option.dataset.value || "mp3";
            if (audioFormatSelect.value !== next) {
                audioFormatSelect.value = next;
                audioFormatSelect.dispatchEvent(new Event("change", { bubbles: true }));
            } else {
                syncCustomFormatUi();
            }
            closeCustomFormatMenu();
        });
    }

    document.addEventListener("pointerdown", (event) => {
        if (!audioFormatMenu || !audioFormatTrigger) return;
        if (audioFormatMenu.classList.contains("hidden")) return;
        const target = event.target;
        if (!(target instanceof Node)) return;
        const clickInsideBackdrop = audioFormatBackdrop && audioFormatBackdrop.contains(target);
        if (clickInsideBackdrop) {
            closeCustomFormatMenu();
            return;
        }
        if (!audioFormatMenu.contains(target) && !audioFormatTrigger.contains(target)) {
            closeCustomFormatMenu();
        }
    });
}

if (startTimeInput) {
    startTimeInput.value = normalizeTimeInput(startTimeInput.value, timeUsesHours);
    startTimeInput.addEventListener("focus", () => {
        startTimeInput.value = normalizeTimeInput(startTimeInput.value, timeUsesHours);
    });
    startTimeInput.addEventListener("blur", () => {
        startTimeInput.value = normalizeTimeInput(startTimeInput.value, timeUsesHours);
    });
}

if (endTimeInput) {
    endTimeInput.value = normalizeTimeInput(endTimeInput.value, timeUsesHours);
    endTimeInput.addEventListener("focus", () => {
        endTimeInput.value = normalizeTimeInput(endTimeInput.value, timeUsesHours);
    });
    endTimeInput.addEventListener("blur", () => {
        endTimeInput.value = normalizeTimeInput(endTimeInput.value, timeUsesHours);
    });
}

autoResizeFileStats();
setTimeInputMode(0);
updateOutputExtUi();
syncCustomFormatUi();

if (audioPreview) {
    audioPreview.volume = 0.5;
    audioPreview.addEventListener("loadedmetadata", () => {
        audioPreview.volume = 0.5;
        syncPreviewUi();
    });
    audioPreview.addEventListener("timeupdate", syncPreviewUi);
    audioPreview.addEventListener("play", () => {
        if (previewPlayBtn) previewPlayBtn.textContent = "Pause";
    });
    audioPreview.addEventListener("pause", () => {
        if (previewPlayBtn) previewPlayBtn.textContent = "Play";
    });
    audioPreview.addEventListener("ended", () => {
        if (previewPlayBtn) previewPlayBtn.textContent = "Play";
    });
}

if (previewPlayBtn && audioPreview) {
    previewPlayBtn.addEventListener("click", async () => {
        if (!audioPreview.src) return;
        ensurePreviewAudioGraph();
        if (previewAudioContext && previewAudioContext.state === "suspended") {
            try {
                await previewAudioContext.resume();
            } catch {}
        }
        if (audioPreview.paused) {
            try {
                await audioPreview.play();
            } catch {
                setStatus("Preview playback was blocked by browser.", true);
            }
        } else {
            audioPreview.pause();
        }
    });
}

if (previewSeek && audioPreview) {
    previewSeek.addEventListener("input", () => {
        const next = Number(previewSeek.value);
        if (!Number.isFinite(next)) return;
        audioPreview.currentTime = next;
        syncPreviewUi();
    });
}

if (previewVolumeBtn && previewVolumePanel) {
    previewVolumeBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        const isHidden = previewVolumePanel.classList.contains("hidden");
        if (isHidden) {
            previewVolumePanel.classList.remove("hidden");
        } else {
            previewVolumePanel.classList.add("hidden");
        }
    });
}

if (previewVolume && audioPreview) {
    previewVolume.addEventListener("input", () => {
        const vol = Number(previewVolume.value);
        if (!Number.isFinite(vol)) return;
        audioPreview.volume = Math.max(0, Math.min(1, vol));
    });
}

if (previewBass) {
    previewBass.addEventListener("input", () => {
        ensurePreviewAudioGraph();
        applyBassBoost();
    });
}

document.addEventListener("pointerdown", (event) => {
    if (!previewVolumePanel || !previewVolumeWrap) return;
    if (previewVolumePanel.classList.contains("hidden")) return;
    if (!previewVolumeWrap.contains(event.target)) {
        previewVolumePanel.classList.add("hidden");
    }
});

if (previewVolumeWrap) {
    previewVolumeWrap.addEventListener("click", (event) => {
        event.stopPropagation();
    });
}

function isTypingTarget(target) {
    if (!target) return false;
    const tag = (target.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || target.isContentEditable;
}

document.addEventListener("keydown", async (event) => {
    if (event.key === "Escape" && audioFormatMenu && !audioFormatMenu.classList.contains("hidden")) {
        closeCustomFormatMenu();
        return;
    }
    if (event.key === "Escape" && previewVolumePanel && !previewVolumePanel.classList.contains("hidden")) {
        previewVolumePanel.classList.add("hidden");
        return;
    }
    if (!audioPreview || !audioPreview.src) return;
    if (isTypingTarget(event.target)) return;

    if (event.code === "Space") {
        event.preventDefault();
        ensurePreviewAudioGraph();
        if (previewAudioContext && previewAudioContext.state === "suspended") {
            try {
                await previewAudioContext.resume();
            } catch {}
        }
        if (audioPreview.paused) {
            try {
                await audioPreview.play();
            } catch {
                setStatus("Preview playback was blocked by browser.", true);
            }
        } else {
            audioPreview.pause();
        }
        return;
    }

    if (event.key.toLowerCase() === "m") {
        event.preventDefault();
        audioPreview.muted = !audioPreview.muted;
        return;
    }

    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        const step = 0.05;
        const dir = event.key === "ArrowUp" ? 1 : -1;
        const next = Math.max(0, Math.min(1, audioPreview.volume + dir * step));
        audioPreview.muted = false;
        audioPreview.volume = next;
        if (previewVolume) {
            previewVolume.value = String(next);
        }
    }
});

if (downloadBtn && downloadBtn.type !== "submit") {
    downloadBtn.addEventListener("click", () => {
        if (!outputBlob) {
            setStatus("Convert a file first.", true);
            return;
        }
        triggerAudioDownload(outputBlob, outputFileName || "audio.bin");
        setStatus("Audio downloaded successfully.", "success");
    });
}

if (downloadBassBtn) {
    downloadBassBtn.addEventListener("click", async () => {
        if (!outputBlob) {
            setStatus("Convert a file first.", true);
            return;
        }
        const bassDb = previewBass ? bassPercentToGainDb(previewBass.value) : 0;
        downloadBassBtn.disabled = true;
        setStatus("Preparing bass boosted export...");
        try {
            const boostedBlob = await renderBassBoostedWav(outputBlob, bassDb);
            const base = sanitizeBaseName(getBaseName(outputFileName || "audio_output"));
            const bassTag = `+${Math.round(bassDb)}`;
            const bassName = `${base} (bass ${bassTag}dB).wav`;
            const url = URL.createObjectURL(boostedBlob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = bassName;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            URL.revokeObjectURL(url);
            setStatus("Bass boosted audio downloaded.", "success");
        } catch (error) {
            setStatus(`Bass boosted export failed: ${safeErrorMessage(error)}`, true);
        } finally {
            downloadBassBtn.disabled = false;
        }
    });
}

window.addEventListener("beforeunload", () => {
    if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
    }
});

// --- Custom Video Overlay Player + IndexedDB/localStorage persistence ---
(function initConvertVideoPlayer() {
    const vpWrap = document.getElementById("cvPreviewWrap");
    const vpVideo = document.getElementById("cvPreview");
    const vpDropSlot = document.getElementById("cvDropSlot");
    const ambientCanvas = document.getElementById("cvAmbientCanvas");
    const innerAmbientCanvas = document.getElementById("cvInnerAmbientCanvas");
    const vpTitle = document.getElementById("cvVideoTitle");
    const vpCloseBtn = document.getElementById("cvVideoCloseBtn");
    const vpPlayBtn = document.getElementById("cvVideoPlayBtn");
    const vpMuteBtn = document.getElementById("cvVideoMuteBtn");
    const vpVolume = document.getElementById("cvVideoVolume");
    const vpSeek = document.getElementById("cvVideoSeek");
    const vpTime = document.getElementById("cvVideoTime");
    const vpLoopBtn = document.getElementById("cvVideoLoopBtn");
    const vpAmbientBtn = document.getElementById("cvVideoAmbientBtn");
    const vpFsBtn = document.getElementById("cvVideoFsBtn");
    if (!vpWrap || !vpVideo) return;

    const VP_PLAY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
    const VP_PAUSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause"><rect width="4" height="16" x="6" y="4"/><rect width="4" height="16" x="14" y="4"/></svg>`;
    const VOL_2_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    const VOL_1_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-1"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
    const VOL_X_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-x"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>`;
    const FS_ENTER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`;
    const FS_EXIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>`;

    const SETTINGS_KEY = "pwt_convert_settings";
    const DB_NAME = "pwt_convert_db";
    const STORE = "media";

    let vpUrl = "";
    let vpMuted = false;
    let vpLastVol = 1;
    let vpAmbientOn = true;
    let vpAmbientTimer = null;
    let vpHideTimer = null;
    let vpIsRestoring = false;
    let vpPendingTime = 0;
    let lastSaveTs = 0;

    function fmtSec(sec) {
        const s = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    }

    function setProgress(el) {
        if (!el) return;
        const min = Number.isFinite(Number(el.min)) ? Number(el.min) : 0;
        const max = Number.isFinite(Number(el.max)) ? Number(el.max) : 100;
        const val = Number.isFinite(Number(el.value)) ? Number(el.value) : min;
        const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
        el.style.setProperty("--progress", `${pct}%`);
    }

    function volSvg(v, m) {
        if (m || !(v > 0)) return VOL_X_SVG;
        return v < 0.5 ? VOL_1_SVG : VOL_2_SVG;
    }

    function readSettings() {
        try {
            const p = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
            return p && typeof p === "object" ? p : {};
        } catch (_) { return {}; }
    }

    function writeSettings(patch) {
        try {
            const cur = readSettings();
            Object.assign(cur, patch);
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(cur));
        } catch (_) {}
    }

    function openDb() {
        return new Promise((resolve, reject) => {
            if (typeof indexedDB === "undefined") { reject(new Error("no idb")); return; }
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = () => {
                if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error || new Error("idb error"));
        });
    }

    async function saveMedia(file) {
        try {
            const db = await openDb();
            await new Promise((res, rej) => {
                const tx = db.transaction(STORE, "readwrite");
                tx.objectStore(STORE).put(file, "current");
                tx.oncomplete = res;
                tx.onerror = () => rej(tx.error);
            });
            db.close();
        } catch (_) {}
    }

    async function loadMedia() {
        try {
            const db = await openDb();
            const rec = await new Promise((res, rej) => {
                const tx = db.transaction(STORE, "readonly");
                const r = tx.objectStore(STORE).get("current");
                r.onsuccess = () => res(r.result || null);
                r.onerror = () => rej(r.error);
            });
            db.close();
            return rec && rec.size >= 0 && typeof rec.name === "string" ? rec : null;
        } catch (_) { return null; }
    }

    async function deleteMedia() {
        try {
            const db = await openDb();
            await new Promise((res, rej) => {
                const tx = db.transaction(STORE, "readwrite");
                tx.objectStore(STORE).delete("current");
                tx.oncomplete = res;
                tx.onerror = () => rej(tx.error);
            });
            db.close();
        } catch (_) {}
    }

    function saveTime(force = false) {
        if (vpIsRestoring || !selectedFile || !vpVideo.src) return;
        const now = performance.now();
        if (!force && now - lastSaveTs < 900) return;
        lastSaveTs = now;
        const cur = Number(vpVideo.currentTime) || 0;
        if (vpPendingTime > 0 && cur <= 0) return;
        writeSettings({ videoTime: Math.max(0, cur) });
    }

    function clearHideTimer() {
        if (vpHideTimer) { clearTimeout(vpHideTimer); vpHideTimer = null; }
    }

    function showControls() {
        vpWrap.classList.remove("vp-controls-hidden");
        clearHideTimer();
        if (vpVideo.paused || vpVideo.ended) return;
        vpHideTimer = setTimeout(() => {
            if (!vpVideo.paused && !vpVideo.ended) vpWrap.classList.add("vp-controls-hidden");
        }, 2500);
    }

    function stopAmbient() {
        if (vpAmbientTimer) { clearInterval(vpAmbientTimer); vpAmbientTimer = null; }
    }

    function drawAmbient(force = false) {
        if (!vpAmbientOn || !vpVideo.videoWidth || !vpVideo.videoHeight) return;
        if (!force && (vpVideo.paused || vpVideo.ended)) return;
        try {
            if (ambientCanvas) {
                const ctx = ambientCanvas.getContext("2d");
                if (ctx) { ctx.drawImage(vpVideo, 0, 0, ambientCanvas.width, ambientCanvas.height); ambientCanvas.classList.add("is-active"); }
            }
            if (innerAmbientCanvas) {
                const ictx = innerAmbientCanvas.getContext("2d");
                if (ictx) { ictx.drawImage(vpVideo, 0, 0, innerAmbientCanvas.width, innerAmbientCanvas.height); innerAmbientCanvas.classList.add("is-active"); }
            }
        } catch (_) {}
    }

    function syncAmbient() {
        stopAmbient();
        const active = Boolean(vpAmbientOn && vpVideo.src && !vpWrap.classList.contains("hidden"));
        vpWrap.classList.toggle("has-ambient-on", active);
        if (!active) {
            if (ambientCanvas) ambientCanvas.classList.remove("is-active");
            if (innerAmbientCanvas) innerAmbientCanvas.classList.remove("is-active");
            return;
        }
        drawAmbient(true);
        vpAmbientTimer = setInterval(() => drawAmbient(false), 120);
    }

    function setDropHidden(hidden) {
        if (vpDropSlot) vpDropSlot.classList.toggle("hidden", hidden);
        if (dropZone) dropZone.classList.toggle("hidden", hidden);
    }

    function clearPlayer() {
        cancelActiveConversion();
        clearHideTimer();
        stopAmbient();
        vpPendingTime = 0;
        vpVideo.pause();
        vpVideo.removeAttribute("src");
        vpVideo.load();
        if (vpUrl) { URL.revokeObjectURL(vpUrl); vpUrl = ""; }
        vpWrap.classList.add("hidden");
        vpWrap.classList.remove("has-ambient-on", "vp-controls-hidden");
        if (ambientCanvas) ambientCanvas.classList.remove("is-active");
        if (innerAmbientCanvas) innerAmbientCanvas.classList.remove("is-active");
        setDropHidden(false);
        selectedFile = null;
        selectedDurationSeconds = 0;
        if (videoFileInput) videoFileInput.value = "";
        clearOutput();
        setStatus("");
        writeSettings({ videoTime: 0 });
        void deleteMedia();
    }

    window.__cvSetPlayerFile = function setPlayerFile(file, opts = {}) {
        clearHideTimer();
        stopAmbient();
        if (!file) {
            clearPlayer();
            return;
        }
        const isVideo = Boolean((file.type && file.type.startsWith("video/")) || /\.(mp4|webm|mov|mkv|avi|m4v|ogv)$/i.test(file.name || ""));
        if (!isVideo) {
            if (vpUrl) { URL.revokeObjectURL(vpUrl); vpUrl = ""; }
            vpVideo.pause();
            vpVideo.removeAttribute("src");
            vpVideo.load();
            vpWrap.classList.add("hidden");
            setDropHidden(false);
            return;
        }
        if (vpUrl) URL.revokeObjectURL(vpUrl);
        vpUrl = URL.createObjectURL(file);
        if (!opts.isRestore) {
            vpPendingTime = 0;
            writeSettings({ videoTime: 0 });
            void saveMedia(file);
        }
        const cleanName = window.pwtCleanFileName ? window.pwtCleanFileName(file.name) : String(file.name || "").replace(/\.[a-z0-9]{2,5}$/i, "");
        if (vpTitle) vpTitle.textContent = cleanName || "Video";
        if (vpSeek) { vpSeek.value = "0"; setProgress(vpSeek); }
        if (vpTime) vpTime.textContent = "0:00 / 0:00";
        if (vpPlayBtn) vpPlayBtn.innerHTML = VP_PLAY_SVG;

        vpVideo.src = vpUrl;
        vpVideo.muted = vpMuted;
        vpVideo.volume = vpMuted ? 0 : vpLastVol;
        if (vpVolume) { vpVolume.value = String(vpVideo.volume); setProgress(vpVolume); }
        vpWrap.classList.remove("hidden");
        setDropHidden(true);
        syncAmbient();
        showControls();
    };

    function togglePlay() {
        if (!vpVideo.src) return;
        if (vpVideo.paused || vpVideo.ended) vpVideo.play().catch(() => {});
        else vpVideo.pause();
    }

    if (vpPlayBtn) vpPlayBtn.addEventListener("click", togglePlay);
    vpVideo.addEventListener("click", () => {
        if (window.innerWidth > 520 && vpWrap.classList.contains("vp-controls-hidden")) {
            showControls();
            return;
        }
        togglePlay();
    });
    vpVideo.addEventListener("loadedmetadata", () => {
        const vw = Number(vpVideo.videoWidth) || 16;
        const vh = Number(vpVideo.videoHeight) || 9;
        vpWrap.style.setProperty("--cv-video-aspect", `${vw} / ${vh}`);
        const dur = Number.isFinite(vpVideo.duration) && vpVideo.duration > 0 ? vpVideo.duration : 0;
        if (vpPendingTime > 0 && dur > 0) {
            const target = Math.min(dur - 0.1, vpPendingTime);
            vpPendingTime = 0;
            if (target > 0) vpVideo.currentTime = target;
        }
        if (vpTime) vpTime.textContent = `${fmtSec(vpVideo.currentTime)} / ${fmtSec(dur)}`;
        if (vpSeek) {
            vpSeek.value = dur > 0 ? String((vpVideo.currentTime / dur) * 100) : "0";
            setProgress(vpSeek);
        }
        drawAmbient(true);
    });
    vpVideo.addEventListener("play", () => {
        if (vpPlayBtn) vpPlayBtn.innerHTML = VP_PAUSE_SVG;
        syncAmbient();
        showControls();
    });
    vpVideo.addEventListener("pause", () => {
        if (vpPlayBtn) vpPlayBtn.innerHTML = VP_PLAY_SVG;
        stopAmbient();
        showControls();
        saveTime(true);
    });
    vpVideo.addEventListener("ended", () => {
        if (vpPlayBtn) vpPlayBtn.innerHTML = VP_PLAY_SVG;
        stopAmbient();
        showControls();
    });
    vpVideo.addEventListener("seeked", () => {
        drawAmbient(true);
        saveTime(true);
    });
    vpVideo.addEventListener("timeupdate", () => {
        const dur = Number.isFinite(vpVideo.duration) && vpVideo.duration > 0 ? vpVideo.duration : 0;
        if (vpSeek && !vpSeek.matches(":active") && dur > 0) {
            vpSeek.value = String((vpVideo.currentTime / dur) * 100);
            setProgress(vpSeek);
        }
        if (vpTime) vpTime.textContent = `${fmtSec(vpVideo.currentTime)} / ${fmtSec(dur)}`;
        drawAmbient(false);
        saveTime(false);
    });
    ["mousemove", "pointermove", "pointerdown", "touchstart"].forEach((ev) => {
        vpWrap.addEventListener(ev, showControls, { passive: true });
    });
    vpWrap.addEventListener("mouseleave", () => {
        if (!vpVideo.paused && !vpVideo.ended && window.innerWidth > 520) {
            clearHideTimer();
            vpWrap.classList.add("vp-controls-hidden");
        }
    });
    if (vpCloseBtn) vpCloseBtn.addEventListener("click", clearPlayer);
    if (vpSeek) {
        vpSeek.addEventListener("input", () => {
            setProgress(vpSeek);
            const dur = Number.isFinite(vpVideo.duration) && vpVideo.duration > 0 ? vpVideo.duration : 0;
            if (dur > 0) {
                vpVideo.currentTime = (Number(vpSeek.value) / 100) * dur;
                if (vpTime) vpTime.textContent = `${fmtSec(vpVideo.currentTime)} / ${fmtSec(dur)}`;
            }
            showControls();
        });
    }
    if (vpMuteBtn) {
        vpMuteBtn.addEventListener("click", () => {
            vpMuted = !vpMuted;
            const v = vpMuted ? 0 : (vpLastVol > 0 ? vpLastVol : 1);
            vpVideo.muted = vpMuted;
            vpVideo.volume = v;
            if (vpVolume) { vpVolume.value = String(v); setProgress(vpVolume); }
            vpMuteBtn.innerHTML = volSvg(v, vpMuted);
            writeSettings({ videoVolume: vpLastVol, videoMuted: vpMuted });
            showControls();
        });
    }
    if (vpVolume) {
        setProgress(vpVolume);
        vpVolume.addEventListener("input", () => {
            const v = Math.max(0, Math.min(1, Number(vpVolume.value) || 0));
            vpMuted = v === 0;
            if (v > 0) vpLastVol = v;
            vpVideo.muted = vpMuted;
            vpVideo.volume = v;
            if (vpMuteBtn) vpMuteBtn.innerHTML = volSvg(v, vpMuted);
            setProgress(vpVolume);
            writeSettings({ videoVolume: vpLastVol, videoMuted: vpMuted });
            showControls();
        });
    }
    if (vpLoopBtn) {
        vpLoopBtn.addEventListener("click", () => {
            vpVideo.loop = !vpVideo.loop;
            vpLoopBtn.classList.toggle("is-on", vpVideo.loop);
            vpLoopBtn.setAttribute("aria-pressed", vpVideo.loop ? "true" : "false");
            vpLoopBtn.title = vpVideo.loop ? "Loop On" : "Loop Off";
            writeSettings({ videoLoop: vpVideo.loop });
            showControls();
        });
    }
    if (vpAmbientBtn) {
        vpAmbientBtn.addEventListener("click", () => {
            vpAmbientOn = !vpAmbientOn;
            vpAmbientBtn.classList.toggle("is-on", vpAmbientOn);
            vpAmbientBtn.setAttribute("aria-pressed", vpAmbientOn ? "true" : "false");
            vpAmbientBtn.title = vpAmbientOn ? "Ambient Mode On" : "Ambient Mode Off";
            syncAmbient();
            writeSettings({ videoAmbient: vpAmbientOn });
            showControls();
        });
    }
    if (vpFsBtn) {
        vpFsBtn.addEventListener("click", () => {
            const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
            if (fsEl) {
                if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
                else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
            } else {
                if (vpWrap.requestFullscreen) vpWrap.requestFullscreen().catch(() => {});
                else if (vpWrap.webkitRequestFullscreen) vpWrap.webkitRequestFullscreen();
                else if (vpVideo.webkitEnterFullscreen) vpVideo.webkitEnterFullscreen();
            }
            showControls();
        });
    }
    ["fullscreenchange", "webkitfullscreenchange"].forEach((ev) => {
        document.addEventListener(ev, () => {
            const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
            if (vpFsBtn) vpFsBtn.innerHTML = isFs ? FS_EXIT_SVG : FS_ENTER_SVG;
        });
    });

    window.addEventListener("pagehide", () => saveTime(true));
    window.addEventListener("beforeunload", () => {
        saveTime(true);
        if (vpUrl) URL.revokeObjectURL(vpUrl);
    });

    async function restoreState() {
        vpIsRestoring = true;
        try {
            const s = readSettings();
            if (typeof s.format === "string" && formatConfig[s.format] && audioFormatSelect) {
                audioFormatSelect.value = s.format;
                syncCustomFormatUi();
                currentOutputExt = `.${getOutputExtByFormat(s.format)}`;
                updateOutputExtUi();
            }
            if (typeof s.videoVolume === "number" && Number.isFinite(s.videoVolume)) {
                vpLastVol = Math.max(0, Math.min(1, s.videoVolume));
            }
            if (typeof s.videoMuted === "boolean") vpMuted = s.videoMuted;
            if (typeof s.videoLoop === "boolean") {
                vpVideo.loop = s.videoLoop;
                if (vpLoopBtn) {
                    vpLoopBtn.classList.toggle("is-on", vpVideo.loop);
                    vpLoopBtn.setAttribute("aria-pressed", vpVideo.loop ? "true" : "false");
                    vpLoopBtn.title = vpVideo.loop ? "Loop On" : "Loop Off";
                }
            }
            if (typeof s.videoAmbient === "boolean") {
                vpAmbientOn = s.videoAmbient;
                if (vpAmbientBtn) {
                    vpAmbientBtn.classList.toggle("is-on", vpAmbientOn);
                    vpAmbientBtn.setAttribute("aria-pressed", vpAmbientOn ? "true" : "false");
                    vpAmbientBtn.title = vpAmbientOn ? "Ambient Mode On" : "Ambient Mode Off";
                }
            }
            const vVol = vpMuted ? 0 : vpLastVol;
            if (vpVolume) { vpVolume.value = String(vVol); setProgress(vpVolume); }
            if (vpMuteBtn) vpMuteBtn.innerHTML = volSvg(vVol, vpMuted);
            vpPendingTime = typeof s.videoTime === "number" && s.videoTime > 0 ? s.videoTime : 0;

            const savedFile = await loadMedia();
            if (savedFile) await setSelectedFile(savedFile, false, { isRestore: true });
        } finally {
            vpIsRestoring = false;
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => { void restoreState(); });
    } else {
        void restoreState();
    }
})();
