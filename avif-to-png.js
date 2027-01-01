const a2pFile = document.getElementById("a2pFile");
const a2pAddFile = document.getElementById("a2pAddFile");
const a2pDrop = document.getElementById("a2pDrop");
const a2pAddBtn = document.getElementById("a2pAddBtn");
const a2pClearBtn = document.getElementById("a2pClearBtn");
const a2pBatchClearBtn = document.getElementById("a2pBatchClearBtn");
const a2pBatchTitle = document.getElementById("a2pBatchTitle");
const a2pDownloadBtn = document.getElementById("a2pDownloadBtn");
const a2pDownloadZipBtn = document.getElementById("a2pDownloadZipBtn");
const a2pMeta = document.getElementById("a2pMeta");
const a2pStatus = document.getElementById("a2pStatus");
const a2pPreviewWrap = document.getElementById("a2pPreviewWrap");
const a2pSinglePreview = document.getElementById("a2pSinglePreview");
const a2pBatchGrid = document.getElementById("a2pBatchGrid");
const a2pControlsRow = document.getElementById("a2pControlsRow");
const a2pActions = document.getElementById("a2pActions");
const a2pModeCompact = document.getElementById("a2pModeCompact");
const a2pModeLossless = document.getElementById("a2pModeLossless");
const a2pQualityBar = document.getElementById("a2pQualityBar");

const UPNG_CDN = "https://cdn.jsdelivr.net/npm/upng-js@2.1.0/+esm";
const A2P_DB_NAME = "pwt_a2p_db_v1";
const A2P_SETTINGS_KEY = "pwt_a2p_settings_v1";

// items: [{ id, file, name, origSize, origType, width, height, pngBlob, pngUrl }]
let items = [];
let nextId = 1;
let pngMode = "compact"; // "compact" (256-color quantized PNG, ~4-5x smaller) | "lossless" (true lossless RGB/RGBA PNG)
let upngPromise = null;
let isConverting = false;

function isLightTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ||
        document.body.getAttribute("data-theme") === "light";
}

function readSettings() {
    try {
        const v = JSON.parse(localStorage.getItem(A2P_SETTINGS_KEY) || "{}");
        return v && typeof v === "object" ? v : {};
    } catch (_) { return {}; }
}

function writeSettings(patch) {
    try {
        const cur = readSettings();
        Object.assign(cur, patch);
        localStorage.setItem(A2P_SETTINGS_KEY, JSON.stringify(cur));
    } catch (_) {}
}

let statusHideTimer = 0;

function setStatus(msg = "", mode = "loading") {
    if (!a2pStatus) return;
    if (statusHideTimer) {
        clearTimeout(statusHideTimer);
        statusHideTimer = 0;
    }
    a2pStatus.textContent = msg;
    a2pStatus.classList.toggle("hidden", !msg);
    if (!msg) return;
    if (mode === "error") a2pStatus.style.color = "#ef4444";
    else if (mode === "success") {
        a2pStatus.style.color = "#22c55e";
        statusHideTimer = setTimeout(() => {
            if (a2pStatus) {
                a2pStatus.textContent = "";
                a2pStatus.classList.add("hidden");
            }
            statusHideTimer = 0;
        }, 3500);
    } else a2pStatus.style.color = isLightTheme() ? "#1A1A1A" : "#F1F1F1";
}

function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getCleanBaseName(rawName) {
    if (typeof window.pwtCleanFileName === "function") {
        return window.pwtCleanFileName(rawName || "image");
    }
    return String(rawName || "image").replace(/\.[a-z0-9]{2,5}$/i, "") || "image";
}

function isSupportedImageFile(file) {
    if (!file) return false;
    if (file.type && file.type.startsWith("image/")) return true;
    return /\.(avif|webp|png|jpe?g|gif|bmp|svg)$/i.test(file.name || "");
}

function formatExtLabel(file) {
    const m = String(file?.name || "").match(/\.([a-z0-9]{2,5})$/i);
    if (m) return m[1].toUpperCase();
    if (file?.type?.startsWith("image/")) return file.type.slice(6).toUpperCase().replace("JPEG", "JPG");
    return "IMG";
}

