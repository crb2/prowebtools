(function () {
    const STORAGE_KEY = "pwt_qr_settings_v1";

    const tabBtns = Array.from(document.querySelectorAll(".qr-tab-btn"));
    const panes = Array.from(document.querySelectorAll(".qr-pane"));
    const canvas = document.getElementById("qrCanvas");
    const statusEl = document.getElementById("qrStatus");
    const placeholderEl = document.getElementById("qrPlaceholder");

    const textInput = document.getElementById("qrText");
    const wifiSsid = document.getElementById("qrWifiSsid");
    const wifiPass = document.getElementById("qrWifiPass");
    const wifiEnc = document.getElementById("qrWifiEnc");
    const wifiHidden = document.getElementById("qrWifiHidden");
    const emailTo = document.getElementById("qrEmailTo");
    const emailSubj = document.getElementById("qrEmailSubj");
    const emailBody = document.getElementById("qrEmailBody");
    const phoneNum = document.getElementById("qrPhone");
    const smsNum = document.getElementById("qrSmsNum");
    const smsMsg = document.getElementById("qrSmsMsg");
    const vcardName = document.getElementById("qrVcardName");
    const vcardPhone = document.getElementById("qrVcardPhone");
    const vcardEmail = document.getElementById("qrVcardEmail");
    const vcardOrg = document.getElementById("qrVcardOrg");
    const vcardUrl = document.getElementById("qrVcardUrl");

    const fgColor = document.getElementById("qrFgColor");
    const bgColor = document.getElementById("qrBgColor");
    const swapColorsBtn = document.getElementById("qrSwapColorsBtn");
    const sizeSelect = document.getElementById("qrSize");
    const ecSelect = document.getElementById("qrEc");
    const marginInput = document.getElementById("qrMargin");
    const marginVal = document.getElementById("qrMarginVal");

    const logoInput = document.getElementById("qrLogoInput");
    const logoPickBtn = document.getElementById("qrLogoPickBtn");
    const logoClearBtn = document.getElementById("qrLogoClearBtn");
    const logoNameEl = document.getElementById("qrLogoName");

    const downloadPngBtn = document.getElementById("qrDownloadPngBtn");
    const downloadSvgBtn = document.getElementById("qrDownloadSvgBtn");
    const copyPngBtn = document.getElementById("qrCopyPngBtn");

    let activeTab = "text";
    let logoDataUrl = "";
    let logoImg = null;
    let logoLabel = "";
    let renderTimer = 0;

    function setStatus(msg, mode = "") {
        if (!statusEl) return;
        statusEl.textContent = msg;
        if (mode === "error") statusEl.style.color = "#ef4444";
        else if (mode === "success") statusEl.style.color = "#22c55e";
        else statusEl.style.color = "";
    }

    function escapeWifi(val) {
        return String(val || "").replace(/([\\;,:"])/g, "\\$1");
    }

    function escapeVcard(val) {
        return String(val || "").replace(/\r?\n/g, "\\n").replace(/([,;\\])/g, "\\$1");
    }

    function buildPayload() {
        switch (activeTab) {
            case "wifi": {
                const ssid = (wifiSsid?.value || "").trim();
                if (!ssid) return "";
                const enc = wifiEnc?.value || "WPA";
                const pass = enc === "nopass" ? "" : (wifiPass?.value || "");
                const hidden = wifiHidden?.checked ? "true" : "false";
                return `WIFI:T:${enc};S:${escapeWifi(ssid)};P:${escapeWifi(pass)};H:${hidden};;`;
            }
            case "email": {
                const to = (emailTo?.value || "").trim();
                if (!to) return "";
                const params = [];
                if ((emailSubj?.value || "").trim()) params.push(`subject=${encodeURIComponent(emailSubj.value.trim())}`);
                if ((emailBody?.value || "").trim()) params.push(`body=${encodeURIComponent(emailBody.value.trim())}`);
                return `mailto:${to}${params.length ? `?${params.join("&")}` : ""}`;
            }
            case "phone": {
                const num = (phoneNum?.value || "").trim().replace(/\s+/g, "");
                return num ? `tel:${num}` : "";
            }
            case "sms": {
                const num = (smsNum?.value || "").trim().replace(/\s+/g, "");
                if (!num) return "";
                const msg = (smsMsg?.value || "").trim();
                return msg ? `SMSTO:${num}:${msg}` : `SMSTO:${num}`;
            }
            case "vcard": {
                const fn = (vcardName?.value || "").trim();
                const ph = (vcardPhone?.value || "").trim();
                const em = (vcardEmail?.value || "").trim();
                const org = (vcardOrg?.value || "").trim();
                const url = (vcardUrl?.value || "").trim();
                if (!fn && !ph && !em && !org && !url) return "";
                const lines = ["BEGIN:VCARD", "VERSION:3.0"];
                if (fn) {
                    lines.push(`FN:${escapeVcard(fn)}`);
                    lines.push(`N:;${escapeVcard(fn)};;;`);
                }
                if (org) lines.push(`ORG:${escapeVcard(org)}`);
                if (ph) lines.push(`TEL;TYPE=CELL:${ph}`);
                if (em) lines.push(`EMAIL:${em}`);
                if (url) lines.push(`URL:${url}`);
                lines.push("END:VCARD");
                return lines.join("\n");
            }
            case "text":
            default:
                return (textInput?.value || "").trim();
        }
    }

    function getQrOptions(width) {
        const margin = Math.max(0, Math.min(8, Number(marginInput?.value ?? 2)));
        const ec = logoImg ? "H" : (ecSelect?.value || "M");
        return {
            width: Number(width) || 512,
            margin,
            errorCorrectionLevel: ec,
            color: {
                dark: fgColor?.value || "#000000",
                light: bgColor?.value || "#FFFFFF"
            }
        };
    }

    function drawLogoOnCanvas(targetCanvas, bgHex) {
        if (!logoImg || !targetCanvas) return;
        const ctx = targetCanvas.getContext("2d");
        if (!ctx) return;
        const size = targetCanvas.width;
        const boxSize = Math.round(size * 0.22);
        const pad = Math.max(4, Math.round(boxSize * 0.14));
        const x = Math.round((size - boxSize) / 2);
        const y = Math.round((size - boxSize) / 2);
        const r = Math.max(4, Math.round(boxSize * 0.18));

        ctx.save();
        ctx.fillStyle = bgHex || "#FFFFFF";
        ctx.beginPath();
        ctx.moveTo(x - pad + r, y - pad);
        ctx.arcTo(x + boxSize + pad, y - pad, x + boxSize + pad, y + boxSize + pad, r);
        ctx.arcTo(x + boxSize + pad, y + boxSize + pad, x - pad, y + boxSize + pad, r);
        ctx.arcTo(x - pad, y + boxSize + pad, x - pad, y - pad, r);
        ctx.arcTo(x - pad, y - pad, x + boxSize + pad, y - pad, r);
        ctx.closePath();
        ctx.fill();

        const ratio = Math.min(boxSize / (logoImg.naturalWidth || 1), boxSize / (logoImg.naturalHeight || 1));
        const dw = Math.round((logoImg.naturalWidth || boxSize) * ratio);
        const dh = Math.round((logoImg.naturalHeight || boxSize) * ratio);
        const dx = Math.round((size - dw) / 2);
        const dy = Math.round((size - dh) / 2);
        ctx.drawImage(logoImg, dx, dy, dw, dh);
        ctx.restore();
    }

    function setActionsDisabled(disabled) {
        if (downloadPngBtn) downloadPngBtn.disabled = disabled;
        if (downloadSvgBtn) downloadSvgBtn.disabled = disabled;
        if (copyPngBtn) copyPngBtn.disabled = disabled;
    }

    function syncMarginLabel() {
        if (marginVal && marginInput) {
            marginVal.textContent = marginInput.value;
            const min = Number(marginInput.min || 0);
            const max = Number(marginInput.max || 8);
            const val = Number(marginInput.value || 0);
            const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
            marginInput.style.setProperty("--progress", `${pct}%`);
        }
    }

    function renderQr() {
        if (!canvas || !window.PwtQRCode) return;
        const payload = buildPayload();
        syncMarginLabel();

        if (!payload) {
            const ctx = canvas.getContext("2d");
            if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
            canvas.classList.add("hidden");
            if (placeholderEl) placeholderEl.classList.remove("hidden");
            setActionsDisabled(true);
            setStatus("");
            return;
        }

        const opts = getQrOptions(512);
        window.PwtQRCode.toCanvas(canvas, payload, opts, (err) => {
            if (err) {
                canvas.classList.add("hidden");
                if (placeholderEl) placeholderEl.classList.remove("hidden");
                setActionsDisabled(true);
                setStatus(err.message || "Content is too long for a QR code.", "error");
                return;
            }
            drawLogoOnCanvas(canvas, opts.color.light);
            canvas.classList.remove("hidden");
            if (placeholderEl) placeholderEl.classList.add("hidden");
            setActionsDisabled(false);
            if (statusEl && statusEl.style.color === "rgb(239, 68, 68)") setStatus("");
        });
    }

    function scheduleRender() {
        if (renderTimer) clearTimeout(renderTimer);
        renderTimer = setTimeout(() => {
            renderQr();
            saveSettings();
        }, 60);
    }

    function setActiveTab(tab) {
        activeTab = tab || "text";
        tabBtns.forEach((btn) => {
            const on = btn.dataset.tab === activeTab;
            btn.classList.toggle("is-active", on);
            btn.setAttribute("aria-selected", on ? "true" : "false");
        });
        panes.forEach((pane) => {
            pane.classList.toggle("hidden", pane.dataset.pane !== activeTab);
        });
        scheduleRender();
    }

    function syncWifiPassVisibility() {
        if (!wifiPass || !wifiEnc) return;
        const isOpen = wifiEnc.value === "nopass";
        wifiPass.disabled = isOpen;
        wifiPass.placeholder = isOpen ? "No password required" : "Enter Wi-Fi password";
    }

    function saveSettings() {
        try {
            const data = {
                activeTab,
                text: textInput?.value || "",
                wifiSsid: wifiSsid?.value || "",
                wifiPass: wifiPass?.value || "",
                wifiEnc: wifiEnc?.value || "WPA",
                wifiHidden: Boolean(wifiHidden?.checked),
                emailTo: emailTo?.value || "",
                emailSubj: emailSubj?.value || "",
                emailBody: emailBody?.value || "",
                phoneNum: phoneNum?.value || "",
                smsNum: smsNum?.value || "",
                smsMsg: smsMsg?.value || "",
                vcardName: vcardName?.value || "",
                vcardPhone: vcardPhone?.value || "",
                vcardEmail: vcardEmail?.value || "",
                vcardOrg: vcardOrg?.value || "",
                vcardUrl: vcardUrl?.value || "",
                fg: fgColor?.value || "#000000",
                bg: bgColor?.value || "#FFFFFF",
                size: sizeSelect?.value || "1024",
                ec: ecSelect?.value || "M",
                margin: marginInput?.value ?? "2",
                logoLabel,
                logoDataUrl: logoDataUrl && logoDataUrl.length < 300000 ? logoDataUrl : ""
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (_) {}
    }

    function applyLogoFromDataUrl(dataUrl, label) {
        if (!dataUrl) {
            logoDataUrl = "";
            logoImg = null;
            logoLabel = "";
            if (logoNameEl) logoNameEl.textContent = "None";
            if (logoClearBtn) logoClearBtn.classList.add("hidden");
            if (ecSelect) ecSelect.disabled = false;
            scheduleRender();
            return;
        }
        const img = new Image();
        img.onload = () => {
            logoDataUrl = dataUrl;
            logoImg = img;
            logoLabel = label || "Logo";
            if (logoNameEl) logoNameEl.textContent = logoLabel;
            if (logoClearBtn) logoClearBtn.classList.remove("hidden");
            if (ecSelect) {
                ecSelect.value = "H";
                ecSelect.disabled = true;
            }
            scheduleRender();
        };
        img.onerror = () => {
            setStatus("Could not read logo image.", "error");
        };
        img.src = dataUrl;
    }

    function loadSettings() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const s = JSON.parse(raw);
            if (!s || typeof s !== "object") return;
            if (textInput && typeof s.text === "string") textInput.value = s.text;
            if (wifiSsid && typeof s.wifiSsid === "string") wifiSsid.value = s.wifiSsid;
            if (wifiPass && typeof s.wifiPass === "string") wifiPass.value = s.wifiPass;
            if (wifiEnc && typeof s.wifiEnc === "string") wifiEnc.value = s.wifiEnc;
            if (wifiHidden && typeof s.wifiHidden === "boolean") wifiHidden.checked = s.wifiHidden;
            if (emailTo && typeof s.emailTo === "string") emailTo.value = s.emailTo;
            if (emailSubj && typeof s.emailSubj === "string") emailSubj.value = s.emailSubj;
            if (emailBody && typeof s.emailBody === "string") emailBody.value = s.emailBody;
            if (phoneNum && typeof s.phoneNum === "string") phoneNum.value = s.phoneNum;
            if (smsNum && typeof s.smsNum === "string") smsNum.value = s.smsNum;
            if (smsMsg && typeof s.smsMsg === "string") smsMsg.value = s.smsMsg;
            if (vcardName && typeof s.vcardName === "string") vcardName.value = s.vcardName;
            if (vcardPhone && typeof s.vcardPhone === "string") vcardPhone.value = s.vcardPhone;
            if (vcardEmail && typeof s.vcardEmail === "string") vcardEmail.value = s.vcardEmail;
            if (vcardOrg && typeof s.vcardOrg === "string") vcardOrg.value = s.vcardOrg;
            if (vcardUrl && typeof s.vcardUrl === "string") vcardUrl.value = s.vcardUrl;
            if (fgColor && typeof s.fg === "string") fgColor.value = s.fg;
            if (bgColor && typeof s.bg === "string") bgColor.value = s.bg;
            if (sizeSelect && typeof s.size === "string") sizeSelect.value = s.size;
            if (ecSelect && typeof s.ec === "string") ecSelect.value = s.ec;
            if (marginInput && s.margin !== undefined) marginInput.value = String(s.margin);
            if (typeof s.activeTab === "string") activeTab = s.activeTab;
            if (s.logoDataUrl) applyLogoFromDataUrl(s.logoDataUrl, s.logoLabel || "Logo");
        } catch (_) {}
    }

    function getDownloadBase() {
        if (activeTab === "wifi" && (wifiSsid?.value || "").trim()) return `qr-wifi-${wifiSsid.value.trim()}`;
        if (activeTab === "vcard" && (vcardName?.value || "").trim()) return `qr-contact-${vcardName.value.trim()}`;
        return "qr-code";
    }

    function safeFileSlug(name) {
        return String(name || "qr-code").toLowerCase().replace(/[^a-z0-9-_]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "qr-code";
    }

    async function renderExportCanvas() {
        const payload = buildPayload();
        if (!payload || !window.PwtQRCode) return null;
        const size = Math.max(128, Math.min(4096, Number(sizeSelect?.value || 1024)));
        const opts = getQrOptions(size);
        const outCanvas = document.createElement("canvas");
        await window.PwtQRCode.toCanvas(outCanvas, payload, opts);
        drawLogoOnCanvas(outCanvas, opts.color.light);
        return outCanvas;
    }

    function triggerDownloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    }

    // Event wiring
    tabBtns.forEach((btn) => {
        btn.addEventListener("click", () => setActiveTab(btn.dataset.tab || "text"));
    });

    [
        textInput, wifiSsid, wifiPass, wifiEnc, wifiHidden,
        emailTo, emailSubj, emailBody,
        phoneNum, smsNum, smsMsg,
        vcardName, vcardPhone, vcardEmail, vcardOrg, vcardUrl,
        fgColor, bgColor, sizeSelect, ecSelect, marginInput
    ].forEach((el) => {
        if (!el) return;
        el.addEventListener("input", scheduleRender);
        el.addEventListener("change", scheduleRender);
    });

    if (wifiEnc) {
        wifiEnc.addEventListener("change", syncWifiPassVisibility);
    }

    if (swapColorsBtn && fgColor && bgColor) {
        swapColorsBtn.addEventListener("click", () => {
            const tmp = fgColor.value;
            fgColor.value = bgColor.value;
            bgColor.value = tmp;
            scheduleRender();
        });
    }

    if (logoPickBtn && logoInput) {
        logoPickBtn.addEventListener("click", () => logoInput.click());
        logoInput.addEventListener("change", () => {
            const file = logoInput.files && logoInput.files[0] ? logoInput.files[0] : null;
            logoInput.value = "";
            if (!file) return;
            if (!file.type.startsWith("image/")) {
                setStatus("Please choose a valid image file for the logo.", "error");
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                const label = window.pwtCleanFileName ? window.pwtCleanFileName(file.name) : file.name;
                applyLogoFromDataUrl(String(reader.result || ""), label);
            };
            reader.readAsDataURL(file);
        });
    }

    if (logoClearBtn) {
        logoClearBtn.addEventListener("click", () => {
            applyLogoFromDataUrl("", "");
            saveSettings();
        });
    }

    if (downloadPngBtn) {
        downloadPngBtn.addEventListener("click", async () => {
            try {
                const out = await renderExportCanvas();
                if (!out) return;
                out.toBlob((blob) => {
                    if (!blob) return;
                    triggerDownloadBlob(blob, `${safeFileSlug(getDownloadBase())}.png`);
                    setStatus("PNG downloaded.", "success");
                    setTimeout(() => { if (statusEl && statusEl.textContent === "PNG downloaded.") setStatus(""); }, 2200);
                }, "image/png");
            } catch (err) {
                setStatus((err && err.message) || "Failed to export PNG.", "error");
            }
        });
    }

    if (downloadSvgBtn) {
        downloadSvgBtn.addEventListener("click", async () => {
            const payload = buildPayload();
            if (!payload || !window.PwtQRCode) return;
            try {
                const opts = getQrOptions(Number(sizeSelect?.value || 1024));
                let svg = await window.PwtQRCode.toString(payload, { ...opts, type: "svg" });
                if (logoDataUrl && logoImg) {
                    const vbMatch = /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(svg);
                    const total = vbMatch ? Number(vbMatch[1]) : 33;
                    const box = total * 0.22;
                    const pad = box * 0.14;
                    const x = (total - box) / 2;
                    const y = (total - box) / 2;
                    const r = box * 0.18;
                    const escUrl = logoDataUrl.replace(/"/g, "&quot;");
                    const overlay = `<rect x="${(x - pad).toFixed(2)}" y="${(y - pad).toFixed(2)}" width="${(box + pad * 2).toFixed(2)}" height="${(box + pad * 2).toFixed(2)}" rx="${r.toFixed(2)}" fill="${opts.color.light}"/><image href="${escUrl}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${box.toFixed(2)}" height="${box.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>`;
                    svg = svg.replace(/<\/svg>\s*$/i, `${overlay}</svg>`);
                }
                const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
                triggerDownloadBlob(blob, `${safeFileSlug(getDownloadBase())}.svg`);
                setStatus("SVG downloaded.", "success");
                setTimeout(() => { if (statusEl && statusEl.textContent === "SVG downloaded.") setStatus(""); }, 2200);
            } catch (err) {
                setStatus((err && err.message) || "Failed to export SVG.", "error");
            }
        });
    }

    if (copyPngBtn) {
        copyPngBtn.addEventListener("click", async () => {
            try {
                if (!navigator.clipboard || typeof ClipboardItem === "undefined") {
                    setStatus("Clipboard image copy is not supported in this browser.", "error");
                    return;
                }
                const out = await renderExportCanvas();
                if (!out) return;
                const blob = await new Promise((resolve) => out.toBlob(resolve, "image/png"));
                if (!blob) throw new Error("Failed to render QR image.");
                await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
                setStatus("QR code copied to clipboard.", "success");
                setTimeout(() => { if (statusEl && statusEl.textContent === "QR code copied to clipboard.") setStatus(""); }, 2200);
            } catch (err) {
                setStatus((err && err.message) || "Copy failed. Try Download PNG instead.", "error");
            }
        });
    }

    loadSettings();
    syncWifiPassVisibility();
    setActiveTab(activeTab);
    renderQr();
})();
