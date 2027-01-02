const ciFile = document.getElementById("ciFile");
const ciAddFile = document.getElementById("ciAddFile");
const ciDrop = document.getElementById("ciDrop");
const ciToolbar = document.querySelector(".ci-toolbar");
const ciControls = document.getElementById("ciControls");
const ciChangeBtn = document.getElementById("ciChangeBtn");
const ciClearBtn = document.getElementById("ciClearBtn");
const ciFmtBtns = Array.from(document.querySelectorAll("[data-ci-fmt]"));
const ciQuality = document.getElementById("ciQuality");
const ciQualityText = document.getElementById("ciQualityText");
const ciQualityHint = document.getElementById("ciQualityHint");
const ciQualityWrap = document.getElementById("ciQualityWrap");
const ciScale = document.getElementById("ciScale");
const ciScaleText = document.getElementById("ciScaleText");
const ciResBtns = Array.from(document.querySelectorAll("[data-ci-res]"));
const ciCustomResRow = document.getElementById("ciCustomResRow");
const ciCustomW = document.getElementById("ciCustomW");
const ciCustomH = document.getElementById("ciCustomH");
const ciRunBtn = document.getElementById("ciRunBtn");
const ciActions = document.getElementById("ciActions");
const ciDownloadBtn = document.getElementById("ciDownloadBtn");
const ciDownloadZipBtn = document.getElementById("ciDownloadZipBtn");
const ciStatus = document.getElementById("ciStatus");
const ciMeta = document.getElementById("ciMeta");
const ciPreviewWrap = document.getElementById("ciPreviewWrap");
const ciBatchWrap = document.getElementById("ciBatchWrap");
const ciBatchTitle = document.getElementById("ciBatchTitle");
const ciBatchSummary = document.getElementById("ciBatchSummary");
const ciBatchGrid = document.getElementById("ciBatchGrid");
const ciStage = document.getElementById("ciStage");
const ciInner = document.getElementById("ciInner");
const ciOrigImg = document.getElementById("ciOrigImg");
const ciCompImg = document.getElementById("ciCompImg");
const ciOrigBadge = document.getElementById("ciOrigBadge");
const ciCompBadge = document.getElementById("ciCompBadge");
const ciHandle = document.getElementById("ciHandle");
const ciLiveState = document.getElementById("ciLiveState");
const ciStats = document.getElementById("ciStats");
const ciZoomBar = document.getElementById("ciZoomBar");
const ciZoomOut = document.getElementById("ciZoomOut");
const ciZoomIn = document.getElementById("ciZoomIn");
const ciZoomReset = document.getElementById("ciZoomReset");

// ciItems: [{ id, file, name, origSize, origUrl, img, origW, origH, outW, outH, outBlob, outUrl, outFmt, isLoading, customW, customH, targetBytes, customQ }]
let ciItems = [];
let ciNextId = 1;
let ciImage = null;
let ciFileObj = null;
let ciOutBlob = null;
let ciCompUrl = "";
let ciSplit = 50;
let ciZoom = 1;
let ciPanX = 0;
let ciPanY = 0;
const CI_ZOOM_MIN = 1;
const CI_ZOOM_MAX = 8;
const CI_ZOOM_STEPS = [1, 1.5, 2, 3, 4, 6, 8];
let ciTimer = null;
let ciSeq = 0;
let ciZipping = false;
let ciFormatPref = "auto"; // "auto" | "jpg" | "png" | "gif"
let ciResolvedFmt = "jpg";
let ciResPreset = "orig"; // "orig" | "720" | "1080" | "1440" | "2160" | "custom"
let ciCustomResW = null;
let ciCustomResH = null;

const CI_RES_PRESETS = {
  "720": { w: 1280, h: 720 },
  "1080": { w: 1920, h: 1080 },
  "1440": { w: 2560, h: 1440 },
  "2160": { w: 3840, h: 2160 }
};

/* Cleanup any previously cached temp images from older versions */
try {
  if (typeof indexedDB !== "undefined") indexedDB.deleteDatabase("pwt_ci_temp_v1");
} catch (_) {}

function syncResUI() {
  ciResBtns.forEach((btn) => {
    const active = btn.dataset.ciRes === ciResPreset;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  if (ciCustomResRow) {
    const pct = parseInt(ciScaleText?.textContent || ciScale?.value || "100", 10);
    const isHundred = pct === 100 || (ciResPreset === "orig" && (Number(ciScale?.value) || 100) === 100);
    ciCustomResRow.classList.toggle("hidden", isHundred);
  }
}

function syncResInputsFromState() {
  if (!ciCustomW || !ciCustomH) return;
  const activeEl = document.activeElement;
  if (activeEl === ciCustomW || activeEl === ciCustomH) return;
  const ref = ciItems[0];
  if (!ref) {
    if (ciResPreset !== "custom") {
      ciCustomW.value = "";
      ciCustomH.value = "";
    }
    return;
  }
  const { w, h } = resolveTargetDims(ref, Number(ciScale?.value) || 100);
  ciCustomW.value = String(w);
  ciCustomH.value = String(h);
}

function getOrientedPresetBox(preset, origW, origH) {
  return origH > origW ? { w: preset.h, h: preset.w } : { w: preset.w, h: preset.h };
}

function resolveTargetDims(item, scalePct) {
  if (item.customW && item.customH) {
    return { w: item.customW, h: item.customH };
  }
  if (ciResPreset === "custom" && (ciCustomResW || ciCustomResH)) {
    const ratio = item.origH > 0 ? item.origW / item.origH : 1;
    if (ciCustomResW && ciCustomResH) {
      return { w: ciCustomResW, h: ciCustomResH };
    }
    if (ciCustomResW) {
      return { w: ciCustomResW, h: Math.max(16, Math.min(12000, Math.round(ciCustomResW / ratio))) };
    }
    return { w: Math.max(16, Math.min(12000, Math.round(ciCustomResH * ratio))), h: ciCustomResH };
  }
  const preset = CI_RES_PRESETS[ciResPreset];
  if (preset) {
    const box = getOrientedPresetBox(preset, item.origW, item.origH);
    const factor = Math.min(box.w / Math.max(1, item.origW), box.h / Math.max(1, item.origH));
    return {
      w: Math.max(1, Math.round(item.origW * factor)),
      h: Math.max(1, Math.round(item.origH * factor))
    };
  }
  const s = scalePct / 100;
  return {
    w: Math.max(1, Math.round(item.origW * s)),
    h: Math.max(1, Math.round(item.origH * s))
  };
}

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
  const norm = Math.max(0, Math.min(1, (q - 5) / 94));
  return Math.max(4, Math.min(256, Math.round(4 + Math.pow(norm, 1.35) * 252)));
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

/* ---------------- Pure-JS GIF89a LZW Encoder (Static + Animated) ---------------- */
function lzwEncodeGif(indices, lzwMinCodeSize) {
  const clearCode = 1 << lzwMinCodeSize;
  const eoiCode = clearCode + 1;
  const TABLE_SIZE = 8192;
  const keys = new Int32Array(TABLE_SIZE);
  const vals = new Int32Array(TABLE_SIZE);
  keys.fill(-1);

  let codeSize = lzwMinCodeSize + 1;
  let nextCode = eoiCode + 1;
  let maxCode = 1 << codeSize;

  const out = [];
  let bitBuf = 0;
  let bitCount = 0;

  const writeCode = (code) => {
    bitBuf |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      out.push(bitBuf & 0xff);
      bitBuf >>>= 8;
      bitCount -= 8;
    }
  };

  const resetTable = () => {
    keys.fill(-1);
    codeSize = lzwMinCodeSize + 1;
    nextCode = eoiCode + 1;
    maxCode = 1 << codeSize;
  };

  writeCode(clearCode);
  if (indices.length > 0) {
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      let slot = ((key * 2654435761) >>> 0) & (TABLE_SIZE - 1);
      let found = -1;
      while (keys[slot] !== -1) {
        if (keys[slot] === key) { found = vals[slot]; break; }
        slot = (slot + 1) & (TABLE_SIZE - 1);
      }
      if (found !== -1) {
        prefix = found;
      } else {
        writeCode(prefix);
        if (nextCode < 4096) {
          keys[slot] = key;
          vals[slot] = nextCode++;
          if (nextCode > maxCode && codeSize < 12) {
            codeSize++;
            maxCode = 1 << codeSize;
          }
        } else {
          writeCode(clearCode);
          resetTable();
        }
        prefix = k;
      }
    }
    writeCode(prefix);
  }
  writeCode(eoiCode);
  if (bitCount > 0) out.push(bitBuf & 0xff);

  // Pack into GIF sub-blocks (max 255 bytes each)
  const blocks = [lzwMinCodeSize];
  let pos = 0;
  while (pos < out.length) {
    const chunkLen = Math.min(255, out.length - pos);
    blocks.push(chunkLen);
    for (let i = 0; i < chunkLen; i++) blocks.push(out[pos + i]);
    pos += chunkLen;
  }
  blocks.push(0);
  return new Uint8Array(blocks);
}

function quantizeRgbaToIndices(rgba, w, h, maxColors) {
  const { palette, hasFullTrans } = buildMedianCutPalette(rgba, Math.max(2, Math.min(256, maxColors)));
  const pLen = palette.length;
  const startIdx = hasFullTrans ? 1 : 0;
  const pR = new Uint8Array(pLen);
  const pG = new Uint8Array(pLen);
  const pB = new Uint8Array(pLen);
  for (let i = 0; i < pLen; i++) {
    pR[i] = palette[i][0];
    pG[i] = palette[i][1];
    pB[i] = palette[i][2];
  }
  const cache = new Int16Array(32768);
  cache.fill(-1);
  const count = w * h;
  const indices = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    const o = i << 2;
    if (hasFullTrans && rgba[o + 3] < 128) {
      indices[i] = 0;
      continue;
    }
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const key = ((r >>> 3) << 10) | ((g >>> 3) << 5) | (b >>> 3);
    const cached = cache[key];
    if (cached >= 0) {
      indices[i] = cached;
      continue;
    }
    let bestDist = 0x7fffffff;
    let bestIdx = startIdx;
    for (let j = startIdx; j < pLen; j++) {
      const dr = r - pR[j];
      const dg = g - pG[j];
      const db = b - pB[j];
      const d = dr * dr + dg * dg + db * db;
      if (d < bestDist) {
        bestDist = d;
        bestIdx = j;
        if (d === 0) break;
      }
    }
    cache[key] = bestIdx;
    indices[i] = bestIdx;
  }
  return { palette, pR, pG, pB, indices, hasFullTrans };
}