function revokeAllUrls() {
    items.forEach((it) => {
        if (it.pngUrl) {
            URL.revokeObjectURL(it.pngUrl);
            it.pngUrl = null;
        }
    });
}

function loadUpng() {
    if (!upngPromise) {
        upngPromise = import(UPNG_CDN).then((mod) => {
            const UPNG = mod?.default || mod;
            if (!UPNG || typeof UPNG.encode !== "function") throw new Error("upng-missing");
            return UPNG;
        }).catch((err) => {
            upngPromise = null;
            throw err;
        });
    }
    return upngPromise;
}

function clearLegacySavedImages() {
    try {
        if (typeof indexedDB !== "undefined") {
            indexedDB.deleteDatabase(A2P_DB_NAME);
        }
    } catch (_) {}
}

function syncQualityUI() {
    const isCompact = pngMode === "compact";
    a2pModeCompact?.classList.toggle("is-active", isCompact);
    a2pModeCompact?.setAttribute("aria-pressed", isCompact ? "true" : "false");
    a2pModeLossless?.classList.toggle("is-active", !isCompact);
    a2pModeLossless?.setAttribute("aria-pressed", !isCompact ? "true" : "false");
}

async function convertFileToPng(file, mode = pngMode) {
    const srcUrl = URL.createObjectURL(file);
    try {
        const img = new Image();
        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = () => reject(new Error("decode-failed"));
            img.src = srcUrl;
        });
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) throw new Error("empty-image");

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) throw new Error("no-canvas");
        ctx.drawImage(img, 0, 0, w, h);

        let pngBlob = null;
        try {
            const UPNG = await loadUpng();
            const imageData = ctx.getImageData(0, 0, w, h);
            const cnum = mode === "compact" ? 256 : 0;
            const buf = UPNG.encode([imageData.data.buffer], w, h, cnum);
            if (buf && buf.byteLength > 0) {
                pngBlob = new Blob([buf], { type: "image/png" });
            }
        } catch (_) {
            // Clean offline fallback to native browser PNG encoder
        }

        if (!pngBlob) {
            pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        }
        if (!pngBlob) throw new Error("encode-failed");

        // Keep native toBlob only if it somehow beat lossless UPNG (never worse than UPNG in compact mode)
        if (mode === "lossless") {
            const nativeBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
            if (nativeBlob && nativeBlob.size < pngBlob.size) pngBlob = nativeBlob;
        }

        return {
            width: w,
            height: h,
            pngBlob,
            pngUrl: URL.createObjectURL(pngBlob)
        };
    } finally {
        URL.revokeObjectURL(srcUrl);
    }
}

function downloadItem(it) {
    if (!it?.pngBlob) return;
    const base = getCleanBaseName(it.name);
    const url = URL.createObjectURL(it.pngBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${base}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// Lightweight zero-dependency ZIP builder (STORE method — PNGs are already zlib-compressed)
const CRC32_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i += 1) {
        let c = i;
        for (let k = 0; k < 8; k += 1) {
            c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        }
        t[i] = c >>> 0;
    }
    return t;
})();

function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i += 1) {
        c = CRC32_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    }
    return (c ^ 0xFFFFFFFF) >>> 0;
}

function getDosDateTime(d = new Date()) {
    const year = Math.max(1980, d.getFullYear());
    const dosDate = ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
    return { dosDate, dosTime };
}

function buildZipBlob(entries) {
    const enc = new TextEncoder();
    const { dosDate, dosTime } = getDosDateTime();
    const locals = [];
    const centrals = [];
    let offset = 0;

    entries.forEach(({ name, data }) => {
        const nameBytes = enc.encode(name);
        const crc = crc32(data);
        const size = data.byteLength;

        const lh = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(lh.buffer);
        lv.setUint32(0, 0x04034B50, true); // Local file header signature
        lv.setUint16(4, 20, true);         // Version needed
        lv.setUint16(6, 0x0800, true);     // UTF-8 filename flag
        lv.setUint16(8, 0, true);          // Method: STORE
        lv.setUint16(10, dosTime, true);
        lv.setUint16(12, dosDate, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, size, true);
        lv.setUint32(22, size, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        lh.set(nameBytes, 30);
        locals.push(lh, data);

        const ch = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(ch.buffer);
        cv.setUint32(0, 0x02014B50, true); // Central directory signature
        cv.setUint16(4, 20, true);         // Version made by
        cv.setUint16(6, 20, true);         // Version needed
        cv.setUint16(8, 0x0800, true);     // UTF-8 filename flag
        cv.setUint16(10, 0, true);         // Method: STORE
        cv.setUint16(12, dosTime, true);
        cv.setUint16(14, dosDate, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, size, true);
        cv.setUint32(24, size, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        ch.set(nameBytes, 46);
        centrals.push(ch);

        offset += lh.byteLength + size;
    });

    const cdSize = centrals.reduce((s, c) => s + c.byteLength, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054B50, true);     // End of central directory signature
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...locals, ...centrals, eocd], { type: "application/zip" });
}

