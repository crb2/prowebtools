const tagsForm = document.getElementById("tagsForm");
const videoUrlInput = document.getElementById("videoUrl");
const copyTagsBtn = document.getElementById("copyTagsBtn");
const tagsStatus = document.getElementById("tagsStatus");
const tagsResult = document.getElementById("tagsResult");
const tagsCount = document.getElementById("tagsCount");
const tagsList = document.getElementById("tagsList");

let currentTags = [];
let autoFetchTimer;
let lastFetchedVideoId = "";
let statusTimer = null;
let toastTimer = null;
const clearTagsBtn = document.getElementById("clearTagsBtn");
const downloadTagsBtn = document.getElementById("downloadTagsBtn");
const tagsCharCount = document.getElementById("tagsCharCount");
const tagsRawBox = document.getElementById("tagsRawBox");

function ensureYtToast() {
    if (!document.getElementById("pwt-yt-toast-style")) {
        const st = document.createElement("style");
        st.id = "pwt-yt-toast-style";
        st.textContent = `
#pwtYtToast {
    position: fixed;
    left: 50%;
    bottom: max(20px, calc(env(safe-area-inset-bottom, 0px) + 16px));
    transform: translate(-50%, 10px);
    z-index: 20000;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    max-width: calc(100vw - 32px);
    padding: 9px 16px;
    border-radius: 999px;
    border: 1px solid #303030;
    background: #141414;
    color: #F1F1F1;
    font-family: inherit;
    font-size: 0.84rem;
    font-weight: 600;
    line-height: 1.2;
    box-shadow: none !important;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.18s ease, transform 0.18s ease;
    box-sizing: border-box;
}
#pwtYtToast.is-open {
    opacity: 1;
    transform: translate(-50%, 0);
}
#pwtYtToast.is-success svg {
    color: #22C55E;
}
#pwtYtToast.is-error svg {
    color: #EF4444;
}
#pwtYtToast span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
html[data-theme="light"] #pwtYtToast,
[data-theme="light"] #pwtYtToast {
    background: #FFFFFF;
    border-color: #D4D4D4;
    color: #0F0F0F;
}
html[data-theme="light"] #pwtYtToast.is-success svg,
[data-theme="light"] #pwtYtToast.is-success svg {
    color: #16A34A;
}
html[data-theme="light"] #pwtYtToast.is-error svg,
[data-theme="light"] #pwtYtToast.is-error svg {
    color: #DC2626;
}
`;
        document.head.appendChild(st);
    }
    let toast = document.getElementById("pwtYtToast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "pwtYtToast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        document.body.appendChild(toast);
    }
    return toast;
}

function showYtToast(message, isError = false) {
    if (!message) return;
    const toast = ensureYtToast();
    if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
    }
    const iconSvg = isError
        ? '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>'
        : '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
    toast.innerHTML = iconSvg + "<span></span>";
    toast.querySelector("span").textContent = message;
    toast.className = isError ? "is-error" : "is-success";
    void toast.offsetWidth;
    toast.classList.add("is-open");
    toastTimer = setTimeout(() => {
        toast.classList.remove("is-open");
        toastTimer = null;
    }, 2400);
}

function setTagsStatus(message, isError = false, isSuccess = false) {
    if (statusTimer) {
        clearTimeout(statusTimer);
        statusTimer = null;
    }
    if (message && isSuccess) {
        tagsStatus.textContent = "";
        tagsStatus.style.color = "";
        tagsStatus.className = "yt-tags-status";
        showYtToast(message, false);
        return;
    }
    tagsStatus.textContent = message || "";
    tagsStatus.style.color = "";
    tagsStatus.className = "yt-tags-status" + (isError ? " is-error" : "");
}

function extractVideoId(input) {
    const raw = input.trim();
    if (!raw) {
        return "";
    }

    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) {
        return raw;
    }

    let parsed;
    try {
        parsed = new URL(raw);
    } catch {
        return "";
    }

    const host = parsed.hostname.replace(/^www\./i, "");
    if (host === "youtu.be") {
        return parsed.pathname.split("/").filter(Boolean)[0] || "";
    }

    if (host.endsWith("youtube.com")) {
        const queryId = parsed.searchParams.get("v");
        if (queryId) {
            return queryId;
        }

        const parts = parsed.pathname.split("/").filter(Boolean);
        const marker = ["shorts", "embed", "live"].find((item) => parts.includes(item));
        if (marker) {
            const index = parts.indexOf(marker);
            return parts[index + 1] || "";
        }
    }

    return "";
}

