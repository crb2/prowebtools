(function () {
  // Normalize 127.0.0.1 to localhost so YouTube embedded player allows playback without Error 150/153
  if (typeof window !== "undefined" && window.location && window.location.hostname === "127.0.0.1") {
    try {
      window.location.replace(window.location.href.replace("//127.0.0.1", "//localhost"));
      return;
    } catch {}
  }

  const abbFile = document.getElementById("abbFile");
  const abbDrop = document.getElementById("abbDrop");
  const abbPrevBtn = document.getElementById("abbPrevBtn");
  const abbNextBtn = document.getElementById("abbNextBtn");
  const abbCloseTrackBtn = document.getElementById("abbCloseTrackBtn");
  const abbQueuePanel = document.getElementById("abbQueuePanel");
  const abbQueueToggleBtn = document.getElementById("abbQueueToggleBtn");
  const abbQueueList = document.getElementById("abbQueueList");
  const abbQueueCount = document.getElementById("abbQueueCount");
  const abbAddMoreBtn = document.getElementById("abbAddMoreBtn");
  const abbClearQueueBtn = document.getElementById("abbClearQueueBtn");
  const abbVinylDisc = document.getElementById("abbVinylDisc");
  const abbVinylPoster = document.getElementById("abbVinylPoster");
  const abbVinylFallback = document.getElementById("abbVinylFallback");
  const posterCache = new Map();
  let posterLoadToken = 0;
  const abbBass = document.getElementById("abbBass");
  const abbBassText = document.getElementById("abbBassText");
  const abbBassPctText = document.getElementById("abbBassPctText");
  const abbBassDbText = document.getElementById("abbBassDbText");
  const abbFreq = document.getElementById("abbFreq");
  const abbFormat = document.getElementById("abbFormat");
  const abbRunBtn = document.getElementById("abbRunBtn");
  const abbDownloadBtn = document.getElementById("abbDownloadBtn");
  const abbPreviewCard = document.getElementById("abbPreviewCard");
  let abbPreviewAudio = document.getElementById("abbPreviewAudio");
  let abbPreviewAudioB = null;
  if (abbPreviewAudio && abbPreviewAudio.parentNode) {
    abbPreviewAudioB = document.createElement("audio");
    abbPreviewAudioB.id = "abbPreviewAudioB";
    abbPreviewAudioB.preload = "auto";
    abbPreviewAudioB.style.display = "none";
    abbPreviewAudio.parentNode.insertBefore(abbPreviewAudioB, abbPreviewAudio.nextSibling);
  }
  const deckList = [abbPreviewAudio, abbPreviewAudioB].filter(Boolean);
  const deckMeta = new Map();
  deckList.forEach((el) => {
    deckMeta.set(el, { el, url: "", srcNode: null, gainNode: null });
  });
  const CROSSFADE_DURATION = 3.0; // seconds (end-of-song auto-transition)
  const MANUAL_CROSSFADE_DURATION = 2.0; // seconds (playlist click / prev / next transition)
  const STORAGE_KEY_SMOOTH_SWITCH = "pwt_audio_bass_smooth_switch";
  const isSmoothSwitchEnabled = () => {
    try {
      return localStorage.getItem(STORAGE_KEY_SMOOTH_SWITCH) !== "0";
    } catch {
      return true;
    }
  };
  let crossfadeState = null; // { outEl, inEl, timer, rafId, startedAt, durationMs }
  let crossfadeStarting = false;
  let crossfadeToken = 0;
  const abbPreviewMeta = document.getElementById("abbPreviewMeta");
  const abbPlayBtn = document.getElementById("abbPlayBtn");
  const abbSeek = document.getElementById("abbSeek");
  const abbTime = document.getElementById("abbTime");
  const abbVolume = document.getElementById("abbVolume");
  const abbLoopBtn = document.getElementById("abbLoopBtn");
  const abbMuteBtn = document.getElementById("abbMuteBtn");
  const abbVolIcon = document.getElementById("abbVolIcon");
  const abbBypassBtn = document.getElementById("abbBypassBtn");
  const abbStatus = document.getElementById("abbStatus");
  const abbMeta = document.getElementById("abbMeta");
  const presetButtons = document.querySelectorAll(".abb-preset-btn");
  const abbPreviewTitle = document.getElementById("abbPreviewTitle");
  const abbPreviewBadge = document.getElementById("abbPreviewBadge");
  const abbYtAudioHost = document.getElementById("abbYtAudioHost");
  const abbYtUrl = document.getElementById("abbYtUrl");
  const abbYtBtn = document.getElementById("abbYtBtn");

  let abbSelectedFile = null;
  let abbQueue = []; // [{ id, name, type, size, file }]
  let abbActiveIndex = -1;
  let abbPendingRestoreTime = 0;
  let abbSuppressRestoreTonearmSeekEl = null;
  let abbLastSavedTime = 0;
  let abbOutBlob = null;
  let abbPreviewUrl = "";
  let abbOutputExt = "mp3";
  let isBypassed = false;
  let loopMode = "off"; // "off" | "all" | "one"
  let isLooping = false; // kept synced as (loopMode === "one")
  const STORAGE_KEY_LOOP_MODE = "pwt_audio_bass_loop_mode";
  let isMuted = false;
  let lastUnmutedVolume = 0.8;
  let currentSource = "file"; // "file" | "youtube"
  let ytPlayer = null;
  let ytPollInterval = null;
  let ytVideoId = "";
  let ytIsPlaying = false;

  // Real-time Split-Band Vocal-Preserving Audio Graph (Linkwitz-Riley 4th-Order Crossover)
  // Web Audio BiquadFilterNode lowpass/highpass Q is in dB; -3.0103 dB = exact Butterworth (Q=0.7071).
  const LR4_BUTTERWORTH_Q_DB = 20 * Math.log10(Math.SQRT1_2);
  let audioCtx = null;
  let sourceNode = null;
  let inputBus = null;
  let lowLP1 = null;
  let lowLP2 = null;
  let highHP1 = null;
  let highHP2 = null;
  let bassBoostGain = null;
  let bassFilter = null; // alias kept for safety checks
  let compressorNode = null; // bass-band-only compressor (never ducks vocals)
  let wetGain = null;
  let dryGain = null;
  let masterLimiter = null;
  let outGain = null;
  let graphReady = false;

  function resetExportButtonState() {
    if (abbDownloadBtn) abbDownloadBtn.classList.add("hidden");
    if (abbRunBtn) abbRunBtn.classList.remove("hidden");
  }

  function abbStatusSet(msg, mode = "loading") {
    if (!abbStatus) return;
    abbStatus.textContent = msg;
    if (mode === "error") abbStatus.style.color = "#ef4444";
    else if (mode === "success") abbStatus.style.color = "#22c55e";
    else abbStatus.style.color = document.body.classList.contains("dark-mode") ? "#fbfbfb" : "#2A2A2A";
  }

  const STORAGE_KEY_BASS = "pwt_audio_bass_boost";
  const STORAGE_KEY_FREQ = "pwt_audio_bass_freq";
  const STORAGE_KEY_FORMAT = "pwt_audio_bass_format";
  const STORAGE_KEY_VOLUME = "pwt_audio_bass_volume";
  const STORAGE_KEY_MUTED = "pwt_audio_bass_muted";

  const LUCIDE_PLAY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play" style="display:block;transform:translateX(1px);"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
  const LUCIDE_PAUSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause" style="display:block;"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
  const LUCIDE_REPEAT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-repeat"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`;
  const LUCIDE_REPEAT_1_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-repeat-1"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><path d="M11 10h1v4"/></svg>`;
  const LUCIDE_VOLUME_2_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  const LUCIDE_VOLUME_1_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-1"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  const LUCIDE_VOLUME_X_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-x"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>`;
  function getVolumeIconSvg(vol, muted) {
    if (muted || !(vol > 0)) return LUCIDE_VOLUME_X_SVG;
    return vol < 0.5 ? LUCIDE_VOLUME_1_SVG : LUCIDE_VOLUME_2_SVG;
  }

  function setTip(el, label, kbd, fallbackTitle) {
    if (!el) return;
    if (typeof window.pwtSetShortcutTip === "function") {
      window.pwtSetShortcutTip(el, label, kbd);
    } else {
      el.setAttribute("title", fallbackTitle || (kbd ? `${label} (${kbd})` : label));
    }
  }

  // Real-life turntable tonearm tracking controller (critically-damped smooth motion):
  // Paused/rest: +26deg (min_head_r = 52.40 > 50.0 rim -> completely outside the vinyl disk)
  // 0% start:    +14.8deg (1st outermost groove, stylus_r = 47.19 vs groove ring 47.58)
  // 100% end:    -1.5deg (innermost groove, stylus_r = 34.27, min_head_r = 33.36 > 31.5 poster)
  const TONEARM_REST_DEG = 26;
  const TONEARM_OUTER_DEG = 14.8;
  const TONEARM_INNER_DEG = -1.5;
  let tonearmIsPlaying = false;
  let tonearmRafId = null;
  let tonearmCurrentDeg = TONEARM_REST_DEG;
  let tonearmVelocity = 0;
  let tonearmTargetOverride = null; // used for smooth seeking while paused
  let tonearmLastTs = 0;
  let tonearmStartTs = 0;

  function getTonearmProgress() {
    if (abbSeek && abbSeek.matches(":active") && Number.isFinite(Number(abbSeek.max)) && Number(abbSeek.max) > 0) {
      return Math.max(0, Math.min(1, (Number(abbSeek.value) || 0) / Number(abbSeek.max)));
    }
    if (abbPreviewAudio && Number.isFinite(abbPreviewAudio.duration) && abbPreviewAudio.duration > 0) {
      return Math.max(0, Math.min(1, (abbPreviewAudio.currentTime || 0) / abbPreviewAudio.duration));
    }
    if (abbSeek && Number.isFinite(Number(abbSeek.max)) && Number(abbSeek.max) > 0) {
      return Math.max(0, Math.min(1, (Number(abbSeek.value) || 0) / Number(abbSeek.max)));
    }
    return 0;
  }

  function progressToTonearmDeg(p) {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0));
    return TONEARM_OUTER_DEG + (TONEARM_INNER_DEG - TONEARM_OUTER_DEG) * clamped;
  }

  function getTonearmTargetDeg(nowTs) {
    if (!tonearmIsPlaying) {
      return tonearmTargetOverride !== null ? tonearmTargetOverride : TONEARM_REST_DEG;
    }
    const base = progressToTonearmDeg(getTonearmProgress());
    const t = (nowTs - tonearmStartTs) * 0.001;
    // Realistic subtle record-groove wobble (clamped strictly inside vinyl & outside poster)
    const wobble = Math.sin(t * 2.2) * 0.25 + Math.sin(t * 5.1) * 0.09;
    return Math.max(TONEARM_INNER_DEG, Math.min(TONEARM_OUTER_DEG, base + wobble));
  }

  function startTonearmLoop() {
    if (tonearmRafId) return;
    const arm = document.querySelector(".abb-tonearm-arm");
    if (arm) arm.style.transition = "none";
    tonearmLastTs = performance.now();
    tonearmRafId = requestAnimationFrame(tonearmTick);
  }

  function smoothDampTonearm(current, target, velocity, smoothTime, dt) {
    const omega = 2 / Math.max(0.01, smoothTime);
    const x = omega * dt;
    const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const change = current - target;
    const temp = (velocity + omega * change) * dt;
    const nextVel = (velocity - omega * temp) * exp;
    const nextVal = target + (change + temp) * exp;
    return [nextVal, nextVel];
  }

  function syncTonearmToSeek(explicitProgress) {
    const arm = document.querySelector(".abb-tonearm-arm");
    if (!arm) return;
    const p = Number.isFinite(explicitProgress) ? explicitProgress : getTonearmProgress();
    const target = Math.max(TONEARM_INNER_DEG, Math.min(TONEARM_OUTER_DEG, progressToTonearmDeg(p)));
    const reduceMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reduceMotion) {
      tonearmCurrentDeg = target;
      tonearmVelocity = 0;
      arm.style.transition = "transform 0.35s ease";
      arm.style.transform = `rotate(${target.toFixed(3)}deg)`;
      return;
    }
    if (!tonearmIsPlaying) {
      // Smoothly glide needle to the seeked groove even while paused
      tonearmTargetOverride = target;
    }
    startTonearmLoop();
  }

  function tonearmTick(nowTs) {
    const arm = document.querySelector(".abb-tonearm-arm");
    if (!arm) {
      tonearmRafId = null;
      return;
    }
    const dt = Math.max(0.001, Math.min(0.05, (nowTs - tonearmLastTs) * 0.001));
    tonearmLastTs = nowTs;

    const target = getTonearmTargetDeg(nowTs);
    const draggingSeek = Boolean(abbSeek && abbSeek.matches(":active"));
    // Frame-rate-independent weighted mechanical arm smoothness:
    // - Play drop-in / Pause lift-off: velvety 0.28s smoothTime
    // - Forward / backward seek drag: silky 0.16s smoothTime
    // - Normal playing groove tracking: calm 0.24s smoothTime
    const smoothTime = !tonearmIsPlaying
      ? (tonearmTargetOverride !== null ? 0.18 : 0.28)
      : (draggingSeek ? 0.16 : 0.24);

    const [nextDeg, nextVel] = smoothDampTonearm(tonearmCurrentDeg, target, tonearmVelocity, smoothTime, dt);
    tonearmCurrentDeg = Math.max(TONEARM_INNER_DEG, Math.min(TONEARM_REST_DEG + 1, nextDeg));
    tonearmVelocity = nextVel;
    arm.style.transform = `rotate(${tonearmCurrentDeg.toFixed(3)}deg)`;

    // Stop rAF once settled while paused (zero idle CPU usage)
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
    if (next) abbSuppressRestoreTonearmSeekEl = null;
    const arm = document.querySelector(".abb-tonearm-arm");
    if (!arm) return;
    const reduceMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reduceMotion) {
      if (tonearmRafId) {
        cancelAnimationFrame(tonearmRafId);
        tonearmRafId = null;
      }
      const target = next ? progressToTonearmDeg(getTonearmProgress()) : TONEARM_REST_DEG;
      tonearmCurrentDeg = target;
      tonearmVelocity = 0;
      arm.style.transition = "transform 0.5s ease";
      arm.style.transform = `rotate(${target.toFixed(2)}deg)`;
      return;
    }
    if (next) tonearmStartTs = performance.now();
    // Always reuse the same critically-damped rAF loop for seamless mid-motion Play <-> Pause reversals
    startTonearmLoop();
  }

  function updatePlayButton(isPlaying) {
    if (!abbPlayBtn) return;
    const iconSpan = abbPlayBtn.querySelector(".abb-btn-icon");
    const textSpan = abbPlayBtn.querySelector(".abb-btn-text");
    if (iconSpan) {
      iconSpan.innerHTML = isPlaying ? LUCIDE_PAUSE_SVG : LUCIDE_PLAY_SVG;
    }
    if (textSpan) {
      textSpan.textContent = isPlaying ? "Pause" : "Play";
    }
    if (abbPlayBtn) {
      const label = isPlaying ? "Pause" : "Play";
      abbPlayBtn.setAttribute("aria-label", `${label} (Space)`);
      setTip(abbPlayBtn, label, "Space", `${label} (Space)`);
    }
    if (abbVinylDisc) {
      abbVinylDisc.classList.toggle("is-spinning", Boolean(isPlaying));
      const wrap = abbVinylDisc.closest(".abb-vinyl-wrap");
      if (wrap) wrap.classList.toggle("is-playing", Boolean(isPlaying));
    }
    setTonearmPlaying(isPlaying);
  }

  function setLoopMode(nextMode, persist = true) {
    loopMode = nextMode === "all" || nextMode === "one" ? nextMode : "off";
    isLooping = loopMode === "one";
    if (abbPreviewAudio) {
      abbPreviewAudio.loop = loopMode === "one";
    }
    if (abbLoopBtn) {
      const active = loopMode !== "off";
      abbLoopBtn.classList.toggle("is-looping", active);
      abbLoopBtn.classList.toggle("is-active", active);
      abbLoopBtn.setAttribute("aria-pressed", active ? "true" : "false");
      abbLoopBtn.dataset.loopMode = loopMode;
      const iconSpan = abbLoopBtn.querySelector(".abb-btn-icon");
      if (iconSpan) {
        iconSpan.innerHTML = loopMode === "one" ? LUCIDE_REPEAT_1_SVG : LUCIDE_REPEAT_SVG;
      }
      if (loopMode === "all") {
        setTip(abbLoopBtn, "Repeat All", "R", "Repeat All (R)");
        abbLoopBtn.setAttribute("aria-label", "Repeat All playlist (R)");
      } else if (loopMode === "one") {
        setTip(abbLoopBtn, "Repeat One", "R", "Repeat One (R)");
        abbLoopBtn.setAttribute("aria-label", "Repeat One song (R)");
      } else {
        setTip(abbLoopBtn, "Repeat Off", "R", "Repeat Off (R)");
        abbLoopBtn.setAttribute("aria-label", "Repeat Off (R)");
      }
    }
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY_LOOP_MODE, loopMode); } catch {}
    }
  }

  function setLoopState(looping) {
    setLoopMode(looping ? "one" : "off");
  }

  function setMuteState(muted) {
    isMuted = Boolean(muted);
    if (isMuted) {
      const currentVol = Number(abbVolume ? abbVolume.value : 0.8);
      if (currentVol > 0.05) {
        lastUnmutedVolume = currentVol;
      }
      if (abbPreviewAudio) {
        abbPreviewAudio.muted = true;
      }
      deckList.forEach((el) => { el.muted = true; });
      if (ytPlayer && typeof ytPlayer.mute === "function") {
        try { ytPlayer.mute(); } catch {}
      }
      if (abbVolume) {
        abbVolume.value = "0";
        setRangeProgress(abbVolume);
      }
      if (abbVolIcon) {
        abbVolIcon.innerHTML = LUCIDE_VOLUME_X_SVG;
      }
      if (abbMuteBtn) {
        setTip(abbMuteBtn, "Unmute", "M", "Unmute (M)");
        abbMuteBtn.setAttribute("aria-label", "Unmute preview audio (M)");
      }
    } else {
      const restoreVol = lastUnmutedVolume > 0.05 ? lastUnmutedVolume : 0.8;
      if (abbPreviewAudio) {
        abbPreviewAudio.muted = false;
        abbPreviewAudio.volume = restoreVol;
      }
      deckList.forEach((el) => {
        el.muted = false;
        el.volume = restoreVol;
      });
      if (ytPlayer) {
        try {
          if (typeof ytPlayer.unMute === "function") ytPlayer.unMute();
          if (typeof ytPlayer.setVolume === "function") ytPlayer.setVolume(Math.round(restoreVol * 100));
        } catch {}
      }
      if (abbVolume) {
        abbVolume.value = String(restoreVol);
        setRangeProgress(abbVolume);
      }
      if (abbVolIcon) {
        abbVolIcon.innerHTML = getVolumeIconSvg(restoreVol, false);
      }
      if (abbMuteBtn) {
        setTip(abbMuteBtn, "Mute", "M", "Mute (M)");
        abbMuteBtn.setAttribute("aria-label", "Mute preview audio (M)");
      }
    }
    try {
      localStorage.setItem(STORAGE_KEY_MUTED, isMuted ? "1" : "0");
      localStorage.setItem(STORAGE_KEY_VOLUME, String(lastUnmutedVolume));
    } catch {}
  }

  function saveSettings() {
    try {
      if (abbBass) localStorage.setItem(STORAGE_KEY_BASS, abbBass.value);
      if (abbFreq) localStorage.setItem(STORAGE_KEY_FREQ, abbFreq.value);
      if (abbFormat) localStorage.setItem(STORAGE_KEY_FORMAT, abbFormat.value);
      localStorage.setItem(STORAGE_KEY_VOLUME, String(lastUnmutedVolume));
      localStorage.setItem(STORAGE_KEY_MUTED, isMuted ? "1" : "0");
    } catch {}
  }

  function loadSettings() {
    try {
      const savedBass = localStorage.getItem(STORAGE_KEY_BASS);
      if (savedBass !== null && !isNaN(Number(savedBass))) {
        const val = Math.max(0, Math.min(100, Number(savedBass)));
        if (abbBass) abbBass.value = String(val);
      } else {
        if (abbBass) abbBass.value = "50"; // default +10.0 dB
      }

      const savedVol = localStorage.getItem(STORAGE_KEY_VOLUME);
      if (savedVol !== null && !isNaN(Number(savedVol))) {
        const v = Math.max(0, Math.min(1, Number(savedVol)));
        lastUnmutedVolume = v > 0.05 ? v : 0.8;
        if (abbVolume) {
          abbVolume.value = String(v);
          setRangeProgress(abbVolume);
        }
        if (abbPreviewAudio) abbPreviewAudio.volume = v;
      }

      const savedMuted = localStorage.getItem(STORAGE_KEY_MUTED);
      if (savedMuted === "1") {
        setMuteState(true);
      } else if (abbVolume) {
        const activeVol = Math.max(0, Math.min(1, Number(abbVolume.value)));
        isMuted = activeVol === 0;
        if (abbPreviewAudio) {
          abbPreviewAudio.muted = isMuted;
          abbPreviewAudio.volume = activeVol;
        }
        if (abbVolIcon) abbVolIcon.innerHTML = getVolumeIconSvg(Number(abbVolume ? abbVolume.value : 0.8), isMuted);
        if (abbMuteBtn) {
          const muteLabel = isMuted ? "Unmute" : "Mute";
          setTip(abbMuteBtn, muteLabel, "M", `${muteLabel} (M)`);
          abbMuteBtn.setAttribute("aria-label", `${muteLabel} preview audio (M)`);
        }
        setRangeProgress(abbVolume);
      }

      const savedFreq = localStorage.getItem(STORAGE_KEY_FREQ);
      if (savedFreq && abbFreq && abbFreq.querySelector(`option[value="${savedFreq}"]`)) {
        abbFreq.value = savedFreq;
      }

      const savedFormat = localStorage.getItem(STORAGE_KEY_FORMAT);
      if (savedFormat && abbFormat && abbFormat.querySelector(`option[value="${savedFormat}"]`)) {
        abbFormat.value = savedFormat;
      }
    } catch {
      if (abbBass) abbBass.value = "50";
    }
  }

  function bassPercentToGainDb(percent) {
    const p = Math.max(0, Math.min(100, Number(percent) || 0));
    return (p / 100) * 20;
  }

  function setRangeProgress(el) {
    if (!el) return;
    const min = Number(el.min || 0);
    const max = Number(el.max || 100);
    const value = Number(el.value || 0);
    const range = max - min;
    const pct = range > 0 ? ((value - min) / range) * 100 : 0;
    const progress = Math.max(0, Math.min(100, pct));
    el.style.setProperty("--progress", `${progress}%`);
  }

  function abbSetBassProgress() {
    if (!abbBass) return;
    setRangeProgress(abbBass);

    const value = Number(abbBass.value) || 0;
    const db = bassPercentToGainDb(value);
    if (abbBassPctText && abbBassDbText) {
      abbBassPctText.textContent = `${Math.round(value)}%`;
      abbBassDbText.textContent = `+${db.toFixed(1)} dB`;
    } else if (abbBassText) {
      abbBassText.textContent = `${Math.round(value)}% (+${db.toFixed(1)} dB)`;
    }

    // Update active preset button highlight
    if (presetButtons) {
      presetButtons.forEach((btn) => {
        const targetVal = Number(btn.getAttribute("data-value"));
        btn.classList.toggle("active", Math.abs(targetVal - value) < 3);
      });
    }
  }

  function formatTime(seconds) {
    const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
    const m = Math.floor(safe / 60);
    const s = Math.floor(safe % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function ensureAudioGraph() {
    if (graphReady) return true;
    if (!abbPreviewAudio) return false;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    try {
      audioCtx = new Ctx();
      const freq = Number(abbFreq ? abbFreq.value : 180) || 180;

      inputBus = audioCtx.createGain();
      inputBus.gain.value = 1;

      // Bass band: 24 dB/oct Linkwitz-Riley low-pass -> linear dB boost -> bass-only compressor
      lowLP1 = audioCtx.createBiquadFilter();
      lowLP2 = audioCtx.createBiquadFilter();
      lowLP1.type = "lowpass";
      lowLP2.type = "lowpass";
      lowLP1.frequency.value = freq;
      lowLP2.frequency.value = freq;
      lowLP1.Q.value = LR4_BUTTERWORTH_Q_DB;
      lowLP2.Q.value = LR4_BUTTERWORTH_Q_DB;
      bassFilter = lowLP1;

      bassBoostGain = audioCtx.createGain();
      bassBoostGain.gain.value = 1;

      compressorNode = audioCtx.createDynamicsCompressor();
      compressorNode.threshold.value = -14;
      compressorNode.knee.value = 12;
      compressorNode.ratio.value = 4;
      compressorNode.attack.value = 0.004;
      compressorNode.release.value = 0.16;

      // Vocal / Mid-High band: 24 dB/oct Linkwitz-Riley high-pass (stays untouched, never ducked!)
      highHP1 = audioCtx.createBiquadFilter();
      highHP2 = audioCtx.createBiquadFilter();
      highHP1.type = "highpass";
      highHP2.type = "highpass";
      highHP1.frequency.value = freq;
      highHP2.frequency.value = freq;
      highHP1.Q.value = LR4_BUTTERWORTH_Q_DB;
      highHP2.Q.value = LR4_BUTTERWORTH_Q_DB;

      // True Original bypass path + Wet boosted sum path
      wetGain = audioCtx.createGain();
      dryGain = audioCtx.createGain();
      wetGain.gain.value = 1;
      dryGain.gain.value = 0;

      // Transparent peak safety limiter (prevents digital clipping on extreme boosts)
      masterLimiter = audioCtx.createDynamicsCompressor();
      masterLimiter.threshold.value = -1.5;
      masterLimiter.knee.value = 4;
      masterLimiter.ratio.value = 12;
      masterLimiter.attack.value = 0.002;
      masterLimiter.release.value = 0.1;

      outGain = audioCtx.createGain();
      outGain.gain.value = 1;

      deckList.forEach((el) => {
        const meta = deckMeta.get(el);
        const sNode = audioCtx.createMediaElementSource(el);
        const gNode = audioCtx.createGain();
        gNode.gain.value = 1;
        sNode.connect(gNode);
        gNode.connect(inputBus);
        meta.srcNode = sNode;
        meta.gainNode = gNode;
      });
      sourceNode = deckMeta.get(abbPreviewAudio)?.srcNode || null;

      // Bass-only path
      inputBus.connect(lowLP1);
      lowLP1.connect(lowLP2);
      lowLP2.connect(bassBoostGain);
      bassBoostGain.connect(compressorNode);
      compressorNode.connect(wetGain);

      // Vocal / mid-high path (isolated from bass compressor)
      inputBus.connect(highHP1);
      highHP1.connect(highHP2);
      highHP2.connect(wetGain);

      // Wet sum -> safety limiter -> output
      wetGain.connect(masterLimiter);
      masterLimiter.connect(outGain);

      // Pure dry bypass path -> output
      inputBus.connect(dryGain);
      dryGain.connect(outGain);

      outGain.connect(audioCtx.destination);

      graphReady = true;
      applyBassParams();
      return true;
    } catch {
      return false;
    }
  }

  function applyBassParams() {
    if (!graphReady || !lowLP1 || !lowLP2 || !highHP1 || !highHP2) return;
    const percent = Number(abbBass ? abbBass.value : 50);
    const gainDb = Math.max(0, Math.min(20, bassPercentToGainDb(percent)));
    const freq = Number(abbFreq ? abbFreq.value : 180) || 180;
    const now = audioCtx ? audioCtx.currentTime : 0;

    lowLP1.frequency.setTargetAtTime(freq, now, 0.015);
    lowLP2.frequency.setTargetAtTime(freq, now, 0.015);
    highHP1.frequency.setTargetAtTime(freq, now, 0.015);
    highHP2.frequency.setTargetAtTime(freq, now, 0.015);

    const bassLinear = Math.pow(10, gainDb / 20);
    if (bassBoostGain) {
      bassBoostGain.gain.setTargetAtTime(bassLinear, now, 0.015);
    }

    // Bass-band-only compression prevents booming low-end from clipping without ducking vocals
    if (compressorNode) {
      if (gainDb >= 14) {
        compressorNode.threshold.value = -16;
        compressorNode.ratio.value = 6;
      } else if (gainDb >= 8) {
        compressorNode.threshold.value = -14;
        compressorNode.ratio.value = 4;
      } else {
        compressorNode.threshold.value = -10;
        compressorNode.ratio.value = 2.5;
      }
    }

    // True A/B switch between Boosted (split-band wet) and Original (pure dry)
    if (wetGain && dryGain) {
      wetGain.gain.setTargetAtTime(isBypassed ? 0 : 1, now, 0.015);
      dryGain.gain.setTargetAtTime(isBypassed ? 1 : 0, now, 0.015);
    }

    if (outGain) {
      // Keep full vocal & mix loudness (no global volume cut!)
      outGain.gain.value = 1;
    }
  }

  function loadYouTubeIframeApi() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    return new Promise((resolve) => {
      if (window._abbYtApiResolvers) {
        window._abbYtApiResolvers.push(resolve);
        return;
      }
      window._abbYtApiResolvers = [resolve];
      const prevOnReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevOnReady === "function") prevOnReady();
        if (window._abbYtApiResolvers) {
          window._abbYtApiResolvers.forEach((fn) => fn());
          window._abbYtApiResolvers = null;
        }
      };
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    });
  }

  function stopYtPolling() {
    if (ytPollInterval) {
      clearInterval(ytPollInterval);
      ytPollInterval = null;
    }
  }

  function startYtPolling() {
    stopYtPolling();
    ytPollInterval = setInterval(() => {
      if (!ytPlayer || typeof ytPlayer.getCurrentTime !== "function") return;
      try {
        const cur = ytPlayer.getCurrentTime() || 0;
        const dur = ytPlayer.getDuration() || 0;
        if (dur > 0 && abbSeek && !abbSeek.matches(":active")) {
          abbSeek.value = String((cur / dur) * (Number(abbSeek.max) || 100));
          setRangeProgress(abbSeek);
        }
        if (abbTime) {
          abbTime.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
        }
      } catch {}
    }, 250);
  }

  function destroyYtPlayer() {
    stopYtPolling();
    ytIsPlaying = false;
    ytVideoId = "";
    if (ytPlayer) {
      try {
        ytPlayer.destroy();
      } catch {}
      ytPlayer = null;
    }
    if (abbYtAudioHost) {
      abbYtAudioHost.innerHTML = "";
    }
  }

  function getIdleDeckEl() {
    return deckList.find((el) => el !== abbPreviewAudio) || null;
  }

  function makeEqualPowerCurve(isFadeIn, steps = 64) {
    const arr = new Float32Array(steps);
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      arr[i] = isFadeIn ? Math.sin(t * Math.PI * 0.5) : Math.cos(t * Math.PI * 0.5);
    }
    return arr;
  }

  const PLAY_FADE_IN_SEC = 0.45;
  const PAUSE_FADE_OUT_SEC = 0.42;
  let playPauseFadeState = null; // { mode: "in"|"out", el, timer, rafId }

  function cancelPlayPauseFade(restoreGain = true) {
    if (!playPauseFadeState) return;
    const st = playPauseFadeState;
    playPauseFadeState = null;
    if (st.timer) clearTimeout(st.timer);
    if (st.rafId) cancelAnimationFrame(st.rafId);
    if (restoreGain && st.el) {
      const meta = deckMeta.get(st.el);
      if (meta && meta.gainNode && audioCtx) {
        try {
          const now = audioCtx.currentTime;
          meta.gainNode.gain.cancelScheduledValues(now);
          meta.gainNode.gain.setValueAtTime(1, now);
        } catch {}
      }
      const targetVol = isMuted ? 0 : (Number(abbVolume ? abbVolume.value : 0.8) || 0.8);
      st.el.muted = isMuted;
      st.el.volume = targetVol;
    }
  }

  async function smoothPlay(el) {
    if (!el || !el.src) return;
    const meta = deckMeta.get(el);
    const useGraph = Boolean(graphReady && audioCtx && meta && meta.gainNode);
    const targetVol = isMuted ? 0 : (Number(abbVolume ? abbVolume.value : 0.8) || 0.8);
    const reversingFadeOut = Boolean(playPauseFadeState && playPauseFadeState.mode === "out" && playPauseFadeState.el === el && !el.paused);

    // Cancel any previous fade WITHOUT snapping gain so reversals stay seamless
    cancelPlayPauseFade(false);

    if (audioCtx && audioCtx.state === "suspended") {
      try { await audioCtx.resume(); } catch {}
    }

    const st = { mode: "in", el, timer: null, rafId: null };
    playPauseFadeState = st;

    if (useGraph) {
      const now = audioCtx.currentTime;
      const startGain = reversingFadeOut
        ? Math.max(0.0001, Math.min(1, meta.gainNode.gain.value || 0.0001))
        : 0.0001;
      try {
        meta.gainNode.gain.cancelScheduledValues(now);
        meta.gainNode.gain.setValueAtTime(startGain, now);
        meta.gainNode.gain.linearRampToValueAtTime(1, now + PLAY_FADE_IN_SEC);
      } catch {
        meta.gainNode.gain.value = 1;
      }
      el.muted = isMuted;
      el.volume = targetVol;
    } else {
      const startVol = reversingFadeOut ? Math.max(0, Math.min(targetVol, el.volume || 0)) : 0;
      el.muted = isMuted;
      el.volume = startVol;
      const startTime = performance.now();
      const durMs = Math.round(PLAY_FADE_IN_SEC * 1000);
      const step = () => {
        if (playPauseFadeState !== st) return;
        const t = Math.max(0, Math.min(1, (performance.now() - startTime) / durMs));
        const eased = Math.sin(t * Math.PI * 0.5);
        const liveTarget = isMuted ? 0 : (Number(abbVolume ? abbVolume.value : 0.8) || 0.8);
        el.volume = startVol + (liveTarget - startVol) * eased;
        if (t < 1) {
          st.rafId = requestAnimationFrame(step);
        }
      };
      st.rafId = requestAnimationFrame(step);
    }

    updatePlayButton(true);
    try {
      if (el.paused) await el.play();
    } catch {
      cancelPlayPauseFade(true);
      updatePlayButton(false);
      abbStatusSet("Playback was blocked by browser. Click Play again.", "error");
      return;
    }

    st.timer = setTimeout(() => {
      if (playPauseFadeState !== st) return;
      playPauseFadeState = null;
      if (useGraph && meta.gainNode && audioCtx) {
        try {
          const now = audioCtx.currentTime;
          meta.gainNode.gain.cancelScheduledValues(now);
          meta.gainNode.gain.setValueAtTime(1, now);
        } catch {}
      }
      const liveTarget = isMuted ? 0 : (Number(abbVolume ? abbVolume.value : 0.8) || 0.8);
      el.muted = isMuted;
      el.volume = liveTarget;
    }, Math.round(PLAY_FADE_IN_SEC * 1000) + 40);
  }

  function smoothPause(el) {
    if (!el || el.paused) return;
    cancelActiveCrossfade(true);
    const meta = deckMeta.get(el);
    const useGraph = Boolean(graphReady && audioCtx && meta && meta.gainNode);
    const targetVol = isMuted ? 0 : (Number(abbVolume ? abbVolume.value : 0.8) || 0.8);

    // If already fading out, keep letting it finish smoothly
    if (playPauseFadeState && playPauseFadeState.mode === "out" && playPauseFadeState.el === el) {
      return;
    }
    cancelPlayPauseFade(false);

    const st = { mode: "out", el, timer: null, rafId: null };
    playPauseFadeState = st;

    // Immediate visual response: button switches to Play, vinyl slows/stops, tonearm lifts
    updatePlayButton(false);

    // Brief silent flush after reaching 0 so mobile Bluetooth A2DP / compressor buffers drain cleanly
    const PAUSE_SILENT_FLUSH_MS = 120;

    if (useGraph) {
      const now = audioCtx.currentTime;
      const startGain = Math.max(0, Math.min(1, Number.isFinite(meta.gainNode.gain.value) ? meta.gainNode.gain.value : 1));
      try {
        meta.gainNode.gain.cancelScheduledValues(now);
        meta.gainNode.gain.setValueAtTime(startGain, now);
        meta.gainNode.gain.linearRampToValueAtTime(0, now + PAUSE_FADE_OUT_SEC);
        meta.gainNode.gain.setValueAtTime(0, now + PAUSE_FADE_OUT_SEC + 0.01);
      } catch {}
    } else {
      const startVol = Math.max(0, Math.min(targetVol, el.volume || targetVol));
      const startTime = performance.now();
      const durMs = Math.round(PAUSE_FADE_OUT_SEC * 1000);
      const step = () => {
        if (playPauseFadeState !== st) return;
        const t = Math.max(0, Math.min(1, (performance.now() - startTime) / durMs));
        const eased = Math.cos(t * Math.PI * 0.5);
        el.volume = isMuted ? 0 : startVol * eased;
        if (t < 1) {
          st.rafId = requestAnimationFrame(step);
        } else {
          el.volume = 0;
        }
      };
      st.rafId = requestAnimationFrame(step);
    }

    st.timer = setTimeout(() => {
      if (playPauseFadeState !== st) return;
      playPauseFadeState = null;
      if (useGraph && meta && meta.gainNode && audioCtx) {
        try {
          const now = audioCtx.currentTime;
          meta.gainNode.gain.cancelScheduledValues(now);
          meta.gainNode.gain.setValueAtTime(0, now);
        } catch {}
      } else {
        el.volume = 0;
      }
      // Pause while held at true digital silence; do NOT snap gain back to 1 here
      // (snapping gain back immediately after pause causes a 1ms pop/distortion on Bluetooth earbuds).
      // Gain/volume is smoothly restored when playback resumes in smoothPlay() / play event.
      try { el.pause(); } catch {}
      if (abbQueue.length > 0) savePlaybackMetaToDb();
    }, Math.round(PAUSE_FADE_OUT_SEC * 1000) + PAUSE_SILENT_FLUSH_MS);
  }

  function cleanupDeckElement(el) {
    if (!el) return;
    if (playPauseFadeState && playPauseFadeState.el === el) {
      cancelPlayPauseFade(false);
    }
    const meta = deckMeta.get(el);
    try {
      el.pause();
      el.removeAttribute("src");
      el.load();
    } catch {}
    if (meta && meta.url) {
      try { URL.revokeObjectURL(meta.url); } catch {}
      meta.url = "";
    }
    if (meta && meta.gainNode && audioCtx) {
      try {
        const now = audioCtx.currentTime;
        meta.gainNode.gain.cancelScheduledValues(now);
        meta.gainNode.gain.setValueAtTime(1, now);
      } catch {}
    }
    const targetVol = isMuted ? 0 : (Number(abbVolume ? abbVolume.value : 0.8) || 0.8);
    el.muted = isMuted;
    el.volume = targetVol;
  }

  function cancelActiveCrossfade(preservePlayPauseFade = false) {
    if (!preservePlayPauseFade) cancelPlayPauseFade(true);
    crossfadeToken += 1;
    crossfadeStarting = false;
    if (!crossfadeState) return;
    const st = crossfadeState;
    crossfadeState = null;
    if (st.timer) clearTimeout(st.timer);
    if (st.rafId) cancelAnimationFrame(st.rafId);

    const activeMeta = deckMeta.get(abbPreviewAudio);
    if (activeMeta && activeMeta.gainNode && audioCtx) {
      try {
        const now = audioCtx.currentTime;
        activeMeta.gainNode.gain.cancelScheduledValues(now);
        activeMeta.gainNode.gain.setValueAtTime(1, now);
      } catch {}
    }
    if (abbPreviewAudio) {
      const targetVol = isMuted ? 0 : (Number(abbVolume ? abbVolume.value : 0.8) || 0.8);
      abbPreviewAudio.muted = isMuted;
      abbPreviewAudio.volume = targetVol;
    }

    if (st.outEl && st.outEl !== abbPreviewAudio) {
      cleanupDeckElement(st.outEl);
    }
    if (st.inEl && st.inEl !== abbPreviewAudio) {
      cleanupDeckElement(st.inEl);
    }
  }

  function getNextAutoAdvanceIndex() {
    if (loopMode === "one") return null;
    if (abbQueue.length > 1 && abbActiveIndex < abbQueue.length - 1) {
      return abbActiveIndex + 1;
    }
    if (loopMode === "all" && abbQueue.length > 1) {
      return 0;
    }
    return null;
  }

  function startCrossfadeToIndex(nextIdx, fadeSeconds, options = {}) {
    const { force = false } = options;
    if (crossfadeState || crossfadeStarting) {
      if (!force) return;
      cancelActiveCrossfade();
    }
    const inEl = getIdleDeckEl();
    const outEl = abbPreviewAudio;
    const nextItem = abbQueue[nextIdx];
    if (!inEl || !outEl || !nextItem || !nextItem.file) return;

    ensureAudioGraph();
    crossfadeStarting = true;
    const myToken = ++crossfadeToken;
    const outMeta = deckMeta.get(outEl);
    const inMeta = deckMeta.get(inEl);

    cleanupDeckElement(inEl);
    const nextUrl = URL.createObjectURL(nextItem.file);
    inMeta.url = nextUrl;

    const targetVol = isMuted ? 0 : (Number(abbVolume ? abbVolume.value : 0.8) || 0.8);
    const useGraph = Boolean(graphReady && audioCtx && outMeta && outMeta.gainNode && inMeta && inMeta.gainNode);

    inEl.src = nextUrl;
    inEl.loop = Boolean(isLooping);
    inEl.muted = isMuted;
    inEl.volume = useGraph ? targetVol : 0;

    if (useGraph) {
      try {
        const now = audioCtx.currentTime;
        inMeta.gainNode.gain.cancelScheduledValues(now);
        inMeta.gainNode.gain.setValueAtTime(0.0001, now);
      } catch {}
    }

    const beginTransition = () => {
      if (myToken !== crossfadeToken || !crossfadeStarting) {
        if (myToken === crossfadeToken) cleanupDeckElement(inEl);
        return;
      }
      // Make sure user didn't pause or change tracks while waiting to start
      if (abbPreviewAudio !== outEl || outEl.paused || abbQueue[nextIdx] !== nextItem) {
        crossfadeStarting = false;
        cleanupDeckElement(inEl);
        return;
      }
      crossfadeStarting = false;
      cancelPlayPauseFade(true);

      const remaining = Number.isFinite(outEl.duration) ? Math.max(0.35, outEl.duration - (outEl.currentTime || 0)) : fadeSeconds;
      const actualFade = Math.max(0.35, Math.min(fadeSeconds, remaining));

      // Swap active deck pointer & UI immediately so user sees song 2 right as it blends in
      abbPreviewAudio = inEl;
      abbPreviewUrl = nextUrl;
      abbActiveIndex = nextIdx;
      abbSelectedFile = nextItem.file;
      abbPendingRestoreTime = 0;
      abbOutBlob = null;
      abbOutputExt = abbFormat ? abbFormat.value : "mp3";
      resetExportButtonState();

      const sizeMb = formatSizeMb(nextItem.size);
      const cleanName = formatSongTitle(nextItem.name);
      if (abbMeta) abbMeta.textContent = "";
      if (abbPreviewMeta) abbPreviewMeta.textContent = cleanName;
      if (abbSeek) {
        abbSeek.max = String(Number.isFinite(inEl.duration) && inEl.duration > 0 ? inEl.duration : (nextItem.duration || 100));
        abbSeek.value = "0";
        setRangeProgress(abbSeek);
      }
      if (abbTime) {
        const durShow = Number.isFinite(inEl.duration) && inEl.duration > 0 ? inEl.duration : (nextItem.duration || 0);
        abbTime.textContent = `0:00 / ${formatTime(durShow)}`;
      }
      updatePlayButton(true);
      renderQueueUi();
      loadTrackPoster(nextItem);
      savePlaybackMetaToDb(0);

      const durationMs = Math.round(actualFade * 1000);
      const state = {
        outEl,
        inEl,
        timer: null,
        rafId: null,
        startedAt: performance.now(),
        durationMs
      };
      crossfadeState = state;

      if (useGraph) {
        try {
          const now = audioCtx.currentTime;
          outMeta.gainNode.gain.cancelScheduledValues(now);
          inMeta.gainNode.gain.cancelScheduledValues(now);
          outMeta.gainNode.gain.setValueCurveAtTime(makeEqualPowerCurve(false), now, actualFade);
          inMeta.gainNode.gain.setValueCurveAtTime(makeEqualPowerCurve(true), now, actualFade);
        } catch {
          outMeta.gainNode.gain.value = 0;
          inMeta.gainNode.gain.value = 1;
        }
      } else {
        const step = () => {
          if (crossfadeState !== state) return;
          const elapsed = performance.now() - state.startedAt;
          const t = Math.max(0, Math.min(1, elapsed / state.durationMs));
          const curVol = isMuted ? 0 : (Number(abbVolume ? abbVolume.value : 0.8) || 0.8);
          outEl.volume = curVol * Math.cos(t * Math.PI * 0.5);
          inEl.volume = curVol * Math.sin(t * Math.PI * 0.5);
          if (t < 1) {
            state.rafId = requestAnimationFrame(step);
          }
        };
        state.rafId = requestAnimationFrame(step);
      }

      state.timer = setTimeout(() => {
        if (crossfadeState !== state) return;
        crossfadeState = null;
        const activeMeta = deckMeta.get(inEl);
        if (activeMeta && activeMeta.gainNode && audioCtx) {
          try {
            const now = audioCtx.currentTime;
            activeMeta.gainNode.gain.cancelScheduledValues(now);
            activeMeta.gainNode.gain.setValueAtTime(1, now);
          } catch {}
        }
        inEl.muted = isMuted;
        inEl.volume = isMuted ? 0 : (Number(abbVolume ? abbVolume.value : 0.8) || 0.8);
        cleanupDeckElement(outEl);
      }, durationMs + 120);
    };

    const startPlay = () => {
      inEl.play().then(beginTransition).catch(() => {
        if (myToken !== crossfadeToken) return;
        crossfadeStarting = false;
        cleanupDeckElement(inEl);
      });
    };

    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().then(startPlay).catch(startPlay);
    } else {
      startPlay();
    }
  }

  function abbResetPreview() {
    cancelActiveCrossfade();
    deckList.forEach((el) => cleanupDeckElement(el));
    destroyYtPlayer();
    updatePlayButton(false);
    if (abbSeek) {
      abbSeek.value = "0";
      setRangeProgress(abbSeek);
    }
    if (abbTime) abbTime.textContent = "0:00 / 0:00";
    if (abbPreviewMeta) abbPreviewMeta.textContent = "";
    if (abbPreviewCard) abbPreviewCard.classList.add("hidden");
    abbPreviewUrl = "";
  }

  // ==================== IndexedDB Queue & Last Song Persistence ====================
  const ABB_DB_NAME = "pwt_bass_booster_db";
  const ABB_DB_VERSION = 1;
  const ABB_STORE_TRACKS = "tracks";
  const ABB_STORE_META = "meta";

  function openAbbDb() {
    return new Promise((resolve) => {
      if (typeof indexedDB === "undefined") return resolve(null);
      try {
        const req = indexedDB.open(ABB_DB_NAME, ABB_DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(ABB_STORE_TRACKS)) {
            db.createObjectStore(ABB_STORE_TRACKS, { keyPath: "id" });
          }
          if (!db.objectStoreNames.contains(ABB_STORE_META)) {
            db.createObjectStore(ABB_STORE_META, { keyPath: "key" });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async function saveQueueToDb() {
    const db = await openAbbDb();
    if (!db) return;
    try {
      const tx = db.transaction([ABB_STORE_TRACKS, ABB_STORE_META], "readwrite");
      const trackStore = tx.objectStore(ABB_STORE_TRACKS);
      const metaStore = tx.objectStore(ABB_STORE_META);
      trackStore.clear();
      abbQueue.forEach((item, idx) => {
        trackStore.put({
          id: item.id,
          name: item.name,
          type: item.type,
          size: item.size,
          duration: Number.isFinite(item.duration) && item.duration > 0 ? item.duration : null,
          order: idx,
          blob: item.file
        });
      });
      const activeItem = abbQueue[abbActiveIndex];
      metaStore.put({
        key: "state",
        activeId: activeItem ? activeItem.id : null,
        currentTime: abbPreviewAudio && !isNaN(abbPreviewAudio.currentTime) ? abbPreviewAudio.currentTime : 0
      });
    } catch {}
  }

  async function savePlaybackMetaToDb(forceTime) {
    const db = await openAbbDb();
    if (!db) return;
    try {
      const activeItem = abbQueue[abbActiveIndex];
      const tx = db.transaction([ABB_STORE_META], "readwrite");
      const metaStore = tx.objectStore(ABB_STORE_META);
      const ct = typeof forceTime === "number"
        ? forceTime
        : (abbPreviewAudio && !isNaN(abbPreviewAudio.currentTime) ? abbPreviewAudio.currentTime : 0);
      metaStore.put({
        key: "state",
        activeId: activeItem ? activeItem.id : null,
        currentTime: ct
      });
    } catch {}
  }

  async function updateTrackDurationInDb(id, duration) {
    if (!id || !Number.isFinite(duration) || duration <= 0) return;
    const db = await openAbbDb();
    if (!db) return;
    try {
      const tx = db.transaction([ABB_STORE_TRACKS], "readwrite");
      const store = tx.objectStore(ABB_STORE_TRACKS);
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const rec = getReq.result;
        if (rec) {
          rec.duration = duration;
          store.put(rec);
        }
      };
    } catch {}
  }

  function updateQueueDurationDom(trackId, duration) {
    if (!abbQueueList || !trackId || !Number.isFinite(duration) || duration <= 0) return;
    const spans = abbQueueList.querySelectorAll(".abb-queue-size");
    spans.forEach((el) => {
      if (el.getAttribute("data-track-id") === trackId) {
        el.textContent = formatTime(duration);
      }
    });
  }

  const durationProbePending = new Set();
  function probeTrackDuration(item) {
    if (!item || !item.file || !item.id) return;
    if (Number.isFinite(item.duration) && item.duration > 0) return;
    if (durationProbePending.has(item.id)) return;
    durationProbePending.add(item.id);

    const url = URL.createObjectURL(item.file);
    const probe = document.createElement("audio");
    probe.preload = "metadata";
    probe.muted = true;

    const cleanup = () => {
      probe.removeAttribute("src");
      try { probe.load(); } catch {}
      URL.revokeObjectURL(url);
      durationProbePending.delete(item.id);
    };

    probe.addEventListener("loadedmetadata", () => {
      const dur = probe.duration;
      if (Number.isFinite(dur) && dur > 0) {
        item.duration = dur;
        updateQueueDurationDom(item.id, dur);
        updateTrackDurationInDb(item.id, dur);
      }
      cleanup();
    }, { once: true });

    probe.addEventListener("error", () => {
      cleanup();
    }, { once: true });

    probe.src = url;
  }

  async function restoreQueueFromDb() {
    const db = await openAbbDb();
    if (!db) return;
    try {
      const [tracks, meta] = await new Promise((resolve) => {
        const tx = db.transaction([ABB_STORE_TRACKS, ABB_STORE_META], "readonly");
        const tReq = tx.objectStore(ABB_STORE_TRACKS).getAll();
        const mReq = tx.objectStore(ABB_STORE_META).get("state");
        let tRes = [];
        let mRes = null;
        tReq.onsuccess = () => { tRes = tReq.result || []; };
        mReq.onsuccess = () => { mRes = mReq.result || null; };
        tx.oncomplete = () => resolve([tRes, mRes]);
        tx.onerror = () => resolve([[], null]);
      });

      if (!tracks.length) return;
      tracks.sort((a, b) => (a.order || 0) - (b.order || 0));
      abbQueue = tracks
        .filter((t) => t && t.blob)
        .map((t) => ({
          id: t.id,
          name: t.name || "Audio Track",
          type: t.type || t.blob.type || "audio/mpeg",
          size: t.size || t.blob.size || 0,
          duration: Number.isFinite(t.duration) && t.duration > 0 ? t.duration : null,
          file: t.blob instanceof File ? t.blob : new File([t.blob], t.name || "track.mp3", { type: t.type || t.blob.type || "audio/mpeg" })
        }));

      if (!abbQueue.length) return;

      let targetIdx = 0;
      if (meta && meta.activeId) {
        const foundIdx = abbQueue.findIndex((item) => item.id === meta.activeId);
        if (foundIdx >= 0) targetIdx = foundIdx;
      }

      const savedTime = meta && Number.isFinite(meta.currentTime) ? Math.max(0, meta.currentTime) : 0;
      loadTrackAtIndex(targetIdx, { autoPlay: false, restoreTime: savedTime, skipSave: true });
      renderQueueUi();
      abbQueue.forEach((item) => {
        if (!Number.isFinite(item.duration) || item.duration <= 0) {
          probeTrackDuration(item);
        }
      });
    } catch {}
  }

  function clearQueueDb() {
    openAbbDb().then((db) => {
      if (!db) return;
      try {
        const tx = db.transaction([ABB_STORE_TRACKS, ABB_STORE_META], "readwrite");
        tx.objectStore(ABB_STORE_TRACKS).clear();
        tx.objectStore(ABB_STORE_META).clear();
      } catch {}
    });
  }

  // ==================== Playlist / Queue UI & Controls ====================
  const CLOSE_X_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
  const UP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>`;
  const DOWN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;

  function formatSongTitle(rawName) {
    let s = String(rawName || "").trim();
    if (!s) return "Audio Track";

    // 1. Strip any audio/video file extension
    s = s.replace(/\.(?:mp3|wav|m4a|aac|flac|ogg|opus|wma|aiff?|alac|mp4|mkv|mov|avi|webm|mpeg|mpg|3gp|m4v|ts)$/i, "");
    const fallbackNoExt = s.replace(/_+/g, " ").replace(/\s{2,}/g, " ").trim();

    // 2. Remove bracketed/parenthesized domain names like [SpotiDown.App] or (www.site.com)
    const DOMAIN_RE = /(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:app|com|net|org|io|in|co|cc|me|is|to|fm|tv|ws|xyz|pro|info|biz|vip|site|online|club|store|cloud|live|dev|tech|music|download|downloads|tube|mp3)(?:\/[^\s)\]]*)?/gi;
    s = s.replace(new RegExp(`[\\[\\(]\\s*${DOMAIN_RE.source}\\s*[\\]\\)]`, "gi"), " ");

    // 3. Remove domain/site prefixes or suffixes separated by -, –, —, |, or whitespace
    s = s.replace(new RegExp(`^\\s*${DOMAIN_RE.source}\\s*(?:[-–—|•_]+\\s*|\\s+)`, "i"), "");
    s = s.replace(new RegExp(`(?:\\s*[-–—|•_]+\\s*|\\s+)${DOMAIN_RE.source}\\s*$`, "i"), "");
    s = s.replace(new RegExp(`(?:^|\\s)${DOMAIN_RE.source}(?:\\s|$)`, "gi"), " ");

    // 4. Replace underscores with spaces and tidy separators/spaces
    s = s.replace(/_+/g, " ");
    s = s.replace(/^[\s\-–—|•·]+|[\s\-–—|•·]+$/g, "");
    s = s.replace(/\s{2,}/g, " ").trim();

    return s || fallbackNoExt || "Audio Track";
  }

  function formatSizeMb(bytes) {
    return `${((Number(bytes) || 0) / 1024 / 1024).toFixed(2)} MB`;
  }

  const GRIP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="5" r="1.8"/><circle cx="15" cy="5" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="19" r="1.8"/><circle cx="15" cy="19" r="1.8"/></svg>`;
  const ABB_QUEUE_DND_TYPE = "application/x-pwt-abb-queue";
  let draggedQueueIdx = null;
  let dropInsertBeforeIdx = null;
  let queueAutoScrollRaf = null;
  let queueAutoScrollSpeed = 0;

  function clearQueueDropIndicators() {
    if (!abbQueueList) return;
    abbQueueList.querySelectorAll(".is-drop-before, .is-drop-after").forEach((el) => {
      el.classList.remove("is-drop-before", "is-drop-after");
    });
  }

  function stopQueueAutoScroll() {
    queueAutoScrollSpeed = 0;
    if (queueAutoScrollRaf !== null) {
      cancelAnimationFrame(queueAutoScrollRaf);
      queueAutoScrollRaf = null;
    }
  }

  function tickQueueAutoScroll() {
    if (!abbQueueList || queueAutoScrollSpeed === 0 || draggedQueueIdx === null) {
      queueAutoScrollRaf = null;
      return;
    }
    abbQueueList.scrollTop += queueAutoScrollSpeed;
    queueAutoScrollRaf = requestAnimationFrame(tickQueueAutoScroll);
  }

  function updateQueueAutoScroll(clientY) {
    if (!abbQueueList) return;
    const rect = abbQueueList.getBoundingClientRect();
    const edgeZone = 44;
    if (clientY < rect.top + edgeZone) {
      const ratio = Math.max(0.15, Math.min(1, (rect.top + edgeZone - clientY) / edgeZone));
      queueAutoScrollSpeed = -Math.round(4 + ratio * 10);
    } else if (clientY > rect.bottom - edgeZone) {
      const ratio = Math.max(0.15, Math.min(1, (clientY - (rect.bottom - edgeZone)) / edgeZone));
      queueAutoScrollSpeed = Math.round(4 + ratio * 10);
    } else {
      queueAutoScrollSpeed = 0;
    }
    if (queueAutoScrollSpeed !== 0 && queueAutoScrollRaf === null) {
      queueAutoScrollRaf = requestAnimationFrame(tickQueueAutoScroll);
    }
  }

  function isQueueReorderDrag(e) {
    if (draggedQueueIdx !== null) return true;
    const types = e.dataTransfer?.types;
    if (!types) return false;
    for (let i = 0; i < types.length; i++) {
      if (types[i] === ABB_QUEUE_DND_TYPE) return true;
    }
    return false;
  }

  if (abbQueueList) {
    abbQueueList.addEventListener("dragover", (e) => {
      if (!isQueueReorderDrag(e)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) {
        try { e.dataTransfer.dropEffect = "move"; } catch {}
      }
      updateQueueAutoScroll(e.clientY);

      const rows = Array.from(abbQueueList.querySelectorAll(".abb-queue-item"));
      if (!rows.length) return;
      let targetEl = null;
      let insertAfter = false;
      for (let i = 0; i < rows.length; i++) {
        const rect = rows[i].getBoundingClientRect();
        const mid = rect.top + rect.height / 2;
        if (e.clientY < mid) {
          targetEl = rows[i];
          insertAfter = false;
          dropInsertBeforeIdx = i;
          break;
        }
      }
      if (!targetEl) {
        targetEl = rows[rows.length - 1];
        insertAfter = true;
        dropInsertBeforeIdx = rows.length;
      }
      clearQueueDropIndicators();
      targetEl.classList.add(insertAfter ? "is-drop-after" : "is-drop-before");
    });

    abbQueueList.addEventListener("drop", (e) => {
      if (!isQueueReorderDrag(e)) return;
      e.preventDefault();
      e.stopPropagation();
      const fromIdx = draggedQueueIdx;
      const insertIdx = dropInsertBeforeIdx;
      clearQueueDropIndicators();
      stopQueueAutoScroll();
      draggedQueueIdx = null;
      dropInsertBeforeIdx = null;
      if (fromIdx !== null && insertIdx !== null) {
        reorderTrack(fromIdx, insertIdx);
      }
    });

    abbQueueList.addEventListener("dragleave", (e) => {
      if (!isQueueReorderDrag(e)) return;
      if (!abbQueueList.contains(e.relatedTarget)) {
        clearQueueDropIndicators();
        stopQueueAutoScroll();
      }
    });
  }

  // ==================== Double-Click Hint Tooltip ====================
  let abbDblTooltipEl = null;
  let abbDblTooltipHideTimer = null;
  let abbDblPendingCheckTimer = null;
  let abbSingleClickState = { trackId: null, count: 0, ts: 0 };

  function hideDblClickTooltip() {
    if (abbDblPendingCheckTimer) {
      clearTimeout(abbDblPendingCheckTimer);
      abbDblPendingCheckTimer = null;
    }
    if (abbDblTooltipHideTimer) {
      clearTimeout(abbDblTooltipHideTimer);
      abbDblTooltipHideTimer = null;
    }
    if (abbDblTooltipEl) {
      abbDblTooltipEl.classList.remove("is-visible");
    }
  }

  function showDblClickTooltip(anchorEl, clientX, clientY) {
    if (!abbDblTooltipEl) {
      abbDblTooltipEl = document.createElement("div");
      abbDblTooltipEl.className = "abb-dblclick-tooltip";
      abbDblTooltipEl.setAttribute("role", "status");
      abbDblTooltipEl.setAttribute("aria-live", "polite");
      abbDblTooltipEl.textContent = "Double-click to play";
      document.body.appendChild(abbDblTooltipEl);
    }
    const rect = anchorEl ? anchorEl.getBoundingClientRect() : null;
    const rawX = Number.isFinite(clientX) && clientX > 0 ? clientX : (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
    const rawY = rect ? rect.top - 8 : (Number.isFinite(clientY) && clientY > 0 ? clientY - 12 : 40);
    const clampedX = Math.max(90, Math.min(window.innerWidth - 90, rawX));
    const clampedY = Math.max(36, rawY);

    abbDblTooltipEl.style.left = `${Math.round(clampedX)}px`;
    abbDblTooltipEl.style.top = `${Math.round(clampedY)}px`;
    abbDblTooltipEl.classList.add("is-visible");

    if (abbDblTooltipHideTimer) clearTimeout(abbDblTooltipHideTimer);
    abbDblTooltipHideTimer = setTimeout(() => {
      if (abbDblTooltipEl) abbDblTooltipEl.classList.remove("is-visible");
      abbDblTooltipHideTimer = null;
    }, 1800);
  }

  function renderQueueUi() {
    if (abbQueueCount) {
      abbQueueCount.textContent = abbQueue.length > 0 ? `${abbActiveIndex + 1} / ${abbQueue.length}` : "0";
    }
    if (abbPrevBtn) abbPrevBtn.disabled = abbQueue.length <= 1;
    if (abbNextBtn) abbNextBtn.disabled = abbQueue.length <= 1;
    if (abbQueuePanel) abbQueuePanel.classList.toggle("hidden", abbQueue.length === 0);
    if (!abbQueueList) return;

    abbQueueList.innerHTML = "";
    abbQueue.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "abb-queue-item" + (idx === abbActiveIndex ? " is-active" : "");
      row.setAttribute("role", "listitem");
      row.dataset.index = String(idx);
      row.draggable = abbQueue.length > 1;

      if (abbQueue.length > 1) {
        row.addEventListener("dragstart", (e) => {
          draggedQueueIdx = idx;
          dropInsertBeforeIdx = idx;
          row.classList.add("is-dragging");
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = "move";
            try {
              e.dataTransfer.setData(ABB_QUEUE_DND_TYPE, String(idx));
              e.dataTransfer.setData("text/plain", formatSongTitle(item.name));
            } catch {}
          }
        });
        row.addEventListener("dragend", () => {
          row.classList.remove("is-dragging");
          clearQueueDropIndicators();
          stopQueueAutoScroll();
          draggedQueueIdx = null;
          dropInsertBeforeIdx = null;
        });
      }

      const dragHandle = document.createElement("span");
      dragHandle.className = "abb-queue-drag-handle";
      dragHandle.title = "Drag to reorder";
      dragHandle.setAttribute("aria-hidden", "true");
      dragHandle.innerHTML = GRIP_SVG;

      const playArea = document.createElement("button");
      playArea.type = "button";
      playArea.className = "abb-queue-item-main";
      playArea.setAttribute("aria-label", `Double-click to play ${item.name}`);

      const numSpan = document.createElement("span");
      numSpan.className = "abb-queue-num";
      numSpan.textContent = String(idx + 1);

      const infoSpan = document.createElement("span");
      infoSpan.className = "abb-queue-info";

      const nameSpan = document.createElement("span");
      nameSpan.className = "abb-queue-name";
      nameSpan.textContent = formatSongTitle(item.name);

      const sizeSpan = document.createElement("span");
      sizeSpan.className = "abb-queue-size";
      sizeSpan.setAttribute("data-track-id", item.id);
      sizeSpan.textContent = Number.isFinite(item.duration) && item.duration > 0 ? formatTime(item.duration) : "--:--";

      infoSpan.appendChild(nameSpan);
      infoSpan.appendChild(sizeSpan);
      playArea.appendChild(numSpan);
      playArea.appendChild(infoSpan);

      const isTouchLayout = () => Boolean(
        window.matchMedia &&
        window.matchMedia("(max-width: 1080px), (hover: none), (pointer: coarse)").matches
      );

      playArea.addEventListener("click", (e) => {
        if (isTouchLayout()) {
          abbSingleClickState = { trackId: null, count: 0, ts: 0 };
          hideDblClickTooltip();
          selectTrackFromQueue(idx, { autoPlay: true });
          return;
        }
        if (e.detail >= 2) {
          abbSingleClickState = { trackId: null, count: 0, ts: 0 };
          hideDblClickTooltip();
          return;
        }
        const now = Date.now();
        const sameTrack = abbSingleClickState.trackId === item.id && (now - abbSingleClickState.ts) < 2500;
        abbSingleClickState = {
          trackId: item.id,
          count: sameTrack ? abbSingleClickState.count + 1 : 1,
          ts: now
        };
        const cx = e.clientX;
        const cy = e.clientY;
        if (abbDblPendingCheckTimer) clearTimeout(abbDblPendingCheckTimer);
        if (abbSingleClickState.count >= 2) {
          abbDblPendingCheckTimer = setTimeout(() => {
            abbDblPendingCheckTimer = null;
            if (abbSingleClickState.trackId === item.id && abbSingleClickState.count >= 2) {
              showDblClickTooltip(playArea, cx, cy);
            }
          }, 260);
        }
      });
      playArea.addEventListener("dblclick", (e) => {
        if (isTouchLayout()) return;
        e.preventDefault();
        abbSingleClickState = { trackId: null, count: 0, ts: 0 };
        hideDblClickTooltip();
        selectTrackFromQueue(idx, { autoPlay: true });
      });
      playArea.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectTrackFromQueue(idx, { autoPlay: true });
        }
      });

      const controls = document.createElement("div");
      controls.className = "abb-queue-item-actions";

      const upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.className = "abb-queue-icon-btn";
      upBtn.title = "Move up";
      upBtn.setAttribute("aria-label", `Move ${item.name} up`);
      upBtn.disabled = idx === 0;
      upBtn.innerHTML = UP_SVG;
      upBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        moveTrack(idx, -1);
      });

      const downBtn = document.createElement("button");
      downBtn.type = "button";
      downBtn.className = "abb-queue-icon-btn";
      downBtn.title = "Move down";
      downBtn.setAttribute("aria-label", `Move ${item.name} down`);
      downBtn.disabled = idx === abbQueue.length - 1;
      downBtn.innerHTML = DOWN_SVG;
      downBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        moveTrack(idx, 1);
      });

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "abb-queue-icon-btn abb-queue-remove-btn";
      removeBtn.title = "Remove song";
      removeBtn.setAttribute("aria-label", `Remove ${item.name}`);
      removeBtn.innerHTML = CLOSE_X_SVG;
      removeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        removeTrackAtIndex(idx);
      });

      controls.appendChild(upBtn);
      controls.appendChild(downBtn);
      controls.appendChild(removeBtn);

      if (abbQueue.length > 1) row.appendChild(dragHandle);
      row.appendChild(playArea);
      row.appendChild(controls);
      abbQueueList.appendChild(row);
    });
  }

  // ==================== Embedded Cover Art / Poster Extraction ====================
  function setVinylPosterUrl(url) {
    if (!abbVinylPoster || !abbVinylFallback) return;
    if (url) {
      abbVinylPoster.src = url;
      abbVinylPoster.classList.remove("hidden");
      abbVinylFallback.classList.add("hidden");
    } else {
      abbVinylPoster.removeAttribute("src");
      abbVinylPoster.classList.add("hidden");
      abbVinylFallback.classList.remove("hidden");
    }
  }

  function readSynchsafeInt(bytes, offset) {
    return (
      ((bytes[offset] & 0x7f) << 21) |
      ((bytes[offset + 1] & 0x7f) << 14) |
      ((bytes[offset + 2] & 0x7f) << 7) |
      (bytes[offset + 3] & 0x7f)
    );
  }

  function readUint32BE(bytes, offset) {
    return (
      ((bytes[offset] << 24) >>> 0) +
      (bytes[offset + 1] << 16) +
      (bytes[offset + 2] << 8) +
      bytes[offset + 3]
    );
  }

  function extractId3Artwork(bytes) {
    if (bytes.length < 10) return null;
    if (bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) return null; // "ID3"
    const version = bytes[3];
    const tagSize = readSynchsafeInt(bytes, 6);
    const limit = Math.min(bytes.length, 10 + tagSize);
    let pos = 10;

    // Skip extended header if present
    if ((bytes[5] & 0x40) !== 0 && pos + 4 <= limit) {
      const extSize = version === 4 ? readSynchsafeInt(bytes, pos) : readUint32BE(bytes, pos);
      pos += version === 4 ? extSize : extSize + 4;
    }

    while (pos < limit - 10) {
      if (version === 2) {
        const id = String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2]);
        const size = (bytes[pos + 3] << 16) | (bytes[pos + 4] << 8) | bytes[pos + 5];
        if (!size || pos + 6 + size > limit) break;
        if (id === "PIC") {
          const encoding = bytes[pos + 6];
          const fmt = String.fromCharCode(bytes[pos + 7], bytes[pos + 8], bytes[pos + 9]).toLowerCase();
          const mime = fmt === "png" ? "image/png" : "image/jpeg";
          let p = pos + 11; // skip pic type
          while (p < pos + 6 + size) {
            if (encoding === 1 || encoding === 2) {
              if (bytes[p] === 0 && bytes[p + 1] === 0) { p += 2; break; }
              p += 2;
            } else {
              if (bytes[p] === 0) { p += 1; break; }
              p += 1;
            }
          }
          if (p < pos + 6 + size) {
            return new Blob([bytes.subarray(p, pos + 6 + size)], { type: mime });
          }
        }
        pos += 6 + size;
      } else {
        const id = String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
        const size = version === 4 ? readSynchsafeInt(bytes, pos + 4) : readUint32BE(bytes, pos + 4);
        if (!size || size < 0 || pos + 10 + size > bytes.length) break;
        if (id === "APIC") {
          const frameEnd = pos + 10 + size;
          const encoding = bytes[pos + 10];
          let p = pos + 11;
          let mimeEnd = p;
          while (mimeEnd < frameEnd && bytes[mimeEnd] !== 0) mimeEnd++;
          let mime = "";
          for (let i = p; i < mimeEnd; i++) mime += String.fromCharCode(bytes[i]);
          if (!mime || mime === "image/") mime = "image/jpeg";
          p = mimeEnd + 2; // skip null + picture type byte
          // Skip description string
          while (p < frameEnd) {
            if (encoding === 1 || encoding === 2) {
              if (p + 1 < frameEnd && bytes[p] === 0 && bytes[p + 1] === 0) { p += 2; break; }
              p += 2;
            } else {
              if (bytes[p] === 0) { p += 1; break; }
              p += 1;
            }
          }
          if (p < frameEnd) {
            return new Blob([bytes.subarray(p, frameEnd)], { type: mime.trim() });
          }
        }
        pos += 10 + size;
      }
    }
    return null;
  }

  function extractFlacArtwork(bytes) {
    if (bytes.length < 8) return null;
    if (String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) !== "fLaC") return null;
    let pos = 4;
    while (pos + 4 <= bytes.length) {
      const header = bytes[pos];
      const isLast = (header & 0x80) !== 0;
      const type = header & 0x7f;
      const size = (bytes[pos + 1] << 16) | (bytes[pos + 2] << 8) | bytes[pos + 3];
      pos += 4;
      if (pos + size > bytes.length) break;
      if (type === 6) {
        let p = pos + 4; // skip picture type
        const mimeLen = readUint32BE(bytes, p); p += 4;
        let mime = "";
        for (let i = 0; i < mimeLen; i++) mime += String.fromCharCode(bytes[p + i]);
        p += mimeLen;
        const descLen = readUint32BE(bytes, p); p += 4 + descLen;
        p += 16; // width, height, depth, colors
        const dataLen = readUint32BE(bytes, p); p += 4;
        if (dataLen > 0 && p + dataLen <= pos + size) {
          return new Blob([bytes.subarray(p, p + dataLen)], { type: mime || "image/jpeg" });
        }
      }
      pos += size;
      if (isLast) break;
    }
    return null;
  }

  function extractMp4Artwork(bytes) {
    // Search for "covr" atom followed by "data" atom
    for (let i = 0; i < bytes.length - 24; i++) {
      if (bytes[i] === 0x63 && bytes[i + 1] === 0x6f && bytes[i + 2] === 0x76 && bytes[i + 3] === 0x72) {
        const covrSize = readUint32BE(bytes, i - 4);
        if (covrSize < 24 || i - 4 + covrSize > bytes.length) continue;
        const dataIdx = i + 4;
        if (bytes[dataIdx + 4] === 0x64 && bytes[dataIdx + 5] === 0x61 && bytes[dataIdx + 6] === 0x74 && bytes[dataIdx + 7] === 0x61) {
          const dataSize = readUint32BE(bytes, dataIdx);
          const typeFlag = readUint32BE(bytes, dataIdx + 8);
          const imgStart = dataIdx + 16;
          const imgEnd = dataIdx + dataSize;
          if (imgEnd > imgStart && imgEnd <= bytes.length) {
            const mime = typeFlag === 14 ? "image/png" : "image/jpeg";
            return new Blob([bytes.subarray(imgStart, imgEnd)], { type: mime });
          }
        }
      }
    }
    return null;
  }

  function captureVideoPoster(file) {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      const url = URL.createObjectURL(file);
      let done = false;
      const finish = (res) => {
        if (done) return;
        done = true;
        try { video.pause(); } catch {}
        URL.revokeObjectURL(url);
        resolve(res);
      };
      video.muted = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.src = url;
      video.onloadedmetadata = () => {
        try { video.currentTime = Math.min(1, (video.duration || 0) * 0.2); } catch { finish(null); }
      };
      video.onseeked = () => {
        try {
          const side = Math.min(video.videoWidth, video.videoHeight);
          if (!side) return finish(null);
          const canvas = document.createElement("canvas");
          canvas.width = 240;
          canvas.height = 240;
          const ctx = canvas.getContext("2d");
          const sx = (video.videoWidth - side) / 2;
          const sy = (video.videoHeight - side) / 2;
          ctx.drawImage(video, sx, sy, side, side, 0, 0, 240, 240);
          finish(canvas.toDataURL("image/jpeg", 0.85));
        } catch {
          finish(null);
        }
      };
      video.onerror = () => finish(null);
      setTimeout(() => finish(null), 4000);
    });
  }

  async function loadTrackPoster(item) {
    const token = ++posterLoadToken;
    if (!item || !item.file) {
      setVinylPosterUrl("");
      return;
    }
    if (posterCache.has(item.id)) {
      setVinylPosterUrl(posterCache.get(item.id));
      return;
    }

    setVinylPosterUrl("");
    try {
      const file = item.file;
      let posterUrl = "";

      if (file.type && file.type.startsWith("video/")) {
        const dataUrl = await captureVideoPoster(file);
        if (dataUrl) posterUrl = dataUrl;
      } else {
        // Read first 4 MB to find embedded cover art safely without loading huge lossless files
        const sliceLen = Math.min(file.size, 4 * 1024 * 1024);
        const buf = await file.slice(0, sliceLen).arrayBuffer();
        const bytes = new Uint8Array(buf);
        const blob = extractId3Artwork(bytes) || extractFlacArtwork(bytes) || extractMp4Artwork(bytes);
        if (blob) {
          posterUrl = URL.createObjectURL(blob);
        }
      }

      if (token !== posterLoadToken) {
        if (posterUrl && posterUrl.startsWith("blob:")) URL.revokeObjectURL(posterUrl);
        return;
      }

      posterCache.set(item.id, posterUrl);
      setVinylPosterUrl(posterUrl);
    } catch {
      if (token === posterLoadToken) setVinylPosterUrl("");
    }
  }

  function selectTrackFromQueue(idx, options = {}) {
    const { autoPlay = true } = options;
    if (idx < 0 || idx >= abbQueue.length) return;
    if (
      autoPlay &&
      isSmoothSwitchEnabled() &&
      currentSource === "file" &&
      abbPreviewAudio &&
      !abbPreviewAudio.paused &&
      idx !== abbActiveIndex &&
      abbQueue[idx] &&
      abbQueue[idx].file
    ) {
      startCrossfadeToIndex(idx, MANUAL_CROSSFADE_DURATION, { force: true });
      return;
    }
    loadTrackAtIndex(idx, { autoPlay });
  }

  window.addEventListener("pwt-smooth-switch-change", (e) => {
    if (e && e.detail && e.detail.enabled === false) {
      cancelActiveCrossfade();
    }
  });

  // Wire inline Smooth Song Transition toggle (right side of Extreme preset button)
  const pwtSmoothSwitchBtn = document.getElementById("pwtSmoothSwitchBtn");
  function applySmoothSwitchUi(enabled) {
    if (!pwtSmoothSwitchBtn) return;
    pwtSmoothSwitchBtn.classList.toggle("is-on", enabled);
    pwtSmoothSwitchBtn.setAttribute("aria-checked", enabled ? "true" : "false");
    pwtSmoothSwitchBtn.setAttribute("title", enabled ? "Smooth song transition: On" : "Smooth song transition: Off");
  }
  if (pwtSmoothSwitchBtn) {
    applySmoothSwitchUi(isSmoothSwitchEnabled());
    pwtSmoothSwitchBtn.addEventListener("click", () => {
      const next = !isSmoothSwitchEnabled();
      try { localStorage.setItem(STORAGE_KEY_SMOOTH_SWITCH, next ? "1" : "0"); } catch {}
      applySmoothSwitchUi(next);
      if (!next) cancelActiveCrossfade();
    });
  }

  function loadTrackAtIndex(idx, options = {}) {
    const { autoPlay = false, restoreTime = 0, skipSave = false } = options;
    if (idx < 0 || idx >= abbQueue.length) return;

    destroyYtPlayer();
    currentSource = "file";
    if (abbPreviewTitle) abbPreviewTitle.textContent = "Real-Time Bass Preview";
    if (abbPreviewBadge) abbPreviewBadge.textContent = "Live";
    if (abbBypassBtn) abbBypassBtn.style.display = "";

    const item = abbQueue[idx];
    abbActiveIndex = idx;
    abbSelectedFile = item.file;
    abbPendingRestoreTime = restoreTime > 0 ? restoreTime : 0;
    abbSuppressRestoreTonearmSeekEl = null;
    abbOutBlob = null;
    abbOutputExt = abbFormat ? abbFormat.value : "mp3";
    resetExportButtonState();

    cancelActiveCrossfade();
    if (abbPreviewAudio) {
      abbPreviewAudio.pause();
    }
    updatePlayButton(false);
    if (abbSeek) {
      abbSeek.value = "0";
      setRangeProgress(abbSeek);
    }
    if (abbTime) abbTime.textContent = "0:00 / 0:00";
    const activeMeta = abbPreviewAudio ? deckMeta.get(abbPreviewAudio) : null;
    if (activeMeta && activeMeta.url) {
      try { URL.revokeObjectURL(activeMeta.url); } catch {}
      activeMeta.url = "";
    }
    abbPreviewUrl = "";

    const sizeMb = formatSizeMb(item.size);
    const cleanName = formatSongTitle(item.name);
    if (abbMeta) abbMeta.textContent = "";
    if (abbStatus) abbStatus.textContent = "";
    if (abbDrop) abbDrop.classList.add("hidden");

    abbPreviewUrl = URL.createObjectURL(item.file);
    if (activeMeta) activeMeta.url = abbPreviewUrl;
    if (abbPreviewAudio) {
      abbPreviewAudio.src = abbPreviewUrl;
      abbPreviewAudio.loop = isLooping;
      abbPreviewAudio.muted = isMuted;
      if (!isMuted) {
        const initialVol = Number(abbVolume ? abbVolume.value : 0.8) || 0.8;
        abbPreviewAudio.volume = initialVol;
      }
      if (abbVolume) setRangeProgress(abbVolume);
      abbPreviewAudio.load();
    }
    if (abbPreviewCard) abbPreviewCard.classList.remove("hidden");
    if (abbPreviewMeta) {
      abbPreviewMeta.textContent = cleanName;
    }

    renderQueueUi();
    loadTrackPoster(item);
    if (!skipSave) savePlaybackMetaToDb(restoreTime > 0 ? restoreTime : 0);

    if (autoPlay && abbPreviewAudio) {
      ensureAudioGraph();
      const doPlay = () => abbPreviewAudio.play().catch(() => {});
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().then(doPlay).catch(doPlay);
      } else {
        doPlay();
      }
    }
  }

  function addFilesToQueue(fileList) {
    const incoming = Array.from(fileList || []).filter(
      (f) => f && ((f.type && (f.type.startsWith("audio/") || f.type.startsWith("video/"))) || /\.(mp3|wav|m4a|aac|flac|ogg|webm|mp4|mov|mkv)$/i.test(f.name || ""))
    );
    if (!incoming.length) {
      abbStatusSet("Please select valid audio or video files.", "error");
      return;
    }

    const wasEmpty = abbQueue.length === 0 || abbActiveIndex < 0;
    const firstNewIdx = abbQueue.length;

    const addedItems = [];
    incoming.forEach((file) => {
      const entry = {
        id: `trk_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        name: file.name || "Audio Track",
        type: file.type || "audio/mpeg",
        size: file.size || 0,
        duration: null,
        file
      };
      abbQueue.push(entry);
      addedItems.push(entry);
    });

    if (wasEmpty) {
      loadTrackAtIndex(firstNewIdx, { autoPlay: false });
    } else {
      renderQueueUi();
      abbStatusSet(`Added ${incoming.length} song${incoming.length > 1 ? "s" : ""} to queue.`, "success");
    }
    saveQueueToDb();
    addedItems.forEach((item) => probeTrackDuration(item));
  }

  function removeTrackAtIndex(idx) {
    if (idx < 0 || idx >= abbQueue.length) return;
    const removingActive = idx === abbActiveIndex;
    const wasPlaying = abbPreviewAudio && !abbPreviewAudio.paused;

    const [removed] = abbQueue.splice(idx, 1);
    if (removed && posterCache.has(removed.id)) {
      const pUrl = posterCache.get(removed.id);
      if (pUrl && pUrl.startsWith("blob:")) URL.revokeObjectURL(pUrl);
      posterCache.delete(removed.id);
    }

    if (abbQueue.length === 0) {
      clearQueue();
      return;
    }

    if (removingActive) {
      const nextIdx = Math.min(idx, abbQueue.length - 1);
      loadTrackAtIndex(nextIdx, { autoPlay: wasPlaying });
    } else {
      if (idx < abbActiveIndex) {
        abbActiveIndex -= 1;
      }
      renderQueueUi();
    }
    saveQueueToDb();
  }

  function reorderTrack(fromIdx, insertBeforeIdx) {
    if (fromIdx < 0 || fromIdx >= abbQueue.length) return;
    const clampedInsert = Math.max(0, Math.min(abbQueue.length, insertBeforeIdx));
    const targetIdx = fromIdx < clampedInsert ? clampedInsert - 1 : clampedInsert;
    if (targetIdx === fromIdx) return;

    const activeId = abbActiveIndex >= 0 && abbQueue[abbActiveIndex] ? abbQueue[abbActiveIndex].id : null;
    const [moved] = abbQueue.splice(fromIdx, 1);
    abbQueue.splice(targetIdx, 0, moved);

    if (activeId) {
      abbActiveIndex = abbQueue.findIndex((it) => it.id === activeId);
    }

    renderQueueUi();
    saveQueueToDb();
  }

  function moveTrack(idx, delta) {
    const target = idx + delta;
    if (target < 0 || target >= abbQueue.length) return;
    const temp = abbQueue[idx];
    abbQueue[idx] = abbQueue[target];
    abbQueue[target] = temp;

    if (abbActiveIndex === idx) abbActiveIndex = target;
    else if (abbActiveIndex === target) abbActiveIndex = idx;

    renderQueueUi();
    saveQueueToDb();
  }

  function clearQueue() {
    abbQueue = [];
    abbActiveIndex = -1;
    abbSelectedFile = null;
    abbOutBlob = null;
    abbPendingRestoreTime = 0;
    abbResetPreview();
    setVinylPosterUrl("");
    posterCache.forEach((u) => { if (u && u.startsWith("blob:")) URL.revokeObjectURL(u); });
    posterCache.clear();
    if (abbDrop) abbDrop.classList.remove("hidden");
    if (abbMeta) abbMeta.textContent = "";
    if (abbStatus) abbStatus.textContent = "";
    resetExportButtonState();
    if (abbFile) abbFile.value = "";
    renderQueueUi();
    clearQueueDb();
  }

  function setAbbFile(file) {
    if (!file) return;
    addFilesToQueue([file]);
  }

  // File picker and drag-and-drop
  if (abbDrop) {
    abbDrop.addEventListener("click", () => abbFile && abbFile.click());
    abbDrop.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abbFile && abbFile.click();
      }
    });
    ["dragenter", "dragover"].forEach((n) =>
      abbDrop.addEventListener(n, (e) => {
        e.preventDefault();
        abbDrop.classList.add("is-dragover");
      })
    );
    ["dragleave", "dragend", "drop"].forEach((n) =>
      abbDrop.addEventListener(n, (e) => {
        e.preventDefault();
        abbDrop.classList.remove("is-dragover");
      })
    );
    abbDrop.addEventListener("drop", (e) => addFilesToQueue(e.dataTransfer?.files));
  }
  if (abbAddMoreBtn) {
    abbAddMoreBtn.addEventListener("click", () => {
      if (abbFile) {
        abbFile.value = "";
        abbFile.click();
      }
    });
  }
  if (abbClearQueueBtn) {
    abbClearQueueBtn.addEventListener("click", clearQueue);
  }
  if (abbCloseTrackBtn) {
    abbCloseTrackBtn.addEventListener("click", () => {
      if (abbActiveIndex >= 0) removeTrackAtIndex(abbActiveIndex);
      else clearQueue();
    });
  }
  if (abbPrevBtn) {
    abbPrevBtn.addEventListener("click", () => {
      if (abbQueue.length <= 1) return;
      const prevIdx = (abbActiveIndex - 1 + abbQueue.length) % abbQueue.length;
      selectTrackFromQueue(prevIdx, { autoPlay: abbPreviewAudio && !abbPreviewAudio.paused });
    });
  }
  if (abbNextBtn) {
    abbNextBtn.addEventListener("click", () => {
      if (abbQueue.length <= 1) return;
      const nextIdx = (abbActiveIndex + 1) % abbQueue.length;
      selectTrackFromQueue(nextIdx, { autoPlay: abbPreviewAudio && !abbPreviewAudio.paused });
    });
  }
  if (abbFile) {
    abbFile.addEventListener("change", () => {
      if (abbFile.files && abbFile.files.length > 0) {
        addFilesToQueue(abbFile.files);
        abbFile.value = "";
      }
    });
  }

  // YouTube preview handler
  function extractYouTubeId(raw) {
    if (!raw) return "";
    const trimmed = String(raw).trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
      return trimmed;
    }
    let parsed;
    try {
      parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    } catch {
      return "";
    }
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    if (host === "youtu.be") {
      return parsed.pathname.split("/").filter(Boolean)[0] || "";
    }
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      const fromQuery = parsed.searchParams.get("v");
      if (fromQuery) return fromQuery;
      const parts = parsed.pathname.split("/").filter(Boolean);
      const marker = ["shorts", "embed", "live", "v"].find((k) => parts.includes(k));
      if (marker) {
        const idx = parts.indexOf(marker);
        return parts[idx + 1] || "";
      }
    }
    return "";
  }

  async function loadYouTubePreview() {
    if (!abbYtUrl) return;
    const raw = abbYtUrl.value.trim();
    if (!raw) {
      abbStatusSet("Please paste a direct YouTube video link.", "error");
      return;
    }
    const videoId = extractYouTubeId(raw);
    if (!videoId) {
      abbStatusSet("Invalid YouTube link. Please check the URL and try again.", "error");
      return;
    }

    // Stop and reset any playing local audio
    if (abbPreviewAudio) {
      abbPreviewAudio.pause();
      abbPreviewAudio.removeAttribute("src");
      abbPreviewAudio.load();
    }
    destroyYtPlayer();
    currentSource = "youtube";
    ytVideoId = videoId;
    abbSelectedFile = null;

    // Configure audio preview UI for YouTube audio
    if (abbPreviewTitle) abbPreviewTitle.textContent = "YouTube Audio Preview";
    if (abbPreviewBadge) abbPreviewBadge.textContent = "YouTube Audio";
    if (abbBypassBtn) abbBypassBtn.style.display = "none";
    if (abbSeek) {
      abbSeek.max = "100";
      abbSeek.value = "0";
      setRangeProgress(abbSeek);
    }
    if (abbTime) abbTime.textContent = "0:00 / 0:00";
    updatePlayButton(false);
    if (abbPreviewCard) abbPreviewCard.classList.remove("hidden");
    resetExportButtonState();
    if (abbMeta) abbMeta.textContent = "";

    if (abbPreviewMeta) {
      abbPreviewMeta.innerHTML = `YouTube Audio: Ready to preview &bull; Video ID: <strong>${videoId}</strong> &bull; <a href="https://www.youtube.com/watch?v=${videoId}" target="_blank" rel="noopener noreferrer" style="color:#2A2A2A;text-decoration:underline;">Watch on YouTube</a>`;
    }
    abbStatusSet("Loading YouTube audio preview...", "loading");

    if (window.location.hostname === "127.0.0.1") {
      try {
        const targetUrl = new URL(window.location.href);
        targetUrl.hostname = "localhost";
        targetUrl.searchParams.set("yt", raw);
        window.location.replace(targetUrl.toString());
        return;
      } catch {}
    }

    try {
      await loadYouTubeIframeApi();
      if (currentSource !== "youtube" || ytVideoId !== videoId) return;

      const hostDiv = document.createElement("div");
      if (abbYtAudioHost) {
        abbYtAudioHost.innerHTML = "";
        abbYtAudioHost.appendChild(hostDiv);
      }

      const safeOrigin = (window.location.origin && window.location.origin !== "null")
        ? (window.location.hostname === "127.0.0.1"
            ? window.location.origin.replace("127.0.0.1", "localhost")
            : window.location.origin)
        : undefined;

      ytPlayer = new window.YT.Player(hostDiv, {
        height: "1",
        width: "1",
        videoId: videoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          enablejsapi: 1,
          origin: safeOrigin,
        },
        events: {
          onReady: (event) => {
            if (isMuted) {
              try { event.target.mute(); } catch {}
            } else {
              const initialVol = Number(abbVolume ? abbVolume.value : 0.8) || 0.8;
              try {
                event.target.unMute();
                event.target.setVolume(Math.round(initialVol * 100));
              } catch {}
            }
            abbStatusSet("YouTube audio preview ready! Click Play to listen.", "success");
          },
          onStateChange: (event) => {
            if (event.data === 1) { // PLAYING
              ytIsPlaying = true;
              updatePlayButton(true);
              startYtPolling();
            } else if (event.data === 0) { // ENDED
              if (isLooping) {
                try {
                  ytPlayer.seekTo(0, true);
                  ytPlayer.playVideo();
                  ytIsPlaying = true;
                  updatePlayButton(true);
                  startYtPolling();
                  return;
                } catch {}
              }
              ytIsPlaying = false;
              updatePlayButton(false);
              stopYtPolling();
              if (abbSeek) {
                abbSeek.value = "0";
                setRangeProgress(abbSeek);
              }
            } else {
              ytIsPlaying = false;
              updatePlayButton(false);
              stopYtPolling();
            }
          },
          onError: (event) => {
            console.warn("YouTube player error:", event.data);
            const isIpOrLocal = /^(127\.|192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/.test(location.hostname);
            if (location.protocol === "file:") {
              if (abbPreviewMeta) {
                abbPreviewMeta.innerHTML = `YouTube restricts embedded playback on local <code>file:///</code> URLs. Run via a web server (e.g. <code>http://localhost:8080</code>) or <a href="https://www.youtube.com/watch?v=${videoId}" target="_blank" rel="noopener noreferrer" style="color:#2A2A2A;text-decoration:underline;font-weight:700;">listen directly on YouTube</a>.`;
              }
              abbStatusSet("YouTube audio requires web server origin (http://localhost or live web).", "error");
            } else if (isIpOrLocal) {
              const localUrl = window.location.href.replace(`//${location.hostname}`, "//localhost");
              if (abbPreviewMeta) {
                abbPreviewMeta.innerHTML = `YouTube restricts embedded playback on IP addresses. <a href="${localUrl}" style="color:#2A2A2A;text-decoration:underline;font-weight:700;">Switch to http://localhost</a> to enable audio preview.`;
              }
              abbStatusSet("YouTube blocks embeds on IP addresses. Please switch to http://localhost.", "error");
            } else if (event.data === 150 || event.data === 153 || event.data === 101) {
              if (abbPreviewMeta) {
                abbPreviewMeta.innerHTML = `Embedding restricted by copyright/video owner. <a href="https://www.youtube.com/watch?v=${videoId}" target="_blank" rel="noopener noreferrer" style="color:#2A2A2A;text-decoration:underline;font-weight:700;">Listen on YouTube</a> or drop your audio file above to boost.`;
              }
              abbStatusSet("Playback restricted by video owner in embedded player.", "error");
            } else {
              if (abbPreviewMeta) {
                abbPreviewMeta.innerHTML = `Could not play video in embedded player. <a href="https://www.youtube.com/watch?v=${videoId}" target="_blank" rel="noopener noreferrer" style="color:#2A2A2A;text-decoration:underline;font-weight:700;">Open on YouTube</a>`;
              }
              abbStatusSet("Playback restricted or video unavailable.", "error");
            }
          },
        },
      });
    } catch (err) {
      console.warn("YouTube API failed:", err);
      abbStatusSet("Could not initialize YouTube audio preview.", "error");
    }
  }

  if (abbYtBtn) {
    abbYtBtn.addEventListener("click", loadYouTubePreview);
  }
  if (abbYtUrl) {
    abbYtUrl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        loadYouTubePreview();
      }
    });
  }

  // Persistent Playlist & Queue dropdown (stays open/closed across reloads and reopened tabs)
  const STORAGE_KEY_QUEUE_COLLAPSED = "pwt_audio_bass_queue_collapsed";
  let queueCollapsed = false;
  try {
    queueCollapsed = localStorage.getItem(STORAGE_KEY_QUEUE_COLLAPSED) === "1";
  } catch {}

  function applyQueueCollapsedUi() {
    if (abbQueuePanel) abbQueuePanel.classList.toggle("is-collapsed", queueCollapsed);
    if (abbQueueToggleBtn) {
      abbQueueToggleBtn.setAttribute("aria-expanded", queueCollapsed ? "false" : "true");
      abbQueueToggleBtn.setAttribute("title", queueCollapsed ? "Expand playlist" : "Collapse playlist");
    }
  }

  if (abbQueueToggleBtn) {
    abbQueueToggleBtn.addEventListener("click", () => {
      queueCollapsed = !queueCollapsed;
      try { localStorage.setItem(STORAGE_KEY_QUEUE_COLLAPSED, queueCollapsed ? "1" : "0"); } catch {}
      applyQueueCollapsedUi();
    });
  }
  applyQueueCollapsedUi();

  // Bass slider lock toggle for mobile & tablet (prevents accidental touch while scrolling)
  const abbBassLockBtn = document.getElementById("abbBassLockBtn");
  const STORAGE_KEY_BASS_LOCKED = "pwt_audio_bass_slider_locked";
  const LOCK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
  const UNLOCK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>`;
  const touchSliderMq = window.matchMedia
    ? window.matchMedia("(max-width: 1080px), (hover: none), (pointer: coarse)")
    : null;
  const isTouchSliderDevice = () => Boolean(touchSliderMq && touchSliderMq.matches);
  let bassSliderLocked = true;
  try {
    const savedLock = localStorage.getItem(STORAGE_KEY_BASS_LOCKED);
    if (savedLock === "0") bassSliderLocked = false;
    else if (savedLock === "1") bassSliderLocked = true;
  } catch {}

  function applyBassLockUi() {
    const activeLock = isTouchSliderDevice() && bassSliderLocked;
    if (abbBass) {
      abbBass.classList.toggle("is-locked", activeLock);
      abbBass.disabled = activeLock;
    }
    if (abbBassLockBtn) {
      abbBassLockBtn.classList.toggle("is-locked", bassSliderLocked);
      abbBassLockBtn.setAttribute("aria-pressed", bassSliderLocked ? "true" : "false");
      abbBassLockBtn.setAttribute("aria-label", bassSliderLocked ? "Unlock bass boost slider" : "Lock bass boost slider");
      abbBassLockBtn.setAttribute("title", bassSliderLocked ? "Locked (tap to unlock slider)" : "Unlocked (tap to lock slider)");
      abbBassLockBtn.innerHTML = bassSliderLocked ? LOCK_SVG : UNLOCK_SVG;
    }
  }

  if (abbBassLockBtn) {
    abbBassLockBtn.addEventListener("click", () => {
      bassSliderLocked = !bassSliderLocked;
      try { localStorage.setItem(STORAGE_KEY_BASS_LOCKED, bassSliderLocked ? "1" : "0"); } catch {}
      applyBassLockUi();
    });
  }
  window.addEventListener("resize", applyBassLockUi, { passive: true });
  if (touchSliderMq) {
    if (typeof touchSliderMq.addEventListener === "function") {
      touchSliderMq.addEventListener("change", applyBassLockUi);
    } else if (typeof touchSliderMq.addListener === "function") {
      touchSliderMq.addListener(applyBassLockUi);
    }
  }
  applyBassLockUi();

  // Bass slider input
  if (abbBass) {
    abbBass.addEventListener("input", () => {
      abbSetBassProgress();
      saveSettings();
      resetExportButtonState();
      if (isBypassed) {
        isBypassed = false;
        if (abbBypassBtn) {
          abbBypassBtn.textContent = "Bypass";
          abbBypassBtn.classList.remove("is-bypassed");
        }
      }
      applyBassParams();
    });
  }

  // Separate double-click editors for percentage (0-100%) and dB (0-20 dB)
  function parseCustomBassByMode(raw, mode) {
    const text = String(raw || "").trim();
    if (!text) return null;
    if (mode === "db") {
      const m = text.match(/^([+-]?\d+(?:\.\d+)?)\s*(?:d(?:b)?)?$/i);
      if (!m) return null;
      const db = Number(m[1]);
      if (!Number.isFinite(db)) return null;
      const clampedDb = Math.max(0, Math.min(20, Math.round(db * 10) / 10));
      return (clampedDb / 20) * 100;
    }
    const m = text.match(/^([+-]?\d+(?:\.\d+)?)\s*%?$/);
    if (!m) return null;
    const pct = Number(m[1]);
    if (!Number.isFinite(pct)) return null;
    return Math.round(Math.max(0, Math.min(100, pct)) * 2) / 2;
  }

  function applyCustomBassValue(raw, mode) {
    if (!abbBass) return false;
    const pct = parseCustomBassByMode(raw, mode);
    if (pct === null) return false;
    abbBass.value = String(pct);
    abbSetBassProgress();
    saveSettings();
    if (isBypassed) {
      isBypassed = false;
      if (abbBypassBtn) {
        abbBypassBtn.textContent = "Boosted";
        abbBypassBtn.classList.remove("is-bypassed", "is-active");
      }
    }
    applyBassParams();
    return true;
  }

  let abbInlineBassEditing = false;
  function startInlineBassEdit(targetEl, mode) {
    if (!targetEl || !abbBass || abbInlineBassEditing) return;
    abbInlineBassEditing = true;

    const currentPct = Number(abbBass.value) || 0;
    const currentDb = bassPercentToGainDb(currentPct);

    const input = document.createElement("input");
    input.type = "text";
    input.className = "abb-bass-inline-input";
    input.inputMode = "decimal";
    input.value = mode === "db" ? currentDb.toFixed(1) : String(Math.round(currentPct));
    input.setAttribute("aria-label", mode === "db" ? "Enter bass gain in dB (0 to 20)" : "Enter bass boost percentage (0 to 100)");
    input.title = mode === "db" ? "Enter 0 to 20 dB (e.g. 12.6)" : "Enter 0 to 100% (e.g. 63)";

    targetEl.style.display = "none";
    targetEl.insertAdjacentElement("afterend", input);
    input.focus();
    input.select();

    let finished = false;
    const finish = (commit) => {
      if (finished) return;
      finished = true;
      if (commit) {
        applyCustomBassValue(input.value, mode);
      }
      input.remove();
      targetEl.style.display = "";
      abbInlineBassEditing = false;
    };

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        finish(true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        finish(false);
      }
    });
    input.addEventListener("blur", () => finish(true));
  }

  if (abbBassPctText) {
    abbBassPctText.addEventListener("dblclick", (e) => {
      e.preventDefault();
      e.stopPropagation();
      startInlineBassEdit(abbBassPctText, "pct");
    });
  }
  if (abbBassDbText) {
    abbBassDbText.addEventListener("dblclick", (e) => {
      e.preventDefault();
      e.stopPropagation();
      startInlineBassEdit(abbBassDbText, "db");
    });
  }

  // Frequency selector
  if (abbFreq) {
    abbFreq.addEventListener("change", () => {
      saveSettings();
      resetExportButtonState();
      applyBassParams();
    });
  }

  // Output format selector
  if (abbFormat) {
    abbFormat.addEventListener("change", () => {
      saveSettings();
      resetExportButtonState();
    });
  }

  // Preset Buttons
  presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = Number(btn.getAttribute("data-value"));
      if (Number.isFinite(val) && abbBass) {
        abbBass.value = String(val);
        abbSetBassProgress();
        saveSettings();
        if (isBypassed) {
          isBypassed = false;
          if (abbBypassBtn) {
            abbBypassBtn.textContent = "Bypass";
            abbBypassBtn.classList.remove("is-bypassed");
          }
        }
        applyBassParams();
      }
    });
  });

  // Bypass (A/B Test) button
  if (abbBypassBtn) {
    abbBypassBtn.addEventListener("click", () => {
      isBypassed = !isBypassed;
      abbBypassBtn.textContent = isBypassed ? "Original" : "Boosted";
      abbBypassBtn.classList.toggle("is-bypassed", isBypassed);
      abbBypassBtn.classList.toggle("is-active", isBypassed);
      setTip(abbBypassBtn, isBypassed ? "Original" : "Boosted", "B", isBypassed ? "Original (B)" : "Boosted (B)");
      applyBassParams();
      abbStatusSet(isBypassed ? "Listening to Original audio." : "Listening to Boosted audio.");
    });
  }

  // Audio Preview Playback Controls (bound to both decks for seamless crossfade)
  function bindPreviewAudioListeners(el) {
    if (!el) return;
    el.addEventListener("loadedmetadata", () => {
      if (el !== abbPreviewAudio) return;
      const dur = el.duration || 0;
      if (abbSeek) {
        abbSeek.max = String(dur);
        const startAt = abbPendingRestoreTime > 0 && abbPendingRestoreTime < dur - 0.5 ? abbPendingRestoreTime : 0;
        abbPendingRestoreTime = 0;
        if (startAt > 0) {
          if (!tonearmIsPlaying && el.paused) abbSuppressRestoreTonearmSeekEl = el;
          try { el.currentTime = startAt; } catch { abbSuppressRestoreTonearmSeekEl = null; }
        }
        abbSeek.value = String(startAt);
        setRangeProgress(abbSeek);
      }
      if (abbTime) {
        abbTime.textContent = `${formatTime(el.currentTime || 0)} / ${formatTime(dur)}`;
      }
      if (abbActiveIndex >= 0 && abbQueue[abbActiveIndex] && Number.isFinite(dur) && dur > 0) {
        const activeTrack = abbQueue[abbActiveIndex];
        if (!Number.isFinite(activeTrack.duration) || activeTrack.duration <= 0) {
          activeTrack.duration = dur;
          updateQueueDurationDom(activeTrack.id, dur);
          updateTrackDurationInDb(activeTrack.id, dur);
        }
      }
      if (abbPreviewMeta && abbSelectedFile) {
        abbPreviewMeta.textContent = formatSongTitle(abbSelectedFile.name);
      }
    });

    el.addEventListener("timeupdate", () => {
      if (el !== abbPreviewAudio) return;
      const now = Date.now();
      if (now - abbLastSavedTime > 1500 && abbQueue.length > 0) {
        abbLastSavedTime = now;
        savePlaybackMetaToDb();
      }
      if (abbSeek && !abbSeek.matches(":active")) {
        abbSeek.value = String(el.currentTime || 0);
        setRangeProgress(abbSeek);
      }
      if (abbTime) {
        abbTime.textContent = `${formatTime(el.currentTime)} / ${formatTime(el.duration)}`;
      }

      // Smooth equal-power crossfade into next song before current track ends (when enabled in Menu)
      if (isSmoothSwitchEnabled() && currentSource === "file" && !el.paused && !crossfadeState && !crossfadeStarting) {
        const dur = el.duration;
        const cur = el.currentTime || 0;
        if (Number.isFinite(dur) && dur > 1.5) {
          const crossfadeWin = Math.min(CROSSFADE_DURATION, Math.max(0.6, dur * 0.15));
          const remaining = dur - cur;
          if (remaining <= crossfadeWin && remaining > 0.1) {
            const nextIdx = getNextAutoAdvanceIndex();
            if (nextIdx !== null) {
              startCrossfadeToIndex(nextIdx, crossfadeWin);
            }
          }
        }
      }
    });

    el.addEventListener("play", () => {
      if (el !== abbPreviewAudio) return;
      if (playPauseFadeState && playPauseFadeState.mode === "out" && playPauseFadeState.el === el) return;
      // If playback resumed externally (e.g. Bluetooth earbud / lock-screen button) after smoothPause(),
      // smoothly restore deck gain/volume from 0 instead of staying silent or popping.
      if (!playPauseFadeState && !crossfadeState) {
        const meta = deckMeta.get(el);
        const liveTarget = isMuted ? 0 : (Number(abbVolume ? abbVolume.value : 0.8) || 0.8);
        el.muted = isMuted;
        el.volume = liveTarget;
        if (graphReady && audioCtx && meta && meta.gainNode && meta.gainNode.gain.value < 0.99) {
          try {
            const now = audioCtx.currentTime;
            const startG = Math.max(0.0001, Math.min(1, meta.gainNode.gain.value || 0.0001));
            meta.gainNode.gain.cancelScheduledValues(now);
            meta.gainNode.gain.setValueAtTime(startG, now);
            meta.gainNode.gain.linearRampToValueAtTime(1, now + 0.18);
          } catch {
            meta.gainNode.gain.value = 1;
          }
        }
      }
      updatePlayButton(true);
    });

    el.addEventListener("seeked", () => {
      if (el !== abbPreviewAudio) return;
      if (abbSuppressRestoreTonearmSeekEl === el) {
        abbSuppressRestoreTonearmSeekEl = null;
        if (!tonearmIsPlaying) return;
      }
      syncTonearmToSeek();
    });

    el.addEventListener("pause", () => {
      if (el !== abbPreviewAudio) return;
      if (playPauseFadeState && playPauseFadeState.mode === "out" && playPauseFadeState.el === el) return;
      cancelActiveCrossfade();
      updatePlayButton(false);
      if (abbQueue.length > 0) savePlaybackMetaToDb();
    });

    el.addEventListener("ended", () => {
      if (el !== abbPreviewAudio) return;
      if (loopMode === "one") {
        try {
          el.currentTime = 0;
          el.play().catch(() => {});
          updatePlayButton(true);
          return;
        } catch {}
      }
      // Fallback auto-advance (e.g. if user scrubbed right to the end)
      const nextIdx = getNextAutoAdvanceIndex();
      if (nextIdx !== null) {
        loadTrackAtIndex(nextIdx, { autoPlay: true });
        return;
      }
      if (loopMode === "all" && abbQueue.length > 0) {
        loadTrackAtIndex(0, { autoPlay: true });
        return;
      }
      updatePlayButton(false);
      if (abbSeek) {
        abbSeek.value = "0";
        setRangeProgress(abbSeek);
      }
      savePlaybackMetaToDb(0);
    });
  }

  deckList.forEach(bindPreviewAudioListeners);

  // Click / touch on spinning vinyl disk to smoothly play or pause
  const abbVinylWrap = document.getElementById("abbVinylWrap");
  if (abbVinylWrap) {
    abbVinylWrap.addEventListener("click", (e) => {
      e.preventDefault();
      if (abbPlayBtn) abbPlayBtn.click();
    });
    abbVinylWrap.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (abbPlayBtn) abbPlayBtn.click();
      }
    });
  }

  if (abbPlayBtn) {
    abbPlayBtn.addEventListener("click", async () => {
      if (currentSource === "youtube") {
        if (!ytPlayer || typeof ytPlayer.getPlayerState !== "function") return;
        try {
          const state = ytPlayer.getPlayerState();
          if (state === 1) {
            ytPlayer.pauseVideo();
          } else {
            ytPlayer.playVideo();
          }
        } catch {
          abbStatusSet("Could not control YouTube playback.", "error");
        }
        return;
      }

      if (!abbPreviewAudio || !abbPreviewAudio.src) return;
      ensureAudioGraph();
      const fadingOut = Boolean(playPauseFadeState && playPauseFadeState.mode === "out" && playPauseFadeState.el === abbPreviewAudio);
      if (abbPreviewAudio.paused || fadingOut) {
        await smoothPlay(abbPreviewAudio);
      } else {
        smoothPause(abbPreviewAudio);
      }
    });
  }

  if (abbSeek) {
    abbSeek.addEventListener("input", () => {
      setRangeProgress(abbSeek);
      const next = Number(abbSeek.value);
      if (!Number.isFinite(next)) return;

      if (currentSource === "youtube") {
        if (ytPlayer && typeof ytPlayer.getDuration === "function" && typeof ytPlayer.seekTo === "function") {
          const dur = ytPlayer.getDuration() || 0;
          if (dur > 0) {
            const ratio = next / (Number(abbSeek.max) || 100);
            const target = ratio * dur;
            ytPlayer.seekTo(target, true);
            if (abbTime) abbTime.textContent = `${formatTime(target)} / ${formatTime(dur)}`;
            syncTonearmToSeek(ratio, true);
          }
        }
        return;
      }

      if (abbPreviewAudio) {
        abbSuppressRestoreTonearmSeekEl = null;
        cancelActiveCrossfade();
        abbPreviewAudio.currentTime = next;
        const maxVal = Number(abbSeek.max) || abbPreviewAudio.duration || 0;
        if (maxVal > 0) {
          syncTonearmToSeek(next / maxVal, true);
        }
      }
    });
  }

  if (abbVolume) {
    abbVolume.addEventListener("input", () => {
      const vol = Number(abbVolume.value);
      if (!Number.isFinite(vol)) return;
      const clamped = Math.max(0, Math.min(1, vol));
      setRangeProgress(abbVolume);

      if (clamped === 0) {
        isMuted = true;
        if (abbVolIcon) abbVolIcon.innerHTML = LUCIDE_VOLUME_X_SVG;
        if (abbMuteBtn) {
          abbMuteBtn.setAttribute("title", "Unmute");
          abbMuteBtn.setAttribute("aria-label", "Unmute preview audio");
        }
        if (currentSource === "youtube") {
          if (ytPlayer && typeof ytPlayer.mute === "function") {
            try { ytPlayer.mute(); } catch {}
          }
        } else if (abbPreviewAudio) {
          deckList.forEach((el) => { el.muted = true; });
        }
      } else {
        isMuted = false;
        lastUnmutedVolume = clamped;
        if (abbVolIcon) abbVolIcon.innerHTML = getVolumeIconSvg(clamped, false);
        if (abbMuteBtn) {
          abbMuteBtn.setAttribute("title", "Mute");
          abbMuteBtn.setAttribute("aria-label", "Mute preview audio");
        }
        if (currentSource === "youtube") {
          if (ytPlayer) {
            try {
              if (typeof ytPlayer.unMute === "function") ytPlayer.unMute();
              if (typeof ytPlayer.setVolume === "function") ytPlayer.setVolume(Math.round(clamped * 100));
            } catch {}
          }
        } else if (abbPreviewAudio) {
          deckList.forEach((el) => {
            el.muted = false;
            el.volume = clamped;
          });
        }
      }
      try {
        localStorage.setItem(STORAGE_KEY_VOLUME, String(clamped));
        localStorage.setItem(STORAGE_KEY_MUTED, isMuted ? "1" : "0");
      } catch {}
    });
  }

  if (abbLoopBtn) {
    abbLoopBtn.addEventListener("click", () => {
      const next = loopMode === "off" ? "all" : (loopMode === "all" ? "one" : "off");
      setLoopMode(next);
      if (next === "all") {
        abbStatusSet("Repeat All playlist enabled.");
      } else if (next === "one") {
        abbStatusSet("Repeat One song enabled.");
      } else {
        abbStatusSet("Repeat turned off.");
      }
    });
  }

  if (abbMuteBtn) {
    abbMuteBtn.addEventListener("click", () => {
      setMuteState(!isMuted);
    });
  }

  // RIFF PCM WAV Encoder
  function encodeWav(audioBuffer) {
    const channels = audioBuffer.numberOfChannels;
    const sampleRate = audioBuffer.sampleRate;
    const samples = audioBuffer.length;
    const bytesPerSample = 2;
    const blockAlign = channels * bytesPerSample;
    const dataSize = samples * blockAlign;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    function writeString(offset, text) {
      for (let i = 0; i < text.length; i += 1) {
        view.setUint8(offset + i, text.charCodeAt(i));
      }
    }

    writeString(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, channels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeString(36, "data");
    view.setUint32(40, dataSize, true);

    const channelData = [];
    for (let c = 0; c < channels; c += 1) {
      channelData.push(audioBuffer.getChannelData(c));
    }

    let offset = 44;
    for (let i = 0; i < samples; i += 1) {
      for (let c = 0; c < channels; c += 1) {
        const val = Math.max(-1, Math.min(1, channelData[c][i]));
        const int16 = val < 0 ? val * 0x8000 : val * 0x7fff;
        view.setInt16(offset, int16, true);
        offset += 2;
      }
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  // Render Audio with OfflineAudioContext
  async function renderBassBoostedWav(sourceBlob, bassDb, cutoffFreq) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || typeof OfflineAudioContext === "undefined") {
      throw new Error("Offline audio rendering is not supported in this browser.");
    }
    const tempAudioCtx = new Ctx();
    try {
      const sourceBuffer = await sourceBlob.arrayBuffer();
      const decoded = await tempAudioCtx.decodeAudioData(sourceBuffer.slice(0));
      const channels = decoded.numberOfChannels;
      const sampleRate = decoded.sampleRate;
      const length = decoded.length;

      const offline = new OfflineAudioContext(channels, length, sampleRate);
      const source = offline.createBufferSource();
      source.buffer = decoded;

      // Exact same split-band LR4 vocal-preserving bass boost as live preview
      const freq = cutoffFreq || 180;
      const clampedDb = Math.max(0, Math.min(20, Number.isFinite(bassDb) ? bassDb : 0));

      const lp1 = offline.createBiquadFilter();
      const lp2 = offline.createBiquadFilter();
      lp1.type = "lowpass";
      lp2.type = "lowpass";
      lp1.frequency.value = freq;
      lp2.frequency.value = freq;
      lp1.Q.value = LR4_BUTTERWORTH_Q_DB;
      lp2.Q.value = LR4_BUTTERWORTH_Q_DB;

      const bassGain = offline.createGain();
      bassGain.gain.value = Math.pow(10, clampedDb / 20);

      const bassComp = offline.createDynamicsCompressor();
      if (clampedDb >= 14) {
        bassComp.threshold.value = -16;
        bassComp.ratio.value = 6;
      } else if (clampedDb >= 8) {
        bassComp.threshold.value = -14;
        bassComp.ratio.value = 4;
      } else {
        bassComp.threshold.value = -10;
        bassComp.ratio.value = 2.5;
      }
      bassComp.knee.value = 12;
      bassComp.attack.value = 0.004;
      bassComp.release.value = 0.16;

      const hp1 = offline.createBiquadFilter();
      const hp2 = offline.createBiquadFilter();
      hp1.type = "highpass";
      hp2.type = "highpass";
      hp1.frequency.value = freq;
      hp2.frequency.value = freq;
      hp1.Q.value = LR4_BUTTERWORTH_Q_DB;
      hp2.Q.value = LR4_BUTTERWORTH_Q_DB;

      const limiter = offline.createDynamicsCompressor();
      limiter.threshold.value = -1.5;
      limiter.knee.value = 4;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.1;

      // Bass-only path
      source.connect(lp1);
      lp1.connect(lp2);
      lp2.connect(bassGain);
      bassGain.connect(bassComp);
      bassComp.connect(limiter);

      // Untouched vocal / mid-high path
      source.connect(hp1);
      hp1.connect(hp2);
      hp2.connect(limiter);

      limiter.connect(offline.destination);

      source.start(0);
      const rendered = await offline.startRendering();
      return encodeWav(rendered);
    } finally {
      await tempAudioCtx.close();
    }
  }

  // Process & Boost Audio
  if (abbRunBtn) {
    abbRunBtn.addEventListener("click", async () => {
      if (!abbSelectedFile) {
        if (currentSource === "youtube") {
          abbStatusSet("YouTube audio preview active. To download boosted audio, please upload or drop the audio/video file directly.", "error");
        } else {
          abbStatusSet("Please select or drop an audio file first.", "error");
        }
        return;
      }
      abbRunBtn.disabled = true;
      if (abbDownloadBtn) abbDownloadBtn.classList.add("hidden");

      const percent = Number(abbBass ? abbBass.value : 50);
      const gainDb = bassPercentToGainDb(percent);
      const freq = Number(abbFreq ? abbFreq.value : 180) || 180;
      const format = abbFormat ? abbFormat.value : "mp3";

      try {
        abbStatusSet(`Boosting bass (+${gainDb.toFixed(1)} dB at ${freq}Hz)... Rendering audio...`);
        const wavBlob = await renderBassBoostedWav(abbSelectedFile, gainDb, freq);

        let finalBlob = wavBlob;
        let finalExt = "wav";

        if (format === "mp3" || format === "m4a") {
          const srcDur = abbPreviewAudio && Number.isFinite(abbPreviewAudio.duration) && abbPreviewAudio.duration > 0
            ? abbPreviewAudio.duration
            : 0;
          const job = window.MediaFfmpeg && typeof window.MediaFfmpeg.createProcessingJob === "function"
            ? window.MediaFfmpeg.createProcessingJob({
                statusEl: abbStatus,
                setStatus: abbStatusSet,
                disableEls: [abbRunBtn],
                expectedDuration: srcDur,
                labelPrefix: `Encoding ${format.toUpperCase()}...`
              })
            : null;
          const ts = Date.now();
          const inWavName = `temp_${ts}.wav`;
          const outName = `boosted_${ts}.${format}`;
          try {
            if (window.MediaFfmpeg && job) {
              job.start(`Loading processor...`);
              const ffmpeg = await window.MediaFfmpeg.ensureLoaded((p) => job.onLoadProgress(p));
              if (job.isCancelled()) return;
              job.bindFfmpeg(ffmpeg);

              job.setStage(`Preparing ${format.toUpperCase()}...`);
              await window.MediaFfmpeg.writeFile(ffmpeg, inWavName, wavBlob);
              if (job.isCancelled()) return;
              job.setStage(`Encoding ${format.toUpperCase()}... 0%`);
              const codecArgs =
                format === "m4a"
                  ? ["-vn", "-c:a", "aac", "-b:a", "192k"]
                  : ["-vn", "-c:a", "libmp3lame", "-q:a", "2"];

              await ffmpeg.exec(["-y", "-i", inWavName, ...codecArgs, outName]);
              if (job.isCancelled()) return;
              job.setStage("Finalizing output...");
              const bytes = await window.MediaFfmpeg.readFile(ffmpeg, outName);
              if (job.isCancelled()) return;
              const mime = format === "m4a" ? "audio/mp4" : "audio/mpeg";
              finalBlob = new Blob([bytes.buffer], { type: mime });
              finalExt = format;
            }
          } catch (ffmpegErr) {
            if (job && job.isTerminateError(ffmpegErr)) return;
            console.warn("FFmpeg compression fallback to WAV:", ffmpegErr);
            finalBlob = wavBlob;
            finalExt = "wav";
            abbStatusSet(`Note: Downloaded in lossless WAV format for optimal quality.`, "success");
          } finally {
            if (job) await job.finish([inWavName, outName]);
          }
        }

        abbOutBlob = finalBlob;
        abbOutputExt = finalExt;

        // Auto trigger download
        downloadBoostedFile();

        if (abbDownloadBtn) {
          abbDownloadBtn.classList.remove("hidden");
          abbRunBtn.classList.add("hidden");
        }
        const outMb = (finalBlob.size / 1024 / 1024).toFixed(2);
        abbStatusSet(`Bass boosted export ready (${finalExt.toUpperCase()} | ${outMb} MB)!`, "success");
      } catch (err) {
        abbStatusSet(`Processing failed: ${err.message || "Unknown error"}`, "error");
      } finally {
        abbRunBtn.disabled = false;
      }
    });
  }

  function downloadBoostedFile() {
    if (!abbOutBlob || !abbSelectedFile) return;
    const base = abbSelectedFile.name.replace(/\.[^/.]+$/, "").replace(/[\\/:*?"<>|]/g, "").trim() || "audio";
    const percent = Math.round(Number(abbBass ? abbBass.value : 50));
    const filename = `${base} (Bass Boosted ${percent}%).${abbOutputExt}`;

    const url = URL.createObjectURL(abbOutBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  if (abbDownloadBtn) {
    abbDownloadBtn.addEventListener("click", downloadBoostedFile);
  }

  // Keyboard accessibility
  document.addEventListener("keydown", (e) => {
    if (!abbPreviewAudio || !abbPreviewAudio.src) return;
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable) return;

    if (e.code === "Space") {
      e.preventDefault();
      if (abbPlayBtn) abbPlayBtn.click();
    } else if (e.key.toLowerCase() === "m") {
      e.preventDefault();
      abbPreviewAudio.muted = !abbPreviewAudio.muted;
      abbStatusSet(abbPreviewAudio.muted ? "Audio muted." : "Audio unmuted.");
    }
  });

  window.addEventListener("beforeunload", () => {
    if (abbPreviewUrl) URL.revokeObjectURL(abbPreviewUrl);
  });

  // Smart Scroll Navigation Button
  const scrollNavBtn = document.getElementById("scrollNavBtn");
  const scrollNavIcon = document.getElementById("scrollNavIcon");

  const ARROW_DOWN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-down"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>`;
  const ARROW_UP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-up"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>`;

  let lastScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
  let scrollDirection = "down";

  function updateScrollButton() {
    if (!scrollNavBtn) return;
    const currentScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight || 0;
    const clientHeight = window.innerHeight || document.documentElement.clientHeight || 0;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);

    const TOP_THRESHOLD = 35;
    const BOTTOM_THRESHOLD = 35;

    const isAtTop = currentScrollY <= TOP_THRESHOLD;
    const isAtBottom = maxScroll > 0 && currentScrollY >= maxScroll - BOTTOM_THRESHOLD;

    if (isAtTop || isAtBottom || maxScroll <= 50) {
      scrollNavBtn.classList.remove("is-visible");
      lastScrollY = currentScrollY;
      return;
    }

    const delta = currentScrollY - lastScrollY;
    if (Math.abs(delta) >= 5) {
      scrollDirection = delta > 0 ? "down" : "up";
      lastScrollY = currentScrollY;
    }

    if (scrollDirection === "down") {
      scrollNavBtn.setAttribute("title", "Scroll to bottom");
      scrollNavBtn.setAttribute("aria-label", "Scroll to bottom");
      if (scrollNavBtn.dataset.currentDir !== "down") {
        if (scrollNavIcon) scrollNavIcon.innerHTML = ARROW_DOWN_SVG;
        scrollNavBtn.dataset.currentDir = "down";
      }
    } else {
      scrollNavBtn.setAttribute("title", "Scroll to top");
      scrollNavBtn.setAttribute("aria-label", "Scroll to top");
      if (scrollNavBtn.dataset.currentDir !== "up") {
        if (scrollNavIcon) scrollNavIcon.innerHTML = ARROW_UP_SVG;
        scrollNavBtn.dataset.currentDir = "up";
      }
    }

    scrollNavBtn.classList.add("is-visible");
  }

  if (scrollNavBtn) {
    window.addEventListener("scroll", updateScrollButton, { passive: true });
    window.addEventListener("resize", updateScrollButton, { passive: true });

    scrollNavBtn.addEventListener("click", () => {
      if (scrollDirection === "down") {
        window.scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: "smooth"
        });
      } else {
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      }
    });
  }

  // Persist playback position before closing/reloading tab
  window.addEventListener("pagehide", () => {
    if (abbQueue.length > 0) savePlaybackMetaToDb();
  });
  window.addEventListener("beforeunload", () => {
    if (abbQueue.length > 0) savePlaybackMetaToDb();
  });

  // ==================== Player Keyboard Shortcuts & Hover Tooltips ====================
  window.__pwtExtraShortcuts = [
    {
      title: "Audio Player",
      items: [
        ["Play / Pause", "Space / K"],
        ["Seek backward 5s", "← / J"],
        ["Seek forward 5s", "→ / L"],
        ["Previous song", "P"],
        ["Next song", "N"],
        ["Mute / Unmute", "M"],
        ["Volume up / down", "Shift+↑ / Shift+↓"],
        ["Repeat Off / All / One", "R"],
        ["Toggle Boosted / Original", "B"]
      ]
    }
  ];

  function bindPlayerShortcutTooltips() {
    setTip(abbPlayBtn, abbPreviewAudio && !abbPreviewAudio.paused ? "Pause" : "Play", "Space");
    setTip(abbPrevBtn, "Previous song", "P");
    setTip(abbNextBtn, "Next song", "N");
    setTip(abbMuteBtn, isMuted ? "Unmute" : "Mute", "M");
    setTip(abbLoopBtn, loopMode === "all" ? "Repeat All" : loopMode === "one" ? "Repeat One" : "Repeat Off", "R");
    setTip(abbBypassBtn, isBypassed ? "Original" : "Boosted", "B");
    setTip(abbSeek, "Seek", "← / →");
    setTip(abbVolume, "Volume", "Shift+↑ / ↓");
  }

  function isTypingInField(el) {
    if (!el) return false;
    const tag = (el.tagName || "").toLowerCase();
    if (tag === "input") {
      const t = (el.type || "").toLowerCase();
      return !["range", "button", "checkbox", "radio", "file"].includes(t);
    }
    return tag === "textarea" || tag === "select" || Boolean(el.isContentEditable);
  }

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || isTypingInField(e.target)) return;
    const key = (e.key || "").toLowerCase();

    // Shift + ArrowUp / ArrowDown: Volume +/- 5%
    if (e.shiftKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      if (!abbVolume) return;
      e.preventDefault();
      const step = e.key === "ArrowUp" ? 0.05 : -0.05;
      const nextVol = Math.max(0, Math.min(1, Math.round(((Number(abbVolume.value) || 0) + step) * 20) / 20));
      abbVolume.value = String(nextVol);
      abbVolume.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }

    if (e.shiftKey) return;

    if (e.code === "Space" || key === "k") {
      // Let focused buttons/links handle Space naturally except player buttons themselves
      const tgt = e.target;
      const tag = tgt && tgt.tagName ? tgt.tagName.toLowerCase() : "";
      if (e.code === "Space" && (tag === "button" || tag === "a" || tag === "summary") && tgt !== abbPlayBtn) {
        return;
      }
      if (!abbPlayBtn || (abbPreviewCard && abbPreviewCard.classList.contains("hidden"))) return;
      e.preventDefault();
      abbPlayBtn.click();
      return;
    }

    if (key === "m" && abbMuteBtn) {
      e.preventDefault();
      abbMuteBtn.click();
      return;
    }

    if (key === "r" && abbLoopBtn) {
      e.preventDefault();
      abbLoopBtn.click();
      return;
    }

    if (key === "b" && abbBypassBtn) {
      e.preventDefault();
      abbBypassBtn.click();
      return;
    }

    if (key === "n" && abbNextBtn && !abbNextBtn.disabled) {
      e.preventDefault();
      abbNextBtn.click();
      return;
    }

    if (key === "p" && abbPrevBtn && !abbPrevBtn.disabled) {
      e.preventDefault();
      abbPrevBtn.click();
      return;
    }

    if ((e.key === "ArrowLeft" || key === "j") && abbPreviewAudio && abbPreviewAudio.src) {
      e.preventDefault();
      cancelActiveCrossfade();
      const target = Math.max(0, (abbPreviewAudio.currentTime || 0) - 5);
      abbPreviewAudio.currentTime = target;
      if (abbSeek) {
        abbSeek.value = String(target);
        setRangeProgress(abbSeek);
      }
      return;
    }

    if ((e.key === "ArrowRight" || key === "l") && abbPreviewAudio && abbPreviewAudio.src) {
      e.preventDefault();
      cancelActiveCrossfade();
      const maxDur = Number.isFinite(abbPreviewAudio.duration) ? abbPreviewAudio.duration : 0;
      const target = Math.min(maxDur || Infinity, (abbPreviewAudio.currentTime || 0) + 5);
      abbPreviewAudio.currentTime = target;
      if (abbSeek) {
        abbSeek.value = String(target);
        setRangeProgress(abbSeek);
      }
    }
  });

  // Initialize
  loadSettings();
  try {
    const savedLoop = localStorage.getItem(STORAGE_KEY_LOOP_MODE);
    setLoopMode(savedLoop || "off", false);
  } catch {
    setLoopMode("off", false);
  }
  bindPlayerShortcutTooltips();
  setTimeout(bindPlayerShortcutTooltips, 150);
  abbSetBassProgress();
  if (abbSeek) setRangeProgress(abbSeek);
  if (abbVolume) setRangeProgress(abbVolume);
  updateScrollButton();
  restoreQueueFromDb();
})();
