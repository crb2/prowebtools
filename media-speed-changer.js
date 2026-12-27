const mscFile = document.getElementById("mscFile");
const mscDrop = document.getElementById("mscDrop");
const mscSpeed = document.getElementById("mscSpeed");
const mscSpeedSlider = document.getElementById("mscSpeedSlider");
const mscSpeedText = document.getElementById("mscSpeedText");
const mscType = document.getElementById("mscType");
const mscRunBtn = document.getElementById("mscRunBtn");
const mscDownloadBtn = document.getElementById("mscDownloadBtn");
const mscStatus = document.getElementById("mscStatus");

// Audio Preview Player elements
const audioCard = document.getElementById("mscAudioPreviewCard");
const audioEl = document.getElementById("mscAudio");
const audioCloseBtn = document.getElementById("mscAudioCloseBtn");
const vinylWrap = document.getElementById("mscVinylWrap");
const vinylDisc = document.getElementById("mscVinylDisc");
const vinylPoster = document.getElementById("mscVinylPoster");
const vinylFallback = document.getElementById("mscVinylFallback");
const tonearmArm = document.getElementById("mscTonearmArm");
const audioMeta = document.getElementById("mscAudioMeta");
const audioSeek = document.getElementById("mscAudioSeek");
const audioTime = document.getElementById("mscAudioTime");
const audioPlayBtn = document.getElementById("mscAudioPlayBtn");
const audioLoopBtn = document.getElementById("mscAudioLoopBtn");
const audioBypassBtn = document.getElementById("mscAudioBypassBtn");
const audioMuteBtn = document.getElementById("mscAudioMuteBtn");
const audioVolume = document.getElementById("mscAudioVolume");

// Video Preview Player elements
const videoShell = document.getElementById("mscVideoPreviewShell");
const videoEl = document.getElementById("mscVideo");
const videoTitle = document.getElementById("mscVideoTitle");
const videoCloseBtn = document.getElementById("mscVideoCloseBtn");
const videoSeek = document.getElementById("mscVideoSeek");
const videoPlayBtn = document.getElementById("mscVideoPlayBtn");
const videoMuteBtn = document.getElementById("mscVideoMuteBtn");
const videoVolume = document.getElementById("mscVideoVolume");
const videoTime = document.getElementById("mscVideoTime");
const videoLoopBtn = document.getElementById("mscVideoLoopBtn");
const videoAmbientBtn = document.getElementById("mscVideoAmbientBtn");
const videoFsBtn = document.getElementById("mscVideoFsBtn");
const ambientCanvas = document.getElementById("mscAmbientCanvas");
const innerAmbientCanvas = document.getElementById("mscInnerAmbientCanvas");
const ambientCtx = ambientCanvas && ambientCanvas.getContext ? ambientCanvas.getContext("2d", { alpha: false }) : null;
const innerAmbientCtx = innerAmbientCanvas && innerAmbientCanvas.getContext ? innerAmbientCanvas.getContext("2d", { alpha: false }) : null;

const PLAY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
const PAUSE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
const VOL_2_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
const VOL_1_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-1"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
const VOL_X_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-x"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>';
const FS_ENTER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';
const FS_EXIT_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>';

let mscSelectedFile = null;
let mscOutBlob = null;
let mscOutExt = "mp4";
let mscObjectUrl = "";
let mscPosterUrl = "";
let audioBypass = false;
let audioMuted = false;
let audioLastVol = 0.8;
let videoMuted = false;
let videoLastVol = 1;
let videoAmbientOn = true;
let videoAmbientRaf = 0;
let videoAmbientLastDraw = 0;
let videoHideTimer = 0;

const TONEARM_REST_DEG = 26;
const TONEARM_OUTER_DEG = 14.8;
const TONEARM_INNER_DEG = -1.5;

function cleanName(name) {
  if (window.pwtCleanFileName) return window.pwtCleanFileName(name);
  return String(name || "").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_+/g, " ").replace(/\s+/g, " ").trim();
}