async function fetchWithTimeout(url, timeoutMs = 6500) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const response = await fetch(url, { signal: controller.signal });
        return response;
    } finally {
        clearTimeout(timeout);
    }
}

const LIVE_INSTANCES_CACHE_KEY = "pwt_yt_live_hosts_v1";
const LIVE_INSTANCES_TTL_MS = 15 * 60 * 1000;
const FALLBACK_API_HOSTS = [
    "yt.chocolatemoo53.com",
    "inv.nadeko.net",
    "invidious.nerdvpn.de"
];

async function getLiveApiHosts() {
    try {
        const raw = sessionStorage.getItem(LIVE_INSTANCES_CACHE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.hosts) && parsed.hosts.length && (Date.now() - parsed.ts) < LIVE_INSTANCES_TTL_MS) {
                return parsed.hosts;
            }
        }
    } catch (_) {}

    try {
        const res = await fetchWithTimeout("https://api.invidious.io/instances.json?sort_by=type,health", 3500);
        if (res.ok) {
            const arr = await res.json();
            if (Array.isArray(arr)) {
                const live = arr
                    .filter((entry) => entry && typeof entry[0] === "string" && entry[1]?.api && entry[1]?.type === "https")
                    .map((entry) => entry[0])
                    .slice(0, 6);
                const merged = Array.from(new Set([...live, ...FALLBACK_API_HOSTS]));
                try {
                    sessionStorage.setItem(LIVE_INSTANCES_CACHE_KEY, JSON.stringify({ ts: Date.now(), hosts: merged }));
                } catch (_) {}
                return merged;
            }
        }
    } catch (_) {}

    return FALLBACK_API_HOSTS.slice();
}

function extractTagsFromJson(data) {
    const candidates = [];
    if (Array.isArray(data?.items?.[0]?.snippet?.tags)) candidates.push(...data.items[0].snippet.tags);
    if (Array.isArray(data?.tags)) candidates.push(...data.tags);
    if (Array.isArray(data?.keywords)) candidates.push(...data.keywords);
    if (typeof data?.keywords === "string") candidates.push(...data.keywords.split(","));
    return Array.from(new Set(
        candidates
            .map((item) => (typeof item === "string" ? item.trim() : ""))
            .filter(Boolean)
    ));
}

async function fetchTagsFromSingleEndpoint(endpoint, timeoutMs = 5000) {
    const response = await fetchWithTimeout(endpoint, timeoutMs);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const tags = extractTagsFromJson(data);
    if (!tags.length) throw new Error("No tags in response");
    return tags;
}

async function fetchTagsFromApi(videoId) {
    const hosts = await getLiveApiHosts();
    const endpoints = hosts.map((host) => `https://${host}/api/v1/videos/${encodeURIComponent(videoId)}?fields=keywords,tags`);
    // Race all live endpoints in parallel so the fastest valid response wins immediately
    try {
        return await Promise.any(endpoints.map((ep) => fetchTagsFromSingleEndpoint(ep, 5000)));
    } catch {
        return [];
    }
}

async function fetchTextFromAnySource(url) {
    const cleaned = url.replace(/^https?:\/\//i, "");
    const sources = [
        `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
        `https://r.jina.ai/http://${cleaned}`,
        `https://corsproxy.io/?${encodeURIComponent(url)}`
    ];
    return Promise.any(sources.map(async (sourceUrl) => {
        const response = await fetchWithTimeout(sourceUrl, 4500);
        if (!response.ok) throw new Error(`source ${response.status}`);
        const text = await response.text();
        if (!text || text.length < 30) throw new Error("empty response");
        return text;
    }));
}

function parseTagsFromHtml(html) {
    const tags = [];
    const keywordArrayMatch = html.match(/"keywords":(\[[^\]]*\])/) || html.match(/\\"keywords\\":(\[[^\]]*\])/);
    if (keywordArrayMatch?.[1]) {
        try {
            const parsed = JSON.parse(keywordArrayMatch[1].replace(/\\"/g, "\""));
            if (Array.isArray(parsed)) {
                parsed.forEach((item) => {
                    if (typeof item === "string" && item.trim()) tags.push(item.trim());
                });
            }
        } catch {}
    }
    if (!tags.length) {
        const metaMatch = html.match(/<meta\s+name=["']keywords["']\s+content=["']([^"']*)["']/i);
        if (metaMatch?.[1]) {
            metaMatch[1].split(",").map((item) => item.trim()).filter(Boolean).forEach((item) => tags.push(item));
        }
    }
    if (!tags.length) {
        const jsonLdStringMatch = html.match(/"keywords":"([^"]+)"/i);
        if (jsonLdStringMatch?.[1]) {
            jsonLdStringMatch[1].split(",").map((item) => item.trim()).filter(Boolean).forEach((item) => tags.push(item));
        }
    }
    return Array.from(new Set(tags));
}

function renderTags(tags) {
    tagsList.innerHTML = "";
    tags.forEach((tag) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "tag-chip";
        chip.textContent = tag;
        chip.title = "Click to copy tag";
        chip.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(tag);
                chip.classList.add("is-copied");
                showYtToast(`Copied "${tag}".`, false);
                setTimeout(() => chip.classList.remove("is-copied"), 1100);
            } catch (_) {
                showYtToast("Clipboard copy blocked.", true);
            }
        });
        tagsList.appendChild(chip);
    });
    const joined = tags.join(", ");
    if (tagsRawBox) tagsRawBox.textContent = joined;
    if (tagsCharCount) {
        const len = joined.length;
        tagsCharCount.textContent = `${len} / 500 chars`;
        tagsCharCount.className = "yt-tags-chars" + (len > 500 ? " is-over" : (len >= 400 ? " is-near" : ""));
    }
    if (copyTagsBtn) copyTagsBtn.disabled = !tags.length;
    if (downloadTagsBtn) downloadTagsBtn.disabled = !tags.length;
}

