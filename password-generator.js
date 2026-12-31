const lengthEl = document.getElementById("pgLength");
const lengthValEl = document.getElementById("pgLengthVal");
const countEl = document.getElementById("pgCount");
const lowerEl = document.getElementById("pgLower");
const upperEl = document.getElementById("pgUpper");
const numEl = document.getElementById("pgNum");
const symEl = document.getElementById("pgSym");
const noAmbEl = document.getElementById("pgNoAmb");
const outEl = document.getElementById("pgOut");
const statusEl = document.getElementById("pgStatus");
const metaEl = document.getElementById("pgMeta");
const entropyEl = document.getElementById("pgEntropy");
const meterEl = document.getElementById("pgMeter");
const generateBtn = document.getElementById("pgGenerate");
const copyBtn = document.getElementById("pgCopy");
const copyLabelEl = copyBtn ? copyBtn.querySelector("span") : null;

const STORAGE_KEYS = {
    length: "pg_length",
    count: "pg_count",
    lower: "pg_lower",
    upper: "pg_upper",
    num: "pg_num",
    sym: "pg_sym",
    noAmb: "pg_no_amb"
};

const SETS = {
    lower: "abcdefghijklmnopqrstuvwxyz",
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    num: "0123456789",
    sym: "!@#$%^&*()-_=+[]{};:,.?/|~"
};

let copyResetTimer = null;
let holdDelayTimer = null;
let holdRepeatTimer = null;
let hasGenerated = false;

function setStatus(message, mode = "neutral") {
    if (!statusEl) return;
    statusEl.textContent = message;
    if (mode === "error") statusEl.style.color = "#ef4444";
    else if (mode === "success") statusEl.style.color = "#22c55e";
    else statusEl.style.color = "";
}

function getCharset() {
    let chars = "";
    if (lowerEl.checked) chars += SETS.lower;
    if (upperEl.checked) chars += SETS.upper;
    if (numEl.checked) chars += SETS.num;
    if (symEl.checked) chars += SETS.sym;
    if (noAmbEl.checked) chars = chars.replace(/[0O1lI]/g, "");
    return chars;
}

function syncCheckChips() {
    [lowerEl, upperEl, numEl, symEl, noAmbEl].forEach((el) => {
        const chip = el && el.closest(".pg-chip");
        if (chip) chip.classList.toggle("is-checked", Boolean(el.checked));
    });
}

function syncRangeProgress() {
    if (!lengthEl) return;
    const min = Number(lengthEl.min || 4);
    const max = Number(lengthEl.max || 128);
    const val = Number(lengthEl.value || 20);
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    lengthEl.style.setProperty("--progress", `${Math.max(0, Math.min(100, pct))}%`);
}

function randInt(max) {
    const arr = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / max) * max;
    let r;
    do {
        crypto.getRandomValues(arr);
        r = arr[0];
    } while (r >= limit);
    return r % max;
}

function generateOne(len, chars) {
    let out = "";
    for (let i = 0; i < len; i += 1) {
        out += chars[randInt(chars.length)];
    }
    return out;
}

function strengthFromEntropy(bits) {
    if (bits < 45) return { label: "Weak", pct: 25, color: "#ef4444" };
    if (bits < 65) return { label: "Medium", pct: 50, color: "#f59e0b" };
    if (bits < 85) return { label: "Strong", pct: 75, color: "#22c55e" };
    return { label: "Very Strong", pct: 100, color: "#16a34a" };
}

function getStoredNumber(key, min, max, fallback) {
    try {
        const raw = localStorage.getItem(key);
        if (raw === null) return fallback;
        const value = Number(raw);
        if (!Number.isFinite(value)) return fallback;
        return Math.max(min, Math.min(max, Math.round(value)));
    } catch {
        return fallback;
    }
}

function saveSetting(key, val) {
    try { localStorage.setItem(key, String(val)); } catch {}
}

