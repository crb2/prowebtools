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
let activeMode = "ai"; // "ai" | "color"
let showingOriginal = false;
let isProcessing = false;
let isRestoring = false;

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
                feather: Number(abrFeather?.value ?? 18)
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
        syncModeUI();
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
            const tctx = temp.getContext("2d", { willReadFrequently: true });
            tctx.drawImage(cutImg, 0, 0, temp.width, temp.height);
            aiRawImageData = tctx.getImageData(0, 0, temp.width, temp.height);
        }

        if (activeMode === "ai" && aiRawImageData) {
            applyAiMaskRefinement();
            if (abrMeta) abrMeta.textContent = `Image: ${aiRawImageData.width}\u00d7${aiRawImageData.height} \u00b7 AI Smart Cutout (Restored)`;
            setStatus("Restored your saved image and AI cutout.", "success");
        } else if (activeMode === "color") {
            processSolidColor();
        } else {
            drawOriginalToCanvas();
            if (abrMeta) abrMeta.textContent = `Image: ${img.naturalWidth}\u00d7${img.naturalHeight}`;
            setStatus("Restored your saved image. Click Remove Background to process.");
        }
    } catch (_) {
    } finally {
        isRestoring = false;
    }
}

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
    const clamped = Math.max(0, Math.min(100, Math.round(pct || 0)));
    abrProgressFill.style.width = `${clamped}%`;
}

function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
}

function distRGB(r1, g1, b1, r2, g2, b2) {
    const dr = r1 - r2;
    const dg = g1 - g2;
    const db = b1 - b2;
    return Math.sqrt((dr * dr) + (dg * dg) + (db * db));
}

function syncModeUI() {
    const isAi = activeMode === "ai";
    abrModeAiBtn?.classList.toggle("is-active", isAi);
    abrModeAiBtn?.setAttribute("aria-pressed", isAi ? "true" : "false");
    abrModeColorBtn?.classList.toggle("is-active", !isAi);
    abrModeColorBtn?.setAttribute("aria-pressed", !isAi ? "true" : "false");
    if (abrThresholdLabel) {
        const labelText = isAi ? "Edge Cutoff " : "Color Threshold ";
        const chip = abrThresholdText;
        abrThresholdLabel.textContent = labelText;
        if (chip) abrThresholdLabel.appendChild(chip);
    }
    if (abrThreshold) {
        if (isAi) {
            abrThreshold.value = "128";
            if (abrThresholdText) abrThresholdText.textContent = "128";
        } else if (abrThreshold.value === "128") {
            abrThreshold.value = "42";
            if (abrThresholdText) abrThresholdText.textContent = "42";
        }
    }
    if (abrSlidersWrap) {
        abrSlidersWrap.classList.toggle("hidden", !sourceImage && isAi);
    }
}

