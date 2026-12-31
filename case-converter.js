(function () {
    const ccInput = document.getElementById("ccInput");
    const ccLanguage = document.getElementById("ccLanguage");
    const ccLangTrigger = document.getElementById("ccLangTrigger");
    const ccLangMenu = document.getElementById("ccLangMenu");
    const ccLangFlag = document.getElementById("ccLangFlag");
    const ccLangLabel = document.getElementById("ccLangLabel");
    const ccLangOptions = Array.from(document.querySelectorAll(".cc-lang-option"));
    const ccStatus = document.getElementById("ccStatus");

    const charCountEl = document.getElementById("ccCharCount");
    const charNoSpaceEl = document.getElementById("ccCharNoSpaceCount");
    const wordCountEl = document.getElementById("ccWordCount");
    const lineCountEl = document.getElementById("ccLineCount");
    const paragraphCountEl = document.getElementById("ccParagraphCount");
    const sentenceCountEl = document.getElementById("ccSentenceCount");

    const ccFontDec = document.getElementById("ccFontDec");
    const ccFontInc = document.getElementById("ccFontInc");
    const ccFontSizeValue = document.getElementById("ccFontSizeValue");
    const ccFontSizeInput = document.getElementById("ccFontSizeInput");
    const ccBold = document.getElementById("ccBold");
    const ccItalic = document.getElementById("ccItalic");
    const ccAlignButtons = Array.from(document.querySelectorAll(".cc-align"));
    const ccUndo = document.getElementById("ccUndo");
    const ccRedo = document.getElementById("ccRedo");
    const ccContinue = document.getElementById("ccContinue");

    const ccDownload = document.getElementById("ccDownload");
    const ccCopy = document.getElementById("ccCopy");
    const ccClear = document.getElementById("ccClear");

    const STORAGE_KEY = "case_converter_state_v1";
    const CONTINUE_KEY = "case_converter_continue_v1";
    const FONT_SIZE_KEY = "case_converter_font_size_v1";
    const HISTORY_LIMIT = 120;
    const MIN_FONT = 10;
    const MAX_FONT = 100;

    let historyStack = [];
    let historyIndex = -1;
    let isApplyingHistory = false;
    let inputDebounceTimer = null;
    let fontHoldDelayTimer = null;
    let fontHoldRepeatTimer = null;
    let historyHoldDelayTimer = null;
    let historyHoldRepeatTimer = null;
    let statusTimer = null;
    let activeCaseHint = "default";
    let transformationToggles = {};

    const LANGUAGE_PLACEHOLDERS = {
        "en-US": "Type or paste text here...",
        "en-GB": "Type or paste text here...",
        "es-ES": "Escribe o pega tu texto aquí...",
        "es-MX": "Escribe o pega tu texto aquí...",
        "pt-BR": "Digite ou cole seu texto aqui...",
        "pt-PT": "Escreva ou cole o seu texto aqui...",
        "fr-FR": "Saisissez ou collez votre texte ici...",
        "de-DE": "Geben Sie hier Ihren Text ein oder fügen Sie ihn ein...",
        "nl-NL": "Typ of plak hier tekst...",
        "sv-SE": "Skriv eller klistra in text här...",
        "no-NO": "Skriv eller lim inn tekst her...",
        "da-DK": "Skriv eller indsæt tekst her...",
        "fi-FI": "Kirjoita tai liitä teksti tähän...",
        "pl-PL": "Wpisz lub wklej tekst tutaj...",
        "cs-CZ": "Sem napište nebo vložte text...",
        "sk-SK": "Sem napíšte alebo vložte text...",
        "sl-SI": "Vnesite ali prilepite besedilo tukaj...",
        "hr-HR": "Upišite ili zalijepite tekst ovdje...",
        "ro-RO": "Scrie sau lipește textul aici...",
        "hu-HU": "Írja be vagy illessze be a szöveget ide...",
        "ru-RU": "Введите или вставьте текст здесь...",
        "uk-UA": "Введіть або вставте текст тут...",
        "bg-BG": "Въведете или поставете текст тук...",
        "el-GR": "Πληκτρολογήστε ή επικολλήστε κείμενο εδώ...",
        "lt-LT": "Įveskite arba įklijuokite tekstą čia...",
        "lv-LV": "Ierakstiet vai ielīmējiet tekstu šeit...",
        "et-EE": "Sisestage või kleepige tekst siia...",
        "is-IS": "Skrifaðu eða límdu texta hér...",
        "sq-AL": "Shkruani ose ngjisni tekstin këtu...",
        "az-AZ": "Mətni bura yazın və ya yapışdırın...",
        "id-ID": "Ketik atau tempel teks di sini...",
        "ms-MY": "Taip atau tampal teks di sini...",
        "vi-VN": "Nhập hoặc dán văn bản tại đây...",
        "tl-PH": "I-type o i-paste ang text dito...",
        "ca-ES": "Escriu o enganxa el text aquí...",
        "tr-TR": "Metni buraya yazın veya yapıştırın...",
        "it-IT": "Scrivi o incolla qui il testo..."
    };

    const TITLE_SMALL_WORDS = new Set([
        "a", "an", "and", "as", "at", "but", "by", "for", "in", "nor",
        "of", "on", "or", "per", "the", "to", "vs", "via"
    ]);

    // --- TRANSFORMATIONS ---
    function toSentenceCase(text) {
        return text.toLowerCase().replace(/(^|[.!?]\s+|\n+)(\p{L})/gu, (m, start, letter) => `${start}${letter.toUpperCase()}`);
    }

    function toCapitalizedCase(text) {
        return text.toLowerCase().replace(/(^|[^\p{L}\p{N}]+)(\p{L})/gu, (m, boundary, letter) => `${boundary}${letter.toUpperCase()}`);
    }

    function toTitleCase(text) {
        const words = text.toLowerCase().split(/(\s+)/);
        let wordIdx = 0;
        const wordTotal = words.filter((w) => w && !/^\s+$/.test(w)).length;
        return words.map((part) => {
            if (!part || /^\s+$/.test(part)) return part;
            const isEdge = wordIdx === 0 || wordIdx === wordTotal - 1;
            wordIdx += 1;
            if (!isEdge && TITLE_SMALL_WORDS.has(part)) return part;
            return part.replace(/(\p{L})/u, (ch) => ch.toUpperCase());
        }).join("");
    }

    function toSnakeCase(text) {
        return text.trim().replace(/\s+/g, "_");
    }

    function toKebabCase(text) {
        return text.trim().replace(/\s+/g, "-");
    }

    function toTrainCase(text) {
        return text.trim().toLowerCase().replace(/(^|[^\p{L}\p{N}]+)(\p{L})/gu, (m, b, c) => `${b}${c.toUpperCase()}`).replace(/\s+/g, "-");
    }

    function toDotCase(text) {
        return text.trim().toLowerCase().replace(/[-_\s/]+/g, ".");
    }

    function toPathCase(text) {
        return text.trim().toLowerCase().replace(/[-_\s.]+/g, "/");
    }

    function toSpaceCase(text) {
        return text.trim().toLowerCase().replace(/[-_./]+/g, " ").replace(/\s+/g, " ");
    }

    function toFlatCase(text) {
        return text.toLowerCase().replace(/[-_\s./]+/g, "");
    }

    function toUpperFlatCase(text) {
        return text.toUpperCase().replace(/[-_\s./]+/g, "");
    }

    function toStudlyCaps(text) {
        return Array.from(text).map((c) => (/\p{L}/u.test(c) ? (Math.random() < 0.5 ? c.toLowerCase() : c.toUpperCase()) : c)).join("");
    }

    function toCamelCase(text) {
        return text.trim()
            .replace(/[-_\s]+(\p{L}|\p{N})?/gu, (m, ch) => (ch ? ch.toUpperCase() : ""))
            .replace(/^(\p{L})/u, (ch) => ch.toLowerCase());
    }

    function toPascalCase(text) {
        return text.trim()
            .replace(/(?:^|[-_\s]+)(\p{L}|\p{N})?/gu, (m, ch) => (ch ? ch.toUpperCase() : ""));
    }

    function toScreamingSnakeCase(text) {
        return text.trim().toUpperCase().replace(/\s+/g, "_");
    }

    function toInverseCase(text) {
        let out = "";
        for (const ch of text) {
            const lower = ch.toLowerCase();
            const upper = ch.toUpperCase();
            if (ch === lower && ch !== upper) out += upper;
            else if (ch === upper && ch !== lower) out += lower;
            else out += ch;
        }
        return out;
    }

    function toAlternatingCase(text) {
        let out = "";
        let upperNext = false;
        for (const ch of text) {
            if (!/\p{L}/u.test(ch)) {
                out += ch;
                continue;
            }
            out += upperNext ? ch.toUpperCase() : ch.toLowerCase();
            upperNext = !upperNext;
        }
        return out;
    }

    function toReverseCase(text) {
        return Array.from(text).reverse().join("");
    }

    function removeEmoji(text) {
        return text.replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\u200D]/gu, "");
    }

    function removeHtml(text) {
        return text.replace(/<[^>]*>/g, "");
    }

    // --- UI HELPERS ---
    function setStatus(message, mode = "normal", autoClearMs = 2400) {
        if (!ccStatus) return;
        if (statusTimer) {
            clearTimeout(statusTimer);
            statusTimer = null;
        }
        ccStatus.textContent = message;
        ccStatus.classList.remove("is-error", "is-success");
        if (mode === "error") ccStatus.classList.add("is-error");
        else if (mode === "success") ccStatus.classList.add("is-success");
        if (message && autoClearMs > 0) {
            statusTimer = setTimeout(() => {
                if (ccStatus.textContent === message) {
                    ccStatus.textContent = "";
                    ccStatus.classList.remove("is-error", "is-success");
                }
            }, autoClearMs);
        }
    }

    function updatePlaceholderByMode() {
        const lang = (ccInput.lang && LANGUAGE_PLACEHOLDERS[ccInput.lang]) ? ccInput.lang : "en-US";
        const base = LANGUAGE_PLACEHOLDERS[lang] || LANGUAGE_PLACEHOLDERS["en-US"];
        if (activeCaseHint === "sentence") ccInput.placeholder = toSentenceCase(base);
        else if (activeCaseHint === "lower") ccInput.placeholder = base.toLowerCase();
        else if (activeCaseHint === "upper") ccInput.placeholder = base.toUpperCase();
        else if (activeCaseHint === "capitalized") ccInput.placeholder = toCapitalizedCase(base);
        else if (activeCaseHint === "title") ccInput.placeholder = toTitleCase(base);
        else if (activeCaseHint === "inverse") ccInput.placeholder = toInverseCase(base);
        else if (activeCaseHint === "alternating") ccInput.placeholder = toAlternatingCase(base);
        else ccInput.placeholder = base;
    }

    function updateStats() {
        const text = ccInput.value || "";
        const trimmed = text.trim();
        const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
        const chars = text.length;
        const charsNoSpace = text.replace(/\s/g, "").length;
        const words = trimmed === "" ? 0 : trimmed.split(/\s+/).length;
        const lines = text === "" ? 0 : normalized.replace(/\n$/, "").split("\n").length;
        const paragraphs = trimmed === "" ? 0 : trimmed.split(/\n+/).filter((p) => p.trim() !== "").length;
        const sentences = trimmed === "" ? 0 : (trimmed.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) || []).filter((s) => s.trim() !== "").length;

        if (charCountEl) charCountEl.textContent = String(chars);
        if (charNoSpaceEl) charNoSpaceEl.textContent = String(charsNoSpace);
        if (wordCountEl) wordCountEl.textContent = String(words);
        if (lineCountEl) lineCountEl.textContent = String(lines);
        if (paragraphCountEl) paragraphCountEl.textContent = String(paragraphs);
        if (sentenceCountEl) sentenceCountEl.textContent = String(sentences);
    }

    function getActiveAlign() {
        const active = ccAlignButtons.find((b) => b.classList.contains("is-active"));
        return active ? (active.dataset.align || "left") : "left";
    }

    function getCurrentFontSize() {
        const raw = Number(ccFontSizeValue?.textContent);
        return Number.isFinite(raw) ? Math.max(MIN_FONT, Math.min(MAX_FONT, raw)) : 16;
    }

    function getLanguageOption(value) {
        return ccLangOptions.find((opt) => opt.dataset.value === value) || null;
    }

    function getCurrentState() {
        const selectedLang = ccLanguage ? ccLanguage.value : "en-US";
        const selectedOption = getLanguageOption(selectedLang);
        return {
            text: ccInput.value || "",
            size: getCurrentFontSize(),
            bold: ccBold.classList.contains("is-active"),
            italic: ccItalic.classList.contains("is-active"),
            align: getActiveAlign(),
            lang: selectedLang,
            dir: selectedOption ? (selectedOption.dataset.dir || "ltr") : "ltr"
        };
    }

    function renderTextStyles() {
        const size = getCurrentFontSize();
        const align = getActiveAlign();
        ccInput.style.fontSize = `${size}px`;
        ccInput.style.fontWeight = ccBold.classList.contains("is-active") ? "700" : "400";
        ccInput.style.fontStyle = ccItalic.classList.contains("is-active") ? "italic" : "normal";
        ccInput.style.textAlign = align;
    }

    function updateLanguagePickerUI(option) {
        if (!option) return;
        ccLangOptions.forEach((opt) => opt.classList.toggle("is-active", opt === option));
        if (ccLangLabel) ccLangLabel.textContent = option.textContent || "";
        if (ccLangFlag) {
            const country = (option.dataset.country || "us").toLowerCase();
            ccLangFlag.src = `https://flagcdn.com/w20/${country}.png`;
            ccLangFlag.alt = `${country.toUpperCase()} flag`;
        }
    }

    function applyState(state) {
        const next = state || {};
        const safeSize = Math.max(MIN_FONT, Math.min(MAX_FONT, Number(next.size) || 16));
        const align = next.align === "center" || next.align === "right" ? next.align : "left";
        const lang = typeof next.lang === "string" && next.lang ? next.lang : "en-US";
        ccInput.value = typeof next.text === "string" ? next.text : "";
        applyLanguageSelection(lang, { commit: false, showStatus: false });
        if (ccFontSizeValue) ccFontSizeValue.textContent = String(safeSize);
        if (ccFontSizeInput) ccFontSizeInput.value = String(safeSize);
        ccBold.classList.toggle("is-active", !!next.bold);
        ccItalic.classList.toggle("is-active", !!next.italic);
        ccAlignButtons.forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.align === align);
        });
        renderTextStyles();
        updateStats();
    }

    function statesEqual(a, b) {
        if (!a || !b) return false;
        return (
            a.text === b.text &&
            a.size === b.size &&
            a.bold === b.bold &&
            a.italic === b.italic &&
            a.align === b.align &&
            a.lang === b.lang &&
            a.dir === b.dir
        );
    }

    function updateHistoryButtons() {
        ccUndo.disabled = historyIndex <= 0;
        ccRedo.disabled = historyIndex >= historyStack.length - 1;
    }

    function pushHistoryState() {
        if (isApplyingHistory) return;
        const current = getCurrentState();
        const last = historyStack[historyIndex];
        if (last && statesEqual(last, current)) return;
        if (historyIndex < historyStack.length - 1) {
            historyStack = historyStack.slice(0, historyIndex + 1);
        }
        historyStack.push(current);
        if (historyStack.length > HISTORY_LIMIT) historyStack.shift();
        historyIndex = historyStack.length - 1;
        updateHistoryButtons();
    }

    function saveStateIfNeeded() {
        if (!ccContinue || !ccContinue.checked) return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(getCurrentState()));
        } catch (_) {}
    }

    function saveFontSizePreference(size) {
        try {
            localStorage.setItem(FONT_SIZE_KEY, String(size));
        } catch (_) {}
    }

    function loadFontSizePreference() {
        try {
            const val = Number(localStorage.getItem(FONT_SIZE_KEY));
            return Number.isFinite(val) && val >= MIN_FONT && val <= MAX_FONT ? Math.round(val) : null;
        } catch (_) {
            return null;
        }
    }

    function saveContinuePreference() {
        try {
            localStorage.setItem(CONTINUE_KEY, ccContinue.checked ? "1" : "0");
        } catch (_) {}
    }

    function loadContinuePreference() {
        try {
            const raw = localStorage.getItem(CONTINUE_KEY);
            if (raw === "0") ccContinue.checked = false;
            else if (raw === "1") ccContinue.checked = true;
        } catch (_) {}
    }

    function loadSavedState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return false;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== "object") return false;
            applyState(parsed);
            return true;
        } catch (_) {
            return false;
        }
    }

    // --- FONT SIZE ---
    function setFontSize(nextSize) {
        const clamped = Math.max(MIN_FONT, Math.min(MAX_FONT, Math.round(nextSize)));
        if (ccFontSizeValue) ccFontSizeValue.textContent = String(clamped);
        if (ccFontSizeInput) ccFontSizeInput.value = String(clamped);
        renderTextStyles();
        saveFontSizePreference(clamped);
        pushHistoryState();
        saveStateIfNeeded();
    }

    function clearFontHold() {
        if (fontHoldDelayTimer) { clearTimeout(fontHoldDelayTimer); fontHoldDelayTimer = null; }
        if (fontHoldRepeatTimer) { clearInterval(fontHoldRepeatTimer); fontHoldRepeatTimer = null; }
    }

    function startFontHold(direction) {
        const delta = direction === "up" ? 1 : -1;
        setFontSize(getCurrentFontSize() + delta);
        fontHoldDelayTimer = setTimeout(() => {
            fontHoldRepeatTimer = setInterval(() => {
                const cur = getCurrentFontSize();
                const next = direction === "up"
                    ? (Math.floor(cur / 5) * 5) + 5
                    : (Math.ceil(cur / 5) * 5) - 5;
                setFontSize(next);
            }, 130);
        }, 380);
    }

    // --- ALIGN / STYLE ---
    function toggleBold() {
        ccBold.classList.toggle("is-active");
        renderTextStyles();
        pushHistoryState();
        saveStateIfNeeded();
    }

    function toggleItalic() {
        ccItalic.classList.toggle("is-active");
        renderTextStyles();
        pushHistoryState();
        saveStateIfNeeded();
    }

    function setAlign(align) {
        ccAlignButtons.forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.align === align);
        });
        renderTextStyles();
        pushHistoryState();
        saveStateIfNeeded();
    }

    // --- LANGUAGE ---
    function applyLanguageSelection(value = null, options = {}) {
        if (!ccLanguage) return;
        const { commit = true, showStatus = true } = options;
        const lang = value || ccLanguage.value || "en-US";
        const option = getLanguageOption(lang) || getLanguageOption("en-US");
        if (!option) return;
        ccLanguage.value = option.dataset.value || "en-US";
        const dir = option.dataset.dir === "rtl" ? "rtl" : "ltr";
        updateLanguagePickerUI(option);
        ccInput.lang = ccLanguage.value || "en-US";
        ccInput.dir = dir;
        updatePlaceholderByMode();

        const activeAlign = getActiveAlign();
        if (dir === "rtl" && activeAlign === "left") {
            ccAlignButtons.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.align === "right"));
            renderTextStyles();
        } else if (dir === "ltr" && activeAlign === "right") {
            ccAlignButtons.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.align === "left"));
            renderTextStyles();
        }

        if (commit) {
            pushHistoryState();
            saveStateIfNeeded();
        }
        if (showStatus) setStatus(`Language: ${option.textContent.trim()}`, "success");
    }

    function hasMatches(text, pattern) {
        const matches = text.match(pattern);
        return matches ? matches.length : 0;
    }

    function countDictionaryHits(text, wordsSet) {
        const tokens = (text.toLowerCase().match(/[a-zà-öø-ÿ]+/gi) || []).map((w) => w.toLowerCase());
        let hits = 0;
        for (let i = 0; i < tokens.length; i += 1) {
            if (wordsSet.has(tokens[i])) hits += 1;
        }
        return hits;
    }

    function detectLanguageFromText(text, currentLang = "en-US") {
        const sample = (text || "").trim().slice(-320);
        if (!sample) return null;

        if (hasMatches(sample, /[\u0370-\u03FF]/gu) >= 2) return "el-GR";
        if (hasMatches(sample, /[\u0400-\u04FF]/gu) >= 2) {
            if (/[іїєґІЇЄҐ]/u.test(sample)) return "uk-UA";
            if (/[ЪъЍѝ]/u.test(sample)) return "bg-BG";
            return "ru-RU";
        }

        const latinCount = hasMatches(sample, /[A-Za-z]/g);
        if (!latinCount) return null;

        const scores = {
            "en-US": 0, "en-GB": 0, "es-ES": 0, "es-MX": 0, "pt-BR": 0,
            "pt-PT": 0, "fr-FR": 0, "de-DE": 0, "tr-TR": 0, "it-IT": 0, "id-ID": 0
        };
        scores["tr-TR"] += hasMatches(sample, /[çğıİöşü]/g) * 3;
        scores["de-DE"] += hasMatches(sample, /[äöüß]/gi) * 3;
        scores["es-ES"] += hasMatches(sample, /[ñ¿¡]/g) * 4 + hasMatches(sample, /[áéíóúü]/gi);
        scores["pt-BR"] += hasMatches(sample, /[ãõâêôàç]/gi) * 3 + hasMatches(sample, /[áéíóú]/gi);
        scores["fr-FR"] += hasMatches(sample, /[àâæçéèêëîïôœùûÿ]/gi) * 3;
        scores["it-IT"] += hasMatches(sample, /[àèéìíîòóù]/gi) * 2;

        scores["es-ES"] += countDictionaryHits(sample, new Set(["el", "la", "los", "las", "de", "del", "que", "como", "con", "para", "una", "uno", "está", "gracias", "hola", "pero", "por", "sin", "muy", "más"])) * 2;
        scores["pt-BR"] += countDictionaryHits(sample, new Set(["o", "a", "os", "as", "de", "do", "da", "que", "com", "para", "uma", "um", "você", "não", "está", "obrigado", "obrigada", "muito", "mais", "por"])) * 2;
        scores["de-DE"] += countDictionaryHits(sample, new Set(["der", "die", "das", "und", "ist", "nicht", "ich", "du", "wir", "sie", "ein", "eine", "mit", "auf", "zu", "im", "den", "dem", "des", "für", "von", "bei"])) * 2;
        scores["fr-FR"] += countDictionaryHits(sample, new Set(["le", "la", "les", "et", "est", "je", "tu", "vous", "nous", "un", "une", "de", "du", "des", "dans", "pour", "avec", "pas", "que", "qui"])) * 2;
        scores["it-IT"] += countDictionaryHits(sample, new Set(["il", "lo", "la", "gli", "le", "che", "per", "con", "una", "un", "sono", "non", "come", "ciao", "grazie", "questo", "questa", "del", "della", "molto"])) * 2;
        scores["id-ID"] += countDictionaryHits(sample, new Set(["yang", "dan", "dengan", "untuk", "ini", "itu", "saya", "kamu", "tidak", "ada", "akan", "sudah", "bisa", "dari", "ke", "di", "pada", "karena", "seperti", "juga"])) * 2;
        scores["en-GB"] = scores["en-US"];
        scores["es-MX"] = scores["es-ES"];
        scores["pt-PT"] = scores["pt-BR"];

        if (scores["de-DE"] === scores["fr-FR"] && scores["de-DE"] > 0) {
            if (/[äöüß]/i.test(sample)) return "de-DE";
            if (/[àâæçéèêëîïôœùûÿ]/i.test(sample)) return "fr-FR";
        }

        const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
        const best = ranked[0];
        if (best && best[1] >= 3) {
            const topScore = best[1];
            const tiedTop = ranked.filter((e) => e[1] === topScore).map((e) => e[0]);
            return tiedTop.includes(currentLang) ? currentLang : best[0];
        }
        const nonLatin = new Set(["ru-RU", "uk-UA", "bg-BG", "el-GR"]);
        if (latinCount >= 3 && nonLatin.has(currentLang)) return "en-US";
        return null;
    }

    function autoDetectAndApplyLanguage() {
        if (!ccLanguage) return;
        const currentLang = ccLanguage.value || "en-US";
        const detected = detectLanguageFromText(ccInput.value || "", currentLang);
        if (!detected || detected === currentLang) return;
        if (detected.split("-")[0] === currentLang.split("-")[0]) return;
        applyLanguageSelection(detected, { commit: false, showStatus: false });
    }

    // --- APPLY WITH 2ND-CLICK TOGGLE-BACK ---
    function applyCaseTransform(key, fn, label) {
        const text = ccInput.value || "";
        if (!text) {
            activeCaseHint = key;
            updatePlaceholderByMode();
            setStatus("Enter or paste some text first.", "normal", 1800);
            return;
        }
        const saved = transformationToggles[key];
        let nextText;
        let msg;
        if (key !== "studly" && saved && saved.converted === text) {
            nextText = saved.original;
            delete transformationToggles[key];
            msg = "Restored original text.";
        } else {
            nextText = fn(text);
            if (key !== "studly") {
                transformationToggles[key] = { original: text, converted: nextText };
            }
            msg = `Converted: ${label}`;
        }
        ccInput.value = nextText;
        activeCaseHint = key;
        updatePlaceholderByMode();
        updateStats();
        pushHistoryState();
        saveStateIfNeeded();
        setStatus(msg, "success");
    }

    // --- HISTORY ---
    function handleUndo() {
        if (historyIndex <= 0) return;
        historyIndex -= 1;
        isApplyingHistory = true;
        applyState(historyStack[historyIndex]);
        isApplyingHistory = false;
        updateHistoryButtons();
        saveStateIfNeeded();
        setStatus("Undo", "success", 1200);
    }

    function handleRedo() {
        if (historyIndex >= historyStack.length - 1) return;
        historyIndex += 1;
        isApplyingHistory = true;
        applyState(historyStack[historyIndex]);
        isApplyingHistory = false;
        updateHistoryButtons();
        saveStateIfNeeded();
        setStatus("Redo", "success", 1200);
    }

    function clearHistoryHold() {
        if (historyHoldDelayTimer) { clearTimeout(historyHoldDelayTimer); historyHoldDelayTimer = null; }
        if (historyHoldRepeatTimer) { clearInterval(historyHoldRepeatTimer); historyHoldRepeatTimer = null; }
    }

    function startHistoryHold(fn) {
        fn();
        historyHoldDelayTimer = setTimeout(() => {
            historyHoldRepeatTimer = setInterval(fn, 180);
        }, 420);
    }

    // --- EXPORT / COPY / CLEAR ---
    function buildAlignedTextForExport(text) {
        const align = getActiveAlign();
        if (align === "left") return text;
        const lines = (text || "").split(/\r?\n/);
        const longest = lines.reduce((m, l) => Math.max(m, l.length), 0);
        if (longest <= 0) return text;
        return lines.map((line) => {
            if (!line) return line;
            if (align === "right") return `${" ".repeat(Math.max(0, longest - line.length))}${line}`;
            return `${" ".repeat(Math.floor(Math.max(0, longest - line.length) / 2))}${line}`;
        }).join("\n");
    }

    function downloadTextFile() {
        const text = buildAlignedTextForExport(ccInput.value || "");
        const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "case-converted.txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus("Downloaded case-converted.txt", "success");
    }

    async function copyToClipboard() {
        try {
            await navigator.clipboard.writeText(ccInput.value || "");
            setStatus("Copied to clipboard.", "success");
        } catch (_) {
            setStatus("Copy failed — clipboard blocked by browser.", "error");
        }
    }

    function clearAll() {
        ccInput.value = "";
        transformationToggles = {};
        updateStats();
        pushHistoryState();
        saveStateIfNeeded();
        setStatus("Cleared.", "success", 1500);
    }

    // --- BIND CASE BUTTONS (22 TOTAL) ---
    const CASE_MAP = [
        ["ccSentence", "sentence", toSentenceCase, "Sentence case"],
        ["ccLower", "lower", (t) => t.toLowerCase(), "lower case"],
        ["ccUpper", "upper", (t) => t.toUpperCase(), "UPPER CASE"],
        ["ccCapitalized", "capitalized", toCapitalizedCase, "Capitalized Case"],
        ["ccTitle", "title", toTitleCase, "Title Case"],
        ["ccSnake", "snake", toSnakeCase, "Snake_Case"],
        ["ccKebab", "kebab", toKebabCase, "Kebab-Case"],
        ["ccTrain", "train", toTrainCase, "Train-Case"],
        ["ccDot", "dot", toDotCase, "dot.case"],
        ["ccPath", "path", toPathCase, "path/case"],
        ["ccSpace", "space", toSpaceCase, "space case"],
        ["ccFlat", "flat", toFlatCase, "flatcase"],
        ["ccUpperFlat", "upperFlat", toUpperFlatCase, "UPPERFLATCASE"],
        ["ccStudly", "studly", toStudlyCaps, "StudlyCaps"],
        ["ccCamel", "camel", toCamelCase, "Camel Case"],
        ["ccPascal", "pascal", toPascalCase, "Pascal Case"],
        ["ccScreamingSnake", "screamingSnake", toScreamingSnakeCase, "SCREAMING_SNAKE_CASE"],
        ["ccInverse", "inverse", toInverseCase, "iNVERSE cASE"],
        ["ccAlternating", "alternating", toAlternatingCase, "aLtErNaTiNg cAsE"],
        ["ccReverse", "reverse", toReverseCase, "Reverse Case"],
        ["ccRemoveEmoji", "removeEmoji", removeEmoji, "Remove Emoji"],
        ["ccRemoveHtml", "removeHtml", removeHtml, "Remove HTML"]
    ];

    CASE_MAP.forEach(([id, key, fn, label]) => {
        const btn = document.getElementById(id);
        if (btn) btn.addEventListener("click", () => applyCaseTransform(key, fn, label));
    });

    // --- EVENT LISTENERS ---
    ccInput.addEventListener("input", () => {
        autoDetectAndApplyLanguage();
        updateStats();
        if (inputDebounceTimer) clearTimeout(inputDebounceTimer);
        inputDebounceTimer = setTimeout(() => {
            pushHistoryState();
            saveStateIfNeeded();
        }, 180);
    });

    [ccFontDec, ccFontInc].forEach((btn) => {
        if (!btn) return;
        const direction = btn === ccFontInc ? "up" : "down";
        btn.addEventListener("pointerdown", (e) => {
            if (e.button !== 0 && e.pointerType === "mouse") return;
            e.preventDefault();
            clearFontHold();
            startFontHold(direction);
        });
        btn.addEventListener("pointerup", clearFontHold);
        btn.addEventListener("pointerleave", clearFontHold);
        btn.addEventListener("pointercancel", clearFontHold);
        btn.addEventListener("keydown", (e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            setFontSize(getCurrentFontSize() + (direction === "up" ? 1 : -1));
        });
    });

    if (ccFontSizeValue && ccFontSizeInput) {
        ccFontSizeValue.addEventListener("click", () => {
            ccFontSizeInput.value = String(getCurrentFontSize());
            ccFontSizeValue.hidden = true;
            ccFontSizeInput.hidden = false;
            ccFontSizeInput.focus();
            ccFontSizeInput.select();
        });
        const commitFontInput = () => {
            const val = Number(ccFontSizeInput.value);
            ccFontSizeInput.hidden = true;
            ccFontSizeValue.hidden = false;
            if (Number.isFinite(val)) setFontSize(val);
        };
        ccFontSizeInput.addEventListener("blur", commitFontInput);
        ccFontSizeInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") { e.preventDefault(); commitFontInput(); }
            else if (e.key === "Escape") { ccFontSizeInput.hidden = true; ccFontSizeValue.hidden = false; }
        });
    }

    if (ccUndo) {
        ccUndo.addEventListener("pointerdown", (e) => {
            if (ccUndo.disabled || (e.button !== 0 && e.pointerType === "mouse")) return;
            e.preventDefault();
            clearHistoryHold();
            startHistoryHold(handleUndo);
        });
        ccUndo.addEventListener("pointerup", clearHistoryHold);
        ccUndo.addEventListener("pointerleave", clearHistoryHold);
        ccUndo.addEventListener("pointercancel", clearHistoryHold);
        ccUndo.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleUndo(); }
        });
    }

    if (ccRedo) {
        ccRedo.addEventListener("pointerdown", (e) => {
            if (ccRedo.disabled || (e.button !== 0 && e.pointerType === "mouse")) return;
            e.preventDefault();
            clearHistoryHold();
            startHistoryHold(handleRedo);
        });
        ccRedo.addEventListener("pointerup", clearHistoryHold);
        ccRedo.addEventListener("pointerleave", clearHistoryHold);
        ccRedo.addEventListener("pointercancel", clearHistoryHold);
        ccRedo.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleRedo(); }
        });
    }

    document.addEventListener("pointerup", () => { clearFontHold(); clearHistoryHold(); });

    if (ccBold) ccBold.addEventListener("click", toggleBold);
    if (ccItalic) ccItalic.addEventListener("click", toggleItalic);
    ccAlignButtons.forEach((btn) => btn.addEventListener("click", () => setAlign(btn.dataset.align || "left")));

    if (ccContinue) {
        ccContinue.addEventListener("change", () => {
            saveContinuePreference();
            if (!ccContinue.checked) {
                try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
                setStatus("Auto-save turned off.", "normal", 1800);
                return;
            }
            saveStateIfNeeded();
            setStatus("Auto-save turned on.", "success", 1800);
        });
    }

    if (ccLanguage) ccLanguage.addEventListener("change", () => applyLanguageSelection(ccLanguage.value));

    if (ccLangTrigger && ccLangMenu) {
        ccLangTrigger.addEventListener("click", () => {
            const willOpen = ccLangMenu.hasAttribute("hidden");
            if (willOpen) {
                ccLangMenu.removeAttribute("hidden");
                ccLangTrigger.setAttribute("aria-expanded", "true");
            } else {
                ccLangMenu.setAttribute("hidden", "");
                ccLangTrigger.setAttribute("aria-expanded", "false");
            }
        });
    }

    ccLangOptions.forEach((opt) => {
        opt.addEventListener("click", () => {
            applyLanguageSelection(opt.dataset.value || "en-US");
            if (ccLangMenu) ccLangMenu.setAttribute("hidden", "");
            if (ccLangTrigger) ccLangTrigger.setAttribute("aria-expanded", "false");
        });
    });

    document.addEventListener("pointerdown", (e) => {
        if (!ccLangMenu || !ccLangTrigger || ccLangMenu.hasAttribute("hidden")) return;
        const target = e.target;
        if (!(target instanceof Node)) return;
        if (ccLangMenu.contains(target) || ccLangTrigger.contains(target)) return;
        ccLangMenu.setAttribute("hidden", "");
        ccLangTrigger.setAttribute("aria-expanded", "false");
    }, true);

    if (ccDownload) ccDownload.addEventListener("click", downloadTextFile);
    if (ccCopy) ccCopy.addEventListener("click", copyToClipboard);
    if (ccClear) ccClear.addEventListener("click", clearAll);

    document.addEventListener("keydown", (e) => {
        if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
        const key = e.key.toLowerCase();
        if (key === "z" && !e.shiftKey) { e.preventDefault(); handleUndo(); }
        else if (key === "y" || (key === "z" && e.shiftKey)) { e.preventDefault(); handleRedo(); }
        else if (key === "b") { e.preventDefault(); toggleBold(); }
        else if (key === "i") { e.preventDefault(); toggleItalic(); }
    });

    window.addEventListener("pagehide", saveStateIfNeeded);
    window.addEventListener("beforeunload", saveStateIfNeeded);

    function init() {
        loadContinuePreference();
        const restored = ccContinue && ccContinue.checked ? loadSavedState() : false;
        const savedSize = loadFontSizePreference();
        if (!restored) {
            applyState({
                text: "",
                size: savedSize || 16,
                bold: false,
                italic: false,
                align: "left",
                lang: "en-US",
                dir: "ltr"
            });
        } else if (savedSize) {
            try {
                const raw = localStorage.getItem(STORAGE_KEY) || "";
                if (!raw.includes('"size"')) setFontSize(savedSize);
            } catch (_) {}
        }
        pushHistoryState();
        updateHistoryButtons();
        updatePlaceholderByMode();
    }

    init();
})();
