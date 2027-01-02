const ciFile = document.getElementById("ciFile");
const ciDrop = document.getElementById("ciDrop");
const ciToolbar = document.querySelector(".ci-toolbar");
const ciChangeBtn = document.getElementById("ciChangeBtn");
const ciClearBtn = document.getElementById("ciClearBtn");
const ciFmtBtns = Array.from(document.querySelectorAll("[data-ci-fmt]"));
const ciQuality = document.getElementById("ciQuality");
const ciQualityText = document.getElementById("ciQualityText");
const ciQualityWrap = document.getElementById("ciQualityWrap");
const ciScale = document.getElementById("ciScale");
const ciScaleText = document.getElementById("ciScaleText");
const ciRunBtn = document.getElementById("ciRunBtn");
const ciDownloadBtn = document.getElementById("ciDownloadBtn");
const ciStatus = document.getElementById("ciStatus");
const ciMeta = document.getElementById("ciMeta");
const ciPreviewWrap = document.getElementById("ciPreviewWrap");
const ciStage = document.getElementById("ciStage");
const ciInner = document.getElementById("ciInner");
const ciOrigImg = document.getElementById("ciOrigImg");
const ciCompImg = document.getElementById("ciCompImg");
const ciOrigBadge = document.getElementById("ciOrigBadge");
const ciCompBadge = document.getElementById("ciCompBadge");
const ciHandle = document.getElementById("ciHandle");
const ciLiveState = document.getElementById("ciLiveState");
const ciStats = document.getElementById("ciStats");

let ciImage = null;
let ciFileObj = null;
let ciOutBlob = null;
let ciCompUrl = "";
let ciSplit = 50;
let ciTimer = null;
let ciSeq = 0;
let ciFormatPref = "auto"; // "auto" | "jpg" | "png"
let ciResolvedFmt = "jpg";

