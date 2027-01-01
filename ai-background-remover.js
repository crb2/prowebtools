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
const abrToolAddKeep = document.getElementById("abrToolAddKeep");
const abrToolAddRemove = document.getElementById("abrToolAddRemove");
const abrAutoBtn = document.getElementById("abrAutoBtn");
const abrUndoBtn = document.getElementById("abrUndoBtn");
const abrResetDotsBtn = document.getElementById("abrResetDotsBtn");
const abrProgressWrap = document.getElementById("abrProgressWrap");
const abrProgressFill = document.getElementById("abrProgressFill");
const abrModeAiBtn = document.getElementById("abrModeAi");
const abrModeColorBtn = document.getElementById("abrModeColor");
const abrSlidersWrap = document.getElementById("abrSlidersWrap");

const TRANSFORMERS_CDN = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1";
const SAM_MODEL_ID = "Xenova/slimsam-77-uniform";
const IMGLY_CDN = "https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm";

const ABR_DB_NAME = "pwt_abr_db_v1";
const ABR_DB_STORE = "state";
const ABR_DB_KEY = "current";
const ABR_SETTINGS_KEY = "pwt_abr_settings_v1";

const SAM_MAX_INPUT = 1024;
const WORK_MAX_DIM = 1400; // Internal mask composition cap; upscaled cleanly for full-res export

let sourceFile = null;
let sourceImage = null;
let outputBlob = null;

// SlimSAM state
let transformersMod = null;
let samModel = null;
let samProcessor = null;
let samLoadPromise = null;
let samEmbeddings = null; // { image_embeddings, image_positional_embeddings }
let samMeta = null; // { origW, origH, reshW, reshH, workW, workH }
let samReadyForFile = null;
let samEmbedPromise = null;

// Auto Subject (@imgly) optional mask
let aiLibPromise = null;
let autoMaskBlob = null;
let autoMaskAlpha = null; // Uint8Array (workW * workH)

// User interactive real AI objects
// Each object: { id, points: [{ x, y, label: 1|0 }], logits: Float32Array (256*256), validW, validH, maskW, maskH }
let samObjects = [];
let nextObjId = 1;
let undoStack = []; // snapshots for clean Undo: { type: 'add-obj'|'add-neg'|'auto', objId, ptIdx }
let combinedAlpha = null; // Float32Array or Uint8Array (workW * workH), 0..255 soft alpha
let cachedCombinedMaskBlob = null;

// Tool & view state
let dotTool = "keep"; // "keep" | "remove"
let activeMode = "ai"; // "ai" | "color"
let showingOriginal = true;
let hasAppliedCutout = false;
let isProcessing = false;
let isDecoding = false;
let isRestoring = false;
let saveSliderTimer = 0;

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

function sigmoid(x) {
    if (x >= 16) return 1;
    if (x <= -16) return 0;
    return 1 / (1 + Math.exp(-x));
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

function getWorkDims(img) {
    const w = img.naturalWidth || img.width || 1;
    const h = img.naturalHeight || img.height || 1;
    const scale = Math.min(1, WORK_MAX_DIM / Math.max(w, h));
    return {
        fullW: w,
        fullH: h,
        workW: Math.max(1, Math.round(w * scale)),
        workH: Math.max(1, Math.round(h * scale))
    };
}

function hasAnySelection() {
    return samObjects.length > 0 || Boolean(autoMaskAlpha) || Boolean(cachedCombinedMaskBlob);
}

function updateMetaText(extra = "") {
    if (!abrMeta) return;
    if (!sourceImage) { abrMeta.textContent = "Image: --"; return; }
    const dims = `${sourceImage.naturalWidth}\u00d7${sourceImage.naturalHeight}`;
    if (extra) { abrMeta.textContent = `Image: ${dims} \u00b7 ${extra}`; return; }
    if (activeMode === "ai") {
        const parts = [];
        if (samObjects.length) parts.push(`${samObjects.length} AI object${samObjects.length === 1 ? "" : "s"}`);
        if (autoMaskAlpha) parts.push("Auto subject");
        abrMeta.textContent = parts.length ? `Image: ${dims} \u00b7 ${parts.join(" + ")}` : `Image: ${dims}`;
    } else {
        abrMeta.textContent = `Image: ${dims}`;
    }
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

async function encodeAlphaBlob(alphaArr, w, h) {
    if (!alphaArr || !w || !h) return null;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    const imgData = ctx.createImageData(w, h);
    const d = imgData.data;
    for (let i = 0; i < w * h; i += 1) {
        const v = alphaArr[i];
        const p = i * 4;
        d[p] = 255; d[p + 1] = 255; d[p + 2] = 255; d[p + 3] = v;
    }
    ctx.putImageData(imgData, 0, 0);
    return new Promise((resolve) => c.toBlob((b) => resolve(b || null), "image/png"));
}

async function decodeAlphaBlob(blob, targetW, targetH) {
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    try {
        const img = new Image();
        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = url;
        });
        const c = document.createElement("canvas");
        c.width = targetW;
        c.height = targetH;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const data = ctx.getImageData(0, 0, targetW, targetH).data;
        const alpha = new Uint8Array(targetW * targetH);
        for (let i = 0; i < targetW * targetH; i += 1) alpha[i] = data[i * 4 + 3];
        return alpha;
    } finally {
        URL.revokeObjectURL(url);
    }
}

