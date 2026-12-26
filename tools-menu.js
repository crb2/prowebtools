const TOOL_LINKS = [
    {
        "label":  "Home",
        "file":  "index.html"
    },
    {
        "label":  "YouTube Tags Finder",
        "file":  "bulk.html"
    },
    {
        "label":  "YouTube Thumbnail Device Preview",
        "file":  "preview.html"
    },
    {
        "label":  "Video to Audio Converter",
        "file":  "convert.html"
    },
    {
        "label":  "What Is My IP Address",
        "file":  "ip.html"
    },
    {
        "label":  "Internet Speed Test",
        "file":  "speed.html"
    },
    {
        "label":  "Local Video Player",
        "file":  "video.html"
    },
    {
        "label":  "Remove Audio from Video",
        "file":  "remove-audio-video.html"
    },
    {
        "label":  "Audio Volume Booster",
        "file":  "audio-volume-booster.html"
    },
    {
        "label":  "Audio Bass Booster",
        "file":  "audio-bass-booster.html"
    },
    {
        "label":  "Video Trimmer",
        "file":  "video-trimmer.html"
    },
    {
        "label":  "Video Merger",
        "file":  "video-merger.html"
    },
    {
        "label":  "Media Speed Changer",
        "file":  "media-speed-changer.html"
    },
    {
        "label":  "Image to ICO Converter",
        "file":  "image-to-ico.html"
    },
    {
        "label":  "Compress PDF",
        "file":  "compress-pdf.html"
    },
    {
        "label":  "Compress PNG",
        "file":  "compress-png.html"
    },
    {
        "label":  "Compress JPG",
        "file":  "compress-jpg.html"
    },
    {
        "label":  "Merge PDF",
        "file":  "merge-pdf.html"
    },
    {
        "label":  "Image Resizer",
        "file":  "image-resizer.html"
    },
    {
        "label":  "Find and Replace Text",
        "file":  "find-replace-text.html"
    },
    {
        "label":  "Case Converter",
        "file":  "case-converter.html"
    },
    {
        "label":  "Compress Image to 2MB",
        "file":  "compress-image-2mb.html"
    },
    {
        "label":  "AVIF to PNG Converter",
        "file":  "avif-to-png.html"
    },
    {
        "label":  "Round Corners Image",
        "file":  "round-corners-image.html"
    },
    {
        "label":  "AI Background Remover",
        "file":  "ai-background-remover.html"
    },
    {
        "label":  "Favicon Generator",
        "file":  "favicon-generator.html"
    },
    {
        "label":  "Aspect Ratio Calculator",
        "file":  "aspect-ratio-calculator.html"
    },
    {
        "label":  "Birthdate Calculator",
        "file":  "birthdate-calculator.html"
    },
    {
        "label":  "JSON Formatter",
        "file":  "json-formatter-validator.html"
    },
    {
        "label":  "Password Generator",
        "file":  "password-generator.html"
    },
    {
        "label":  "Base64 Encoder Decoder",
        "file":  "base64-encoder-decoder.html"
    },
    {
        "label":  "Regex Tester",
        "file":  "regex-tester.html"
    },
    {
        "label":  "UUID Generator",
        "file":  "uuid-generator.html"
    }
];

const TOOL_DRAWER_GROUPS = [
    {
        key: "creator-tools",
        title: "Creator Tools",
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sparkles"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>',
        test: (label) => /(youtube)/i.test(label)
    },
    {
        key: "video-audio",
        title: "Video and Audio",
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-film"><rect width="20" height="20" x="2" y="2" rx="2.18" ry="2.18"/><line x1="7" x2="7" y1="2" y2="22"/><line x1="17" x2="17" y1="2" y2="22"/><line x1="2" x2="22" y1="12" y2="12"/><line x1="2" x2="7" y1="7" y2="7"/><line x1="2" x2="7" y1="17" y2="17"/><line x1="17" x2="22" y1="17" y2="17"/><line x1="17" x2="22" y1="7" y2="7"/></svg>',
        test: (label) => /(video|audio|player|trimmer|merger|speed changer)/i.test(label)
    },
    {
        key: "image-design",
        title: "Image and Design",
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-image"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
        test: (label) => /(image|thumbnail|favicon|avif|ico|background|corners|preview|compress (png|jpg)|png|jpg)/i.test(label)
    },
    {
        key: "pdf-docs",
        title: "PDF and Documents",
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-file-text"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>',
        test: (label) => /(pdf)/i.test(label)
    },
    {
        key: "text-dev",
        title: "Text and Developer",
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-code-2"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>',
        test: (label) => /(json|regex|base64|case|find and replace|tags finder)/i.test(label)
    },
    {
        key: "utility",
        title: "Utility and Calculators",
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-wrench"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
        test: (label) => /(calculator|ip|internet speed test|uuid|password)/i.test(label)
    }
];

const TOOL_FOOTER_GROUPS = TOOL_DRAWER_GROUPS;

const LANGUAGE_STORAGE_KEY = "pwt-language";
const TOOL_ROUTE_OVERRIDES = Object.freeze({
    "bulk.html": "youtube-tags-finder",
    "preview.html": "youtube-thumbnail-device-preview",
    "convert.html": "video-to-audio-converter",
    "video.html": "local-video-player",
    "remove-audio-video.html": "remove-audio-from-video",
    "avif-to-png.html": "avif-to-png-converter",
    "compress-image-2mb.html": "compress-image-to-2mb",
    "image-to-ico.html": "image-to-ico-converter",
    "speed.html": "internet-speed-test",
    "ip.html": "what-is-my-ip-address"
});
const LEGACY_ROUTE_ALIASES = Object.freeze({
    "bulk": "youtube-tags-finder",
    "preview": "youtube-thumbnail-device-preview",
    "convert": "video-to-audio-converter",
    "video": "local-video-player",
    "remove-audio-video": "remove-audio-from-video",
    "avif-to-png": "avif-to-png-converter",
    "compress-image-2mb": "compress-image-to-2mb",
    "image-to-ico": "image-to-ico-converter",
    "speed": "internet-speed-test",
    "ip": "what-is-my-ip-address",
    "bass-booster": "audio-bass-booster"
});
const TRANSLATION_CACHE_KEY = "pwt-translation-cache-v2";
const DEFAULT_LANGUAGE = "en";
const LANGUAGE_CODES = [
    "en", "af", "sq", "am", "ar", "hy", "az", "eu", "be", "bn", "bs", "bg", "ca", "ceb", "ny", "zh",
    "co", "hr", "cs", "da", "nl", "eo", "et", "tl", "fi", "fr", "fy", "gl", "ka", "de", "el", "gu",
    "ht", "ha", "haw", "he", "hi", "hmn", "hu", "is", "ig", "id", "ga", "it", "ja", "jv", "kn", "kk",
    "km", "ko", "ku", "ky", "lo", "la", "lv", "lt", "lb", "mk", "mg", "ms", "ml", "mt", "mi", "mr",
    "mn", "my", "ne", "no", "or", "ps", "fa", "pl", "pt", "pa", "ro", "ru", "sm", "gd", "sr", "st",
    "sn", "sd", "si", "sk", "sl", "so", "es", "su", "sw", "sv", "tg", "ta", "te", "th", "tr", "uk",
    "ur", "uz", "vi", "cy", "xh", "yi", "yo", "zu"
];
const EXCLUDED_TRANSLATION_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "KBD", "SAMP"]);
const TEXT_NODE_SOURCES = new Map();
const ATTR_SOURCES = new Map();
let translationObserver = null;
let translationApplyQueued = false;
let translationMutationQueued = false;
let isApplyingTranslation = false;
let activeTranslationTask = 0;
const BRAND_ENGLISH_TEXT = "ProwebTools";
const BRAND_TRANSLATION_SOURCE = "Pro Web Tools";
const BRAND_TRANSLATION_OVERRIDES = {
    hi: "प्रो वेब टूल्स",
    bn: "প্রো ওয়েব টুলস",
    ta: "ப்ரோ வெப் கருவிகள்",
    te: "ప్రో వెబ్ టూల్స్",
    mr: "प्रो वेब टूल्स",
    gu: "પ્રો વેબ ટૂલ્સ",
    pa: "ਪ੍ਰੋ ਵੈੱਬ ਟੂਲਜ਼",
    ur: "پرو ویب ٹولز",
    ar: "أدوات ويب برو",
    fa: "ابزارهای وب پرو",
    ru: "Про Веб Инструменты",
    zh: "专业网页工具",
    ja: "プロウェブツール",
    ko: "프로 웹 도구"
};

function loadTranslationCache() {
    try {
        const raw = localStorage.getItem(TRANSLATION_CACHE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
        return {};
    }
}

const translationCache = loadTranslationCache();

function saveTranslationCache() {
    try {
        const entries = Object.entries(translationCache);
        if (entries.length > 2400) {
            entries.slice(0, entries.length - 2000).forEach(([k]) => delete translationCache[k]);
        }
        localStorage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(translationCache));
    } catch (_) {
        // ignore
    }
}

function getLanguageName(code) {
    const normalized = (code || "").toLowerCase();
    try {
        const nativeDisplay = new Intl.DisplayNames([normalized], { type: "language" });
        const nativeName = nativeDisplay.of(normalized);
        if (nativeName) return nativeName;
    } catch (_) {
        // fallback
    }
    try {
        const englishDisplay = new Intl.DisplayNames([DEFAULT_LANGUAGE], { type: "language" });
        return englishDisplay.of(normalized) || normalized;
    } catch (_) {
        return normalized;
    }
}

function getEnglishLanguageName(code) {
    const normalized = (code || "").toLowerCase();
    try {
        const display = new Intl.DisplayNames([DEFAULT_LANGUAGE], { type: "language" });
        return display.of(normalized) || normalized;
    } catch (_) {
        return normalized;
    }
}

function getFlagFromRegion(region) {
    if (!region || !/^[A-Z]{2}$/.test(region)) return "";
    const base = 127397;
    return String.fromCodePoint(...region.split("").map((char) => base + char.charCodeAt(0)));
}

const fallbackRegions = {
    en: "US",
    af: "ZA",
    sq: "AL",
    ar: "SA",
    bn: "BD",
    ca: "ES",
    da: "DK",
    de: "DE",
    el: "GR",
    es: "ES",
    fa: "IR",
    fi: "FI",
    fr: "FR",
    he: "IL",
    hi: "IN",
    id: "ID",
    it: "IT",
    ja: "JP",
    ko: "KR",
    ms: "MY",
    nl: "NL",
    no: "NO",
    pl: "PL",
    pt: "PT",
    ru: "RU",
    sv: "SE",
    sw: "TZ",
    ta: "IN",
    te: "IN",
    th: "TH",
    tr: "TR",
    uk: "UA",
    ur: "PK",
    vi: "VN",
    zh: "CN"
};

function getLanguageRegion(code) {
    const normalized = (code || "").toLowerCase();

    try {
        const locale = new Intl.Locale(normalized).maximize();
        return locale.region || fallbackRegions[normalized] || "";
    } catch (_) {
        return fallbackRegions[normalized] || "";
    }
}

function getFlagEmojiForLanguage(code) {
    return getFlagFromRegion(getLanguageRegion(code));
}

function getFlagTwemojiUrl(region) {
    if (!region || !/^[A-Z]{2}$/.test(region)) return "";
    const cps = region.split("").map((char) => (127397 + char.charCodeAt(0)).toString(16));
    return `https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/svg/${cps.join("-")}.svg`;
}

