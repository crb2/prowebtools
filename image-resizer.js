(() => {
    const irFile = document.getElementById("irFile");
    const irDrop = document.getElementById("irDrop");
    const irToolbar = document.getElementById("irToolbar");
    const irWorkspace = document.getElementById("irWorkspace");
    const irSourceThumb = document.getElementById("irSourceThumb");
    const irSourceName = document.getElementById("irSourceName");
    const irSourceMeta = document.getElementById("irSourceMeta");
    const irChangeBtn = document.getElementById("irChangeBtn");
    const irClearBtn = document.getElementById("irClearBtn");

    const irWidth = document.getElementById("irWidth");
    const irHeight = document.getElementById("irHeight");
    const irLockBtn = document.getElementById("irLockBtn");
    const irSwapBtn = document.getElementById("irSwapBtn");
    const irScale = document.getElementById("irScale");
    const irScaleVal = document.getElementById("irScaleVal");
    const irPresets = document.getElementById("irPresets");
    const irFitRow = document.getElementById("irFitRow");
    const irFitGroup = document.getElementById("irFitGroup");
    const irFormatGroup = document.getElementById("irFormatGroup");
    const irQualityWrap = document.getElementById("irQualityWrap");
    const irQuality = document.getElementById("irQuality");
    const irQualityVal = document.getElementById("irQualityVal");
    const irUpscaleNote = document.getElementById("irUpscaleNote");

    const irRunBtn = document.getElementById("irRunBtn");
    const irDownloadBtn = document.getElementById("irDownloadBtn");
    const irStatus = document.getElementById("irStatus");

    const irPreviewStage = document.getElementById("irPreviewStage");
    const irPreview = document.getElementById("irPreview");
    const irDragCanvas = document.getElementById("irDragCanvas");
    const irCenterBtn = document.getElementById("irCenterBtn");
    const irPanHint = document.getElementById("irPanHint");
    const irStatDims = document.getElementById("irStatDims");
    const irStatSize = document.getElementById("irStatSize");
    const irStatDelta = document.getElementById("irStatDelta");
    const irLiveBadge = document.getElementById("irLiveBadge");

    if (!irFile || !irDrop || !irWidth || !irHeight) return;

    const SETTINGS_KEY = "pwt_ir_settings_v1";

    const PRESETS = [
        { id: "orig", label: "Orig", type: "scale", value: 100 },
        { id: "p75", label: "75%", type: "scale", value: 75 },
        { id: "p50", label: "50%", type: "scale", value: 50 },
        { id: "p25", label: "25%", type: "scale", value: 25 },
        { id: "720p", label: "720p", type: "box", w: 1280, h: 720, flip: true },
        { id: "1080p", label: "1080p", type: "box", w: 1920, h: 1080, flip: true },
        { id: "1440p", label: "1440p", type: "box", w: 2560, h: 1440, flip: true },
        { id: "4k", label: "4K", type: "box", w: 3840, h: 2160, flip: true },
        { id: "yt", label: "YT Thumb", type: "exact", w: 1280, h: 720 },
        { id: "ig", label: "IG Post", type: "exact", w: 1080, h: 1080 },
        { id: "story", label: "Story 9:16", type: "exact", w: 1080, h: 1920 }
    ];

    const state = {
        img: null,
        name: "",
        origBytes: 0,
        origW: 0,
        origH: 0,
        origUrl: "",
        targetW: 0,
        targetH: 0,
        lockRatio: true,
        fitMode: "cover", // "cover" | "contain" | "stretch"
        panX: 0.5, // 0..1 normalized position inside crop (cover) or frame (contain)
        panY: 0.5,
        format: "image/jpeg", // "image/png" | "image/jpeg" | "image/webp"
        quality: 90,
        activePreset: "orig",
        outBlob: null,
        outUrl: ""
    };

    let renderToken = 0;
    let renderTimer = null;
    let statusTimer = null;
    let dragState = null;
    let dragRaf = 0;

    function isPanAllowed() {
        if (!state.img || !state.origW || !state.origH || !state.targetW || !state.targetH) return false;
        const origRatio = state.origW / Math.max(1, state.origH);
        const targetRatio = state.targetW / Math.max(1, state.targetH);
        const ratioMismatch = Math.abs(origRatio - targetRatio) > 0.02;
        return ratioMismatch && state.fitMode !== "stretch";
    }

    function isCentered() {
        return Math.abs(state.panX - 0.5) < 0.005 && Math.abs(state.panY - 0.5) < 0.005;
    }

    function updatePanUi() {
        const canPan = isPanAllowed();
        irPreviewStage?.classList.toggle("is-draggable", canPan);
        irPanHint?.classList.toggle("hidden", !canPan);
        irCenterBtn?.classList.toggle("hidden", !canPan || isCentered());
    }

    function isLightTheme() {
        return document.documentElement.getAttribute("data-theme") === "light";
    }

    function formatBytes(bytes) {
        if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
        if (bytes < 1024) return `${bytes} B`;
        const kb = bytes / 1024;
        if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
        return `${(kb / 1024).toFixed(2)} MB`;
    }

    function cleanBaseName(raw) {
        if (window.pwtCleanFileName) return window.pwtCleanFileName(raw);
        return String(raw || "image").replace(/\.[a-z0-9]{2,5}$/i, "") || "image";
    }

    function extForMime(mime) {
        if (mime === "image/jpeg") return "jpg";
        if (mime === "image/webp") return "webp";
        return "png";
    }

    function shortFmtLabel(mime) {
        if (mime === "image/jpeg") return "JPG";
        if (mime === "image/webp") return "WebP";
        return "PNG";
    }

    function setStatus(message, mode = "info", autoHideMs = 0) {
        if (!irStatus) return;
        if (statusTimer) {
            clearTimeout(statusTimer);
            statusTimer = null;
        }
        irStatus.textContent = message || "";
        irStatus.style.color = mode === "error"
            ? (isLightTheme() ? "#DC2626" : "#F87171")
            : mode === "success"
                ? (isLightTheme() ? "#15803D" : "#4ADE80")
                : "";
        if (autoHideMs > 0 && message) {
            statusTimer = setTimeout(() => {
                irStatus.textContent = "";
                irStatus.style.color = "";
            }, autoHideMs);
        }
    }

    function saveSettings() {
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify({
                format: state.format,
                quality: state.quality,
                lockRatio: state.lockRatio,
                fitMode: state.fitMode
            }));
        } catch {}
    }

    function loadSettings() {
        try {
            const raw = localStorage.getItem(SETTINGS_KEY);
            if (!raw) return;
            const s = JSON.parse(raw);
            if (!s || typeof s !== "object") return;
            if (["image/png", "image/jpeg", "image/webp"].includes(s.format)) state.format = s.format;
            if (Number.isFinite(Number(s.quality))) state.quality = Math.max(10, Math.min(100, Number(s.quality)));
            if (typeof s.lockRatio === "boolean") state.lockRatio = s.lockRatio;
            if (["cover", "contain", "stretch"].includes(s.fitMode)) state.fitMode = s.fitMode;
        } catch {}
    }

    function buildPresets() {
        if (!irPresets) return;
        irPresets.innerHTML = "";
        PRESETS.forEach((p) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "ir-pill";
            btn.dataset.preset = p.id;
            btn.textContent = p.label;
            btn.addEventListener("click", () => applyPreset(p));
            irPresets.appendChild(btn);
        });
    }

    function computeOrientedBox(w, h, bw, bh, flip) {
        const isPortrait = h > w;
        const boxW = flip && isPortrait ? Math.min(bw, bh) : (flip ? Math.max(bw, bh) : bw);
        const boxH = flip && isPortrait ? Math.max(bw, bh) : (flip ? Math.min(bw, bh) : bh);
        const scale = Math.min(boxW / w, boxH / h);
        return {
            w: Math.max(1, Math.round(w * scale)),
            h: Math.max(1, Math.round(h * scale))
        };
    }

    function applyPreset(preset) {
        if (!state.img || !preset) return;
        state.activePreset = preset.id;
        if (preset.type === "scale") {
            state.lockRatio = true;
            state.targetW = Math.max(1, Math.round((state.origW * preset.value) / 100));
            state.targetH = Math.max(1, Math.round((state.origH * preset.value) / 100));
        } else if (preset.type === "box") {
            state.lockRatio = true;
            const fit = computeOrientedBox(state.origW, state.origH, preset.w, preset.h, preset.flip);
            state.targetW = fit.w;
            state.targetH = fit.h;
        } else if (preset.type === "exact") {
            const origRatio = state.origW / Math.max(1, state.origH);
            const targetRatio = preset.w / Math.max(1, preset.h);
            state.lockRatio = Math.abs(origRatio - targetRatio) < 0.02;
            state.targetW = preset.w;
            state.targetH = preset.h;
        }
        syncUi();
        scheduleRender();
    }

    function syncRangeFill(el) {
        if (!el) return;
        const min = Number.isFinite(Number(el.min)) ? Number(el.min) : 0;
        const max = Number.isFinite(Number(el.max)) ? Number(el.max) : 100;
        const val = Number.isFinite(Number(el.value)) ? Number(el.value) : min;
        const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
        el.style.setProperty("--progress", `${pct}%`);
    }

    function syncUi() {
        irWidth.value = state.targetW ? String(state.targetW) : "";
        irHeight.value = state.targetH ? String(state.targetH) : "";

        const pct = state.origW ? Math.round((state.targetW / state.origW) * 100) : 100;
        const clampedPct = Math.max(0, Math.min(100, pct));
        if (irScale) {
            irScale.value = String(clampedPct);
            syncRangeFill(irScale);
        }
        if (irScaleVal) irScaleVal.textContent = `${pct}%`;

        if (irLockBtn) {
            irLockBtn.classList.toggle("is-active", state.lockRatio);
            irLockBtn.setAttribute("aria-pressed", String(state.lockRatio));
            irLockBtn.title = state.lockRatio ? "Aspect ratio locked (click to unlock)" : "Aspect ratio unlocked (click to lock)";
            irLockBtn.innerHTML = state.lockRatio
                ? '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>'
                : '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71"/><path d="m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71"/><line x1="8" x2="8" y1="2" y2="5"/><line x1="2" x2="5" y1="8" y2="8"/><line x1="16" x2="16" y1="19" y2="22"/><line x1="19" x2="22" y1="16" y2="16"/></svg>';
        }

        const origRatio = state.origW / Math.max(1, state.origH);
        const targetRatio = state.targetW / Math.max(1, state.targetH);
        const ratioMismatch = state.origW > 0 && state.targetW > 0 && Math.abs(origRatio - targetRatio) > 0.02;
        irFitRow?.classList.toggle("hidden", !ratioMismatch);

        irFitGroup?.querySelectorAll("button[data-fit]").forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.fit === state.fitMode);
        });
        irFormatGroup?.querySelectorAll("button[data-format]").forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.format === state.format);
        });
        irPresets?.querySelectorAll("button[data-preset]").forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.preset === state.activePreset);
        });

        const isLossless = state.format === "image/png";
        irQualityWrap?.classList.toggle("hidden", isLossless);
        if (irQuality) {
            irQuality.value = String(state.quality);
            syncRangeFill(irQuality);
        }
        if (irQualityVal) irQualityVal.textContent = `${state.quality}%`;

        const isUpscaled = state.origW > 0 && (state.targetW > state.origW || state.targetH > state.origH);
        irUpscaleNote?.classList.toggle("hidden", !isUpscaled);

        irPreviewStage?.classList.toggle("is-checker", state.format === "image/png" || state.format === "image/webp");
        updatePanUi();
    }

    function buildSteppedSource(img, targetW, targetH) {
        let curW = img.naturalWidth || img.width || targetW;
        let curH = img.naturalHeight || img.height || targetH;
        if (curW <= targetW * 2 && curH <= targetH * 2) return img;

        let current = document.createElement("canvas");
        let stepW = Math.max(targetW, Math.floor(curW / 2));
        let stepH = Math.max(targetH, Math.floor(curH / 2));
        current.width = stepW;
        current.height = stepH;
        const ctx = current.getContext("2d");
        if (!ctx) return img;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, stepW, stepH);

        while (stepW > targetW * 2 || stepH > targetH * 2) {
            const nextW = Math.max(targetW, Math.floor(stepW / 2));
            const nextH = Math.max(targetH, Math.floor(stepH / 2));
            const next = document.createElement("canvas");
            next.width = nextW;
            next.height = nextH;
            const nctx = next.getContext("2d");
            if (!nctx) break;
            nctx.imageSmoothingEnabled = true;
            nctx.imageSmoothingQuality = "high";
            nctx.drawImage(current, 0, 0, stepW, stepH, 0, 0, nextW, nextH);
            current = next;
            stepW = nextW;
            stepH = nextH;
        }
        return current;
    }

    function drawFrame(ctx, w, h, useStepped) {
        if (state.format === "image/jpeg") {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, w, h);
        } else {
            ctx.clearRect(0, 0, w, h);
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        const origRatio = state.origW / Math.max(1, state.origH);
        const targetRatio = w / Math.max(1, h);
        const ratioMismatch = Math.abs(origRatio - targetRatio) > 0.02;

        if (!ratioMismatch || state.fitMode === "stretch") {
            const src = useStepped ? buildSteppedSource(state.img, w, h) : state.img;
            ctx.drawImage(src, 0, 0, w, h);
        } else if (state.fitMode === "contain") {
            const scale = Math.min(w / state.origW, h / state.origH);
            const dw = Math.max(1, Math.round(state.origW * scale));
            const dh = Math.max(1, Math.round(state.origH * scale));
            const maxDx = Math.max(0, w - dw);
            const maxDy = Math.max(0, h - dh);
            const dx = Math.round(maxDx * state.panX);
            const dy = Math.round(maxDy * state.panY);
            const src = useStepped ? buildSteppedSource(state.img, dw, dh) : state.img;
            ctx.drawImage(src, dx, dy, dw, dh);
        } else {
            // Cover (crop repositioned by panX / panY)
            const scale = Math.max(w / state.origW, h / state.origH);
            const cropW = Math.min(state.origW, w / scale);
            const cropH = Math.min(state.origH, h / scale);
            const maxSx = Math.max(0, state.origW - cropW);
            const maxSy = Math.max(0, state.origH - cropH);
            const sx = maxSx * state.panX;
            const sy = maxSy * state.panY;
            ctx.drawImage(state.img, sx, sy, cropW, cropH, 0, 0, w, h);
        }
    }

    function drawDragFrame() {
        dragRaf = 0;
        if (!state.img || !irDragCanvas) return;
        const dw = irDragCanvas.width;
        const dh = irDragCanvas.height;
        const dctx = irDragCanvas.getContext("2d");
        if (!dctx || !dw || !dh) return;
        drawFrame(dctx, dw, dh, false);
    }

    function renderOutput() {
        if (!state.img) return;
        const w = Math.max(1, Math.min(8192, Math.floor(Number(state.targetW) || state.origW)));
        const h = Math.max(1, Math.min(8192, Math.floor(Number(state.targetH) || state.origH)));
        state.targetW = w;
        state.targetH = h;

        const myToken = ++renderToken;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
            setStatus("Canvas is not supported in this browser.", "error");
            return;
        }

        drawFrame(ctx, w, h, true);

        const q = state.format === "image/png" ? undefined : Math.max(0.1, Math.min(1, state.quality / 100));
        canvas.toBlob((blob) => {
            if (myToken !== renderToken || !blob) return;
            if (state.outUrl) URL.revokeObjectURL(state.outUrl);
            state.outBlob = blob;
            state.outUrl = URL.createObjectURL(blob);

            if (irPreview) {
                const revealImg = () => {
                    if (myToken !== renderToken || dragState) return;
                    irPreview.classList.remove("hidden");
                    irDragCanvas?.classList.add("hidden");
                };
                if (!irDragCanvas?.classList.contains("hidden")) {
                    irPreview.onload = revealImg;
                }
                irPreview.src = state.outUrl;
                if (irPreview.complete && !dragState) revealImg();
            }
            if (irDownloadBtn) irDownloadBtn.disabled = false;
            if (irStatDims) irStatDims.textContent = `${state.origW}×${state.origH} → ${w}×${h}`;
            if (irStatSize) irStatSize.textContent = `${formatBytes(state.origBytes)} → ${formatBytes(blob.size)}`;
            if (irLiveBadge) {
                irLiveBadge.textContent = state.format === "image/png"
                    ? `${shortFmtLabel(state.format)} · ${w}×${h}`
                    : `${shortFmtLabel(state.format)} · Q${state.quality} · ${w}×${h}`;
            }

            if (irStatDelta && state.origBytes > 0) {
                const diffPct = ((blob.size - state.origBytes) / state.origBytes) * 100;
                if (diffPct <= -0.1) {
                    irStatDelta.textContent = `Saved ${Math.abs(diffPct).toFixed(1)}%`;
                    irStatDelta.className = "ir-delta is-saved";
                } else if (diffPct >= 0.1) {
                    irStatDelta.textContent = `+${diffPct.toFixed(1)}%`;
                    irStatDelta.className = "ir-delta is-larger";
                } else {
                    irStatDelta.textContent = "Same size";
                    irStatDelta.className = "ir-delta";
                }
            }
        }, state.format, q);
    }

    function scheduleRender(delay = 80) {
        if (renderTimer) clearTimeout(renderTimer);
        renderTimer = setTimeout(() => {
            renderTimer = null;
            renderOutput();
        }, delay);
    }

    function setActiveView(hasImage) {
        irDrop.classList.toggle("hidden", hasImage);
        irToolbar?.classList.toggle("hidden", !hasImage);
        irWorkspace?.classList.toggle("hidden", !hasImage);
        if (!hasImage) {
            if (state.outUrl) URL.revokeObjectURL(state.outUrl);
            state.img = null;
            state.outBlob = null;
            state.outUrl = "";
            state.origUrl = "";
            state.origBytes = 0;
            state.origW = 0;
            state.origH = 0;
            state.panX = 0.5;
            state.panY = 0.5;
            irPreview?.classList.remove("hidden");
            irDragCanvas?.classList.add("hidden");
            setStatus("");
        }
    }

    function loadFile(file) {
        if (!file || !file.type.startsWith("image/")) {
            setStatus("Please choose a valid image file.", "error");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = String(reader.result || "");
            const img = new Image();
            img.onload = () => {
                state.img = img;
                state.name = cleanBaseName(file.name);
                state.origBytes = file.size || 0;
                state.origW = img.naturalWidth || img.width;
                state.origH = img.naturalHeight || img.height;
                state.origUrl = dataUrl;
                state.targetW = state.origW;
                state.targetH = state.origH;
                state.panX = 0.5;
                state.panY = 0.5;
                state.activePreset = "orig";

                if (irSourceThumb) irSourceThumb.src = dataUrl;
                if (irSourceName) irSourceName.textContent = state.name;
                if (irSourceMeta) irSourceMeta.textContent = `${state.origW}×${state.origH} · ${formatBytes(state.origBytes)}`;

                setActiveView(true);
                syncUi();
                renderOutput();
            };
            img.onerror = () => setStatus("That image could not be loaded.", "error");
            img.src = dataUrl;
        };
        reader.onerror = () => setStatus("Could not read file.", "error");
        reader.readAsDataURL(file);
    }

    function downloadOutput() {
        if (!state.outBlob) return;
        const ext = extForMime(state.format);
        const filename = `${state.name || "image"}-${state.targetW}x${state.targetH}.${ext}`;
        const url = URL.createObjectURL(state.outBlob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        setStatus(`Downloaded ${filename}`, "success", 3800);
    }

    // Drop & file events
    ["dragenter", "dragover"].forEach((name) => {
        irDrop.addEventListener(name, (e) => {
            e.preventDefault();
            irDrop.classList.add("is-dragover");
        });
    });
    ["dragleave", "dragend", "drop"].forEach((name) => {
        irDrop.addEventListener(name, (e) => {
            e.preventDefault();
            irDrop.classList.remove("is-dragover");
        });
    });
    irDrop.addEventListener("drop", (e) => loadFile(e.dataTransfer?.files?.[0] || null));
    irDrop.addEventListener("click", () => irFile.click());
    irDrop.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            irFile.click();
        }
    });
    irFile.addEventListener("change", () => {
        const f = irFile.files?.[0] || null;
        if (f) loadFile(f);
        irFile.value = "";
    });
    irChangeBtn?.addEventListener("click", () => irFile.click());
    irClearBtn?.addEventListener("click", () => setActiveView(false));

    // Dimension inputs
    irWidth.addEventListener("input", () => {
        const w = Math.floor(Number(irWidth.value));
        if (!Number.isFinite(w) || w <= 0) return;
        state.activePreset = "";
        state.targetW = Math.min(8192, w);
        if (state.lockRatio && state.origW && state.origH) {
            state.targetH = Math.max(1, Math.min(8192, Math.round((state.targetW / state.origW) * state.origH)));
            irHeight.value = String(state.targetH);
        }
        syncUi();
        scheduleRender(120);
    });

    irHeight.addEventListener("input", () => {
        const h = Math.floor(Number(irHeight.value));
        if (!Number.isFinite(h) || h <= 0) return;
        state.activePreset = "";
        state.targetH = Math.min(8192, h);
        if (state.lockRatio && state.origW && state.origH) {
            state.targetW = Math.max(1, Math.min(8192, Math.round((state.targetH / state.origH) * state.origW)));
            irWidth.value = String(state.targetW);
        }
        syncUi();
        scheduleRender(120);
    });

    irLockBtn?.addEventListener("click", () => {
        state.lockRatio = !state.lockRatio;
        saveSettings();
        if (state.lockRatio && state.origW && state.origH && state.targetW) {
            state.targetH = Math.max(1, Math.round((state.targetW / state.origW) * state.origH));
        }
        syncUi();
        scheduleRender(40);
    });

    irSwapBtn?.addEventListener("click", () => {
        if (!state.img) return;
        const tmp = state.targetW;
        state.targetW = state.targetH;
        state.targetH = tmp;
        state.lockRatio = false;
        state.activePreset = "";
        saveSettings();
        syncUi();
        scheduleRender(40);
    });

    irScale?.addEventListener("input", () => {
        if (!state.img) return;
        const raw = Number(irScale.value);
        const pct = Math.max(0, Math.min(100, Number.isFinite(raw) ? raw : 100));
        state.lockRatio = true;
        state.activePreset = pct === 100 ? "orig" : (pct === 75 ? "p75" : (pct === 50 ? "p50" : (pct === 25 ? "p25" : "")));
        state.targetW = Math.max(1, Math.round((state.origW * pct) / 100));
        state.targetH = Math.max(1, Math.round((state.origH * pct) / 100));
        syncUi();
        scheduleRender(60);
    });

    irFitGroup?.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-fit]");
        if (!btn) return;
        state.fitMode = btn.dataset.fit || "cover";
        saveSettings();
        syncUi();
        scheduleRender(40);
    });

    irFormatGroup?.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-format]");
        if (!btn) return;
        state.format = btn.dataset.format || "image/jpeg";
        saveSettings();
        syncUi();
        scheduleRender(40);
    });

    irQuality?.addEventListener("input", () => {
        state.quality = Math.max(10, Math.min(100, Number(irQuality.value) || 90));
        if (irQualityVal) irQualityVal.textContent = `${state.quality}%`;
        saveSettings();
        scheduleRender(70);
    });

    irCenterBtn?.addEventListener("click", () => {
        state.panX = 0.5;
        state.panY = 0.5;
        updatePanUi();
        renderOutput();
    });

    // Live drag-to-reposition on the preview image (Fill crop & Fit letterbox)
    irPreviewStage?.addEventListener("pointerdown", (e) => {
        if (!isPanAllowed() || e.button !== 0 || !irPreview || !irDragCanvas) return;
        const rect = irPreview.getBoundingClientRect();
        if (rect.width < 4 || rect.height < 4) return;

        e.preventDefault();
        const maxSide = 1280;
        const k = Math.min(1, maxSide / Math.max(state.targetW, state.targetH));
        irDragCanvas.width = Math.max(1, Math.round(state.targetW * k));
        irDragCanvas.height = Math.max(1, Math.round(state.targetH * k));
        irDragCanvas.style.width = `${rect.width}px`;
        irDragCanvas.style.height = `${rect.height}px`;

        dragState = {
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            startPanX: state.panX,
            startPanY: state.panY,
            rectW: rect.width,
            rectH: rect.height
        };
        irPreviewStage.classList.add("is-dragging");
        try { irPreviewStage.setPointerCapture(e.pointerId); } catch {}
        drawDragFrame();
        irDragCanvas.classList.remove("hidden");
        irPreview.classList.add("hidden");
    });

    irPreviewStage?.addEventListener("pointermove", (e) => {
        if (!dragState || e.pointerId !== dragState.pointerId) return;
        e.preventDefault();
        const dxPx = e.clientX - dragState.startX;
        const dyPx = e.clientY - dragState.startY;
        const w = state.targetW;
        const h = state.targetH;

        if (state.fitMode === "contain") {
            const scale = Math.min(w / state.origW, h / state.origH);
            const dw = Math.max(1, Math.round(state.origW * scale));
            const dh = Math.max(1, Math.round(state.origH * scale));
            const maxDx = Math.max(0, w - dw);
            const maxDy = Math.max(0, h - dh);
            state.panX = maxDx > 0 ? Math.max(0, Math.min(1, dragState.startPanX + (dxPx / dragState.rectW) * (w / maxDx))) : 0.5;
            state.panY = maxDy > 0 ? Math.max(0, Math.min(1, dragState.startPanY + (dyPx / dragState.rectH) * (h / maxDy))) : 0.5;
        } else {
            const scale = Math.max(w / state.origW, h / state.origH);
            const cropW = Math.min(state.origW, w / scale);
            const cropH = Math.min(state.origH, h / scale);
            const maxSx = Math.max(0, state.origW - cropW);
            const maxSy = Math.max(0, state.origH - cropH);
            state.panX = maxSx > 0 ? Math.max(0, Math.min(1, dragState.startPanX - (dxPx / dragState.rectW) * (cropW / maxSx))) : 0.5;
            state.panY = maxSy > 0 ? Math.max(0, Math.min(1, dragState.startPanY - (dyPx / dragState.rectH) * (cropH / maxSy))) : 0.5;
        }

        updatePanUi();
        if (!dragRaf) dragRaf = requestAnimationFrame(drawDragFrame);
    });

    const endDrag = (e) => {
        if (!dragState || (e && e.pointerId !== undefined && e.pointerId !== dragState.pointerId)) return;
        const pid = dragState.pointerId;
        dragState = null;
        irPreviewStage?.classList.remove("is-dragging");
        try { irPreviewStage?.releasePointerCapture(pid); } catch {}
        if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
        drawDragFrame();
        updatePanUi();
        renderOutput();
    };
    irPreviewStage?.addEventListener("pointerup", endDrag);
    irPreviewStage?.addEventListener("pointercancel", endDrag);
    irPreviewStage?.addEventListener("dblclick", () => {
        if (!isPanAllowed()) return;
        state.panX = 0.5;
        state.panY = 0.5;
        updatePanUi();
        renderOutput();
    });

    irRunBtn?.addEventListener("click", () => {
        renderOutput();
        setStatus("Resized.", "success", 2200);
    });
    irDownloadBtn?.addEventListener("click", downloadOutput);

    loadSettings();
    buildPresets();
    syncUi();
})();
