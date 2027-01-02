const cjpgFile = document.getElementById("cjpgFile");
const cjpgDrop = document.getElementById("cjpgDrop");
const cjpgQuality = document.getElementById("cjpgQuality");
const cjpgQualityText = document.getElementById("cjpgQualityText");
const cjpgScale = document.getElementById("cjpgScale");
const cjpgScaleText = document.getElementById("cjpgScaleText");
const cjpgRunBtn = document.getElementById("cjpgRunBtn");
const cjpgDownloadBtn = document.getElementById("cjpgDownloadBtn");
const cjpgStatus = document.getElementById("cjpgStatus");
const cjpgMeta = document.getElementById("cjpgMeta");
const cjpgPreviewWrap = document.getElementById("cjpgPreviewWrap");
const cjpgStage = document.getElementById("cjpgStage");
const cjpgInner = document.getElementById("cjpgInner");
const cjpgOrigImg = document.getElementById("cjpgOrigImg");
const cjpgCompImg = document.getElementById("cjpgCompImg");
const cjpgOrigBadge = document.getElementById("cjpgOrigBadge");
const cjpgCompBadge = document.getElementById("cjpgCompBadge");
const cjpgHandle = document.getElementById("cjpgHandle");
const cjpgLiveState = document.getElementById("cjpgLiveState");
const cjpgStats = document.getElementById("cjpgStats");

let cjpgImage = null;
let cjpgFileObj = null;
let cjpgOutBlob = null;
let cjpgCompUrl = "";
let cjpgSplit = 50;
let cjpgTimer = null;
let cjpgSeq = 0;

function formatKB(bytes) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    : `${(bytes / 1024).toFixed(1)} KB`;
}

function cjpgStatusSet(msg, mode = "loading") {
  if (!cjpgStatus) return;
  cjpgStatus.textContent = msg;
  if (mode === "error") cjpgStatus.style.color = "#ef4444";
  else if (mode === "success") cjpgStatus.style.color = "#22c55e";
  else cjpgStatus.style.color = document.documentElement.getAttribute("data-theme") === "light" ? "#2A2A2A" : "#D4D4D4";
}

function applySplit(pct) {
  cjpgSplit = Math.max(0, Math.min(100, pct));
  if (cjpgStage) cjpgStage.style.setProperty("--split", `${cjpgSplit}%`);
  if (cjpgHandle) cjpgHandle.setAttribute("aria-valuenow", String(Math.round(cjpgSplit)));
}

function sizeStageToImage() {
  if (!cjpgImage || !cjpgStage || !cjpgInner) return;
  const maxW = cjpgPreviewWrap ? Math.max(200, cjpgPreviewWrap.clientWidth - 2) : 640;
  const maxH = 480;
  const ratio = cjpgImage.width / cjpgImage.height;
  const w = Math.min(maxW, maxH * ratio);
  const h = w / ratio;
  cjpgInner.style.width = `${Math.round(w)}px`;
  cjpgInner.style.height = `${Math.round(h)}px`;
  cjpgStage.style.height = `${Math.round(h)}px`;
}

function initSplitDrag() {
  if (!cjpgStage || !cjpgHandle) return;
  let dragging = false;
  let activeId = null;

  const updateFromClientX = (clientX) => {
    const r = (cjpgInner || cjpgStage).getBoundingClientRect();
    if (!r.width) return;
    applySplit(((clientX - r.left) / r.width) * 100);
  };

  cjpgStage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragging = true;
    activeId = e.pointerId;
    try { cjpgStage.setPointerCapture(activeId); } catch (_) {}
    updateFromClientX(e.clientX);
    e.preventDefault();
  });

  cjpgStage.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== activeId) return;
    updateFromClientX(e.clientX);
  });

  const end = (e) => {
    if (!dragging || (e && e.pointerId !== activeId)) return;
    dragging = false;
    try { if (activeId !== null) cjpgStage.releasePointerCapture(activeId); } catch (_) {}
    activeId = null;
  };
  cjpgStage.addEventListener("pointerup", end);
  cjpgStage.addEventListener("pointercancel", end);

  cjpgHandle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); applySplit(cjpgSplit - 2); }
    else if (e.key === "ArrowRight") { e.preventDefault(); applySplit(cjpgSplit + 2); }
    else if (e.key === "Home") { e.preventDefault(); applySplit(0); }
    else if (e.key === "End") { e.preventDefault(); applySplit(100); }
  });
}

