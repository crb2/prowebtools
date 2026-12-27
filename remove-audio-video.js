const ravFile = document.getElementById("ravFile");
const ravDrop = document.getElementById("ravDrop");
const ravConvertBtn = document.getElementById("ravConvertBtn");
const ravDownloadBtn = document.getElementById("ravDownloadBtn");
const ravStatus = document.getElementById("ravStatus");
const ravPreview = document.getElementById("ravPreview");
const ravPreviewWrap = document.getElementById("ravPreviewWrap");

let ravSelectedFile = null;
let ravOutputBlob = null;
let ravPreviewUrl = "";

function ravSetStatus(message, mode = "loading") {
    ravStatus.textContent = message;
    if (mode === "error") ravStatus.style.color = "#ef4444";
    else if (mode === "success") ravStatus.style.color = "#22c55e";
    else ravStatus.style.color = document.body.classList.contains("dark-mode") ? "#fbfbfb" : "#2A2A2A";
}

function updatePreviewRatio(videoEl) {
    const w = Number(videoEl.videoWidth) || 16;
    const h = Number(videoEl.videoHeight) || 9;
    videoEl.style.aspectRatio = `${w} / ${h}`;
}

function ravSetFile(file) {
    if (!file || !file.type.startsWith("video/")) {
        ravSetStatus("Please choose a valid video file.", "error");
        return;
    }
    ravSelectedFile = file;
    ravOutputBlob = null;
    ravDownloadBtn.classList.add("hidden");

    if (ravPreviewUrl) URL.revokeObjectURL(ravPreviewUrl);
    ravPreviewUrl = URL.createObjectURL(file);
    ravPreview.src = ravPreviewUrl;
    ravPreview.style.aspectRatio = "16 / 9";
    ravPreviewWrap.classList.remove("hidden");

    ravSetStatus(`Loaded: ${(window.pwtCleanFileName ? window.pwtCleanFileName(file.name) : String(file.name || "").replace(/\.[a-z0-9]{2,5}$/i, ""))}`);
}

ravPreview.addEventListener("loadedmetadata", () => updatePreviewRatio(ravPreview));
ravDrop.addEventListener("click", () => ravFile.click());
ravDrop.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ravFile.click(); } });
["dragenter", "dragover"].forEach((n) => ravDrop.addEventListener(n, (e) => { e.preventDefault(); ravDrop.classList.add("is-dragover"); }));
["dragleave", "dragend", "drop"].forEach((n) => ravDrop.addEventListener(n, (e) => { e.preventDefault(); ravDrop.classList.remove("is-dragover"); }));
ravDrop.addEventListener("drop", (e) => ravSetFile(e.dataTransfer?.files?.[0] || null));
ravFile.addEventListener("change", () => ravSetFile(ravFile.files?.[0] || null));

ravConvertBtn.addEventListener("click", async () => {
    if (!ravSelectedFile) {
        ravSetStatus("Load a video first.", "error");
        return;
    }

    ravDownloadBtn.classList.add("hidden");
    const srcDur = ravPreview && Number.isFinite(ravPreview.duration) && ravPreview.duration > 0 ? ravPreview.duration : 0;
    const job = window.MediaFfmpeg.createProcessingJob({
        statusEl: ravStatus,
        setStatus: ravSetStatus,
        disableEls: [ravConvertBtn],
        expectedDuration: srcDur
    });
    const ts = Date.now();
    const ext = window.MediaFfmpeg.extFromName(ravSelectedFile.name, "mp4");
    const inName = `input_${ts}.${ext}`;
    const outName = `silent_${ts}.mp4`;
    let ffmpeg = null;

    job.start("Loading processor...");
    try {
        ffmpeg = await window.MediaFfmpeg.ensureLoaded((p) => job.onLoadProgress(p));
        if (job.isCancelled()) return;
        job.bindFfmpeg(ffmpeg);

        job.setStage("Preparing video...");
        await window.MediaFfmpeg.writeFile(ffmpeg, inName, ravSelectedFile);
        if (job.isCancelled()) return;
        job.setStage("Processing... 0%");

        try {
            await ffmpeg.exec(["-y", "-i", inName, "-c:v", "copy", "-an", outName]);
        } catch (copyErr) {
            if (job.isTerminateError(copyErr)) return;
            await ffmpeg.exec(["-y", "-i", inName, "-an", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-movflags", "+faststart", outName]);
        }
        if (job.isCancelled()) return;

        job.setStage("Finalizing output...");
        const bytes = await window.MediaFfmpeg.readFile(ffmpeg, outName);
        if (job.isCancelled()) return;
        ravOutputBlob = new Blob([bytes.buffer], { type: "video/mp4" });
        ravDownloadBtn.classList.remove("hidden");
        ravSetStatus("Audio removed successfully.", "success");
    } catch (err) {
        if (job.isTerminateError(err)) return;
        ravSetStatus(`Failed: ${err.message || "Unknown error"}`, "error");
    } finally {
        await job.finish([inName, outName]);
    }
});

ravDownloadBtn.addEventListener("click", () => {
    if (!ravOutputBlob || !ravSelectedFile) return;
    const base = window.MediaFfmpeg.baseFromName(ravSelectedFile.name, "video");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(ravOutputBlob);
    a.download = `${base}_no_audio.mp4`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});