function getEsperantoFlagDataUrl() {
    const svg = `
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>
  <rect width='64' height='64' rx='10' fill='#22C55E'/>
  <rect x='0' y='0' width='28' height='28' rx='4' fill='#ffffff'/>
  <polygon points='14,6 16.8,11.8 23.2,12.5 18.6,17 19.8,23.4 14,20.4 8.2,23.4 9.4,17 4.8,12.5 11.2,11.8' fill='#22C55E'/>
</svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getFlagAssetForLanguage(code) {
    const normalized = (code || "").toLowerCase();
    const region = getLanguageRegion(normalized);
    if (normalized === "eo") {
        return {
            url: getEsperantoFlagDataUrl(),
            emoji: "",
            region: "EO"
        };
    }
    return {
        url: getFlagTwemojiUrl(region),
        emoji: getFlagEmojiForLanguage(normalized),
        region: region || "GL"
    };
}

function bindFlagMedia(imgEl, emojiEl, code) {
    const asset = getFlagAssetForLanguage(code);
    const url = asset.url;
    const globeSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-globe"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>';
    if (emojiEl) emojiEl.innerHTML = globeSvg;
    if (!imgEl || !url) {
        if (imgEl) imgEl.style.display = "none";
        if (emojiEl) emojiEl.style.display = "inline-flex";
        return;
    }
    imgEl.src = url;
    imgEl.alt = `${asset.region || "global"} flag`;
    imgEl.loading = "lazy";
    imgEl.referrerPolicy = "no-referrer";
    imgEl.onerror = () => {
        imgEl.style.display = "none";
        if (emojiEl) emojiEl.style.display = "inline-flex";
    };
    imgEl.onload = () => {
        imgEl.style.display = "inline-block";
        if (emojiEl) emojiEl.style.display = "none";
    };
}

function getSupportedLanguages() {
    const seen = new Set();
    return LANGUAGE_CODES
        .filter((code) => {
            if (seen.has(code)) return false;
            seen.add(code);
            return true;
        })
        .map((code) => ({ code, label: getLanguageName(code) }))
        .sort((a, b) => {
            if (a.code === DEFAULT_LANGUAGE) return -1;
            if (b.code === DEFAULT_LANGUAGE) return 1;
            return a.label.localeCompare(b.label);
        });
}

function formatLanguageLabel(code) {
    const nativeName = getLanguageName(code);
    const englishName = getEnglishLanguageName(code).trim();
    if (code === DEFAULT_LANGUAGE || nativeName.toLowerCase() === englishName.toLowerCase()) {
        return nativeName;
    }
    return `${nativeName} (${englishName.toUpperCase().replace(/[^A-Z\s-]/g, "")})`;
}

function updateLanguageMenuUI(activeCode) {
    const triggerText = document.querySelector(".language-menu-current-label");
    const triggerEmoji = document.querySelector(".language-menu-current-emoji");
    const triggerImg = document.querySelector(".language-menu-current-flag-img");
    if (triggerText) {
        triggerText.textContent = formatLanguageLabel(activeCode);
    }
    if (triggerImg || triggerEmoji) {
        bindFlagMedia(triggerImg, triggerEmoji, activeCode);
    }
    document.querySelectorAll(".language-menu-option").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.lang === activeCode);
    });
}

function getSavedLanguage() {
    const lang = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (!lang) return DEFAULT_LANGUAGE;
    return LANGUAGE_CODES.includes(lang) ? lang : DEFAULT_LANGUAGE;
}

function setSavedLanguage(lang) {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
}

function ensureLanguageSelector() {
    if (document.querySelector(".language-wrap")) return;
    const headerTools = document.querySelector(".headline-bar .tools-group");
    if (!headerTools) return;
    const inlineToolsRow = headerTools.querySelector(".tvp-tools-row");
    const selectorHost = inlineToolsRow || headerTools;

    const currentLanguage = getSavedLanguage();
    const wrap = document.createElement("div");
    wrap.className = "language-wrap";

    const menu = document.createElement("details");
    menu.className = "language-menu";

    const summary = document.createElement("summary");
    summary.className = "language-menu-trigger";
    summary.setAttribute("aria-label", "Select language");
    const currentFlagWrap = document.createElement("span");
    currentFlagWrap.className = "language-menu-current-flag";
    const currentFlagImg = document.createElement("img");
    currentFlagImg.className = "language-menu-current-flag-img";
    currentFlagImg.setAttribute("aria-hidden", "true");
    currentFlagWrap.appendChild(currentFlagImg);
    const currentEmoji = document.createElement("span");
    currentEmoji.className = "language-menu-current-emoji";
    currentEmoji.setAttribute("aria-hidden", "true");
    currentFlagWrap.appendChild(currentEmoji);
    const current = document.createElement("span");
    current.className = "language-menu-current-label";
    current.textContent = `${formatLanguageLabel(currentLanguage)}`;
    summary.appendChild(currentFlagWrap);
    summary.appendChild(current);
    menu.appendChild(summary);

    const panel = document.createElement("div");
    panel.className = "language-menu-panel";
    const langs = getSupportedLanguages();
    langs.forEach((lang) => {
        const option = document.createElement("button");
        option.type = "button";
        option.className = "language-menu-option";
        option.dataset.lang = lang.code;
        const icon = document.createElement("span");
        icon.className = "language-option-flag";
        const img = document.createElement("img");
        img.className = "language-option-flag-img";
        icon.appendChild(img);
        const emoji = document.createElement("span");
        emoji.className = "language-option-flag-emoji";
        emoji.setAttribute("aria-hidden", "true");
        icon.appendChild(emoji);
        bindFlagMedia(img, emoji, lang.code);
        const text = document.createElement("span");
        text.className = "language-option-label";
        text.textContent = formatLanguageLabel(lang.code);
        option.appendChild(icon);
        option.appendChild(text);
        option.addEventListener("click", async () => {
            await applyLanguage(lang.code, true);
            updateLanguageMenuUI(lang.code);
            menu.open = false;
        });
        panel.appendChild(option);
    });
    menu.appendChild(panel);

    document.addEventListener("click", (event) => {
        if (!menu.open) return;
        if (menu.contains(event.target)) return;
        menu.open = false;
    });

    wrap.appendChild(menu);
    selectorHost.prepend(wrap);
    updateLanguageMenuUI(currentLanguage);
}

function shouldTranslateString(value) {
    if (!value) return false;
    const text = value.trim();
    if (!text) return false;
    if (/\([^)]*\bthumbnail\b[^)]*\)/i.test(text)) return true;
    if (!/[A-Za-z]/.test(text)) return false;
    if (/^[\d\s\W_]+$/.test(text)) return false;
    return true;
}

function shouldSkipNode(node) {
    const parent = node.parentElement;
    if (!parent) return true;
    if (EXCLUDED_TRANSLATION_TAGS.has(parent.tagName)) return true;
    if (parent.closest("[data-no-translate], .language-wrap")) return true;
    return false;
}

function registerTextNode(node) {
    if (!node || TEXT_NODE_SOURCES.has(node) || shouldSkipNode(node)) return;
    const source = node.nodeValue || "";
    if (!shouldTranslateString(source)) return;
    TEXT_NODE_SOURCES.set(node, source);
}

function registerElementAttributes(el) {
    if (!el || !el.getAttribute) return;
    if (el.closest("[data-no-translate], .language-wrap")) return;
    ["placeholder", "title", "aria-label", "alt"].forEach((attr) => {
        if (!el.hasAttribute(attr)) return;
        const source = el.getAttribute(attr) || "";
        if (!shouldTranslateString(source)) return;
        if (!ATTR_SOURCES.has(el)) ATTR_SOURCES.set(el, {});
        const attrs = ATTR_SOURCES.get(el);
        if (!attrs[attr]) {
            attrs[attr] = source;
        }
    });
}

function collectTranslatableNodes(root = document.body) {
    if (!root) return;

    if (root.nodeType === Node.TEXT_NODE) {
        registerTextNode(root);
        return;
    }

    if (root.nodeType === Node.ELEMENT_NODE) {
        registerElementAttributes(root);
    }

    const textWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
            if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
            if (shouldSkipNode(node)) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
        }
    });
    while (textWalker.nextNode()) {
        registerTextNode(textWalker.currentNode);
    }

    const elementWalker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, null);
    while (elementWalker.nextNode()) {
        registerElementAttributes(elementWalker.currentNode);
    }
}

function getCacheKey(lang, source) {
    return `${lang}::${source}`;
}

function getCachedTranslation(lang, source) {
    if (lang === DEFAULT_LANGUAGE) return source;
    return translationCache[getCacheKey(lang, source)] || "";
}

function setCachedTranslation(lang, source, translated) {
    if (!translated || !translated.trim()) return;
    translationCache[getCacheKey(lang, source)] = translated;
}

async function translateByLibreEndpoint(endpoint, text, targetLanguage) {
    const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            q: text,
            source: DEFAULT_LANGUAGE,
            target: targetLanguage,
            format: "text"
        })
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return (data.translatedText || "").trim();
}

async function translateByMyMemory(text, targetLanguage) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${DEFAULT_LANGUAGE}|${encodeURIComponent(targetLanguage)}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const translated = data?.responseData?.translatedText || "";
    return translated.trim();
}

async function translateByGoogleUnofficial(text, targetLanguage) {
    const params = new URLSearchParams({
        client: "gtx",
        sl: DEFAULT_LANGUAGE,
        tl: targetLanguage,
        dt: "t",
        q: text
    });
    const response = await fetch(`https://translate.googleapis.com/translate_a/single?${params.toString()}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const parts = Array.isArray(data?.[0]) ? data[0] : [];
    const translated = parts.map((entry) => entry?.[0] || "").join("");
    return translated.trim();
}

async function translateText(text, targetLanguage) {
    if (!text || targetLanguage === DEFAULT_LANGUAGE) return text;
    const cached = getCachedTranslation(targetLanguage, text);
    if (cached) return cached;

    try {
        const translated = await translateByGoogleUnofficial(text, targetLanguage);
        if (translated) {
            setCachedTranslation(targetLanguage, text, translated);
            return translated;
        }
    } catch (_) {
        // fallback
    }

    const endpoints = [
        "https://translate.terraprint.co/translate",
        "https://translate.argosopentech.com/translate",
        "https://libretranslate.de/translate"
    ];

    for (const endpoint of endpoints) {
        try {
            const translated = await translateByLibreEndpoint(endpoint, text, targetLanguage);
            if (translated) {
                setCachedTranslation(targetLanguage, text, translated);
                return translated;
            }
        } catch (_) {
            // fallback
        }
    }

    try {
        const translated = await translateByMyMemory(text, targetLanguage);
        if (translated) {
            setCachedTranslation(targetLanguage, text, translated);
            return translated;
        }
    } catch (_) {
        // ignore
    }

    return text;
}

function getBrandNodes() {
    return Array.from(document.querySelectorAll(".title-text, .site-brand-text"))
        .filter((node) => node && !node.closest(".language-wrap"));
}

async function getBrandTranslation(language) {
    const lang = (language || DEFAULT_LANGUAGE).toLowerCase();
    if (lang === DEFAULT_LANGUAGE) return BRAND_ENGLISH_TEXT;
    if (BRAND_TRANSLATION_OVERRIDES[lang]) return BRAND_TRANSLATION_OVERRIDES[lang];

    let translated = await translateText(BRAND_TRANSLATION_SOURCE, lang);
    if (!translated || translated.toLowerCase() === BRAND_TRANSLATION_SOURCE.toLowerCase()) {
        translated = await translateText("Professional Web Tools", lang);
    }
    if (!translated || translated.toLowerCase() === "professional web tools") {
        translated = await translateText(BRAND_ENGLISH_TEXT, lang);
    }
    return translated || BRAND_ENGLISH_TEXT;
}

async function applyBrandLanguage(language) {
    const translated = await getBrandTranslation(language);
    getBrandNodes().forEach((node) => {
        node.textContent = translated;
    });
}

function restoreDefaultLanguage() {
    TEXT_NODE_SOURCES.forEach((source, node) => {
        if (node.isConnected) node.nodeValue = source;
    });
    ATTR_SOURCES.forEach((attrs, el) => {
        if (!el.isConnected) return;
        Object.entries(attrs).forEach(([attr, value]) => {
            el.setAttribute(attr, value);
        });
    });
}

