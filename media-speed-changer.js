const mscFile = document.getElementById("mscFile");
const mscDrop = document.getElementById("mscDrop");
const mscSpeedPresets = document.getElementById("mscSpeedPresets");
const mscPresetBtns = mscSpeedPresets ? Array.from(mscSpeedPresets.querySelectorAll(".msc-preset-btn")) : [];
const mscSpeedSlider = document.getElementById("mscSpeedSlider");
const mscSpeedInput = document.getElementById("mscSpeedInput");
const mscSpeedText = document.getElementById("mscSpeedText");
const mscSpeedHoverTip = document.getElementById("mscSpeedHoverTip");
const mscType = document.getElementById("mscType");
const mscRunBtn = document.getElementById("mscRunBtn");
const mscDownloadBtn = document.getElementById("mscDownloadBtn");
const mscCancelBtn = document.getElementById("mscCancelBtn");
const mscMetaRow = document.querySelector(".msc-meta-row");
const mscStatus = document.getElementById("mscStatus");
let mscActiveFfmpeg = null;
let mscCancelRequested = false;
let mscActiveAbort = null;
let mscIsProcessing = false;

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
let mscLastExportKey = "";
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
const MSC_SETTINGS_KEY = "pwt_msc_settings";
const MSC_DB_NAME = "pwt_msc_db";
const MSC_DB_STORE = "media";
const MSC_MEDIA_KEY = "current";
let mscPendingAudioTime = 0;
let mscPendingVideoTime = 0;
let mscLastTimeSave = 0;
let mscIsRestoring = false;

function readMscSettings() {
  try {
    const raw = localStorage.getItem(MSC_SETTINGS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (_) {
    return {};
  }
}

function writeMscSettings(patch) {
  try {
    const next = { ...readMscSettings(), ...patch };
    localStorage.setItem(MSC_SETTINGS_KEY, JSON.stringify(next));
  } catch (_) {}
}

function openMscDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) { reject(new Error("no-idb")); return; }
    const req = indexedDB.open(MSC_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MSC_DB_STORE)) {
        db.createObjectStore(MSC_DB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("idb-open-failed"));
  });
}

