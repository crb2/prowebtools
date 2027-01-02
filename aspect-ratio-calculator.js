const arW1 = document.getElementById("arW1");
const arH1 = document.getElementById("arH1");
const arW2 = document.getElementById("arW2");
const arH2 = document.getElementById("arH2");
const arPresetTrigger = document.getElementById("arPresetTrigger");
const arPresetList = document.getElementById("arPresetList");
const arPresetButtons = document.getElementById("arPresetButtons");
const arRound = document.getElementById("arRound");
const arSwap = document.getElementById("arSwap");
const arReset = document.getElementById("arReset");
const arShowSample = document.getElementById("arShowSample");
const arSample = document.getElementById("arSample");
const arSampleImage = arSample ? arSample.querySelector(".ar-sample-image") : null;
const arExampleText = document.getElementById("arExampleText");
const arExampleBox = document.getElementById("arExampleBox");
const arSampleRatio = document.getElementById("arSampleRatio");
const arSampleSize = document.getElementById("arSampleSize");
const arFitImage = document.getElementById("arFitImage");
const arFitToggle = document.getElementById("arFitToggle");
const arActions = document.querySelector(".ar-side .convert-actions");
const arUploadZone = document.getElementById("arUploadZone") || document.getElementById("arPreviewStage");
const arImageInput = document.getElementById("arImageInput");
const arStatus = document.getElementById("arStatus");
const arResult = document.getElementById("arResult");
const arSimple = document.getElementById("arSimple");

const DEFAULT_PAIR = { w: 1920, h: 1080 };
const PRESET_OPTIONS = [
    { value: "1280x720", label: "1280 x 720 (720p HD, YouTube Thumbnail, 16:9)" },
    { value: "1920x1080", label: "1920 x 1080 (Full HD 1080p, 16:9)" },
    { value: "3840x2160", label: "3840 x 2160 (4K UHDTV, 16:9)" },
    { value: "1920x1200", label: "1920 x 1200 (WUXGA, 16:10)" },
    { value: "3440x1440", label: "3440 x 1440 (Ultrawide, 21:9)" },
    { value: "3840x1600", label: "3840 x 1600 (CinemaScope Widescreen, 2.4:1)" },
    { value: "5120x1440", label: "5120 x 1440 (Super Ultrawide, 32:9)" },
    { value: "1500x1000", label: "1500 x 1000 (Classic Photo / DSLR, 3:2)" },
    { value: "1280x1024", label: "1280 x 1024 (Classic Monitor, 5:4)" },
    { value: "1080x1920", label: "1080 x 1920 (Reels, TikTok, Shorts, 9:16)" },
    { value: "1080x1350", label: "1080 x 1350 (Instagram Portrait, 4:5)" },
    { value: "1080x1080", label: "1080 x 1080 (Square Post / Avatar, 1:1)" },
    { value: "1080x1440", label: "1080 x 1440 (Portrait Photo, 3:4)" },
    { value: "1200x630", label: "1200 x 630 (Facebook / OG Share Link)" },
    { value: "1500x500", label: "1500 x 500 (X / Twitter Header, 3:1)" },
    { value: "2048x1536", label: "2048 x 1536 (iPad Retina, 4:3)" },
    { value: "1024x768", label: "1024 x 768 (iPad, 4:3)" },
    { value: "1334x750", label: "1334 x 750 (iPhone 6)" },
    { value: "1136x640", label: "1136 x 640 (iPhone 5)" },
    { value: "960x640", label: "960 x 640 (iPhone 4)" },
    { value: "320x480", label: "320 x 480 (HVGA, 2:3)" },
    { value: "1024x512", label: "1024 x 512 (Twitter Card, 2:1)" },
    { value: "728x90", label: "728 x 90 (Leaderboard Web Banner)" },
    { value: "800x600", label: "800 x 600 (SVGA, 4:3)" },
    { value: "720x576", label: "720 x 576 (PAL, 5:4)" },
    { value: "640x480", label: "640 x 480 (VGA, 4:3)" },
    { value: "576x486", label: "576 x 486 (NTSC)" }
];
const STORAGE_KEY = "ar_calculator_state_v1";
const FIELDS = [arW1, arH1, arW2, arH2];
let holdDelayTimer = null;
let holdRepeatTimer = null;
let isInternalUpdate = false;
let selectedPresetValue = "";
let presetHoverIndex = -1;
let uploadedImageUrl = "";
let panX = 50;
let panY = 50;
let suppressNextUploadClick = false;
const defaultSampleSrc = arSampleImage ? arSampleImage.getAttribute("src") || "" : "";
const defaultSampleSrcset = arSampleImage ? arSampleImage.getAttribute("srcset") || "" : "";

