const lengthEl = document.getElementById("pgLength");
const lengthValEl = document.getElementById("pgLengthVal");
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

const STORAGE_KEYS = {
    length: "pg_length",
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
let rollResetTimer = null;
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

const ODDS_SCALES = [
    "", "thousand", "million", "billion", "trillion", "quadrillion",
    "quintillion", "sextillion", "septillion", "octillion", "nonillion",
    "decillion", "undecillion", "duodecillion", "tredecillion",
    "quattuordecillion", "quindecillion", "sexdecillion", "septendecillion",
    "octodecillion", "novemdecillion", "vigintillion"
];

function formatGuessOddsHtml(entropyBits) {
    if (!Number.isFinite(entropyBits) || entropyBits <= 0) return "1 in 1";
    const log10Count = entropyBits * Math.log10(2);
    if (log10Count < 3) {
        const exact = Math.max(1, Math.round(10 ** log10Count));
        return `1 in ${exact.toLocaleString("en-US")}`;
    }
    let group = Math.floor(log10Count / 3);
    if (group >= ODDS_SCALES.length) {
        return `1 in 10<sup>${Math.round(log10Count)}</sup>`;
    }
    let val = 10 ** (log10Count - group * 3);
    let rounded = val < 10 ? Math.round(val * 10) / 10 : Math.round(val);
    if (rounded >= 1000) {
        group += 1;
        if (group >= ODDS_SCALES.length) {
            return `1 in 10<sup>${Math.round(log10Count)}</sup>`;
        }
        val = 10 ** (log10Count - group * 3);
        rounded = val < 10 ? Math.round(val * 10) / 10 : Math.round(val);
    }
    const numText = rounded < 10 && rounded % 1 !== 0 ? rounded.toFixed(1) : String(Math.round(rounded));
    return `1 in ${numText} ${ODDS_SCALES[group]}`;
}

function setOddsDisplay(oddsHtml, color = "") {
    if (!metaEl) return;
    metaEl.innerHTML = `<span class="pg-odds-long">Chance to guess: </span><span class="pg-odds-short">Odds: </span>${oddsHtml}`;
    metaEl.style.color = color;
}

function strengthFromEntropy(bits) {
    if (bits < 45) return { pct: 25, color: "#ef4444" };
    if (bits < 65) return { pct: 50, color: "#f59e0b" };
    if (bits < 85) return { pct: 75, color: "#22c55e" };
    return { pct: 100, color: "#16a34a" };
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
    const len = Math.max(4, Math.min(128, Number.isFinite(rawLen) ? Math.round(rawLen) : 20));

    if (!chars.length) {
        outEl.value = "";
        meterEl.style.width = "0%";
        setOddsDisplay("--", "");
        if (!silent) setStatus("Select at least one character set.", "error");
        return false;
    }

    let password;
    try {
        getSecureCrypto();
        password = generateOne(len, chars, activeSets);
    } catch (err) {
        outEl.value = "";
        meterEl.style.width = "0%";
        setOddsDisplay("--", "");
        setStatus(err instanceof Error ? err.message : "Secure random generation failed.", "error");
        return false;
    }

    outEl.value = password;
    const entropy = calculateEntropyBits(len, chars.length, activeSets);
    const s = strengthFromEntropy(entropy);
    meterEl.style.width = `${s.pct}%`;
    meterEl.style.background = s.color;
    setOddsDisplay(formatGuessOddsHtml(entropy), s.color);
    hasGenerated = true;
    if (!silent) setStatus("Password generated.", "success");
    return true;
}

if (generateBtn) {
    generateBtn.addEventListener("click", () => {
        if (rollResetTimer) clearTimeout(rollResetTimer);
        generateBtn.classList.remove("is-rolling");
        void generateBtn.offsetWidth;
        generateBtn.classList.add("is-rolling");
        rollResetTimer = setTimeout(() => {
            generateBtn.classList.remove("is-rolling");
        }, 500);
        runGenerate({ silent: false });
    });
}

if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
        if (!outEl.value.trim()) {
            setStatus("Generate a password first.", "error");
            return;
        }
        try {
            await navigator.clipboard.writeText(outEl.value);
            setStatus("Copied password.", "success");
            if (copyResetTimer) clearTimeout(copyResetTimer);
            copyBtn.classList.add("is-copied");
            copyBtn.innerHTML = CHECK_ICON_SVG;
            copyBtn.setAttribute("aria-label", "Copied");
            copyBtn.setAttribute("title", "Copied");
            copyResetTimer = setTimeout(() => {
                copyBtn.classList.remove("is-copied");
                copyBtn.innerHTML = COPY_ICON_SVG;
                copyBtn.setAttribute("aria-label", "Copy password");
                copyBtn.setAttribute("title", "Copy password");
            }, 1500);
        } catch {
            outEl.focus();
            outEl.select();
            setStatus("Clipboard blocked, output selected.", "error");
        }
    });
}

if (lengthEl) {
    lengthEl.addEventListener("blur", () => {
        clampInputValue(lengthEl);
        saveSetting(STORAGE_KEYS.length, lengthEl.value);
        if (hasGenerated) runGenerate({ silent: true });
    });
}

function syncLengthValDisplay(val) {
    if (!lengthValEl || lengthValEl.classList.contains("is-editing")) return;
    lengthValEl.textContent = String(val);
    lengthValEl.setAttribute("aria-valuenow", String(val));
}

if (lengthEl && lengthValEl) {
    const restoredLen = getStoredNumber(STORAGE_KEYS.length, 4, 128, Number(lengthEl.value) || 20);
    lengthEl.value = String(restoredLen);
    syncLengthValDisplay(lengthEl.value);
    syncRangeProgress();

    lengthEl.addEventListener("input", () => {
        syncLengthValDisplay(lengthEl.value);
        syncRangeProgress();
        saveSetting(STORAGE_KEYS.length, lengthEl.value);
        runGenerate({ silent: true });
    });

    const openLengthEditor = () => {
        if (lengthValEl.classList.contains("is-editing")) return;
        const min = Number(lengthEl.min || 4);
        const max = Number(lengthEl.max || 128);
        const prev = Number(lengthEl.value) || 20;
        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "numeric";
        input.maxLength = 3;
        input.value = String(prev);
        input.className = "pg-range-input";
        input.setAttribute("aria-label", `Character count (${min} to ${max})`);

        lengthValEl.classList.add("is-editing");
        lengthValEl.textContent = "";
        lengthValEl.appendChild(input);
        input.focus();
        input.select();

        let done = false;
        const finish = (apply) => {
            if (done) return;
            done = true;
            const parsed = Number(input.value.trim());
            const next = apply && Number.isFinite(parsed) && input.value.trim() !== ""
                ? Math.max(min, Math.min(max, Math.round(parsed)))
                : prev;
            lengthValEl.classList.remove("is-editing");
            lengthEl.value = String(next);
            syncLengthValDisplay(next);
            syncRangeProgress();
            if (next !== prev || apply) {
                saveSetting(STORAGE_KEYS.length, next);
                runGenerate({ silent: true });
            }
        };

        input.addEventListener("input", () => {
            const digits = input.value.replace(/[^0-9]/g, "");
            if (input.value !== digits) input.value = digits;
        });
        input.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                finish(true);
            } else if (event.key === "Escape") {
                event.preventDefault();
                finish(false);
            }
        });
        input.addEventListener("blur", () => finish(true));
    };

    lengthValEl.addEventListener("dblclick", openLengthEditor);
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
