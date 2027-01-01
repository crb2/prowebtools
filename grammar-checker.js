(function () {
    "use strict";

    const inputEl = document.getElementById("gcInput");
    const highlightView = document.getElementById("gcHighlightView");
    const modeEditBtn = document.getElementById("gcModeEdit");
    const modeReviewBtn = document.getElementById("gcModeReview");
    const langSelect = document.getElementById("gcLang");
    const autoToggle = document.getElementById("gcAutoToggle");
    const checkBtn = document.getElementById("gcCheckBtn");
    const fixAllBtn = document.getElementById("gcFixAllBtn");
    const copyBtn = document.getElementById("gcCopyBtn");
    const downloadBtn = document.getElementById("gcDownloadBtn");
    const sampleBtn = document.getElementById("gcSampleBtn");
    const clearBtn = document.getElementById("gcClearBtn");
    const statusEl = document.getElementById("gcStatus");
    const issuesListEl = document.getElementById("gcIssuesList");
    const issuesCountEl = document.getElementById("gcIssuesCount");
    const filterBtns = Array.from(document.querySelectorAll("[data-gc-filter]"));
    const statsWords = document.getElementById("gcStatWords");
    const statsChars = document.getElementById("gcStatChars");
    const statsSentences = document.getElementById("gcStatSentences");
    const statsRead = document.getElementById("gcStatRead");
    const engineBadge = document.getElementById("gcEngineBadge");
    const countAll = document.getElementById("gcCountAll");
    const countGrammar = document.getElementById("gcCountGrammar");
    const countSpelling = document.getElementById("gcCountSpelling");
    const countStyle = document.getElementById("gcCountStyle");

    if (!inputEl || !issuesListEl) return;

    const DRAFT_KEY = "pwt_grammar_draft_v1";
    const PREFS_KEY = "pwt_grammar_prefs_v1";
    const LT_ENDPOINT = "https://api.languagetool.org/v2/check";
    const MAX_CHARS = 20000;
    const SAMPLE_TEXT = "She go to school every day, and I has a good freind who live nearby. We was very very excited to see there new project! Their is alot of simple mistakes in this sentance that you can fix with one click.";

    let viewMode = "edit"; // "edit" | "review"
    let activeFilter = "all"; // "all" | "grammar" | "spelling" | "style"
    let activeIssueId = null;
    let currentMatches = [];
    let ignoredKeys = new Set();
    let checkedTextSnapshot = "";
    let debounceTimer = null;
    let statusTimer = null;
    let fetchController = null;
    let lastCheckedEngine = "";
    let requestSeq = 0;

    // Built-in offline fallback dictionary & grammar rules
    const COMMON_TYPOS = {
        "teh": "the", "hte": "the", "adn": "and", "taht": "that", "waht": "what",
        "wiht": "with", "recieve": "receive", "beleive": "believe", "acheive": "achieve",
        "seperate": "separate", "definately": "definitely", "definatly": "definitely",
        "occured": "occurred", "occurence": "occurrence", "untill": "until", "wich": "which",
        "becuase": "because", "beacuse": "because", "freind": "friend", "sentance": "sentence",
        "grammer": "grammar", "writting": "writing", "begining": "beginning", "truely": "truly",
        "arguement": "argument", "calender": "calendar", "collegue": "colleague",
        "commited": "committed", "embarass": "embarrass", "enviroment": "environment",
        "existance": "existence", "foriegn": "foreign", "goverment": "government",
        "happend": "happened", "immediatly": "immediately", "independant": "independent",
        "knowlege": "knowledge", "libary": "library", "mispelled": "misspelled",
        "neccessary": "necessary", "necesary": "necessary", "noticable": "noticeable",
        "paralell": "parallel", "peice": "piece", "posession": "possession",
        "prefered": "preferred", "priviledge": "privilege", "publically": "publicly",
        "realy": "really", "refered": "referred", "religous": "religious",
        "remeber": "remember", "rythm": "rhythm", "succesful": "successful",
        "suprise": "surprise", "tommorow": "tomorrow", "tomorow": "tomorrow",
        "tounge": "tongue", "wierd": "weird", "wether": "whether", "whos": "who's",
        "alot": "a lot", "dont": "don't", "cant": "can't", "wont": "won't",
        "isnt": "isn't", "arent": "aren't", "wasnt": "wasn't", "werent": "weren't",
        "doesnt": "doesn't", "didnt": "didn't", "hasnt": "hasn't", "havent": "haven't",
        "shouldnt": "shouldn't", "wouldnt": "wouldn't", "couldnt": "couldn't",
        "ive": "I've", "youre": "you're", "theyre": "they're", "thats": "that's",
        "whats": "what's", "adress": "address", "agressive": "aggressive",
        "apperently": "apparently", "buisness": "business", "completly": "completely",
        "excellant": "excellent", "familar": "familiar", "finaly": "finally",
        "foward": "forward", "guarentee": "guarantee", "humourous": "humorous",
        "intrest": "interest", "langauge": "language", "maintenence": "maintenance",
        "millenium": "millennium", "ocasion": "occasion", "offical": "official",
        "oppertunity": "opportunity", "persistant": "persistent", "personel": "personnel",
        "plagarism": "plagiarism", "proccess": "process", "profesional": "professional",
        "questionaire": "questionnaire", "recomend": "recommend", "responce": "response",
        "scedule": "schedule", "similiar": "similar", "speach": "speech",
        "strenght": "strength", "temperture": "temperature", "threshhold": "threshold",
        "vaccuum": "vacuum", "vegatable": "vegetable", "visable": "visible"
    };

    const WORDY_PHRASES = [
        { re: /\bin order to\b/gi, msg: "Consider tightening this wordy phrase.", fix: "to" },
        { re: /\bdue to the fact that\b/gi, msg: "This phrase is wordy.", fix: "because" },
        { re: /\bat this point in time\b/gi, msg: "Consider a shorter alternative.", fix: "now" },
        { re: /\bfor the purpose of\b/gi, msg: "This phrase can be simplified.", fix: "for" },
        { re: /\bin the event that\b/gi, msg: "Consider a simpler phrasing.", fix: "if" },
        { re: /\ba large number of\b/gi, msg: "Consider a more concise word.", fix: "many" },
        { re: /\bhas the ability to\b/gi, msg: "Consider tightening this phrase.", fix: "can" },
        { re: /\bvery unique\b/gi, msg: "'Unique' is already absolute.", fix: "unique" }
    ];

    function setStatus(message, mode = "") {
        if (statusTimer) {
            clearTimeout(statusTimer);
            statusTimer = null;
        }
        if (!statusEl) return;
        statusEl.textContent = message || "";
        statusEl.className = "gc-status" + (mode ? ` is-${mode}` : "");
        if (message && mode === "success") {
            statusTimer = setTimeout(() => {
                if (statusEl.textContent === message) setStatus("");
            }, 3000);
        }
    }

    function loadPrefs() {
        try {
            const p = JSON.parse(localStorage.getItem(PREFS_KEY) || "null");
            if (p && typeof p === "object") {
                if (p.lang && langSelect && Array.from(langSelect.options).some((o) => o.value === p.lang)) {
                    langSelect.value = p.lang;
                }
                if (typeof p.auto === "boolean" && autoToggle) {
                    autoToggle.checked = p.auto;
                }
            }
        } catch (_) {}
    }

    function savePrefs() {
        try {
            localStorage.setItem(PREFS_KEY, JSON.stringify({
                lang: langSelect ? langSelect.value : "en-US",
                auto: autoToggle ? autoToggle.checked : true
            }));
        } catch (_) {}
    }

    function saveDraft() {
        try {
            const val = inputEl.value;
            if (val) localStorage.setItem(DRAFT_KEY, val.slice(0, MAX_CHARS));
            else localStorage.removeItem(DRAFT_KEY);
        } catch (_) {}
    }

    function loadDraft() {
        try {
            const val = localStorage.getItem(DRAFT_KEY);
            if (val) inputEl.value = val;
        } catch (_) {}
    }

    function updateStats() {
        const text = inputEl.value;
        const trimmed = text.trim();
        const words = trimmed ? trimmed.split(/\s+/).length : 0;
        const chars = text.length;
        const sentences = trimmed ? (trimmed.match(/[.!?]+(?=\s|$)/g) || []).length || 1 : 0;
        const readSec = Math.ceil((words / 200) * 60);
        const readLabel = readSec === 0 ? "0s" : (readSec < 60 ? `${readSec}s` : `${Math.ceil(readSec / 60)} min`);

        if (statsWords) statsWords.textContent = `${words} ${words === 1 ? "word" : "words"}`;
        if (statsChars) statsChars.textContent = `${chars.toLocaleString()} / ${MAX_CHARS.toLocaleString()} chars`;
        if (statsSentences) statsSentences.textContent = `${sentences} ${sentences === 1 ? "sentence" : "sentences"}`;
        if (statsRead) statsRead.textContent = `${readLabel} read`;

        if (copyBtn) copyBtn.disabled = !text.length;
        if (downloadBtn) downloadBtn.disabled = !text.length;
        if (clearBtn) clearBtn.disabled = !text.length;
        if (checkBtn) checkBtn.disabled = !trimmed;
    }

    function classifyCategory(catId, issueType) {
        const id = String(catId || "").toUpperCase();
        const type = String(issueType || "").toLowerCase();
        if (type === "misspelling" || id === "TYPOS" || id === "SPELLING") return "spelling";
        if (id === "STYLE" || id === "REDUNDANCY" || id === "COLLOQUIALISMS" || id === "PLAIN_ENGLISH" || id === "TYPOGRAPHY" || type === "style") return "style";
        return "grammar";
    }

    function matchCase(source, target) {
        if (!source || !target) return target;
        if (source === source.toUpperCase() && source.length > 1) return target.toUpperCase();
        if (source[0] === source[0].toUpperCase()) return target[0].toUpperCase() + target.slice(1);
        return target;
    }

    function makeIssueKey(match, text) {
        const snippet = text.slice(match.offset, match.offset + match.length);
        return `${match.ruleId}:${match.offset}:${snippet}`;
    }

    function runLocalFallback(text) {
        const matches = [];
        let idCounter = 1;
        const add = (offset, length, category, message, shortMessage, replacements, ruleId) => {
            if (length <= 0 || offset < 0 || offset + length > text.length) return;
            const overlaps = matches.some((m) => offset < m.offset + m.length && offset + length > m.offset);
            if (overlaps) return;
            matches.push({
                id: `local_${idCounter++}`,
                offset,
                length,
                category,
                message,
                shortMessage: shortMessage || message,
                replacements: (replacements || []).slice(0, 5),
                ruleId: ruleId || "LOCAL_RULE",
                sourceText: text.slice(offset, offset + length)
            });
        };

        // 1. Common misspellings & missing apostrophes
        const wordRe = /\b([A-Za-z]+)\b/g;
        let wm;
        while ((wm = wordRe.exec(text)) !== null) {
            const raw = wm[1];
            const lower = raw.toLowerCase();
            if (COMMON_TYPOS[lower]) {
                const fixed = lower === "i" ? "I" : matchCase(raw, COMMON_TYPOS[lower]);
                const isApostrophe = fixed.includes("'");
                add(
                    wm.index,
                    raw.length,
                    isApostrophe ? "grammar" : "spelling",
                    isApostrophe ? `Missing apostrophe: did you mean "${fixed}"?` : `Possible spelling mistake: "${raw}".`,
                    isApostrophe ? "Apostrophe" : "Spelling",
                    [fixed],
                    isApostrophe ? "LOCAL_APOSTROPHE" : "LOCAL_TYPO"
                );
            } else if (lower === "i" && raw === "i") {
                add(wm.index, 1, "grammar", 'The pronoun "I" should be capitalized.', "Capitalization", ["I"], "LOCAL_CAP_I");
            }
        }

        // 2. Duplicate consecutive words ("very very", "the the")
        const dupRe = /\b([A-Za-z]+)\s+\1\b/gi;
        let dm;
        while ((dm = dupRe.exec(text)) !== null) {
            add(dm.index, dm[0].length, "style", `Repeated word "${dm[1]}".`, "Repeated word", [dm[1]], "LOCAL_DUP");
        }

        // 3. Simple "a" vs "an" check
        const anRe = /\b(a)\s+([aeiou][a-z]{1,})\b/gi;
        let am;
        const aExceptions = /^(uni|use|usu|eur|one|once)/i;
        while ((am = anRe.exec(text)) !== null) {
            if (!aExceptions.test(am[2])) {
                add(am.index, 1, "grammar", `Use "${matchCase(am[1], "an")}" before a vowel sound ("${am[2]}").`, "Article a/an", [matchCase(am[1], "an")], "LOCAL_A_AN");
            }
        }

        // 4. Lowercase sentence start
        const capRe = /(^|[.!?]\s+)([a-z])/g;
        let cm;
        while ((cm = capRe.exec(text)) !== null) {
            const idx = cm.index + cm[1].length;
            add(idx, 1, "grammar", "This sentence does not start with an uppercase letter.", "Capitalization", [cm[2].toUpperCase()], "LOCAL_SENT_CAP");
        }

        // 5. Common subject-verb mistakes
        const svRules = [
            { re: /\b(he|she|it)\s+(go|do|have|live|want|need|like|make|know|come|work|play)\b/gi, map: { go: "goes", do: "does", have: "has", live: "lives", want: "wants", need: "needs", like: "likes", make: "makes", know: "knows", come: "comes", work: "works", play: "plays" } },
            { re: /\b(I)\s+(has|is|was)\b/g, map: { has: "have", is: "am", was: "was" } },
            { re: /\b(we|they|you)\s+(was|is|has)\b/gi, map: { was: "were", is: "are", has: "have" } },
            { re: /\b(their)\s+(is|are|was|were)\b/gi, map: { is: "there is", are: "there are", was: "there was", were: "there were" } }
        ];
        svRules.forEach((rule) => {
            let sm;
            while ((sm = rule.re.exec(text)) !== null) {
                const verb = sm[2];
                const rep = rule.map[verb.toLowerCase()];
                if (!rep || rep === verb.toLowerCase()) continue;
                if (rep.includes(" ")) {
                    add(sm.index, sm[0].length, "grammar", `Did you mean "${matchCase(sm[1], rep)}"?`, "Confused word", [matchCase(sm[1], rep)], "LOCAL_CONFUSED");
                } else {
                    const verbOffset = sm.index + sm[0].length - verb.length;
                    add(verbOffset, verb.length, "grammar", `Subject-verb agreement: consider "${rep}".`, "Agreement", [rep], "LOCAL_SV");
                }
            }
        });

        // 6. Double spaces or space before punctuation
        const spPunctRe = /\s+([,.!?;:])/g;
        let spm;
        while ((spm = spPunctRe.exec(text)) !== null) {
            add(spm.index, spm[0].length, "grammar", "Remove extra space before punctuation.", "Spacing", [spm[1]], "LOCAL_SPACE_PUNCT");
        }
        const multiSpaceRe = /[^\S\r\n]{2,}/g;
        let msm;
        while ((msm = multiSpaceRe.exec(text)) !== null) {
            add(msm.index, msm[0].length, "style", "Multiple consecutive spaces found.", "Spacing", [" "], "LOCAL_MULTI_SPACE");
        }

        // 7. Wordy phrases
        WORDY_PHRASES.forEach((w) => {
            let wm2;
            while ((wm2 = w.re.exec(text)) !== null) {
                add(wm2.index, wm2[0].length, "style", w.msg, "Conciseness", [matchCase(wm2[0], w.fix)], "LOCAL_WORDY");
            }
        });

        return matches.sort((a, b) => a.offset - b.offset);
    }

    async function checkWithLanguageTool(text, lang, signal) {
        const body = new URLSearchParams();
        body.set("text", text);
        body.set("language", lang || "en-US");
        body.set("enabledOnly", "false");

        const res = await fetch(LT_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "Accept": "application/json"
            },
            body: body.toString(),
            signal
        });
        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        const rawMatches = Array.isArray(data && data.matches) ? data.matches : [];
        return rawMatches.map((m, idx) => ({
            id: `lt_${idx}_${m.offset}`,
            offset: Number(m.offset) || 0,
            length: Number(m.length) || 0,
            category: classifyCategory(m.rule && m.rule.category && m.rule.category.id, m.rule && m.rule.issueType),
            message: m.message || "Suggestion available.",
            shortMessage: m.shortMessage || (m.rule && m.rule.category && m.rule.category.name) || "Suggestion",
            replacements: (Array.isArray(m.replacements) ? m.replacements : [])
                .map((r) => (r && typeof r.value === "string" ? r.value : ""))
                .filter((v, i, arr) => v !== "" && arr.indexOf(v) === i)
                .slice(0, 5),
            ruleId: (m.rule && m.rule.id) || `LT_${idx}`,
            sourceText: text.slice(Number(m.offset) || 0, (Number(m.offset) || 0) + (Number(m.length) || 0))
        })).filter((m) => m.length > 0 && m.offset >= 0 && m.offset + m.length <= text.length)
           .sort((a, b) => a.offset - b.offset);
    }

    function getVisibleMatches() {
        const text = inputEl.value;
        return currentMatches.filter((m) => {
            if (ignoredKeys.has(makeIssueKey(m, checkedTextSnapshot || text))) return false;
            if (activeFilter !== "all" && m.category !== activeFilter) return false;
            return true;
        });
    }

    function getAllActiveMatches() {
        const text = inputEl.value;
        return currentMatches.filter((m) => !ignoredKeys.has(makeIssueKey(m, checkedTextSnapshot || text)));
    }

    function updateCounts() {
        const active = getAllActiveMatches();
        let g = 0, s = 0, st = 0;
        active.forEach((m) => {
            if (m.category === "spelling") s++;
            else if (m.category === "style") st++;
            else g++;
        });
        if (countAll) countAll.textContent = String(active.length);
        if (countGrammar) countGrammar.textContent = String(g);
        if (countSpelling) countSpelling.textContent = String(s);
        if (countStyle) countStyle.textContent = String(st);
        if (issuesCountEl) {
            issuesCountEl.textContent = active.length === 1 ? "1 issue" : `${active.length} issues`;
            issuesCountEl.classList.toggle("is-clean", active.length === 0 && Boolean(checkedTextSnapshot));
        }
        if (fixAllBtn) {
            const fixable = active.filter((m) => m.replacements.length > 0 && inputEl.value === checkedTextSnapshot).length;
            fixAllBtn.disabled = fixable === 0;
        }
    }

    function setViewMode(mode) {
        viewMode = mode === "review" ? "review" : "edit";
        const isReview = viewMode === "review";
        inputEl.hidden = isReview;
        highlightView.hidden = !isReview;
        if (modeEditBtn) {
            modeEditBtn.classList.toggle("is-active", !isReview);
            modeEditBtn.setAttribute("aria-pressed", String(!isReview));
        }
        if (modeReviewBtn) {
            modeReviewBtn.classList.toggle("is-active", isReview);
            modeReviewBtn.setAttribute("aria-pressed", String(isReview));
        }
        if (isReview) renderHighlights();
    }

    function renderHighlights() {
        highlightView.innerHTML = "";
        const text = inputEl.value;
        if (!text) {
            const empty = document.createElement("span");
            empty.className = "gc-hl-empty";
            empty.textContent = "Write or paste text in Edit mode to review highlights here.";
            highlightView.appendChild(empty);
            return;
        }
        if (text !== checkedTextSnapshot) {
            highlightView.textContent = text;
            return;
        }
        const active = getAllActiveMatches().slice().sort((a, b) => a.offset - b.offset);
        let cursor = 0;
        const frag = document.createDocumentFragment();
        active.forEach((m) => {
            if (m.offset < cursor) return;
            if (m.offset > cursor) {
                frag.appendChild(document.createTextNode(text.slice(cursor, m.offset)));
            }
            const mark = document.createElement("mark");
            mark.className = `gc-hl is-${m.category}` + (activeIssueId === m.id ? " is-selected" : "");
            mark.textContent = text.slice(m.offset, m.offset + m.length);
            mark.title = m.shortMessage || m.message;
            mark.setAttribute("data-gc-id", m.id);
            mark.addEventListener("click", () => {
                activeIssueId = m.id;
                renderHighlights();
                renderIssues();
                const card = issuesListEl.querySelector(`[data-gc-card="${m.id}"]`);
                if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
            });
            frag.appendChild(mark);
            cursor = m.offset + m.length;
        });
        if (cursor < text.length) {
            frag.appendChild(document.createTextNode(text.slice(cursor)));
        }
        highlightView.appendChild(frag);
    }

    function applyReplacement(match, replacement) {
        if (inputEl.value !== checkedTextSnapshot) {
            setStatus("Text changed. Re-check grammar to apply fixes.", "error");
            return;
        }
        const text = inputEl.value;
        const before = text.slice(0, match.offset);
        const after = text.slice(match.offset + match.length);
        const delta = replacement.length - match.length;

        inputEl.value = before + replacement + after;
        checkedTextSnapshot = inputEl.value;
        saveDraft();
        updateStats();

        // Remove applied match & overlapping matches, shift offsets after it
        currentMatches = currentMatches
            .filter((m) => m.id !== match.id && (m.offset + m.length <= match.offset || m.offset >= match.offset + match.length))
            .map((m) => m.offset >= match.offset + match.length ? { ...m, offset: m.offset + delta } : m);

        if (activeIssueId === match.id) activeIssueId = null;
        renderIssues();
        if (viewMode === "review") renderHighlights();
        setStatus(`Applied "${replacement}".`, "success");
    }

    function fixAllIssues() {
        if (inputEl.value !== checkedTextSnapshot) {
            runCheck(true);
            return;
        }
        const active = getAllActiveMatches()
            .filter((m) => m.replacements.length > 0)
            .sort((a, b) => a.offset - b.offset);
        if (!active.length) return;

        let text = inputEl.value;
        const nonOverlapping = [];
        let lastEnd = -1;
        active.forEach((m) => {
            if (m.offset >= lastEnd) {
                nonOverlapping.push(m);
                lastEnd = m.offset + m.length;
            }
        });

        let applied = 0;
        for (let i = nonOverlapping.length - 1; i >= 0; i--) {
            const m = nonOverlapping[i];
            const rep = m.replacements[0];
            text = text.slice(0, m.offset) + rep + text.slice(m.offset + m.length);
            applied++;
        }

        const fixedIds = new Set(nonOverlapping.map((m) => m.id));
        inputEl.value = text;
        checkedTextSnapshot = text;
        currentMatches = currentMatches.filter((m) => !fixedIds.has(m.id));
        activeIssueId = null;
        saveDraft();
        updateStats();
        renderIssues();
        if (viewMode === "review") renderHighlights();
        setStatus(`Fixed ${applied} ${applied === 1 ? "issue" : "issues"}.`, "success");
    }

    function renderIssues() {
        updateCounts();
        issuesListEl.innerHTML = "";
        const visible = getVisibleMatches();

        if (!inputEl.value.trim()) {
            const empty = document.createElement("div");
            empty.className = "gc-empty";
            empty.textContent = "Start typing or paste text on the left to check grammar, spelling, and clarity.";
            issuesListEl.appendChild(empty);
            return;
        }

        if (checkedTextSnapshot && inputEl.value !== checkedTextSnapshot && !currentMatches.length) {
            const empty = document.createElement("div");
            empty.className = "gc-empty";
            empty.textContent = "Click Check Grammar to analyze your updated text.";
            issuesListEl.appendChild(empty);
            return;
        }

        if (!checkedTextSnapshot) {
            const empty = document.createElement("div");
            empty.className = "gc-empty";
            empty.textContent = "Click Check Grammar to scan your text for issues.";
            issuesListEl.appendChild(empty);
            return;
        }

        if (!visible.length) {
            const clean = document.createElement("div");
            clean.className = "gc-empty is-clean";
            clean.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span>${activeFilter === "all" ? "No issues found. Your writing looks great." : `No ${activeFilter} issues found.`}</span>`;
            issuesListEl.appendChild(clean);
            return;
        }

        const frag = document.createDocumentFragment();
        visible.forEach((m) => {
            const card = document.createElement("article");
            card.className = `gc-issue is-${m.category}` + (activeIssueId === m.id ? " is-selected" : "");
            card.setAttribute("data-gc-card", m.id);

            const head = document.createElement("div");
            head.className = "gc-issue-head";
            const badge = document.createElement("span");
            badge.className = `gc-cat-badge is-${m.category}`;
            badge.textContent = m.category === "spelling" ? "Spelling" : (m.category === "style" ? "Style" : "Grammar");
            const ignoreBtn = document.createElement("button");
            ignoreBtn.type = "button";
            ignoreBtn.className = "gc-ignore-btn";
            ignoreBtn.textContent = "Ignore";
            ignoreBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                ignoredKeys.add(makeIssueKey(m, checkedTextSnapshot));
                if (activeIssueId === m.id) activeIssueId = null;
                renderIssues();
                if (viewMode === "review") renderHighlights();
            });
            head.appendChild(badge);
            head.appendChild(ignoreBtn);
            card.appendChild(head);

            const snippet = document.createElement("div");
            snippet.className = "gc-issue-snippet";
            const bad = document.createElement("span");
            bad.className = "gc-bad";
            bad.textContent = m.sourceText;
            snippet.appendChild(bad);
            if (m.replacements.length > 0) {
                const arrow = document.createElement("span");
                arrow.className = "gc-arrow";
                arrow.textContent = "→";
                const good = document.createElement("span");
                good.className = "gc-good";
                good.textContent = m.replacements[0];
                snippet.appendChild(arrow);
                snippet.appendChild(good);
            }
            card.appendChild(snippet);

            const msg = document.createElement("p");
            msg.className = "gc-issue-msg";
            msg.textContent = m.message;
            card.appendChild(msg);

            if (m.replacements.length > 0) {
                const chips = document.createElement("div");
                chips.className = "gc-fixes";
                m.replacements.forEach((rep) => {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "gc-fix-chip";
                    btn.textContent = rep;
                    btn.addEventListener("click", (e) => {
                        e.stopPropagation();
                        applyReplacement(m, rep);
                    });
                    chips.appendChild(btn);
                });
                card.appendChild(chips);
            }

            card.addEventListener("click", () => {
                activeIssueId = m.id;
                renderIssues();
                if (viewMode === "review") {
                    renderHighlights();
                    const mark = highlightView.querySelector(`[data-gc-id="${m.id}"]`);
                    if (mark) mark.scrollIntoView({ behavior: "smooth", block: "center" });
                } else {
                    inputEl.focus();
                    try { inputEl.setSelectionRange(m.offset, m.offset + m.length); } catch (_) {}
                }
            });

            frag.appendChild(card);
        });
        issuesListEl.appendChild(frag);
    }

    function updateEngineBadge(mode) {
        lastCheckedEngine = mode;
        if (!engineBadge) return;
        if (!mode) {
            engineBadge.textContent = "";
            engineBadge.className = "gc-engine-badge";
            return;
        }
        engineBadge.textContent = mode === "local" ? "Offline Rules" : "Deep Check";
        engineBadge.className = `gc-engine-badge is-${mode}`;
    }

    async function runCheck(manual = false) {
        const text = inputEl.value;
        if (!text.trim()) {
            currentMatches = [];
            checkedTextSnapshot = "";
            activeIssueId = null;
            updateEngineBadge("");
            setStatus("");
            renderIssues();
            if (viewMode === "review") renderHighlights();
            return;
        }

        if (text.length > MAX_CHARS) {
            setStatus(`Maximum ${MAX_CHARS.toLocaleString()} characters per check.`, "error");
            return;
        }

        if (fetchController) {
            try { fetchController.abort(); } catch (_) {}
        }
        fetchController = new AbortController();
        const mySeq = ++requestSeq;

        if (checkBtn) checkBtn.disabled = true;
        setStatus("Checking grammar...");

        try {
            const lang = langSelect ? langSelect.value : "en-US";
            const matches = await checkWithLanguageTool(text, lang, fetchController.signal);
            if (mySeq !== requestSeq) return;
            currentMatches = matches;
            checkedTextSnapshot = text;
            updateEngineBadge("api");
            renderIssues();
            if (manual || viewMode === "review") {
                setViewMode("review");
            }
            const activeCount = getAllActiveMatches().length;
            setStatus(activeCount === 0 ? "No issues found." : `Found ${activeCount} ${activeCount === 1 ? "issue" : "issues"}.`, activeCount === 0 ? "success" : "");
        } catch (err) {
            if (err && err.name === "AbortError") return;
            if (mySeq !== requestSeq) return;
            const localMatches = runLocalFallback(text);
            currentMatches = localMatches;
            checkedTextSnapshot = text;
            updateEngineBadge("local");
            renderIssues();
            if (manual || viewMode === "review") {
                setViewMode("review");
            }
            setStatus("Checked with offline rules (online engine temporarily busy).", "");
        } finally {
            if (mySeq === requestSeq && checkBtn) {
                checkBtn.disabled = !inputEl.value.trim();
            }
        }
    }

    function scheduleAutoCheck() {
        if (debounceTimer) clearTimeout(debounceTimer);
        if (!autoToggle || !autoToggle.checked) return;
        if (!inputEl.value.trim()) return;
        debounceTimer = setTimeout(() => {
            runCheck(false);
        }, 900);
    }

    // Wire events
    inputEl.addEventListener("input", () => {
        saveDraft();
        updateStats();
        updateCounts();
        scheduleAutoCheck();
    });

    inputEl.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            runCheck(true);
        }
    });

    modeEditBtn?.addEventListener("click", () => setViewMode("edit"));
    modeReviewBtn?.addEventListener("click", () => {
        setViewMode("review");
        if (inputEl.value.trim() && inputEl.value !== checkedTextSnapshot) {
            runCheck(false);
        }
    });

    langSelect?.addEventListener("change", () => {
        savePrefs();
        if (inputEl.value.trim()) runCheck(false);
    });

    autoToggle?.addEventListener("change", () => {
        savePrefs();
        if (autoToggle.checked && inputEl.value.trim() && inputEl.value !== checkedTextSnapshot) {
            runCheck(false);
        }
    });

    checkBtn?.addEventListener("click", () => runCheck(true));
    fixAllBtn?.addEventListener("click", fixAllIssues);

    copyBtn?.addEventListener("click", async () => {
        const text = inputEl.value;
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
            setStatus("Copied text to clipboard.", "success");
        } catch (_) {
            setStatus("Clipboard copy blocked.", "error");
        }
    });

    downloadBtn?.addEventListener("click", () => {
        const text = inputEl.value;
        if (!text) return;
        const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "checked-text.txt";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        setStatus("Downloaded checked-text.txt.", "success");
    });

    sampleBtn?.addEventListener("click", () => {
        ignoredKeys.clear();
        activeIssueId = null;
        inputEl.value = SAMPLE_TEXT;
        saveDraft();
        updateStats();
        runCheck(true);
    });

    clearBtn?.addEventListener("click", () => {
        if (fetchController) {
            try { fetchController.abort(); } catch (_) {}
        }
        ignoredKeys.clear();
        activeIssueId = null;
        currentMatches = [];
        checkedTextSnapshot = "";
        inputEl.value = "";
        saveDraft();
        updateEngineBadge("");
        updateStats();
        setStatus("");
        setViewMode("edit");
        renderIssues();
        inputEl.focus();
    });

    filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            activeFilter = btn.getAttribute("data-gc-filter") || "all";
            filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
            renderIssues();
        });
    });

    // Init
    loadPrefs();
    loadDraft();
    updateStats();
    renderIssues();
    if (inputEl.value.trim() && autoToggle && autoToggle.checked) {
        runCheck(false);
    }
})();