function saveUserState() {
    try {
        const payload = {
            preset: selectedPresetValue || "",
            w1: arW1.value || "",
            h1: arH1.value || "",
            stretch: !!arFitImage.checked,
            panX: Math.round(panX * 10) / 10,
            panY: Math.round(panY * 10) / 10
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
        // Ignore persistence errors (private mode, storage disabled, etc.)
    }
}

const PRESET_ACCORDION_KEY = "ar_common_ratios_open_v1";

function initPresetAccordion() {
    const section = document.getElementById("arPresetSection");
    const btn = document.getElementById("arPresetAccordionBtn");
    if (!section || !btn) return;

    const applyOpen = (open) => {
        section.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
    };

    let savedOpen = false;
    try {
        savedOpen = localStorage.getItem(PRESET_ACCORDION_KEY) === "1";
    } catch (_) {}
    applyOpen(savedOpen);

    btn.addEventListener("click", () => {
        const nextOpen = !section.classList.contains("is-open");
        applyOpen(nextOpen);
        try {
            localStorage.setItem(PRESET_ACCORDION_KEY, nextOpen ? "1" : "0");
        } catch (_) {}
    });
}

function syncPresetTip() {
    const tip = document.getElementById("arPresetTip");
    const mobileTip = document.getElementById("arPresetMobileTip");
    const badge = document.getElementById("arPresetBadge");
    const isTouch = (window.matchMedia && window.matchMedia("(hover: none)").matches) || window.innerWidth <= 1120;
    if (tip) {
        if (selectedPresetValue) {
            tip.textContent = isTouch
                ? "Locked · Tap selected size to unlock"
                : "Locked · Click selected size to unlock";
        } else {
            tip.textContent = isTouch
                ? "Tap a size to lock preview"
                : "Hover to preview · Click to lock";
        }
    }
    if (mobileTip) {
        mobileTip.textContent = selectedPresetValue
            ? "Locked · Tap selected size to unlock"
            : "Tap a size to lock preview";
    }
    if (badge) {
        badge.textContent = selectedPresetValue ? selectedPresetValue.replace("x", "×") : "";
    }
}

function syncPresetButtonStates() {
    if (!arPresetButtons) return;
    arPresetButtons.querySelectorAll(".ar-preset-btn").forEach((btn) => {
        const isActive = btn.dataset.value === selectedPresetValue;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
    });
    syncPresetTip();
}

const PRESET_GROUPS = [
    {
        label: "Video & Displays",
        values: [
            "1280x720", "1920x1080", "3840x2160",
            "1920x1200", "3440x1440", "3840x1600",
            "5120x1440", "1500x1000", "1280x1024"
        ]
    },
    {
        label: "Social & Vertical",
        values: [
            "1080x1920", "1080x1350", "1080x1080",
            "1080x1440", "1200x630", "1500x500"
        ]
    },
    {
        label: "Phones & Tablets",
        values: [
            "2048x1536", "1024x768", "1334x750",
            "1136x640", "960x640", "320x480"
        ]
    },
    {
        label: "Web & Classic",
        values: [
            "1024x512", "728x90", "800x600",
            "720x576", "640x480", "576x486"
        ]
    }
];

function formatPresetChip(opt) {
    const [w, h] = opt.value.split("x");
    const dim = `${w}×${h}`;
    const tagMap = {
        "1280x720": "720p",
        "1920x1080": "1080p",
        "3840x2160": "4K",
        "1920x1200": "16:10",
        "3440x1440": "21:9",
        "3840x1600": "2.4:1",
        "5120x1440": "32:9",
        "1500x1000": "3:2",
        "1280x1024": "5:4",
        "1080x1920": "9:16",
        "1080x1350": "4:5",
        "1080x1080": "1:1",
        "1080x1440": "3:4",
        "1200x630": "FB",
        "1500x500": "3:1",
        "2048x1536": "iPad",
        "1024x768": "4:3",
        "1334x750": "iPhone 6",
        "1136x640": "iPhone 5",
        "960x640": "iPhone 4",
        "320x480": "HVGA",
        "1024x512": "2:1",
        "728x90": "Banner",
        "800x600": "SVGA",
        "720x576": "PAL",
        "640x480": "VGA",
        "576x486": "NTSC"
    };
    const tag = tagMap[opt.value] || "";
    return tag ? `<span>${dim}</span><small>${tag}</small>` : `<span>${dim}</span>`;
}

function loadUserState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return;

        isInternalUpdate = true;
        arW1.value = typeof parsed.w1 === "string" ? parsed.w1 : "";
        arH1.value = typeof parsed.h1 === "string" ? parsed.h1 : "";
        arFitImage.checked = !!parsed.stretch;
        if (Number.isFinite(parsed.panX)) panX = Math.max(0, Math.min(100, parsed.panX));
        if (Number.isFinite(parsed.panY)) panY = Math.max(0, Math.min(100, parsed.panY));
        isInternalUpdate = false;

        if (typeof parsed.preset === "string" && parsed.preset) {
            selectedPresetValue = parsed.preset;
            const selectedPreset = PRESET_OPTIONS.find((item) => item.value === selectedPresetValue);
            if (selectedPreset && arPresetTrigger) {
                arPresetTrigger.textContent = selectedPreset.label;
            }
            syncPresetButtonStates();
        }
    } catch (_) {
        // Ignore malformed storage data
    }
}

function isSampleVisible() {
    return true;
}

function setSampleVisibility() {
    if (arSample) arSample.hidden = false;
    const placeholder = document.getElementById("arPlaceholder");
    if (placeholder) placeholder.hidden = true;
    else if (arExampleText) arExampleText.hidden = true;
    if (arExampleBox) arExampleBox.classList.add("is-showing-sample");
    const pair = getAspectPair() || DEFAULT_PAIR;
    if (arSample) arSample.style.aspectRatio = `${pair.w} / ${pair.h}`;
}

function syncFitToggleBtn() {
    if (!arFitToggle || !arFitImage) return;
    const on = Boolean(arFitImage.checked);
    arFitToggle.classList.toggle("is-active", on);
    arFitToggle.setAttribute("aria-pressed", String(on));
    const label = on ? "Stretch to aspect ratio: ON (click for Crop / Cover)" : "Stretch to aspect ratio: OFF (click to Stretch)";
    arFitToggle.setAttribute("title", label);
    arFitToggle.setAttribute("aria-label", label);
}