function restoreBool(key, el) {
    if (!el) return;
    try {
        const raw = localStorage.getItem(key);
        if (raw === "1") el.checked = true;
        else if (raw === "0") el.checked = false;
    } catch {}
}

function clampInputValue(input) {
    const min = Number(input.min || 0);
    const max = Number(input.max || Number.MAX_SAFE_INTEGER);
    const fallback = Number(input.defaultValue || min || 0);
    const raw = Number(input.value);
    const next = Number.isFinite(raw) ? Math.round(raw) : fallback;
    input.value = String(Math.max(min, Math.min(max, next)));
    if (input === lengthEl && lengthValEl) {
        lengthValEl.textContent = input.value;
        syncRangeProgress();
    }
}

function runGenerate({ silent = false } = {}) {
    const chars = getCharset();
    const len = Math.max(4, Math.min(128, Number(lengthEl.value) || 20));
    const count = Math.max(1, Math.min(50, Number(countEl.value) || 1));

    if (!chars.length) {
        outEl.value = "";
        meterEl.style.width = "0%";
        if (metaEl) metaEl.textContent = "Strength: --";
        if (entropyEl) entropyEl.textContent = "";
        if (!silent) setStatus("Select at least one character set.", "error");
        return false;
    }

    const lines = [];
    for (let i = 0; i < count; i += 1) {
        lines.push(generateOne(len, chars));
    }

    outEl.value = lines.join("\n");
    const entropy = len * Math.log2(chars.length);
    const s = strengthFromEntropy(entropy);
    meterEl.style.width = `${s.pct}%`;
    meterEl.style.background = s.color;
    if (metaEl) {
        metaEl.textContent = `Strength: ${s.label}`;
        metaEl.style.color = s.color;
    }
    if (entropyEl) {
        entropyEl.textContent = `${entropy.toFixed(1)} bits · ${chars.length} chars`;
    }
    hasGenerated = true;
    if (!silent) setStatus(count > 1 ? `Generated ${count} passwords.` : "Password generated.", "success");
    return true;
}

function stepInputValue(targetId, direction) {
    const input = document.getElementById(targetId);
    if (!(input instanceof HTMLInputElement)) return;
    const min = Number(input.min || 0);
    const max = Number(input.max || Number.MAX_SAFE_INTEGER);
    const step = Number(input.step || 1) || 1;
    const current = Number(input.value) || Number(input.defaultValue || min || 0);
    const delta = direction === "up" ? step : -step;
    const next = Math.max(min, Math.min(max, current + delta));
    input.value = String(next);
    if (input === lengthEl && lengthValEl) {
        lengthValEl.textContent = input.value;
        syncRangeProgress();
        saveSetting(STORAGE_KEYS.length, input.value);
    }
    if (input === countEl) {
        saveSetting(STORAGE_KEYS.count, input.value);
    }
    runGenerate({ silent: true });
}

function clearStepHold() {
    if (holdDelayTimer) {
        clearTimeout(holdDelayTimer);
        holdDelayTimer = null;
    }
    if (holdRepeatTimer) {
        clearInterval(holdRepeatTimer);
        holdRepeatTimer = null;
    }
}

function startStepHold(targetId, direction) {
    stepInputValue(targetId, direction);
    holdDelayTimer = setTimeout(() => {
        holdRepeatTimer = setInterval(() => {
            stepInputValue(targetId, direction);
        }, 70);
    }, 320);
}

if (generateBtn) {
    generateBtn.addEventListener("click", () => runGenerate({ silent: false }));
}

if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
        if (!outEl.value.trim()) {
            setStatus("Generate passwords first.", "error");
            return;
        }
        try {
            await navigator.clipboard.writeText(outEl.value);
            const count = Number(countEl.value) || 1;
            setStatus(count > 1 ? "Copied all passwords." : "Copied password.", "success");
            if (copyResetTimer) clearTimeout(copyResetTimer);
            copyBtn.classList.add("is-copied");
            if (copyLabelEl) copyLabelEl.textContent = "Copied";
            copyResetTimer = setTimeout(() => {
                copyBtn.classList.remove("is-copied");
                if (copyLabelEl) copyLabelEl.textContent = count > 1 ? "Copy All" : "Copy";
            }, 1500);
        } catch {
            outEl.focus();
            outEl.select();
            setStatus("Clipboard blocked, output selected.", "error");
        }
    });
}

