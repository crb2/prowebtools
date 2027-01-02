(() => {
    const fgFile = document.getElementById("fgFile");
    const fgDrop = document.getElementById("fgDrop");
    const fgWorkspace = document.getElementById("fgWorkspace");
    const fgToolbar = document.getElementById("fgToolbar");
    const fgSourceThumb = document.getElementById("fgSourceThumb");
    const fgSourceName = document.getElementById("fgSourceName");
    const fgSourceMeta = document.getElementById("fgSourceMeta");
    const fgRatioBadge = document.getElementById("fgRatioBadge");
    const fgChangeBtn = document.getElementById("fgChangeBtn");
    const fgClearBtn = document.getElementById("fgClearBtn");
    const fgGenerateBtn = document.getElementById("fgGenerateBtn");

    const fgFitGroup = document.getElementById("fgFitGroup");
    const fgShapeGroup = document.getElementById("fgShapeGroup");
    const fgPadding = document.getElementById("fgPadding");
    const fgPaddingVal = document.getElementById("fgPaddingVal");
    const fgBgGroup = document.getElementById("fgBgGroup");
    const fgBgColor = document.getElementById("fgBgColor");
    const fgBgCustomBtn = document.getElementById("fgBgCustomBtn");
    const fgIosNote = document.getElementById("fgIosNote");

    const fgPrevTabDark = document.getElementById("fgPrevTabDark");
    const fgPrevTabLight = document.getElementById("fgPrevTabLight");
    const fgPrevGoogle = document.getElementById("fgPrevGoogle");
    const fgPrevMobile = document.getElementById("fgPrevMobile");
    const fgPrevBookmark1 = document.getElementById("fgPrevBookmark1");
    const fgPrevBookmark2 = document.getElementById("fgPrevBookmark2");
    const fgSiteNameInput = document.getElementById("fgSiteName");
    const fgPackMeta = document.getElementById("fgPackMeta");

    const fgDownloadZipBtn = document.getElementById("fgDownloadZipBtn");
    const fgDownloadIcoBtn = document.getElementById("fgDownloadIcoBtn");
    const fgStatus = document.getElementById("fgStatus");
    const fgGrid = document.getElementById("fgGrid");

    const fgTabHtml = document.getElementById("fgTabHtml");
    const fgTabManifest = document.getElementById("fgTabManifest");
    const fgCopyCodeBtn = document.getElementById("fgCopyCodeBtn");
    const fgCopyLabel = document.getElementById("fgCopyLabel");
    const fgCode = document.getElementById("fgCode");

    if (!fgFile || !fgDrop || !fgGrid) return;

    const SIZES = [
        { size: 16, fileName: "favicon-16x16.png", label: "Browser tab", pixelated: true },
        { size: 32, fileName: "favicon-32x32.png", label: "Retina tab", pixelated: true },
        { size: 48, fileName: "favicon-48x48.png", label: "Google / ICO", pixelated: false },
        { size: 64, fileName: "favicon-64x64.png", label: "Desktop shortcut", pixelated: false },
        { size: 128, fileName: "favicon-128x128.png", label: "Web app", pixelated: false },
        { size: 180, fileName: "apple-touch-icon.png", label: "iOS home screen", pixelated: false },
        { size: 192, fileName: "android-chrome-192x192.png", label: "Android Chrome", pixelated: false },
        { size: 512, fileName: "android-chrome-512x512.png", label: "PWA splash", pixelated: false }
    ];
    const ICO_SIZES = [16, 32, 48];

    const state = {
        sourceImage: null,
        sourceName: "",
        sourceWidth: 0,
        sourceHeight: 0,
        sourceUrl: "",
        fit: "contain",
        shape: "square",
        padding: 0,
        bgMode: "transparent",
        customColor: "#181818",
        snippetTab: "html",
        siteName: "Your Website"
    };

    let outputMap = new Map();
    let icoBlob = null;
    let renderToken = 0;
    let statusTimer = null;
    let copyTimer = null;

    const ICON_DOWNLOAD = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>';
    const ICON_COPY = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
    const ICON_CHECK = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

    function isLightTheme() {
        return document.documentElement.getAttribute("data-theme") === "light";
    }

    function setStatus(message, mode = "info", autoHideMs = 0) {
        if (!fgStatus) return;
        if (statusTimer) {
            clearTimeout(statusTimer);
            statusTimer = null;
        }
        fgStatus.textContent = message || "";
        fgStatus.classList.toggle("is-error", mode === "error");
        fgStatus.classList.toggle("is-success", mode === "success");
        fgStatus.style.color = mode === "error"
            ? (isLightTheme() ? "#DC2626" : "#F87171")
            : mode === "success"
                ? (isLightTheme() ? "#15803D" : "#4ADE80")
                : "";
        if (autoHideMs > 0 && message) {
            statusTimer = setTimeout(() => {
                fgStatus.textContent = "";
                fgStatus.classList.remove("is-error", "is-success");
                fgStatus.style.color = "";
            }, autoHideMs);
        }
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
        return String(raw || "favicon").replace(/\.[a-z0-9]{2,5}$/i, "") || "favicon";
    }

    function downloadBlob(blob, filename) {
        const a = document.createElement("a");
        const url = URL.createObjectURL(blob);
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
    }

    function getBackgroundHex() {
        if (state.bgMode === "white") return "#FFFFFF";
        if (state.bgMode === "black") return "#000000";
        if (state.bgMode === "custom") return state.customColor || "#181818";
        return null;
    }

    function getHtmlSnippet() {
        const themeHex = getBackgroundHex() || "#181818";
        return [
            '<link rel="icon" href="/favicon.ico" sizes="48x48">',
            '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
            '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
            '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
            '<link rel="manifest" href="/site.webmanifest">',
            `<meta name="theme-color" content="${themeHex}">`
        ].join("\n");
    }

    function getSafeSiteName() {
        return (state.siteName || "").trim() || "Your Website";
    }

    function getShortSiteName() {
        const full = getSafeSiteName();
        return full.length <= 12 ? full : (full.split(/\s+/)[0].slice(0, 12) || full.slice(0, 12));
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function highlightHtml(code) {
        return escapeHtml(code).replace(
            /(&lt;\/?[a-z0-9-]+)([\s\S]*?)(\/?&gt;)/gi,
            (_, open, attrs, close) => {
                const coloredAttrs = attrs.replace(
                    /([a-z-]+)(=)(&quot;.*?&quot;)/gi,
                    '<span class="fg-tok-attr">$1</span><span class="fg-tok-punct">$2</span><span class="fg-tok-str">$3</span>'
                );
                return `<span class="fg-tok-tag">${open}</span>${coloredAttrs}<span class="fg-tok-tag">${close}</span>`;
            }
        );
    }

    function highlightJson(code) {
        return escapeHtml(code).replace(
            /(&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;)(\s*:)?/g,
            (match, str, colon) => colon
                ? `<span class="fg-tok-key">${str}</span><span class="fg-tok-punct">${colon}</span>`
                : `<span class="fg-tok-str">${str}</span>`
        );
    }

    function getManifestSnippet() {
        const bgHex = getBackgroundHex() || "#181818";
        return JSON.stringify({
            name: getSafeSiteName(),
            short_name: getShortSiteName(),
            icons: [
                { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
                { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" }
            ],
            theme_color: bgHex,
            background_color: bgHex,
            display: "standalone"
        }, null, 2);
    }

    function renderSnippet() {
        if (!fgCode) return;
        const raw = state.snippetTab === "manifest" ? getManifestSnippet() : getHtmlSnippet();
        fgCode.dataset.raw = raw;
        fgCode.innerHTML = state.snippetTab === "manifest" ? highlightJson(raw) : highlightHtml(raw);
        fgTabHtml?.classList.toggle("is-active", state.snippetTab === "html");
        fgTabHtml?.setAttribute("aria-selected", String(state.snippetTab === "html"));
        fgTabManifest?.classList.toggle("is-active", state.snippetTab === "manifest");
        fgTabManifest?.setAttribute("aria-selected", String(state.snippetTab === "manifest"));
    }

    function roundedRectPath(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    function buildResizedSource(img, targetW, targetH) {
        const w = Math.max(1, Math.round(targetW));
        const h = Math.max(1, Math.round(targetH));
        const curW = img.naturalWidth || img.width || w;
        const curH = img.naturalHeight || img.height || h;

        if (curW <= w * 2 && curH <= h * 2) {
            return img;
        }

        let current = document.createElement("canvas");
        let stepW = Math.max(w, Math.floor(curW / 2));
        let stepH = Math.max(h, Math.floor(curH / 2));
        current.width = stepW;
        current.height = stepH;
        let ctx = current.getContext("2d");
        if (!ctx) return img;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, stepW, stepH);

        while (stepW > w * 2 || stepH > h * 2) {
            const nextW = Math.max(w, Math.floor(stepW / 2));
            const nextH = Math.max(h, Math.floor(stepH / 2));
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

    function renderIconCanvas(img, size) {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return canvas;

        ctx.clearRect(0, 0, size, size);
        ctx.save();

        if (state.shape === "rounded") {
            roundedRectPath(ctx, 0, 0, size, size, size * 0.22);
            ctx.clip();
        } else if (state.shape === "circle") {
            ctx.beginPath();
            ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
        }

        const bg = getBackgroundHex();
        if (bg) {
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, size, size);
        }

        const padPx = (size * Math.max(0, Math.min(35, state.padding))) / 100;
        const inner = Math.max(1, size - padPx * 2);
        const natW = img.naturalWidth || 1;
        const natH = img.naturalHeight || 1;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        if (state.fit === "cover") {
            const scale = Math.max(inner / natW, inner / natH);
            const cropW = Math.min(natW, inner / scale);
            const cropH = Math.min(natH, inner / scale);
            const sx = (natW - cropW) / 2;
            const sy = (natH - cropH) / 2;
            const temp = document.createElement("canvas");
            const cropIntW = Math.max(1, Math.round(cropW));
            const cropIntH = Math.max(1, Math.round(cropH));
            temp.width = cropIntW;
            temp.height = cropIntH;
            const tctx = temp.getContext("2d");
            if (tctx) {
                tctx.imageSmoothingEnabled = true;
                tctx.imageSmoothingQuality = "high";
                tctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, cropIntW, cropIntH);
                const stepped = cropIntW > inner * 2 || cropIntH > inner * 2
                    ? buildResizedSource(temp, inner, inner)
                    : temp;
                ctx.drawImage(stepped, padPx, padPx, inner, inner);
            } else {
                ctx.drawImage(img, sx, sy, cropW, cropH, padPx, padPx, inner, inner);
            }
        } else {
            const scale = Math.min(inner / natW, inner / natH);
            const drawW = Math.max(1, natW * scale);
            const drawH = Math.max(1, natH * scale);
            const dx = padPx + (inner - drawW) / 2;
            const dy = padPx + (inner - drawH) / 2;
            const src = buildResizedSource(img, drawW, drawH);
            ctx.drawImage(src, dx, dy, drawW, drawH);
        }

        ctx.restore();
        return canvas;
    }

    function buildMultiSizeIco(entries) {
        const count = entries.length;
        const headerSize = 6 + count * 16;
        const header = new ArrayBuffer(headerSize);
        const view = new DataView(header);
        view.setUint16(0, 0, true);
        view.setUint16(2, 1, true);
        view.setUint16(4, count, true);

        let offset = headerSize;
        const parts = [new Uint8Array(header)];

        entries.forEach((entry, idx) => {
            const pos = 6 + idx * 16;
            const dim = entry.size >= 256 ? 0 : entry.size;
            view.setUint8(pos, dim);
            view.setUint8(pos + 1, dim);
            view.setUint8(pos + 2, 0);
            view.setUint8(pos + 3, 0);
            view.setUint16(pos + 4, 1, true);
            view.setUint16(pos + 6, 32, true);
            view.setUint32(pos + 8, entry.bytes.byteLength, true);
            view.setUint32(pos + 12, offset, true);
            parts.push(entry.bytes);
            offset += entry.bytes.byteLength;
        });

        return new Blob(parts, { type: "image/x-icon" });
    }

    const CRC32_TABLE = (() => {
        const table = new Uint32Array(256);
        for (let i = 0; i < 256; i++) {
            let c = i;
            for (let k = 0; k < 8; k++) {
                c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
            }
            table[i] = c >>> 0;
        }
        return table;
    })();

    function crc32(bytes) {
        let c = 0xFFFFFFFF;
        for (let i = 0; i < bytes.length; i++) {
            c = CRC32_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
        }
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

        for (const { name, data } of entries) {
            const nameBytes = enc.encode(name);
            const crc = crc32(data);
            const size = data.byteLength;

            const lh = new Uint8Array(30 + nameBytes.length);
            const lv = new DataView(lh.buffer);
            lv.setUint32(0, 0x04034B50, true);
            lv.setUint16(4, 20, true);
            lv.setUint16(6, 0x0800, true);
            lv.setUint16(10, dosTime, true);
            lv.setUint16(12, dosDate, true);
            lv.setUint32(14, crc, true);
            lv.setUint32(18, size, true);
            lv.setUint32(22, size, true);
            lv.setUint16(26, nameBytes.length, true);
            lh.set(nameBytes, 30);
            locals.push(lh, data);

            const ch = new Uint8Array(46 + nameBytes.length);
            const cv = new DataView(ch.buffer);
            cv.setUint32(0, 0x02014B50, true);
            cv.setUint16(4, 20, true);
            cv.setUint16(6, 20, true);
            cv.setUint16(8, 0x0800, true);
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
        }

        const cdSize = centrals.reduce((sum, c) => sum + c.byteLength, 0);
        const eocd = new Uint8Array(22);
        const ev = new DataView(eocd.buffer);
        ev.setUint32(0, 0x06054B50, true);
        ev.setUint16(8, entries.length, true);
        ev.setUint16(10, entries.length, true);
        ev.setUint32(12, cdSize, true);
        ev.setUint32(16, offset, true);

        return new Blob([...locals, ...centrals, eocd], { type: "application/zip" });
    }

    function updatePreviews() {
        const c16 = outputMap.get(16)?.canvas;
        const c48 = outputMap.get(48)?.canvas;
        const c180 = outputMap.get(180)?.canvas;

        const paintTarget = (target, src) => {
            if (!target || !src) return;
            const ctx = target.getContext("2d");
            if (!ctx) return;
            ctx.clearRect(0, 0, target.width, target.height);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(src, 0, 0, target.width, target.height);
        };

        paintTarget(fgPrevTabDark, c16);
        paintTarget(fgPrevTabLight, c16);
        paintTarget(fgPrevGoogle, c48);
        paintTarget(fgPrevMobile, c180);
        paintTarget(fgPrevBookmark1, c16);
        paintTarget(fgPrevBookmark2, c16);

        const site = getSafeSiteName();
        const shortName = getShortSiteName();
        const slug = site.toLowerCase().replace(/[^a-z0-9]+/g, "") || "example";
        document.querySelectorAll("[data-fg-site]").forEach((el) => { el.textContent = site; });
        document.querySelectorAll("[data-fg-short]").forEach((el) => { el.textContent = shortName; });
        document.querySelectorAll("[data-fg-url]").forEach((el) => { el.textContent = `https://${slug}.com`; });
        document.querySelectorAll("[data-fg-serp-title]").forEach((el) => { el.textContent = `${site} — Home`; });

        if (fgIosNote) {
            fgIosNote.classList.toggle("hidden", state.bgMode !== "transparent");
        }
    }

    function updateSourceBanner() {
        if (!state.sourceImage) return;
        const w = state.sourceWidth;
        const h = state.sourceHeight;
        if (fgSourceThumb && state.sourceUrl) fgSourceThumb.src = state.sourceUrl;
        if (fgSourceName) fgSourceName.textContent = state.sourceName || "logo";
        if (fgSourceMeta) fgSourceMeta.textContent = `${w}×${h}px`;

        if (fgRatioBadge) {
            const ratio = w / Math.max(1, h);
            if (Math.abs(ratio - 1) > 0.08) {
                fgRatioBadge.textContent = "Non-square";
                fgRatioBadge.title = `Source is ${w}×${h}. Using ${state.fit === "contain" ? "Contain keeps the full logo" : "Cover crops to square"}.`;
                fgRatioBadge.classList.remove("hidden");
            } else if (Math.min(w, h) < 512) {
                fgRatioBadge.textContent = Math.max(w, h) < 180 ? "Low res" : "< 512px";
                fgRatioBadge.title = "Source is smaller than 512×512px. Larger PWA icons will be upscaled.";
                fgRatioBadge.classList.remove("hidden");
            } else {
                fgRatioBadge.classList.add("hidden");
            }
        }
    }

    function setActiveView(hasImage) {
        fgDrop.classList.toggle("hidden", hasImage);
        fgToolbar?.classList.toggle("hidden", !hasImage);
        fgWorkspace?.classList.toggle("hidden", !hasImage);
        if (!hasImage) {
            fgGrid.innerHTML = "";
            outputMap = new Map();
            icoBlob = null;
            setStatus("");
        }
    }

    async function generateFavicons(quiet = false) {
        if (!state.sourceImage) return;
        const myToken = ++renderToken;
        const nextMap = new Map();
        const fragment = document.createDocumentFragment();

        for (const spec of SIZES) {
            const canvas = renderIconCanvas(state.sourceImage, spec.size);
            const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
            if (myToken !== renderToken) return;
            if (!blob) continue;

            nextMap.set(spec.size, { blob, fileName: spec.fileName, canvas, size: spec.size });

            const card = document.createElement("div");
            card.className = "fg-item";

            const well = document.createElement("div");
            well.className = "fg-item-well";

            const preview = document.createElement("canvas");
            preview.width = spec.size;
            preview.height = spec.size;
            const displaySize = spec.size <= 32 ? 40 : spec.size <= 48 ? 50 : spec.size <= 64 ? 58 : 68;
            preview.style.width = `${displaySize}px`;
            preview.style.height = `${displaySize}px`;
            preview.getContext("2d")?.drawImage(canvas, 0, 0, spec.size, spec.size);
            well.appendChild(preview);

            const isUpscaled = Math.max(state.sourceWidth, state.sourceHeight) < spec.size;
            if (isUpscaled && spec.size >= 180) {
                const upBadge = document.createElement("span");
                upBadge.className = "fg-up-badge";
                upBadge.textContent = "Upscaled";
                upBadge.title = `Source (${state.sourceWidth}×${state.sourceHeight}) is smaller than ${spec.size}×${spec.size}.`;
                well.appendChild(upBadge);
            }

            const head = document.createElement("div");
            head.className = "fg-item-head";
            const dimEl = document.createElement("span");
            dimEl.className = "fg-item-dim";
            dimEl.textContent = `${spec.size}×${spec.size}`;
            const sizeEl = document.createElement("span");
            sizeEl.className = "fg-item-bytes";
            sizeEl.textContent = formatBytes(blob.size);
            head.append(dimEl, sizeEl);

            const roleEl = document.createElement("div");
            roleEl.className = "fg-item-role";
            roleEl.textContent = spec.label;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "fg-item-dl";
            btn.setAttribute("aria-label", `Download ${spec.fileName}`);
            btn.title = spec.fileName;
            btn.innerHTML = `${ICON_DOWNLOAD}<span>PNG</span>`;
            btn.addEventListener("click", () => {
                downloadBlob(blob, spec.fileName);
                setStatus(`Downloaded ${spec.fileName}.`, "success", 3500);
            });

            card.append(well, head, roleEl, btn);
            fragment.appendChild(card);
        }

        const icoEntries = [];
        for (const icoSize of ICO_SIZES) {
            const entry = nextMap.get(icoSize);
            if (!entry) continue;
            const bytes = new Uint8Array(await entry.blob.arrayBuffer());
            if (myToken !== renderToken) return;
            icoEntries.push({ size: icoSize, bytes });
        }

        outputMap = nextMap;
        icoBlob = icoEntries.length ? buildMultiSizeIco(icoEntries) : null;

        fgGrid.innerHTML = "";
        fgGrid.appendChild(fragment);

        if (fgDownloadZipBtn) fgDownloadZipBtn.disabled = outputMap.size === 0;
        if (fgDownloadIcoBtn) fgDownloadIcoBtn.disabled = !icoBlob;
        if (fgCopyCodeBtn) fgCopyCodeBtn.disabled = outputMap.size === 0;

        if (fgPackMeta) {
            let totalBytes = icoBlob ? icoBlob.size : 0;
            outputMap.forEach((entry) => { totalBytes += entry.blob.size; });
            totalBytes += new TextEncoder().encode(getManifestSnippet() + "\n").byteLength;
            const fileCount = outputMap.size + (icoBlob ? 1 : 0) + 1;
            fgPackMeta.textContent = `${fileCount} files · ${formatBytes(totalBytes)} total`;
        }

        updateSourceBanner();
        updatePreviews();
        renderSnippet();

        if (!quiet) {
            setStatus(`Ready — ${outputMap.size} PNGs + multi-size ICO (${ICO_SIZES.join("/")}).`, "success", 4000);
        }
    }

    function syncControlButtons() {
        fgFitGroup?.querySelectorAll("button[data-fit]").forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.fit === state.fit);
        });
        fgShapeGroup?.querySelectorAll("button[data-shape]").forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.shape === state.shape);
        });
        fgBgGroup?.querySelectorAll("button[data-bg]").forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.bg === state.bgMode);
        });
        if (fgPadding) fgPadding.value = String(state.padding);
        if (fgPaddingVal) fgPaddingVal.textContent = `${state.padding}%`;
        if (fgBgCustomBtn) fgBgCustomBtn.style.setProperty("--fg-custom-color", state.customColor);
    }

    function loadImage(file) {
        if (!file || !file.type.startsWith("image/")) {
            setStatus("Please choose a PNG, JPG, WebP, or SVG image.", "error");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = String(reader.result || "");
            const img = new Image();
            img.onload = () => {
                state.sourceImage = img;
                state.sourceUrl = dataUrl;
                state.sourceName = cleanBaseName(file.name);
                state.sourceWidth = img.naturalWidth || 512;
                state.sourceHeight = img.naturalHeight || 512;
                syncControlButtons();
                setActiveView(true);
                void generateFavicons(false);
            };
            img.onerror = () => setStatus("That image could not be decoded.", "error");
            img.src = dataUrl;
        };
        reader.onerror = () => setStatus("Could not read file.", "error");
        reader.readAsDataURL(file);
    }

    function clearImage() {
        state.sourceImage = null;
        state.sourceUrl = "";
        state.sourceName = "";
        state.sourceWidth = 0;
        state.sourceHeight = 0;
        renderToken++;
        fgFile.value = "";
        setActiveView(false);
    }

    ["dragenter", "dragover"].forEach((name) => {
        fgDrop.addEventListener(name, (event) => {
            event.preventDefault();
            fgDrop.classList.add("is-dragover");
        });
    });

    ["dragleave", "dragend", "drop"].forEach((name) => {
        fgDrop.addEventListener(name, (event) => {
            event.preventDefault();
            fgDrop.classList.remove("is-dragover");
        });
    });

    fgDrop.addEventListener("drop", (event) => loadImage(event.dataTransfer?.files?.[0] || null));
    fgDrop.addEventListener("click", () => fgFile.click());
    fgDrop.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            fgFile.click();
        }
    });

    fgFile.addEventListener("change", () => {
        const f = fgFile.files?.[0] || null;
        if (f) loadImage(f);
        fgFile.value = "";
    });

    fgChangeBtn?.addEventListener("click", () => fgFile.click());
    fgClearBtn?.addEventListener("click", clearImage);
    fgGenerateBtn?.addEventListener("click", () => void generateFavicons(false));

    fgFitGroup?.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-fit]");
        if (!btn) return;
        state.fit = btn.dataset.fit === "cover" ? "cover" : "contain";
        syncControlButtons();
        void generateFavicons(true);
    });

    fgShapeGroup?.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-shape]");
        if (!btn) return;
        const val = btn.dataset.shape;
        state.shape = val === "rounded" || val === "circle" ? val : "square";
        syncControlButtons();
        void generateFavicons(true);
    });

    let padRaf = null;
    fgPadding?.addEventListener("input", () => {
        state.padding = Number(fgPadding.value) || 0;
        if (fgPaddingVal) fgPaddingVal.textContent = `${state.padding}%`;
        if (padRaf) cancelAnimationFrame(padRaf);
        padRaf = requestAnimationFrame(() => {
            padRaf = null;
            void generateFavicons(true);
        });
    });

    fgBgGroup?.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-bg]");
        if (!btn) return;
        const mode = btn.dataset.bg;
        if (mode === "custom") {
            state.bgMode = "custom";
            syncControlButtons();
            fgBgColor?.click();
            void generateFavicons(true);
            return;
        }
        state.bgMode = mode === "white" || mode === "black" ? mode : "transparent";
        syncControlButtons();
        void generateFavicons(true);
    });

    fgBgColor?.addEventListener("input", () => {
        state.customColor = fgBgColor.value || "#181818";
        state.bgMode = "custom";
        syncControlButtons();
        void generateFavicons(true);
    });

    fgTabHtml?.addEventListener("click", () => {
        state.snippetTab = "html";
        renderSnippet();
    });

    fgTabManifest?.addEventListener("click", () => {
        state.snippetTab = "manifest";
        renderSnippet();
    });

    fgSiteNameInput?.addEventListener("input", () => {
        state.siteName = fgSiteNameInput.value;
        updatePreviews();
        renderSnippet();
    });

    fgDownloadIcoBtn?.addEventListener("click", () => {
        if (!icoBlob) return;
        downloadBlob(icoBlob, "favicon.ico");
        setStatus(`Downloaded favicon.ico (${formatBytes(icoBlob.size)}).`, "success", 3800);
    });

    fgDownloadZipBtn?.addEventListener("click", async () => {
        if (!outputMap.size) return;
        fgDownloadZipBtn.disabled = true;
        setStatus("Building ZIP pack...");
        try {
            const entries = [];
            if (icoBlob) {
                entries.push({ name: "favicon.ico", data: new Uint8Array(await icoBlob.arrayBuffer()) });
            }
            for (const spec of SIZES) {
                const entry = outputMap.get(spec.size);
                if (!entry) continue;
                entries.push({ name: spec.fileName, data: new Uint8Array(await entry.blob.arrayBuffer()) });
            }
            const enc = new TextEncoder();
            entries.push({ name: "site.webmanifest", data: enc.encode(getManifestSnippet() + "\n") });
            const zip = buildZipBlob(entries);
            downloadBlob(zip, `${(state.sourceName || "favicon").replace(/[^a-z0-9-_]+/gi, "-").toLowerCase()}-favicons.zip`);
            setStatus(`Downloaded ZIP pack (${entries.length} files · ${formatBytes(zip.size)}).`, "success", 4500);
        } catch {
            setStatus("Failed to create ZIP pack.", "error");
        } finally {
            fgDownloadZipBtn.disabled = outputMap.size === 0;
        }
    });

    fgCopyCodeBtn?.addEventListener("click", async () => {
        const text = fgCode?.dataset.raw || fgCode?.textContent || "";
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            const sel = window.getSelection();
            const range = document.createRange();
            range.selectNodeContents(fgCode);
            sel?.removeAllRanges();
            sel?.addRange(range);
            try { document.execCommand("copy"); } catch {}
        }
        if (copyTimer) clearTimeout(copyTimer);
        fgCopyCodeBtn.classList.add("is-copied");
        fgCopyCodeBtn.innerHTML = `${ICON_CHECK}<span>Copied</span>`;
        copyTimer = setTimeout(() => {
            fgCopyCodeBtn.classList.remove("is-copied");
            fgCopyCodeBtn.innerHTML = `${ICON_COPY}<span id="fgCopyLabel">Copy</span>`;
        }, 1800);
    });

    syncControlButtons();
})();