function getImageOverflow(pairOverride = null) {
    if (!(arSampleImage instanceof HTMLImageElement)) return { ox: 0, oy: 0 };
    if (arFitImage && arFitImage.checked) return { ox: 0, oy: 0 };
    const nw = arSampleImage.naturalWidth;
    const nh = arSampleImage.naturalHeight;
    if (!nw || !nh) return { ox: 0, oy: 0 };
    const rect = arSampleImage.getBoundingClientRect();
    const bw = rect.width;
    const bh = rect.height;
    if (!bw || !bh) return { ox: 0, oy: 0 };
    const natRatio = nw / nh;
    const boxRatio = pairOverride ? (pairOverride.w / pairOverride.h) : (bw / bh);
    if (natRatio > boxRatio + 0.005) {
        return { ox: Math.max(0, bh * natRatio - bw), oy: 0 };
    }
    if (boxRatio > natRatio + 0.005) {
        return { ox: 0, oy: Math.max(0, bw / natRatio - bh) };
    }
    return { ox: 0, oy: 0 };
}

function applyImagePan(pairOverride = null) {
    if (!(arSampleImage instanceof HTMLImageElement)) return;
    panX = Math.max(0, Math.min(100, panX));
    panY = Math.max(0, Math.min(100, panY));
    arSampleImage.style.objectPosition = `${panX}% ${panY}%`;
    const activePair = pairOverride || getAspectPair() || DEFAULT_PAIR;
    const { ox, oy } = getImageOverflow(activePair);
    arSampleImage.classList.toggle("is-pannable", ox > 1 || oy > 1);
}

function updateSampleFitMode() {
    if (!(arSampleImage instanceof HTMLImageElement)) return;
    arSampleImage.style.objectFit = arFitImage.checked ? "fill" : "cover";
    syncFitToggleBtn();
    applyImagePan();
}

function setPreviewImageSource(src, srcset = "") {
    if (!(arSampleImage instanceof HTMLImageElement)) return;
    panX = 50;
    panY = 50;
    arSampleImage.src = src;
    if (srcset) arSampleImage.setAttribute("srcset", srcset);
    else arSampleImage.removeAttribute("srcset");
    applyImagePan();
}

function initImagePan() {
    if (!(arSampleImage instanceof HTMLImageElement)) return;
    arSampleImage.setAttribute("draggable", "false");
    arSampleImage.addEventListener("load", () => applyImagePan());
    if (arExampleBox) {
        arExampleBox.addEventListener("transitionend", () => applyImagePan());
    }

    let dragging = false;
    let moved = false;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let startPanX = 50;
    let startPanY = 50;
    let overflowX = 0;
    let overflowY = 0;

    arSampleImage.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 && event.pointerType === "mouse") return;
        if (arFitImage && arFitImage.checked) return;
        const { ox, oy } = getImageOverflow();
        if (ox <= 1 && oy <= 1) return;

        dragging = true;
        moved = false;
        pointerId = event.pointerId;
        startX = event.clientX;
        startY = event.clientY;
        startPanX = panX;
        startPanY = panY;
        overflowX = ox;
        overflowY = oy;
        arSampleImage.classList.add("is-panning");
        try { arSampleImage.setPointerCapture(pointerId); } catch (_) {}
        event.preventDefault();
    });

    arSampleImage.addEventListener("pointermove", (event) => {
        if (!dragging || event.pointerId !== pointerId) return;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        if (!moved && Math.hypot(dx, dy) > 4) moved = true;
        if (!moved) return;

        if (overflowX > 1) {
            panX = Math.max(0, Math.min(100, startPanX - (dx / overflowX) * 100));
        }
        if (overflowY > 1) {
            panY = Math.max(0, Math.min(100, startPanY - (dy / overflowY) * 100));
        }
        arSampleImage.style.objectPosition = `${panX}% ${panY}%`;
    });

    const endDrag = (event) => {
        if (!dragging || (event && event.pointerId !== pointerId)) return;
        dragging = false;
        arSampleImage.classList.remove("is-panning");
        try { if (pointerId !== null) arSampleImage.releasePointerCapture(pointerId); } catch (_) {}
        pointerId = null;
        if (moved) {
            suppressNextUploadClick = true;
            setTimeout(() => { suppressNextUploadClick = false; }, 120);
            saveUserState();
        }
    };

    arSampleImage.addEventListener("pointerup", endDrag);
    arSampleImage.addEventListener("pointercancel", endDrag);
}

function loadImageFile(file) {
    if (!file) return;
    if (!file.type || !file.type.startsWith("image/")) {
        setStatus("Please choose a valid image file.", "error");
        return;
    }
    if (uploadedImageUrl) {
        URL.revokeObjectURL(uploadedImageUrl);
        uploadedImageUrl = "";
    }
    uploadedImageUrl = URL.createObjectURL(file);
    setPreviewImageSource(uploadedImageUrl);

    const probe = new Image();
    probe.onload = () => {
        const w = probe.naturalWidth;
        const h = probe.naturalHeight;
        if (!w || !h) {
            setSampleVisibility(true);
            updateAspectText();
            setStatus(`Image loaded: ${(window.pwtCleanFileName ? window.pwtCleanFileName(file.name) : String(file.name || "").replace(/\.[a-z0-9]{2,5}$/i, ""))}`, "success");
            return;
        }

        isInternalUpdate = true;
        arW1.value = String(w);
        arH1.value = String(h);
        arW2.value = "";
        arH2.value = "";
        arW1.classList.remove("is-computed");
        arH1.classList.remove("is-computed");
        arW2.classList.remove("is-computed");
        arH2.classList.remove("is-computed");
        selectedPresetValue = "";
        if (arPresetTrigger) arPresetTrigger.textContent = "Select a ratio preset";
        syncPresetButtonStates();
        isInternalUpdate = false;

        setSampleVisibility(true);
        updateResultText();
        updateAspectText();
        saveUserState();
        setStatus(`Image loaded: ${(window.pwtCleanFileName ? window.pwtCleanFileName(file.name) : String(file.name || "").replace(/\.[a-z0-9]{2,5}$/i, ""))} (${w} x ${h})`, "success");
    };

    probe.onerror = () => {
        setSampleVisibility(true);
        updateAspectText();
        setStatus(`Image loaded: ${(window.pwtCleanFileName ? window.pwtCleanFileName(file.name) : String(file.name || "").replace(/\.[a-z0-9]{2,5}$/i, ""))}`, "success");
    };

    probe.src = uploadedImageUrl;
}