async function applyTranslatedLanguage(targetLanguage) {
    const sources = new Set();
    TEXT_NODE_SOURCES.forEach((source, node) => {
        if (!node.isConnected) return;
        if (!getCachedTranslation(targetLanguage, source)) sources.add(source);
    });
    ATTR_SOURCES.forEach((attrs, el) => {
        if (!el.isConnected) return;
        Object.values(attrs).forEach((source) => {
            if (!getCachedTranslation(targetLanguage, source)) sources.add(source);
        });
    });

    const sourceList = Array.from(sources).slice(0, 320);
    const overlay = ensureTranslationProgressUI();
    const taskId = ++activeTranslationTask;
    let done = 0;
    const total = sourceList.length;
    if (total > 0) {
        showTranslationProgress(overlay, done, total, targetLanguage);
    }

    const concurrency = 8;
    let cursor = 0;
    async function worker() {
        while (cursor < sourceList.length) {
            const idx = cursor++;
            const source = sourceList[idx];
            await translateText(source, targetLanguage);
            done += 1;
            if (activeTranslationTask === taskId) {
                showTranslationProgress(overlay, done, total, targetLanguage);
            }
        }
    }

    const workerCount = Math.max(1, Math.min(concurrency, sourceList.length));
    await Promise.all(Array.from({ length: workerCount }, () => worker()));

    TEXT_NODE_SOURCES.forEach((source, node) => {
        if (!node.isConnected) return;
        const translated = getCachedTranslation(targetLanguage, source) || source;
        node.nodeValue = translated;
    });
    ATTR_SOURCES.forEach((attrs, el) => {
        if (!el.isConnected) return;
        Object.entries(attrs).forEach(([attr, source]) => {
            const translated = getCachedTranslation(targetLanguage, source) || source;
            el.setAttribute(attr, translated);
        });
    });

    saveTranslationCache();
    if (activeTranslationTask === taskId) {
        hideTranslationProgress(overlay);
    }
}

function scheduleLanguageApply() {
    if (translationApplyQueued) return;
    translationApplyQueued = true;
    setTimeout(async () => {
        translationApplyQueued = false;
        const lang = (getSavedLanguage() || DEFAULT_LANGUAGE).toLowerCase();
        await applyLanguage(lang, false);
        updateLanguageMenuUI(lang);
    }, 80);
}

async function applyLanguage(language, persist) {
    const lang = LANGUAGE_CODES.includes(language) ? language : DEFAULT_LANGUAGE;
    if (persist) setSavedLanguage(lang);
    document.documentElement.setAttribute("lang", lang);

    collectTranslatableNodes(document.body);
    restoreDefaultLanguage();
    collectTranslatableNodes(document.body);
    isApplyingTranslation = true;
    const overlay = ensureTranslationProgressUI();
    try {
        if (lang === DEFAULT_LANGUAGE) {
            await applyBrandLanguage(lang);
            hideTranslationProgress(overlay);
            return;
        }
        await applyTranslatedLanguage(lang);
        await applyBrandLanguage(lang);
    } finally {
        isApplyingTranslation = false;
    }
}

function observeTranslations() {
    if (translationObserver) return;
    translationObserver = new MutationObserver((mutations) => {
        if (isApplyingTranslation) return;
        if (getSavedLanguage() !== DEFAULT_LANGUAGE) return;
        let changed = false;
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                collectTranslatableNodes(node);
                changed = true;
            });
            if (mutation.type === "characterData" && mutation.target) {
                collectTranslatableNodes(mutation.target);
                changed = true;
            }
        });
        if (!changed || translationMutationQueued) return;
        translationMutationQueued = true;
        setTimeout(() => {
            translationMutationQueued = false;
            scheduleLanguageApply();
        }, 150);
    });
    translationObserver.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
    });
}

function ensureTranslationProgressUI() {
    let el = document.querySelector(".translation-progress");
    if (el) return el;

    el = document.createElement("div");
    el.className = "translation-progress hidden";
    el.setAttribute("aria-live", "polite");
    el.innerHTML = `
        <span class="translation-progress-spinner" aria-hidden="true"></span>
        <span class="translation-progress-text"></span>
    `;
    document.body.appendChild(el);
    return el;
}

function showTranslationProgress(el, done, total, language) {
    if (!el) return;
    const text = el.querySelector(".translation-progress-text");
    const langName = getLanguageName(language);
    if (text) text.textContent = `Translating to ${langName}: ${done}/${total}`;
    el.classList.remove("hidden");
}

function hideTranslationProgress(el) {
    if (!el) return;
    el.classList.add("hidden");
}
function buildToolsMenu() {
    const panel = document.querySelector('.tools-menu-panel');
    if (!panel) return;

    const current = getCurrentToolFile();
    const baseUrl = getToolBaseUrl();
    panel.innerHTML = '';

    TOOL_LINKS.forEach((tool) => {
        const a = document.createElement('a');
        a.href = getToolHref(tool.file, baseUrl);
        a.textContent = tool.label;
        if (tool.file.toLowerCase() === current) {
            a.classList.add('active');
        }
        panel.appendChild(a);
    });
}

function removeHeaderToolsMenu() {
    document.querySelectorAll(".headline-bar .tools-menu").forEach((menu) => menu.remove());
}

function buildBrandLink() {
    const header = document.querySelector(".headline-bar");
    if (!header) return;
    const current = getCurrentToolFile();
    const isHomePage = current === "index.html";
    document.body?.classList.toggle("home-page", isHomePage);
    if (header.querySelector(".content .title")) {
        return;
    }

    header.classList.add("headline-with-brand");
    const h1 = header.querySelector("h1");
    if (h1) {
        h1.classList.add("site-tool-title");
    } else {
        header.classList.add("headline-brand-only");
    }

    const baseUrl = getToolBaseUrl();
    const homeHref = getToolHref("index.html", baseUrl);
    const applyBrand = (linkEl) => {
        linkEl.classList.add("site-brand-link");
        linkEl.classList.remove("brand");
        linkEl.classList.remove("home-brand-link");
        linkEl.innerHTML = '<span class="site-brand-text">ProwebTools</span>';
    };

    const existing = header.querySelector(".site-brand-link");
    if (existing) {
        existing.href = homeHref;
        applyBrand(existing);
        return;
    }

    const legacyBrand = header.querySelector(".brand");
    if (legacyBrand) {
        const tag = legacyBrand.tagName.toLowerCase();
        if (tag === "a") {
            legacyBrand.href = homeHref;
            applyBrand(legacyBrand);
            return;
        }

        const link = document.createElement("a");
        link.href = homeHref;
        link.className = "";
        applyBrand(link);
        legacyBrand.replaceWith(link);
        return;
    }

    const link = document.createElement("a");
    link.href = homeHref;
    applyBrand(link);

    const title = header.querySelector("h1");
    if (title) {
        header.insertBefore(link, title);
        return;
    }

    header.prepend(link);
}

const FAQ_SHORTCUTS_BY_TOOL = {
    "aspect-ratio-calculator.html": [
        "<code>Ctrl + Shift + F</code>: Open or close fullscreen preview.",
        "<code>W / S</code> or <code>Arrow Up / Arrow Down</code>: Move through ratio presets.",
        "<code>Enter</code>: Apply the highlighted preset.",
        "<code>Esc</code>: Close the preset list.",
        "<code>Shift + W</code> / <code>Shift + S</code>: Increase or decrease <code>W1</code>.",
        "<code>Shift + E</code> / <code>Shift + D</code>: Increase or decrease <code>H1</code>.",
        "<code>Numpad 8</code> / <code>Numpad 5</code>: Increase or decrease <code>W2</code>.",
        "<code>Numpad 9</code> / <code>Numpad 6</code>: Increase or decrease <code>H2</code>."
    ],
    "video-trimmer.html": [
        "<code>A / D</code>: Move start trim handle left or right.",
        "<code>W / S</code>: Move end trim handle right or left.",
        "<code>Shift + A/D/W/S</code>: Use a bigger trim step."
    ],
    "speed.html": [
        "<code>Enter</code>: Start speed test when no input field is focused."
    ],
    "convert.html": [
        "<code>Esc</code>: Close open format and volume panels quickly."
    ]
};

function getFaqToolType(title) {
    const lower = title.toLowerCase();
    if (/(video|audio|player|trimmer|merger)/.test(lower)) return "video";
    if (/(image|thumbnail|favicon|avif|png|jpg|jpeg|ico|background|corners|resizer|preview)/.test(lower)) return "image";
    if (/(pdf)/.test(lower)) return "pdf";
    if (/(json|regex|base64|case|find and replace|uuid|password)/.test(lower)) return "text";
    return "utility";
}

function getFaqBestSettingText(type) {
    if (type === "video") return "Start with a common output format (for example MP3 or MP4), keep source quality high, and trim only the required segment to reduce processing time.";
    if (type === "image") return "Use the target platform size first, then export with moderate compression for a balance of quality and file size.";
    if (type === "pdf") return "Use medium compression first, compare readability, then increase compression only if the file is still too large.";
    if (type === "text") return "Paste clean input, test with a small sample first, then run the final full text to avoid mistakes.";
    return "Use default settings first, verify the output, then adjust one option at a time for better control.";
}

function getFaqTips(type) {
    if (type === "video") {
        return [
            "Use short clips for quick testing before full export.",
            "Keep original files unchanged and export to a new filename.",
            "If performance is slow, close extra browser tabs."
        ];
    }
    if (type === "image") {
        return [
            "Start with the highest available source image.",
            "Preview before final export to avoid repeated edits.",
            "For social media, use platform-recommended dimensions."
        ];
    }
    if (type === "pdf") {
        return [
            "Back up original PDFs before compressing or merging.",
            "Check text clarity at 100% zoom after export.",
            "Merge in final reading order to avoid rework."
        ];
    }
    if (type === "text") {
        return [
            "Test transformations on a small text sample first.",
            "Keep a copy of original input when doing bulk edits.",
            "Use clear naming when generating outputs for teams."
        ];
    }
    return [
        "Run one change at a time and verify output after each step.",
        "Use modern browsers for best compatibility.",
        "Keep source data backed up before processing."
    ];
}

function renderFaqShortcutBlock(current) {
    const items = FAQ_SHORTCUTS_BY_TOOL[current];
    if (!items || !items.length) return "";

    const list = items.map((item) => `<li>${item}</li>`).join("");
    return `
        <details class="faq-item">
            <summary>What keyboard shortcuts are available in this tool?</summary>
            <p>Use these shortcuts to work faster:</p>
            <ul>${list}</ul>
        </details>
    `;
}

