(function () {
  const avbFile = document.getElementById("avbFile");
  const avbDrop = document.getElementById("avbDrop");
  const avbGain = document.getElementById("avbGain");
  const avbGainText = document.getElementById("avbGainText");
  const avbRunBtn = document.getElementById("avbRunBtn");
  const avbDownloadBtn = document.getElementById("avbDownloadBtn");
  const avbPreviewCard = document.getElementById("avbPreviewCard");
  const avbPreviewAudio = document.getElementById("avbPreviewAudio");
  const avbPreviewMeta = document.getElementById("avbPreviewMeta");
  const avbStatus = document.getElementById("avbStatus");
  const avbMeta = document.getElementById("avbMeta");

  const avbCloseBtn = document.getElementById("avbCloseBtn");
  const avbVinylWrap = document.getElementById("avbVinylWrap");
  const avbVinylDisc = document.getElementById("avbVinylDisc");
  const avbVinylPoster = document.getElementById("avbVinylPoster");
  const avbVinylFallback = document.getElementById("avbVinylFallback");
  const avbPlayBtn = document.getElementById("avbPlayBtn");
  const avbLoopBtn = document.getElementById("avbLoopBtn");
  const avbBypassBtn = document.getElementById("avbBypassBtn");
  const avbSeek = document.getElementById("avbSeek");
  const avbTime = document.getElementById("avbTime");
  const avbMuteBtn = document.getElementById("avbMuteBtn");
  const avbVolIcon = document.getElementById("avbVolIcon");
  const avbVolume = document.getElementById("avbVolume");

  // Video Overlay Preview Player elements
  const videoShell = document.getElementById("avbVideoPreviewShell");
  const ambientCanvas = document.getElementById("avbAmbientCanvas");
  const innerAmbientCanvas = document.getElementById("avbInnerAmbientCanvas");
  const videoEl = document.getElementById("avbVideo");
  const videoTitle = document.getElementById("avbVideoTitle");
  const videoCloseBtn = document.getElementById("avbVideoCloseBtn");
  const videoPlayBtn = document.getElementById("avbVideoPlayBtn");
  const videoMuteBtn = document.getElementById("avbVideoMuteBtn");
  const videoVolume = document.getElementById("avbVideoVolume");
  const videoSeek = document.getElementById("avbVideoSeek");
  const videoTime = document.getElementById("avbVideoTime");
  const videoLoopBtn = document.getElementById("avbVideoLoopBtn");
  const videoAmbientBtn = document.getElementById("avbVideoAmbientBtn");
  const videoFsBtn = document.getElementById("avbVideoFsBtn");

  const VP_PLAY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
  const VP_PAUSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause"><rect width="4" height="16" x="6" y="4"/><rect width="4" height="16" x="14" y="4"/></svg>`;
  const FS_ENTER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`;
  const FS_EXIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>`;

  const PLAY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
  const PAUSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause"><rect width="4" height="16" x="6" y="4"/><rect width="4" height="16" x="14" y="4"/></svg>`;
  const VOL_2_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  const VOL_1_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-1"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  const VOL_X_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-x"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>`;

  let avbSelectedFile = null;
  let avbOutBlob = null;
  let avbPreviewUrl = "";
  let avbPosterUrl = "";
  let avbOutputExt = "mp3";
  let isBypassed = false;
  let isLooping = false;
  let isMuted = false;
  let lastNonZeroVol = 0.8;
  let videoMuted = false;
  let videoLastVol = 1;
  let videoAmbientOn = true;
  let videoAmbientTimer = null;
  let videoHideTimer = null;
  let activeJob = null;
  let avbIsRestoring = false;
  let avbPendingAudioTime = 0;
  let avbPendingVideoTime = 0;
  let lastSavedTimeTs = 0;

  // Web Audio graph (shared between audio & video preview elements)
  let audioCtx = null;
  let sourceNode = null;
  let videoSourceNode = null;
  let inputGainNode = null;
  let boostGainNode = null;
  let limiterNode = null;
  let wetGainNode = null;
  let dryGainNode = null;
  let graphReady = false;

  const AVB_SETTINGS_KEY = "pwt_avb_settings";
  const AVB_DB_NAME = "pwt_avb_db";
  const AVB_STORE = "media";

  function isVideoFile(file) {
    if (!file) return false;
    if (file.type && file.type.startsWith("video/")) return true;
    return /\.(mp4|webm|mov|mkv|avi|m4v|ogv)$/i.test(file.name || "");
  }

  function readAvbSettings() {
    try {
      const parsed = JSON.parse(localStorage.getItem(AVB_SETTINGS_KEY) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function writeAvbSettings(patch) {
    try {
      const cur = readAvbSettings();
      Object.assign(cur, patch);
      localStorage.setItem(AVB_SETTINGS_KEY, JSON.stringify(cur));
    } catch (_) {}
  }

  function openAvbDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") { reject(new Error("no idb")); return; }
      const req = indexedDB.open(AVB_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(AVB_STORE)) db.createObjectStore(AVB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("idb error"));
    });
  }

  async function saveAvbMedia(file) {
    try {
      const db = await openAvbDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(AVB_STORE, "readwrite");
        tx.objectStore(AVB_STORE).put(file, "current");
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch (_) {}
  }

  async function loadAvbMedia() {
    try {
      const db = await openAvbDb();
      const rec = await new Promise((resolve, reject) => {
        const tx = db.transaction(AVB_STORE, "readonly");
        const r = tx.objectStore(AVB_STORE).get("current");
        r.onsuccess = () => resolve(r.result || null);
        r.onerror = () => reject(r.error);
      });
      db.close();
      return rec && rec.size >= 0 && typeof rec.name === "string" ? rec : null;
    } catch (_) {
      return null;
    }
  }

  async function deleteAvbMedia() {
    try {
      const db = await openAvbDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(AVB_STORE, "readwrite");
        tx.objectStore(AVB_STORE).delete("current");
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch (_) {}
  }

  function saveActivePlaybackTime(force = false) {
    if (avbIsRestoring || !avbSelectedFile) return;
    const now = performance.now();
    if (!force && now - lastSavedTimeTs < 900) return;
    lastSavedTimeTs = now;
    if (isVideoFile(avbSelectedFile) && videoEl && videoEl.src) {
      const cur = Number(videoEl.currentTime) || 0;
      if (avbPendingVideoTime > 0 && cur <= 0) return;
      writeAvbSettings({ videoTime: Math.max(0, cur) });
    } else if (avbPreviewAudio && avbPreviewAudio.src) {
      const cur = Number(avbPreviewAudio.currentTime) || 0;
      if (avbPendingAudioTime > 0 && cur <= 0) return;
      writeAvbSettings({ audioTime: Math.max(0, cur) });
    }
  }

  // Smooth play/pause fade state (zero Bluetooth pop)
  const PLAY_FADE_SEC = 0.35;
  const PAUSE_FADE_SEC = 0.35;
  const PAUSE_FLUSH_MS = 120;
  let fadeState = null;

  // Tonearm spring tracking (identical to Audio Bass Booster)
  const TONEARM_REST_DEG = 26;
  const TONEARM_OUTER_DEG = 14.8;
  const TONEARM_INNER_DEG = -1.5;
  let tonearmIsPlaying = false;
  let tonearmRafId = null;
  let tonearmCurrentDeg = TONEARM_REST_DEG;
  let tonearmVelocity = 0;
  let tonearmTargetOverride = null;
  let tonearmLastTs = 0;
  let tonearmStartTs = 0;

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

  function getVolumeIconSvg(vol, muted) {
    if (muted || !(vol > 0)) return VOL_X_SVG;
    return vol < 0.5 ? VOL_1_SVG : VOL_2_SVG;
  }

  function avbStatusSet(msg, mode = "loading") {
    if (!avbStatus) return;
    avbStatus.textContent = msg;
    if (mode === "error") avbStatus.style.color = "#ef4444";
    else if (mode === "success") avbStatus.style.color = "#22c55e";
    else avbStatus.style.color = document.body.classList.contains("dark-mode") ? "#fbfbfb" : "#2A2A2A";
  }

  let avbLastExportKey = "";

  function resetExportButtons() {
    avbOutBlob = null;
    avbLastExportedGain = null;
    avbLastExportKey = "";
    if (avbDownloadBtn) avbDownloadBtn.classList.add("hidden");
    if (avbRunBtn) avbRunBtn.classList.remove("hidden");
  }

  function getTonearmProgress() {
    if (avbSeek && avbSeek.matches(":active") && Number(avbSeek.max) > 0) {
      return Math.max(0, Math.min(1, (Number(avbSeek.value) || 0) / Number(avbSeek.max)));
    }
    if (avbPreviewAudio && Number.isFinite(avbPreviewAudio.duration) && avbPreviewAudio.duration > 0) {
      return Math.max(0, Math.min(1, (avbPreviewAudio.currentTime || 0) / avbPreviewAudio.duration));
    }
    return 0;
  }

  function progressToDeg(p) {
    return TONEARM_OUTER_DEG + (TONEARM_INNER_DEG - TONEARM_OUTER_DEG) * Math.max(0, Math.min(1, p));
  }

  function smoothDamp(cur, target, vel, smoothTime, dt) {
    const omega = 2 / Math.max(0.01, smoothTime);
    const x = omega * dt;
    const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const change = cur - target;
    const temp = (vel + omega * change) * dt;
    return [target + (change + temp) * exp, (vel - omega * temp) * exp];
  }

  function startTonearmLoop() {
    if (tonearmRafId) return;
    const arm = document.querySelector(".avb-tonearm-arm");
    if (arm) arm.style.transition = "none";
    tonearmLastTs = performance.now();
    tonearmRafId = requestAnimationFrame(tonearmTick);
  }

  function tonearmTick(nowTs) {
    const arm = document.querySelector(".avb-tonearm-arm");
    if (!arm) { tonearmRafId = null; return; }
    const dt = Math.max(0.001, Math.min(0.05, (nowTs - tonearmLastTs) * 0.001));
    tonearmLastTs = nowTs;
    let target = TONEARM_REST_DEG;
    if (tonearmIsPlaying) {
      const base = progressToDeg(getTonearmProgress());
      const t = (nowTs - tonearmStartTs) * 0.001;
      target = Math.max(TONEARM_INNER_DEG, Math.min(TONEARM_OUTER_DEG, base + Math.sin(t * 2.2) * 0.25 + Math.sin(t * 5.1) * 0.09));
    } else if (tonearmTargetOverride !== null) {
      target = tonearmTargetOverride;
    }
    const dragging = Boolean(avbSeek && avbSeek.matches(":active"));
    const smoothTime = !tonearmIsPlaying ? (tonearmTargetOverride !== null ? 0.18 : 0.28) : (dragging ? 0.16 : 0.24);
    const [nextDeg, nextVel] = smoothDamp(tonearmCurrentDeg, target, tonearmVelocity, smoothTime, dt);
    tonearmCurrentDeg = Math.max(TONEARM_INNER_DEG, Math.min(TONEARM_REST_DEG + 1, nextDeg));
    tonearmVelocity = nextVel;
    arm.style.transform = `rotate(${tonearmCurrentDeg.toFixed(3)}deg)`;
    if (!tonearmIsPlaying && Math.abs(target - tonearmCurrentDeg) < 0.025 && Math.abs(tonearmVelocity) < 0.04) {
      tonearmCurrentDeg = target;
      tonearmVelocity = 0;
      arm.style.transform = `rotate(${target.toFixed(3)}deg)`;
      tonearmRafId = null;
      return;
    }
    tonearmRafId = requestAnimationFrame(tonearmTick);
  }

  function setTonearmPlaying(playing) {
    const next = Boolean(playing);
    if (next === tonearmIsPlaying) return;
    tonearmIsPlaying = next;
    tonearmTargetOverride = null;
    if (next) tonearmStartTs = performance.now();
    startTonearmLoop();
  }

  function syncTonearmToSeek(p) {
    const target = Math.max(TONEARM_INNER_DEG, Math.min(TONEARM_OUTER_DEG, progressToDeg(p)));
    if (!tonearmIsPlaying) tonearmTargetOverride = target;
    startTonearmLoop();
  }

  function updatePlayUi(playing) {
    if (avbPlayBtn) {
      const icon = avbPlayBtn.querySelector(".abb-btn-icon");
      if (icon) icon.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
      avbPlayBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
      avbPlayBtn.setAttribute("title", playing ? "Pause (Space)" : "Play (Space)");
    }
    if (avbVinylDisc) avbVinylDisc.classList.toggle("is-spinning", Boolean(playing));
    if (avbVinylWrap) avbVinylWrap.classList.toggle("is-playing", Boolean(playing));
    setTonearmPlaying(playing);
  }

  function getSafeGainMultiplier() {
    const requested = Math.max(0, Math.min(1000, Number(avbGain ? avbGain.value : 150))) / 100;
    return Number.isFinite(requested) ? requested : 1.5;
  }

  function formatGainLabel(pct) {
    const n = Math.max(0, Math.min(1000, Number(pct) || 0));
    if (n === 0) return "0% (Muted)";
    const db = 20 * Math.log10(n / 100);
    const sign = db >= 0 ? "+" : "";
    return `${n}% (${sign}${db.toFixed(1)} dB)`;
  }

  function ensureAudioGraph(forVideo = false) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    try {
      if (!graphReady) {
        audioCtx = new Ctx();
        inputGainNode = audioCtx.createGain();
        inputGainNode.gain.value = 1;

        boostGainNode = audioCtx.createGain();
        boostGainNode.gain.value = getSafeGainMultiplier();

        limiterNode = audioCtx.createDynamicsCompressor();
        limiterNode.threshold.value = -1.5;
        limiterNode.knee.value = 4;
        limiterNode.ratio.value = 12;
        limiterNode.attack.value = 0.002;
        limiterNode.release.value = 0.1;

        wetGainNode = audioCtx.createGain();
        dryGainNode = audioCtx.createGain();
        wetGainNode.gain.value = isBypassed ? 0 : 1;
        dryGainNode.gain.value = isBypassed ? 1 : 0;

        inputGainNode.connect(boostGainNode);
        boostGainNode.connect(limiterNode);
        limiterNode.connect(wetGainNode);
        wetGainNode.connect(audioCtx.destination);

        inputGainNode.connect(dryGainNode);
        dryGainNode.connect(audioCtx.destination);

        graphReady = true;
      }
      if (!forVideo && avbPreviewAudio && !sourceNode) {
        sourceNode = audioCtx.createMediaElementSource(avbPreviewAudio);
        sourceNode.connect(inputGainNode);
      }
      if (forVideo && videoEl && !videoSourceNode) {
        videoSourceNode = audioCtx.createMediaElementSource(videoEl);
        videoSourceNode.connect(inputGainNode);
      }
      applyGainParams();
      return true;
    } catch {
      return false;
    }
  }

  function applyGainParams() {
    if (!graphReady || !audioCtx) return;
    const now = audioCtx.currentTime;
    if (boostGainNode) boostGainNode.gain.setTargetAtTime(getSafeGainMultiplier(), now, 0.015);
    if (wetGainNode && dryGainNode) {
      wetGainNode.gain.setTargetAtTime(isBypassed ? 0 : 1, now, 0.015);
      dryGainNode.gain.setTargetAtTime(isBypassed ? 1 : 0, now, 0.015);
    }
  }

  function cancelFade() {
    if (!fadeState) return;
    if (fadeState.timer) clearTimeout(fadeState.timer);
    if (fadeState.rafId) cancelAnimationFrame(fadeState.rafId);
    fadeState = null;
  }

  async function smoothPlay() {
    if (!avbPreviewAudio || !avbPreviewAudio.src) return;
    ensureAudioGraph();
    if (audioCtx && audioCtx.state === "suspended") {
      try { await audioCtx.resume(); } catch {}
    }
    const reversing = fadeState && fadeState.mode === "out" && !avbPreviewAudio.paused;
    cancelFade();
    const st = { mode: "in", timer: null, rafId: null };
    fadeState = st;
    const targetVol = isMuted ? 0 : (Number(avbVolume ? avbVolume.value : 0.8) || 0.8);

    if (graphReady && audioCtx && inputGainNode) {
      const now = audioCtx.currentTime;
      const startG = reversing ? Math.max(0.0001, Math.min(1, inputGainNode.gain.value || 0.0001)) : 0.0001;
      try {
        inputGainNode.gain.cancelScheduledValues(now);
        inputGainNode.gain.setValueAtTime(startG, now);
        inputGainNode.gain.linearRampToValueAtTime(1, now + PLAY_FADE_SEC);
      } catch { inputGainNode.gain.value = 1; }
      avbPreviewAudio.muted = isMuted;
      avbPreviewAudio.volume = targetVol;
    } else {
      avbPreviewAudio.muted = isMuted;
      avbPreviewAudio.volume = targetVol;
    }

    updatePlayUi(true);
    try {
      if (avbPreviewAudio.paused) await avbPreviewAudio.play();
    } catch {
      cancelFade();
      updatePlayUi(false);
      return;
    }
    st.timer = setTimeout(() => {
      if (fadeState !== st) return;
      fadeState = null;
    }, Math.round(PLAY_FADE_SEC * 1000) + 40);
  }

  function smoothPause() {
    if (!avbPreviewAudio || avbPreviewAudio.paused) return;
    if (fadeState && fadeState.mode === "out") return;
    cancelFade();
    const st = { mode: "out", timer: null, rafId: null };
    fadeState = st;
    updatePlayUi(false);

    if (graphReady && audioCtx && inputGainNode) {
      const now = audioCtx.currentTime;
      const startG = Math.max(0, Math.min(1, Number.isFinite(inputGainNode.gain.value) ? inputGainNode.gain.value : 1));
      try {
        inputGainNode.gain.cancelScheduledValues(now);
        inputGainNode.gain.setValueAtTime(startG, now);
        inputGainNode.gain.linearRampToValueAtTime(0, now + PAUSE_FADE_SEC);
        inputGainNode.gain.setValueAtTime(0, now + PAUSE_FADE_SEC + 0.01);
      } catch {}
    } else {
      avbPreviewAudio.volume = 0;
    }

    st.timer = setTimeout(() => {
      if (fadeState !== st) return;
      fadeState = null;
      if (graphReady && audioCtx && inputGainNode) {
        try {
          const now = audioCtx.currentTime;
          inputGainNode.gain.cancelScheduledValues(now);
          inputGainNode.gain.setValueAtTime(0, now);
        } catch {}
      }
      try { avbPreviewAudio.pause(); } catch {}
    }, Math.round(PAUSE_FADE_SEC * 1000) + PAUSE_FLUSH_MS);
  }

  function togglePlay() {
    if (!avbPreviewAudio || !avbPreviewAudio.src) return;
    if (fadeState && fadeState.mode === "out") { smoothPlay(); return; }
    if (avbPreviewAudio.paused) smoothPlay();
    else smoothPause();
  }

  function setPosterUrl(url) {
    if (avbPosterUrl && avbPosterUrl.startsWith("blob:")) {
      try { URL.revokeObjectURL(avbPosterUrl); } catch {}
    }
    avbPosterUrl = url || "";
    if (!avbVinylPoster || !avbVinylFallback) return;
    if (avbPosterUrl) {
      avbVinylPoster.src = avbPosterUrl;
      avbVinylPoster.classList.remove("hidden");
      avbVinylFallback.classList.add("hidden");
    } else {
      avbVinylPoster.removeAttribute("src");
      avbVinylPoster.classList.add("hidden");
      avbVinylFallback.classList.remove("hidden");
    }
  }

  function extractId3Artwork(bytes) {
    try {
      if (bytes.length < 10 || bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) return null;
      const ver = bytes[3];
      const tagSize = ((bytes[6] & 0x7f) << 21) | ((bytes[7] & 0x7f) << 14) | ((bytes[8] & 0x7f) << 7) | (bytes[9] & 0x7f);
      let pos = 10;
      const end = Math.min(bytes.length, 10 + tagSize);
      while (pos + 10 < end) {
        const frameId = String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
        const size = ver === 4
          ? ((bytes[pos + 4] & 0x7f) << 21) | ((bytes[pos + 5] & 0x7f) << 14) | ((bytes[pos + 6] & 0x7f) << 7) | (bytes[pos + 7] & 0x7f)
          : (bytes[pos + 4] << 24) | (bytes[pos + 5] << 16) | (bytes[pos + 6] << 8) | bytes[pos + 7];
        if (!size || size <= 0) break;
        pos += 10;
        if (frameId === "APIC" && pos + size <= end) {
          const enc = bytes[pos];
          let i = pos + 1;
          while (i < pos + size && bytes[i] !== 0) i++;
          const mime = new TextDecoder().decode(bytes.subarray(pos + 1, i)) || "image/jpeg";
          i += 2; // null + picture type
          if (enc === 1 || enc === 2) {
            while (i + 1 < pos + size && !(bytes[i] === 0 && bytes[i + 1] === 0)) i += 2;
            i += 2;
          } else {
            while (i < pos + size && bytes[i] !== 0) i++;
            i += 1;
          }
          if (i < pos + size) return URL.createObjectURL(new Blob([bytes.subarray(i, pos + size)], { type: mime }));
        }
        pos += size;
      }
    } catch {}
    return null;
  }

  async function loadPosterForFile(file) {
    setPosterUrl("");
    if (!file) return;
    try {
      const slice = new Uint8Array(await file.slice(0, Math.min(file.size, 4 * 1024 * 1024)).arrayBuffer());
      const url = extractId3Artwork(slice);
      if (url && avbSelectedFile === file) setPosterUrl(url);
    } catch {}
  }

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

  function clearMedia() {
    if (activeJob) {
      activeJob.cancel({ clearStatus: true });
      activeJob = null;
    }
    cancelFade();
    clearVideoHideTimer();
    stopVideoAmbient();
    avbSelectedFile = null;
    avbOutBlob = null;
    avbPendingAudioTime = 0;
    avbPendingVideoTime = 0;
    if (avbPreviewAudio) {
      avbPreviewAudio.pause();
      avbPreviewAudio.removeAttribute("src");
      avbPreviewAudio.load();
    }
    if (videoEl) {
      videoEl.pause();
      videoEl.removeAttribute("src");
      videoEl.load();
    }
    if (avbPreviewUrl) {
      URL.revokeObjectURL(avbPreviewUrl);
      avbPreviewUrl = "";
    }
    setPosterUrl("");
    updatePlayUi(false);
    if (avbSeek) { avbSeek.value = "0"; setRangeProgress(avbSeek); }
    if (avbTime) avbTime.textContent = "0:00 / 0:00";
    if (avbPreviewMeta) avbPreviewMeta.textContent = "";
    if (avbPreviewCard) avbPreviewCard.classList.add("hidden");
    if (videoShell) {
      videoShell.classList.add("hidden");
      videoShell.classList.remove("has-ambient-on", "vp-controls-hidden");
    }
    if (ambientCanvas) ambientCanvas.classList.remove("is-active");
    if (innerAmbientCanvas) innerAmbientCanvas.classList.remove("is-active");
    if (avbDrop) avbDrop.classList.remove("hidden");
    if (avbMeta) avbMeta.textContent = "";
    resetExportButtons();
    avbStatusSet("");
    writeAvbSettings({ audioTime: 0, videoTime: 0 });
    void deleteAvbMedia();
  }

  function setAvbFile(file, { isRestore = false } = {}) {
    if (!file || !(file.type.startsWith("audio/") || file.type.startsWith("video/") || /\.(mp3|wav|m4a|aac|flac|ogg|webm|mp4|mov|mkv|avi|m4v|ogv)$/i.test(file.name || ""))) {
      avbStatusSet("Please select audio/video file.", "error");
      return;
    }
    if (activeJob) {
      activeJob.cancel({ clearStatus: true });
      activeJob = null;
    }
    cancelFade();
    clearVideoHideTimer();
    stopVideoAmbient();
    if (avbPreviewAudio) { avbPreviewAudio.pause(); avbPreviewAudio.removeAttribute("src"); avbPreviewAudio.load(); }
    if (videoEl) { videoEl.pause(); videoEl.removeAttribute("src"); videoEl.load(); }
    if (avbPreviewUrl) URL.revokeObjectURL(avbPreviewUrl);

    const isVid = isVideoFile(file);
    avbSelectedFile = file;
    avbOutBlob = null;
    avbOutputExt = isVid ? "mp4" : "mp3";
    resetExportButtons();
    avbPreviewUrl = URL.createObjectURL(file);
    if (!isRestore) {
      avbPendingAudioTime = 0;
      avbPendingVideoTime = 0;
      writeAvbSettings({ audioTime: 0, videoTime: 0 });
      void saveAvbMedia(file);
    }

    if (avbDrop) avbDrop.classList.add("hidden");
    if (avbMeta) avbMeta.textContent = "";
    avbStatusSet("");

    if (isVid && videoEl && videoShell) {
      if (avbPreviewCard) avbPreviewCard.classList.add("hidden");
      setPosterUrl("");
      if (videoTitle) videoTitle.textContent = cleanDisplayName(file.name) || "Video";
      if (videoSeek) { videoSeek.value = "0"; setRangeProgress(videoSeek); }
      if (videoTime) videoTime.textContent = "0:00 / 0:00";
      if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PLAY_SVG;
      videoEl.src = avbPreviewUrl;
      videoEl.loop = Boolean(videoEl.loop);
      videoEl.muted = videoMuted;
      videoEl.volume = videoMuted ? 0 : videoLastVol;
      if (videoVolume) { videoVolume.value = String(videoEl.volume); setRangeProgress(videoVolume); }
      videoShell.classList.remove("hidden");
      syncVideoAmbient();
      showVideoControls();
    } else {
      if (videoShell) {
        videoShell.classList.add("hidden");
        videoShell.classList.remove("has-ambient-on", "vp-controls-hidden");
      }
      if (avbPreviewAudio) {
        avbPreviewAudio.src = avbPreviewUrl;
        avbPreviewAudio.loop = isLooping;
        avbPreviewAudio.muted = isMuted;
        avbPreviewAudio.volume = isMuted ? 0 : (Number(avbVolume ? avbVolume.value : 0.8) || 0.8);
        avbPreviewAudio.load();
      }
      if (avbPreviewMeta) avbPreviewMeta.textContent = cleanDisplayName(file.name);
      if (avbSeek) { avbSeek.value = "0"; setRangeProgress(avbSeek); }
      if (avbTime) avbTime.textContent = "0:00 / 0:00";
      if (avbPreviewCard) avbPreviewCard.classList.remove("hidden");
      updatePlayUi(false);
      loadPosterForFile(file);
    }
  }

  const GAIN_STORAGE_KEY = "pwt_audio_volume_gain";
  const DEFAULT_GAIN_PCT = 150;

  function loadSavedGain() {
    try {
      const raw = localStorage.getItem(GAIN_STORAGE_KEY);
      if (raw === null || raw.trim() === "") return DEFAULT_GAIN_PCT;
      const num = Number(raw);
      if (!Number.isFinite(num)) return DEFAULT_GAIN_PCT;
      return Math.max(0, Math.min(1000, Math.round(num)));
    } catch (_) {
      return DEFAULT_GAIN_PCT;
    }
  }

  function saveGain(val) {
    const v = Math.max(0, Math.min(1000, Math.round(Number(val))));
    try { localStorage.setItem(GAIN_STORAGE_KEY, String(v)); } catch (_) {}
    writeAvbSettings({ gain: v });
  }

  // Event bindings
  if (avbGain) {
    const initialGain = loadSavedGain();
    avbGain.value = String(initialGain);
    if (avbGainText) avbGainText.textContent = formatGainLabel(initialGain);
    setRangeProgress(avbGain);
    avbGain.addEventListener("input", () => {
      const val = Math.max(0, Math.min(1000, Number(avbGain.value)));
      if (avbGainText) avbGainText.textContent = formatGainLabel(val);
      setRangeProgress(avbGain);
      saveGain(val);
      resetExportButtons();
      applyGainParams();
    });
    avbGain.addEventListener("change", () => saveGain(avbGain.value));
  }
  if (avbDrop) {
    avbDrop.addEventListener("click", () => avbFile && avbFile.click());
    avbDrop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); avbFile && avbFile.click(); } });
    ["dragenter", "dragover"].forEach((n) => avbDrop.addEventListener(n, (e) => { e.preventDefault(); avbDrop.classList.add("is-dragover"); }));
    ["dragleave", "dragend", "drop"].forEach((n) => avbDrop.addEventListener(n, (e) => { e.preventDefault(); avbDrop.classList.remove("is-dragover"); }));
    avbDrop.addEventListener("drop", (e) => setAvbFile(e.dataTransfer?.files?.[0] || null));
  }
  if (avbFile) avbFile.addEventListener("change", () => { if (avbFile.files?.[0]) { setAvbFile(avbFile.files[0]); avbFile.value = ""; } });
  if (avbCloseBtn) avbCloseBtn.addEventListener("click", clearMedia);
  if (avbPlayBtn) avbPlayBtn.addEventListener("click", togglePlay);
  if (avbVinylWrap) {
    avbVinylWrap.addEventListener("click", togglePlay);
    avbVinylWrap.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); togglePlay(); } });
  }
  if (avbLoopBtn) {
    avbLoopBtn.addEventListener("click", () => {
      isLooping = !isLooping;
      if (avbPreviewAudio) avbPreviewAudio.loop = isLooping;
      avbLoopBtn.classList.toggle("is-looping", isLooping);
      avbLoopBtn.setAttribute("aria-pressed", isLooping ? "true" : "false");
      avbLoopBtn.setAttribute("title", isLooping ? "Repeat On" : "Repeat Off");
      writeAvbSettings({ audioLoop: isLooping });
    });
  }
  if (avbBypassBtn) {
    avbBypassBtn.addEventListener("click", () => {
      isBypassed = !isBypassed;
      avbBypassBtn.textContent = isBypassed ? "Original" : "Boosted";
      avbBypassBtn.classList.toggle("is-bypassed", isBypassed);
      applyGainParams();
      writeAvbSettings({ audioBypass: isBypassed });
    });
  }
  if (avbSeek) {
    avbSeek.addEventListener("input", () => {
      setRangeProgress(avbSeek);
      const next = Number(avbSeek.value);
      if (avbPreviewAudio && Number.isFinite(next)) {
        avbPreviewAudio.currentTime = next;
        const maxVal = Number(avbSeek.max) || avbPreviewAudio.duration || 0;
        if (maxVal > 0) syncTonearmToSeek(next / maxVal);
      }
    });
  }
  if (avbVolume) {
    avbVolume.addEventListener("input", () => {
      const vol = Math.max(0, Math.min(1, Number(avbVolume.value) || 0));
      setRangeProgress(avbVolume);
      isMuted = vol === 0;
      if (vol > 0) lastNonZeroVol = vol;
      if (avbPreviewAudio) { avbPreviewAudio.muted = isMuted; avbPreviewAudio.volume = vol; }
      if (avbVolIcon) avbVolIcon.innerHTML = getVolumeIconSvg(vol, isMuted);
      writeAvbSettings({ audioVolume: lastNonZeroVol, audioMuted: isMuted });
    });
  }
  if (avbMuteBtn) {
    avbMuteBtn.addEventListener("click", () => {
      isMuted = !isMuted;
      const vol = isMuted ? 0 : (lastNonZeroVol > 0 ? lastNonZeroVol : 0.8);
      if (avbVolume) { avbVolume.value = String(vol); setRangeProgress(avbVolume); }
      if (avbPreviewAudio) { avbPreviewAudio.muted = isMuted; avbPreviewAudio.volume = vol; }
      if (avbVolIcon) avbVolIcon.innerHTML = getVolumeIconSvg(vol, isMuted);
      writeAvbSettings({ audioVolume: lastNonZeroVol, audioMuted: isMuted });
    });
  }
  if (avbPreviewAudio) {
    avbPreviewAudio.addEventListener("loadedmetadata", () => {
      const dur = avbPreviewAudio.duration || 0;
      if (avbSeek && Number.isFinite(dur) && dur > 0) avbSeek.max = String(dur);
      if (avbPendingAudioTime > 0 && dur > 0) {
        const target = Math.min(dur - 0.1, avbPendingAudioTime);
        avbPendingAudioTime = 0;
        if (target > 0) avbPreviewAudio.currentTime = target;
      }
      if (avbTime) avbTime.textContent = `${formatTime(avbPreviewAudio.currentTime)} / ${formatTime(dur)}`;
    });
    avbPreviewAudio.addEventListener("timeupdate", () => {
      if (avbSeek && !avbSeek.matches(":active")) {
        avbSeek.value = String(avbPreviewAudio.currentTime || 0);
        setRangeProgress(avbSeek);
      }
      if (avbTime) avbTime.textContent = `${formatTime(avbPreviewAudio.currentTime)} / ${formatTime(avbPreviewAudio.duration)}`;
      saveActivePlaybackTime(false);
    });
    avbPreviewAudio.addEventListener("seeked", () => {
      syncTonearmToSeek(getTonearmProgress());
      saveActivePlaybackTime(true);
    });
    avbPreviewAudio.addEventListener("play", () => {
      if (fadeState && fadeState.mode === "out") return;
      if (!fadeState && graphReady && audioCtx && inputGainNode && inputGainNode.gain.value < 0.99) {
        try {
          const now = audioCtx.currentTime;
          inputGainNode.gain.cancelScheduledValues(now);
          inputGainNode.gain.setValueAtTime(Math.max(0.0001, inputGainNode.gain.value || 0.0001), now);
          inputGainNode.gain.linearRampToValueAtTime(1, now + 0.18);
        } catch { inputGainNode.gain.value = 1; }
      }
      updatePlayUi(true);
    });
    avbPreviewAudio.addEventListener("pause", () => {
      saveActivePlaybackTime(true);
      if (fadeState && fadeState.mode === "out") return;
      updatePlayUi(false);
    });
    avbPreviewAudio.addEventListener("ended", () => {
      if (!isLooping) updatePlayUi(false);
    });
  }

  // --- Video Overlay Preview Player events (with live Web Audio volume boost) ---
  function toggleVideoPlay() {
    if (!videoEl || !videoEl.src) return;
    if (videoEl.paused || videoEl.ended) {
      ensureAudioGraph(true);
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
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
      const vw = Number(videoEl.videoWidth) || 16;
      const vh = Number(videoEl.videoHeight) || 9;
      if (videoShell) videoShell.style.setProperty("--avb-video-aspect", `${vw} / ${vh}`);
      const dur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
      if (avbPendingVideoTime > 0 && dur > 0) {
        const target = Math.min(dur - 0.1, avbPendingVideoTime);
        avbPendingVideoTime = 0;
        if (target > 0) videoEl.currentTime = target;
      }
      if (videoTime) videoTime.textContent = `${formatTime(videoEl.currentTime)} / ${formatTime(dur)}`;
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
      saveActivePlaybackTime(true);
    });
    videoEl.addEventListener("ended", () => {
      if (videoPlayBtn) videoPlayBtn.innerHTML = VP_PLAY_SVG;
      stopVideoAmbient();
      showVideoControls();
    });
    videoEl.addEventListener("seeked", () => {
      drawVideoAmbient(true);
      saveActivePlaybackTime(true);
    });
    videoEl.addEventListener("timeupdate", () => {
      const dur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
      if (videoSeek && !videoSeek.matches(":active") && dur > 0) {
        videoSeek.value = String((videoEl.currentTime / dur) * 100);
        setRangeProgress(videoSeek);
      }
      if (videoTime) videoTime.textContent = `${formatTime(videoEl.currentTime)} / ${formatTime(dur)}`;
      drawVideoAmbient(false);
      saveActivePlaybackTime(false);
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
  if (videoCloseBtn) videoCloseBtn.addEventListener("click", clearMedia);
  if (videoSeek) {
    videoSeek.addEventListener("input", () => {
      setRangeProgress(videoSeek);
      const dur = videoEl && Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
      if (dur > 0) {
        videoEl.currentTime = (Number(videoSeek.value) / 100) * dur;
        if (videoTime) videoTime.textContent = `${formatTime(videoEl.currentTime)} / ${formatTime(dur)}`;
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
      videoMuteBtn.innerHTML = getVolumeIconSvg(v, videoMuted);
      writeAvbSettings({ videoVolume: videoLastVol, videoMuted });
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
      if (videoMuteBtn) videoMuteBtn.innerHTML = getVolumeIconSvg(v, videoMuted);
      setRangeProgress(videoVolume);
      writeAvbSettings({ videoVolume: videoLastVol, videoMuted });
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
      writeAvbSettings({ videoLoop: videoEl.loop });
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
      writeAvbSettings({ videoAmbient: videoAmbientOn });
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

  let avbLastExportedGain = null;
  let avbToastTimer = null;

  function ensureAvbToastStyles() {
    if (document.getElementById("avb-toast-styles")) return;
    const st = document.createElement("style");
    st.id = "avb-toast-styles";
    st.textContent = `
      .avb-toast {
        position: fixed;
        left: 50%;
        bottom: 24px;
        transform: translate(-50%, 16px);
        z-index: 9999;
        width: max-content;
        max-width: calc(100vw - 28px);
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px 12px;
        padding: 12px 14px;
        border-radius: 12px;
        background: #181818;
        border: 1px solid #3A3A3A;
        color: #F1F1F1;
        font-size: 0.85rem;
        line-height: 1.4;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease, transform 0.2s ease;
        box-sizing: border-box;
      }
      .avb-toast.is-open {
        opacity: 1;
        transform: translate(-50%, 0);
        pointer-events: auto;
      }
      [data-theme="light"] .avb-toast,
      html[data-theme="light"] .avb-toast,
      body[data-theme="light"] .avb-toast {
        background: #FFFFFF;
        border-color: #CFCFCF;
        color: #0F0F0F;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.16);
      }
      .avb-toast-msg {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex: 1 1 200px;
      }
      .avb-toast-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 18px;
        height: 18px;
      }
      .avb-toast-actions {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin-left: auto;
      }
      .avb-toast-btn {
        height: 32px !important;
        min-height: 32px !important;
        padding: 0 12px !important;
        border-radius: 8px !important;
        font-size: 0.78rem !important;
        font-weight: 600 !important;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
      }
      #avbZeroGainToast button.avb-toast-btn--primary {
        background: #F1F1F1 !important;
        background-image: none !important;
        color: #0F0F0F !important;
        border: 1px solid #F1F1F1 !important;
      }
      html[data-theme="light"] #avbZeroGainToast button.avb-toast-btn--primary,
      body[data-theme="light"] #avbZeroGainToast button.avb-toast-btn--primary,
      [data-theme="light"] #avbZeroGainToast button.avb-toast-btn--primary {
        background: #0F0F0F !important;
        background-image: none !important;
        color: #FFFFFF !important;
        border-color: #0F0F0F !important;
      }
      #avbZeroGainToast button.avb-toast-btn--ghost {
        background: #262626 !important;
        background-image: none !important;
        color: #E5E5E5 !important;
        border: 1px solid #3A3A3A !important;
      }
      html[data-theme="light"] #avbZeroGainToast button.avb-toast-btn--ghost,
      body[data-theme="light"] #avbZeroGainToast button.avb-toast-btn--ghost,
      [data-theme="light"] #avbZeroGainToast button.avb-toast-btn--ghost {
        background: #F0F0F0 !important;
        background-image: none !important;
        color: #1F1F1F !important;
        border-color: #D4D4D4 !important;
      }
      @media (max-width: 640px) {
        .avb-toast {
          bottom: 80px;
          width: calc(100vw - 24px);
          max-width: calc(100vw - 24px);
        }
        .avb-toast-actions {
          width: 100%;
          justify-content: flex-end;
        }
      }
    `;
    document.head.appendChild(st);
  }

  function hideAvbToast() {
    if (avbToastTimer) {
      clearTimeout(avbToastTimer);
      avbToastTimer = null;
    }
    const existing = document.getElementById("avbZeroGainToast");
    if (existing) existing.classList.remove("is-open");
  }

  function showZeroGainToast({ onConfirm = null, durationMs = 5500, message = "Gain is 0% — the audio will have no volume if you download." } = {}) {
    ensureAvbToastStyles();
    let el = document.getElementById("avbZeroGainToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "avbZeroGainToast";
      el.className = "avb-toast";
      el.setAttribute("role", "alert");
      el.setAttribute("aria-live", "assertive");
      document.body.appendChild(el);
    }

    const actionsHtml = onConfirm
      ? `<div class="avb-toast-actions">
           <button type="button" class="avb-toast-btn avb-toast-btn--ghost" data-toast-cancel>Cancel</button>
           <button type="button" class="avb-toast-btn avb-toast-btn--primary" data-toast-confirm>Download Anyway</button>
         </div>`
      : `<div class="avb-toast-actions">
           <button type="button" class="avb-toast-btn avb-toast-btn--ghost" data-toast-cancel>OK</button>
         </div>`;

    el.innerHTML = `
      <span class="avb-toast-msg">
        <span class="avb-toast-icon" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
        </span>
        <span>${message}</span>
      </span>
      ${actionsHtml}
    `;

    el.querySelector("[data-toast-cancel]")?.addEventListener("click", hideAvbToast);
    el.querySelector("[data-toast-confirm]")?.addEventListener("click", () => {
      hideAvbToast();
      if (typeof onConfirm === "function") onConfirm();
    });

    if (avbToastTimer) clearTimeout(avbToastTimer);
    requestAnimationFrame(() => el.classList.add("is-open"));
    if (durationMs > 0) {
      avbToastTimer = setTimeout(hideAvbToast, durationMs);
    }
  }

  function getAvbExportKey() {
    if (!avbSelectedFile) return "";
    const f = avbSelectedFile;
    const fmt = isVideoFile(f) ? "mp4" : "mp3";
    const gainPct = Math.round(Math.max(0, Math.min(1000, Number(avbGain ? avbGain.value : 150))));
    return `${f.name}|${f.size}|${f.lastModified}|${fmt}|${gainPct}`;
  }

  function triggerAvbDownload() {
    if (!avbOutBlob || !avbSelectedFile) return;
    const base = window.MediaFfmpeg.baseFromName(avbSelectedFile.name, "media");
    const ext = avbOutputExt || (isVideoFile(avbSelectedFile) ? "mp4" : "mp3");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(avbOutBlob);
    a.download = `${base} volume boosted.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  async function runBoostExport() {
    if (!avbSelectedFile) { avbStatusSet("Load media first.", "error"); return; }
    const exportKey = getAvbExportKey();
    if (avbOutBlob && avbLastExportKey === exportKey) {
      triggerAvbDownload();
      avbStatusSet(
        avbLastExportedGain === 0
          ? "Downloaded (0% gain — muted)."
          : `Downloaded (${avbLastExportedGain}% effective gain).`,
        "success"
      );
      return;
    }

    if (avbDownloadBtn) avbDownloadBtn.classList.add("hidden");
    const isVid = isVideoFile(avbSelectedFile);
    const mediaEl = isVid ? videoEl : avbPreviewAudio;
    const srcDur = mediaEl && Number.isFinite(mediaEl.duration) && mediaEl.duration > 0 ? mediaEl.duration : 0;
    const abortCtrl = new AbortController();
    const job = window.MediaFfmpeg.createProcessingJob({
      statusEl: avbStatus,
      setStatus: avbStatusSet,
      disableEls: [avbRunBtn],
      expectedDuration: srcDur,
      onCancel: () => abortCtrl.abort()
    });
    activeJob = job;
    const ts = Date.now();
    const ext = window.MediaFfmpeg.extFromName(avbSelectedFile.name, isVid ? "mp4" : "mp3");
    const format = isVid ? "mp4" : "mp3";
    const inName = `in_${ts}.${ext}`;
    const outName = `boosted_${ts}.${format}`;

    job.start("Preparing media...");
    try {
      const safeGain = getSafeGainMultiplier();

      // 1. Prefer WebCodecs GPU/packet video copy + fast PCM gain boost for videos
      if (isVid && window.MediaGpuEngine && window.MediaGpuEngine.isSupported() && window.MediaGpuEngine.isAudioSupported()) {
        try {
          job.setStage("Processing (GPU)... 0%");
          const gpuOut = await window.MediaGpuEngine.boostVolume(avbSelectedFile, safeGain, {
            signal: abortCtrl.signal,
            onProgress: (p) => {
              if (!job.isCancelled()) job.setStage(`Processing (GPU)... ${Math.min(99, Math.round(p * 100))}%`);
            }
          });
          if (job.isCancelled()) return;
          avbOutputExt = "mp4";
          avbLastExportedGain = Math.round(safeGain * 100);
          avbLastExportKey = exportKey;
          avbOutBlob = gpuOut.blob;
          triggerAvbDownload();
          avbStatusSet(
            avbLastExportedGain === 0
              ? "Downloaded (0% gain — muted)."
              : `Downloaded (${avbLastExportedGain}% effective gain).`,
            "success"
          );
          return;
        } catch (gpuErr) {
          if (job.isCancelled() || gpuErr?.name === "AbortError") return;
          console.warn("GPU boostVolume fallback to FFmpeg CPU:", gpuErr);
        }
      }

      // 2. Automatic CPU fallback via FFmpeg.wasm
      job.setStage("Loading processor...");
      const ffmpeg = await window.MediaFfmpeg.ensureLoaded((p) => job.onLoadProgress(p));
      if (job.isCancelled()) return;
      job.bindFfmpeg(ffmpeg);

      const gainFilterPrimary = `volume=${safeGain.toFixed(3)},alimiter=limit=0.96`;
      const gainFilterFallback = `volume=${safeGain.toFixed(3)}`;
      job.setStage("Preparing media...");
      await window.MediaFfmpeg.writeFile(ffmpeg, inName, avbSelectedFile);
      if (job.isCancelled()) return;
      job.setStage("Processing... 0%");

      let encoded = false;
      if (isVid) {
        const videoAttempts = [
          ["-c:v", "copy", "-af", gainFilterPrimary, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"],
          ["-c:v", "copy", "-af", gainFilterFallback, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"],
          ["-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-pix_fmt", "yuv420p", "-af", gainFilterPrimary, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"],
          ["-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-pix_fmt", "yuv420p", "-af", gainFilterFallback, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"]
        ];
        for (const args of videoAttempts) {
          try {
            await ffmpeg.exec(["-y", "-i", inName, ...args, outName]);
            encoded = true;
            break;
          } catch (execErr) {
            if (job.isTerminateError(execErr)) return;
          }
        }
      } else {
        for (const filter of [gainFilterPrimary, gainFilterFallback]) {
          try {
            await ffmpeg.exec(["-y", "-i", inName, "-af", filter, "-vn", "-c:a", "libmp3lame", "-q:a", "2", outName]);
            encoded = true;
            break;
          } catch (execErr) {
            if (job.isTerminateError(execErr)) return;
          }
        }
      }
      if (job.isCancelled()) return;
      if (!encoded) throw new Error("Unable to apply gain filter");
      job.setStage("Finalizing output...");
      const bytes = await window.MediaFfmpeg.readFile(ffmpeg, outName);
      if (job.isCancelled()) return;
      avbOutputExt = format;
      avbLastExportedGain = Math.round(safeGain * 100);
      avbLastExportKey = exportKey;
      const mime = isVid ? "video/mp4" : "audio/mpeg";
      avbOutBlob = new Blob([bytes.buffer], { type: mime });
      triggerAvbDownload();
      avbStatusSet(
        avbLastExportedGain === 0
          ? "Downloaded (0% gain — muted)."
          : `Downloaded (${avbLastExportedGain}% effective gain).`,
        "success"
      );
    } catch (err) {
      if (job.isTerminateError(err) || err?.name === "AbortError") return;
      avbStatusSet(`Failed: ${err.message || "Unknown error"}`, "error");
    } finally {
      await job.finish([inName, outName]);
      if (activeJob === job) activeJob = null;
    }
  }

  // 1-click export & immediate download via FFmpeg
  if (avbRunBtn) {
    avbRunBtn.addEventListener("click", async () => {
      if (!avbSelectedFile) { avbStatusSet("Load media first.", "error"); return; }
      const gainPct = Math.round(Math.max(0, Math.min(1000, Number(avbGain ? avbGain.value : 150))));
      if (gainPct === 0) {
        showZeroGainToast({
          onConfirm: () => { void runBoostExport(); },
          durationMs: 7000,
          message: "Gain is 0% — the audio will have no volume if you download."
        });
        return;
      }
      await runBoostExport();
    });
  }

  if (avbDownloadBtn) {
    avbDownloadBtn.addEventListener("click", () => {
      if (!avbOutBlob || !avbSelectedFile) return;
      triggerAvbDownload();
    });
  }

  window.addEventListener("pagehide", () => saveActivePlaybackTime(true));
  window.addEventListener("beforeunload", () => {
    saveActivePlaybackTime(true);
    if (avbPreviewUrl) URL.revokeObjectURL(avbPreviewUrl);
    if (avbPosterUrl) URL.revokeObjectURL(avbPosterUrl);
  });

  // ==================== Player Keyboard Shortcuts & Hover Tooltips ====================
  function setTip(el, label, kbd) {
    if (el && typeof window.pwtSetShortcutTip === "function") {
      window.pwtSetShortcutTip(el, label, kbd);
    }
  }

  window.__pwtExtraShortcuts = [
    {
      title: "Media Player",
      items: [
        ["Play / Pause", "Space / K"],
        ["Seek backward 5s", "← / J"],
        ["Seek forward 5s", "→ / L"],
        ["Mute / Unmute", "M"],
        ["Preview volume up / down", "Shift+↑ / Shift+↓"],
        ["Loop On / Off", "R"],
        ["Toggle Boosted / Original", "B"],
        ["Download Media", "D"],
        ["Close loaded file", "Esc"]
      ]
    }
  ];

  function bindAvbShortcutTooltips() {
    setTip(avbPlayBtn, avbPreviewAudio && !avbPreviewAudio.paused ? "Pause" : "Play", "Space");
    setTip(avbMuteBtn, isMuted ? "Unmute" : "Mute", "M");
    setTip(avbLoopBtn, isLooping ? "Loop On" : "Loop Off", "R");
    setTip(avbBypassBtn, isBypassed ? "Original" : "Boosted", "B");
    setTip(avbSeek, "Seek", "← / →");
    setTip(avbVolume, "Volume", "Shift+↑ / ↓");
    setTip(avbRunBtn, "Download Media", "D");
    setTip(avbCloseBtn, "Close", "Esc");
  }

  function isAvbTyping(el) {
    if (!el) return false;
    const tag = (el.tagName || "").toLowerCase();
    if (tag === "input") {
      const t = (el.type || "").toLowerCase();
      return !["range", "button", "checkbox", "radio", "file"].includes(t);
    }
    return tag === "textarea" || tag === "select" || Boolean(el.isContentEditable);
  }

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || isAvbTyping(e.target)) return;
    const key = (e.key || "").toLowerCase();
    const isVidActive = Boolean(videoShell && !videoShell.classList.contains("hidden"));

    if (e.shiftKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      const volInput = isVidActive ? videoVolume : avbVolume;
      if (!volInput) return;
      e.preventDefault();
      const step = e.key === "ArrowUp" ? 0.05 : -0.05;
      const nextVol = Math.max(0, Math.min(1, Math.round(((Number(volInput.value) || 0) + step) * 20) / 20));
      volInput.value = String(nextVol);
      volInput.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }

    if (e.shiftKey) return;

    if (e.key === "Escape" && avbSelectedFile) {
      if (document.querySelector(".nav-drawer.is-open") || document.querySelector(".pwt-kbd-modal-overlay.is-open")) return;
      e.preventDefault();
      clearMedia();
      return;
    }

    if (e.code === "Space" || key === "k") {
      const tgt = e.target;
      const tag = tgt && tgt.tagName ? tgt.tagName.toLowerCase() : "";
      if (e.code === "Space" && (tag === "button" || tag === "a" || tag === "summary") && tgt !== avbPlayBtn && tgt !== videoPlayBtn) return;
      if (!avbSelectedFile) return;
      e.preventDefault();
      if (isVidActive) toggleVideoPlay();
      else if (avbPlayBtn) avbPlayBtn.click();
      return;
    }

    if (key === "m") { e.preventDefault(); (isVidActive ? videoMuteBtn : avbMuteBtn)?.click(); return; }
    if (key === "r") { e.preventDefault(); (isVidActive ? videoLoopBtn : avbLoopBtn)?.click(); return; }
    if (key === "b" && avbBypassBtn) { e.preventDefault(); avbBypassBtn.click(); return; }
    if (key === "d" && avbRunBtn && !avbRunBtn.disabled && avbSelectedFile) { e.preventDefault(); avbRunBtn.click(); return; }

    const activeMedia = isVidActive ? videoEl : avbPreviewAudio;
    if ((e.key === "ArrowLeft" || key === "j") && activeMedia && activeMedia.src) {
      e.preventDefault();
      activeMedia.currentTime = Math.max(0, (activeMedia.currentTime || 0) - 5);
      return;
    }
    if ((e.key === "ArrowRight" || key === "l") && activeMedia && activeMedia.src) {
      e.preventDefault();
      const maxDur = Number.isFinite(activeMedia.duration) ? activeMedia.duration : 0;
      activeMedia.currentTime = Math.min(maxDur || Infinity, (activeMedia.currentTime || 0) + 5);
    }
  });

  bindAvbShortcutTooltips();
  setTimeout(bindAvbShortcutTooltips, 180);

  if (avbGain) setRangeProgress(avbGain);
  if (avbVolume) setRangeProgress(avbVolume);

  async function restoreAvbState() {
    avbIsRestoring = true;
    try {
      const s = readAvbSettings();
      if (typeof s.gain === "number" && Number.isFinite(s.gain) && avbGain) {
        const g = Math.max(0, Math.min(1000, Math.round(s.gain)));
        avbGain.value = String(g);
        if (avbGainText) avbGainText.textContent = formatGainLabel(g);
        setRangeProgress(avbGain);
      }
      if (typeof s.audioVolume === "number" && Number.isFinite(s.audioVolume)) {
        lastNonZeroVol = Math.max(0, Math.min(1, s.audioVolume));
      }
      if (typeof s.audioMuted === "boolean") isMuted = s.audioMuted;
      if (typeof s.audioLoop === "boolean") {
        isLooping = s.audioLoop;
        if (avbPreviewAudio) avbPreviewAudio.loop = isLooping;
        if (avbLoopBtn) {
          avbLoopBtn.classList.toggle("is-looping", isLooping);
          avbLoopBtn.setAttribute("aria-pressed", isLooping ? "true" : "false");
          avbLoopBtn.setAttribute("title", isLooping ? "Repeat On" : "Repeat Off");
        }
      }
      if (typeof s.audioBypass === "boolean") {
        isBypassed = s.audioBypass;
        if (avbBypassBtn) {
          avbBypassBtn.textContent = isBypassed ? "Original" : "Boosted";
          avbBypassBtn.classList.toggle("is-bypassed", isBypassed);
        }
      }
      const aVol = isMuted ? 0 : lastNonZeroVol;
      if (avbVolume) { avbVolume.value = String(aVol); setRangeProgress(avbVolume); }
      if (avbVolIcon) avbVolIcon.innerHTML = getVolumeIconSvg(aVol, isMuted);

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
      if (videoMuteBtn) videoMuteBtn.innerHTML = getVolumeIconSvg(vVol, videoMuted);

      avbPendingAudioTime = typeof s.audioTime === "number" && s.audioTime > 0 ? s.audioTime : 0;
      avbPendingVideoTime = typeof s.videoTime === "number" && s.videoTime > 0 ? s.videoTime : 0;

      const savedFile = await loadAvbMedia();
      if (savedFile) setAvbFile(savedFile, { isRestore: true });
    } finally {
      avbIsRestoring = false;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { void restoreAvbState(); });
  } else {
    void restoreAvbState();
  }
})();
