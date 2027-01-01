const a2pFile = document.getElementById("a2pFile");
const a2pDrop = document.getElementById("a2pDrop");
const a2pRunBtn = document.getElementById("a2pRunBtn");
const a2pAddBtn = document.getElementById("a2pAddBtn");
const a2pClearBtn = document.getElementById("a2pClearBtn");
const a2pDownloadBtn = document.getElementById("a2pDownloadBtn");
const a2pMeta = document.getElementById("a2pMeta");
const a2pStatus = document.getElementById("a2pStatus");
const a2pPreviewWrap = document.getElementById("a2pPreviewWrap");
const a2pSinglePreview = document.getElementById("a2pSinglePreview");
const a2pBatchGrid = document.getElementById("a2pBatchGrid");
const a2pActions = document.getElementById("a2pActions");

const A2P_DB_NAME = "pwt_a2p_db_v1";
const A2P_DB_STORE = "state";
const A2P_DB_KEY = "current";

// items: [{ id, file, name, origSize, origType, width, height, pngBlob, pngUrl }]
let items = [];
let nextId = 1;
let isConverting = false;
let isRestoring = false;

function isLightTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ||
        document.body.getAttribute("data-theme") === "light";
}

function setStatus(msg = "", mode = "loading") {
    if (!a2pStatus) return;
    a2pStatus.textContent = msg;
    a2pStatus.classList.toggle("hidden", !msg);
    if (!msg) return;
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

function openA2pDb() {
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

async function saveA2pState() {
    if (isRestoring) return;
    try {
        const db = await openA2pDb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(A2P_DB_STORE, "readwrite");
            tx.objectStore(A2P_DB_STORE).put({
                files: items.map((it) => ({
                    file: it.file,
                    name: it.name,
                    type: it.origType
                }))
            }, A2P_DB_KEY);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch (_) {}
}

async function clearA2pState() {
    try {
        const db = await openA2pDb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(A2P_DB_STORE, "readwrite");
            tx.objectStore(A2P_DB_STORE).delete(A2P_DB_KEY);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch (_) {}
}

async function convertFileToPng(file) {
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
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("no-canvas");
        ctx.drawImage(img, 0, 0, w, h);
        const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        if (!pngBlob) throw new Error("encode-failed");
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

function renderMeta() {
    if (!a2pMeta) return;
    if (!items.length) {
        a2pMeta.textContent = "";
        a2pMeta.classList.add("hidden");
        return;
    }
    a2pMeta.classList.remove("hidden");
    if (items.length === 1) {
        const it = items[0];
        const ext = formatExtLabel(it.file);
        if (it.pngBlob) {
            a2pMeta.textContent = `${it.width}\u00d7${it.height} \u00b7 ${formatBytes(it.origSize)} ${ext} \u2192 ${formatBytes(it.pngBlob.size)} PNG`;
        } else {
            a2pMeta.textContent = `${it.name} \u00b7 ${formatBytes(it.origSize)} ${ext}`;
        }
    } else {
        const totalIn = items.reduce((s, it) => s + (it.origSize || 0), 0);
        const totalOut = items.reduce((s, it) => s + (it.pngBlob?.size || 0), 0);
        const ready = items.filter((it) => Boolean(it.pngBlob)).length;
        a2pMeta.textContent = `${ready}/${items.length} converted \u00b7 ${formatBytes(totalIn)} input \u2192 ${formatBytes(totalOut)} PNG`;
    }
}

function renderUI() {
    const hasItems = items.length > 0;
    const readyItems = items.filter((it) => Boolean(it.pngBlob));
    const hasReady = readyItems.length > 0;

    a2pDrop?.classList.toggle("hidden", hasItems);
    a2pPreviewWrap?.classList.toggle("hidden", !hasItems);
    a2pActions?.classList.toggle("hidden", false);
    a2pAddBtn?.classList.toggle("hidden", !hasItems);
    a2pClearBtn?.classList.toggle("hidden", !hasItems);

    if (a2pRunBtn) {
        a2pRunBtn.disabled = !hasItems || isConverting;
        a2pRunBtn.textContent = hasReady ? "Convert Again" : "Convert to PNG";
    }
    if (a2pDownloadBtn) {
        a2pDownloadBtn.disabled = !hasReady || isConverting;
        a2pDownloadBtn.textContent = readyItems.length > 1
            ? `Download All (${readyItems.length} PNGs)`
            : "Download PNG";
    }

    renderMeta();

    if (!hasItems) {
        if (a2pSinglePreview) a2pSinglePreview.innerHTML = "";
        if (a2pBatchGrid) a2pBatchGrid.innerHTML = "";
        return;
    }

    if (items.length === 1) {
        const it = items[0];
        a2pSinglePreview?.classList.remove("hidden");
        a2pBatchGrid?.classList.add("hidden");
        if (a2pSinglePreview) {
            a2pSinglePreview.innerHTML = "";
            if (it.pngUrl) {
                const img = document.createElement("img");
                img.src = it.pngUrl;
                img.alt = `${getCleanBaseName(it.name)} PNG preview`;
                img.className = "a2p-preview-img";
                a2pSinglePreview.appendChild(img);
            }
        }
        if (a2pBatchGrid) a2pBatchGrid.innerHTML = "";
    } else {
        a2pSinglePreview?.classList.add("hidden");
        a2pBatchGrid?.classList.remove("hidden");
        if (a2pSinglePreview) a2pSinglePreview.innerHTML = "";
        if (a2pBatchGrid) {
            a2pBatchGrid.innerHTML = "";
            items.forEach((it) => {
                const card = document.createElement("div");
                card.className = "a2p-item-card";

                const thumbWrap = document.createElement("div");
                thumbWrap.className = "a2p-item-thumb";
                if (it.pngUrl) {
                    const img = document.createElement("img");
                    img.src = it.pngUrl;
                    img.alt = it.name;
                    thumbWrap.appendChild(img);
                }

                const body = document.createElement("div");
                body.className = "a2p-item-body";

                const name = document.createElement("div");
                name.className = "a2p-item-name";
                name.textContent = `${getCleanBaseName(it.name)}.png`;
                name.title = `${getCleanBaseName(it.name)}.png`;

                const info = document.createElement("div");
                info.className = "a2p-item-info";
                info.textContent = it.pngBlob
                    ? `${it.width}\u00d7${it.height} \u00b7 ${formatBytes(it.origSize)} \u2192 ${formatBytes(it.pngBlob.size)}`
                    : "Converting...";

                const row = document.createElement("div");
                row.className = "a2p-item-actions";

                const dlBtn = document.createElement("button");
                dlBtn.type = "button";
                dlBtn.className = "a2p-mini-btn is-primary";
                dlBtn.textContent = "Download";
                dlBtn.disabled = !it.pngBlob;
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
                        void clearA2pState();
                    } else {
                        void saveA2pState();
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
    setStatus(incoming.length === 1 ? "Converting to lossless PNG..." : `Converting ${incoming.length} images to PNG...`);
    renderUI();

    let failed = 0;
    let added = 0;
    for (const file of incoming) {
        try {
            const res = await convertFileToPng(file);
            items.push({
                id: nextId++,
                file,
                name: file.name || "image.avif",
                origSize: file.size || 0,
                origType: file.type || "image/avif",
                width: res.width,
                height: res.height,
                pngBlob: res.pngBlob,
                pngUrl: res.pngUrl
            });
            added += 1;
            renderUI();
        } catch (_) {
            failed += 1;
        }
    }

    isConverting = false;
    renderUI();

    if (added > 0 && failed === 0) {
        setStatus(
            items.length === 1
                ? `Converted to lossless PNG (${getCleanBaseName(items[0].name)}.png).`
                : `Converted ${items.length} images to lossless PNG.`,
            "success"
        );
        void saveA2pState();
    } else if (added > 0 && failed > 0) {
        setStatus(`Converted ${added} image(s); ${failed} could not be decoded by this browser.`, "error");
        void saveA2pState();
    } else {
        setStatus("This browser couldn't decode that AVIF/image file. Try updating your browser.", "error");
    }
}

async function reconvertAll() {
    if (!items.length || isConverting) return;
    isConverting = true;
    setStatus("Re-converting to lossless PNG...");
    renderUI();
    for (const it of items) {
        try {
            const res = await convertFileToPng(it.file);
            if (it.pngUrl) URL.revokeObjectURL(it.pngUrl);
            it.width = res.width;
            it.height = res.height;
            it.pngBlob = res.pngBlob;
            it.pngUrl = res.pngUrl;
        } catch (_) {}
    }
    isConverting = false;
    renderUI();
    setStatus("Conversion complete. Ready to download PNG.", "success");
}

async function restoreA2pState() {
    isRestoring = true;
    try {
        const db = await openA2pDb();
        const rec = await new Promise((resolve, reject) => {
            const tx = db.transaction(A2P_DB_STORE, "readonly");
            const req = tx.objectStore(A2P_DB_STORE).get(A2P_DB_KEY);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
        db.close();
        if (!rec || !Array.isArray(rec.files) || !rec.files.length) return;
        const files = rec.files.map((r) => r.file).filter(Boolean);
        if (!files.length) return;
        await processFiles(files, false);
        if (items.length) {
            setStatus(
                items.length === 1
                    ? "Restored your saved PNG conversion."
                    : `Restored ${items.length} saved PNG conversions.`,
                "success"
            );
        }
    } catch (_) {
    } finally {
        isRestoring = false;
    }
}

let addMode = false;
a2pDrop?.addEventListener("click", () => { addMode = false; a2pFile?.click(); });
a2pDrop?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); addMode = false; a2pFile?.click(); }
});
["dragenter", "dragover"].forEach((n) => {
    a2pDrop?.addEventListener(n, (e) => { e.preventDefault(); a2pDrop.classList.add("is-dragover"); });
    a2pPreviewWrap?.addEventListener(n, (e) => { e.preventDefault(); });
});
["dragleave", "dragend", "drop"].forEach((n) => {
    a2pDrop?.addEventListener(n, (e) => { e.preventDefault(); a2pDrop.classList.remove("is-dragover"); });
});
a2pDrop?.addEventListener("drop", (e) => void processFiles(e.dataTransfer?.files, false));
a2pPreviewWrap?.addEventListener("drop", (e) => { e.preventDefault(); void processFiles(e.dataTransfer?.files, true); });

a2pFile?.addEventListener("change", () => {
    const files = a2pFile.files;
    if (files?.length) void processFiles(files, addMode);
    addMode = false;
    a2pFile.value = "";
});

a2pAddBtn?.addEventListener("click", () => { addMode = true; a2pFile?.click(); });
a2pRunBtn?.addEventListener("click", () => void reconvertAll());
a2pClearBtn?.addEventListener("click", () => {
    revokeAllUrls();
    items = [];
    if (a2pFile) a2pFile.value = "";
    renderUI();
    setStatus("");
    void clearA2pState();
});

a2pDownloadBtn?.addEventListener("click", () => {
    const ready = items.filter((it) => Boolean(it.pngBlob));
    if (!ready.length) return;
    ready.forEach((it, idx) => {
        setTimeout(() => downloadItem(it), idx * 180);
    });
});

renderUI();
void restoreA2pState();