async function runCjpgCompress(showSuccessMsg = false) {
  if (!cjpgImage || !cjpgFileObj) {
    if (showSuccessMsg) cjpgStatusSet("Load image first.", "error");
    return;
  }
  const mySeq = ++cjpgSeq;
  if (cjpgLiveState) cjpgLiveState.textContent = "Updating...";

  const s = (Number(cjpgScale.value) || 100) / 100;
  const q = Math.max(0.3, Math.min(0.95, (Number(cjpgQuality.value) || 80) / 100));
  const w = Math.max(1, Math.round(cjpgImage.width * s));
  const h = Math.max(1, Math.round(cjpgImage.height * s));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) { cjpgStatusSet("Canvas not supported.", "error"); return; }
  ctx.drawImage(cjpgImage, 0, 0, w, h);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", q));
  if (mySeq !== cjpgSeq) return;
  if (!blob) {
    if (cjpgLiveState) cjpgLiveState.textContent = "Error";
    cjpgStatusSet("Failed to create output JPG.", "error");
    return;
  }

  cjpgOutBlob = blob;
  cjpgDownloadBtn.classList.remove("hidden");

  const nextUrl = URL.createObjectURL(blob);
  const oldUrl = cjpgCompUrl;
  cjpgCompUrl = nextUrl;

  if (cjpgCompImg) {
    cjpgCompImg.onload = () => {
      if (oldUrl && oldUrl.startsWith("blob:")) URL.revokeObjectURL(oldUrl);
    };
    cjpgCompImg.src = nextUrl;
  }

  const origSize = cjpgFileObj.size;
  const diffPct = ((origSize - blob.size) / origSize) * 100;
  if (cjpgOrigBadge) cjpgOrigBadge.textContent = `Original · ${formatKB(origSize)}`;
  if (cjpgCompBadge) cjpgCompBadge.textContent = `Compressed · ${formatKB(blob.size)}`;
  if (cjpgStats) {
    const deltaHtml = diffPct >= 0
      ? `<span class="cmp-saved">Saved ${diffPct.toFixed(1)}%</span>`
      : `<span class="cmp-larger">+${Math.abs(diffPct).toFixed(1)}% larger</span>`;
    cjpgStats.innerHTML = `<span>${cjpgImage.width}×${cjpgImage.height} → ${w}×${h}</span>${deltaHtml}`;
  }
  if (cjpgMeta) {
    cjpgMeta.textContent = `Output: ${w}×${h} | ${formatKB(blob.size)} | ${diffPct >= 0 ? `Saved: ${diffPct.toFixed(1)}%` : `${Math.abs(diffPct).toFixed(1)}% larger`}`;
  }
  if (cjpgLiveState) cjpgLiveState.textContent = `Quality ${cjpgQuality.value} · Scale ${cjpgScale.value}%`;
  if (showSuccessMsg) cjpgStatusSet("JPG compression complete.", "success");
}

function scheduleCompress() {
  if (!cjpgImage || !cjpgFileObj) return;
  if (cjpgTimer) clearTimeout(cjpgTimer);
  cjpgTimer = setTimeout(() => runCjpgCompress(false), 110);
}

cjpgQuality.addEventListener("input", () => {
  cjpgQualityText.textContent = cjpgQuality.value;
  scheduleCompress();
});
cjpgScale.addEventListener("input", () => {
  cjpgScaleText.textContent = `${cjpgScale.value}%`;
  scheduleCompress();
});

function setCjpgFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    cjpgStatusSet("Please choose an image file.", "error");
    return;
  }
  cjpgFileObj = file;
  cjpgOutBlob = null;
  cjpgDownloadBtn.classList.add("hidden");
  const r = new FileReader();
  r.onload = () => {
    const dataUrl = String(r.result || "");
    const img = new Image();
    img.onload = () => {
      cjpgImage = img;
      if (cjpgOrigImg) cjpgOrigImg.src = dataUrl;
      if (cjpgCompImg) cjpgCompImg.src = dataUrl;
      if (cjpgOrigBadge) cjpgOrigBadge.textContent = `Original · ${formatKB(file.size)}`;
      if (cjpgCompBadge) cjpgCompBadge.textContent = "Compressed";
      if (cjpgPreviewWrap) cjpgPreviewWrap.classList.remove("hidden");
      applySplit(50);
      sizeStageToImage();
      const cleanName = window.pwtCleanFileName ? window.pwtCleanFileName(file.name) : String(file.name || "").replace(/\.[a-z0-9]{2,5}$/i, "");
      cjpgStatusSet(`Loaded: ${cleanName}`);
      runCjpgCompress(false);
    };
    img.src = dataUrl;
  };
  r.readAsDataURL(file);
}

cjpgDrop.addEventListener("click", () => cjpgFile.click());
cjpgDrop.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); cjpgFile.click(); } });
["dragenter", "dragover"].forEach((n) => cjpgDrop.addEventListener(n, (e) => { e.preventDefault(); cjpgDrop.classList.add("is-dragover"); }));
["dragleave", "dragend", "drop"].forEach((n) => cjpgDrop.addEventListener(n, (e) => { e.preventDefault(); cjpgDrop.classList.remove("is-dragover"); }));
cjpgDrop.addEventListener("drop", (e) => setCjpgFile(e.dataTransfer?.files?.[0] || null));
cjpgFile.addEventListener("change", () => setCjpgFile(cjpgFile.files?.[0] || null));

cjpgRunBtn.addEventListener("click", () => runCjpgCompress(true));

cjpgDownloadBtn.addEventListener("click", () => {
  if (!cjpgOutBlob) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(cjpgOutBlob);
  a.download = "compressed.jpg";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

window.addEventListener("resize", sizeStageToImage);
initSplitDrag();