function buildGlobalFaq() {
    if (document.body?.hasAttribute("data-skip-global-faq")) return;

    const appRoot = document.querySelector("main.app") || document.querySelector("main");
    if (!appRoot) return;

    const title = (document.querySelector("h1")?.textContent || "this tool").trim();
    const current = getCurrentToolFile();
    const toolType = getFaqToolType(title);
    const tips = getFaqTips(toolType);
    const shortcutsBlock = renderFaqShortcutBlock(current);
    const existingFaq = appRoot.querySelector(".faq-section");
    const faq = existingFaq || document.createElement("section");
    faq.className = "faq-section faq-section--collapsible";

    const storageKey = `pwt-faq-state:${current || window.location.pathname || "global"}`;
    let savedState = { sectionOpen: false, items: {} };
    try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") {
                savedState = {
                    sectionOpen: Boolean(parsed.sectionOpen),
                    items: parsed.items && typeof parsed.items === "object" ? parsed.items : {}
                };
            }
        }
    } catch (_) {}

    function persistFaqState() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(savedState));
        } catch (_) {}
    }

    const chevronSvg = '<svg class="faq-chevron" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

    faq.innerHTML = `
        <details class="faq-accordion"${savedState.sectionOpen ? " open" : ""}>
            <summary class="faq-accordion-summary">
                <span>FAQ</span>
                ${chevronSvg}
            </summary>
            <div class="faq-list">
                <details class="faq-item">
                    <summary><span>How to use ${title} online for free?</span>${chevronSvg}</summary>
                    <p>Open the tool, add your input file or text, choose output settings, then process and download the result.</p>
                    <p>Quick tip: test with a small sample first, then run your full file for faster troubleshooting.</p>
                </details>
                <details class="faq-item">
                    <summary><span>What are the best settings for ${title}?</span>${chevronSvg}</summary>
                    <p>${getFaqBestSettingText(toolType)}</p>
                </details>
                <details class="faq-item">
                    <summary><span>Is ${title} safe to use? Are files uploaded?</span>${chevronSvg}</summary>
                    <p>Most tasks run in your browser. If any network step is required, the page flow indicates it clearly.</p>
                </details>
                <details class="faq-item">
                    <summary><span>Why is ${title} not working or stuck?</span>${chevronSvg}</summary>
                    <p>Try a smaller input, switch output format, refresh the page, then retry. For large files, keep enough free memory and close heavy tabs.</p>
                </details>
                <details class="faq-item">
                    <summary><span>Can I use ${title} on mobile?</span>${chevronSvg}</summary>
                    <p>Yes. The tool works on modern mobile browsers, but desktop usually performs better for large files and long processing jobs.</p>
                </details>
                <details class="faq-item">
                    <summary><span>Pro tips to get better results with ${title}</span>${chevronSvg}</summary>
                    <ul>
                        <li>${tips[0]}</li>
                        <li>${tips[1]}</li>
                        <li>${tips[2]}</li>
                    </ul>
                </details>
                ${shortcutsBlock.replace("</summary>", `${chevronSvg}</summary>`)}
            </div>
        </details>
    `;

    // Ensure closed FAQ accordion never leaves phantom spacing or stale scroll area on mobile
    if (!document.getElementById("pwt-faq-mobile-spacing-fix")) {
        const fst = document.createElement("style");
        fst.id = "pwt-faq-mobile-spacing-fix";
        fst.textContent = `
            .faq-accordion:not([open]) > .faq-list {
                display: none !important;
                padding: 0 !important;
                margin: 0 !important;
                height: 0 !important;
            }
            .faq-accordion:not([open]) > .faq-accordion-summary {
                border-bottom: 0 !important;
            }
            @media (max-width: 640px) {
                body:not(.home-page),
                body:not(.home-page) main.app {
                    height: auto !important;
                    min-height: 0 !important;
                }
                .faq-section.faq-section--collapsible {
                    margin-top: 12px !important;
                    margin-bottom: 14px !important;
                }
                .faq-section.faq-section--collapsible:has(.faq-accordion:not([open])) {
                    margin-top: 10px !important;
                    margin-bottom: 10px !important;
                }
                .faq-accordion:not([open]) > .faq-accordion-summary {
                    padding: 12px 14px !important;
                }
            }
        `;
        document.head.appendChild(fst);
    }

    // Wire outer FAQ dropdown persistence
    const accordion = faq.querySelector(".faq-accordion");
    if (accordion) {
        accordion.addEventListener("toggle", () => {
            savedState.sectionOpen = accordion.open;
            persistFaqState();
            // Recalculate floating scroll button & clamp scroll when closing FAQ on mobile
            requestAnimationFrame(() => {
                if (!accordion.open) {
                    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
                    if ((window.pageYOffset || document.documentElement.scrollTop) > maxScroll) {
                        window.scrollTo(0, maxScroll);
                    }
                }
                window.dispatchEvent(new Event("resize"));
            });
        });
    }

    // Wire each FAQ item closed by default + restore & persist user selection
    const items = faq.querySelectorAll(".faq-item");
    items.forEach((item, idx) => {
        const key = String(idx);
        item.open = Boolean(savedState.items[key]);
        item.addEventListener("toggle", () => {
            if (item.open) {
                savedState.items[key] = true;
            } else {
                delete savedState.items[key];
            }
            persistFaqState();
        });
    });

    if (!existingFaq) appRoot.appendChild(faq);
}

function buildToolsFooter() {
    // Remove any existing tool footer elements since legal links and copyright live in the side menu drawer
    document.querySelectorAll(".tools-footer-nav, .tools-footer-legal-global").forEach((el) => el.remove());
}
function getToolBaseUrl() {
    try {
        const src = document.currentScript?.src;
        if (src) return new URL("./", src);
    } catch (_) {
        // ignore and fallback
    }
    try {
        const tag = document.querySelector('script[src$="tools-menu.js"], script[src*="/tools-menu.js"]');
        const src = tag?.getAttribute("src");
        if (src) return new URL(src, window.location.href);
    } catch (_) {
        // ignore and fallback
    }
    return new URL("./", window.location.href);
}

function getToolHref(file, baseUrl) {
    const normalized = (file || "").toLowerCase();
    if (window.location.protocol === "file:") {
        return new URL("./" + (normalized || "index.html"), baseUrl).href;
    }
    if (normalized === "index.html") {
        return new URL("./", baseUrl).href;
    }
    const slug = getCanonicalToolSlug(normalized);
    return new URL(`./${slug}/`, baseUrl).href;
}

function getCanonicalToolSlug(file) {
    const normalized = String(file || "").toLowerCase();
    const ensuredFile = normalized.endsWith(".html") ? normalized : `${normalized}.html`;
    return TOOL_ROUTE_OVERRIDES[ensuredFile] || ensuredFile.replace(/\.html$/i, "");
}

function resolveToolFileFromSlug(slug) {
    const normalized = String(slug || "").toLowerCase().replace(/\/+$/g, "");
    if (!normalized) return "";

    const canonicalSlug = LEGACY_ROUTE_ALIASES[normalized] || normalized;
    for (const tool of TOOL_LINKS) {
        const file = String(tool.file || "").toLowerCase();
        if (!file || file === "index.html") continue;
        const directSlug = file.replace(/\.html$/i, "");
        const mappedSlug = getCanonicalToolSlug(file);
        if (canonicalSlug === mappedSlug || canonicalSlug === directSlug) {
            return file;
        }
    }
    return "";
}

function normalizeCleanUrl() {
    if (window.location.protocol === "file:") return;
    const { pathname, search, hash } = window.location;
    let cleanPath = pathname;

    if (/\/index\.html$/i.test(cleanPath)) {
        cleanPath = cleanPath.replace(/index\.html$/i, "");
    }

    const parts = cleanPath.split("/").filter(Boolean);
    if (parts.length) {
        const last = parts[parts.length - 1].toLowerCase();
        const resolved = resolveToolFileFromSlug(last);
        if (resolved) {
            const canonicalSlug = getCanonicalToolSlug(resolved);
            if (last !== canonicalSlug) {
                parts[parts.length - 1] = canonicalSlug;
                cleanPath = `/${parts.join("/")}/`;
            }
        }
    }

    if (cleanPath !== pathname) {
        try {
            history.replaceState({}, "", `${cleanPath}${search}${hash}`);
        } catch (_) {}
    }
}

function selectionIntersectsTarget(target) {
    if (!(target instanceof Node) || typeof window.getSelection !== "function") return false;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return false;
    if (!String(selection.toString() || "").trim()) return false;

    for (let index = 0; index < selection.rangeCount; index += 1) {
        try {
            if (selection.getRangeAt(index).intersectsNode(target)) {
                return true;
            }
        } catch (_) {
            // Ignore browsers that reject intersectsNode for detached nodes.
        }
    }
    return false;
}

function preventClicksAfterTextSelection() {
    if (document.documentElement.dataset.selectionClickGuardReady === "true") return;
    document.documentElement.dataset.selectionClickGuardReady = "true";

    document.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.detail === 0) return;

        const target = event.target;
        if (!(target instanceof Node)) return;

        const element = target instanceof Element ? target : target.parentElement;
        if (!element) return;
        if (element.closest("input, textarea, select, option, [contenteditable], .tools-menu-panel, .language-menu-panel")) {
            return;
        }
        if (!selectionIntersectsTarget(target)) return;

        event.preventDefault();
        event.stopImmediatePropagation();
        event.stopPropagation();
    }, true);
}

function getCurrentToolFile() {
    const parts = location.pathname.split("/").filter(Boolean);
    if (parts.length === 0) return "index.html";
    const last = (parts[parts.length - 1] || "").toLowerCase();

    if (last === "index.html" && parts.length >= 2) {
        const parent = parts[parts.length - 2].toLowerCase();
        const resolvedParent = resolveToolFileFromSlug(parent);
        if (resolvedParent) return resolvedParent;
        return "index.html";
    }

    if (last.endsWith(".html")) {
        const direct = TOOL_LINKS.find((tool) => (tool.file || "").toLowerCase() === last);
        if (direct) return last;
        const resolvedFromHtml = resolveToolFileFromSlug(last.replace(/\.html$/i, ""));
        if (resolvedFromHtml) return resolvedFromHtml;
        return "index.html";
    }

    const resolved = resolveToolFileFromSlug(last);
    if (resolved) return resolved;
    return "index.html";
}

function initHeaderScrollBehavior() {
    const header = document.querySelector(".headline-bar");
    if (!header) return;

    let lastScrollY = window.pageYOffset || document.documentElement.scrollTop;
    let isTicking = false;
    const scrollThreshold = 8;

    window.addEventListener("scroll", () => {
        if (!isTicking) {
            window.requestAnimationFrame(() => {
                const currentScrollY = Math.max(0, window.pageYOffset || document.documentElement.scrollTop);
                const diff = currentScrollY - lastScrollY;

                if (currentScrollY > 30) {
                    header.classList.add("header--scrolled");
                } else {
                    header.classList.remove("header--scrolled");
                }

                if (Math.abs(diff) > scrollThreshold) {
                    if (diff > 0 && currentScrollY > 60) {
                        header.classList.add("header--hidden");
                    } else if (diff < 0) {
                        header.classList.remove("header--hidden");
                    }
                    lastScrollY = currentScrollY;
                }

                isTicking = false;
            });
            isTicking = true;
        }
    }, { passive: true });
}