function encodeGifBlobFromFrames(frames, w, h, maxColors) {
  const parts = [];
  // GIF89a header + Logical Screen Descriptor (no global color table)
  parts.push(new Uint8Array([
    0x47, 0x49, 0x46, 0x38, 0x39, 0x61,
    w & 0xff, (w >>> 8) & 0xff,
    h & 0xff, (h >>> 8) & 0xff,
    0x70, 0x00, 0x00
  ]));

  // Infinite loop extension for animated GIFs
  if (frames.length > 1) {
    parts.push(new Uint8Array([
      0x21, 0xff, 0x0b,
      0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
      0x03, 0x01, 0x00, 0x00, 0x00
    ]));
  }

  for (let fi = 0; fi < frames.length; fi++) {
    const fr = frames[fi];
    const { palette, pR, pG, pB, indices, hasFullTrans } = quantizeRgbaToIndices(fr.rgba, w, h, maxColors);
    const palPow = Math.max(2, Math.ceil(Math.log2(Math.max(2, palette.length))));
    const palSize = 1 << palPow;
    const delayCs = Math.max(2, Math.min(65535, Math.round((fr.delayMs || 100) / 10)));
    const disposal = hasFullTrans ? 2 : 1;
    const gcePacked = (disposal << 2) | (hasFullTrans ? 1 : 0);

    // Graphic Control Extension
    parts.push(new Uint8Array([
      0x21, 0xf9, 0x04,
      gcePacked,
      delayCs & 0xff, (delayCs >>> 8) & 0xff,
      0x00, 0x00
    ]));

    // Image Descriptor (local color table)
    parts.push(new Uint8Array([
      0x2c,
      0x00, 0x00, 0x00, 0x00,
      w & 0xff, (w >>> 8) & 0xff,
      h & 0xff, (h >>> 8) & 0xff,
      0x80 | (palPow - 1)
    ]));

    // Local Color Table
    const lct = new Uint8Array(palSize * 3);
    for (let i = 0; i < palette.length; i++) {
      lct[i * 3] = pR[i];
      lct[i * 3 + 1] = pG[i];
      lct[i * 3 + 2] = pB[i];
    }
    parts.push(lct);

    // LZW image data
    parts.push(lzwEncodeGif(indices, Math.max(2, palPow)));
  }

  // Trailer
  parts.push(new Uint8Array([0x3b]));
  return new Blob(parts, { type: "image/gif" });
}

async function decodeGifFramesScaled(file, w, h) {
  if (typeof ImageDecoder !== "function") return null;
  try {
    const buf = await file.arrayBuffer();
    const decoder = new ImageDecoder({ data: buf, type: "image/gif" });
    await decoder.tracks.ready;
    const track = decoder.tracks.selectedTrack;
    const total = track && track.frameCount ? track.frameCount : 1;
    if (total <= 1) {
      decoder.close();
      return null;
    }
    const maxFrames = Math.min(total, 120);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) { decoder.close(); return null; }

    const frames = [];
    for (let i = 0; i < maxFrames; i++) {
      const { image } = await decoder.decode({ frameIndex: i, completeFramesOnly: true });
      const delayMs = image.duration ? Math.round(image.duration / 1000) : 100;
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      frames.push({ rgba: new Uint8ClampedArray(data), delayMs: Math.max(20, delayMs) });
      image.close();
    }
    decoder.close();
    return frames.length > 1 ? frames : null;
  } catch (_) {
    return null;
  }
}

async function encodeGifBlobForItem(item, ctx, w, h, maxColors) {
  const origIsGif = getOriginalFmt(item.file) === "gif";
  if (origIsGif && typeof ImageDecoder === "function") {
    const animFrames = await decodeGifFramesScaled(item.file, w, h);
    if (animFrames && animFrames.length > 1) {
      return encodeGifBlobFromFrames(animFrames, w, h, maxColors);
    }
  }
  const rgba = ctx.getImageData(0, 0, w, h).data;
  return encodeGifBlobFromFrames([{ rgba, delayMs: 100 }], w, h, maxColors);
}

function qualityToPaletteColors(q, fmt) {
  if (fmt === "png" && q >= 100) return 0; // Lossless PNG
  const norm = Math.max(0, Math.min(1, (q - 5) / (fmt === "gif" ? 95 : 94)));
  return Math.max(4, Math.min(256, Math.round(4 + Math.pow(norm, 1.35) * 252)));
}

/* ---------------- UI & App Logic ---------------- */
function formatBytes(bytes) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    : `${(bytes / 1024).toFixed(1)} KB`;
}

function isSupportedImageFile(file) {
  if (!file) return false;
  if (file.type && file.type.startsWith("image/")) return true;
  return /\.(jpe?g|png|webp|avif|gif|bmp)$/i.test(file.name || "");
}

function getCleanBaseName(name) {
  if (window.pwtCleanFileName) return window.pwtCleanFileName(name || "image");
  return String(name || "image").replace(/\.[a-z0-9]{2,5}$/i, "") || "image";
}

function getOriginalFmt(file) {
  if (file && /gif/i.test(file.type || "")) return "gif";
  if (file && /\.gif$/i.test(file.name || "")) return "gif";
  if (file && /png/i.test(file.type || "")) return "png";
  if (file && /\.png$/i.test(file.name || "")) return "png";
  if (file && /jpe?g/i.test(file.type || "")) return "jpg";
  if (file && /\.jpe?g$/i.test(file.name || "")) return "jpg";
  return "other";
}

function resolveFmtForFile(file) {
  if (ciFormatPref === "jpg" || ciFormatPref === "png" || ciFormatPref === "gif") return ciFormatPref;
  const orig = getOriginalFmt(file);
  if (orig === "gif") return "gif";
  if (orig === "png") return "png";
  return "jpg";
}

function getEffectiveFormat() {
  if (ciItems.length === 1) return resolveFmtForFile(ciItems[0].file);
  if (ciFormatPref === "jpg" || ciFormatPref === "png" || ciFormatPref === "gif") return ciFormatPref;
  if (ciItems.some((it) => resolveFmtForFile(it.file) === "gif")) return "gif";
  return ciItems.some((it) => resolveFmtForFile(it.file) === "png") ? "png" : "jpg";
}

function syncQualityLabel() {
  if (!ciQualityText || !ciQuality) return;
  const q = Number(ciQuality.value) || 80;
  ciQualityText.textContent = String(q);
  if (!ciQualityHint) return;

  const isBatch = ciItems.length > 1;
  const hasPng = isBatch
    ? ciItems.some((it) => resolveFmtForFile(it.file) === "png")
    : ciResolvedFmt === "png";
  const hasGif = isBatch
    ? ciItems.some((it) => resolveFmtForFile(it.file) === "gif")
    : ciResolvedFmt === "gif";
  const hasJpg = isBatch
    ? ciItems.some((it) => resolveFmtForFile(it.file) === "jpg")
    : ciResolvedFmt === "jpg";

  if (!hasPng && !hasGif) {
    ciQualityHint.textContent = "";
    return;
  }
  const paletteFmt = hasPng ? "png" : "gif";
  const colors = qualityToPaletteColors(q, paletteFmt);
  const targetLabel = hasPng && hasGif ? "PNG/GIF only" : (hasPng ? "PNG only" : "GIF only");
  const showOnly = ciFormatPref === "auto" && isBatch && hasJpg;
  if (colors === 0 && !hasGif) {
    ciQualityHint.textContent = showOnly ? `(Lossless · ${targetLabel})` : "(Lossless)";
  } else {
    const shown = colors === 0 ? 256 : colors;
    ciQualityHint.textContent = showOnly ? `(${shown} colors · ${targetLabel})` : `(${shown} colors)`;
  }
}

