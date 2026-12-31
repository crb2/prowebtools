const speedCard = document.querySelector(".speed-card");
const speedNeedle = document.getElementById("speedNeedle");
const speedPhase = document.getElementById("speedPhase");
const speedLive = document.getElementById("speedLive");
const dlPanel = document.getElementById("dlPanel");
const ulPanel = document.getElementById("ulPanel");
const dlLive = document.getElementById("dlLive");
const ulLive = document.getElementById("ulLive");
const dlNeedle = document.getElementById("dlNeedle");
const ulNeedle = document.getElementById("ulNeedle");
const dlChartLine = document.getElementById("dlChartLine");
const dlChartArea = document.getElementById("dlChartArea");
const dlChartDot = document.getElementById("dlChartDot");
const dlChartScale = document.getElementById("dlChartScale");
const ulChartLine = document.getElementById("ulChartLine");
const ulChartArea = document.getElementById("ulChartArea");
const ulChartDot = document.getElementById("ulChartDot");
const ulChartScale = document.getElementById("ulChartScale");
const dlBadgeText = document.getElementById("dlBadgeText");
const ulBadgeText = document.getElementById("ulBadgeText");

const dlSeries = [];
const ulSeries = [];
const dlTimes = [];
const ulTimes = [];
const dlFullSeries = [];
const ulFullSeries = [];
const dlFullTimes = [];
const ulFullTimes = [];
const MAX_CHART_POINTS = 64;
const MAX_FINAL_POINTS = 120;
let parallelPhaseStartAt = 0;
let dlStartAt = 0;
let ulStartAt = 0;

const meterState = {
    dl: { target: 0, display: 0, hasTarget: false, chartMax: 25, lastMax: 25, running: false, lastSampleAt: 0 },
    ul: { target: 0, display: 0, hasTarget: false, chartMax: 25, lastMax: 25, running: false, lastSampleAt: 0 }
};
let smoothRafId = 0;
let smoothLastTs = 0;

function niceCeil(val) {
    if (val <= 10) return 10;
    if (val <= 25) return 25;
    if (val <= 50) return 50;
    if (val <= 100) return 100;
    if (val <= 250) return 250;
    if (val <= 500) return 500;
    if (val <= 1000) return 1000;
    return Math.ceil(val / 250) * 250;
}

function renderSparkline(series, lineEl, areaEl, dotEl, scaleEl, smoothMaxOverride = 0) {
    if (!lineEl || !areaEl) return;
    const W = 300;
    const H = 76;
    const padTop = 18;
    const padBot = 6;
    const usableH = H - padTop - padBot;

    if (!series.length) {
        lineEl.setAttribute("d", "");
        areaEl.setAttribute("d", "");
        if (dotEl) { dotEl.setAttribute("cx", "0"); dotEl.setAttribute("cy", String(H - padBot)); }
        if (scaleEl) scaleEl.textContent = "0 Mbps";
        return;
    }

    const peak = Math.max(...series, 1);
    const labelMax = niceCeil(peak * 1.2);
    const maxVal = smoothMaxOverride > 0 ? Math.max(smoothMaxOverride, peak * 1.05) : labelMax;
    if (scaleEl) scaleEl.textContent = `${labelMax} Mbps`;

    const pts = series.map((v, idx) => {
        const x = series.length === 1 ? W : (idx / (series.length - 1)) * W;
        const y = padTop + usableH * (1 - Math.max(0, Math.min(1, v / maxVal)));
        return [x, y];
    });

    // Smooth quadratic curve through midpoints
    let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
    if (pts.length === 2) {
        d += ` L ${pts[1][0].toFixed(2)} ${pts[1][1].toFixed(2)}`;
    } else {
        for (let i = 1; i < pts.length - 1; i += 1) {
            const xc = (pts[i][0] + pts[i + 1][0]) / 2;
            const yc = (pts[i][1] + pts[i + 1][1]) / 2;
            d += ` Q ${pts[i][0].toFixed(2)} ${pts[i][1].toFixed(2)} ${xc.toFixed(2)} ${yc.toFixed(2)}`;
        }
        const last = pts[pts.length - 1];
        d += ` L ${last[0].toFixed(2)} ${last[1].toFixed(2)}`;
    }

    const lastPt = pts[pts.length - 1];
    const areaD = `${d} L ${lastPt[0].toFixed(2)} ${H} L ${pts[0][0].toFixed(2)} ${H} Z`;
    lineEl.setAttribute("d", d);
    areaEl.setAttribute("d", areaD);
    if (dotEl) {
        dotEl.setAttribute("cx", lastPt[0].toFixed(2));
        dotEl.setAttribute("cy", lastPt[1].toFixed(2));
    }
}

function pushChartPoint(kind, mbps, elapsedSec = null) {
    const safe = Number.isFinite(mbps) ? Math.max(0, mbps) : 0;
    const arr = kind === "dl" ? dlSeries : ulSeries;
    const times = kind === "dl" ? dlTimes : ulTimes;
    const fullArr = kind === "dl" ? dlFullSeries : ulFullSeries;
    const fullTimes = kind === "dl" ? dlFullTimes : ulFullTimes;
    const startRef = kind === "dl" ? (dlStartAt || parallelPhaseStartAt) : (ulStartAt || parallelPhaseStartAt);
    const tVal = Number.isFinite(elapsedSec)
        ? elapsedSec
        : (startRef ? Math.max(0, (performance.now() - startRef) / 1000) : fullArr.length * 0.11);
    arr.push(safe);
    times.push(tVal);
    fullArr.push(safe);
    fullTimes.push(tVal);
    if (arr.length > MAX_CHART_POINTS) {
        arr.shift();
        times.shift();
    }
    const m = meterState[kind];
    const peak = Math.max(...arr, 1);
    const labelMax = niceCeil(peak * 1.2);
    m.lastMax = m.chartMax > 0 ? Math.max(m.chartMax, peak * 1.05) : labelMax;
    if (kind === "dl") renderSparkline(arr, dlChartLine, dlChartArea, dlChartDot, dlChartScale, m.chartMax);
    else renderSparkline(arr, ulChartLine, ulChartArea, ulChartDot, ulChartScale, m.chartMax);
}

