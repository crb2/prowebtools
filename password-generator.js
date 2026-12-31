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
const meterEl = document.getElementById("pgMeter");
const generateBtn = document.getElementById("pgGenerate");
const copyBtn = document.getElementById("pgCopy");

const COPY_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`;
const CHECK_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;

function updateCopyLabel(count) {
    if (!copyBtn || copyBtn.classList.contains("is-copied")) return;
    const label = Number(count) > 1 ? "Copy all passwords" : "Copy password";
    copyBtn.setAttribute("aria-label", label);
    copyBtn.setAttribute("title", label);
}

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

function getCharsetInfo() {
    const activeSets = [];
    const seen = new Set();
    const sources = [
        [lowerEl, SETS.lower],
        [upperEl, SETS.upper],
        [numEl, SETS.num],
        [symEl, SETS.sym]
    ];
    for (const [el, rawSet] of sources) {
        if (!el || !el.checked) continue;
        const filtered = noAmbEl && noAmbEl.checked ? rawSet.replace(/[0O1lI]/g, "") : rawSet;
        const uniqueChars = [...new Set(filtered)].join("");
        if (!uniqueChars.length) continue;
        activeSets.push(uniqueChars);
        for (const ch of uniqueChars) seen.add(ch);
    }
    return {
        chars: [...seen].join(""),
        activeSets
    };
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

function getSecureCrypto() {
    const c = globalThis.crypto;
    if (!c || typeof c.getRandomValues !== "function") {
        throw new Error("Secure random generator is unavailable in this browser.");
    }
    return c;
}

function randInt(max) {
    if (!Number.isInteger(max) || max < 1 || max > 0x100000000) {
        throw new RangeError("max must be an integer between 1 and 4294967296.");
    }
    if (max === 1) return 0;
    const c = getSecureCrypto();
    const arr = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / max) * max;
    let r;
    do {
        c.getRandomValues(arr);
        r = arr[0];
    } while (r >= limit);
    return r % max;
}

function hasAllSets(candidate, activeSets) {
    for (let i = 0; i < activeSets.length; i += 1) {
        const set = activeSets[i];
        let found = false;
        for (let j = 0; j < candidate.length; j += 1) {
            if (set.includes(candidate[j])) {
                found = true;
                break;
            }
        }
        if (!found) return false;
    }
    return true;
}

function shuffleArray(items) {
    for (let i = items.length - 1; i > 0; i -= 1) {
        const j = randInt(i + 1);
        const tmp = items[i];
        items[i] = items[j];
        items[j] = tmp;
    }
    return items;
}

function generateOne(len, chars, activeSets = []) {
    const requireAll = activeSets.length > 1 && len >= activeSets.length;
    if (!requireAll) {
        let out = "";
        for (let i = 0; i < len; i += 1) {
            out += chars[randInt(chars.length)];
        }
        return out;
    }

    // Uniform rejection sampling over the exact space of passwords containing every enabled set.
    const maxAttempts = 512;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        const out = new Array(len);
        for (let i = 0; i < len; i += 1) {
            out[i] = chars[randInt(chars.length)];
        }
        if (hasAllSets(out, activeSets)) {
            return out.join("");
        }
    }

    // Unreachable in practice (< 1e-14), guarantees termination with CSPRNG Fisher-Yates shuffle.
    const fallback = new Array(len);
    for (let i = 0; i < activeSets.length; i += 1) {
        const set = activeSets[i];
        fallback[i] = set[randInt(set.length)];
    }
    for (let i = activeSets.length; i < len; i += 1) {
        fallback[i] = chars[randInt(chars.length)];
    }
    return shuffleArray(fallback).join("");
}

function log2BigInt(value) {
    if (value <= 0n) return 0;
    const hex = value.toString(16);
    const topHexBits = (hex.length - 1) * 4;
    const leadDigit = parseInt(hex[0], 16);
    const leadBits = 32 - Math.clz32(leadDigit);
    const bitLen = topHexBits + leadBits;
    if (bitLen <= 53) {
        return Math.log2(Number(value));
    }
    const shift = BigInt(bitLen - 53);
    const mantissa = Number(value >> shift);
    return Math.log2(mantissa) + (bitLen - 53);
}

function calculateEntropyBits(len, charsLen, activeSets = []) {
    if (charsLen <= 1 || len <= 0) return 0;
    const k = activeSets.length;
    if (k <= 1 || len < k) {
        return len * Math.log2(charsLen);
    }
    // Exact inclusion-exclusion count of strings containing at least one char from each set.
    const lenBig = BigInt(len);
    const totalSubsets = 1 << k;
    let validCount = 0n;
    for (let mask = 0; mask < totalSubsets; mask += 1) {
        let excluded = 0;
        let bits = 0;
        for (let i = 0; i < k; i += 1) {
            if (mask & (1 << i)) {
                excluded += activeSets[i].length;
                bits += 1;
            }
        }
        const remaining = BigInt(charsLen - excluded);
        const term = remaining ** lenBig;
        validCount += (bits % 2 === 0) ? term : -term;
    }
    return validCount > 0n ? log2BigInt(validCount) : len * Math.log2(charsLen);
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
    const { chars, activeSets } = getCharsetInfo();
    const rawLen = Number(lengthEl.value);
    const rawCount = Number(countEl.value);
    const len = Math.max(4, Math.min(128, Number.isFinite(rawLen) ? Math.round(rawLen) : 20));
    const count = Math.max(1, Math.min(50, Number.isFinite(rawCount) ? Math.round(rawCount) : 1));

    if (!chars.length) {
        outEl.value = "";
        meterEl.style.width = "0%";
        if (metaEl) {
            metaEl.textContent = "Strength: --";
            metaEl.style.color = "";
        }
        if (!silent) setStatus("Select at least one character set.", "error");
        return false;
    }

    let lines;
    try {
        getSecureCrypto();
        lines = [];
        for (let i = 0; i < count; i += 1) {
            lines.push(generateOne(len, chars, activeSets));
        }
    } catch (err) {
        outEl.value = "";
        meterEl.style.width = "0%";
        if (metaEl) {
            metaEl.textContent = "Strength: --";
            metaEl.style.color = "";
        }
        setStatus(err instanceof Error ? err.message : "Secure random generation failed.", "error");
        return false;
    }

    outEl.value = lines.join("\n");
    const entropy = calculateEntropyBits(len, chars.length, activeSets);
    const s = strengthFromEntropy(entropy);
    meterEl.style.width = `${s.pct}%`;
    meterEl.style.background = s.color;
    if (metaEl) {
        metaEl.textContent = `Strength: ${s.label}`;
        metaEl.style.color = s.color;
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
            copyBtn.innerHTML = CHECK_ICON_SVG;
            copyBtn.setAttribute("aria-label", "Copied");
            copyBtn.setAttribute("title", "Copied");
            copyResetTimer = setTimeout(() => {
                copyBtn.classList.remove("is-copied");
                copyBtn.innerHTML = COPY_ICON_SVG;
                updateCopyLabel(countEl ? countEl.value : count);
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
            updateCopyLabel(input.value);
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
    updateCopyLabel(restoredCount);
    countEl.addEventListener("input", () => {
        saveSetting(STORAGE_KEYS.count, countEl.value);
        updateCopyLabel(countEl.value);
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