function syncFormatUI() {
  ciResolvedFmt = getEffectiveFormat();
  const isTransparentFmt = ciResolvedFmt === "png" || ciResolvedFmt === "gif";
  const isBatch = ciItems.length > 1;
  ciFmtBtns.forEach((btn) => {
    const active = btn.dataset.ciFmt === ciFormatPref;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  // Always keep Quality slider clickable & interactive for JPG, PNG, and GIF
  if (ciQuality) ciQuality.disabled = false;
  if (ciQualityWrap) ciQualityWrap.classList.remove("is-disabled");
  syncQualityLabel();
  if (ciStage) ciStage.classList.toggle("is-checker", isTransparentFmt);
  if (ciDownloadBtn) {
    if (isBatch) {
      const readyCount = ciItems.filter((it) => Boolean(it.outBlob)).length;
      ciDownloadBtn.textContent = `Download All (${readyCount})`;
    } else {
      ciDownloadBtn.textContent = `Download ${ciResolvedFmt.toUpperCase()}`;
    }
  }
  if (ciRunBtn) {
    ciRunBtn.textContent = `Compress ${ciResolvedFmt.toUpperCase()}`;
  }
}

function syncLoadedVisibility(hasFile) {
  const isBatch = ciItems.length > 1;
  const hasSingle = ciItems.length === 1;
  if (ciDrop) ciDrop.classList.toggle("hidden", hasFile);
  if (ciToolbar) {
    ciToolbar.classList.toggle("hidden", !hasFile);
    ciToolbar.classList.toggle("ci-toolbar-first", hasFile);
  }
  if (ciControls) ciControls.classList.toggle("hidden", !hasFile);
  if (ciChangeBtn) ciChangeBtn.classList.toggle("hidden", !hasSingle);
  if (ciClearBtn) {
    ciClearBtn.classList.toggle("hidden", !hasFile);
    const lbl = ciClearBtn.querySelector("span");
    if (lbl) lbl.textContent = isBatch ? "Clear all" : "Clear";
    ciClearBtn.setAttribute("aria-label", isBatch ? "Clear all images" : "Clear image");
  }
  if (ciPreviewWrap) ciPreviewWrap.classList.toggle("hidden", !hasSingle);
  if (ciBatchWrap) ciBatchWrap.classList.toggle("hidden", !isBatch);
  if (ciActions) ciActions.classList.toggle("hidden", !hasFile);
  if (ciDownloadBtn) {
    ciDownloadBtn.classList.toggle("hidden", !hasFile);
  }
  if (ciDownloadZipBtn) ciDownloadZipBtn.classList.toggle("hidden", !isBatch);
}

let ciStatusHideTimer = 0;

function ciStatusSet(msg, mode = "loading") {
  if (!ciStatus) return;
  if (ciStatusHideTimer) {
    clearTimeout(ciStatusHideTimer);
    ciStatusHideTimer = 0;
  }
  ciStatus.textContent = msg;
  if (!msg) return;
  if (mode === "error") ciStatus.style.color = "#ef4444";
  else if (mode === "success") {
    ciStatus.style.color = "#22c55e";
    ciStatusHideTimer = setTimeout(() => {
      if (ciStatus) ciStatus.textContent = "";
      ciStatusHideTimer = 0;
    }, 4500);
  } else ciStatus.style.color = document.documentElement.getAttribute("data-theme") === "light" ? "#2A2A2A" : "#D4D4D4";
}

function clampPan() {
  if (!ciInner) return;
  const w = ciInner.clientWidth || 0;
  const h = ciInner.clientHeight || 0;
  if (ciZoom <= 1 || !w || !h) {
    ciPanX = 0;
    ciPanY = 0;
    return;
  }
  const minX = w - w * ciZoom;
  const minY = h - h * ciZoom;
  ciPanX = Math.max(minX, Math.min(0, ciPanX));
  ciPanY = Math.max(minY, Math.min(0, ciPanY));
}

function applyTransform() {
  clampPan();
  if (ciStage) {
    ciStage.style.setProperty("--split", `${ciSplit}%`);
    ciStage.classList.toggle("is-zoomed", ciZoom > 1.001);
    ciStage.style.touchAction = ciZoom > 1.001 ? "none" : "pan-y";
  }
  if (ciInner) {
    const w = ciInner.clientWidth || 1;
    const splitScreenX = (ciSplit / 100) * w;
    const localSplitX = Math.max(0, Math.min(w, (splitScreenX - ciPanX) / ciZoom));
    ciInner.style.setProperty("--zoom", String(ciZoom));
    ciInner.style.setProperty("--pan-x", `${ciPanX.toFixed(2)}px`);
    ciInner.style.setProperty("--pan-y", `${ciPanY.toFixed(2)}px`);
    ciInner.style.setProperty("--split-local", `${localSplitX.toFixed(2)}px`);
  }
  if (ciHandle) ciHandle.setAttribute("aria-valuenow", String(Math.round(ciSplit)));
  if (ciZoomReset) ciZoomReset.textContent = `${Math.round(ciZoom * 100)}%`;
  if (ciZoomOut) ciZoomOut.disabled = ciZoom <= CI_ZOOM_MIN + 0.001;
  if (ciZoomIn) ciZoomIn.disabled = ciZoom >= CI_ZOOM_MAX - 0.001;
}

function applySplit(pct) {
  ciSplit = Math.max(0, Math.min(100, pct));
  applyTransform();
}

function setZoomAt(nextZoom, anchorX = null, anchorY = null) {
  if (!ciInner) return;
  const clamped = Math.max(CI_ZOOM_MIN, Math.min(CI_ZOOM_MAX, nextZoom));
  const w = ciInner.clientWidth || 1;
  const h = ciInner.clientHeight || 1;
  const ax = anchorX === null ? w / 2 : anchorX;
  const ay = anchorY === null ? h / 2 : anchorY;

  const imgX = (ax - ciPanX) / ciZoom;
  const imgY = (ay - ciPanY) / ciZoom;
  ciZoom = clamped;
  ciPanX = ax - imgX * ciZoom;
  ciPanY = ay - imgY * ciZoom;
  applyTransform();
}

function resetZoom() {
  ciZoom = 1;
  ciPanX = 0;
  ciPanY = 0;
  applyTransform();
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
  applyTransform();
}

function initSplitDrag() {
  if (!ciStage || !ciHandle) return;
  const activePointers = new Map();
  let mode = null; // "split" | "pan" | "pinch"
  let primaryId = null;
  let panStartX = 0;
  let panStartY = 0;
  let panOriginX = 0;
  let panOriginY = 0;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let pinchCenterImgX = 0;
  let pinchCenterImgY = 0;
  let lastTapTime = 0;
  let lastTapX = 0;
  let lastTapY = 0;

  if (ciZoomBar) {
    ciZoomBar.addEventListener("pointerdown", (e) => e.stopPropagation());
    ciZoomBar.addEventListener("dblclick", (e) => e.stopPropagation());
  }
  if (ciZoomIn) {
    ciZoomIn.addEventListener("click", () => {
      const next = CI_ZOOM_STEPS.find((s) => s > ciZoom + 0.05) || CI_ZOOM_MAX;
      setZoomAt(next);
    });
  }
  if (ciZoomOut) {
    ciZoomOut.addEventListener("click", () => {
      const prev = [...CI_ZOOM_STEPS].reverse().find((s) => s < ciZoom - 0.05) || CI_ZOOM_MIN;
      setZoomAt(prev);
    });
  }
  if (ciZoomReset) {
    ciZoomReset.addEventListener("click", resetZoom);
  }

  const updateSplitFromClientX = (clientX) => {
    const r = (ciInner || ciStage).getBoundingClientRect();
    if (!r.width) return;
    applySplit(((clientX - r.left) / r.width) * 100);
  };

  const beginPinch = () => {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return;
    const r = (ciInner || ciStage).getBoundingClientRect();
    const dx = pts[1].x - pts[0].x;
    const dy = pts[1].y - pts[0].y;
    pinchStartDist = Math.max(10, Math.hypot(dx, dy));
    pinchStartZoom = ciZoom;
    const mx = (pts[0].x + pts[1].x) / 2 - r.left;
    const my = (pts[0].y + pts[1].y) / 2 - r.top;
    pinchCenterImgX = (mx - ciPanX) / ciZoom;
    pinchCenterImgY = (my - ciPanY) / ciZoom;
    mode = "pinch";
    ciStage.classList.remove("is-panning");
  };

  ciStage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (ciZoomBar && ciZoomBar.contains(e.target)) return;
    if (e.target.closest && e.target.closest(".ci-editable, .ci-inline-input, #ciCompBadge")) return;

    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { ciStage.setPointerCapture(e.pointerId); } catch (_) {}

    if (activePointers.size === 2) {
      beginPinch();
      e.preventDefault();
      return;
    }

    const r = (ciInner || ciStage).getBoundingClientRect();
    const splitX = r.left + (ciSplit / 100) * r.width;
    const nearDivider = e.target === ciHandle || ciHandle.contains(e.target) || Math.abs(e.clientX - splitX) <= 18;

    if (nearDivider || ciZoom <= 1.001) {
      mode = "split";
      primaryId = e.pointerId;
      updateSplitFromClientX(e.clientX);
    } else {
      mode = "pan";
      primaryId = e.pointerId;
      panStartX = e.clientX;
      panStartY = e.clientY;
      panOriginX = ciPanX;
      panOriginY = ciPanY;
      ciStage.classList.add("is-panning");
    }
    e.preventDefault();
  });

  ciStage.addEventListener("pointermove", (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (mode === "pinch" && activePointers.size >= 2) {
      const pts = Array.from(activePointers.values());
      const r = (ciInner || ciStage).getBoundingClientRect();
      const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const nextZoom = Math.max(CI_ZOOM_MIN, Math.min(CI_ZOOM_MAX, pinchStartZoom * (dist / pinchStartDist)));
      const mx = (pts[0].x + pts[1].x) / 2 - r.left;
      const my = (pts[0].y + pts[1].y) / 2 - r.top;
      ciZoom = nextZoom;
      ciPanX = mx - pinchCenterImgX * ciZoom;
      ciPanY = my - pinchCenterImgY * ciZoom;
      applyTransform();
      return;
    }

    if (e.pointerId !== primaryId) return;
    if (mode === "split") {
      updateSplitFromClientX(e.clientX);
    } else if (mode === "pan") {
      ciPanX = panOriginX + (e.clientX - panStartX);
      ciPanY = panOriginY + (e.clientY - panStartY);
      applyTransform();
    }
  });

  const end = (e) => {
    activePointers.delete(e.pointerId);
    try { ciStage.releasePointerCapture(e.pointerId); } catch (_) {}
    if (activePointers.size === 0) {
      mode = null;
      primaryId = null;
      ciStage.classList.remove("is-panning");
    } else if (activePointers.size === 1 && mode === "pinch") {
      const [id, pt] = activePointers.entries().next().value;
      primaryId = id;
      mode = ciZoom > 1.001 ? "pan" : "split";
      panStartX = pt.x;
      panStartY = pt.y;
      panOriginX = ciPanX;
      panOriginY = ciPanY;
    }
  };
  ciStage.addEventListener("pointerup", end);
  ciStage.addEventListener("pointercancel", end);

  // Wheel zoom centered on cursor
  ciStage.addEventListener("wheel", (e) => {
    if (!ciImage) return;
    e.preventDefault();
    const r = (ciInner || ciStage).getBoundingClientRect();
    const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
    const target = Math.abs(ciZoom * factor - 1) < 0.04 ? 1 : ciZoom * factor;
    setZoomAt(target, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  // Double-click / double-tap toggle zoom (1x <-> 2.5x)
  ciStage.addEventListener("dblclick", (e) => {
    if (!ciImage || (ciZoomBar && ciZoomBar.contains(e.target))) return;
    if (e.target.closest && e.target.closest(".ci-editable, .ci-inline-input, #ciCompBadge")) return;
    const r = (ciInner || ciStage).getBoundingClientRect();
    if (ciZoom > 1.05) resetZoom();
    else setZoomAt(2.5, e.clientX - r.left, e.clientY - r.top);
  });

  ciStage.addEventListener("touchend", (e) => {
    if (!ciImage || e.touches.length > 0 || (ciZoomBar && ciZoomBar.contains(e.target))) return;
    const now = Date.now();
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dt = now - lastTapTime;
    const dist = Math.hypot(touch.clientX - lastTapX, touch.clientY - lastTapY);
    if (dt < 280 && dist < 24) {
      const r = (ciInner || ciStage).getBoundingClientRect();
      if (ciZoom > 1.05) resetZoom();
      else setZoomAt(2.5, touch.clientX - r.left, touch.clientY - r.top);
      lastTapTime = 0;
    } else {
      lastTapTime = now;
      lastTapX = touch.clientX;
      lastTapY = touch.clientY;
    }
  }, { passive: true });

  ciHandle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); applySplit(ciSplit - 2); }
    else if (e.key === "ArrowRight") { e.preventDefault(); applySplit(ciSplit + 2); }
    else if (e.key === "Home") { e.preventDefault(); applySplit(0); }
    else if (e.key === "End") { e.preventDefault(); applySplit(100); }
    else if (e.key === "+" || e.key === "=") { e.preventDefault(); setZoomAt(ciZoom * 1.25); }
    else if (e.key === "-") { e.preventDefault(); setZoomAt(ciZoom / 1.25); }
    else if (e.key === "0") { e.preventDefault(); resetZoom(); }
  });
}