function renderFullCompletedGraph(kind) {
    const fullArr = kind === "dl" ? dlFullSeries : ulFullSeries;
    const fullTimes = kind === "dl" ? dlFullTimes : ulFullTimes;
    const arr = kind === "dl" ? dlSeries : ulSeries;
    const times = kind === "dl" ? dlTimes : ulTimes;
    if (!fullArr.length) return;

    arr.length = 0;
    times.length = 0;
    if (fullArr.length <= MAX_FINAL_POINTS) {
        for (let i = 0; i < fullArr.length; i += 1) {
            arr.push(fullArr[i]);
            times.push(fullTimes[i]);
        }
    } else {
        const lastIdx = fullArr.length - 1;
        for (let i = 0; i < MAX_FINAL_POINTS; i += 1) {
            const srcIdx = Math.round((i / (MAX_FINAL_POINTS - 1)) * lastIdx);
            arr.push(fullArr[srcIdx]);
            times.push(fullTimes[srcIdx]);
        }
    }

    const peak = Math.max(...arr, 1);
    const finalMax = niceCeil(peak * 1.2);
    const m = meterState[kind];
    m.chartMax = finalMax;
    m.lastMax = finalMax;
    if (kind === "dl") renderSparkline(arr, dlChartLine, dlChartArea, dlChartDot, dlChartScale, 0);
    else renderSparkline(arr, ulChartLine, ulChartArea, ulChartDot, ulChartScale, 0);
}

function initChartHover(kind) {
    const chartEl = document.getElementById(kind === "dl" ? "dlChart" : "ulChart");
    const crossEl = document.getElementById(kind === "dl" ? "dlChartCross" : "ulChartCross");
    const dotEl = document.getElementById(kind === "dl" ? "dlChartHoverDot" : "ulChartHoverDot");
    const tipEl = document.getElementById(kind === "dl" ? "dlChartTooltip" : "ulChartTooltip");
    if (!chartEl || !crossEl || !dotEl || !tipEl) return;

    const showAtClientX = (clientX) => {
        const arr = kind === "dl" ? dlSeries : ulSeries;
        const times = kind === "dl" ? dlTimes : ulTimes;
        if (!arr.length) {
            chartEl.classList.remove("is-hovering");
            return;
        }
        const rect = chartEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const relX = Math.max(0, Math.min(rect.width, clientX - rect.left));
        const frac = relX / rect.width;
        const idx = arr.length === 1 ? 0 : Math.round(frac * (arr.length - 1));
        const val = arr[idx];
        const t = times[idx];
        const xPct = arr.length === 1 ? 100 : (idx / (arr.length - 1)) * 100;
        const maxVal = meterState[kind].lastMax || niceCeil(Math.max(...arr, 1) * 1.2);
        const padTop = 18;
        const padBot = 6;
        const H = 76;
        const usableH = H - padTop - padBot;
        const yPct = ((padTop + usableH * (1 - Math.max(0, Math.min(1, val / maxVal)))) / H) * 100;

        crossEl.style.left = `${xPct.toFixed(2)}%`;
        dotEl.style.left = `${xPct.toFixed(2)}%`;
        dotEl.style.top = `${yPct.toFixed(2)}%`;

        const clampedTipPct = Math.max(16, Math.min(84, xPct));
        tipEl.style.left = `${clampedTipPct.toFixed(2)}%`;
        const timeStr = Number.isFinite(t) ? `<span>${t.toFixed(1)}s</span>` : "";
        tipEl.innerHTML = `${val.toFixed(2)} Mbps${timeStr}`;
        chartEl.classList.add("is-hovering");
    };

    chartEl.addEventListener("pointermove", (e) => showAtClientX(e.clientX));
    chartEl.addEventListener("pointerdown", (e) => showAtClientX(e.clientX));
    chartEl.addEventListener("pointerleave", () => chartEl.classList.remove("is-hovering"));
    chartEl.addEventListener("pointercancel", () => chartEl.classList.remove("is-hovering"));
}

function applyMeterDom(kind, value) {
    const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
    const pct = speedToPct(safe);
    if (kind === "dl") {
        if (dlLive) dlLive.textContent = safe.toFixed(2);
        if (dlNeedle) dlNeedle.style.width = `${pct.toFixed(2)}%`;
        if (downloadResult) downloadResult.value = safe > 0 ? `${safe.toFixed(2)} Mbps` : "-- Mbps";
    } else {
        if (ulLive) ulLive.textContent = safe.toFixed(2);
        if (ulNeedle) ulNeedle.style.width = `${pct.toFixed(2)}%`;
        if (uploadResult) uploadResult.value = safe > 0 ? `${safe.toFixed(2)} Mbps` : "-- Mbps";
    }
}

