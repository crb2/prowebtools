(() => {
    const fgFile = document.getElementById("fgFile");
    const fgDrop = document.getElementById("fgDrop");
    const fgStartTextBtn = document.getElementById("fgStartTextBtn");
    const fgWorkspace = document.getElementById("fgWorkspace");
    const fgToolbar = document.getElementById("fgToolbar");
    const fgSourceThumb = document.getElementById("fgSourceThumb");
    const fgSourceBadge = document.getElementById("fgSourceBadge");
    const fgSourceName = document.getElementById("fgSourceName");
    const fgSourceMeta = document.getElementById("fgSourceMeta");
    const fgRatioBadge = document.getElementById("fgRatioBadge");
    const fgModeTextBtn = document.getElementById("fgModeTextBtn");
    const fgChangeBtn = document.getElementById("fgChangeBtn");
    const fgClearBtn = document.getElementById("fgClearBtn");
    const fgGenerateBtn = document.getElementById("fgGenerateBtn");

    const fgTextPanel = document.getElementById("fgTextPanel");
    const fgTextInput = document.getElementById("fgTextInput");
    const fgFontGroup = document.getElementById("fgFontGroup");
    const fgTextColor = document.getElementById("fgTextColor");
    const fgTextColorBtn = document.getElementById("fgTextColorBtn");
    const fgTextScale = document.getElementById("fgTextScale");
    const fgTextScaleVal = document.getElementById("fgTextScaleVal");

    const fgFitRow = document.getElementById("fgFitRow");
    const fgFitGroup = document.getElementById("fgFitGroup");
    const fgShapeGroup = document.getElementById("fgShapeGroup");
    const fgPadding = document.getElementById("fgPadding");
    const fgPaddingVal = document.getElementById("fgPaddingVal");
    const fgBgGroup = document.getElementById("fgBgGroup");
    const fgDominantSwatches = document.getElementById("fgDominantSwatches");
    const fgBgColor = document.getElementById("fgBgColor");
    const fgBgCustomBtn = document.getElementById("fgBgCustomBtn");
    const fgAdaptiveSvg = document.getElementById("fgAdaptiveSvg");
    const fgIosNote = document.getElementById("fgIosNote");

    const fgSiteNameInput = document.getElementById("fgSiteName");
    const fgHeroPreview = document.getElementById("fgHeroPreview");
    const fgPrevTabDark = document.getElementById("fgPrevTabDark");
    const fgPrevTabLight = document.getElementById("fgPrevTabLight");
    const fgPrevGoogle = document.getElementById("fgPrevGoogle");
    const fgPrevBookmark1 = document.getElementById("fgPrevBookmark1");
    const fgPhoneFrame = document.getElementById("fgPhoneFrame");
    const fgPhoneDarkBtn = document.getElementById("fgPhoneDarkBtn");
    const fgPhoneLightBtn = document.getElementById("fgPhoneLightBtn");
    const fgPrevAndroidMain = document.getElementById("fgPrevAndroidMain");
    const fgPrevAndroidDock = document.getElementById("fgPrevAndroidDock");

    const fgDownloadZipBtn = document.getElementById("fgDownloadZipBtn");
    const fgDownloadIcoBtn = document.getElementById("fgDownloadIcoBtn");
    const fgDownloadSvgBtn = document.getElementById("fgDownloadSvgBtn");
    const fgStatus = document.getElementById("fgStatus");
    const fgPackMeta = document.getElementById("fgPackMeta");
    const fgGrid = document.getElementById("fgGrid");

    const fgTabHtml = document.getElementById("fgTabHtml");
    const fgTabNext = document.getElementById("fgTabNext");
    const fgTabAstro = document.getElementById("fgTabAstro");
    const fgTabManifest = document.getElementById("fgTabManifest");
    const fgPathInput = document.getElementById("fgPathInput");
    const fgCacheBustBtn = document.getElementById("fgCacheBustBtn");
    const fgManifestOpts = document.getElementById("fgManifestOpts");
    const fgThemeColor = document.getElementById("fgThemeColor");
    const fgManifestBg = document.getElementById("fgManifestBg");
    const fgDisplaySelect = document.getElementById("fgDisplaySelect");
    const fgCopyCodeBtn = document.getElementById("fgCopyCodeBtn");
    const fgCode = document.getElementById("fgCode");

    if (!fgFile || !fgDrop || !fgGrid) return;

    const SIZES = [
        { size: 16, fileName: "favicon-16x16.png", label: "Browser tab" },
        { size: 32, fileName: "favicon-32x32.png", label: "Retina tab" },
        { size: 48, fileName: "favicon-48x48.png", label: "Google / ICO" },
        { size: 64, fileName: "favicon-64x64.png", label: "Desktop shortcut" },
        { size: 128, fileName: "favicon-128x128.png", label: "Web app" },
        { size: 180, fileName: "apple-touch-icon.png", label: "iOS home screen" },
        { size: 192, fileName: "android-chrome-192x192.png", label: "Android Chrome" },
        { size: 512, fileName: "android-chrome-512x512.png", label: "PWA splash" }
    ];
    const ICO_SIZES = [16, 32, 48];

    const FONT_STACKS = {
        sans: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        serif: 'Georgia, "Times New Roman", serif',
        mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
    };

    const FG_SETTINGS_KEY = "pwt_fg_settings_v1";

    const state = {
        mode: "empty", // "empty" | "image" | "text"
        sourceImage: null,
        sourceMime: "",
        sourceName: "",
        sourceWidth: 0,
        sourceHeight: 0,
        sourceUrl: "",
        trimmedBounds: null,
        dominantColors: [],

        fit: "contain",
        autoTrim: false,
        shape: "square",
        padding: 0,
        bgMode: "transparent", // "transparent" | "white" | "black" | "preset" | "dominant" | "custom"
        customColor: "#2563EB",
        adaptiveSvg: false,

        text: "P",
        font: "sans",
        textColor: "#FFFFFF",
        textScale: 72,

        siteName: "Your Website",
        basePath: "/",
        cacheBust: false,
        snippetTab: "html", // "html" | "next" | "astro" | "manifest"
        manifestThemeColor: "#181818",
        manifestBgColor: "#181818",
        manifestThemeManual: false,
        manifestBgManual: false,
        display: "standalone",
        phoneShape: "circle",
        phoneTheme: "dark",
        browserTheme: "dark",
        phoneGridIndex: 11,
        phoneDockIndex: 2
    };

    function saveSettings() {
        try {
            const payload = {
                fit: state.fit,
                shape: state.shape,
                padding: state.padding,
                bgMode: state.bgMode === "dominant" ? "custom" : state.bgMode,
                customColor: state.customColor,
                adaptiveSvg: state.adaptiveSvg,
                text: state.text,
                font: state.font,
                textColor: state.textColor,
                textScale: state.textScale,
                siteName: state.siteName,
                basePath: state.basePath,
                cacheBust: state.cacheBust,
                snippetTab: state.snippetTab,
                manifestThemeColor: state.manifestThemeColor,
                manifestBgColor: state.manifestBgColor,
                manifestThemeManual: state.manifestThemeManual,
                manifestBgManual: state.manifestBgManual,
                display: state.display,
                phoneShape: state.phoneShape,
                phoneTheme: state.phoneTheme,
                browserTheme: state.browserTheme,
                phoneGridIndex: state.phoneGridIndex,
                phoneDockIndex: state.phoneDockIndex
            };
            localStorage.setItem(FG_SETTINGS_KEY, JSON.stringify(payload));
        } catch {}
    }

    function loadSettings() {
        try {
            const raw = localStorage.getItem(FG_SETTINGS_KEY);
            if (!raw) return;
            const s = JSON.parse(raw);
            if (!s || typeof s !== "object") return;
            if (s.fit === "cover" || s.fit === "contain") state.fit = s.fit;
            if (s.shape === "square" || s.shape === "rounded" || s.shape === "circle") state.shape = s.shape;
            if (Number.isFinite(Number(s.padding))) state.padding = Math.max(0, Math.min(35, Number(s.padding)));
            if (["transparent", "white", "black", "preset", "custom"].includes(s.bgMode)) state.bgMode = s.bgMode;
            if (typeof s.customColor === "string" && /^#[0-9a-f]{6}$/i.test(s.customColor)) state.customColor = s.customColor.toUpperCase();
            if (typeof s.adaptiveSvg === "boolean") state.adaptiveSvg = s.adaptiveSvg;
            if (typeof s.text === "string") state.text = s.text.slice(0, 4);
            if (["sans", "serif", "mono"].includes(s.font)) state.font = s.font;
            if (typeof s.textColor === "string" && /^#[0-9a-f]{6}$/i.test(s.textColor)) state.textColor = s.textColor.toUpperCase();
            if (Number.isFinite(Number(s.textScale))) state.textScale = Math.max(30, Math.min(180, Number(s.textScale)));
            if (typeof s.siteName === "string") state.siteName = s.siteName.slice(0, 40);
            if (typeof s.basePath === "string") state.basePath = s.basePath;
            if (typeof s.cacheBust === "boolean") state.cacheBust = s.cacheBust;
            if (["html", "next", "astro", "manifest"].includes(s.snippetTab)) state.snippetTab = s.snippetTab;
            if (typeof s.manifestThemeColor === "string" && /^#[0-9a-f]{6}$/i.test(s.manifestThemeColor)) state.manifestThemeColor = s.manifestThemeColor.toUpperCase();
            if (typeof s.manifestBgColor === "string" && /^#[0-9a-f]{6}$/i.test(s.manifestBgColor)) state.manifestBgColor = s.manifestBgColor.toUpperCase();
            if (typeof s.manifestThemeManual === "boolean") state.manifestThemeManual = s.manifestThemeManual;
            if (typeof s.manifestBgManual === "boolean") state.manifestBgManual = s.manifestBgManual;
            if (["standalone", "minimal-ui", "browser"].includes(s.display)) state.display = s.display;
            if (["circle", "squircle", "rounded"].includes(s.phoneShape)) state.phoneShape = s.phoneShape;
            if (s.phoneTheme === "dark" || s.phoneTheme === "light") state.phoneTheme = s.phoneTheme;
            if (s.browserTheme === "dark" || s.browserTheme === "light") state.browserTheme = s.browserTheme;
            if (Number.isInteger(s.phoneGridIndex) && s.phoneGridIndex >= 0 && s.phoneGridIndex <= 11) state.phoneGridIndex = s.phoneGridIndex;
            if (Number.isInteger(s.phoneDockIndex) && s.phoneDockIndex >= 0 && s.phoneDockIndex <= 4) state.phoneDockIndex = s.phoneDockIndex;
        } catch {}
    }

    function applyInputsFromState() {
        if (fgSiteNameInput) fgSiteNameInput.value = state.siteName;
        if (fgPathInput) fgPathInput.value = state.basePath;
        if (fgTextInput) fgTextInput.value = state.text;
        if (fgDisplaySelect) fgDisplaySelect.value = state.display;
        if (fgBgColor && /^#[0-9a-f]{6}$/i.test(state.customColor)) fgBgColor.value = state.customColor;
        if (fgTextColor && /^#[0-9a-f]{6}$/i.test(state.textColor)) fgTextColor.value = state.textColor;
        if (fgPhoneFrame) {
            fgPhoneFrame.setAttribute("data-icon-shape", state.phoneShape);
            fgPhoneFrame.classList.toggle("is-light", state.phoneTheme === "light");
        }
        fgPhoneDarkBtn?.classList.toggle("is-active", state.phoneTheme !== "light");
        fgPhoneLightBtn?.classList.toggle("is-active", state.phoneTheme === "light");
        document.querySelectorAll("button[data-phone-shape]").forEach((b) => {
            b.classList.toggle("is-active", b.dataset.phoneShape === state.phoneShape);
        });
    }

    let outputMap = new Map();
    let icoBlob = null;
    let svgBlob = null;
    let svgText = "";
    let maskableEntry = null;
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

    function normalizePath(raw) {
        let p = String(raw || "/").trim().replace(/\\/g, "/");
        if (!p || p === "/") return "/";
        if (!p.startsWith("/")) p = "/" + p;
        if (!p.endsWith("/")) p += "/";
        return p.replace(/\/{2,}/g, "/");
    }

    function assetUrl(file) {
        const q = state.cacheBust ? "?v=2" : "";
        return `${normalizePath(state.basePath)}${file}${q}`;
    }

    function getBackgroundHex() {
        if (state.bgMode === "white") return "#FFFFFF";
        if (state.bgMode === "black") return "#000000";
        if (state.bgMode === "custom" || state.bgMode === "dominant" || state.bgMode === "preset") return state.customColor || "#2563EB";
        return null;
    }

    function getEffectiveManifestColors() {
        const bg = getBackgroundHex() || "#181818";
        return {
            themeColor: state.manifestThemeManual ? state.manifestThemeColor : bg,
            bgColor: state.manifestBgManual ? state.manifestBgColor : bg
        };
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

    function escapeXml(str) {
        return escapeHtml(str).replace(/'/g, "&apos;");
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

    function highlightTs(code) {
        return escapeHtml(code)
            .replace(/(\/\/[^\n]*)/g, '<span class="fg-tok-comment">$1</span>')
            .replace(/(&#x27;[^&#]*?&#x27;|&#39;[^&#]*?&#39;|&quot;[^&]*?&quot;|'[^']*?')/g, '<span class="fg-tok-str">$1</span>')
            .replace(/\b(export|const|type|import|from)\b/g, '<span class="fg-tok-tag">$1</span>')
            .replace(/\b(metadata|icons|icon|shortcut|apple|url|sizes|type|manifest|themeColor)\b(?=\s*:)/g, '<span class="fg-tok-key">$1</span>');
    }

    function getHtmlSnippet() {
        const { themeColor } = getEffectiveManifestColors();
        return [
            `<link rel="icon" href="${assetUrl("favicon.ico")}" sizes="48x48">`,
            `<link rel="icon" type="image/svg+xml" href="${assetUrl("favicon.svg")}">`,
            `<link rel="icon" type="image/png" sizes="32x32" href="${assetUrl("favicon-32x32.png")}">`,
            `<link rel="icon" type="image/png" sizes="16x16" href="${assetUrl("favicon-16x16.png")}">`,
            `<link rel="apple-touch-icon" sizes="180x180" href="${assetUrl("apple-touch-icon.png")}">`,
            `<link rel="manifest" href="${assetUrl("site.webmanifest")}">`,
            `<meta name="theme-color" content="${themeColor}">`
        ].join("\n");
    }

    function getNextSnippet() {
        const { themeColor } = getEffectiveManifestColors();
        return [
            "// app/layout.tsx (Next.js App Router)",
            "export const metadata = {",
            "  icons: {",
            "    icon: [",
            `      { url: '${assetUrl("favicon.ico")}', sizes: '48x48' },`,
            `      { url: '${assetUrl("favicon.svg")}', type: 'image/svg+xml' },`,
            `      { url: '${assetUrl("favicon-32x32.png")}', sizes: '32x32', type: 'image/png' },`,
            "    ],",
            `    apple: '${assetUrl("apple-touch-icon.png")}',`,
            "  },",
            `  manifest: '${assetUrl("site.webmanifest")}',`,
            "};",
            `export const viewport = { themeColor: '${themeColor}' };`
        ].join("\n");
    }

    function getAstroSnippet() {
        const { themeColor } = getEffectiveManifestColors();
        return [
            "---",
            "// src/layouts/Layout.astro <head>",
            "---",
            `<link rel="icon" href="${assetUrl("favicon.ico")}" sizes="48x48" />`,
            `<link rel="icon" type="image/svg+xml" href="${assetUrl("favicon.svg")}" />`,
            `<link rel="apple-touch-icon" sizes="180x180" href="${assetUrl("apple-touch-icon.png")}" />`,
            `<link rel="manifest" href="${assetUrl("site.webmanifest")}" />`,
            `<meta name="theme-color" content="${themeColor}" />`
        ].join("\n");
    }

    function getManifestSnippet() {
        const { themeColor, bgColor } = getEffectiveManifestColors();
        const p = normalizePath(state.basePath);
        return JSON.stringify({
            name: getSafeSiteName(),
            short_name: getShortSiteName(),
            icons: [
                { src: `${p}android-chrome-192x192.png`, sizes: "192x192", type: "image/png" },
                { src: `${p}android-chrome-512x512.png`, sizes: "512x512", type: "image/png" },
                { src: `${p}maskable-icon-512x512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" }
            ],
            theme_color: themeColor,
            background_color: bgColor,
            display: state.display || "standalone"
        }, null, 2);
    }

    function renderSnippet() {
        if (!fgCode) return;
        let raw = "";
        let html = "";
        if (state.snippetTab === "manifest") {
            raw = getManifestSnippet();
            html = highlightJson(raw);
        } else if (state.snippetTab === "next") {
            raw = getNextSnippet();
            html = highlightTs(raw);
        } else if (state.snippetTab === "astro") {
            raw = getAstroSnippet();
            html = highlightHtml(raw);
        } else {
            raw = getHtmlSnippet();
            html = highlightHtml(raw);
        }
        fgCode.dataset.raw = raw;
        fgCode.innerHTML = html;

        const mapTabs = [
            [fgTabHtml, "html"],
            [fgTabNext, "next"],
            [fgTabAstro, "astro"],
            [fgTabManifest, "manifest"]
        ];
        mapTabs.forEach(([el, key]) => {
            el?.classList.toggle("is-active", state.snippetTab === key);
            el?.setAttribute("aria-selected", String(state.snippetTab === key));
        });

        fgManifestOpts?.classList.toggle("hidden", state.snippetTab !== "manifest");
        fgCacheBustBtn?.classList.toggle("is-active", state.cacheBust);
        fgCacheBustBtn?.classList.toggle("hidden", state.snippetTab === "manifest");

        const { themeColor, bgColor } = getEffectiveManifestColors();
        if (fgThemeColor && document.activeElement !== fgThemeColor) fgThemeColor.value = themeColor;
        if (fgManifestBg && document.activeElement !== fgManifestBg) fgManifestBg.value = bgColor;
        if (fgDisplaySelect) fgDisplaySelect.value = state.display;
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

    function rgbToHex(r, g, b) {
        const h = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
        return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
    }

    function hexLuminance(hex) {
        const m = String(hex || "").match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
        if (!m) return 0.5;
        const r = parseInt(m[1], 16) / 255;
        const g = parseInt(m[2], 16) / 255;
        const b = parseInt(m[3], 16) / 255;
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    function extractDominantColors(img) {
        const sz = 48;
        const c = document.createElement("canvas");
        c.width = sz;
        c.height = sz;
        const ctx = c.getContext("2d");
        if (!ctx) return [];
        ctx.drawImage(img, 0, 0, sz, sz);
        let data;
        try {
            data = ctx.getImageData(0, 0, sz, sz).data;
        } catch {
            return [];
        }

        const buckets = new Map();
        for (let i = 0; i < data.length; i += 4) {
            const a = data[i + 3];
            if (a < 180) continue;
            const r = data[i], g = data[i + 1], b = data[i + 2];
            // Skip near-pure white / near-pure black since those already have preset swatches
            if (r > 242 && g > 242 && b > 242) continue;
            if (r < 18 && g < 18 && b < 18) continue;
            const qr = Math.round(r / 24) * 24;
            const qg = Math.round(g / 24) * 24;
            const qb = Math.round(b / 24) * 24;
            const key = `${qr},${qg},${qb}`;
            const cur = buckets.get(key) || { count: 0, r: 0, g: 0, b: 0 };
            cur.count++;
            cur.r += r;
            cur.g += g;
            cur.b += b;
            buckets.set(key, cur);
        }

        const sorted = [...buckets.values()].sort((a, b) => b.count - a.count);
        const picked = [];
        for (const b of sorted) {
            const ar = b.r / b.count;
            const ag = b.g / b.count;
            const ab = b.b / b.count;
            const tooClose = picked.some((p) => {
                const dr = p.r - ar, dg = p.g - ag, db = p.b - ab;
                return Math.sqrt(dr * dr + dg * dg + db * db) < 52;
            });
            if (!tooClose) {
                picked.push({ r: ar, g: ag, b: ab, hex: rgbToHex(ar, ag, ab) });
                if (picked.length >= 3) break;
            }
        }
        return picked.map((p) => p.hex);
    }

    function detectTrimBounds(img) {
        const natW = img.naturalWidth || 1;
        const natH = img.naturalHeight || 1;
        const maxSample = 256;
        const scale = Math.min(1, maxSample / Math.max(natW, natH));
        const sw = Math.max(1, Math.round(natW * scale));
        const sh = Math.max(1, Math.round(natH * scale));
        const c = document.createElement("canvas");
        c.width = sw;
        c.height = sh;
        const ctx = c.getContext("2d");
        if (!ctx) return { x: 0, y: 0, w: natW, h: natH };
        ctx.drawImage(img, 0, 0, sw, sh);
        let data;
        try {
            data = ctx.getImageData(0, 0, sw, sh).data;
        } catch {
            return { x: 0, y: 0, w: natW, h: natH };
        }

        const px = (x, y) => {
            const i = (y * sw + x) * 4;
            return [data[i], data[i + 1], data[i + 2], data[i + 3]];
        };
        const corners = [px(0, 0), px(sw - 1, 0), px(0, sh - 1), px(sw - 1, sh - 1)];
        const alphaBg = corners.every((k) => k[3] < 24);
        const ref = corners[0];
        const solidOuter = !alphaBg && corners.every((k) =>
            k[3] > 230 &&
            Math.abs(k[0] - ref[0]) < 16 &&
            Math.abs(k[1] - ref[1]) < 16 &&
            Math.abs(k[2] - ref[2]) < 16
        );

        if (!alphaBg && !solidOuter) {
            return { x: 0, y: 0, w: natW, h: natH };
        }

        let minX = sw, minY = sh, maxX = -1, maxY = -1;
        for (let y = 0; y < sh; y++) {
            for (let x = 0; x < sw; x++) {
                const i = (y * sw + x) * 4;
                let content = false;
                if (alphaBg) {
                    content = data[i + 3] > 18;
                } else {
                    const diff =
                        Math.abs(data[i] - ref[0]) +
                        Math.abs(data[i + 1] - ref[1]) +
                        Math.abs(data[i + 2] - ref[2]);
                    content = diff > 36 || data[i + 3] < 220;
                }
                if (content) {
                    if (x < minX) minX = x;
                    if (y < minY) minY = y;
                    if (x > maxX) maxX = x;
                    if (y > maxY) maxY = y;
                }
            }
        }

        if (maxX < minX || maxY < minY) {
            return { x: 0, y: 0, w: natW, h: natH };
        }

        const bw = (maxX - minX + 1) / scale;
        const bh = (maxY - minY + 1) / scale;
        const pad = Math.max(bw, bh) * 0.02;
        const tx = Math.max(0, Math.floor(minX / scale - pad));
        const ty = Math.max(0, Math.floor(minY / scale - pad));
        const tw = Math.min(natW - tx, Math.ceil(bw + pad * 2));
        const th = Math.min(natH - ty, Math.ceil(bh + pad * 2));
        return { x: tx, y: ty, w: Math.max(1, tw), h: Math.max(1, th) };
    }

    function renderDominantSwatches() {
        if (!fgDominantSwatches) return;
        fgDominantSwatches.innerHTML = "";
        if (state.mode !== "image" || !state.dominantColors.length) return;
        state.dominantColors.forEach((hex) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "fg-swatch fg-swatch--dominant";
            if (state.bgMode === "dominant" && state.customColor.toUpperCase() === hex.toUpperCase()) {
                btn.classList.add("is-active");
            }
            btn.style.setProperty("--fg-dom-color", hex);
            btn.dataset.domColor = hex;
            btn.title = `Match logo (${hex})`;
            btn.setAttribute("aria-label", `Use logo color ${hex}`);
            btn.addEventListener("click", () => {
                state.bgMode = "dominant";
                state.customColor = hex;
                syncControlButtons();
                void generateFavicons(true);
            });
            fgDominantSwatches.appendChild(btn);
        });
    }

    function buildResizedSource(src, targetW, targetH) {
        const w = Math.max(1, Math.round(targetW));
        const h = Math.max(1, Math.round(targetH));
        const curW = src.naturalWidth || src.width || w;
        const curH = src.naturalHeight || src.height || h;

        if (curW <= w * 2 && curH <= h * 2) return src;

        let current = document.createElement("canvas");
        let stepW = Math.max(w, Math.floor(curW / 2));
        let stepH = Math.max(h, Math.floor(curH / 2));
        current.width = stepW;
        current.height = stepH;
        const ctx = current.getContext("2d");
        if (!ctx) return src;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(src, 0, 0, stepW, stepH);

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

    function getActiveSourceCanvasOrImage() {
        if (state.mode === "text") {
            const sz = 512;
            const c = document.createElement("canvas");
            c.width = sz;
            c.height = sz;
            const ctx = c.getContext("2d");
            if (ctx) {
                const txt = (state.text || "P").trim() || "P";
                const fam = FONT_STACKS[state.font] || FONT_STACKS.sans;
                const scaleFactor = Math.max(0.3, Math.min(1.8, (state.textScale || 72) / 100));
                const baseFont = txt.length <= 1 ? 390 : txt.length === 2 ? 280 : txt.length === 3 ? 210 : 165;
                ctx.font = `700 ${Math.round(baseFont * scaleFactor)}px ${fam}`;
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillStyle = state.textColor || "#FFFFFF";
                ctx.fillText(txt, sz / 2, sz / 2 + sz * 0.03);
            }
            return { drawable: c, w: sz, h: sz };
        }

        const img = state.sourceImage;
        if (!img) return null;
        if (state.autoTrim && state.trimmedBounds) {
            const b = state.trimmedBounds;
            const c = document.createElement("canvas");
            c.width = b.w;
            c.height = b.h;
            const ctx = c.getContext("2d");
            if (ctx) {
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = "high";
                ctx.drawImage(img, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
                return { drawable: c, w: b.w, h: b.h };
            }
        }
        return { drawable: img, w: state.sourceWidth || img.naturalWidth || 1, h: state.sourceHeight || img.naturalHeight || 1 };
    }

    function renderIconCanvas(size, opts = {}) {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return canvas;

        const srcObj = getActiveSourceCanvasOrImage();
        if (!srcObj) return canvas;

        const forceSquare = Boolean(opts.forceSquare);
        const padPct = opts.paddingOverride != null ? opts.paddingOverride : state.padding;
        const bg = opts.bgOverride !== undefined ? opts.bgOverride : getBackgroundHex();

        ctx.clearRect(0, 0, size, size);
        ctx.save();

        if (!forceSquare) {
            if (state.shape === "rounded") {
                roundedRectPath(ctx, 0, 0, size, size, size * 0.22);
                ctx.clip();
            } else if (state.shape === "circle") {
                ctx.beginPath();
                ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
                ctx.closePath();
                ctx.clip();
            }
        }

        if (bg) {
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, size, size);
        }

        const padPx = (size * Math.max(0, Math.min(35, padPct))) / 100;
        const inner = Math.max(1, size - padPx * 2);
        const natW = srcObj.w;
        const natH = srcObj.h;
        const drawable = srcObj.drawable;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        if (state.mode === "image" && state.fit === "cover" && !opts.forceContain) {
            const scale = Math.max(inner / natW, inner / natH);
            const cropW = Math.min(natW, inner / scale);
            const cropH = Math.min(natH, inner / scale);
            const sx = (natW - cropW) / 2;
            const sy = (natH - cropH) / 2;
            const temp = document.createElement("canvas");
            const cw = Math.max(1, Math.round(cropW));
            const ch = Math.max(1, Math.round(cropH));
            temp.width = cw;
            temp.height = ch;
            const tctx = temp.getContext("2d");
            if (tctx) {
                tctx.imageSmoothingEnabled = true;
                tctx.imageSmoothingQuality = "high";
                tctx.drawImage(drawable, sx, sy, cropW, cropH, 0, 0, cw, ch);
                const stepped = cw > inner * 2 || ch > inner * 2 ? buildResizedSource(temp, inner, inner) : temp;
                ctx.drawImage(stepped, padPx, padPx, inner, inner);
            } else {
                ctx.drawImage(drawable, sx, sy, cropW, cropH, padPx, padPx, inner, inner);
            }
        } else {
            const scale = Math.min(inner / natW, inner / natH);
            const drawW = Math.max(1, natW * scale);
            const drawH = Math.max(1, natH * scale);
            const dx = padPx + (inner - drawW) / 2;
            const dy = padPx + (inner - drawH) / 2;
            const stepped = buildResizedSource(drawable, drawW, drawH);
            ctx.drawImage(stepped, dx, dy, drawW, drawH);
        }

        ctx.restore();
        return canvas;
    }

    function buildSvgString(canvasForRaster) {
        const bg = getBackgroundHex();
        const radius = state.shape === "circle" ? 256 : state.shape === "rounded" ? 112 : 0;
        const adaptive = Boolean(state.adaptiveSvg);

        if (state.mode === "text") {
            const txt = escapeXml((state.text || "P").trim() || "P");
            const fam = FONT_STACKS[state.font] || FONT_STACKS.sans;
            const scaleFactor = Math.max(0.3, Math.min(1.8, (state.textScale || 72) / 100));
            const padScale = Math.max(0.3, (100 - state.padding * 2) / 100);
            const baseFont = txt.length <= 1 ? 390 : txt.length === 2 ? 280 : txt.length === 3 ? 210 : 165;
            const fontSize = Math.round(baseFont * scaleFactor * padScale);
            const fillColor = state.textColor || "#FFFFFF";
            const lightBg = bg || "none";
            const styleBlock = adaptive
                ? `<style>\n  .fg-bg { fill: ${bg || "#FFFFFF"}; }\n  .fg-txt { fill: ${bg ? fillColor : "#111111"}; }\n  @media (prefers-color-scheme: dark) {\n    .fg-bg { fill: ${bg ? (hexLuminance(bg) > 0.65 ? "#141414" : bg) : "#141414"}; }\n    .fg-txt { fill: ${bg ? (hexLuminance(bg) > 0.65 ? "#FFFFFF" : fillColor) : "#FFFFFF"}; }\n  }\n</style>\n`
                : "";
            const bgEl = (bg || adaptive)
                ? `  <rect class="fg-bg" width="512" height="512" rx="${radius}" fill="${adaptive ? (bg || "#FFFFFF") : lightBg}"/>\n`
                : "";
            return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">\n${styleBlock}${bgEl}  <text class="fg-txt" x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" font-family='${escapeXml(fam)}' font-weight="700" font-size="${fontSize}" fill="${fillColor}">${txt}</text>\n</svg>\n`;
        }

        const dataUrl = canvasForRaster.toDataURL("image/png");
        const styleBlock = adaptive
            ? `<style>\n  @media (prefers-color-scheme: dark) { image { filter: invert(1) hue-rotate(180deg); } }\n</style>\n`
            : "";
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">\n${styleBlock}  <image href="${dataUrl}" width="512" height="512"/>\n</svg>\n`;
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
            for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
            table[i] = c >>> 0;
        }
        return table;
    })();

    function crc32(bytes) {
        let c = 0xFFFFFFFF;
        for (let i = 0; i < bytes.length; i++) c = CRC32_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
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
        const c512 = outputMap.get(512)?.canvas;
        const cPhone = state.mode === "empty" ? null : renderIconCanvas(256, { forceSquare: true });

        const paintTarget = (target, src) => {
            if (!target || !src) return;
            const ctx = target.getContext("2d");
            if (!ctx) return;
            ctx.clearRect(0, 0, target.width, target.height);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(src, 0, 0, target.width, target.height);
        };

        paintTarget(fgHeroPreview, c512);
        paintTarget(fgPrevTabDark, c16);
        paintTarget(fgPrevTabLight, c16);
        paintTarget(fgPrevGoogle, cPhone || c48);
        paintTarget(fgPrevBookmark1, c16);
        paintTarget(fgPrevAndroidMain, cPhone || c512);
        paintTarget(fgPrevAndroidDock, cPhone || c512);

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
        if (state.mode === "text") {
            if (fgSourceThumb) fgSourceThumb.classList.add("hidden");
            if (fgSourceBadge) {
                fgSourceBadge.textContent = (state.text || "P").trim().slice(0, 2) || "P";
                fgSourceBadge.style.background = getBackgroundHex() || "#2563EB";
                fgSourceBadge.style.color = state.textColor || "#FFFFFF";
                fgSourceBadge.classList.remove("hidden");
            }
            if (fgSourceName) fgSourceName.textContent = "Text / Emoji";
            if (fgSourceMeta) fgSourceMeta.textContent = "Vector SVG";
            fgRatioBadge?.classList.add("hidden");
            fgTextPanel?.classList.remove("hidden");
            fgFitRow?.classList.add("hidden");
            if (fgModeTextBtn) fgModeTextBtn.classList.add("is-active");
            return;
        }

        if (state.mode !== "image" || !state.sourceImage) return;
        if (fgSourceBadge) fgSourceBadge.classList.add("hidden");
        if (fgSourceThumb && state.sourceUrl) {
            fgSourceThumb.src = state.sourceUrl;
            fgSourceThumb.classList.remove("hidden");
        }
        const w = state.autoTrim && state.trimmedBounds ? state.trimmedBounds.w : state.sourceWidth;
        const h = state.autoTrim && state.trimmedBounds ? state.trimmedBounds.h : state.sourceHeight;
        if (fgSourceName) fgSourceName.textContent = state.sourceName || "logo";
        if (fgSourceMeta) fgSourceMeta.textContent = `${w}×${h}px`;

        fgTextPanel?.classList.add("hidden");
        fgFitRow?.classList.remove("hidden");
        if (fgModeTextBtn) fgModeTextBtn.classList.remove("is-active");

        if (fgRatioBadge) {
            const ratio = w / Math.max(1, h);
            if (Math.abs(ratio - 1) > 0.08) {
                fgRatioBadge.textContent = "Non-square";
                fgRatioBadge.title = `Source is ${w}×${h}. Fit keeps the whole logo; Fill crops to square.`;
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

    function setActiveView(active) {
        fgDrop.classList.toggle("hidden", active);
        fgToolbar?.classList.toggle("hidden", !active);
        fgWorkspace?.classList.toggle("hidden", !active);
        if (!active) {
            fgGrid.innerHTML = "";
            outputMap = new Map();
            icoBlob = null;
            svgBlob = null;
            svgText = "";
            maskableEntry = null;
            setStatus("");
        }
    }

    function buildSizeCard({ sizeLabel, bytesLabel, roleLabel, badgeText, badgeTitle, badgeClass, dlLabel, onDownload }) {
        const row = document.createElement("div");
        row.className = "fg-file-row";

        const left = document.createElement("div");
        left.className = "fg-file-left";

        const dimEl = document.createElement("span");
        dimEl.className = "fg-file-size-label";
        dimEl.textContent = sizeLabel;

        const roleEl = document.createElement("span");
        roleEl.className = "fg-file-role";
        roleEl.textContent = roleLabel;

        left.append(dimEl, roleEl);
        if (badgeText) {
            const badge = document.createElement("span");
            badge.className = `fg-row-badge ${badgeClass || ""}`.trim();
            badge.textContent = badgeText;
            if (badgeTitle) badge.title = badgeTitle;
            left.appendChild(badge);
        }

        const right = document.createElement("div");
        right.className = "fg-file-right";

        const sizeEl = document.createElement("span");
        sizeEl.className = "fg-file-bytes";
        sizeEl.textContent = bytesLabel;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "fg-item-dl";
        btn.innerHTML = `${ICON_DOWNLOAD}<span>${dlLabel}</span>`;
        btn.addEventListener("click", onDownload);

        right.append(sizeEl, btn);
        row.append(left, right);
        return row;
    }

    async function generateFavicons(quiet = false) {
        if (state.mode === "empty") return;
        if (state.mode === "image" && !state.sourceImage) return;

        const myToken = ++renderToken;
        const nextMap = new Map();
        const fragment = document.createDocumentFragment();
        const crispPreview = renderIconCanvas(512);

        for (const spec of SIZES) {
            const canvas = spec.size === 512 ? crispPreview : renderIconCanvas(spec.size);
            const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
            if (myToken !== renderToken) return;
            if (!blob) continue;

            nextMap.set(spec.size, { blob, fileName: spec.fileName, canvas, size: spec.size });
            const srcMax = state.mode === "image" ? Math.max(state.sourceWidth, state.sourceHeight) : 9999;
            const isUpscaled = state.mode === "image" && srcMax < spec.size && spec.size >= 180;

            fragment.appendChild(buildSizeCard({
                canvas,
                displayCanvas: spec.size < 512 ? crispPreview : canvas,
                sizeLabel: `${spec.size}×${spec.size}`,
                bytesLabel: formatBytes(blob.size),
                roleLabel: spec.label,
                badgeText: isUpscaled ? "Upscaled" : "",
                badgeTitle: isUpscaled ? `Source (${state.sourceWidth}×${state.sourceHeight}) is smaller than ${spec.size}×${spec.size}.` : "",
                previewTitle: spec.size < 128 ? `Downloads as exact ${spec.size}×${spec.size}px PNG. Check Live Previews above for actual tab scale.` : "",
                dlLabel: "PNG",
                onDownload: () => {
                    downloadBlob(blob, spec.fileName);
                    setStatus(`Downloaded ${spec.fileName}.`, "success", 3500);
                }
            }));
        }

        // Maskable Android 512x512 (edge-to-edge solid background + safe-zone padding)
        const { bgColor } = getEffectiveManifestColors();
        const maskableCanvas = renderIconCanvas(512, {
            forceSquare: true,
            forceContain: true,
            paddingOverride: Math.max(12, state.padding),
            bgOverride: getBackgroundHex() || bgColor || "#181818"
        });
        const maskableBlob = await new Promise((resolve) => maskableCanvas.toBlob(resolve, "image/png"));
        if (myToken !== renderToken) return;
        maskableEntry = maskableBlob ? { blob: maskableBlob, fileName: "maskable-icon-512x512.png", canvas: maskableCanvas } : null;
        if (maskableEntry) {
            fragment.appendChild(buildSizeCard({
                canvas: maskableCanvas,
                sizeLabel: "512×512",
                bytesLabel: formatBytes(maskableBlob.size),
                roleLabel: "Android app icon",
                badgeText: "Safe zone",
                badgeClass: "fg-row-badge--info",
                badgeTitle: "Extra edge space so Android shapes never cut off your logo.",
                dlLabel: "PNG",
                onDownload: () => {
                    downloadBlob(maskableBlob, "maskable-icon-512x512.png");
                    setStatus("Downloaded maskable-icon-512x512.png.", "success", 3500);
                }
            }));
        }

        // Adaptive SVG favicon
        const c512 = nextMap.get(512)?.canvas;
        if (c512) {
            svgText = buildSvgString(c512);
            svgBlob = new Blob([svgText], { type: "image/svg+xml" });
            fragment.appendChild(buildSizeCard({
                isSvg: true,
                sizeLabel: "SVG",
                bytesLabel: formatBytes(svgBlob.size),
                roleLabel: state.adaptiveSvg ? "Adaptive dark/light" : "Vector wrapper",
                badgeText: state.adaptiveSvg ? "Adaptive" : (state.mode === "text" ? "Vector" : ""),
                badgeClass: "fg-row-badge--info",
                badgeTitle: state.adaptiveSvg ? "Includes prefers-color-scheme: dark rule." : "Modern scalable favicon.svg",
                dlLabel: "SVG",
                onDownload: () => {
                    downloadBlob(svgBlob, "favicon.svg");
                    setStatus("Downloaded favicon.svg.", "success", 3500);
                }
            }));
        }

        // Multi-size ICO (16, 32, 48)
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
        if (fgDownloadSvgBtn) fgDownloadSvgBtn.disabled = !svgBlob;
        if (fgCopyCodeBtn) fgCopyCodeBtn.disabled = outputMap.size === 0;

        if (fgPackMeta) {
            let totalBytes = (icoBlob?.size || 0) + (svgBlob?.size || 0) + (maskableEntry?.blob?.size || 0);
            outputMap.forEach((entry) => { totalBytes += entry.blob.size; });
            totalBytes += new TextEncoder().encode(getManifestSnippet() + "\n").byteLength;
            const fileCount = outputMap.size + (maskableEntry ? 1 : 0) + (svgBlob ? 1 : 0) + (icoBlob ? 1 : 0) + 1;
            fgPackMeta.textContent = `${fileCount} files · ${formatBytes(totalBytes)} total`;
        }

        updateSourceBanner();
        updatePreviews();
        renderSnippet();

        if (!quiet) {
            setStatus(`Ready — ${outputMap.size + (maskableEntry ? 1 : 0)} PNGs, SVG & multi-size ICO.`, "success", 4000);
        }
    }

    function syncControlButtons() {
        fgFitGroup?.querySelectorAll("button[data-fit]").forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.fit === state.fit);
        });
        fgShapeGroup?.querySelectorAll("button[data-shape]").forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.shape === state.shape);
        });
        fgFontGroup?.querySelectorAll("button[data-font]").forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.font === state.font);
        });
        fgBgGroup?.querySelectorAll("button[data-bg]").forEach((btn) => {
            if (btn.dataset.bg === "preset") {
                btn.classList.toggle("is-active", state.bgMode === "preset" && (btn.dataset.color || "").toUpperCase() === (state.customColor || "").toUpperCase());
            } else {
                btn.classList.toggle("is-active", btn.dataset.bg === state.bgMode);
            }
        });
        if (fgPadding) fgPadding.value = String(state.padding);
        if (fgPaddingVal) fgPaddingVal.textContent = `${state.padding}%`;
        if (fgTextScale) fgTextScale.value = String(state.textScale);
        if (fgTextScaleVal) fgTextScaleVal.textContent = `${state.textScale}%`;
        if (fgBgCustomBtn) {
            fgBgCustomBtn.style.setProperty("--fg-custom-color", state.customColor);
            fgBgCustomBtn.style.setProperty("color", hexLuminance(state.customColor) > 0.62 ? "#111111" : "#FFFFFF", "important");
        }
        if (fgTextColorBtn) fgTextColorBtn.style.setProperty("--fg-txt-color", state.textColor);
        if (fgAdaptiveSvg) fgAdaptiveSvg.checked = state.adaptiveSvg;
        renderDominantSwatches();
    }

    function enterTextMode() {
        state.mode = "text";
        if (state.bgMode === "transparent") {
            state.bgMode = "custom";
            state.customColor = "#2563EB";
            state.shape = "rounded";
            state.textColor = "#FFFFFF";
        }
        if (fgTextInput) fgTextInput.value = state.text;
        syncControlButtons();
        setActiveView(true);
        void generateFavicons(false);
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
                state.mode = "image";
                state.sourceImage = img;
                state.sourceMime = file.type;
                state.sourceUrl = dataUrl;
                state.sourceName = cleanBaseName(file.name);
                state.sourceWidth = img.naturalWidth || 512;
                state.sourceHeight = img.naturalHeight || 512;
                state.trimmedBounds = detectTrimBounds(img);
                state.dominantColors = extractDominantColors(img);
                state.autoTrim = false;
                if (state.bgMode === "dominant") state.bgMode = "transparent";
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

    function clearAll() {
        state.mode = "empty";
        state.sourceImage = null;
        state.sourceUrl = "";
        state.sourceName = "";
        state.sourceWidth = 0;
        state.sourceHeight = 0;
        state.trimmedBounds = null;
        state.dominantColors = [];
        state.autoTrim = false;
        renderToken++;
        fgFile.value = "";
        setActiveView(false);
    }

    // Drag & drop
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
    fgDrop.addEventListener("click", (event) => {
        if (event.target.closest("#fgStartTextBtn")) return;
        fgFile.click();
    });
    fgDrop.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            if (event.target.closest("#fgStartTextBtn")) return;
            event.preventDefault();
            fgFile.click();
        }
    });

    fgStartTextBtn?.addEventListener("click", (event) => {
        event.stopPropagation();
        enterTextMode();
    });
    fgModeTextBtn?.addEventListener("click", () => {
        if (state.mode === "text" && state.sourceImage) {
            state.mode = "image";
            syncControlButtons();
            void generateFavicons(true);
        } else {
            enterTextMode();
        }
    });

    fgFile.addEventListener("change", () => {
        const f = fgFile.files?.[0] || null;
        if (f) loadImage(f);
        fgFile.value = "";
    });

    fgChangeBtn?.addEventListener("click", () => fgFile.click());
    fgClearBtn?.addEventListener("click", clearAll);
    fgGenerateBtn?.addEventListener("click", () => void generateFavicons(false));

    // Text mode controls
    let textTimer = null;
    const scheduleGen = () => {
        if (textTimer) cancelAnimationFrame(textTimer);
        textTimer = requestAnimationFrame(() => {
            textTimer = null;
            void generateFavicons(true);
        });
    };

    fgTextInput?.addEventListener("input", () => {
        state.text = fgTextInput.value.slice(0, 4);
        saveSettings();
        scheduleGen();
    });
    fgFontGroup?.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-font]");
        if (!btn) return;
        state.font = btn.dataset.font || "sans";
        saveSettings();
        syncControlButtons();
        scheduleGen();
    });
    // Modern Custom Color Picker Popover
    const fgPicker = document.getElementById("fgPicker");
    const fgPickerSv = document.getElementById("fgPickerSv");
    const fgPickerSvThumb = document.getElementById("fgPickerSvThumb");
    const fgPickerHue = document.getElementById("fgPickerHue");
    const fgPickerHueThumb = document.getElementById("fgPickerHueThumb");
    const fgPickerPreview = document.getElementById("fgPickerPreview");
    const fgPickerHex = document.getElementById("fgPickerHex");
    const fgPickerEye = document.getElementById("fgPickerEye");
    const fgPickerRecentWrap = document.getElementById("fgPickerRecentWrap");
    const fgPickerRecent = document.getElementById("fgPickerRecent");
    const FG_COLORS_KEY = "pwt_fg_color_history_v1";

    function readColorHistory() {
        try {
            const raw = JSON.parse(localStorage.getItem(FG_COLORS_KEY) || "{}");
            return raw && typeof raw === "object" ? raw : {};
        } catch {
            return {};
        }
    }

    function recordUsedColor(hex) {
        const clean = String(hex || "").trim().toUpperCase();
        if (!/^#[0-9A-F]{6}$/.test(clean)) return;
        try {
            const hist = readColorHistory();
            const cur = hist[clean] && typeof hist[clean] === "object" ? hist[clean] : { count: 0, ts: 0 };
            hist[clean] = { count: (Number(cur.count) || 0) + 1, ts: Date.now() };
            // Keep top 24 colors bounded
            const keys = Object.keys(hist);
            if (keys.length > 24) {
                keys.sort((a, b) => (hist[b].count - hist[a].count) || (hist[b].ts - hist[a].ts));
                const trimmed = {};
                keys.slice(0, 24).forEach((k) => { trimmed[k] = hist[k]; });
                localStorage.setItem(FG_COLORS_KEY, JSON.stringify(trimmed));
            } else {
                localStorage.setItem(FG_COLORS_KEY, JSON.stringify(hist));
            }
        } catch {}
        renderRecentPickerColors();
    }

    function renderRecentPickerColors() {
        if (!fgPickerRecent || !fgPickerRecentWrap) return;
        const hist = readColorHistory();
        const items = Object.entries(hist)
            .filter(([hex, meta]) => /^#[0-9A-F]{6}$/.test(hex) && meta && Number(meta.count) > 0)
            .sort((a, b) => (b[1].count - a[1].count) || (b[1].ts - a[1].ts))
            .slice(0, 8);
        fgPickerRecent.innerHTML = "";
        if (!items.length) {
            fgPickerRecentWrap.classList.add("hidden");
            return;
        }
        fgPickerRecentWrap.classList.remove("hidden");
        items.forEach(([hex, meta]) => {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "fg-picker-dot";
            dot.dataset.pick = hex;
            dot.style.setProperty("--dot-c", hex);
            dot.title = `${hex} (used ${meta.count}×)`;
            dot.setAttribute("aria-label", `Use ${hex}`);
            dot.addEventListener("click", () => {
                const hsv = hexToHsv(hex);
                pickerState.h = hsv.h;
                pickerState.s = hsv.s;
                pickerState.v = hsv.v;
                paintPicker(false);
                pickerState.onChange?.(hex);
                recordUsedColor(hex);
            });
            fgPickerRecent.appendChild(dot);
        });
    }

    if (fgPickerEye && typeof window.EyeDropper !== "function") {
        fgPickerEye.classList.add("hidden");
    }

    let pickerState = { h: 221, s: 0.84, v: 0.92, anchor: null, onChange: null };

    function hexToHsv(hex) {
        const m = String(hex || "").match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
        const r = m ? parseInt(m[1], 16) / 255 : 0.145;
        const g = m ? parseInt(m[2], 16) / 255 : 0.388;
        const b = m ? parseInt(m[3], 16) / 255 : 0.922;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const d = max - min;
        let h = 0;
        if (d !== 0) {
            if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
            else if (max === g) h = ((b - r) / d + 2) * 60;
            else h = ((r - g) / d + 4) * 60;
        }
        return { h, s: max === 0 ? 0 : d / max, v: max };
    }

    function hsvToHex(h, s, v) {
        const c = v * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = v - c;
        let r = 0, g = 0, b = 0;
        if (h < 60) [r, g, b] = [c, x, 0];
        else if (h < 120) [r, g, b] = [x, c, 0];
        else if (h < 180) [r, g, b] = [0, c, x];
        else if (h < 240) [r, g, b] = [0, x, c];
        else if (h < 300) [r, g, b] = [x, 0, c];
        else [r, g, b] = [c, 0, x];
        return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
    }

    function paintPicker(skipHexInput = false) {
        if (!fgPicker) return;
        const pureHue = hsvToHex(pickerState.h, 1, 1);
        const hex = hsvToHex(pickerState.h, pickerState.s, pickerState.v);
        if (fgPickerSv) fgPickerSv.style.background = pureHue;
        if (fgPickerSvThumb) {
            fgPickerSvThumb.style.left = `${pickerState.s * 100}%`;
            fgPickerSvThumb.style.top = `${(1 - pickerState.v) * 100}%`;
            fgPickerSvThumb.style.background = hex;
        }
        if (fgPickerHueThumb) {
            fgPickerHueThumb.style.left = `${(pickerState.h / 360) * 100}%`;
            fgPickerHueThumb.style.background = pureHue;
        }
        if (fgPickerPreview) fgPickerPreview.style.background = hex;
        if (fgPickerHex && !skipHexInput) fgPickerHex.value = hex.slice(1);
    }

    function positionPicker(anchor) {
        if (!fgPicker || !anchor) return;
        const rect = anchor.getBoundingClientRect();
        const pw = fgPicker.offsetWidth || 228;
        const ph = fgPicker.offsetHeight || 260;
        let left = rect.left + rect.width / 2 - pw / 2;
        left = Math.max(12, Math.min(window.innerWidth - pw - 12, left));
        let top = rect.bottom + 8;
        if (top + ph > window.innerHeight - 12) {
            top = Math.max(12, rect.top - ph - 8);
        }
        fgPicker.style.left = `${Math.round(left)}px`;
        fgPicker.style.top = `${Math.round(top)}px`;
    }

    function openPicker(anchor, initialHex, onChange) {
        if (!fgPicker) return;
        if (!fgPicker.classList.contains("hidden") && pickerState.anchor === anchor) {
            closePicker();
            return;
        }
        const hsv = hexToHsv(initialHex || "#2563EB");
        pickerState = { ...hsv, anchor, onChange };
        fgPicker.classList.remove("hidden");
        renderRecentPickerColors();
        paintPicker(false);
        positionPicker(anchor);
    }

    function closePicker() {
        if (fgPicker && !fgPicker.classList.contains("hidden") && pickerState.onChange) {
            recordUsedColor(hsvToHex(pickerState.h, pickerState.s, pickerState.v));
        }
        fgPicker?.classList.add("hidden");
        pickerState.anchor = null;
        pickerState.onChange = null;
    }

    function bindDrag(el, onMove) {
        if (!el) return;
        let active = false;
        const update = (e) => {
            const rect = el.getBoundingClientRect();
            const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
            const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
            onMove(x, y);
        };
        el.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            active = true;
            el.setPointerCapture?.(e.pointerId);
            update(e);
        });
        el.addEventListener("pointermove", (e) => {
            if (!active) return;
            update(e);
        });
        const stop = (e) => {
            if (!active) return;
            active = false;
            el.releasePointerCapture?.(e.pointerId);
        };
        el.addEventListener("pointerup", stop);
        el.addEventListener("pointercancel", stop);
    }

    bindDrag(fgPickerSv, (x, y) => {
        pickerState.s = x;
        pickerState.v = 1 - y;
        paintPicker(false);
        pickerState.onChange?.(hsvToHex(pickerState.h, pickerState.s, pickerState.v));
    });

    bindDrag(fgPickerHue, (x) => {
        pickerState.h = Math.min(359.9, x * 360);
        paintPicker(false);
        pickerState.onChange?.(hsvToHex(pickerState.h, pickerState.s, pickerState.v));
    });

    fgPickerHex?.addEventListener("input", () => {
        const clean = fgPickerHex.value.replace(/[^0-9a-f]/gi, "").slice(0, 6);
        if (fgPickerHex.value !== clean) fgPickerHex.value = clean;
        if (clean.length === 6) {
            const hex = `#${clean.toUpperCase()}`;
            const hsv = hexToHsv(hex);
            pickerState.h = hsv.h;
            pickerState.s = hsv.s;
            pickerState.v = hsv.v;
            paintPicker(true);
            pickerState.onChange?.(hex);
            recordUsedColor(hex);
        }
    });

    fgPickerEye?.addEventListener("click", async () => {
        if (typeof window.EyeDropper !== "function") return;
        try {
            const res = await new window.EyeDropper().open();
            if (res?.sRGBHex) {
                const hex = res.sRGBHex.toUpperCase();
                const hsv = hexToHsv(hex);
                pickerState.h = hsv.h;
                pickerState.s = hsv.s;
                pickerState.v = hsv.v;
                paintPicker(false);
                pickerState.onChange?.(hex);
                recordUsedColor(hex);
            }
        } catch {}
    });

    fgPicker?.querySelectorAll(".fg-picker-dot").forEach((dot) => {
        dot.addEventListener("click", () => {
            const hex = (dot.dataset.pick || "#2563EB").toUpperCase();
            const hsv = hexToHsv(hex);
            pickerState.h = hsv.h;
            pickerState.s = hsv.s;
            pickerState.v = hsv.v;
            paintPicker(false);
            pickerState.onChange?.(hex);
            recordUsedColor(hex);
        });
    });

    document.addEventListener("pointerdown", (e) => {
        if (!fgPicker || fgPicker.classList.contains("hidden")) return;
        if (fgPicker.contains(e.target)) return;
        if (pickerState.anchor && pickerState.anchor.contains(e.target)) return;
        closePicker();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closePicker();
    });
    window.addEventListener("resize", () => {
        if (!fgPicker?.classList.contains("hidden") && pickerState.anchor) positionPicker(pickerState.anchor);
    });

    fgTextColorBtn?.addEventListener("click", () => {
        openPicker(fgTextColorBtn, state.textColor, (hex) => {
            state.textColor = hex;
            if (fgTextColor) fgTextColor.value = hex;
            saveSettings();
            syncControlButtons();
            scheduleGen();
        });
    });
    fgTextColor?.addEventListener("input", () => {
        state.textColor = fgTextColor.value || "#FFFFFF";
        saveSettings();
        syncControlButtons();
        scheduleGen();
    });
    fgTextScale?.addEventListener("input", () => {
        state.textScale = Number(fgTextScale.value) || 72;
        if (fgTextScaleVal) fgTextScaleVal.textContent = `${state.textScale}%`;
        saveSettings();
        scheduleGen();
    });

    // Common icon controls
    fgFitGroup?.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-fit]");
        if (!btn) return;
        state.fit = btn.dataset.fit === "cover" ? "cover" : "contain";
        saveSettings();
        syncControlButtons();
        scheduleGen();
    });
    fgShapeGroup?.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-shape]");
        if (!btn) return;
        const val = btn.dataset.shape;
        state.shape = val === "rounded" || val === "circle" ? val : "square";
        saveSettings();
        syncControlButtons();
        scheduleGen();
    });
    fgPadding?.addEventListener("input", () => {
        state.padding = Number(fgPadding.value) || 0;
        if (fgPaddingVal) fgPaddingVal.textContent = `${state.padding}%`;
        saveSettings();
        scheduleGen();
    });
    fgBgGroup?.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-bg]");
        if (!btn) return;
        const mode = btn.dataset.bg;
        if (mode === "preset") {
            const hex = (btn.dataset.color || "#2563EB").toUpperCase();
            state.bgMode = "preset";
            state.customColor = hex;
            recordUsedColor(hex);
            if (state.mode === "text") {
                state.textColor = hexLuminance(hex) > 0.6 ? "#111111" : "#FFFFFF";
            }
            saveSettings();
            syncControlButtons();
            scheduleGen();
            return;
        }
        if (mode === "custom") {
            state.bgMode = "custom";
            saveSettings();
            syncControlButtons();
            openPicker(fgBgCustomBtn || btn, state.customColor, (hex) => {
                state.customColor = hex;
                state.bgMode = "custom";
                if (fgBgColor) fgBgColor.value = hex;
                saveSettings();
                syncControlButtons();
                scheduleGen();
            });
            scheduleGen();
            return;
        }
        state.bgMode = mode === "white" || mode === "black" ? mode : "transparent";
        if (state.bgMode === "white") state.customColor = "#FFFFFF";
        else if (state.bgMode === "black") state.customColor = "#000000";
        if (state.mode === "text" && state.bgMode === "white" && state.textColor.toUpperCase() === "#FFFFFF") {
            state.textColor = "#111111";
        } else if (state.mode === "text" && state.bgMode === "black" && state.textColor.toUpperCase() === "#111111") {
            state.textColor = "#FFFFFF";
        }
        saveSettings();
        syncControlButtons();
        scheduleGen();
    });
    fgBgColor?.addEventListener("input", () => {
        state.customColor = (fgBgColor.value || "#2563EB").toUpperCase();
        state.bgMode = "custom";
        saveSettings();
        syncControlButtons();
        scheduleGen();
    });
    fgAdaptiveSvg?.addEventListener("change", () => {
        state.adaptiveSvg = Boolean(fgAdaptiveSvg.checked);
        saveSettings();
        scheduleGen();
    });

    // Live preview / snippet options
    fgSiteNameInput?.addEventListener("input", () => {
        state.siteName = fgSiteNameInput.value;
        saveSettings();
        updatePreviews();
        renderSnippet();
    });
    fgPhoneDarkBtn?.addEventListener("click", () => {
        state.phoneTheme = "dark";
        fgPhoneFrame?.classList.remove("is-light");
        fgPhoneDarkBtn.classList.add("is-active");
        fgPhoneLightBtn?.classList.remove("is-active");
        saveSettings();
    });
    fgPhoneLightBtn?.addEventListener("click", () => {
        state.phoneTheme = "light";
        fgPhoneFrame?.classList.add("is-light");
        fgPhoneLightBtn.classList.add("is-active");
        fgPhoneDarkBtn?.classList.remove("is-active");
        saveSettings();
    });
    document.querySelectorAll("button[data-phone-shape]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const shape = btn.dataset.phoneShape || "circle";
            state.phoneShape = shape;
            fgPhoneFrame?.setAttribute("data-icon-shape", shape);
            document.querySelectorAll("button[data-phone-shape]").forEach((b) => {
                b.classList.toggle("is-active", b === btn);
            });
            saveSettings();
        });
    });
    fgPathInput?.addEventListener("input", () => {
        state.basePath = fgPathInput.value;
        saveSettings();
        renderSnippet();
    });
    fgCacheBustBtn?.addEventListener("click", () => {
        state.cacheBust = !state.cacheBust;
        saveSettings();
        renderSnippet();
    });
    fgThemeColor?.addEventListener("click", (e) => {
        e.preventDefault();
        openPicker(fgThemeColor, getEffectiveManifestColors().themeColor, (hex) => {
            state.manifestThemeManual = true;
            state.manifestThemeColor = hex;
            fgThemeColor.value = hex;
            saveSettings();
            renderSnippet();
        });
    });
    fgManifestBg?.addEventListener("click", (e) => {
        e.preventDefault();
        openPicker(fgManifestBg, getEffectiveManifestColors().bgColor, (hex) => {
            state.manifestBgManual = true;
            state.manifestBgColor = hex;
            fgManifestBg.value = hex;
            saveSettings();
            scheduleGen();
        });
    });
    fgDisplaySelect?.addEventListener("change", () => {
        state.display = fgDisplaySelect.value || "standalone";
        saveSettings();
        renderSnippet();
    });

    [
        [fgTabHtml, "html"],
        [fgTabNext, "next"],
        [fgTabAstro, "astro"],
        [fgTabManifest, "manifest"]
    ].forEach(([el, key]) => {
        el?.addEventListener("click", () => {
            state.snippetTab = key;
            saveSettings();
            renderSnippet();
        });
    });

    // Downloads & copy
    fgDownloadIcoBtn?.addEventListener("click", () => {
        if (!icoBlob) return;
        downloadBlob(icoBlob, "favicon.ico");
        setStatus(`Downloaded favicon.ico (${formatBytes(icoBlob.size)}).`, "success", 3800);
    });
    fgDownloadSvgBtn?.addEventListener("click", () => {
        if (!svgBlob) return;
        downloadBlob(svgBlob, "favicon.svg");
        setStatus(`Downloaded favicon.svg (${formatBytes(svgBlob.size)}).`, "success", 3800);
    });
    fgDownloadZipBtn?.addEventListener("click", async () => {
        if (!outputMap.size) return;
        fgDownloadZipBtn.disabled = true;
        setStatus("Building ZIP pack...");
        try {
            const entries = [];
            if (icoBlob) entries.push({ name: "favicon.ico", data: new Uint8Array(await icoBlob.arrayBuffer()) });
            if (svgBlob) entries.push({ name: "favicon.svg", data: new Uint8Array(await svgBlob.arrayBuffer()) });
            for (const spec of SIZES) {
                const entry = outputMap.get(spec.size);
                if (!entry) continue;
                entries.push({ name: spec.fileName, data: new Uint8Array(await entry.blob.arrayBuffer()) });
            }
            if (maskableEntry) {
                entries.push({ name: maskableEntry.fileName, data: new Uint8Array(await maskableEntry.blob.arrayBuffer()) });
            }
            entries.push({ name: "site.webmanifest", data: new TextEncoder().encode(getManifestSnippet() + "\n") });
            const zip = buildZipBlob(entries);
            const prefix = (state.mode === "text" ? (state.text || "favicon") : (state.sourceName || "favicon"))
                .replace(/[^a-z0-9-_]+/gi, "-").toLowerCase() || "favicon";
            downloadBlob(zip, `${prefix}-favicons.zip`);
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
            fgCopyCodeBtn.innerHTML = `${ICON_COPY}<span>Copy</span>`;
        }, 1800);
    });

    function updatePhoneClock() {
        const statusEl = document.getElementById("fgPhoneStatusTime");
        const heroEl = document.getElementById("fgPhoneHeroClock");
        const dateEl = document.getElementById("fgPhoneDate");
        if (!statusEl && !heroEl && !dateEl) return;

        const now = new Date();
        let timeText = "";
        try {
            const parts = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).formatToParts(now);
            const hr = parts.find((p) => p.type === "hour")?.value;
            const mn = parts.find((p) => p.type === "minute")?.value;
            timeText = hr && mn ? `${hr}:${mn}` : "";
        } catch {
            timeText = "";
        }
        if (!timeText) {
            const h = now.getHours() % 12 || 12;
            const m = String(now.getMinutes()).padStart(2, "0");
            timeText = `${h}:${m}`;
        }

        let dateText = "";
        try {
            dateText = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(now);
        } catch {
            dateText = now.toDateString().slice(0, 10);
        }

        if (statusEl) statusEl.textContent = timeText;
        if (heroEl) {
            const [hh, mm] = timeText.split(":");
            if (hh && mm) {
                heroEl.innerHTML = `<span class="fg-ck-h">${escapeHtml(hh)}</span><span class="fg-ck-sep">:</span><span class="fg-ck-m">${escapeHtml(mm)}</span>`;
            } else {
                heroEl.textContent = timeText;
            }
        }
        if (dateEl) dateEl.textContent = dateText;
    }

    const FG_WEATHER_KEY = "pwt_fg_weather_v1";

    function wmoWeatherLabel(code) {
        if (code === 0) return "Clear";
        if (code === 1 || code === 2) return "Partly cloudy";
        if (code === 3) return "Cloudy";
        if (code === 45 || code === 48) return "Foggy";
        if (code >= 51 && code <= 57) return "Drizzle";
        if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "Rain";
        if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "Snow";
        if (code >= 95) return "Storm";
        return "Local weather";
    }

    function showWeatherText(text) {
        const wEl = document.getElementById("fgPhoneWeather");
        const bEl = document.getElementById("fgPhoneWeatherBtn");
        if (!wEl || !bEl) return;
        if (text) {
            wEl.textContent = text;
            wEl.classList.remove("hidden");
            bEl.classList.add("hidden");
        } else {
            wEl.classList.add("hidden");
        }
    }

    async function fetchWeatherForCoords(lat, lon) {
        try {
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat.toFixed(3))}&longitude=${encodeURIComponent(lon.toFixed(3))}&current=temperature_2m,weather_code`;
            const res = await fetch(url);
            if (!res.ok) return false;
            const data = await res.json();
            const temp = data?.current?.temperature_2m;
            const code = data?.current?.weather_code;
            if (!Number.isFinite(temp)) return false;
            const text = `${Math.round(temp)}°C · ${wmoWeatherLabel(code)}`;
            try {
                localStorage.setItem(FG_WEATHER_KEY, JSON.stringify({ text, ts: Date.now() }));
            } catch {}
            showWeatherText(text);
            return true;
        } catch {
            return false;
        }
    }

    function requestWeatherWithGeo(silentIfDenied) {
        const bEl = document.getElementById("fgPhoneWeatherBtn");
        if (!navigator.geolocation) {
            bEl?.classList.add("hidden");
            return;
        }
        if (bEl && !silentIfDenied) bEl.textContent = "Loading weather...";
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const ok = await fetchWeatherForCoords(pos.coords.latitude, pos.coords.longitude);
                if (!ok && bEl) {
                    bEl.textContent = "Weather unavailable";
                    if (silentIfDenied) bEl.classList.add("hidden");
                }
            },
            () => {
                bEl?.classList.add("hidden");
            },
            { maximumAge: 600000, timeout: 8000 }
        );
    }

    function initPhoneWeather() {
        const bEl = document.getElementById("fgPhoneWeatherBtn");
        if (!bEl) return;

        // 1. Use cached live weather if < 30 minutes old
        try {
            const cached = JSON.parse(localStorage.getItem(FG_WEATHER_KEY) || "null");
            if (cached?.text && Date.now() - Number(cached.ts || 0) < 30 * 60 * 1000) {
                showWeatherText(cached.text);
                return;
            }
        } catch {}

        // 2. Click handler so users can opt-in without an unprompted location dialog
        bEl.addEventListener("click", () => requestWeatherWithGeo(false));

        // 3. Only auto-fetch if geolocation is already granted (zero unexpected popup)
        if (navigator.geolocation && navigator.permissions?.query) {
            navigator.permissions.query({ name: "geolocation" }).then((perm) => {
                if (perm.state === "granted") {
                    requestWeatherWithGeo(true);
                } else if (perm.state === "prompt") {
                    bEl.classList.remove("hidden");
                } else {
                    bEl.classList.add("hidden");
                }
            }).catch(() => {
                bEl.classList.remove("hidden");
            });
        } else if (navigator.geolocation) {
            bEl.classList.remove("hidden");
        }
    }

    function placeChildAtIndex(container, el, index) {
        if (!container || !el) return;
        const kids = [...container.children].filter((c) => c !== el);
        const clamped = Math.max(0, Math.min(kids.length, index));
        if (clamped >= kids.length) container.appendChild(el);
        else container.insertBefore(el, kids[clamped]);
    }

    function swapElements(a, b) {
        if (!a || !b || a === b || a.parentNode !== b.parentNode) return;
        const parent = a.parentNode;
        const aNext = a.nextSibling;
        const bNext = b.nextSibling;
        if (aNext === b) {
            parent.insertBefore(b, a);
        } else if (bNext === a) {
            parent.insertBefore(a, b);
        } else {
            parent.insertBefore(a, bNext);
            parent.insertBefore(b, aNext);
        }
    }

    function initPhoneDragAndDrop() {
        const gridEl = document.querySelector(".fg-android-grid");
        const dockEl = document.querySelector(".fg-phone-dock");
        const gridOurs = document.getElementById("fgAppSlotOurs");
        const dockOurs = document.getElementById("fgDockSlotOurs");

        // Restore saved positions
        if (gridEl && gridOurs) placeChildAtIndex(gridEl, gridOurs, state.phoneGridIndex);
        if (dockEl && dockOurs) placeChildAtIndex(dockEl, dockOurs, state.phoneDockIndex);

        const bindZoneDrag = (container, el, onIndexSaved) => {
            if (!container || !el) return;
            let dragging = false;
            let ghost = null;
            let hovered = null;

            const clearHover = () => {
                if (hovered) {
                    hovered.classList.remove("fg-drop-target");
                    hovered = null;
                }
            };

            const findTarget = (cx, cy) => {
                const kids = [...container.children];
                for (const k of kids) {
                    if (k === el) continue;
                    const r = k.getBoundingClientRect();
                    if (cx >= r.left - 4 && cx <= r.right + 4 && cy >= r.top - 4 && cy <= r.bottom + 4) {
                        return k;
                    }
                }
                return null;
            };

            el.addEventListener("pointerdown", (e) => {
                e.preventDefault();
                dragging = true;
                el.setPointerCapture?.(e.pointerId);
                el.classList.add("fg-is-dragging-src");

                const rect = el.getBoundingClientRect();
                const srcCanvas = el.querySelector("canvas");
                ghost = document.createElement("div");
                ghost.className = "fg-drag-ghost";
                ghost.style.width = `${rect.width}px`;
                ghost.style.height = `${rect.height}px`;
                ghost.style.left = `${e.clientX}px`;
                ghost.style.top = `${e.clientY}px`;
                if (srcCanvas) {
                    const gCanvas = document.createElement("canvas");
                    gCanvas.width = srcCanvas.width;
                    gCanvas.height = srcCanvas.height;
                    gCanvas.style.width = `${srcCanvas.getBoundingClientRect().width}px`;
                    gCanvas.style.height = `${srcCanvas.getBoundingClientRect().height}px`;
                    gCanvas.style.display = "block";
                    gCanvas.style.margin = "0 auto";
                    gCanvas.style.borderRadius = getComputedStyle(srcCanvas.parentElement).borderRadius;
                    gCanvas.getContext("2d")?.drawImage(srcCanvas, 0, 0);
                    ghost.appendChild(gCanvas);
                }
                document.body.appendChild(ghost);
            });

            el.addEventListener("pointermove", (e) => {
                if (!dragging || !ghost) return;
                ghost.style.left = `${e.clientX}px`;
                ghost.style.top = `${e.clientY}px`;
                const next = findTarget(e.clientX, e.clientY);
                if (next !== hovered) {
                    clearHover();
                    if (next) {
                        hovered = next;
                        hovered.classList.add("fg-drop-target");
                    }
                }
            });

            const finish = (e) => {
                if (!dragging) return;
                dragging = false;
                el.releasePointerCapture?.(e.pointerId);
                el.classList.remove("fg-is-dragging-src");
                if (hovered) {
                    swapElements(el, hovered);
                    clearHover();
                    const idx = [...container.children].indexOf(el);
                    if (idx >= 0) {
                        onIndexSaved(idx);
                        saveSettings();
                    }
                }
                if (ghost) {
                    ghost.remove();
                    ghost = null;
                }
            };

            el.addEventListener("pointerup", finish);
            el.addEventListener("pointercancel", finish);
        };

        bindZoneDrag(gridEl, gridOurs, (idx) => { state.phoneGridIndex = idx; });
        bindZoneDrag(dockEl, dockOurs, (idx) => { state.phoneDockIndex = idx; });
    }

    function initPhoneStatusSensors() {
        const pctEl = document.getElementById("fgPhoneBattPct");
        const fillEl = document.getElementById("fgPhoneBattFill");
        const netEl = document.getElementById("fgPhoneNetBadge");

        const paintBatt = (level) => {
            const pct = Math.max(1, Math.min(100, Math.round(level * 100)));
            if (pctEl) pctEl.textContent = `${pct}%`;
            if (fillEl) fillEl.setAttribute("width", ((16.6 * pct) / 100).toFixed(1));
        };

        if (typeof navigator.getBattery === "function") {
            navigator.getBattery().then((batt) => {
                paintBatt(batt.level);
                batt.addEventListener("levelchange", () => paintBatt(batt.level));
            }).catch(() => {});
        }

        const updateNet = () => {
            if (!netEl) return;
            const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
            if (!conn) { netEl.textContent = "5G"; return; }
            const t = String(conn.effectiveType || "").toLowerCase();
            if (t === "4g") netEl.textContent = "VoLTE";
            else if (t === "3g") netEl.textContent = "4G";
            else if (t === "2g" || t === "slow-2g") netEl.textContent = "E";
            else netEl.textContent = "5G";
        };
        updateNet();
        try {
            const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
            conn?.addEventListener?.("change", updateNet);
        } catch {}
    }

    function applyBrowserTheme() {
        const frame = document.getElementById("fgBrowserFrame");
        const darkTab = document.getElementById("fgTabDarkBtn");
        const lightTab = document.getElementById("fgTabLightBtn");
        if (!frame) return;
        const isLight = state.browserTheme === "light";
        frame.classList.toggle("is-light", isLight);
        frame.classList.toggle("is-dark", !isLight);
        darkTab?.classList.toggle("is-selected", !isLight);
        lightTab?.classList.toggle("is-selected", isLight);
    }

    function initBrowserTabSwitcher() {
        const darkTab = document.getElementById("fgTabDarkBtn");
        const lightTab = document.getElementById("fgTabLightBtn");
        const setMode = (mode) => {
            state.browserTheme = mode === "light" ? "light" : "dark";
            applyBrowserTheme();
            saveSettings();
        };
        const bind = (el, mode) => {
            if (!el) return;
            el.addEventListener("click", () => setMode(mode));
            el.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setMode(mode);
                }
            });
        };
        bind(darkTab, "dark");
        bind(lightTab, "light");
        applyBrowserTheme();
    }

    function startPhoneClock() {
        updatePhoneClock();
        initPhoneWeather();
        initPhoneDragAndDrop();
        initPhoneStatusSensors();
        initBrowserTabSwitcher();
        const msToNextMinute = (60 - new Date().getSeconds()) * 1000 + 50;
        setTimeout(() => {
            updatePhoneClock();
            setInterval(updatePhoneClock, 15000);
        }, msToNextMinute);
    }

    document.addEventListener("keydown", (event) => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
        const tag = event.target?.tagName?.toLowerCase() || "";
        if (tag === "input" || tag === "textarea" || tag === "select" || event.target?.isContentEditable) return;
        if (event.key.toLowerCase() === "t") {
            event.preventDefault();
            if (state.mode === "empty") {
                enterTextMode();
            } else if (state.mode === "text" && state.sourceImage) {
                state.mode = "image";
                syncControlButtons();
                void generateFavicons(true);
            } else {
                enterTextMode();
            }
            fgTextInput?.focus();
        }
    });

    loadSettings();
    applyInputsFromState();
    syncControlButtons();
    renderSnippet();
    startPhoneClock();
})();