async function decodeImageFile(file) {
  const origUrl = URL.createObjectURL(file);
  const img = new Image();
  try {
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error("decode-failed"));
      img.src = origUrl;
    });
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) throw new Error("empty-image");
    return { img, origUrl, w, h };
  } catch (err) {
    URL.revokeObjectURL(origUrl);
    throw err;
  }
}

function isDesktopEditable() {
  return typeof window.matchMedia === "function" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

function openInlineEditor(targetEl, { initialValue, widthCh = 7, placeholder = "", ariaLabel = "Edit value", onCommit }) {
  if (!isDesktopEditable() || !targetEl || targetEl.querySelector("input.ci-inline-input")) return;
  const prevNodes = Array.from(targetEl.childNodes);
  const inp = document.createElement("input");
  inp.type = "text";
  inp.className = "ci-inline-input";
  inp.value = String(initialValue ?? "");
  inp.placeholder = placeholder;
  inp.setAttribute("aria-label", ariaLabel);
  inp.style.width = `${Math.max(4, Math.min(14, widthCh))}ch`;

  targetEl.textContent = "";
  targetEl.appendChild(inp);
  inp.focus();
  inp.select();

  let done = false;
  const restore = () => {
    targetEl.textContent = "";
    prevNodes.forEach((n) => targetEl.appendChild(n));
  };
  const finish = (save) => {
    if (done) return;
    done = true;
    const val = inp.value;
    restore();
    if (save) onCommit(val);
  };

  inp.addEventListener("pointerdown", (e) => e.stopPropagation());
  inp.addEventListener("click", (e) => e.stopPropagation());
  inp.addEventListener("dblclick", (e) => e.stopPropagation());
  inp.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); finish(true); }
    else if (e.key === "Escape") { e.preventDefault(); finish(false); }
  });
  inp.addEventListener("blur", () => finish(true));
}

function makeEditableSpan(text, title, onDblClick) {
  const sp = document.createElement("span");
  sp.className = "ci-editable";
  sp.textContent = text;
  if (isDesktopEditable()) sp.title = title;
  sp.addEventListener("dblclick", (e) => {
    if (!isDesktopEditable()) return;
    e.preventDefault();
    e.stopPropagation();
    onDblClick(sp);
  });
  return sp;
}

function renderCanvasAt(img, w, h, isPng) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: isPng });
  if (!ctx) throw new Error("canvas-unavailable");
  if (!isPng) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);
  return { canvas, ctx };
}

async function compressItemToTargetBytes(item, targetBytes, fmt) {
  const isPng = fmt === "png";
  const isGif = fmt === "gif";
  const isPalette = isPng || isGif;
  const baseW = item.origW;
  const baseH = item.origH;
  // Balanced scale ladder from full resolution down to 12%
  const scaleFactors = isPalette
    ? [1, 0.82, 0.68, 0.55, 0.44, 0.34, 0.24, 0.15]
    : [1, 0.88, 0.78, 0.68, 0.58, 0.48, 0.38, 0.28, 0.2, 0.12];
  let bestHit = null;
  let bestScore = -1;
  let smallestAny = null;

  const scoreJpg = (f, q, size) => {
    const qNorm = Math.pow(Math.min(1, q / 0.92), 1.35);
    const lowPenalty = q < 0.35 ? 0.25 : q < 0.50 ? 0.60 : q < 0.62 ? 0.84 : q < 0.72 ? 0.95 : 1.0;
    const sizeFit = 0.85 + 0.15 * Math.min(1, size / Math.max(1, targetBytes));
    return Math.pow(f, 0.85) * qNorm * lowPenalty * sizeFit;
  };

  const scorePalette = (f, colors, isLossless, size) => {
    const cNorm = isLossless ? 1.05 : Math.pow(Math.log2(Math.max(2, colors)) / 8, 1.25);
    const lowPenalty = isLossless ? 1.0 : (colors <= 8 ? 0.25 : colors <= 16 ? 0.52 : colors <= 32 ? 0.76 : colors <= 64 ? 0.92 : 1.0);
    const sizeFit = 0.85 + 0.15 * Math.min(1, size / Math.max(1, targetBytes));
    return Math.pow(f, 0.82) * cNorm * lowPenalty * sizeFit;
  };

  const trackSmallest = (cand) => {
    if (!smallestAny || cand.blob.size < smallestAny.blob.size) {
      smallestAny = cand;
    }
  };

  const considerHit = (cand, score) => {
    if (score > bestScore) {
      bestScore = score;
      bestHit = cand;
    }
  };

  for (const f of scaleFactors) {
    // Upper-bound prune: even with ideal quality=1 & sizeFit=1, smaller scales can't beat current bestHit
    if (bestHit) {
      const upperBound = Math.pow(f, isPalette ? 0.82 : 0.85) * (isPng ? 1.05 : 1.0);
      if (upperBound < bestScore) break;
    }

    const w = Math.max(16, Math.round(baseW * f));
    const h = Math.max(16, Math.round(baseH * f));
    const pct = Math.max(5, Math.min(100, Math.round(f * 100)));
    const { canvas, ctx } = renderCanvasAt(item.img, w, h, isPalette);

    if (isPalette) {
      if (isPng) {
        const nativeBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
        if (nativeBlob) {
          const cand = { blob: nativeBlob, w, h, fmt, hit: nativeBlob.size <= targetBytes, matchedQ: 100, matchedScale: pct, matchedColors: 0 };
          trackSmallest(cand);
          if (cand.hit) {
            considerHit(cand, scorePalette(f, 256, true, nativeBlob.size));
            if (f === 1) return bestHit;
            continue;
          }
        }
      }
      const colorSteps = [256, 128, 64, 32, 16, 8, 4];
      for (const colors of colorSteps) {
        let b = null;
        try {
          b = isGif
            ? await encodeGifBlobForItem(item, ctx, w, h, colors)
            : await encodeIndexedPngBlob(ctx, w, h, colors);
        } catch (_) {}
        if (!b) continue;
        const estQ = Math.max(5, Math.min(isGif ? 100 : 99, Math.round(5 + Math.pow((colors - 4) / 252, 1 / 1.35) * (isGif ? 95 : 94))));
        const cand = { blob: b, w, h, fmt, hit: b.size <= targetBytes, matchedQ: estQ, matchedScale: pct, matchedColors: colors };
        trackSmallest(cand);
        if (cand.hit) {
          considerHit(cand, scorePalette(f, colors, false, b.size));
          if (f === 1 && colors >= 192) return bestHit;
          break;
        }
      }
    } else {
      const hi = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.96));
      if (hi && hi.size <= targetBytes) {
        const cand = { blob: hi, w, h, fmt, hit: true, matchedQ: 96, matchedScale: pct };
        trackSmallest(cand);
        considerHit(cand, scoreJpg(f, 0.96, hi.size));
        if (f === 1) return bestHit;
        continue;
      }
      const lo = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.05));
      if (!lo) continue;
      trackSmallest({ blob: lo, w, h, fmt, hit: lo.size <= targetBytes, matchedQ: 5, matchedScale: pct });
      if (lo.size > targetBytes) continue;

      let minQ = 0.05;
      let maxQ = 0.96;
      let winBlob = lo;
      let winQ = 0.05;
      for (let i = 0; i < 9; i++) {
        const midQ = (minQ + maxQ) / 2;
        const b = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", midQ));
        if (!b) break;
        if (b.size <= targetBytes) {
          winBlob = b;
          winQ = midQ;
          minQ = midQ;
        } else {
          maxQ = midQ;
        }
      }
      const matchedQ = Math.max(5, Math.min(100, Math.round(winQ * 100)));
      const cand = { blob: winBlob, w, h, fmt, hit: true, matchedQ, matchedScale: pct };
      considerHit(cand, scoreJpg(f, winQ, winBlob.size));
      // Full resolution with strong quality (>= 78) is already optimal
      if (f === 1 && winQ >= 0.78) return bestHit;
    }
  }

  const chosen = bestHit || smallestAny;
  if (!chosen) throw new Error("encode-failed");
  return chosen;
}