function fmtTime(sec) {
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

function volSvg(vol, muted) {
  if (muted || !(vol > 0)) return VOL_X_SVG;
  return vol < 0.5 ? VOL_1_SVG : VOL_2_SVG;
}

let mscCurrentSpeed = 1;

function formatSpeed(val) {
  const n = Math.max(0.25, Math.min(4, Number(val) || 1));
  return Number(n.toFixed(2)).toString();
}

function getSpeed() {
  return Math.max(0.25, Math.min(4, Number(mscCurrentSpeed) || 1));
}

function setSpeed(nextVal, { fromPreset = false } = {}) {
  const speed = Math.max(0.25, Math.min(4, Math.round((Number(nextVal) || 1) * 100) / 100));
  mscCurrentSpeed = speed;
  const label = `${formatSpeed(speed)}x`;
  if (mscSpeedText) mscSpeedText.textContent = label;
  if (mscSpeedSlider) {
    mscSpeedSlider.value = String(speed);
    setRangeProgress(mscSpeedSlider);
  }
  if (!fromPreset && mscSpeed) {
    const match = Array.from(mscSpeed.options).find((o) => Math.abs(Number(o.value) - speed) < 0.001);
    if (match) {
      mscSpeed.value = match.value;
    }
    const trigLabel = mscSpeed.parentElement && mscSpeed.parentElement.querySelector(".pwt-select-label");
    if (trigLabel) trigLabel.textContent = label;
  }
  syncSpeedToPlayers();
}

function applyPlaybackRate(el, rate) {
  if (!el) return;
  el.playbackRate = rate;
  try { el.preservesPitch = true; } catch (_) {}
  try { el.webkitPreservesPitch = true; } catch (_) {}
  try { el.mozPreservesPitch = true; } catch (_) {}
}

function syncSpeedToPlayers() {
  const speed = getSpeed();
  applyPlaybackRate(audioEl, audioBypass ? 1 : speed);
  applyPlaybackRate(videoEl, speed);
  if (audioBypassBtn) {
    audioBypassBtn.textContent = audioBypass ? "Original" : `${speed}x`;
    audioBypassBtn.classList.toggle("is-bypassed", audioBypass);
  }
}

function mscStatusSet(msg, mode = "loading") {
  mscStatus.textContent = msg;
  if (mode === "error") mscStatus.style.color = "#ef4444";
  else if (mode === "success") mscStatus.style.color = "#22c55e";
  else mscStatus.style.color = document.body.classList.contains("dark-mode") ? "#fbfbfb" : "#2A2A2A";
}

function atempoChain(speed) {
  let remaining = Number(speed);
  const parts = [];
  while (remaining > 2) { parts.push("atempo=2.0"); remaining /= 2; }
  while (remaining < 0.5) { parts.push("atempo=0.5"); remaining /= 0.5; }
  parts.push(`atempo=${remaining.toFixed(3)}`);
  return parts.join(",");
}

function updateTonearm() {
  if (!tonearmArm) return;
  if (!audioEl || audioEl.paused || audioEl.ended) {
    tonearmArm.style.transition = "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)";
    tonearmArm.style.transform = `rotate(${TONEARM_REST_DEG}deg)`;
    return;
  }
  const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 0;
  const pct = dur > 0 ? Math.max(0, Math.min(1, audioEl.currentTime / dur)) : 0;
  const deg = TONEARM_OUTER_DEG + (TONEARM_INNER_DEG - TONEARM_OUTER_DEG) * pct;
  tonearmArm.style.transition = "transform 0.25s linear";
  tonearmArm.style.transform = `rotate(${deg.toFixed(2)}deg)`;
}

function clearPoster() {
  if (mscPosterUrl) {
    URL.revokeObjectURL(mscPosterUrl);
    mscPosterUrl = "";
  }
  if (vinylPoster) {
    vinylPoster.removeAttribute("src");
    vinylPoster.classList.add("hidden");
  }
  if (vinylFallback) vinylFallback.classList.remove("hidden");
}

function findBytes(bytes, needle, start = 0, end = bytes.length) {
  const limit = Math.min(end, bytes.length) - needle.length;
  for (let i = start; i <= limit; i++) {
    let ok = true;
    for (let j = 0; j < needle.length; j++) {
      if (bytes[i + j] !== needle[j]) { ok = false; break; }
    }
    if (ok) return i;
  }
  return -1;
}

async function tryExtractAudioCover(file) {
  try {
    const slice = new Uint8Array(await file.slice(0, Math.min(file.size, 4 * 1024 * 1024)).arrayBuffer());
    // ID3v2 APIC frame (MP3)
    if (slice[0] === 0x49 && slice[1] === 0x44 && slice[2] === 0x33) {
      const idx = findBytes(slice, [0x41, 0x50, 0x49, 0x43], 10);
      if (idx > 0 && idx + 10 < slice.length) {
        const size = (slice[idx + 4] << 24) | (slice[idx + 5] << 16) | (slice[idx + 6] << 8) | slice[idx + 7];
        const frameEnd = Math.min(slice.length, idx + 10 + Math.max(0, size));
        let p = idx + 11; // skip encoding
        let mimeEnd = slice.indexOf(0, p);
        if (mimeEnd > p && mimeEnd < frameEnd) {
          const mime = new TextDecoder().decode(slice.subarray(p, mimeEnd)) || "image/jpeg";
          p = mimeEnd + 2; // skip null + pic type
          const descEnd = slice.indexOf(0, p);
          if (descEnd >= p && descEnd + 1 < frameEnd) {
            const imgBytes = slice.subarray(descEnd + 1, frameEnd);
            if (imgBytes.length > 64) {
              return URL.createObjectURL(new Blob([imgBytes], { type: mime }));
            }
          }
        }
      }
    }
    // MP4 / M4A covr atom
    const covr = findBytes(slice, [0x63, 0x6f, 0x76, 0x72], 0);
    if (covr > 0) {
      const dataAtom = findBytes(slice, [0x64, 0x61, 0x74, 0x61], covr, Math.min(slice.length, covr + 128));
      if (dataAtom >= 4 && dataAtom + 12 < slice.length) {
        const atomLen = (slice[dataAtom - 4] << 24) | (slice[dataAtom - 3] << 16) | (slice[dataAtom - 2] << 8) | slice[dataAtom - 1];
        const typeFlag = slice[dataAtom + 7];
        const start = dataAtom + 12;
        const end = Math.min(slice.length, dataAtom - 4 + atomLen);
        if (end - start > 64) {
          const mime = typeFlag === 14 ? "image/png" : "image/jpeg";
          return URL.createObjectURL(new Blob([slice.subarray(start, end)], { type: mime }));
        }
      }
    }
  } catch (_) {}
  return "";
}

function stopVideoAmbient() {
  if (videoAmbientRaf) { cancelAnimationFrame(videoAmbientRaf); videoAmbientRaf = 0; }
}

function drawVideoAmbient(force = false) {
  if (!videoAmbientOn || !ambientCtx || !videoEl || !videoEl.src) return;
  if (videoEl.readyState < 2 || !videoEl.videoWidth || !videoEl.videoHeight) return;
  const now = performance.now();
  if (!force && now - videoAmbientLastDraw < 100) return;
  videoAmbientLastDraw = now;
  try {
    ambientCtx.drawImage(videoEl, 0, 0, ambientCanvas.width, ambientCanvas.height);
    if (innerAmbientCtx && innerAmbientCanvas) {
      innerAmbientCtx.drawImage(ambientCanvas, 0, 0, innerAmbientCanvas.width, innerAmbientCanvas.height);
    }
  } catch (_) {}
}

function startVideoAmbient() {
  stopVideoAmbient();
  if (!videoAmbientOn || !videoEl || videoEl.paused || videoEl.ended || !videoEl.src) return;
  const tick = () => {
    if (!videoAmbientOn || videoEl.paused || videoEl.ended || !videoEl.src) { videoAmbientRaf = 0; return; }
    drawVideoAmbient(false);
    videoAmbientRaf = requestAnimationFrame(tick);
  };
  videoAmbientRaf = requestAnimationFrame(tick);
}

function syncVideoAmbient() {
  const active = Boolean(videoAmbientOn && videoEl && videoEl.src);
  if (videoAmbientBtn) {
    videoAmbientBtn.classList.toggle("is-on", videoAmbientOn);
    videoAmbientBtn.setAttribute("aria-pressed", videoAmbientOn ? "true" : "false");
    videoAmbientBtn.title = videoAmbientOn ? "Ambient Mode On" : "Ambient Mode Off";
  }
  if (ambientCanvas) ambientCanvas.classList.toggle("is-active", active);
  if (innerAmbientCanvas) innerAmbientCanvas.classList.toggle("is-active", active);
  if (videoShell) videoShell.classList.toggle("has-ambient-on", active);
  if (active) { drawVideoAmbient(true); startVideoAmbient(); }
  else stopVideoAmbient();
}

function clearVideoHideTimer() {
  if (videoHideTimer) { clearTimeout(videoHideTimer); videoHideTimer = 0; }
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

function clearPlayers() {
  clearVideoHideTimer();
  stopVideoAmbient();
  if (audioEl) { audioEl.pause(); audioEl.removeAttribute("src"); audioEl.load(); }
  if (videoEl) { videoEl.pause(); videoEl.removeAttribute("src"); videoEl.load(); }
  if (mscObjectUrl) { URL.revokeObjectURL(mscObjectUrl); mscObjectUrl = ""; }
  clearPoster();
  if (audioCard) audioCard.classList.add("hidden");
  if (videoShell) { videoShell.classList.add("hidden"); videoShell.classList.remove("has-ambient-on", "vp-controls-hidden"); }
  if (vinylDisc) vinylDisc.classList.remove("is-spinning");
  if (ambientCanvas) ambientCanvas.classList.remove("is-active");
  if (innerAmbientCanvas) innerAmbientCanvas.classList.remove("is-active");
  updateTonearm();
}

function resetAll() {
  clearPlayers();
  mscSelectedFile = null;
  mscOutBlob = null;
  mscFile.value = "";
  mscDownloadBtn.classList.add("hidden");
  if (mscType) mscType.textContent = "";
  if (mscDrop) mscDrop.classList.remove("hidden");
  mscStatusSet("");
}

function setMscFile(file) {
  if (!file || !(file.type.startsWith("audio/") || file.type.startsWith("video/"))) {
    mscStatusSet("Please select audio/video file.", "error");
    return;
  }
  clearPlayers();
  mscSelectedFile = file;
  mscOutBlob = null;
  mscDownloadBtn.classList.add("hidden");
  const isAudio = file.type.startsWith("audio/");
  const displayName = cleanName(file.name) || (isAudio ? "Audio" : "Video");
  mscObjectUrl = URL.createObjectURL(file);
  audioBypass = false;
  if (mscDrop) mscDrop.classList.add("hidden");

  if (isAudio) {
    if (mscType) mscType.textContent = "Detected audio input (export MP3).";
    if (audioMeta) audioMeta.textContent = displayName;
    if (audioSeek) { audioSeek.value = "0"; setRangeProgress(audioSeek); }
    if (audioTime) audioTime.textContent = "0:00 / 0:00";
    if (audioPlayBtn) audioPlayBtn.innerHTML = PLAY_SVG;
    audioEl.src = mscObjectUrl;
    audioEl.volume = audioMuted ? 0 : audioLastVol;
    if (audioVolume) { audioVolume.value = String(audioEl.volume); setRangeProgress(audioVolume); }
    syncSpeedToPlayers();
    if (audioCard) audioCard.classList.remove("hidden");
    tryExtractAudioCover(file).then((url) => {
      if (!url || mscSelectedFile !== file) { if (url) URL.revokeObjectURL(url); return; }
      mscPosterUrl = url;
      if (vinylPoster) { vinylPoster.src = url; vinylPoster.classList.remove("hidden"); }
      if (vinylFallback) vinylFallback.classList.add("hidden");
    });
  } else {
    if (mscType) mscType.textContent = "Detected video input (export MP4).";
    if (videoTitle) videoTitle.textContent = displayName;
    if (videoSeek) { videoSeek.value = "0"; setRangeProgress(videoSeek); }
    if (videoTime) videoTime.textContent = "0:00 / 0:00";
    if (videoPlayBtn) videoPlayBtn.innerHTML = PLAY_SVG;
    videoEl.src = mscObjectUrl;
    videoEl.volume = videoMuted ? 0 : videoLastVol;
    if (videoVolume) { videoVolume.value = String(videoEl.volume); setRangeProgress(videoVolume); }
    syncSpeedToPlayers();
    if (videoShell) videoShell.classList.remove("hidden");
    syncVideoAmbient();
    showVideoControls();
  }
  mscStatusSet(`Loaded: ${displayName}`);
}

// --- Speed change live sync ---
if (mscSpeedSlider) {
  mscSpeedSlider.addEventListener("input", () => setSpeed(mscSpeedSlider.value));
  setRangeProgress(mscSpeedSlider);
}
mscSpeed.addEventListener("change", () => setSpeed(mscSpeed.value, { fromPreset: true }));
mscSpeed.addEventListener("input", () => setSpeed(mscSpeed.value, { fromPreset: true }));

// --- Audio Player events ---
function toggleAudioPlay() {
  if (!audioEl || !audioEl.src) return;
  if (audioEl.paused || audioEl.ended) audioEl.play().catch(() => {});
  else audioEl.pause();
}
if (audioPlayBtn) audioPlayBtn.addEventListener("click", toggleAudioPlay);
if (vinylWrap) {
  vinylWrap.addEventListener("click", toggleAudioPlay);
  vinylWrap.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleAudioPlay(); } });
}
if (audioCloseBtn) audioCloseBtn.addEventListener("click", resetAll);
if (audioLoopBtn) audioLoopBtn.addEventListener("click", () => {
  audioEl.loop = !audioEl.loop;
  audioLoopBtn.classList.toggle("is-on", audioEl.loop);
  audioLoopBtn.setAttribute("aria-pressed", audioEl.loop ? "true" : "false");
  audioLoopBtn.title = audioEl.loop ? "Repeat On" : "Repeat Off";
});
if (audioBypassBtn) audioBypassBtn.addEventListener("click", () => {
  audioBypass = !audioBypass;
  syncSpeedToPlayers();
});
if (audioMuteBtn) audioMuteBtn.addEventListener("click", () => {
  audioMuted = !audioMuted;
  if (!audioMuted && audioLastVol <= 0) audioLastVol = 0.8;
  audioEl.volume = audioMuted ? 0 : audioLastVol;
  audioMuteBtn.innerHTML = volSvg(audioEl.volume, audioMuted);
  if (audioVolume) { audioVolume.value = String(audioEl.volume); setRangeProgress(audioVolume); }
});
if (audioVolume) audioVolume.addEventListener("input", () => {
  const v = Math.max(0, Math.min(1, Number(audioVolume.value) || 0));
  audioMuted = v <= 0;
  if (v > 0) audioLastVol = v;
  audioEl.volume = v;
  if (audioMuteBtn) audioMuteBtn.innerHTML = volSvg(v, audioMuted);
  setRangeProgress(audioVolume);
});
if (audioSeek) audioSeek.addEventListener("input", () => {
  if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
    audioEl.currentTime = (Number(audioSeek.value) / 100) * audioEl.duration;
  }
  setRangeProgress(audioSeek);
  updateTonearm();
});
audioEl.addEventListener("play", () => {
  if (audioPlayBtn) audioPlayBtn.innerHTML = PAUSE_SVG;
  if (vinylDisc) vinylDisc.classList.add("is-spinning");
  updateTonearm();
});
audioEl.addEventListener("pause", () => {
  if (audioPlayBtn) audioPlayBtn.innerHTML = PLAY_SVG;
  if (vinylDisc) vinylDisc.classList.remove("is-spinning");
  updateTonearm();
});
audioEl.addEventListener("ended", () => {
  if (audioPlayBtn) audioPlayBtn.innerHTML = PLAY_SVG;
  if (vinylDisc) vinylDisc.classList.remove("is-spinning");
  updateTonearm();
});
audioEl.addEventListener("loadedmetadata", () => {
  if (audioTime) audioTime.textContent = `0:00 / ${fmtTime(audioEl.duration)}`;
  syncSpeedToPlayers();
});
audioEl.addEventListener("timeupdate", () => {
  const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 0;
  if (audioSeek && !audioSeek.matches(":active") && dur > 0) {
    audioSeek.value = String((audioEl.currentTime / dur) * 100);
    setRangeProgress(audioSeek);
  }
  if (audioTime) audioTime.textContent = `${fmtTime(audioEl.currentTime)} / ${fmtTime(dur)}`;
  updateTonearm();
});