function stepSmoothLoop(ts) {
    const dt = smoothLastTs ? Math.min(0.05, (ts - smoothLastTs) / 1000) : 0.016;
    smoothLastTs = ts;
    let keepGoing = false;

    for (const kind of ["dl", "ul"]) {
        const m = meterState[kind];
        const diff = m.target - m.display;
        const alpha = 1 - Math.exp(-dt * 6.5);
        if (Math.abs(diff) > 0.02) {
            m.display += diff * alpha;
            applyMeterDom(kind, m.display);
            keepGoing = true;
        } else if (m.display !== m.target) {
            m.display = m.target;
            applyMeterDom(kind, m.display);
        }

        const arr = kind === "dl" ? dlSeries : ulSeries;
        const targetMax = arr.length ? niceCeil(Math.max(...arr, m.display, 1) * 1.2) : 25;
        m.chartMax += (targetMax - m.chartMax) * (1 - Math.exp(-dt * 5));

        if (m.running) {
            keepGoing = true;
            if (m.hasTarget && ts - m.lastSampleAt >= 110) {
                m.lastSampleAt = ts;
                pushChartPoint(kind, m.display);
            }
        }
    }

    if (keepGoing) {
        smoothRafId = requestAnimationFrame(stepSmoothLoop);
    } else {
        smoothRafId = 0;
        smoothLastTs = 0;
    }
}

function ensureSmoothLoop() {
    if (!smoothRafId) {
        smoothLastTs = 0;
        smoothRafId = requestAnimationFrame(stepSmoothLoop);
    }
}

function feedLiveSample(kind, rawMbps) {
    const safe = Number.isFinite(rawMbps) ? Math.max(0, rawMbps) : 0;
    const m = meterState[kind];
    if (!m.hasTarget) {
        m.hasTarget = true;
        m.target = safe;
    } else {
        // Clamp extreme single-packet spikes so curve stays natural & smooth
        const clamped = Math.min(safe, Math.max(m.target * 1.65, m.target + 15));
        m.target = m.target * 0.72 + clamped * 0.28;
    }
    ensureSmoothLoop();
}

function resetSingleChart(kind) {
    const arr = kind === "dl" ? dlSeries : ulSeries;
    const times = kind === "dl" ? dlTimes : ulTimes;
    const fullArr = kind === "dl" ? dlFullSeries : ulFullSeries;
    const fullTimes = kind === "dl" ? dlFullTimes : ulFullTimes;
    arr.length = 0;
    times.length = 0;
    fullArr.length = 0;
    fullTimes.length = 0;
    const m = meterState[kind];
    m.target = 0;
    m.display = 0;
    m.hasTarget = false;
    m.chartMax = 25;
    m.lastMax = 25;
    m.running = false;
    m.lastSampleAt = 0;
    const chartEl = document.getElementById(kind === "dl" ? "dlChart" : "ulChart");
    if (chartEl) chartEl.classList.remove("is-hovering");
    if (kind === "dl") renderSparkline(dlSeries, dlChartLine, dlChartArea, dlChartDot, dlChartScale);
    else renderSparkline(ulSeries, ulChartLine, ulChartArea, ulChartDot, ulChartScale);
}

function resetCharts() {
    resetSingleChart("dl");
    resetSingleChart("ul");
}
const pingResult = document.getElementById("pingResult");
const jitterResult = document.getElementById("jitterResult");
const downloadResult = document.getElementById("downloadResult");
const uploadResult = document.getElementById("uploadResult");
const speedStatus = document.getElementById("speedStatus");
const speedDataUsed = document.getElementById("speedDataUsed");
const speedContext = document.getElementById("speedContext");
const startSpeedBtn = document.getElementById("startSpeedBtn");
const dlStartBtn = document.getElementById("dlStartBtn");
const ulStartBtn = document.getElementById("ulStartBtn");
const copySpeedBtn = document.getElementById("copySpeedBtn");

let activeTestController = null;
let activeDlController = null;
let activeUlController = null;

function syncTestButtons() {
    const fullRunning = Boolean(activeTestController);
    const dlRunning = Boolean(activeDlController);
    const ulRunning = Boolean(activeUlController);
    if (dlStartBtn) dlStartBtn.disabled = fullRunning || dlRunning;
    if (ulStartBtn) ulStartBtn.disabled = fullRunning || ulRunning;
    if (startSpeedBtn) startSpeedBtn.disabled = fullRunning || dlRunning || ulRunning;
    animateOrb(fullRunning || dlRunning || ulRunning);
}

function setTestButtonsDisabled(disabled) {
    if (disabled) {
        if (startSpeedBtn) startSpeedBtn.disabled = true;
        if (dlStartBtn) dlStartBtn.disabled = true;
        if (ulStartBtn) ulStartBtn.disabled = true;
    } else {
        syncTestButtons();
    }
}
const speedModeButtons = Array.from(document.querySelectorAll(".mode-btn"));
const speedModeEta = document.getElementById("speedModeEta");
const speedModeDetail = document.getElementById("speedModeDetail");
const speedModeUsage = document.getElementById("speedModeUsage");
let detectedConnectionType = "Detecting...";
let detectedProvider = "Detecting...";
let selectedMode = "medium";

const DOWN_URL = "https://speed.cloudflare.com/__down";
const UP_URL = "https://speed.cloudflare.com/__up";

const SPEED_PROFILES = {
    fast: {
        label: "Fast",
        etaText: "~15-25 seconds",
        detail: "Good for quick checks. Faster, but less stable than Medium and Slow.",
        pingSamples: 4,
        downloadPasses: [
            { size: 4_000_000, repeat: 1 },
            { size: 10_000_000, repeat: 1 },
            { size: 16_000_000, repeat: 1 }
        ],
        uploadSizes: [3_000_000, 6_000_000, 10_000_000],
        strategy: "stable_average"
    },
    medium: {
        label: "Medium",
        etaText: "~25-45 seconds",
        detail: "Balanced mode for daily use. Good mix of speed and accuracy.",
        pingSamples: 8,
        downloadPasses: [
            { size: 4_000_000, repeat: 1 },
            { size: 10_000_000, repeat: 2 },
            { size: 20_000_000, repeat: 2 },
            { size: 30_000_000, repeat: 1 }
        ],
        uploadSizes: [4_000_000, 8_000_000, 14_000_000, 18_000_000],
        strategy: "stable_average"
    },
    slow: {
        label: "Slow / High Accuracy",
        etaText: "~45-80 seconds",
        detail: "Most accurate mode. Uses more samples for stable final numbers.",
        pingSamples: 12,
        downloadPasses: [
            { size: 6_000_000, repeat: 2 },
            { size: 16_000_000, repeat: 2 },
            { size: 30_000_000, repeat: 2 },
            { size: 40_000_000, repeat: 2 }
        ],
        uploadSizes: [6_000_000, 12_000_000, 20_000_000, 24_000_000, 28_000_000],
        strategy: "stable_average"
    }
};