async function compressSingleItem(item, qVal, scalePct) {
  const fmt = resolveFmtForFile(item.file);
  const isPng = fmt === "png";
  const sameFmt = getOriginalFmt(item.file) === fmt;
  if (item.targetBytes && item.targetBytes > 0) {
    const effectiveTarget = item.origSize > 0
      ? Math.min(item.targetBytes, item.origSize)
      : item.targetBytes;
    if (sameFmt && item.origSize > 0 && item.targetBytes >= item.origSize) {
      return {
        blob: item.file,
        w: item.origW,
        h: item.origH,
        fmt,
        hit: true,
        matchedQ: Math.min(100, Math.max(5, Math.round(qVal || 80))),
        matchedScale: 100,
        keptOriginal: true
      };
    }
    const res = await compressItemToTargetBytes(item, effectiveTarget, fmt);
    if (sameFmt && item.origSize > 0 && res.blob.size >= item.origSize) {
      return {
        ...res,
        blob: item.file,
        w: item.origW,
        h: item.origH,
        keptOriginal: true
      };
    }
    return res;
  }
  const { w, h } = resolveTargetDims(item, scalePct);

  const effectiveQ = item.customQ || qVal;
  const isGif = fmt === "gif";
  const isPalette = isPng || isGif;
  const { canvas, ctx } = renderCanvasAt(item.img, w, h, isPalette);

  let blob = null;
  if (isGif) {
    const colors = qualityToPaletteColors(effectiveQ, "gif");
    blob = await encodeGifBlobForItem(item, ctx, w, h, colors);
  } else if (isPng) {
    const colors = qualityToPngColors(effectiveQ);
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
    const q = Math.max(0.05, Math.min(0.96, effectiveQ / 100));
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", q));
  }
  if (!blob) throw new Error("encode-failed");
  const sameDims = w === item.origW && h === item.origH;
  let keptOriginal = false;
  if (sameFmt && blob.size > item.origSize) {
    if (sameDims) {
      blob = item.file;
      keptOriginal = true;
    } else if (!isPalette) {
      // Auto-fit JPG quality at the exact requested resolution so output never exceeds original size
      const maxQ = Math.max(0.05, Math.min(0.96, effectiveQ / 100));
      let loQ = 0.05;
      let hiQ = maxQ;
      const loBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", loQ));
      if (loBlob) {
        let bestFit = loBlob;
        if (loBlob.size <= item.origSize) {
          for (let i = 0; i < 9; i++) {
            const midQ = (loQ + hiQ) / 2;
            const mb = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", midQ));
            if (!mb) break;
            if (mb.size <= item.origSize) {
              bestFit = mb;
              loQ = midQ;
            } else {
              hiQ = midQ;
            }
          }
        }
        blob = bestFit;
      }
    } else {
      // Auto-step down PNG / GIF palette colors at the exact requested resolution so output never exceeds original size
      const curColors = qualityToPaletteColors(effectiveQ, isGif ? "gif" : "png") || 256;
      const colorSteps = [256, 192, 128, 96, 64, 48, 32, 24, 16, 8, 4].filter((c) => c < curColors);
      for (const c of colorSteps) {
        let cb = null;
        try {
          cb = isGif
            ? await encodeGifBlobForItem(item, ctx, w, h, c)
            : await encodeIndexedPngBlob(ctx, w, h, c);
        } catch (_) {}
        if (!cb) continue;
        if (cb.size < blob.size) blob = cb;
        if (blob.size <= item.origSize) break;
      }
    }
  } else if (sameFmt && sameDims && blob.size === item.origSize) {
    blob = item.file;
    keptOriginal = true;
  }
  return { blob, w, h, fmt, keptOriginal };
}

function syncUiToTargetMatch(item, res) {
  if (!res || !res.matchedQ || !item || !item.targetBytes) return;
  if (ciQuality) {
    ciQuality.value = String(res.matchedQ);
    syncSliderFill(ciQuality);
  }
  const optScale = res.matchedScale || Math.max(5, Math.min(100, Math.round((res.w / Math.max(1, item.origW)) * 100)));
  if (ciScale) {
    ciScale.value = String(optScale);
    if (ciScaleText) ciScaleText.textContent = String(optScale);
    syncSliderFill(ciScale);
  }
  ciResPreset = matchPresetForScale(optScale);
  ciCustomResW = res.w;
  ciCustomResH = res.h;
  if (ciCustomW) ciCustomW.value = String(res.w);
  if (ciCustomH) ciCustomH.value = String(res.h);
  syncResUI();
  syncQualityLabel();
  saveCiSettings({
    quality: res.matchedQ,
    scale: optScale,
    resPreset: ciResPreset,
    customResW: res.w,
    customResH: res.h
  });
}

async function recompressOneItem(item, msgAfter = "") {
  if (!item) return;
  const mySeq = ++ciSeq;
  const qVal = Number(ciQuality.value) || 80;
  const scalePct = Number(ciScale.value) || 100;
  item.isLoading = true;
  if (ciItems.length === 1 && ciLiveState) ciLiveState.textContent = "Updating...";
  else renderBatchView();
  try {
    const res = await compressSingleItem(item, qVal, scalePct);
    if (mySeq !== ciSeq) return;
    const oldUrl = item.outUrl;
    const nextUrl = URL.createObjectURL(res.blob);
    item.outBlob = res.blob;
    item.outW = res.w;
    item.outH = res.h;
    item.outFmt = res.fmt;
    item.keptOriginal = Boolean(res.keptOriginal);
    item.outUrl = nextUrl;
    item.isLoading = false;
    if (ciItems.length === 1) {
      ciOutBlob = res.blob;
      ciCompUrl = nextUrl;
      if (res.matchedQ && item.targetBytes) {
        syncUiToTargetMatch(item, res);
      }
      if (ciCompImg) {
        ciCompImg.onload = () => {
          if (oldUrl && oldUrl.startsWith("blob:")) URL.revokeObjectURL(oldUrl);
        };
        ciCompImg.src = nextUrl;
      }
      updateSingleReadout(item);
      if (res.keptOriginal && item.targetBytes) {
        ciStatusSet(msgAfter || `Max size is original (${formatBytes(item.origSize)})`, "loading");
      } else if (res.matchedQ && item.targetBytes) {
        const pct = res.matchedScale || Math.round((res.w / Math.max(1, item.origW)) * 100);
        ciStatusSet(
          res.hit
            ? `Fitted to ${formatBytes(item.targetBytes)} · Q${res.matchedQ} · ${pct}%`
            : `Closest to ${formatBytes(item.targetBytes)}: ${formatBytes(res.blob.size)}`,
          res.hit ? "success" : "error"
        );
      } else if (msgAfter) {
        ciStatusSet(msgAfter, "success");
      }
    } else {
      if (oldUrl && oldUrl.startsWith("blob:")) URL.revokeObjectURL(oldUrl);
      renderBatchView();
      if (res.matchedQ && item.targetBytes) {
        const pct = res.matchedScale || Math.round((res.w / Math.max(1, item.origW)) * 100);
        ciStatusSet(
          `${getCleanBaseName(item.name)}: ${formatBytes(res.blob.size)} · Q${res.matchedQ} · ${pct}%`,
          res.hit ? "success" : "error"
        );
      } else if (msgAfter) {
        ciStatusSet(msgAfter, "success");
      }
    }
  } catch (_) {
    item.isLoading = false;
    if (ciItems.length > 1) renderBatchView();
    ciStatusSet("Could not apply custom setting.", "error");
  }
}

function appendEditableDims(container, item) {
  const wVal = item.outW || item.origW;
  const hVal = item.outH || item.origH;
  container.appendChild(makeEditableSpan(String(wVal), "Double-click to edit width (px)", (sp) => editItemDimensionPart(item, "w", sp)));
  container.appendChild(document.createTextNode("×"));
  container.appendChild(makeEditableSpan(String(hVal), "Double-click to edit height (px)", (sp) => editItemDimensionPart(item, "h", sp)));
}

function appendEditableSize(container, item) {
  const bytes = item.outBlob ? item.outBlob.size : 0;
  const autoMB = bytes >= 1024 * 1024;
  const unit = (item.sizeUnit === "MB" || item.sizeUnit === "KB")
    ? item.sizeUnit
    : (autoMB ? "MB" : "KB");
  const isMB = unit === "MB";
  const numStr = isMB ? (bytes / (1024 * 1024)).toFixed(2) : (bytes / 1024).toFixed(1);

  container.appendChild(makeEditableSpan(numStr, `Double-click to set target size (${unit})`, (sp) => editItemTargetSize(item, unit, sp)));
  container.appendChild(document.createTextNode(" "));

  const unitEl = document.createElement("span");
  unitEl.className = "ci-unit-toggle";
  unitEl.textContent = unit;
  unitEl.title = `Click to switch between KB and MB`;
  unitEl.setAttribute("role", "button");
  unitEl.setAttribute("tabindex", "0");
  unitEl.setAttribute("aria-label", `Unit: ${unit}. Click to switch to ${isMB ? "KB" : "MB"}`);
  const toggleUnit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    item.sizeUnit = isMB ? "KB" : "MB";
    if (ciItems.length === 1) updateSingleReadout(item);
    else renderBatchView();
  };
  unitEl.addEventListener("pointerdown", (e) => e.stopPropagation());
  unitEl.addEventListener("dblclick", (e) => { e.preventDefault(); e.stopPropagation(); });
  unitEl.addEventListener("click", toggleUnit);
  unitEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") toggleUnit(e);
  });
  container.appendChild(unitEl);
}

function editItemDimensionPart(item, axis, spanEl) {
  const current = axis === "w" ? (item.outW || item.origW) : (item.outH || item.origH);
  openInlineEditor(spanEl, {
    initialValue: String(current),
    widthCh: Math.max(4, String(current).length + 1),
    placeholder: axis === "w" ? "Width" : "Height",
    ariaLabel: axis === "w" ? "Edit output width in pixels" : "Edit output height in pixels",
    onCommit: (val) => {
      const s = String(val || "").trim().toLowerCase();
      if (!s || s === "reset" || s === "auto") {
        item.customW = null;
        item.customH = null;
        void recompressOneItem(item, "Dimensions reset to scale.");
        return;
      }
      const num = parseInt(s.replace(/[^\d]/g, ""), 10);
      if (!Number.isFinite(num) || num <= 0) return;
      const clamped = Math.max(16, Math.min(12000, num));
      const ratio = item.origH > 0 ? item.origW / item.origH : 1;
      if (axis === "w") {
        item.customW = clamped;
        item.customH = Math.max(16, Math.min(12000, Math.round(clamped / ratio)));
      } else {
        item.customH = clamped;
        item.customW = Math.max(16, Math.min(12000, Math.round(clamped * ratio)));
      }
      item.targetBytes = null;
      void recompressOneItem(item, `Resized to ${item.customW}×${item.customH}.`);
    }
  });
}