function initFloatingScrollButton() {
    if (document.querySelector(".floating-scroll-btn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "floating-scroll-btn hidden";
    btn.setAttribute("aria-label", "Scroll page");
    btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-down"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>';

    if (!document.getElementById("pwt-scroll-btn-circle-fix")) {
        const sst = document.createElement("style");
        sst.id = "pwt-scroll-btn-circle-fix";
        sst.textContent = `
            @media (max-width: 1024px) {
                .floating-scroll-btn {
                    width: 42px !important;
                    height: 42px !important;
                    min-width: 42px !important;
                    min-height: 42px !important;
                    max-width: 42px !important;
                    max-height: 42px !important;
                    padding: 0 !important;
                    border-radius: 50% !important;
                    aspect-ratio: 1 / 1 !important;
                    display: inline-flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    box-sizing: border-box !important;
                }
            }
            @media (max-width: 640px) {
                .floating-scroll-btn {
                    width: 38px !important;
                    height: 38px !important;
                    min-width: 38px !important;
                    min-height: 38px !important;
                    max-width: 38px !important;
                    max-height: 38px !important;
                    right: 10px !important;
                    bottom: 12px !important;
                }
                .floating-scroll-btn svg {
                    width: 17px !important;
                    height: 17px !important;
                }
            }
        `;
        document.head.appendChild(sst);
    }

    document.body.appendChild(btn);

    function updateBtn() {
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (maxScroll < 150) {
            btn.classList.add("hidden");
            return;
        }
        btn.classList.remove("hidden");
        if (scrollY > maxScroll / 2) {
            btn.classList.add("pointing-up");
            btn.setAttribute("aria-label", "Scroll to top");
        } else {
            btn.classList.remove("pointing-up");
            btn.setAttribute("aria-label", "Scroll to bottom");
        }
    }

    btn.addEventListener("click", () => {
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollY > maxScroll / 2) {
            window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
        }
    });

    window.addEventListener("scroll", updateBtn, { passive: true });
    window.addEventListener("resize", updateBtn, { passive: true });
    updateBtn();
}

function initNavDrawer() {
    if (document.querySelector(".nav-drawer")) return;

    const headlineBar = document.querySelector(".headline-bar");
    if (!headlineBar) return;

    let headerTools = headlineBar.querySelector(".tools-group");
    if (!headerTools) {
        headerTools = document.createElement("div");
        headerTools.className = "tools-group";
        headlineBar.appendChild(headerTools);
    }

    // Ensure language selector is constructed
    ensureLanguageSelector();

    // Ensure drawer language selector & list always fill full drawer width on mobile & tablet
    if (!document.getElementById("pwt-drawer-lang-fix")) {
        const lst = document.createElement("style");
        lst.id = "pwt-drawer-lang-fix";
        lst.textContent = `
            .nav-drawer-lang-slot,
            .nav-drawer-lang-slot .language-wrap,
            .nav-drawer-lang-slot .language-menu,
            .nav-drawer-lang-slot .language-menu-trigger,
            .nav-drawer-lang-slot .language-menu-panel {
                width: 100% !important;
                max-width: 100% !important;
                min-width: 0 !important;
                box-sizing: border-box !important;
            }
            .nav-drawer-lang-slot .language-menu-trigger {
                min-height: 40px !important;
                padding: 8px 12px !important;
                font-size: 0.9rem !important;
                justify-content: space-between !important;
            }
            .nav-drawer-lang-slot .language-menu-trigger::after {
                content: "" !important;
                width: 8px !important;
                height: 8px !important;
                border-right: 2px solid currentColor !important;
                border-bottom: 2px solid currentColor !important;
                transform: rotate(45deg) translateY(-2px) !important;
                transition: transform 0.18s ease !important;
                flex-shrink: 0 !important;
                opacity: 0.8 !important;
            }
            .nav-drawer-lang-slot .language-menu[open] .language-menu-trigger::after {
                transform: rotate(-135deg) translateY(-1px) !important;
            }
            .nav-drawer-lang-slot .language-menu-option {
                width: 100% !important;
                min-height: 38px !important;
                padding: 8px 10px !important;
                font-size: 0.88rem !important;
            }
            .nav-drawer-lang-slot .language-option-label {
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }
            .nav-drawer-lang-slot .language-menu-panel {
                max-height: min(55vh, 360px) !important;
                min-height: 180px !important;
                overflow-y: auto !important;
            }
            /* Place Preferences (Appearance & Language) at bottom of side menu on all devices */
            .nav-drawer-section--tools {
                order: 1 !important;
            }
            .nav-drawer-section--preferences {
                order: 2 !important;
                margin-top: auto !important;
                padding-top: 14px !important;
                border-top: 1px solid #1B1B1B !important;
            }
            [data-theme="light"] .nav-drawer-section--preferences {
                border-top-color: #E0E0E0 !important;
            }
            .nav-drawer-section--legal {
                order: 3 !important;
                margin-top: 0 !important;
            }
            /* Mobile-only single-icon dark/light theme button left of hamburger menu */
            .mobile-header-theme-btn {
                display: none !important;
            }
            @media (max-width: 640px) {
                html body .headline-bar .tools-group {
                    display: inline-flex !important;
                    align-items: center !important;
                    gap: 6px !important;
                }
                html body .headline-bar .tools-group > #mobileHeaderThemeBtn.mobile-header-theme-btn {
                    display: inline-flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    width: 38px !important;
                    height: 42px !important;
                    min-width: 38px !important;
                    min-height: 42px !important;
                    padding: 0 !important;
                    margin: 0 !important;
                    border-radius: 10px !important;
                    border: none !important;
                    background: transparent !important;
                    background-color: transparent !important;
                    background-image: none !important;
                    color: #F1F1F1 !important;
                    cursor: pointer !important;
                    box-shadow: none !important;
                    flex-shrink: 0 !important;
                    transition: transform 0.15s ease, opacity 0.15s ease !important;
                }
                html body .headline-bar .tools-group > #mobileHeaderThemeBtn.mobile-header-theme-btn:hover {
                    background: transparent !important;
                    background-color: transparent !important;
                    border: none !important;
                    opacity: 0.78 !important;
                }
                html body .headline-bar .tools-group > #mobileHeaderThemeBtn.mobile-header-theme-btn:active {
                    transform: scale(0.92) !important;
                }
                html[data-theme="light"] body .headline-bar .tools-group > #mobileHeaderThemeBtn.mobile-header-theme-btn,
                body[data-theme="light"] .headline-bar .tools-group > #mobileHeaderThemeBtn.mobile-header-theme-btn {
                    background: transparent !important;
                    background-color: transparent !important;
                    background-image: none !important;
                    border: none !important;
                    color: #19191A !important;
                }
                html[data-theme="light"] body .headline-bar .tools-group > #mobileHeaderThemeBtn.mobile-header-theme-btn:hover,
                body[data-theme="light"] .headline-bar .tools-group > #mobileHeaderThemeBtn.mobile-header-theme-btn:hover {
                    background: transparent !important;
                    background-color: transparent !important;
                    border: none !important;
                }
                #mobileHeaderThemeBtn svg {
                    width: 20px !important;
                    height: 20px !important;
                    stroke: currentColor !important;
                    display: block;
                }
                #mobileHeaderThemeBtn .mht-moon {
                    display: none !important;
                }
                #mobileHeaderThemeBtn .mht-sun {
                    display: block !important;
                }
                html[data-theme="light"] #mobileHeaderThemeBtn .mht-sun,
                body[data-theme="light"] #mobileHeaderThemeBtn .mht-sun {
                    display: none !important;
                }
                html[data-theme="light"] #mobileHeaderThemeBtn .mht-moon,
                body[data-theme="light"] #mobileHeaderThemeBtn .mht-moon {
                    display: block !important;
                }
                /* Keep Menu drawer close button a crisp square on mobile */
                html body .nav-drawer-close {
                    width: 36px !important;
                    height: 36px !important;
                    min-width: 36px !important;
                    min-height: 36px !important;
                    max-width: 36px !important;
                    max-height: 36px !important;
                    padding: 0 !important;
                    aspect-ratio: 1 / 1 !important;
                    border-radius: 9px !important;
                    display: inline-flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    flex-shrink: 0 !important;
                }
                /* Move Appearance row out of side menu on mobile only */
                .nav-drawer-item--appearance {
                    display: none !important;
                }
                .nav-drawer-section--legal {
                    text-align: center !important;
                }
                .nav-drawer-legal-links {
                    justify-content: center !important;
                    align-items: center !important;
                    gap: 6px 12px !important;
                }
                .nav-drawer-legal-links a {
                    font-size: 0.74rem !important;
                    white-space: nowrap !important;
                }
                .nav-drawer .footer-note {
                    text-align: center !important;
                    margin-top: 10px !important;
                    font-size: 0.74rem !important;
                }
            }
        `;
        document.head.appendChild(lst);
    }

    // Create 3-line hamburger trigger button with Lucide SVG icon
    const triggerBtn = document.createElement("button");
    triggerBtn.type = "button";
    triggerBtn.className = "nav-drawer-trigger";
    triggerBtn.setAttribute("aria-label", "Open menu");
    triggerBtn.setAttribute("aria-expanded", "false");
    triggerBtn.setAttribute("title", "Menu");
    triggerBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-menu"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>';

    // Create Overlay
    const overlay = document.createElement("div");
    overlay.className = "nav-drawer-overlay";
    overlay.setAttribute("aria-hidden", "true");

    // Create Drawer Panel
    const drawer = document.createElement("aside");
    drawer.className = "nav-drawer";
    drawer.setAttribute("aria-label", "Site navigation and settings");
    drawer.setAttribute("aria-hidden", "true");

    // Drawer Header
    const drawerHeader = document.createElement("div");
    drawerHeader.className = "nav-drawer-header";

    const drawerTitle = document.createElement("span");
    drawerTitle.className = "nav-drawer-title";
    drawerTitle.textContent = "Menu";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "nav-drawer-close";
    closeBtn.setAttribute("aria-label", "Close menu");
    closeBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

    drawerHeader.appendChild(drawerTitle);
    drawerHeader.appendChild(closeBtn);
    drawer.appendChild(drawerHeader);

    // Drawer Body
    const drawerBody = document.createElement("div");
    drawerBody.className = "nav-drawer-body";

    // Section 1: Settings (Appearance & Language)
    const settingsSection = document.createElement("div");
    settingsSection.className = "nav-drawer-section nav-drawer-section--preferences";

    const settingsTitle = document.createElement("div");
    settingsTitle.className = "nav-drawer-section-title";
    settingsTitle.textContent = "Preferences";
    settingsSection.appendChild(settingsTitle);

    // Theme Item
    const themeItem = document.createElement("div");
    themeItem.className = "nav-drawer-item nav-drawer-item--appearance";

    const themeLabel = document.createElement("span");
    themeLabel.className = "nav-drawer-item-label";
    themeLabel.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sun-moon" style="vertical-align:middle;margin-right:7px;"><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/><path d="M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z"/></svg>Appearance';

    const themeSlot = document.createElement("div");
    themeSlot.className = "nav-drawer-theme-slot";

    themeItem.appendChild(themeLabel);
    themeItem.appendChild(themeSlot);
    settingsSection.appendChild(themeItem);

    // Language Item
    const langItem = document.createElement("div");
    langItem.className = "nav-drawer-item nav-drawer-item--stack";

    const langLabel = document.createElement("span");
    langLabel.className = "nav-drawer-item-label";
    langLabel.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-globe" style="vertical-align:middle;margin-right:7px;"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>Language';

    const langSlot = document.createElement("div");
    langSlot.className = "nav-drawer-lang-slot";

    langItem.appendChild(langLabel);
    langItem.appendChild(langSlot);
    settingsSection.appendChild(langItem);

    drawerBody.appendChild(settingsSection);

    // Section 2: All Tools Navigation (Organized by Categories)
    const toolsSection = document.createElement("div");
    toolsSection.className = "nav-drawer-section nav-drawer-section--tools";

    const toolsTitle = document.createElement("div");
    toolsTitle.className = "nav-drawer-section-title";
    toolsTitle.textContent = "All Tools";
    toolsSection.appendChild(toolsTitle);

    const currentTool = getCurrentToolFile();
    const baseUrl = getToolBaseUrl();

    // Quick Home Link
    const homeLink = document.createElement("a");
    homeLink.className = "nav-drawer-home-link";
    if (currentTool === "index.html") {
        homeLink.classList.add("active");
    }
    homeLink.href = getToolHref("index.html", baseUrl);
    homeLink.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-home" style="vertical-align:middle;margin-right:8px;"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg><span>Home / All Tools</span>`;
    homeLink.addEventListener("click", () => closeDrawer());
    toolsSection.appendChild(homeLink);

    // Group non-home tools
    const nonHomeTools = TOOL_LINKS.filter((tool) => tool.file.toLowerCase() !== "index.html");
    const groupedTools = new Map(TOOL_DRAWER_GROUPS.map((group) => [group.key, []]));

    nonHomeTools.forEach((tool) => {
        const found = TOOL_DRAWER_GROUPS.find((group) => group.test(tool.label)) || TOOL_DRAWER_GROUPS[TOOL_DRAWER_GROUPS.length - 1];
        groupedTools.get(found.key).push(tool);
    });

    TOOL_DRAWER_GROUPS.forEach((group) => {
        const list = (groupedTools.get(group.key) || []).slice().sort((a, b) => a.label.localeCompare(b.label));
        if (!list.length) return;

        const catBlock = document.createElement("div");
        catBlock.className = "nav-drawer-category";

        const catHead = document.createElement("div");
        catHead.className = "nav-drawer-category-head";

        const iconSpan = document.createElement("span");
        iconSpan.className = "nav-drawer-category-icon";
        iconSpan.innerHTML = group.icon;

        const titleSpan = document.createElement("span");
        titleSpan.className = "nav-drawer-category-title";
        titleSpan.textContent = group.title;

        catHead.appendChild(iconSpan);
        catHead.appendChild(titleSpan);
        catBlock.appendChild(catHead);

        const linksWrap = document.createElement("div");
        linksWrap.className = "nav-drawer-category-links";

        list.forEach((tool) => {
            const link = document.createElement("a");
            link.className = "nav-drawer-tool-link";
            link.href = getToolHref(tool.file, baseUrl);
            link.textContent = tool.label;
            if (tool.file.toLowerCase() === currentTool) {
                link.classList.add("active");
            }
            link.addEventListener("click", () => {
                closeDrawer();
            });
            linksWrap.appendChild(link);
        });

        catBlock.appendChild(linksWrap);
        toolsSection.appendChild(catBlock);
    });

    drawerBody.appendChild(toolsSection);

    // Section 3: Legal & Feedback at bottom of drawer
    const legalSection = document.createElement("div");
    legalSection.className = "nav-drawer-section nav-drawer-section--legal";
    const drawerYear = new Date().getFullYear();
    legalSection.innerHTML = `
        <div class="nav-drawer-legal-links">
            <a href="${new URL("./about-us/", baseUrl).href}">About Us</a>
            <a href="${new URL("./privacy-policy/", baseUrl).href}">Privacy Policy</a>
            <a href="${new URL("./terms-and-conditions/", baseUrl).href}">Terms and Conditions</a>
        </div>
        <p class="footer-note" style="margin-top:10px;font-size:0.78rem;">&copy; ${drawerYear} ProwebTools. All rights reserved.</p>
    `;
    legalSection.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => closeDrawer());
    });
    drawerBody.appendChild(legalSection);

    drawer.appendChild(drawerBody);
    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    // Relocate the theme switch and language selector inside the drawer
    let existingThemeSwitch = headerTools.querySelector(".theme-switch") || document.querySelector(".headline-bar .theme-switch") || document.querySelector(".theme-switch");
    if (!existingThemeSwitch) {
        existingThemeSwitch = document.createElement("button");
        existingThemeSwitch.type = "button";
        existingThemeSwitch.className = "theme-switch";
        existingThemeSwitch.setAttribute("data-theme-toggle", "");
        existingThemeSwitch.setAttribute("aria-label", "Toggle theme");
        existingThemeSwitch.innerHTML = `
            <span class="theme-icon sun" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg></span>
            <span class="theme-track" aria-hidden="true"><span class="theme-thumb"></span></span>
            <span class="theme-icon moon" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-moon"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg></span>
        `;
    }
    themeSlot.appendChild(existingThemeSwitch);

    const existingLangWrap = headerTools.querySelector(".language-wrap") || document.querySelector(".language-wrap");
    if (existingLangWrap) {
        langSlot.appendChild(existingLangWrap);
    }

    // Mobile-only single-icon theme button (placed left of hamburger menu)
    const mobileThemeBtn = document.createElement("button");
    mobileThemeBtn.id = "mobileHeaderThemeBtn";
    mobileThemeBtn.type = "button";
    mobileThemeBtn.className = "mobile-header-theme-btn";
    mobileThemeBtn.setAttribute("data-theme-toggle", "");
    const initDark = (document.documentElement.getAttribute("data-theme") || "dark") !== "light";
    mobileThemeBtn.classList.toggle("is-dark", initDark);
    mobileThemeBtn.setAttribute("aria-label", initDark ? "Switch to light mode" : "Switch to dark mode");
    mobileThemeBtn.innerHTML =
        '<svg class="mht-icon mht-sun" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>' +
        '<svg class="mht-icon mht-moon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

    // Place mobile single-icon theme button left of the 3-line hamburger trigger button
    headerTools.appendChild(mobileThemeBtn);
    headerTools.appendChild(triggerBtn);

    function openDrawer() {
        drawer.classList.add("is-open");
        overlay.classList.add("is-open");
        triggerBtn.setAttribute("aria-expanded", "true");
        drawer.setAttribute("aria-hidden", "false");
        overlay.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeDrawer() {
        drawer.classList.remove("is-open");
        overlay.classList.remove("is-open");
        triggerBtn.setAttribute("aria-expanded", "false");
        drawer.setAttribute("aria-hidden", "true");
        overlay.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
    }

    triggerBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (drawer.classList.contains("is-open")) {
            closeDrawer();
        } else {
            openDrawer();
        }
    });

    closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeDrawer();
    });

    overlay.addEventListener("click", () => {
        closeDrawer();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) {
            closeDrawer();
        }
    });
}

