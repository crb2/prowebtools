const a2pFile = document.getElementById("a2pFile");
const a2pDrop = document.getElementById("a2pDrop");
const a2pBgBar = document.getElementById("a2pBgBar");
const a2pBgTransparent = document.getElementById("a2pBgTransparent");
const a2pBgWhite = document.getElementById("a2pBgWhite");
const a2pBgBlack = document.getElementById("a2pBgBlack");
const a2pRunBtn = document.getElementById("a2pRunBtn");
const a2pAddBtn = document.getElementById("a2pAddBtn");
const a2pClearBtn = document.getElementById("a2pClearBtn");
const a2pDownloadBtn = document.getElementById("a2pDownloadBtn");
const a2pMeta = document.getElementById("a2pMeta");
const a2pStatus = document.getElementById("a2pStatus");
const a2pPreviewWrap = document.getElementById("a2pPreviewWrap");
const a2pPreviewImg = document.getElementById("a2pPreviewImg");
const a2pList = document.getElementById("a2pList");

const A2P_DB_NAME = "pwt_a2p_db_v1";
const A2P_DB_STORE = "state";
const A2P_DB_KEY = "current";
const A2P_SETTINGS_KEY = "pwt_a2p_settings_v1";

// items: [{ id, file, name, origSize, width, height, img, outBlob, outUrl, thumbUrl, error }]
let items = [];
let nextId = 1;
let bgMode = "transparent"; // "transparent" | "white" | "black"
let isRestoring = false;
let isConverting = false;

function isLightTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ||
        document.body.getAttribute("data-theme") === "light";
}

function setStatus(msg, mode = "loading") {
    if (!a2pStatus) return;
    a2pStatus.textContent = msg;
    if (mode === "error") a2pStatus.style.color = "#ef4444";
    else if (mode === "success") a2pStatus.style.color = "#22c55e";
    else a2pStatus.style.color = isLightTheme() ? "#1A1A1A" : "#F1F1F1";
}

function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function cleanBaseName(name) {
    if (window.pwtCleanFileName) return window.pwtCleanFileName(name || "image");
    return String(name || "image").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]+/g, "_").trim() || "image";
}