document.querySelectorAll("[data-step-target][data-step-dir]").forEach((btn) => {
    btn.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        const targetId = btn.getAttribute("data-step-target");
        const direction = btn.getAttribute("data-step-dir");
        if (!targetId || !direction) return;
        clearStepHold();
        startStepHold(targetId, direction);
    });
    btn.addEventListener("pointerup", clearStepHold);
    btn.addEventListener("pointercancel", clearStepHold);
    btn.addEventListener("pointerleave", clearStepHold);
    btn.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        const targetId = btn.getAttribute("data-step-target");
        const direction = btn.getAttribute("data-step-dir");
        if (!targetId || !direction) return;
        stepInputValue(targetId, direction);
    });
});
document.addEventListener("pointerup", clearStepHold);

[lengthEl, countEl].forEach((input) => {
    if (!input) return;
    input.addEventListener("blur", () => {
        clampInputValue(input);
        if (input === lengthEl) saveSetting(STORAGE_KEYS.length, input.value);
        if (input === countEl) {
            saveSetting(STORAGE_KEYS.count, input.value);
            if (copyLabelEl && !copyBtn?.classList.contains("is-copied")) {
                copyLabelEl.textContent = Number(input.value) > 1 ? "Copy All" : "Copy";
            }
        }
        if (hasGenerated) runGenerate({ silent: true });
    });
});

if (lengthEl && lengthValEl) {
    const restoredLen = getStoredNumber(STORAGE_KEYS.length, 4, 128, Number(lengthEl.value) || 20);
    lengthEl.value = String(restoredLen);
    lengthValEl.textContent = lengthEl.value;
    syncRangeProgress();
    lengthEl.addEventListener("input", () => {
        lengthValEl.textContent = lengthEl.value;
        syncRangeProgress();
        saveSetting(STORAGE_KEYS.length, lengthEl.value);
        runGenerate({ silent: true });
    });
}

if (countEl) {
    const restoredCount = getStoredNumber(STORAGE_KEYS.count, 1, 50, Number(countEl.value) || 1);
    countEl.value = String(restoredCount);
    if (copyLabelEl) copyLabelEl.textContent = restoredCount > 1 ? "Copy All" : "Copy";
    countEl.addEventListener("input", () => {
        saveSetting(STORAGE_KEYS.count, countEl.value);
        if (copyLabelEl && !copyBtn?.classList.contains("is-copied")) {
            copyLabelEl.textContent = Number(countEl.value) > 1 ? "Copy All" : "Copy";
        }
        runGenerate({ silent: true });
    });
}

restoreBool(STORAGE_KEYS.lower, lowerEl);
restoreBool(STORAGE_KEYS.upper, upperEl);
restoreBool(STORAGE_KEYS.num, numEl);
restoreBool(STORAGE_KEYS.sym, symEl);
restoreBool(STORAGE_KEYS.noAmb, noAmbEl);
syncCheckChips();

[
    [lowerEl, STORAGE_KEYS.lower],
    [upperEl, STORAGE_KEYS.upper],
    [numEl, STORAGE_KEYS.num],
    [symEl, STORAGE_KEYS.sym],
    [noAmbEl, STORAGE_KEYS.noAmb]
].forEach(([el, key]) => {
    if (!el) return;
    el.addEventListener("change", () => {
        saveSetting(key, el.checked ? "1" : "0");
        syncCheckChips();
        runGenerate({ silent: false });
    });
});

// Auto-generate an initial password so the user immediately sees output & strength
runGenerate({ silent: true });