/* ---------------- Pure-JS Indexed PNG Encoder (PLTE + tRNS + CompressionStream) ---------------- */
const CRC32_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function u32be(v) {
  return [(v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff];
}

function makePngChunk(typeStr, data) {
  const len = data.length;
  const chunk = new Uint8Array(12 + len);
  chunk[0] = (len >>> 24) & 0xff;
  chunk[1] = (len >>> 16) & 0xff;
  chunk[2] = (len >>> 8) & 0xff;
  chunk[3] = len & 0xff;
  chunk[4] = typeStr.charCodeAt(0);
  chunk[5] = typeStr.charCodeAt(1);
  chunk[6] = typeStr.charCodeAt(2);
  chunk[7] = typeStr.charCodeAt(3);
  chunk.set(data, 8);
  const crc = crc32(chunk.subarray(4, 8 + len));
  chunk[8 + len] = (crc >>> 24) & 0xff;
  chunk[9 + len] = (crc >>> 16) & 0xff;
  chunk[10 + len] = (crc >>> 8) & 0xff;
  chunk[11 + len] = crc & 0xff;
  return chunk;
}

function buildMedianCutPalette(rgba, maxColors) {
  const totalPixels = rgba.length >>> 2;
  const step = Math.max(1, Math.floor(totalPixels / 24000));
  const opaqueSamples = [];
  let hasFullTrans = false;
  let hasSemiTrans = false;

  for (let i = 0; i < totalPixels; i += step) {
    const o = i << 2;
    const a = rgba[o + 3];
    if (a < 16) {
      hasFullTrans = true;
    } else {
      if (a < 245) hasSemiTrans = true;
      opaqueSamples.push([rgba[o], rgba[o + 1], rgba[o + 2], a]);
    }
  }

  // Fallback quick scan if striding missed rare transparent pixels
  if (!hasFullTrans && totalPixels <= 2000000) {
    for (let i = 0; i < totalPixels; i += 7) {
      if (rgba[(i << 2) + 3] < 16) { hasFullTrans = true; break; }
    }
  }

  if (opaqueSamples.length === 0) {
    return { palette: [[0, 0, 0, 0]], hasFullTrans: true };
  }

  const target = hasFullTrans ? Math.max(1, maxColors - 1) : maxColors;

  function makeBox(pixels) {
    let rMin = 255, rMax = 0, gMin = 255, gMax = 0, bMin = 255, bMax = 0, aMin = 255, aMax = 0;
    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i];
      if (p[0] < rMin) rMin = p[0]; if (p[0] > rMax) rMax = p[0];
      if (p[1] < gMin) gMin = p[1]; if (p[1] > gMax) gMax = p[1];
      if (p[2] < bMin) bMin = p[2]; if (p[2] > bMax) bMax = p[2];
      if (p[3] < aMin) aMin = p[3]; if (p[3] > aMax) aMax = p[3];
    }
    const rr = rMax - rMin;
    const gr = gMax - gMin;
    const br = bMax - bMin;
    const ar = hasSemiTrans ? Math.round((aMax - aMin) * 1.4) : 0;
    let channel = 0;
    let range = rr;
    if (gr > range) { range = gr; channel = 1; }
    if (br > range) { range = br; channel = 2; }
    if (ar > range) { range = ar; channel = 3; }
    return { pixels, channel, range };
  }

  const boxes = [makeBox(opaqueSamples)];
  while (boxes.length < target) {
    let bestIdx = -1;
    let bestScore = 0;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (b.pixels.length <= 1 || b.range === 0) continue;
      const score = b.range * Math.sqrt(b.pixels.length);
      if (score > bestScore) { bestScore = score; bestIdx = i; }
    }
    if (bestIdx === -1) break;
    const box = boxes.splice(bestIdx, 1)[0];
    const ch = box.channel;
    box.pixels.sort((a, b) => a[ch] - b[ch]);
    const mid = box.pixels.length >>> 1;
    boxes.push(makeBox(box.pixels.slice(0, mid)));
    boxes.push(makeBox(box.pixels.slice(mid)));
  }

  const palette = [];
  if (hasFullTrans) palette.push([0, 0, 0, 0]);
  for (let i = 0; i < boxes.length; i++) {
    const px = boxes[i].pixels;
    let rs = 0, gs = 0, bs = 0, as = 0;
    for (let j = 0; j < px.length; j++) {
      rs += px[j][0]; gs += px[j][1]; bs += px[j][2]; as += px[j][3];
    }
    const n = px.length || 1;
    palette.push([
      Math.round(rs / n),
      Math.round(gs / n),
      Math.round(bs / n),
      Math.round(as / n)
    ]);
  }
  return { palette, hasFullTrans };
}

function qualityToPngColors(q) {
  if (q >= 100) return 0; // Lossless
  const norm = Math.max(0, Math.min(1, (q - 20) / 79));
  return Math.max(8, Math.min(256, Math.round(8 + Math.pow(norm, 1.35) * 248)));
}