function clearTags() {
    currentTags = [];
    tagsCount.textContent = "";
    tagsList.innerHTML = "";
    if (tagsRawBox) tagsRawBox.textContent = "";
    if (tagsCharCount) {
        tagsCharCount.textContent = "";
        tagsCharCount.className = "yt-tags-chars";
    }
    if (copyTagsBtn) copyTagsBtn.disabled = true;
    if (downloadTagsBtn) downloadTagsBtn.disabled = true;
    tagsResult.classList.add("hidden");
}

async function fetchTagsForCurrentInput(showInvalidError = false) {
    const videoId = extractVideoId(videoUrlInput.value);
    if (!videoId || videoId.length !== 11) {
        clearTags();
        if (showInvalidError) {
            setTagsStatus("Please enter a valid YouTube video URL or 11-character video ID.", true);
        } else if (!videoUrlInput.value.trim()) {
            setTagsStatus("");
        }
        lastFetchedVideoId = "";
        return;
    }

    if (lastFetchedVideoId === videoId) {
        return;
    }

    lastFetchedVideoId = videoId;
    setTagsStatus("Fetching tags...");
    try {
        let tags = [];

        if (!tags.length) {
            try {
                tags = await fetchTagsFromApi(videoId);
            } catch {
                tags = [];
            }
        }

        if (!tags.length) {
            const html = await fetchTextFromAnySource(`https://www.youtube.com/watch?v=${videoId}`);
            tags = parseTagsFromHtml(html);
        }

        if (!tags.length) {
            clearTags();
            setTagsStatus("No tags found or tags are hidden by source restrictions.", true);
            lastFetchedVideoId = "";
            return;
        }

        currentTags = tags;
        renderTags(tags);
        tagsCount.textContent = tags.length === 1 ? "1 tag" : `${tags.length} tags`;
        tagsResult.classList.remove("hidden");
        saveTagsCache(videoId, tags);
        setTagsStatus(`Extracted ${tags.length} ${tags.length === 1 ? "tag" : "tags"}.`, false, true);
    } catch {
        clearTags();
        setTagsStatus("Failed to fetch tags. Try another video URL.", true);
        lastFetchedVideoId = "";
    }
}

tagsForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    await fetchTagsForCurrentInput(true);
});

copyTagsBtn.addEventListener("click", async () => {
    if (!currentTags.length) {
        setTagsStatus("No tags to copy yet.", true);
        return;
    }

    const text = currentTags.join(", ");
    try {
        await navigator.clipboard.writeText(text);
        showYtToast(`Copied ${currentTags.length} tags to clipboard.`, false);
    } catch {
        showYtToast("Clipboard copy blocked. Copy manually from tags list.", true);
    }
});