function upgradeThemeSwitchIcons() {
    const sunSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
    const moonSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-moon"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    document.querySelectorAll(".theme-switch .theme-icon.sun").forEach((el) => {
        el.innerHTML = sunSvg;
    });
    document.querySelectorAll(".theme-switch .theme-icon.moon").forEach((el) => {
        el.innerHTML = moonSvg;
    });
}

function initModernSelects() {
    const CHEVRON_SVG = '<svg class="pwt-select-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    const CHECK_SVG = '<svg class="pwt-select-check" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

    let openInstance = null;

    function closeOpenMenu(returnFocus = false) {
        if (!openInstance) return;
        const { trigger, menu } = openInstance;
        menu.classList.remove("is-open", "is-flip-up");
        menu.setAttribute("aria-hidden", "true");
        trigger.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
        if (returnFocus) trigger.focus();
        openInstance = null;
    }

    function positionMenu(trigger, menu) {
        const rect = trigger.getBoundingClientRect();
        const viewportH = window.innerHeight || document.documentElement.clientHeight;
        const viewportW = window.innerWidth || document.documentElement.clientWidth;
        const gap = 6;
        const menuWidth = Math.max(rect.width, 160);

        menu.style.minWidth = `${Math.round(menuWidth)}px`;
        menu.style.maxWidth = `${Math.min(340, viewportW - 16)}px`;

        // Measure desired height while hidden in layout flow
        menu.style.maxHeight = "280px";
        const menuH = Math.min(280, menu.scrollHeight || 160);
        const spaceBelow = viewportH - rect.bottom - gap - 8;
        const spaceAbove = rect.top - gap - 8;

        const flipUp = spaceBelow < Math.min(menuH, 160) && spaceAbove > spaceBelow;
        menu.classList.toggle("is-flip-up", flipUp);

        let left = rect.left;
        const actualWidth = Math.min(Math.max(menuWidth, menu.offsetWidth || menuWidth), viewportW - 16);
        if (left + actualWidth > viewportW - 8) {
            left = Math.max(8, viewportW - actualWidth - 8);
        }
        menu.style.left = `${Math.round(left)}px`;

        if (flipUp) {
            const avail = Math.max(100, Math.min(280, spaceAbove));
            menu.style.maxHeight = `${avail}px`;
            menu.style.top = "auto";
            menu.style.bottom = `${Math.round(viewportH - rect.top + gap)}px`;
        } else {
            const avail = Math.max(100, Math.min(280, spaceBelow));
            menu.style.maxHeight = `${avail}px`;
            menu.style.bottom = "auto";
            menu.style.top = `${Math.round(rect.bottom + gap)}px`;
        }
    }

    // Prevent closed custom select menus from inflating document scrollHeight below FAQ
    if (!document.getElementById("pwt-select-scroll-fix")) {
        const pst = document.createElement("style");
        pst.id = "pwt-select-scroll-fix";
        pst.textContent = `.pwt-select-menu:not(.is-open) { display: none !important; }`;
        document.head.appendChild(pst);
    }

    function enhanceSelect(select) {
        if (!select || select.dataset.pwtSelectEnhanced === "1") return;
        if (select.multiple || select.size > 1) return;
        if (select.classList.contains("custom-format-native") || select.classList.contains("cc-lang-native")) return;
        if (select.hasAttribute("data-native-select")) return;

        select.dataset.pwtSelectEnhanced = "1";

        const wrapper = document.createElement("div");
        wrapper.className = "pwt-select-wrap";
        // Preserve compact/inline sizing for player speed/control selects
        if (select.classList.contains("player-speed")) {
            wrapper.classList.add("pwt-select-wrap--compact");
        }

        const trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "pwt-select-trigger";
        trigger.setAttribute("aria-haspopup", "listbox");
        trigger.setAttribute("aria-expanded", "false");
        const ariaLabel = select.getAttribute("aria-label");
        if (ariaLabel) trigger.setAttribute("aria-label", ariaLabel);
        if (select.id) trigger.setAttribute("data-for-select", select.id);

        const labelSpan = document.createElement("span");
        labelSpan.className = "pwt-select-label";
        trigger.appendChild(labelSpan);
        trigger.insertAdjacentHTML("beforeend", CHEVRON_SVG);

        const menu = document.createElement("div");
        menu.className = "pwt-select-menu";
        menu.setAttribute("role", "listbox");
        menu.setAttribute("aria-hidden", "true");
        document.body.appendChild(menu);

        // Insert wrapper in place of select and tuck native select inside
        select.parentNode.insertBefore(wrapper, select);
        wrapper.appendChild(select);
        wrapper.appendChild(trigger);
        select.classList.add("pwt-select-native");
        select.setAttribute("tabindex", "-1");
        select.setAttribute("aria-hidden", "true");

        function rebuildOptions() {
            menu.innerHTML = "";
            const options = Array.from(select.options);
            const selectedOpt = options[select.selectedIndex] || options[0];

            labelSpan.textContent = selectedOpt ? selectedOpt.textContent.trim() : "Select...";
            trigger.disabled = Boolean(select.disabled || options.length === 0);

            options.forEach((opt, idx) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "pwt-select-option";
                btn.setAttribute("role", "option");
                const isSelected = idx === select.selectedIndex;
                btn.setAttribute("aria-selected", isSelected ? "true" : "false");
                btn.classList.toggle("is-active", isSelected);
                btn.disabled = Boolean(opt.disabled);

                const txt = document.createElement("span");
                txt.className = "pwt-select-option-text";
                txt.textContent = opt.textContent.trim();
                btn.appendChild(txt);
                if (isSelected) {
                    btn.insertAdjacentHTML("beforeend", CHECK_SVG);
                }

                btn.addEventListener("click", (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (opt.disabled) return;
                    const changed = select.selectedIndex !== idx;
                    select.selectedIndex = idx;
                    select.value = opt.value;
                    syncState();
                    closeOpenMenu(true);
                    if (changed) {
                        select.dispatchEvent(new Event("input", { bubbles: true }));
                        select.dispatchEvent(new Event("change", { bubbles: true }));
                    }
                });

                menu.appendChild(btn);
            });
        }

        function syncState() {
            const options = Array.from(select.options);
            const selectedOpt = options[select.selectedIndex];
            labelSpan.textContent = selectedOpt ? selectedOpt.textContent.trim() : "Select...";
            trigger.disabled = Boolean(select.disabled || options.length === 0);

            const btns = menu.querySelectorAll(".pwt-select-option");
            if (btns.length !== options.length) {
                rebuildOptions();
                return;
            }
            btns.forEach((btn, idx) => {
                const isSelected = idx === select.selectedIndex;
                btn.setAttribute("aria-selected", isSelected ? "true" : "false");
                btn.classList.toggle("is-active", isSelected);
                const oldCheck = btn.querySelector(".pwt-select-check");
                if (isSelected && !oldCheck) {
                    btn.insertAdjacentHTML("beforeend", CHECK_SVG);
                } else if (!isSelected && oldCheck) {
                    oldCheck.remove();
                }
            });
        }

        function openMenu() {
            if (trigger.disabled) return;
            if (openInstance && openInstance.trigger === trigger) {
                closeOpenMenu(false);
                return;
            }
            closeOpenMenu(false);
            rebuildOptions();
            positionMenu(trigger, menu);
            menu.classList.add("is-open");
            menu.setAttribute("aria-hidden", "false");
            trigger.classList.add("is-open");
            trigger.setAttribute("aria-expanded", "true");
            openInstance = { trigger, menu, select };

            const activeBtn = menu.querySelector(".pwt-select-option.is-active");
            if (activeBtn) activeBtn.scrollIntoView({ block: "nearest" });
        }

        trigger.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            openMenu();
        });

        trigger.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (!trigger.classList.contains("is-open")) {
                    openMenu();
                    return;
                }
                const enabled = Array.from(menu.querySelectorAll(".pwt-select-option:not(:disabled)"));
                if (!enabled.length) return;
                if (e.key === "Enter" || e.key === " ") {
                    const focused = document.activeElement;
                    if (menu.contains(focused)) focused.click();
                    else closeOpenMenu(false);
                } else {
                    const cur = enabled.findIndex((b) => b.classList.contains("is-active"));
                    const nextIdx = e.key === "ArrowDown" ? Math.min(enabled.length - 1, cur + 1) : Math.max(0, cur - 1);
                    enabled[nextIdx].focus();
                }
            }
        });

        menu.addEventListener("keydown", (e) => {
            const enabled = Array.from(menu.querySelectorAll(".pwt-select-option:not(:disabled)"));
            if (!enabled.length) return;
            const cur = enabled.indexOf(document.activeElement);
            if (e.key === "ArrowDown") {
                e.preventDefault();
                enabled[(cur + 1) % enabled.length].focus();
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                enabled[(cur - 1 + enabled.length) % enabled.length].focus();
            } else if (e.key === "Home") {
                e.preventDefault();
                enabled[0].focus();
            } else if (e.key === "End") {
                e.preventDefault();
                enabled[enabled.length - 1].focus();
            } else if (e.key === "Escape") {
                e.preventDefault();
                closeOpenMenu(true);
            }
        });

        // Associate <label for="selectId"> clicks with the custom trigger
        if (select.id) {
            document.querySelectorAll(`label[for="${select.id}"]`).forEach((lbl) => {
                lbl.addEventListener("click", (e) => {
                    e.preventDefault();
                    trigger.focus();
                    openMenu();
                });
            });
        }

        // Keep synced on programmatic value/option changes
        select.addEventListener("change", syncState);
        const obs = new MutationObserver(() => {
            rebuildOptions();
        });
        obs.observe(select, { childList: true, attributes: true, attributeFilter: ["disabled"], subtree: true });

        rebuildOptions();
    }

    document.querySelectorAll("select").forEach(enhanceSelect);

    // Watch for dynamically added <select> elements
    const bodyObs = new MutationObserver((mutations) => {
        mutations.forEach((m) => {
            m.addedNodes.forEach((node) => {
                if (!node || node.nodeType !== 1) return;
                if (node.tagName === "SELECT") enhanceSelect(node);
                else if (node.querySelectorAll) {
                    node.querySelectorAll("select").forEach(enhanceSelect);
                }
            });
        });
    });
    bodyObs.observe(document.body, { childList: true, subtree: true });

    // Global close handlers
    document.addEventListener("click", (e) => {
        if (!openInstance) return;
        if (!openInstance.trigger.contains(e.target) && !openInstance.menu.contains(e.target)) {
            closeOpenMenu(false);
        }
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && openInstance) {
            closeOpenMenu(true);
        }
    });
    window.addEventListener("resize", () => {
        if (openInstance) positionMenu(openInstance.trigger, openInstance.menu);
    });
    window.addEventListener("scroll", (e) => {
        if (!openInstance) return;
        if (openInstance.menu.contains(e.target)) return;
        closeOpenMenu(false);
    }, true);
}