async function saveAbrState() {
    if (isRestoring || !sourceFile) return;
    writeAbrSettings({
        mode: activeMode,
        threshold: Number(abrThreshold?.value ?? (activeMode === "ai" ? 128 : 42)),
        feather: Number(abrFeather?.value ?? 18)
    });
    try {
        let maskBlobToSave = cachedCombinedMaskBlob;
        if (combinedAlpha && sourceImage) {
            const { workW, workH } = getWorkDims(sourceImage);
            maskBlobToSave = await encodeAlphaBlob(combinedAlpha, workW, workH);
            cachedCombinedMaskBlob = maskBlobToSave;
        } else if (!samObjects.length && !autoMaskAlpha) {
            maskBlobToSave = null;
            cachedCombinedMaskBlob = null;
        }
        const serializedObjects = samObjects.map((o) => ({
            id: o.id,
            points: o.points.map((pt) => ({ x: pt.x, y: pt.y, label: pt.label }))
        }));
        const db = await openAbrDb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(ABR_DB_STORE, "readwrite");
            tx.objectStore(ABR_DB_STORE).put({
                version: 2,
                file: sourceFile,
                name: sourceFile.name || "image.png",
                type: sourceFile.type || "image/png",
                mode: activeMode,
                threshold: Number(abrThreshold?.value ?? 128),
                feather: Number(abrFeather?.value ?? 18),
                samObjects: serializedObjects,
                autoMaskBlob: autoMaskBlob || null,
                combinedMaskBlob: maskBlobToSave || null,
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
    if (abrToolAddKeep) {
        const on = dotTool === "keep";
        abrToolAddKeep.classList.toggle("is-active", on);
        abrToolAddKeep.setAttribute("aria-pressed", on ? "true" : "false");
    }
    if (abrToolAddRemove) {
        const on = dotTool === "remove";
        abrToolAddRemove.classList.toggle("is-active", on);
        abrToolAddRemove.setAttribute("aria-pressed", on ? "true" : "false");
    }
    if (abrDotsLayer) {
        abrDotsLayer.classList.toggle("is-placing", activeMode === "ai" && Boolean(sourceImage));
        abrDotsLayer.classList.toggle("is-removing", dotTool === "remove");
    }
    if (abrUndoBtn) {
        abrUndoBtn.disabled = undoStack.length === 0;
    }
    if (abrResetDotsBtn) {
        abrResetDotsBtn.disabled = !samObjects.length && !autoMaskAlpha && !combinedAlpha;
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
        if (isAi) abrRunBtn.textContent = hasAnySelection() ? "Apply Cutout" : "Auto Subject";
        else abrRunBtn.textContent = "Remove Background";
    }
    if (abrSlidersWrap) abrSlidersWrap.classList.toggle("hidden", !sourceImage && isAi);
    if (abrDotsToolbar) abrDotsToolbar.classList.toggle("hidden", !(isAi && sourceImage));
    if (abrDotsLayer) abrDotsLayer.style.display = (isAi && sourceImage) ? "" : "none";
    syncDotToolUI();
}

// Bilinear sample a single SlimSAM 256×256 logit mask onto (workW, workH) and return soft 0..255 alpha
function sampleObjectLogitsToAlpha(logits, validW, validH, workW, workH, dstAlpha) {
    for (let y = 0; y < workH; y += 1) {
        const fy = (y / Math.max(1, workH - 1)) * (validH - 1);
        const y0 = Math.max(0, Math.min(255, Math.floor(fy)));
        const y1 = Math.min(255, y0 + 1);
        const wy = fy - y0;
        const row0 = y0 * 256;
        const row1 = y1 * 256;
        const outRow = y * workW;
        for (let x = 0; x < workW; x += 1) {
            const fx = (x / Math.max(1, workW - 1)) * (validW - 1);
            const x0 = Math.max(0, Math.min(255, Math.floor(fx)));
            const x1 = Math.min(255, x0 + 1);
            const wx = fx - x0;
            const v00 = logits[row0 + x0];
            const v10 = logits[row0 + x1];
            const v01 = logits[row1 + x0];
            const v11 = logits[row1 + x1];
            const v0 = v00 + (v10 - v00) * wx;
            const v1 = v01 + (v11 - v01) * wx;
            const logit = v0 + (v1 - v0) * wy;
            const a = Math.round(sigmoid(logit) * 255);
            const idx = outRow + x;
            if (a > dstAlpha[idx]) dstAlpha[idx] = a;
        }
    }
}

function rebuildCombinedAlpha() {
    if (!sourceImage) { combinedAlpha = null; return; }
    const { workW, workH } = getWorkDims(sourceImage);
    const hasSamLogits = samObjects.some((o) => Boolean(o.logits));
    if (!hasSamLogits && !autoMaskAlpha) {
        combinedAlpha = null;
        return;
    }
    const merged = new Uint8Array(workW * workH);
    if (autoMaskAlpha && autoMaskAlpha.length === workW * workH) {
        merged.set(autoMaskAlpha);
    }
    samObjects.forEach((obj) => {
        if (!obj.logits) return;
        sampleObjectLogitsToAlpha(obj.logits, obj.validW, obj.validH, workW, workH, merged);
    });
    combinedAlpha = merged;
}

function refineAlphaValue(rawA, low, high, span) {
    if (rawA <= low) return 0;
    if (rawA >= high) return 255;
    return Math.round(clamp((rawA - low) / span, 0, 1) * 255);
}

function buildRefinedAlphaCanvas(alphaArr, w, h) {
    const cutoff = Number(abrThreshold?.value ?? 128);
    const feather = Math.max(1, Number(abrFeather?.value ?? 18));
    const low = Math.max(0, cutoff - feather);
    const high = Math.min(255, cutoff + feather);
    const span = Math.max(1, high - low);

    const out = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i += 1) {
        out[i] = refineAlphaValue(alphaArr[i], low, high, span);
    }
    return out;
}

function renderDotsOverlay() {
    if (!abrDotsLayer) return;
    abrDotsLayer.innerHTML = "";
    const show = activeMode === "ai" && Boolean(sourceImage);
    if (abrDotsToolbar) abrDotsToolbar.classList.toggle("hidden", !show);
    abrDotsLayer.style.display = show ? "" : "none";
    if (!show) return;

    const totalNegs = samObjects.reduce((s, o) => s + o.points.filter((pt) => pt.label === 0).length, 0);
    if (abrDotsInfo) {
        if (!samObjects.length && !autoMaskAlpha) {
            abrDotsInfo.textContent = "Click any person or object to keep it (+)";
        } else {
            const parts = [];
            if (samObjects.length) parts.push(`${samObjects.length} object${samObjects.length === 1 ? "" : "s"} kept`);
            if (autoMaskAlpha) parts.push("Auto subject");
            if (totalNegs) parts.push(`${totalNegs} cut${totalNegs === 1 ? "" : "s"}`);
            abrDotsInfo.textContent = parts.join(" \u00b7 ");
        }
    }

    samObjects.forEach((obj, objIdx) => {
        obj.points.forEach((pt, ptIdx) => {
            const isKeep = pt.label === 1;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `abr-dot ${isKeep ? "is-keep" : "is-remove is-manual"}`;
            btn.style.left = `${(pt.x * 100).toFixed(2)}%`;
            btn.style.top = `${(pt.y * 100).toFixed(2)}%`;
            btn.textContent = isKeep ? "+" : "\u2212";
            btn.title = isKeep
                ? `Object ${objIdx + 1} (click dot to remove this object)`
                : `Cutout refinement (click dot to undo this cut)`;
            btn.setAttribute("aria-label", btn.title);
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                void handleDotDelete(obj.id, ptIdx);
            });
            abrDotsLayer.appendChild(btn);
        });
    });
    syncDotToolUI();
}

