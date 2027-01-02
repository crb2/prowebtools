const ciFile = document.getElementById("ciFile");
const ciDrop = document.getElementById("ciDrop");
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

function syncFormatUI() {
  ciResolvedFmt = getEffectiveFormat();
  const isPng = ciResolvedFmt === "png";
  ciFmtBtns.forEach((btn) => {
    const active = btn.dataset.ciFmt === ciFormatPref;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  if (ciQuality) ciQuality.disabled = isPng;
  if (ciQualityWrap) ciQualityWrap.classList.toggle("is-disabled", isPng);
  if (ciQualityText) {
    ciQualityText.textContent = isPng ? "Lossless" : ciQuality.value;
  }
  if (ciStage) ciStage.classList.toggle("is-checker", isPng);
  if (ciDownloadBtn) {
    ciDownloadBtn.textContent = isPng ? "Download PNG" : "Download JPG";
  }
  if (ciRunBtn) {
    ciRunBtn.textContent = isPng ? "Compress PNG" : "Compress JPG";
  }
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
  const mime = isPng ? "image/png" : "image/jpeg";
  if (ciLiveState) ciLiveState.textContent = "Updating...";

  const s = (Number(ciScale.value) || 100) / 100;
  const q = Math.max(0.3, Math.min(0.95, (Number(ciQuality.value) || 80) / 100));
  const w = Math.max(1, Math.round(ciImage.width * s));
  const h = Math.max(1, Math.round(ciImage.height * s));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) { ciStatusSet("Canvas not supported.", "error"); return; }

  if (!isPng) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(ciImage, 0, 0, w, h);

  const blob = await new Promise((resolve) =>
    isPng ? canvas.toBlob(resolve, mime) : canvas.toBlob(resolve, mime, q)
  );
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
    ciLiveState.textContent = isPng
      ? `PNG (Lossless) · Scale ${ciScale.value}%`
      : `JPG · Quality ${ciQuality.value} · Scale ${ciScale.value}%`;
  }
  if (showSuccessMsg) ciStatusSet(`${fmt.toUpperCase()} compression complete.`, "success");
}

function scheduleCompress() {
  if (!ciImage || !ciFileObj) return;
  if (ciTimer) clearTimeout(ciTimer);
  ciTimer = setTimeout(() => runCompress(false), 110);
}

ciFmtBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    ciFormatPref = btn.dataset.ciFmt || "auto";
    syncFormatUI();
    scheduleCompress();
  });
});

ciQuality.addEventListener("input", () => {
  if (ciResolvedFmt !== "png") ciQualityText.textContent = ciQuality.value;
  scheduleCompress();
});
ciScale.addEventListener("input", () => {
  ciScaleText.textContent = `${ciScale.value}%`;
  scheduleCompress();
});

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
      if (ciPreviewWrap) ciPreviewWrap.classList.remove("hidden");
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
["dragenter", "dragover"].forEach((n) => ciDrop.addEventListener(n, (e) => { e.preventDefault(); ciDrop.classList.add("is-dragover"); }));
["dragleave", "dragend", "drop"].forEach((n) => ciDrop.addEventListener(n, (e) => { e.preventDefault(); ciDrop.classList.remove("is-dragover"); }));
ciDrop.addEventListener("drop", (e) => setFile(e.dataTransfer?.files?.[0] || null));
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
syncFormatUI();
initSplitDrag();
