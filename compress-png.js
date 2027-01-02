const cpngFile = document.getElementById("cpngFile");
const cpngDrop = document.getElementById("cpngDrop");
const cpngScale = document.getElementById("cpngScale");
const cpngScaleText = document.getElementById("cpngScaleText");
const cpngRunBtn = document.getElementById("cpngRunBtn");
const cpngDownloadBtn = document.getElementById("cpngDownloadBtn");
const cpngStatus = document.getElementById("cpngStatus");
const cpngMeta = document.getElementById("cpngMeta");
const cpngPreviewWrap = document.getElementById("cpngPreviewWrap");
const cpngStage = document.getElementById("cpngStage");
const cpngInner = document.getElementById("cpngInner");
const cpngOrigImg = document.getElementById("cpngOrigImg");
const cpngCompImg = document.getElementById("cpngCompImg");
const cpngOrigBadge = document.getElementById("cpngOrigBadge");
const cpngCompBadge = document.getElementById("cpngCompBadge");
const cpngHandle = document.getElementById("cpngHandle");
const cpngLiveState = document.getElementById("cpngLiveState");
const cpngStats = document.getElementById("cpngStats");

let cpngImage = null;
let cpngFileObj = null;
let cpngOutBlob = null;
let cpngCompUrl = "";
let cpngSplit = 50;
let cpngTimer = null;
let cpngSeq = 0;

function formatKB(bytes) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    : `${(bytes / 1024).toFixed(1)} KB`;
}

function cpngStatusSet(msg, mode = "loading") {
  if (!cpngStatus) return;
  cpngStatus.textContent = msg;
  if (mode === "error") cpngStatus.style.color = "#ef4444";
  else if (mode === "success") cpngStatus.style.color = "#22c55e";
  else cpngStatus.style.color = document.documentElement.getAttribute("data-theme") === "light" ? "#2A2A2A" : "#D4D4D4";
}

function applySplit(pct) {
  cpngSplit = Math.max(0, Math.min(100, pct));
  if (cpngStage) cpngStage.style.setProperty("--split", `${cpngSplit}%`);
  if (cpngHandle) cpngHandle.setAttribute("aria-valuenow", String(Math.round(cpngSplit)));
}

function sizeStageToImage() {
  if (!cpngImage || !cpngStage || !cpngInner) return;
  const maxW = cpngPreviewWrap ? Math.max(200, cpngPreviewWrap.clientWidth - 2) : 640;
  const maxH = 480;
  const ratio = cpngImage.width / cpngImage.height;
  const w = Math.min(maxW, maxH * ratio);
  const h = w / ratio;
  cpngInner.style.width = `${Math.round(w)}px`;
  cpngInner.style.height = `${Math.round(h)}px`;
  cpngStage.style.height = `${Math.round(h)}px`;
}

function initSplitDrag() {
  if (!cpngStage || !cpngHandle) return;
  let dragging = false;
  let activeId = null;

  const updateFromClientX = (clientX) => {
    const r = (cpngInner || cpngStage).getBoundingClientRect();
    if (!r.width) return;
    applySplit(((clientX - r.left) / r.width) * 100);
  };

  cpngStage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragging = true;
    activeId = e.pointerId;
    try { cpngStage.setPointerCapture(activeId); } catch (_) {}
    updateFromClientX(e.clientX);
    e.preventDefault();
  });

  cpngStage.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== activeId) return;
    updateFromClientX(e.clientX);
  });

  const end = (e) => {
    if (!dragging || (e && e.pointerId !== activeId)) return;
    dragging = false;
    try { if (activeId !== null) cpngStage.releasePointerCapture(activeId); } catch (_) {}
    activeId = null;
  };
  cpngStage.addEventListener("pointerup", end);
  cpngStage.addEventListener("pointercancel", end);

  cpngHandle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); applySplit(cpngSplit - 2); }
    else if (e.key === "ArrowRight") { e.preventDefault(); applySplit(cpngSplit + 2); }
    else if (e.key === "Home") { e.preventDefault(); applySplit(0); }
    else if (e.key === "End") { e.preventDefault(); applySplit(100); }
  });
}