function drawOriginalToCanvas() {
    if (!sourceImage || !abrCanvas) return;
    const { workW, workH } = getWorkDims(sourceImage);
    abrCanvas.width = workW;
    abrCanvas.height = workH;
    const ctx = abrCanvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, workW, workH);
    ctx.drawImage(sourceImage, 0, 0, workW, workH);
}

// Selection preview: original image bright inside selected AI silhouettes, dimmed outside, with crisp green edge contour!
function renderSelectionView() {
    if (!sourceImage || !abrCanvas) return;
    const { workW, workH } = getWorkDims(sourceImage);
    abrCanvas.width = workW;
    abrCanvas.height = workH;
    const ctx = abrCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.clearRect(0, 0, workW, workH);
    ctx.drawImage(sourceImage, 0, 0, workW, workH);

    if (!combinedAlpha || combinedAlpha.length !== workW * workH) {
        if (abrCompareBtn) { abrCompareBtn.disabled = true; abrCompareBtn.textContent = "Preview Cutout"; }
        return;
    }

    const refined = buildRefinedAlphaCanvas(combinedAlpha, workW, workH);
    const imgData = ctx.getImageData(0, 0, workW, workH);
    const d = imgData.data;
    const total = workW * workH;
    for (let y = 0; y < workH; y += 1) {
        const row = y * workW;
        for (let x = 0; x < workW; x += 1) {
            const idx = row + x;
            const a = refined[idx];
            const p = idx * 4;
            if (a < 128) {
                // Dim unselected background so every real AI silhouette pops cleanly
                d[p] = Math.round(d[p] * 0.34);
                d[p + 1] = Math.round(d[p + 1] * 0.34);
                d[p + 2] = Math.round(d[p + 2] * 0.34);
            } else {
                // Crisp subtle emerald contour strictly on outer boundary of each selected silhouette
                const isEdge =
                    (x > 0 && refined[idx - 1] < 128) ||
                    (x < workW - 1 && refined[idx + 1] < 128) ||
                    (y > 0 && refined[idx - workW] < 128) ||
                    (y < workH - 1 && refined[idx + workW] < 128) ||
                    (x > 1 && refined[idx - 2] < 128) ||
                    (x < workW - 2 && refined[idx + 2] < 128) ||
                    (y > 1 && refined[idx - workW * 2] < 128) ||
                    (y < workH - 2 && refined[idx + workW * 2] < 128);
                if (isEdge) {
                    d[p] = 34;
                    d[p + 1] = 197;
                    d[p + 2] = 94;
                }
            }
        }
    }
    ctx.putImageData(imgData, 0, 0);
    if (abrCompareBtn) { abrCompareBtn.disabled = false; abrCompareBtn.textContent = "Preview Cutout"; }
    updateExportBlob();
}