function initImageUpload() {
    const dropTarget = arUploadZone || arExampleBox;
    const uploadBtn = document.getElementById("arUploadBtn") || document.querySelector(".ar-drop-badge");
    if (!(dropTarget instanceof HTMLElement) || !(arImageInput instanceof HTMLInputElement)) return;

    if (uploadBtn instanceof HTMLElement) {
        uploadBtn.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            arImageInput.click();
        });
    }

    arImageInput.addEventListener("change", () => {
        const file = arImageInput.files && arImageInput.files[0];
        if (!file) return;
        loadImageFile(file);
    });

    ["dragenter", "dragover"].forEach((type) => {
        dropTarget.addEventListener(type, (event) => {
            event.preventDefault();
            dropTarget.classList.add("is-dragover");
        });
    });

    ["dragleave", "drop"].forEach((type) => {
        dropTarget.addEventListener(type, (event) => {
            event.preventDefault();
            dropTarget.classList.remove("is-dragover");
        });
    });

    dropTarget.addEventListener("drop", (event) => {
        const transfer = event.dataTransfer;
        const file = transfer && transfer.files && transfer.files[0];
        if (!file) return;
        loadImageFile(file);
    });
}

let statusHideTimer = null;

function setStatus(message, mode = "loading") {
    if (statusHideTimer) {
        clearTimeout(statusHideTimer);
        statusHideTimer = null;
    }
    arStatus.textContent = message;
    if (mode === "error") arStatus.style.color = "#ef4444";
    else if (mode === "success") arStatus.style.color = "#22c55e";
    else arStatus.style.color = document.body.classList.contains("dark-mode") ? "#fbfbfb" : "#2A2A2A";

    if (message && mode !== "error") {
        statusHideTimer = setTimeout(() => {
            arStatus.textContent = "";
            statusHideTimer = null;
        }, 2800);
    }
}

function parseRatioValue(value) {
    if (!value) return null;
    const [w, h] = value.split("x").map(Number);
    if (!w || !h) return null;
    return { w, h };
}

function openPresetList() {
    if (!arPresetList || !arPresetTrigger) return;
    arPresetList.hidden = false;
    arPresetTrigger.setAttribute("aria-expanded", "true");
    const selectedIndex = PRESET_OPTIONS.findIndex((item) => item.value === selectedPresetValue);
    if (selectedIndex >= 0) setPresetHoverIndex(selectedIndex, false);
    else setPresetHoverIndex(0, false);
}

function closePresetList() {
    if (!arPresetList || !arPresetTrigger) return;
    arPresetList.hidden = true;
    arPresetTrigger.setAttribute("aria-expanded", "false");
    setPresetHoverIndex(-1, false);
}

function previewPair(pair) {
    if (!pair) return;
    const g = gcd(pair.w, pair.h);
    const sw = Math.round(pair.w / g);
    const sh = Math.round(pair.h / g);
    updateExampleBoxSize(pair);
    arExampleText.textContent = `Example (${sw}:${sh})`;
    if (arSampleRatio) arSampleRatio.textContent = `${sw}:${sh}`;
    if (arSampleSize) arSampleSize.textContent = `${formatDim(pair.w)}x${formatDim(pair.h)}`;
    if (arSimple) arSimple.textContent = `Your aspect ratio is: ${sw} : ${sh}`;
    if (isSampleVisible()) arSample.style.aspectRatio = `${pair.w} / ${pair.h}`;
    applyImagePan();
}

function restorePreviewFromInputs() {
    updateAspectText();
}

function getFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
}

function exitFullscreenSafe() {
    if (document.exitFullscreen) return document.exitFullscreen();
    if (document.webkitExitFullscreen) return document.webkitExitFullscreen();
    return Promise.resolve();
}

function requestFullscreenSafe(element) {
    if (!element) return Promise.resolve();
    if (element.requestFullscreen) return element.requestFullscreen();
    if (element.webkitRequestFullscreen) return element.webkitRequestFullscreen();
    return Promise.resolve();
}

function togglePreviewFullscreen() {
    const active = getFullscreenElement();
    if (active) {
        exitFullscreenSafe();
        return;
    }
    setSampleVisibility(true);
    updateAspectText();
    const target = arExampleBox ? arExampleBox.closest(".ar-example-wrap") || arExampleBox : arSample;
    requestFullscreenSafe(target);
}

function getPresetItems() {
    if (!arPresetList) return [];
    return Array.from(arPresetList.querySelectorAll(".ar-preset-item"));
}

function getPresetIndexByElement(element) {
    const items = getPresetItems();
    return items.indexOf(element);
}