async function saveMscMedia(file) {
  if (!file) return;
  try {
    const db = await openMscDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(MSC_DB_STORE, "readwrite");
      tx.objectStore(MSC_DB_STORE).put({
        blob: file,
        name: file.name || "media",
        type: file.type || "",
        lastModified: file.lastModified || Date.now(),
        savedAt: Date.now(),
      }, MSC_MEDIA_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (_) {}
}

async function loadMscMedia() {
  try {
    const db = await openMscDb();
    const rec = await new Promise((resolve, reject) => {
      const tx = db.transaction(MSC_DB_STORE, "readonly");
      const req = tx.objectStore(MSC_DB_STORE).get(MSC_MEDIA_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (!rec || !rec.blob) return null;
    try {
      return new File([rec.blob], rec.name || "media", {
        type: rec.type || rec.blob.type || "",
        lastModified: rec.lastModified || Date.now(),
      });
    } catch (_) {
      rec.blob.name = rec.name || "media";
      return rec.blob;
    }
  } catch (_) {
    return null;
  }
}

async function deleteMscMedia() {
  try {
    const db = await openMscDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(MSC_DB_STORE, "readwrite");
      tx.objectStore(MSC_DB_STORE).delete(MSC_MEDIA_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (_) {}
}

function saveActivePlaybackTime(force = false, { allowZero = false } = {}) {
  if (mscIsRestoring || !mscSelectedFile) return;
  const now = performance.now();
  if (!force && now - mscLastTimeSave < 1000) return;
  mscLastTimeSave = now;
  const isAudio = mscSelectedFile.type.startsWith("audio/");
  if (isAudio && audioEl && audioEl.src && Number.isFinite(audioEl.currentTime)) {
    if (mscPendingAudioTime > 0 && audioEl.currentTime <= 0) return;
    if (!allowZero && audioEl.currentTime <= 0 && (Number(readMscSettings().audioTime) || 0) > 0) return;
    writeMscSettings({ audioTime: Math.max(0, audioEl.currentTime) });
  } else if (!isAudio && videoEl && videoEl.src && Number.isFinite(videoEl.currentTime)) {
    if (mscPendingVideoTime > 0 && videoEl.currentTime <= 0) return;
    if (!allowZero && videoEl.currentTime <= 0 && (Number(readMscSettings().videoTime) || 0) > 0) return;
    writeMscSettings({ videoTime: Math.max(0, videoEl.currentTime) });
  }
}

function formatSpeed(val) {
  const n = Math.max(0.1, Math.min(16, Number(val) || 1));
  return Number(n.toFixed(2)).toString();
}

function getSpeed() {
  return Math.max(0.1, Math.min(16, Number(mscCurrentSpeed) || 1));
}

function syncPresetButtons(speed) {
  if (!mscPresetBtns.length) return;
  mscPresetBtns.forEach((btn) => {
    const btnSpeed = Number(btn.dataset.speed);
    const active = Math.abs(btnSpeed - speed) < 0.001;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function setSpeed(nextVal, { fromInput = false } = {}) {
  const speed = Math.max(0.1, Math.min(16, Math.round((Number(nextVal) || 1) * 100) / 100));
  mscCurrentSpeed = speed;
  const label = `${formatSpeed(speed)}x`;
  if (mscSpeedText) mscSpeedText.textContent = label;
  if (mscSpeedSlider) {
    mscSpeedSlider.value = String(speed);
    setRangeProgress(mscSpeedSlider);
  }
  if (!fromInput && mscSpeedInput) {
    mscSpeedInput.value = formatSpeed(speed);
  }
  syncPresetButtons(speed);
  syncSpeedToPlayers();
  if (!mscIsRestoring) writeMscSettings({ speed });
}

function applyPlaybackRate(el, rate) {
  if (!el) return;
  try { el.playbackRate = Math.max(0.0625, Math.min(16, rate)); } catch (_) {}
  try { el.preservesPitch = true; } catch (_) {}
  try { el.webkitPreservesPitch = true; } catch (_) {}
  try { el.mozPreservesPitch = true; } catch (_) {}
}

function syncSpeedToPlayers() {
  const speed = getSpeed();
  applyPlaybackRate(audioEl, audioBypass ? 1 : speed);
  applyPlaybackRate(videoEl, speed);
  if (audioBypassBtn) {
    audioBypassBtn.textContent = audioBypass ? "Original" : `${formatSpeed(speed)}x`;
    audioBypassBtn.classList.toggle("is-bypassed", audioBypass);
  }
}

function mscStatusSet(msg, mode = "loading") {
  mscStatus.textContent = msg;
  if (mode === "error") mscStatus.style.color = "#ef4444";
  else if (mode === "success") mscStatus.style.color = "#22c55e";
  else mscStatus.style.color = "";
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

function setProcessingUi(active) {
  mscIsProcessing = Boolean(active);
  if (mscMetaRow) mscMetaRow.classList.toggle("is-processing", mscIsProcessing);
  if (mscCancelBtn) mscCancelBtn.classList.toggle("hidden", !mscIsProcessing);
  if (mscRunBtn) mscRunBtn.disabled = mscIsProcessing;
}

function cancelProcessing({ clearStatus = false } = {}) {
  if (!mscIsProcessing && !mscActiveFfmpeg && !mscActiveAbort) return;
  mscCancelRequested = true;
  if (mscActiveAbort) {
    try { mscActiveAbort.abort(); } catch (_) {}
    mscActiveAbort = null;
  }
  const inst = mscActiveFfmpeg || window.__mediaFfmpegInstance;
  mscActiveFfmpeg = null;
  if (inst && typeof inst.terminate === "function") {
    try { inst.terminate(); } catch (_) {}
  }
  window.__mediaFfmpegLoaded = false;
  window.__mediaFfmpegInstance = null;
  window.__mediaFfmpegProgressHandler = null;
  setProcessingUi(false);
  mscStatusSet(clearStatus ? "" : "Processing cancelled.");
}

if (mscCancelBtn) {
  mscCancelBtn.addEventListener("click", () => cancelProcessing({ clearStatus: false }));
}

function resetAll() {
  if (mscIsProcessing || mscActiveFfmpeg) cancelProcessing({ clearStatus: true });
  clearPlayers();
  mscSelectedFile = null;
  mscOutBlob = null;
  mscLastExportKey = "";
  mscPendingAudioTime = 0;
  mscPendingVideoTime = 0;
  mscFile.value = "";
  mscDownloadBtn.classList.add("hidden");
  if (mscType) mscType.textContent = "";
  if (mscDrop) mscDrop.classList.remove("hidden");
  mscStatusSet("");
  writeMscSettings({ audioTime: 0, videoTime: 0 });
  void deleteMscMedia();
}

function setMscFile(file, { isRestore = false } = {}) {
  if (!file || !(file.type.startsWith("audio/") || file.type.startsWith("video/"))) {
    mscStatusSet("Please select audio/video file.", "error");
    return;
  }
  clearPlayers();
  mscSelectedFile = file;
  mscOutBlob = null;
  mscLastExportKey = "";
  mscDownloadBtn.classList.add("hidden");
  const isAudio = file.type.startsWith("audio/");
  const displayName = cleanName(file.name) || (isAudio ? "Audio" : "Video");
  mscObjectUrl = URL.createObjectURL(file);
  if (!isRestore) {
    audioBypass = false;
    mscPendingAudioTime = 0;
    mscPendingVideoTime = 0;
    writeMscSettings({ audioBypass: false, audioTime: 0, videoTime: 0 });
    void saveMscMedia(file);
  }
  if (mscDrop) mscDrop.classList.add("hidden");

  if (isAudio) {
    if (mscType) mscType.textContent = "";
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
    if (mscType) mscType.textContent = "";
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
  mscStatusSet("");
}

// --- Speed change live sync ---
if (mscSpeedSlider) {
  mscSpeedSlider.addEventListener("input", () => setSpeed(mscSpeedSlider.value));
  setRangeProgress(mscSpeedSlider);

  // Web-only hover tooltip showing speed at cursor without clicking
  if (mscSpeedHoverTip) {
    const canHover = () => {
      try {
        return Boolean(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
      } catch (_) {
        return false;
      }
    };
    const hideSpeedHoverTip = () => {
      mscSpeedHoverTip.classList.remove("is-visible");
    };
    const updateSpeedHoverTip = (e) => {
      if (!canHover() || (e && e.pointerType && e.pointerType !== "mouse")) {
        hideSpeedHoverTip();
        return;
      }
      const rect = mscSpeedSlider.getBoundingClientRect();
      if (!rect.width) return;
      const min = Number(mscSpeedSlider.min) || 0.1;
      const max = Number(mscSpeedSlider.max) || 16;
      const step = Number(mscSpeedSlider.step) || 0.05;
      const thumbHalf = 9.5;
      const usable = Math.max(1, rect.width - thumbHalf * 2);
      const rawX = e.clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, (rawX - thumbHalf) / usable));
      const rawVal = min + ratio * (max - min);
      const precise = Math.max(min, Math.min(max, Math.round((min + Math.round((rawVal - min) / step) * step) * 100) / 100));
      mscSpeedHoverTip.textContent = `${formatSpeed(precise)}x`;
      const tipHalf = (mscSpeedHoverTip.offsetWidth || 40) / 2;
      const clampedX = Math.max(tipHalf, Math.min(rect.width - tipHalf, rawX));
      mscSpeedHoverTip.style.left = `${clampedX.toFixed(1)}px`;
      mscSpeedHoverTip.classList.add("is-visible");
    };
    mscSpeedSlider.addEventListener("pointerenter", updateSpeedHoverTip);
    mscSpeedSlider.addEventListener("pointermove", updateSpeedHoverTip);
    mscSpeedSlider.addEventListener("pointerleave", hideSpeedHoverTip);
    mscSpeedSlider.addEventListener("pointercancel", hideSpeedHoverTip);
    mscSpeedSlider.addEventListener("blur", hideSpeedHoverTip);
  }
}
mscPresetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    setSpeed(btn.dataset.speed);
  });
});

if (mscSpeedInput) {
  const commitCustomSpeed = () => {
    const raw = String(mscSpeedInput.value || "").trim();
    const parsed = parseFloat(raw);
    if (!Number.isFinite(parsed)) {
      mscSpeedInput.value = formatSpeed(getSpeed());
      return;
    }
    const clamped = Math.max(0.1, Math.min(16, Math.round(parsed * 100) / 100));
    setSpeed(clamped);
    mscSpeedInput.value = formatSpeed(clamped);
  };
  mscSpeedInput.addEventListener("input", () => {
    const parsed = parseFloat(mscSpeedInput.value);
    if (Number.isFinite(parsed) && parsed >= 0.1 && parsed <= 16) {
      setSpeed(parsed, { fromInput: true });
    }
  });
  mscSpeedInput.addEventListener("change", commitCustomSpeed);
  mscSpeedInput.addEventListener("blur", commitCustomSpeed);
  mscSpeedInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitCustomSpeed();
      mscSpeedInput.blur();
    }
  });
}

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
  writeMscSettings({ audioLoop: audioEl.loop });
});
if (audioBypassBtn) audioBypassBtn.addEventListener("click", () => {
  audioBypass = !audioBypass;
  syncSpeedToPlayers();
  writeMscSettings({ audioBypass });
});
if (audioMuteBtn) audioMuteBtn.addEventListener("click", () => {
  audioMuted = !audioMuted;
  if (!audioMuted && audioLastVol <= 0) audioLastVol = 0.8;
  audioEl.volume = audioMuted ? 0 : audioLastVol;
  audioMuteBtn.innerHTML = volSvg(audioEl.volume, audioMuted);
  if (audioVolume) { audioVolume.value = String(audioEl.volume); setRangeProgress(audioVolume); }
  writeMscSettings({ audioMuted, audioVolume: audioLastVol });
});
if (audioVolume) audioVolume.addEventListener("input", () => {
  const v = Math.max(0, Math.min(1, Number(audioVolume.value) || 0));
  audioMuted = v <= 0;
  if (v > 0) audioLastVol = v;
  audioEl.volume = v;
  if (audioMuteBtn) audioMuteBtn.innerHTML = volSvg(v, audioMuted);
  setRangeProgress(audioVolume);
  writeMscSettings({ audioMuted, audioVolume: audioLastVol });
});
if (audioSeek) audioSeek.addEventListener("input", () => {
  if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
    audioEl.currentTime = (Number(audioSeek.value) / 100) * audioEl.duration;
  }
  setRangeProgress(audioSeek);
  updateTonearm();
  saveActivePlaybackTime(true, { allowZero: true });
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
  saveActivePlaybackTime(true, { allowZero: true });
});
audioEl.addEventListener("ended", () => {
  if (audioPlayBtn) audioPlayBtn.innerHTML = PLAY_SVG;
  if (vinylDisc) vinylDisc.classList.remove("is-spinning");
  updateTonearm();
  writeMscSettings({ audioTime: 0 });
});
audioEl.addEventListener("loadedmetadata", () => {
  const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 0;
  if (mscPendingAudioTime > 0 && dur > 0) {
    audioEl.currentTime = Math.min(mscPendingAudioTime, Math.max(0, dur - 0.1));
    mscPendingAudioTime = 0;
  }
  if (audioSeek && dur > 0) {
    audioSeek.value = String((audioEl.currentTime / dur) * 100);
    setRangeProgress(audioSeek);
  }
  if (audioTime) audioTime.textContent = `${fmtTime(audioEl.currentTime)} / ${fmtTime(dur)}`;
  syncSpeedToPlayers();
  updateTonearm();
});
audioEl.addEventListener("seeked", () => saveActivePlaybackTime(true, { allowZero: true }));
audioEl.addEventListener("timeupdate", () => {
  const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 0;
  if (audioSeek && !audioSeek.matches(":active") && dur > 0) {
    audioSeek.value = String((audioEl.currentTime / dur) * 100);
    setRangeProgress(audioSeek);
  }
  if (audioTime) audioTime.textContent = `${fmtTime(audioEl.currentTime)} / ${fmtTime(dur)}`;
  updateTonearm();
  saveActivePlaybackTime(false);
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
  writeMscSettings({ videoLoop: videoEl.loop });
});
if (videoAmbientBtn) videoAmbientBtn.addEventListener("click", () => {
  videoAmbientOn = !videoAmbientOn;
  syncVideoAmbient();
  writeMscSettings({ videoAmbient: videoAmbientOn });
});
if (videoMuteBtn) videoMuteBtn.addEventListener("click", () => {
  videoMuted = !videoMuted;
  if (!videoMuted && videoLastVol <= 0) videoLastVol = 1;
  videoEl.volume = videoMuted ? 0 : videoLastVol;
  videoMuteBtn.innerHTML = volSvg(videoEl.volume, videoMuted);
  if (videoVolume) { videoVolume.value = String(videoEl.volume); setRangeProgress(videoVolume); }
  writeMscSettings({ videoMuted, videoVolume: videoLastVol });
});
if (videoVolume) videoVolume.addEventListener("input", () => {
  const v = Math.max(0, Math.min(1, Number(videoVolume.value) || 0));
  videoMuted = v <= 0;
  if (v > 0) videoLastVol = v;
  videoEl.volume = v;
  if (videoMuteBtn) videoMuteBtn.innerHTML = volSvg(v, videoMuted);
  setRangeProgress(videoVolume);
  writeMscSettings({ videoMuted, videoVolume: videoLastVol });
});
if (videoSeek) videoSeek.addEventListener("input", () => {
  if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
    videoEl.currentTime = (Number(videoSeek.value) / 100) * videoEl.duration;
  }
  setRangeProgress(videoSeek);
  showVideoControls();
  saveActivePlaybackTime(true, { allowZero: true });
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
  saveActivePlaybackTime(true, { allowZero: true });
});
videoEl.addEventListener("ended", () => {
  if (videoPlayBtn) videoPlayBtn.innerHTML = PLAY_SVG;
  stopVideoAmbient();
  showVideoControls();
  writeMscSettings({ videoTime: 0 });
});
videoEl.addEventListener("loadedmetadata", () => {
  if (videoEl.videoWidth && videoEl.videoHeight) {
    videoEl.style.setProperty("--msc-video-aspect", `${videoEl.videoWidth} / ${videoEl.videoHeight}`);
  }
  const dur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
  if (mscPendingVideoTime > 0 && dur > 0) {
    videoEl.currentTime = Math.min(mscPendingVideoTime, Math.max(0, dur - 0.1));
    mscPendingVideoTime = 0;
  }
  if (videoSeek && dur > 0) {
    videoSeek.value = String((videoEl.currentTime / dur) * 100);
    setRangeProgress(videoSeek);
  }
  if (videoTime) videoTime.textContent = `${fmtTime(videoEl.currentTime)} / ${fmtTime(dur)}`;
  syncSpeedToPlayers();
  drawVideoAmbient(true);
});
videoEl.addEventListener("seeked", () => {
  drawVideoAmbient(true);
  saveActivePlaybackTime(true, { allowZero: true });
});
videoEl.addEventListener("timeupdate", () => {
  const dur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
  if (videoSeek && !videoSeek.matches(":active") && dur > 0) {
    videoSeek.value = String((videoEl.currentTime / dur) * 100);
    setRangeProgress(videoSeek);
  }
  if (videoTime) videoTime.textContent = `${fmtTime(videoEl.currentTime)} / ${fmtTime(dur)}`;
  drawVideoAmbient(false);
  saveActivePlaybackTime(false);
});