// Cutout view: real transparent checkerboard PNG preview!
function renderCutoutView() {
    if (!sourceImage || !abrCanvas || !combinedAlpha) return;
    const { workW, workH } = getWorkDims(sourceImage);
    abrCanvas.width = workW;
    abrCanvas.height = workH;
    const ctx = abrCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.clearRect(0, 0, workW, workH);
    ctx.drawImage(sourceImage, 0, 0, workW, workH);
    const refined = buildRefinedAlphaCanvas(combinedAlpha, workW, workH);
    const imgData = ctx.getImageData(0, 0, workW, workH);
    const d = imgData.data;
    for (let i = 0; i < workW * workH; i += 1) {
        d[i * 4 + 3] = refined[i];
    }
    ctx.putImageData(imgData, 0, 0);
    if (abrCompareBtn) { abrCompareBtn.disabled = false; abrCompareBtn.textContent = "Edit Selection"; }
    updateExportBlob();
}

function updateActiveView() {
    if (!sourceImage) return;
    if (activeMode === "ai") {
        if (combinedAlpha && !showingOriginal) renderCutoutView();
        else renderSelectionView();
        renderDotsOverlay();
        updateMetaText();
        syncModeUI();
    }
}

let exportBlobTimer = 0;
function updateExportBlob() {
    if (!sourceImage || !combinedAlpha) {
        outputBlob = null;
        if (abrDownloadBtn) abrDownloadBtn.disabled = true;
        return;
    }
    if (abrDownloadBtn) abrDownloadBtn.disabled = false;
    if (exportBlobTimer) clearTimeout(exportBlobTimer);
    exportBlobTimer = setTimeout(() => { void buildFullResOutputBlob(); }, 180);
}

async function buildFullResOutputBlob() {
    if (!sourceImage || !combinedAlpha) return null;
    const { fullW, fullH, workW, workH } = getWorkDims(sourceImage);
    const refined = buildRefinedAlphaCanvas(combinedAlpha, workW, workH);

    // Put refined alpha onto a work-size mask canvas
    const mc = document.createElement("canvas");
    mc.width = workW;
    mc.height = workH;
    const mctx = mc.getContext("2d");
    const md = mctx.createImageData(workW, workH);
    for (let i = 0; i < workW * workH; i += 1) {
        const p = i * 4;
        md.data[p] = 255; md.data[p + 1] = 255; md.data[p + 2] = 255; md.data[p + 3] = refined[i];
    }
    mctx.putImageData(md, 0, 0);

    // Composite full-resolution original image with smooth bilinear alpha mask
    const fc = document.createElement("canvas");
    fc.width = fullW;
    fc.height = fullH;
    const fctx = fc.getContext("2d");
    fctx.drawImage(sourceImage, 0, 0, fullW, fullH);
    fctx.globalCompositeOperation = "destination-in";
    fctx.imageSmoothingEnabled = true;
    fctx.imageSmoothingQuality = "high";
    fctx.drawImage(mc, 0, 0, fullW, fullH);
    fctx.globalCompositeOperation = "source-over";

    const blob = await new Promise((resolve) => fc.toBlob((b) => resolve(b || null), "image/png"));
    outputBlob = blob;
    if (abrDownloadBtn) abrDownloadBtn.disabled = !blob;
    return blob;
}

// ---------- SlimSAM Engine (real point-prompted segmentation) ----------
async function ensureSamLoaded() {
    if (samModel && samProcessor && transformersMod) return;
    if (!samLoadPromise) {
        samLoadPromise = (async () => {
            setProgress(4, true);
            setStatus("Loading AI Object Selector (cached after first use)...");
            const mod = await import(TRANSFORMERS_CDN);
            mod.env.allowLocalModels = false;
            if (mod.env.backends?.onnx?.wasm) {
                mod.env.backends.onnx.wasm.numThreads = 1;
                mod.env.backends.onnx.wasm.proxy = false;
            }
            const fileProgress = new Map();
            const progressCallback = (info) => {
                if (!info || !info.file) return;
                if (info.status === "progress" && info.total > 0) {
                    fileProgress.set(info.file, info.loaded / info.total);
                    let sum = 0;
                    fileProgress.forEach((v) => { sum += v; });
                    const avg = sum / Math.max(2, fileProgress.size);
                    setProgress(Math.max(6, Math.min(92, Math.round(avg * 90))), true);
                    setStatus(`Downloading AI selector: ${Math.round(avg * 100)}%`);
                }
            };
            const model = await mod.SamModel.from_pretrained(SAM_MODEL_ID, {
                dtype: "q8",
                device: "wasm",
                progress_callback: progressCallback
            });
            const processor = await mod.AutoProcessor.from_pretrained(SAM_MODEL_ID);
            transformersMod = mod;
            samModel = model;
            samProcessor = processor;
        })().catch((err) => {
            samLoadPromise = null;
            throw err;
        });
    }
    return samLoadPromise;
}

