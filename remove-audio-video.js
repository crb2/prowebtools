(function () {
  const ravFile = document.getElementById("ravFile");
  const ravDrop = document.getElementById("ravDrop");
  const ravConvertBtn = document.getElementById("ravConvertBtn");
  const ravDownloadBtn = document.getElementById("ravDownloadBtn");
  const ravStatus = document.getElementById("ravStatus");
  const ravPreview = document.getElementById("ravPreview");
  const ravPreviewWrap = document.getElementById("ravPreviewWrap");

  const ambientCanvas = document.getElementById("ravAmbientCanvas");
  const innerAmbientCanvas = document.getElementById("ravInnerAmbientCanvas");
  const videoTitle = document.getElementById("ravVideoTitle");
  const videoCloseBtn = document.getElementById("ravVideoCloseBtn");
  const videoPlayBtn = document.getElementById("ravVideoPlayBtn");
  const videoMuteBtn = document.getElementById("ravVideoMuteBtn");
  const videoVolume = document.getElementById("ravVideoVolume");
  const videoSeek = document.getElementById("ravVideoSeek");
  const videoTime = document.getElementById("ravVideoTime");
  const videoLoopBtn = document.getElementById("ravVideoLoopBtn");
  const videoAmbientBtn = document.getElementById("ravVideoAmbientBtn");
  const videoFsBtn = document.getElementById("ravVideoFsBtn");

  const VP_PLAY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
  const VP_PAUSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause"><rect width="4" height="16" x="6" y="4"/><rect width="4" height="16" x="14" y="4"/></svg>`;
  const VOL_2_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  const VOL_1_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-1"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  const VOL_X_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-x"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>`;
  const FS_ENTER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`;
  const FS_EXIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>`;

  const RAV_SETTINGS_KEY = "pwt_rav_settings";
  const RAV_DB_NAME = "pwt_rav_db";
  const RAV_STORE = "media";

  let ravSelectedFile = null;
  let ravOutputBlob = null;
  let ravLastExportKey = "";
  let ravPreviewUrl = "";
  let videoMuted = false;
  let videoLastVol = 1;
  let videoAmbientOn = true;
  let videoAmbientTimer = null;
  let videoHideTimer = null;
  let activeJob = null;
  let ravIsRestoring = false;
  let ravPendingVideoTime = 0;
  let lastSavedTimeTs = 0;

  function cleanDisplayName(name) {
    if (window.pwtCleanFileName) return window.pwtCleanFileName(name);
    return String(name || "").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_+/g, " ").replace(/\s+/g, " ").trim();
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, "0")}`;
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

  function ravSetStatus(message, mode = "loading") {
    if (!ravStatus) return;
    ravStatus.textContent = message;
    if (mode === "error") ravStatus.style.color = "#ef4444";
    else if (mode === "success") ravStatus.style.color = "#22c55e";
    else ravStatus.style.color = "";
  }

  // --- Persistence (IndexedDB file + localStorage settings) ---
  function readRavSettings() {
    try {
      const p = JSON.parse(localStorage.getItem(RAV_SETTINGS_KEY) || "{}");
      return p && typeof p === "object" ? p : {};
    } catch (_) {
      return {};
    }
  }

  function writeRavSettings(patch) {
    try {
      const cur = readRavSettings();
      Object.assign(cur, patch);
      localStorage.setItem(RAV_SETTINGS_KEY, JSON.stringify(cur));
    } catch (_) {}
  }

  function openRavDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") { reject(new Error("no idb")); return; }
      const req = indexedDB.open(RAV_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(RAV_STORE)) db.createObjectStore(RAV_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("idb error"));
    });
  }

  async function saveRavMedia(file) {
    try {
      const db = await openRavDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(RAV_STORE, "readwrite");
        tx.objectStore(RAV_STORE).put(file, "current");
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch (_) {}
  }

  async function loadRavMedia() {
    try {
      const db = await openRavDb();
      const rec = await new Promise((resolve, reject) => {
        const tx = db.transaction(RAV_STORE, "readonly");
        const r = tx.objectStore(RAV_STORE).get("current");
        r.onsuccess = () => resolve(r.result || null);
        r.onerror = () => reject(r.error);
      });
      db.close();
      return rec && rec.size >= 0 && typeof rec.name === "string" ? rec : null;
    } catch (_) {
      return null;
    }
  }

  async function deleteRavMedia() {
    try {
      const db = await openRavDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(RAV_STORE, "readwrite");
        tx.objectStore(RAV_STORE).delete("current");
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch (_) {}
  }

  function savePlaybackTime(force = false) {
    if (ravIsRestoring || !ravSelectedFile || !ravPreview || !ravPreview.src) return;
    const now = performance.now();
    if (!force && now - lastSavedTimeTs < 900) return;
    lastSavedTimeTs = now;
    const cur = Number(ravPreview.currentTime) || 0;
    if (ravPendingVideoTime > 0 && cur <= 0) return;
    writeRavSettings({ videoTime: Math.max(0, cur) });
  }

  // --- Video Player UI ---
  function clearVideoHideTimer() {
    if (videoHideTimer) { clearTimeout(videoHideTimer); videoHideTimer = null; }
  }

  function showVideoControls() {
    if (!ravPreviewWrap) return;
    ravPreviewWrap.classList.remove("vp-controls-hidden");
    clearVideoHideTimer();
    if (!ravPreview || ravPreview.paused || ravPreview.ended) return;
    videoHideTimer = setTimeout(() => {
      if (ravPreview && !ravPreview.paused && !ravPreview.ended) {
        ravPreviewWrap.classList.add("vp-controls-hidden");
      }
    }, 2500);
  }

  function stopVideoAmbient() {
    if (videoAmbientTimer) { clearInterval(videoAmbientTimer); videoAmbientTimer = null; }
  }

  function drawVideoAmbient(force = false) {
    if (!videoAmbientOn || !ravPreview || !ravPreview.videoWidth || !ravPreview.videoHeight) return;
    if (!force && (ravPreview.paused || ravPreview.ended)) return;
    try {
      if (ambientCanvas) {
        const ctx = ambientCanvas.getContext("2d");
        if (ctx) { ctx.drawImage(ravPreview, 0, 0, ambientCanvas.width, ambientCanvas.height); ambientCanvas.classList.add("is-active"); }
      }
      if (innerAmbientCanvas) {
        const ictx = innerAmbientCanvas.getContext("2d");
        if (ictx) { ictx.drawImage(ravPreview, 0, 0, innerAmbientCanvas.width, innerAmbientCanvas.height); innerAmbientCanvas.classList.add("is-active"); }
      }
    } catch (_) {}
  }

  function syncVideoAmbient() {
    stopVideoAmbient();
    if (!ravPreviewWrap) return;
    const active = Boolean(videoAmbientOn && ravPreview && ravPreview.src && !ravPreviewWrap.classList.contains("hidden"));
    ravPreviewWrap.classList.toggle("has-ambient-on", active);
    if (!active) {
      if (ambientCanvas) ambientCanvas.classList.remove("is-active");
      if (innerAmbientCanvas) innerAmbientCanvas.classList.remove("is-active");
      return;
    }
    drawVideoAmbient(true);
    videoAmbientTimer = setInterval(() => drawVideoAmbient(false), 120);
  }

  function clearMedia() {
    if (activeJob) {
      activeJob.cancel({ clearStatus: true });
      activeJob = null;
    }
    clearVideoHideTimer();
    stopVideoAmbient();
    ravSelectedFile = null;
    ravOutputBlob = null;
    ravLastExportKey = "";
    ravPendingVideoTime = 0;
    if (ravPreview) {
      ravPreview.pause();
      ravPreview.removeAttribute("src");
      ravPreview.load();
    }
    if (ravPreviewUrl) {
      URL.revokeObjectURL(ravPreviewUrl);
      ravPreviewUrl = "";
    }
    if (ravFile) ravFile.value = "";
    if (ravDownloadBtn) ravDownloadBtn.classList.add("hidden");
    if (ravPreviewWrap) {
      ravPreviewWrap.classList.add("hidden");
      ravPreviewWrap.classList.remove("has-ambient-on", "vp-controls-hidden");
    }
    if (ambientCanvas) ambientCanvas.classList.remove("is-active");
    if (innerAmbientCanvas) innerAmbientCanvas.classList.remove("is-active");
    if (ravDrop) ravDrop.classList.remove("hidden");
    ravSetStatus("");
    writeRavSettings({ videoTime: 0 });
    void deleteRavMedia();
  }

  function ravSetFile(file, { isRestore = false } = {}) {
    if (!file || !(file.type.startsWith("video/") || /\.(mp4|webm|mov|mkv|avi|m4v|ogv)$/i.test(file.name || ""))) {
      ravSetStatus("Please choose a valid video file.", "error");
      return;
    }
    if (activeJob) {
      activeJob.cancel({ clearStatus: true });
      activeJob = null;
    }
    clearVideoHideTimer();
    stopVideoAmbient();
    ravSelectedFile = file;
    ravOutputBlob = null;
    ravLastExportKey = "";
    if (ravDownloadBtn) ravDownloadBtn.classList.add("hidden");

    if (ravPreviewUrl) URL.revokeObjectURL(ravPreviewUrl);
    ravPreviewUrl = URL.createObjectURL(file);
    if (!isRestore) {
      ravPendingVideoTime = 0;
      writeRavSettings({ videoTime: 0 });
      void saveRavMedia(file);
    }

    if (videoTitle) videoTitle.textContent = cleanDisplayName(file.name) || "Video";
    if (videoSeek) { videoSeek.value = "0"; setRangeProgress(videoSeek); }
    if (videoTime) videoTime.textContent = "0:00 / 0:00";
    if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PLAY_SVG;

    ravPreview.src = ravPreviewUrl;
    ravPreview.muted = videoMuted;
    ravPreview.volume = videoMuted ? 0 : videoLastVol;
    if (videoVolume) { videoVolume.value = String(ravPreview.volume); setRangeProgress(videoVolume); }
    ravPreviewWrap.classList.remove("hidden");
    if (ravDrop) ravDrop.classList.add("hidden");
    syncVideoAmbient();
    showVideoControls();
    ravSetStatus("");
  }

  function toggleVideoPlay() {
    if (!ravPreview || !ravPreview.src) return;
    if (ravPreview.paused || ravPreview.ended) ravPreview.play().catch(() => {});
    else ravPreview.pause();
  }

  if (videoPlayBtn) videoPlayBtn.addEventListener("click", toggleVideoPlay);
  if (ravPreview) {
    ravPreview.addEventListener("click", () => {
      if (window.innerWidth > 520 && ravPreviewWrap && ravPreviewWrap.classList.contains("vp-controls-hidden")) {
        showVideoControls();
        return;
      }
      toggleVideoPlay();
    });
    ravPreview.addEventListener("loadedmetadata", () => {
      const vw = Number(ravPreview.videoWidth) || 16;
      const vh = Number(ravPreview.videoHeight) || 9;
      if (ravPreviewWrap) ravPreviewWrap.style.setProperty("--rav-video-aspect", `${vw} / ${vh}`);
      const dur = Number.isFinite(ravPreview.duration) && ravPreview.duration > 0 ? ravPreview.duration : 0;
      if (ravPendingVideoTime > 0 && dur > 0) {
        const target = Math.min(dur - 0.1, ravPendingVideoTime);
        ravPendingVideoTime = 0;
        if (target > 0) ravPreview.currentTime = target;
      }
      if (videoTime) videoTime.textContent = `${formatTime(ravPreview.currentTime)} / ${formatTime(dur)}`;
      if (videoSeek) {
        videoSeek.value = dur > 0 ? String((ravPreview.currentTime / dur) * 100) : "0";
        setRangeProgress(videoSeek);
      }
      drawVideoAmbient(true);
    });
    ravPreview.addEventListener("play", () => {
      if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PAUSE_SVG;
      syncVideoAmbient();
      showVideoControls();
    });
    ravPreview.addEventListener("pause", () => {
      if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PLAY_SVG;
      stopVideoAmbient();
      showVideoControls();
      savePlaybackTime(true);
    });
    ravPreview.addEventListener("ended", () => {
      if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PLAY_SVG;
      stopVideoAmbient();
      showVideoControls();
    });
    ravPreview.addEventListener("seeked", () => {
      drawVideoAmbient(true);
      savePlaybackTime(true);
    });
    ravPreview.addEventListener("timeupdate", () => {
      const dur = Number.isFinite(ravPreview.duration) && ravPreview.duration > 0 ? ravPreview.duration : 0;
      if (videoSeek && !videoSeek.matches(":active") && dur > 0) {
        videoSeek.value = String((ravPreview.currentTime / dur) * 100);
        setRangeProgress(videoSeek);
      }
      if (videoTime) videoTime.textContent = `${formatTime(ravPreview.currentTime)} / ${formatTime(dur)}`;
      drawVideoAmbient(false);
      savePlaybackTime(false);
    });
  }
  if (ravPreviewWrap) {
    ["mousemove", "pointermove", "pointerdown", "touchstart"].forEach((ev) => {
      ravPreviewWrap.addEventListener(ev, showVideoControls, { passive: true });
    });
    ravPreviewWrap.addEventListener("mouseleave", () => {
      if (ravPreview && !ravPreview.paused && !ravPreview.ended && window.innerWidth > 520) {
        clearVideoHideTimer();
        ravPreviewWrap.classList.add("vp-controls-hidden");
      }
    });
  }
  if (videoCloseBtn) videoCloseBtn.addEventListener("click", clearMedia);
  if (videoSeek) {
    videoSeek.addEventListener("input", () => {
      setRangeProgress(videoSeek);
      const dur = ravPreview && Number.isFinite(ravPreview.duration) && ravPreview.duration > 0 ? ravPreview.duration : 0;
      if (dur > 0) {
        ravPreview.currentTime = (Number(videoSeek.value) / 100) * dur;
        if (videoTime) videoTime.textContent = `${formatTime(ravPreview.currentTime)} / ${formatTime(dur)}`;
      }
      showVideoControls();
    });
  }
  if (videoMuteBtn) {
    videoMuteBtn.addEventListener("click", () => {
      videoMuted = !videoMuted;
      const v = videoMuted ? 0 : (videoLastVol > 0 ? videoLastVol : 1);
      if (ravPreview) { ravPreview.muted = videoMuted; ravPreview.volume = v; }
      if (videoVolume) { videoVolume.value = String(v); setRangeProgress(videoVolume); }
      videoMuteBtn.innerHTML = getVolSvg(v, videoMuted);
      writeRavSettings({ videoVolume: videoLastVol, videoMuted });
      showVideoControls();
    });
  }
  if (videoVolume) {
    setRangeProgress(videoVolume);
    videoVolume.addEventListener("input", () => {
      const v = Math.max(0, Math.min(1, Number(videoVolume.value) || 0));
      videoMuted = v === 0;
      if (v > 0) videoLastVol = v;
      if (ravPreview) { ravPreview.muted = videoMuted; ravPreview.volume = v; }
      if (videoMuteBtn) videoMuteBtn.innerHTML = getVolSvg(v, videoMuted);
      setRangeProgress(videoVolume);
      writeRavSettings({ videoVolume: videoLastVol, videoMuted });
      showVideoControls();
    });
  }
  if (videoLoopBtn) {
    videoLoopBtn.addEventListener("click", () => {
      if (!ravPreview) return;
      ravPreview.loop = !ravPreview.loop;
      videoLoopBtn.classList.toggle("is-on", ravPreview.loop);
      videoLoopBtn.setAttribute("aria-pressed", ravPreview.loop ? "true" : "false");
      videoLoopBtn.title = ravPreview.loop ? "Loop On" : "Loop Off";
      writeRavSettings({ videoLoop: ravPreview.loop });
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
      writeRavSettings({ videoAmbient: videoAmbientOn });
      showVideoControls();
    });
  }
  if (videoFsBtn) {
    videoFsBtn.addEventListener("click", () => {
      if (!ravPreviewWrap) return;
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl) {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else {
        if (ravPreviewWrap.requestFullscreen) ravPreviewWrap.requestFullscreen().catch(() => {});
        else if (ravPreviewWrap.webkitRequestFullscreen) ravPreviewWrap.webkitRequestFullscreen();
        else if (ravPreview && ravPreview.webkitEnterFullscreen) ravPreview.webkitEnterFullscreen();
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

  // --- Dropzone & 1-click export ---
  ravDrop.addEventListener("click", () => ravFile.click());
  ravDrop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ravFile.click(); } });
  ["dragenter", "dragover"].forEach((n) => ravDrop.addEventListener(n, (e) => { e.preventDefault(); ravDrop.classList.add("is-dragover"); }));
  ["dragleave", "dragend", "drop"].forEach((n) => ravDrop.addEventListener(n, (e) => { e.preventDefault(); ravDrop.classList.remove("is-dragover"); }));
  ravDrop.addEventListener("drop", (e) => ravSetFile(e.dataTransfer?.files?.[0] || null));
  ravFile.addEventListener("change", () => ravSetFile(ravFile.files?.[0] || null));

  function getExportKey() {
    if (!ravSelectedFile) return "";
    const f = ravSelectedFile;
    return `${f.name}|${f.size}|${f.lastModified}`;
  }

  function triggerDownload() {
    if (!ravOutputBlob || !ravSelectedFile) return;
    const base = window.MediaFfmpeg.baseFromName(ravSelectedFile.name, "video");
    const url = URL.createObjectURL(ravOutputBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${base}_no_audio.mp4`;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  ravConvertBtn.addEventListener("click", async () => {
    if (!ravSelectedFile) {
      ravSetStatus("Load a video first.", "error");
      return;
    }
    const exportKey = getExportKey();
    if (ravOutputBlob && ravLastExportKey === exportKey) {
      triggerDownload();
      ravSetStatus("Downloaded silent video.", "success");
      return;
    }

    if (ravDownloadBtn) ravDownloadBtn.classList.add("hidden");
    const srcDur = ravPreview && Number.isFinite(ravPreview.duration) && ravPreview.duration > 0 ? ravPreview.duration : 0;
    const abortCtrl = new AbortController();
    const job = window.MediaFfmpeg.createProcessingJob({
      statusEl: ravStatus,
      setStatus: ravSetStatus,
      disableEls: [ravConvertBtn],
      expectedDuration: srcDur,
      onCancel: () => abortCtrl.abort()
    });
    activeJob = job;
    const ts = Date.now();
    const ext = window.MediaFfmpeg.extFromName(ravSelectedFile.name, "mp4");
    const inName = `input_${ts}.${ext}`;
    const outName = `silent_${ts}.mp4`;

    job.start("Preparing video...");
    try {
      // 1. Prefer WebCodecs GPU / packet stream-copy (instant, zero quality loss)
      if (window.MediaGpuEngine && window.MediaGpuEngine.isSupported()) {
        try {
          job.setStage("Processing (GPU)... 0%");
          const gpuOut = await window.MediaGpuEngine.removeAudio(ravSelectedFile, {
            signal: abortCtrl.signal,
            onProgress: (p) => {
              if (!job.isCancelled()) job.setStage(`Processing (GPU)... ${Math.min(99, Math.round(p * 100))}%`);
            }
          });
          if (job.isCancelled()) return;
          ravOutputBlob = gpuOut.blob;
          ravLastExportKey = exportKey;
          triggerDownload();
          ravSetStatus("Downloaded silent video.", "success");
          return;
        } catch (gpuErr) {
          if (job.isCancelled() || gpuErr?.name === "AbortError") return;
          console.warn("GPU removeAudio fallback to FFmpeg CPU:", gpuErr);
        }
      }

      // 2. Automatic CPU fallback via FFmpeg.wasm
      job.setStage("Loading processor...");
      const ffmpeg = await window.MediaFfmpeg.ensureLoaded((p) => job.onLoadProgress(p));
      if (job.isCancelled()) return;
      job.bindFfmpeg(ffmpeg);

      job.setStage("Preparing video...");
      await window.MediaFfmpeg.writeFile(ffmpeg, inName, ravSelectedFile);
      if (job.isCancelled()) return;
      job.setStage("Processing... 0%");

      try {
        await ffmpeg.exec(["-y", "-i", inName, "-c:v", "copy", "-an", "-movflags", "+faststart", outName]);
      } catch (copyErr) {
        if (job.isTerminateError(copyErr)) return;
        await ffmpeg.exec(["-y", "-i", inName, "-an", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", outName]);
      }
      if (job.isCancelled()) return;

      job.setStage("Finalizing output...");
      const bytes = await window.MediaFfmpeg.readFile(ffmpeg, outName);
      if (job.isCancelled()) return;
      ravOutputBlob = new Blob([bytes.buffer], { type: "video/mp4" });
      ravLastExportKey = exportKey;
      triggerDownload();
      ravSetStatus("Downloaded silent video.", "success");
    } catch (err) {
      if (job.isTerminateError(err) || err?.name === "AbortError") return;
      ravSetStatus(`Failed: ${err.message || "Unknown error"}`, "error");
    } finally {
      await job.finish([inName, outName]);
      if (activeJob === job) activeJob = null;
    }
  });

  if (ravDownloadBtn) ravDownloadBtn.addEventListener("click", triggerDownload);

  window.addEventListener("pagehide", () => savePlaybackTime(true));
  window.addEventListener("beforeunload", () => {
    savePlaybackTime(true);
    if (ravPreviewUrl) URL.revokeObjectURL(ravPreviewUrl);
  });

  async function restoreRavState() {
    ravIsRestoring = true;
    try {
      const s = readRavSettings();
      if (typeof s.videoVolume === "number" && Number.isFinite(s.videoVolume)) {
        videoLastVol = Math.max(0, Math.min(1, s.videoVolume));
      }
      if (typeof s.videoMuted === "boolean") videoMuted = s.videoMuted;
      if (typeof s.videoLoop === "boolean" && ravPreview) {
        ravPreview.loop = s.videoLoop;
        if (videoLoopBtn) {
          videoLoopBtn.classList.toggle("is-on", ravPreview.loop);
          videoLoopBtn.setAttribute("aria-pressed", ravPreview.loop ? "true" : "false");
          videoLoopBtn.title = ravPreview.loop ? "Loop On" : "Loop Off";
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
      ravPendingVideoTime = typeof s.videoTime === "number" && s.videoTime > 0 ? s.videoTime : 0;

      const savedFile = await loadRavMedia();
      if (savedFile) ravSetFile(savedFile, { isRestore: true });
    } finally {
      ravIsRestoring = false;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { void restoreRavState(); });
  } else {
    void restoreRavState();
  }
})();