async function encodeIndexedPngBlob(ctx, w, h, maxColors) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const rgba = imgData.data;
  const { palette, hasFullTrans } = buildMedianCutPalette(rgba, maxColors);
  const pLen = palette.length;
  const startIdx = hasFullTrans ? 1 : 0;

  // Flat typed arrays for fast nearest-color matching
  const pR = new Uint8Array(pLen);
  const pG = new Uint8Array(pLen);
  const pB = new Uint8Array(pLen);
  const pA = new Uint8Array(pLen);
  for (let i = 0; i < pLen; i++) {
    pR[i] = palette[i][0];
    pG[i] = palette[i][1];
    pB[i] = palette[i][2];
    pA[i] = palette[i][3];
  }

  // 5-5-5 RGB cache for opaque pixels (32 KB)
  const opaqueCache = new Int16Array(32768);
  opaqueCache.fill(-1);

  const stride = w + 1;
  const raw = new Uint8Array(stride * h);
  const fallbackWrite = typeof CompressionStream !== "function";

  for (let y = 0; y < h; y++) {
    const rowOff = y * stride;
    raw[rowOff] = 0; // PNG filter type 0 (None)
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) << 2;
      const a = rgba[o + 3];
      let best = 0;

      if (hasFullTrans && a < 16) {
        best = 0;
      } else {
        const r = rgba[o];
        const g = rgba[o + 1];
        const b = rgba[o + 2];

        if (a >= 245) {
          const key = ((r >>> 3) << 10) | ((g >>> 3) << 5) | (b >>> 3);
          const cached = opaqueCache[key];
          if (cached >= 0) {
            best = cached;
          } else {
            let bestDist = 0x7fffffff;
            let bestIdx = startIdx;
            for (let i = startIdx; i < pLen; i++) {
              const dr = r - pR[i];
              const dg = g - pG[i];
              const db = b - pB[i];
              const da = 255 - pA[i];
              const d = dr * dr + dg * dg + db * db + da * da * 2;
              if (d < bestDist) {
                bestDist = d;
                bestIdx = i;
                if (d === 0) break;
              }
            }
            opaqueCache[key] = bestIdx;
            best = bestIdx;
          }
        } else {
          let bestDist = 0x7fffffff;
          let bestIdx = startIdx;
          for (let i = startIdx; i < pLen; i++) {
            const dr = r - pR[i];
            const dg = g - pG[i];
            const db = b - pB[i];
            const da = a - pA[i];
            const d = dr * dr + dg * dg + db * db + da * da * 2;
            if (d < bestDist) {
              bestDist = d;
              bestIdx = i;
              if (d === 0) break;
            }
          }
          best = bestIdx;
        }
      }

      raw[rowOff + 1 + x] = best;
      if (fallbackWrite) {
        rgba[o] = pR[best];
        rgba[o + 1] = pG[best];
        rgba[o + 2] = pB[best];
        rgba[o + 3] = pA[best];
      }
    }
  }

  if (fallbackWrite) {
    ctx.putImageData(imgData, 0, 0);
    return new Promise((resolve) => ctx.canvas.toBlob(resolve, "image/png"));
  }

  const cs = new CompressionStream("deflate");
  const compressedStream = new Blob([raw]).stream().pipeThrough(cs);
  const idatBytes = new Uint8Array(await new Response(compressedStream).arrayBuffer());

  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrData = new Uint8Array([
    ...u32be(w),
    ...u32be(h),
    8, // bit depth
    3, // color type: indexed palette
    0, // compression
    0, // filter
    0  // interlace
  ]);
  const plteData = new Uint8Array(pLen * 3);
  let lastAlphaIdx = -1;
  for (let i = 0; i < pLen; i++) {
    plteData[i * 3] = pR[i];
    plteData[i * 3 + 1] = pG[i];
    plteData[i * 3 + 2] = pB[i];
    if (pA[i] < 255) lastAlphaIdx = i;
  }

  const chunks = [
    sig,
    makePngChunk("IHDR", ihdrData),
    makePngChunk("PLTE", plteData)
  ];
  if (lastAlphaIdx >= 0) {
    const trns = new Uint8Array(lastAlphaIdx + 1);
    for (let i = 0; i <= lastAlphaIdx; i++) trns[i] = pA[i];
    chunks.push(makePngChunk("tRNS", trns));
  }
  chunks.push(makePngChunk("IDAT", idatBytes));
  chunks.push(makePngChunk("IEND", new Uint8Array(0)));
  return new Blob(chunks, { type: "image/png" });
}

/* ---------------- UI & App Logic ---------------- */
function formatBytes(bytes) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    : `${(bytes / 1024).toFixed(1)} KB`;
}

function getEffectiveFormat() {
  if (ciFormatPref === "jpg" || ciFormatPref === "png") return ciFormatPref;
  if (ciFileObj && /png/i.test(ciFileObj.type || "")) return "png";
  if (ciFileObj && /\.png$/i.test(ciFileObj.name || "")) return "png";
  return "jpg";
}