async function ensureSamEmbeddings() {
    if (!sourceImage || !sourceFile) throw new Error("No image loaded.");
    if (samEmbeddings && samReadyForFile === sourceFile && samMeta) return;
    if (samEmbedPromise && samReadyForFile === sourceFile) return samEmbedPromise;

    const currentFile = sourceFile;
    samReadyForFile = currentFile;
    samEmbedPromise = (async () => {
        await ensureSamLoaded();
        if (sourceFile !== currentFile) return;

        setProgress(94, true);
        setStatus("Scanning image objects so clicking is instant...");

        const { workW, workH } = getWorkDims(sourceImage);
        const encScale = Math.min(1, SAM_MAX_INPUT / Math.max(sourceImage.naturalWidth, sourceImage.naturalHeight));
        const encW = Math.max(1, Math.round(sourceImage.naturalWidth * encScale));
        const encH = Math.max(1, Math.round(sourceImage.naturalHeight * encScale));
        const encCanvas = document.createElement("canvas");
        encCanvas.width = encW;
        encCanvas.height = encH;
        encCanvas.getContext("2d").drawImage(sourceImage, 0, 0, encW, encH);

        const rawImage = transformersMod.RawImage.fromCanvas(encCanvas);
        const imageInputs = await samProcessor(rawImage);
        const embeddings = await samModel.get_image_embeddings(imageInputs);
        if (sourceFile !== currentFile) return;

        const [origH, origW] = imageInputs.original_sizes[0];
        const [reshH, reshW] = imageInputs.reshaped_input_sizes[0];
        samEmbeddings = embeddings;
        samMeta = { origW, origH, reshW, reshH, workW, workH };
        setProgress(100, false);

        // If objects were restored from IndexedDB without logits yet, re-decode silently so negative cuts work immediately!
        for (const obj of samObjects) {
            if (!obj.logits && obj.points.length) {
                await decodeObjectMask(obj);
            }
        }
        rebuildCombinedAlpha();
        updateActiveView();
        setStatus("AI ready! Click any person or object to select its exact silhouette (+).", "success");
    })().catch((err) => {
        samEmbedPromise = null;
        samReadyForFile = null;
        setProgress(0, false);
        console.error("[ABR SlimSAM]", err);
        setStatus("AI selector couldn't load (check internet or switch to Solid Color mode).", "error");
        throw err;
    });
    return samEmbedPromise;
}

async function decodeObjectMask(obj) {
    if (!samEmbeddings || !samMeta || !transformersMod || !samModel) return;
    if (!obj.points.length) return;
    const { origW, origH, reshW, reshH, workW, workH } = samMeta;
    const sx = reshW / origW;
    const sy = reshH / origH;
    const n = obj.points.length;
    const flatPts = new Float32Array(n * 2);
    const flatLbl = new BigInt64Array(n);
    for (let i = 0; i < n; i += 1) {
        flatPts[i * 2] = obj.points[i].x * origW * sx;
        flatPts[i * 2 + 1] = obj.points[i].y * origH * sy;
        flatLbl[i] = BigInt(obj.points[i].label);
    }
    const out = await samModel({
        ...samEmbeddings,
        input_points: new transformersMod.Tensor("float32", flatPts, [1, 1, n, 2]),
        input_labels: new transformersMod.Tensor("int64", flatLbl, [1, 1, n])
    });
    const scores = out.iou_scores.data;
    const stride = 256 * 256;
    const validW = (reshW / 1024) * 256;
    const validH = (reshH / 1024) * 256;
    let best = 0;
    let maxScore = -Infinity;
    for (let i = 0; i < scores.length; i += 1) {
        if (scores[i] > maxScore) { maxScore = scores[i]; best = i; }
    }
    // On single-point object selection, SAM outputs [subpart, part, whole].
    // Avoid getting stuck on a tiny button/buckle subpart if a full-body/object mask also has strong confidence.
    if (n === 1 && scores.length > 1) {
        let bestArea = -1;
        for (let i = 0; i < scores.length; i += 1) {
            if (scores[i] < maxScore - 0.16) continue;
            const base = i * stride;
            let area = 0;
            for (let y = 0; y < Math.min(256, Math.ceil(validH)); y += 2) {
                const row = base + y * 256;
                for (let x = 0; x < Math.min(256, Math.ceil(validW)); x += 2) {
                    if (out.pred_masks.data[row + x] > 0) area += 1;
                }
            }
            if (area > bestArea) { bestArea = area; best = i; }
        }
    }
    const offset = best * stride;
    obj.logits = new Float32Array(out.pred_masks.data.subarray(offset, offset + stride));
    obj.validW = validW;
    obj.validH = validH;
    obj.maskW = workW;
    obj.maskH = workH;
}

function findObjectAtNormalizedPoint(nx, ny) {
    if (!sourceImage) return null;
    const { workW, workH } = getWorkDims(sourceImage);
    const px = Math.min(workW - 1, Math.max(0, Math.round(nx * workW)));
    const py = Math.min(workH - 1, Math.max(0, Math.round(ny * workH)));

    // Prefer an object whose mask actually covers (px, py)
    for (let i = samObjects.length - 1; i >= 0; i -= 1) {
        const obj = samObjects[i];
        if (!obj.logits) continue;
        const fx = (px / Math.max(1, workW - 1)) * (obj.validW - 1);
        const fy = (py / Math.max(1, workH - 1)) * (obj.validH - 1);
        const mx = Math.min(255, Math.max(0, Math.round(fx)));
        const my = Math.min(255, Math.max(0, Math.round(fy)));
        if (obj.logits[my * 256 + mx] > 0) return obj;
    }
    // Fallback: closest object keep-dot if any exist
    let bestObj = null;
    let bestDist = Infinity;
    samObjects.forEach((obj) => {
        const kp = obj.points.find((pt) => pt.label === 1);
        if (!kp) return;
        const d = Math.hypot(kp.x - nx, kp.y - ny);
        if (d < bestDist) { bestDist = d; bestObj = obj; }
    });
    return bestDist <= 0.35 ? bestObj : null;
}

