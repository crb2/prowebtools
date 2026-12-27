(function () {
    function getScriptBaseUrl() {
        try {
            const src = document.currentScript?.src;
            if (src) return new URL("./", src);
        } catch (_) { }
        try {
            const tag = document.querySelector('script[src$="media-ffmpeg.js"], script[src*="/media-ffmpeg.js"]');
            const src = tag?.getAttribute("src");
            if (src) return new URL("./", new URL(src, window.location.href));
        } catch (_) { }
        return new URL("./", window.location.href);
    }

    const LOCAL_FFMPEG_DIR = new URL("vendor/ffmpeg/", getScriptBaseUrl()).href.replace(/\/$/, "");

    function hasRuntime() {
        return Boolean(window.FFmpegWASM && window.FFmpegWASM.FFmpeg);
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

    async function toBlobURL(path, mime) {
        const res = await fetch(path);
        if (!res.ok) throw new Error(`Failed to fetch ${path} (${res.status})`);
        const buf = await res.arrayBuffer();
        return URL.createObjectURL(new Blob([buf], { type: mime }));
    }

    async function ensureScripts() {
        if (hasRuntime()) return;
        const scriptSources = [
            `${LOCAL_FFMPEG_DIR}/ffmpeg.js`,
            "https://unpkg.com/@ffmpeg/ffmpeg@0.12.15/dist/umd/ffmpeg.js",
            "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.15/dist/umd/ffmpeg.js"
        ];
        let lastError = null;
        for (const src of scriptSources) {
            try {
                await loadScript(src);
                if (hasRuntime()) return;
            } catch (err) {
                lastError = err;
            }
        }
        throw lastError || new Error("Unable to load ffmpeg runtime script.");
    }

    function bindProgress(ffmpeg, onProgress) {
        if (!ffmpeg) return;
        if (window.__mediaFfmpegProgressHandler && typeof ffmpeg.off === "function") {
            try { ffmpeg.off("progress", window.__mediaFfmpegProgressHandler); } catch (_) {}
        }
        window.__mediaFfmpegProgressHandler = null;
        if (typeof onProgress === "function") {
            const handler = ({ progress }) => {
                const raw = Number(progress);
                if (!Number.isFinite(raw)) return;
                const pct = Math.max(0, Math.min(100, Math.round(raw * 100)));
                onProgress(pct);
            };
            window.__mediaFfmpegProgressHandler = handler;
            ffmpeg.on("progress", handler);
        }
    }

    async function ensureLoaded(onProgress) {
        if (window.__mediaFfmpegLoaded && window.__mediaFfmpegInstance) {
            bindProgress(window.__mediaFfmpegInstance, onProgress);
            return window.__mediaFfmpegInstance;
        }

        await ensureScripts();
        const { FFmpeg } = window.FFmpegWASM;
        const ffmpeg = new FFmpeg();

        bindProgress(ffmpeg, onProgress);

        const coreBases = [
            { url: LOCAL_FFMPEG_DIR, remote: false },
            { url: "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd", remote: true },
            { url: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd", remote: true }
        ];

        let loaded = false;
        let lastError = null;

        for (const entry of coreBases) {
            try {
                if (entry.remote) {
                    const coreURL = await toBlobURL(`${entry.url}/ffmpeg-core.js`, "text/javascript");
                    const wasmURL = await toBlobURL(`${entry.url}/ffmpeg-core.wasm`, "application/wasm");
                    await ffmpeg.load({ coreURL, wasmURL });
                } else {
                    await ffmpeg.load({
                        coreURL: `${entry.url}/ffmpeg-core.js`,
                        wasmURL: `${entry.url}/ffmpeg-core.wasm`
                    });
                }
                loaded = true;
                break;
            } catch (err) {
                lastError = err;
            }
        }

        if (!loaded) throw lastError || new Error("Unable to load ffmpeg core files.");

        window.__mediaFfmpegLoaded = true;
        window.__mediaFfmpegInstance = ffmpeg;
        return ffmpeg;
    }

    function extFromName(name, fallback) {
        const m = /\.([a-z0-9]+)$/i.exec(name || "");
        return m ? m[1].toLowerCase() : (fallback || "dat");
    }

    function baseFromName(name, fallback) {
        const n = String(name || fallback || "output");
        const last = n.lastIndexOf(".");
        return (last > 0 ? n.slice(0, last) : n).replace(/[\\/:*?"<>|]/g, "").trim() || "output";
    }

    const CANCEL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

    function parseTimeSec(line) {
        const m = /time=(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)/.exec(String(line || ""));
        if (!m) return -1;
        return (Number(m[1]) * 3600) + (Number(m[2]) * 60) + Number(m[3]);
    }

    function formatTime(sec) {
        const s = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const r = s % 60;
        if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
        return `${m}:${String(r).padStart(2, "0")}`;
    }

    function terminate(ffmpeg) {
        const inst = ffmpeg || window.__mediaFfmpegInstance;
        if (inst && typeof inst.terminate === "function") {
            try { inst.terminate(); } catch (_) {}
        }
        window.__mediaFfmpegLoaded = false;
        window.__mediaFfmpegInstance = null;
        window.__mediaFfmpegProgressHandler = null;
    }

    async function cleanupFiles(ffmpeg, names) {
        if (!ffmpeg || typeof ffmpeg.deleteFile !== "function") return;
        for (const name of (names || [])) {
            if (!name) continue;
            try { await ffmpeg.deleteFile(name); } catch (_) {}
        }
    }

    function ensureProcessingRow(statusEl) {
        if (!statusEl) return { row: null, cancelBtn: null };
        let row = statusEl.closest(".pwt-processing-row");
        if (!row) {
            row = document.createElement("div");
            row.className = "pwt-processing-row";
            if (statusEl.parentNode) {
                statusEl.parentNode.insertBefore(row, statusEl);
                row.appendChild(statusEl);
            }
        }
        let cancelBtn = row.querySelector(".pwt-cancel-btn");
        if (!cancelBtn) {
            cancelBtn = document.createElement("button");
            cancelBtn.type = "button";
            cancelBtn.className = "pwt-cancel-btn hidden";
            cancelBtn.title = "Cancel processing";
            cancelBtn.setAttribute("aria-label", "Cancel processing");
            cancelBtn.innerHTML = CANCEL_SVG;
            row.appendChild(cancelBtn);
        }
        return { row, cancelBtn };
    }

    function createProcessingJob(options = {}) {
        const statusEl = options.statusEl || null;
        const setStatusFn = typeof options.setStatus === "function"
            ? options.setStatus
            : (msg) => { if (statusEl) statusEl.textContent = msg; };
        const disableEls = Array.isArray(options.disableEls) ? options.disableEls.filter(Boolean) : [];
        const labelPrefix = options.labelPrefix || "Processing...";
        const { row, cancelBtn } = ensureProcessingRow(statusEl);

        let expectedDur = Number.isFinite(options.expectedDuration) && options.expectedDuration > 0
            ? options.expectedDuration
            : 0;
        let cancelled = false;
        let activeFfmpeg = null;
        let logHandler = null;
        let lastPct = -1;
        let lastUiTs = 0;

        function setUiActive(active) {
            const on = Boolean(active);
            if (row) row.classList.toggle("is-processing", on);
            if (cancelBtn) cancelBtn.classList.toggle("hidden", !on);
            for (const el of disableEls) el.disabled = on;
        }

        function emitProgress(pct, currentSec = -1) {
            if (cancelled) return;
            const clamped = Math.max(0, Math.min(99, Math.round(pct)));
            const now = performance.now();
            if (clamped === lastPct && now - lastUiTs < 500) return;
            lastPct = clamped;
            lastUiTs = now;
            if (currentSec >= 0 && expectedDur > 0) {
                setStatusFn(`${labelPrefix} ${clamped}% (${formatTime(Math.min(currentSec, expectedDur))} / ${formatTime(expectedDur)})`);
            } else {
                setStatusFn(`${labelPrefix} ${clamped}%`);
            }
        }

        function onCancelClick() {
            cancel({ clearStatus: false });
        }

        function cancel(opts = {}) {
            if (cancelled) return;
            cancelled = true;
            const inst = activeFfmpeg || window.__mediaFfmpegInstance;
            activeFfmpeg = null;
            terminate(inst);
            if (cancelBtn) cancelBtn.removeEventListener("click", onCancelClick);
            setUiActive(false);
            setStatusFn(opts.clearStatus ? "" : "Processing cancelled.");
            if (typeof options.onCancel === "function") options.onCancel();
        }

        function start(initialText = "Loading processor...") {
            cancelled = false;
            lastPct = -1;
            lastUiTs = 0;
            if (cancelBtn) cancelBtn.addEventListener("click", onCancelClick);
            setUiActive(true);
            setStatusFn(initialText);
        }

        function bindFfmpeg(ffmpeg) {
            activeFfmpeg = ffmpeg;
            if (ffmpeg && typeof ffmpeg.on === "function") {
                logHandler = ({ message }) => {
                    if (cancelled) return;
                    const sec = parseTimeSec(message);
                    if (sec >= 0 && expectedDur > 0) {
                        emitProgress((sec / expectedDur) * 100, sec);
                    } else if (sec > 0) {
                        const now = performance.now();
                        if (now - lastUiTs >= 400) {
                            lastUiTs = now;
                            setStatusFn(`${labelPrefix} (${formatTime(sec)})`);
                        }
                    }
                };
                ffmpeg.on("log", logHandler);
            }
        }

        return {
            row,
            cancelBtn,
            start,
            bindFfmpeg,
            cancel,
            isCancelled: () => cancelled,
            isTerminateError: (err) => cancelled || /terminate/i.test(String((err && err.message) || err)),
            setExpectedDuration(sec) {
                expectedDur = Number.isFinite(sec) && sec > 0 ? sec : 0;
            },
            onLoadProgress(p) {
                if (!cancelled && p > 0 && lastPct < p) emitProgress(p);
            },
            setStage(msg) {
                if (!cancelled) setStatusFn(msg);
            },
            async finish(tempFiles = []) {
                if (cancelBtn) cancelBtn.removeEventListener("click", onCancelClick);
                if (!cancelled) {
                    if (activeFfmpeg && logHandler && typeof activeFfmpeg.off === "function") {
                        try { activeFfmpeg.off("log", logHandler); } catch (_) {}
                    }
                    await cleanupFiles(activeFfmpeg, tempFiles);
                }
                logHandler = null;
                activeFfmpeg = null;
                setUiActive(false);
            }
        };
    }

    window.MediaFfmpeg = {
        ensureLoaded,
        extFromName,
        baseFromName,
        parseTimeSec,
        formatTime,
        terminate,
        cleanupFiles,
        ensureProcessingRow,
        createProcessingJob,
        async writeFile(ffmpeg, name, file) {
            await ffmpeg.writeFile(name, new Uint8Array(await file.arrayBuffer()));
        },
        async readFile(ffmpeg, name) {
            return await ffmpeg.readFile(name);
        }
    };
})();