let isZipping = false;
async function downloadAllAsZip() {
    const ready = items.filter((it) => Boolean(it.pngBlob));
    if (!ready.length || isZipping || isConverting) return;
    isZipping = true;
    if (a2pDownloadZipBtn) a2pDownloadZipBtn.disabled = true;
    setStatus(`Creating ZIP with ${ready.length} PNG file(s)...`);
    try {
        const used = new Map();
        const entries = [];
        for (const it of ready) {
            const rawBase = getCleanBaseName(it.name) || "image";
            const key = rawBase.toLowerCase();
            const count = (used.get(key) || 0) + 1;
            used.set(key, count);
            const filename = count === 1 ? `${rawBase}.png` : `${rawBase} (${count}).png`;
            const data = new Uint8Array(await it.pngBlob.arrayBuffer());
            entries.push({ name: filename, data });
        }
        const zipBlob = buildZipBlob(entries);
        const url = URL.createObjectURL(zipBlob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `converted-pngs-${ready.length}.zip`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2500);
        setStatus(`Downloaded ZIP (${ready.length} PNGs, ${formatBytes(zipBlob.size)}).`, "success");
    } catch (_) {
        setStatus("Could not create ZIP file. Try downloading individually.", "error");
    } finally {
        isZipping = false;
        renderUI();
    }
}

function createStatCell(label, value, badge = "") {
    const cell = document.createElement("div");
    cell.className = "a2p-stat";
    const lbl = document.createElement("span");
    lbl.className = "a2p-stat-label";
    lbl.textContent = label;
    const valRow = document.createElement("span");
    valRow.className = "a2p-stat-value";
    valRow.textContent = value;
    if (badge) {
        const tag = document.createElement("span");
        tag.className = "a2p-stat-badge";
        tag.textContent = badge;
        valRow.appendChild(tag);
    }
    cell.appendChild(lbl);
    cell.appendChild(valRow);
    return cell;
}

function renderMeta() {
    if (!a2pMeta) return;
    if (!items.length) {
        a2pMeta.innerHTML = "";
        a2pMeta.classList.add("hidden");
        return;
    }
    a2pMeta.classList.remove("hidden");
    a2pMeta.innerHTML = "";
    const modeTag = pngMode === "compact" ? "Compact" : "Lossless";
    if (items.length === 1) {
        const it = items[0];
        const ext = formatExtLabel(it.file);
        a2pMeta.classList.remove("is-two-col");
        a2pMeta.appendChild(createStatCell("Dimensions", it.width && it.height ? `${it.width}\u00d7${it.height}` : "--"));
        a2pMeta.appendChild(createStatCell(`Original (${ext})`, formatBytes(it.origSize)));
        a2pMeta.appendChild(createStatCell("Output (PNG)", it.pngBlob ? formatBytes(it.pngBlob.size) : "...", it.pngBlob ? modeTag : ""));
    } else {
        const totalIn = items.reduce((s, it) => s + (it.origSize || 0), 0);
        const totalOut = items.reduce((s, it) => s + (it.pngBlob?.size || 0), 0);
        a2pMeta.classList.add("is-two-col");
        a2pMeta.appendChild(createStatCell("Total Input", formatBytes(totalIn)));
        a2pMeta.appendChild(createStatCell("Output (PNG)", formatBytes(totalOut), modeTag));
    }
}