async function handleStageClick(e) {
    if (activeMode !== "ai" || !sourceImage || isDecoding) return;
    const rect = abrDotsLayer.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = clamp((e.clientX - rect.left) / rect.width, 0.002, 0.998);
    const ny = clamp((e.clientY - rect.top) / rect.height, 0.002, 0.998);

    isDecoding = true;
    try {
        await ensureSamEmbeddings();
        if (dotTool === "keep") {
            const obj = { id: nextObjId++, points: [{ x: nx, y: ny, label: 1 }], logits: null, validW: 256, validH: 256 };
            setStatus("Segmenting object with AI...");
            await decodeObjectMask(obj);
            samObjects.push(obj);
            undoStack.push({ type: "add-obj", objId: obj.id });
            rebuildCombinedAlpha();
            updateActiveView();
            setStatus("Object selected! Click another person/object to add it, or switch to \u2212 Remove Area.", "success");
            void saveAbrState();
        } else {
            const target = findObjectAtNormalizedPoint(nx, ny);
            if (!target) {
                setStatus("Click inside a highlighted object to cut part of it out, or click its green + dot to delete it.", "error");
                return;
            }
            target.points.push({ x: nx, y: ny, label: 0 });
            const ptIdx = target.points.length - 1;
            setStatus("Refining silhouette...");
            await decodeObjectMask(target);
            undoStack.push({ type: "add-neg", objId: target.id, ptIdx });
            rebuildCombinedAlpha();
            updateActiveView();
            setStatus("Area excluded cleanly with AI.", "success");
            void saveAbrState();
        }
    } catch (_) {
    } finally {
        isDecoding = false;
    }
}

async function handleDotDelete(objId, ptIdx) {
    if (isDecoding) return;
    const objIdx = samObjects.findIndex((o) => o.id === objId);
    if (objIdx === -1) return;
    const obj = samObjects[objIdx];
    const pt = obj.points[ptIdx];
    if (!pt) return;
    if (pt.label === 1) {
        // Delete entire object
        samObjects.splice(objIdx, 1);
        undoStack = undoStack.filter((u) => u.objId !== objId);
        rebuildCombinedAlpha();
        updateActiveView();
        setStatus(samObjects.length || autoMaskAlpha ? "Object removed from selection." : "All objects cleared. Click any object to select it.");
        void saveAbrState();
    } else {
        // Delete negative refinement and re-decode object
        isDecoding = true;
        try {
            obj.points.splice(ptIdx, 1);
            await ensureSamEmbeddings();
            await decodeObjectMask(obj);
            rebuildCombinedAlpha();
            updateActiveView();
            setStatus("Cutout refinement removed.", "success");
            void saveAbrState();
        } finally {
            isDecoding = false;
        }
    }
}

async function handleUndo() {
    if (isDecoding || !undoStack.length) return;
    const last = undoStack.pop();
    if (last.type === "auto") {
        autoMaskAlpha = null;
        autoMaskBlob = null;
        rebuildCombinedAlpha();
        updateActiveView();
        setStatus("Auto subject undone.");
        void saveAbrState();
        return;
    }
    if (last.type === "add-obj") {
        const idx = samObjects.findIndex((o) => o.id === last.objId);
        if (idx !== -1) samObjects.splice(idx, 1);
        rebuildCombinedAlpha();
        updateActiveView();
        setStatus("Undid last object.");
        void saveAbrState();
        return;
    }
    if (last.type === "add-neg") {
        const obj = samObjects.find((o) => o.id === last.objId);
        if (obj && obj.points.length > 1) {
            obj.points.pop();
            isDecoding = true;
            try {
                await ensureSamEmbeddings();
                await decodeObjectMask(obj);
                rebuildCombinedAlpha();
                updateActiveView();
                setStatus("Undid last cut.");
                void saveAbrState();
            } finally {
                isDecoding = false;
            }
        }
    }
}

// ---------- Optional One-Click Auto Subject (@imgly) ----------
async function loadAiAutoLibrary() {
    if (!aiLibPromise) {
        aiLibPromise = import(IMGLY_CDN).then((mod) => {
            if (!mod || typeof mod.removeBackground !== "function") throw new Error("Auto subject library failed.");
            return mod;
        }).catch((err) => { aiLibPromise = null; throw err; });
    }
    return aiLibPromise;
}