const TEST_MAX_MS = 35_000;
const PING_MAX_MS = 4_000;
const PARALLEL_MAX_MS = 22_000;

const TEST_PROFILE = {
    pingSamples: 6,
    downloadSizes: [2_000_000, 5_000_000, 10_000_000, 16_000_000, 24_000_000],
    uploadSizes: [1_500_000, 4_000_000, 8_000_000, 12_000_000]
};

function speedToPct(mbps) {
    const safe = Number.isFinite(mbps) ? Math.max(0, mbps) : 0;
    return Math.max(0, Math.min(100, (Math.log10(safe + 1) / Math.log10(501)) * 100));
}

function updateSplitMeter(kind, mbps, recordPoint = false) {
    const safe = Number.isFinite(mbps) ? Math.max(0, mbps) : 0;
    if (recordPoint) {
        feedLiveSample(kind, safe);
        return;
    }
    const m = meterState[kind];
    m.target = safe;
    if (!m.running) {
        m.display = safe;
        applyMeterDom(kind, safe);
    } else {
        ensureSmoothLoop();
    }
}

function setPanelState(panel, state) {
    if (!panel) return;
    const kind = panel === dlPanel ? "dl" : "ul";
    panel.classList.toggle("is-active", state === "active");
    panel.classList.toggle("is-done", state === "done");
    meterState[kind].running = state === "active";
    if (state === "active") {
        meterState[kind].lastSampleAt = 0;
        ensureSmoothLoop();
    }
    const labelEl = kind === "dl" ? dlBadgeText : ulBadgeText;
    if (labelEl) {
        if (state === "done") labelEl.textContent = "Completed";
        else labelEl.textContent = kind === "dl" ? "Download" : "Upload";
    }
}

function getSelectedProfile() {
    return TEST_PROFILE;
}

function setAutoNetworkInfo(typeValue, providerValue) {
    detectedConnectionType = typeValue || "";
    detectedProvider = providerValue || "";
    if (!speedContext) return;
    const parts = [];
    if (detectedConnectionType && detectedConnectionType !== "Unknown") {
        parts.push(`Connection: ${detectedConnectionType}`);
    }
    if (detectedProvider && detectedProvider !== "Unknown") {
        parts.push(`Provider: ${detectedProvider}`);
    }
    speedContext.textContent = parts.join(" | ");
    speedContext.hidden = parts.length === 0;
}

function guessConnectionTypeFromBrowser() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
    const rawType = typeof conn?.type === "string" ? conn.type.toLowerCase() : "";
    const effective = typeof conn?.effectiveType === "string" ? conn.effectiveType.toLowerCase() : "";
    const ua = (navigator.userAgent || "").toLowerCase();
    const isMobileUA = /android|iphone|ipad|ipod|mobile/.test(ua);

    if (rawType === "wifi") return "Wi-Fi";
    if (rawType === "ethernet") return "LAN / Ethernet";
    if (rawType === "none") return "Offline";

    if (rawType === "cellular") {
        const genMap = {
            "slow-2g": "1G/2G",
            "2g": "2G",
            "3g": "3G",
            "4g": "4G/5G"
        };
        const networkGen = genMap[effective] || "Cellular";
        return `Cellular (${networkGen})`;
    }

    if (isMobileUA && effective) {
        const guessByEffective = {
            "slow-2g": "Cellular (1G/2G)",
            "2g": "Cellular (2G)",
            "3g": "Cellular (3G)",
            "4g": "Cellular (4G/5G)"
        };
        if (guessByEffective[effective]) return guessByEffective[effective];
    }

    return "Unknown";
}

function sanitizeProviderName(value) {
    const text = (value || "").trim();
    return text || "Unknown";
}

async function fetchJsonWithTimeout(url, timeoutMs = 6000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const response = await fetch(url, { cache: "no-store", signal: controller.signal });
        if (!response.ok) {
            throw new Error(`Status ${response.status}`);
        }
        return await response.json();
    } finally {
        clearTimeout(timer);
    }
}

function createAbortError() {
    try {
        return new DOMException("The operation was aborted.", "AbortError");
    } catch {
        const err = new Error("The operation was aborted.");
        err.name = "AbortError";
        return err;
    }
}

function throwIfAborted(signal) {
    if (signal && signal.aborted) {
        throw createAbortError();
    }
}

async function detectProviderByIP() {
    try {
        const data = await fetchJsonWithTimeout("https://ipapi.co/json/");
        const provider = sanitizeProviderName(data.org || data.asn_org);
        if (provider !== "Unknown") return provider;
    } catch {
        // fallback below
    }

    try {
        const data = await fetchJsonWithTimeout("https://ipwho.is/");
        const provider = sanitizeProviderName(data?.connection?.isp || data?.connection?.org);
        if (provider !== "Unknown") return provider;
    } catch {
        // ignore final failure
    }

    try {
        const data = await fetchJsonWithTimeout("https://ipinfo.io/json");
        const provider = sanitizeProviderName(data.org);
        if (provider !== "Unknown") return provider;
    } catch {
        // ignore final failure
    }

    return "Unknown";
}