function setPresetHoverIndex(index, shouldPreview = true) {
    const items = getPresetItems();
    if (!items.length) return;
    const nextIndex = Math.max(0, Math.min(items.length - 1, index));
    presetHoverIndex = nextIndex;
    items.forEach((item, i) => {
        item.classList.toggle("is-active", i === nextIndex);
    });
    const active = items[nextIndex];
    if (active) active.scrollIntoView({ block: "nearest" });
    if (!shouldPreview || !active) return;
    const value = active.dataset.value || "";
    const pair = parseRatioValue(value);
    if (!pair) return;
    setSampleVisibility(true);
    previewPair(pair);
}

function movePresetHover(delta) {
    const items = getPresetItems();
    if (!items.length) return;
    const start = presetHoverIndex < 0 ? 0 : presetHoverIndex;
    const next = (start + delta + items.length) % items.length;
    setPresetHoverIndex(next, true);
}

function applyHoveredPreset() {
    const items = getPresetItems();
    if (!items.length) return;
    const idx = presetHoverIndex < 0 ? 0 : presetHoverIndex;
    const item = items[idx];
    const value = item ? item.dataset.value || "" : "";
    if (!value) return;
    applyCommonRatio(value);
    closePresetList();
}

function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y) {
        const t = y;
        y = x % y;
        x = t;
    }
    return x || 1;
}

function parseValue(input) {
    const n = Number(input.value);
    if (!Number.isFinite(n) || n <= 0) return null;
    return n;
}

function formatComputed(value) {
    if (arRound.checked) return String(Math.round(value));
    return String(Number(value.toFixed(4)));
}

function setComputedField(input, value) {
    isInternalUpdate = true;
    input.value = formatComputed(value);
    input.classList.add("is-computed");
    isInternalUpdate = false;
}

function clearComputedStyles(except = null) {
    FIELDS.forEach((input) => {
        if (input !== except) input.classList.remove("is-computed");
    });
}

function getAspectPair() {
    const w1 = parseValue(arW1);
    const h1 = parseValue(arH1);
    if (w1 && h1) return { w: w1, h: h1 };

    const w2 = parseValue(arW2);
    const h2 = parseValue(arH2);
    if (w2 && h2) return { w: w2, h: h2 };
    return null;
}

function formatDim(value) {
    if (!Number.isFinite(value)) return "--";
    return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
}

function updateExampleBoxSize(pair) {
    if (!arExampleBox) return;
    const active = pair || DEFAULT_PAIR;
    const ratio = active.w / active.h;
    const wrap = arExampleBox.closest(".ar-example-wrap");
    const isFullscreen = !!(
        wrap &&
        (document.fullscreenElement === wrap || document.webkitFullscreenElement === wrap)
    );

    let maxW;
    let maxH;
    if (isFullscreen) {
        const pad = 40;
        maxW = Math.max(120, window.innerWidth - pad);
        maxH = Math.max(120, window.innerHeight - pad);
    } else {
        const stage = arExampleBox.closest(".ar-preview-stage");
        const stageW = stage ? Math.max(140, stage.clientWidth) : 440;
        const isStacked = window.innerWidth <= 1120;
        const stageH = isStacked
            ? Math.max(140, Math.round(window.innerHeight * 0.72))
            : (stage ? Math.max(140, stage.clientHeight) : 248);
        maxW = stageW;
        maxH = stageH;
    }

    // Fit preview inside available box in both dimensions (contain behavior).
    const w = Math.min(maxW, maxH * ratio);
    arExampleBox.style.width = `${Math.round(w)}px`;
    arExampleBox.style.aspectRatio = `${active.w} / ${active.h}`;
    arExampleBox.style.height = "auto";
}

function updateAspectText() {
    const pair = getAspectPair();
    updateExampleBoxSize(pair);

    if (!pair) {
        if (arSimple) arSimple.textContent = "Your aspect ratio is: 16 : 9";
        arExampleText.textContent = "Example (16:9)";
        if (arSampleRatio) arSampleRatio.textContent = "16:9";
        if (arSampleSize) arSampleSize.textContent = "1920x1080";
        if (isSampleVisible()) arSample.style.aspectRatio = `${DEFAULT_PAIR.w} / ${DEFAULT_PAIR.h}`;
        return;
    }

    const g = gcd(pair.w, pair.h);
    const sw = Math.round(pair.w / g);
    const sh = Math.round(pair.h / g);
    if (arSimple) arSimple.textContent = `Your aspect ratio is: ${sw} : ${sh}`;
    arExampleText.textContent = `Example (${sw}:${sh})`;
    if (arSampleRatio) arSampleRatio.textContent = `${sw}:${sh}`;
    if (arSampleSize) arSampleSize.textContent = `${formatDim(pair.w)}x${formatDim(pair.h)}`;

    if (!isSampleVisible()) return;
    arSample.style.aspectRatio = `${pair.w} / ${pair.h}`;
    applyImagePan();
}

function updateSampleVisibility() {
    setSampleVisibility(isSampleVisible());
}

function updateResultText() {
    if (!arResult) return;
    const w1 = parseValue(arW1);
    const h1 = parseValue(arH1);
    const w2 = parseValue(arW2);
    const h2 = parseValue(arH2);
    if (w1 && h1 && w2 && h2) {
        arResult.textContent = `Result: ${w1} / ${h1} = ${w2} / ${h2}`;
        return;
    }
    arResult.textContent = "Result: --";
}