function isSupportedImageFile(file) {
    if (!file) return false;
    if (file.type && file.type.startsWith("image/")) return true;
    return /\.(avif|webp|png|jpe?g|gif|bmp|ico)$/i.test(file.name || "");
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

function openDb() {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === "undefined") { reject(new Error("no idb")); return; }
        const req = indexedDB.open(A2P_DB_NAME, 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(A2P_DB_STORE)) db.createObjectStore(A2P_DB_STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function saveState() {
    if (isRestoring) return;
    writeSettings({ bgMode });
    if (!items.length) {
        await clearState();
        return;
    }
    try {
        const db = await openDb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(A2P_DB_STORE, "readwrite");
            tx.objectStore(A2P_DB_STORE).put({
                bgMode,
                files: items.map((it) => ({
                    file: it.file,
                    name: it.name,
                    type: it.file.type || "image/avif"
                }))
            }, A2P_DB_KEY);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch (_) {}
}

async function clearState() {
    try {
        const db = await openDb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(A2P_DB_STORE, "readwrite");
            tx.objectStore(A2P_DB_STORE).delete(A2P_DB_KEY);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch (_) {}
}

function revokeItemUrls(item) {
    if (item.outUrl) { URL.revokeObjectURL(item.outUrl); item.outUrl = null; }
    if (item.thumbUrl) { URL.revokeObjectURL(item.thumbUrl); item.thumbUrl = null; }
}

function syncBgUI() {
    [
        [a2pBgTransparent, "transparent"],
        [a2pBgWhite, "white"],
        [a2pBgBlack, "black"]
    ].forEach(([btn, mode]) => {
        if (!btn) return;
        const on = bgMode === mode;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (a2pPreviewWrap) {
        a2pPreviewWrap.classList.toggle("is-bg-white", bgMode === "white");
        a2pPreviewWrap.classList.toggle("is-bg-black", bgMode === "black");
    }
}

function decodeImage(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => { resolve({ img, url }); };
        img.onerror = (err) => { URL.revokeObjectURL(url); reject(err); };
        img.src = url;
    });
}

async function encodeItemToPng(item) {
    if (!item.img) return null;
    const canvas = document.createElement("canvas");
    canvas.width = item.img.naturalWidth || item.img.width;
    canvas.height = item.img.naturalHeight || item.img.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas not supported.");
    if (bgMode === "white") {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (bgMode === "black") {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(item.img, 0, 0);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("PNG export failed.");
    if (item.outUrl) URL.revokeObjectURL(item.outUrl);
    item.outBlob = blob;
    item.outUrl = URL.createObjectURL(blob);
    item.width = canvas.width;
    item.height = canvas.height;
    return blob;
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// Tiny zero-dependency ZIP builder (STORE method — PNGs are already compressed)
const CRC_TABLE = (() => {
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
    for (let i = 0; i < bytes.length; i += 1) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
}

async function buildPngZip(entries) {
    const enc = new TextEncoder();
    const parts = [];
    const central = [];
    let offset = 0;

    for (const entry of entries) {
        const nameBytes = enc.encode(entry.name);
        const data = new Uint8Array(await entry.blob.arrayBuffer());
        const crc = crc32(data);

        const local = new DataView(new ArrayBuffer(30));
        local.setUint32(0, 0x04034B50, true);
        local.setUint16(4, 20, true);
        local.setUint16(6, 0x0800, true); // UTF-8
        local.setUint16(8, 0, true); // STORE
        local.setUint16(10, 0, true);
        local.setUint16(12, 0, true);
        local.setUint32(14, crc, true);
        local.setUint32(18, data.length, true);
        local.setUint32(22, data.length, true);
        local.setUint16(26, nameBytes.length, true);
        local.setUint16(28, 0, true);
        parts.push(new Uint8Array(local.buffer), nameBytes, data);

        const ch = new DataView(new ArrayBuffer(46));
        ch.setUint32(0, 0x02014B50, true);
        ch.setUint16(4, 20, true);
        ch.setUint16(6, 20, true);
        ch.setUint16(8, 0x0800, true);
        ch.setUint16(10, 0, true);
        ch.setUint16(12, 0, true);
        ch.setUint16(14, 0, true);
        ch.setUint32(16, crc, true);
        ch.setUint32(20, data.length, true);
        ch.setUint32(24, data.length, true);
        ch.setUint16(28, nameBytes.length, true);
        ch.setUint16(30, 0, true);
        ch.setUint16(32, 0, true);
        ch.setUint16(34, 0, true);
        ch.setUint16(36, 0, true);
        ch.setUint32(38, 0, true);
        ch.setUint32(42, offset, true);
        central.push(new Uint8Array(ch.buffer), nameBytes);

        offset += 30 + nameBytes.length + data.length;
    }

    let centralSize = 0;
    central.forEach((b) => { centralSize += b.length; });
    const eocd = new DataView(new ArrayBuffer(22));
    eocd.setUint32(0, 0x06054B50, true);
    eocd.setUint16(4, 0, true);
    eocd.setUint16(6, 0, true);
    eocd.setUint16(8, entries.length, true);
    eocd.setUint16(10, entries.length, true);
    eocd.setUint32(12, centralSize, true);
    eocd.setUint32(16, offset, true);
    eocd.setUint16(20, 0, true);

    return new Blob([...parts, ...central, new Uint8Array(eocd.buffer)], { type: "application/zip" });
}

function renderUI() {
    const hasFiles = items.length > 0;
    const converted = items.filter((it) => Boolean(it.outBlob));
    const single = items.length === 1;

    a2pDrop?.classList.toggle("hidden", hasFiles);
    a2pBgBar?.classList.toggle("hidden", !hasFiles);
    a2pAddBtn?.classList.toggle("hidden", !hasFiles);
    a2pClearBtn?.classList.toggle("hidden", !hasFiles);
    if (a2pRunBtn) {
        a2pRunBtn.textContent = hasFiles ? (converted.length === items.length ? "Re-convert" : "Convert to PNG") : "Convert to PNG";
        a2pRunBtn.classList.toggle("hidden", hasFiles && converted.length === items.length);
    }
    if (a2pDownloadBtn) {
        a2pDownloadBtn.classList.toggle("hidden", converted.length === 0);
        a2pDownloadBtn.disabled = converted.length === 0;
        a2pDownloadBtn.textContent = converted.length > 1 ? `Download All (${converted.length} ZIP)` : "Download PNG";
    }

    if (single && items[0].outUrl && a2pPreviewImg && a2pPreviewWrap) {
        a2pPreviewImg.src = items[0].outUrl;
        a2pPreviewWrap.classList.remove("hidden");
    } else if (single && items[0].thumbUrl && a2pPreviewImg && a2pPreviewWrap) {
        a2pPreviewImg.src = items[0].thumbUrl;
        a2pPreviewWrap.classList.remove("hidden");
    } else {
        a2pPreviewWrap?.classList.add("hidden");
        if (a2pPreviewImg) a2pPreviewImg.removeAttribute("src");
    }

    if (a2pMeta) {
        if (!hasFiles) {
            a2pMeta.textContent = "";
        } else if (single) {
            const it = items[0];
            if (it.outBlob) {
                a2pMeta.textContent = `${it.width}\u00d7${it.height} \u00b7 ${formatBytes(it.origSize)} \u2192 ${formatBytes(it.outBlob.size)} PNG`;
            } else if (it.width) {
                a2pMeta.textContent = `${it.width}\u00d7${it.height} \u00b7 ${formatBytes(it.origSize)}`;
            } else {
                a2pMeta.textContent = it.error || "";
            }
        } else {
            const origTotal = items.reduce((s, it) => s + it.origSize, 0);
            const outTotal = converted.reduce((s, it) => s + (it.outBlob?.size || 0), 0);
            a2pMeta.textContent = `${converted.length}/${items.length} converted \u00b7 ${formatBytes(origTotal)} \u2192 ${formatBytes(outTotal)} PNG`;
        }
    }

    if (a2pList) {
        a2pList.innerHTML = "";
        a2pList.classList.toggle("hidden", items.length <= 1);
        if (items.length > 1) {
            items.forEach((it) => {
                const row = document.createElement("div");
                row.className = "a2p-item";

                const thumb = document.createElement("img");
                thumb.className = `a2p-thumb${bgMode === "white" ? " is-bg-white" : bgMode === "black" ? " is-bg-black" : ""}`;
                thumb.src = it.outUrl || it.thumbUrl || "";
                thumb.alt = it.name;

                const info = document.createElement("div");
                info.className = "a2p-item-info";
                const nameEl = document.createElement("div");
                nameEl.className = "a2p-item-name";
                nameEl.textContent = it.name;
                const subEl = document.createElement("div");
                subEl.className = "a2p-item-sub";
                if (it.error) subEl.textContent = it.error;
                else if (it.outBlob) subEl.textContent = `${it.width}\u00d7${it.height} \u00b7 ${formatBytes(it.origSize)} \u2192 ${formatBytes(it.outBlob.size)} PNG`;
                else subEl.textContent = `Converting...`;
                info.append(nameEl, subEl);

                const actions = document.createElement("div");
                actions.className = "a2p-item-actions";
                if (it.outBlob) {
                    const dl = document.createElement("button");
                    dl.type = "button";
                    dl.className = "a2p-mini-btn is-primary";
                    dl.textContent = "PNG";
                    dl.addEventListener("click", () => downloadBlob(it.outBlob, `${cleanBaseName(it.name)}.png`));
                    actions.appendChild(dl);
                }
                const rm = document.createElement("button");
                rm.type = "button";
                rm.className = "a2p-mini-btn";
                rm.textContent = "\u00d7";
                rm.title = `Remove ${it.name}`;
                rm.setAttribute("aria-label", `Remove ${it.name}`);
                rm.addEventListener("click", () => {
                    revokeItemUrls(it);
                    items = items.filter((x) => x.id !== it.id);
                    renderUI();
                    setStatus(items.length ? `${items.length} file${items.length === 1 ? "" : "s"} ready.` : "");
                    void saveState();
                });
                actions.appendChild(rm);

                row.append(thumb, info, actions);
                a2pList.appendChild(row);
            });
        }
    }
    syncBgUI();
}

async function convertAllItems() {
    if (!items.length || isConverting) return;
    isConverting = true;
    setStatus(items.length === 1 ? "Converting to PNG..." : `Converting ${items.length} images to PNG...`);
    let ok = 0;
    let failed = 0;
    for (const it of items) {
        if (!it.img) { failed += 1; continue; }
        try {
            await encodeItemToPng(it);
            it.error = "";
            ok += 1;
        } catch (err) {
            it.error = "Conversion failed.";
            failed += 1;
        }
    }
    isConverting = false;
    renderUI();
    if (ok && !failed) {
        setStatus(ok === 1 ? "PNG ready to download!" : `All ${ok} PNG images ready to download!`, "success");
    } else if (ok && failed) {
        setStatus(`${ok} converted, ${failed} failed.`, "error");
    } else {
        setStatus("Could not convert image(s). Try a different AVIF file.", "error");
    }
}

async function handleFiles(fileList, { replace = false } = {}) {
    const incoming = Array.from(fileList || []).filter(isSupportedImageFile);
    if (!incoming.length) {
        setStatus("Please choose a valid AVIF or image file.", "error");
        return;
    }
    if (replace) {
        items.forEach(revokeItemUrls);
        items = [];
    }

    let added = 0;
    let skipped = 0;
    for (const file of incoming) {
        try {
            const { img, url } = await decodeImage(file);
            items.push({
                id: nextId++,
                file,
                name: file.name || "image.avif",
                origSize: file.size || 0,
                width: img.naturalWidth || img.width,
                height: img.naturalHeight || img.height,
                img,
                thumbUrl: url,
                outBlob: null,
                outUrl: null,
                error: ""
            });
            added += 1;
        } catch (_) {
            skipped += 1;
        }
    }

    if (!added) {
        setStatus("This browser cannot decode that AVIF/image file.", "error");
        return;
    }
    renderUI();
    await convertAllItems();
    if (skipped > 0) setStatus(`Converted ${added} file${added === 1 ? "" : "s"} (${skipped} could not be decoded).`, "error");
    void saveState();
}

async function restoreState() {
    isRestoring = true;
    try {
        const s = readSettings();
        if (s.bgMode === "transparent" || s.bgMode === "white" || s.bgMode === "black") bgMode = s.bgMode;
        syncBgUI();

        const db = await openDb();
        const rec = await new Promise((resolve, reject) => {
            const tx = db.transaction(A2P_DB_STORE, "readonly");
            const req = tx.objectStore(A2P_DB_STORE).get(A2P_DB_KEY);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
        db.close();
        if (!rec || !Array.isArray(rec.files) || !rec.files.length) return;
        if (rec.bgMode === "transparent" || rec.bgMode === "white" || rec.bgMode === "black") bgMode = rec.bgMode;

        const restored = [];
        for (const entry of rec.files) {
            if (!entry?.file) continue;
            try {
                const { img, url } = await decodeImage(entry.file);
                restored.push({
                    id: nextId++,
                    file: entry.file,
                    name: entry.name || entry.file.name || "image.avif",
                    origSize: entry.file.size || 0,
                    width: img.naturalWidth || img.width,
                    height: img.naturalHeight || img.height,
                    img,
                    thumbUrl: url,
                    outBlob: null,
                    outUrl: null,
                    error: ""
                });
            } catch (_) {}
        }
        if (!restored.length) return;
        items = restored;
        renderUI();
        await convertAllItems();
        setStatus(items.length === 1 ? "Restored your saved PNG conversion." : `Restored ${items.length} saved PNG conversions.`, "success");
    } catch (_) {
    } finally {
        isRestoring = false;
    }
}

a2pDrop?.addEventListener("click", () => a2pFile?.click());
a2pDrop?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); a2pFile?.click(); }
});
["dragenter", "dragover"].forEach((n) => a2pDrop?.addEventListener(n, (e) => { e.preventDefault(); a2pDrop.classList.add("is-dragover"); }));
["dragleave", "dragend", "drop"].forEach((n) => a2pDrop?.addEventListener(n, (e) => { e.preventDefault(); a2pDrop.classList.remove("is-dragover"); }));
a2pDrop?.addEventListener("drop", (e) => { void handleFiles(e.dataTransfer?.files, { replace: false }); });
a2pPreviewWrap?.addEventListener("dragover", (e) => e.preventDefault());
a2pPreviewWrap?.addEventListener("drop", (e) => { e.preventDefault(); void handleFiles(e.dataTransfer?.files, { replace: true }); });
a2pFile?.addEventListener("change", () => {
    if (a2pFile.files?.length) void handleFiles(a2pFile.files, { replace: false });
    a2pFile.value = "";
});

a2pAddBtn?.addEventListener("click", () => a2pFile?.click());
a2pRunBtn?.addEventListener("click", () => {
    if (!items.length) { a2pFile?.click(); return; }
    void convertAllItems();
});

a2pClearBtn?.addEventListener("click", () => {
    items.forEach(revokeItemUrls);
    items = [];
    if (a2pFile) a2pFile.value = "";
    renderUI();
    setStatus("");
    void clearState();
});

[
    [a2pBgTransparent, "transparent"],
    [a2pBgWhite, "white"],
    [a2pBgBlack, "black"]
].forEach(([btn, mode]) => {
    btn?.addEventListener("click", () => {
        if (bgMode === mode) return;
        bgMode = mode;
        syncBgUI();
        writeSettings({ bgMode });
        if (items.length) {
            void convertAllItems();
            void saveState();
        }
    });
});

a2pDownloadBtn?.addEventListener("click", async () => {
    const ready = items.filter((it) => Boolean(it.outBlob));
    if (!ready.length) return;
    if (ready.length === 1) {
        downloadBlob(ready[0].outBlob, `${cleanBaseName(ready[0].name)}.png`);
        return;
    }
    setStatus(`Packing ${ready.length} PNGs into ZIP...`);
    const used = new Map();
    const entries = ready.map((it) => {
        const base = cleanBaseName(it.name);
        const count = (used.get(base) || 0) + 1;
        used.set(base, count);
        return { name: count === 1 ? `${base}.png` : `${base}-${count}.png`, blob: it.outBlob };
    });
    const zipBlob = await buildPngZip(entries);
    downloadBlob(zipBlob, "avif-to-png-converted.zip");
    setStatus(`Downloaded ZIP with ${entries.length} PNG images.`, "success");
});

syncBgUI();
void restoreState();
