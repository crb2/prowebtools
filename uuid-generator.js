(function () {
    "use strict";

    const STORE_KEY = "pwt_uuid_prefs_v1";
    const statusEl = document.getElementById("uuidStatus");
    const countEl = document.getElementById("uuidCount");
    const countMinus = document.getElementById("uuidCountMinus");
    const countPlus = document.getElementById("uuidCountPlus");
    const presetBtns = Array.from(document.querySelectorAll("[data-uuid-preset]"));
    const optUpper = document.getElementById("uuidOptUpper");
    const optNoDash = document.getElementById("uuidOptNoDash");
    const optBraces = document.getElementById("uuidOptBraces");
    const generateBtn = document.getElementById("uuidGenerate");
    const copyAllBtn = document.getElementById("uuidCopy");
    const downloadBtn = document.getElementById("uuidDownload");
    const clearBtn = document.getElementById("uuidClear");
    const outputList = document.getElementById("uuidList");
    const outputCount = document.getElementById("uuidOutCount");
    const outEl = document.getElementById("uuidOut");
    const validateEl = document.getElementById("uuidValidate");
    const validateResult = document.getElementById("uuidValidateResult");
    const checkBtn = document.getElementById("uuidCheck");

    let rawUuids = [];
    let statusTimer = null;

    const prefs = loadPrefs();
    applyPrefsToUI();

    function loadPrefs() {
        const defaults = { count: 10, upper: false, noDash: false, braces: false };
        try {
            const raw = localStorage.getItem(STORE_KEY);
            if (!raw) return defaults;
            const parsed = JSON.parse(raw);
            return {
                count: clampCount(parsed.count),
                upper: Boolean(parsed.upper),
                noDash: Boolean(parsed.noDash),
                braces: Boolean(parsed.braces)
            };
        } catch (_) {
            return defaults;
        }
    }

    function savePrefs() {
        try {
            localStorage.setItem(STORE_KEY, JSON.stringify(prefs));
        } catch (_) {}
    }

    function clampCount(val) {
        const n = Math.floor(Number(val));
        if (!Number.isFinite(n) || n < 1) return 1;
        return Math.min(500, n);
    }

    function applyPrefsToUI() {
        countEl.value = String(prefs.count);
        if (optUpper) optUpper.classList.toggle("is-active", prefs.upper);
        if (optNoDash) optNoDash.classList.toggle("is-active", prefs.noDash);
        if (optBraces) optBraces.classList.toggle("is-active", prefs.braces);
        if (optUpper) optUpper.setAttribute("aria-pressed", String(prefs.upper));
        if (optNoDash) optNoDash.setAttribute("aria-pressed", String(prefs.noDash));
        if (optBraces) optBraces.setAttribute("aria-pressed", String(prefs.braces));
        presetBtns.forEach((btn) => {
            btn.classList.toggle("is-active", Number(btn.dataset.uuidPreset) === prefs.count);
        });
    }

    function setStatus(message, mode = "") {
        if (statusTimer) {
            clearTimeout(statusTimer);
            statusTimer = null;
        }
        statusEl.textContent = message || "";
        statusEl.className = "uuid-status" + (mode ? ` is-${mode}` : "");
        if (message && mode === "success") {
            statusTimer = setTimeout(() => setStatus(""), 2800);
        }
    }

    function fallbackUuid() {
        const bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }

    function genUuid() {
        if (crypto && typeof crypto.randomUUID === "function") return crypto.randomUUID();
        return fallbackUuid();
    }

    function formatUuid(raw) {
        let out = raw;
        if (prefs.noDash) out = out.replaceAll("-", "");
        if (prefs.upper) out = out.toUpperCase();
        if (prefs.braces) out = `{${out}}`;
        return out;
    }

    function iconCopy() {
        return `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`;
    }

    function iconCheck() {
        return `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;
    }

    function renderOutput() {
        const formatted = rawUuids.map(formatUuid);
        outEl.value = formatted.join("\n");
        outputCount.textContent = formatted.length === 1 ? "1 UUID" : `${formatted.length} UUIDs`;
        const hasItems = formatted.length > 0;
        copyAllBtn.disabled = !hasItems;
        downloadBtn.disabled = !hasItems;
        clearBtn.disabled = !hasItems;

        outputList.innerHTML = "";
        if (!hasItems) {
            const empty = document.createElement("div");
            empty.className = "uuid-empty";
            empty.textContent = "Enter a quantity above to generate UUID v4 values.";
            outputList.appendChild(empty);
            return;
        }

        const padLen = Math.max(2, String(formatted.length).length);
        const frag = document.createDocumentFragment();
        formatted.forEach((value, idx) => {
            const row = document.createElement("div");
            row.className = "uuid-row";

            const num = document.createElement("span");
            num.className = "uuid-num";
            num.textContent = String(idx + 1).padStart(padLen, "0");

            const code = document.createElement("code");
            code.className = "uuid-val";
            code.textContent = value;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "uuid-row-copy";
            btn.setAttribute("aria-label", `Copy UUID ${idx + 1}`);
            btn.title = "Copy UUID";
            btn.innerHTML = iconCopy();
            btn.addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(value);
                    btn.classList.add("is-copied");
                    btn.innerHTML = iconCheck();
                    setTimeout(() => {
                        btn.classList.remove("is-copied");
                        btn.innerHTML = iconCopy();
                    }, 1200);
                } catch (_) {
                    const range = document.createRange();
                    range.selectNodeContents(code);
                    const sel = window.getSelection();
                    sel.removeAllRanges();
                    sel.addRange(range);
                    setStatus("Clipboard blocked. UUID selected.", "error");
                }
            });

            row.appendChild(num);
            row.appendChild(code);
            row.appendChild(btn);
            frag.appendChild(row);
        });
        outputList.appendChild(frag);
    }

    function generateBatch(showMsg = true) {
        const count = clampCount(countEl.value);
        prefs.count = count;
        savePrefs();
        applyPrefsToUI();
        const next = [];
        for (let i = 0; i < count; i += 1) next.push(genUuid());
        rawUuids = next;
        renderOutput();
        if (showMsg) {
            setStatus(`Generated ${count} UUID v4 ${count === 1 ? "value" : "values"}.`, "success");
        }
    }

    const vAnyRegex = /^\{?([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\}?$/i;
    const vNoDashRegex = /^\{?([0-9a-f]{32})\}?$/i;

    function runValidation(silentWhenEmpty = false) {
        const raw = validateEl.value.trim();
        if (!raw) {
            validateResult.textContent = "";
            validateResult.className = "uuid-val-badge";
            if (!silentWhenEmpty) setStatus("Paste a UUID to validate.", "error");
            return;
        }

        let normalized = "";
        const m = raw.match(vAnyRegex);
        if (m) {
            normalized = `${m[1]}-${m[2]}-${m[3]}-${m[4]}-${m[5]}`.toLowerCase();
        } else {
            const nd = raw.match(vNoDashRegex);
            if (nd) {
                const h = nd[1].toLowerCase();
                normalized = `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
            }
        }

        if (!normalized) {
            validateResult.textContent = "Invalid UUID";
            validateResult.className = "uuid-val-badge is-invalid";
            return;
        }

        const version = normalized[14];
        const variantChar = normalized[19];
        const isRfcVariant = ["8", "9", "a", "b"].includes(variantChar);

        if (version === "4" && isRfcVariant) {
            validateResult.textContent = "Valid UUID v4";
            validateResult.className = "uuid-val-badge is-valid";
        } else if (["1", "2", "3", "4", "5", "6", "7", "8"].includes(version) && isRfcVariant) {
            validateResult.textContent = `Valid UUID v${version}`;
            validateResult.className = "uuid-val-badge is-valid";
        } else {
            validateResult.textContent = "Valid format (non-RFC variant)";
            validateResult.className = "uuid-val-badge is-neutral";
        }
    }

    function syncListCount(targetCount) {
        if (rawUuids.length < targetCount) {
            while (rawUuids.length < targetCount) rawUuids.push(genUuid());
        } else if (rawUuids.length > targetCount) {
            rawUuids.length = targetCount;
        }
        renderOutput();
    }

    // Wire stepper & presets
    countMinus.addEventListener("click", () => {
        prefs.count = clampCount((Number(countEl.value) || 1) - 1);
        savePrefs();
        applyPrefsToUI();
        syncListCount(prefs.count);
    });
    countPlus.addEventListener("click", () => {
        prefs.count = clampCount((Number(countEl.value) || 1) + 1);
        savePrefs();
        applyPrefsToUI();
        syncListCount(prefs.count);
    });
    countEl.addEventListener("input", () => {
        const raw = countEl.value.trim();
        if (!raw) {
            presetBtns.forEach((btn) => btn.classList.remove("is-active"));
            rawUuids = [];
            renderOutput();
            return;
        }
        const clamped = clampCount(raw);
        prefs.count = clamped;
        savePrefs();
        presetBtns.forEach((btn) => {
            btn.classList.toggle("is-active", Number(btn.dataset.uuidPreset) === clamped);
        });
        syncListCount(clamped);
    });
    countEl.addEventListener("blur", () => {
        if (!countEl.value.trim()) return;
        prefs.count = clampCount(countEl.value);
        savePrefs();
        applyPrefsToUI();
        syncListCount(prefs.count);
    });
    presetBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            prefs.count = clampCount(btn.dataset.uuidPreset);
            savePrefs();
            applyPrefsToUI();
            generateBatch(true);
        });
    });

    // Wire format toggles
    function toggleOpt(key) {
        prefs[key] = !prefs[key];
        savePrefs();
        applyPrefsToUI();
        if (rawUuids.length) renderOutput();
    }
    optUpper.addEventListener("click", () => toggleOpt("upper"));
    optNoDash.addEventListener("click", () => toggleOpt("noDash"));
    optBraces.addEventListener("click", () => toggleOpt("braces"));

    // Wire actions
    if (generateBtn) generateBtn.addEventListener("click", () => generateBatch(true));
    copyAllBtn.addEventListener("click", async () => {
        if (!outEl.value.trim()) {
            setStatus("Nothing to copy.", "error");
            return;
        }
        try {
            await navigator.clipboard.writeText(outEl.value);
            setStatus(`Copied ${rawUuids.length} ${rawUuids.length === 1 ? "UUID" : "UUIDs"}.`, "success");
        } catch (_) {
            setStatus("Clipboard blocked. Select and copy manually.", "error");
        }
    });
    downloadBtn.addEventListener("click", () => {
        if (!outEl.value.trim()) {
            setStatus("Nothing to download.", "error");
            return;
        }
        const blob = new Blob([outEl.value], { type: "text/plain" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "uuid-list.txt";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        setStatus("UUID list downloaded.", "success");
    });
    clearBtn.addEventListener("click", () => {
        rawUuids = [];
        renderOutput();
        setStatus("");
    });

    // Instant validator
    validateEl.addEventListener("input", () => runValidation(true));
    checkBtn.addEventListener("click", () => runValidation(false));

    // Initial batch so the tool is ready immediately
    generateBatch(false);
})();