function editItemTargetSize(item, unit, spanEl) {
  const bytes = item.outBlob ? item.outBlob.size : 0;
  const isMB = unit === "MB";
  const curNum = isMB ? (bytes / (1024 * 1024)).toFixed(2) : (bytes / 1024).toFixed(1);
  openInlineEditor(spanEl, {
    initialValue: curNum,
    widthCh: Math.max(4, curNum.length + 1),
    placeholder: isMB ? "e.g. 0.5" : "e.g. 500",
    ariaLabel: `Edit target file size in ${unit}`,
    onCommit: (val) => {
      const s = String(val || "").trim().toLowerCase();
      if (!s || s === "reset" || s === "auto") {
        item.targetBytes = null;
        void recompressOneItem(item, "Target size cleared.");
        return;
      }
      const m = s.match(/^(\d+(?:\.\d+)?)/);
      if (!m) return;
      const num = parseFloat(m[1]);
      if (!Number.isFinite(num) || num <= 0) return;
      const mult = isMB ? 1024 * 1024 : 1024;
      const requested = Math.max(1024, Math.round(num * mult));
      const capped = item.origSize > 0 && requested >= item.origSize;
      item.targetBytes = capped ? item.origSize : requested;
      void recompressOneItem(item, capped ? `Max size is original (${formatBytes(item.origSize)})` : "");
    }
  });
}

