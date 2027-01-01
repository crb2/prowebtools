const c2File = document.getElementById("c2File");
const c2AddFile = document.getElementById("c2AddFile");
const c2Drop = document.getElementById("c2Drop");
const c2AddBtn = document.getElementById("c2AddBtn");
const c2ClearBtn = document.getElementById("c2ClearBtn");
const c2BatchClearBtn = document.getElementById("c2BatchClearBtn");
const c2BatchTitle = document.getElementById("c2BatchTitle");
const c2DownloadBtn = document.getElementById("c2DownloadBtn");
const c2DownloadZipBtn = document.getElementById("c2DownloadZipBtn");
const c2Meta = document.getElementById("c2Meta");
const c2Status = document.getElementById("c2Status");
const c2PreviewWrap = document.getElementById("c2PreviewWrap");
const c2SinglePreview = document.getElementById("c2SinglePreview");
const c2BatchGrid = document.getElementById("c2BatchGrid");
const c2FooterBar = document.getElementById("c2FooterBar");
const c2Actions = document.getElementById("c2Actions");
const c2FmtJpg = document.getElementById("c2FmtJpg");
const c2FmtWebp = document.getElementById("c2FmtWebp");
const c2FmtPng = document.getElementById("c2FmtPng");

const TARGET_BYTES = 2 * 1024 * 1024;
const C2_SETTINGS_KEY = "pwt_c2mb_settings_v1";
const UPNG_CDN = "https://cdn.jsdelivr.net/npm/upng-js@2.1.0/+esm";

// items: [{ id, file, name, origSize, origType, origW, origH, outW, outH, outBlob, outUrl, outMime, hitLimit, isLoading }]
let items = [];
let nextId = 1;
let outputMime = "image/jpeg"; // "image/jpeg" | "image/webp" | "image/png"
let upngPromise = null;
let isProcessing = false;
let isZipping = false;
let statusHideTimer = 0;

function isLightTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ||
        document.body.getAttribute("data-theme") === "light";
}

function readSettings() {
    try {
        const v = JSON.parse(localStorage.getItem(C2_SETTINGS_KEY) || "{}");
        return v && typeof v === "object" ? v : {};
    } catch (_) { return {}; }
}

function writeSettings(patch) {
    try {
        const cur = readSettings();
        Object.assign(cur, patch);
        localStorage.setItem(C2_SETTINGS_KEY, JSON.stringify(cur));
    } catch (_) {}
}