if (downloadTagsBtn) {
    downloadTagsBtn.addEventListener("click", () => {
        if (!currentTags.length) {
            setTagsStatus("No tags to download yet.", true);
            return;
        }
        const blob = new Blob([currentTags.join(", ")], { type: "text/plain" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "youtube-tags.txt";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        showYtToast("Tags downloaded as TXT.", false);
    });
}

const SAVED_URL_KEY = "pwt_yt_tags_url_v1";
const SAVED_TAGS_KEY = "pwt_yt_tags_cache_v1";

function saveUrl(val) {
    try {
        const trimmed = (val || "").trim();
        if (trimmed) localStorage.setItem(SAVED_URL_KEY, trimmed);
        else {
            localStorage.removeItem(SAVED_URL_KEY);
            localStorage.removeItem(SAVED_TAGS_KEY);
        }
    } catch (_) {}
}

function saveTagsCache(videoId, tags) {
    try {
        if (videoId && Array.isArray(tags) && tags.length) {
            localStorage.setItem(SAVED_TAGS_KEY, JSON.stringify({ videoId, tags }));
        } else {
            localStorage.removeItem(SAVED_TAGS_KEY);
        }
    } catch (_) {}
}

function syncClearBtnVisibility() {
    if (!clearTagsBtn) return;
    clearTagsBtn.hidden = !videoUrlInput.value.length;
}

if (clearTagsBtn) {
    clearTagsBtn.addEventListener("click", () => {
        const clearedId = extractVideoId(videoUrlInput.value);
        if (clearedId) lastAutoPastedId = clearedId;
        videoUrlInput.value = "";
        saveUrl("");
        syncClearBtnVisibility();
        lastFetchedVideoId = "";
        clearTags();
        setTagsStatus("");
        videoUrlInput.focus();
    });
}
syncClearBtnVisibility();

let lastAutoPastedId = "";
let clipboardCheckInFlight = false;

async function tryAutoPasteFromClipboard(allowPrompt = false) {
    if (clipboardCheckInFlight) return;
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== "function") return;
    if (videoUrlInput.value.trim()) return;

    if (!allowPrompt && navigator.permissions && typeof navigator.permissions.query === "function") {
        try {
            const perm = await navigator.permissions.query({ name: "clipboard-read" });
            if (perm.state !== "granted") return;
        } catch (_) {
            return;
        }
    } else if (!allowPrompt) {
        return;
    }

    clipboardCheckInFlight = true;
    try {
        const raw = (await navigator.clipboard.readText() || "").trim();
        if (!raw) return;
        const videoId = extractVideoId(raw);
        if (!videoId || videoId.length !== 11) return;
        if (videoId === lastAutoPastedId || videoId === lastFetchedVideoId) return;
        if (videoUrlInput.value.trim()) return;

        lastAutoPastedId = videoId;
        videoUrlInput.value = raw;
        saveUrl(raw);
        syncClearBtnVisibility();
        await fetchTagsForCurrentInput(false);
    } catch (_) {
        // Silently ignore if browser blocks clipboard access
    } finally {
        clipboardCheckInFlight = false;
    }
}

window.addEventListener("focus", () => {
    tryAutoPasteFromClipboard(false);
});
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
        tryAutoPasteFromClipboard(false);
    }
});
videoUrlInput.addEventListener("click", () => {
    tryAutoPasteFromClipboard(true);
});
if (copyTagsBtn) copyTagsBtn.disabled = true;
if (downloadTagsBtn) downloadTagsBtn.disabled = true;

// Restore saved URL & cached tags on reload / reopen
(function restoreSavedState() {
    let savedUrl = "";
    try { savedUrl = (localStorage.getItem(SAVED_URL_KEY) || "").trim(); } catch (_) {}
    if (!savedUrl) {
        tryAutoPasteFromClipboard(false);
        return;
    }
    videoUrlInput.value = savedUrl;
    syncClearBtnVisibility();
    const vid = extractVideoId(savedUrl);
    if (!vid || vid.length !== 11) return;
    let restored = false;
    try {
        const cached = JSON.parse(localStorage.getItem(SAVED_TAGS_KEY) || "null");
        if (cached && cached.videoId === vid && Array.isArray(cached.tags) && cached.tags.length) {
            currentTags = cached.tags;
            lastFetchedVideoId = vid;
            renderTags(cached.tags);
            tagsCount.textContent = cached.tags.length === 1 ? "1 tag" : `${cached.tags.length} tags`;
            tagsResult.classList.remove("hidden");
            restored = true;
        }
    } catch (_) {}
    if (!restored) fetchTagsForCurrentInput(false);
})();

videoUrlInput.addEventListener("input", () => {
    saveUrl(videoUrlInput.value);
    syncClearBtnVisibility();
    clearTimeout(autoFetchTimer);
    autoFetchTimer = setTimeout(() => {
        fetchTagsForCurrentInput(false);
    }, 300);
});

videoUrlInput.addEventListener("paste", () => {
    setTimeout(() => {
        saveUrl(videoUrlInput.value);
        syncClearBtnVisibility();
        fetchTagsForCurrentInput(false);
    }, 0);
});