function initGlobalDropOverlay() {
    function getPrimaryFileInput() {
        const inputs = Array.from(document.querySelectorAll('input[type="file"]')).filter((inp) => !inp.disabled);
        if (!inputs.length) return null;
        // Prefer main media/file input over subtitle/caption inputs
        const nonSub = inputs.find((inp) => !/sub|caption|srt|vtt/i.test(`${inp.id} ${inp.name} ${inp.accept}`));
        return nonSub || inputs[0];
    }

    function getDropMessage(fileInput) {
        const accept = (fileInput?.accept || "").toLowerCase();
        const hasAudio = accept.includes("audio");
        const hasVideo = accept.includes("video");
        const hasImage = accept.includes("image") || accept.includes(".png") || accept.includes(".jpg") || accept.includes(".jpeg") || accept.includes(".webp") || accept.includes(".avif");
        const hasPdf = accept.includes("pdf");

        let title = "Drop your file here";
        if (hasPdf && !hasImage && !hasVideo && !hasAudio) title = "Drop your PDF here";
        else if (hasImage && !hasVideo && !hasAudio) title = "Drop your image here";
        else if (hasVideo && hasAudio) title = "Drop your audio or video here";
        else if (hasVideo) title = "Drop your video here";
        else if (hasAudio) title = "Drop your audio here";

        return { title, subtitle: "Release anywhere to upload" };
    }

    const initialInput = getPrimaryFileInput();
    if (!initialInput && !document.querySelector(".drop-zone")) return;
    if (document.querySelector(".pwt-drop-overlay")) return;

    const overlay = document.createElement("div");
    overlay.className = "pwt-drop-overlay";
    overlay.setAttribute("aria-hidden", "true");
    const msg = getDropMessage(initialInput);
    overlay.innerHTML = `
        <div class="pwt-drop-overlay-frame">
            <div class="pwt-drop-overlay-content">
                <svg class="pwt-drop-overlay-icon" xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="17 8 12 3 7 8"/>
                    <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                <p class="pwt-drop-overlay-title">${msg.title}</p>
                <p class="pwt-drop-overlay-subtitle">${msg.subtitle}</p>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    const titleEl = overlay.querySelector(".pwt-drop-overlay-title");
    let dragDepth = 0;

    function isFileDrag(e) {
        const types = e.dataTransfer?.types;
        if (!types) return false;
        for (let i = 0; i < types.length; i++) {
            if (types[i] === "Files") return true;
        }
        return false;
    }

    function showOverlay() {
        const currentInput = getPrimaryFileInput();
        if (titleEl && currentInput) {
            titleEl.textContent = getDropMessage(currentInput).title;
        }
        overlay.classList.add("is-visible");
        overlay.setAttribute("aria-hidden", "false");
    }

    function hideOverlay() {
        dragDepth = 0;
        overlay.classList.remove("is-visible");
        overlay.setAttribute("aria-hidden", "true");
    }

    window.addEventListener("dragenter", (e) => {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        dragDepth += 1;
        showOverlay();
    });

    window.addEventListener("dragover", (e) => {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        if (e.dataTransfer) {
            try { e.dataTransfer.dropEffect = "copy"; } catch (_) {}
        }
        if (!overlay.classList.contains("is-visible")) {
            showOverlay();
        }
    });

    window.addEventListener("dragleave", (e) => {
        if (!overlay.classList.contains("is-visible")) return;
        dragDepth = Math.max(0, dragDepth - 1);
        // Hide if depth drops to 0 or pointer left browser window
        if (dragDepth === 0 || (e.clientX === 0 && e.clientY === 0 && e.relatedTarget === null)) {
            hideOverlay();
        }
    });

    window.addEventListener("drop", (e) => {
        if (!isFileDrag(e)) return;
        e.preventDefault();
        e.stopPropagation();
        const files = e.dataTransfer?.files;
        hideOverlay();

        if (!files || !files.length) return;

        // Forward dropped files directly to the primary file input so every tool loads them cleanly
        const targetInput = getPrimaryFileInput();
        if (targetInput) {
            try {
                if (targetInput.multiple) {
                    const dt = new DataTransfer();
                    for (let i = 0; i < files.length; i++) dt.items.add(files[i]);
                    targetInput.files = dt.files;
                } else {
                    const dt = new DataTransfer();
                    dt.items.add(files[0]);
                    targetInput.files = dt.files;
                }
                targetInput.dispatchEvent(new Event("change", { bubbles: true }));
                return;
            } catch (_) {
                // Fallback if DataTransfer assignment is unsupported
            }
        }

        const dz = document.querySelector(".drop-zone");
        if (dz && e.target !== dz && !dz.contains(e.target)) {
            try {
                dz.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: e.dataTransfer }));
            } catch (_) {}
        }
    }, true);

    window.addEventListener("blur", hideOverlay);
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") hideOverlay();
    });
}

function initPersistentResizeHandles() {
    const pageKey = (typeof getCurrentToolFile === "function" ? getCurrentToolFile() : "") || window.location.pathname || "page";

    function readSavedHeight(key) {
        try {
            const val = Number(localStorage.getItem(key));
            return Number.isFinite(val) && val >= 80 ? val : 0;
        } catch (_) {
            return 0;
        }
    }

    function saveHeight(key, px) {
        try {
            if (px >= 80) localStorage.setItem(key, String(Math.round(px)));
            else localStorage.removeItem(key);
        } catch (_) {}
    }

    function attachHandle(target, options = {}) {
        if (!target || target.dataset.pwtResizable === "1") return;
        target.dataset.pwtResizable = "1";

        const idPart = target.id || options.fallbackKey || `el_${Math.random().toString(36).slice(2, 6)}`;
        const storageKey = `pwt-resize:${pageKey}:${idPart}`;
        const minH = options.minHeight || 96;
        const maxH = options.maxHeight || Math.max(480, Math.round((window.innerHeight || 800) * 0.8));
        const mode = options.mode || "height"; // "height" | "maxHeight"

        function applyHeight(px) {
            const clamped = Math.max(minH, Math.min(maxH, Math.round(px)));
            if (mode === "maxHeight") {
                target.style.maxHeight = `${clamped}px`;
            } else {
                target.style.height = `${clamped}px`;
            }
            return clamped;
        }

        // Disable native diagonal corner grip when using custom horizontal bar
        if (target.tagName === "TEXTAREA") {
            target.style.resize = "none";
        }

        // Restore persisted height immediately
        const saved = readSavedHeight(storageKey);
        if (saved > 0) applyHeight(saved);

        const handle = document.createElement("div");
        handle.className = "pwt-resize-handle";
        handle.setAttribute("role", "separator");
        handle.setAttribute("aria-orientation", "horizontal");
        handle.setAttribute("title", "Drag to resize (double-click to reset)");
        handle.setAttribute("aria-label", "Drag to resize panel height");
        handle.innerHTML = '<span class="pwt-resize-bar" aria-hidden="true"></span>';

        target.parentNode.insertBefore(handle, target.nextSibling);

        let dragging = false;
        let startY = 0;
        let startH = 0;

        handle.addEventListener("pointerdown", (e) => {
            if (e.button !== 0 && e.pointerType === "mouse") return;
            e.preventDefault();
            dragging = true;
            startY = e.clientY;
            startH = target.getBoundingClientRect().height || minH;
            handle.classList.add("is-dragging");
            document.body.style.cursor = "ns-resize";
            document.body.style.userSelect = "none";
            try { handle.setPointerCapture(e.pointerId); } catch (_) {}
        });

        handle.addEventListener("pointermove", (e) => {
            if (!dragging) return;
            const nextH = applyHeight(startH + (e.clientY - startY));
            handle.dataset.lastHeight = String(nextH);
        });

        const endDrag = (e) => {
            if (!dragging) return;
            dragging = false;
            handle.classList.remove("is-dragging");
            document.body.style.cursor = "";
            document.body.style.userSelect = "";
            if (e && e.pointerId != null) {
                try { handle.releasePointerCapture(e.pointerId); } catch (_) {}
            }
            const finalH = Number(handle.dataset.lastHeight) || Math.round(target.getBoundingClientRect().height);
            saveHeight(storageKey, finalH);
        };

        handle.addEventListener("pointerup", endDrag);
        handle.addEventListener("pointercancel", endDrag);

        handle.addEventListener("dblclick", () => {
            target.style.height = "";
            target.style.maxHeight = "";
            delete handle.dataset.lastHeight;
            saveHeight(storageKey, 0);
        });
    }

    // 1. Audio Bass Booster Playlist & Queue panel
    const queueList = document.getElementById("abbQueueList");
    if (queueList) {
        attachHandle(queueList, { mode: "maxHeight", minHeight: 84, fallbackKey: "abbQueueList" });
    }

    // 2. Vertically resizable textareas across text & developer tools
    document.querySelectorAll("textarea").forEach((ta, idx) => {
        if (ta.classList.contains("file-stats-box")) return;
        const computedResize = (window.getComputedStyle(ta).resize || "").toLowerCase();
        const isTextTool = /base64|case-converter|favicon-generator|find-replace|json-formatter|password-generator|regex-tester|uuid-generator/i.test(pageKey);
        if (computedResize === "vertical" || computedResize === "both" || isTextTool) {
            attachHandle(ta, { mode: "height", minHeight: 100, fallbackKey: `textarea_${idx}` });
        }
    });
}

function initGlobalKeyboardShortcuts() {
    if (window.__pwtShortcutsInit) return;
    window.__pwtShortcutsInit = true;

    // Inject crisp monochrome hover tooltip + shortcut cheat-sheet modal styles once
    if (!document.getElementById("pwt-kbd-styles")) {
        const st = document.createElement("style");
        st.id = "pwt-kbd-styles";
        st.textContent = `
            .pwt-kbd-tooltip {
                position: fixed;
                z-index: 10060;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 5px 10px;
                border-radius: 8px;
                background: #1A1A1A;
                border: 1px solid #3A3A3A;
                color: #F1F1F1;
                font-size: 0.78rem;
                font-weight: 600;
                line-height: 1.2;
                white-space: nowrap;
                pointer-events: none;
                opacity: 0;
                transform: translate(-50%, -100%) translateY(4px);
                transition: opacity 0.12s ease, transform 0.12s ease;
            }
            .pwt-kbd-tooltip.is-visible {
                opacity: 1;
                transform: translate(-50%, -100%) translateY(0);
            }
            .pwt-kbd-tooltip.is-below {
                transform: translate(-50%, 0) translateY(-4px);
            }
            .pwt-kbd-tooltip.is-below.is-visible {
                transform: translate(-50%, 0) translateY(0);
            }
            .pwt-kbd-key {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 1px 5px;
                min-width: 18px;
                border-radius: 5px;
                background: #0F0F0F;
                border: 1px solid #3A3A3A;
                color: #D4D4D4;
                font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
                font-size: 0.7rem;
                font-weight: 700;
                line-height: 1.3;
            }
            [data-theme="light"] .pwt-kbd-tooltip {
                background: #0F0F0F;
                border-color: #2A2A2A;
                color: #F1F1F1;
            }
            @media (max-width: 1024px), (hover: none), (pointer: coarse) {
                .pwt-kbd-tooltip {
                    display: none !important;
                    opacity: 0 !important;
                    visibility: hidden !important;
                }
            }
            .pwt-kbd-modal-overlay {
                position: fixed;
                inset: 0;
                z-index: 10070;
                background: rgba(0, 0, 0, 0.72);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 16px;
                opacity: 0;
                visibility: hidden;
                pointer-events: none;
                transition: opacity 0.16s ease, visibility 0.16s ease;
            }
            .pwt-kbd-modal-overlay.is-open {
                opacity: 1;
                visibility: visible;
                pointer-events: auto;
            }
            .pwt-kbd-modal {
                width: min(460px, 100%);
                max-height: min(82vh, 620px);
                overflow-y: auto;
                background: #0F0F0F;
                border: 1px solid #2E2E2E;
                border-radius: 14px;
                padding: 18px;
                color: #F1F1F1;
            }
            [data-theme="light"] .pwt-kbd-modal {
                background: #FFFFFF;
                border-color: #CCCCCC;
                color: #0F0F0F;
            }
            .pwt-kbd-modal-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                margin-bottom: 12px;
                padding-bottom: 10px;
                border-bottom: 1px solid #262626;
            }
            [data-theme="light"] .pwt-kbd-modal-head {
                border-bottom-color: #E2E2E2;
            }
            .pwt-kbd-modal-head h3 {
                margin: 0;
                font-size: 1rem;
                font-weight: 800;
            }
            .pwt-kbd-modal-close {
                width: 30px;
                height: 30px;
                padding: 0;
                border-radius: 8px;
                background: #1A1A1A !important;
                border: 1px solid #2E2E2E !important;
                color: #F1F1F1 !important;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                font-size: 1rem;
                line-height: 1;
            }
            .pwt-kbd-section {
                margin-top: 12px;
            }
            .pwt-kbd-section-title {
                margin: 0 0 6px;
                font-size: 0.72rem;
                font-weight: 800;
                letter-spacing: 0.06em;
                text-transform: uppercase;
                color: #9A9A9A;
            }
            .pwt-kbd-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                padding: 7px 2px;
                border-bottom: 1px solid #1B1B1B;
                font-size: 0.86rem;
            }
            [data-theme="light"] .pwt-kbd-row {
                border-bottom-color: #EAEAEA;
            }
            .pwt-kbd-row:last-child {
                border-bottom: 0;
            }
            .pwt-kbd-combo {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                flex-shrink: 0;
            }
        `;
        document.head.appendChild(st);
    }

    // Hover tooltip singleton
    const tip = document.createElement("div");
    tip.className = "pwt-kbd-tooltip";
    tip.setAttribute("role", "tooltip");
    tip.setAttribute("aria-hidden", "true");
    document.body.appendChild(tip);

    let activeTipTarget = null;
    let tipShowTimer = null;

    function renderTipContent(label, kbd) {
        tip.innerHTML = "";
        const span = document.createElement("span");
        span.textContent = label;
        tip.appendChild(span);
        if (kbd) {
            const k = document.createElement("span");
            k.className = "pwt-kbd-key";
            k.textContent = kbd;
            tip.appendChild(k);
        }
    }

    function positionTip(el) {
        const rect = el.getBoundingClientRect();
        const preferBelow = rect.top < 46;
        const cx = rect.left + rect.width / 2;
        tip.classList.toggle("is-below", preferBelow);
        tip.style.left = `${Math.round(cx)}px`;
        tip.style.top = `${Math.round(preferBelow ? rect.bottom + 8 : rect.top - 8)}px`;
        // Clamp horizontally after layout
        const tr = tip.getBoundingClientRect();
        if (tr.width > 0) {
            const half = tr.width / 2;
            const safeX = Math.max(half + 8, Math.min(window.innerWidth - half - 8, cx));
            tip.style.left = `${Math.round(safeX)}px`;
        }
    }

    function isMobileOrTablet() {
        return Boolean(
            window.matchMedia &&
            window.matchMedia("(max-width: 1024px), (hover: none), (pointer: coarse)").matches
        );
    }

    function showTip(el) {
        if (isMobileOrTablet()) return;
        const label = el.dataset.pwtTip;
        const kbd = el.dataset.pwtKbd || "";
        if (!label) return;
        activeTipTarget = el;
        renderTipContent(label, kbd);
        positionTip(el);
        tip.classList.add("is-visible");
        tip.setAttribute("aria-hidden", "false");
    }

    function hideTip() {
        if (tipShowTimer) {
            clearTimeout(tipShowTimer);
            tipShowTimer = null;
        }
        activeTipTarget = null;
        tip.classList.remove("is-visible");
        tip.setAttribute("aria-hidden", "true");
    }

    function bindShortcutTip(el, label, kbd) {
        if (!el) return;
        el.dataset.pwtTip = label;
        el.dataset.pwtKbd = kbd || "";
        // Remove native title so browser doesn't draw a duplicate slow tooltip
        if (el.hasAttribute("title")) el.removeAttribute("title");
        if (activeTipTarget === el && tip.classList.contains("is-visible")) {
            renderTipContent(label, kbd || "");
            positionTip(el);
        }
        if (el.dataset.pwtTipBound === "1") return;
        el.dataset.pwtTipBound = "1";
        el.addEventListener("pointerenter", (e) => {
            if (e.pointerType === "touch" || isMobileOrTablet()) return;
            if (tipShowTimer) clearTimeout(tipShowTimer);
            tipShowTimer = setTimeout(() => showTip(el), 90);
        });
        el.addEventListener("pointerleave", hideTip);
        el.addEventListener("pointerdown", hideTip);
        el.addEventListener("focus", () => {
            if (isMobileOrTablet()) return;
            showTip(el);
        });
        el.addEventListener("blur", hideTip);
    }

    window.pwtSetShortcutTip = bindShortcutTip;
    window.addEventListener("scroll", hideTip, { passive: true });
    window.addEventListener("resize", hideTip, { passive: true });

    // Attach site-wide shortcut tooltips
    function bindGlobalTips() {
        const menuBtn = document.querySelector(".nav-drawer-trigger");
        if (menuBtn) bindShortcutTip(menuBtn, "Menu", "Alt+M");

        document.querySelectorAll(".theme-switch, [data-theme-toggle]").forEach((btn) => {
            bindShortcutTip(btn, "Toggle theme", "Alt+T");
        });

        const homeSearch = document.getElementById("toolSearch");
        if (homeSearch) bindShortcutTip(homeSearch, "Search tools", "/");
    }

    bindGlobalTips();

    // Shortcut cheat-sheet modal (opened with ?)
    let modalOverlay = null;
    function getShortcutSections() {
        const sections = [
            {
                title: "Site Navigation",
                items: [
                    ["Toggle side menu", "Alt+M"],
                    ["Toggle dark / light theme", "Alt+T"],
                    ["Search tools", "/"],
                    ["Close menu or popup", "Esc"],
                    ["Show keyboard shortcuts", "?"]
                ]
            }
        ];
        if (Array.isArray(window.__pwtExtraShortcuts) && window.__pwtExtraShortcuts.length) {
            sections.unshift(...window.__pwtExtraShortcuts);
        }
        return sections;
    }

    function openShortcutModal() {
        if (!modalOverlay) {
            modalOverlay = document.createElement("div");
            modalOverlay.className = "pwt-kbd-modal-overlay";
            modalOverlay.setAttribute("role", "dialog");
            modalOverlay.setAttribute("aria-modal", "true");
            modalOverlay.setAttribute("aria-label", "Keyboard shortcuts");
            modalOverlay.addEventListener("click", (e) => {
                if (e.target === modalOverlay) closeShortcutModal();
            });
            document.body.appendChild(modalOverlay);
        }
        const sections = getShortcutSections();
        modalOverlay.innerHTML = "";
        const box = document.createElement("div");
        box.className = "pwt-kbd-modal";

        const head = document.createElement("div");
        head.className = "pwt-kbd-modal-head";
        const h3 = document.createElement("h3");
        h3.textContent = "Keyboard Shortcuts";
        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "pwt-kbd-modal-close";
        closeBtn.setAttribute("aria-label", "Close shortcuts");
        closeBtn.textContent = "×";
        closeBtn.addEventListener("click", closeShortcutModal);
        head.appendChild(h3);
        head.appendChild(closeBtn);
        box.appendChild(head);

        sections.forEach((sec) => {
            const wrap = document.createElement("div");
            wrap.className = "pwt-kbd-section";
            const st = document.createElement("p");
            st.className = "pwt-kbd-section-title";
            st.textContent = sec.title;
            wrap.appendChild(st);
            sec.items.forEach(([desc, keyText]) => {
                const row = document.createElement("div");
                row.className = "pwt-kbd-row";
                const d = document.createElement("span");
                d.textContent = desc;
                const combo = document.createElement("span");
                combo.className = "pwt-kbd-combo";
                const k = document.createElement("span");
                k.className = "pwt-kbd-key";
                k.textContent = keyText;
                combo.appendChild(k);
                row.appendChild(d);
                row.appendChild(combo);
                wrap.appendChild(row);
            });
            box.appendChild(wrap);
        });

        modalOverlay.appendChild(box);
        modalOverlay.classList.add("is-open");
    }

    function closeShortcutModal() {
        if (modalOverlay) modalOverlay.classList.remove("is-open");
    }

    function isEditableTarget(el) {
        if (!el) return false;
        const tag = (el.tagName || "").toLowerCase();
        if (tag === "input" || tag === "textarea" || tag === "select") {
            const type = (el.type || "").toLowerCase();
            if (tag === "input" && (type === "range" || type === "button" || type === "checkbox" || type === "radio")) {
                return false;
            }
            return true;
        }
        return Boolean(el.isContentEditable);
    }

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (modalOverlay && modalOverlay.classList.contains("is-open")) {
                closeShortcutModal();
                return;
            }
            const drawer = document.querySelector(".nav-drawer.is-open");
            if (drawer) {
                const closeBtn = drawer.querySelector(".nav-drawer-close");
                if (closeBtn) closeBtn.click();
            }
            return;
        }

        const key = (e.key || "").toLowerCase();

        // Alt+M: toggle side navigation menu
        if (e.altKey && !e.ctrlKey && !e.metaKey && key === "m") {
            e.preventDefault();
            const menuBtn = document.querySelector(".nav-drawer-trigger");
            const closeBtn = document.querySelector(".nav-drawer.is-open .nav-drawer-close");
            if (closeBtn) closeBtn.click();
            else if (menuBtn) menuBtn.click();
            return;
        }

        // Alt+T: toggle dark/light theme
        if (e.altKey && !e.ctrlKey && !e.metaKey && key === "t") {
            e.preventDefault();
            const themeBtn = document.querySelector(".theme-switch, [data-theme-toggle]");
            if (themeBtn) themeBtn.click();
            return;
        }

        if (e.ctrlKey || e.metaKey || e.altKey || isEditableTarget(e.target)) return;

        // ?: open shortcut cheat-sheet
        if (e.key === "?") {
            e.preventDefault();
            if (modalOverlay && modalOverlay.classList.contains("is-open")) closeShortcutModal();
            else openShortcutModal();
            return;
        }

        // /: focus search box (or open menu drawer search)
        if (e.key === "/") {
            const homeSearch = document.getElementById("toolSearch");
            if (homeSearch) {
                e.preventDefault();
                homeSearch.focus();
                homeSearch.select();
                return;
            }
            const menuBtn = document.querySelector(".nav-drawer-trigger");
            if (menuBtn) {
                e.preventDefault();
                menuBtn.click();
                setTimeout(() => {
                    const ds = document.querySelector(".nav-drawer-search, .nav-drawer input[type='search'], .nav-drawer input[type='text']");
                    if (ds) ds.focus();
                }, 120);
            }
        }
    });
}

function initToolsPage() {
    normalizeCleanUrl();
    preventClicksAfterTextSelection();
    removeHeaderToolsMenu();
    buildBrandLink();
    upgradeThemeSwitchIcons();
    ensureLanguageSelector();
    initNavDrawer();
    buildToolsMenu();
    buildGlobalFaq();
    buildToolsFooter();
    initModernSelects();
    initGlobalDropOverlay();
    initPersistentResizeHandles();
    initGlobalKeyboardShortcuts();
    initHeaderScrollBehavior();
    initFloatingScrollButton();
    collectTranslatableNodes(document.body);
    scheduleLanguageApply();
    observeTranslations();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initToolsPage);
} else {
    initToolsPage();
}





