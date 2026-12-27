(function () {
  const mergeFiles = document.getElementById("mergeFiles");
  const mergeDrop = document.getElementById("mergeDrop");
  const mergeList = document.getElementById("mergeList");
  const mergeRunBtn = document.getElementById("mergeRunBtn");
  const mergeDownloadBtn = document.getElementById("mergeDownloadBtn");
  const mergeStatus = document.getElementById("mergeStatus");

  const videoShell = document.getElementById("mergeVideoPreviewShell");
  const ambientCanvas = document.getElementById("vmAmbientCanvas");
  const innerAmbientCanvas = document.getElementById("vmInnerAmbientCanvas");
  const videoEl = document.getElementById("mergeVideo");
  const videoTitle = document.getElementById("vmVideoTitle");
  const videoCloseBtn = document.getElementById("vmVideoCloseBtn");
  const videoPlayBtn = document.getElementById("vmVideoPlayBtn");
  const videoMuteBtn = document.getElementById("vmVideoMuteBtn");
  const videoVolume = document.getElementById("vmVideoVolume");
  const videoSeek = document.getElementById("vmVideoSeek");
  const videoTime = document.getElementById("vmVideoTime");
  const videoLoopBtn = document.getElementById("vmVideoLoopBtn");
  const videoAmbientBtn = document.getElementById("vmVideoAmbientBtn");
  const videoFsBtn = document.getElementById("vmVideoFsBtn");

  const trimPanel = document.getElementById("vmTrimPanel");
  const trimTitle = document.getElementById("vmTrimTitle");
  const trimLength = document.getElementById("vmTrimLength");
  const trimResetBtn = document.getElementById("vmTrimResetBtn");
  const trimStartInput = document.getElementById("vmTrimStartInput");
  const trimEndInput = document.getElementById("vmTrimEndInput");
  const trimStartSlider = document.getElementById("vmTrimStartSlider");
  const trimEndSlider = document.getElementById("vmTrimEndSlider");
  const setStartBtn = document.getElementById("vmSetStartBtn");
  const setEndBtn = document.getElementById("vmSetEndBtn");

  const queueSection = document.getElementById("vmQueueSection");
  const queueCount = document.getElementById("vmQueueCount");
  const addMoreBtn = document.getElementById("vmAddMoreBtn");
  const clearBtn = document.getElementById("vmClearBtn");
  const actionsRow = document.getElementById("vmActionsRow");

  const VP_PLAY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
  const VP_PAUSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause"><rect width="4" height="16" x="6" y="4"/><rect width="4" height="16" x="14" y="4"/></svg>`;
  const VOL_2_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  const VOL_1_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-1"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  const VOL_X_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-x"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>`;
  const FS_ENTER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`;
  const FS_EXIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>`;
  const GRIP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="5" r="1.8"/><circle cx="15" cy="5" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="19" r="1.8"/><circle cx="15" cy="19" r="1.8"/></svg>`;
  const FILM_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="2.18"/><line x1="7" x2="7" y1="2" y2="22"/><line x1="17" x2="17" y1="2" y2="22"/><line x1="2" x2="22" y1="12" y2="12"/></svg>`;
  const CLOSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

  const VM_SETTINGS_KEY = "pwt_merge_settings";
  const VM_DB_NAME = "pwt_merge_db";
  const VM_STORE = "clips";

  /** @type {Array<{id:string, file:File, url:string, name:string, duration:number, width:number, height:number, trimStart:number, trimEnd:number, thumbUrl:string}>} */
  let clips = [];
  let activeId = "";
  let mergeOutputBlob = null;
  let mergeLastExportKey = "";
  let videoMuted = false;
  let videoLastVol = 1;
  let videoAmbientOn = true;
  let videoAmbientTimer = null;
  let videoHideTimer = null;
  let activeJob = null;
  let vmIsRestoring = false;
  let vmPendingTime = 0;
  let lastSavedTimeTs = 0;
  let draggedIdx = null;
  let dropInsertBeforeIdx = null;

  function uid() {
    return `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function cleanDisplayName(name) {
    if (window.pwtCleanFileName) return window.pwtCleanFileName(name);
    return String(name || "").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_+/g, " ").replace(/\s+/g, " ").trim();
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
    return `${m}:${String(r).padStart(2, "0")}`;
  }

  function fmtFfmpegTime(sec) {
    const s = Math.max(0, Number.isFinite(sec) ? sec : 0);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s - h * 3600 - m * 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${r.toFixed(3).padStart(6, "0")}`;
  }

  function parseTimeStr(raw) {
    const s = String(raw || "").trim();
    if (!s) return NaN;
    if (/^\d+(?:\.\d+)?$/.test(s)) return Number(s);
    const parts = s.split(":").map((p) => Number(p));
    if (parts.some((n) => !Number.isFinite(n) || n < 0)) return NaN;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return NaN;
  }

  function setRangeProgress(el) {
    if (!el) return;
    const min = Number.isFinite(Number(el.min)) ? Number(el.min) : 0;
    const max = Number.isFinite(Number(el.max)) ? Number(el.max) : 100;
    const val = Number.isFinite(Number(el.value)) ? Number(el.value) : min;
    const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
    el.style.setProperty("--progress", `${pct}%`);
  }

  function getVolSvg(vol, muted) {
    if (muted || !(vol > 0)) return VOL_X_SVG;
    return vol < 0.5 ? VOL_1_SVG : VOL_2_SVG;
  }

  function mergeSetStatus(message, mode = "loading") {
    if (!mergeStatus) return;
    mergeStatus.textContent = message;
    if (mode === "error") mergeStatus.style.color = "#ef4444";
    else if (mode === "success") mergeStatus.style.color = "#22c55e";
    else mergeStatus.style.color = "";
  }

  function getActiveClip() {
    return clips.find((c) => c.id === activeId) || clips[0] || null;
  }

  function isClipTrimmed(clip) {
    if (!clip || !(clip.duration > 0)) return false;
    return clip.trimStart > 0.1 || clip.trimEnd < clip.duration - 0.1;
  }

  function invalidateExport() {
    mergeOutputBlob = null;
    mergeLastExportKey = "";
    if (mergeDownloadBtn) mergeDownloadBtn.classList.add("hidden");
  }

  // --- Persistence ---
  function readSettings() {
    try {
      const p = JSON.parse(localStorage.getItem(VM_SETTINGS_KEY) || "{}");
      return p && typeof p === "object" ? p : {};
    } catch (_) {
      return {};
    }
  }

  function writeSettings(patch) {
    try {
      const cur = readSettings();
      Object.assign(cur, patch);
      localStorage.setItem(VM_SETTINGS_KEY, JSON.stringify(cur));
    } catch (_) {}
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") { reject(new Error("no idb")); return; }
      const req = indexedDB.open(VM_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(VM_STORE)) db.createObjectStore(VM_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("idb error"));
    });
  }

  async function saveQueueToDb() {
    if (vmIsRestoring) return;
    try {
      const payload = clips.map((c) => ({
        id: c.id,
        file: c.file,
        name: c.name,
        duration: c.duration,
        width: c.width,
        height: c.height,
        trimStart: c.trimStart,
        trimEnd: c.trimEnd
      }));
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(VM_STORE, "readwrite");
        if (payload.length) tx.objectStore(VM_STORE).put(payload, "queue");
        else tx.objectStore(VM_STORE).delete("queue");
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
      db.close();
      writeSettings({ activeId });
    } catch (_) {}
  }

  async function loadQueueFromDb() {
    try {
      const db = await openDb();
      const rec = await new Promise((resolve, reject) => {
        const tx = db.transaction(VM_STORE, "readonly");
        const r = tx.objectStore(VM_STORE).get("queue");
        r.onsuccess = () => resolve(r.result || null);
        r.onerror = () => reject(r.error);
      });
      db.close();
      return Array.isArray(rec) ? rec : [];
    } catch (_) {
      return [];
    }
  }

  function savePlaybackTime(force = false) {
    if (vmIsRestoring || !getActiveClip() || !videoEl || !videoEl.src) return;
    const now = performance.now();
    if (!force && now - lastSavedTimeTs < 900) return;
    lastSavedTimeTs = now;
    const cur = Number(videoEl.currentTime) || 0;
    if (vmPendingTime > 0 && cur <= 0) return;
    writeSettings({ videoTime: Math.max(0, cur) });
  }

  // --- Probe duration & capture thumbnail for each added clip ---
  function probeClipMeta(clip) {
    return new Promise((resolve) => {
      const v = document.createElement("video");
      v.preload = "metadata";
      v.muted = true;
      v.playsInline = true;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        v.removeAttribute("src");
        try { v.load(); } catch (_) {}
        resolve();
      };
      const timer = setTimeout(finish, 5000);
      v.onloadedmetadata = () => {
        const dur = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 0;
        if (dur > 0) {
          clip.duration = dur;
          clip.width = Number(v.videoWidth) || 0;
          clip.height = Number(v.videoHeight) || 0;
          if (!clip.trimEnd || clip.trimEnd > dur) clip.trimEnd = dur;
          if (clip.trimStart >= clip.trimEnd) clip.trimStart = 0;
        }
        try { v.currentTime = Math.min(1, dur * 0.15); } catch (_) { clearTimeout(timer); finish(); }
      };
      v.onseeked = () => {
        try {
          if (v.videoWidth && v.videoHeight) {
            const c = document.createElement("canvas");
            c.width = 96;
            c.height = 60;
            const ctx = c.getContext("2d");
            ctx.drawImage(v, 0, 0, 96, 60);
            clip.thumbUrl = c.toDataURL("image/jpeg", 0.7);
          }
        } catch (_) {}
        clearTimeout(timer);
        finish();
      };
      v.onerror = () => { clearTimeout(timer); finish(); };
      v.src = clip.url;
    });
  }

  // --- Video Player Ambient & Controls ---
  function clearVideoHideTimer() {
    if (videoHideTimer) { clearTimeout(videoHideTimer); videoHideTimer = null; }
  }

  function showVideoControls() {
    if (!videoShell) return;
    videoShell.classList.remove("vp-controls-hidden");
    clearVideoHideTimer();
    if (!videoEl || videoEl.paused || videoEl.ended) return;
    videoHideTimer = setTimeout(() => {
      if (videoEl && !videoEl.paused && !videoEl.ended) {
        videoShell.classList.add("vp-controls-hidden");
      }
    }, 2500);
  }

  function stopVideoAmbient() {
    if (videoAmbientTimer) { clearInterval(videoAmbientTimer); videoAmbientTimer = null; }
  }

  function drawVideoAmbient(force = false) {
    if (!videoAmbientOn || !videoEl || !videoEl.videoWidth || !videoEl.videoHeight) return;
    if (!force && (videoEl.paused || videoEl.ended)) return;
    try {
      if (ambientCanvas) {
        const ctx = ambientCanvas.getContext("2d");
        if (ctx) { ctx.drawImage(videoEl, 0, 0, ambientCanvas.width, ambientCanvas.height); ambientCanvas.classList.add("is-active"); }
      }
      if (innerAmbientCanvas) {
        const ictx = innerAmbientCanvas.getContext("2d");
        if (ictx) { ictx.drawImage(videoEl, 0, 0, innerAmbientCanvas.width, innerAmbientCanvas.height); innerAmbientCanvas.classList.add("is-active"); }
      }
    } catch (_) {}
  }

  function syncVideoAmbient() {
    stopVideoAmbient();
    if (!videoShell) return;
    const active = Boolean(videoAmbientOn && videoEl && videoEl.src && !videoShell.classList.contains("hidden"));
    videoShell.classList.toggle("has-ambient-on", active);
    if (!active) {
      if (ambientCanvas) ambientCanvas.classList.remove("is-active");
      if (innerAmbientCanvas) innerAmbientCanvas.classList.remove("is-active");
      return;
    }
    drawVideoAmbient(true);
    videoAmbientTimer = setInterval(() => drawVideoAmbient(false), 120);
  }

  // --- Trim Panel Sync ---
  function syncTrimPanel() {
    const clip = getActiveClip();
    if (!clip || !trimPanel) {
      if (trimPanel) trimPanel.classList.add("hidden");
      return;
    }
    const idx = clips.findIndex((c) => c.id === clip.id);
    const dur = clip.duration > 0 ? clip.duration : 0;
    const start = Math.max(0, Math.min(dur || 0, clip.trimStart || 0));
    const end = dur > 0 ? Math.max(start + 0.1, Math.min(dur, clip.trimEnd || dur)) : 0;

    trimPanel.classList.remove("hidden");
    if (trimTitle) trimTitle.textContent = `Trim Clip #${idx + 1}: ${clip.name}`;
    if (trimLength) trimLength.textContent = `Length: ${fmtTime(Math.max(0, end - start))}`;
    if (trimStartInput) trimStartInput.value = fmtTime(start);
    if (trimEndInput) trimEndInput.value = fmtTime(end);
    if (trimStartSlider) {
      trimStartSlider.max = String(Math.max(1, dur));
      trimStartSlider.value = String(start);
      setRangeProgress(trimStartSlider);
    }
    if (trimEndSlider) {
      trimEndSlider.max = String(Math.max(1, dur));
      trimEndSlider.value = String(dur > 0 ? end : 1);
      setRangeProgress(trimEndSlider);
    }
  }

  function applyTrimToActive(nextStart, nextEnd, seekTo = null) {
    const clip = getActiveClip();
    if (!clip || !(clip.duration > 0)) return;
    const dur = clip.duration;
    let s = Math.max(0, Math.min(dur - 0.1, Number.isFinite(nextStart) ? nextStart : clip.trimStart));
    let e = Math.max(s + 0.1, Math.min(dur, Number.isFinite(nextEnd) ? nextEnd : clip.trimEnd));
    clip.trimStart = Math.round(s * 10) / 10;
    clip.trimEnd = Math.round(e * 10) / 10;
    if (seekTo !== null && videoEl && videoEl.src) {
      try { videoEl.currentTime = Math.max(0, Math.min(dur, seekTo)); } catch (_) {}
    }
    invalidateExport();
    syncTrimPanel();
    renderMergeList();
    void saveQueueToDb();
  }

  // --- Visibility & Active Clip Loader ---
  function syncVisibility() {
    const hasClips = clips.length > 0;
    if (mergeDrop) mergeDrop.classList.toggle("hidden", hasClips);
    if (videoShell) videoShell.classList.toggle("hidden", !hasClips);
    if (trimPanel) trimPanel.classList.toggle("hidden", !hasClips);
    if (queueSection) queueSection.classList.toggle("hidden", !hasClips);
    if (actionsRow) actionsRow.classList.toggle("hidden", !hasClips);
    if (!hasClips) {
      clearVideoHideTimer();
      stopVideoAmbient();
      if (ambientCanvas) ambientCanvas.classList.remove("is-active");
      if (innerAmbientCanvas) innerAmbientCanvas.classList.remove("is-active");
    }
  }

  function selectClip(id, { autoPlay = false, isRestore = false } = {}) {
    const clip = clips.find((c) => c.id === id) || clips[0];
    if (!clip) {
      activeId = "";
      if (videoEl) { videoEl.pause(); videoEl.removeAttribute("src"); videoEl.load(); }
      syncVisibility();
      return;
    }
    const changed = activeId !== clip.id || !videoEl.src || videoEl.src !== clip.url;
    activeId = clip.id;
    writeSettings({ activeId });
    syncVisibility();

    if (videoTitle) videoTitle.textContent = clip.name;
    if (changed && videoEl) {
      videoEl.src = clip.url;
      videoEl.muted = videoMuted;
      videoEl.volume = videoMuted ? 0 : videoLastVol;
      if (videoVolume) { videoVolume.value = String(videoEl.volume); setRangeProgress(videoVolume); }
      if (!isRestore) vmPendingTime = 0;
      if (videoSeek) { videoSeek.value = "0"; setRangeProgress(videoSeek); }
      if (videoTime) videoTime.textContent = `0:00 / ${fmtTime(clip.duration || 0)}`;
      if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PLAY_SVG;
      syncVideoAmbient();
      showVideoControls();
    }
    if (autoPlay && videoEl) {
      videoEl.play().catch(() => {});
    }
    syncTrimPanel();
    renderMergeList();
  }

  // --- Rearrangeable Playlist Rendering (mouse + touch drag) ---
  function clearDropIndicators() {
    mergeList.querySelectorAll(".vm-item").forEach((el) => {
      el.classList.remove("drop-before", "drop-after", "is-dragging");
    });
  }

  function reorderClips(fromIdx, insertBeforeIdx) {
    if (fromIdx === null || insertBeforeIdx === null || fromIdx < 0 || fromIdx >= clips.length) return;
    let target = Math.max(0, Math.min(clips.length, insertBeforeIdx));
    if (target === fromIdx || target === fromIdx + 1) return;
    const [moved] = clips.splice(fromIdx, 1);
    if (fromIdx < target) target -= 1;
    clips.splice(target, 0, moved);
    invalidateExport();
    syncTrimPanel();
    renderMergeList();
    void saveQueueToDb();
  }

  function renderMergeList() {
    if (!mergeList) return;
    mergeList.textContent = "";
    if (queueCount) queueCount.textContent = `${clips.length} video${clips.length === 1 ? "" : "s"}`;

    clips.forEach((clip, idx) => {
      const li = document.createElement("li");
      li.className = "vm-item" + (clip.id === activeId ? " is-active" : "");
      li.dataset.idx = String(idx);
      li.draggable = true;

      const handle = document.createElement("span");
      handle.className = "vm-drag-handle";
      handle.title = "Drag to reorder";
      handle.setAttribute("aria-label", "Drag to reorder");
      handle.innerHTML = GRIP_SVG;

      const num = document.createElement("span");
      num.className = "vm-item-num";
      num.textContent = String(idx + 1);

      const thumb = document.createElement("span");
      thumb.className = "vm-thumb";
      if (clip.thumbUrl) {
        const img = document.createElement("img");
        img.src = clip.thumbUrl;
        img.alt = "";
        thumb.appendChild(img);
      } else {
        thumb.innerHTML = FILM_SVG;
      }

      const info = document.createElement("div");
      info.className = "vm-item-info";
      const title = document.createElement("span");
      title.className = "vm-item-title";
      title.textContent = clip.name;
      const meta = document.createElement("span");
      const trimmed = isClipTrimmed(clip);
      meta.className = "vm-item-meta" + (trimmed ? " is-trimmed" : "");
      meta.textContent = trimmed
        ? `Trimmed: ${fmtTime(clip.trimStart)} – ${fmtTime(clip.trimEnd)} (${fmtTime(clip.trimEnd - clip.trimStart)})`
        : (clip.duration > 0 ? fmtTime(clip.duration) : "Loading...");
      info.appendChild(title);
      info.appendChild(meta);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "vm-item-remove";
      removeBtn.title = "Remove video";
      removeBtn.setAttribute("aria-label", `Remove ${clip.name}`);
      removeBtn.innerHTML = CLOSE_SVG;
      removeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        removeClipAt(idx);
      });

      // Click to select & preview
      li.addEventListener("click", (e) => {
        if (e.target.closest(".vm-item-remove") || e.target.closest(".vm-drag-handle")) return;
        selectClip(clip.id);
      });

      // Desktop HTML5 Drag & Drop
      li.addEventListener("dragstart", (e) => {
        draggedIdx = idx;
        li.classList.add("is-dragging");
        try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(idx)); } catch (_) {}
      });
      li.addEventListener("dragover", (e) => {
        if (draggedIdx === null) return;
        e.preventDefault();
        const rect = li.getBoundingClientRect();
        const before = e.clientY < rect.top + rect.height / 2;
        clearDropIndicators();
        li.classList.toggle("drop-before", before);
        li.classList.toggle("drop-after", !before);
        dropInsertBeforeIdx = before ? idx : idx + 1;
      });
      li.addEventListener("drop", (e) => {
        e.preventDefault();
        const from = draggedIdx;
        const target = dropInsertBeforeIdx;
        draggedIdx = null;
        dropInsertBeforeIdx = null;
        clearDropIndicators();
        reorderClips(from, target);
      });
      li.addEventListener("dragend", () => {
        draggedIdx = null;
        dropInsertBeforeIdx = null;
        clearDropIndicators();
      });

      // Mobile / Touch Pointer Drag on handle
      handle.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse") return;
        e.preventDefault();
        draggedIdx = idx;
        li.classList.add("is-dragging");
        try { handle.setPointerCapture(e.pointerId); } catch (_) {}
        const onMove = (me) => {
          const items = Array.from(mergeList.querySelectorAll(".vm-item"));
          clearDropIndicators();
          let chosen = null;
          for (const el of items) {
            const r = el.getBoundingClientRect();
            if (me.clientY >= r.top && me.clientY <= r.bottom) {
              const i = Number(el.dataset.idx);
              const before = me.clientY < r.top + r.height / 2;
              el.classList.toggle("drop-before", before);
              el.classList.toggle("drop-after", !before);
              chosen = before ? i : i + 1;
              break;
            }
          }
          if (chosen !== null) dropInsertBeforeIdx = chosen;
        };
        const onUp = () => {
          handle.removeEventListener("pointermove", onMove);
          handle.removeEventListener("pointerup", onUp);
          handle.removeEventListener("pointercancel", onUp);
          const from = draggedIdx;
          const target = dropInsertBeforeIdx;
          draggedIdx = null;
          dropInsertBeforeIdx = null;
          clearDropIndicators();
          reorderClips(from, target);
        };
        handle.addEventListener("pointermove", onMove);
        handle.addEventListener("pointerup", onUp);
        handle.addEventListener("pointercancel", onUp);
      });

      li.appendChild(handle);
      li.appendChild(num);
      li.appendChild(thumb);
      li.appendChild(info);
      li.appendChild(removeBtn);
      mergeList.appendChild(li);
    });
  }

  function removeClipAt(idx) {
    const removed = clips[idx];
    if (!removed) return;
    if (activeJob) { activeJob.cancel({ clearStatus: true }); activeJob = null; }
    try { URL.revokeObjectURL(removed.url); } catch (_) {}
    clips.splice(idx, 1);
    invalidateExport();
    if (!clips.length) {
      activeId = "";
      if (videoEl) { videoEl.pause(); videoEl.removeAttribute("src"); videoEl.load(); }
      mergeSetStatus("");
      writeSettings({ activeId: "", videoTime: 0 });
    } else if (removed.id === activeId) {
      const next = clips[Math.min(idx, clips.length - 1)];
      selectClip(next.id);
    }
    syncVisibility();
    syncTrimPanel();
    renderMergeList();
    void saveQueueToDb();
  }

  function clearAllClips() {
    if (activeJob) { activeJob.cancel({ clearStatus: true }); activeJob = null; }
    clips.forEach((c) => { try { URL.revokeObjectURL(c.url); } catch (_) {} });
    clips = [];
    activeId = "";
    vmPendingTime = 0;
    invalidateExport();
    if (videoEl) { videoEl.pause(); videoEl.removeAttribute("src"); videoEl.load(); }
    if (mergeFiles) mergeFiles.value = "";
    mergeSetStatus("");
    syncVisibility();
    renderMergeList();
    writeSettings({ activeId: "", videoTime: 0 });
    void saveQueueToDb();
  }

  async function addFiles(list) {
    const valid = Array.from(list || []).filter((f) => f && (f.type.startsWith("video/") || /\.(mp4|webm|mov|mkv|avi|m4v|ogv)$/i.test(f.name || "")));
    if (!valid.length) {
      mergeSetStatus("Please choose valid video files.", "error");
      return;
    }
    const hadNone = clips.length === 0;
    const added = valid.map((file) => ({
      id: uid(),
      file,
      url: URL.createObjectURL(file),
      name: cleanDisplayName(file.name) || "Video",
      duration: 0,
      width: 0,
      height: 0,
      trimStart: 0,
      trimEnd: 0,
      thumbUrl: ""
    }));
    clips.push(...added);
    invalidateExport();
    mergeSetStatus("");
    if (hadNone) selectClip(added[0].id);
    else { syncVisibility(); renderMergeList(); }

    await Promise.all(added.map((c) => probeClipMeta(c)));
    syncTrimPanel();
    renderMergeList();
    void saveQueueToDb();
  }

  // --- Video Player Events ---
  function toggleVideoPlay() {
    if (!videoEl || !videoEl.src) return;
    const clip = getActiveClip();
    if (videoEl.paused || videoEl.ended) {
      if (clip && clip.duration > 0) {
        if (videoEl.currentTime < clip.trimStart - 0.05 || videoEl.currentTime >= clip.trimEnd - 0.1) {
          videoEl.currentTime = clip.trimStart;
        }
      }
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  }
  if (videoPlayBtn) videoPlayBtn.addEventListener("click", toggleVideoPlay);
  if (videoEl) {
    videoEl.addEventListener("click", () => {
      if (window.innerWidth > 520 && videoShell && videoShell.classList.contains("vp-controls-hidden")) {
        showVideoControls();
        return;
      }
      toggleVideoPlay();
    });
    videoEl.addEventListener("loadedmetadata", () => {
      const clip = getActiveClip();
      const vw = Number(videoEl.videoWidth) || 16;
      const vh = Number(videoEl.videoHeight) || 9;
      if (videoShell) videoShell.style.setProperty("--vm-video-aspect", `${vw} / ${vh}`);
      const dur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
      if (clip && dur > 0) {
        clip.duration = dur;
        clip.width = vw;
        clip.height = vh;
        if (!clip.trimEnd || clip.trimEnd > dur) clip.trimEnd = dur;
        if (clip.trimStart >= clip.trimEnd) clip.trimStart = 0;
        syncTrimPanel();
        renderMergeList();
      }
      if (vmPendingTime > 0 && dur > 0) {
        const target = Math.min(dur - 0.1, vmPendingTime);
        vmPendingTime = 0;
        if (target > 0) videoEl.currentTime = target;
      }
      if (videoTime) videoTime.textContent = `${fmtTime(videoEl.currentTime)} / ${fmtTime(dur)}`;
      if (videoSeek) {
        videoSeek.value = dur > 0 ? String((videoEl.currentTime / dur) * 100) : "0";
        setRangeProgress(videoSeek);
      }
      drawVideoAmbient(true);
    });
    videoEl.addEventListener("play", () => {
      if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PAUSE_SVG;
      syncVideoAmbient();
      showVideoControls();
    });
    videoEl.addEventListener("pause", () => {
      if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PLAY_SVG;
      stopVideoAmbient();
      showVideoControls();
      savePlaybackTime(true);
    });
    videoEl.addEventListener("ended", () => {
      const clip = getActiveClip();
      if (!videoEl.loop && clip && clips.length > 1) {
        const idx = clips.findIndex((c) => c.id === clip.id);
        if (idx >= 0 && idx < clips.length - 1) {
          selectClip(clips[idx + 1].id, { autoPlay: true });
          return;
        }
      }
      if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PLAY_SVG;
      stopVideoAmbient();
      showVideoControls();
    });
    videoEl.addEventListener("seeked", () => {
      drawVideoAmbient(true);
      savePlaybackTime(true);
    });
    videoEl.addEventListener("timeupdate", () => {
      const clip = getActiveClip();
      const dur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
      if (clip && !videoEl.paused && clip.duration > 0 && clip.trimEnd < clip.duration - 0.1 && videoEl.currentTime >= clip.trimEnd) {
        if (videoEl.loop) {
          videoEl.currentTime = clip.trimStart;
        } else {
          const idx = clips.findIndex((c) => c.id === clip.id);
          if (idx >= 0 && idx < clips.length - 1) {
            selectClip(clips[idx + 1].id, { autoPlay: true });
            return;
          }
          videoEl.pause();
        }
      }
      if (videoSeek && !videoSeek.matches(":active") && dur > 0) {
        videoSeek.value = String((videoEl.currentTime / dur) * 100);
        setRangeProgress(videoSeek);
      }
      if (videoTime) videoTime.textContent = `${fmtTime(videoEl.currentTime)} / ${fmtTime(dur)}`;
      drawVideoAmbient(false);
      savePlaybackTime(false);
    });
  }
  if (videoShell) {
    ["mousemove", "pointermove", "pointerdown", "touchstart"].forEach((ev) => {
      videoShell.addEventListener(ev, showVideoControls, { passive: true });
    });
    videoShell.addEventListener("mouseleave", () => {
      if (videoEl && !videoEl.paused && !videoEl.ended && window.innerWidth > 520) {
        clearVideoHideTimer();
        videoShell.classList.add("vp-controls-hidden");
      }
    });
  }
  if (videoCloseBtn) {
    videoCloseBtn.addEventListener("click", () => {
      const idx = clips.findIndex((c) => c.id === activeId);
      if (idx >= 0) removeClipAt(idx);
    });
  }
  if (videoSeek) {
    videoSeek.addEventListener("input", () => {
      setRangeProgress(videoSeek);
      const dur = videoEl && Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
      if (dur > 0) {
        videoEl.currentTime = (Number(videoSeek.value) / 100) * dur;
        if (videoTime) videoTime.textContent = `${fmtTime(videoEl.currentTime)} / ${fmtTime(dur)}`;
      }
      showVideoControls();
    });
  }
  if (videoMuteBtn) {
    videoMuteBtn.addEventListener("click", () => {
      videoMuted = !videoMuted;
      const v = videoMuted ? 0 : (videoLastVol > 0 ? videoLastVol : 1);
      if (videoEl) { videoEl.muted = videoMuted; videoEl.volume = v; }
      if (videoVolume) { videoVolume.value = String(v); setRangeProgress(videoVolume); }
      videoMuteBtn.innerHTML = getVolSvg(v, videoMuted);
      writeSettings({ videoVolume: videoLastVol, videoMuted });
      showVideoControls();
    });
  }
  if (videoVolume) {
    setRangeProgress(videoVolume);
    videoVolume.addEventListener("input", () => {
      const v = Math.max(0, Math.min(1, Number(videoVolume.value) || 0));
      videoMuted = v === 0;
      if (v > 0) videoLastVol = v;
      if (videoEl) { videoEl.muted = videoMuted; videoEl.volume = v; }
      if (videoMuteBtn) videoMuteBtn.innerHTML = getVolSvg(v, videoMuted);
      setRangeProgress(videoVolume);
      writeSettings({ videoVolume: videoLastVol, videoMuted });
      showVideoControls();
    });
  }
  if (videoLoopBtn) {
    videoLoopBtn.addEventListener("click", () => {
      if (!videoEl) return;
      videoEl.loop = !videoEl.loop;
      videoLoopBtn.classList.toggle("is-on", videoEl.loop);
      videoLoopBtn.setAttribute("aria-pressed", videoEl.loop ? "true" : "false");
      videoLoopBtn.title = videoEl.loop ? "Loop On" : "Loop Off";
      writeSettings({ videoLoop: videoEl.loop });
      showVideoControls();
    });
  }
  if (videoAmbientBtn) {
    videoAmbientBtn.addEventListener("click", () => {
      videoAmbientOn = !videoAmbientOn;
      videoAmbientBtn.classList.toggle("is-on", videoAmbientOn);
      videoAmbientBtn.setAttribute("aria-pressed", videoAmbientOn ? "true" : "false");
      videoAmbientBtn.title = videoAmbientOn ? "Ambient Mode On" : "Ambient Mode Off";
      syncVideoAmbient();
      writeSettings({ videoAmbient: videoAmbientOn });
      showVideoControls();
    });
  }
  if (videoFsBtn) {
    videoFsBtn.addEventListener("click", () => {
      if (!videoShell) return;
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl) {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else {
        if (videoShell.requestFullscreen) videoShell.requestFullscreen().catch(() => {});
        else if (videoShell.webkitRequestFullscreen) videoShell.webkitRequestFullscreen();
        else if (videoEl && videoEl.webkitEnterFullscreen) videoEl.webkitEnterFullscreen();
      }
      showVideoControls();
    });
  }
  ["fullscreenchange", "webkitfullscreenchange"].forEach((ev) => {
    document.addEventListener(ev, () => {
      const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      if (videoFsBtn) videoFsBtn.innerHTML = isFs ? FS_EXIT_SVG : FS_ENTER_SVG;
    });
  });

  // --- Trim Controls Events ---
  if (trimStartSlider) {
    trimStartSlider.addEventListener("input", () => {
      const v = Number(trimStartSlider.value) || 0;
      applyTrimToActive(v, null, v);
    });
  }
  if (trimEndSlider) {
    trimEndSlider.addEventListener("input", () => {
      const v = Number(trimEndSlider.value) || 0;
      applyTrimToActive(null, v, v);
    });
  }
  if (trimStartInput) {
    const commit = () => {
      const v = parseTimeStr(trimStartInput.value);
      if (Number.isFinite(v)) applyTrimToActive(v, null, v);
      else syncTrimPanel();
    };
    trimStartInput.addEventListener("change", commit);
    trimStartInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); commit(); trimStartInput.blur(); } });
  }
  if (trimEndInput) {
    const commit = () => {
      const v = parseTimeStr(trimEndInput.value);
      if (Number.isFinite(v)) applyTrimToActive(null, v, v);
      else syncTrimPanel();
    };
    trimEndInput.addEventListener("change", commit);
    trimEndInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); commit(); trimEndInput.blur(); } });
  }
  if (setStartBtn) {
    setStartBtn.addEventListener("click", () => {
      if (videoEl && videoEl.src) applyTrimToActive(videoEl.currentTime || 0, null, null);
    });
  }
  if (setEndBtn) {
    setEndBtn.addEventListener("click", () => {
      if (videoEl && videoEl.src) applyTrimToActive(null, videoEl.currentTime || 0, null);
    });
  }
  if (trimResetBtn) {
    trimResetBtn.addEventListener("click", () => {
      const clip = getActiveClip();
      if (clip && clip.duration > 0) applyTrimToActive(0, clip.duration, 0);
    });
  }

  // --- Dropzone, Add More & Clear ---
  if (mergeDrop) {
    mergeDrop.addEventListener("click", () => mergeFiles.click());
    mergeDrop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); mergeFiles.click(); } });
    ["dragenter", "dragover"].forEach((n) => mergeDrop.addEventListener(n, (e) => { e.preventDefault(); mergeDrop.classList.add("is-dragover"); }));
    ["dragleave", "dragend", "drop"].forEach((n) => mergeDrop.addEventListener(n, (e) => { e.preventDefault(); mergeDrop.classList.remove("is-dragover"); }));
    mergeDrop.addEventListener("drop", (e) => { void addFiles(e.dataTransfer?.files || []); });
  }
  if (addMoreBtn) addMoreBtn.addEventListener("click", () => mergeFiles.click());
  if (clearBtn) clearBtn.addEventListener("click", clearAllClips);
  if (mergeFiles) {
    mergeFiles.addEventListener("change", () => {
      if (mergeFiles.files && mergeFiles.files.length) {
        void addFiles(mergeFiles.files);
        mergeFiles.value = "";
      }
    });
  }

  // --- 1-Click Merge & Download ---
  function getExportKey() {
    return clips.map((c) => `${c.file.name}|${c.file.size}|${c.trimStart.toFixed(1)}-${c.trimEnd.toFixed(1)}`).join("::");
  }

  function triggerDownload() {
    if (!mergeOutputBlob) return;
    const url = URL.createObjectURL(mergeOutputBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "merged_video.mp4";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  mergeRunBtn.addEventListener("click", async () => {
    if (clips.length < 2) {
      mergeSetStatus("Add at least two videos to merge.", "error");
      return;
    }
    const exportKey = getExportKey();
    if (mergeOutputBlob && mergeLastExportKey === exportKey) {
      triggerDownload();
      mergeSetStatus("Downloaded merged video.", "success");
      return;
    }

    if (mergeDownloadBtn) mergeDownloadBtn.classList.add("hidden");
    const totalExpectedDur = clips.reduce((acc, c) => acc + Math.max(0, (c.trimEnd || c.duration || 0) - (c.trimStart || 0)), 0);
    const abortCtrl = new AbortController();
    const job = window.MediaFfmpeg.createProcessingJob({
      statusEl: mergeStatus,
      setStatus: mergeSetStatus,
      disableEls: [mergeRunBtn],
      expectedDuration: totalExpectedDur,
      onCancel: () => abortCtrl.abort()
    });
    activeJob = job;
    const ts = Date.now();
    const listName = `concat_${ts}.txt`;
    const outName = `merged_${ts}.mp4`;
    const tempFiles = [listName, outName];

    job.start("Loading processor...");
    try {
      const ffmpeg = await window.MediaFfmpeg.ensureLoaded((p) => job.onLoadProgress(p));
      if (job.isCancelled()) return;
      job.bindFfmpeg(ffmpeg);

      job.setStage("Preparing videos...");
      const inNames = [];
      for (let i = 0; i < clips.length; i += 1) {
        if (job.isCancelled()) return;
        const clip = clips[i];
        const ext = window.MediaFfmpeg.extFromName(clip.file.name, "mp4");
        const inName = `in_${i}_${ts}.${ext}`;
        inNames.push(inName);
        tempFiles.push(inName);
        await window.MediaFfmpeg.writeFile(ffmpeg, inName, clip.file);
      }
      if (job.isCancelled()) return;

      let fastOk = false;
      const fastNames = [];
      let allFastTrimOk = true;
      job.setStage("Fast trimming & merging...");

      for (let i = 0; i < clips.length; i += 1) {
        if (job.isCancelled()) return;
        const clip = clips[i];
        if (!isClipTrimmed(clip)) {
          fastNames.push(inNames[i]);
          continue;
        }
        const fastSeg = `fast_${i}_${ts}.mp4`;
        tempFiles.push(fastSeg);
        const start = Math.max(0, clip.trimStart || 0);
        const end = clip.duration > 0 ? Math.min(clip.duration, clip.trimEnd || clip.duration) : 0;
        const len = end > start ? end - start : 0;
        const args = ["-y"];
        if (start > 0.05) args.push("-ss", fmtFfmpegTime(start));
        args.push("-i", inNames[i]);
        if (len > 0.05) args.push("-t", fmtFfmpegTime(len));
        args.push("-c", "copy", "-avoid_negative_ts", "make_zero", fastSeg);
        try {
          const rc = await ffmpeg.exec(args);
          if (rc === 0) {
            fastNames.push(fastSeg);
          } else {
            allFastTrimOk = false;
            break;
          }
        } catch (err) {
          if (job.isTerminateError(err)) return;
          allFastTrimOk = false;
          break;
        }
      }

      if (allFastTrimOk && fastNames.length === clips.length) {
        const concatText = fastNames.map((n) => `file '${n}'`).join("\n");
        await ffmpeg.writeFile(listName, new TextEncoder().encode(concatText));
        try {
          const rc = await ffmpeg.exec(["-y", "-f", "concat", "-safe", "0", "-i", listName, "-c", "copy", "-movflags", "+faststart", outName]);
          if (rc === 0) {
            const check = await window.MediaFfmpeg.readFile(ffmpeg, outName);
            if (check && check.byteLength > 1024) fastOk = true;
          }
        } catch (err) {
          if (job.isTerminateError(err)) return;
        }
      }

      if (!fastOk) {
        // Fallback: normalize & trim every clip — prefers WebCodecs GPU hardware encoder (5x-20x faster than CPU WASM!)
        const baseW = clips[0].width > 0 ? clips[0].width : 1280;
        const baseH = clips[0].height > 0 ? clips[0].height : 720;
        const scaleRatio = baseW > 1280 ? 1280 / baseW : 1;
        const targetW = Math.max(2, Math.round((baseW * scaleRatio) / 2) * 2);
        const targetH = Math.max(2, Math.round((baseH * scaleRatio) / 2) * 2);
        const vf = `scale=${targetW}:${targetH}:force_original_aspect_ratio=decrease,pad=${targetW}:${targetH}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30`;
        const normNames = [];
        const canGpu = Boolean(window.MediaGpuEngine && window.MediaGpuEngine.isSupported());

        for (let i = 0; i < clips.length; i += 1) {
          if (job.isCancelled()) return;
          const clip = clips[i];
          const segName = `seg_${i}_${ts}.mp4`;
          normNames.push(segName);
          tempFiles.push(segName);

          const start = Math.max(0, clip.trimStart || 0);
          const end = clip.duration > 0 ? Math.min(clip.duration, clip.trimEnd || clip.duration) : 0;
          const len = end > start ? end - start : 0;
          let gpuDone = false;

          if (canGpu) {
            try {
              job.setStage(`Processing clip ${i + 1}/${clips.length} (GPU)... 0%`);
              const gpuRes = await window.MediaGpuEngine.normalizeClip(clip.file, {
                width: targetW,
                height: targetH,
                start,
                end: isClipTrimmed(clip) ? end : 0,
                hasAudio: true,
                signal: abortCtrl.signal,
                onProgress: (p) => {
                  if (!job.isCancelled()) {
                    job.setStage(`Processing clip ${i + 1}/${clips.length} (GPU)... ${Math.min(99, Math.round(p * 100))}%`);
                  }
                }
              });
              if (job.isCancelled()) return;
              await ffmpeg.writeFile(segName, new Uint8Array(gpuRes.buffer));
              gpuDone = true;
            } catch (gpuErr) {
              if (job.isCancelled() || gpuErr?.name === "AbortError") return;
              console.warn(`GPU normalizeClip fallback on clip ${i + 1}:`, gpuErr);
            }
          }

          if (!gpuDone) {
            job.setStage(`Re-encoding clip ${i + 1}/${clips.length} (CPU)...`);
            const trimArgs = [];
            if (start > 0.05) trimArgs.push("-ss", fmtFfmpegTime(start));
            const lenArgs = len > 0.05 && isClipTrimmed(clip) ? ["-t", fmtFfmpegTime(len)] : [];

            let rc = 1;
            try {
              rc = await ffmpeg.exec([
                "-y", ...trimArgs, "-i", inNames[i], ...lenArgs,
                "-vf", vf,
                "-c:v", "libx264", "-preset", "ultrafast", "-tune", "zerolatency", "-crf", "25", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-ar", "44100", "-ac", "2", "-b:a", "128k",
                segName
              ]);
            } catch (segErr) {
              if (job.isTerminateError(segErr)) return;
              rc = 1;
            }
            if (rc !== 0) {
              await ffmpeg.exec([
                "-y", "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
                ...trimArgs, "-i", inNames[i], ...lenArgs,
                "-map", "1:v:0", "-map", "0:a:0", "-shortest",
                "-vf", vf,
                "-c:v", "libx264", "-preset", "ultrafast", "-tune", "zerolatency", "-crf", "25", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-ar", "44100", "-ac", "2", "-b:a", "128k",
                segName
              ]);
            }
          }
          // Free source clip from WASM RAM right after segmenting
          try { await ffmpeg.deleteFile(inNames[i]); } catch (_) {}
        }
        if (job.isCancelled()) return;

        job.setStage("Combining clips...");
        const concatText = normNames.map((n) => `file '${n}'`).join("\n");
        await ffmpeg.writeFile(listName, new TextEncoder().encode(concatText));
        await ffmpeg.exec(["-y", "-f", "concat", "-safe", "0", "-i", listName, "-c", "copy", "-movflags", "+faststart", outName]);
      }
      if (job.isCancelled()) return;

      job.setStage("Finalizing output...");
      const bytes = await window.MediaFfmpeg.readFile(ffmpeg, outName);
      if (job.isCancelled()) return;
      mergeOutputBlob = new Blob([bytes.buffer], { type: "video/mp4" });
      mergeLastExportKey = exportKey;
      triggerDownload();
      mergeSetStatus("Downloaded merged video.", "success");
    } catch (err) {
      if (job.isTerminateError(err)) return;
      mergeSetStatus(`Failed: ${err.message || "Unknown error"}`, "error");
    } finally {
      await job.finish(tempFiles);
      if (activeJob === job) activeJob = null;
    }
  });

  if (mergeDownloadBtn) mergeDownloadBtn.addEventListener("click", triggerDownload);

  window.addEventListener("pagehide", () => savePlaybackTime(true));
  window.addEventListener("beforeunload", () => {
    savePlaybackTime(true);
    clips.forEach((c) => { try { URL.revokeObjectURL(c.url); } catch (_) {} });
  });

  async function restoreState() {
    vmIsRestoring = true;
    try {
      const s = readSettings();
      if (typeof s.videoVolume === "number" && Number.isFinite(s.videoVolume)) {
        videoLastVol = Math.max(0, Math.min(1, s.videoVolume));
      }
      if (typeof s.videoMuted === "boolean") videoMuted = s.videoMuted;
      if (typeof s.videoLoop === "boolean" && videoEl) {
        videoEl.loop = s.videoLoop;
        if (videoLoopBtn) {
          videoLoopBtn.classList.toggle("is-on", videoEl.loop);
          videoLoopBtn.setAttribute("aria-pressed", videoEl.loop ? "true" : "false");
          videoLoopBtn.title = videoEl.loop ? "Loop On" : "Loop Off";
        }
      }
      if (typeof s.videoAmbient === "boolean") {
        videoAmbientOn = s.videoAmbient;
        if (videoAmbientBtn) {
          videoAmbientBtn.classList.toggle("is-on", videoAmbientOn);
          videoAmbientBtn.setAttribute("aria-pressed", videoAmbientOn ? "true" : "false");
          videoAmbientBtn.title = videoAmbientOn ? "Ambient Mode On" : "Ambient Mode Off";
        }
      }
      const vVol = videoMuted ? 0 : videoLastVol;
      if (videoVolume) { videoVolume.value = String(vVol); setRangeProgress(videoVolume); }
      if (videoMuteBtn) videoMuteBtn.innerHTML = getVolSvg(vVol, videoMuted);
      vmPendingTime = typeof s.videoTime === "number" && s.videoTime > 0 ? s.videoTime : 0;

      const saved = await loadQueueFromDb();
      if (saved.length) {
        clips = saved
          .filter((r) => r && r.file && typeof r.file.size === "number")
          .map((r) => ({
            id: r.id || uid(),
            file: r.file,
            url: URL.createObjectURL(r.file),
            name: cleanDisplayName(r.name || r.file.name) || "Video",
            duration: Number(r.duration) || 0,
            width: Number(r.width) || 0,
            height: Number(r.height) || 0,
            trimStart: Math.max(0, Number(r.trimStart) || 0),
            trimEnd: Math.max(0, Number(r.trimEnd) || Number(r.duration) || 0),
            thumbUrl: ""
          }));
        if (clips.length) {
          const pick = (s.activeId && clips.some((c) => c.id === s.activeId)) ? s.activeId : clips[0].id;
          selectClip(pick, { isRestore: true });
          void Promise.all(clips.map((c) => probeClipMeta(c))).then(() => {
            syncTrimPanel();
            renderMergeList();
          });
        }
      }
    } finally {
      vmIsRestoring = false;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { void restoreState(); });
  } else {
    void restoreState();
  }
})();