// --- Dropzone & export ---
mscDrop.addEventListener("click", () => mscFile.click());
mscDrop.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); mscFile.click(); } });
["dragenter", "dragover"].forEach((n) => mscDrop.addEventListener(n, (e) => { e.preventDefault(); mscDrop.classList.add("is-dragover"); }));
["dragleave", "dragend", "drop"].forEach((n) => mscDrop.addEventListener(n, (e) => { e.preventDefault(); mscDrop.classList.remove("is-dragover"); }));
mscDrop.addEventListener("drop", (e) => setMscFile(e.dataTransfer?.files?.[0] || null));
mscFile.addEventListener("change", () => setMscFile(mscFile.files?.[0] || null));

function parseFfmpegTimeSec(line) {
  const m = /time=(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)/.exec(String(line || ""));
  if (!m) return -1;
  return (Number(m[1]) * 3600) + (Number(m[2]) * 60) + Number(m[3]);
}

function getMscExportKey() {
  if (!mscSelectedFile) return "";
  const f = mscSelectedFile;
  return `${f.name}|${f.size}|${f.lastModified}|${formatSpeed(getSpeed())}`;
}

function triggerMscDownload() {
  if (!mscOutBlob || !mscSelectedFile) return;
  const base = window.MediaFfmpeg.baseFromName(mscSelectedFile.name, "media");
  const url = URL.createObjectURL(mscOutBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${base}_${formatSpeed(getSpeed())}x.${mscOutExt}`;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

mscRunBtn.addEventListener("click", async () => {
  if (!mscSelectedFile) { mscStatusSet("Load media first.", "error"); return; }
  const exportKey = getMscExportKey();
  if (mscOutBlob && mscLastExportKey === exportKey) {
    triggerMscDownload();
    mscStatusSet(`Downloaded (${formatSpeed(getSpeed())}x).`, "success");
    return;
  }
  mscCancelRequested = false;
  mscDownloadBtn.classList.add("hidden");
  setProcessingUi(true);
  let ffmpeg = null;
  let logHandler = null;
  const ts = Date.now();
  const ext = window.MediaFfmpeg.extFromName(mscSelectedFile.name, "dat");
  const isAudio = mscSelectedFile.type.startsWith("audio/");
  const inName = `in_${ts}.${ext}`;
  const gpuVidName = `gpuv_${ts}.mp4`;
  const audioOnlyName = `spda_${ts}.m4a`;
  mscOutExt = isAudio ? "mp3" : "mp4";
  const outName = `speed_${ts}.${mscOutExt}`;
  mscActiveAbort = new AbortController();

  try {
    const speed = getSpeed();
    const mediaEl = isAudio ? audioEl : videoEl;
    const srcDur = mediaEl && Number.isFinite(mediaEl.duration) && mediaEl.duration > 0 ? mediaEl.duration : 0;
    const expectedDur = srcDur > 0 ? srcDur / speed : 0;
    let lastPct = -1;
    let lastUiTs = 0;

    const reportProgress = (pct, currentSec = -1) => {
      if (mscCancelRequested) return;
      const clamped = Math.max(0, Math.min(99, Math.round(pct)));
      const now = performance.now();
      if (clamped === lastPct && now - lastUiTs < 500) return;
      lastPct = clamped;
      lastUiTs = now;
      if (currentSec >= 0 && expectedDur > 0) {
        mscStatusSet(`Processing... ${clamped}% (${fmtTime(Math.min(currentSec, expectedDur))} / ${fmtTime(expectedDur)})`);
      } else {
        mscStatusSet(`Processing... ${clamped}%`);
      }
    };

    // 1. For videos, prefer WebCodecs GPU hardware video scaling + fast FFmpeg audio-only atempo
    let gpuVideoOk = false;
    if (!isAudio && window.MediaGpuEngine && window.MediaGpuEngine.isSupported()) {
      try {
        mscStatusSet("Processing (GPU)... 0%");
        const gpuRes = await window.MediaGpuEngine.changeVideoSpeedOnly(mscSelectedFile, speed, {
          signal: mscActiveAbort.signal,
          onProgress: (p) => {
            if (!mscCancelRequested) {
              const pct = Math.min(99, Math.round(p * 100));
              mscStatusSet(`Processing (GPU)... ${pct}%`);
            }
          }
        });
        if (mscCancelRequested) return;

        mscStatusSet("Adjusting audio...");
        ffmpeg = await window.MediaFfmpeg.ensureLoaded(() => {});
        if (mscCancelRequested) return;
        mscActiveFfmpeg = ffmpeg;
        await ffmpeg.writeFile(gpuVidName, new Uint8Array(gpuRes.buffer));
        await window.MediaFfmpeg.writeFile(ffmpeg, inName, mscSelectedFile);
        if (mscCancelRequested) return;

        let rcAudio = 1;
        try {
          rcAudio = await ffmpeg.exec(["-y", "-i", inName, "-filter:a", atempoChain(speed), "-vn", "-c:a", "aac", "-b:a", "128k", audioOnlyName]);
        } catch (ae) {
          if (mscCancelRequested) return;
          rcAudio = 1;
        }
        mscStatusSet("Finalizing output...");
        if (rcAudio === 0) {
          const rcMux = await ffmpeg.exec(["-y", "-i", gpuVidName, "-i", audioOnlyName, "-c:v", "copy", "-c:a", "copy", "-shortest", "-movflags", "+faststart", outName]);
          if (rcMux === 0) {
            const bytes = await window.MediaFfmpeg.readFile(ffmpeg, outName);
            if (bytes && bytes.byteLength > 1024) {
              mscOutBlob = new Blob([bytes.buffer], { type: "video/mp4" });
              gpuVideoOk = true;
            }
          }
        }
        if (!gpuVideoOk) {
          // Silent video without audio track: return GPU video directly
          mscOutBlob = gpuRes.blob;
          gpuVideoOk = true;
        }
      } catch (gpuErr) {
        if (mscCancelRequested || gpuErr?.name === "AbortError") return;
        console.warn("GPU speed change fallback to FFmpeg CPU:", gpuErr);
      }
    }

    if (gpuVideoOk) {
      if (mscCancelRequested) return;
      mscLastExportKey = exportKey;
      triggerMscDownload();
      mscStatusSet(`Downloaded (${formatSpeed(speed)}x).`, "success");
      return;
    }

    // 2. Audio-only or automatic CPU fallback via FFmpeg.wasm
    mscStatusSet("Loading processor...");
    ffmpeg = await window.MediaFfmpeg.ensureLoaded((p) => {
      if (!mscCancelRequested && p > 0 && lastPct < p) reportProgress(p);
    });
    if (mscCancelRequested) return;
    mscActiveFfmpeg = ffmpeg;

    logHandler = ({ message }) => {
      if (mscCancelRequested) return;
      const sec = parseFfmpegTimeSec(message);
      if (sec >= 0 && expectedDur > 0) {
        reportProgress((sec / expectedDur) * 100, sec);
      } else if (sec > 0) {
        const now = performance.now();
        if (now - lastUiTs >= 400) {
          lastUiTs = now;
          mscStatusSet(`Processing... (${fmtTime(sec)})`);
        }
      }
    };
    if (typeof ffmpeg.on === "function") ffmpeg.on("log", logHandler);

    mscStatusSet("Preparing media...");
    await window.MediaFfmpeg.writeFile(ffmpeg, inName, mscSelectedFile);
    if (mscCancelRequested) return;
    mscStatusSet("Processing... 0%");

    if (isAudio) {
      await ffmpeg.exec(["-y", "-i", inName, "-filter:a", atempoChain(speed), "-vn", "-c:a", "libmp3lame", "-q:a", "2", outName]);
    } else {
      const vFilter = speed > 1
        ? `setpts=${(1 / speed).toFixed(6)}*PTS,fps=30`
        : `setpts=${(1 / speed).toFixed(6)}*PTS`;
      await ffmpeg.exec([
        "-y", "-i", inName,
        "-filter:v", vFilter,
        "-filter:a", atempoChain(speed),
        "-c:v", "libx264", "-preset", "ultrafast", "-crf", "24",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
        outName,
      ]);
    }
    if (mscCancelRequested) return;

    mscStatusSet("Finalizing output...");
    const bytes = await window.MediaFfmpeg.readFile(ffmpeg, outName);
    if (mscCancelRequested) return;
    mscOutBlob = new Blob([bytes.buffer], { type: isAudio ? "audio/mpeg" : "video/mp4" });
    mscLastExportKey = exportKey;
    triggerMscDownload();
    mscStatusSet(`Downloaded (${formatSpeed(speed)}x).`, "success");
  } catch (err) {
    if (mscCancelRequested || err?.name === "AbortError" || /terminate/i.test(String(err && err.message || err))) {
      return;
    }
    mscStatusSet(`Failed: ${err.message || "Unknown error"}`, "error");
  } finally {
    if (!mscCancelRequested) {
      if (ffmpeg && logHandler && typeof ffmpeg.off === "function") {
        try { ffmpeg.off("log", logHandler); } catch (_) {}
      }
      if (ffmpeg && typeof ffmpeg.deleteFile === "function") {
        try { await ffmpeg.deleteFile(inName); } catch (_) {}
        try { await ffmpeg.deleteFile(gpuVidName); } catch (_) {}
        try { await ffmpeg.deleteFile(audioOnlyName); } catch (_) {}
        try { await ffmpeg.deleteFile(outName); } catch (_) {}
      }
    }
    mscActiveAbort = null;
    mscActiveFfmpeg = null;
    setProcessingUi(false);
  }
});

if (mscDownloadBtn) {
  mscDownloadBtn.addEventListener("click", triggerMscDownload);
}

// --- Persist & restore playback position, media file, and all settings ---
window.addEventListener("pagehide", () => saveActivePlaybackTime(true));
window.addEventListener("beforeunload", () => saveActivePlaybackTime(true));

async function restoreMscState() {
  mscIsRestoring = true;
  try {
    const s = readMscSettings();
    if (typeof s.audioVolume === "number" && Number.isFinite(s.audioVolume)) {
      audioLastVol = Math.max(0, Math.min(1, s.audioVolume));
    }
    if (typeof s.audioMuted === "boolean") audioMuted = s.audioMuted;
    if (typeof s.audioBypass === "boolean") audioBypass = s.audioBypass;
    if (typeof s.audioLoop === "boolean") {
      audioEl.loop = s.audioLoop;
      if (audioLoopBtn) {
        audioLoopBtn.classList.toggle("is-on", audioEl.loop);
        audioLoopBtn.setAttribute("aria-pressed", audioEl.loop ? "true" : "false");
        audioLoopBtn.title = audioEl.loop ? "Repeat On" : "Repeat Off";
      }
    }
    if (audioMuteBtn) audioMuteBtn.innerHTML = volSvg(audioMuted ? 0 : audioLastVol, audioMuted);
    if (audioVolume) {
      audioVolume.value = String(audioMuted ? 0 : audioLastVol);
      setRangeProgress(audioVolume);
    }

    if (typeof s.videoVolume === "number" && Number.isFinite(s.videoVolume)) {
      videoLastVol = Math.max(0, Math.min(1, s.videoVolume));
    }
    if (typeof s.videoMuted === "boolean") videoMuted = s.videoMuted;
    if (typeof s.videoLoop === "boolean") {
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
    if (videoMuteBtn) videoMuteBtn.innerHTML = volSvg(videoMuted ? 0 : videoLastVol, videoMuted);
    if (videoVolume) {
      videoVolume.value = String(videoMuted ? 0 : videoLastVol);
      setRangeProgress(videoVolume);
    }

    if (typeof s.speed === "number" && Number.isFinite(s.speed)) {
      setSpeed(s.speed);
    } else {
      syncSpeedToPlayers();
    }

    mscPendingAudioTime = typeof s.audioTime === "number" && s.audioTime > 0 ? s.audioTime : 0;
    mscPendingVideoTime = typeof s.videoTime === "number" && s.videoTime > 0 ? s.videoTime : 0;

    const savedFile = await loadMscMedia();
    if (savedFile) {
      setMscFile(savedFile, { isRestore: true });
    }
  } finally {
    mscIsRestoring = false;
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => { void restoreMscState(); });
} else {
  void restoreMscState();
}