async function loadAiLibrary() {
    if (!aiLibPromise) {
        aiLibPromise = import(IMGLY_CDN).then((mod) => {
            if (!mod || typeof mod.removeBackground !== "function") {
                throw new Error("AI library failed to initialize.");
            }
            return mod;
        }).catch((err) => {
            aiLibPromise = null;
            throw err;
        });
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

function drawOriginalToCanvas() {
    if (!sourceImage || !abrCanvas) return;
    abrCanvas.width = sourceImage.naturalWidth;
    abrCanvas.height = sourceImage.naturalHeight;
    const ctx = abrCanvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, abrCanvas.width, abrCanvas.height);
    ctx.drawImage(sourceImage, 0, 0);
}

function commitCanvasBlob() {
    abrPreviewWrap?.classList.remove("hidden");
    abrCompareBtn && (abrCompareBtn.disabled = false);
    abrCanvas.toBlob((blob) => {
        outputBlob = blob;
        if (abrDownloadBtn) abrDownloadBtn.disabled = !blob;
    }, "image/png");
}

// Fast non-destructive alpha refinement on cached AI cutout
function applyAiMaskRefinement() {
    if (!aiRawImageData || !abrCanvas) return;
    const width = aiRawImageData.width;
    const height = aiRawImageData.height;
    const out = new ImageData(new Uint8ClampedArray(aiRawImageData.data), width, height);
    const data = out.data;

    const cutoff = Number(abrThreshold?.value ?? 128);
    const feather = Math.max(1, Number(abrFeather?.value ?? 18));
    const low = Math.max(0, cutoff - feather);
    const high = Math.min(255, cutoff + feather);
    const span = Math.max(1, high - low);

    for (let i = 3; i < data.length; i += 4) {
        const a = data[i];
        if (a <= low) data[i] = 0;
        else if (a >= high) data[i] = 255;
        else data[i] = Math.round(clamp((a - low) / span, 0, 1) * 255);
    }

    abrCanvas.width = width;
    abrCanvas.height = height;
    const ctx = abrCanvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.putImageData(out, 0, 0);
    showingOriginal = false;
    if (abrCompareBtn) abrCompareBtn.textContent = "Show Original";
    commitCanvasBlob();
}

// Border-connected flood fill (protects matching colors inside the subject!)
function processSolidColor() {
    if (!sourceImage) { setStatus("Load an image first.", "error"); return; }
    const width = sourceImage.naturalWidth;
    const height = sourceImage.naturalHeight;
    const temp = document.createElement("canvas");
    temp.width = width;
    temp.height = height;
    const tctx = temp.getContext("2d", { willReadFrequently: true });
    if (!tctx) { setStatus("Canvas is not supported in this browser.", "error"); return; }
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
        const d = distRGB(data[p], data[p + 1], data[p + 2], bg.r, bg.g, bg.b);
        if (d <= edgeEnd) {
            visited[idx] = 1;
            queue[tail++] = idx;
        }
    };

    for (let x = 0; x < width; x += 1) {
        tryPush(x);
        tryPush((height - 1) * width + x);
    }
    for (let y = 1; y < height - 1; y += 1) {
        tryPush(y * width);
        tryPush(y * width + (width - 1));
    }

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
        else {
            const ratio = (d - edgeStart) / Math.max(1, edgeEnd - edgeStart);
            data[p + 3] = Math.round(clamp(ratio, 0, 1) * 255);
        }
    }

    abrCanvas.width = width;
    abrCanvas.height = height;
    const ctx = abrCanvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.putImageData(imageData, 0, 0);
    showingOriginal = false;
    if (abrCompareBtn) abrCompareBtn.textContent = "Show Original";
    if (abrMeta) abrMeta.textContent = `Image: ${width}\u00d7${height} \u00b7 Solid Color BG RGB(${bg.r}, ${bg.g}, ${bg.b})`;
    commitCanvasBlob();
    setStatus("Solid background removed (edge-connected flood fill).", "success");
}

async function processAiRemoval() {
    if (!sourceFile || !sourceImage) { setStatus("Load an image first.", "error"); return; }
    if (isProcessing) return;
    isProcessing = true;
    if (abrRunBtn) abrRunBtn.disabled = true;
    if (abrDownloadBtn) abrDownloadBtn.disabled = true;
    setProgress(4, true);
    setStatus("Loading AI segmentation model (cached after first use)...");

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
                    const pretty = String(key || "").includes("model") ? "Downloading AI model" : "Preparing AI engine";
                    setStatus(`${pretty}: ${pct}%`);
                }
            }
        });

        setProgress(98, true);
        setStatus("Applying crisp transparent cutout...");

        const url = URL.createObjectURL(blob);
        const cutoutImg = new Image();
        await new Promise((resolve, reject) => {
            cutoutImg.onload = resolve;
            cutoutImg.onerror = reject;
            cutoutImg.src = url;
        });
        URL.revokeObjectURL(url);

        const width = cutoutImg.naturalWidth || sourceImage.naturalWidth;
        const height = cutoutImg.naturalHeight || sourceImage.naturalHeight;
        const temp = document.createElement("canvas");
        temp.width = width;
        temp.height = height;
        const tctx = temp.getContext("2d", { willReadFrequently: true });
        tctx.drawImage(cutoutImg, 0, 0, width, height);
        aiRawBlob = blob;
        aiRawImageData = tctx.getImageData(0, 0, width, height);

        if (abrThreshold) abrThreshold.value = "128";
        if (abrThresholdText) abrThresholdText.textContent = "128";
        if (abrFeather) abrFeather.value = "18";
        if (abrFeatherText) abrFeatherText.textContent = "18";
        if (abrSlidersWrap) abrSlidersWrap.classList.remove("hidden");

        applyAiMaskRefinement();
        if (abrMeta) abrMeta.textContent = `Image: ${width}\u00d7${height} \u00b7 AI Smart Cutout (Local Browser)`;
        setProgress(100, false);
        setStatus("Background removed with AI. Tune Edge Cutoff / Feather if needed.", "success");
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