async function detectNetworkContext() {
    const typeGuess = guessConnectionTypeFromBrowser();
    setAutoNetworkInfo(typeGuess, "Detecting...");
    const provider = await detectProviderByIP();
    setAutoNetworkInfo(typeGuess, provider);
}

function updateModeEta() {
    const profile = getSelectedProfile();
    if (speedModeEta) {
        speedModeEta.textContent = `Estimated test time: ${profile.etaText} (${profile.label} mode).`;
    }
    if (speedModeDetail) {
        speedModeDetail.textContent = profile.detail;
    }
    if (speedModeUsage) {
        const usage = estimateProfileUsage(profile);
        speedModeUsage.textContent = `Approx data usage: ${formatBytes(usage.total)} (Down ${formatBytes(usage.download)} + Up ${formatBytes(usage.upload)})`;
    }
}

let speedStatusTimer = null;

function setSpeedStatus(message, mode = "loading") {
    if (speedStatusTimer) {
        clearTimeout(speedStatusTimer);
        speedStatusTimer = null;
    }
    speedStatus.textContent = message;
    if (mode === "success") {
        speedStatus.style.color = "#22c55e";
        speedStatusTimer = setTimeout(() => {
            speedStatus.textContent = "";
            speedStatusTimer = null;
        }, 3200);
        return;
    }
    if (mode === "error") {
        speedStatus.style.color = "#ef4444";
        return;
    }
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    speedStatus.style.color = isLight ? "#1F1F1F" : "#E5E5E5";
}

