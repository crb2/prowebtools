const mergeFiles = document.getElementById("mergeFiles");
const mergeDrop = document.getElementById("mergeDrop");
const mergeList = document.getElementById("mergeList");
const mergeRunBtn = document.getElementById("mergeRunBtn");
const mergeDownloadBtn = document.getElementById("mergeDownloadBtn");
const mergeStatus = document.getElementById("mergeStatus");

let mergeSelectedFiles = [];
let mergeOutputBlob = null;

function mergeSetStatus(message, mode = "loading") {
    mergeStatus.textContent = message;
    if (mode === "error") mergeStatus.style.color = "#ef4444";
    else if (mode === "success") mergeStatus.style.color = "#22c55e";
    else mergeStatus.style.color = document.body.classList.contains("dark-mode") ? "#fbfbfb" : "#2A2A2A";
}

function renderMergeList() {
    mergeList.innerHTML = "";
    mergeSelectedFiles.forEach((f) => {
        const li = document.createElement("li");
        li.textContent = (window.pwtCleanFileName ? window.pwtCleanFileName(f.name) : String(f.name || "").replace(/\.[a-z0-9]{2,5}$/i, ""));
        mergeList.appendChild(li);
    });
}

function setMergeFiles(list) {
    const files = Array.from(list || []).filter((f) => f.type.startsWith("video/"));
    if (!files.length) {
        mergeSetStatus("Please choose valid video files.", "error");
        return;
    }
    mergeSelectedFiles = files;
    mergeOutputBlob = null;
    mergeDownloadBtn.classList.add("hidden");
    renderMergeList();
    mergeSetStatus(`Loaded ${files.length} video(s).`);
}

mergeDrop.addEventListener("click", () => mergeFiles.click());
mergeDrop.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); mergeFiles.click(); } });
["dragenter", "dragover"].forEach((n) => mergeDrop.addEventListener(n, (e) => { e.preventDefault(); mergeDrop.classList.add("is-dragover"); }));
["dragleave", "dragend", "drop"].forEach((n) => mergeDrop.addEventListener(n, (e) => { e.preventDefault(); mergeDrop.classList.remove("is-dragover"); }));
mergeDrop.addEventListener("drop", (e) => setMergeFiles(e.dataTransfer?.files || []));
mergeFiles.addEventListener("change", () => setMergeFiles(mergeFiles.files || []));

mergeRunBtn.addEventListener("click", async () => {
    if (mergeSelectedFiles.length < 2) {
        mergeSetStatus("Select at least two videos.", "error");
        return;
    }

    mergeDownloadBtn.classList.add("hidden");
    const job = window.MediaFfmpeg.createProcessingJob({
        statusEl: mergeStatus,
        setStatus: mergeSetStatus,
        disableEls: [mergeRunBtn]
    });
    const ts = Date.now();
    const listName = `concat_${ts}.txt`;
    const outName = `merged_${ts}.mp4`;
    const fsNames = [];

    job.start("Loading processor...");
    try {
        const ffmpeg = await window.MediaFfmpeg.ensureLoaded((p) => job.onLoadProgress(p));
        if (job.isCancelled()) return;
        job.bindFfmpeg(ffmpeg);

        job.setStage("Preparing videos...");
        for (let i = 0; i < mergeSelectedFiles.length; i += 1) {
            if (job.isCancelled()) return;
            const file = mergeSelectedFiles[i];
            const ext = window.MediaFfmpeg.extFromName(file.name, "mp4");
            const fsName = `part_${i}_${ts}.${ext}`;
            fsNames.push(fsName);
            await window.MediaFfmpeg.writeFile(ffmpeg, fsName, file);
        }

        const concatText = fsNames.map((n) => `file '${n}'`).join("\n");
        await ffmpeg.writeFile(listName, new TextEncoder().encode(concatText));
        if (job.isCancelled()) return;
        job.setStage("Processing... 0%");

        try {
            await ffmpeg.exec(["-y", "-f", "concat", "-safe", "0", "-i", listName, "-c", "copy", outName]);
        } catch (copyErr) {
            if (job.isTerminateError(copyErr)) return;
            await ffmpeg.exec([
                "-y", "-f", "concat", "-safe", "0", "-i", listName,
                "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23",
                "-c:a", "aac", "-movflags", "+faststart",
                outName
            ]);
        }
        if (job.isCancelled()) return;

        job.setStage("Finalizing output...");
        const bytes = await window.MediaFfmpeg.readFile(ffmpeg, outName);
        if (job.isCancelled()) return;
        mergeOutputBlob = new Blob([bytes.buffer], { type: "video/mp4" });
        mergeDownloadBtn.classList.remove("hidden");
        mergeSetStatus("Merge complete.", "success");
    } catch (err) {
        if (job.isTerminateError(err)) return;
        mergeSetStatus(`Failed: ${err.message || "Unknown error"}`, "error");
    } finally {
        await job.finish([...fsNames, listName, outName]);
    }
});

mergeDownloadBtn.addEventListener("click", () => {
    if (!mergeOutputBlob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(mergeOutputBlob);
    a.download = "merged_video.mp4";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});