function computeFromTarget(target, w1, h1, w2, h2) {
    if (target === arW1 && h1 && w2 && h2) {
        setComputedField(arW1, (h1 * w2) / h2);
        return true;
    }
    if (target === arH1 && w1 && w2 && h2) {
        setComputedField(arH1, (w1 * h2) / w2);
        return true;
    }
    if (target === arW2 && w1 && h1 && h2) {
        setComputedField(arW2, (w1 * h2) / h1);
        return true;
    }
    if (target === arH2 && w1 && h1 && w2) {
        setComputedField(arH2, (h1 * w2) / w1);
        return true;
    }
    return false;
}

function calculateMissing(changedInput = null) {
    if (!changedInput) return;
    const previouslyComputed = FIELDS.find((input) => input.classList.contains("is-computed"));
    changedInput.classList.remove("is-computed");

    // When a user clears an input field, also clear the previously auto-computed field
    // instead of instantly re-filling the field the user just erased.
    if (String(changedInput.value || "").trim() === "" && previouslyComputed && previouslyComputed !== changedInput) {
        isInternalUpdate = true;
        previouslyComputed.value = "";
        previouslyComputed.classList.remove("is-computed");
        isInternalUpdate = false;
        clearComputedStyles();
        updateResultText();
        updateAspectText();
        setStatus("");
        return;
    }

    const w1 = parseValue(arW1);
    const h1 = parseValue(arH1);
    const w2 = parseValue(arW2);
    const h2 = parseValue(arH2);

    const knownCount = [w1, h1, w2, h2].filter((v) => v !== null).length;
    clearComputedStyles();

    if (knownCount < 3) {
        updateResultText();
        updateAspectText();
        setStatus("Enter any 3 values to calculate the missing one.");
        return;
    }

    if (knownCount === 3) {
        if (!w1) computeFromTarget(arW1, w1, h1, w2, h2);
        else if (!h1) computeFromTarget(arH1, w1, h1, w2, h2);
        else if (!w2) computeFromTarget(arW2, w1, h1, w2, h2);
        else if (!h2) computeFromTarget(arH2, w1, h1, w2, h2);
    } else if (knownCount === 4) {
        const pairedTarget =
            changedInput === arW1 ? arH1 :
            changedInput === arH1 ? arW1 :
            changedInput === arW2 ? arH2 :
            changedInput === arH2 ? arW2 :
            null;

        // Keep user-entered fields stable by updating the prior computed field.
        if (previouslyComputed && previouslyComputed !== changedInput) {
            if (!computeFromTarget(previouslyComputed, w1, h1, w2, h2) && pairedTarget) {
                computeFromTarget(pairedTarget, w1, h1, w2, h2);
            }
        } else if (pairedTarget) {
            computeFromTarget(pairedTarget, w1, h1, w2, h2);
        }
    }

    updateResultText();
    updateAspectText();
    setStatus("Calculated missing value.", "success");
}

function applyCommonRatio(value) {
    // Clicking the already-selected preset toggles it off and resumes hover preview.
    if (selectedPresetValue === value) {
        selectedPresetValue = "";
        isInternalUpdate = true;
        arW1.value = "";
        arH1.value = "";
        arW1.classList.remove("is-computed");
        arH1.classList.remove("is-computed");
        isInternalUpdate = false;
        if (arPresetTrigger) arPresetTrigger.textContent = "Select a ratio preset";
        syncPresetButtonStates();
        updateResultText();
        updateAspectText();
        setStatus("");
        saveUserState();
        return;
    }

    const ratio = parseRatioValue(value);
    if (!ratio) return;
    const { w, h } = ratio;

    isInternalUpdate = true;
    arW1.value = String(w);
    arH1.value = String(h);
    arW2.value = "";
    arH2.value = "";
    arW1.classList.remove("is-computed");
    arH1.classList.remove("is-computed");
    arW2.classList.remove("is-computed");
    arH2.classList.remove("is-computed");
    isInternalUpdate = false;
    selectedPresetValue = value;
    const selectedPreset = PRESET_OPTIONS.find((item) => item.value === value);
    if (arPresetTrigger) arPresetTrigger.textContent = selectedPreset ? selectedPreset.label : "Select a ratio preset";
    syncPresetButtonStates();
    setSampleVisibility(true);
    updateResultText();
    updateAspectText();
    setStatus(`Ratio preset applied: ${w}:${h}`, "success");
    saveUserState();
}