function formatBytes(bytes) {
    const value = Number.isFinite(bytes) ? Math.max(0, bytes) : 0;
    if (value < 1024) return `${value.toFixed(0)} B`;
    if (value < 1024 * 1024) return `${(value / 1024).toFixed(2)} KB`;
    if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(2)} MB`;
    return `${(value / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function estimateProfileUsage(profile) {
    const pingBytes = Math.max(0, (profile?.pingSamples || 0) * 15_000);
    const downloadBytes = (profile?.downloadPasses || []).reduce((sum, pass) => {
        const size = Number(pass?.size) || 0;
        const repeat = Number(pass?.repeat) || 0;
        return sum + (size * repeat);
    }, 0) + pingBytes;
    const uploadBytes = (profile?.uploadSizes || []).reduce((sum, size) => sum + (Number(size) || 0), 0);
    return {
        download: downloadBytes,
        upload: uploadBytes,
        total: downloadBytes + uploadBytes
    };
}

function updateDataUsedLine(downloadBytes, uploadBytes) {
    if (!speedDataUsed) return;
    const down = Number.isFinite(downloadBytes) ? Math.max(0, downloadBytes) : 0;
    const up = Number.isFinite(uploadBytes) ? Math.max(0, uploadBytes) : 0;
    const total = down + up;
    speedDataUsed.textContent = `Data used this test: Download ${formatBytes(down)} + Upload ${formatBytes(up)} = Total ${formatBytes(total)}`;
}

function setPhase(phase, liveValue = 0) {
    speedPhase.textContent = phase;
    const safe = Number.isFinite(liveValue) ? liveValue : 0;
    speedLive.textContent = safe.toFixed(2);
    if (speedNeedle) {
        const pct = Math.max(0, Math.min(100, (Math.log10(safe + 1) / Math.log10(501)) * 100));
        speedNeedle.style.width = `${pct.toFixed(1)}%`;
    }
}

function animateOrb(active) {
    if (!speedCard) return;
    speedCard.classList.toggle("is-testing", Boolean(active));
}

async function timedFetchBytes(url, signal, phaseDeadline) {
    throwIfAborted(signal);
    const localController = new AbortController();
    const onParentAbort = () => localController.abort();
    if (signal) signal.addEventListener("abort", onParentAbort, { once: true });
    const remaining = Math.max(250, phaseDeadline - performance.now());
    const timer = setTimeout(() => localController.abort(), remaining);
    const start = performance.now();
    let bytes = 0;

    try {
        const response = await fetch(url, { cache: "no-store", signal: localController.signal });
        if (!response.ok) {
            throw new Error(`Speed endpoint failed (${response.status})`);
        }
        if (response.body && response.body.getReader) {
            const reader = response.body.getReader();
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                if (value) bytes += value.byteLength;
            }
        } else {
            const blob = await response.blob();
            bytes = blob.size;
        }
        const end = performance.now();
        return { bytes, seconds: Math.max((end - start) / 1000, 0.001), partial: false };
    } catch (err) {
        if (signal && signal.aborted) throw err;
        // Phase timeout reached: keep partial bytes if we already transferred meaningful data.
        const elapsed = Math.max((performance.now() - start) / 1000, 0.001);
        if (bytes > 0 && elapsed > 0.25) {
            return { bytes, seconds: elapsed, partial: true };
        }
        return { bytes: 0, seconds: elapsed, partial: true };
    } finally {
        clearTimeout(timer);
        if (signal) signal.removeEventListener("abort", onParentAbort);
    }
}

async function timedPingSample(url, signal, timeoutMs = 2000) {
    throwIfAborted(signal);
    const localController = new AbortController();
    const onParentAbort = () => localController.abort();
    if (signal) signal.addEventListener("abort", onParentAbort, { once: true });
    const timer = setTimeout(() => localController.abort(), Math.max(300, timeoutMs));
    try {
        const start = performance.now();
        const response = await fetch(url, { cache: "no-store", signal: localController.signal });
        if (!response.ok) {
            throw new Error(`Ping endpoint failed (${response.status})`);
        }
        const blob = await response.blob();
        const end = performance.now();
        return {
            ms: end - start,
            bytes: blob.size
        };
    } finally {
        clearTimeout(timer);
        if (signal) signal.removeEventListener("abort", onParentAbort);
    }
}

async function runPingAndJitter(profile, usage, signal, phaseDeadline) {
    const samples = [];
    for (let i = 0; i < profile.pingSamples; i += 1) {
        const rem = phaseDeadline - performance.now();
        if (i >= 2 && rem < 250) break;
        try {
            const sample = await timedPingSample(`${DOWN_URL}?bytes=15000&n=${Date.now()}_${i}`, signal, Math.min(2000, Math.max(400, rem)));
            usage.downloadBytes += sample.bytes;
            samples.push(sample.ms);
        } catch (err) {
            if (signal && signal.aborted) throw err;
            break;
        }
    }
    const valid = samples.filter((v) => Number.isFinite(v) && v > 0);
    const sorted = [...valid].sort((a, b) => a - b);
    const ping = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
    const avg = valid.reduce((a, b) => a + b, 0) / (valid.length || 1);
    const jitter = valid.length
        ? Math.sqrt(valid.reduce((acc, x) => acc + Math.pow(x - avg, 2), 0) / valid.length)
        : 0;
    return { ping, jitter };
}

function toMbps(bytes, seconds) {
    return (bytes * 8) / Math.max(seconds, 0.001) / 1_000_000;
}

function summarizeSpeedReadings(readings, strategy = "stable_average") {
    const clean = readings.filter((v) => Number.isFinite(v) && v > 0);
    if (!clean.length) return 0;

    const filtered = clean
        .sort((a, b) => b - a)
        .slice(0, Math.max(2, Math.ceil(clean.length * 0.6)));

    return filtered.length ? filtered.reduce((a, b) => a + b, 0) / filtered.length : 0;
}

function summarizeUploadReadings(readings) {
    const valid = readings.filter((r) => r && Number.isFinite(r.seconds) && r.seconds > 0 && Number.isFinite(r.bytes) && r.bytes > 0);
    if (!valid.length) return 0;

    // Drop first sample as upload warm-up to reduce TLS/startup penalty.
    let stable = valid.length > 2 ? valid.slice(1) : valid;
    if (stable.length > 3) {
        // Drop the single slowest outlier for better real-world estimate.
        stable = [...stable].sort((a, b) => a.mbps - b.mbps).slice(1);
    }

    const totalBytes = stable.reduce((sum, r) => sum + r.bytes, 0);
    const totalSeconds = stable.reduce((sum, r) => sum + r.seconds, 0);
    if (!totalBytes || !totalSeconds) return 0;
    return toMbps(totalBytes, totalSeconds);
}

async function timedFetchBytesLive(url, signal, phaseDeadline, onProgress) {
    throwIfAborted(signal);
    const localController = new AbortController();
    const onParentAbort = () => localController.abort();
    if (signal) signal.addEventListener("abort", onParentAbort, { once: true });
    const remaining = Math.max(250, phaseDeadline - performance.now());
    const timer = setTimeout(() => localController.abort(), remaining);
    const start = performance.now();
    let bytes = 0;
    let lastEmit = 0;

    try {
        const response = await fetch(url, { cache: "no-store", signal: localController.signal });
        if (!response.ok) {
            throw new Error(`Speed endpoint failed (${response.status})`);
        }
        if (response.body && response.body.getReader) {
            const reader = response.body.getReader();
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                if (value) {
                    bytes += value.byteLength;
                    const now = performance.now();
                    if (now - lastEmit >= 90 && now - start >= 120) {
                        lastEmit = now;
                        if (onProgress) onProgress(toMbps(bytes, (now - start) / 1000));
                    }
                }
            }
        } else {
            const blob = await response.blob();
            bytes = blob.size;
        }
        const end = performance.now();
        return { bytes, seconds: Math.max((end - start) / 1000, 0.001), partial: false };
    } catch (err) {
        if (signal && signal.aborted) throw err;
        const elapsed = Math.max((performance.now() - start) / 1000, 0.001);
        if (bytes > 0 && elapsed > 0.25) {
            return { bytes, seconds: elapsed, partial: true };
        }
        return { bytes: 0, seconds: elapsed, partial: true };
    } finally {
        clearTimeout(timer);
        if (signal) signal.removeEventListener("abort", onParentAbort);
    }
}

function timedUploadXhrLive(url, payload, signal, phaseDeadline, onProgress) {
    return new Promise((resolve, reject) => {
        if (signal && signal.aborted) {
            reject(createAbortError());
            return;
        }
        const xhr = new XMLHttpRequest();
        const start = performance.now();
        let lastEmit = 0;
        let finished = false;
        let lastLoaded = 0;

        const finish = (result, isErr = false) => {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            if (signal) signal.removeEventListener("abort", onParentAbort);
            if (isErr) reject(result);
            else resolve(result);
        };

        const onParentAbort = () => {
            try { xhr.abort(); } catch (_) {}
            finish(createAbortError(), true);
        };
        if (signal) signal.addEventListener("abort", onParentAbort, { once: true });

        const remaining = Math.max(300, phaseDeadline - performance.now());
        const timer = setTimeout(() => {
            try { xhr.abort(); } catch (_) {}
            const elapsed = Math.max((performance.now() - start) / 1000, 0.001);
            finish({ bytes: lastLoaded, seconds: elapsed, responseBytes: 0, partial: true });
        }, remaining);

        xhr.open("POST", url, true);
        xhr.upload.onprogress = (evt) => {
            if (!evt.lengthComputable && !evt.loaded) return;
            lastLoaded = evt.loaded;
            const now = performance.now();
            if (now - lastEmit >= 90 && now - start >= 120) {
                lastEmit = now;
                if (onProgress) onProgress(toMbps(lastLoaded, (now - start) / 1000));
            }
        };
        xhr.onload = () => {
            const elapsed = Math.max((performance.now() - start) / 1000, 0.001);
            if (xhr.status >= 200 && xhr.status < 300) {
                finish({
                    bytes: payload.byteLength,
                    seconds: elapsed,
                    responseBytes: (xhr.responseText || "").length,
                    partial: false
                });
            } else {
                finish({ bytes: 0, seconds: elapsed, responseBytes: 0, partial: true });
            }
        };
        xhr.onerror = () => {
            const elapsed = Math.max((performance.now() - start) / 1000, 0.001);
            finish({ bytes: 0, seconds: elapsed, responseBytes: 0, partial: true });
        };
        xhr.onabort = () => {
            const elapsed = Math.max((performance.now() - start) / 1000, 0.001);
            if (signal && signal.aborted) finish(createAbortError(), true);
            else finish({ bytes: lastLoaded, seconds: elapsed, responseBytes: 0, partial: true });
        };
        xhr.send(payload);
    });
}