// --- Video Player events ---
function toggleVideoPlay() {
  if (!videoEl || !videoEl.src) return;
  if (videoEl.paused || videoEl.ended) videoEl.play().catch(() => {});
  else videoEl.pause();
}
if (videoPlayBtn) videoPlayBtn.addEventListener("click", toggleVideoPlay);
if (videoEl) videoEl.addEventListener("click", toggleVideoPlay);
if (videoCloseBtn) videoCloseBtn.addEventListener("click", resetAll);
if (videoLoopBtn) videoLoopBtn.addEventListener("click", () => {
  videoEl.loop = !videoEl.loop;
  videoLoopBtn.classList.toggle("is-on", videoEl.loop);
  videoLoopBtn.setAttribute("aria-pressed", videoEl.loop ? "true" : "false");
  videoLoopBtn.title = videoEl.loop ? "Loop On" : "Loop Off";
});
if (videoAmbientBtn) videoAmbientBtn.addEventListener("click", () => {
  videoAmbientOn = !videoAmbientOn;
  syncVideoAmbient();
});
if (videoMuteBtn) videoMuteBtn.addEventListener("click", () => {
  videoMuted = !videoMuted;
  if (!videoMuted && videoLastVol <= 0) videoLastVol = 1;
  videoEl.volume = videoMuted ? 0 : videoLastVol;
  videoMuteBtn.innerHTML = volSvg(videoEl.volume, videoMuted);
  if (videoVolume) { videoVolume.value = String(videoEl.volume); setRangeProgress(videoVolume); }
});
if (videoVolume) videoVolume.addEventListener("input", () => {
  const v = Math.max(0, Math.min(1, Number(videoVolume.value) || 0));
  videoMuted = v <= 0;
  if (v > 0) videoLastVol = v;
  videoEl.volume = v;
  if (videoMuteBtn) videoMuteBtn.innerHTML = volSvg(v, videoMuted);
  setRangeProgress(videoVolume);
});
if (videoSeek) videoSeek.addEventListener("input", () => {
  if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
    videoEl.currentTime = (Number(videoSeek.value) / 100) * videoEl.duration;
  }
  setRangeProgress(videoSeek);
  showVideoControls();
});
if (videoFsBtn) videoFsBtn.addEventListener("click", () => {
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
  if (fsEl) {
    (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
  } else {
    (videoShell.requestFullscreen || videoShell.webkitRequestFullscreen)?.call(videoShell);
  }
});
document.addEventListener("fullscreenchange", () => {
  const inFs = Boolean((document.fullscreenElement || document.webkitFullscreenElement) === videoShell);
  if (videoFsBtn) videoFsBtn.innerHTML = inFs ? FS_EXIT_SVG : FS_ENTER_SVG;
});
if (videoShell) {
  ["mousemove", "pointerdown", "touchstart"].forEach((ev) => videoShell.addEventListener(ev, showVideoControls, { passive: true }));
  videoShell.addEventListener("mouseleave", () => {
    if (videoEl && !videoEl.paused && !videoEl.ended) videoShell.classList.add("vp-controls-hidden");
  });
}
videoEl.addEventListener("play", () => {
  if (videoPlayBtn) videoPlayBtn.innerHTML = PAUSE_SVG;
  startVideoAmbient();
  showVideoControls();
});
videoEl.addEventListener("pause", () => {
  if (videoPlayBtn) videoPlayBtn.innerHTML = PLAY_SVG;
  stopVideoAmbient();
  showVideoControls();
});
videoEl.addEventListener("ended", () => {
  if (videoPlayBtn) videoPlayBtn.innerHTML = PLAY_SVG;
  stopVideoAmbient();
  showVideoControls();
});
videoEl.addEventListener("loadedmetadata", () => {
  if (videoEl.videoWidth && videoEl.videoHeight) {
    videoEl.style.setProperty("--msc-video-aspect", `${videoEl.videoWidth} / ${videoEl.videoHeight}`);
  }
  if (videoTime) videoTime.textContent = `0:00 / ${fmtTime(videoEl.duration)}`;
  syncSpeedToPlayers();
  drawVideoAmbient(true);
});
videoEl.addEventListener("seeked", () => drawVideoAmbient(true));
videoEl.addEventListener("timeupdate", () => {
  const dur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
  if (videoSeek && !videoSeek.matches(":active") && dur > 0) {
    videoSeek.value = String((videoEl.currentTime / dur) * 100);
    setRangeProgress(videoSeek);
  }
  if (videoTime) videoTime.textContent = `${fmtTime(videoEl.currentTime)} / ${fmtTime(dur)}`;
  drawVideoAmbient(false);
});

// --- Dropzone & export ---
mscDrop.addEventListener("click", () => mscFile.click());
mscDrop.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); mscFile.click(); } });
["dragenter", "dragover"].forEach((n) => mscDrop.addEventListener(n, (e) => { e.preventDefault(); mscDrop.classList.add("is-dragover"); }));
["dragleave", "dragend", "drop"].forEach((n) => mscDrop.addEventListener(n, (e) => { e.preventDefault(); mscDrop.classList.remove("is-dragover"); }));
mscDrop.addEventListener("drop", (e) => setMscFile(e.dataTransfer?.files?.[0] || null));
mscFile.addEventListener("change", () => setMscFile(mscFile.files?.[0] || null));