function initPresetList() {
    if (arPresetButtons) {
        const optionByVal = new Map(PRESET_OPTIONS.map((o) => [o.value, o]));
        const frag = document.createDocumentFragment();
        const makeBtn = (opt) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "ar-preset-btn";
            btn.dataset.value = opt.value;
            btn.title = opt.label;
            btn.setAttribute("aria-pressed", String(opt.value === selectedPresetValue));
            btn.innerHTML = formatPresetChip(opt);
            btn.addEventListener("mouseenter", () => {
                // Stop hover preview while a ratio preset is selected.
                if (selectedPresetValue) return;
                const pair = parseRatioValue(opt.value);
                if (pair) previewPair(pair);
            });
            btn.addEventListener("click", () => applyCommonRatio(opt.value));
            return btn;
        };

        PRESET_GROUPS.forEach((group) => {
            const section = document.createElement("div");
            section.className = "ar-preset-group";
            const heading = document.createElement("div");
            heading.className = "ar-preset-group-label";
            heading.textContent = group.label;
            const row = document.createElement("div");
            row.className = "ar-preset-group-grid";
            group.values.forEach((val) => {
                const opt = optionByVal.get(val);
                if (opt) row.appendChild(makeBtn(opt));
            });
            section.appendChild(heading);
            section.appendChild(row);
            frag.appendChild(section);
        });

        arPresetButtons.innerHTML = "";
        arPresetButtons.appendChild(frag);
        arPresetButtons.addEventListener("mouseleave", () => {
            if (selectedPresetValue) return;
            restorePreviewFromInputs();
        });
        syncPresetButtonStates();
        return;
    }
    if (!arPresetList || !arPresetTrigger) return;
    const frag = document.createDocumentFragment();
    PRESET_OPTIONS.forEach((opt) => {
        const item = document.createElement("div");
        item.className = "ar-preset-item";
        item.textContent = opt.label;
        item.dataset.value = opt.value;
        item.addEventListener("mouseenter", () => {
            const idx = getPresetIndexByElement(item);
            setPresetHoverIndex(idx, true);
        });
        item.addEventListener("click", () => {
            applyCommonRatio(opt.value);
            closePresetList();
        });
        frag.appendChild(item);
    });
    arPresetList.innerHTML = "";
    arPresetList.appendChild(frag);

    arPresetList.addEventListener("mousemove", (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        const item = target.closest(".ar-preset-item");
        if (!(item instanceof HTMLElement)) return;
        const idx = getPresetIndexByElement(item);
        if (idx < 0 || idx === presetHoverIndex) return;
        setPresetHoverIndex(idx, true);
    });

    arPresetList.addEventListener("mouseleave", restorePreviewFromInputs);
    arPresetTrigger.addEventListener("click", () => {
        if (arPresetList.hidden) openPresetList();
        else closePresetList();
    });
    arPresetTrigger.addEventListener("keydown", (event) => {
        const key = event.key.toLowerCase();
        if (key === "w" || event.key === "ArrowUp") {
            event.preventDefault();
            if (arPresetList.hidden) openPresetList();
            movePresetHover(-1);
            return;
        }
        if (key === "s" || event.key === "ArrowDown") {
            event.preventDefault();
            if (arPresetList.hidden) openPresetList();
            movePresetHover(1);
            return;
        }
        if (event.key === "Enter") {
            if (!arPresetList.hidden) {
                event.preventDefault();
                applyHoveredPreset();
            }
            return;
        }
        if (event.key === "Escape" && !arPresetList.hidden) {
            event.preventDefault();
            closePresetList();
            restorePreviewFromInputs();
        }
    });
    document.addEventListener("click", (event) => {
        const target = event.target;
        if (!(target instanceof Node)) return;
        const inside = arPresetList.contains(target) || arPresetTrigger.contains(target);
        if (!inside) {
            closePresetList();
            restorePreviewFromInputs();
        }
    });
}

function clampInputValue(input) {
    // Allow users to leave any field empty without snapping back to 1.
    if (String(input.value || "").trim() === "") return;
    const min = Number(input.min || 1);
    const max = Number(input.max || Number.MAX_SAFE_INTEGER);
    const raw = Number(input.value);
    if (!Number.isFinite(raw)) {
        input.value = "";
        return;
    }
    input.value = String(Math.max(min, Math.min(max, raw)));
}

function stepInputValue(targetId, direction) {
    const input = document.getElementById(targetId);
    if (!(input instanceof HTMLInputElement)) return;
    const min = Number(input.min || 1);
    const max = Number(input.max || Number.MAX_SAFE_INTEGER);
    const step = Number(input.step || 1) || 1;
    const current = Number(input.value) || Number(input.defaultValue || min || 1);
    const delta = direction === "up" ? step : -step;
    const next = Math.max(min, Math.min(max, current + delta));

    isInternalUpdate = true;
    input.value = String(next);
    isInternalUpdate = false;
    calculateMissing(input);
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

function isTypingTarget(target) {
    if (!(target instanceof Element)) return false;
    const tag = target.tagName;
    return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable
    );
}

function handleValueShortcut(event) {
    if (event.altKey || event.metaKey || event.ctrlKey) return false;

    if (event.shiftKey) {
        if (event.code === "KeyW") {
            event.preventDefault();
            stepInputValue("arW1", "up");
            return true;
        }
        if (event.code === "KeyS") {
            event.preventDefault();
            stepInputValue("arW1", "down");
            return true;
        }
        if (event.code === "KeyE") {
            event.preventDefault();
            stepInputValue("arH1", "up");
            return true;
        }
        if (event.code === "KeyD") {
            event.preventDefault();
            stepInputValue("arH1", "down");
            return true;
        }
        return false;
    }

    if (event.code === "Numpad8") {
        event.preventDefault();
        stepInputValue("arW2", "up");
        return true;
    }
    if (event.code === "Numpad5") {
        event.preventDefault();
        stepInputValue("arW2", "down");
        return true;
    }
    if (event.code === "Numpad9") {
        event.preventDefault();
        stepInputValue("arH2", "up");
        return true;
    }
    if (event.code === "Numpad6") {
        event.preventDefault();
        stepInputValue("arH2", "down");
        return true;
    }
    return false;
}

function startStepHold(targetId, direction) {
    stepInputValue(targetId, direction);
    holdDelayTimer = setTimeout(() => {
        holdRepeatTimer = setInterval(() => {
            stepInputValue(targetId, direction);
        }, 70);
    }, 320);
}