async function runDownloadTest(profile, usage, signal, phaseDeadline) {
    const sizes = profile.downloadSizes;
    const readings = [];
    setPanelState(dlPanel, "active");

    try {
        for (let i = 0; i < sizes.length; i += 1) {
            if (i > 0 && performance.now() >= phaseDeadline - 250) break;
            const passStart = performance.now();
            const { bytes, seconds, partial } = await timedFetchBytesLive(
                `${DOWN_URL}?bytes=${sizes[i]}&n=${Date.now()}_${i + 1}`,
                signal,
                phaseDeadline,
                (liveMbps) => {
                    // Ignore brief connection warm-up on subsequent passes to avoid dips
                    if (i > 0 && performance.now() - passStart < 350) return;
                    updateSplitMeter("dl", liveMbps, true);
                }
            );
            if (bytes > 0) {
                const mbps = toMbps(bytes, seconds);
                usage.downloadBytes += bytes;
                readings.push(mbps);
                updateSplitMeter("dl", mbps, true);
            }
            if (partial) break;
        }
        const finalDl = summarizeSpeedReadings(readings);
        setPanelState(dlPanel, "done");
        meterState.dl.target = finalDl;
        ensureSmoothLoop();
        return finalDl;
    } catch (err) {
        setPanelState(dlPanel, "idle");
        throw err;
    }
}

async function runUploadTest(profile, usage, signal, phaseDeadline) {
    const payloadSizes = profile.uploadSizes;
    const readings = [];
    setPanelState(ulPanel, "active");

    try {
        for (let i = 0; i < payloadSizes.length; i += 1) {
            if (i > 0 && performance.now() >= phaseDeadline - 350) break;
            const remaining = phaseDeadline - performance.now();
            if (remaining < 350) break;

            const payload = new Uint8Array(payloadSizes[i]);
            crypto.getRandomValues(payload.subarray(0, Math.min(65536, payload.length)));

            const passStart = performance.now();
            const result = await timedUploadXhrLive(
                `${UP_URL}?n=${Date.now()}_${i}`,
                payload,
                signal,
                phaseDeadline,
                (liveMbps) => {
                    // Ignore brief connection warm-up on subsequent passes to avoid spikes
                    if (i > 0 && performance.now() - passStart < 350) return;
                    updateSplitMeter("ul", liveMbps, true);
                }
            );
            if (result.bytes > 0) {
                const mbps = toMbps(result.bytes, result.seconds);
                usage.uploadBytes += result.bytes;
                usage.downloadBytes += result.responseBytes || 0;
                readings.push({ mbps, bytes: result.bytes, seconds: result.seconds });
                updateSplitMeter("ul", mbps, true);
            }
            if (result.partial) break;
        }
        const finalUl = summarizeUploadReadings(readings);
        setPanelState(ulPanel, "done");
        meterState.ul.target = finalUl;
        ensureSmoothLoop();
        return finalUl;
    } catch (err) {
        setPanelState(ulPanel, "idle");
        throw err;
    }
}

function renderFinal(pingMs, jitterMs, downMbps, upMbps) {
    pingResult.value = `${pingMs.toFixed(0)} ms`;
    jitterResult.value = `${jitterMs.toFixed(1)} ms`;
    downloadResult.value = `${downMbps.toFixed(2)} Mbps`;
    uploadResult.value = `${upMbps.toFixed(2)} Mbps`;
    updateSplitMeter("dl", downMbps);
    updateSplitMeter("ul", upMbps);
    renderFullCompletedGraph("dl");
    renderFullCompletedGraph("ul");
    setPhase("Done", downMbps);
}