mscRunBtn.addEventListener("click", async () => {
  if (!mscSelectedFile) { mscStatusSet("Load media first.", "error"); return; }
  mscRunBtn.disabled = true; mscDownloadBtn.classList.add("hidden");
  try {
    const speed = getSpeed();
    const ffmpeg = await window.MediaFfmpeg.ensureLoaded((p) => mscStatusSet(`Processing... ${p}%`));
    const ext = window.MediaFfmpeg.extFromName(mscSelectedFile.name, "dat");
    const inName = `in_${Date.now()}.${ext}`;
    const isAudio = mscSelectedFile.type.startsWith("audio/");
    mscOutExt = isAudio ? "mp3" : "mp4";
    const outName = `speed_${Date.now()}.${mscOutExt}`;

    await window.MediaFfmpeg.writeFile(ffmpeg, inName, mscSelectedFile);

    if (isAudio) {
      await ffmpeg.exec(["-y", "-i", inName, "-filter:a", atempoChain(speed), "-vn", "-c:a", "libmp3lame", "-q:a", "2", outName]);
    } else {
      const vFilter = `setpts=${(1 / speed).toFixed(6)}*PTS`;
      await ffmpeg.exec([
        "-y", "-i", inName,
        "-filter:v", vFilter,
        "-filter:a", atempoChain(speed),
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
        "-c:a", "aac", "-movflags", "+faststart",
        outName,
      ]);
    }

    const bytes = await window.MediaFfmpeg.readFile(ffmpeg, outName);
    mscOutBlob = new Blob([bytes.buffer], { type: isAudio ? "audio/mpeg" : "video/mp4" });
    mscDownloadBtn.classList.remove("hidden");
    mscStatusSet("Speed change complete.", "success");
  } catch (err) {
    mscStatusSet(`Failed: ${err.message || "Unknown error"}`, "error");
  } finally { mscRunBtn.disabled = false; }
});

mscDownloadBtn.addEventListener("click", () => {
  if (!mscOutBlob || !mscSelectedFile) return;
  const base = window.MediaFfmpeg.baseFromName(mscSelectedFile.name, "media");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(mscOutBlob); a.download = `${base}_${formatSpeed(getSpeed())}x.${mscOutExt}`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});