async function runAutoSubject() {
    if (!sourceFile || !sourceImage || isProcessing) return;
    isProcessing = true;
    if (abrAutoBtn) abrAutoBtn.disabled = true;
    if (abrRunBtn) abrRunBtn.disabled = true;
    setProgress(5, true);
    setStatus("Running Auto Subject detection (you can still add more objects with + Keep Object)...");
    try {
        const { removeBackground } = await loadAiAutoLibrary();
        const blob = await removeBackground(sourceFile, {
            device: "cpu",
            model: "isnet_quint8",
            output: { format: "image/png" },
            progress: (key, current, total) => {
                if (total > 0) {
                    const pct = Math.round((current / total) * 100);
                    setProgress(Math.max(6, Math.min(96, pct)), true);
                    setStatus(`${String(key || "").includes("model") ? "Downloading auto model" : "Preparing auto engine"}: ${pct}%`);
                }
            }
        });
        const { workW, workH } = getWorkDims(sourceImage);
        const alpha = await decodeAlphaBlob(blob, workW, workH);
        autoMaskAlpha = alpha;
        autoMaskBlob = await encodeAlphaBlob(alpha, workW, workH);
        undoStack.push({ type: "auto" });
        rebuildCombinedAlpha();
        hasAppliedCutout = true;
        showingOriginal = false;
        updateActiveView();
        setProgress(100, false);
        setStatus("Auto subject ready! Missed another character? Switch to + Keep Object and click them.", "success");
        void saveAbrState();
    } catch (err) {
        console.error("[ABR Auto]", err);
        setProgress(0, false);
        setStatus("Auto Subject couldn't run. Click objects manually with + Keep Object.", "error");
    } finally {
        isProcessing = false;
        if (abrAutoBtn) abrAutoBtn.disabled = false;
        if (abrRunBtn) abrRunBtn.disabled = false;
    }
}

// ---------- Solid Color Flood-Fill Mode ----------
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
    updateMetaText(`Solid Color BG RGB(${bg.r}, ${bg.g}, ${bg.b})`);
    abrDotsToolbar?.classList.add("hidden");
    if (abrDotsLayer) abrDotsLayer.style.display = "none";
    abrPreviewWrap?.classList.remove("hidden");
    abrCanvas.toBlob((blob) => {
        outputBlob = blob;
        if (abrDownloadBtn) abrDownloadBtn.disabled = !blob;
    }, "image/png");
    setStatus("Solid background removed (edge-connected flood fill).", "success");
}

// ---------- Restore & File Loading ----------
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
        hasAppliedCutout = Boolean(rec.hasAppliedCutout);

        const img = await new Promise((resolve, reject) => {
            const url = URL.createObjectURL(rec.file);
            const el = new Image();
            el.onload = () => { URL.revokeObjectURL(url); resolve(el); };
            el.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
            el.src = url;
        });
        sourceImage = img;
        const { workW, workH } = getWorkDims(img);

        abrDrop?.classList.add("hidden");
        abrChangeBtn?.classList.remove("hidden");
        abrClearBtn?.classList.remove("hidden");
        abrSlidersWrap?.classList.remove("hidden");
        abrPreviewWrap?.classList.remove("hidden");

        // Only restore v2 real-SAM objects (ignore old v1 fake radial manualDots!)
        if (Array.isArray(rec.samObjects)) {
            samObjects = rec.samObjects.map((o) => ({
                id: o.id || nextObjId++,
                points: Array.isArray(o.points) ? o.points.filter((pt) => Number.isFinite(pt.x) && Number.isFinite(pt.y)) : [],
                logits: null,
                validW: 256,
                validH: 256
            })).filter((o) => o.points.length > 0);
            nextObjId = Math.max(1, ...samObjects.map((o) => o.id + 1), nextObjId);
            undoStack = samObjects.map((o) => ({ type: "add-obj", objId: o.id }));
        }
        if (rec.autoMaskBlob) {
            autoMaskBlob = rec.autoMaskBlob;
            autoMaskAlpha = await decodeAlphaBlob(rec.autoMaskBlob, workW, workH);
        }
        if (rec.combinedMaskBlob) {
            cachedCombinedMaskBlob = rec.combinedMaskBlob;
            combinedAlpha = await decodeAlphaBlob(rec.combinedMaskBlob, workW, workH);
        } else if (autoMaskAlpha) {
            combinedAlpha = new Uint8Array(autoMaskAlpha);
        }

        syncModeUI();
        if (activeMode === "color") {
            processSolidColor();
        } else if (combinedAlpha) {
            showingOriginal = !hasAppliedCutout;
            updateActiveView();
            setStatus(hasAppliedCutout
                ? "Restored your saved cutout. Click Edit Selection or any object to refine."
                : "Restored your saved selection. Click Apply Cutout or add/remove objects.", "success");
        } else {
            showingOriginal = true;
            drawOriginalToCanvas();
            renderDotsOverlay();
            updateMetaText();
            setStatus("Restored your saved image. Click any person or object to keep it (+).");
        }
    } catch (_) {
    } finally {
        isRestoring = false;
    }
}

function resetPerImageState() {
    outputBlob = null;
    samEmbeddings = null;
    samMeta = null;
    samReadyForFile = null;
    samEmbedPromise = null;
    autoMaskBlob = null;
    autoMaskAlpha = null;
    samObjects = [];
    undoStack = [];
    combinedAlpha = null;
    cachedCombinedMaskBlob = null;
    showingOriginal = true;
    hasAppliedCutout = false;
    dotTool = "keep";
    if (abrDownloadBtn) abrDownloadBtn.disabled = true;
    if (abrCompareBtn) { abrCompareBtn.disabled = true; abrCompareBtn.textContent = "Preview Cutout"; }
}