function syncQualityLabel() {
  if (!ciQualityText || !ciQuality) return;
  const q = Number(ciQuality.value) || 80;
  if (ciResolvedFmt === "png") {
    const colors = qualityToPngColors(q);
    ciQualityText.textContent = colors === 0 ? "Lossless" : `${q} (${colors} colors)`;
  } else {
    ciQualityText.textContent = String(q);
  }
}

function syncFormatUI() {
  ciResolvedFmt = getEffectiveFormat();
  const isPng = ciResolvedFmt === "png";
  ciFmtBtns.forEach((btn) => {
    const active = btn.dataset.ciFmt === ciFormatPref;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  // Always keep Quality slider clickable & interactive for both JPG and PNG
  if (ciQuality) ciQuality.disabled = false;
  if (ciQualityWrap) ciQualityWrap.classList.remove("is-disabled");
  syncQualityLabel();
  if (ciStage) ciStage.classList.toggle("is-checker", isPng);
  if (ciDownloadBtn) {
    ciDownloadBtn.textContent = isPng ? "Download PNG" : "Download JPG";
  }
  if (ciRunBtn) {
    ciRunBtn.textContent = isPng ? "Compress PNG" : "Compress JPG";
  }
}

function syncLoadedVisibility(hasFile) {
  if (ciDrop) ciDrop.classList.toggle("hidden", hasFile);
  if (ciToolbar) ciToolbar.classList.toggle("ci-toolbar-first", hasFile);
  if (ciChangeBtn) ciChangeBtn.classList.toggle("hidden", !hasFile);
  if (ciClearBtn) ciClearBtn.classList.toggle("hidden", !hasFile);
  if (ciPreviewWrap) ciPreviewWrap.classList.toggle("hidden", !hasFile);
  if (!hasFile && ciDownloadBtn) ciDownloadBtn.classList.add("hidden");
}

function ciStatusSet(msg, mode = "loading") {
  if (!ciStatus) return;
  ciStatus.textContent = msg;
  if (mode === "error") ciStatus.style.color = "#ef4444";
  else if (mode === "success") ciStatus.style.color = "#22c55e";
  else ciStatus.style.color = document.documentElement.getAttribute("data-theme") === "light" ? "#2A2A2A" : "#D4D4D4";
}

function applySplit(pct) {
  ciSplit = Math.max(0, Math.min(100, pct));
  if (ciStage) ciStage.style.setProperty("--split", `${ciSplit}%`);
  if (ciHandle) ciHandle.setAttribute("aria-valuenow", String(Math.round(ciSplit)));
}

function sizeStageToImage() {
  if (!ciImage || !ciStage || !ciInner) return;
  const maxW = ciPreviewWrap ? Math.max(200, ciPreviewWrap.clientWidth - 2) : 640;
  const maxH = 480;
  const ratio = ciImage.width / ciImage.height;
  const w = Math.min(maxW, maxH * ratio);
  const h = w / ratio;
  ciInner.style.width = `${Math.round(w)}px`;
  ciInner.style.height = `${Math.round(h)}px`;
  ciStage.style.height = `${Math.round(h)}px`;
}

function initSplitDrag() {
  if (!ciStage || !ciHandle) return;
  let dragging = false;
  let activeId = null;

  const updateFromClientX = (clientX) => {
    const r = (ciInner || ciStage).getBoundingClientRect();
    if (!r.width) return;
    applySplit(((clientX - r.left) / r.width) * 100);
  };

  ciStage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragging = true;
    activeId = e.pointerId;
    try { ciStage.setPointerCapture(activeId); } catch (_) {}
    updateFromClientX(e.clientX);
    e.preventDefault();
  });

  ciStage.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== activeId) return;
    updateFromClientX(e.clientX);
  });

  const end = (e) => {
    if (!dragging || (e && e.pointerId !== activeId)) return;
    dragging = false;
    try { if (activeId !== null) ciStage.releasePointerCapture(activeId); } catch (_) {}
    activeId = null;
  };
  ciStage.addEventListener("pointerup", end);
  ciStage.addEventListener("pointercancel", end);

  ciHandle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); applySplit(ciSplit - 2); }
    else if (e.key === "ArrowRight") { e.preventDefault(); applySplit(ciSplit + 2); }
    else if (e.key === "Home") { e.preventDefault(); applySplit(0); }
    else if (e.key === "End") { e.preventDefault(); applySplit(100); }
  });
}

