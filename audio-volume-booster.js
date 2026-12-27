(function () {
  const avbFile = document.getElementById("avbFile");
  const avbDrop = document.getElementById("avbDrop");
  const avbGain = document.getElementById("avbGain");
  const avbGainText = document.getElementById("avbGainText");
  const avbFormat = document.getElementById("avbFormat");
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

  // Web Audio graph
  let audioCtx = null;
  let sourceNode = null;
  let inputGainNode = null;
  let boostGainNode = null;
  let limiterNode = null;
  let wetGainNode = null;
  let dryGainNode = null;
  let graphReady = false;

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

  function ensureAudioGraph() {
    if (graphReady) return true;
    if (!avbPreviewAudio) return false;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    try {
      audioCtx = new Ctx();
      sourceNode = audioCtx.createMediaElementSource(avbPreviewAudio);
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

      sourceNode.connect(inputGainNode);
      inputGainNode.connect(boostGainNode);
      boostGainNode.connect(limiterNode);
      limiterNode.connect(wetGainNode);
      wetGainNode.connect(audioCtx.destination);

      inputGainNode.connect(dryGainNode);
      dryGainNode.connect(audioCtx.destination);

      graphReady = true;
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

  function clearMedia() {
    cancelFade();
    avbSelectedFile = null;
    avbOutBlob = null;
    if (avbPreviewAudio) {
      avbPreviewAudio.pause();
      avbPreviewAudio.removeAttribute("src");
      avbPreviewAudio.load();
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
    if (avbDrop) avbDrop.classList.remove("hidden");
    if (avbMeta) avbMeta.textContent = "";
    resetExportButtons();
    avbStatusSet("");
  }

  function setAvbFile(file) {
    if (!file || !(file.type.startsWith("audio/") || file.type.startsWith("video/") || /\.(mp3|wav|m4a|aac|flac|ogg|webm|mp4|mov|mkv)$/i.test(file.name || ""))) {
      avbStatusSet("Please select audio/video file.", "error");
      return;
    }
    cancelFade();
    avbSelectedFile = file;
    avbOutBlob = null;
    avbOutputExt = avbFormat ? avbFormat.value : "mp3";
    resetExportButtons();
    if (avbPreviewUrl) URL.revokeObjectURL(avbPreviewUrl);
    avbPreviewUrl = URL.createObjectURL(file);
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
    if (avbDrop) avbDrop.classList.add("hidden");
    if (avbPreviewCard) avbPreviewCard.classList.remove("hidden");
    if (avbMeta) avbMeta.textContent = "";
    updatePlayUi(false);
    avbStatusSet("");
    loadPosterForFile(file);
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
    try {
      localStorage.setItem(GAIN_STORAGE_KEY, String(Math.max(0, Math.min(1000, Math.round(Number(val))))));
    } catch (_) {}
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
  const FORMAT_STORAGE_KEY = "pwt_audio_volume_format";
  const VALID_FORMATS = ["mp3", "wav", "m4a"];

  function loadSavedFormat() {
    try {
      const raw = String(localStorage.getItem(FORMAT_STORAGE_KEY) || "").toLowerCase();
      return VALID_FORMATS.includes(raw) ? raw : "mp3";
    } catch (_) {
      return "mp3";
    }
  }

  function saveFormat(val) {
    try {
      const v = String(val || "").toLowerCase();
      if (VALID_FORMATS.includes(v)) localStorage.setItem(FORMAT_STORAGE_KEY, v);
    } catch (_) {}
  }

  if (avbFormat) {
    avbFormat.value = loadSavedFormat();
    avbFormat.addEventListener("change", () => {
      saveFormat(avbFormat.value);
      resetExportButtons();
    });
    if (avbFormat.closest(".pwt-select-wrap")) {
      avbFormat.dispatchEvent(new Event("change", { bubbles: true }));
    }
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
    });
  }
  if (avbBypassBtn) {
    avbBypassBtn.addEventListener("click", () => {
      isBypassed = !isBypassed;
      avbBypassBtn.textContent = isBypassed ? "Original" : "Boosted";
      avbBypassBtn.classList.toggle("is-bypassed", isBypassed);
      applyGainParams();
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
    });
  }
  if (avbMuteBtn) {
    avbMuteBtn.addEventListener("click", () => {
      isMuted = !isMuted;
      const vol = isMuted ? 0 : (lastNonZeroVol > 0 ? lastNonZeroVol : 0.8);
      if (avbVolume) { avbVolume.value = String(vol); setRangeProgress(avbVolume); }
      if (avbPreviewAudio) { avbPreviewAudio.muted = isMuted; avbPreviewAudio.volume = vol; }
      if (avbVolIcon) avbVolIcon.innerHTML = getVolumeIconSvg(vol, isMuted);
    });
  }
  if (avbPreviewAudio) {
    avbPreviewAudio.addEventListener("loadedmetadata", () => {
      const dur = avbPreviewAudio.duration || 0;
      if (avbSeek && Number.isFinite(dur) && dur > 0) avbSeek.max = String(dur);
      if (avbTime) avbTime.textContent = `${formatTime(avbPreviewAudio.currentTime)} / ${formatTime(dur)}`;
    });
    avbPreviewAudio.addEventListener("timeupdate", () => {
      if (avbSeek && !avbSeek.matches(":active")) {
        avbSeek.value = String(avbPreviewAudio.currentTime || 0);
        setRangeProgress(avbSeek);
      }
      if (avbTime) avbTime.textContent = `${formatTime(avbPreviewAudio.currentTime)} / ${formatTime(avbPreviewAudio.duration)}`;
    });
    avbPreviewAudio.addEventListener("seeked", () => syncTonearmToSeek(getTonearmProgress()));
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
      if (fadeState && fadeState.mode === "out") return;
      updatePlayUi(false);
    });
    avbPreviewAudio.addEventListener("ended", () => {
      if (!isLooping) updatePlayUi(false);
    });
  }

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
    const fmt = avbFormat.value === "wav" ? "wav" : avbFormat.value === "m4a" ? "m4a" : "mp3";
    const gainPct = Math.round(Math.max(0, Math.min(1000, Number(avbGain ? avbGain.value : 150))));
    return `${f.name}|${f.size}|${f.lastModified}|${fmt}|${gainPct}`;
  }

  function triggerAvbDownload() {
    if (!avbOutBlob || !avbSelectedFile) return;
    const base = window.MediaFfmpeg.baseFromName(avbSelectedFile.name, "audio");
    const ext = avbOutputExt || (avbFormat.value === "wav" ? "wav" : avbFormat.value === "m4a" ? "m4a" : "mp3");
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
    const srcDur = avbPreviewAudio && Number.isFinite(avbPreviewAudio.duration) && avbPreviewAudio.duration > 0 ? avbPreviewAudio.duration : 0;
    const job = window.MediaFfmpeg.createProcessingJob({
      statusEl: avbStatus,
      setStatus: avbStatusSet,
      disableEls: [avbRunBtn],
      expectedDuration: srcDur
    });
    const ts = Date.now();
    const ext = window.MediaFfmpeg.extFromName(avbSelectedFile.name, "dat");
    const format = avbFormat.value === "wav" ? "wav" : avbFormat.value === "m4a" ? "m4a" : "mp3";
    const inName = `in_${ts}.${ext}`;
    const outName = `boosted_${ts}.${format}`;

    job.start("Loading processor...");
    try {
      const ffmpeg = await window.MediaFfmpeg.ensureLoaded((p) => job.onLoadProgress(p));
      if (job.isCancelled()) return;
      job.bindFfmpeg(ffmpeg);

      const safeGain = getSafeGainMultiplier();
      const gainFilterPrimary = `volume=${safeGain.toFixed(3)},alimiter=limit=0.96`;
      const gainFilterFallback = `volume=${safeGain.toFixed(3)}`;
      job.setStage("Preparing audio...");
      await window.MediaFfmpeg.writeFile(ffmpeg, inName, avbSelectedFile);
      if (job.isCancelled()) return;
      job.setStage("Processing... 0%");

      const codecArgs = format === "wav"
        ? ["-vn", "-c:a", "pcm_s16le"]
        : format === "m4a"
          ? ["-vn", "-c:a", "aac", "-b:a", "192k"]
          : ["-vn", "-c:a", "libmp3lame", "-q:a", "2"];

      let encoded = false;
      for (const filter of [gainFilterPrimary, gainFilterFallback]) {
        try {
          await ffmpeg.exec(["-y", "-i", inName, "-af", filter, ...codecArgs, outName]);
          encoded = true;
          break;
        } catch (execErr) {
          if (job.isTerminateError(execErr)) return;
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
      const mime = format === "wav" ? "audio/wav" : format === "m4a" ? "audio/mp4" : "audio/mpeg";
      avbOutBlob = new Blob([bytes.buffer], { type: mime });
      triggerAvbDownload();
      avbStatusSet(
        avbLastExportedGain === 0
          ? "Downloaded (0% gain — muted)."
          : `Downloaded (${avbLastExportedGain}% effective gain).`,
        "success"
      );
    } catch (err) {
      if (job.isTerminateError(err)) return;
      avbStatusSet(`Failed: ${err.message || "Unknown error"}`, "error");
    } finally {
      await job.finish([inName, outName]);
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

  window.addEventListener("beforeunload", () => {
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
      title: "Audio Player",
      items: [
        ["Play / Pause", "Space / K"],
        ["Seek backward 5s", "← / J"],
        ["Seek forward 5s", "→ / L"],
        ["Mute / Unmute", "M"],
        ["Preview volume up / down", "Shift+↑ / Shift+↓"],
        ["Loop On / Off", "R"],
        ["Toggle Boosted / Original", "B"],
        ["Download Audio", "D"],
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
    setTip(avbRunBtn, "Download Audio", "D");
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

    if (e.shiftKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      if (!avbVolume) return;
      e.preventDefault();
      const step = e.key === "ArrowUp" ? 0.05 : -0.05;
      const nextVol = Math.max(0, Math.min(1, Math.round(((Number(avbVolume.value) || 0) + step) * 20) / 20));
      avbVolume.value = String(nextVol);
      avbVolume.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }

    if (e.shiftKey) return;

    if (e.key === "Escape" && avbCloseBtn && avbPreviewCard && !avbPreviewCard.classList.contains("hidden")) {
      if (document.querySelector(".nav-drawer.is-open") || document.querySelector(".pwt-kbd-modal-overlay.is-open")) return;
      e.preventDefault();
      avbCloseBtn.click();
      return;
    }

    if (e.code === "Space" || key === "k") {
      const tgt = e.target;
      const tag = tgt && tgt.tagName ? tgt.tagName.toLowerCase() : "";
      if (e.code === "Space" && (tag === "button" || tag === "a" || tag === "summary") && tgt !== avbPlayBtn) return;
      if (!avbPlayBtn || (avbPreviewCard && avbPreviewCard.classList.contains("hidden"))) return;
      e.preventDefault();
      avbPlayBtn.click();
      return;
    }

    if (key === "m" && avbMuteBtn) { e.preventDefault(); avbMuteBtn.click(); return; }
    if (key === "r" && avbLoopBtn) { e.preventDefault(); avbLoopBtn.click(); return; }
    if (key === "b" && avbBypassBtn) { e.preventDefault(); avbBypassBtn.click(); return; }
    if (key === "d" && avbRunBtn && !avbRunBtn.disabled && avbSelectedFile) { e.preventDefault(); avbRunBtn.click(); return; }

    if ((e.key === "ArrowLeft" || key === "j") && avbPreviewAudio && avbPreviewAudio.src) {
      e.preventDefault();
      const target = Math.max(0, (avbPreviewAudio.currentTime || 0) - 5);
      avbPreviewAudio.currentTime = target;
      if (avbSeek) { avbSeek.value = String(target); setRangeProgress(avbSeek); }
      return;
    }

    if ((e.key === "ArrowRight" || key === "l") && avbPreviewAudio && avbPreviewAudio.src) {
      e.preventDefault();
      const maxDur = Number.isFinite(avbPreviewAudio.duration) ? avbPreviewAudio.duration : 0;
      const target = Math.min(maxDur || Infinity, (avbPreviewAudio.currentTime || 0) + 5);
      avbPreviewAudio.currentTime = target;
      if (avbSeek) { avbSeek.value = String(target); setRangeProgress(avbSeek); }
    }
  });

  bindAvbShortcutTooltips();
  setTimeout(bindAvbShortcutTooltips, 180);

  if (avbGain) setRangeProgress(avbGain);
  if (avbVolume) setRangeProgress(avbVolume);
})();