function setStatus(msg = "", mode = "loading") {
    if (!c2Status) return;
    if (statusHideTimer) {
        clearTimeout(statusHideTimer);
        statusHideTimer = 0;
    }
    c2Status.textContent = msg;
    c2Status.classList.toggle("hidden", !msg);
    if (!msg) return;
    if (mode === "error") c2Status.style.color = "#ef4444";
    else if (mode === "success") {
        c2Status.style.color = "#22c55e";
        statusHideTimer = setTimeout(() => {
            if (c2Status) {
                c2Status.textContent = "";
                c2Status.classList.add("hidden");
            }
            statusHideTimer = 0;
        }, 3500);
    } else c2Status.style.color = isLightTheme() ? "#1A1A1A" : "#F1F1F1";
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

function getExtForMime(mime) {
    if (mime === "image/png") return "png";
    if (mime === "image/webp") return "webp";
    return "jpg";
}

function getFormatLabel(mime) {
    return getExtForMime(mime).toUpperCase();
}

function revokeAllUrls() {
    items.forEach((it) => {
        if (it.outUrl) {
            URL.revokeObjectURL(it.outUrl);
            it.outUrl = null;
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

function syncFormatUI() {
    const map = [
        [c2FmtJpg, "image/jpeg"],
        [c2FmtWebp, "image/webp"],
        [c2FmtPng, "image/png"]
    ];
    map.forEach(([btn, mime]) => {
        if (!btn) return;
        const on = outputMime === mime;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
}

async function decodeImage(file) {
    const url = URL.createObjectURL(file);
    try {
        const img = new Image();
        await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = () => reject(new Error("decode-failed"));
            img.src = url;
        });
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) throw new Error("empty-image");
        return { img, w, h };
    } finally {
        URL.revokeObjectURL(url);
    }
}

function renderCanvas(img, origW, origH, scale, fillWhite = false) {
    const w = Math.max(1, Math.round(origW * scale));
    const h = Math.max(1, Math.round(origH * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    if (fillWhite) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, w, h);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);
    return { canvas, ctx, w, h };
}

async function canvasToBlob(canvas, mime, quality) {
    const q = mime === "image/png" ? undefined : quality;
    return new Promise((resolve) => canvas.toBlob(resolve, mime, q));
}

async function compressFileTo2MB(file, mime) {
    const { img, w: origW, h: origH } = await decodeImage(file);
    const fillWhite = mime === "image/jpeg";

    // Fast path: if already under 2MB in the same format, keep original untouched to avoid needless quality loss
    if (file.size <= TARGET_BYTES && file.type === mime) {
        return {
            origW,
            origH,
            outW: origW,
            outH: origH,
            outBlob: file,
            outUrl: URL.createObjectURL(file),
            outMime: mime,
            hitLimit: true
        };
    }

    if (mime === "image/png") {
        let UPNG = null;
        try { UPNG = await loadUpng(); } catch (_) {}

        const scales = [1, 0.88, 0.75, 0.64, 0.54, 0.45, 0.36, 0.28];
        let best = null;
        let bestW = origW;
        let bestH = origH;

        for (const scale of scales) {
            const rc = renderCanvas(img, origW, origH, scale, false);
            if (!rc) continue;

            // Try lossless PNG first at full scale if small enough
            const nativeBlob = await canvasToBlob(rc.canvas, "image/png");
            if (nativeBlob && nativeBlob.size <= TARGET_BYTES) {
                return {
                    origW, origH, outW: rc.w, outH: rc.h,
                    outBlob: nativeBlob, outUrl: URL.createObjectURL(nativeBlob),
                    outMime: mime, hitLimit: true
                };
            }
            if (nativeBlob && (!best || nativeBlob.size < best.size)) {
                best = nativeBlob; bestW = rc.w; bestH = rc.h;
            }

            // Try smart quantized PNG (256 colors -> 128 colors) to hit 2MB sharply
            if (UPNG) {
                const imgData = rc.ctx.getImageData(0, 0, rc.w, rc.h);
                for (const colors of [256, 128]) {
                    try {
                        const buf = UPNG.encode([imgData.data.buffer], rc.w, rc.h, colors);
                        if (!buf || !buf.byteLength) continue;
                        const b = new Blob([buf], { type: "image/png" });
                        if (b.size <= TARGET_BYTES) {
                            return {
                                origW, origH, outW: rc.w, outH: rc.h,
                                outBlob: b, outUrl: URL.createObjectURL(b),
                                outMime: mime, hitLimit: true
                            };
                        }
                        if (!best || b.size < best.size) {
                            best = b; bestW = rc.w; bestH = rc.h;
                        }
                    } catch (_) {}
                }
            }
        }
        if (!best) throw new Error("encode-failed");
        return {
            origW, origH, outW: bestW, outH: bestH,
            outBlob: best, outUrl: URL.createObjectURL(best),
            outMime: mime, hitLimit: best.size <= TARGET_BYTES
        };
    }

    // Binary search quality for JPG / WEBP at full resolution first, then gently scale down if still > 2MB
    const scales = [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3];
    let bestBlob = null;
    let bestW = origW;
    let bestH = origH;

    for (const scale of scales) {
        const rc = renderCanvas(img, origW, origH, scale, fillWhite);
        if (!rc) continue;

        // First try high quality (0.94)
        const hi = await canvasToBlob(rc.canvas, mime, 0.94);
        if (!hi) continue;
        if (hi.size <= TARGET_BYTES) {
            return {
                origW, origH, outW: rc.w, outH: rc.h,
                outBlob: hi, outUrl: URL.createObjectURL(hi),
                outMime: mime, hitLimit: true
            };
        }

        // Check floor quality (0.45) to see if this scale can reach 2MB at all
        const lo = await canvasToBlob(rc.canvas, mime, 0.45);
        if (!lo) continue;
        if (!bestBlob || lo.size < bestBlob.size) {
            bestBlob = lo; bestW = rc.w; bestH = rc.h;
        }
        if (lo.size > TARGET_BYTES) continue; // Need a smaller scale

        // Binary search [0.45, 0.94] for highest possible quality under 2MB!
        let minQ = 0.45;
        let maxQ = 0.94;
        let winner = lo;
        for (let step = 0; step < 6; step += 1) {
            const midQ = (minQ + maxQ) / 2;
            const b = await canvasToBlob(rc.canvas, mime, midQ);
            if (!b) break;
            if (b.size <= TARGET_BYTES) {
                winner = b;
                minQ = midQ;
            } else {
                maxQ = midQ;
            }
        }
        return {
            origW, origH, outW: rc.w, outH: rc.h,
            outBlob: winner, outUrl: URL.createObjectURL(winner),
            outMime: mime, hitLimit: true
        };
    }

    if (!bestBlob) throw new Error("encode-failed");
    return {
        origW, origH, outW: bestW, outH: bestH,
        outBlob: bestBlob, outUrl: URL.createObjectURL(bestBlob),
        outMime: mime, hitLimit: bestBlob.size <= TARGET_BYTES
    };
}

function getOutputFilename(it, suffix = "") {
    const base = getCleanBaseName(it.name) || "image";
    const ext = getExtForMime(it.outMime || outputMime);
    return `${base}${suffix}.${ext}`;
}

function downloadItem(it) {
    if (!it?.outBlob) return;
    const url = URL.createObjectURL(it.outBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = getOutputFilename(it, "-under-2mb");
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// Zero-dependency ZIP builder (STORE method — JPG/WEBP/PNG are already compressed)
const CRC32_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i += 1) {
        let c = i;
        for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        t[i] = c >>> 0;
    }
    return t;
})();

function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i += 1) c = CRC32_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
}

function getDosDateTime(d = new Date()) {
    const year = Math.max(1980, d.getFullYear());
    return {
        dosDate: ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
        dosTime: (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2)
    };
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
        lv.setUint32(0, 0x04034B50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0x0800, true);
        lv.setUint16(8, 0, true);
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
        cv.setUint32(0, 0x02014B50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, 0, true);
        cv.setUint16(12, dosTime, true);
        cv.setUint16(14, dosDate, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, size, true);
        cv.setUint32(24, size, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint32(42, offset, true);
        ch.set(nameBytes, 46);
        centrals.push(ch);

        offset += lh.byteLength + size;
    });
    const cdSize = centrals.reduce((s, c) => s + c.byteLength, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054B50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    return new Blob([...locals, ...centrals, eocd], { type: "application/zip" });
}

async function downloadAllAsZip() {
    const ready = items.filter((it) => Boolean(it.outBlob));
    if (!ready.length || isZipping || isProcessing) return;
    isZipping = true;
    if (c2DownloadZipBtn) c2DownloadZipBtn.disabled = true;
    setStatus(`Creating ZIP with ${ready.length} image(s)...`);
    try {
        const used = new Map();
        const entries = [];
        for (const it of ready) {
            const rawBase = getCleanBaseName(it.name) || "image";
            const ext = getExtForMime(it.outMime || outputMime);
            const key = `${rawBase.toLowerCase()}.${ext}`;
            const count = (used.get(key) || 0) + 1;
            used.set(key, count);
            const filename = count === 1 ? `${rawBase}.${ext}` : `${rawBase} (${count}).${ext}`;
            entries.push({ name: filename, data: new Uint8Array(await it.outBlob.arrayBuffer()) });
        }
        const zipBlob = buildZipBlob(entries);
        const url = URL.createObjectURL(zipBlob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `images-under-2mb-${ready.length}.zip`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2500);
        setStatus(`Downloaded ZIP (${ready.length} images, ${formatBytes(zipBlob.size)}).`, "success");
    } catch (_) {
        setStatus("Could not create ZIP file. Try downloading individually.", "error");
    } finally {
        isZipping = false;
        renderUI();
    }
}

function createStatCell(label, value, badge = "") {
    const cell = document.createElement("div");
    cell.className = "c2-stat";
    const lbl = document.createElement("span");
    lbl.className = "c2-stat-label";
    lbl.textContent = label;
    const valRow = document.createElement("span");
    valRow.className = "c2-stat-value";
    valRow.textContent = value;
    if (badge) {
        const tag = document.createElement("span");
        tag.className = "c2-stat-badge";
        tag.textContent = badge;
        valRow.appendChild(tag);
    }
    cell.appendChild(lbl);
    cell.appendChild(valRow);
    return cell;
}

function renderMeta() {
    if (!c2Meta) return;
    if (!items.length) {
        c2Meta.innerHTML = "";
        c2Meta.classList.add("hidden");
        return;
    }
    c2Meta.classList.remove("hidden");
    c2Meta.innerHTML = "";
    const fmt = getFormatLabel(outputMime);
    if (items.length === 1) {
        const it = items[0];
        c2Meta.classList.remove("is-two-col");
        c2Meta.appendChild(createStatCell("Dimensions", it.outW && it.outH ? `${it.outW}\u00d7${it.outH}` : "--"));
        c2Meta.appendChild(createStatCell("Original", formatBytes(it.origSize)));
        const badge = it.outBlob ? (it.hitLimit ? "Under 2MB" : "Best effort") : "";
        c2Meta.appendChild(createStatCell(`Output (${fmt})`, it.outBlob ? formatBytes(it.outBlob.size) : "...", badge));
    } else {
        const totalIn = items.reduce((s, it) => s + (it.origSize || 0), 0);
        const totalOut = items.reduce((s, it) => s + (it.outBlob?.size || 0), 0);
        const allOk = items.every((it) => it.outBlob && it.hitLimit);
        c2Meta.classList.add("is-two-col");
        c2Meta.appendChild(createStatCell("Total Input", formatBytes(totalIn)));
        c2Meta.appendChild(createStatCell(`Output (${fmt})`, formatBytes(totalOut), items.some((i) => i.outBlob) ? (allOk ? "All ≤2MB" : fmt) : ""));
    }
}

function renderUI() {
    const hasItems = items.length > 0;
    const readyItems = items.filter((it) => Boolean(it.outBlob));
    const hasReady = readyItems.length > 0;
    const isBatch = items.length > 1;

    c2Drop?.classList.toggle("hidden", hasItems);
    c2PreviewWrap?.classList.toggle("hidden", !hasItems);
    c2FooterBar?.classList.remove("hidden");
    c2Actions?.classList.toggle("hidden", !hasItems);
    c2AddBtn?.classList.toggle("hidden", items.length !== 1);
    c2ClearBtn?.classList.toggle("hidden", !hasItems);

    if (c2AddBtn) {
        c2AddBtn.classList.toggle("is-disabled", isProcessing);
        c2AddBtn.setAttribute("aria-disabled", isProcessing ? "true" : "false");
    }
    if (c2DownloadBtn) {
        c2DownloadBtn.disabled = !hasReady || isProcessing || isZipping;
        c2DownloadBtn.textContent = isBatch
            ? `Download All (${readyItems.length})`
            : "Download Image";
    }
    if (c2DownloadZipBtn) {
        c2DownloadZipBtn.classList.toggle("hidden", !isBatch);
        c2DownloadZipBtn.disabled = !hasReady || isProcessing || isZipping;
    }

    syncFormatUI();
    renderMeta();

    if (!hasItems) {
        if (c2SinglePreview) c2SinglePreview.innerHTML = "";
        if (c2BatchGrid) c2BatchGrid.innerHTML = "";
        return;
    }

    if (items.length === 1) {
        const it = items[0];
        c2PreviewWrap?.classList.remove("is-batch");
        c2SinglePreview?.classList.remove("hidden");
        c2BatchGrid?.classList.add("hidden");
        if (c2SinglePreview) {
            c2SinglePreview.innerHTML = "";
            if (it.isLoading && !it.outUrl) {
                const sk = document.createElement("div");
                sk.className = "c2-skeleton c2-skeleton-single";
                sk.setAttribute("aria-label", "Compressing image...");
                c2SinglePreview.appendChild(sk);
            } else if (it.outUrl) {
                const img = document.createElement("img");
                img.src = it.outUrl;
                img.alt = `${getCleanBaseName(it.name)} preview`;
                img.className = `c2-preview-img${it.isLoading ? " is-reloading" : ""}`;
                c2SinglePreview.appendChild(img);
            }
        }
        if (c2BatchGrid) c2BatchGrid.innerHTML = "";
    } else {
        c2PreviewWrap?.classList.add("is-batch");
        if (c2BatchTitle) c2BatchTitle.textContent = `${items.length} Images`;
        c2SinglePreview?.classList.add("hidden");
        c2BatchGrid?.classList.remove("hidden");
        if (c2SinglePreview) c2SinglePreview.innerHTML = "";
        if (c2BatchGrid) {
            c2BatchGrid.innerHTML = "";
            items.forEach((it) => {
                const card = document.createElement("div");
                card.className = `c2-item-card${it.isLoading ? " is-loading" : ""}`;

                const thumbWrap = document.createElement("div");
                thumbWrap.className = `c2-item-thumb${!it.outUrl ? " c2-skeleton" : ""}`;
                if (it.outUrl) {
                    const img = document.createElement("img");
                    img.src = it.outUrl;
                    img.alt = it.name;
                    if (it.isLoading) img.className = "is-reloading";
                    thumbWrap.appendChild(img);
                }

                const body = document.createElement("div");
                body.className = "c2-item-body";

                const name = document.createElement("div");
                name.className = `c2-item-name${it.isLoading && !it.outBlob ? " c2-skeleton-line" : ""}`;
                name.textContent = getOutputFilename(it);
                name.title = getOutputFilename(it);

                const info = document.createElement("div");
                info.className = `c2-item-info${it.isLoading && !it.outBlob ? " c2-skeleton-line is-short" : ""}`;
                info.textContent = it.isLoading && !it.outBlob
                    ? "Compressing..."
                    : it.outBlob
                        ? `${it.outW}\u00d7${it.outH} \u00b7 ${formatBytes(it.origSize)} \u2192 ${formatBytes(it.outBlob.size)}`
                        : "Compressing...";

                const row = document.createElement("div");
                row.className = "c2-item-actions";

                const dlBtn = document.createElement("button");
                dlBtn.type = "button";
                dlBtn.className = "c2-mini-btn is-primary";
                dlBtn.textContent = it.isLoading ? "Working..." : "Download";
                dlBtn.disabled = !it.outBlob || it.isLoading;
                dlBtn.addEventListener("click", () => downloadItem(it));

                const rmBtn = document.createElement("button");
                rmBtn.type = "button";
                rmBtn.className = "c2-mini-btn";
                rmBtn.textContent = "Remove";
                rmBtn.addEventListener("click", () => {
                    if (it.outUrl) URL.revokeObjectURL(it.outUrl);
                    items = items.filter((x) => x.id !== it.id);
                    renderUI();
                    if (!items.length) setStatus("");
                });

                row.appendChild(dlBtn);
                row.appendChild(rmBtn);
                body.appendChild(name);
                body.appendChild(info);
                body.appendChild(row);
                card.appendChild(thumbWrap);
                card.appendChild(body);
                c2BatchGrid.appendChild(card);
            });

            const addTile = document.createElement("label");
            addTile.setAttribute("for", "c2AddFile");
            addTile.className = "c2-add-tile";
            addTile.setAttribute("aria-label", "Add more images");
            addTile.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg><span class="c2-add-tile-title">Add More Images</span><span class="c2-add-tile-sub">Tap or drop files</span>`;
            c2BatchGrid.appendChild(addTile);
        }
    }
}

async function processFiles(fileList, append = false) {
    const incoming = Array.from(fileList || []).filter(isSupportedImageFile);
    if (!incoming.length) {
        setStatus("Please choose a valid image file.", "error");
        return;
    }
    if (!append) {
        revokeAllUrls();
        items = [];
    }
    isProcessing = true;
    const fmt = getFormatLabel(outputMime);
    setStatus(incoming.length === 1 ? `Compressing under 2MB (${fmt})...` : `Compressing ${incoming.length} images under 2MB (${fmt})...`);

    const pending = incoming.map((file) => {
        const entry = {
            id: nextId++,
            file,
            name: file.name || "image.jpg",
            origSize: file.size || 0,
            origType: file.type || "image/jpeg",
            origW: 0,
            origH: 0,
            outW: 0,
            outH: 0,
            outBlob: null,
            outUrl: null,
            outMime: outputMime,
            hitLimit: true,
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
            const res = await compressFileTo2MB(entry.file, outputMime);
            entry.origW = res.origW;
            entry.origH = res.origH;
            entry.outW = res.outW;
            entry.outH = res.outH;
            entry.outBlob = res.outBlob;
            entry.outUrl = res.outUrl;
            entry.outMime = res.outMime;
            entry.hitLimit = res.hitLimit;
            entry.isLoading = false;
            added += 1;
            renderUI();
        } catch (_) {
            items = items.filter((x) => x.id !== entry.id);
            failed += 1;
            renderUI();
        }
    }

    isProcessing = false;
    renderUI();

    if (added > 0 && failed === 0) {
        const allUnder = items.every((it) => it.hitLimit);
        if (items.length === 1) {
            const it = items[0];
            if (it.origSize <= TARGET_BYTES && it.origType === outputMime) {
                setStatus(`Already under 2MB (${formatBytes(it.outBlob.size)}). Ready to download.`, "success");
            } else {
                setStatus(
                    allUnder
                        ? `Compressed under 2MB (${formatBytes(it.origSize)} \u2192 ${formatBytes(it.outBlob.size)}).`
                        : `Best effort reached (${formatBytes(it.outBlob.size)}). Try JPG or WEBP for smaller size.`,
                    allUnder ? "success" : "error"
                );
            }
        } else {
            setStatus(
                allUnder
                    ? `Compressed ${items.length} images under 2MB (${fmt}).`
                    : `Finished ${items.length} images (some PNGs exceeded 2MB \u2014 try JPG or WEBP).`,
                allUnder ? "success" : "error"
            );
        }
    } else if (added > 0 && failed > 0) {
        setStatus(`Compressed ${added} image(s); ${failed} could not be decoded.`, "error");
    } else {
        setStatus("Could not decode that image file in this browser.", "error");
    }
}

async function recompressAll() {
    if (!items.length || isProcessing) return;
    isProcessing = true;
    const fmt = getFormatLabel(outputMime);
    setStatus(`Re-compressing as ${fmt} under 2MB...`);
    items.forEach((it) => { it.isLoading = true; });
    renderUI();
    for (const it of items) {
        try {
            const res = await compressFileTo2MB(it.file, outputMime);
            if (it.outUrl) URL.revokeObjectURL(it.outUrl);
            it.origW = res.origW;
            it.origH = res.origH;
            it.outW = res.outW;
            it.outH = res.outH;
            it.outBlob = res.outBlob;
            it.outUrl = res.outUrl;
            it.outMime = res.outMime;
            it.hitLimit = res.hitLimit;
        } catch (_) {}
        it.isLoading = false;
        renderUI();
    }
    isProcessing = false;
    renderUI();
    const allUnder = items.every((it) => !it.outBlob || it.hitLimit);
    setStatus(
        allUnder ? `Ready in ${fmt} (under 2MB).` : `Best effort in ${fmt}. Try JPG or WEBP for under 2MB.`,
        allUnder ? "success" : "error"
    );
}

function setFormat(mime) {
    if (outputMime === mime || isProcessing) return;
    outputMime = mime;
    writeSettings({ format: mime });
    syncFormatUI();
    if (items.length) void recompressAll();
}

function clearAllItems() {
    revokeAllUrls();
    items = [];
    if (c2File) c2File.value = "";
    if (c2AddFile) c2AddFile.value = "";
    renderUI();
    setStatus("");
}

c2Drop?.addEventListener("click", () => { if (c2File) c2File.value = ""; c2File?.click(); });
c2Drop?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (c2File) c2File.value = ""; c2File?.click(); }
});
["dragenter", "dragover"].forEach((n) => {
    c2Drop?.addEventListener(n, (e) => { e.preventDefault(); c2Drop.classList.add("is-dragover"); });
    c2PreviewWrap?.addEventListener(n, (e) => { e.preventDefault(); c2PreviewWrap.classList.add("is-dragover"); });
});
["dragleave", "dragend"].forEach((n) => {
    c2Drop?.addEventListener(n, (e) => { e.preventDefault(); c2Drop.classList.remove("is-dragover"); });
    c2PreviewWrap?.addEventListener(n, (e) => { e.preventDefault(); c2PreviewWrap.classList.remove("is-dragover"); });
});
c2Drop?.addEventListener("drop", (e) => { e.preventDefault(); c2Drop.classList.remove("is-dragover"); void processFiles(e.dataTransfer?.files, false); });
c2PreviewWrap?.addEventListener("drop", (e) => { e.preventDefault(); c2PreviewWrap.classList.remove("is-dragover"); void processFiles(e.dataTransfer?.files, true); });

c2File?.addEventListener("change", () => {
    if (c2File.files?.length) void processFiles(c2File.files, false);
    c2File.value = "";
});
c2AddFile?.addEventListener("change", () => {
    if (c2AddFile.files?.length) void processFiles(c2AddFile.files, true);
    c2AddFile.value = "";
});
c2AddBtn?.addEventListener("click", (e) => {
    if (isProcessing) { e.preventDefault(); return; }
    if (c2AddFile) c2AddFile.value = "";
});
c2AddBtn?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (isProcessing || !c2AddFile) return;
        c2AddFile.value = "";
        c2AddFile.click();
    }
});

c2FmtJpg?.addEventListener("click", () => setFormat("image/jpeg"));
c2FmtWebp?.addEventListener("click", () => setFormat("image/webp"));
c2FmtPng?.addEventListener("click", () => setFormat("image/png"));
c2ClearBtn?.addEventListener("click", clearAllItems);
c2BatchClearBtn?.addEventListener("click", clearAllItems);
c2DownloadBtn?.addEventListener("click", () => {
    const ready = items.filter((it) => Boolean(it.outBlob));
    if (!ready.length) return;
    ready.forEach((it, idx) => { setTimeout(() => downloadItem(it), idx * 180); });
});
c2DownloadZipBtn?.addEventListener("click", () => { void downloadAllAsZip(); });

// Restore only format preference (never persist uploaded images!)
const saved = readSettings();
if (saved.format === "image/jpeg" || saved.format === "image/webp" || saved.format === "image/png") {
    outputMime = saved.format;
}
syncFormatUI();
renderUI();