arSwap.addEventListener("click", () => {
    arSwap.classList.remove("is-swapping");
    void arSwap.offsetWidth;
    arSwap.classList.add("is-swapping");
    if (arSwap._spinTimer) clearTimeout(arSwap._spinTimer);
    arSwap._spinTimer = setTimeout(() => {
        arSwap.classList.remove("is-swapping");
        arSwap._spinTimer = null;
    }, 480);

    isInternalUpdate = true;
    const leftW = arW1.value;
    const leftH = arH1.value;
    const leftWComp = arW1.classList.contains("is-computed");
    const leftHComp = arH1.classList.contains("is-computed");
    const rightWComp = arW2.classList.contains("is-computed");
    const rightHComp = arH2.classList.contains("is-computed");
    arW1.value = arW2.value;
    arH1.value = arH2.value;
    arW2.value = leftW;
    arH2.value = leftH;
    arW1.classList.toggle("is-computed", rightWComp);
    arH1.classList.toggle("is-computed", rightHComp);
    arW2.classList.toggle("is-computed", leftWComp);
    arH2.classList.toggle("is-computed", leftHComp);
    isInternalUpdate = false;
    updateResultText();
    updateAspectText();
    setStatus("Sides swapped.", "success");
});

if (arReset) {
    arReset.addEventListener("click", () => {
    isInternalUpdate = true;
    FIELDS.forEach((input) => {
        input.value = "";
        input.classList.remove("is-computed");
    });
    selectedPresetValue = "";
    if (arPresetTrigger) arPresetTrigger.textContent = "Select a ratio preset";
    syncPresetButtonStates();
    arRound.checked = true;
    arFitImage.checked = false;
    if (uploadedImageUrl) {
        URL.revokeObjectURL(uploadedImageUrl);
        uploadedImageUrl = "";
    }
    setPreviewImageSource(defaultSampleSrc, defaultSampleSrcset);
    if (arImageInput) arImageInput.value = "";
    isInternalUpdate = false;
    updateSampleFitMode();
    setSampleVisibility(false);
    updateResultText();
    updateAspectText();
    setStatus("Reset complete.");
    saveUserState();
    });
}

arRound.addEventListener("change", () => {
    const computed = FIELDS.find((input) => input.classList.contains("is-computed"));
    const w1 = parseValue(arW1);
    const h1 = parseValue(arH1);
    const w2 = parseValue(arW2);
    const h2 = parseValue(arH2);
    if (computed && w1 && h1 && w2 && h2) {
        computeFromTarget(computed, w1, h1, w2, h2);
        updateResultText();
        updateAspectText();
    } else if (computed) {
        calculateMissing(computed);
    } else {
        updateResultText();
    }
});

if (arShowSample) {
    arShowSample.addEventListener("click", () => {
        setSampleVisibility(!isSampleVisible());
        updateAspectText();
    });
}

if (arFitToggle && arFitImage) {
    arFitToggle.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        arFitImage.checked = !arFitImage.checked;
        updateSampleFitMode();
        saveUserState();
    });
}
arFitImage.addEventListener("change", updateSampleFitMode);
arFitImage.addEventListener("change", saveUserState);

FIELDS.forEach((input) => {
    input.addEventListener("input", () => {
        if (isInternalUpdate) return;
        if ((input === arW1 || input === arH1) && selectedPresetValue) {
            const currentKey = `${arW1.value}x${arH1.value}`;
            if (currentKey !== selectedPresetValue) {
                selectedPresetValue = "";
                if (arPresetTrigger) arPresetTrigger.textContent = "Select a ratio preset";
                syncPresetButtonStates();
            }
        }
        calculateMissing(input);
        if (input === arW1 || input === arH1) saveUserState();
    });
    input.addEventListener("blur", () => {
        clampInputValue(input);
        calculateMissing(input);
        if (input === arW1 || input === arH1) saveUserState();
    });
});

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
document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (event.ctrlKey && event.shiftKey && key === "f") {
        event.preventDefault();
        togglePreviewFullscreen();
        return;
    }
    if (isTypingTarget(event.target)) return;
    handleValueShortcut(event);
});
function initPreviewControlsAutoHide() {
    const stage = document.getElementById("arPreviewStage");
    if (!stage) return;
    let hideTimer = null;
    const HIDE_DELAY_MS = 3000;

    const showControls = (autoHideAfter) => {
        if (hideTimer) {
            clearTimeout(hideTimer);
            hideTimer = null;
        }
        stage.classList.remove("is-controls-hidden");
        if (autoHideAfter) {
            hideTimer = setTimeout(() => {
                if (stage.matches(":hover") || stage.matches(":focus-within") || stage.classList.contains("is-dragover")) {
                    return;
                }
                stage.classList.add("is-controls-hidden");
            }, HIDE_DELAY_MS);
        }
    };

    stage.addEventListener("mouseenter", () => showControls(false));
    stage.addEventListener("mouseleave", () => showControls(true));
    stage.addEventListener("dragenter", () => showControls(false));
    stage.addEventListener("touchstart", () => showControls(true), { passive: true });
    stage.addEventListener("focusin", () => showControls(false));
    stage.addEventListener("focusout", () => showControls(true));

    // Show on initial load, then auto-hide after a few seconds.
    showControls(true);
}

loadUserState();
setSampleVisibility(true);
updateSampleFitMode();
updateResultText();
updateAspectText();
window.addEventListener("resize", updateAspectText);
window.addEventListener("load", updateAspectText);
if (typeof ResizeObserver === "function") {
    const _arStageEl = document.getElementById("arPreviewStage");
    if (_arStageEl) {
        new ResizeObserver(() => updateAspectText()).observe(_arStageEl);
    }
}
document.addEventListener("fullscreenchange", updateAspectText);
document.addEventListener("webkitfullscreenchange", updateAspectText);
initPresetList();
initPresetAccordion();
initImageUpload();
initImagePan();
initPreviewControlsAutoHide();