function downloadSingleItem(item) {
  if (!item?.outBlob) return;
  const ext = item.outFmt === "png" ? "png" : (item.outFmt === "gif" ? "gif" : "jpg");
  const baseName = getCleanBaseName(item.name);
  const url = URL.createObjectURL(item.outBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${baseName}-compressed.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function getDosDateTime(d = new Date()) {
  const year = Math.max(1980, d.getFullYear());
  return {
    dosDate: ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
    dosTime: (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2)
  };
}

function buildZipBlob(entries) {
  const enc = new TextEncoder();
  const { dosDate, dosTime } = getDosDateTime();
  const locals = [];
  const centrals = [];
  let offset = 0;
  entries.forEach(({ name, data }) => {
    const nameBytes = enc.encode(name);
    const crc = crc32(data);
    const size = data.byteLength;

    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034B50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lh.set(nameBytes, 30);
    locals.push(lh, data);

    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014B50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    centrals.push(ch);

    offset += lh.byteLength + size;
  });
  const cdSize = centrals.reduce((s, c) => s + c.byteLength, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054B50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  return new Blob([...locals, ...centrals, eocd], { type: "application/zip" });
}

async function downloadAllAsZip() {
  const ready = ciItems.filter((it) => Boolean(it.outBlob));
  if (!ready.length || ciZipping) return;
  ciZipping = true;
  if (ciDownloadZipBtn) ciDownloadZipBtn.disabled = true;
  if (ciDownloadBtn) ciDownloadBtn.disabled = true;
  ciStatusSet(`Creating ZIP with ${ready.length} image(s)...`);
  try {
    const used = new Map();
    const entries = [];
    for (const it of ready) {
      const rawBase = getCleanBaseName(it.name);
      const ext = it.outFmt === "png" ? "png" : (it.outFmt === "gif" ? "gif" : "jpg");
      const key = `${rawBase.toLowerCase()}.${ext}`;
      const count = (used.get(key) || 0) + 1;
      used.set(key, count);
      const filename = count === 1 ? `${rawBase}-compressed.${ext}` : `${rawBase}-compressed (${count}).${ext}`;
      entries.push({ name: filename, data: new Uint8Array(await it.outBlob.arrayBuffer()) });
    }
    const zipBlob = buildZipBlob(entries);
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `compressed-images-${ready.length}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    ciStatusSet(`Downloaded ZIP (${ready.length} images, ${formatBytes(zipBlob.size)}).`, "success");
  } catch (_) {
    ciStatusSet("Could not create ZIP file. Try downloading individually.", "error");
  } finally {
    ciZipping = false;
    if (ciDownloadZipBtn) ciDownloadZipBtn.disabled = false;
    if (ciDownloadBtn) ciDownloadBtn.disabled = false;
  }
}

function renderBatchView() {
  if (!ciBatchWrap || !ciBatchGrid) return;
  const count = ciItems.length;
  if (count <= 1) {
    ciBatchGrid.innerHTML = "";
    return;
  }
  const totalIn = ciItems.reduce((s, it) => s + (it.origSize || 0), 0);
  const ready = ciItems.filter((it) => Boolean(it.outBlob));
  const totalOut = ready.reduce((s, it) => s + (it.outBlob.size || 0), 0);
  if (ciBatchTitle) ciBatchTitle.textContent = `${count} Images`;
  if (ciBatchSummary) {
    if (ready.length === count && totalIn > 0) {
      const diffPct = ((totalIn - totalOut) / totalIn) * 100;
      const badge = diffPct >= 0
        ? `<span class="cmp-saved">Saved ${diffPct.toFixed(1)}%</span>`
        : `<span class="cmp-larger">+${Math.abs(diffPct).toFixed(1)}% larger</span>`;
      ciBatchSummary.innerHTML = `<span>${formatBytes(totalIn)} → ${formatBytes(totalOut)}</span> · ${badge}`;
    } else {
      ciBatchSummary.textContent = `Compressing ${ready.length}/${count}...`;
    }
  }
  if (ciDownloadBtn) {
    ciDownloadBtn.classList.remove("hidden");
    ciDownloadBtn.disabled = ready.length === 0 || ciZipping;
    ciDownloadBtn.textContent = `Download All (${ready.length})`;
  }
  if (ciDownloadZipBtn) {
    ciDownloadZipBtn.disabled = ready.length === 0 || ciZipping;
  }

  ciBatchGrid.innerHTML = "";
  ciItems.forEach((it) => {
    const card = document.createElement("div");
    card.className = `ci-item-card${it.isLoading ? " is-loading" : ""}`;

    const outFmtResolved = it.outFmt || resolveFmtForFile(it.file);
    const thumb = document.createElement("div");
    thumb.className = `ci-item-thumb${outFmtResolved === "png" || outFmtResolved === "gif" ? " is-checker" : ""}`;
    if (it.outUrl || it.origUrl) {
      const img = document.createElement("img");
      img.src = it.outUrl || it.origUrl;
      img.alt = it.name;
      thumb.appendChild(img);
    }

    const body = document.createElement("div");
    body.className = "ci-item-body";

    const name = document.createElement("div");
    name.className = "ci-item-name";
    name.textContent = it.name;
    name.title = it.name;

    const info = document.createElement("div");
    info.className = "ci-item-info";
    if (it.outBlob) {
      const diffPct = ((it.origSize - it.outBlob.size) / it.origSize) * 100;
      const fmtLabel = (it.outFmt || "jpg").toUpperCase();
      const line1 = document.createElement("span");
      line1.appendChild(document.createTextNode(`${fmtLabel} · `));
      appendEditableDims(line1, it);

      const line2 = document.createElement("span");
      line2.appendChild(document.createTextNode(`${formatBytes(it.origSize)} → `));
      appendEditableSize(line2, it);
      line2.appendChild(document.createTextNode(" "));
      const deltaSpan = document.createElement("span");
      if (it.keptOriginal) {
        deltaSpan.className = "cmp-kept";
        deltaSpan.textContent = "Original kept";
      } else {
        deltaSpan.className = diffPct >= 0 ? "cmp-saved" : "cmp-larger";
        deltaSpan.textContent = diffPct >= 0 ? `-${diffPct.toFixed(1)}%` : `+${Math.abs(diffPct).toFixed(1)}%`;
      }
      line2.appendChild(deltaSpan);

      info.appendChild(line1);
      info.appendChild(line2);
    } else {
      info.textContent = it.isLoading ? "Compressing..." : `${it.origW}×${it.origH} · ${formatBytes(it.origSize)}`;
    }

    const actions = document.createElement("div");
    actions.className = "ci-item-actions";

    const dlBtn = document.createElement("button");
    dlBtn.type = "button";
    dlBtn.className = "ci-mini-btn is-primary";
    dlBtn.textContent = it.isLoading && !it.outBlob ? "Working..." : "Download";
    dlBtn.disabled = !it.outBlob || it.isLoading;
    dlBtn.addEventListener("click", () => downloadSingleItem(it));

    const rmBtn = document.createElement("button");
    rmBtn.type = "button";
    rmBtn.className = "ci-mini-btn";
    rmBtn.textContent = "Remove";
    rmBtn.addEventListener("click", () => removeItem(it.id));

    actions.appendChild(dlBtn);
    actions.appendChild(rmBtn);
    body.appendChild(name);
    body.appendChild(info);
    body.appendChild(actions);
    card.appendChild(thumb);
    card.appendChild(body);
    ciBatchGrid.appendChild(card);
  });

  const addTile = document.createElement("label");
  addTile.setAttribute("for", "ciAddFile");
  addTile.className = "ci-add-tile";
  addTile.setAttribute("aria-label", "Add more images");
  addTile.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg><span class="ci-add-tile-title">Add More Images</span><span class="ci-add-tile-sub">Tap or drop files</span>`;
  ciBatchGrid.appendChild(addTile);
}

function revokeItemUrls(it) {
  if (!it) return;
  if (it.origUrl && it.origUrl.startsWith("blob:")) URL.revokeObjectURL(it.origUrl);
  if (it.outUrl && it.outUrl.startsWith("blob:")) URL.revokeObjectURL(it.outUrl);
}

function removeItem(id) {
  const target = ciItems.find((x) => x.id === id);
  if (!target) return;
  revokeItemUrls(target);
  ciItems = ciItems.filter((x) => x.id !== id);
  if (ciItems.length === 0) {
    clearAll();
  } else if (ciItems.length === 1) {
    enterSingleMode(ciItems[0]);
  } else {
    syncFormatUI();
    syncLoadedVisibility(true);
    renderBatchView();
  }
}

function enterSingleMode(it) {
  ciFileObj = it.file;
  ciImage = it.img;
  ciOutBlob = it.outBlob;
  ciCompUrl = it.outUrl || "";
  if (ciOrigImg) ciOrigImg.src = it.origUrl;
  if (ciCompImg) ciCompImg.src = it.outUrl || it.origUrl;
  if (ciOrigBadge) ciOrigBadge.textContent = `Original · ${formatBytes(it.origSize)}`;
  syncLoadedVisibility(true);
  syncFormatUI();
  ciZoom = 1;
  ciPanX = 0;
  ciPanY = 0;
  applySplit(50);
  sizeStageToImage();
  if (it.outBlob) {
    updateSingleReadout(it);
    if (ciDownloadBtn) {
      ciDownloadBtn.disabled = false;
      ciDownloadBtn.classList.remove("hidden");
    }
  } else {
    void runCompress(false);
  }
}

function updateSingleReadout(it) {
  if (!it || !it.outBlob) return;
  const fmt = it.outFmt || resolveFmtForFile(it.file);
  const isPng = fmt === "png";
  const qVal = Number(ciQuality.value) || 80;
  const origSize = it.origSize;
  const diffPct = ((origSize - it.outBlob.size) / origSize) * 100;
  if (ciOrigBadge) ciOrigBadge.textContent = `Original · ${formatBytes(origSize)}`;
  if (ciCompBadge) {
    ciCompBadge.textContent = "";
    ciCompBadge.appendChild(document.createTextNode(`${fmt.toUpperCase()} · `));
    appendEditableSize(ciCompBadge, it);
  }
  if (ciStats) {
    ciStats.textContent = "";
    const dimRow = document.createElement("span");
    const origDim = document.createElement("span");
    origDim.className = "cmp-dim-orig";
    origDim.textContent = `${it.origW}×${it.origH}`;
    const arrow = document.createElement("span");
    arrow.className = "cmp-dim-arrow";
    arrow.textContent = "→";
    dimRow.appendChild(origDim);
    dimRow.appendChild(arrow);
    appendEditableDims(dimRow, it);
    const deltaEl = document.createElement("span");
    if (it.keptOriginal) {
      deltaEl.className = "cmp-kept";
      deltaEl.textContent = "Original kept";
    } else {
      deltaEl.className = diffPct >= 0 ? "cmp-saved" : "cmp-larger";
      deltaEl.textContent = diffPct >= 0 ? `Saved ${diffPct.toFixed(1)}%` : `+${Math.abs(diffPct).toFixed(1)}% larger`;
    }
    ciStats.appendChild(dimRow);
    ciStats.appendChild(deltaEl);
  }
  if (ciMeta) {
    ciMeta.textContent = "";
  }
  if (ciLiveState) {
    if (fmt === "gif") {
      const colors = qualityToPaletteColors(qVal, "gif");
      ciLiveState.textContent = `GIF · ${colors} colors · ${ciScaleText?.textContent || ciScale.value}%`;
    } else if (isPng) {
      const colors = qualityToPngColors(qVal);
      ciLiveState.textContent = colors === 0
        ? `PNG · Lossless · ${ciScaleText?.textContent || ciScale.value}%`
        : `PNG · ${colors} colors · ${ciScaleText?.textContent || ciScale.value}%`;
    } else {
      ciLiveState.textContent = `JPG · Q${qVal} · ${ciScaleText?.textContent || ciScale.value}%`;
    }
  }
}

async function runCompress(showSuccessMsg = false) {
  syncFormatUI();
  if (!ciItems.length) {
    if (showSuccessMsg) ciStatusSet("Load an image first.", "error");
    return;
  }

  const mySeq = ++ciSeq;
  const qVal = Number(ciQuality.value) || 80;
  const scalePct = Number(ciScale.value) || 100;

  if (ciItems.length === 1) {
    const it = ciItems[0];
    if (ciLiveState) ciLiveState.textContent = "Updating...";
    try {
      const res = await compressSingleItem(it, qVal, scalePct);
      if (mySeq !== ciSeq) return;
      const oldUrl = it.outUrl;
      const nextUrl = URL.createObjectURL(res.blob);
      it.outBlob = res.blob;
      it.outW = res.w;
      it.outH = res.h;
      it.outFmt = res.fmt;
      it.keptOriginal = Boolean(res.keptOriginal);
      it.outUrl = nextUrl;
      it.isLoading = false;
      ciOutBlob = res.blob;
      ciCompUrl = nextUrl;
      if (res.matchedQ && it.targetBytes) {
        syncUiToTargetMatch(it, res);
      }
      if (ciActions) ciActions.classList.remove("hidden");
      if (ciDownloadBtn) {
        ciDownloadBtn.disabled = false;
        ciDownloadBtn.classList.remove("hidden");
      }
      if (ciCompImg) {
        ciCompImg.onload = () => {
          if (oldUrl && oldUrl.startsWith("blob:")) URL.revokeObjectURL(oldUrl);
        };
        ciCompImg.src = nextUrl;
      }
      updateSingleReadout(it);
      if (res.matchedQ && it.targetBytes) {
        const pct = res.matchedScale || Math.round((res.w / Math.max(1, it.origW)) * 100);
        ciStatusSet(
          res.hit
            ? `Fitted to ${formatBytes(it.targetBytes)} · Q${res.matchedQ} · ${pct}%`
            : `Closest to ${formatBytes(it.targetBytes)}: ${formatBytes(res.blob.size)}`,
          res.hit ? "success" : "error"
        );
      } else if (showSuccessMsg) {
        ciStatusSet(`${res.fmt.toUpperCase()} compression complete.`, "success");
      }
    } catch (_) {
      if (mySeq !== ciSeq) return;
      if (ciLiveState) ciLiveState.textContent = "Error";
      ciStatusSet("Failed to compress image.", "error");
    }
    return;
  }

  // Batch mode (2+ images)
  if (ciMeta) ciMeta.textContent = "";
  ciItems.forEach((it) => { it.isLoading = true; });
  renderBatchView();
  let done = 0;
  for (const it of ciItems) {
    if (mySeq !== ciSeq) return;
    try {
      const res = await compressSingleItem(it, qVal, scalePct);
      if (mySeq !== ciSeq) return;
      if (it.outUrl && it.outUrl.startsWith("blob:")) URL.revokeObjectURL(it.outUrl);
      it.outBlob = res.blob;
      it.outW = res.w;
      it.outH = res.h;
      it.outFmt = res.fmt;
      it.keptOriginal = Boolean(res.keptOriginal);
      it.outUrl = URL.createObjectURL(res.blob);
      done++;
    } catch (_) {}
    it.isLoading = false;
    renderBatchView();
  }
  if (mySeq !== ciSeq) return;
  syncFormatUI();
  renderBatchView();
  if (showSuccessMsg) ciStatusSet(`Compressed ${done} images.`, "success");
}

function scheduleCompress() {
  if (!ciItems.length) return;
  if (ciTimer) clearTimeout(ciTimer);
  const hasPalette = ciItems.some((it) => {
    const f = resolveFmtForFile(it.file);
    return f === "png" || f === "gif";
  });
  const delay = ciItems.length > 1 ? (hasPalette ? 260 : 140) : (hasPalette ? 180 : 100);
  ciTimer = setTimeout(() => runCompress(false), delay);
}

const CI_SETTINGS_KEY = "pwt_ci_settings_v1";

function loadCiSettings() {
  try {
    const raw = localStorage.getItem(CI_SETTINGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (_) {
    return {};
  }
}

function saveCiSettings(patch) {
  try {
    const cur = loadCiSettings();
    Object.assign(cur, patch);
    localStorage.setItem(CI_SETTINGS_KEY, JSON.stringify(cur));
  } catch (_) {}
}

function syncSliderFill(el) {
  if (!el) return;
  const min = Number(el.min) || 0;
  const max = Number(el.max) || 100;
  const val = Number(el.value) || min;
  const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
  el.style.setProperty("--progress", `${pct}%`);
}

function applySavedSettings() {
  const saved = loadCiSettings();
  if (saved.format === "auto" || saved.format === "jpg" || saved.format === "png" || saved.format === "gif") {
    ciFormatPref = saved.format;
  }
  if (ciQuality && Number.isFinite(Number(saved.quality))) {
    const q = Math.max(5, Math.min(100, Math.round(Number(saved.quality))));
    ciQuality.value = String(q);
    syncSliderFill(ciQuality);
  }
  if (ciScale && Number.isFinite(Number(saved.scale))) {
    const sc = Math.max(5, Math.min(100, Math.round(Number(saved.scale))));
    ciScale.value = String(sc);
    if (ciScaleText) ciScaleText.textContent = String(sc);
    syncSliderFill(ciScale);
  }
  if (saved.resPreset && (saved.resPreset === "orig" || saved.resPreset === "custom" || CI_RES_PRESETS[saved.resPreset])) {
    ciResPreset = saved.resPreset;
  }
  if (Number.isFinite(Number(saved.customResW)) && Number(saved.customResW) >= 16) {
    ciCustomResW = Math.min(12000, Math.round(Number(saved.customResW)));
    if (ciCustomW) ciCustomW.value = String(ciCustomResW);
  }
  if (Number.isFinite(Number(saved.customResH)) && Number(saved.customResH) >= 16) {
    ciCustomResH = Math.min(12000, Math.round(Number(saved.customResH)));
    if (ciCustomH) ciCustomH.value = String(ciCustomResH);
  }
  syncResUI();
}

function getRefDims() {
  const ref = ciItems[0];
  if (ref && ref.origW > 0 && ref.origH > 0) return { w: ref.origW, h: ref.origH };
  return { w: 3840, h: 2160 };
}

function syncScaleFromPreset() {
  if (!ciScale) return;
  const ref = getRefDims();
  let pct = 100;
  if (ciResPreset === "orig") {
    pct = 100;
  } else if (ciResPreset === "custom") {
    if (ciCustomResW && ciCustomResH) {
      pct = Math.round(Math.min(ciCustomResW / ref.w, ciCustomResH / ref.h) * 100);
    } else if (ciCustomResW) {
      pct = Math.round((ciCustomResW / ref.w) * 100);
    } else if (ciCustomResH) {
      pct = Math.round((ciCustomResH / ref.h) * 100);
    } else {
      pct = Number(ciScale.value) || 100;
    }
  } else if (CI_RES_PRESETS[ciResPreset]) {
    const box = getOrientedPresetBox(CI_RES_PRESETS[ciResPreset], ref.w, ref.h);
    pct = Math.round(Math.min(box.w / ref.w, box.h / ref.h) * 100);
  }
  const sliderVal = Math.max(5, Math.min(100, pct));
  ciScale.value = String(sliderVal);
  if (ciScaleText) ciScaleText.textContent = String(Math.max(1, pct));
  syncSliderFill(ciScale);
  syncResUI();
  syncResInputsFromState();
  saveCiSettings({ scale: sliderVal });
}

function matchPresetForScale(pct) {
  if (pct >= 100) return "orig";
  const ref = getRefDims();
  const tw = Math.round((ref.w * pct) / 100);
  const th = Math.round((ref.h * pct) / 100);
  const keys = ["720", "1080", "1440", "2160"];
  for (const k of keys) {
    const box = getOrientedPresetBox(CI_RES_PRESETS[k], ref.w, ref.h);
    const pf = Math.min(1, box.w / ref.w, box.h / ref.h);
    const pw = Math.round(ref.w * pf);
    const ph = Math.round(ref.h * pf);
    if (pf < 0.99 && Math.abs(tw - pw) <= 24 && Math.abs(th - ph) <= 16) {
      return k;
    }
  }
  return "custom";
}

ciResBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    ciResPreset = btn.dataset.ciRes || "orig";
    if (ciResPreset === "custom" && !ciCustomResW && !ciCustomResH) {
      const ref = getRefDims();
      const sc = (Number(ciScale?.value) || 100) / 100;
      ciCustomResW = Math.max(16, Math.round(ref.w * sc));
      ciCustomResH = Math.max(16, Math.round(ref.h * sc));
      if (ciCustomW) ciCustomW.value = String(ciCustomResW);
      if (ciCustomH) ciCustomH.value = String(ciCustomResH);
    }
    syncResUI();
    syncScaleFromPreset();
    saveCiSettings({ resPreset: ciResPreset, customResW: ciCustomResW, customResH: ciCustomResH });
    ciItems.forEach((it) => { it.customW = null; it.customH = null; });
    scheduleCompress();
  });
});

function handleCustomResInput() {
  const wVal = parseInt(ciCustomW?.value || "", 10);
  const hVal = parseInt(ciCustomH?.value || "", 10);
  ciCustomResW = Number.isFinite(wVal) && wVal >= 16 ? Math.min(12000, wVal) : null;
  ciCustomResH = Number.isFinite(hVal) && hVal >= 16 ? Math.min(12000, hVal) : null;
  ciResPreset = "custom";
  syncResUI();
  syncScaleFromPreset();
  saveCiSettings({ resPreset: "custom", customResW: ciCustomResW, customResH: ciCustomResH });
  ciItems.forEach((it) => { it.customW = null; it.customH = null; });
  scheduleCompress();
}
if (ciCustomW) ciCustomW.addEventListener("input", handleCustomResInput);
if (ciCustomH) ciCustomH.addEventListener("input", handleCustomResInput);

ciFmtBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    ciFormatPref = btn.dataset.ciFmt || "auto";
    saveCiSettings({ format: ciFormatPref });
    syncFormatUI();
    scheduleCompress();
  });
});

