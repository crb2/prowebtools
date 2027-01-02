(() => {
    "use strict";

    const DRAFT_KEY = "pwt_regex_draft_v1";
    const MAX_MATCHES = 500;
    const ALLOWED_FLAGS = new Set(["g", "i", "m", "s", "u", "y", "d", "v"]);

    const patternEl = document.getElementById("rtPattern");
    const flagsEl = document.getElementById("rtFlags");
    const inputEl = document.getElementById("rtInput");
    const replaceEl = document.getElementById("rtReplace");
    const outEl = document.getElementById("rtOutput");
    const highlightView = document.getElementById("rtHighlightView");
    const statusEl = document.getElementById("rtStatus");
    const matchesEl = document.getElementById("rtMatches");
    const matchesPillEl = document.getElementById("rtMatchesPill");
    const inStatEl = document.getElementById("rtInStat");
    const outStatEl = document.getElementById("rtOutStat");
    const copyBtn = document.getElementById("rtCopy");
    const downloadBtn = document.getElementById("rtDownloadBtn");
    const clearBtn = document.getElementById("rtClearBtn");
    const flagBtns = Array.from(document.querySelectorAll("[data-rt-flag]"));

    let activeMatches = [];
    let selectedMatchIdx = -1;
    let statusTimer = null;

    function setStatus(message, mode = "idle", autoClearMs = 0) {
        if (statusTimer) {
            clearTimeout(statusTimer);
            statusTimer = null;
        }
        if (!statusEl) return;
        statusEl.textContent = message;
        statusEl.classList.remove("is-error", "is-success", "is-muted");
        if (mode === "error") statusEl.classList.add("is-error");
        else if (mode === "success") statusEl.classList.add("is-success");
        else if (message) statusEl.classList.add("is-muted");

        if (autoClearMs > 0) {
            statusTimer = setTimeout(() => {
                runRegex(true);
            }, autoClearMs);
        }
    }

    function setPill(text, mode = "idle") {
        if (!matchesPillEl) return;
        matchesPillEl.textContent = text;
        matchesPillEl.classList.remove("is-ok", "is-error");
        if (mode === "ok") matchesPillEl.classList.add("is-ok");
        else if (mode === "error") matchesPillEl.classList.add("is-error");
    }

    function saveDraft() {
        try {
            localStorage.setItem(DRAFT_KEY, JSON.stringify({
                pattern: patternEl.value,
                flags: flagsEl.value,
                text: inputEl.value,
                replace: replaceEl.value
            }));
        } catch (_) {}
    }

    function restoreDraft() {
        try {
            const raw = localStorage.getItem(DRAFT_KEY);
            if (!raw) return;
            const d = JSON.parse(raw);
            if (!d || typeof d !== "object") return;
            if (typeof d.pattern === "string") patternEl.value = d.pattern;
            if (typeof d.flags === "string") flagsEl.value = d.flags;
            if (typeof d.text === "string") inputEl.value = d.text;
            if (typeof d.replace === "string") replaceEl.value = d.replace;
        } catch (_) {}
    }

    function syncFlagButtons() {
        const cur = flagsEl.value || "";
        flagBtns.forEach((btn) => {
            const f = btn.getAttribute("data-rt-flag");
            const active = f ? cur.includes(f) : false;
            btn.classList.toggle("is-active", active);
            btn.setAttribute("aria-pressed", active ? "true" : "false");
        });
    }

    function sanitizeFlagsInput(raw) {
        const seen = new Set();
        let out = "";
        for (const ch of String(raw || "")) {
            if (!ALLOWED_FLAGS.has(ch) || seen.has(ch)) continue;
            seen.add(ch);
            out += ch;
        }
        return out;
    }

    function syncBackdropGeometry() {
        if (!highlightView || !inputEl) return;
        const h = inputEl.offsetHeight;
        if (h > 0) highlightView.style.height = `${h}px`;
        highlightView.scrollTop = inputEl.scrollTop;
        highlightView.scrollLeft = inputEl.scrollLeft;
    }

    function renderHighlights(text, matches) {
        if (!highlightView) return;
        highlightView.textContent = "";
        if (!text || !matches.length) {
            syncBackdropGeometry();
            return;
        }
        const frag = document.createDocumentFragment();
        let cursor = 0;
        matches.forEach((item, idx) => {
            const start = item.index;
            const end = item.index + item.length;
            if (start < cursor) return;
            if (start > cursor) {
                frag.appendChild(document.createTextNode(text.slice(cursor, start)));
            }
            const mark = document.createElement("mark");
            const alt = idx % 2 === 1 ? " is-alt" : "";
            const sel = idx === selectedMatchIdx ? " is-selected" : "";
            mark.className = `rt-hl${alt}${sel}`;
            if (item.length === 0) {
                mark.classList.add("is-zero");
                mark.textContent = "";
            } else {
                mark.textContent = text.slice(start, end);
            }
            frag.appendChild(mark);
            cursor = end;
        });
        if (cursor < text.length) {
            frag.appendChild(document.createTextNode(text.slice(cursor)));
        }
        if (text.endsWith("\n")) {
            frag.appendChild(document.createTextNode("\n"));
        }
        highlightView.appendChild(frag);
        syncBackdropGeometry();
    }

    function updateStats(text, matchCount, outText) {
        if (inStatEl) {
            const c = text.length;
            const mcLabel = matchCount === 1 ? "1 match" : `${matchCount} matches`;
            const chLabel = c === 1 ? "1 character" : `${c.toLocaleString()} characters`;
            inStatEl.textContent = `${mcLabel} · ${chLabel}`;
        }
        if (outStatEl) {
            const oc = (outText || "").length;
            outStatEl.textContent = oc === 1 ? "1 character" : `${oc.toLocaleString()} characters`;
        }
        if (copyBtn) copyBtn.disabled = outText.length === 0;
        if (downloadBtn) downloadBtn.disabled = outText.length === 0;
        if (clearBtn) {
            clearBtn.disabled = !patternEl.value && !inputEl.value && !replaceEl.value;
        }
    }

    function renderEmpty(message, isError = false) {
        matchesEl.textContent = "";
        const div = document.createElement("div");
        div.className = `rt-empty${isError ? " is-error" : ""}`;
        div.textContent = message;
        matchesEl.appendChild(div);
    }

    function renderMatchList(matches, truncated) {
        matchesEl.textContent = "";
        const frag = document.createDocumentFragment();
        matches.forEach((item, idx) => {
            const row = document.createElement("button");
            row.type = "button";
            row.className = `rt-match-row${idx === selectedMatchIdx ? " is-selected" : ""}`;
            row.setAttribute("data-rt-match-idx", String(idx));

            const head = document.createElement("div");
            head.className = "rt-match-head";

            const num = document.createElement("span");
            num.className = "rt-match-num";
            num.textContent = `Match #${idx + 1}`;
            head.appendChild(num);

            const pos = document.createElement("span");
            pos.className = "rt-match-pos";
            const end = item.index + item.length;
            pos.textContent = item.length === 0
                ? `index ${item.index} · empty`
                : `index ${item.index}–${end} · len ${item.length}`;
            head.appendChild(pos);
            row.appendChild(head);

            const val = document.createElement("code");
            val.className = `rt-match-val${item.length === 0 ? " is-empty" : ""}`;
            val.textContent = item.length === 0 ? "(empty match)" : item.value;
            row.appendChild(val);

            if (item.groups.length > 0 || item.named.length > 0) {
                const groupsWrap = document.createElement("div");
                groupsWrap.className = "rt-groups";
                item.groups.forEach((g) => {
                    const chip = document.createElement("span");
                    chip.className = "rt-group-chip";
                    chip.textContent = `$${g.num}: ${g.value === undefined ? "undefined" : (g.value === "" ? '""' : g.value)}`;
                    groupsWrap.appendChild(chip);
                });
                item.named.forEach((g) => {
                    const chip = document.createElement("span");
                    chip.className = "rt-group-chip is-named";
                    chip.textContent = `$<${g.name}>: ${g.value === undefined ? "undefined" : (g.value === "" ? '""' : g.value)}`;
                    groupsWrap.appendChild(chip);
                });
                row.appendChild(groupsWrap);
            }

            row.addEventListener("click", () => {
                selectedMatchIdx = idx;
                renderHighlights(inputEl.value, activeMatches);
                Array.from(matchesEl.querySelectorAll(".rt-match-row")).forEach((r, ri) => {
                    r.classList.toggle("is-selected", ri === idx);
                });
                inputEl.focus();
                try {
                    inputEl.setSelectionRange(item.index, item.index + item.length);
                } catch (_) {}
                const marks = highlightView ? highlightView.querySelectorAll("mark.rt-hl") : [];
                if (marks[idx]) {
                    const markTop = marks[idx].offsetTop;
                    const viewH = inputEl.clientHeight;
                    if (markTop < inputEl.scrollTop || markTop > inputEl.scrollTop + viewH - 32) {
                        inputEl.scrollTop = Math.max(0, markTop - viewH / 2 + 12);
                        syncBackdropGeometry();
                    }
                }
            });

            frag.appendChild(row);
        });

        if (truncated) {
            const note = document.createElement("div");
            note.className = "rt-empty";
            note.textContent = `Showing first ${MAX_MATCHES} matches.`;
            frag.appendChild(note);
        }

        matchesEl.appendChild(frag);
    }

    function runRegex(preserveStatus = false) {
        const pattern = patternEl.value;
        const flagsRaw = flagsEl.value;
        const text = inputEl.value;
        selectedMatchIdx = -1;
        activeMatches = [];

        syncFlagButtons();

        if (!pattern) {
            outEl.value = "";
            renderHighlights(text, []);
            updateStats(text, 0, "");
            setPill("0 matches", "idle");
            renderEmpty(text ? "Enter a regex pattern above to highlight matches." : "Enter a pattern and paste test text to inspect matches live.");
            if (!preserveStatus) setStatus("", "idle");
            return;
        }

        let regex;
        try {
            regex = new RegExp(pattern, flagsRaw);
        } catch (err) {
            outEl.value = "";
            renderHighlights(text, []);
            updateStats(text, 0, "");
            setPill("Invalid", "error");
            const msg = String(err && err.message ? err.message : "Invalid regular expression.");
            renderEmpty(msg, true);
            if (!preserveStatus) setStatus("Invalid pattern.", "error");
            return;
        }

        if (!text) {
            outEl.value = "";
            renderHighlights("", []);
            updateStats("", 0, "");
            setPill("Valid", "ok");
            renderEmpty("Paste test text above to see live matches and capture groups.");
            if (!preserveStatus) setStatus("Valid pattern.", "success");
            return;
        }

        const isGlobal = regex.flags.includes("g");
        const isSticky = regex.flags.includes("y");
        const isUnicode = regex.flags.includes("u") || regex.flags.includes("v");
        const found = [];
        let truncated = false;

        if (isGlobal || isSticky) {
            const iterRegex = new RegExp(regex.source, regex.flags);
            let m;
            while ((m = iterRegex.exec(text)) !== null) {
                const groups = [];
                for (let gi = 1; gi < m.length; gi++) {
                    groups.push({ num: gi, value: m[gi] });
                }
                const named = m.groups
                    ? Object.entries(m.groups).map(([name, value]) => ({ name, value }))
                    : [];
                found.push({ value: m[0], index: m.index, length: m[0].length, groups, named });
                if (found.length >= MAX_MATCHES) {
                    const nextPeek = iterRegex.exec(text);
                    if (nextPeek !== null) truncated = true;
                    break;
                }
                if (m[0] === "") {
                    const cp = text.codePointAt(iterRegex.lastIndex);
                    const step = isUnicode && cp !== undefined && cp > 0xffff ? 2 : 1;
                    iterRegex.lastIndex += step;
                    if (iterRegex.lastIndex > text.length) break;
                }
            }
        } else {
            const singleRegex = new RegExp(regex.source, regex.flags);
            const m = singleRegex.exec(text);
            if (m !== null) {
                const groups = [];
                for (let gi = 1; gi < m.length; gi++) {
                    groups.push({ num: gi, value: m[gi] });
                }
                const named = m.groups
                    ? Object.entries(m.groups).map(([name, value]) => ({ name, value }))
                    : [];
                found.push({ value: m[0], index: m.index, length: m[0].length, groups, named });
            }
        }

        let replaced = "";
        try {
            const replRegex = new RegExp(regex.source, regex.flags);
            replaced = text.replace(replRegex, replaceEl.value);
        } catch (err) {
            replaced = "";
        }

        outEl.value = replaced;
        activeMatches = found;
        renderHighlights(text, found);
        updateStats(text, found.length, replaced);

        if (!found.length) {
            setPill("0 matches", "idle");
            renderEmpty("No matches found for this pattern.");
            if (!preserveStatus) setStatus("No matches found.", "muted");
            return;
        }

        const pillText = truncated
            ? `${MAX_MATCHES}+ matches`
            : (found.length === 1 ? "1 match" : `${found.length} matches`);
        setPill(pillText, "ok");
        renderMatchList(found, truncated);
        if (!preserveStatus) {
            setStatus(
                truncated
                    ? `Showing first ${MAX_MATCHES} matches.`
                    : `Found ${found.length === 1 ? "1 match" : `${found.length} matches`}.`,
                "success"
            );
        }
    }

    flagBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const f = btn.getAttribute("data-rt-flag");
            if (!f) return;
            const cur = flagsEl.value || "";
            if (cur.includes(f)) {
                flagsEl.value = cur.split(f).join("");
            } else {
                flagsEl.value = sanitizeFlagsInput(cur + f);
            }
            saveDraft();
            runRegex();
        });
    });

    flagsEl.addEventListener("input", () => {
        const cleaned = sanitizeFlagsInput(flagsEl.value);
        if (cleaned !== flagsEl.value) flagsEl.value = cleaned;
        saveDraft();
        runRegex();
    });

    [patternEl, inputEl, replaceEl].forEach((el) => {
        el.addEventListener("input", () => {
            saveDraft();
            runRegex();
        });
    });

    inputEl.addEventListener("scroll", syncBackdropGeometry);

    if (typeof ResizeObserver === "function" && inputEl) {
        const ro = new ResizeObserver(syncBackdropGeometry);
        ro.observe(inputEl);
    }

    copyBtn.addEventListener("click", async () => {
        if (!outEl.value) {
            setStatus("Nothing to copy.", "error", 2400);
            return;
        }
        try {
            await navigator.clipboard.writeText(outEl.value);
            setStatus("Replace preview copied.", "success", 2200);
        } catch (_) {
            outEl.focus();
            outEl.select();
            setStatus("Clipboard blocked, output selected.", "error", 2800);
        }
    });

    downloadBtn.addEventListener("click", () => {
        if (!outEl.value) {
            setStatus("Nothing to download.", "error", 2400);
            return;
        }
        const blob = new Blob([outEl.value], { type: "text/plain;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "regex-output.txt";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        setStatus("Output downloaded.", "success", 2200);
    });

    clearBtn.addEventListener("click", () => {
        patternEl.value = "";
        inputEl.value = "";
        replaceEl.value = "";
        flagsEl.value = "g";
        try { localStorage.removeItem(DRAFT_KEY); } catch (_) {}
        runRegex();
        patternEl.focus();
    });

    restoreDraft();
    runRegex();
    setTimeout(syncBackdropGeometry, 60);
})();
