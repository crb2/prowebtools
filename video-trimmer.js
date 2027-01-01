(function () {
    // --- Core Elements (Drop, Queue, Modern Player, Timeline, Studio Panels) ---
    const trimFile = document.getElementById("trimFile");
    const trimDrop = document.getElementById("trimDrop");
    const trimPreviewWrap = document.getElementById("trimPreviewWrap");
    const trimPreview = document.getElementById("trimPreview");
    const trimVignetteOverlay = document.getElementById("trimVignetteOverlay");
    const trimNoiseOverlay = document.getElementById("trimNoiseOverlay");

    // Modern overlay video player (moved from Video Merger)
    const videoShell = document.getElementById("mergeVideoPreviewShell");
    const ambientCanvas = document.getElementById("vmAmbientCanvas");
    const innerAmbientCanvas = document.getElementById("vmInnerAmbientCanvas");
    const videoTitle = document.getElementById("vmVideoTitle");
    const videoCloseBtn = document.getElementById("vmVideoCloseBtn");
    const videoPlayBtn = document.getElementById("vmVideoPlayBtn");
    const videoMuteBtn = document.getElementById("vmVideoMuteBtn");
    const videoVolume = document.getElementById("vmVideoVolume");
    const videoSeek = document.getElementById("vmVideoSeek");
    const videoTime = document.getElementById("vmVideoTime");
    const videoLoopBtn = document.getElementById("vmVideoLoopBtn");
    const videoAmbientBtn = document.getElementById("vmVideoAmbientBtn");
    const videoFsBtn = document.getElementById("vmVideoFsBtn");

    // Active clip summary & trim controls
    const trimClipTitle = document.getElementById("vmTrimTitle");
    const trimClipLength = document.getElementById("vmTrimLength");
    const trimResetBtn = document.getElementById("vmTrimResetBtn");
    const setStartBtn = document.getElementById("vmSetStartBtn");
    const setEndBtn = document.getElementById("vmSetEndBtn");
    const trimStart = document.getElementById("trimStart");
    const trimEnd = document.getElementById("trimEnd");
    const trimTrackViewport = document.getElementById("trimTrackViewport");
    const trimZoomStage = document.getElementById("trimZoomStage");
    const trimRuler = document.getElementById("trimRuler");
    const trimTrack = document.getElementById("trimTrack");
    const trimWaveform = document.getElementById("trimWaveform");
    const trimLengthFloat = document.getElementById("trimLengthFloat");
    const trimHoverGuide = document.getElementById("trimHoverGuide");
    const trimHoverTime = document.getElementById("trimHoverTime");
    const trimUndoBtn = document.getElementById("trimUndoBtn");
    const trimRedoBtn = document.getElementById("trimRedoBtn");
    const trimPlayhead = document.getElementById("trimPlayhead");
    const trimPlayheadKnob = document.getElementById("trimPlayheadKnob");
    const trimPlayheadTime = document.getElementById("trimPlayheadTime");
    const trimThumbs = document.getElementById("trimThumbs");
    const trimZoomSlider = document.getElementById("trimZoomSlider");
    const trimZoomOutBtn = document.getElementById("trimZoomOutBtn");
    const trimZoomInBtn = document.getElementById("trimZoomInBtn");
    const trimMaskLeft = document.getElementById("trimMaskLeft");
    const trimMaskRight = document.getElementById("trimMaskRight");
    const trimSelection = document.getElementById("trimSelection");
    const trimHandleStart = document.getElementById("trimHandleStart");
    const trimHandleEnd = document.getElementById("trimHandleEnd");
    const trimStartPill = document.getElementById("trimStartPill");
    const trimLabelStart = document.getElementById("trimLabelStart");
    const trimLabelDuration = document.getElementById("trimLabelDuration");
    const trimLabelEnd = document.getElementById("trimLabelEnd");
    const trimControlsToast = document.getElementById("trimControlsToast");
    const trimModeExtract = document.getElementById("trimModeExtract");
    const trimModeDelete = document.getElementById("trimModeDelete");
    const trimFadeIn = document.getElementById("trimFadeIn");
    const trimFadeOut = document.getElementById("trimFadeOut");

    // Playlist queue (moved from Video Merger)
    const queueSection = document.getElementById("vmQueueSection");
    const queueCount = document.getElementById("vmQueueCount");
    const queueList = document.getElementById("trimQueueList");
    const addMoreBtn = document.getElementById("vmAddMoreBtn");
    const clearBtn = document.getElementById("vmClearBtn");

    // Actions & Status
    const trimRunBtn = document.getElementById("trimRunBtn");
    const trimDownloadBtn = document.getElementById("trimDownloadBtn");
    const trimStatus = document.getElementById("trimStatus");

    // Studio Panels (Adjust Video + Animations)
    const animTabs = document.querySelectorAll(".anim-tab");
    const animGridPanel = document.getElementById("animGridPanel");
    const animZoomPanel = document.getElementById("animZoomPanel");
    const animZoomPreview = document.getElementById("animZoomPreview");
    const animZoomSpeed = document.getElementById("animZoomSpeed");
    const animZoomSpeedVal = document.getElementById("animZoomSpeedVal");
    const studioAdjustPanel = document.getElementById("studioAdjustPanel");
    const studioAnimPanel = document.getElementById("studioAnimPanel");
    const studioAdjustToggle = document.getElementById("studioAdjustToggle");
    const studioAnimToggle = document.getElementById("studioAnimToggle");
    const trimLiveLayout = document.querySelector(".trim-live-layout");
    const studioSidebarToggle = document.getElementById("studioSidebarToggle");

    const adjustmentInputs = {
        brightness: document.getElementById("adjBrightness"),
        contrast: document.getElementById("adjContrast"),
        exposure: document.getElementById("adjExposure"),
        hue: document.getElementById("adjHue"),
        saturation: document.getElementById("adjSaturation"),
        sharpen: document.getElementById("adjSharpen"),
        noise: document.getElementById("adjNoise"),
        blur: document.getElementById("adjBlur"),
        vignette: document.getElementById("adjVignette")
    };
    const adjustmentOutputs = {
        brightness: document.getElementById("adjBrightnessVal"),
        contrast: document.getElementById("adjContrastVal"),
        exposure: document.getElementById("adjExposureVal"),
        hue: document.getElementById("adjHueVal"),
        saturation: document.getElementById("adjSaturationVal"),
        sharpen: document.getElementById("adjSharpenVal"),
        noise: document.getElementById("adjNoiseVal"),
        blur: document.getElementById("adjBlurVal"),
        vignette: document.getElementById("adjVignetteVal")
    };

    const VP_PLAY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
    const VP_PAUSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause"><rect width="4" height="16" x="6" y="4"/><rect width="4" height="16" x="14" y="4"/></svg>`;
    const VOL_2_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    const VOL_1_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-1"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
    const VOL_X_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-x"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>`;
    const FS_ENTER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`;
    const FS_EXIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>`;
    const GRIP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="5" r="1.8"/><circle cx="15" cy="5" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="19" r="1.8"/><circle cx="15" cy="19" r="1.8"/></svg>`;
    const FILM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="2.18"/><line x1="7" x2="7" y1="2" y2="22"/><line x1="17" x2="17" y1="2" y2="22"/><line x1="2" x2="22" y1="12" y2="12"/></svg>`;
    const CLOSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

    const ANIMATION_OPTIONS = {
        in: ["none", "fade", "float", "zoom-in", "ken-burns-in", "drop", "slide", "wipe", "pop", "bounce", "spin", "slide-bounce", "gentle-float"],
        out: ["none", "fade", "float", "zoom-out", "ken-burns-out", "drop", "slide", "wipe", "pop", "bounce", "spin", "slide-bounce", "gentle-float"],
        loop: ["none", "spin", "spin-smooth", "3d-spin", "bounce", "heartbeat", "sway", "3d-sway", "squeezy", "jiggle"]
    };

    const SETTINGS_KEY = "pwt_trim_merge_settings_v1";
    const DB_NAME = "pwt_trim_merge_db_v1";
    const DB_STORE = "clips";
    const LEGACY_MERGE_DB = "pwt_merge_db";
    const LEGACY_MERGE_SETTINGS = "pwt_merge_settings";

    /** @type {Array<{id:string, file:File, url:string, name:string, duration:number, width:number, height:number, trimStart:number, trimEnd:number, trimMode:'extract'|'delete', fadeIn:boolean, fadeOut:boolean, thumbUrl:string}>} */
    let clips = [];
    let activeId = "";
    let trimDuration = 0;
    let trimStartSec = 0;
    let trimEndSec = 0;
    let outputBlob = null;
    let outputFilename = "trimmed_video.mp4";
    let lastExportKey = "";

    let videoMuted = false;
    let videoLastVol = 1;
    let videoAmbientOn = true;
    let videoAmbientTimer = null;
    let videoHideTimer = null;
    let activeJob = null;
    let isRestoring = false;
    let pendingRestoreTime = 0;
    let lastSavedTimeTs = 0;

    let dragState = null;
    let dragResumePlayback = false;
    let thumbsRenderToken = 0;
    let scrubRaf = 0;
    let pendingScrubTime = null;
    let trimToastTimer = 0;
    let draggedIdx = null;
    let dropInsertBeforeIdx = null;
    const TIMELINE_ZOOM_LEVELS = [1, 2, 4, 8, 12];
    let timelineZoomIdx = 0;
    let zoomThumbsTimer = 0;
    let playheadRaf = 0;
    let playheadDrag = null;

    let activeAnimTab = "in";
    const animationState = {
        in: "none",
        out: "none",
        loop: "none",
        zoomDepth: "none",
        zoomSpeed: 1.2
    };

    // --- Helpers ---
    function uid() {
        return `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    }

    function clamp(n, min, max) {
        return Math.min(max, Math.max(min, n));
    }

    function cleanDisplayName(name) {
        if (window.pwtCleanFileName) return window.pwtCleanFileName(name);
        return String(name || "").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_+/g, " ").replace(/\s+/g, " ").trim();
    }

    function titleCaseToken(token) {
        return token.split("-").map((part) => (part ? part[0].toUpperCase() + part.slice(1) : "")).join(" ");
    }

    function trimSetStatus(message, mode = "loading") {
        if (!trimStatus) return;
        trimStatus.textContent = message;
        if (mode === "error") trimStatus.style.color = "#ef4444";
        else if (mode === "success") trimStatus.style.color = "#22c55e";
        else trimStatus.style.color = "";
    }

    function showTrimToast(message, ms = 2200) {
        if (!trimControlsToast) return;
        trimControlsToast.textContent = message;
        trimControlsToast.classList.add("show");
        if (trimToastTimer) clearTimeout(trimToastTimer);
        trimToastTimer = setTimeout(() => trimControlsToast.classList.remove("show"), ms);
    }

    function formatTimelineTime(totalSec) {
        const sec = Math.max(0, Number(totalSec) || 0);
        const minutes = Math.floor(sec / 60);
        const seconds = sec - (minutes * 60);
        return `${String(minutes).padStart(2, "0")}:${seconds.toFixed(1).padStart(4, "0")}`;
    }

    function formatInputTime(totalSec) {
        const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
        const hh = Math.floor(sec / 3600);
        const mm = Math.floor((sec % 3600) / 60);
        const ss = sec % 60;
        if (hh > 0) return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
        return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
    }

    function formatPlayerTime(totalSec) {
        const s = Math.max(0, Math.floor(Number.isFinite(totalSec) ? totalSec : 0));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const r = s % 60;
        if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
        return `${m}:${String(r).padStart(2, "0")}`;
    }

    function parseTrimTime(raw) {
        const value = String(raw || "").trim();
        if (!value) return null;
        if (/^\d+(\.\d+)?$/.test(value)) {
            const sec = Number(value);
            return Number.isFinite(sec) ? sec : NaN;
        }
        const parts = value.split(":");
        if (parts.length !== 2 && parts.length !== 3) return NaN;
        if (!parts.every((p) => /^\d+(\.\d+)?$/.test(p))) return NaN;
        if (parts.length === 2) {
            const mm = Number(parts[0]);
            const ss = Number(parts[1]);
            if (!Number.isFinite(mm) || !Number.isFinite(ss) || ss >= 60) return NaN;
            return (mm * 60) + ss;
        }
        const hh = Number(parts[0]);
        const mm = Number(parts[1]);
        const ss = Number(parts[2]);
        if (!Number.isFinite(hh) || !Number.isFinite(mm) || !Number.isFinite(ss) || mm >= 60 || ss >= 60) return NaN;
        return (hh * 3600) + (mm * 60) + ss;
    }

    function toFfmpegTime(totalSec) {
        const sec = Math.max(0, Number(totalSec) || 0);
        const hh = Math.floor(sec / 3600);
        const mm = Math.floor((sec % 3600) / 60);
        const ss = sec % 60;
        return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${ss.toFixed(3).padStart(6, "0")}`;
    }

    function setRangeProgress(el) {
        if (!el) return;
        const min = Number.isFinite(Number(el.min)) ? Number(el.min) : 0;
        const max = Number.isFinite(Number(el.max)) ? Number(el.max) : 100;
        const val = Number.isFinite(Number(el.value)) ? Number(el.value) : min;
        const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
        el.style.setProperty("--progress", `${pct}%`);
    }

    function getVolSvg(vol, muted) {
        if (muted || !(vol > 0)) return VOL_X_SVG;
        return vol < 0.5 ? VOL_1_SVG : VOL_2_SVG;
    }

    function getActiveClip() {
        return clips.find((c) => c.id === activeId) || clips[0] || null;
    }

    function isClipTrimmed(clip) {
        if (!clip || !(clip.duration > 0)) return false;
        return clip.trimStart > 0.1 || clip.trimEnd < clip.duration - 0.1 || clip.trimMode === "delete" || clip.fadeIn || clip.fadeOut;
    }

    function invalidateExport() {
        outputBlob = null;
        lastExportKey = "";
        if (trimDownloadBtn) trimDownloadBtn.classList.add("hidden");
    }

    function syncActionButtonLabel() {
        if (!trimRunBtn) return;
        if (clips.length >= 2) {
            trimRunBtn.textContent = "Merge & Download Video";
        } else {
            trimRunBtn.textContent = "Trim Video";
        }
        if (trimDownloadBtn) {
            trimDownloadBtn.textContent = clips.length >= 2 ? "Download Merged Video" : "Download Trimmed Video";
        }
    }

    // --- Persistence (IndexedDB + localStorage, with legacy Merger migration) ---
    function readSettings() {
        try {
            const p = JSON.parse(localStorage.getItem(SETTINGS_KEY) || localStorage.getItem(LEGACY_MERGE_SETTINGS) || "{}");
            return p && typeof p === "object" ? p : {};
        } catch (_) {
            return {};
        }
    }

    function writeSettings(patch) {
        try {
            const cur = readSettings();
            Object.assign(cur, patch);
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(cur));
        } catch (_) {}
    }

    function openDb(name = DB_NAME) {
        return new Promise((resolve, reject) => {
            if (typeof indexedDB === "undefined") { reject(new Error("no idb")); return; }
            const req = indexedDB.open(name, 1);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error || new Error("idb error"));
        });
    }

    async function readQueueFromDb(dbName) {
        try {
            const db = await openDb(dbName);
            const rec = await new Promise((resolve, reject) => {
                const tx = db.transaction(DB_STORE, "readonly");
                const r = tx.objectStore(DB_STORE).get("queue");
                r.onsuccess = () => resolve(r.result || null);
                r.onerror = () => reject(r.error);
            });
            db.close();
            return Array.isArray(rec) ? rec : [];
        } catch (_) {
            return [];
        }
    }

    async function saveQueueToDb() {
        if (isRestoring) return;
        try {
            const payload = clips.map((c) => ({
                id: c.id,
                file: c.file,
                name: c.name,
                duration: c.duration,
                width: c.width,
                height: c.height,
                trimStart: c.trimStart,
                trimEnd: c.trimEnd,
                trimMode: c.trimMode,
                fadeIn: Boolean(c.fadeIn),
                fadeOut: Boolean(c.fadeOut)
            }));
            const db = await openDb(DB_NAME);
            await new Promise((resolve, reject) => {
                const tx = db.transaction(DB_STORE, "readwrite");
                if (payload.length) tx.objectStore(DB_STORE).put(payload, "queue");
                else tx.objectStore(DB_STORE).delete("queue");
                tx.oncomplete = resolve;
                tx.onerror = () => reject(tx.error);
            });
            db.close();
            writeSettings({ activeId });
        } catch (_) {}
    }

    function savePlaybackTime(force = false) {
        if (isRestoring || !getActiveClip() || !trimPreview || !trimPreview.src) return;
        const now = performance.now();
        if (!force && now - lastSavedTimeTs < 900) return;
        lastSavedTimeTs = now;
        const cur = Number(trimPreview.currentTime) || 0;
        if (pendingRestoreTime > 0 && cur <= 0) return;
        writeSettings({ videoTime: Math.max(0, cur) });
    }

    // --- Video Adjustments & Animations ---
    function getAdjustValue(key) {
        return Number(adjustmentInputs[key]?.value || 0);
    }

    function hasActiveAdjustments() {
        return Object.keys(adjustmentInputs).some((k) => getAdjustValue(k) !== 0);
    }

    function hasActiveAnimations() {
        return (
            animationState.in !== "none" ||
            animationState.out !== "none" ||
            animationState.loop !== "none" ||
            (animationState.zoomDepth && animationState.zoomDepth !== "none")
        );
    }

    function ensureSharpenKernel() {
        let matrix = document.getElementById("trimSharpenMatrix");
        if (matrix) return matrix;
        const svgNS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("width", "0");
        svg.setAttribute("height", "0");
        svg.setAttribute("aria-hidden", "true");
        svg.style.position = "absolute";
        svg.style.pointerEvents = "none";
        const defs = document.createElementNS(svgNS, "defs");
        const filter = document.createElementNS(svgNS, "filter");
        filter.setAttribute("id", "trimSharpenFilter");
        filter.setAttribute("color-interpolation-filters", "sRGB");
        matrix = document.createElementNS(svgNS, "feConvolveMatrix");
        matrix.setAttribute("id", "trimSharpenMatrix");
        matrix.setAttribute("order", "3");
        matrix.setAttribute("preserveAlpha", "true");
        matrix.setAttribute("kernelMatrix", "0 0 0 0 1 0 0 0 0");
        filter.appendChild(matrix);
        defs.appendChild(filter);
        svg.appendChild(defs);
        document.body.appendChild(svg);
        return matrix;
    }

    function applyPreviewAdjustments() {
        const baseBrightness = getAdjustValue("brightness");
        const baseContrast = getAdjustValue("contrast");
        const exposure = getAdjustValue("exposure");
        const sharpen = getAdjustValue("sharpen");
        const noise = getAdjustValue("noise");
        const vignette = getAdjustValue("vignette");

        const brightness = 1 + (baseBrightness / 100) + (exposure / 180);
        const contrast = 1 + (baseContrast / 100) + (exposure / 260);
        const saturate = 1 + (getAdjustValue("saturation") / 100);
        const hue = getAdjustValue("hue");
        const blurPx = (getAdjustValue("blur") / 100) * 3;

        const filterParts = [
            `brightness(${Math.max(0, brightness).toFixed(3)})`,
            `contrast(${Math.max(0, contrast).toFixed(3)})`,
            `saturate(${Math.max(0, saturate).toFixed(3)})`,
            `hue-rotate(${hue}deg)`,
            `blur(${blurPx.toFixed(2)}px)`
        ];
        if (sharpen > 0) {
            const k = (sharpen / 100) * 1.15;
            const center = 1 + 4 * k;
            const matrix = ensureSharpenKernel();
            matrix.setAttribute("kernelMatrix", `0 ${(-k).toFixed(3)} 0 ${(-k).toFixed(3)} ${center.toFixed(3)} ${(-k).toFixed(3)} 0 ${(-k).toFixed(3)} 0`);
            filterParts.push("url(#trimSharpenFilter)");
        }
        trimPreview.style.filter = filterParts.join(" ");

        if (animZoomPreview) animZoomPreview.style.filter = trimPreview.style.filter;
        if (trimVignetteOverlay) trimVignetteOverlay.style.opacity = String(clamp(vignette / 100, 0, 0.95));
        if (trimNoiseOverlay) trimNoiseOverlay.style.opacity = String(clamp(noise / 115, 0, 0.72));
    }

    function refreshAdjustmentOutputs() {
        Object.keys(adjustmentInputs).forEach((key) => {
            const value = getAdjustValue(key);
            if (adjustmentOutputs[key]) adjustmentOutputs[key].textContent = String(Math.round(value));
        });
        applyPreviewAdjustments();
        invalidateExport();
    }

    function renderAnimationCards() {
        if (!animGridPanel) return;
        const options = ANIMATION_OPTIONS[activeAnimTab] || [];
        animGridPanel.innerHTML = "";
        options.forEach((token) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "anim-card";
            if (animationState[activeAnimTab] === token) btn.classList.add("is-active");
            btn.textContent = titleCaseToken(token);
            btn.addEventListener("click", () => {
                animationState[activeAnimTab] = token;
                invalidateExport();
                renderAnimationCards();
            });
            animGridPanel.appendChild(btn);
        });
    }

    function switchAnimationTab(tab) {
        activeAnimTab = tab;
        animTabs.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.animTab === tab));
        const zoomMode = tab === "zoom";
        animGridPanel?.classList.toggle("hidden", zoomMode);
        animZoomPanel?.classList.toggle("hidden", !zoomMode);
        if (!zoomMode) renderAnimationCards();
    }

    function setStudioPanel(panelName, opts = {}) {
        const normalized = panelName === "adjust" || panelName === "anim" ? panelName : "none";
        const openAdjust = normalized === "adjust";
        const openAnim = normalized === "anim";
        if (studioAdjustPanel) studioAdjustPanel.classList.toggle("is-open", openAdjust);
        if (studioAnimPanel) studioAnimPanel.classList.toggle("is-open", openAnim);
        if (studioAdjustToggle) studioAdjustToggle.setAttribute("aria-expanded", openAdjust ? "true" : "false");
        if (studioAnimToggle) studioAnimToggle.setAttribute("aria-expanded", openAnim ? "true" : "false");
        if (opts.persist !== false) {
            writeSettings({ studioPanel: normalized });
        }
    }

    function setSidebarOpen(isOpen, opts = {}) {
        const open = Boolean(isOpen);
        if (trimLiveLayout) trimLiveLayout.classList.toggle("is-sidebar-collapsed", !open);
        if (studioSidebarToggle) {
            studioSidebarToggle.setAttribute("aria-pressed", open ? "true" : "false");
            const label = open ? "Hide sidebar" : "Show sidebar";
            studioSidebarToggle.setAttribute("aria-label", label);
            studioSidebarToggle.setAttribute("title", label);
        }
        if (opts.persist !== false) {
            writeSettings({ sidebarOpen: open });
        }
    }

    function buildFadeFilters(durationSec, fadeIn, fadeOut) {
        const d = Math.max(0, Number(durationSec) || 0);
        const fadeDur = Math.max(0.2, Math.min(0.8, d / 4));
        const vf = [];
        const af = [];
        if (fadeIn && d > 0.25) {
            vf.push(`fade=t=in:st=0:d=${fadeDur.toFixed(3)}`);
            af.push(`afade=t=in:st=0:d=${fadeDur.toFixed(3)}`);
        }
        if (fadeOut && d > 0.25) {
            const outStart = Math.max(0, d - fadeDur);
            vf.push(`fade=t=out:st=${outStart.toFixed(3)}:d=${fadeDur.toFixed(3)}`);
            af.push(`afade=t=out:st=${outStart.toFixed(3)}:d=${fadeDur.toFixed(3)}`);
        }
        return { vf: vf.join(","), af: af.join(",") };
    }

    function buildAdjustmentVideoFilterChain() {
        const b = getAdjustValue("brightness");
        const c = getAdjustValue("contrast");
        const e = getAdjustValue("exposure");
        const h = getAdjustValue("hue");
        const s = getAdjustValue("saturation");
        const sharpen = getAdjustValue("sharpen");
        const noise = getAdjustValue("noise");
        const blur = getAdjustValue("blur");
        const vignette = getAdjustValue("vignette");

        const filters = [];
        const eqBrightness = clamp(b / 100, -1, 1);
        const eqContrast = clamp(1 + (c / 100), 0, 3);
        const eqGamma = clamp(1 + (e / 200), 0.1, 3);
        if (b !== 0 || c !== 0 || e !== 0) {
            filters.push(`eq=brightness=${eqBrightness.toFixed(3)}:contrast=${eqContrast.toFixed(3)}:gamma=${eqGamma.toFixed(3)}`);
        }
        const sat = clamp(1 + (s / 100), 0, 3);
        if (h !== 0 || sat !== 1) {
            filters.push(`hue=h=${h.toFixed(2)}:s=${sat.toFixed(3)}`);
        }
        if (sharpen > 0) filters.push(`unsharp=5:5:${(sharpen / 50).toFixed(3)}:5:5:0`);
        if (noise > 0) filters.push(`noise=alls=${Math.max(1, Math.round(noise / 2))}:allf=t+u`);
        if (blur > 0) filters.push(`boxblur=${clamp(blur / 30, 0.2, 3).toFixed(3)}:1`);
        if (vignette > 0) filters.push(`vignette=PI/${clamp(20 - (vignette / 6), 4, 20).toFixed(3)}`);
        return filters.join(",");
    }

    function buildAnimationVideoFilters(durationSec) {
        const vf = [];
        const af = [];
        const d = Math.max(0, Number(durationSec) || 0);
        const speed = clamp(Number(animationState.zoomSpeed) || 1.2, 0.4, 3);

        if (animationState.in === "fade" && d > 0.15) {
            const fd = Math.min(speed, Math.max(0.2, d / 3));
            vf.push(`fade=t=in:st=0:d=${fd.toFixed(3)}`);
            af.push(`afade=t=in:st=0:d=${fd.toFixed(3)}`);
        }
        if (animationState.out === "fade" && d > 0.15) {
            const fd = Math.min(speed, Math.max(0.2, d / 3));
            const st = Math.max(0, d - fd);
            vf.push(`fade=t=out:st=${st.toFixed(3)}:d=${fd.toFixed(3)}`);
            af.push(`afade=t=out:st=${st.toFixed(3)}:d=${fd.toFixed(3)}`);
        }
        if (animationState.loop === "spin") vf.push("rotate=0.035*sin(2*PI*t/2.4):c=black@0");
        else if (animationState.loop === "spin-smooth") vf.push("rotate=0.02*sin(2*PI*t/3.6):c=black@0");
        else if (animationState.loop === "sway") vf.push("rotate=0.02*sin(2*PI*t/2.8):c=black@0");
        else if (animationState.loop === "3d-sway") vf.push("rotate=0.028*sin(2*PI*t/2.2):c=black@0");
        else if (animationState.loop === "jiggle") vf.push("rotate=0.017*sin(2*PI*t*4.0):c=black@0");

        const zoomDepth = animationState.zoomDepth;
        if (zoomDepth && zoomDepth !== "none") {
            const zoomMap = { shallow: 1.03, moderate: 1.07, deep: 1.12 };
            const z = zoomMap[zoomDepth] || 1.03;
            vf.push(`scale=iw*${z.toFixed(3)}:ih*${z.toFixed(3)},crop=iw/${z.toFixed(3)}:ih/${z.toFixed(3)}`);
        }
        return { vf: vf.join(","), af: af.join(",") };
    }

    // --- Video Player Ambient & Controls ---
    function clearVideoHideTimer() {
        if (videoHideTimer) { clearTimeout(videoHideTimer); videoHideTimer = null; }
    }

    function showVideoControls() {
        if (!videoShell) return;
        videoShell.classList.remove("vp-controls-hidden");
        clearVideoHideTimer();
        if (!trimPreview || trimPreview.paused || trimPreview.ended) return;
        videoHideTimer = setTimeout(() => {
            if (trimPreview && !trimPreview.paused && !trimPreview.ended) {
                videoShell.classList.add("vp-controls-hidden");
            }
        }, 2500);
    }

    function stopVideoAmbient() {
        if (videoAmbientTimer) { clearInterval(videoAmbientTimer); videoAmbientTimer = null; }
    }

    function drawVideoAmbient(force = false) {
        if (!videoAmbientOn || !trimPreview || !trimPreview.videoWidth || !trimPreview.videoHeight) return;
        if (!force && (trimPreview.paused || trimPreview.ended)) return;
        try {
            if (ambientCanvas) {
                const ctx = ambientCanvas.getContext("2d");
                if (ctx) { ctx.drawImage(trimPreview, 0, 0, ambientCanvas.width, ambientCanvas.height); ambientCanvas.classList.add("is-active"); }
            }
            if (innerAmbientCanvas) {
                const ictx = innerAmbientCanvas.getContext("2d");
                if (ictx) { ictx.drawImage(trimPreview, 0, 0, innerAmbientCanvas.width, innerAmbientCanvas.height); innerAmbientCanvas.classList.add("is-active"); }
            }
        } catch (_) {}
    }

    function syncVideoAmbient() {
        stopVideoAmbient();
        if (!videoShell) return;
        const active = Boolean(videoAmbientOn && trimPreview && trimPreview.src && clips.length > 0);
        videoShell.classList.toggle("has-ambient-on", active);
        if (!active) {
            if (ambientCanvas) ambientCanvas.classList.remove("is-active");
            if (innerAmbientCanvas) innerAmbientCanvas.classList.remove("is-active");
            return;
        }
        drawVideoAmbient(true);
        videoAmbientTimer = setInterval(() => drawVideoAmbient(false), 120);
    }

    // --- Probe Metadata & Thumbnail Strip ---
    function probeClipMeta(clip) {
        return new Promise((resolve) => {
            const v = document.createElement("video");
            v.preload = "metadata";
            v.muted = true;
            v.playsInline = true;
            let done = false;
            const finish = () => {
                if (done) return;
                done = true;
                v.removeAttribute("src");
                try { v.load(); } catch (_) {}
                resolve();
            };
            const timer = setTimeout(finish, 5000);
            v.onloadedmetadata = () => {
                const dur = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 0;
                if (dur > 0) {
                    clip.duration = dur;
                    clip.width = Number(v.videoWidth) || 0;
                    clip.height = Number(v.videoHeight) || 0;
                    if (!clip.trimEnd || clip.trimEnd > dur) clip.trimEnd = dur;
                    if (clip.trimStart >= clip.trimEnd) clip.trimStart = 0;
                }
                try { v.currentTime = Math.min(1, dur * 0.15); } catch (_) { clearTimeout(timer); finish(); }
            };
            v.onseeked = () => {
                try {
                    if (v.videoWidth && v.videoHeight) {
                        const c = document.createElement("canvas");
                        c.width = 96;
                        c.height = 60;
                        const ctx = c.getContext("2d");
                        ctx.drawImage(v, 0, 0, 96, 60);
                        clip.thumbUrl = c.toDataURL("image/jpeg", 0.7);
                    }
                } catch (_) {}
                clearTimeout(timer);
                finish();
            };
            v.onerror = () => { clearTimeout(timer); finish(); };
            v.src = clip.url;
        });
    }

    async function waitForEvent(target, eventName) {
        return new Promise((resolve, reject) => {
            const onDone = () => { cleanup(); resolve(); };
            const onError = () => { cleanup(); reject(new Error(`Failed waiting for ${eventName}`)); };
            const cleanup = () => {
                target.removeEventListener(eventName, onDone);
                target.removeEventListener("error", onError);
            };
            target.addEventListener(eventName, onDone, { once: true });
            target.addEventListener("error", onError, { once: true });
        });
    }

    const THUMB_BANK_COUNT = 48;
    const THUMB_TILE_H = 56;

    function buildProgressiveOrder(total) {
        const order = [];
        const seen = new Set();
        const add = (idx) => {
            if (idx >= 0 && idx < total && !seen.has(idx)) { seen.add(idx); order.push(idx); }
        };
        // Pass 1: 8 evenly spaced keyframes for instant full-strip preview
        const pass1 = 8;
        for (let i = 0; i < pass1; i += 1) {
            add(Math.round((i / (pass1 - 1)) * (total - 1)));
        }
        // Pass 2: progressively halve gaps for smooth zoom-in density
        for (let stride = 4; stride >= 1; stride = Math.floor(stride / 2)) {
            for (let i = 0; i < total; i += stride) add(i);
            if (stride === 1) break;
        }
        return order;
    }

    function findNearestCachedFrame(frames, targetIdx) {
        if (frames[targetIdx]) return frames[targetIdx];
        for (let d = 1; d < frames.length; d += 1) {
            if (targetIdx - d >= 0 && frames[targetIdx - d]) return frames[targetIdx - d];
            if (targetIdx + d < frames.length && frames[targetIdx + d]) return frames[targetIdx + d];
        }
        return null;
    }

    function drawCachedThumbnails(clip) {
        if (!trimThumbs || !trimTrack) return false;
        const bank = clip?._thumbBank;
        if (!bank || !bank.decodedCount) return false;
        const width = clamp(Math.max(300, trimTrack.clientWidth || 900), 300, 4096);
        const height = THUMB_TILE_H;
        if (trimThumbs.width !== width) trimThumbs.width = width;
        if (trimThumbs.height !== height) trimThumbs.height = height;
        const ctx = trimThumbs.getContext("2d");
        if (!ctx) return false;
        ctx.fillStyle = "#19191A";
        ctx.fillRect(0, 0, width, height);

        const tileW = clamp(Math.round(height * (bank.aspect || (16 / 9))), 64, 120);
        const slotCount = Math.max(6, Math.ceil(width / tileW));
        const slotW = width / slotCount;
        for (let i = 0; i < slotCount; i += 1) {
            const ratio = slotCount > 1 ? i / (slotCount - 1) : 0;
            const bankIdx = Math.round(ratio * (bank.count - 1));
            const frame = findNearestCachedFrame(bank.frames, bankIdx);
            if (!frame) continue;
            const x = i * slotW;
            ctx.drawImage(frame, x, 0, slotW + 0.8, height);
            ctx.fillStyle = "rgba(3, 14, 32, 0.14)";
            ctx.fillRect(x + slotW - 1, 0, 1, height);
        }
        return true;
    }

    async function renderTimelineThumbnails() {
        const clip = getActiveClip();
        if (!clip || !clip.url || !trimDuration || !trimThumbs || !trimTrack) return;

        // If already cached (partially or fully), draw immediately with zero loading!
        if (clip._thumbBank?.decodedCount) {
            drawCachedThumbnails(clip);
            if (clip._thumbBank.done || clip._thumbBank.running) return;
        }

        const token = ++thumbsRenderToken;
        const existingBank = clip._thumbBank;
        const bank = existingBank || {
            frames: new Array(THUMB_BANK_COUNT).fill(null),
            count: THUMB_BANK_COUNT,
            aspect: 16 / 9,
            decodedCount: 0,
            done: false,
            running: true
        };
        bank.running = true;
        clip._thumbBank = bank;

        const dur = Math.max(0.01, Number(clip.duration) || trimDuration);
        const sampleVideo = document.createElement("video");
        sampleVideo.preload = "auto";
        sampleVideo.muted = true;
        sampleVideo.playsInline = true;
        sampleVideo.src = clip.url;
        try {
            await waitForEvent(sampleVideo, "loadeddata");
        } catch {
            bank.running = false;
            return;
        }
        if (token !== thumbsRenderToken || getActiveClip()?.id !== clip.id) {
            sampleVideo.src = "";
            bank.running = false;
            return;
        }

        const vw = sampleVideo.videoWidth || 16;
        const vh = sampleVideo.videoHeight || 9;
        bank.aspect = clamp(vw / Math.max(1, vh), 0.75, 2.4);
        const frameW = clamp(Math.round(THUMB_TILE_H * bank.aspect), 64, 128);
        const frameH = THUMB_TILE_H;
        const order = buildProgressiveOrder(bank.count);
        let sincePaint = 0;

        for (let step = 0; step < order.length; step += 1) {
            if (token !== thumbsRenderToken || getActiveClip()?.id !== clip.id) {
                sampleVideo.src = "";
                bank.running = false;
                return;
            }
            const bankIdx = order[step];
            if (bank.frames[bankIdx]) continue;
            const t = (bankIdx / Math.max(1, bank.count - 1)) * Math.max(0.001, dur - 0.05);
            try {
                sampleVideo.currentTime = t;
                await waitForEvent(sampleVideo, "seeked");
            } catch {
                break;
            }
            if (token !== thumbsRenderToken || getActiveClip()?.id !== clip.id) {
                sampleVideo.src = "";
                bank.running = false;
                return;
            }
            const tile = document.createElement("canvas");
            tile.width = frameW;
            tile.height = frameH;
            const tctx = tile.getContext("2d");
            if (tctx) {
                tctx.drawImage(sampleVideo, 0, 0, frameW, frameH);
                bank.frames[bankIdx] = tile;
                bank.decodedCount += 1;
                sincePaint += 1;
            }
            // Paint immediately after pass 1 keyframes, then smoothly every 4 frames
            if (bank.decodedCount <= 8 || sincePaint >= 4 || step === order.length - 1) {
                sincePaint = 0;
                drawCachedThumbnails(clip);
            }
        }
        bank.done = bank.decodedCount >= bank.count;
        bank.running = false;
        sampleVideo.src = "";
        drawCachedThumbnails(clip);
    }

    // --- Timeline & Active Clip Sync ---
    function syncActiveTrimFromClip(clip) {
        if (!clip) {
            trimDuration = 0;
            trimStartSec = 0;
            trimEndSec = 0;
            return;
        }
        trimDuration = Math.max(0, Number(clip.duration) || 0);
        trimStartSec = clamp(Number(clip.trimStart) || 0, 0, trimDuration || 0);
        trimEndSec = trimDuration > 0
            ? clamp(Number(clip.trimEnd) || trimDuration, Math.min(trimDuration, trimStartSec + 0.1), trimDuration)
            : 0;
        if (trimModeDelete && trimModeExtract) {
            const isDel = clip.trimMode === "delete";
            trimModeDelete.checked = isDel;
            trimModeExtract.checked = !isDel;
        }
        if (trimFadeIn) trimFadeIn.checked = Boolean(clip.fadeIn);
        if (trimFadeOut) trimFadeOut.checked = Boolean(clip.fadeOut);
        syncInputsFromRange();
        updateTimelineUI();
        syncClipBar(clip);
    }

    function commitActiveTrimToClip({ seekTo = null, save = true, recordHistory = true } = {}) {
        const clip = getActiveClip();
        if (!clip) return;
        const prevSnap = getTrimSnapshot(clip);
        const nextSnap = {
            trimStart: Math.round(trimStartSec * 100) / 100,
            trimEnd: Math.round(trimEndSec * 100) / 100,
            trimMode: trimModeDelete?.checked ? "delete" : "extract",
            fadeIn: Boolean(trimFadeIn?.checked),
            fadeOut: Boolean(trimFadeOut?.checked)
        };
        if (recordHistory && !snapshotsEqual(prevSnap, nextSnap)) {
            const h = ensureHistory(clip);
            h.past.push(prevSnap);
            if (h.past.length > 40) h.past.shift();
            h.future = [];
        }
        clip.trimStart = nextSnap.trimStart;
        clip.trimEnd = nextSnap.trimEnd;
        clip.trimMode = nextSnap.trimMode;
        clip.fadeIn = nextSnap.fadeIn;
        clip.fadeOut = nextSnap.fadeOut;
        syncHistoryButtons(clip);
        if (seekTo !== null) requestPreviewSeek(seekTo);
        invalidateExport();
        syncClipBar(clip);
        renderQueueList();
        if (save) void saveQueueToDb();
    }

    function syncClipBar(clip = getActiveClip()) {
        if (!clip) return;
        const idx = clips.findIndex((c) => c.id === clip.id);
        if (trimClipTitle) trimClipTitle.textContent = `Clip #${idx + 1}: ${clip.name}`;
        const span = Math.max(0, trimEndSec - trimStartSec);
        if (trimClipLength) {
            const modeLabel = clip.trimMode === "delete" ? "Cut" : "Selected";
            trimClipLength.textContent = `${modeLabel}: ${formatPlayerTime(span)}`;
        }
    }

    function syncInputsFromRange() {
        if (trimStart) trimStart.value = formatInputTime(trimStartSec);
        if (trimEnd) trimEnd.value = formatInputTime(trimEndSec);
    }

    function formatRulerTime(totalSec) {
        const s = Math.max(0, Math.floor(Number(totalSec) || 0));
        const hrs = Math.floor(s / 3600);
        const mins = Math.floor((s % 3600) / 60);
        const secs = s % 60;
        return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    function renderTimelineRuler() {
        if (!trimRuler) return;
        const width = trimRuler.clientWidth || trimTrack?.clientWidth || 1;
        const dur = Math.max(0, trimDuration);
        if (!dur || width < 40) {
            trimRuler.innerHTML = "";
            return;
        }
        const steps = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
        const minLabelGap = 92;
        const pxPerSec = width / dur;
        let majorStep = steps[steps.length - 1];
        for (const st of steps) {
            if (st * pxPerSec >= minLabelGap) { majorStep = st; break; }
        }
        const minorStep = majorStep / 2;
        const frag = document.createDocumentFragment();
        const maxTicks = Math.min(240, Math.floor(dur / minorStep) + 1);
        for (let i = 0; i <= maxTicks; i += 1) {
            const t = i * minorStep;
            if (t > dur + 0.001) break;
            const x = clamp((t / dur) * width, 0, width);
            const isMajor = Math.abs((t / majorStep) - Math.round(t / majorStep)) < 0.01;
            const tick = document.createElement("span");
            tick.className = isMajor ? "trim-ruler-tick major" : "trim-ruler-tick";
            tick.style.left = `${x.toFixed(1)}px`;
            frag.appendChild(tick);
            if (isMajor && x > 6 && x < width - 68) {
                const lbl = document.createElement("span");
                lbl.className = "trim-ruler-label";
                lbl.style.left = `${x.toFixed(1)}px`;
                lbl.textContent = formatRulerTime(t);
                frag.appendChild(lbl);
            }
        }
        trimRuler.innerHTML = "";
        trimRuler.appendChild(frag);
    }

    function updatePlayheadUI(overrideSec) {
        if (!trimPlayhead || !trimTrack) return;
        const width = trimTrack.clientWidth || 1;
        const dur = Math.max(0.001, trimDuration || Number(trimPreview?.duration) || 0);
        const raw = Number.isFinite(overrideSec) ? overrideSec : (Number(trimPreview?.currentTime) || 0);
        const cur = clamp(raw, 0, dur);
        const x = clamp((cur / dur) * width, 0, width);
        trimPlayhead.style.left = `${x.toFixed(1)}px`;
        trimPlayhead.classList.toggle("flip-label", width - x < 92);
        if (trimPlayheadTime) trimPlayheadTime.textContent = formatRulerTime(cur);
    }

    function startPlayheadLoop() {
        if (playheadRaf) return;
        const tick = () => {
            updatePlayheadUI();
            if (trimPreview && !trimPreview.paused && !trimPreview.ended) {
                playheadRaf = requestAnimationFrame(tick);
            } else {
                playheadRaf = 0;
            }
        };
        playheadRaf = requestAnimationFrame(tick);
    }

    function stopPlayheadLoop() {
        if (playheadRaf) {
            cancelAnimationFrame(playheadRaf);
            playheadRaf = 0;
        }
    }

    function updateTimelineUI() {
        if (!trimTrack) return;
        const width = trimTrack.clientWidth || 1;
        const dur = Math.max(0.001, trimDuration);
        const startX = clamp((trimStartSec / dur) * width, 0, width);
        const endX = clamp((trimEndSec / dur) * width, startX, width);
        const hw = (trimHandleStart && trimHandleStart.offsetWidth) ? trimHandleStart.offsetWidth : 14;

        // Place start handle cleanly inside the selection's left edge, end handle cleanly at right edge
        const startLeft = clamp(startX, 0, Math.max(0, width - hw * 2));
        const endLeft = clamp(endX - hw, Math.min(width - hw, startLeft + hw), Math.max(0, width - hw));

        if (trimMaskLeft) trimMaskLeft.style.width = `${Math.max(0, startLeft + 6)}px`;
        if (trimMaskRight) trimMaskRight.style.width = `${Math.max(0, width - (endLeft + hw) + 6)}px`;
        if (trimSelection) {
            trimSelection.style.left = `${Math.max(0, startLeft + hw)}px`;
            trimSelection.style.width = `${Math.max(0, endLeft - (startLeft + hw))}px`;
        }
        if (trimHandleStart) trimHandleStart.style.left = `${startLeft}px`;
        if (trimHandleEnd) trimHandleEnd.style.left = `${endLeft}px`;
        if (trimStartPill) trimStartPill.textContent = formatTimelineTime(trimStartSec);
        if (trimLabelStart) trimLabelStart.textContent = formatTimelineTime(trimStartSec);
        if (trimLabelDuration) trimLabelDuration.textContent = `Selected: ${formatTimelineTime(Math.max(0, trimEndSec - trimStartSec))}`;
        if (trimLabelEnd) trimLabelEnd.textContent = formatTimelineTime(trimEndSec);
        if (trimLengthFloat) {
            const isDel = Boolean(trimModeDelete?.checked);
            const rawLen = Math.max(0, trimEndSec - trimStartSec);
            const outLen = isDel ? Math.max(0, trimDuration - rawLen) : rawLen;
            const hasTrim = Boolean(dragState) || trimStartSec > 0.05 || (trimDuration > 0 && trimEndSec < trimDuration - 0.05);
            trimLengthFloat.style.display = hasTrim ? "" : "none";
            if (hasTrim) {
                trimLengthFloat.textContent = isDel ? `New length: ${formatTimelineTime(outLen)}` : `Selected: ${formatTimelineTime(outLen)}`;
                const floatW = trimLengthFloat.offsetWidth || 110;
                const targetLeft = clamp(startLeft, 4, Math.max(4, width - floatW - 4));
                trimLengthFloat.style.left = `${Math.round(targetLeft)}px`;
            }
        }
        drawClipWaveform(getActiveClip());
        renderTimelineRuler();
        updatePlayheadUI();
    }

    function getTrimSnapshot(clip) {
        return {
            trimStart: Math.round((Number(clip.trimStart) || 0) * 100) / 100,
            trimEnd: Math.round((Number(clip.trimEnd) || 0) * 100) / 100,
            trimMode: clip.trimMode === "delete" ? "delete" : "extract",
            fadeIn: Boolean(clip.fadeIn),
            fadeOut: Boolean(clip.fadeOut)
        };
    }

    function snapshotsEqual(a, b) {
        return a && b && a.trimStart === b.trimStart && a.trimEnd === b.trimEnd &&
            a.trimMode === b.trimMode && a.fadeIn === b.fadeIn && a.fadeOut === b.fadeOut;
    }

    function ensureHistory(clip) {
        if (!clip._history) clip._history = { past: [], future: [] };
        return clip._history;
    }

    function syncHistoryButtons(clip) {
        const h = clip?._history;
        if (trimUndoBtn) trimUndoBtn.disabled = !(h && h.past.length > 0);
        if (trimRedoBtn) trimRedoBtn.disabled = !(h && h.future.length > 0);
    }

    function applyTrimSnapshot(clip, snap) {
        if (!clip || !snap) return;
        clip.trimStart = snap.trimStart;
        clip.trimEnd = snap.trimEnd;
        clip.trimMode = snap.trimMode;
        clip.fadeIn = snap.fadeIn;
        clip.fadeOut = snap.fadeOut;
        trimStartSec = snap.trimStart;
        trimEndSec = snap.trimEnd;
        if (trimModeDelete && trimModeExtract) {
            trimModeDelete.checked = snap.trimMode === "delete";
            trimModeExtract.checked = snap.trimMode !== "delete";
        }
        if (trimFadeIn) trimFadeIn.checked = snap.fadeIn;
        if (trimFadeOut) trimFadeOut.checked = snap.fadeOut;
        syncInputsFromRange();
        updateTimelineUI();
        invalidateExport();
        syncClipBar(clip);
        renderQueueList();
        void saveQueueToDb();
        syncHistoryButtons(clip);
    }

    function undoTrimChange() {
        const clip = getActiveClip();
        if (!clip) return;
        const h = ensureHistory(clip);
        if (!h.past.length) return;
        h.future.push(getTrimSnapshot(clip));
        applyTrimSnapshot(clip, h.past.pop());
    }

    function redoTrimChange() {
        const clip = getActiveClip();
        if (!clip) return;
        const h = ensureHistory(clip);
        if (!h.future.length) return;
        h.past.push(getTrimSnapshot(clip));
        applyTrimSnapshot(clip, h.future.pop());
    }

    function drawClipWaveform(clip) {
        if (!trimWaveform || !trimTrack) return;
        const width = clamp(Math.max(300, trimTrack.clientWidth || 900), 300, 4096);
        const height = 38;
        if (trimWaveform.width !== width) trimWaveform.width = width;
        if (trimWaveform.height !== height) trimWaveform.height = height;
        const ctx = trimWaveform.getContext("2d");
        if (!ctx) return;
        ctx.clearRect(0, 0, width, height);

        const isLight = document.documentElement.getAttribute("data-theme") === "light" ||
            document.body.getAttribute("data-theme") === "light";
        const midY = height / 2;
        const peaks = clip?._waveformPeaks;
        if (!peaks || peaks === "silent" || !peaks.length) {
            ctx.fillStyle = isLight ? "rgba(0, 0, 0, 0.2)" : "rgba(255, 255, 255, 0.2)";
            ctx.fillRect(0, midY - 0.5, width, 1);
            return;
        }
        const barW = 2;
        const gap = 1;
        const step = barW + gap;
        const bars = Math.max(1, Math.floor(width / step));
        ctx.fillStyle = isLight ? "rgba(30, 30, 30, 0.55)" : "rgba(186, 186, 186, 0.72)";
        for (let i = 0; i < bars; i += 1) {
            const pIdx = Math.min(peaks.length - 1, Math.floor((i / bars) * peaks.length));
            const amp = clamp(peaks[pIdx], 0.04, 1);
            const h = Math.max(2, Math.round(amp * (height - 6)));
            ctx.fillRect(i * step, Math.round(midY - h / 2), barW, h);
        }
    }

    async function decodeClipWaveform(clip) {
        if (!clip || !clip.file || clip._waveformPeaks || clip._waveformLoading) {
            drawClipWaveform(clip);
            return;
        }
        clip._waveformLoading = true;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) { clip._waveformPeaks = "silent"; drawClipWaveform(clip); return; }
            const ab = await clip.file.arrayBuffer();
            const ctx = new AudioCtx();
            let decoded;
            try {
                decoded = await ctx.decodeAudioData(ab.slice(0));
            } finally {
                try { await ctx.close(); } catch (_) {}
            }
            const ch0 = decoded.getChannelData(0);
            const ch1 = decoded.numberOfChannels > 1 ? decoded.getChannelData(1) : null;
            const binCount = 512;
            const blockSize = Math.max(1, Math.floor(ch0.length / binCount));
            const peaks = new Float32Array(binCount);
            let maxPeak = 0.001;
            for (let b = 0; b < binCount; b += 1) {
                const start = b * blockSize;
                const end = Math.min(ch0.length, start + blockSize);
                const stride = Math.max(1, Math.floor((end - start) / 64));
                let sum = 0;
                for (let j = start; j < end; j += stride) {
                    const s = ch1 ? (Math.abs(ch0[j]) + Math.abs(ch1[j])) * 0.5 : Math.abs(ch0[j]);
                    if (s > sum) sum = s;
                }
                peaks[b] = sum;
                if (sum > maxPeak) maxPeak = sum;
            }
            for (let b = 0; b < binCount; b += 1) peaks[b] /= maxPeak;
            clip._waveformPeaks = peaks;
        } catch (_) {
            clip._waveformPeaks = "silent";
        } finally {
            clip._waveformLoading = false;
            if (getActiveClip()?.id === clip.id) drawClipWaveform(clip);
        }
    }

    function updatePreviewTimeUI() {
        const dur = Math.max(0, Number(trimPreview.duration) || trimDuration || 0);
        const cur = Math.max(0, Number(trimPreview.currentTime) || 0);
        if (videoSeek && !videoSeek.matches(":active")) {
            videoSeek.value = dur > 0 ? String((cur / dur) * 100) : "0";
            setRangeProgress(videoSeek);
        }
        if (videoTime) videoTime.textContent = `${formatPlayerTime(cur)} / ${formatPlayerTime(dur)}`;
        updatePlayheadUI(cur);
    }

    function requestPreviewSeek(targetSec) {
        if (!getActiveClip()) return;
        pendingScrubTime = clamp(Number(targetSec) || 0, 0, trimDuration || Number(trimPreview.duration) || 0);
        if (scrubRaf) return;
        scrubRaf = requestAnimationFrame(() => {
            scrubRaf = 0;
            const nextTime = pendingScrubTime;
            pendingScrubTime = null;
            if (!Number.isFinite(nextTime)) return;
            const current = Number(trimPreview.currentTime) || 0;
            const delta = Math.abs(current - nextTime);
            if (delta < 0.02) { updatePreviewTimeUI(); return; }
            try {
                if (typeof trimPreview.fastSeek === "function" && delta > 0.2) trimPreview.fastSeek(nextTime);
                else trimPreview.currentTime = nextTime;
            } catch {
                trimPreview.currentTime = nextTime;
            }
            updatePreviewTimeUI();
        });
    }

    function applyInputTimes() {
        if (!trimDuration) return;
        const s = parseTrimTime(trimStart?.value);
        const e = parseTrimTime(trimEnd?.value);
        if (s === null || e === null || Number.isNaN(s) || Number.isNaN(e)) return;
        const cs = clamp(s, 0, trimDuration);
        const ce = clamp(e, 0, trimDuration);
        if (ce <= cs) return;
        trimStartSec = cs;
        trimEndSec = ce;
        updateTimelineUI();
        commitActiveTrimToClip();
    }

    function xToTime(clientX) {
        const rect = trimTrack.getBoundingClientRect();
        const px = clamp(clientX - rect.left, 0, rect.width || 1);
        return (px / Math.max(1, rect.width)) * trimDuration;
    }

    function beginHandleDrag(which, event) {
        if (!trimDuration) return;
        dragResumePlayback = !trimPreview.paused;
        trimPreview.pause();
        dragState = { which, pointerId: event.pointerId };
        event.currentTarget.setPointerCapture(event.pointerId);
    }

    function onHandleMove(event) {
        if (!dragState || !trimDuration) return;
        const minGap = Math.min(0.2, trimDuration / 100);
        const t = xToTime(event.clientX);
        if (dragState.which === "start") trimStartSec = clamp(t, 0, trimEndSec - minGap);
        else trimEndSec = clamp(t, trimStartSec + minGap, trimDuration);
        syncInputsFromRange();
        updateTimelineUI();
        requestPreviewSeek(dragState.which === "start" ? trimStartSec : trimEndSec);
        commitActiveTrimToClip({ save: false });
    }

    function endHandleDrag() {
        if (!dragState) return;
        commitActiveTrimToClip({ save: true });
        if (dragResumePlayback) trimPreview.play().catch(() => {});
        dragResumePlayback = false;
        dragState = null;
    }

    function nudgeHandle(which, deltaSeconds) {
        if (!trimDuration) return;
        const minGap = Math.min(0.2, trimDuration / 100);
        if (which === "start") {
            trimStartSec = clamp(trimStartSec + deltaSeconds, 0, trimEndSec - minGap);
            requestPreviewSeek(trimStartSec);
        } else {
            trimEndSec = clamp(trimEndSec + deltaSeconds, trimStartSec + minGap, trimDuration);
            requestPreviewSeek(trimEndSec);
        }
        syncInputsFromRange();
        updateTimelineUI();
        commitActiveTrimToClip();
    }

    function shouldIgnoreGlobalTrimHotkey(event) {
        const target = event.target;
        if (!(target instanceof Element)) return false;
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return true;
        return target.closest("[contenteditable='true']") !== null;
    }

    // --- Visibility & Clip Selection ---
    function syncVisibility() {
        const hasClips = clips.length > 0;
        if (trimDrop) trimDrop.classList.toggle("hidden", hasClips);
        if (trimPreviewWrap) trimPreviewWrap.classList.toggle("hidden", !hasClips);
        syncActionButtonLabel();
        if (!hasClips) {
            clearVideoHideTimer();
            stopVideoAmbient();
            if (ambientCanvas) ambientCanvas.classList.remove("is-active");
            if (innerAmbientCanvas) innerAmbientCanvas.classList.remove("is-active");
        }
    }

    function selectClip(id, { autoPlay = false, isRestore = false } = {}) {
        const clip = clips.find((c) => c.id === id) || clips[0];
        if (!clip) {
            activeId = "";
            if (trimPreview) { trimPreview.pause(); trimPreview.removeAttribute("src"); trimPreview.load(); }
            if (animZoomPreview) { animZoomPreview.pause(); animZoomPreview.removeAttribute("src"); }
            syncVisibility();
            return;
        }
        const changed = activeId !== clip.id || !trimPreview.src || trimPreview.src !== clip.url;
        activeId = clip.id;
        writeSettings({ activeId });
        syncVisibility();

        if (videoTitle) videoTitle.textContent = clip.name;
        if (changed && trimPreview) {
            trimPreview.src = clip.url;
            if (animZoomPreview) {
                animZoomPreview.src = clip.url;
                animZoomPreview.play().catch(() => {});
            }
            trimPreview.muted = videoMuted;
            trimPreview.volume = videoMuted ? 0 : videoLastVol;
            if (videoVolume) { videoVolume.value = String(trimPreview.volume); setRangeProgress(videoVolume); }
            if (!isRestore) pendingRestoreTime = 0;
            if (videoSeek) { videoSeek.value = "0"; setRangeProgress(videoSeek); }
            if (videoTime) videoTime.textContent = `0:00 / ${formatPlayerTime(clip.duration || 0)}`;
            if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PLAY_SVG;
            syncVideoAmbient();
            showVideoControls();
            applyPreviewAdjustments();
            if (clip.duration > 0) {
                syncActiveTrimFromClip(clip);
                syncHistoryButtons(clip);
                void renderTimelineThumbnails();
                void decodeClipWaveform(clip);
            }
        } else {
            syncActiveTrimFromClip(clip);
        }
        if (autoPlay && trimPreview) trimPreview.play().catch(() => {});
        renderQueueList();
    }

    // --- Rearrangeable Playlist Rendering (mouse + touch pointer drag) ---
    function clearDropIndicators() {
        queueList?.querySelectorAll(".vm-item").forEach((el) => {
            el.classList.remove("drop-before", "drop-after", "is-dragging");
        });
    }

    function reorderClips(fromIdx, insertBeforeIdx) {
        if (fromIdx === null || insertBeforeIdx === null || fromIdx < 0 || fromIdx >= clips.length) return;
        let target = Math.max(0, Math.min(clips.length, insertBeforeIdx));
        if (target === fromIdx || target === fromIdx + 1) return;
        const [moved] = clips.splice(fromIdx, 1);
        if (fromIdx < target) target -= 1;
        clips.splice(target, 0, moved);
        invalidateExport();
        syncClipBar();
        renderQueueList();
        void saveQueueToDb();
    }

    function renderQueueList() {
        if (!queueList) return;
        queueList.textContent = "";
        if (queueCount) queueCount.textContent = `${clips.length} video${clips.length === 1 ? "" : "s"}`;
        syncActionButtonLabel();

        clips.forEach((clip, idx) => {
            const li = document.createElement("li");
            li.className = "vm-item" + (clip.id === activeId ? " is-active" : "");
            li.dataset.idx = String(idx);
            li.draggable = true;

            const handle = document.createElement("span");
            handle.className = "vm-drag-handle";
            handle.title = "Drag to reorder";
            handle.setAttribute("aria-label", "Drag to reorder");
            handle.innerHTML = GRIP_SVG;

            const num = document.createElement("span");
            num.className = "vm-item-num";
            num.textContent = String(idx + 1);

            const thumb = document.createElement("span");
            thumb.className = "vm-thumb";
            if (clip.thumbUrl) {
                const img = document.createElement("img");
                img.src = clip.thumbUrl;
                img.alt = "";
                thumb.appendChild(img);
            } else {
                thumb.innerHTML = FILM_SVG;
            }

            const info = document.createElement("div");
            info.className = "vm-item-info";
            const title = document.createElement("span");
            title.className = "vm-item-title";
            title.textContent = clip.name;
            const meta = document.createElement("span");
            const trimmed = isClipTrimmed(clip);
            meta.className = "vm-item-meta" + (trimmed ? " is-trimmed" : "");
            const flags = [];
            if (clip.trimMode === "delete") flags.push("Cut");
            if (clip.fadeIn || clip.fadeOut) flags.push("Fade");
            if (trimmed) {
                const rangeStr = `${formatPlayerTime(clip.trimStart)} – ${formatPlayerTime(clip.trimEnd)} (${formatPlayerTime(Math.max(0, clip.trimEnd - clip.trimStart))})`;
                meta.textContent = `${flags.length ? flags.join(" · ") + ": " : "Trimmed: "}${rangeStr}`;
            } else {
                meta.textContent = clip.duration > 0 ? formatPlayerTime(clip.duration) : "Loading...";
            }
            info.appendChild(title);
            info.appendChild(meta);

            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "vm-item-remove";
            removeBtn.title = "Remove video";
            removeBtn.setAttribute("aria-label", `Remove ${clip.name}`);
            removeBtn.innerHTML = CLOSE_SVG;
            removeBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                removeClipAt(idx);
            });

            li.addEventListener("click", (e) => {
                if (e.target.closest(".vm-item-remove") || e.target.closest(".vm-drag-handle")) return;
                selectClip(clip.id);
            });

            // Desktop drag & drop
            li.addEventListener("dragstart", (e) => {
                draggedIdx = idx;
                li.classList.add("is-dragging");
                try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(idx)); } catch (_) {}
            });
            li.addEventListener("dragover", (e) => {
                if (draggedIdx === null) return;
                e.preventDefault();
                const rect = li.getBoundingClientRect();
                const before = e.clientY < rect.top + rect.height / 2;
                clearDropIndicators();
                li.classList.toggle("drop-before", before);
                li.classList.toggle("drop-after", !before);
                dropInsertBeforeIdx = before ? idx : idx + 1;
            });
            li.addEventListener("drop", (e) => {
                e.preventDefault();
                const from = draggedIdx;
                const target = dropInsertBeforeIdx;
                draggedIdx = null;
                dropInsertBeforeIdx = null;
                clearDropIndicators();
                reorderClips(from, target);
            });
            li.addEventListener("dragend", () => {
                draggedIdx = null;
                dropInsertBeforeIdx = null;
                clearDropIndicators();
            });

            // Touch pointer drag on handle
            handle.addEventListener("pointerdown", (e) => {
                if (e.pointerType === "mouse") return;
                e.preventDefault();
                draggedIdx = idx;
                li.classList.add("is-dragging");
                try { handle.setPointerCapture(e.pointerId); } catch (_) {}
                const onMove = (me) => {
                    const items = Array.from(queueList.querySelectorAll(".vm-item"));
                    clearDropIndicators();
                    let chosen = null;
                    for (const el of items) {
                        const r = el.getBoundingClientRect();
                        if (me.clientY >= r.top && me.clientY <= r.bottom) {
                            const i = Number(el.dataset.idx);
                            const before = me.clientY < r.top + r.height / 2;
                            el.classList.toggle("drop-before", before);
                            el.classList.toggle("drop-after", !before);
                            chosen = before ? i : i + 1;
                            break;
                        }
                    }
                    if (chosen !== null) dropInsertBeforeIdx = chosen;
                };
                const onUp = () => {
                    handle.removeEventListener("pointermove", onMove);
                    handle.removeEventListener("pointerup", onUp);
                    handle.removeEventListener("pointercancel", onUp);
                    const from = draggedIdx;
                    const target = dropInsertBeforeIdx;
                    draggedIdx = null;
                    dropInsertBeforeIdx = null;
                    clearDropIndicators();
                    reorderClips(from, target);
                };
                handle.addEventListener("pointermove", onMove);
                handle.addEventListener("pointerup", onUp);
                handle.addEventListener("pointercancel", onUp);
            });

            li.appendChild(handle);
            li.appendChild(num);
            li.appendChild(thumb);
            li.appendChild(info);
            li.appendChild(removeBtn);
            queueList.appendChild(li);
        });
    }

    function removeClipAt(idx) {
        const removed = clips[idx];
        if (!removed) return;
        if (activeJob) { activeJob.cancel({ clearStatus: true }); activeJob = null; }
        removed._thumbBank = null;
        removed._waveformPeaks = null;
        try { URL.revokeObjectURL(removed.url); } catch (_) {}
        clips.splice(idx, 1);
        invalidateExport();
        if (!clips.length) {
            activeId = "";
            if (trimPreview) { trimPreview.pause(); trimPreview.removeAttribute("src"); trimPreview.load(); }
            if (animZoomPreview) { animZoomPreview.pause(); animZoomPreview.removeAttribute("src"); }
            trimSetStatus("");
            writeSettings({ activeId: "", videoTime: 0 });
        } else if (removed.id === activeId) {
            selectClip(clips[Math.min(idx, clips.length - 1)].id);
        }
        syncVisibility();
        renderQueueList();
        void saveQueueToDb();
    }

    function clearAllClips() {
        if (activeJob) { activeJob.cancel({ clearStatus: true }); activeJob = null; }
        clips.forEach((c) => { c._thumbBank = null; c._waveformPeaks = null; try { URL.revokeObjectURL(c.url); } catch (_) {} });
        clips = [];
        activeId = "";
        pendingRestoreTime = 0;
        invalidateExport();
        if (trimPreview) { trimPreview.pause(); trimPreview.removeAttribute("src"); trimPreview.load(); }
        if (animZoomPreview) { animZoomPreview.pause(); animZoomPreview.removeAttribute("src"); }
        if (trimFile) trimFile.value = "";
        trimSetStatus("");
        syncVisibility();
        renderQueueList();
        writeSettings({ activeId: "", videoTime: 0 });
        void saveQueueToDb();
    }

    async function addFiles(list) {
        const valid = Array.from(list || []).filter((f) => f && (f.type.startsWith("video/") || /\.(mp4|webm|mov|mkv|avi|m4v|ogv)$/i.test(f.name || "")));
        if (!valid.length) {
            trimSetStatus("Please choose valid video file(s).", "error");
            return;
        }
        const hadNone = clips.length === 0;
        const added = valid.map((file) => ({
            id: uid(),
            file,
            url: URL.createObjectURL(file),
            name: cleanDisplayName(file.name) || "Video",
            duration: 0,
            width: 0,
            height: 0,
            trimStart: 0,
            trimEnd: 0,
            trimMode: "extract",
            fadeIn: false,
            fadeOut: false,
            thumbUrl: ""
        }));
        clips.push(...added);
        invalidateExport();
        if (hadNone) {
            selectClip(added[0].id);
            trimSetStatus(`Loaded: ${added[0].name}`);
        } else {
            syncVisibility();
            renderQueueList();
            trimSetStatus(`Added ${added.length} video${added.length === 1 ? "" : "s"} (${clips.length} total).`);
        }

        await Promise.all(added.map((c) => probeClipMeta(c)));
        const active = getActiveClip();
        if (active) syncActiveTrimFromClip(active);
        renderQueueList();
        void saveQueueToDb();
    }

    // --- Modern Video Player Events ---
    function toggleVideoPlay() {
        if (!trimPreview || !trimPreview.src) return;
        const clip = getActiveClip();
        if (trimPreview.paused || trimPreview.ended) {
            if (clip && clip.duration > 0 && clip.trimMode !== "delete") {
                if (trimPreview.currentTime < trimStartSec - 0.05 || trimPreview.currentTime >= trimEndSec - 0.1) {
                    trimPreview.currentTime = trimStartSec;
                }
            }
            trimPreview.play().catch(() => {});
        } else {
            trimPreview.pause();
        }
    }

    videoPlayBtn?.addEventListener("click", toggleVideoPlay);
    trimPreview?.addEventListener("click", () => {
        if (window.innerWidth > 520 && videoShell?.classList.contains("vp-controls-hidden")) {
            showVideoControls();
            return;
        }
        toggleVideoPlay();
    });

    trimPreview?.addEventListener("loadedmetadata", async () => {
        const clip = getActiveClip();
        const vw = Number(trimPreview.videoWidth) || 16;
        const vh = Number(trimPreview.videoHeight) || 9;
        videoShell?.style.setProperty("--vm-video-aspect", `${vw} / ${vh}`);
        const dur = Number.isFinite(trimPreview.duration) && trimPreview.duration > 0 ? trimPreview.duration : 0;
        if (clip && dur > 0) {
            clip.duration = dur;
            clip.width = vw;
            clip.height = vh;
            if (!clip.trimEnd || clip.trimEnd > dur) clip.trimEnd = dur;
            if (clip.trimStart >= clip.trimEnd) clip.trimStart = 0;
            syncActiveTrimFromClip(clip);
            renderQueueList();
        }
        if (pendingRestoreTime > 0 && dur > 0) {
            const target = Math.min(dur - 0.1, pendingRestoreTime);
            pendingRestoreTime = 0;
            if (target > 0) trimPreview.currentTime = target;
        }
        updatePreviewTimeUI();
        drawVideoAmbient(true);
        await renderTimelineThumbnails();
    });

    trimPreview?.addEventListener("play", () => {
        if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PAUSE_SVG;
        syncVideoAmbient();
        showVideoControls();
        startPlayheadLoop();
    });
    trimPreview?.addEventListener("pause", () => {
        if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PLAY_SVG;
        stopVideoAmbient();
        showVideoControls();
        stopPlayheadLoop();
        updatePlayheadUI();
        savePlaybackTime(true);
    });
    trimPreview?.addEventListener("ended", () => {
        const clip = getActiveClip();
        if (!trimPreview.loop && clip && clips.length > 1) {
            const idx = clips.findIndex((c) => c.id === clip.id);
            if (idx >= 0 && idx < clips.length - 1) {
                selectClip(clips[idx + 1].id, { autoPlay: true });
                return;
            }
        }
        if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PLAY_SVG;
        stopVideoAmbient();
        showVideoControls();
    });
    trimPreview?.addEventListener("seeked", () => {
        drawVideoAmbient(true);
        savePlaybackTime(true);
    });
    trimPreview?.addEventListener("timeupdate", () => {
        const clip = getActiveClip();
        if (clip && !trimPreview.paused && clip.duration > 0 && clip.trimMode !== "delete" && trimEndSec > trimStartSec && trimEndSec < clip.duration - 0.1 && trimPreview.currentTime >= trimEndSec) {
            if (trimPreview.loop) {
                trimPreview.currentTime = trimStartSec;
            } else if (clips.length > 1) {
                const idx = clips.findIndex((c) => c.id === clip.id);
                if (idx >= 0 && idx < clips.length - 1) {
                    selectClip(clips[idx + 1].id, { autoPlay: true });
                    return;
                }
                trimPreview.pause();
            } else {
                trimPreview.currentTime = trimStartSec;
            }
        }
        updatePreviewTimeUI();
        drawVideoAmbient(false);
        savePlaybackTime(false);
    });

    if (videoShell) {
        ["mousemove", "pointermove", "pointerdown", "touchstart"].forEach((ev) => {
            videoShell.addEventListener(ev, showVideoControls, { passive: true });
        });
        videoShell.addEventListener("mouseleave", () => {
            if (trimPreview && !trimPreview.paused && !trimPreview.ended && window.innerWidth > 520) {
                clearVideoHideTimer();
                videoShell.classList.add("vp-controls-hidden");
            }
        });
    }

    videoCloseBtn?.addEventListener("click", () => {
        const idx = clips.findIndex((c) => c.id === activeId);
        if (idx >= 0) removeClipAt(idx);
    });

    videoSeek?.addEventListener("input", () => {
        setRangeProgress(videoSeek);
        const dur = Math.max(0, Number(trimPreview.duration) || trimDuration || 0);
        if (dur > 0) requestPreviewSeek((Number(videoSeek.value) / 100) * dur);
        showVideoControls();
    });

    videoMuteBtn?.addEventListener("click", () => {
        videoMuted = !videoMuted;
        const v = videoMuted ? 0 : (videoLastVol > 0 ? videoLastVol : 1);
        if (trimPreview) { trimPreview.muted = videoMuted; trimPreview.volume = v; }
        if (videoVolume) { videoVolume.value = String(v); setRangeProgress(videoVolume); }
        videoMuteBtn.innerHTML = getVolSvg(v, videoMuted);
        writeSettings({ videoVolume: videoLastVol, videoMuted });
        showVideoControls();
    });

    if (videoVolume) {
        setRangeProgress(videoVolume);
        videoVolume.addEventListener("input", () => {
            const v = clamp(Number(videoVolume.value) || 0, 0, 1);
            videoMuted = v === 0;
            if (v > 0) videoLastVol = v;
            if (trimPreview) { trimPreview.muted = videoMuted; trimPreview.volume = v; }
            if (videoMuteBtn) videoMuteBtn.innerHTML = getVolSvg(v, videoMuted);
            setRangeProgress(videoVolume);
            writeSettings({ videoVolume: videoLastVol, videoMuted });
            showVideoControls();
        });
    }

    videoLoopBtn?.addEventListener("click", () => {
        if (!trimPreview) return;
        trimPreview.loop = !trimPreview.loop;
        videoLoopBtn.classList.toggle("is-on", trimPreview.loop);
        videoLoopBtn.setAttribute("aria-pressed", trimPreview.loop ? "true" : "false");
        videoLoopBtn.title = trimPreview.loop ? "Loop On" : "Loop Off";
        writeSettings({ videoLoop: trimPreview.loop });
        showVideoControls();
    });

    videoAmbientBtn?.addEventListener("click", () => {
        videoAmbientOn = !videoAmbientOn;
        videoAmbientBtn.classList.toggle("is-on", videoAmbientOn);
        videoAmbientBtn.setAttribute("aria-pressed", videoAmbientOn ? "true" : "false");
        videoAmbientBtn.title = videoAmbientOn ? "Ambient Mode On" : "Ambient Mode Off";
        syncVideoAmbient();
        writeSettings({ videoAmbient: videoAmbientOn });
        showVideoControls();
    });

    videoFsBtn?.addEventListener("click", () => {
        if (!videoShell) return;
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if (fsEl) {
            if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
            else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        } else {
            if (videoShell.requestFullscreen) videoShell.requestFullscreen().catch(() => {});
            else if (videoShell.webkitRequestFullscreen) videoShell.webkitRequestFullscreen();
            else if (trimPreview?.webkitEnterFullscreen) trimPreview.webkitEnterFullscreen();
        }
        showVideoControls();
    });

    ["fullscreenchange", "webkitfullscreenchange"].forEach((ev) => {
        document.addEventListener(ev, () => {
            const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
            if (videoFsBtn) videoFsBtn.innerHTML = isFs ? FS_EXIT_SVG : FS_ENTER_SVG;
        });
    });

    // --- File Input, Dropzone & Queue Controls ---
    trimDrop?.addEventListener("click", () => trimFile?.click());
    trimDrop?.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); trimFile?.click(); } });
    ["dragenter", "dragover"].forEach((n) => trimDrop?.addEventListener(n, (e) => { e.preventDefault(); trimDrop.classList.add("is-dragover"); }));
    ["dragleave", "dragend", "drop"].forEach((n) => trimDrop?.addEventListener(n, (e) => { e.preventDefault(); trimDrop.classList.remove("is-dragover"); }));
    trimDrop?.addEventListener("drop", (e) => { void addFiles(e.dataTransfer?.files || []); });
    addMoreBtn?.addEventListener("click", () => trimFile?.click());
    clearBtn?.addEventListener("click", clearAllClips);
    trimFile?.addEventListener("change", () => {
        if (trimFile.files && trimFile.files.length) {
            void addFiles(trimFile.files);
            trimFile.value = "";
        }
    });

    // --- Trim Controls & Studio Events ---
    trimStart?.addEventListener("change", applyInputTimes);
    trimEnd?.addEventListener("change", applyInputTimes);
    setStartBtn?.addEventListener("click", () => {
        if (!trimDuration) return;
        const minGap = Math.min(0.2, trimDuration / 100);
        trimStartSec = clamp(trimPreview.currentTime || 0, 0, Math.max(0, trimEndSec - minGap));
        syncInputsFromRange();
        updateTimelineUI();
        commitActiveTrimToClip();
    });
    setEndBtn?.addEventListener("click", () => {
        if (!trimDuration) return;
        const minGap = Math.min(0.2, trimDuration / 100);
        trimEndSec = clamp(trimPreview.currentTime || 0, Math.min(trimDuration, trimStartSec + minGap), trimDuration);
        syncInputsFromRange();
        updateTimelineUI();
        commitActiveTrimToClip();
    });
    trimResetBtn?.addEventListener("click", () => {
        if (!trimDuration) return;
        trimStartSec = 0;
        trimEndSec = trimDuration;
        if (trimModeExtract) trimModeExtract.checked = true;
        if (trimModeDelete) trimModeDelete.checked = false;
        if (trimFadeIn) trimFadeIn.checked = false;
        if (trimFadeOut) trimFadeOut.checked = false;
        syncInputsFromRange();
        updateTimelineUI();
        commitActiveTrimToClip({ seekTo: 0 });
    });
    [trimModeExtract, trimModeDelete, trimFadeIn, trimFadeOut].forEach((el) => {
        el?.addEventListener("change", () => commitActiveTrimToClip());
    });

    Object.keys(adjustmentInputs).forEach((key) => {
        adjustmentInputs[key]?.addEventListener("input", refreshAdjustmentOutputs);
    });
    animTabs.forEach((btn) => btn.addEventListener("click", () => switchAnimationTab(btn.dataset.animTab || "in")));
    animZoomPanel?.addEventListener("click", (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;
        const depth = target.getAttribute("data-zoom-depth");
        if (!depth) return;
        animationState.zoomDepth = depth;
        invalidateExport();
        animZoomPanel.querySelectorAll("[data-zoom-depth]").forEach((node) => {
            node.classList.toggle("is-active", node.getAttribute("data-zoom-depth") === depth);
        });
    });
    animZoomSpeed?.addEventListener("input", () => {
        animationState.zoomSpeed = Number(animZoomSpeed.value) || 1.2;
        if (animZoomSpeedVal) animZoomSpeedVal.textContent = `${animationState.zoomSpeed.toFixed(1)}s`;
        invalidateExport();
    });

    studioAdjustToggle?.addEventListener("click", () => {
        const isOpen = studioAdjustPanel?.classList.contains("is-open");
        setStudioPanel(isOpen ? "none" : "adjust");
    });
    studioAnimToggle?.addEventListener("click", () => {
        const isOpen = studioAnimPanel?.classList.contains("is-open");
        setStudioPanel(isOpen ? "none" : "anim");
    });
    studioSidebarToggle?.addEventListener("click", () => {
        const isOpen = !trimLiveLayout?.classList.contains("is-sidebar-collapsed");
        setSidebarOpen(!isOpen);
    });

    function setTimelineZoom(nextIdx, opts = {}) {
        const idx = clamp(Math.round(Number(nextIdx) || 0), 0, TIMELINE_ZOOM_LEVELS.length - 1);
        const zoom = TIMELINE_ZOOM_LEVELS[idx];
        const prevDur = Math.max(0.001, trimDuration || 1);
        let anchorRatio = 0.5;
        if (trimTrackViewport && trimTrack && trimTrack.clientWidth > 0 && trimDuration > 0) {
            const curT = Number(trimPreview?.currentTime) || 0;
            if (curT > 0 && curT <= trimDuration) {
                anchorRatio = clamp(curT / prevDur, 0, 1);
            } else {
                const centerPx = trimTrackViewport.scrollLeft + trimTrackViewport.clientWidth / 2;
                anchorRatio = clamp(centerPx / trimTrack.clientWidth, 0, 1);
            }
        }
        timelineZoomIdx = idx;
        if (trimZoomStage) {
            trimZoomStage.style.width = zoom === 1 ? "100%" : `${zoom * 100}%`;
        } else if (trimTrack) {
            trimTrack.style.width = zoom === 1 ? "100%" : `${zoom * 100}%`;
        }
        if (trimZoomSlider) {
            trimZoomSlider.value = String(idx);
            const pct = (idx / (TIMELINE_ZOOM_LEVELS.length - 1)) * 100;
            trimZoomSlider.style.setProperty("--zoom-pct", `${pct}%`);
            trimZoomSlider.parentElement?.style.setProperty("--zoom-pct", `${pct}%`);
            trimZoomSlider.title = `Timeline zoom: ${zoom}\u00d7`;
        }
        if (trimZoomOutBtn) trimZoomOutBtn.disabled = idx <= 0;
        if (trimZoomInBtn) trimZoomInBtn.disabled = idx >= TIMELINE_ZOOM_LEVELS.length - 1;
        if (opts.persist !== false) {
            writeSettings({ timelineZoomIdx: idx });
        }
        updateTimelineUI();
        if (trimTrackViewport && trimTrack && opts.keepCenter !== false) {
            const nextWidth = trimTrack.clientWidth || trimTrackViewport.clientWidth;
            trimTrackViewport.scrollLeft = Math.max(0, anchorRatio * nextWidth - trimTrackViewport.clientWidth / 2);
        }
        if (opts.rerenderThumbs !== false && trimDuration) {
            if (zoomThumbsTimer) { clearTimeout(zoomThumbsTimer); zoomThumbsTimer = 0; }
            const clip = getActiveClip();
            if (!drawCachedThumbnails(clip)) {
                void renderTimelineThumbnails();
            }
        }
    }

    trimZoomSlider?.addEventListener("input", () => setTimelineZoom(trimZoomSlider.value));
    trimZoomOutBtn?.addEventListener("click", () => setTimelineZoom(timelineZoomIdx - 1));
    trimZoomInBtn?.addEventListener("click", () => setTimelineZoom(timelineZoomIdx + 1));
    trimTrackViewport?.addEventListener("wheel", (e) => {
        if (!e.ctrlKey && !e.altKey) return;
        e.preventDefault();
        setTimelineZoom(timelineZoomIdx + (e.deltaY < 0 ? 1 : -1));
    }, { passive: false });

    function beginPlayheadScrub(event) {
        if (!trimDuration) return;
        event.preventDefault();
        playheadDrag = { pointerId: event.pointerId };
        trimPlayhead?.classList.add("is-dragging");
        try { event.currentTarget?.setPointerCapture?.(event.pointerId); } catch (_) {}
        const t = xToTime(event.clientX);
        updatePlayheadUI(t);
        requestPreviewSeek(t);
    }

    function movePlayheadScrub(event) {
        if (!playheadDrag || !trimDuration) return;
        const t = xToTime(event.clientX);
        updatePlayheadUI(t);
        requestPreviewSeek(t);
    }

    function endPlayheadScrub() {
        if (!playheadDrag) return;
        playheadDrag = null;
        trimPlayhead?.classList.remove("is-dragging");
        updatePlayheadUI();
    }

    trimRuler?.addEventListener("pointerdown", beginPlayheadScrub);
    trimPlayheadKnob?.addEventListener("pointerdown", beginPlayheadScrub);
    trimUndoBtn?.addEventListener("click", undoTrimChange);
    trimRedoBtn?.addEventListener("click", redoTrimChange);
    trimRuler?.addEventListener("pointermove", (e) => {
        if (!trimHoverGuide || !trimTrack || !trimDuration || e.pointerType === "touch" || playheadDrag || dragState) {
            trimHoverGuide?.classList.remove("is-visible");
            return;
        }
        const rect = trimTrack.getBoundingClientRect();
        const px = clamp(e.clientX - rect.left, 0, rect.width || 1);
        const t = (px / Math.max(1, rect.width)) * trimDuration;
        trimHoverGuide.style.left = `${px.toFixed(1)}px`;
        if (trimHoverTime) trimHoverTime.textContent = formatRulerTime(t);
        trimHoverGuide.classList.toggle("align-left", px < 42);
        trimHoverGuide.classList.toggle("align-right", rect.width - px < 42);
        trimHoverGuide.classList.add("is-visible");
    });
    trimRuler?.addEventListener("pointerleave", () => {
        trimHoverGuide?.classList.remove("is-visible");
    });
    window.addEventListener("pointermove", movePlayheadScrub);
    window.addEventListener("pointerup", endPlayheadScrub);
    window.addEventListener("pointercancel", endPlayheadScrub);
    window.addEventListener("keydown", (event) => {
        if (!getActiveClip() || shouldIgnoreGlobalTrimHotkey(event)) return;
        const mod = event.ctrlKey || event.metaKey;
        if (!mod) return;
        const k = event.key.toLowerCase();
        if (k === "z" && !event.shiftKey) { event.preventDefault(); undoTrimChange(); }
        else if ((k === "z" && event.shiftKey) || k === "y") { event.preventDefault(); redoTrimChange(); }
    });

    // Timeline handle dragging & keyboard shortcuts
    trimHandleStart?.addEventListener("pointerdown", (e) => beginHandleDrag("start", e));
    trimHandleEnd?.addEventListener("pointerdown", (e) => beginHandleDrag("end", e));
    trimHandleStart?.addEventListener("keydown", (event) => {
        const step = event.shiftKey ? 1 : 0.1;
        if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") { event.preventDefault(); nudgeHandle("start", -step); }
        else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") { event.preventDefault(); nudgeHandle("start", step); }
    });
    trimHandleEnd?.addEventListener("keydown", (event) => {
        const step = event.shiftKey ? 1 : 0.1;
        if (event.key === "ArrowUp" || event.key.toLowerCase() === "w") { event.preventDefault(); nudgeHandle("end", step); }
        else if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") { event.preventDefault(); nudgeHandle("end", -step); }
    });
    window.addEventListener("keydown", (event) => {
        if (!getActiveClip() || !trimDuration || shouldIgnoreGlobalTrimHotkey(event)) return;
        const key = event.key.toLowerCase();
        const step = event.shiftKey ? 1 : 0.1;
        if (key === "a") { event.preventDefault(); nudgeHandle("start", -step); }
        else if (key === "d") { event.preventDefault(); nudgeHandle("start", step); }
        else if (key === "w") { event.preventDefault(); nudgeHandle("end", step); }
        else if (key === "s") { event.preventDefault(); nudgeHandle("end", -step); }
    });
    trimHandleStart?.addEventListener("focus", () => showTrimToast("Start handle: use A / D (Shift = bigger step)"));
    trimHandleEnd?.addEventListener("focus", () => showTrimToast("End handle: use W / S (Shift = bigger step)"));
    window.addEventListener("pointermove", onHandleMove);
    window.addEventListener("pointerup", endHandleDrag);
    window.addEventListener("resize", () => {
        updateTimelineUI();
        if (trimDuration) {
            const clip = getActiveClip();
            if (!drawCachedThumbnails(clip)) void renderTimelineThumbnails();
        }
    });

    // --- Export Helpers (Single Trim OR Multi-Clip Merge) ---
    function getExportKey() {
        const adj = Object.keys(adjustmentInputs).map((k) => getAdjustValue(k)).join(",");
        const anim = `${animationState.in}|${animationState.out}|${animationState.loop}|${animationState.zoomDepth}|${animationState.zoomSpeed}`;
        const clipKey = clips.map((c) => `${c.file.name}|${c.file.size}|${c.trimStart.toFixed(2)}-${c.trimEnd.toFixed(2)}|${c.trimMode}|${c.fadeIn ? 1 : 0}|${c.fadeOut ? 1 : 0}`).join("::");
        return `${clipKey}##${adj}##${anim}`;
    }

    function triggerDownload() {
        if (!outputBlob) return;
        const url = URL.createObjectURL(outputBlob);
        const a = document.createElement("a");
        a.href = url;
        a.download = outputFilename;
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    }

    async function exportSingleClip(job, ffmpeg, clip, ts, tempFiles) {
        const ext = window.MediaFfmpeg.extFromName(clip.file.name, "mp4");
        const inName = `in_${ts}.${ext}`;
        const outName = `trim_${ts}.mp4`;
        tempFiles.push(inName, outName);

        const total = clip.duration || Math.max(clip.trimEnd, clip.trimStart);
        const startSec = clamp(clip.trimStart || 0, 0, total);
        const endSec = clamp(clip.trimEnd || total, startSec, total);
        const mode = clip.trimMode === "delete" ? "delete" : "extract";
        if (endSec <= startSec) throw new Error("End time must be greater than start time.");

        job.setStage("Preparing video...");
        await window.MediaFfmpeg.writeFile(ffmpeg, inName, clip.file);
        if (job.isCancelled()) return null;

        let outDur = endSec - startSec;
        if (mode === "delete") {
            if (startSec <= 0 && endSec >= total) throw new Error("Delete range covers entire video.");
            if (startSec <= 0) outDur = Math.max(0, total - endSec);
            else if (endSec >= total) outDur = Math.max(0, startSec);
            else outDur = Math.max(0, total - (endSec - startSec));
        }
        job.setExpectedDuration(outDur);
        job.setStage("Processing... 0%");

        if (mode === "extract") {
            await ffmpeg.exec([
                "-y", "-ss", toFfmpegTime(startSec), "-to", toFfmpegTime(endSec),
                "-i", inName,
                "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23",
                "-c:a", "aac", "-movflags", "+faststart",
                outName
            ]);
        } else if (startSec <= 0) {
            await ffmpeg.exec([
                "-y", "-ss", toFfmpegTime(endSec), "-i", inName,
                "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23",
                "-c:a", "aac", "-movflags", "+faststart",
                outName
            ]);
        } else if (endSec >= total) {
            await ffmpeg.exec([
                "-y", "-ss", "00:00:00.000", "-to", toFfmpegTime(startSec), "-i", inName,
                "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23",
                "-c:a", "aac", "-movflags", "+faststart",
                outName
            ]);
        } else {
            const filter = [
                `[0:v]trim=0:${startSec.toFixed(3)},setpts=PTS-STARTPTS[v0]`,
                `[0:a]atrim=0:${startSec.toFixed(3)},asetpts=PTS-STARTPTS[a0]`,
                `[0:v]trim=start=${endSec.toFixed(3)}:end=${total.toFixed(3)},setpts=PTS-STARTPTS[v1]`,
                `[0:a]atrim=start=${endSec.toFixed(3)}:end=${total.toFixed(3)},asetpts=PTS-STARTPTS[a1]`,
                `[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]`
            ].join(";");
            await ffmpeg.exec([
                "-y", "-i", inName,
                "-filter_complex", filter,
                "-map", "[v]", "-map", "[a]",
                "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23",
                "-c:a", "aac", "-movflags", "+faststart",
                outName
            ]);
        }
        if (job.isCancelled()) return null;

        const fades = buildFadeFilters(outDur, clip.fadeIn, clip.fadeOut);
        const adjustments = hasActiveAdjustments() ? buildAdjustmentVideoFilterChain() : "";
        const animations = hasActiveAnimations() ? buildAnimationVideoFilters(outDur) : { vf: "", af: "" };
        const finalVf = [fades.vf, adjustments, animations.vf].filter(Boolean).join(",");
        const finalAf = [fades.af, animations.af].filter(Boolean).join(",");

        let resultName = outName;
        if (finalVf || finalAf) {
            const styledOut = `styled_${ts}.mp4`;
            tempFiles.push(styledOut);
            job.setStage("Applying adjustments...");
            const styleArgs = ["-y", "-i", outName];
            if (finalVf) styleArgs.push("-vf", finalVf);
            if (finalAf) styleArgs.push("-af", finalAf);
            styleArgs.push("-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-c:a", "aac", "-movflags", "+faststart", styledOut);
            await ffmpeg.exec(styleArgs);
            if (job.isCancelled()) return null;
            resultName = styledOut;
        }
        job.setStage("Finalizing output...");
        const bytes = await window.MediaFfmpeg.readFile(ffmpeg, resultName);
        if (job.isCancelled()) return null;
        const base = window.MediaFfmpeg.baseFromName(clip.file.name, "video");
        return {
            blob: new Blob([bytes.buffer], { type: "video/mp4" }),
            filename: `${base}_trimmed.mp4`,
            message: `Done: ${mode === "extract" ? "Extracted selected" : "Deleted selected"} clip ready.`
        };
    }

    async function exportMergedClips(job, ffmpeg, ts, tempFiles, abortCtrl) {
        const listName = `concat_${ts}.txt`;
        const outName = `merged_${ts}.mp4`;
        tempFiles.push(listName, outName);

        job.setStage("Preparing videos...");
        const inNames = [];
        for (let i = 0; i < clips.length; i += 1) {
            if (job.isCancelled()) return null;
            const clip = clips[i];
            const ext = window.MediaFfmpeg.extFromName(clip.file.name, "mp4");
            const inName = `in_${i}_${ts}.${ext}`;
            inNames.push(inName);
            tempFiles.push(inName);
            await window.MediaFfmpeg.writeFile(ffmpeg, inName, clip.file);
        }
        if (job.isCancelled()) return null;

        const needsSpecialClipEdit = clips.some((c) => c.trimMode === "delete" || c.fadeIn || c.fadeOut);
        let fastOk = false;

        if (!needsSpecialClipEdit) {
            const fastNames = [];
            let allFastOk = true;
            job.setStage("Fast trimming & merging...");
            for (let i = 0; i < clips.length; i += 1) {
                if (job.isCancelled()) return null;
                const clip = clips[i];
                const trimmed = clip.duration > 0 && (clip.trimStart > 0.1 || clip.trimEnd < clip.duration - 0.1);
                if (!trimmed) { fastNames.push(inNames[i]); continue; }
                const fastSeg = `fast_${i}_${ts}.mp4`;
                tempFiles.push(fastSeg);
                const start = Math.max(0, clip.trimStart || 0);
                const end = clip.duration > 0 ? Math.min(clip.duration, clip.trimEnd || clip.duration) : 0;
                const len = end > start ? end - start : 0;
                const args = ["-y"];
                if (start > 0.05) args.push("-ss", toFfmpegTime(start));
                args.push("-i", inNames[i]);
                if (len > 0.05) args.push("-t", toFfmpegTime(len));
                args.push("-c", "copy", "-avoid_negative_ts", "make_zero", fastSeg);
                try {
                    const rc = await ffmpeg.exec(args);
                    if (rc === 0) fastNames.push(fastSeg);
                    else { allFastOk = false; break; }
                } catch (err) {
                    if (job.isTerminateError(err)) return null;
                    allFastOk = false;
                    break;
                }
            }
            if (allFastOk && fastNames.length === clips.length) {
                await ffmpeg.writeFile(listName, new TextEncoder().encode(fastNames.map((n) => `file '${n}'`).join("\n")));
                try {
                    const rc = await ffmpeg.exec(["-y", "-f", "concat", "-safe", "0", "-i", listName, "-c", "copy", "-movflags", "+faststart", outName]);
                    if (rc === 0) {
                        const check = await window.MediaFfmpeg.readFile(ffmpeg, outName);
                        if (check && check.byteLength > 1024) fastOk = true;
                    }
                } catch (err) {
                    if (job.isTerminateError(err)) return null;
                }
            }
        }

        if (!fastOk) {
            const baseW = clips[0].width > 0 ? clips[0].width : 1280;
            const baseH = clips[0].height > 0 ? clips[0].height : 720;
            const scaleRatio = baseW > 1280 ? 1280 / baseW : 1;
            const targetW = Math.max(2, Math.round((baseW * scaleRatio) / 2) * 2);
            const targetH = Math.max(2, Math.round((baseH * scaleRatio) / 2) * 2);
            const baseVf = `scale=${targetW}:${targetH}:force_original_aspect_ratio=decrease,pad=${targetW}:${targetH}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30`;
            const normNames = [];
            const canGpu = Boolean(window.MediaGpuEngine && window.MediaGpuEngine.isSupported());

            for (let i = 0; i < clips.length; i += 1) {
                if (job.isCancelled()) return null;
                const clip = clips[i];
                const segName = `seg_${i}_${ts}.mp4`;
                normNames.push(segName);
                tempFiles.push(segName);

                const total = clip.duration || 0;
                const start = Math.max(0, clip.trimStart || 0);
                const end = total > 0 ? Math.min(total, clip.trimEnd || total) : 0;
                const trimmed = total > 0 && (start > 0.1 || end < total - 0.1);
                const len = end > start ? end - start : total;
                const fades = buildFadeFilters(clip.trimMode === "delete" ? Math.max(0, total - (end - start)) : len, clip.fadeIn, clip.fadeOut);
                const canUseGpuForClip = canGpu && clip.trimMode !== "delete" && !fades.vf && !fades.af;
                let gpuDone = false;

                if (canUseGpuForClip) {
                    try {
                        job.setStage(`Processing clip ${i + 1}/${clips.length} (GPU)... 0%`);
                        const gpuRes = await window.MediaGpuEngine.normalizeClip(clip.file, {
                            width: targetW,
                            height: targetH,
                            start,
                            end: trimmed ? end : 0,
                            hasAudio: true,
                            signal: abortCtrl.signal,
                            onProgress: (p) => {
                                if (!job.isCancelled()) {
                                    job.setStage(`Processing clip ${i + 1}/${clips.length} (GPU)... ${Math.min(99, Math.round(p * 100))}%`);
                                }
                            }
                        });
                        if (job.isCancelled()) return null;
                        await ffmpeg.writeFile(segName, new Uint8Array(gpuRes.buffer));
                        gpuDone = true;
                    } catch (gpuErr) {
                        if (job.isCancelled() || gpuErr?.name === "AbortError") return null;
                    }
                }

                if (!gpuDone) {
                    job.setStage(`Re-encoding clip ${i + 1}/${clips.length} (CPU)...`);
                    const clipVf = [baseVf, fades.vf].filter(Boolean).join(",");
                    const clipAfArgs = fades.af ? ["-af", fades.af] : [];

                    if (clip.trimMode === "delete" && start > 0.05 && end < total - 0.05) {
                        const filter = [
                            `[0:v]trim=0:${start.toFixed(3)},setpts=PTS-STARTPTS,${clipVf}[v0]`,
                            `[0:a]atrim=0:${start.toFixed(3)},asetpts=PTS-STARTPTS[a0]`,
                            `[0:v]trim=start=${end.toFixed(3)}:end=${total.toFixed(3)},setpts=PTS-STARTPTS,${clipVf}[v1]`,
                            `[0:a]atrim=start=${end.toFixed(3)}:end=${total.toFixed(3)},asetpts=PTS-STARTPTS[a1]`,
                            `[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]`
                        ].join(";");
                        await ffmpeg.exec([
                            "-y", "-i", inNames[i], "-filter_complex", filter,
                            "-map", "[v]", "-map", "[a]",
                            "-c:v", "libx264", "-preset", "ultrafast", "-crf", "25", "-pix_fmt", "yuv420p",
                            "-c:a", "aac", "-ar", "44100", "-ac", "2", "-b:a", "128k",
                            segName
                        ]);
                    } else {
                        const trimArgs = [];
                        if (clip.trimMode === "delete" && start <= 0.05) trimArgs.push("-ss", toFfmpegTime(end));
                        else if (clip.trimMode === "delete" && end >= total - 0.05) trimArgs.push("-to", toFfmpegTime(start));
                        else {
                            if (start > 0.05) trimArgs.push("-ss", toFfmpegTime(start));
                            if (trimmed && len > 0.05) trimArgs.push("-t", toFfmpegTime(len));
                        }
                        let rc = 1;
                        try {
                            rc = await ffmpeg.exec([
                                "-y", ...trimArgs, "-i", inNames[i],
                                "-vf", clipVf, ...clipAfArgs,
                                "-c:v", "libx264", "-preset", "ultrafast", "-crf", "25", "-pix_fmt", "yuv420p",
                                "-c:a", "aac", "-ar", "44100", "-ac", "2", "-b:a", "128k",
                                segName
                            ]);
                        } catch (segErr) {
                            if (job.isTerminateError(segErr)) return null;
                            rc = 1;
                        }
                        if (rc !== 0) {
                            await ffmpeg.exec([
                                "-y", "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
                                ...trimArgs, "-i", inNames[i],
                                "-map", "1:v:0", "-map", "0:a:0", "-shortest",
                                "-vf", clipVf,
                                "-c:v", "libx264", "-preset", "ultrafast", "-crf", "25", "-pix_fmt", "yuv420p",
                                "-c:a", "aac", "-ar", "44100", "-ac", "2", "-b:a", "128k",
                                segName
                            ]);
                        }
                    }
                }
                try { await ffmpeg.deleteFile(inNames[i]); } catch (_) {}
            }
            if (job.isCancelled()) return null;
            job.setStage("Combining clips...");
            await ffmpeg.writeFile(listName, new TextEncoder().encode(normNames.map((n) => `file '${n}'`).join("\n")));
            await ffmpeg.exec(["-y", "-f", "concat", "-safe", "0", "-i", listName, "-c", "copy", "-movflags", "+faststart", outName]);
        }
        if (job.isCancelled()) return null;

        let resultName = outName;
        const totalOutDur = clips.reduce((acc, c) => {
            const d = c.duration || 0;
            const span = Math.max(0, (c.trimEnd || d) - (c.trimStart || 0));
            return acc + (c.trimMode === "delete" ? Math.max(0, d - span) : span);
        }, 0);
        const adjustments = hasActiveAdjustments() ? buildAdjustmentVideoFilterChain() : "";
        const animations = hasActiveAnimations() ? buildAnimationVideoFilters(totalOutDur) : { vf: "", af: "" };
        const finalVf = [adjustments, animations.vf].filter(Boolean).join(",");
        if (finalVf || animations.af) {
            const styledOut = `merged_styled_${ts}.mp4`;
            tempFiles.push(styledOut);
            job.setStage("Applying adjustments...");
            const styleArgs = ["-y", "-i", outName];
            if (finalVf) styleArgs.push("-vf", finalVf);
            if (animations.af) styleArgs.push("-af", animations.af);
            styleArgs.push("-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-c:a", "aac", "-movflags", "+faststart", styledOut);
            await ffmpeg.exec(styleArgs);
            if (job.isCancelled()) return null;
            resultName = styledOut;
        }

        job.setStage("Finalizing output...");
        const bytes = await window.MediaFfmpeg.readFile(ffmpeg, resultName);
        if (job.isCancelled()) return null;
        return {
            blob: new Blob([bytes.buffer], { type: "video/mp4" }),
            filename: "merged_video.mp4",
            message: "Downloaded merged video."
        };
    }

    trimRunBtn?.addEventListener("click", async () => {
        if (!clips.length) {
            trimSetStatus("Load one or more videos first.", "error");
            return;
        }
        const key = getExportKey();
        if (outputBlob && lastExportKey === key) {
            triggerDownload();
            trimSetStatus(`Downloaded ${clips.length >= 2 ? "merged" : "trimmed"} video.`, "success");
            return;
        }

        trimDownloadBtn?.classList.add("hidden");
        const totalExpectedDur = clips.reduce((acc, c) => {
            const d = c.duration || 0;
            const span = Math.max(0, (c.trimEnd || d) - (c.trimStart || 0));
            return acc + (c.trimMode === "delete" ? Math.max(0, d - span) : span);
        }, 0);
        const abortCtrl = new AbortController();
        const job = window.MediaFfmpeg.createProcessingJob({
            statusEl: trimStatus,
            setStatus: trimSetStatus,
            disableEls: [trimRunBtn],
            expectedDuration: totalExpectedDur,
            onCancel: () => abortCtrl.abort()
        });
        activeJob = job;
        const ts = Date.now();
        const tempFiles = [];

        job.start("Loading processor...");
        try {
            const ffmpeg = await window.MediaFfmpeg.ensureLoaded((p) => job.onLoadProgress(p));
            if (job.isCancelled()) return;
            job.bindFfmpeg(ffmpeg);

            const res = clips.length === 1
                ? await exportSingleClip(job, ffmpeg, clips[0], ts, tempFiles)
                : await exportMergedClips(job, ffmpeg, ts, tempFiles, abortCtrl);
            if (!res || job.isCancelled()) return;

            outputBlob = res.blob;
            outputFilename = res.filename;
            lastExportKey = key;
            trimDownloadBtn?.classList.remove("hidden");
            if (clips.length >= 2) triggerDownload();
            trimSetStatus(res.message, "success");
        } catch (err) {
            if (job.isTerminateError(err)) return;
            trimSetStatus(`Failed: ${err.message || "Unknown error"}`, "error");
        } finally {
            await job.finish(tempFiles);
            if (activeJob === job) activeJob = null;
        }
    });

    trimDownloadBtn?.addEventListener("click", triggerDownload);

    window.addEventListener("pagehide", () => savePlaybackTime(true));
    window.addEventListener("beforeunload", () => {
        savePlaybackTime(true);
        clips.forEach((c) => { c._thumbBank = null; c._waveformPeaks = null; try { URL.revokeObjectURL(c.url); } catch (_) {} });
    });

    // --- Restore State (including legacy Video Merger IndexedDB queue!) ---
    async function restoreState() {
        isRestoring = true;
        try {
            const s = readSettings();
            if (typeof s.videoVolume === "number" && Number.isFinite(s.videoVolume)) videoLastVol = clamp(s.videoVolume, 0, 1);
            if (typeof s.videoMuted === "boolean") videoMuted = s.videoMuted;
            if (typeof s.videoLoop === "boolean" && trimPreview) {
                trimPreview.loop = s.videoLoop;
                if (videoLoopBtn) {
                    videoLoopBtn.classList.toggle("is-on", trimPreview.loop);
                    videoLoopBtn.setAttribute("aria-pressed", trimPreview.loop ? "true" : "false");
                    videoLoopBtn.title = trimPreview.loop ? "Loop On" : "Loop Off";
                }
            }
            if (typeof s.videoAmbient === "boolean") {
                videoAmbientOn = s.videoAmbient;
                if (videoAmbientBtn) {
                    videoAmbientBtn.classList.toggle("is-on", videoAmbientOn);
                    videoAmbientBtn.setAttribute("aria-pressed", videoAmbientOn ? "true" : "false");
                    videoAmbientBtn.title = videoAmbientOn ? "Ambient Mode On" : "Ambient Mode Off";
                }
            }
            const vVol = videoMuted ? 0 : videoLastVol;
            if (videoVolume) { videoVolume.value = String(vVol); setRangeProgress(videoVolume); }
            if (videoMuteBtn) videoMuteBtn.innerHTML = getVolSvg(vVol, videoMuted);
            pendingRestoreTime = typeof s.videoTime === "number" && s.videoTime > 0 ? s.videoTime : 0;

            let saved = await readQueueFromDb(DB_NAME);
            if (!saved.length) {
                // One-time seamless migration from old Video Merger storage
                saved = await readQueueFromDb(LEGACY_MERGE_DB);
            }
            if (saved.length) {
                clips = saved
                    .filter((r) => r && r.file && typeof r.file.size === "number")
                    .map((r) => ({
                        id: r.id || uid(),
                        file: r.file,
                        url: URL.createObjectURL(r.file),
                        name: cleanDisplayName(r.name || r.file.name) || "Video",
                        duration: Number(r.duration) || 0,
                        width: Number(r.width) || 0,
                        height: Number(r.height) || 0,
                        trimStart: Math.max(0, Number(r.trimStart) || 0),
                        trimEnd: Math.max(0, Number(r.trimEnd) || Number(r.duration) || 0),
                        trimMode: r.trimMode === "delete" ? "delete" : "extract",
                        fadeIn: Boolean(r.fadeIn),
                        fadeOut: Boolean(r.fadeOut),
                        thumbUrl: ""
                    }));
                if (clips.length) {
                    const pick = (s.activeId && clips.some((c) => c.id === s.activeId)) ? s.activeId : clips[0].id;
                    selectClip(pick, { isRestore: true });
                    void Promise.all(clips.map((c) => probeClipMeta(c))).then(() => {
                        const active = getActiveClip();
                        if (active) syncActiveTrimFromClip(active);
                        renderQueueList();
                    });
                }
            }
        } finally {
            isRestoring = false;
        }
    }

    if (typeof MutationObserver !== "undefined") {
        new MutationObserver(() => drawClipWaveform(getActiveClip()))
            .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    }
    // Init UI (restore persisted sidebar & studio panel choices)
    const initialSettings = readSettings();
    const initialPanel = (initialSettings.studioPanel === "adjust" || initialSettings.studioPanel === "anim" || initialSettings.studioPanel === "none")
        ? initialSettings.studioPanel
        : "adjust";
    const initialSidebarOpen = initialSettings.sidebarOpen !== false;
    const initialZoomIdx = Number.isFinite(Number(initialSettings.timelineZoomIdx))
        ? clamp(Math.round(Number(initialSettings.timelineZoomIdx)), 0, TIMELINE_ZOOM_LEVELS.length - 1)
        : 0;
    switchAnimationTab("in");
    renderAnimationCards();
    refreshAdjustmentOutputs();
    setStudioPanel(initialPanel, { persist: false });
    setSidebarOpen(initialSidebarOpen, { persist: false });
    setTimelineZoom(initialZoomIdx, { rerenderThumbs: false, keepCenter: false, persist: false });
    syncVisibility();
    void restoreState();
})();