async function runSpeedTest() {
    const profile = getSelectedProfile();
    const usage = { downloadBytes: 0, uploadBytes: 0 };
    const controller = new AbortController();
    const signal = controller.signal;
    const testStart = performance.now();
    const hardDeadline = testStart + TEST_MAX_MS;
    activeTestController = controller;
    syncTestButtons();
    if (copySpeedBtn) copySpeedBtn.disabled = true;
    if (speedCard) speedCard.classList.add("has-split");
    setPanelState(dlPanel, "idle");
    setPanelState(ulPanel, "idle");
    resetCharts();
    updateSplitMeter("dl", 0, false);
    updateSplitMeter("ul", 0, false);
    pingResult.value = "-- ms";
    jitterResult.value = "-- ms";
    downloadResult.value = "-- Mbps";
    uploadResult.value = "-- Mbps";
    updateDataUsedLine(0, 0);
    setSpeedStatus("Testing ping...");

    try {
        setPhase("Ping", 0);
        const pingDeadline = Math.min(hardDeadline, performance.now() + PING_MAX_MS);
        const { ping, jitter } = await runPingAndJitter(profile, usage, signal, pingDeadline);
        pingResult.value = `${ping.toFixed(0)} ms`;
        jitterResult.value = `${jitter.toFixed(1)} ms`;

        setSpeedStatus("Testing download & upload side by side...");
        parallelPhaseStartAt = performance.now();
        dlStartAt = parallelPhaseStartAt;
        ulStartAt = parallelPhaseStartAt;
        const parallelDeadline = Math.min(hardDeadline, parallelPhaseStartAt + PARALLEL_MAX_MS);
        const [down, up] = await Promise.all([
            runDownloadTest(profile, usage, signal, parallelDeadline),
            runUploadTest(profile, usage, signal, parallelDeadline)
        ]);

        renderFinal(ping, jitter, down, up);
        updateDataUsedLine(usage.downloadBytes, usage.uploadBytes);
        setSpeedStatus("Speed test completed.", "success");
        if (copySpeedBtn) copySpeedBtn.disabled = false;
    } catch (error) {
        setPanelState(dlPanel, "idle");
        setPanelState(ulPanel, "idle");
        if (error && error.name === "AbortError") {
            setPhase("Stopped", 0);
            updateDataUsedLine(usage.downloadBytes, usage.uploadBytes);
            setSpeedStatus("Speed test stopped.", "error");
            return;
        }
        setPhase("Error", 0);
        updateDataUsedLine(usage.downloadBytes, usage.uploadBytes);
        setSpeedStatus(`Speed test failed: ${error.message || "Unknown error"}`, "error");
    } finally {
        if (activeTestController === controller) {
            activeTestController = null;
        }
        syncTestButtons();
    }
}

async function runSingleSpeedTest(kind) {
    const isDl = kind === "dl";
    if (activeTestController || (isDl ? activeDlController : activeUlController)) return;
    const profile = getSelectedProfile();
    const usage = { downloadBytes: 0, uploadBytes: 0 };
    const controller = new AbortController();
    const signal = controller.signal;
    const panel = isDl ? dlPanel : ulPanel;
    const deadline = performance.now() + PARALLEL_MAX_MS;

    if (isDl) {
        activeDlController = controller;
        dlStartAt = performance.now();
    } else {
        activeUlController = controller;
        ulStartAt = performance.now();
    }
    syncTestButtons();
    if (speedCard) speedCard.classList.add("has-split");
    resetSingleChart(kind);
    updateSplitMeter(kind, 0, false);
    if (isDl) downloadResult.value = "-- Mbps";
    else uploadResult.value = "-- Mbps";
    setSpeedStatus(
        activeDlController && activeUlController
            ? "Testing download & upload side by side..."
            : (isDl ? "Testing download speed..." : "Testing upload speed...")
    );

    try {
        const resultMbps = isDl
            ? await runDownloadTest(profile, usage, signal, deadline)
            : await runUploadTest(profile, usage, signal, deadline);
        updateSplitMeter(kind, resultMbps);
        renderFullCompletedGraph(kind);
        setPanelState(panel, "done");
        const otherRunning = isDl ? Boolean(activeUlController) : Boolean(activeDlController);
        if (!otherRunning) {
            setSpeedStatus(isDl ? "Download test completed." : "Upload test completed.", "success");
        }
    } catch (error) {
        setPanelState(panel, "idle");
        if (error && error.name === "AbortError") {
            setSpeedStatus(isDl ? "Download test stopped." : "Upload test stopped.", "error");
            return;
        }
        setSpeedStatus(`${isDl ? "Download" : "Upload"} test failed: ${error.message || "Unknown error"}`, "error");
    } finally {
        if (isDl && activeDlController === controller) activeDlController = null;
        if (!isDl && activeUlController === controller) activeUlController = null;
        syncTestButtons();
    }
}

async function copyResults() {
    const lines = [];
    if (detectedConnectionType && detectedConnectionType !== "Unknown") {
        lines.push(`Connection: ${detectedConnectionType}`);
    }
    if (detectedProvider && detectedProvider !== "Unknown") {
        lines.push(`Provider: ${detectedProvider}`);
    }
    lines.push(
        `Ping: ${pingResult.value}`,
        `Jitter: ${jitterResult.value}`,
        `Download: ${downloadResult.value}`,
        `Upload: ${uploadResult.value}`
    );
    const text = lines.join("\n");
    try {
        await navigator.clipboard.writeText(text);
        setSpeedStatus("Speed results copied.", "success");
    } catch {
        setSpeedStatus("Could not copy results.", "error");
    }
}

startSpeedBtn.addEventListener("click", runSpeedTest);
if (dlStartBtn) dlStartBtn.addEventListener("click", () => runSingleSpeedTest("dl"));
if (ulStartBtn) ulStartBtn.addEventListener("click", () => runSingleSpeedTest("ul"));
if (copySpeedBtn) copySpeedBtn.addEventListener("click", copyResults);
if (speedModeButtons.length) {
    speedModeButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const mode = btn.dataset.mode;
            if (!mode || !SPEED_PROFILES[mode]) return;
            if (startSpeedBtn.disabled && activeTestController) {
                activeTestController.abort();
            }
            selectedMode = mode;
            speedModeButtons.forEach((item) => item.classList.toggle("is-active", item === btn));
            updateModeEta();
        });
    });
}

document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const target = event.target;
    const tag = (target && target.tagName ? target.tagName.toLowerCase() : "");
    const isEditableInput = tag === "input" && target && !target.readOnly;
    if (isEditableInput || tag === "textarea" || tag === "select" || (target && target.isContentEditable)) {
        return;
    }
    if (!startSpeedBtn.disabled) {
        event.preventDefault();
        runSpeedTest();
    }
});

updateModeEta();
detectNetworkContext();
initChartHover("dl");
initChartHover("ul");