function loadFile(file) {
    if (!file || !file.type.startsWith("image/")) {
        setStatus("Please choose a valid image file.", "error");
        return;
    }
    sourceFile = file;
    resetPerImageState();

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
            abrSlidersWrap?.classList.remove("hidden");
            syncModeUI();
            renderDotsOverlay();
            updateMetaText();
            void saveAbrState();
            if (activeMode === "ai") {
                void ensureSamEmbeddings().catch(() => {});
            } else {
                processSolidColor();
            }
        };
        image.onerror = () => setStatus("Could not load this image.", "error");
        image.src = String(reader.result || "");
    };
    reader.onerror = () => setStatus("Failed to read file.", "error");
    reader.readAsDataURL(file);
}

// ---------- Event Bindings ----------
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
        showingOriginal = !hasAppliedCutout;
        updateActiveView();
        if (!samEmbeddings) void ensureSamEmbeddings().catch(() => {});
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

abrToolAddKeep?.addEventListener("click", () => { dotTool = "keep"; syncDotToolUI(); });
abrToolAddRemove?.addEventListener("click", () => { dotTool = "remove"; syncDotToolUI(); });
abrAutoBtn?.addEventListener("click", () => { void runAutoSubject(); });
abrUndoBtn?.addEventListener("click", () => { void handleUndo(); });
abrResetDotsBtn?.addEventListener("click", () => {
    samObjects = [];
    autoMaskAlpha = null;
    autoMaskBlob = null;
    combinedAlpha = null;
    cachedCombinedMaskBlob = null;
    undoStack = [];
    hasAppliedCutout = false;
    showingOriginal = true;
    outputBlob = null;
    if (abrDownloadBtn) abrDownloadBtn.disabled = true;
    if (abrCompareBtn) { abrCompareBtn.disabled = true; abrCompareBtn.textContent = "Preview Cutout"; }
    updateActiveView();
    setStatus("Selection cleared. Click any person or object to keep it (+).");
    void saveAbrState();
});

abrDotsLayer?.addEventListener("click", (e) => { void handleStageClick(e); });

[abrThreshold, abrFeather].forEach((input) => {
    input?.addEventListener("input", () => {
        if (abrThresholdText) abrThresholdText.textContent = abrThreshold.value;
        if (abrFeatherText) abrFeatherText.textContent = abrFeather.value;
        if (!sourceImage) return;
        if (activeMode === "ai" && combinedAlpha) {
            if (showingOriginal) renderSelectionView();
            else renderCutoutView();
        } else if (activeMode === "color") {
            processSolidColor();
        }
        if (saveSliderTimer) clearTimeout(saveSliderTimer);
        saveSliderTimer = setTimeout(() => { void saveAbrState(); }, 250);
    });
});

abrRunBtn?.addEventListener("click", () => {
    if (!sourceImage) { setStatus("Load an image first.", "error"); return; }
    if (activeMode === "ai") {
        if (combinedAlpha) {
            showingOriginal = false;
            hasAppliedCutout = true;
            renderCutoutView();
            renderDotsOverlay();
            syncModeUI();
            setStatus("Cutout applied! Download your transparent PNG or click Edit Selection to refine.", "success");
            void saveAbrState();
        } else {
            void runAutoSubject();
        }
    } else {
        processSolidColor();
    }
});

abrChangeBtn?.addEventListener("click", () => abrFile?.click());
abrClearBtn?.addEventListener("click", () => {
    sourceFile = null;
    sourceImage = null;
    resetPerImageState();
    if (abrFile) abrFile.value = "";
    abrDrop?.classList.remove("hidden");
    abrChangeBtn?.classList.add("hidden");
    abrClearBtn?.classList.add("hidden");
    abrPreviewWrap?.classList.add("hidden");
    abrDotsToolbar?.classList.add("hidden");
    if (activeMode === "ai") abrSlidersWrap?.classList.add("hidden");
    if (abrMeta) abrMeta.textContent = "Image: --";
    syncDotToolUI();
    syncModeUI();
    setProgress(0, false);
    setStatus("");
    void clearAbrState();
});

abrPreviewWrap?.addEventListener("dragover", (e) => e.preventDefault());
abrPreviewWrap?.addEventListener("drop", (e) => { e.preventDefault(); loadFile(e.dataTransfer?.files?.[0]); });

abrCompareBtn?.addEventListener("click", () => {
    if (!sourceImage) return;
    showingOriginal = !showingOriginal;
    if (activeMode === "ai") {
        if (showingOriginal) renderSelectionView();
        else if (combinedAlpha) renderCutoutView();
        renderDotsOverlay();
    } else {
        if (showingOriginal) {
            drawOriginalToCanvas();
            abrCompareBtn.textContent = "Preview Cutout";
        } else {
            processSolidColor();
        }
    }
});

abrDownloadBtn?.addEventListener("click", async () => {
    if (!sourceImage) return;
    if (activeMode === "ai" && combinedAlpha) {
        setStatus("Preparing full-resolution PNG...");
        const blob = await buildFullResOutputBlob();
        if (!blob) return;
        const base = window.pwtCleanFileName ? window.pwtCleanFileName(sourceFile?.name || "image") : "image";
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${base}-no-bg.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus(`Downloaded full-resolution PNG (${sourceImage.naturalWidth}\u00d7${sourceImage.naturalHeight}).`, "success");
        return;
    }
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