async function runCpngCompress(showSuccessMsg = false) {
  if (!cpngImage || !cpngFileObj) {
    if (showSuccessMsg) cpngStatusSet("Load image first.", "error");
    return;
  }
  const mySeq = ++cpngSeq;
  if (cpngLiveState) cpngLiveState.textContent = "Updating...";

  const s = (Number(cpngScale.value) || 100) / 100;
  const w = Math.max(1, Math.round(cpngImage.width * s));
  const h = Math.max(1, Math.round(cpngImage.height * s));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) { cpngStatusSet("Canvas not supported.", "error"); return; }
  ctx.drawImage(cpngImage, 0, 0, w, h);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (mySeq !== cpngSeq) return;
  if (!blob) {
    if (cpngLiveState) cpngLiveState.textContent = "Error";
    cpngStatusSet("Failed to create output PNG.", "error");
    return;
  }

  cpngOutBlob = blob;
  cpngDownloadBtn.classList.remove("hidden");

  const nextUrl = URL.createObjectURL(blob);
  const oldUrl = cpngCompUrl;
  cpngCompUrl = nextUrl;

  if (cpngCompImg) {
    cpngCompImg.onload = () => {
      if (oldUrl && oldUrl.startsWith("blob:")) URL.revokeObjectURL(oldUrl);
    };
    cpngCompImg.src = nextUrl;
  }

  const origSize = cpngFileObj.size;
  const diffPct = ((origSize - blob.size) / origSize) * 100;
  if (cpngOrigBadge) cpngOrigBadge.textContent = `Original · ${formatKB(origSize)}`;
  if (cpngCompBadge) cpngCompBadge.textContent = `Compressed · ${formatKB(blob.size)}`;
  if (cpngStats) {
    const deltaHtml = diffPct >= 0
      ? `<span class="cmp-saved">Saved ${diffPct.toFixed(1)}%</span>`
      : `<span class="cmp-larger">+${Math.abs(diffPct).toFixed(1)}% larger</span>`;
    cpngStats.innerHTML = `<span>${cpngImage.width}×${cpngImage.height} → ${w}×${h}</span>${deltaHtml}`;
  }
  if (cpngMeta) {
    cpngMeta.textContent = `Output: ${w}×${h} | ${formatKB(blob.size)} | ${diffPct >= 0 ? `Saved: ${diffPct.toFixed(1)}%` : `${Math.abs(diffPct).toFixed(1)}% larger`}`;
  }
  if (cpngLiveState) cpngLiveState.textContent = `Scale ${cpngScale.value}%`;
  if (showSuccessMsg) cpngStatusSet("PNG compression complete.", "success");
}

function scheduleCompress() {
  if (!cpngImage || !cpngFileObj) return;
  if (cpngTimer) clearTimeout(cpngTimer);
  cpngTimer = setTimeout(() => runCpngCompress(false), 110);
}

cpngScale.addEventListener("input", () => {
  cpngScaleText.textContent = `${cpngScale.value}%`;
  scheduleCompress();
});

function setCpngFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    cpngStatusSet("Please choose an image file.", "error");
    return;
  }
  cpngFileObj = file;
  cpngOutBlob = null;
  cpngDownloadBtn.classList.add("hidden");
  const r = new FileReader();
  r.onload = () => {
    const dataUrl = String(r.result || "");
    const img = new Image();
    img.onload = () => {
      cpngImage = img;
      if (cpngOrigImg) cpngOrigImg.src = dataUrl;
      if (cpngCompImg) cpngCompImg.src = dataUrl;
      if (cpngOrigBadge) cpngOrigBadge.textContent = `Original · ${formatKB(file.size)}`;
      if (cpngCompBadge) cpngCompBadge.textContent = "Compressed";
      if (cpngPreviewWrap) cpngPreviewWrap.classList.remove("hidden");
      applySplit(50);
      sizeStageToImage();
      const cleanName = window.pwtCleanFileName ? window.pwtCleanFileName(file.name) : String(file.name || "").replace(/\.[a-z0-9]{2,5}$/i, "");
      cpngStatusSet(`Loaded: ${cleanName}`);
      runCpngCompress(false);
    };
    img.src = dataUrl;
  };
  r.readAsDataURL(file);
}

cpngDrop.addEventListener("click", () => cpngFile.click());
cpngDrop.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); cpngFile.click(); } });
["dragenter", "dragover"].forEach((n) => cpngDrop.addEventListener(n, (e) => { e.preventDefault(); cpngDrop.classList.add("is-dragover"); }));
["dragleave", "dragend", "drop"].forEach((n) => cpngDrop.addEventListener(n, (e) => { e.preventDefault(); cpngDrop.classList.remove("is-dragover"); }));
cpngDrop.addEventListener("drop", (e) => setCpngFile(e.dataTransfer?.files?.[0] || null));
cpngFile.addEventListener("change", () => setCpngFile(cpngFile.files?.[0] || null));

cpngRunBtn.addEventListener("click", () => runCpngCompress(true));

cpngDownloadBtn.addEventListener("click", () => {
  if (!cpngOutBlob) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(cpngOutBlob);
  a.download = "compressed.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

window.addEventListener("resize", sizeStageToImage);
initSplitDrag();