async function runCompress(showSuccessMsg = false) {
  syncFormatUI();
  if (!ciImage || !ciFileObj) {
    if (showSuccessMsg) ciStatusSet("Load an image first.", "error");
    return;
  }

  const mySeq = ++ciSeq;
  const fmt = ciResolvedFmt;
  const isPng = fmt === "png";
  const qVal = Number(ciQuality.value) || 80;
  if (ciLiveState) ciLiveState.textContent = "Updating...";

  const s = (Number(ciScale.value) || 100) / 100;
  const w = Math.max(1, Math.round(ciImage.width * s));
  const h = Math.max(1, Math.round(ciImage.height * s));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: isPng });
  if (!ctx) { ciStatusSet("Canvas not supported.", "error"); return; }

  if (!isPng) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(ciImage, 0, 0, w, h);

  let blob = null;
  if (isPng) {
    const colors = qualityToPngColors(qVal);
    if (colors === 0) {
      blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    } else {
      try {
        blob = await encodeIndexedPngBlob(ctx, w, h, colors);
      } catch (_) {
        blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      }
    }
  } else {
    const q = Math.max(0.2, Math.min(0.96, qVal / 100));
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", q));
  }

  if (mySeq !== ciSeq) return;
  if (!blob) {
    if (ciLiveState) ciLiveState.textContent = "Error";
    ciStatusSet(`Failed to create output ${fmt.toUpperCase()}.`, "error");
    return;
  }

  ciOutBlob = blob;
  ciDownloadBtn.classList.remove("hidden");

  const nextUrl = URL.createObjectURL(blob);
  const oldUrl = ciCompUrl;
  ciCompUrl = nextUrl;

  if (ciCompImg) {
    ciCompImg.onload = () => {
      if (oldUrl && oldUrl.startsWith("blob:")) URL.revokeObjectURL(oldUrl);
    };
    ciCompImg.src = nextUrl;
  }

  const origSize = ciFileObj.size;
  const diffPct = ((origSize - blob.size) / origSize) * 100;
  if (ciOrigBadge) ciOrigBadge.textContent = `Original · ${formatBytes(origSize)}`;
  if (ciCompBadge) ciCompBadge.textContent = `${fmt.toUpperCase()} · ${formatBytes(blob.size)}`;
  if (ciStats) {
    const deltaHtml = diffPct >= 0
      ? `<span class="cmp-saved">Saved ${diffPct.toFixed(1)}%</span>`
      : `<span class="cmp-larger">+${Math.abs(diffPct).toFixed(1)}% larger</span>`;
    ciStats.innerHTML = `<span>${ciImage.width}×${ciImage.height} → ${w}×${h}</span>${deltaHtml}`;
  }
  if (ciMeta) {
    ciMeta.textContent = `Output (${fmt.toUpperCase()}): ${w}×${h} | ${formatBytes(blob.size)} | ${diffPct >= 0 ? `Saved: ${diffPct.toFixed(1)}%` : `${Math.abs(diffPct).toFixed(1)}% larger`}`;
  }
  if (ciLiveState) {
    if (isPng) {
      const colors = qualityToPngColors(qVal);
      ciLiveState.textContent = colors === 0
        ? `PNG (Lossless) · Scale ${ciScale.value}%`
        : `PNG (${colors} colors) · Scale ${ciScale.value}%`;
    } else {
      ciLiveState.textContent = `JPG · Quality ${qVal} · Scale ${ciScale.value}%`;
    }
  }
  if (showSuccessMsg) ciStatusSet(`${fmt.toUpperCase()} compression complete.`, "success");
}

function scheduleCompress() {
  if (!ciImage || !ciFileObj) return;
  if (ciTimer) clearTimeout(ciTimer);
  const delay = ciResolvedFmt === "png" ? 180 : 100;
  ciTimer = setTimeout(() => runCompress(false), delay);
}

ciFmtBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    ciFormatPref = btn.dataset.ciFmt || "auto";
    syncFormatUI();
    scheduleCompress();
  });
});

ciQuality.addEventListener("input", () => {
  syncQualityLabel();
  scheduleCompress();
});
ciScale.addEventListener("input", () => {
  ciScaleText.textContent = `${ciScale.value}%`;
  scheduleCompress();
});

function clearAll() {
  ciSeq++;
  if (ciTimer) { clearTimeout(ciTimer); ciTimer = null; }
  if (ciCompUrl && ciCompUrl.startsWith("blob:")) {
    URL.revokeObjectURL(ciCompUrl);
    ciCompUrl = "";
  }
  ciImage = null;
  ciFileObj = null;
  ciOutBlob = null;
  if (ciFile) ciFile.value = "";
  if (ciOrigImg) ciOrigImg.removeAttribute("src");
  if (ciCompImg) ciCompImg.removeAttribute("src");
  if (ciStats) ciStats.innerHTML = "";
  if (ciMeta) ciMeta.textContent = "";
  ciStatusSet("");
  syncLoadedVisibility(false);
  syncFormatUI();
}

function setFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    ciStatusSet("Please choose a JPG, PNG, or image file.", "error");
    return;
  }
  ciFileObj = file;
  ciOutBlob = null;
  ciDownloadBtn.classList.add("hidden");
  syncFormatUI();

  const r = new FileReader();
  r.onload = () => {
    const dataUrl = String(r.result || "");
    const img = new Image();
    img.onload = () => {
      ciImage = img;
      if (ciOrigImg) ciOrigImg.src = dataUrl;
      if (ciCompImg) ciCompImg.src = dataUrl;
      if (ciOrigBadge) ciOrigBadge.textContent = `Original · ${formatBytes(file.size)}`;
      if (ciCompBadge) ciCompBadge.textContent = "Compressed";
      syncLoadedVisibility(true);
      applySplit(50);
      sizeStageToImage();
      const cleanName = window.pwtCleanFileName
        ? window.pwtCleanFileName(file.name)
        : String(file.name || "").replace(/\.[a-z0-9]{2,5}$/i, "");
      ciStatusSet(`Loaded: ${cleanName}`);
      runCompress(false);
    };
    img.src = dataUrl;
  };
  r.readAsDataURL(file);
}

ciDrop.addEventListener("click", () => ciFile.click());
ciDrop.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ciFile.click(); } });
[ciDrop, ciPreviewWrap].filter(Boolean).forEach((target) => {
  ["dragenter", "dragover"].forEach((n) => target.addEventListener(n, (e) => { e.preventDefault(); target.classList.add("is-dragover"); }));
  ["dragleave", "dragend", "drop"].forEach((n) => target.addEventListener(n, (e) => { e.preventDefault(); target.classList.remove("is-dragover"); }));
  target.addEventListener("drop", (e) => setFile(e.dataTransfer?.files?.[0] || null));
});
if (ciChangeBtn) ciChangeBtn.addEventListener("click", () => ciFile.click());
if (ciClearBtn) ciClearBtn.addEventListener("click", clearAll);
ciFile.addEventListener("change", () => setFile(ciFile.files?.[0] || null));

ciRunBtn.addEventListener("click", () => runCompress(true));

ciDownloadBtn.addEventListener("click", () => {
  if (!ciOutBlob) return;
  const ext = ciResolvedFmt === "png" ? "png" : "jpg";
  const baseName = ciFileObj
    ? (window.pwtCleanFileName ? window.pwtCleanFileName(ciFileObj.name) : String(ciFileObj.name || "image").replace(/\.[a-z0-9]{2,5}$/i, ""))
    : "image";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(ciOutBlob);
  a.download = `${baseName || "image"}-compressed.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

window.addEventListener("resize", sizeStageToImage);
syncLoadedVisibility(false);
syncFormatUI();
initSplitDrag();