function renderUI() {
    const hasItems = items.length > 0;
    const readyItems = items.filter((it) => Boolean(it.pngBlob));
    const hasReady = readyItems.length > 0;

    a2pDrop?.classList.toggle("hidden", hasItems);
    a2pPreviewWrap?.classList.toggle("hidden", !hasItems);
    a2pControlsRow?.classList.remove("hidden");
    a2pActions?.classList.toggle("hidden", !hasItems);
    a2pAddBtn?.classList.toggle("hidden", items.length !== 1);
    a2pClearBtn?.classList.toggle("hidden", !hasItems);

    if (a2pAddBtn) {
        a2pAddBtn.classList.toggle("is-disabled", isConverting);
        a2pAddBtn.setAttribute("aria-disabled", isConverting ? "true" : "false");
    }
    const isBatch = items.length > 1;
    if (a2pDownloadBtn) {
        a2pDownloadBtn.disabled = !hasReady || isConverting || isZipping;
        a2pDownloadBtn.textContent = isBatch
            ? `Download All (${readyItems.length})`
            : "Download PNG";
    }
    if (a2pDownloadZipBtn) {
        a2pDownloadZipBtn.classList.toggle("hidden", !isBatch);
        a2pDownloadZipBtn.disabled = !hasReady || isConverting || isZipping;
    }

    syncQualityUI();
    renderMeta();

    if (!hasItems) {
        if (a2pSinglePreview) a2pSinglePreview.innerHTML = "";
        if (a2pBatchGrid) a2pBatchGrid.innerHTML = "";
        return;
    }

    if (items.length === 1) {
        const it = items[0];
        a2pPreviewWrap?.classList.remove("is-batch");
        a2pSinglePreview?.classList.remove("hidden");
        a2pBatchGrid?.classList.add("hidden");
        if (a2pSinglePreview) {
            a2pSinglePreview.innerHTML = "";
            if (it.isLoading && !it.pngUrl) {
                const sk = document.createElement("div");
                sk.className = "a2p-skeleton a2p-skeleton-single";
                sk.setAttribute("aria-label", "Converting image...");
                a2pSinglePreview.appendChild(sk);
            } else if (it.pngUrl) {
                const img = document.createElement("img");
                img.src = it.pngUrl;
                img.alt = `${getCleanBaseName(it.name)} PNG preview`;
                img.className = `a2p-preview-img${it.isLoading ? " is-reloading" : ""}`;
                a2pSinglePreview.appendChild(img);
            }
        }
        if (a2pBatchGrid) a2pBatchGrid.innerHTML = "";
    } else {
        a2pPreviewWrap?.classList.add("is-batch");
        if (a2pBatchTitle) a2pBatchTitle.textContent = `${items.length} Images`;
        a2pSinglePreview?.classList.add("hidden");
        a2pBatchGrid?.classList.remove("hidden");
        if (a2pSinglePreview) a2pSinglePreview.innerHTML = "";
        if (a2pBatchGrid) {
            a2pBatchGrid.innerHTML = "";
            items.forEach((it) => {
                const card = document.createElement("div");
                card.className = `a2p-item-card${it.isLoading ? " is-loading" : ""}`;

                const thumbWrap = document.createElement("div");
                thumbWrap.className = `a2p-item-thumb${!it.pngUrl ? " a2p-skeleton" : ""}`;
                if (it.pngUrl) {
                    const img = document.createElement("img");
                    img.src = it.pngUrl;
                    img.alt = it.name;
                    if (it.isLoading) img.className = "is-reloading";
                    thumbWrap.appendChild(img);
                }

                const body = document.createElement("div");
                body.className = "a2p-item-body";

                const name = document.createElement("div");
                name.className = `a2p-item-name${it.isLoading && !it.pngBlob ? " a2p-skeleton-line" : ""}`;
                name.textContent = `${getCleanBaseName(it.name)}.png`;
                name.title = `${getCleanBaseName(it.name)}.png`;

                const info = document.createElement("div");
                info.className = `a2p-item-info${it.isLoading && !it.pngBlob ? " a2p-skeleton-line is-short" : ""}`;
                info.textContent = it.isLoading && !it.pngBlob
                    ? "Converting..."
                    : it.pngBlob
                        ? `${it.width}\u00d7${it.height} \u00b7 ${formatBytes(it.origSize)} \u2192 ${formatBytes(it.pngBlob.size)}`
                        : "Converting...";

                const row = document.createElement("div");
                row.className = "a2p-item-actions";

                const dlBtn = document.createElement("button");
                dlBtn.type = "button";
                dlBtn.className = "a2p-mini-btn is-primary";
                dlBtn.textContent = it.isLoading ? "Working..." : "Download";
                dlBtn.disabled = !it.pngBlob || it.isLoading;
                dlBtn.addEventListener("click", () => downloadItem(it));

                const rmBtn = document.createElement("button");
                rmBtn.type = "button";
                rmBtn.className = "a2p-mini-btn";
                rmBtn.textContent = "Remove";
                rmBtn.addEventListener("click", () => {
                    if (it.pngUrl) URL.revokeObjectURL(it.pngUrl);
                    items = items.filter((x) => x.id !== it.id);
                    renderUI();
                    if (!items.length) {
                        setStatus("");
                    }
                });

                row.appendChild(dlBtn);
                row.appendChild(rmBtn);
                body.appendChild(name);
                body.appendChild(info);
                body.appendChild(row);
                card.appendChild(thumbWrap);
                card.appendChild(body);
                a2pBatchGrid.appendChild(card);
            });

            // Native "+ Add Images" tile right inside the batch grid (always clickable & drag-drop target)
            const addTile = document.createElement("label");
            addTile.setAttribute("for", "a2pAddFile");
            addTile.className = "a2p-add-tile";
            addTile.setAttribute("aria-label", "Add more images");
            addTile.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg><span class="a2p-add-tile-title">Add More Images</span><span class="a2p-add-tile-sub">Click or drop files</span>`;
            a2pBatchGrid.appendChild(addTile);
        }
    }
}

async function processFiles(fileList, append = false) {
    const incoming = Array.from(fileList || []).filter(isSupportedImageFile);
    if (!incoming.length) {
        setStatus("Please choose a valid AVIF or image file.", "error");
        return;
    }
    if (!append) {
        revokeAllUrls();
        items = [];
    }
    isConverting = true;
    const label = pngMode === "compact" ? "Compact PNG" : "Lossless PNG";
    setStatus(incoming.length === 1 ? `Converting to ${label}...` : `Converting ${incoming.length} images to ${label}...`);
    renderUI();

    // Immediately add ghost skeleton placeholders so users see smooth shimmer feedback right away
    const pending = incoming.map((file) => {
        const entry = {
            id: nextId++,
            file,
            name: file.name || "image.avif",
            origSize: file.size || 0,
            origType: file.type || "image/avif",
            width: 0,
            height: 0,
            pngBlob: null,
            pngUrl: null,
            isLoading: true
        };
        items.push(entry);
        return entry;
    });
    renderUI();

    let failed = 0;
    let added = 0;
    for (const entry of pending) {
        try {
            const res = await convertFileToPng(entry.file, pngMode);
            entry.width = res.width;
            entry.height = res.height;
            entry.pngBlob = res.pngBlob;
            entry.pngUrl = res.pngUrl;
            entry.isLoading = false;
            added += 1;
            renderUI();
        } catch (_) {
            items = items.filter((x) => x.id !== entry.id);
            failed += 1;
            renderUI();
        }
    }

    isConverting = false;
    renderUI();

    if (added > 0 && failed === 0) {
        setStatus(
            items.length === 1
                ? `Converted to ${label} (${getCleanBaseName(items[0].name)}.png).`
                : `Converted ${items.length} images to ${label}.`,
            "success"
        );
    } else if (added > 0 && failed > 0) {
        setStatus(`Converted ${added} image(s); ${failed} could not be decoded by this browser.`, "error");
    } else {
        setStatus("This browser couldn't decode that AVIF/image file. Try updating your browser.", "error");
    }
}

async function reconvertAll() {
    if (!items.length || isConverting) return;
    isConverting = true;
    const label = pngMode === "compact" ? "Compact PNG" : "Lossless PNG";
    setStatus(`Re-converting to ${label}...`);
    items.forEach((it) => { it.isLoading = true; });
    renderUI();
    for (const it of items) {
        try {
            const res = await convertFileToPng(it.file, pngMode);
            if (it.pngUrl) URL.revokeObjectURL(it.pngUrl);
            it.width = res.width;
            it.height = res.height;
            it.pngBlob = res.pngBlob;
            it.pngUrl = res.pngUrl;
        } catch (_) {}
        it.isLoading = false;
        renderUI();
    }
    isConverting = false;
    renderUI();
    setStatus(`Conversion complete (${label}). Ready to download.`, "success");
}

function initA2pSettings() {
    const s = readSettings();
    if (s.mode === "compact" || s.mode === "lossless") pngMode = s.mode;
    syncQualityUI();
    clearLegacySavedImages();
}

a2pDrop?.addEventListener("click", () => {
    if (a2pFile) a2pFile.value = "";
    a2pFile?.click();
});
a2pDrop?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (a2pFile) a2pFile.value = "";
        a2pFile?.click();
    }
});
["dragenter", "dragover"].forEach((n) => {
    a2pDrop?.addEventListener(n, (e) => { e.preventDefault(); a2pDrop.classList.add("is-dragover"); });
    a2pPreviewWrap?.addEventListener(n, (e) => { e.preventDefault(); a2pPreviewWrap.classList.add("is-dragover"); });
});
["dragleave", "dragend"].forEach((n) => {
    a2pDrop?.addEventListener(n, (e) => { e.preventDefault(); a2pDrop.classList.remove("is-dragover"); });
    a2pPreviewWrap?.addEventListener(n, (e) => { e.preventDefault(); a2pPreviewWrap.classList.remove("is-dragover"); });
});
a2pDrop?.addEventListener("drop", (e) => {
    e.preventDefault();
    a2pDrop.classList.remove("is-dragover");
    void processFiles(e.dataTransfer?.files, false);
});
a2pPreviewWrap?.addEventListener("drop", (e) => {
    e.preventDefault();
    a2pPreviewWrap.classList.remove("is-dragover");
    void processFiles(e.dataTransfer?.files, true);
});

a2pFile?.addEventListener("change", () => {
    const files = a2pFile.files;
    if (files?.length) void processFiles(files, false);
    a2pFile.value = "";
});

// Dedicated native multi-file input for "+ Add More" (label & batch tile ALWAYS append cleanly!)
a2pAddFile?.addEventListener("change", () => {
    const files = a2pAddFile.files;
    if (files?.length) void processFiles(files, true);
    a2pAddFile.value = "";
});

a2pAddBtn?.addEventListener("click", (e) => {
    if (isConverting) { e.preventDefault(); return; }
    if (a2pAddFile) a2pAddFile.value = "";
});
a2pAddBtn?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (isConverting || !a2pAddFile) return;
        a2pAddFile.value = "";
        a2pAddFile.click();
    }
});

a2pModeCompact?.addEventListener("click", () => {
    if (pngMode === "compact" || isConverting) return;
    pngMode = "compact";
    writeSettings({ mode: pngMode });
    syncQualityUI();
    if (items.length) void reconvertAll();
});

a2pModeLossless?.addEventListener("click", () => {
    if (pngMode === "lossless" || isConverting) return;
    pngMode = "lossless";
    writeSettings({ mode: pngMode });
    syncQualityUI();
    if (items.length) void reconvertAll();
});
function clearAllItems() {
    revokeAllUrls();
    items = [];
    if (a2pFile) a2pFile.value = "";
    if (a2pAddFile) a2pAddFile.value = "";
    renderUI();
    setStatus("");
}

a2pClearBtn?.addEventListener("click", clearAllItems);
a2pBatchClearBtn?.addEventListener("click", clearAllItems);

a2pDownloadBtn?.addEventListener("click", () => {
    const ready = items.filter((it) => Boolean(it.pngBlob));
    if (!ready.length) return;
    ready.forEach((it, idx) => {
        setTimeout(() => downloadItem(it), idx * 180);
    });
});
a2pDownloadZipBtn?.addEventListener("click", () => { void downloadAllAsZip(); });

initA2pSettings();
renderUI();