ciQuality.addEventListener("input", () => {
  ciItems.forEach((it) => { it.targetBytes = null; it.customQ = null; });
  saveCiSettings({ quality: Number(ciQuality.value) || 80 });
  syncQualityLabel();
  scheduleCompress();
});
ciScale.addEventListener("input", () => {
  const sc = Number(ciScale.value) || 100;
  ciItems.forEach((it) => { it.customW = null; it.customH = null; });
  if (ciScaleText) ciScaleText.textContent = String(sc);
  syncSliderFill(ciScale);

  const matched = matchPresetForScale(sc);
  ciResPreset = matched;
  if (matched === "custom") {
    const ref = getRefDims();
    ciCustomResW = Math.max(16, Math.round((ref.w * sc) / 100));
    ciCustomResH = Math.max(16, Math.round((ref.h * sc) / 100));
  }
  syncResUI();
  syncResInputsFromState();
  saveCiSettings({ scale: sc, resPreset: ciResPreset, customResW: ciCustomResW, customResH: ciCustomResH });
  scheduleCompress();
});

// Desktop-only double-click inline editing on Quality & Scale labels
if (ciQualityText) {
  ciQualityText.classList.add("ci-editable");
  if (isDesktopEditable()) ciQualityText.title = "Double-click to type quality (5–100)";
  ciQualityText.addEventListener("dblclick", (e) => {
    if (!isDesktopEditable()) return;
    e.preventDefault();
    e.stopPropagation();
    openInlineEditor(ciQualityText, {
      initialValue: ciQuality.value,
      widthCh: 5,
      placeholder: "5–100",
      ariaLabel: "Edit quality (5 to 100)",
      onCommit: (val) => {
        const num = parseInt(String(val || "").replace(/[^\d]/g, ""), 10);
        if (!Number.isFinite(num)) { syncQualityLabel(); return; }
        const clamped = Math.max(5, Math.min(100, num));
        ciQuality.value = String(clamped);
        ciQuality.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });
  });
}
if (ciScaleText) {
  ciScaleText.classList.add("ci-editable");
  if (isDesktopEditable()) ciScaleText.title = "Double-click to type scale (5–100%)";
  ciScaleText.addEventListener("dblclick", (e) => {
    if (!isDesktopEditable()) return;
    e.preventDefault();
    e.stopPropagation();
    openInlineEditor(ciScaleText, {
      initialValue: ciScale.value,
      widthCh: 5,
      placeholder: "5–100",
      ariaLabel: "Edit scale percentage (5 to 100)",
      onCommit: (val) => {
        const num = parseInt(String(val || "").replace(/[^\d]/g, ""), 10);
        if (!Number.isFinite(num)) { ciScaleText.textContent = String(ciScale.value); return; }
        const clamped = Math.max(5, Math.min(100, num));
        ciScale.value = String(clamped);
        ciScale.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });
  });
}

function clearAll() {
  ciSeq++;
  if (ciTimer) { clearTimeout(ciTimer); ciTimer = null; }
  ciItems.forEach(revokeItemUrls);
  ciItems = [];
  ciImage = null;
  ciFileObj = null;
  ciOutBlob = null;
  ciCompUrl = "";
  if (ciFile) ciFile.value = "";
  if (ciAddFile) ciAddFile.value = "";
  if (ciOrigImg) ciOrigImg.removeAttribute("src");
  if (ciCompImg) ciCompImg.removeAttribute("src");
  if (ciBatchGrid) ciBatchGrid.innerHTML = "";
  if (ciStats) ciStats.innerHTML = "";
  if (ciMeta) ciMeta.textContent = "";
  ciStatusSet("");
  resetZoom();
  syncLoadedVisibility(false);
  syncFormatUI();
}

async function addFiles(fileList, append = false) {
  const incoming = Array.from(fileList || []).filter(isSupportedImageFile);
  if (!incoming.length) {
    ciStatusSet("Please choose JPG, PNG, or image files.", "error");
    return;
  }
  if (!append) {
    ciSeq++;
    if (ciTimer) { clearTimeout(ciTimer); ciTimer = null; }
    ciItems.forEach(revokeItemUrls);
    ciItems = [];
  }
  if (ciDownloadBtn) ciDownloadBtn.disabled = true;

  let added = 0;
  let failed = 0;
  for (const file of incoming) {
    try {
      const dec = await decodeImageFile(file);
      const entry = {
        id: ciNextId++,
        file,
        name: file.name || "image.jpg",
        origSize: file.size || 0,
        origUrl: dec.origUrl,
        img: dec.img,
        origW: dec.w,
        origH: dec.h,
        outW: dec.w,
        outH: dec.h,
        outBlob: null,
        outUrl: "",
        outFmt: resolveFmtForFile(file),
        customW: null,
        customH: null,
        targetBytes: null,
        isLoading: true
      };
      ciItems.push(entry);
      added++;
    } catch (_) {
      failed++;
    }
  }

  if (!ciItems.length) {
    ciStatusSet("Could not decode the selected image file(s).", "error");
    syncLoadedVisibility(false);
    return;
  }

  syncFormatUI();
  syncScaleFromPreset();
  syncLoadedVisibility(true);

  if (ciItems.length === 1) {
    const it = ciItems[0];
    enterSingleMode(it);
    ciStatusSet("");
  } else {
    ciStatusSet(failed ? `Loaded ${ciItems.length} images (${failed} skipped).` : `Compressing ${ciItems.length} images...`);
    renderBatchView();
    await runCompress(false);
    ciStatusSet(failed ? `Compressed ${added} image(s); ${failed} could not be decoded.` : `Ready: ${ciItems.length} images compressed.`, failed ? "error" : "success");
  }
}

ciDrop.addEventListener("click", () => { if (ciFile) ciFile.value = ""; ciFile.click(); });
ciDrop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (ciFile) ciFile.value = ""; ciFile.click(); } });
[ciDrop, ciPreviewWrap, ciBatchWrap].filter(Boolean).forEach((target) => {
  ["dragenter", "dragover"].forEach((n) => target.addEventListener(n, (e) => { e.preventDefault(); target.classList.add("is-dragover"); }));
  ["dragleave", "dragend", "drop"].forEach((n) => target.addEventListener(n, (e) => { e.preventDefault(); target.classList.remove("is-dragover"); }));
  target.addEventListener("drop", (e) => {
    const append = target !== ciDrop && ciItems.length > 0;
    void addFiles(e.dataTransfer?.files, append);
  });
});
if (ciChangeBtn) ciChangeBtn.addEventListener("click", () => { if (ciFile) ciFile.value = ""; ciFile.click(); });
if (ciClearBtn) ciClearBtn.addEventListener("click", clearAll);
ciFile.addEventListener("change", () => {
  if (ciFile.files?.length) void addFiles(ciFile.files, false);
  ciFile.value = "";
});
if (ciAddFile) {
  ciAddFile.addEventListener("change", () => {
    if (ciAddFile.files?.length) void addFiles(ciAddFile.files, true);
    ciAddFile.value = "";
  });
}

ciRunBtn.addEventListener("click", () => runCompress(true));

ciDownloadBtn.addEventListener("click", () => {
  if (ciItems.length === 1) {
    downloadSingleItem(ciItems[0]);
    return;
  }
  const ready = ciItems.filter((it) => Boolean(it.outBlob));
  if (!ready.length) return;
  ready.forEach((it, idx) => { setTimeout(() => downloadSingleItem(it), idx * 180); });
});
if (ciDownloadZipBtn) {
  ciDownloadZipBtn.addEventListener("click", () => { void downloadAllAsZip(); });
}

window.addEventListener("resize", sizeStageToImage);
applySavedSettings();
syncLoadedVisibility(false);
syncFormatUI();
initSplitDrag();
