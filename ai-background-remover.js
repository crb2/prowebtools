const abrFile = document.getElementById("abrFile");
const abrDrop = document.getElementById("abrDrop");
const abrThreshold = document.getElementById("abrThreshold");
const abrFeather = document.getElementById("abrFeather");
const abrThresholdText = document.getElementById("abrThresholdText");
const abrFeatherText = document.getElementById("abrFeatherText");
const abrThresholdLabel = document.getElementById("abrThresholdLabel");
const abrRunBtn = document.getElementById("abrRunBtn");
const abrChangeBtn = document.getElementById("abrChangeBtn");
const abrClearBtn = document.getElementById("abrClearBtn");
const abrCompareBtn = document.getElementById("abrCompareBtn");
const abrDownloadBtn = document.getElementById("abrDownloadBtn");
const abrStatus = document.getElementById("abrStatus");
const abrMeta = document.getElementById("abrMeta");
const abrPreviewWrap = document.getElementById("abrPreviewWrap");
const abrCanvas = document.getElementById("abrCanvas");
const abrDotsLayer = document.getElementById("abrDotsLayer");
const abrDotsToolbar = document.getElementById("abrDotsToolbar");
const abrDotsInfo = document.getElementById("abrDotsInfo");
const abrToolToggle = document.getElementById("abrToolToggle");
const abrToolAddKeep = document.getElementById("abrToolAddKeep");
const abrToolAddRemove = document.getElementById("abrToolAddRemove");
const abrKeepAllBtn = document.getElementById("abrKeepAllBtn");
const abrResetDotsBtn = document.getElementById("abrResetDotsBtn");
const abrProgressWrap = document.getElementById("abrProgressWrap");
const abrProgressFill = document.getElementById("abrProgressFill");
const abrModeAiBtn = document.getElementById("abrModeAi");
const abrModeColorBtn = document.getElementById("abrModeColor");
const abrSlidersWrap = document.getElementById("abrSlidersWrap");

const IMGLY_CDN = "https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm";
const ABR_DB_NAME = "pwt_abr_db_v1";
const ABR_DB_STORE = "state";
const ABR_DB_KEY = "current";
const ABR_SETTINGS_KEY = "pwt_abr_settings_v1";

let sourceFile = null;
let sourceImage = null;
let outputBlob = null;
let aiRawBlob = null;
let aiRawImageData = null;
let aiLibPromise = null;
let detectedMask = null; // { mw, mh, labels: Uint16Array, regions: [{ id, cx, cy, area }] }
let disabledRegions = new Set();
let manualDots = []; // [{ x, y, type: "keep" | "remove", r }]
let dotTool = "toggle"; // "toggle" | "add-keep" | "add-remove"
let activeMode = "ai"; // "ai" | "color"
let showingOriginal = false;
let hasAppliedCutout = false;
let isProcessing = false;
let isRestoring = false;

function isLightTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ||
        document.body.getAttribute("data-theme") === "light";
}

function setStatus(message, mode = "loading") {
    if (!abrStatus) return;
    abrStatus.textContent = message;
    if (mode === "error") abrStatus.style.color = "#ef4444";
    else if (mode === "success") abrStatus.style.color = "#22c55e";
    else abrStatus.style.color = isLightTheme() ? "#1A1A1A" : "#F1F1F1";
}

function setProgress(pct, visible = true) {
    if (!abrProgressWrap || !abrProgressFill) return;
    abrProgressWrap.classList.toggle("hidden", !visible);
    abrProgressFill.style.width = `${Math.max(0, Math.min(100, Math.round(pct || 0)))}%`;
}

function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
}

function distRGB(r1, g1, b1, r2, g2, b2) {
    const dr = r1 - r2, dg = g1 - g2, db = b1 - b2;
    return Math.sqrt((dr * dr) + (dg * dg) + (db * db));
}

function readAbrSettings() {
    try {
        const v = JSON.parse(localStorage.getItem(ABR_SETTINGS_KEY) || "{}");
        return v && typeof v === "object" ? v : {};
    } catch (_) { return {}; }
}

function writeAbrSettings(patch) {
    try {
        const cur = readAbrSettings();
        Object.assign(cur, patch);
        localStorage.setItem(ABR_SETTINGS_KEY, JSON.stringify(cur));
    } catch (_) {}
}