function runActiveMode() {
    if (activeMode === "ai") void processAiRemoval();
    else processSolidColor();
}

function loadFile(file) {
    if (!file || !file.type.startsWith("image/")) {
        setStatus("Please choose a valid image file.", "error");
        return;
    }
    sourceFile = file;
    aiRawBlob = null;
    aiRawImageData = null;
    outputBlob = null;
    showingOriginal = false;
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
            const clean = window.pwtCleanFileName ? window.pwtCleanFileName(file.name) : String(file.name || "").replace(/\.[a-z0-9]{2,5}$/i, "");
            setStatus(`Loaded: ${clean}`);
            void saveAbrState();
            runActiveMode();
        };
        image.onerror = () => setStatus("Could not load this image.", "error");
        image.src = String(reader.result || "");
    };
    reader.onerror = () => setStatus("Failed to read file.", "error");
    reader.readAsDataURL(file);
}

["dragenter", "dragover"].forEach((name) => {
    abrDrop?.addEventListener(name, (event) => {
        event.preventDefault();
        abrDrop.classList.add("is-dragover");
    });
});
["dragleave", "drop"].forEach((name) => {
    abrDrop?.addEventListener(name, (event) => {
        event.preventDefault();
        abrDrop.classList.remove("is-dragover");
    });
});
abrDrop?.addEventListener("drop", (event) => loadFile(event.dataTransfer?.files?.[0]));
abrDrop?.addEventListener("click", () => abrFile?.click());
abrDrop?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        abrFile?.click();
    }
});
abrFile?.addEventListener("change", () => loadFile(abrFile.files?.[0]));

abrModeAiBtn?.addEventListener("click", () => {
    if (activeMode === "ai") return;
    activeMode = "ai";
    syncModeUI();
    writeAbrSettings({ mode: "ai" });
    if (sourceImage) {
        void saveAbrState();
        if (aiRawImageData) applyAiMaskRefinement();
        else void processAiRemoval();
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

let saveSliderTimer = 0;
[abrThreshold, abrFeather].forEach((input) => {
    input?.addEventListener("input", () => {
        if (abrThresholdText) abrThresholdText.textContent = abrThreshold.value;
        if (abrFeatherText) abrFeatherText.textContent = abrFeather.value;
        if (!sourceImage) return;
        if (activeMode === "ai" && aiRawImageData) applyAiMaskRefinement();
        else if (activeMode === "color") processSolidColor();
        if (saveSliderTimer) clearTimeout(saveSliderTimer);
        saveSliderTimer = setTimeout(() => { void saveAbrState(); }, 250);
    });
});

abrRunBtn?.addEventListener("click", runActiveMode);
abrChangeBtn?.addEventListener("click", () => abrFile?.click());
abrClearBtn?.addEventListener("click", () => {
    sourceFile = null;
    sourceImage = null;
    outputBlob = null;
    aiRawBlob = null;
    aiRawImageData = null;
    showingOriginal = false;
    if (abrFile) abrFile.value = "";
    abrDrop?.classList.remove("hidden");
    abrChangeBtn?.classList.add("hidden");
    abrClearBtn?.classList.add("hidden");
    abrPreviewWrap?.classList.add("hidden");
    if (activeMode === "ai") abrSlidersWrap?.classList.add("hidden");
    if (abrCompareBtn) { abrCompareBtn.disabled = true; abrCompareBtn.textContent = "Show Original"; }
    if (abrDownloadBtn) abrDownloadBtn.disabled = true;
    if (abrMeta) abrMeta.textContent = "Image: --";
    setStatus("");
    void clearAbrState();
});
abrPreviewWrap?.addEventListener("dragover", (e) => e.preventDefault());
abrPreviewWrap?.addEventListener("drop", (e) => {
    e.preventDefault();
    loadFile(e.dataTransfer?.files?.[0]);
});

abrCompareBtn?.addEventListener("click", () => {
    if (!sourceImage) return;
    showingOriginal = !showingOriginal;
    if (showingOriginal) {
        drawOriginalToCanvas();
        abrCompareBtn.textContent = "Show Cutout";
    } else {
        if (activeMode === "ai" && aiRawImageData) applyAiMaskRefinement();
        else processSolidColor();
    }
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

syncModeUI();
void restoreAbrState();
