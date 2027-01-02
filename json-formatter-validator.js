const input = document.getElementById("jsonInput");
const output = document.getElementById("jsonOutput");
const statusEl = document.getElementById("jsonStatus");
const metaEl = document.getElementById("jsonMeta");

function setStatus(message, mode = "loading") {
    statusEl.textContent = message;
    if (mode === "error") statusEl.style.color = "#ef4444";
    else if (mode === "success") statusEl.style.color = "#22c55e";
    else {
        const theme = document.documentElement.getAttribute("data-theme") || document.body.getAttribute("data-theme");
        statusEl.style.color = theme === "light" ? "#2A2A2A" : "#fbfbfb";
    }
}

function countKeys(value) {
    if (!value || typeof value !== "object") return 0;
    let count = 0;
    const walk = (obj) => {
        if (!obj || typeof obj !== "object") return;
        if (Array.isArray(obj)) {
            obj.forEach(walk);
            return;
        }
        Object.keys(obj).forEach((k) => {
            count += 1;
            walk(obj[k]);
        });
    };
    walk(value);
    return count;
}

function indexToLineCol(text, idx) {
    const safe = Math.max(0, Math.min(idx, text.length));
    const slice = text.slice(0, safe);
    const lines = slice.split("\n");
    return { line: lines.length, col: (lines[lines.length - 1] || "").length + 1 };
}

function parseJson() {
    const raw = input.value.trim();
    if (!raw) throw new Error("Please paste JSON input first.");
    return JSON.parse(raw);
}

function updateMeta(parsed, rawText) {
    const keys = countKeys(parsed);
    const size = new Blob([rawText]).size;
    metaEl.textContent = `Keys: ${keys} | Size: ${size.toLocaleString()} bytes`;
}

function safeErrorMessage(err, raw) {
    const text = String(err?.message || "Invalid JSON.");
    // Modern V8/Chrome already includes "(line X column Y)" — avoid duplicating it
    if (/\(line\s+\d+\s+column\s+\d+\)/i.test(text)) {
        return text;
    }
    const match = text.match(/position\s(\d+)/i);
    if (!match) return text;
    const pos = Number(match[1]);
    const trimmed = raw.trim();
    const lc = indexToLineCol(trimmed, pos);
    return `${text} (line ${lc.line}, col ${lc.col})`;
}

function clearOutputAndMeta() {
    output.value = "";
    metaEl.textContent = "Keys: -- | Size: --";
}

const beautifyBtn = document.getElementById("jsonBeautify");
const minifyBtn = document.getElementById("jsonMinify");
const validateBtn = document.getElementById("jsonValidate");

function clearButtonStates() {
    [beautifyBtn, minifyBtn, validateBtn].forEach((btn) => {
        if (!btn) return;
        btn.classList.remove("is-active", "is-valid", "is-invalid");
    });
}

function setActionState(activeBtn, validationState = "") {
    clearButtonStates();
    if (activeBtn && !validationState) {
        activeBtn.classList.add("is-active");
    }
    if (validateBtn && validationState === "valid") {
        validateBtn.classList.add("is-valid");
    } else if (validateBtn && validationState === "invalid") {
        validateBtn.classList.add("is-invalid");
    }
}

beautifyBtn.addEventListener("click", () => {
    const raw = input.value;
    try {
        const parsed = parseJson();
        const pretty = JSON.stringify(parsed, null, 2);
        output.value = pretty;
        updateMeta(parsed, pretty);
        setActionState(beautifyBtn);
        setStatus("JSON beautified.", "success");
    } catch (err) {
        clearOutputAndMeta();
        clearButtonStates();
        setStatus(safeErrorMessage(err, raw), "error");
    }
});

minifyBtn.addEventListener("click", () => {
    const raw = input.value;
    try {
        const parsed = parseJson();
        const minified = JSON.stringify(parsed);
        output.value = minified;
        updateMeta(parsed, minified);
        setActionState(minifyBtn);
        setStatus("JSON minified.", "success");
    } catch (err) {
        clearOutputAndMeta();
        clearButtonStates();
        setStatus(safeErrorMessage(err, raw), "error");
    }
});

validateBtn.addEventListener("click", () => {
    const raw = input.value;
    try {
        const parsed = parseJson();
        updateMeta(parsed, raw);
        setActionState(validateBtn, "valid");
        setStatus("Valid JSON.", "success");
    } catch (err) {
        clearOutputAndMeta();
        setActionState(validateBtn, raw.trim() ? "invalid" : "");
        setStatus(safeErrorMessage(err, raw), "error");
    }
});

document.getElementById("jsonCopy").addEventListener("click", async () => {
    if (!output.value) {
        setStatus("No output to copy.", "error");
        return;
    }
    try {
        await navigator.clipboard.writeText(output.value);
        setStatus("Output copied.", "success");
    } catch {
        output.focus();
        output.select();
        setStatus("Clipboard blocked, output selected for manual copy.", "error");
    }
});

document.getElementById("jsonDownload").addEventListener("click", () => {
    const text = output.value || input.value;
    if (!text.trim()) {
        setStatus("Nothing to download.", "error");
        return;
    }
    const blob = new Blob([text], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "data.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    setStatus("JSON downloaded.", "success");
});

input.addEventListener("input", () => {
    clearButtonStates();
    if (!input.value.trim()) {
        output.value = "";
        metaEl.textContent = "Keys: -- | Size: --";
        setStatus("");
    }
});
