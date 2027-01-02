const TOOL_LINKS = [
    {
        "label":  "Home",
        "file":  "index.html"
    },
    {
        "label":  "Video Tags Finder",
        "file":  "bulk.html"
    },
    {
        "label":  "Video Thumbnail Device Preview",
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
        "label":  "Media Volume Booster",
        "file":  "audio-volume-booster.html"
    },
    {
        "label":  "Audio Bass Booster",
        "file":  "audio-bass-booster.html"
    },
    {
        "label":  "Video Trimmer & Merger",
        "file":  "video-trimmer.html"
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
    },
    {
        "label":  "QR Code Generator",
        "file":  "qr-code-generator.html"
    },
    {
        "label":  "Grammar Checker",
        "file":  "grammar-checker.html"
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
        test: (label) => /(video|audio|media|volume|bass|player|trimmer|merger|speed changer)/i.test(label)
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
        test: (label) => /(json|regex|base64|case|find and replace|tags finder|grammar)/i.test(label)
    },
    {
        key: "utility",
        title: "Utility and Calculators",
        icon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-wrench"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
        test: (label) => /(calculator|ip|internet speed test|uuid|password|qr)/i.test(label)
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

const LANGUAGE_DISPLAY_NAMES = {
    en: ["English", "English"],
    af: ["Afrikaans", "Afrikaans"],
    sq: ["Shqip", "Albanian"],
    am: ["አማርኛ", "Amharic"],
    ar: ["العربية", "Arabic"],
    hy: ["Հայերեն", "Armenian"],
    az: ["Azərbaycan", "Azerbaijani"],
    eu: ["Euskara", "Basque"],
    be: ["Беларуская", "Belarusian"],
    bn: ["বাংলা", "Bengali"],
    bs: ["Bosanski", "Bosnian"],
    bg: ["Български", "Bulgarian"],
    ca: ["Català", "Catalan"],
    ceb: ["Cebuano", "Cebuano"],
    ny: ["Chichewa", "Chichewa"],
    zh: ["中文", "Chinese"],
    co: ["Corsu", "Corsican"],
    hr: ["Hrvatski", "Croatian"],
    cs: ["Čeština", "Czech"],
    da: ["Dansk", "Danish"],
    nl: ["Nederlands", "Dutch"],
    eo: ["Esperanto", "Esperanto"],
    et: ["Eesti", "Estonian"],
    tl: ["Tagalog", "Filipino"],
    fi: ["Suomi", "Finnish"],
    fr: ["Français", "French"],
    fy: ["Frysk", "Western Frisian"],
    gl: ["Galego", "Galician"],
    ka: ["ქართული", "Georgian"],
    de: ["Deutsch", "German"],
    el: ["Ελληνικά", "Greek"],
    gu: ["ગુજરાતી", "Gujarati"],
    ht: ["Kreyòl Ayisyen", "Haitian Creole"],
    ha: ["Hausa", "Hausa"],
    haw: ["ʻŌlelo Hawaiʻi", "Hawaiian"],
    he: ["עברית", "Hebrew"],
    hi: ["हिन्दी", "Hindi"],
    hmn: ["Hmoob", "Hmong"],
    hu: ["Magyar", "Hungarian"],
    is: ["Íslenska", "Icelandic"],
    ig: ["Igbo", "Igbo"],
    id: ["Bahasa Indonesia", "Indonesian"],
    ga: ["Gaeilge", "Irish"],
    it: ["Italiano", "Italian"],
    ja: ["日本語", "Japanese"],
    jv: ["Basa Jawa", "Javanese"],
    kn: ["ಕನ್ನಡ", "Kannada"],
    kk: ["Қазақша", "Kazakh"],
    km: ["ខ្មែរ", "Khmer"],
    ko: ["한국어", "Korean"],
    ku: ["Kurdî", "Kurdish"],
    ky: ["Кыргызча", "Kyrgyz"],
    lo: ["ລາວ", "Lao"],
    la: ["Latina", "Latin"],
    lv: ["Latviešu", "Latvian"],
    lt: ["Lietuvių", "Lithuanian"],
    lb: ["Lëtzebuergesch", "Luxembourgish"],
    mk: ["Македонски", "Macedonian"],
    mg: ["Malagasy", "Malagasy"],
    ms: ["Bahasa Melayu", "Malay"],
    ml: ["മലയാളം", "Malayalam"],
    mt: ["Malti", "Maltese"],
    mi: ["Te Reo Māori", "Maori"],
    mr: ["मराठी", "Marathi"],
    mn: ["Монгол", "Mongolian"],
    my: ["မြန်မာ", "Burmese"],
    ne: ["नेपाली", "Nepali"],
    no: ["Norsk", "Norwegian"],
    or: ["ଓଡ଼ିଆ", "Odia"],
    ps: ["پښتو", "Pashto"],
    fa: ["فارسی", "Persian"],
    pl: ["Polski", "Polish"],
    pt: ["Português", "Portuguese"],
    pa: ["ਪੰਜਾਬੀ", "Punjabi"],
    ro: ["Română", "Romanian"],
    ru: ["Русский", "Russian"],
    sm: ["Gagana Sāmoa", "Samoan"],
    gd: ["Gàidhlig", "Scottish Gaelic"],
    sr: ["Српски", "Serbian"],
    st: ["Sesotho", "Sesotho"],
    sn: ["ChiShona", "Shona"],
    sd: ["سنڌي", "Sindhi"],
    si: ["සිංහල", "Sinhala"],
    sk: ["Slovenčina", "Slovak"],
    sl: ["Slovenščina", "Slovenian"],
    so: ["Soomaali", "Somali"],
    es: ["Español", "Spanish"],
    su: ["Basa Sunda", "Sundanese"],
    sw: ["Kiswahili", "Swahili"],
    sv: ["Svenska", "Swedish"],
    tg: ["Тоҷикӣ", "Tajik"],
    ta: ["தமிழ்", "Tamil"],
    te: ["తెలుగు", "Telugu"],
    th: ["ไทย", "Thai"],
    tr: ["Türkçe", "Turkish"],
    uk: ["Українська", "Ukrainian"],
    ur: ["اردو", "Urdu"],
    uz: ["Oʻzbekcha", "Uzbek"],
    vi: ["Tiếng Việt", "Vietnamese"],
    cy: ["Cymraeg", "Welsh"],
    xh: ["isiXhosa", "Xhosa"],
    yi: ["ייִדיש", "Yiddish"],
    yo: ["Yorùbá", "Yoruba"],
    zu: ["isiZulu", "Zulu"]
};

function getLanguageName(code) {
    const normalized = (code || "").toLowerCase();
    const mapped = LANGUAGE_DISPLAY_NAMES[normalized];
    if (mapped && mapped[0]) return mapped[0];
    try {
        const nativeDisplay = new Intl.DisplayNames([normalized], { type: "language" });
        const nativeName = nativeDisplay.of(normalized);
        if (nativeName && nativeName.toLowerCase() !== normalized) return nativeName;
    } catch (_) {
        // fallback
    }
    try {
        const englishDisplay = new Intl.DisplayNames([DEFAULT_LANGUAGE], { type: "language" });
        const engName = englishDisplay.of(normalized);
        if (engName && engName.toLowerCase() !== normalized) return engName;
    } catch (_) {
        // fallback
    }
    return normalized;
}

function getEnglishLanguageName(code) {
    const normalized = (code || "").toLowerCase();
    const mapped = LANGUAGE_DISPLAY_NAMES[normalized];
    if (mapped && mapped[1]) return mapped[1];
    try {
        const display = new Intl.DisplayNames([DEFAULT_LANGUAGE], { type: "language" });
        const engName = display.of(normalized);
        if (engName && engName.toLowerCase() !== normalized) return engName;
    } catch (_) {
        // fallback
    }
    return normalized;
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
    return `${lang}::${String(source || "").trim()}`;
}

function getCachedTranslation(lang, source) {
    if (lang === DEFAULT_LANGUAGE) return source;
    return translationCache[getCacheKey(lang, source)] || "";
}

function setCachedTranslation(lang, source, translated) {
    if (!translated || !translated.trim()) return;
    translationCache[getCacheKey(lang, source)] = translated.trim();
}

function applyWithOuterSpace(source, translated) {
    if (!translated) return source;
    const leadMatch = String(source).match(/^\s*/);
    const trailMatch = String(source).match(/\s*$/);
    const lead = leadMatch ? leadMatch[0] : "";
    const trail = trailMatch ? trailMatch[0] : "";
    return `${lead}${translated.trim()}${trail}`;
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

const ORIGINAL_DOC_TITLE = document.title;

async function applyTranslatedLanguage(targetLanguage, { incremental = false } = {}) {
    const sources = new Set();
    TEXT_NODE_SOURCES.forEach((source, node) => {
        if (!node.isConnected) return;
        const trimmed = String(source || "").trim();
        if (trimmed && !getCachedTranslation(targetLanguage, trimmed)) sources.add(trimmed);
    });
    ATTR_SOURCES.forEach((attrs, el) => {
        if (!el.isConnected) return;
        Object.values(attrs).forEach((source) => {
            const trimmed = String(source || "").trim();
            if (trimmed && !getCachedTranslation(targetLanguage, trimmed)) sources.add(trimmed);
        });
    });
    if (ORIGINAL_DOC_TITLE && !getCachedTranslation(targetLanguage, ORIGINAL_DOC_TITLE)) {
        sources.add(ORIGINAL_DOC_TITLE.trim());
    }

    const sourceList = Array.from(sources);
    const overlay = incremental ? null : ensureTranslationProgressUI();
    const taskId = incremental ? activeTranslationTask : ++activeTranslationTask;
    let done = 0;
    const total = sourceList.length;
    if (overlay && total > 0) {
        showTranslationProgress(overlay, done, total, targetLanguage);
    }

    const applyCachedToDom = () => {
        const wasApplying = isApplyingTranslation;
        isApplyingTranslation = true;
        try {
            TEXT_NODE_SOURCES.forEach((source, node) => {
                if (!node.isConnected) return;
                const translated = getCachedTranslation(targetLanguage, source);
                if (!translated) return;
                const nextVal = applyWithOuterSpace(source, translated);
                if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
            });
            ATTR_SOURCES.forEach((attrs, el) => {
                if (!el.isConnected) return;
                Object.entries(attrs).forEach(([attr, source]) => {
                    const translated = getCachedTranslation(targetLanguage, source);
                    if (!translated) return;
                    if (el.getAttribute(attr) !== translated) el.setAttribute(attr, translated);
                });
            });
            if (ORIGINAL_DOC_TITLE) {
                const titleTrans = getCachedTranslation(targetLanguage, ORIGINAL_DOC_TITLE);
                if (titleTrans && document.title !== titleTrans) document.title = titleTrans;
            }
        } finally {
            isApplyingTranslation = wasApplying;
        }
    };

    const concurrency = 14;
    let cursor = 0;
    async function worker() {
        while (cursor < sourceList.length) {
            if (!incremental && activeTranslationTask !== taskId) return;
            const idx = cursor++;
            const source = sourceList[idx];
            await translateText(source, targetLanguage);
            done += 1;
            if (overlay && activeTranslationTask === taskId) {
                showTranslationProgress(overlay, done, total, targetLanguage);
            }
            if (done % 24 === 0 && getSavedLanguage() === targetLanguage) {
                applyCachedToDom();
                saveTranslationCache();
            }
        }
    }

    const workerCount = Math.max(1, Math.min(concurrency, sourceList.length));
    if (sourceList.length > 0) {
        await Promise.all(Array.from({ length: workerCount }, () => worker()));
    }
    if (!incremental && activeTranslationTask !== taskId) return;
    if (getSavedLanguage() !== targetLanguage) return;

    applyCachedToDom();
    saveTranslationCache();
    if (overlay && activeTranslationTask === taskId) {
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
    isApplyingTranslation = true;
    const overlay = ensureTranslationProgressUI();
    try {
        restoreDefaultLanguage();
        collectTranslatableNodes(document.body);
        if (lang === DEFAULT_LANGUAGE) {
            activeTranslationTask += 1;
            if (ORIGINAL_DOC_TITLE) document.title = ORIGINAL_DOC_TITLE;
            await applyBrandLanguage(lang);
            hideTranslationProgress(overlay);
            return;
        }
        await applyTranslatedLanguage(lang, { incremental: false });
        if (getSavedLanguage() === lang) {
            await applyBrandLanguage(lang);
        }
    } finally {
        isApplyingTranslation = false;
    }
}

function observeTranslations() {
    if (translationObserver) return;
    translationObserver = new MutationObserver((mutations) => {
        if (isApplyingTranslation) return;
        const activeLang = getSavedLanguage();
        let changed = false;
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === Node.ELEMENT_NODE && node.closest?.(".translation-progress, .language-wrap")) return;
                collectTranslatableNodes(node);
                changed = true;
            });
            if (mutation.type === "characterData" && mutation.target) {
                const t = mutation.target;
                const parent = t.parentElement;
                if (parent && parent.closest?.(".translation-progress, .language-wrap")) return;
                if (activeLang !== DEFAULT_LANGUAGE) {
                    const currentVal = t.nodeValue || "";
                    const prevSource = TEXT_NODE_SOURCES.get(t);
                    const prevTrans = prevSource ? getCachedTranslation(activeLang, prevSource) : "";
                    const prevExpected = prevTrans ? applyWithOuterSpace(prevSource, prevTrans) : "";
                    if (currentVal && currentVal !== prevExpected && shouldTranslateString(currentVal)) {
                        TEXT_NODE_SOURCES.set(t, currentVal);
                        changed = true;
                    }
                } else {
                    collectTranslatableNodes(t);
                }
            }
        });
        if (!changed || activeLang === DEFAULT_LANGUAGE || translationMutationQueued) return;
        translationMutationQueued = true;
        setTimeout(async () => {
            translationMutationQueued = false;
            const lang = getSavedLanguage();
            if (lang === DEFAULT_LANGUAGE || isApplyingTranslation) return;
            await applyTranslatedLanguage(lang, { incremental: true });
            await applyBrandLanguage(lang);
        }, 180);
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
    "grammar-checker.html": [
        "<code>Ctrl/Cmd + Enter</code> (or <code>G</code>): Check grammar and spelling.",
        "<code>F</code>: Fix all detected non-overlapping issues.",
        "<code>C</code>: Copy current text.",
        "<code>D</code>: Download checked text as TXT."
    ],
    "speed.html": [
        "<code>Enter</code>: Start speed test when no input field is focused."
    ],
    "convert.html": [
        "<code>Esc</code>: Close open format and volume panels quickly."
    ],
    "audio-bass-booster.html": [
        "<code>Space</code> / <code>K</code>: Play or pause preview with smooth fade.",
        "<code>←</code> / <code>→</code> (or <code>J</code> / <code>L</code>): Seek backward or forward 5 seconds.",
        "<code>P</code> / <code>N</code>: Previous or next song in the playlist.",
        "<code>M</code>: Mute or unmute audio.",
        "<code>Shift + ↑</code> / <code>Shift + ↓</code>: Raise or lower volume.",
        "<code>R</code>: Cycle repeat mode (Off, Repeat All, Repeat One).",
        "<code>B</code>: Toggle between Boosted and Original sound."
    ]
};

const FAQ_CONTENT_BY_TOOL = {
    "ai-background-remover.html": [
        { q: "How do I remove the background from an image online for free?", a: "<p>Upload a JPG, PNG, or WebP photo using drag-and-drop or the file picker. The tool runs locally in your browser to detect the foreground subject and isolate it cleanly. Preview the cutout on a transparent checkerboard or solid background color, adjust any settings, and download a crisp transparent PNG with no watermark.</p>" },
        { q: "Are my photos uploaded to a server or kept private?", a: "<p>Your images stay on your device. Background removal runs client-side inside your web browser, so sensitive portraits, ID photos, and unreleased product shots are never uploaded to third-party servers.</p>" },
        { q: "Which image types work best with AI Background Remover?", a: "<p>Clear subjects with distinct edges, such as portraits, products, logos, cars, and pets, produce the cleanest cutouts. High-resolution images with good lighting and contrast between subject and background yield sharper hair, fur, and shadow boundaries than heavily compressed or dark photos.</p>" },
        { q: "What output format do I get after removing the background?", a: "<p>Exports are saved as transparent <strong>PNG</strong> files, which preserve full alpha transparency for pasting onto YouTube thumbnails, e-commerce listings, slides, social media designs, or websites. You can also preview against custom solid backgrounds before exporting.</p>" },
        { q: "Can I use this background remover for e-commerce product photos and thumbnails?", a: "<p>Yes. It is ideal for isolating products for Amazon, Shopify, Etsy, and Flipkart white-background listings, as well as cutting out faces and objects for YouTube thumbnails, profile pictures, and stickers.</p>" },
        { q: "Why is part of the subject missing or the background still visible?", a: "<p>Subjects that blend closely into the background color, motion blur, or complex transparent objects (like glass or water) can confuse edge detection. Try a higher-resolution, brighter photo with stronger subject contrast, or crop closer to the main subject before running again.</p>" },
        { q: "Does AI Background Remover work on mobile phones and tablets?", a: "<p>Yes. It works on modern iOS Safari and Android Chrome browsers. Because image processing uses device memory, very large photos finish faster on desktop or newer phones with extra free RAM.</p>" },
        { q: "Is there a watermark, signup, or daily image limit?", a: "<p>No. You can remove backgrounds for free with no account required, no watermark added to exports, and no subscription paywall.</p>" }
    ],
    "aspect-ratio-calculator.html": [
        { q: "How do I calculate an aspect ratio online?", a: "<p>Enter your original width and height (<code>W1</code> and <code>H1</code>), or pick a common preset like <code>16:9</code>, <code>9:16</code>, <code>4:3</code>, <code>1:1</code>, or <code>21:9</code>. Then enter either your target width (<code>W2</code>) or target height (<code>H2</code>) to instantly calculate the exact proportional dimension without stretching or cropping.</p>" },
        { q: "What are the most common aspect ratios for YouTube, Instagram, and TikTok?", a: "<ul><li><strong>16:9</strong> (1920×1080, 1280×720, 3840×2160): YouTube videos, thumbnails, TVs, and presentations.</li><li><strong>9:16</strong> (1080×1920): YouTube Shorts, Instagram Reels, TikTok, and Stories.</li><li><strong>4:5</strong> (1080×1350): Instagram portrait feed posts.</li><li><strong>1:1</strong> (1080×1080): Square posts, avatars, and album covers.</li><li><strong>4:3 / 3:2</strong>: Classic displays, tablets, and DSLR photography.</li></ul>" },
        { q: "What is the difference between aspect ratio and resolution?", a: "<p><strong>Aspect ratio</strong> is the proportional relationship between width and height (for example <code>16:9</code>). <strong>Resolution</strong> is the exact pixel count (for example <code>1920×1080</code> or <code>3840×2160</code>). Two images can share the same aspect ratio while having very different resolutions.</p>" },
        { q: "How do I resize an image or video without distortion?", a: "<p>Always keep the aspect ratio locked. Calculate the missing dimension here, then pass the exact width and height into our Image Resizer or video editor so faces, logos, and text stay properly proportioned.</p>" },
        { q: "Why do decimal pixel values appear when scaling?", a: "<p>Some target widths do not divide evenly by the original ratio. For sharp web graphics and video encoders (especially H.264/MP4), round the final width and height to the nearest <strong>even integer</strong> to prevent soft edges or encoder errors.</p>" },
        { q: "Can I preview how an aspect ratio actually looks?", a: "<p>Yes. The live visual preview scales dynamically as you adjust values, and you can press fullscreen preview to inspect framing for thumbnails, banners, monitors, or ultrawide screens.</p>" },
        { q: "Does this aspect ratio calculator work on mobile and offline?", a: "<p>Yes. All calculations run instantly in JavaScript right in your browser with zero server requests, so it is fast on phones, tablets, and desktops, even on slow connections.</p>" }
    ],
    "audio-bass-booster.html": [
        { q: "How do I bass boost an MP3 or song online for free?", a: "<p>Drag and drop one or multiple audio or video files (MP3, WAV, M4A, AAC, FLAC, OGG, or MP4) into the tool. Press Play on the spinning vinyl preview, adjust the <strong>Bass Boost</strong> slider or click a preset (Flat, Light, Standard, Heavy, Extreme), choose your output format, and click <strong>Download Boosted Audio</strong>.</p>" },
        { q: "Does boosting bass reduce or bury the singer's voice?", a: "<p>No. Audio Bass Booster uses a studio-grade <strong>split-band Linkwitz-Riley (LR4, 24 dB/oct)</strong> crossover that isolates low frequencies from vocals and midrange instruments. The bass compressor acts <strong>only on the bass band</strong> while keeping vocals at full original loudness, no global volume drop and no kick-triggered ducking.</p>" },
        { q: "Can I hear the bass boost live before downloading?", a: "<p>Yes. Playback runs in real time through the split-band Web Audio engine with a transparent safety limiter. Move the Bass Boost slider or switch the Cutoff Frequency while listening, and click <strong>Boosted / Original</strong> anytime for a true dry/wet A/B comparison against the original audio.</p>" },
        { q: "Which Cutoff Frequency should I choose (60 Hz, 120 Hz, 180 Hz, or 240 Hz)?", a: "<ul><li><strong>60 Hz</strong>: Deep sub-bass rumble, trap beats, and 808 kicks (keeps all vocals untouched).</li><li><strong>120 Hz</strong>: Tight, punchy kick drums and electronic dance music.</li><li><strong>180 Hz (Standard)</strong>: Balanced, warm bass recommended for most songs, Bollywood/pop, and car audio.</li><li><strong>240 Hz</strong>: Thicker low-midrange warmth for older recordings or small phone/laptop speakers.</li></ul>" },
        { q: "How does this tool boost bass without distortion or clipping?", a: "<p>Every track uses a phase-coherent 24 dB/oct split-band crossover with a <strong>bass-only compressor</strong> and a transparent <code>-1.5 dB</code> master safety peak limiter. This delivers heavy, punchy low end without clipping or crushing vocals, and the exact same engine runs on MP3, WAV, and M4A exports.</p>" },
        { q: "How do I turn Smooth Song Transition on or off?", a: "<p>Use the <strong>Smooth Song Transition</strong> toggle pill located right beside the <strong>Extreme (+20.0 dB)</strong> preset button. It is on by default for seamless equal-power crossfades when songs end or when switching tracks from the playlist; turn it off anytime for instant track switching. Your choice stays saved across reloads.</p>" },
        { q: "Does the playlist save my songs, volume, and settings when I reload?", a: "<p>Yes. Your uploaded playlist queue, drag-and-drop track order, last played song, bass boost percentage/dB, cutoff frequency, repeat mode, volume, Smooth Song Transition setting, and playlist dropdown state stay saved locally in your browser via IndexedDB and localStorage.</p>" },
        { q: "Which export format is best: MP3, WAV, or M4A?", a: "<p><strong>MP3</strong> works universally on phones, car stereos, Bluetooth speakers, and media players. <strong>WAV</strong> exports fastest with uncompressed lossless studio quality (larger file size). <strong>M4A (AAC)</strong> balances compact size with crisp modern audio fidelity.</p>" },
        { q: "Are my songs uploaded to a server?", a: "<p>No. All playback, split-band bass filtering, vinyl tonearm animation, crossfading, and file rendering run 100% locally inside your browser. Your music files are never uploaded anywhere and stay completely private.</p>" },
        { q: "Can I use Audio Bass Booster on mobile and tablet with Bluetooth earbuds?", a: "<p>Yes. Tap the vinyl record to play/pause with smooth volume fading (zero pause pop on Bluetooth earbuds), single-tap any song in the queue to switch tracks, use the slider lock icon to prevent accidental bass changes while scrolling, and enjoy clean responsive controls across phones and tablets.</p>" }
    ],
    "audio-volume-booster.html": [
        { q: "How do I increase the volume of an audio file online for free?", a: "<p>Upload your quiet audio or video file (MP3, WAV, M4A, AAC, FLAC, OGG, or MP4), select your desired volume gain percentage, preview the result if available, and export the louder file directly from your browser.</p>" },
        { q: "How much should I boost quiet audio without distortion?", a: "<p>Start around <strong>125%–150%</strong> (+2 to +3.5 dB) for podcasts, lectures, and voice notes, or <strong>150%–200%</strong> for very quiet recordings. Boosting beyond 250%–300% can raise background hiss or introduce clipping on loud peaks.</p>" },
        { q: "Why does boosting volume sometimes make audio crackle or clip?", a: "<p>When digital peaks exceed <code>0 dBFS</code>, waveforms flatten and sound harsh. Keep gain moderate, lower it slightly if drums or vocals distort, and prefer exporting to WAV or high-bitrate MP3/M4A.</p>" },
        { q: "What audio and video formats are supported?", a: "<p>You can load common audio files like MP3, WAV, M4A, AAC, FLAC, and OGG, as well as video containers like MP4 and WebM to extract and amplify quiet audio tracks.</p>" },
        { q: "Are my audio recordings kept private?", a: "<p>Yes. Processing runs locally inside your browser whenever supported, so private voice memos, meetings, interviews, and music tracks do not leave your device.</p>" },
        { q: "Is this tool useful for quiet YouTube videos, podcasts, and lectures?", a: "<p>Yes. It is designed to fix soft smartphone recordings, whisper-quiet classroom lectures, screen recordings, and low-volume background music before uploading or sharing.</p>" },
        { q: "Can I boost audio volume on mobile?", a: "<p>Yes. It works in modern mobile browsers on Android and iOS. For very long recordings or multi-hundred-megabyte files, desktop browsers process faster due to larger available memory.</p>" }
    ],
    "avif-to-png.html": [
        { q: "How do I convert AVIF to PNG online for free?", a: "<p>Drag and drop your <code>.avif</code> image (or select it from your device), wait for instant browser decoding, preview the result, and download a standard <code>.png</code> file that opens everywhere.</p>" },
        { q: "Why convert AVIF images to PNG?", a: "<p>While AVIF offers tiny web file sizes, many older image editors, presentation tools, upload portals, WordPress themes, and Windows/Mac apps still reject <code>.avif</code> files. PNG provides universal compatibility and lossless visual quality.</p>" },
        { q: "Does converting AVIF to PNG reduce image quality or lose transparency?", a: "<p>No. PNG is a lossless format and preserves full alpha-channel transparency, crisp edges, and exact color fidelity from the decoded AVIF image. Because PNG is lossless, the output file size is typically larger than the original AVIF.</p>" },
        { q: "Why is my PNG file larger than the original AVIF?", a: "<p>AVIF uses modern lossy/HEIF-style compression tailored for small downloads, whereas PNG stores lossless pixel data. Larger file size is completely normal when converting from a highly compressed format to lossless PNG.</p>" },
        { q: "Are my AVIF images uploaded to a server?", a: "<p>No. Decoding and PNG encoding run 100% locally in your browser using HTML5 Canvas, so your images stay completely private on your device.</p>" },
        { q: "What if an AVIF image fails to open or looks blank?", a: "<p>Verify your browser is up to date (Chrome, Edge, Firefox, and Safari 16+ natively decode AVIF). Animated AVIF sequences or corrupted downloads may not decode properly, re-saving or updating your browser usually resolves it.</p>" },
        { q: "Can I convert AVIF to PNG on iPhone and Android?", a: "<p>Yes. Modern mobile browsers decode AVIF directly, letting you quickly turn saved web images into PNGs ready for editing or sharing.</p>" }
    ],
    "base64-encoder-decoder.html": [
        { q: "How do I encode or decode Base64 text online?", a: "<p>Paste plain text into the input box and click <strong>Encode</strong> to convert it into a Base64 string, or paste a Base64 string and click <strong>Decode</strong> to recover the original UTF-8 text. Copy the output in one click.</p>" },
        { q: "Does this Base64 tool support UTF-8, emojis, and non-English text?", a: "<p>Yes. Unlike basic <code>btoa()</code>/<code>atob()</code> snippets that throw errors on Unicode characters, this tool properly handles UTF-8 text including emojis, accented characters, Hindi, Arabic, Chinese, Japanese, and symbols.</p>" },
        { q: "What is Base64 commonly used for in web development?", a: "<p>Developers use Base64 to safely transmit binary or special-character data over text-based protocols, including HTTP Basic Auth headers, JWT token payloads, email MIME attachments, JSON APIs, and inline CSS/HTML data URIs (<code>data:image/png;base64,...</code>).</p>" },
        { q: "Is Base64 encryption or safe for hiding passwords?", a: "<p><strong>No.</strong> Base64 is strictly an encoding format, not encryption. Anyone can decode a Base64 string instantly with zero key. Never store plaintext secrets or passwords in Base64 expecting security, use proper encryption or hashing (such as SHA-256/bcrypt/Argon2).</p>" },
        { q: "Why does Base64 often end with = or ==?", a: "<p>Base64 encodes data in 3-byte (24-bit) chunks mapped into 4 ASCII characters. When input length is not divisible by 3, one or two <code>=</code> padding characters are appended so decoders know the exact original byte count.</p>" },
        { q: "Why did my Base64 string fail to decode?", a: "<p>Check for missing characters, accidental whitespace or line breaks, missing <code>=</code> padding, or URL-safe Base64 characters (<code>-</code> and <code>_</code> instead of <code>+</code> and <code>/</code>). Fixing those usually restores clean decoding.</p>" },
        { q: "Is the text I paste kept private?", a: "<p>Yes. All encoding and decoding execute purely inside your browser memory with zero network uploads or logging, making it safe for local debugging and developer workflows.</p>" }
    ],
    "birthdate-calculator.html": [
        { q: "How do I calculate my exact age from my birthdate?", a: "<p>Select your date of birth (and optionally a custom target/as-of date). The calculator instantly displays your exact age broken down into <strong>years, months, days</strong>, along with total months, total weeks, total days, and a countdown to your next birthday.</p>" },
        { q: "Does the birthdate calculator account for leap years?", a: "<p>Yes. Calendar math properly accounts for 28-, 29-, 30-, and 31-day months as well as February 29 leap-year birthdays so your day count stays accurate.</p>" },
        { q: "Can I calculate age on a past or future date?", a: "<p>Yes. Change the reference/target date field to find how old someone was on a historical date, how old they will be at retirement or a future event, or the exact age difference between two milestones.</p>" },
        { q: "How accurate is this tool for official forms, exams, and job applications?", a: "<p>It computes standard Gregorian calendar elapsed age using the exact month lengths of your date range. Always double-check whether an official form counts age inclusively or strictly as completed years.</p>" },
        { q: "What happens if someone is born on February 29 (Leap Day)?", a: "<p>Leap-year birthdays are handled accurately when counting total days. In non-leap years, next-birthday countdowns align with standard February/March rollovers.</p>" },
        { q: "Is my date of birth stored or sent anywhere?", a: "<p>No. Every calculation happens locally inside your browser, your birthdate is never transmitted to a server or saved online.</p>" },
        { q: "Can I use the Birthdate Calculator on mobile?", a: "<p>Yes. It works smoothly on Android and iOS browsers using your phone's native date picker for quick input.</p>" }
    ],
    "bulk.html": [
        { q: "How do I find YouTube tags from any video URL?", a: "<p>Paste a YouTube video URL (standard <code>youtube.com/watch?v=...</code>, <code>youtu.be/...</code>, or Shorts link) and fetch the video's publicly embedded keyword tags. Review them cleanly and copy individual tags or the entire comma-separated list in one click.</p>" },
        { q: "Why do some YouTube videos show no tags?", a: "<p>Adding tags on YouTube is optional. Many creators skip tags completely or rely primarily on their title, thumbnail, description, and spoken captions for discovery. If no tags were set on a video, none can be returned.</p>" },
        { q: "Do YouTube tags still help with YouTube SEO?", a: "<p>Tags play a supporting role, especially for common misspellings, alternate phrasing, and niche product/model names. However, YouTube emphasizes <strong>title, thumbnail click-through rate, viewer retention, and descriptions</strong> as the primary ranking signals.</p>" },
        { q: "How many tags should I add to my YouTube video?", a: "<p>YouTube limits the total tags field to <strong>500 characters</strong>. Aim for 8–15 highly relevant, specific keywords (starting with your exact main topic) instead of stuffing unrelated popular tags, which can hurt algorithmic targeting.</p>" },
        { q: "Can I copy tags directly into YouTube Studio?", a: "<p>Yes. Use the copy button to grab comma-separated tags formatted ready to paste directly into the Tags box inside YouTube Studio under Video Details → Show More.</p>" },
        { q: "Is using a YouTube Tag Finder safe and legal?", a: "<p>Yes. The tool only reads publicly visible video metadata for competitive keyword research and brainstorming. Always tailor tags to accurately describe your own video content.</p>" },
        { q: "Does it work on mobile phones and tablets?", a: "<p>Yes. Paste any link copied from the YouTube app to extract and copy tags right from your phone browser.</p>" }
    ],
    "case-converter.html": [
        { q: "How do I convert text case online for free?", a: "<p>Paste or type your text into the editor and click any of the 22 conversion buttons, including Sentence case, lower case, UPPER CASE, Capitalized Case, Title Case, snake_case, kebab-case, camelCase, PascalCase, Reverse Case, Remove Emoji, and Remove HTML. Click the same button again to jump back to your original text.</p>" },
        { q: "What is the difference between Title Case and Capitalized Case?", a: "<p>Capitalized Case capitalizes the first letter of every word. Title Case follows headline style by keeping short words like a, an, and, in, of, the, and to lowercase unless they appear at the beginning or end.</p>" },
        { q: "Can I resize the text editor and keep my preferred height?", a: "<p>Yes. Drag the small horizontal bar directly below the editor up or down to stretch it taller or shorter. Your preferred height stays saved even if you reload or reopen the tab. Double-click the bar to reset.</p>" },
        { q: "Does Case Converter include coding and naming styles?", a: "<p>Yes. You can instantly switch between snake_case, kebab-case, Train-Case, dot.case, path/case, space case, flatcase, UPPERFLATCASE, camelCase, PascalCase, and SCREAMING_SNAKE_CASE for file names, URLs, spreadsheets, and code.</p>" },
        { q: "Can I remove emojis or website code tags from pasted text?", a: "<p>Yes. Click Remove Emoji to strip emoji icons cleanly, or Remove HTML to clear out leftover web tags while keeping all your readable text intact.</p>" },
        { q: "Is my pasted text private or uploaded anywhere?", a: "<p>No. Everything runs completely privately right inside your browser on your own device. Your drafts, autosave, formatting, and word counts never leave your device.</p>" },
        { q: "Does this tool keep my punctuation, numbers, and line breaks?", a: "<p>Yes. Spacing, line breaks, numbers, and punctuation stay neatly preserved, while live counters track characters, characters without spaces, words, lines, paragraphs, and sentences.</p>" }
    ],
    "compress-image-2mb.html": [
        { q: "How do I compress an image to 2MB or less automatically?", a: "<p>Upload your JPG, PNG, or WebP photo. The tool automatically calculates the optimal compression quality (and gently adjusts dimensions only if needed) so the exported image lands cleanly <strong>under 2 MB</strong> while keeping visual sharpness high.</p>" },
        { q: "Why do websites require images under 2MB?", a: "<p>Government portals, job applications, university admission forms, passport/visa uploads, real estate listings, and email attachments frequently enforce strict 2MB upload limits to keep servers fast and storage manageable.</p>" },
        { q: "Will compressing an image to 2MB noticeably reduce quality?", a: "<p>Usually no. A 2MB file easily holds crisp, high-resolution photos. Smart iterative compression trims invisible redundancy first so faces, text, and fine details stay clear and readable.</p>" },
        { q: "What if my image is already smaller than 2MB?", a: "<p>You can still export a clean, optimized copy or keep your original file untouched if it already meets the website's upload limit.</p>" },
        { q: "Are my ID documents, photos, or certificates uploaded to a server?", a: "<p>No. Compression runs 100% locally inside your browser, private documents, signatures, and portraits never leave your device.</p>" },
        { q: "What if the output still misses a stricter limit like 500KB or 200KB?", a: "<p>For smaller targets, resize the image dimensions down first with our Image Resizer or lower quality inside our Compress JPG tool until it matches the portal's exact KB requirement.</p>" },
        { q: "Does it work on Android and iPhone cameras?", a: "<p>Yes. Modern phone photos are often 4–12 MB; upload directly from your gallery to shrink them under 2MB on mobile in seconds.</p>" }
    ],
    "compress-jpg.html": [
        { q: "How do I compress a JPG image online without losing quality?", a: "<p>Upload your JPEG/JPG photo, drag the <strong>Quality</strong> slider (75–85% is the sweet spot), optionally cap width/height for web use, preview the estimated output size, and download your smaller JPG instantly.</p>" },
        { q: "What is the best JPG quality setting for websites and SEO?", a: "<p>For web pages, blogs, and Core Web Vitals (LCP speed), <strong>75%–82% quality</strong> typically cuts file size by 50–75% with almost no visible difference. Use <strong>85%–92%</strong> for photography portfolios or print-bound exports.</p>" },
        { q: "Why does JPG compression improve SEO and page load speed?", a: "<p>Smaller images transfer dramatically faster on mobile networks, improving Largest Contentful Paint (LCP), reducing bounce rates, saving bandwidth, and helping pages rank better in Google search.</p>" },
        { q: "Does resizing help shrink large JPG photos even more?", a: "<p>Yes. A 4000×3000 phone photo rarely needs full width on a blog or website. Resizing it to <code>1200–1920px</code> wide combined with moderate JPG compression often reduces file size by 80–90%.</p>" },
        { q: "Are EXIF metadata and GPS location stripped?", a: "<p>Browser re-encoding naturally strips unnecessary camera metadata and GPS tags, both trimming extra kilobytes and protecting your location privacy when sharing photos publicly.</p>" },
        { q: "Are my JPG files uploaded to a remote server?", a: "<p>No. Compression executes entirely in your browser on your own device, zero uploads, zero watermarks, and instant downloads.</p>" },
        { q: "Should I use JPG or PNG for a photo?", a: "<p>Use <strong>JPG</strong> for photographs, real-world scenes, and gradients. Use <strong>PNG</strong> only for screenshots, sharp UI graphics, text overlays, logos, or images that need transparent backgrounds.</p>" }
    ],
    "compress-pdf.html": [
        { q: "How do I compress a PDF file online for free?", a: "<p>Upload your PDF document, select a compression level or quality setting, run optimization, compare the before/after file size, and download your smaller PDF ready for email or portal uploads.</p>" },
        { q: "How does PDF compression reduce file size?", a: "<p>PDF compression optimizes embedded images, removes redundant internal objects, and re-saves pages more efficiently. Image-heavy scanned PDFs shrink dramatically, while plain-text PDFs already tend to be compact.</p>" },
        { q: "Which compression level should I choose so text stays readable?", a: "<p>Start with <strong>medium / balanced</strong> compression and check text clarity at 100% zoom, especially on resumes, legal contracts, invoices, and scanned certificates. Only increase compression if the file still exceeds your upload limit.</p>" },
        { q: "Are confidential PDFs safe? Are files uploaded?", a: "<p>Yes. Optimization runs directly in your browser wherever supported, keeping resumes, bank statements, contracts, and tax documents private on your device.</p>" },
        { q: "Why didn't my PDF get much smaller?", a: "<p>PDFs that are already mostly vector text, fonts, or previously compressed images have very little extra data to strip. Scanned documents and photo-heavy slide decks see the largest reductions.</p>" },
        { q: "Can I merge and compress PDFs together?", a: "<p>Yes. Use our Merge PDF tool first to combine pages in the exact reading order, then compress the final combined PDF so it stays under your email or portal limit.</p>" },
        { q: "Does PDF compression work on mobile phones?", a: "<p>Yes. Modern Android and iOS browsers can compress standard-sized PDFs directly. For very large 50+ page scanned files, desktop browsers provide smoother performance.</p>" }
    ],
    "compress-png.html": [
        { q: "How do I compress a PNG image online for free?", a: "<p>Upload your <code>.png</code> file, optionally scale down width/height for web display, run metadata-free re-encoding, and download your optimized PNG while keeping sharp edges and transparency.</p>" },
        { q: "Does Compress PNG preserve transparent backgrounds?", a: "<p>Yes. Unlike JPG conversion, PNG preserves full alpha-channel transparency so logos, icons, stickers, UI assets, and cutouts stay cleanly transparent.</p>" },
        { q: "Why is my PNG still large after compressing?", a: "<p>PNG is lossless, so complex photographs or gradients with millions of colors naturally stay large in PNG format. For photos without transparency, switching to <strong>JPG</strong> or <strong>WebP</strong> shrinks file size dramatically.</p>" },
        { q: "When should I use PNG instead of JPG?", a: "<p>Choose PNG for logos, app icons, screenshots with crisp text, diagrams, flat illustrations, and any image requiring a transparent background.</p>" },
        { q: "Does metadata stripping help reduce PNG size?", a: "<p>Yes. Removing embedded software chunks, color profiles, and extra metadata shaves unnecessary bytes without altering a single visible pixel.</p>" },
        { q: "Are my PNG designs uploaded to a server?", a: "<p>No. Everything runs locally inside your browser, unreleased logos, UI mockups, and client screenshots stay completely private.</p>" },
        { q: "Does Compress PNG work on mobile?", a: "<p>Yes. You can quickly optimize screenshots and saved graphics directly from your phone or tablet browser.</p>" }
    ],
    "convert.html": [
        { q: "How do I convert video to audio (MP3, WAV, M4A) online for free?", a: "<p>Drag and drop your video file (MP4, MKV, MOV, WebM, AVI, and more), pick your output format (<strong>MP3</strong>, <strong>WAV</strong>, <strong>M4A</strong>, <strong>AAC</strong>, <strong>OGG</strong>, or <strong>FLAC</strong>), optionally tweak volume or bitrate, and click Convert to extract and download your audio.</p>" },
        { q: "Which audio format should I choose: MP3, WAV, M4A, or FLAC?", a: "<ul><li><strong>MP3</strong>: Universal compatibility on phones, car stereos, and speakers.</li><li><strong>M4A / AAC</strong>: Better efficiency and crisp sound at smaller file sizes (ideal for Apple &amp; mobile).</li><li><strong>WAV</strong>: Uncompressed studio-quality master for video editing or mixing.</li><li><strong>FLAC</strong>: Lossless compression with smaller size than WAV.</li></ul>" },
        { q: "Can I extract audio from large MP4, MKV, or MOV videos?", a: "<p>Yes. Conversion runs locally in your browser using client-side FFmpeg/WebAssembly, so you are not blocked by server upload limits. Actual max file size depends on your device's available RAM, desktop handles multi-hundred-MB videos fastest.</p>" },
        { q: "Are my videos uploaded to a server during conversion?", a: "<p>No. Audio extraction takes place locally inside your browser memory, keeping personal videos, recordings, and copyrighted projects completely private on your device.</p>" },
        { q: "What bitrate should I select for MP3?", a: "<p>Use <strong>128 kbps</strong> for podcasts and speech, <strong>192 kbps</strong> for balanced everyday music, or <strong>320 kbps</strong> for maximum MP3 fidelity.</p>" },
        { q: "Why is conversion slow or stuck on my device?", a: "<p>Client-side video decoding uses your CPU and RAM. Close heavy background tabs, try exporting a shorter clip, or switch to desktop Chrome/Edge if processing a very long HD/4K file on mobile.</p>" },
        { q: "Does it work on Android and iPhone?", a: "<p>Yes. Modern mobile browsers support extraction on short-to-medium clips; for hour-long podcasts or 4K videos, a laptop or desktop finishes much faster.</p>" }
    ],
    "favicon-generator.html": [
        { q: "How do I generate a favicon pack (ICO and PNG) from one image?", a: "<p>Upload a clean square logo or icon image (PNG, JPG, WebP, or SVG). The tool generates standard multi-size favicon PNG files and a combined <code>favicon.ico</code> directly in your browser, ready to drop into your website root folder.</p>" },
        { q: "Which favicon sizes are best for modern websites and browsers?", a: "<ul><li><strong>16×16 &amp; 32×32</strong>: Desktop browser tabs and bookmarks.</li><li><strong>48×48</strong>: Windows shortcuts and Google search results favicon display.</li><li><strong>180×180</strong>: Apple Touch Icon (iPhone/iPad home screen).</li><li><strong>192×192 &amp; 512×512</strong>: Android Chrome, PWAs, and app manifests.</li></ul>" },
        { q: "How do I add generated favicons to my HTML website?", a: "<p>Upload the files to your site root and add <code>&lt;link rel=&quot;icon&quot; href=&quot;/favicon.ico&quot;&gt;</code> plus PNG/Apple touch icon links inside your <code>&lt;head&gt;</code> tag. Remember to add a cache-busting query like <code>?v=2</code> when replacing an old icon.</p>" },
        { q: "Should I upload a square logo with padding?", a: "<p>Yes. Start with a high-resolution square source (at least <code>512×512px</code>) with a bold, simple shape. Fine text and tiny details disappear when shrunk down to <code>16×16px</code> browser tabs.</p>" },
        { q: "Does Google display my favicon in search results?", a: "<p>Google shows favicons that are square (1:1), crawlable, at least <code>48×48px</code> (or SVG), and linked cleanly in your homepage <code>&lt;head&gt;</code>. Keep it high-contrast and recognizable at tiny scale.</p>" },
        { q: "Are my brand logos uploaded to any server?", a: "<p>No. All PNG and ICO generation runs locally inside your browser, unreleased logos and brand assets stay strictly private.</p>" },
        { q: "Why isn't my new favicon showing up right away?", a: "<p>Browsers cache favicons aggressively. Do a hard refresh (<code>Ctrl + Shift + R</code>), open an incognito tab, or append <code>?v=2</code> to your icon <code>href</code> URL.</p>" }
    ],
    "find-replace-text.html": [
        { q: "How do I find and replace text online quickly?", a: "<p>Paste your text into the input editor, type the word or phrase to find, enter the replacement text, and view the live updated result along with the exact replacement count, ready to copy with one click.</p>" },
        { q: "Can I use this tool to delete unwanted words or characters in bulk?", a: "<p>Yes. Enter the unwanted word, symbol, or phrase in the <strong>Find</strong> box and leave the <strong>Replace</strong> box empty to strip every occurrence instantly.</p>" },
        { q: "Does it show how many replacements were made?", a: "<p>Yes. A live match/replace count updates as you type so you can confirm the exact number of edits before copying your cleaned text back.</p>" },
        { q: "How do I avoid replacing unintended partial matches?", a: "<p>Double-check your result preview and match count, for example, replacing <code>cat</code> could also affect <code>category</code>. Include surrounding spaces or use our Regex Tester with word boundaries (<code>\\bcat\\b</code>) for exact whole-word edits.</p>" },
        { q: "Can I edit code, CSV data, blog drafts, or subtitle files?", a: "<p>Yes. Plain text, HTML, Markdown, JSON, CSV rows, and SRT captions all work cleanly while preserving line breaks and formatting.</p>" },
        { q: "Is my text private and kept off servers?", a: "<p>Yes. All searching and replacing runs 100% locally in your browser with zero uploads or storage.</p>" },
        { q: "Does Find and Replace Text work on mobile?", a: "<p>Yes. Quickly bulk-edit captions, notes, and drafts right from your phone or tablet browser.</p>" }
    ],
    "image-resizer.html": [
        { q: "How do I resize an image to exact pixel dimensions online?", a: "<p>Upload your image (JPG, PNG, or WebP), enter your exact target width and height in pixels, choose your export format and quality, and download the resized file directly from your browser.</p>" },
        { q: "How do I resize an image without stretching or squishing it?", a: "<p>Keep the aspect ratio locked when changing width or height. If you need a totally different ratio (like 16:9 to 1:1), calculate proportional dimensions with our Aspect Ratio Calculator or crop cleanly first.</p>" },
        { q: "Which output format should I pick: JPG, PNG, or WebP?", a: "<ul><li><strong>JPG</strong>: Smallest compatible format for photos and thumbnails.</li><li><strong>PNG</strong>: Best for logos, screenshots, sharp text, and transparent backgrounds.</li><li><strong>WebP</strong>: Modern ultra-small format ideal for fast websites and Core Web Vitals.</li></ul>" },
        { q: "What are the recommended pixel sizes for YouTube, Instagram, and LinkedIn?", a: "<p><strong>YouTube Thumbnail:</strong> <code>1280×720</code> (16:9). <strong>Instagram Post:</strong> <code>1080×1080</code> or <code>1080×1350</code>. <strong>Reels/Shorts/TikTok:</strong> <code>1080×1920</code>. <strong>Web Hero Image:</strong> <code>1600–1920px</code> wide.</p>" },
        { q: "Does upscaling a tiny image make it sharper?", a: "<p>Enlarging a low-resolution image adds pixels but cannot recreate missing real detail, so it may look soft or blurry. Always start with the largest original image available and scale down when possible.</p>" },
        { q: "Are my images uploaded to a server?", a: "<p>No. Resizing and encoding run entirely in your browser on your device, no uploads, no accounts, and no watermarks.</p>" },
        { q: "Does Image Resizer work on mobile phones?", a: "<p>Yes. Resize camera photos straight from Android or iOS galleries before uploading to portals or social platforms.</p>" }
    ],
    "ip.html": [
        { q: "What is my public IP address and how do I check it?", a: "<p>Simply open this page and your public IPv4 and IPv6 addresses appear side by side automatically with transparent inside-box copy icons, so you can quickly view or copy your current network address.</p>" },
        { q: "What is the difference between IPv4 and IPv6?", a: "<p>IPv4 is the classic shorter format made of four dot-separated numbers. IPv6 is the newer longer format made of colon-separated letters and numbers so the internet never runs out of room for new phones, computers, and smart devices.</p>" },
        { q: "What is the difference between a public IP and a private home IP?", a: "<p>Your public IP is given to you by your internet or mobile provider and is visible to websites you visit. Your private home IP is only used inside your own Wi-Fi router so your phones, TVs, and laptops can talk to each other.</p>" },
        { q: "Can someone find my exact street address from my IP address?", a: "<p>No. A public IP only shows your internet provider and general area, such as your approximate city, state, postal area, and country. It never reveals your exact house address, name, or phone number.</p>" },
        { q: "Why does my IP address change when I restart my router or switch to mobile data?", a: "<p>Most broadband and mobile providers rotate public addresses automatically whenever you reconnect. Switching from Wi-Fi to 4G or 5G immediately assigns you a different mobile network address.</p>" },
        { q: "How do I check if my VPN or proxy is working?", a: "<p>Open this page before connecting your VPN, turn your VPN on, and tap Refresh IP. If your visible IP address, city, or country flag changes to your VPN location and the proxy status updates, your VPN is active.</p>" },
        { q: "Why is only IPv4 or only IPv6 showing?", a: "<p>Some internet providers, Wi-Fi routers, or VPN apps only use IPv4 or prefer IPv6. Seeing just one box filled simply means your current network only connects with that version publicly.</p>" }
    ],
    "json-formatter-validator.html": [
        { q: "How do I format and validate JSON online?", a: "<p>Paste raw or minified JSON into the editor to beautify (pretty-print with indentation), minify into a compact single line, or validate syntax. Any syntax error is flagged with its location so you can fix it immediately.</p>" },
        { q: "What are the most common JSON syntax errors?", a: "<ul><li>Trailing commas after the last item in an object or array.</li><li>Using single quotes (<code>'key'</code>) instead of double quotes (<code>&quot;key&quot;</code>).</li><li>Missing quotes around object keys.</li><li>Unescaped line breaks or quotes inside strings.</li><li>Comments (<code>//</code> or <code>/* */</code>), which standard JSON does not allow.</li></ul>" },
        { q: "When should I minify JSON vs beautify JSON?", a: "<p><strong>Beautify</strong> JSON for human reading, debugging API responses, and reviewing config files. <strong>Minify</strong> JSON to strip whitespace for production payloads, network transfers, and storage size reduction.</p>" },
        { q: "Is my sensitive API response or config JSON uploaded anywhere?", a: "<p>No. Parsing, validation, formatting, and minifying execute purely in your browser tab. Still, avoid pasting live production API keys or secrets into any shared browser window.</p>" },
        { q: "Can it validate large nested JSON files?", a: "<p>Yes. Modern browser JSON engines parse multi-megabyte API responses and nested arrays quickly with clean indentation and fast copy output.</p>" },
        { q: "Why does JSON reject JavaScript objects?", a: "<p>JavaScript object syntax is looser than strict RFC 8259 JSON. Keys must always be wrapped in double quotes, strings cannot use single quotes, and values like <code>undefined</code> or trailing commas are invalid in JSON.</p>" },
        { q: "Does JSON Formatter work on mobile?", a: "<p>Yes. You can inspect, format, and copy API snippets comfortably from tablets and phones as well as desktops.</p>" }
    ],
    "media-speed-changer.html": [
        { q: "How do I change the playback speed of audio or video online?", a: "<p>Upload your audio or video file (MP3, WAV, M4A, MP4, WebM, MOV, etc.), pick your desired speed multiplier (for example <code>0.5x</code> slow motion, <code>1.25x</code>, <code>1.5x</code>, or <code>2x</code> fast), process it in your browser, and download the sped-up or slowed-down output.</p>" },
        { q: "What speeds are best for podcasts, lectures, reels, and slow motion?", a: "<ul><li><strong>0.5x–0.75x</strong>: Slow-motion sports clips, guitar/dance practice, or transcription.</li><li><strong>1.25x–1.5x</strong>: Faster lectures, tutorials, podcasts, and voice notes.</li><li><strong>1.75x–2.0x</strong>: Timelapse highlights, sped-up TikToks/Reels, and quick review.</li></ul>" },
        { q: "Does changing speed keep audio in sync with video?", a: "<p>Yes. Both video frame timing and audio stream speed are scaled together so speech and motion remain synchronized in the exported file.</p>" },
        { q: "Does speeding up audio make voices sound like a chipmunk?", a: "<p>Modern audio time-stretching preserves natural pitch whenever pitch-preservation filtering is applied, keeping speech clear and intelligible at speeds like <code>1.25x</code>–<code>1.75x</code>.</p>" },
        { q: "Are my videos and recordings uploaded to a server?", a: "<p>No. Processing runs locally inside your browser on your own device, so private lectures, drafts, and videos never leave your computer or phone.</p>" },
        { q: "Why does rendering take longer for HD or long videos?", a: "<p>Re-encoding video frames happens inside your browser CPU/memory. Close extra tabs, try a shorter clip first, or use a desktop browser for large 1080p/4K files.</p>" },
        { q: "Can I use Media Speed Changer on mobile?", a: "<p>Yes. It works on modern Android and iOS browsers for short clips and audio notes; longer videos run faster on desktop.</p>" }
    ],
    "merge-pdf.html": [
        { q: "How do I merge multiple PDF files into one online for free?", a: "<p>Select or drag and drop two or more PDF files, arrange them in the exact reading order you want, click <strong>Merge PDF</strong>, and download a single combined PDF document with no watermark and no signup.</p>" },
        { q: "Is there a limit to how many PDFs I can combine?", a: "<p>There is no artificial paywall limit. Because merging happens locally in your browser memory, practical limits depend on your device's free RAM, most users smoothly combine dozens of documents in seconds.</p>" },
        { q: "Are my merged PDF files kept private?", a: "<p>Yes. PDF combining executes client-side inside your browser, keeping tax forms, resumes, IDs, contracts, and bank statements private on your device.</p>" },
        { q: "Does merging PDFs reduce text sharpness or link quality?", a: "<p>No. Pages are copied structurally into the new PDF container rather than screenshot-rasterized, preserving sharp vector text, margins, and embedded image quality.</p>" },
        { q: "Why can't one of my PDFs be merged?", a: "<p>Password-protected (encrypted) or corrupted PDFs cannot be combined until unlocked or re-saved cleanly. Remove password protection first, then retry merging.</p>" },
        { q: "Can I reduce the file size after merging?", a: "<p>Yes. Once combined, run the final PDF through our Compress PDF tool if it exceeds email attachment or portal upload size limits.</p>" },
        { q: "Does Merge PDF work on mobile phones and tablets?", a: "<p>Yes. Select multiple PDFs from your Files app (iOS) or file manager (Android) to combine and save directly on mobile.</p>" }
    ],
    "password-generator.html": [
        { q: "How do I create a strong random password online for free?", a: "<p>Slide the Character Count bar to pick how long you want your password (16 to 24+ characters is great for everyday accounts), choose lowercase letters, uppercase letters, numbers, and symbols, and check the live chance-to-guess bar. Tap the regenerate icon inside the password box to roll a fresh one or tap the copy icon to copy it immediately.</p>" },
        { q: "What does the chance to guess number mean?", a: "<p>It shows the odds of someone guessing your exact password on the very first try, such as 1 in 704 undecillion or 1 in trillions. The bigger the number and the fuller the green bar, the harder your password is to crack.</p>" },
        { q: "What makes a password truly safe and hard to guess?", a: "<p><strong>Length and true randomness</strong> matter most. A unique random password mixing letters, numbers, and symbols creates far more possible combinations than a short word with swapped letters like <code>P@ssw0rd1</code>, birthdays, or pet names.</p>" },
        { q: "Does the generator always include every character type I turn on?", a: "<p>Yes. Whenever your character count is at least as long as the number of options you checked, every generated password is guaranteed to include at least one character from each selected group while staying completely unpredictable.</p>" },
        { q: "Should I turn on Exclude Ambiguous (0/O, 1/l/I)?", a: "<p>Turn it on whenever you plan to type a password by hand, like a Wi-Fi login, TV screen, or office device, so zero and letter O or one and lowercase L are never mixed up. For saving into a password manager, leaving all characters turned on gives you even bigger guessing odds.</p>" },
        { q: "Are my generated passwords saved, tracked, or sent anywhere?", a: "<p>No. Every password is created completely privately right inside your browser on your own device using strong built-in randomness. Nothing is ever sent over the internet, logged, or saved by us. Even autofill and spellcheck are turned off on the password box for extra privacy.</p>" },
        { q: "Can I use this password maker on my phone or tablet?", a: "<p>Yes. It works smoothly on mobile, tablet, and desktop with a compact layout, one-tap regenerate and copy icons inside the password box, and a draggable bottom handle if you want extra room to view very long passwords.</p>" }
    ],
    "regex-tester.html": [
        { q: "How do I test a regular expression (regex) online live?", a: "<p>Enter your regex pattern, toggle flags (<code>g</code>, <code>i</code>, <code>m</code>, <code>s</code>, etc.), paste sample test text, and inspect highlighted matches, capture groups, and live replace preview instantly as you type.</p>" },
        { q: "What do common regex flags mean (g, i, m, s)?", a: "<ul><li><strong><code>g</code> (global)</strong>: Find all matches instead of stopping after the first.</li><li><strong><code>i</code> (case-insensitive)</strong>: Ignore uppercase vs lowercase differences.</li><li><strong><code>m</code> (multiline)</strong>: Make <code>^</code> and <code>$</code> match start/end of every line.</li><li><strong><code>s</code> (dotAll)</strong>: Let <code>.</code> match newline characters.</li></ul>" },
        { q: "Why is my regex matching more text than expected?", a: "<p>Quantifiers like <code>.*</code> and <code>.+</code> are <strong>greedy</strong> by default, matching as much text as possible. Add <code>?</code> (<code>.*?</code> or <code>.+?</code>) to make them lazy, or use negated character classes like <code>[^&quot;]+</code>.</p>" },
        { q: "How do I test capture groups and replacements?", a: "<p>Wrap sub-patterns in parentheses <code>(...)</code> to capture values, then reference them in the replace preview using <code>$1</code>, <code>$2</code>, and so on, perfect for refactoring CSV lines, logs, or URLs.</p>" },
        { q: "Which regex flavor does this tester use?", a: "<p>It runs native <strong>JavaScript (ECMAScript)</strong> RegExp directly inside your browser, matching how patterns behave in Node.js, Chrome, Firefox, and Safari.</p>" },
        { q: "Why did my pattern freeze or run slowly (catastrophic backtracking)?", a: "<p>Nested quantifiers like <code>(a+)+$</code> can cause exponential backtracking on long non-matching strings. Simplify overlapping repetitions and anchor patterns specifically before running on huge logs.</p>" },
        { q: "Is my sample text or log data uploaded anywhere?", a: "<p>No. Everything evaluates locally inside your browser tab with zero server transmission.</p>" }
    ],
    "remove-audio-video.html": [
        { q: "How do I remove audio from a video online without losing quality?", a: "<p>Upload your video (MP4, MOV, WebM, MKV, etc.), start removal, and download the clean muted video file. Removing the audio track copies/strips sound without degrading the video picture quality.</p>" },
        { q: "Why remove audio from a video instead of just muting it in an editor?", a: "<p>Stripping the audio stream permanently removes background noise, accidental conversations, wind, or copyrighted music, and even trims a few megabytes off the final file size for cleaner uploading to social media or websites.</p>" },
        { q: "Does removing audio preserve original resolution and frame rate?", a: "<p>Yes. Stream-copy removal keeps your original video resolution (720p, 1080p, 4K) and FPS intact while completing much faster than full re-encoding.</p>" },
        { q: "Are my personal videos uploaded to a server?", a: "<p>No. Audio track removal executes locally inside your browser, so raw footage and sensitive recordings stay completely private on your device.</p>" },
        { q: "Which video formats are supported?", a: "<p>Common formats including <strong>MP4</strong>, <strong>MOV</strong>, <strong>WebM</strong>, <strong>MKV</strong>, and <strong>AVI</strong> are supported. MP4 outputs offer maximum compatibility across YouTube, Instagram, WhatsApp, and web HTML5 background videos.</p>" },
        { q: "Is this useful for HTML5 website background videos?", a: "<p>Yes. Browsers require background hero videos to be muted for autoplay, stripping the unused audio track reduces file size and guarantees clean silent playback.</p>" },
        { q: "Does it work on mobile phones?", a: "<p>Yes. Short and medium phone clips process directly in mobile browsers; very large HD/4K videos finish faster on desktop.</p>" }
    ],
    "round-corners-image.html": [
        { q: "How do I round the corners of an image online for free?", a: "<p>Upload your image (PNG, JPG, or WebP), drag the corner radius slider to curve all corners smoothly, preview the clean cutout, and export as a <strong>transparent PNG</strong> so rounded corners blend seamlessly onto any background.</p>" },
        { q: "Can I turn a square photo into a perfect circle?", a: "<p>Yes. Start with a square image (1:1 aspect ratio) and increase the corner radius to half the width/height (or 100% radius) to create a crisp circular avatar for Discord, YouTube, LinkedIn, or resumes.</p>" },
        { q: "Why should I export rounded-corner images as PNG?", a: "<p>JPG does not support transparency, so clipped corners would fill with solid white or black. <strong>PNG</strong> keeps the outside corners fully transparent so the image floats cleanly on dark or light designs.</p>" },
        { q: "Does rounding corners reduce image sharpness?", a: "<p>No. The tool applies smooth anti-aliased clipping at your image's full resolution without blurring faces, text, or UI screenshots.</p>" },
        { q: "What corner radius looks best for thumbnails, cards, and UI mockups?", a: "<p>Use <strong>12px–24px</strong> for subtle modern cards and screenshots, <strong>32px–64px</strong> for app icons and bold YouTube graphics, or full radius on square photos for circular profile pictures.</p>" },
        { q: "Are my images uploaded anywhere?", a: "<p>No. Clipping and PNG export run 100% locally inside your browser, zero uploads, zero watermarks, and instant downloads.</p>" },
        { q: "Does Round Corners Image work on mobile?", a: "<p>Yes. Quickly round screenshots, wallpapers, and avatars right inside your mobile browser.</p>" }
    ],
    "grammar-checker.html": [
        { q: "Is this online grammar checker free to use?", a: "<p>Yes. You can check grammar, spelling, punctuation, and clarity issues for free with no sign-up or subscription required.</p>" },
        { q: "What kinds of mistakes does the Grammar Checker catch?", a: "<p>It highlights spelling typos, subject-verb agreement errors, missing apostrophes, capitalization mistakes, duplicate words, spacing issues, punctuation errors, and wordy phrases.</p>" },
        { q: "Can I fix all detected mistakes at once?", a: "<p>Yes. Click <strong>Fix All</strong> to apply the top recommended correction for each non-overlapping issue, or click individual suggestion chips to review changes one by one.</p>" },
        { q: "Which languages and English variants are supported?", a: "<p>You can switch between English (US, UK, Canada, Australia), Auto-detect, Spanish, French, German, Portuguese, Italian, Dutch, Polish, Russian, and Hindi.</p>" },
        { q: "Is my text saved or stored anywhere?", a: "<p>Your draft is saved only inside your own browser <code>localStorage</code> so you do not lose work on refresh. ProwebTools does not store your text on any server. Deep checks are sent securely over HTTPS to LanguageTool's public checking service, with automatic offline fallback rules.</p>" },
        { q: "Does it work if I go offline?", a: "<p>Yes. If the online grammar engine is unreachable or busy, the tool automatically switches to built-in local rules for common typos, capitalization, duplicate words, and agreement errors.</p>" }
    ],
    "speed.html": [
        { q: "How do I check my internet speed accurately online?", a: "<p>Click <strong>Start</strong> (or press <code>Enter</code>) to measure your live <strong>ping (latency)</strong>, <strong>download speed</strong>, and <strong>upload speed</strong>. For the most accurate reading, pause active downloads, close streaming tabs, and stay close to your Wi-Fi router or use Ethernet.</p>" },
        { q: "What do Download, Upload, and Ping mean?", a: "<ul><li><strong>Download (Mbps)</strong>: How fast you load websites, stream 4K video, and download files.</li><li><strong>Upload (Mbps)</strong>: How fast you send files, run video calls, livestream, or upload to YouTube.</li><li><strong>Ping (ms)</strong>: Network responsiveness/latency, lower is better for online gaming, Zoom calls, and snappy browsing.</li></ul>" },
        { q: "What is a good internet speed for 4K streaming, gaming, and video calls?", a: "<p><strong>HD streaming:</strong> 10–15 Mbps. <strong>4K streaming:</strong> 25+ Mbps per screen. <strong>Video calls:</strong> 5–10 Mbps up/down. <strong>Online gaming:</strong> Low ping (&lt; 30–50 ms) matters far more than huge download Mbps.</p>" },
        { q: "Why is my Wi-Fi test slower than my ISP plan speed?", a: "<p>ISP plans advertise wired Ethernet speeds under ideal conditions. Walls, distance, 2.4 GHz vs 5 GHz Wi-Fi bands, older routers, VPNs, and other devices sharing your network commonly cut real-world Wi-Fi throughput.</p>" },
        { q: "What is the difference between Mbps and MB/s?", a: "<p>Internet speeds are measured in mega<strong>bits</strong> per second (<code>Mbps</code>), while browser downloads show mega<strong>bytes</strong> per second (<code>MB/s</code>). Divide <code>Mbps</code> by <code>8</code> to estimate real download speed, for example, <code>100 Mbps ≈ 12.5 MB/s</code>.</p>" },
        { q: "Why does my ping jump up and down?", a: "<p>Wi-Fi interference, background cloud backups (Google Photos, OneDrive), torrenting, or ISP congestion cause jitter and ping spikes. Testing over wired Ethernet helps isolate Wi-Fi vs ISP issues.</p>" },
        { q: "Does this speed test work on 4G/5G mobile data and tablets?", a: "<p>Yes. It runs cleanly on phones and tablets to compare Wi-Fi vs mobile 4G/5G speeds, just note that speed tests transfer real data, so be mindful of limited cellular data plans.</p>" }
    ],
    "uuid-generator.html": [
        { q: "What is a UUID v4 and how do I generate one?", a: "<p>A <strong>UUID v4</strong> (Universally Unique Identifier) is a standardized 128-bit random ID formatted like <code>550e8400-e29b-41d4-a716-446655440000</code>. Generate one or bulk batches instantly, toggle formatting options if available, and copy them with one click.</p>" },
        { q: "Can two generated UUID v4 values ever collide?", a: "<p>Practically never. UUID v4 contains 122 random bits (over <code>5.3 × 10³⁶</code> possible values). You would need to generate trillions of IDs per second for years to reach even a tiny chance of a duplicate.</p>" },
        { q: "Are generated UUIDs cryptographically random and private?", a: "<p>Yes. UUIDs are generated directly inside your browser using strong built-in browser randomness with zero server calls or logging.</p>" },
        { q: "How do I validate an existing UUID?", a: "<p>Paste any ID into the validator field to check whether it follows the canonical <code>8-4-4-4-12</code> hexadecimal structure and valid version/variant bits.</p>" },
        { q: "When should developers use UUIDs instead of auto-increment integer IDs?", a: "<p>UUIDs shine in distributed microservices, client-generated IDs, offline-first apps, merged databases, and public URLs where you don't want to expose sequential record counts or risk ID collisions across servers.</p>" },
        { q: "Can I generate UUIDs in bulk for database seeding or testing?", a: "<p>Yes. Set your desired batch count to produce dozens or hundreds of unique IDs instantly for SQL inserts, JSON mock fixtures, CSV imports, and unit tests.</p>" },
        { q: "Are UUIDs case-sensitive?", a: "<p>Standard UUID strings use lowercase hexadecimal characters (<code>0-9</code>, <code>a-f</code>), though parsers treat uppercase and lowercase identically per RFC 4122/9562.</p>" }
    ],
    "preview.html": [
        { q: "Do my added thumbnails, titles, and edits stay saved?", a: "<p>Yes. Your added thumbnails, edited titles, custom channel photo and name, likes, selected tabs, and video order stay saved privately on this device even if you reload the page, close the tab, or reopen your browser later.</p>" },
        { q: "When can my saved thumbnails and titles get reset?", a: "<p>Your changes are only cleared if you clear your browser history/site data, use Private or Incognito mode (which clears everything when closed), switch to a different browser or device, or press the Reset button. On a phone with almost no free space left, the device may also clear saved site data automatically.</p>" },
        { q: "Are my draft thumbnails uploaded anywhere?", a: "<p>No. Everything you add stays privately on your own phone or computer and is never shared publicly or sent to anyone else.</p>" },
        { q: "Can I drag and drop thumbnails and rearrange videos?", a: "<p>Yes. Drag any image file directly onto a video card to replace its thumbnail, double-click a title or channel name to edit it, and drag video cards to arrange them in any order you like (except on the Shuffle tab, which mixes the order every time you refresh).</p>" },
        { q: "How do I change or reset my channel logo and name?", a: "<p>Hover over or click your profile picture at the top right to upload a custom channel photo, edit your channel name, and save it. Press Reset anytime to go back to your Google photo and name (or the default look if signed out).</p>" }
    ],
    "video-merger.html": [
        { q: "How do I merge multiple videos into one MP4 online for free?", a: "<p>Select or drag and drop two or more video clips, arrange them in the exact playback sequence you want, click <strong>Merge Videos</strong>, and download a single combined MP4 file with zero watermark.</p>" },
        { q: "Do all video clips need the same resolution or format?", a: "<p>Clips with matching resolution, orientation (all landscape or all portrait), and frame rate merge fastest and cleanest. Mixed formats or resolutions can take longer to normalize into one uniform MP4 output.</p>" },
        { q: "Are my video clips uploaded to a server?", a: "<p>No. Video merging runs locally inside your browser via client-side FFmpeg/WebAssembly, keeping private footage, vlogs, and raw recordings completely on your device.</p>" },
        { q: "Why is video merging slow or running out of memory?", a: "<p>Combining HD/4K clips inside a browser tab uses substantial RAM and CPU. Close heavy background tabs, merge fewer or shorter clips at once, or switch to a desktop browser for large exports.</p>" },
        { q: "Does merging videos keep audio in sync?", a: "<p>Yes. Audio tracks are concatenated alongside their matching video segments so dialogue and sound effects stay aligned across transitions.</p>" },
        { q: "Can I trim clips before merging them?", a: "<p>Yes. Use our Video Trimmer to cut unwanted starts/ends first so your final merged MP4 is tight, fast to render, and ready to upload to YouTube or Reels.</p>" },
        { q: "Does Video Merger work on mobile?", a: "<p>Short clips work on modern mobile browsers, though desktop Chrome/Edge is strongly recommended for merging long or 1080p/4K videos.</p>" }
    ],
    "video-trimmer.html": [
        { q: "How do I trim a video online for free?", a: "<p>Upload your video file, drag the start and end trim handles (or enter exact timestamps) to select the clip you want to keep, preview the range, and export your cleanly cut video right from your browser.</p>" },
        { q: "Does trimming a video reduce picture quality?", a: "<p>No. Stream-trimming cuts cleanly around the selected segment without adding unnecessary compression artifacts or watermarks, keeping your resolution and clarity sharp.</p>" },
        { q: "Are my video files uploaded anywhere?", a: "<p>No. Trimming runs client-side inside your browser memory, so personal videos, screen recordings, and private footage never leave your device.</p>" },
        { q: "Why might the start of a trimmed clip be off by a split second?", a: "<p>Video formats store full frames (keyframes) every 1–5 seconds. Fast stream-copy trimming snaps to the nearest keyframe; re-encoding modes provide exact frame-accurate cuts at slightly slower export speed.</p>" },
        { q: "What video formats are supported?", a: "<p>Most common formats work, including <strong>MP4</strong>, <strong>MOV</strong>, <strong>WebM</strong>, and <strong>MKV</strong>. Exporting as MP4 ensures smooth playback on YouTube, WhatsApp, Instagram, Windows, Mac, Android, and iPhone.</p>" },
        { q: "Can I cut clips for YouTube Shorts, Instagram Reels, or WhatsApp Status?", a: "<p>Yes. Quickly slice highlight segments under 30–60 seconds from longer recordings before posting or sharing.</p>" },
        { q: "Does Video Trimmer work on mobile phones?", a: "<p>Yes. Touch-friendly trim controls work on modern Android and iOS browsers; desktop handles long HD/4K videos much faster.</p>" }
    ],
    "video.html": [
        { q: "How do I play local video files directly in my browser?", a: "<p>Drag and drop a local video file (MP4, WebM, MOV, MKV if supported by your browser) or click to pick a file from your device. It plays immediately in a clean custom monochrome player with full controls and zero uploads.</p>" },
        { q: "Are my local videos uploaded to any server?", a: "<p>No. Playback uses a local browser object URL straight from your hard drive or phone storage, your videos remain 100% private and use zero internet bandwidth.</p>" },
        { q: "What features are included in the Local Video Player?", a: "<p>Enjoy a clean distraction-free interface with play/pause, timeline scrubbing, volume/mute control, playback speed, dual audio / track controls where supported, fullscreen mode, and smooth responsive controls on desktop and mobile.</p>" },
        { q: "Why does an MKV or AVI video play with no sound or fail to load?", a: "<p>Web browsers support common codecs like <strong>H.264/MP4</strong>, <strong>AAC</strong>, and <strong>VP9/WebM</strong> natively, but some MKV/AVI containers use AC3/DTS/HEVC codecs that browsers cannot decode directly. Convert the audio or video first if a file stays silent.</p>" },
        { q: "Can I play very large 4K or multi-GB movies?", a: "<p>Yes. Because the file streams directly from disk via a local object URL rather than uploading or buffering into RAM, even multi-GB local MP4 files start playing instantly.</p>" },
        { q: "Does it work offline after loading?", a: "<p>Yes. Once the page is loaded, local video playback requires zero internet connection.</p>" },
        { q: "Can I use Local Video Player on mobile and tablet?", a: "<p>Yes. Pick any video from your phone gallery or Files app for clean custom-themed playback with fullscreen support.</p>" }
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

function ensureMobileOrderAndFaqCss() {
    if (document.getElementById("pwt-faq-mobile-spacing-fix")) return;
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
        /* Consistent compact heading directly below header across all tool pages */
        body:not(.home-page) .headline-bar {
            margin-bottom: 12px !important;
        }
        body:not(.home-page) main.app > h1 {
            margin-top: 0;
            margin-bottom: 0;
            font-size: clamp(1.35rem, 2.4vw, 1.85rem);
            line-height: 1.2;
        }
        body:not(.home-page) main.app > .subtitle {
            margin-top: 4px;
            margin-bottom: 0;
            font-size: 0.84rem;
            line-height: 1.38;
        }
        body:has(> .pwt-mobile-footer) {
            display: flex !important;
            flex-direction: column !important;
            min-height: 100vh !important;
        }
        body:has(> .pwt-mobile-footer) > main.app {
            flex: 1 0 auto !important;
            width: 100% !important;
            min-height: 0 !important;
            padding-bottom: 16px !important;
        }
        @media (min-width: 641px) {
            footer.site-footer,
            .site-footer {
                padding-right: 78px !important;
            }
            body:not(.home-page) .pwt-mobile-footer {
                display: flex !important;
                flex-wrap: wrap !important;
                align-items: center !important;
                justify-content: space-between !important;
                gap: 10px 16px !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 18px clamp(16px, 3.5vw, 48px) !important;
                padding-right: 78px !important;
                box-sizing: border-box !important;
                background: #181818 !important;
                border-top: 1px solid #2A2A2A !important;
                color: #B3B3B3 !important;
                font-size: 0.84rem !important;
                line-height: 1.4 !important;
            }
            [data-theme="light"] body:not(.home-page) .pwt-mobile-footer,
            html[data-theme="light"] body:not(.home-page) .pwt-mobile-footer,
            body[data-theme="light"]:not(.home-page) .pwt-mobile-footer {
                background: #E6E6E6 !important;
                border-top-color: #CCCCCC !important;
                color: #3A3A3A !important;
            }
            body:not(.home-page) .pwt-mobile-footer-links {
                display: flex !important;
                flex-wrap: wrap !important;
                align-items: center !important;
                gap: 7px !important;
            }
            body:not(.home-page) .pwt-mobile-footer-links a,
            body:not(.home-page) .pwt-mobile-footer-links a.pwt-cookie-settings-link {
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                text-decoration: none !important;
                color: #F1F1F1 !important;
                background: #0F0F0F !important;
                border: 1px solid #262626 !important;
                border-radius: 999px !important;
                padding: 7px 12px !important;
                font-size: 0.82rem !important;
                font-weight: 700 !important;
                line-height: 1.2 !important;
                white-space: nowrap !important;
                transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease !important;
            }
            body:not(.home-page) .pwt-mobile-footer-links a:hover,
            body:not(.home-page) .pwt-mobile-footer-links a.pwt-cookie-settings-link:hover {
                background: #1B1B1B !important;
                border-color: #3A3A3A !important;
                color: #F1F1F1 !important;
                text-decoration: none !important;
            }
            [data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a,
            [data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a.pwt-cookie-settings-link,
            html[data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a,
            html[data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a.pwt-cookie-settings-link,
            body[data-theme="light"]:not(.home-page) .pwt-mobile-footer-links a,
            body[data-theme="light"]:not(.home-page) .pwt-mobile-footer-links a.pwt-cookie-settings-link {
                color: #0F0F0F !important;
                background: #FFFFFF !important;
                border-color: #CCCCCC !important;
            }
            [data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a:hover,
            [data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a.pwt-cookie-settings-link:hover,
            html[data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a:hover,
            html[data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a.pwt-cookie-settings-link:hover,
            body[data-theme="light"]:not(.home-page) .pwt-mobile-footer-links a:hover,
            body[data-theme="light"]:not(.home-page) .pwt-mobile-footer-links a.pwt-cookie-settings-link:hover {
                background: #F2F2F2 !important;
                border-color: #B5B5B5 !important;
                color: #0F0F0F !important;
            }
            body:not(.home-page) .pwt-mobile-footer-copy {
                margin: 0 !important;
                font-size: 0.84rem !important;
                font-weight: 500 !important;
                color: #B3B3B3 !important;
            }
            [data-theme="light"] body:not(.home-page) .pwt-mobile-footer-copy,
            html[data-theme="light"] body:not(.home-page) .pwt-mobile-footer-copy,
            body[data-theme="light"]:not(.home-page) .pwt-mobile-footer-copy {
                color: #3A3A3A !important;
            }
        }
        /* Prevent legacy CSS triangles from floating beside custom .pwt-select dropdowns */
        .select-wrap:has(.pwt-select-wrap)::after {
            display: none !important;
            content: none !important;
        }
        .select-wrap > .pwt-select-wrap {
            width: 100% !important;
            display: block !important;
        }
        .select-wrap > .pwt-select-wrap > .pwt-select-trigger {
            width: 100% !important;
            box-sizing: border-box !important;
        }
        /* Consistent balanced vertical rhythm around FAQ & SEO guide card */
        body:not(.home-page) main.app > .faq-section.faq-section--collapsible {
            margin-top: 16px !important;
            margin-bottom: 16px !important;
        }
        /* Detailed SEO tool guide card under the FAQ across all devices */
        body:not(.home-page) main.app > .pwt-mobile-about,
        body:not(.home-page) main.app > .abb-mobile-about {
            display: block !important;
            width: calc(100% - clamp(32px, 7vw, 96px)) !important;
            max-width: calc(100% - clamp(32px, 7vw, 96px)) !important;
            margin: 0 auto !important;
            padding: 20px 24px !important;
            border: 1px solid #262626 !important;
            border-radius: 14px !important;
            background: #0F0F0F !important;
            color: #B3B3B3 !important;
            font-size: 0.90rem !important;
            line-height: 1.62 !important;
            box-sizing: border-box !important;
            text-align: left !important;
        }
        [data-theme="light"] body:not(.home-page) main.app > .pwt-mobile-about,
        html[data-theme="light"] body:not(.home-page) main.app > .pwt-mobile-about,
        body[data-theme="light"]:not(.home-page) main.app > .pwt-mobile-about,
        [data-theme="light"] body:not(.home-page) main.app > .abb-mobile-about,
        html[data-theme="light"] body:not(.home-page) main.app > .abb-mobile-about,
        body[data-theme="light"]:not(.home-page) main.app > .abb-mobile-about {
            background: #FFFFFF !important;
            border-color: #D4D4D4 !important;
            color: #3A3A3A !important;
        }
        body:not(.home-page) main.app > .pwt-mobile-about h2,
        body:not(.home-page) main.app > .abb-mobile-about h2 {
            margin: 0 0 8px 0 !important;
            font-size: 1.10rem !important;
            font-weight: 700 !important;
            line-height: 1.3 !important;
            color: #F1F1F1 !important;
            letter-spacing: -0.01em !important;
        }
        body:not(.home-page) main.app > .pwt-mobile-about h3,
        body:not(.home-page) main.app > .abb-mobile-about h3 {
            margin: 14px 0 6px 0 !important;
            font-size: 0.94rem !important;
            font-weight: 600 !important;
            line-height: 1.35 !important;
            color: #F1F1F1 !important;
        }
        body:not(.home-page) main.app > .pwt-mobile-about p,
        body:not(.home-page) main.app > .abb-mobile-about p {
            margin: 0 0 8px 0 !important;
            font-size: inherit !important;
            line-height: inherit !important;
            color: inherit !important;
        }
        body:not(.home-page) main.app > .pwt-mobile-about p:last-child,
        body:not(.home-page) main.app > .abb-mobile-about p:last-child {
            margin-bottom: 0 !important;
        }
        body:not(.home-page) main.app > .pwt-mobile-about ul,
        body:not(.home-page) main.app > .pwt-mobile-about ol,
        body:not(.home-page) main.app > .abb-mobile-about ul,
        body:not(.home-page) main.app > .abb-mobile-about ol {
            margin: 0 0 8px 0 !important;
            padding: 0 0 0 18px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 6px !important;
        }
        body:not(.home-page) main.app > .pwt-mobile-about li,
        body:not(.home-page) main.app > .abb-mobile-about li {
            color: inherit !important;
            font-size: inherit !important;
            line-height: inherit !important;
        }
        body:not(.home-page) main.app > .pwt-mobile-about li strong,
        body:not(.home-page) main.app > .abb-mobile-about li strong {
            color: #F1F1F1 !important;
            font-weight: 600 !important;
        }
        [data-theme="light"] body:not(.home-page) main.app > .pwt-mobile-about h2,
        [data-theme="light"] body:not(.home-page) main.app > .pwt-mobile-about h3,
        [data-theme="light"] body:not(.home-page) main.app > .pwt-mobile-about li strong,
        [data-theme="light"] body:not(.home-page) main.app > .abb-mobile-about h2,
        [data-theme="light"] body:not(.home-page) main.app > .abb-mobile-about h3,
        [data-theme="light"] body:not(.home-page) main.app > .abb-mobile-about li strong,
        html[data-theme="light"] body:not(.home-page) main.app > .pwt-mobile-about h2,
        html[data-theme="light"] body:not(.home-page) main.app > .pwt-mobile-about h3,
        html[data-theme="light"] body:not(.home-page) main.app > .pwt-mobile-about li strong,
        html[data-theme="light"] body:not(.home-page) main.app > .abb-mobile-about h2,
        html[data-theme="light"] body:not(.home-page) main.app > .abb-mobile-about h3,
        html[data-theme="light"] body:not(.home-page) main.app > .abb-mobile-about li strong {
            color: #0F0F0F !important;
        }
        @media (max-width: 640px) {
            body:not(.home-page),
            body:not(.home-page) main.app {
                height: auto !important;
                min-height: 0 !important;
            }
            /* Mobile-only uniform 10px frame on all 4 sides (top, left, right, bottom) across ALL tools, Home & legal pages */
            body:not(.home-page) main.app {
                display: flex !important;
                flex-direction: column !important;
            }
            html body main.app {
                width: 100% !important;
                max-width: 100% !important;
                padding-left: 0 !important;
                padding-right: 0 !important;
                padding-bottom: 10px !important;
                box-sizing: border-box !important;
            }
            html body:has(> .pwt-mobile-footer) > main.app {
                padding-bottom: 10px !important;
            }
            body:not(.home-page) main.app > .headline-bar {
                order: 1 !important;
            }
            html body .headline-bar,
            html body main.app > .headline-bar,
            html body.home-page .headline-bar {
                width: 100% !important;
                max-width: 100% !important;
                margin-left: 0 !important;
                margin-right: 0 !important;
                margin-bottom: 0 !important;
            }
            html body:not(.home-page):not([data-pwt-custom-layout]) main.app > :not(.headline-bar):not(.site-footer):not(.tools-footer-legal-global):not(.tools-footer-nav):not(.nav-drawer):not(.nav-drawer-overlay):not(.floating-scroll-btn):not(h1):not(.subtitle):not(.pwt-mobile-footer):not(script):not(style),
            html body:not(.home-page)[data-pwt-custom-layout] main.app > section.card,
            html body:not(.home-page) main.app > section#abbToolCard.card,
            html body:not(.home-page)[data-pwt-custom-layout] main.app > .faq-section,
            html body:not(.home-page) main.app > section#abbMobileAbout.abb-mobile-about,
            html body.legal-page main.app > section.legal-shell,
            html body:not(.home-page) main.app > .legal-shell {
                width: calc(100% - 20px) !important;
                max-width: calc(100% - 20px) !important;
                margin-left: 10px !important;
                margin-right: 10px !important;
                box-sizing: border-box !important;
            }
            html body:not(.home-page) main.app > section#abbToolCard.card,
            html body:not(.home-page)[data-pwt-custom-layout] main.app > section.card:first-of-type,
            html body:not(.home-page) main.app > section.card:first-of-type,
            html body:not(.home-page) main.app > .card:first-of-type,
            html body.legal-page main.app > section.legal-shell:first-of-type,
            html body:not(.home-page) main.app > .legal-shell:first-of-type {
                margin-top: 10px !important;
            }
            html body.legal-page main.app > section.legal-shell,
            html body:not(.home-page) main.app > .legal-shell {
                margin-bottom: 0 !important;
                border-radius: 14px !important;
            }
            html body:not(.home-page) main.app > .faq-section.faq-section--collapsible {
                margin-top: 10px !important;
                margin-bottom: 10px !important;
            }
            body:not(.home-page) main.app > *:not(.headline-bar):not(.faq-section):not(h1):not(.subtitle):not(.abb-mobile-about):not(.pwt-mobile-about):not(#pwtCommentsSection) {
                order: 2 !important;
            }
            body:not(.home-page) main.app > .faq-section {
                order: 3 !important;
            }
            html body:not(.home-page) main.app > h1:not(.headline-bar):not(.site-footer):not(.tools-footer-legal-global):not(.tools-footer-nav):not(.nav-drawer):not(.nav-drawer-overlay):not(.floating-scroll-btn) {
                order: 4 !important;
                width: 100% !important;
                max-width: 100% !important;
                margin: 4px 0 4px 0 !important;
                padding-left: 24px !important;
                padding-right: 24px !important;
                font-size: 1.25rem !important;
                line-height: 1.25 !important;
                box-sizing: border-box !important;
            }
            html body:not(.home-page) main.app > .subtitle:not(.headline-bar):not(.site-footer):not(.tools-footer-legal-global):not(.tools-footer-nav):not(.nav-drawer):not(.nav-drawer-overlay):not(.floating-scroll-btn) {
                order: 5 !important;
                width: 100% !important;
                max-width: 100% !important;
                margin: 0 0 10px 0 !important;
                padding-left: 24px !important;
                padding-right: 24px !important;
                font-size: 0.84rem !important;
                line-height: 1.45 !important;
                box-sizing: border-box !important;
            }
            html body:not(.home-page)[data-pwt-custom-layout] main.app > h1#abbHeading,
            html body:not(.home-page)[data-pwt-custom-layout] main.app > p#abbSubtitle.subtitle {
                width: 100% !important;
                max-width: 100% !important;
                margin-left: 0 !important;
                margin-right: 0 !important;
                padding-left: 24px !important;
                padding-right: 24px !important;
                box-sizing: border-box !important;
            }
            body:not(.home-page) main.app > .abb-mobile-about,
            body:not(.home-page) main.app > .pwt-mobile-about {
                order: 6 !important;
            }
            html body:not(.home-page) main.app > .pwt-mobile-about,
            html body:not(.home-page)[data-pwt-custom-layout] main.app > .pwt-mobile-about,
            html body:not(.home-page) main.app > section#abbMobileAbout.abb-mobile-about {
                display: block !important;
                width: calc(100% - 20px) !important;
                max-width: calc(100% - 20px) !important;
                margin: 0 10px 0 10px !important;
                padding: 15px 14px !important;
                border-radius: 14px !important;
                font-size: 0.82rem !important;
                line-height: 1.55 !important;
                box-sizing: border-box !important;
            }
            html body:not(.home-page) main.app > .legal-shell {
                margin-bottom: 0 !important;
                border-radius: 14px !important;
            }
            html body.home-page main.app > .hero-card {
                margin-top: 10px !important;
            }
            body:not(.home-page) main.app > .pwt-mobile-about h2,
            body:not(.home-page) main.app > .abb-mobile-about h2 {
                font-size: 1.00rem !important;
                margin-bottom: 6px !important;
            }
            body:not(.home-page) main.app > .pwt-mobile-about h3,
            body:not(.home-page) main.app > .abb-mobile-about h3 {
                font-size: 0.89rem !important;
                margin: 12px 0 5px 0 !important;
            }
            body:not(.home-page) .pwt-mobile-footer {
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
                justify-content: center !important;
                gap: 6px !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 12px 16px 14px !important;
                box-sizing: border-box !important;
                background: #181818 !important;
                border-top: 1px solid #2A2A2A !important;
                color: #8E8E8E !important;
                text-align: center !important;
                font-size: 0.78rem !important;
                line-height: 1.4 !important;
            }
            [data-theme="light"] body:not(.home-page) .pwt-mobile-footer,
            html[data-theme="light"] body:not(.home-page) .pwt-mobile-footer,
            body[data-theme="light"]:not(.home-page) .pwt-mobile-footer {
                background: #E6E6E6 !important;
                border-top-color: #CCCCCC !important;
                color: #525252 !important;
            }
            body:not(.home-page) .pwt-mobile-footer-links {
                display: flex !important;
                flex-wrap: wrap !important;
                align-items: center !important;
                justify-content: center !important;
                gap: 6px 14px !important;
            }
            body:not(.home-page) .pwt-mobile-footer-links a {
                color: #D4D4D4 !important;
                text-decoration: none !important;
                font-size: 0.78rem !important;
                font-weight: 500 !important;
                white-space: nowrap !important;
            }
            body:not(.home-page) .pwt-mobile-footer-links a:hover,
            body:not(.home-page) .pwt-mobile-footer-links a:active {
                color: #FFFFFF !important;
                text-decoration: underline !important;
            }
            [data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a,
            html[data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a,
            body[data-theme="light"]:not(.home-page) .pwt-mobile-footer-links a {
                color: #1F1F1F !important;
            }
            [data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a:hover,
            [data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a:active,
            html[data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a:hover,
            html[data-theme="light"] body:not(.home-page) .pwt-mobile-footer-links a:active,
            body[data-theme="light"]:not(.home-page) .pwt-mobile-footer-links a:hover,
            body[data-theme="light"]:not(.home-page) .pwt-mobile-footer-links a:active {
                color: #000000 !important;
            }
            body:not(.home-page) .pwt-mobile-footer-copy {
                margin: 0 !important;
                font-size: 0.74rem !important;
                color: #8E8E8E !important;
            }
            [data-theme="light"] body:not(.home-page) .pwt-mobile-footer-copy,
            html[data-theme="light"] body:not(.home-page) .pwt-mobile-footer-copy,
            body[data-theme="light"]:not(.home-page) .pwt-mobile-footer-copy {
                color: #5E5E5E !important;
            }
            [data-theme="light"] body:not(.home-page) main.app > .pwt-mobile-about,
            html[data-theme="light"] body:not(.home-page) main.app > .pwt-mobile-about {
                background: #FFFFFF !important;
                border-color: #D4D4D4 !important;
                color: #3A3A3A !important;
            }
            .pwt-mobile-about ul {
                margin: 0 !important;
                padding: 0 0 0 16px !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 6px !important;
            }
            .pwt-mobile-about li strong {
                color: #F1F1F1 !important;
            }
            [data-theme="light"] .pwt-mobile-about li strong,
            html[data-theme="light"] .pwt-mobile-about li strong {
                color: #0F0F0F !important;
            }
            body:not(.home-page) main.app > .faq-section.faq-section--collapsible {
                margin-top: 12px !important;
                margin-bottom: 0 !important;
            }
            body:not(.home-page) main.app > .faq-section.faq-section--collapsible:has(.faq-accordion:not([open])) {
                margin-top: 12px !important;
                margin-bottom: 0 !important;
            }
            .faq-accordion:not([open]) > .faq-accordion-summary {
                padding: 12px 14px !important;
            }
        }
    `;
    document.head.appendChild(fst);
}

function buildGlobalFaq() {
    ensureMobileOrderAndFaqCss();
    if (document.body?.hasAttribute("data-skip-global-faq")) return;

    const appRoot = document.querySelector("main.app") || document.querySelector("main");
    if (!appRoot) return;

    const title = (document.querySelector("h1")?.textContent || "this tool").trim();
    const current = getCurrentToolFile();
    const toolType = getFaqToolType(title);
    const tips = getFaqTips(toolType);
    const shortcutsBlock = renderFaqShortcutBlock(current);
    const existingFaq = appRoot.querySelector(".faq-section");
    const isStaticBaked = Boolean(existingFaq && existingFaq.hasAttribute("data-static-faq"));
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

    if (!isStaticBaked) {
        const customItems = FAQ_CONTENT_BY_TOOL[current];
        const resolvedItems = Array.isArray(customItems) && customItems.length > 0
            ? customItems
            : [
                {
                    q: `How to use ${title} online for free?`,
                    a: `<p>Open the tool, add your input file or text, choose output settings, then process and download the result.</p><p>Quick tip: test with a small sample first, then run your full file for faster troubleshooting.</p>`
                },
                {
                    q: `What are the best settings for ${title}?`,
                    a: `<p>${getFaqBestSettingText(toolType)}</p>`
                },
                {
                    q: `Is ${title} safe to use? Are files uploaded?`,
                    a: `<p>Most tasks run directly in your browser. If any network step is required, the page flow indicates it clearly.</p>`
                },
                {
                    q: `Why is ${title} not working or stuck?`,
                    a: `<p>Try a smaller input, switch output format, refresh the page, then retry. For large files, keep enough free memory and close heavy tabs.</p>`
                },
                {
                    q: `Can I use ${title} on mobile?`,
                    a: `<p>Yes. The tool works on modern mobile browsers, and desktop usually performs faster for very large files.</p>`
                },
                {
                    q: `Pro tips to get better results with ${title}`,
                    a: `<ul><li>${tips[0]}</li><li>${tips[1]}</li><li>${tips[2]}</li></ul>`
                }
            ];

        const itemsHtml = resolvedItems.map((entry) => `
                <details class="faq-item">
                    <summary><span>${entry.q}</span>${chevronSvg}</summary>
                    ${entry.a}
                </details>`).join("");

        faq.innerHTML = `
        <details class="faq-accordion"${savedState.sectionOpen ? " open" : ""}>
            <summary class="faq-accordion-summary">
                <span>FAQ</span>
                ${chevronSvg}
            </summary>
            <div class="faq-list">
                ${itemsHtml}
                ${shortcutsBlock.replace("<summary>What keyboard shortcuts are available in this tool?</summary>", `<summary><span>What keyboard shortcuts are available in ${title}?</span>${chevronSvg}</summary>`)}
            </div>
        </details>
    `;
    }

    // Apply saved outer accordion open state for static-baked FAQs too
    const bakedAccordion = faq.querySelector(".faq-accordion");
    if (bakedAccordion && isStaticBaked) {
        bakedAccordion.open = Boolean(savedState.sectionOpen);
    }

    // Sync valid SEO FAQPage JSON-LD structured data matching visible FAQ items (only if missing)
    try {
        if (!document.getElementById("pwt-faq-jsonld")) {
            const stripHtmlToText = (html) => {
                const tmp = document.createElement("div");
                tmp.innerHTML = html;
                return (tmp.textContent || tmp.innerText || "").replace(/\s+/g, " ").trim();
            };
            const schemaEntities = [];
            faq.querySelectorAll(".faq-item").forEach((det) => {
                const sum = det.querySelector("summary");
                if (!sum) return;
                const qText = (sum.textContent || "").replace(/\s+/g, " ").trim();
                const clone = det.cloneNode(true);
                const sumClone = clone.querySelector("summary");
                if (sumClone) sumClone.remove();
                const aText = stripHtmlToText(clone.innerHTML);
                if (qText && aText) {
                    schemaEntities.push({
                        "@type": "Question",
                        "name": qText,
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": aText
                        }
                    });
                }
            });
            if (schemaEntities.length > 0) {
                document.querySelectorAll('script[type="application/ld+json"]').forEach((sc) => {
                    try {
                        const parsed = JSON.parse(sc.textContent || "{}");
                        if (parsed && parsed["@type"] === "FAQPage") sc.remove();
                    } catch (_) {}
                });
                const ldScript = document.createElement("script");
                ldScript.id = "pwt-faq-jsonld";
                ldScript.type = "application/ld+json";
                document.head.appendChild(ldScript);
                ldScript.textContent = JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": schemaEntities
                });
            }
        }
    } catch (_) {}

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

    if (!existingFaq) {
        const aboutSection = appRoot.querySelector(":scope > .pwt-mobile-about, :scope > .abb-mobile-about");
        if (aboutSection) {
            appRoot.insertBefore(faq, aboutSection);
        } else {
            appRoot.appendChild(faq);
        }
    }
}

function buildToolsFooter() {
    // Remove any legacy desktop tool footer elements (legal links live in the side menu drawer on tablet/desktop)
    document.querySelectorAll(".tools-footer-nav, .tools-footer-legal-global").forEach((el) => el.remove());

    if (!document.body || document.body.classList.contains("home-page")) return;
    if (document.querySelector(".site-footer")) return;
    if (document.querySelector(".pwt-mobile-footer")) return;

    const baseUrl = getToolBaseUrl();
    const year = Math.max(2027, new Date().getFullYear());
    const footer = document.createElement("footer");
    footer.className = "pwt-mobile-footer";
    footer.setAttribute("aria-label", "Footer");
    footer.innerHTML = `
        <nav class="pwt-mobile-footer-links" aria-label="Legal links">
            <a href="${new URL("./privacy-policy/", baseUrl).href}">Privacy Policy</a>
            <a href="${new URL("./terms-and-conditions/", baseUrl).href}">Terms and Conditions</a>
            <a href="#cookie-settings" role="button" class="pwt-cookie-settings-link" onclick="event.preventDefault(); if(window.pwtOpenCookieSettings) window.pwtOpenCookieSettings();">Cookie Settings</a>
            <a href="${new URL("./about-us/", baseUrl).href}">About Us</a>
        </nav>
        <p class="pwt-mobile-footer-copy">&copy; ${year} ProwebTools. All rights reserved.</p>
    `;

    const mainApp = document.querySelector("main.app");
    if (mainApp && mainApp.parentNode) {
        mainApp.insertAdjacentElement("afterend", footer);
    } else {
        document.body.appendChild(footer);
    }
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
            .nav-drawer-lang-slot .language-menu {
                position: relative !important;
            }
            .nav-drawer-lang-slot .language-menu-panel {
                position: absolute !important;
                left: 0 !important;
                right: 0 !important;
                top: auto !important;
                bottom: calc(100% + 8px) !important;
                z-index: 60 !important;
                max-height: min(50vh, 320px) !important;
                min-height: 0 !important;
                margin: 0 !important;
                overflow-y: auto !important;
                box-shadow: none !important;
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
    const drawerYear = Math.max(2027, new Date().getFullYear());
    legalSection.innerHTML = `
        <div class="nav-drawer-legal-links">
            <a href="${new URL("./privacy-policy/", baseUrl).href}">Privacy Policy</a>
            <a href="${new URL("./terms-and-conditions/", baseUrl).href}">Terms and Conditions</a>
            <a href="#cookie-settings" role="button" class="pwt-cookie-settings-link" onclick="event.preventDefault(); if(window.pwtOpenCookieSettings) window.pwtOpenCookieSettings();">Cookie Settings</a>
            <a href="${new URL("./about-us/", baseUrl).href}">About Us</a>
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

    // Persist menu scroll position across reloads, navigation, and reopened tabs
    const NAV_SCROLL_KEY = "pwt_nav_drawer_scroll_v1";
    let savedNavScroll = 0;
    try {
        const raw = Number(localStorage.getItem(NAV_SCROLL_KEY));
        if (Number.isFinite(raw) && raw > 0) savedNavScroll = Math.round(raw);
    } catch (_) {}

    function persistNavScroll(forceValue) {
        const val = typeof forceValue === "number" ? forceValue : drawerBody.scrollTop;
        if (!Number.isFinite(val) || val < 0) return;
        const rounded = Math.round(val);
        savedNavScroll = rounded;
        try { localStorage.setItem(NAV_SCROLL_KEY, String(rounded)); } catch (_) {}
    }

    function restoreNavScroll() {
        if (savedNavScroll <= 0) return;
        const maxScroll = Math.max(0, drawerBody.scrollHeight - drawerBody.clientHeight);
        if (maxScroll <= 0) return;
        const target = Math.min(savedNavScroll, maxScroll);
        if (Math.abs(drawerBody.scrollTop - target) > 1) {
            drawerBody.scrollTop = target;
        }
    }

    let navScrollRaf = 0;
    drawerBody.addEventListener("scroll", () => {
        if (navScrollRaf) return;
        navScrollRaf = requestAnimationFrame(() => {
            navScrollRaf = 0;
            // Ignore spurious 0-scroll events while drawer is hidden on mobile
            if (drawerBody.clientHeight > 0) persistNavScroll();
        });
    }, { passive: true });

    drawerBody.addEventListener("click", (e) => {
        if (e.target && e.target.closest("a")) {
            if (drawerBody.clientHeight > 0) persistNavScroll();
        }
    }, true);

    window.addEventListener("pagehide", () => {
        if (drawerBody.clientHeight > 0) persistNavScroll();
    });
    window.addEventListener("beforeunload", () => {
        if (drawerBody.clientHeight > 0) persistNavScroll();
    });
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden" && drawerBody.clientHeight > 0) {
            persistNavScroll();
        }
    });

    // Restore immediately and once layout/fonts finish settling
    restoreNavScroll();
    requestAnimationFrame(() => {
        restoreNavScroll();
        requestAnimationFrame(restoreNavScroll);
    });
    window.addEventListener("load", restoreNavScroll, { once: true });

    function openDrawer() {
        drawer.classList.add("is-open");
        overlay.classList.add("is-open");
        triggerBtn.setAttribute("aria-expanded", "true");
        drawer.setAttribute("aria-hidden", "false");
        overlay.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        restoreNavScroll();
        requestAnimationFrame(restoreNavScroll);
    }

    function closeDrawer() {
        if (drawerBody.clientHeight > 0) persistNavScroll();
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
        const menuWidth = Math.max(rect.width, 96);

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

    // Prevent closed custom select menus from inflating document scrollHeight below FAQ,
    // and ensure long option labels truncate cleanly with checkmark always visible.
    if (!document.getElementById("pwt-select-scroll-fix")) {
        const pst = document.createElement("style");
        pst.id = "pwt-select-scroll-fix";
        pst.textContent = [
            `.pwt-select-menu:not(.is-open) { display: none !important; }`,
            `.pwt-select-menu { box-sizing: border-box !important; overflow-x: hidden !important; }`,
            `.pwt-select-option { width: 100% !important; max-width: 100% !important; min-width: 0 !important; box-sizing: border-box !important; overflow: hidden !important; }`,
            `.pwt-select-option-text { flex: 1 1 auto !important; min-width: 0 !important; overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important; }`,
            `.pwt-select-check { flex: 0 0 14px !important; }`,
        ].join("\n");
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
            const fsHost = document.fullscreenElement || document.webkitFullscreenElement || document.body;
            if (menu.parentNode !== fsHost) fsHost.appendChild(menu);
            menu.classList.add("is-open");
            positionMenu(trigger, menu);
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

    // Global close handlers (use capture-phase pointerdown so buttons calling stopPropagation still close the menu)
    document.addEventListener("pointerdown", (e) => {
        if (!openInstance) return;
        const target = e.target;
        if (openInstance.trigger.contains(target) || openInstance.menu.contains(target)) return;
        if (openInstance.select && openInstance.select.id && target && target.closest) {
            const lbl = target.closest(`label[for="${openInstance.select.id}"]`);
            if (lbl) return;
        }
        closeOpenMenu(false);
    }, true);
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
    window.addEventListener("blur", () => {
        if (openInstance) closeOpenMenu(false);
    });
    document.addEventListener("visibilitychange", () => {
        if (document.hidden && openInstance) closeOpenMenu(false);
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
    if (document.body?.classList.contains("tvp-page") || document.body?.hasAttribute("data-skip-global-drop")) return;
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

    function isIndividualDropZone(e) {
        return Boolean(e && e.target && typeof e.target.closest === "function" && e.target.closest(".tvp-thumb, [data-pwt-own-drop]"));
    }

    window.addEventListener("dragenter", (e) => {
        if (!isFileDrag(e)) return;
        if (isIndividualDropZone(e)) {
            hideOverlay();
            return;
        }
        e.preventDefault();
        dragDepth += 1;
        showOverlay();
    });

    window.addEventListener("dragover", (e) => {
        if (!isFileDrag(e)) return;
        if (isIndividualDropZone(e)) {
            hideOverlay();
            return;
        }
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
        if (isIndividualDropZone(e)) {
            hideOverlay();
            return;
        }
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

    const handleRegistry = new Map(); // element -> { applyHeight, reset, getHeight, getStorageKey, handle }

    function attachHandle(target, options = {}) {
        if (!target || target.dataset.pwtResizable === "1") return null;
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
                if (options.clearMaxHeight) target.style.maxHeight = "none";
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

        const entry = {
            target,
            handle,
            storageKey,
            minH,
            maxH,
            applyHeight,
            reset() {
                target.style.height = "";
                target.style.maxHeight = "";
                delete handle.dataset.lastHeight;
                saveHeight(storageKey, 0);
            },
            getPeers: () => []
        };
        handleRegistry.set(target, entry);

        let dragging = false;
        let startY = 0;
        let startH = 0;
        let peerStarts = [];

        handle.addEventListener("pointerdown", (e) => {
            if (e.button !== 0 && e.pointerType === "mouse") return;
            e.preventDefault();
            dragging = true;
            startY = e.clientY;
            startH = target.getBoundingClientRect().height || minH;
            const peers = entry.getPeers();
            const myRect = target.getBoundingClientRect();
            peerStarts = peers.map((p) => {
                const pRect = p.target.getBoundingClientRect();
                const isSideBySide = Math.abs(pRect.left - myRect.left) > 40;
                return {
                    peer: p,
                    startH: pRect.height || p.minH,
                    isSideBySide
                };
            });
            handle.classList.add("is-dragging");
            peerStarts.forEach(({ peer, isSideBySide }) => {
                if (isSideBySide) peer.handle.classList.add("is-dragging");
            });
            document.body.style.cursor = "ns-resize";
            document.body.style.userSelect = "none";
            try { handle.setPointerCapture(e.pointerId); } catch (_) {}
        });

        handle.addEventListener("pointermove", (e) => {
            if (!dragging) return;
            const deltaY = e.clientY - startY;
            const nextH = applyHeight(startH + deltaY);
            handle.dataset.lastHeight = String(nextH);
            const appliedDelta = nextH - startH;
            peerStarts.forEach(({ peer, startH: pStartH, isSideBySide }) => {
                if (!isSideBySide) return;
                const pNext = peer.applyHeight(pStartH + appliedDelta);
                peer.handle.dataset.lastHeight = String(pNext);
            });
        });

        const endDrag = (e) => {
            if (!dragging) return;
            dragging = false;
            handle.classList.remove("is-dragging");
            peerStarts.forEach(({ peer }) => peer.handle.classList.remove("is-dragging"));
            document.body.style.cursor = "";
            document.body.style.userSelect = "";
            if (e && e.pointerId != null) {
                try { handle.releasePointerCapture(e.pointerId); } catch (_) {}
            }
            const finalH = Number(handle.dataset.lastHeight) || Math.round(target.getBoundingClientRect().height);
            saveHeight(storageKey, finalH);
            peerStarts.forEach(({ peer, isSideBySide }) => {
                if (!isSideBySide) return;
                const pf = Number(peer.handle.dataset.lastHeight) || Math.round(peer.target.getBoundingClientRect().height);
                saveHeight(peer.storageKey, pf);
            });
            peerStarts = [];
        };

        handle.addEventListener("pointerup", endDrag);
        handle.addEventListener("pointercancel", endDrag);

        handle.addEventListener("dblclick", () => {
            const myRect = target.getBoundingClientRect();
            entry.reset();
            entry.getPeers().forEach((peer) => {
                const pRect = peer.target.getBoundingClientRect();
                if (Math.abs(pRect.left - myRect.left) > 40) peer.reset();
            });
        });

        return entry;
    }

    function linkResizePeers(elements) {
        const entries = elements.map((el) => handleRegistry.get(el)).filter(Boolean);
        if (entries.length < 2) return;
        entries.forEach((entry) => {
            entry.getPeers = () => entries.filter((other) => other !== entry);
        });
        // Sync stale mismatched saved heights when peers are rendered side-by-side
        const firstRect = entries[0].target.getBoundingClientRect();
        const isSideBySide = entries.some((entry, idx) => idx > 0 && Math.abs(entry.target.getBoundingClientRect().left - firstRect.left) > 40);
        if (isSideBySide) {
            const savedHeights = entries.map((e) => readSavedHeight(e.storageKey));
            if (savedHeights.some((h) => h > 0)) {
                const targetH = Math.max(...entries.map((e, idx) => savedHeights[idx] || Math.round(e.target.getBoundingClientRect().height)));
                const needsSync = entries.some((e) => Math.abs(Math.round(e.target.getBoundingClientRect().height) - targetH) > 1);
                if (needsSync && targetH >= 80) {
                    entries.forEach((e) => {
                        const applied = e.applyHeight(targetH);
                        saveHeight(e.storageKey, applied);
                    });
                }
            }
        }
    }

    // 1. Audio Bass Booster Playlist & Queue panel
    const queueList = document.getElementById("abbQueueList");
    if (queueList) {
        attachHandle(queueList, { mode: "maxHeight", minHeight: 84, fallbackKey: "abbQueueList" });
    }

    // 1b. UUID Generator output list panel
    const uuidList = document.getElementById("uuidList");
    if (uuidList) {
        attachHandle(uuidList, { mode: "maxHeight", minHeight: 88, fallbackKey: "uuidList" });
    }

    // 1c. Grammar Checker suggestions panel
    const gcIssuesList = document.getElementById("gcIssuesList");
    if (gcIssuesList) {
        attachHandle(gcIssuesList, {
            mode: "height",
            minHeight: 100,
            maxHeight: Math.max(900, Math.round((window.innerHeight || 800) * 1.4)),
            clearMaxHeight: true,
            fallbackKey: "gcIssuesList"
        });
    }

    // 2. Vertically resizable textareas across text & developer tools
    document.querySelectorAll("textarea").forEach((ta, idx) => {
        if (ta.classList.contains("file-stats-box")) return;
        if (ta.hidden || ta.getAttribute("aria-hidden") === "true") return;
        const computedResize = (window.getComputedStyle(ta).resize || "").toLowerCase();
        const isTextTool = /base64|case-converter|favicon-generator|find-replace|grammar-checker|json-formatter|password-generator|regex-tester|uuid-generator/i.test(pageKey);
        if (computedResize === "vertical" || computedResize === "both" || isTextTool) {
            const cssMin = parseFloat(getComputedStyle(ta).minHeight) || 0;
            const attrMin = parseFloat(ta.getAttribute("data-resize-min") || "") || 0;
            const taMinH = attrMin > 0
                ? attrMin
                : (cssMin > 0 ? Math.max(48, Math.min(100, Math.round(cssMin))) : 68);
            attachHandle(ta, { mode: "height", minHeight: taMinH, fallbackKey: `textarea_${idx}` });
        }
    });

    // 3. Link side-by-side textarea resize handles inside shared grids (.b64-grid, .tool-grid, .rt-grid, etc.)
    document.querySelectorAll(".b64-grid, .tool-grid, .rt-grid").forEach((grid) => {
        const tas = Array.from(grid.querySelectorAll("textarea")).filter((el) => handleRegistry.has(el));
        if (tas.length >= 2) linkResizePeers(tas);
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

    // ==================== Per-Tool Keyboard Shortcuts & Hover Tooltips ====================
    function getNormalizedToolKey() {
        const raw = (window.location.pathname || "").toLowerCase().replace(/\/index\.html$/, "").replace(/\.html$/, "").replace(/^\/+|\/+$/g, "");
        const slug = raw.split("/").pop() || "";
        const aliasMap = {
            "avif-to-png-converter": "avif-to-png",
            "compress-image-to-2mb": "compress-image-2mb",
            "image-to-ico-converter": "image-to-ico",
            "internet-speed-test": "speed",
            "local-video-player": "video",
            "remove-audio-from-video": "remove-audio-video",
            "video-to-audio-converter": "convert",
            "what-is-my-ip-address": "ip",
            "youtube-tags-finder": "bulk",
            "youtube-thumbnail-device-preview": "preview",
            "bass-booster": "audio-bass-booster"
        };
        return aliasMap[slug] || slug;
    }

    const TOOL_SHORTCUT_DEFS = {
        "ai-background-remover": {
            title: "Background Remover",
            actions: [
                { key: "u", label: "Upload image", kbd: "U", sel: "#abrFile", type: "file" },
                { key: "r", label: "Remove background", kbd: "R", sel: "#abrRunBtn" },
                { key: "d", label: "Download PNG", kbd: "D", sel: "#abrDownloadBtn" }
            ]
        },
        "aspect-ratio-calculator": {
            title: "Aspect Ratio Calculator",
            actions: [
                { key: "u", label: "Upload image", kbd: "U", sel: "#arImageInput", type: "file" },
                { key: "s", label: "Swap ratio sides", kbd: "S", sel: "#arSwap" },
                { key: "r", label: "Reset", kbd: "R", sel: "#arReset" }
            ]
        },
        "avif-to-png": {
            title: "AVIF to PNG Converter",
            actions: [
                { key: "u", label: "Upload AVIF", kbd: "U", sel: "#a2pFile", type: "file" },
                { key: "r", label: "Convert to PNG", kbd: "R", sel: "#a2pRunBtn" },
                { key: "d", label: "Download PNG", kbd: "D", sel: "#a2pDownloadBtn" }
            ]
        },
        "base64-encoder-decoder": {
            title: "Base64 Encoder / Decoder",
            actions: [
                { key: "e", label: "Encode", kbd: "E", sel: "#b64Encode" },
                { key: "g", label: "Decode", kbd: "G", sel: "#b64Decode" },
                { key: "s", label: "Swap", kbd: "S", sel: "#b64Swap" },
                { key: "c", label: "Copy output", kbd: "C", sel: "#b64Copy" }
            ]
        },
        "birthdate-calculator": {
            title: "Birthdate Calculator",
            actions: [
                { key: "r", label: "Calculate age", kbd: "R", sel: "#bdCalcBtn" },
                { key: "t", label: "Use today", kbd: "T", sel: "#bdTodayBtn" }
            ]
        },
        "bulk": {
            title: "Video Tags Finder",
            actions: [
                { key: "c", label: "Copy tags", kbd: "C", sel: "#copyTagsBtn" }
            ]
        },
        "case-converter": {
            title: "Case Converter",
            actions: [
                { key: "s", label: "Sentence case", kbd: "S", sel: "#ccSentence" }
            ]
        },
        "compress-image-2mb": {
            title: "Compress Image to 2MB",
            actions: [
                { key: "u", label: "Upload image", kbd: "U", sel: "#c2File", type: "file" },
                { key: "r", label: "Compress to 2MB", kbd: "R", sel: "#c2RunBtn" },
                { key: "d", label: "Download image", kbd: "D", sel: "#c2DownloadBtn" }
            ]
        },
        "compress-jpg": {
            title: "JPG Compressor",
            actions: [
                { key: "u", label: "Upload JPG", kbd: "U", sel: "#cjpgFile", type: "file" },
                { key: "r", label: "Compress JPG", kbd: "R", sel: "#cjpgRunBtn" },
                { key: "d", label: "Download JPG", kbd: "D", sel: "#cjpgDownloadBtn" }
            ]
        },
        "compress-pdf": {
            title: "PDF Compressor",
            actions: [
                { key: "u", label: "Upload PDF", kbd: "U", sel: "#pdfFile", type: "file" },
                { key: "r", label: "Compress PDF", kbd: "R", sel: "#pdfRunBtn" },
                { key: "d", label: "Download PDF", kbd: "D", sel: "#pdfDownloadBtn" }
            ]
        },
        "compress-png": {
            title: "PNG Compressor",
            actions: [
                { key: "u", label: "Upload PNG", kbd: "U", sel: "#cpngFile", type: "file" },
                { key: "r", label: "Compress PNG", kbd: "R", sel: "#cpngRunBtn" },
                { key: "d", label: "Download PNG", kbd: "D", sel: "#cpngDownloadBtn" }
            ]
        },
        "convert": {
            title: "Video to Audio Converter",
            actions: [
                { key: "u", label: "Upload video", kbd: "U", sel: "#videoFile", type: "file" },
                { key: " ", code: "Space", altKey: "k", label: "Play / Pause preview", kbd: "Space / K", sel: "#previewPlayBtn" },
                { key: "m", label: "Mute preview", kbd: "M", sel: "#previewVolumeBtn" },
                { key: "r", label: "Convert to audio", kbd: "R", sel: "#convertBtn" },
                { key: "d", label: "Download audio", kbd: "D", sel: "#downloadBtn" }
            ]
        },
        "favicon-generator": {
            title: "Favicon Generator",
            actions: [
                { key: "u", label: "Upload logo", kbd: "U", sel: "#fgFile", type: "file" },
                { key: "g", label: "Generate favicons", kbd: "G", sel: "#fgGenerateBtn" },
                { key: "d", label: "Download all PNG", kbd: "D", sel: "#fgDownloadAllBtn" },
                { key: "i", label: "Download ICO", kbd: "I", sel: "#fgDownloadIcoBtn" },
                { key: "c", label: "Copy HTML tags", kbd: "C", sel: "#fgCopyCodeBtn" }
            ]
        },
        "find-replace-text": {
            title: "Find & Replace Text",
            actions: [
                { key: "r", label: "Replace text", kbd: "R", sel: "#frRunBtn" },
                { key: "c", label: "Copy result", kbd: "C", sel: "#frCopyBtn" }
            ]
        },
        "image-resizer": {
            title: "Image Resizer",
            actions: [
                { key: "u", label: "Upload image", kbd: "U", sel: "#irFile", type: "file" },
                { key: "r", label: "Resize image", kbd: "R", sel: "#irRunBtn" },
                { key: "d", label: "Download image", kbd: "D", sel: "#irDownloadBtn" }
            ]
        },
        "image-to-ico": {
            title: "Image to ICO Converter",
            actions: [
                { key: "u", label: "Upload images", kbd: "U", sel: "#icoFile", type: "file" },
                { key: "r", label: "Convert selected", kbd: "R", sel: "#icoRunBtn" },
                { key: "a", label: "Convert all", kbd: "A", sel: "#icoRunAllBtn" },
                { key: "d", label: "Download ZIP", kbd: "D", sel: "#icoZipBtn" }
            ]
        },
        "ip": {
            title: "What Is My IP",
            actions: [
                { key: "r", label: "Refresh IP", kbd: "R", sel: "#refreshIpBtn" },
                { key: "4", label: "Copy IPv4", kbd: "4", sel: "#copyIpv4Btn" },
                { key: "6", label: "Copy IPv6", kbd: "6", sel: "#copyIpv6Btn" }
            ]
        },
        "json-formatter-validator": {
            title: "JSON Formatter & Validator",
            actions: [
                { key: "b", label: "Beautify JSON", kbd: "B", sel: "#jsonBeautify" },
                { key: "m", label: "Minify JSON", kbd: "M", sel: "#jsonMinify" },
                { key: "v", label: "Validate JSON", kbd: "V", sel: "#jsonValidate" },
                { key: "c", label: "Copy output", kbd: "C", sel: "#jsonCopy" },
                { key: "d", label: "Download .json", kbd: "D", sel: "#jsonDownload" }
            ]
        },
        "media-speed-changer": {
            title: "Media Speed Changer",
            actions: [
                { key: "u", label: "Upload media", kbd: "U", sel: "#mscFile", type: "file" },
                { key: "r", label: "Change speed", kbd: "R", sel: "#mscRunBtn" },
                { key: "d", label: "Download output", kbd: "D", sel: "#mscDownloadBtn" }
            ]
        },
        "merge-pdf": {
            title: "Merge PDF",
            actions: [
                { key: "u", label: "Upload PDFs", kbd: "U", sel: "#mpdfFiles", type: "file" },
                { key: "r", label: "Merge PDF", kbd: "R", sel: "#mpdfRunBtn" },
                { key: "d", label: "Download PDF", kbd: "D", sel: "#mpdfDownloadBtn" }
            ]
        },
        "password-generator": {
            title: "Password Generator",
            actions: [
                { key: "g", label: "Generate passwords", kbd: "G", sel: "#pgGenerate" },
                { key: "c", label: "Copy all", kbd: "C", sel: "#pgCopy" }
            ]
        },
        "preview": {
            title: "Video Thumbnail Preview",
            actions: [
                { key: "u", label: "Upload thumbnail", kbd: "U", sel: "#tvpFileInput", type: "file" },
                { key: "s", label: "Shuffle preview", kbd: "S", sel: "#tvpShuffleBtn" },
                { key: "r", label: "Reset", kbd: "R", sel: "#tvpResetBtn" }
            ]
        },
        "regex-tester": {
            title: "Regex Tester",
            actions: [
                { key: "r", label: "Run test", kbd: "R", sel: "#rtRun" },
                { key: "c", label: "Copy replace preview", kbd: "C", sel: "#rtCopy" }
            ]
        },
        "remove-audio-video": {
            title: "Remove Audio from Video",
            actions: [
                { key: "u", label: "Upload video", kbd: "U", sel: "#ravFile", type: "file" },
                { key: "r", label: "Remove audio", kbd: "R", sel: "#ravConvertBtn" },
                { key: "d", label: "Download silent video", kbd: "D", sel: "#ravDownloadBtn" }
            ]
        },
        "round-corners-image": {
            title: "Round Corners Image",
            actions: [
                { key: "u", label: "Upload image", kbd: "U", sel: "#rciFile", type: "file" },
                { key: "r", label: "Apply rounded corners", kbd: "R", sel: "#rciRunBtn" },
                { key: "d", label: "Download PNG", kbd: "D", sel: "#rciDownloadBtn" }
            ]
        },
        "speed": {
            title: "Internet Speed Test",
            actions: [
                { key: "s", altKey: "r", label: "Start speed test", kbd: "S / R", sel: "#startSpeedBtn" },
                { key: "c", label: "Copy results", kbd: "C", sel: "#copySpeedBtn" }
            ]
        },
        "grammar-checker": {
            title: "Grammar Checker",
            actions: [
                { key: "g", label: "Check grammar", kbd: "G", sel: "#gcCheckBtn" },
                { key: "f", label: "Fix all issues", kbd: "F", sel: "#gcFixAllBtn" },
                { key: "c", label: "Copy text", kbd: "C", sel: "#gcCopyBtn" },
                { key: "d", label: "Download TXT", kbd: "D", sel: "#gcDownloadBtn" }
            ]
        },
        "qr-code-generator": {
            title: "QR Code Generator",
            actions: [
                { key: "d", label: "Download PNG", kbd: "D", sel: "#qrDownloadPngBtn" },
                { key: "s", label: "Download SVG", kbd: "S", sel: "#qrDownloadSvgBtn" },
                { key: "c", label: "Copy PNG", kbd: "C", sel: "#qrCopyPngBtn" }
            ]
        },
        "uuid-generator": {
            title: "UUID Generator",
            actions: [
                { key: "g", label: "Generate UUIDs", kbd: "G", sel: "#uuidGenerate" },
                { key: "c", label: "Copy all", kbd: "C", sel: "#uuidCopy" },
                { key: "d", label: "Download TXT", kbd: "D", sel: "#uuidDownload" },
                { key: "v", label: "Validate", kbd: "V", sel: "#uuidCheck" }
            ]
        },
        "video-trimmer": {
            title: "Video Trimmer & Merger",
            actions: [
                { key: "u", label: "Upload video(s)", kbd: "U", sel: "#trimFile", type: "file" },
                { key: " ", code: "Space", altKey: "k", label: "Play / Pause preview", kbd: "Space / K", sel: "#vmVideoPlayBtn" },
                { key: "r", label: "Trim / Merge video", kbd: "R", sel: "#trimRunBtn" },
                { key: "d", label: "Download video", kbd: "D", sel: "#trimDownloadBtn" }
            ]
        }
    };

    const currentToolKey = getNormalizedToolKey();
    const activeToolDef = TOOL_SHORTCUT_DEFS[currentToolKey] || null;
    if (activeToolDef) {
        const items = activeToolDef.actions
            .filter((a) => document.querySelector(a.sel))
            .map((a) => [a.label, a.kbd]);

        if (items.length) {
            const existing = Array.isArray(window.__pwtExtraShortcuts) ? window.__pwtExtraShortcuts : [];
            window.__pwtExtraShortcuts = [{ title: activeToolDef.title, items }, ...existing];
        }

        const bindToolTips = () => {
            activeToolDef.actions.forEach((a) => {
                const el = document.querySelector(a.sel);
                if (!el) return;
                if (a.type === "file") {
                    const drop = document.querySelector(".drop-zone");
                    if (drop) bindShortcutTip(drop, a.label, a.kbd);
                } else {
                    bindShortcutTip(el, a.label, a.kbd);
                }
            });
        };
        bindToolTips();
        setTimeout(bindToolTips, 180);

        document.addEventListener("keydown", (e) => {
            if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || isEditableTarget(e.target)) return;
            const key = (e.key || "").toLowerCase();
            const tgt = e.target;
            const tag = tgt && tgt.tagName ? tgt.tagName.toLowerCase() : "";
            for (const a of activeToolDef.actions) {
                const matches = (a.code && e.code === a.code) || key === a.key || (a.altKey && key === a.altKey);
                if (!matches) continue;
                if (a.code === "Space" && (tag === "button" || tag === "a" || tag === "summary")) return;
                const el = document.querySelector(a.sel);
                if (!el) continue;
                if (el.disabled || el.classList.contains("hidden")) continue;
                const style = window.getComputedStyle(el);
                if (a.type !== "file" && (style.display === "none" || style.visibility === "hidden")) continue;
                e.preventDefault();
                el.click();
                return;
            }
        });
    }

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

function initGlobalRangeSliders() {
    if (!document.getElementById("pwt-global-slider-style")) {
        const sst = document.createElement("style");
        sst.id = "pwt-global-slider-style";
        sst.textContent = `
            input[type="range"]:not(.rci-color-hue) {
                --pwt-s-fill: #525252;
                --pwt-s-rest: #D4D4D4;
                --pwt-s-border: transparent;
                --pwt-s-thumb: #1A1A1A;
                --pwt-s-thumb-border: #FFFFFF;
                -webkit-appearance: none !important;
                appearance: none !important;
                background: transparent !important;
                background-color: transparent !important;
                background-image: none !important;
                border: none !important;
                border-radius: 0 !important;
                box-shadow: none !important;
                outline: none !important;
                padding: 0 !important;
                height: 22px !important;
                cursor: pointer;
                vertical-align: middle;
                accent-color: #525252;
            }
            html[data-theme="dark"] input[type="range"]:not(.rci-color-hue),
            body[data-theme="dark"] input[type="range"]:not(.rci-color-hue),
            html:not([data-theme="light"]) input[type="range"]:not(.rci-color-hue) {
                --pwt-s-fill: #7A7A7A;
                --pwt-s-rest: #2A2A2A;
                --pwt-s-border: transparent;
                --pwt-s-thumb: #E5E5E5;
                --pwt-s-thumb-border: #141414;
                accent-color: #7A7A7A;
            }
            html[data-theme="light"] input[type="range"]:not(.rci-color-hue),
            body[data-theme="light"] input[type="range"]:not(.rci-color-hue) {
                --pwt-s-fill: #525252;
                --pwt-s-rest: #D4D4D4;
                --pwt-s-border: transparent;
                --pwt-s-thumb: #1A1A1A;
                --pwt-s-thumb-border: #FFFFFF;
                accent-color: #525252;
            }
            input[type="range"]:not(.rci-color-hue):focus,
            input[type="range"]:not(.rci-color-hue):focus-visible {
                background: transparent !important;
                background-color: transparent !important;
                background-image: none !important;
                border: none !important;
                box-shadow: none !important;
                outline: none !important;
            }
            input[type="range"]:not(.rci-color-hue)::-webkit-slider-runnable-track {
                height: 5px !important;
                border-radius: 999px !important;
                background-color: var(--pwt-s-rest) !important;
                background-image: linear-gradient(var(--pwt-s-fill), var(--pwt-s-fill)) !important;
                background-repeat: no-repeat !important;
                background-size: var(--progress, 0%) 100% !important;
                border: 0 !important;
                box-shadow: none !important;
            }
            input[type="range"]:not(.rci-color-hue)::-webkit-slider-thumb {
                -webkit-appearance: none !important;
                appearance: none !important;
                width: 16px !important;
                height: 16px !important;
                margin-top: -5.5px !important;
                border-radius: 50% !important;
                background: var(--pwt-s-thumb) !important;
                border: 2px solid var(--pwt-s-thumb-border) !important;
                box-shadow: none !important;
                cursor: pointer !important;
                transition: transform 0.12s ease !important;
            }
            input[type="range"]:not(.rci-color-hue)::-webkit-slider-thumb:hover {
                transform: scale(1.12);
            }
            input[type="range"]:not(.rci-color-hue)::-moz-range-track {
                height: 9px !important;
                border-radius: 999px !important;
                background: var(--pwt-s-rest) !important;
                border: 1px solid var(--pwt-s-border) !important;
                box-shadow: none !important;
            }
            input[type="range"]:not(.rci-color-hue)::-moz-range-progress {
                height: 9px !important;
                border-radius: 999px !important;
                background: var(--pwt-s-fill) !important;
                border: 1px solid var(--pwt-s-border) !important;
            }
            input[type="range"]:not(.rci-color-hue)::-moz-range-thumb {
                width: 19px !important;
                height: 19px !important;
                border-radius: 50% !important;
                background: var(--pwt-s-thumb) !important;
                border: 1.5px solid var(--pwt-s-thumb-border) !important;
                box-shadow: none !important;
                cursor: pointer !important;
                transition: transform 0.12s ease !important;
            }
            @media (max-width: 1080px), (hover: none), (pointer: coarse) {
                input[type="range"]:not(.rci-color-hue) {
                    height: 28px !important;
                }
                input[type="range"]:not(.rci-color-hue)::-webkit-slider-runnable-track {
                    height: 10px !important;
                }
                input[type="range"]:not(.rci-color-hue)::-webkit-slider-thumb {
                    width: 20px !important;
                    height: 20px !important;
                    margin-top: -6px !important;
                }
                input[type="range"]:not(.rci-color-hue)::-moz-range-track,
                input[type="range"]:not(.rci-color-hue)::-moz-range-progress {
                    height: 10px !important;
                }
                input[type="range"]:not(.rci-color-hue)::-moz-range-thumb {
                    width: 20px !important;
                    height: 20px !important;
                }
            }
        `;
        document.head.appendChild(sst);
    }

    const syncProgress = (el) => {
        if (!el || el.type !== "range" || el.classList.contains("rci-color-hue")) return;
        const min = Number.isFinite(Number(el.min)) ? Number(el.min) : 0;
        const max = Number.isFinite(Number(el.max)) ? Number(el.max) : 100;
        const val = Number.isFinite(Number(el.value)) ? Number(el.value) : min;
        const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
        el.style.setProperty("--progress", `${pct}%`);
    };

    const syncAll = () => {
        document.querySelectorAll('input[type="range"]:not(.rci-color-hue)').forEach(syncProgress);
    };

    syncAll();
    document.addEventListener("input", (e) => syncProgress(e.target), true);
    document.addEventListener("change", (e) => syncProgress(e.target), true);
    document.addEventListener("timeupdate", () => {
        document.querySelectorAll('input[type="range"].preview-seek, input[type="range"]#trimSeek, input[type="range"]#vpSeek, input[type="range"]#abbSeek').forEach(syncProgress);
    }, true);
    window.addEventListener("load", syncAll);
    setTimeout(syncAll, 250);
}

// Shared helper: strip file extensions & tidy underscores for UI display across all tools
window.pwtCleanFileName = function (rawName) {
    let s = String(rawName || "").trim();
    if (!s) return "";
    // 1. Remove trailing file extension(s) (audio, video, image, doc, subtitle, etc.)
    s = s.replace(/\.[a-z0-9]{2,5}$/i, "");
    s = s.replace(/\.(mp3|wav|m4a|aac|flac|ogg|opus|wma|aiff?|alac|mp4|mkv|mov|webm|avi|mpeg|mpg|3gp|m4v|ts|png|jpe?g|webp|avif|gif|bmp|ico|svg|pdf|srt|vtt)$/i, "");
    const fallbackNoExt = s.replace(/_+/g, " ").replace(/\s{2,}/g, " ").trim();

    // 2. Remove bracketed/parenthesized site/domain names like [SpotiDown.App] or (www.site.com)
    const DOMAIN_RE = /(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:app|com|net|org|io|in|co|cc|me|is|to|fm|tv|ws|xyz|pro|info|biz|vip|site|online|club|store|cloud|live|dev|tech|music|download|downloads|tube|mp3|pk|uk|us|nl|de|fr|ru|gg|ly|pw|mobi)(?:\/[^\s)\]]*)?/gi;
    s = s.replace(new RegExp(`[\\[\\(]\\s*${DOMAIN_RE.source}\\s*[\\]\\)]`, "gi"), " ");

    // 3. Remove leading/trailing/standalone domain/site prefixes or suffixes (e.g. "SpotiDown.App - ")
    s = s.replace(new RegExp(`^\\s*${DOMAIN_RE.source}\\s*(?:[-–—|•_]+\\s*|\\s+)`, "i"), "");
    s = s.replace(new RegExp(`(?:\\s*[-–—|•_]+\\s*|\\s+)${DOMAIN_RE.source}\\s*$`, "i"), "");
    s = s.replace(new RegExp(`(?:^|\\s)${DOMAIN_RE.source}(?:\\s|$)`, "gi"), " ");

    // 4. Replace underscores with spaces and tidy leading/trailing separators & whitespace
    s = s.replace(/_+/g, " ");
    s = s.replace(/^[\s\-–—|•·]+|[\s\-–—|•·]+$/g, "");
    s = s.replace(/\s{2,}/g, " ").trim();

    return s || fallbackNoExt || String(rawName || "").trim();
};

function initEmailDomainAutocomplete() {
    if (window.__pwtEmailAutoInit) return;
    const emailInputs = Array.from(document.querySelectorAll('input[type="email"]'));
    if (!emailInputs.length) return;
    window.__pwtEmailAutoInit = true;

    const DOMAINS = [
        "gmail.com",
        "outlook.com",
        "hotmail.com",
        "yahoo.com",
        "icloud.com",
        "proton.me",
        "protonmail.com",
        "live.com",
        "msn.com",
        "zoho.com",
        "aol.com",
        "yandex.com",
        "gmx.com",
        "mail.com",
        "rediffmail.com",
        "me.com",
        "fastmail.com",
        "tuta.com"
    ];

    if (!document.getElementById("pwt-email-suggest-styles")) {
        const st = document.createElement("style");
        st.id = "pwt-email-suggest-styles";
        st.textContent = `
            #pwtEmailSuggest {
                position: fixed;
                z-index: 10075;
                max-height: 240px;
                overflow-y: auto;
                display: flex;
                flex-direction: column;
                gap: 2px;
                padding: 6px;
                border-radius: 11px;
                border: 1px solid #2E2E2E;
                background: #121212;
                box-shadow: 0 16px 40px rgba(0, 0, 0, 0.65);
                box-sizing: border-box;
                scrollbar-width: thin;
                scrollbar-color: #3A3A3A transparent;
            }
            #pwtEmailSuggest[hidden] { display: none !important; }
            [data-theme="light"] #pwtEmailSuggest {
                background: #FFFFFF;
                border-color: #D4D4D4;
                box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14);
                scrollbar-color: #BDBDBD transparent;
            }
            #pwtEmailSuggest .pwt-em-opt {
                flex: 0 0 auto !important;
                width: 100% !important;
                min-height: 34px !important;
                height: auto !important;
                padding: 6px 10px !important;
                margin: 0 !important;
                border: 0 !important;
                border-radius: 7px !important;
                background: transparent !important;
                background-image: none !important;
                color: #B3B3B3 !important;
                text-align: left !important;
                font-size: 0.85rem !important;
                font-weight: 500 !important;
                line-height: 1.25 !important;
                cursor: pointer !important;
                box-shadow: none !important;
                text-shadow: none !important;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            #pwtEmailSuggest .pwt-em-opt strong {
                color: #F1F1F1 !important;
                font-weight: 700 !important;
            }
            #pwtEmailSuggest .pwt-em-opt:hover,
            #pwtEmailSuggest .pwt-em-opt.is-active {
                background: #262626 !important;
            }
            [data-theme="light"] #pwtEmailSuggest .pwt-em-opt {
                color: #666666 !important;
            }
            [data-theme="light"] #pwtEmailSuggest .pwt-em-opt strong {
                color: #0F0F0F !important;
            }
            [data-theme="light"] #pwtEmailSuggest .pwt-em-opt:hover,
            [data-theme="light"] #pwtEmailSuggest .pwt-em-opt.is-active {
                background: #F0F0F0 !important;
            }
        `;
        document.head.appendChild(st);
    }

    const menu = document.createElement("div");
    menu.id = "pwtEmailSuggest";
    menu.hidden = true;
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-label", "Email domain suggestions");
    document.body.appendChild(menu);

    let activeInput = null;
    let activeIdx = 0;
    let currentMatches = [];
    let currentLocal = "";

    function escapeHtml(s) {
        return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    function hideMenu() {
        menu.hidden = true;
        activeInput = null;
        currentMatches = [];
        activeIdx = 0;
    }

    function positionMenu(input) {
        if (!input || menu.hidden) return;
        const r = input.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const width = Math.max(180, Math.min(r.width, vw - 16));
        let left = r.left;
        if (left + width > vw - 8) left = vw - width - 8;
        if (left < 8) left = 8;
        menu.style.width = `${Math.round(width)}px`;
        const ph = Math.min(menu.scrollHeight || 200, 240);
        const spaceBelow = vh - r.bottom - 8;
        const top = spaceBelow >= Math.min(ph, 150) || spaceBelow >= r.top - 8
            ? r.bottom + 5
            : Math.max(8, r.top - ph - 5);
        menu.style.left = `${Math.round(left)}px`;
        menu.style.top = `${Math.round(top)}px`;
    }

    function applyChoice(domain) {
        if (!activeInput) return;
        const target = activeInput;
        target.value = `${currentLocal}@${domain}`;
        hideMenu();
        target.dispatchEvent(new Event("input", { bubbles: true }));
        target.dispatchEvent(new Event("change", { bubbles: true }));
        target.focus();
    }

    function syncActive() {
        const opts = Array.from(menu.querySelectorAll(".pwt-em-opt"));
        opts.forEach((btn, i) => {
            const on = i === activeIdx;
            btn.classList.toggle("is-active", on);
            btn.setAttribute("aria-selected", on ? "true" : "false");
            if (on) btn.scrollIntoView({ block: "nearest" });
        });
    }

    function updateMenu(input) {
        const val = String(input.value || "").replace(/\s+/g, "");
        const atIdx = val.indexOf("@");
        if (atIdx <= 0 || val.indexOf("@", atIdx + 1) !== -1) {
            hideMenu();
            return;
        }
        const local = val.slice(0, atIdx);
        const typed = val.slice(atIdx + 1).toLowerCase();
        const matches = DOMAINS.filter((d) => d.startsWith(typed) && d !== typed);
        if (!matches.length) {
            hideMenu();
            return;
        }
        activeInput = input;
        currentLocal = local;
        currentMatches = matches;
        activeIdx = 0;
        menu.innerHTML = matches.map((d, i) => {
            const rest = d.slice(typed.length);
            return `<button type="button" class="pwt-em-opt${i === 0 ? " is-active" : ""}" data-domain="${d}" role="option" aria-selected="${i === 0 ? "true" : "false"}">${escapeHtml(local)}@${escapeHtml(typed)}<strong>${escapeHtml(rest)}</strong></button>`;
        }).join("");
        menu.querySelectorAll(".pwt-em-opt").forEach((btn, i) => {
            btn.addEventListener("pointerdown", (e) => {
                e.preventDefault();
                e.stopPropagation();
                applyChoice(btn.dataset.domain);
            });
            btn.addEventListener("mouseenter", () => {
                activeIdx = i;
                syncActive();
            });
        });
        menu.hidden = false;
        positionMenu(input);
    }

    emailInputs.forEach((input) => {
        input.setAttribute("autocomplete", "off");
        input.addEventListener("input", () => updateMenu(input));
        input.addEventListener("focus", () => {
            if (input.value.includes("@")) updateMenu(input);
        });
        input.addEventListener("keydown", (e) => {
            if (menu.hidden || activeInput !== input || !currentMatches.length) return;
            if (e.key === "ArrowDown") {
                e.preventDefault();
                activeIdx = (activeIdx + 1) % currentMatches.length;
                syncActive();
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                activeIdx = (activeIdx - 1 + currentMatches.length) % currentMatches.length;
                syncActive();
            } else if (e.key === "Enter" || e.key === "Tab") {
                e.preventDefault();
                applyChoice(currentMatches[activeIdx]);
            } else if (e.key === "Escape") {
                e.preventDefault();
                hideMenu();
            }
        });
        input.addEventListener("blur", () => {
            setTimeout(() => {
                if (activeInput === input) hideMenu();
            }, 80);
        });
    });

    document.addEventListener("pointerdown", (e) => {
        if (menu.hidden) return;
        if (menu.contains(e.target)) return;
        if (activeInput && activeInput.contains(e.target)) return;
        hideMenu();
    }, true);
    window.addEventListener("resize", () => { if (activeInput) positionMenu(activeInput); });
    window.addEventListener("scroll", () => { if (activeInput) positionMenu(activeInput); }, true);
}

function initCookieConsentBanner() {
    if (window.__pwtCookieInit) return;
    window.__pwtCookieInit = true;

    const CONSENT_KEY = "pwt-cookie-consent-v1";
    const SEEN_KEY = "pwt-cookie-prompted-v1";
    const COOKIE_NAME = "pwt_cookie_consent";

    function readCookieConsent() {
        try {
            const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=(granted|denied)(?:;|$)`));
            if (match) return match[1];
        } catch (_) {}
        return null;
    }

    function readConsent() {
        try {
            const raw = localStorage.getItem(CONSENT_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && (parsed.analytics === "granted" || parsed.analytics === "denied")) {
                    return parsed.analytics;
                }
            }
        } catch (_) {}
        return readCookieConsent();
    }

    function saveConsent(state) {
        try {
            localStorage.setItem(CONSENT_KEY, JSON.stringify({
                v: 1,
                analytics: state,
                ts: Date.now()
            }));
        } catch (_) {}
        try {
            const secure = window.location.protocol === "https:" ? "; Secure" : "";
            document.cookie = `${COOKIE_NAME}=${state}; path=/; max-age=31536000; SameSite=Lax${secure}`;
        } catch (_) {}
        markPrompted();
    }

    function hasBeenPrompted() {
        try {
            if (localStorage.getItem(SEEN_KEY) === "1") return true;
        } catch (_) {}
        try {
            if (sessionStorage.getItem(SEEN_KEY) === "1") return true;
        } catch (_) {}
        return false;
    }

    function markPrompted() {
        try { localStorage.setItem(SEEN_KEY, "1"); } catch (_) {}
        try { sessionStorage.setItem(SEEN_KEY, "1"); } catch (_) {}
    }

    function clearAnalyticsCookies() {
        try {
            const host = window.location.hostname || "";
            const parts = host.split(".");
            const domains = ["", host];
            if (parts.length >= 2) domains.push(`.${parts.slice(-2).join(".")}`);
            const names = document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => /^_ga($|_)|^_gid$|^_gat/.test(n));
            names.forEach((name) => {
                domains.forEach((domain) => {
                    const domPart = domain ? `; domain=${domain}` : "";
                    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domPart}`;
                });
            });
        } catch (_) {}
    }

    function applyConsent(state) {
        try {
            if (typeof window.gtag === "function") {
                window.gtag("consent", "update", {
                    analytics_storage: state,
                    ad_storage: "denied",
                    ad_user_data: "denied",
                    ad_personalization: "denied"
                });
            }
        } catch (_) {}
        if (state === "denied") clearAnalyticsCookies();
    }

    function injectStyles() {
        if (document.getElementById("pwt-cookie-styles")) return;
        const st = document.createElement("style");
        st.id = "pwt-cookie-styles";
        st.textContent = `
            .pwt-cookie-settings-link {
                appearance: none !important;
                border: 0 !important;
                background: transparent !important;
                background-image: none !important;
                padding: 0 !important;
                margin: 0 !important;
                min-height: 0 !important;
                height: auto !important;
                box-shadow: none !important;
                text-shadow: none !important;
                color: #B3B3B3 !important;
                font-family: inherit !important;
                font-size: 0.78rem !important;
                font-weight: 600 !important;
                line-height: 1.3 !important;
                cursor: pointer !important;
                text-decoration: none;
            }
            .pwt-cookie-settings-link:hover {
                color: #F1F1F1 !important;
                text-decoration: underline !important;
            }
            [data-theme="light"] .pwt-cookie-settings-link {
                color: #19191A !important;
            }
            [data-theme="light"] .pwt-cookie-settings-link:hover {
                color: #000000 !important;
            }
            .footer-links .pwt-cookie-settings-pill {
                appearance: none !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                margin: 0 !important;
                min-height: 0 !important;
                height: auto !important;
                padding: 7px 12px !important;
                border-radius: 999px !important;
                border: 1px solid #262626 !important;
                background: #0F0F0F !important;
                background-image: none !important;
                color: #F1F1F1 !important;
                font-family: inherit !important;
                font-size: 0.84rem !important;
                font-weight: 600 !important;
                line-height: normal !important;
                cursor: pointer !important;
                box-shadow: none !important;
                text-shadow: none !important;
            }
            .footer-links .pwt-cookie-settings-pill:hover {
                background: #1B1B1B !important;
                border-color: #3A3A3A !important;
            }
            [data-theme="light"] .footer-links .pwt-cookie-settings-pill {
                background: #FFFFFF !important;
                border-color: #2A2A2A !important;
                color: #0F0F0F !important;
            }
            [data-theme="light"] .footer-links .pwt-cookie-settings-pill:hover {
                background: #F2F2F2 !important;
                border-color: #B5B5B5 !important;
            }
            @media (max-width: 640px) {
                .nav-drawer-legal-links .pwt-cookie-settings-link {
                    font-size: 0.74rem !important;
                    white-space: nowrap !important;
                }
                body.legal-page .footer-links .pwt-cookie-settings-pill {
                    padding: 6px 11px !important;
                    font-size: 0.78rem !important;
                }
            }
            #pwtCookieBanner {
                position: fixed;
                right: 16px;
                left: auto;
                bottom: 16px;
                z-index: 10090;
                width: min(410px, calc(100vw - 32px));
                padding: 14px 16px;
                border-radius: 14px;
                border: 1px solid #2E2E2E;
                background: #141414;
                color: #E5E5E5;
                box-shadow: 0 16px 48px rgba(0, 0, 0, 0.68);
                display: flex;
                flex-direction: column;
                gap: 12px;
                box-sizing: border-box;
                opacity: 0;
                transform: translateY(14px);
                transition: opacity 0.22s ease, transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
            }
            #pwtCookieBanner.is-visible {
                opacity: 1;
                transform: translateY(0);
            }
            #pwtCookieBanner[hidden] { display: none !important; }
            [data-theme="light"] #pwtCookieBanner {
                background: #FFFFFF;
                border-color: #D4D4D4;
                color: #262626;
                box-shadow: 0 14px 40px rgba(0, 0, 0, 0.16);
            }
            #pwtCookieBanner .pwt-cb-head {
                display: flex;
                align-items: center;
                gap: 8px;
            }
            #pwtCookieBanner .pwt-cb-icon {
                width: 17px;
                height: 17px;
                color: #F1F1F1;
                flex: 0 0 17px;
            }
            [data-theme="light"] #pwtCookieBanner .pwt-cb-icon { color: #0F0F0F; }
            #pwtCookieBanner .pwt-cb-title {
                margin: 0 !important;
                font-size: 0.92rem !important;
                font-weight: 700 !important;
                line-height: 1.2 !important;
                color: #F1F1F1 !important;
            }
            [data-theme="light"] #pwtCookieBanner .pwt-cb-title { color: #0F0F0F !important; }
            #pwtCookieBanner .pwt-cb-text {
                margin: 0 !important;
                font-size: 0.81rem !important;
                line-height: 1.48 !important;
                color: #A8A8A8 !important;
            }
            [data-theme="light"] #pwtCookieBanner .pwt-cb-text { color: #525252 !important; }
            #pwtCookieBanner .pwt-cb-link {
                color: #F1F1F1 !important;
                font-weight: 600;
                text-decoration: underline;
                text-underline-offset: 2px;
                white-space: nowrap;
            }
            [data-theme="light"] #pwtCookieBanner .pwt-cb-link { color: #0F0F0F !important; }
            #pwtCookieBanner .pwt-cb-actions {
                display: flex;
                align-items: center;
                gap: 8px;
            }
            #pwtCookieBanner .pwt-cb-btn {
                flex: 1 1 0%;
                height: 36px !important;
                min-height: 36px !important;
                padding: 0 14px !important;
                margin: 0 !important;
                border-radius: 9px !important;
                font-size: 0.84rem !important;
                font-weight: 600 !important;
                line-height: 1 !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
                cursor: pointer !important;
                box-shadow: none !important;
                text-shadow: none !important;
                background-image: none !important;
                transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease !important;
            }
            #pwtCookieBanner #pwtCookieDecline {
                border: 1px solid #333333 !important;
                background: #1C1C1C !important;
                color: #D4D4D4 !important;
            }
            #pwtCookieBanner #pwtCookieDecline:hover {
                background: #262626 !important;
                border-color: #4A4A4A !important;
                color: #F1F1F1 !important;
            }
            [data-theme="light"] #pwtCookieBanner #pwtCookieDecline {
                border-color: #D4D4D4 !important;
                background: #FFFFFF !important;
                color: #262626 !important;
            }
            [data-theme="light"] #pwtCookieBanner #pwtCookieDecline:hover {
                background: #F2F2F2 !important;
                border-color: #B0B0B0 !important;
                color: #0F0F0F !important;
            }
            #pwtCookieBanner #pwtCookieAccept {
                border: 1px solid #E8E8E8 !important;
                background: #E8E8E8 !important;
                color: #0F0F0F !important;
            }
            #pwtCookieBanner #pwtCookieAccept:hover {
                background: #F5F5F5 !important;
                border-color: #F5F5F5 !important;
            }
            [data-theme="light"] #pwtCookieBanner #pwtCookieAccept {
                border-color: #1F1F1F !important;
                background: #1F1F1F !important;
                color: #FFFFFF !important;
            }
            [data-theme="light"] #pwtCookieBanner #pwtCookieAccept:hover {
                background: #333333 !important;
                border-color: #333333 !important;
            }
            .floating-scroll-btn {
                transition: bottom 0.22s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease, transform 0.2s ease, background-color 0.15s ease, border-color 0.15s ease;
            }
            html.pwt-cb-open .floating-scroll-btn {
                bottom: var(--pwt-cb-scroll-bottom, 190px) !important;
            }
            @media (max-width: 560px) {
                #pwtCookieBanner {
                    left: 12px;
                    right: 12px;
                    bottom: 12px;
                    width: auto;
                    padding: 13px 14px;
                }
            }
        `;
        document.head.appendChild(st);
    }

    function createBanner() {
        let banner = document.getElementById("pwtCookieBanner");
        if (banner) return banner;
        injectStyles();
        const baseUrl = getToolBaseUrl();
        const privacyHref = new URL("./privacy-policy/", baseUrl).href;
        banner = document.createElement("aside");
        banner.id = "pwtCookieBanner";
        banner.hidden = true;
        banner.setAttribute("role", "dialog");
        banner.setAttribute("aria-live", "polite");
        banner.setAttribute("aria-label", "Cookie consent");
        banner.innerHTML = `
            <div class="pwt-cb-head">
                <svg class="pwt-cb-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5v.01"/><path d="M16 15.5v.01"/><path d="M12 12v.01"/><path d="M11 17v.01"/><path d="M7 14v.01"/></svg>
                <p class="pwt-cb-title">Privacy &amp; Cookies</p>
            </div>
            <p class="pwt-cb-text">We use cookies and similar technologies to remember your preferences and help improve your experience. <a class="pwt-cb-link" href="${privacyHref}">Privacy Policy</a></p>
            <div class="pwt-cb-actions">
                <button type="button" id="pwtCookieDecline" class="pwt-cb-btn">Decline</button>
                <button type="button" id="pwtCookieAccept" class="pwt-cb-btn">Accept</button>
            </div>
        `;
        document.body.appendChild(banner);

        function syncScrollBtnOffset() {
            if (!banner || banner.hidden) {
                document.documentElement.classList.remove("pwt-cb-open");
                document.documentElement.style.removeProperty("--pwt-cb-scroll-bottom");
                return;
            }
            const rect = banner.getBoundingClientRect();
            const bottomGap = window.innerWidth <= 560 ? 12 : 16;
            const offset = Math.ceil(rect.height + bottomGap + 12);
            document.documentElement.style.setProperty("--pwt-cb-scroll-bottom", `${offset}px`);
            document.documentElement.classList.add("pwt-cb-open");
        }

        function choose(state) {
            saveConsent(state);
            applyConsent(state);
            banner.classList.remove("is-visible");
            document.documentElement.classList.remove("pwt-cb-open");
            document.documentElement.style.removeProperty("--pwt-cb-scroll-bottom");
            setTimeout(() => { banner.hidden = true; }, 220);
        }

        window.addEventListener("resize", () => {
            if (!banner.hidden) syncScrollBtnOffset();
        });
        banner.__syncScrollBtnOffset = syncScrollBtnOffset;

        banner.querySelector("#pwtCookieDecline").addEventListener("click", () => choose("denied"));
        banner.querySelector("#pwtCookieAccept").addEventListener("click", () => choose("granted"));
        return banner;
    }

    function showBanner() {
        const openDrawer = document.querySelector(".nav-drawer.is-open");
        if (openDrawer) {
            const closeBtn = openDrawer.querySelector(".nav-drawer-close");
            if (closeBtn) closeBtn.click();
        }
        const banner = createBanner();
        banner.hidden = false;
        if (typeof banner.__syncScrollBtnOffset === "function") banner.__syncScrollBtnOffset();
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                banner.classList.add("is-visible");
                if (typeof banner.__syncScrollBtnOffset === "function") banner.__syncScrollBtnOffset();
            });
        });
    }

    window.pwtOpenCookieSettings = showBanner;

    // Ensure footer Cookie Settings link has clean styles even when banner stays hidden
    injectStyles();

    // Also add Cookie Settings pill link to static .footer-links footers (home, legal pages)
    document.querySelectorAll(".footer-links").forEach((wrap) => {
        if (wrap.querySelector(".pwt-cookie-settings-pill")) return;
        const link = document.createElement("a");
        link.href = "#cookie-settings";
        link.setAttribute("role", "button");
        link.className = "pwt-cookie-settings-pill";
        link.textContent = "Cookie Settings";
        link.addEventListener("click", (e) => {
            e.preventDefault();
            showBanner();
        });
        link.addEventListener("keydown", (e) => {
            if (e.key === " ") {
                e.preventDefault();
                showBanner();
            }
        });
        const aboutLink = wrap.querySelector('a[href*="about-us"]');
        if (aboutLink) {
            wrap.insertBefore(link, aboutLink);
        } else {
            wrap.appendChild(link);
        }
    });

    const existing = readConsent();
    if (existing) {
        applyConsent(existing);
    } else if (!hasBeenPrompted()) {
        setTimeout(() => {
            if (readConsent() || hasBeenPrompted()) return;
            markPrompted();
            showBanner();
        }, 450);
    }
}

function initToolComments() {
    if (document.body.classList.contains('home-page')) return;
    if (document.getElementById('pwt-comments-script') || document.getElementById('pwtCommentsSection')) return;
    const rawPath = (location.pathname || '/').toLowerCase().replace(/index\.html$/, '').replace(/\/+$/, '') || '/';
    const excluded = new Set(['/', '/about-us', '/about-us.html', '/privacy-policy', '/privacy-policy.html', '/terms-and-conditions', '/terms-and-conditions.html']);
    if (excluded.has(rawPath)) return;
    const menuScript = Array.from(document.scripts).find((s) => s.src && /tools-menu\.js(\?|$)/.test(s.src));
    const scriptUrl = menuScript
        ? new URL('comments.js?v=28', menuScript.src).href
        : 'comments.js?v=28';
    const script = document.createElement('script');
    script.id = 'pwt-comments-script';
    script.src = scriptUrl;
    script.defer = true;
    document.body.appendChild(script);
}

function initAnalyticsTracking() {
    if (window.__pwtAnalyticsInit) return;
    window.__pwtAnalyticsInit = true;

    function getCanonicalToolSlug() {
        let p = window.location.pathname || "/";
        try {
            const canon = document.querySelector('link[rel="canonical"]');
            if (canon && canon.href) {
                const cu = new URL(canon.href, window.location.origin);
                if (cu.pathname) p = cu.pathname;
            }
        } catch (_) {}
        p = p.replace(/\/index\.html$/i, "/").replace(/\.html$/i, "/");
        if (p !== "/" && !p.endsWith("/")) p += "/";
        const slug = p.replace(/^\/|\/$/g, "");
        return slug || "home";
    }

    function sendEvent(name, params) {
        try {
            if (typeof window.gtag !== "function") return;
            const payload = Object.assign({ tool_name: getCanonicalToolSlug() }, params || {});
            window.gtag("event", name, payload);
        } catch (_) {}
    }

    window.pwtTrack = sendEvent;

    // Deduplicate rapid duplicate fires (e.g. programmatic a.click() + bubbling click)
    const lastFired = new Map();
    function sendOnce(key, name, params, windowMs = 450) {
        const now = Date.now();
        const prev = lastFired.get(key) || 0;
        if (now - prev < windowMs) return;
        lastFired.set(key, now);
        sendEvent(name, params);
    }

    function getFileExt(name) {
        const m = String(name || "").toLowerCase().match(/\.([a-z0-9]{1,8})$/);
        return m ? m[1] : "unknown";
    }

    function getFileCategory(file) {
        const t = String((file && file.type) || "").toLowerCase();
        if (t.startsWith("image/")) return "image";
        if (t.startsWith("video/")) return "video";
        if (t.startsWith("audio/")) return "audio";
        if (t === "application/pdf") return "pdf";
        if (t.startsWith("text/") || t.includes("json")) return "text";
        const ext = getFileExt(file && file.name);
        if (/(png|jpe?g|webp|avif|gif|ico|svg|bmp)/.test(ext)) return "image";
        if (/(mp4|webm|mkv|mov|avi)/.test(ext)) return "video";
        if (/(mp3|wav|ogg|m4a|flac|aac)/.test(ext)) return "audio";
        if (ext === "pdf") return "pdf";
        return "other";
    }

    // 1. Track programmatic & real anchor downloads (`<a download="...">`)
    try {
        const origClick = HTMLAnchorElement.prototype.click;
        if (!origClick.__pwtWrapped) {
            const wrapped = function () {
                try {
                    if (this && this.hasAttribute && this.hasAttribute("download")) {
                        const ext = getFileExt(this.getAttribute("download") || this.getAttribute("href"));
                        sendOnce(`dl:${ext}`, "file_download", { file_ext: ext });
                    }
                } catch (_) {}
                return origClick.apply(this, arguments);
            };
            wrapped.__pwtWrapped = true;
            HTMLAnchorElement.prototype.click = wrapped;
        }
    } catch (_) {}

    // 2. Track file uploads (privacy-safe: count & MIME category only, never filename/contents)
    document.addEventListener("change", (e) => {
        try {
            const el = e.target;
            if (!el || el.tagName !== "INPUT" || el.type !== "file") return;
            const files = el.files;
            if (!files || !files.length) return;
            sendOnce(`up:${files.length}`, "file_upload", {
                file_count: files.length,
                file_type: getFileCategory(files[0])
            });
        } catch (_) {}
    }, true);

    // 3. Track copy actions, anchor downloads, and primary tool button clicks
    const IGNORE_BTN = /theme|menu|drawer|nav|lang|cookie|faq|close|cancel|dismiss|scroll|floating|ignore|filter|flag|tab|accordion|comment|sign/i;
    const COPY_HINT = /\bcopy\b/i;
    const DL_HINT = /\bdownload\b/i;
    const ACTION_HINT = /(check|fix all|beautify|minify|validate|compress|convert|merge|generate|start|run|apply|process|trim|remove|replace|encode|decode|resize|round|export|boost|speed|format|calculate|find|search|extract|undo|redo)/i;

    document.addEventListener("click", (e) => {
        try {
            const target = e.target;
            if (!target || typeof target.closest !== "function") return;

            const anchor = target.closest("a[download]");
            if (anchor) {
                const ext = getFileExt(anchor.getAttribute("download") || anchor.getAttribute("href"));
                sendOnce(`dl:${ext}`, "file_download", { file_ext: ext });
                return;
            }

            const btn = target.closest("button");
            if (!btn || btn.disabled) return;
            if (btn.closest(".headline-bar, .nav-drawer, .faq-section, .pwt-cookie-banner, .comments-section")) return;

            const id = (btn.id || "").trim();
            const aria = (btn.getAttribute("aria-label") || "").trim();
            const title = (btn.getAttribute("title") || "").trim();
            const text = (btn.textContent || "").replace(/\s+/g, " ").trim().slice(0, 48);
            const sig = `${id} ${aria} ${title} ${text}`;

            if (IGNORE_BTN.test(id) && !COPY_HINT.test(sig) && !DL_HINT.test(sig)) return;

            if (COPY_HINT.test(id) || COPY_HINT.test(aria) || COPY_HINT.test(title) || COPY_HINT.test(text)) {
                sendOnce(`copy:${id || aria || text}`, "copy_output", { action_id: id || "copy" });
                return;
            }

            if (DL_HINT.test(id) || DL_HINT.test(aria) || DL_HINT.test(title) || DL_HINT.test(text)) {
                // Skip duplicate when button immediately triggers <a download>; download_click is lightweight metadata
                return;
            }

            if (ACTION_HINT.test(text) || ACTION_HINT.test(aria) || ACTION_HINT.test(id)) {
                const label = (text || aria || title || id).slice(0, 40);
                if (!label) return;
                sendOnce(`act:${id || label}`, "tool_action", {
                    action_id: id || "action",
                    action_label: label
                }, 600);
            }
        } catch (_) {}
    }, true);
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
    initToolComments();
    initModernSelects();
    initEmailDomainAutocomplete();
    initGlobalDropOverlay();
    initPersistentResizeHandles();
    initGlobalRangeSliders();
    initGlobalKeyboardShortcuts();
    initHeaderScrollBehavior();
    initFloatingScrollButton();
    initCookieConsentBanner();
    initAnalyticsTracking();
    collectTranslatableNodes(document.body);
    scheduleLanguageApply();
    observeTranslations();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initToolsPage);
} else {
    initToolsPage();
}