function openAbrDb() {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === "undefined") { reject(new Error("no idb")); return; }
        const req = indexedDB.open(ABR_DB_NAME, 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(ABR_DB_STORE)) db.createObjectStore(ABR_DB_STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function saveAbrState() {
    if (isRestoring || !sourceFile) return;
    writeAbrSettings({
        mode: activeMode,
        threshold: Number(abrThreshold?.value ?? (activeMode === "ai" ? 128 : 42)),
        feather: Number(abrFeather?.value ?? 18)
    });
    try {
        const db = await openAbrDb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(ABR_DB_STORE, "readwrite");
            tx.objectStore(ABR_DB_STORE).put({
                file: sourceFile,
                name: sourceFile.name || "image.png",
                type: sourceFile.type || "image/png",
                aiRawBlob: aiRawBlob || null,
                mode: activeMode,
                threshold: Number(abrThreshold?.value ?? 128),
                feather: Number(abrFeather?.value ?? 18),
                disabledRegions: Array.from(disabledRegions),
                manualDots,
                hasAppliedCutout
            }, ABR_DB_KEY);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch (_) {}
}

async function clearAbrState() {
    try {
        const db = await openAbrDb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(ABR_DB_STORE, "readwrite");
            tx.objectStore(ABR_DB_STORE).delete(ABR_DB_KEY);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch (_) {}
}

function syncDotToolUI() {
    const map = [
        [abrToolToggle, "toggle"],
        [abrToolAddKeep, "add-keep"],
        [abrToolAddRemove, "add-remove"]
    ];
    map.forEach(([btn, tool]) => {
        if (!btn) return;
        const on = dotTool === tool;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (abrDotsLayer) {
        abrDotsLayer.classList.toggle("is-placing", dotTool !== "toggle");
    }
}

function syncModeUI() {
    const isAi = activeMode === "ai";
    abrModeAiBtn?.classList.toggle("is-active", isAi);
    abrModeAiBtn?.setAttribute("aria-pressed", isAi ? "true" : "false");
    abrModeColorBtn?.classList.toggle("is-active", !isAi);
    abrModeColorBtn?.setAttribute("aria-pressed", !isAi ? "true" : "false");
    if (abrThresholdLabel) {
        const chip = abrThresholdText;
        abrThresholdLabel.textContent = isAi ? "Edge Cutoff " : "Color Threshold ";
        if (chip) abrThresholdLabel.appendChild(chip);
    }
    if (abrThreshold) {
        if (isAi && abrThreshold.value === "42") {
            abrThreshold.value = "128";
            if (abrThresholdText) abrThresholdText.textContent = "128";
        } else if (!isAi && abrThreshold.value === "128") {
            abrThreshold.value = "42";
            if (abrThresholdText) abrThresholdText.textContent = "42";
        }
    }
    if (abrRunBtn) {
        abrRunBtn.textContent = (isAi && aiRawImageData) ? "Apply Cutout" : "Remove Background";
    }
    if (abrSlidersWrap) abrSlidersWrap.classList.toggle("hidden", !sourceImage && isAi);
    if (abrDotsToolbar) abrDotsToolbar.classList.toggle("hidden", !(isAi && aiRawImageData));
    if (abrDotsLayer) abrDotsLayer.style.display = (isAi && aiRawImageData) ? "" : "none";
}

// Fast connected-component object/person detector on downsampled AI alpha mask
function analyzeDetectedRegions(imageData) {
    const w = imageData.width;
    const h = imageData.height;
    const data = imageData.data;
    const scale = Math.min(1, 240 / Math.max(w, h));
    const mw = Math.max(16, Math.round(w * scale));
    const mh = Math.max(16, Math.round(h * scale));
    const total = mw * mh;
    const fg = new Uint8Array(total);
    for (let y = 0; y < mh; y += 1) {
        const sy = Math.min(h - 1, Math.floor((y / mh) * h));
        for (let x = 0; x < mw; x += 1) {
            const sx = Math.min(w - 1, Math.floor((x / mw) * w));
            if (data[(sy * w + sx) * 4 + 3] >= 120) fg[y * mw + x] = 1;
        }
    }

    const labels = new Uint16Array(total);
    const queue = new Int32Array(total);
    const regions = [];
    const minArea = Math.max(12, Math.floor(total * 0.005));
    let nextId = 1;

    for (let i = 0; i < total; i += 1) {
        if (!fg[i] || labels[i]) continue;
        let head = 0, tail = 0;
        let sumX = 0, sumY = 0;
        const id = nextId++;
        labels[i] = id;
        queue[tail++] = i;
        while (head < tail) {
            const idx = queue[head++];
            const x = idx % mw;
            const y = (idx - x) / mw;
            sumX += x;
            sumY += y;
            if (x > 0 && fg[idx - 1] && !labels[idx - 1]) { labels[idx - 1] = id; queue[tail++] = idx - 1; }
            if (x < mw - 1 && fg[idx + 1] && !labels[idx + 1]) { labels[idx + 1] = id; queue[tail++] = idx + 1; }
            if (y > 0 && fg[idx - mw] && !labels[idx - mw]) { labels[idx - mw] = id; queue[tail++] = idx - mw; }
            if (y < mh - 1 && fg[idx + mw] && !labels[idx + mw]) { labels[idx + mw] = id; queue[tail++] = idx + mw; }
        }
        if (tail >= minArea && nextId <= 60000) {
            regions.push({
                id,
                cx: clamp((sumX / tail) / mw, 0.03, 0.97),
                cy: clamp((sumY / tail) / mh, 0.03, 0.97),
                area: tail
            });
        }
    }
    regions.sort((a, b) => b.area - a.area);
    return { mw, mh, labels, regions: regions.slice(0, 24) };
}

function renderDotsOverlay() {
    if (!abrDotsLayer) return;
    abrDotsLayer.innerHTML = "";
    const show = activeMode === "ai" && aiRawImageData && detectedMask;
    if (abrDotsToolbar) abrDotsToolbar.classList.toggle("hidden", !show);
    abrDotsLayer.style.display = show ? "" : "none";
    if (!show) return;

    const keptCount = detectedMask.regions.filter((r) => !disabledRegions.has(r.id)).length;
    if (abrDotsInfo) {
        const total = detectedMask.regions.length;
        const mCount = manualDots.length;
        abrDotsInfo.textContent = `Detected: ${total} object${total === 1 ? "" : "s"} (${keptCount} kept)${mCount ? ` \u00b7 ${mCount} custom dot${mCount === 1 ? "" : "s"}` : ""}`;
    }

    detectedMask.regions.forEach((reg, i) => {
        const isKeep = !disabledRegions.has(reg.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `abr-dot ${isKeep ? "is-keep" : "is-remove"}`;
        btn.style.left = `${(reg.cx * 100).toFixed(2)}%`;
        btn.style.top = `${(reg.cy * 100).toFixed(2)}%`;
        btn.textContent = isKeep ? "\u2713" : "\u2212";
        btn.title = isKeep ? `Object ${i + 1}: Keeping (click to remove)` : `Object ${i + 1}: Removing (click to keep)`;
        btn.setAttribute("aria-label", btn.title);
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (disabledRegions.has(reg.id)) disabledRegions.delete(reg.id);
            else disabledRegions.add(reg.id);
            renderDotsOverlay();
            if (showingOriginal) drawOriginalWithDimmedRemoved();
            else applyAiMaskRefinement();
            void saveAbrState();
        });
        abrDotsLayer.appendChild(btn);
    });

    manualDots.forEach((dot, idx) => {
        const isKeep = dot.type === "keep";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `abr-dot is-manual ${isKeep ? "is-keep" : "is-remove"}`;
        btn.style.left = `${(dot.x * 100).toFixed(2)}%`;
        btn.style.top = `${(dot.y * 100).toFixed(2)}%`;
        btn.textContent = isKeep ? "+" : "\u2212";
        btn.title = isKeep ? "Custom Keep dot (click to delete)" : "Custom Remove dot (click to delete)";
        btn.setAttribute("aria-label", btn.title);
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            manualDots.splice(idx, 1);
            renderDotsOverlay();
            if (showingOriginal) drawOriginalWithDimmedRemoved();
            else applyAiMaskRefinement();
            void saveAbrState();
        });
        abrDotsLayer.appendChild(btn);
    });
}

function drawOriginalToCanvas() {
    if (!sourceImage || !abrCanvas) return;
    abrCanvas.width = sourceImage.naturalWidth;
    abrCanvas.height = sourceImage.naturalHeight;
    const ctx = abrCanvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, abrCanvas.width, abrCanvas.height);
    ctx.drawImage(sourceImage, 0, 0);
}

// Show original photo while tinting any dot-excluded regions crimson so user previews selection BEFORE applying!
function drawOriginalWithDimmedRemoved() {
    if (!sourceImage || !abrCanvas) return;
    drawOriginalToCanvas();
    if (!detectedMask || (!disabledRegions.size && !manualDots.some((d) => d.type === "remove"))) return;
    const w = abrCanvas.width;
    const h = abrCanvas.height;
    const ctx = abrCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const overlay = document.createElement("canvas");
    overlay.width = detectedMask.mw;
    overlay.height = detectedMask.mh;
    const octx = overlay.getContext("2d");
    const od = octx.createImageData(detectedMask.mw, detectedMask.mh);
    const data = od.data;
    const { mw, mh, labels } = detectedMask;
    for (let i = 0; i < mw * mh; i += 1) {
        if (disabledRegions.has(labels[i])) {
            const p = i * 4;
            data[p] = 220; data[p + 1] = 38; data[p + 2] = 38; data[p + 3] = 130;
        }
    }
    octx.putImageData(od, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(overlay, 0, 0, w, h);
    manualDots.filter((d) => d.type === "remove").forEach((d) => {
        const rad = (d.r || 0.085) * Math.min(w, h);
        const cx = d.x * w, cy = d.y * h;
        const grad = ctx.createRadialGradient(cx, cy, rad * 0.15, cx, cy, rad);
        grad.addColorStop(0, "rgba(220, 38, 38, 0.55)");
        grad.addColorStop(1, "rgba(220, 38, 38, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.restore();
}

function commitCanvasBlob() {
    abrPreviewWrap?.classList.remove("hidden");
    if (abrCompareBtn) abrCompareBtn.disabled = false;
    abrCanvas.toBlob((blob) => {
        outputBlob = blob;
        if (abrDownloadBtn) abrDownloadBtn.disabled = !blob;
    }, "image/png");
}

function applyAiMaskRefinement() {
    if (!aiRawImageData || !sourceImage || !abrCanvas) return;
    const width = aiRawImageData.width;
    const height = aiRawImageData.height;
    const out = new ImageData(new Uint8ClampedArray(aiRawImageData.data), width, height);
    const data = out.data;

    // Paint original RGB pixels under manual Keep dots so restoring erased areas shows real pixels
    let origPixels = null;
    if (manualDots.some((d) => d.type === "keep")) {
        const oc = document.createElement("canvas");
        oc.width = width;
        oc.height = height;
        const octx = oc.getContext("2d", { willReadFrequently: true });
        octx.drawImage(sourceImage, 0, 0, width, height);
        origPixels = octx.getImageData(0, 0, width, height).data;
    }

    const cutoff = Number(abrThreshold?.value ?? 128);
    const feather = Math.max(1, Number(abrFeather?.value ?? 18));
    const low = Math.max(0, cutoff - feather);
    const high = Math.min(255, cutoff + feather);
    const span = Math.max(1, high - low);

    const hasDisabled = detectedMask && disabledRegions.size > 0;
    const mw = detectedMask?.mw || 1;
    const mh = detectedMask?.mh || 1;
    const labels = detectedMask?.labels || null;
    const minDim = Math.min(width, height);

    for (let y = 0; y < height; y += 1) {
        const my = hasDisabled ? Math.min(mh - 1, Math.floor((y / height) * mh)) : 0;
        for (let x = 0; x < width; x += 1) {
            const i = (y * width + x) * 4;
            let a = data[i + 3];
            if (a <= low) a = 0;
            else if (a >= high) a = 255;
            else a = Math.round(clamp((a - low) / span, 0, 1) * 255);

            if (hasDisabled) {
                const mx = Math.min(mw - 1, Math.floor((x / width) * mw));
                let hitDisabled = disabledRegions.has(labels[my * mw + mx]);
                if (!hitDisabled && a > 0 && labels[my * mw + mx] === 0) {
                    const y0 = Math.max(0, my - 1), y1 = Math.min(mh - 1, my + 1);
                    const x0 = Math.max(0, mx - 1), x1 = Math.min(mw - 1, mx + 1);
                    for (let ny = y0; ny <= y1 && !hitDisabled; ny += 1) {
                        for (let nx = x0; nx <= x1; nx += 1) {
                            if (disabledRegions.has(labels[ny * mw + nx])) { hitDisabled = true; break; }
                        }
                    }
                }
                if (hitDisabled) a = 0;
            }

            if (manualDots.length) {
                for (let k = 0; k < manualDots.length; k += 1) {
                    const dot = manualDots[k];
                    const rad = (dot.r || 0.085) * minDim;
                    const dx = x - dot.x * width;
                    const dy = y - dot.y * height;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < rad) {
                        const strength = clamp(1 - ((dist - rad * 0.65) / (rad * 0.35)), 0, 1);
                        if (dot.type === "remove") {
                            a = Math.round(a * (1 - strength));
                        } else if (origPixels) {
                            data[i] = origPixels[i];
                            data[i + 1] = origPixels[i + 1];
                            data[i + 2] = origPixels[i + 2];
                            a = Math.round(Math.max(a, 255 * strength));
                        }
                    }
                }
            }
            data[i + 3] = a;
        }
    }

    abrCanvas.width = width;
    abrCanvas.height = height;
    const ctx = abrCanvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.putImageData(out, 0, 0);
    showingOriginal = false;
    hasAppliedCutout = true;
    if (abrCompareBtn) { abrCompareBtn.disabled = false; abrCompareBtn.textContent = "Edit Dots / Original"; }
    if (abrRunBtn) abrRunBtn.textContent = "Apply Cutout";
    commitCanvasBlob();
    renderDotsOverlay();
}

async function loadAiLibrary() {
    if (!aiLibPromise) {
        aiLibPromise = import(IMGLY_CDN).then((mod) => {
            if (!mod || typeof mod.removeBackground !== "function") throw new Error("AI library failed to initialize.");
            return mod;
        }).catch((err) => { aiLibPromise = null; throw err; });
    }
    return aiLibPromise;
}

function averageBorderColor(imageData, width, height) {
    const data = imageData.data;
    let sumR = 0, sumG = 0, sumB = 0, count = 0;
    const border = Math.max(1, Math.floor(Math.min(width, height) * 0.025));
    const add = (x, y) => {
        const i = ((y * width) + x) * 4;
        if (data[i + 3] < 10) return;
        sumR += data[i]; sumG += data[i + 1]; sumB += data[i + 2]; count += 1;
    };
    for (let x = 0; x < width; x += 1) {
        for (let b = 0; b < border; b += 1) { add(x, b); add(x, height - 1 - b); }
    }
    for (let y = border; y < height - border; y += 1) {
        for (let b = 0; b < border; b += 1) { add(b, y); add(width - 1 - b, y); }
    }
    if (!count) return { r: 255, g: 255, b: 255 };
    return { r: Math.round(sumR / count), g: Math.round(sumG / count), b: Math.round(sumB / count) };
}

function processSolidColor() {
    if (!sourceImage) { setStatus("Load an image first.", "error"); return; }
    const width = sourceImage.naturalWidth;
    const height = sourceImage.naturalHeight;
    const temp = document.createElement("canvas");
    temp.width = width;
    temp.height = height;
    const tctx = temp.getContext("2d", { willReadFrequently: true });
    if (!tctx) return;
    tctx.drawImage(sourceImage, 0, 0, width, height);
    const imageData = tctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const bg = averageBorderColor(imageData, width, height);

    const threshold = Number(abrThreshold?.value) || 0;
    const feather = Number(abrFeather?.value) || 0;
    const edgeEnd = Math.min(441, threshold + feather + 1);
    const total = width * height;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0, tail = 0;

    const tryPush = (idx) => {
        if (visited[idx]) return;
        const p = idx * 4;
        if (distRGB(data[p], data[p + 1], data[p + 2], bg.r, bg.g, bg.b) <= edgeEnd) {
            visited[idx] = 1;
            queue[tail++] = idx;
        }
    };
    for (let x = 0; x < width; x += 1) { tryPush(x); tryPush((height - 1) * width + x); }
    for (let y = 1; y < height - 1; y += 1) { tryPush(y * width); tryPush(y * width + (width - 1)); }
    while (head < tail) {
        const idx = queue[head++];
        const x = idx % width;
        const y = (idx - x) / width;
        if (x > 0) tryPush(idx - 1);
        if (x < width - 1) tryPush(idx + 1);
        if (y > 0) tryPush(idx - width);
        if (y < height - 1) tryPush(idx + width);
    }

    const edgeStart = Math.max(0, threshold - feather);
    for (let idx = 0; idx < total; idx += 1) {
        if (!visited[idx]) continue;
        const p = idx * 4;
        const d = distRGB(data[p], data[p + 1], data[p + 2], bg.r, bg.g, bg.b);
        if (d <= edgeStart) data[p + 3] = 0;
        else data[p + 3] = Math.round(clamp((d - edgeStart) / Math.max(1, edgeEnd - edgeStart), 0, 1) * 255);
    }

    abrCanvas.width = width;
    abrCanvas.height = height;
    abrCanvas.getContext("2d")?.putImageData(imageData, 0, 0);
    showingOriginal = false;
    if (abrCompareBtn) { abrCompareBtn.disabled = false; abrCompareBtn.textContent = "Show Original"; }
    if (abrMeta) abrMeta.textContent = `Image: ${width}\u00d7${height} \u00b7 Solid Color BG RGB(${bg.r}, ${bg.g}, ${bg.b})`;
    if (abrDotsToolbar) abrDotsToolbar.classList.add("hidden");
    if (abrDotsLayer) abrDotsLayer.style.display = "none";
    commitCanvasBlob();
    setStatus("Solid background removed (edge-connected flood fill).", "success");
}

async function detectAiObjectsForSelection() {
    if (!sourceFile || !sourceImage) { setStatus("Load an image first.", "error"); return; }
    if (isProcessing) return;
    isProcessing = true;
    if (abrRunBtn) abrRunBtn.disabled = true;
    setProgress(4, true);
    setStatus("Detecting objects & people with AI (cached after first use)...");

    try {
        const { removeBackground } = await loadAiLibrary();
        const blob = await removeBackground(sourceFile, {
            device: "cpu",
            model: "isnet_quint8",
            output: { format: "image/png" },
            progress: (key, current, total) => {
                if (total > 0) {
                    const pct = Math.round((current / total) * 100);
                    setProgress(Math.max(5, Math.min(96, pct)), true);
                    const label = String(key || "").includes("model") ? "Downloading AI model" : "Preparing AI engine";
                    setStatus(`${label}: ${pct}%`);
                }
            }
        });
        const url = URL.createObjectURL(blob);
        const cutoutImg = new Image();
        await new Promise((resolve, reject) => {
            cutoutImg.onload = resolve;
            cutoutImg.onerror = reject;
            cutoutImg.src = url;
        });
        URL.revokeObjectURL(url);

        const w = cutoutImg.naturalWidth || sourceImage.naturalWidth;
        const h = cutoutImg.naturalHeight || sourceImage.naturalHeight;
        const temp = document.createElement("canvas");
        temp.width = w;
        temp.height = h;
        const tctx = temp.getContext("2d", { willReadFrequently: true });
        tctx.drawImage(cutoutImg, 0, 0, w, h);
        aiRawBlob = blob;
        aiRawImageData = tctx.getImageData(0, 0, w, h);
        detectedMask = analyzeDetectedRegions(aiRawImageData);
        disabledRegions = new Set();
        manualDots = [];
        hasAppliedCutout = false;
        showingOriginal = true;

        drawOriginalWithDimmedRemoved();
        renderDotsOverlay();
        syncModeUI();
        if (abrCompareBtn) { abrCompareBtn.disabled = false; abrCompareBtn.textContent = "Preview Cutout"; }
        if (abrRunBtn) abrRunBtn.textContent = "Apply Cutout";
        if (abrMeta) abrMeta.textContent = `Image: ${w}\u00d7${h} \u00b7 ${detectedMask.regions.length} object(s) detected`;
        setProgress(100, false);
        setStatus("Dots ready! Click dots to keep (\u2713) or remove (\u2212), then click Apply Cutout.", "success");
        void saveAbrState();
    } catch (err) {
        console.error("[ABR AI]", err);
        setProgress(0, false);
        setStatus("AI model couldn't load (check internet or switch to Solid Color mode).", "error");
    } finally {
        isProcessing = false;
        if (abrRunBtn) abrRunBtn.disabled = false;
    }
}

async function restoreAbrState() {
    isRestoring = true;
    try {
        const s = readAbrSettings();
        if (s.mode === "ai" || s.mode === "color") activeMode = s.mode;
        syncModeUI();
        const db = await openAbrDb();
        const rec = await new Promise((resolve, reject) => {
            const tx = db.transaction(ABR_DB_STORE, "readonly");
            const req = tx.objectStore(ABR_DB_STORE).get(ABR_DB_KEY);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
        db.close();
        if (!rec || !rec.file) return;

        activeMode = rec.mode === "color" ? "color" : "ai";
        if (abrThreshold && Number.isFinite(Number(rec.threshold))) {
            abrThreshold.value = String(rec.threshold);
            if (abrThresholdText) abrThresholdText.textContent = String(rec.threshold);
        }
        if (abrFeather && Number.isFinite(Number(rec.feather))) {
            abrFeather.value = String(rec.feather);
            if (abrFeatherText) abrFeatherText.textContent = String(rec.feather);
        }
        sourceFile = rec.file;
        aiRawBlob = rec.aiRawBlob || null;
        disabledRegions = new Set(Array.isArray(rec.disabledRegions) ? rec.disabledRegions : []);
        manualDots = Array.isArray(rec.manualDots) ? rec.manualDots : [];
        hasAppliedCutout = Boolean(rec.hasAppliedCutout);

        const img = await new Promise((resolve, reject) => {
            const url = URL.createObjectURL(rec.file);
            const el = new Image();
            el.onload = () => { URL.revokeObjectURL(url); resolve(el); };
            el.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
            el.src = url;
        });
        sourceImage = img;
        abrDrop?.classList.add("hidden");
        abrChangeBtn?.classList.remove("hidden");
        abrClearBtn?.classList.remove("hidden");
        abrSlidersWrap?.classList.remove("hidden");
        abrPreviewWrap?.classList.remove("hidden");

        if (aiRawBlob) {
            const cutImg = await new Promise((resolve, reject) => {
                const url = URL.createObjectURL(aiRawBlob);
                const el = new Image();
                el.onload = () => { URL.revokeObjectURL(url); resolve(el); };
                el.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
                el.src = url;
            });
            const temp = document.createElement("canvas");
            temp.width = cutImg.naturalWidth || img.naturalWidth;
            temp.height = cutImg.naturalHeight || img.naturalHeight;
            temp.getContext("2d", { willReadFrequently: true }).drawImage(cutImg, 0, 0, temp.width, temp.height);
            aiRawImageData = temp.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, temp.width, temp.height);
            detectedMask = analyzeDetectedRegions(aiRawImageData);
        }

        syncModeUI();
        if (activeMode === "ai" && aiRawImageData) {
            if (hasAppliedCutout) {
                applyAiMaskRefinement();
                setStatus("Restored your saved cutout & selected dots.", "success");
            } else {
                showingOriginal = true;
                drawOriginalWithDimmedRemoved();
                renderDotsOverlay();
                if (abrCompareBtn) { abrCompareBtn.disabled = false; abrCompareBtn.textContent = "Preview Cutout"; }
                setStatus("Restored saved image & detected dots. Click Apply Cutout when ready.", "success");
            }
        } else if (activeMode === "color") {
            processSolidColor();
        } else {
            drawOriginalToCanvas();
            setStatus("Restored your saved image.");
        }
    } catch (_) {
    } finally {
        isRestoring = false;
    }
}

function runActiveMode() {
    if (activeMode === "ai") {
        if (aiRawImageData) {
            applyAiMaskRefinement();
            setStatus("Cutout applied from your selected dots!", "success");
            void saveAbrState();
        } else {
            void detectAiObjectsForSelection();
        }
    } else {
        processSolidColor();
    }
}

function loadFile(file) {
    if (!file || !file.type.startsWith("image/")) {
        setStatus("Please choose a valid image file.", "error");
        return;
    }
    sourceFile = file;
    aiRawBlob = null;
    aiRawImageData = null;
    detectedMask = null;
    disabledRegions = new Set();
    manualDots = [];
    outputBlob = null;
    showingOriginal = true;
    hasAppliedCutout = false;
    if (abrDownloadBtn) abrDownloadBtn.disabled = true;
    if (abrCompareBtn) abrCompareBtn.disabled = true;

    const reader = new FileReader();
    reader.onload = () => {
        const image = new Image();
        image.onload = () => {
            sourceImage = image;
            drawOriginalToCanvas();
            abrDrop?.classList.add("hidden");
            abrChangeBtn?.classList.remove("hidden");
            abrClearBtn?.classList.remove("hidden");
            abrPreviewWrap?.classList.remove("hidden");
            if (abrSlidersWrap) abrSlidersWrap.classList.remove("hidden");
            if (abrMeta) abrMeta.textContent = `Image: ${image.naturalWidth}\u00d7${image.naturalHeight}`;
            syncModeUI();
            renderDotsOverlay();
            void saveAbrState();
            if (activeMode === "ai") void detectAiObjectsForSelection();
            else processSolidColor();
        };
        image.onerror = () => setStatus("Could not load this image.", "error");
        image.src = String(reader.result || "");
    };
    reader.onerror = () => setStatus("Failed to read file.", "error");
    reader.readAsDataURL(file);
}

["dragenter", "dragover"].forEach((name) => {
    abrDrop?.addEventListener(name, (e) => { e.preventDefault(); abrDrop.classList.add("is-dragover"); });
});
["dragleave", "drop"].forEach((name) => {
    abrDrop?.addEventListener(name, (e) => { e.preventDefault(); abrDrop.classList.remove("is-dragover"); });
});
abrDrop?.addEventListener("drop", (e) => loadFile(e.dataTransfer?.files?.[0]));
abrDrop?.addEventListener("click", () => abrFile?.click());
abrDrop?.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrFile?.click(); } });
abrFile?.addEventListener("change", () => loadFile(abrFile.files?.[0]));

abrModeAiBtn?.addEventListener("click", () => {
    if (activeMode === "ai") return;
    activeMode = "ai";
    syncModeUI();
    writeAbrSettings({ mode: "ai" });
    if (sourceImage) {
        if (aiRawImageData) {
            showingOriginal = true;
            drawOriginalWithDimmedRemoved();
            renderDotsOverlay();
        } else {
            void detectAiObjectsForSelection();
        }
        void saveAbrState();
    }
});
abrModeColorBtn?.addEventListener("click", () => {
    if (activeMode === "color") return;
    activeMode = "color";
    syncModeUI();
    writeAbrSettings({ mode: "color" });
    if (sourceImage) {
        processSolidColor();
        void saveAbrState();
    }
});

abrToolToggle?.addEventListener("click", () => { dotTool = "toggle"; syncDotToolUI(); });
abrToolAddKeep?.addEventListener("click", () => { dotTool = "add-keep"; syncDotToolUI(); });
abrToolAddRemove?.addEventListener("click", () => { dotTool = "add-remove"; syncDotToolUI(); });
abrKeepAllBtn?.addEventListener("click", () => {
    disabledRegions.clear();
    renderDotsOverlay();
    if (showingOriginal) drawOriginalWithDimmedRemoved();
    else applyAiMaskRefinement();
    void saveAbrState();
});
abrResetDotsBtn?.addEventListener("click", () => {
    disabledRegions.clear();
    manualDots = [];
    dotTool = "toggle";
    syncDotToolUI();
    renderDotsOverlay();
    if (showingOriginal) drawOriginalWithDimmedRemoved();
    else applyAiMaskRefinement();
    void saveAbrState();
});

abrDotsLayer?.addEventListener("click", (e) => {
    if (dotTool === "toggle" || !aiRawImageData) return;
    const rect = abrDotsLayer.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const y = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    manualDots.push({ x, y, type: dotTool === "add-keep" ? "keep" : "remove", r: 0.085 });
    renderDotsOverlay();
    if (showingOriginal) drawOriginalWithDimmedRemoved();
    else applyAiMaskRefinement();
    void saveAbrState();
});

let saveSliderTimer = 0;
[abrThreshold, abrFeather].forEach((input) => {
    input?.addEventListener("input", () => {
        if (abrThresholdText) abrThresholdText.textContent = abrThreshold.value;
        if (abrFeatherText) abrFeatherText.textContent = abrFeather.value;
        if (!sourceImage) return;
        if (activeMode === "ai" && aiRawImageData && !showingOriginal) applyAiMaskRefinement();
        else if (activeMode === "color") processSolidColor();
        if (saveSliderTimer) clearTimeout(saveSliderTimer);
        saveSliderTimer = setTimeout(() => { void saveAbrState(); }, 250);
    });
});

abrRunBtn?.addEventListener("click", runActiveMode);
abrChangeBtn?.addEventListener("click", () => abrFile?.click());
abrClearBtn?.addEventListener("click", () => {
    sourceFile = null; sourceImage = null; outputBlob = null;
    aiRawBlob = null; aiRawImageData = null; detectedMask = null;
    disabledRegions.clear(); manualDots = []; dotTool = "toggle";
    showingOriginal = false; hasAppliedCutout = false;
    if (abrFile) abrFile.value = "";
    abrDrop?.classList.remove("hidden");
    abrChangeBtn?.classList.add("hidden");
    abrClearBtn?.classList.add("hidden");
    abrPreviewWrap?.classList.add("hidden");
    abrDotsToolbar?.classList.add("hidden");
    if (activeMode === "ai") abrSlidersWrap?.classList.add("hidden");
    if (abrCompareBtn) { abrCompareBtn.disabled = true; abrCompareBtn.textContent = "Show Original"; }
    if (abrDownloadBtn) abrDownloadBtn.disabled = true;
    if (abrMeta) abrMeta.textContent = "Image: --";
    syncDotToolUI();
    syncModeUI();
    setStatus("");
    void clearAbrState();
});
abrPreviewWrap?.addEventListener("dragover", (e) => e.preventDefault());
abrPreviewWrap?.addEventListener("drop", (e) => { e.preventDefault(); loadFile(e.dataTransfer?.files?.[0]); });

abrCompareBtn?.addEventListener("click", () => {
    if (!sourceImage) return;
    showingOriginal = !showingOriginal;
    if (showingOriginal) {
        if (activeMode === "ai" && aiRawImageData) drawOriginalWithDimmedRemoved();
        else drawOriginalToCanvas();
        abrCompareBtn.textContent = "Preview Cutout";
    } else {
        if (activeMode === "ai" && aiRawImageData) applyAiMaskRefinement();
        else processSolidColor();
    }
    renderDotsOverlay();
});

abrDownloadBtn?.addEventListener("click", () => {
    if (!outputBlob) return;
    const base = window.pwtCleanFileName ? window.pwtCleanFileName(sourceFile?.name || "image") : "image";
    const url = URL.createObjectURL(outputBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${base}-no-bg.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});

syncDotToolUI();
syncModeUI();
void restoreAbrState();
