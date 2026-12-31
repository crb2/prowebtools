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
    const wifiPassToggle = document.getElementById("qrWifiPassToggle");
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
    const ccTriggers = Array.from(document.querySelectorAll("[data-cc-trigger]"));

    const COUNTRIES = [
        ["AF", "Afghanistan", "+93"], ["AL", "Albania", "+355"], ["DZ", "Algeria", "+213"],
        ["AR", "Argentina", "+54"], ["AM", "Armenia", "+374"], ["AU", "Australia", "+61"],
        ["AT", "Austria", "+43"], ["AZ", "Azerbaijan", "+994"], ["BH", "Bahrain", "+973"],
        ["BD", "Bangladesh", "+880"], ["BY", "Belarus", "+375"], ["BE", "Belgium", "+32"],
        ["BO", "Bolivia", "+591"], ["BA", "Bosnia & Herzegovina", "+387"], ["BR", "Brazil", "+55"],
        ["BG", "Bulgaria", "+359"], ["KH", "Cambodia", "+855"], ["CM", "Cameroon", "+237"],
        ["CA", "Canada", "+1"], ["CL", "Chile", "+56"], ["CN", "China", "+86"],
        ["CO", "Colombia", "+57"], ["CR", "Costa Rica", "+506"], ["HR", "Croatia", "+385"],
        ["CY", "Cyprus", "+357"], ["CZ", "Czechia", "+420"], ["DK", "Denmark", "+45"],
        ["DO", "Dominican Republic", "+1"], ["EC", "Ecuador", "+593"], ["EG", "Egypt", "+20"],
        ["SV", "El Salvador", "+503"], ["EE", "Estonia", "+372"], ["ET", "Ethiopia", "+251"],
        ["FI", "Finland", "+358"], ["FR", "France", "+33"], ["GE", "Georgia", "+995"],
        ["DE", "Germany", "+49"], ["GH", "Ghana", "+233"], ["GR", "Greece", "+30"],
        ["GT", "Guatemala", "+502"], ["HK", "Hong Kong", "+852"], ["HU", "Hungary", "+36"],
        ["IS", "Iceland", "+354"], ["IN", "India", "+91"], ["ID", "Indonesia", "+62"],
        ["IR", "Iran", "+98"], ["IQ", "Iraq", "+964"], ["IE", "Ireland", "+353"],
        ["IL", "Israel", "+972"], ["IT", "Italy", "+39"], ["JM", "Jamaica", "+1"],
        ["JP", "Japan", "+81"], ["JO", "Jordan", "+962"], ["KZ", "Kazakhstan", "+7"],
        ["KE", "Kenya", "+254"], ["KW", "Kuwait", "+965"], ["KG", "Kyrgyzstan", "+996"],
        ["LA", "Laos", "+856"], ["LV", "Latvia", "+371"], ["LB", "Lebanon", "+961"],
        ["LY", "Libya", "+218"], ["LT", "Lithuania", "+370"], ["LU", "Luxembourg", "+352"],
        ["MO", "Macao", "+853"], ["MY", "Malaysia", "+60"], ["MV", "Maldives", "+960"],
        ["MT", "Malta", "+356"], ["MX", "Mexico", "+52"], ["MD", "Moldova", "+373"],
        ["MC", "Monaco", "+377"], ["MN", "Mongolia", "+976"], ["MA", "Morocco", "+212"],
        ["MM", "Myanmar", "+95"], ["NP", "Nepal", "+977"], ["NL", "Netherlands", "+31"],
        ["NZ", "New Zealand", "+64"], ["NG", "Nigeria", "+234"], ["NO", "Norway", "+47"],
        ["OM", "Oman", "+968"], ["PK", "Pakistan", "+92"], ["PS", "Palestine", "+970"],
        ["PA", "Panama", "+507"], ["PY", "Paraguay", "+595"], ["PE", "Peru", "+51"],
        ["PH", "Philippines", "+63"], ["PL", "Poland", "+48"], ["PT", "Portugal", "+351"],
        ["QA", "Qatar", "+974"], ["RO", "Romania", "+40"], ["RU", "Russia", "+7"],
        ["SA", "Saudi Arabia", "+966"], ["RS", "Serbia", "+381"], ["SG", "Singapore", "+65"],
        ["SK", "Slovakia", "+421"], ["SI", "Slovenia", "+386"], ["ZA", "South Africa", "+27"],
        ["KR", "South Korea", "+82"], ["ES", "Spain", "+34"], ["LK", "Sri Lanka", "+94"],
        ["SE", "Sweden", "+46"], ["CH", "Switzerland", "+41"], ["TW", "Taiwan", "+886"],
        ["TH", "Thailand", "+66"], ["TN", "Tunisia", "+216"], ["TR", "Turkey", "+90"],
        ["AE", "United Arab Emirates", "+971"], ["UA", "Ukraine", "+380"], ["GB", "United Kingdom", "+44"],
        ["US", "United States", "+1"], ["UY", "Uruguay", "+598"], ["UZ", "Uzbekistan", "+998"],
        ["VE", "Venezuela", "+58"], ["VN", "Vietnam", "+84"], ["YE", "Yemen", "+967"],
        ["ZM", "Zambia", "+260"], ["ZW", "Zimbabwe", "+263"]
    ];

    function detectDefaultCountryIso() {
        try {
            const loc = (navigator.language || "").toUpperCase();
            const part = loc.includes("-") ? loc.split("-")[1] : "";
            if (part && COUNTRIES.some(([iso]) => iso === part)) return part;
        } catch (_) {}
        return "US";
    }

    function getCountryByIso(iso) {
        const up = String(iso || "").toUpperCase();
        return COUNTRIES.find(([code]) => code === up) || COUNTRIES.find(([code]) => code === "US") || COUNTRIES[0];
    }

    let phoneCountryIso = detectDefaultCountryIso();

    function syncCountryTriggers() {
        const isCustom = phoneCountryIso === "CUSTOM";
        const [iso, name, dial] = isCustom ? ["#", "Custom number", "Custom"] : getCountryByIso(phoneCountryIso);
        ccTriggers.forEach((btn) => {
            const flagEl = btn.querySelector(".qr-cc-flag");
            const isoEl = btn.querySelector(".qr-cc-iso");
            const dialEl = btn.querySelector(".qr-cc-dial");
            if (isCustom) {
                if (flagEl) flagEl.hidden = true;
                if (isoEl) { isoEl.hidden = false; isoEl.textContent = "#"; }
            } else {
                const code = iso.toLowerCase();
                if (flagEl) {
                    flagEl.hidden = false;
                    flagEl.src = `https://flagcdn.com/w20/${code}.png`;
                    flagEl.srcset = `https://flagcdn.com/w40/${code}.png 2x`;
                    flagEl.alt = iso;
                }
                if (isoEl) { isoEl.hidden = true; isoEl.textContent = iso; }
            }
            if (dialEl) dialEl.textContent = dial;
            btn.title = isCustom ? "Custom phone number (no auto country code)" : `${name} (${dial})`;
        });
        [phoneNum, smsNum, vcardPhone].forEach((el) => {
            if (!el) return;
            el.placeholder = isCustom ? "+1 555 123 4567" : "555 123 4567";
        });
    }

    function buildFullPhone(rawVal) {
        const cleaned = String(rawVal || "").trim().replace(/\s+/g, "");
        if (!cleaned) return "";
        if (phoneCountryIso === "CUSTOM" || cleaned.startsWith("+")) return cleaned;
        const [, , dial] = getCountryByIso(phoneCountryIso);
        return `${dial}${cleaned}`;
    }
    const vcardEmail = document.getElementById("qrVcardEmail");
    const vcardOrg = document.getElementById("qrVcardOrg");
    const vcardUrl = document.getElementById("qrVcardUrl");

    const fgColor = document.getElementById("qrFgColor");
    const bgColor = document.getElementById("qrBgColor");
    const fgTrigger = document.getElementById("qrFgTrigger");
    const bgTrigger = document.getElementById("qrBgTrigger");
    const fgSwatch = document.getElementById("qrFgSwatch");
    const bgSwatch = document.getElementById("qrBgSwatch");
    const fgHexText = document.getElementById("qrFgHexText");
    const bgHexText = document.getElementById("qrBgHexText");
    const swapColorsBtn = document.getElementById("qrSwapColorsBtn");
    const prevColorBtn = document.getElementById("qrPrevColorBtn");
    const nextColorBtn = document.getElementById("qrNextColorBtn");
    const randomColorsBtn = document.getElementById("qrRandomColorsBtn");
    const resetColorsBtn = document.getElementById("qrResetColorsBtn");
    const sizeSelect = document.getElementById("qrSize");
    const ecSelect = document.getElementById("qrEc");
    const marginInput = document.getElementById("qrMargin");
    const marginVal = document.getElementById("qrMarginVal");

    const logoInput = document.getElementById("qrLogoInput");
    const logoPickBtn = document.getElementById("qrLogoPickBtn");
    const logoAdjustBtn = document.getElementById("qrLogoAdjustBtn");
    const logoClearBtn = document.getElementById("qrLogoClearBtn");
    const logoNameEl = document.getElementById("qrLogoName");

    const downloadPngBtn = document.getElementById("qrDownloadPngBtn");
    const downloadSvgBtn = document.getElementById("qrDownloadSvgBtn");
    const copyPngBtn = document.getElementById("qrCopyPngBtn");

    const DB_NAME = "pwt_qr_db";
    const DB_STORE = "logo";

    const POPULAR_COLOR_COMBOS = [
        ["#000000", "#FFFFFF"],
        ["#0F172A", "#FFFFFF"],
        ["#1D4ED8", "#EFF6FF"],
        ["#312E81", "#EEF2FF"],
        ["#0F766E", "#F0FDFA"],
        ["#14532D", "#F7FEE7"],
        ["#047857", "#ECFDF5"],
        ["#991B1B", "#FEF2F2"],
        ["#581C3C", "#FDF2F8"],
        ["#581C87", "#FAF5FF"],
        ["#6D28D9", "#F5F3FF"],
        ["#9A3412", "#FFF7ED"],
        ["#451A03", "#FFFBEB"],
        ["#1E293B", "#FFFFFF"],
        ["#1E40AF", "#FFFFFF"],
        ["#9D174D", "#FFF1F2"],
        ["#1E3A8A", "#F0F9FF"],
        ["#365314", "#F7F6F0"],
        ["#4A044E", "#FDF4FF"],
        ["#0C4A6E", "#F8FAFC"],
        ["#F59E0B", "#0F0F0F"],
        ["#FFFFFF", "#0F172A"],
        ["#34D399", "#111827"],
        ["#38BDF8", "#0B1120"],
        ["#FDA4AF", "#1C1917"],
        ["#FBBF24", "#1E293B"],
        ["#B91C1C", "#FEFCE8"],
        ["#115E59", "#FEFCE8"]
    ];
    const MAX_COLOR_HISTORY = 50;
    let colorHistory = [{ fg: "#000000", bg: "#FFFFFF" }];
    let colorHistoryIdx = 0;

    let activeTab = "text";
    let logoDataUrl = "";
    let origLogoDataUrl = "";
    let logoCropState = null;
    let logoImg = null;
    let logoLabel = "";
    let renderTimer = 0;
    let isRestoring = false;

    function openQrDb() {
        return new Promise((resolve, reject) => {
            if (typeof indexedDB === "undefined") { reject(new Error("no idb")); return; }
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = () => {
                if (!req.result.objectStoreNames.contains(DB_STORE)) req.result.createObjectStore(DB_STORE);
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error || new Error("idb error"));
        });
    }

    async function saveLogoDb(dataUrl, label, origDataUrl = "", cropState = null) {
        try {
            const db = await openQrDb();
            await new Promise((res, rej) => {
                const tx = db.transaction(DB_STORE, "readwrite");
                tx.objectStore(DB_STORE).put({ dataUrl, label, origDataUrl: origDataUrl || dataUrl, cropState }, "current");
                tx.oncomplete = res;
                tx.onerror = () => rej(tx.error);
            });
            db.close();
        } catch (_) {}
    }

    async function loadLogoDb() {
        try {
            const db = await openQrDb();
            const rec = await new Promise((res, rej) => {
                const tx = db.transaction(DB_STORE, "readonly");
                const r = tx.objectStore(DB_STORE).get("current");
                r.onsuccess = () => res(r.result || null);
                r.onerror = () => rej(r.error);
            });
            db.close();
            return rec && rec.dataUrl ? rec : null;
        } catch (_) { return null; }
    }

    async function deleteLogoDb() {
        try {
            const db = await openQrDb();
            await new Promise((res, rej) => {
                const tx = db.transaction(DB_STORE, "readwrite");
                tx.objectStore(DB_STORE).delete("current");
                tx.oncomplete = res;
                tx.onerror = () => rej(tx.error);
            });
            db.close();
        } catch (_) {}
    }

    function syncCustomSelect(el) {
        if (!el) return;
        const wrap = el.closest(".pwt-select-wrap");
        if (!wrap) return;
        const label = wrap.querySelector(".pwt-select-label");
        const opt = el.options && el.selectedIndex >= 0 ? el.options[el.selectedIndex] : null;
        if (label && opt) label.textContent = opt.textContent || "";
        wrap.querySelectorAll(".pwt-select-option").forEach((btn) => {
            const active = btn.dataset.value === el.value;
            btn.classList.toggle("is-selected", active);
            btn.setAttribute("aria-selected", active ? "true" : "false");
        });
    }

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
                const to = (emailTo?.value || "").trim().replace(/\s+/g, "");
                if (!to) return "";
                const params = [];
                if ((emailSubj?.value || "").trim()) params.push(`subject=${encodeURIComponent(emailSubj.value.trim())}`);
                if ((emailBody?.value || "").trim()) params.push(`body=${encodeURIComponent(emailBody.value.trim())}`);
                return `mailto:${to}${params.length ? `?${params.join("&")}` : ""}`;
            }
            case "phone": {
                const num = buildFullPhone(phoneNum?.value || "");
                return num || "";
            }
            case "sms": {
                const num = buildFullPhone(smsNum?.value || "");
                if (!num) return "";
                const msg = (smsMsg?.value || "").trim();
                return msg ? `SMSTO:${num}:${msg}` : `SMSTO:${num}`;
            }
            case "vcard": {
                const fn = (vcardName?.value || "").trim();
                const ph = buildFullPhone(vcardPhone?.value || "");
                const em = (vcardEmail?.value || "").trim().replace(/\s+/g, "");
                const org = (vcardOrg?.value || "").trim();
                const url = (vcardUrl?.value || "").trim().replace(/\s+/g, "");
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

    function getQrGridMetrics(payload, ec, margin, size) {
        let modCount = 29;
        try {
            const qr = window.PwtQRCode.create(payload, { errorCorrectionLevel: ec });
            if (qr && qr.modules && qr.modules.size) modCount = qr.modules.size;
        } catch (_) {}
        const totalMods = modCount + margin * 2;
        const qrPx = totalMods > 0 ? size * (modCount / totalMods) : size;
        return { modCount, totalMods, qrPx };
    }

    function drawLogoOnCanvas(targetCanvas, bgHex, payload, opts) {
        if (!logoImg || !targetCanvas) return;
        const ctx = targetCanvas.getContext("2d");
        if (!ctx) return;
        const size = targetCanvas.width;
        const { qrPx } = payload && opts
            ? getQrGridMetrics(payload, opts.errorCorrectionLevel, opts.margin, size)
            : { qrPx: size * 0.85 };
        // Size logo relative to the actual QR code grid (not the padded canvas)
        // so it stays fast to scan even with large Border Space values.
        const boxSize = Math.round(qrPx * 0.20);
        const pad = Math.max(3, Math.round(boxSize * 0.12));
        const x = Math.round((size - boxSize) / 2);
        const y = Math.round((size - boxSize) / 2);
        const r = Math.max(3, Math.round(boxSize * 0.16));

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
            drawLogoOnCanvas(canvas, opts.color.light, payload, opts);
            canvas.classList.remove("hidden");
            if (placeholderEl) placeholderEl.classList.add("hidden");
            const hardErr = validateActiveTab();
            setActionsDisabled(Boolean(hardErr));
            if (!hardErr && statusEl && statusEl.style.color === "rgb(239, 68, 68)") setStatus("");
        });
    }

    function scheduleRender() {
        if (!isRestoring) saveSettings();
        if (renderTimer) clearTimeout(renderTimer);
        renderTimer = setTimeout(() => {
            renderQr();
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
        if (wifiPassToggle) wifiPassToggle.disabled = isOpen;
        wifiPass.placeholder = isOpen ? "No password required" : "Enter Wi-Fi password";
    }

    if (wifiPassToggle && wifiPass) {
        wifiPassToggle.addEventListener("click", () => {
            const show = wifiPass.type === "password";
            wifiPass.type = show ? "text" : "password";
            wifiPassToggle.setAttribute("aria-pressed", show ? "true" : "false");
            wifiPassToggle.title = show ? "Hide password" : "Show password";
            wifiPassToggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
            const eyeShow = wifiPassToggle.querySelector(".qr-eye-show");
            const eyeHide = wifiPassToggle.querySelector(".qr-eye-hide");
            if (eyeShow) eyeShow.style.display = show ? "none" : "";
            if (eyeHide) eyeHide.style.display = show ? "" : "none";
        });
    }

    function saveSettings() {
        if (isRestoring) return;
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
                phoneCountryIso,
                vcardName: vcardName?.value || "",
                vcardPhone: vcardPhone?.value || "",
                vcardEmail: vcardEmail?.value || "",
                vcardOrg: vcardOrg?.value || "",
                vcardUrl: vcardUrl?.value || "",
                fg: fgColor?.value || "#000000",
                bg: bgColor?.value || "#FFFFFF",
                colorHistory,
                colorHistoryIdx,
                size: sizeSelect?.value || "1024",
                ec: ecSelect?.value || "M",
                margin: marginInput?.value ?? "2",
                logoLabel,
                logoDataUrl: logoDataUrl && logoDataUrl.length < 250000 ? logoDataUrl : ""
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (_) {}
    }

    function applyLogoFromDataUrl(dataUrl, label, { persist = true, origDataUrl = null, cropState = null } = {}) {
        if (!dataUrl) {
            logoDataUrl = "";
            origLogoDataUrl = "";
            logoCropState = null;
            logoImg = null;
            logoLabel = "";
            if (logoNameEl) logoNameEl.textContent = "None";
            if (logoAdjustBtn) logoAdjustBtn.classList.add("hidden");
            if (logoClearBtn) logoClearBtn.classList.add("hidden");
            if (ecSelect) {
                ecSelect.disabled = false;
                syncCustomSelect(ecSelect);
            }
            if (persist) {
                void deleteLogoDb();
                saveSettings();
            }
            scheduleRender();
            return;
        }
        const img = new Image();
        img.onload = () => {
            logoDataUrl = dataUrl;
            origLogoDataUrl = origDataUrl || dataUrl;
            logoCropState = cropState || null;
            logoImg = img;
            logoLabel = label || "Logo";
            if (logoNameEl) logoNameEl.textContent = logoLabel;
            if (logoAdjustBtn) logoAdjustBtn.classList.remove("hidden");
            if (logoClearBtn) logoClearBtn.classList.remove("hidden");
            if (ecSelect) {
                ecSelect.value = "H";
                ecSelect.disabled = true;
                syncCustomSelect(ecSelect);
            }
            if (persist) {
                void saveLogoDb(dataUrl, logoLabel, origLogoDataUrl, logoCropState);
                saveSettings();
            }
            renderQr();
        };
        img.onerror = () => {
            setStatus("Could not read logo image.", "error");
        };
        img.src = dataUrl;
    }

    function loadSettings() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            const s = JSON.parse(raw);
            if (!s || typeof s !== "object") return null;
            if (textInput && typeof s.text === "string") textInput.value = s.text.trim();
            if (wifiSsid && typeof s.wifiSsid === "string") wifiSsid.value = s.wifiSsid;
            if (wifiPass && typeof s.wifiPass === "string") wifiPass.value = s.wifiPass;
            if (wifiEnc && typeof s.wifiEnc === "string") { wifiEnc.value = s.wifiEnc; syncCustomSelect(wifiEnc); }
            if (wifiHidden && typeof s.wifiHidden === "boolean") wifiHidden.checked = s.wifiHidden;
            if (emailTo && typeof s.emailTo === "string") emailTo.value = s.emailTo.replace(/\s+/g, "");
            if (emailSubj && typeof s.emailSubj === "string") emailSubj.value = s.emailSubj.trim();
            if (emailBody && typeof s.emailBody === "string") emailBody.value = s.emailBody.trim();
            if (phoneNum && typeof s.phoneNum === "string") phoneNum.value = s.phoneNum.trim();
            if (smsNum && typeof s.smsNum === "string") smsNum.value = s.smsNum.trim();
            if (smsMsg && typeof s.smsMsg === "string") smsMsg.value = s.smsMsg.trim();
            if (typeof s.phoneCountryIso === "string") {
                const up = s.phoneCountryIso.toUpperCase();
                if (up === "CUSTOM" || COUNTRIES.some(([iso]) => iso === up)) {
                    phoneCountryIso = up;
                }
            }
            if (vcardName && typeof s.vcardName === "string") vcardName.value = s.vcardName.trim();
            if (vcardPhone && typeof s.vcardPhone === "string") vcardPhone.value = s.vcardPhone.trim();
            if (vcardEmail && typeof s.vcardEmail === "string") vcardEmail.value = s.vcardEmail.replace(/\s+/g, "");
            if (vcardOrg && typeof s.vcardOrg === "string") vcardOrg.value = s.vcardOrg.trim();
            if (vcardUrl && typeof s.vcardUrl === "string") vcardUrl.value = s.vcardUrl.replace(/\s+/g, "");
            if (fgColor && typeof s.fg === "string") fgColor.value = s.fg;
            if (bgColor && typeof s.bg === "string") bgColor.value = s.bg;
            if (Array.isArray(s.colorHistory) && s.colorHistory.length > 0) {
                colorHistory = s.colorHistory
                    .filter((c) => c && typeof c.fg === "string" && typeof c.bg === "string")
                    .map((c) => ({ fg: normalizeHex(c.fg, "#000000"), bg: normalizeHex(c.bg, "#FFFFFF") }))
                    .slice(-MAX_COLOR_HISTORY);
                if (colorHistory.length === 0) {
                    colorHistory = [{ fg: normalizeHex(fgColor?.value, "#000000"), bg: normalizeHex(bgColor?.value, "#FFFFFF") }];
                }
                const savedIdx = Number(s.colorHistoryIdx);
                colorHistoryIdx = Number.isInteger(savedIdx) ? Math.max(0, Math.min(colorHistory.length - 1, savedIdx)) : colorHistory.length - 1;
            } else {
                colorHistory = [{ fg: normalizeHex(fgColor?.value, "#000000"), bg: normalizeHex(bgColor?.value, "#FFFFFF") }];
                colorHistoryIdx = 0;
            }
            if (sizeSelect && typeof s.size === "string") { sizeSelect.value = s.size; syncCustomSelect(sizeSelect); }
            if (ecSelect && typeof s.ec === "string") { ecSelect.value = s.ec; syncCustomSelect(ecSelect); }
            if (marginInput && s.margin !== undefined) marginInput.value = String(s.margin);
            if (typeof s.activeTab === "string") activeTab = s.activeTab;
            return s;
        } catch (_) {
            return null;
        }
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
        drawLogoOnCanvas(outCanvas, opts.color.light, payload, opts);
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

    // Auto-strip all whitespace in email/URL fields (immediately on input & blur)
    [emailTo, vcardEmail, vcardUrl].forEach((el) => {
        if (!el) return;
        const stripAll = () => {
            const cleaned = el.value.replace(/\s+/g, "");
            if (cleaned !== el.value) {
                el.value = cleaned;
                scheduleRender();
            }
        };
        el.addEventListener("input", stripAll);
        el.addEventListener("change", stripAll);
        el.addEventListener("blur", stripAll);
    });

    // Trim accidental leading/trailing spaces on blur (keeps intentional spaces inside messages/names)
    [textInput, emailSubj, emailBody, phoneNum, smsNum, smsMsg, vcardName, vcardPhone, vcardOrg].forEach((el) => {
        if (!el) return;
        el.addEventListener("blur", () => {
            const trimmed = el.value.trim();
            if (trimmed !== el.value) {
                el.value = trimmed;
                scheduleRender();
            }
        });
    });

    if (wifiEnc) {
        wifiEnc.addEventListener("change", syncWifiPassVisibility);
    }

    function syncColorHistoryButtons() {
        if (prevColorBtn) prevColorBtn.disabled = colorHistoryIdx <= 0;
        if (nextColorBtn) nextColorBtn.disabled = colorHistoryIdx >= colorHistory.length - 1;
    }

    function pushColorHistory(fgVal, bgVal) {
        const fg = normalizeHex(fgVal, "#000000");
        const bg = normalizeHex(bgVal, "#FFFFFF");
        const cur = colorHistory[colorHistoryIdx];
        if (cur && cur.fg === fg && cur.bg === bg) {
            syncColorHistoryButtons();
            return;
        }
        if (colorHistoryIdx < colorHistory.length - 1) {
            colorHistory = colorHistory.slice(0, colorHistoryIdx + 1);
        }
        colorHistory.push({ fg, bg });
        if (colorHistory.length > MAX_COLOR_HISTORY) {
            colorHistory.shift();
        }
        colorHistoryIdx = colorHistory.length - 1;
        syncColorHistoryButtons();
    }

    function applyColorPair(fg, bg, { recordHistory = true } = {}) {
        if (!fgColor || !bgColor) return;
        const nfg = normalizeHex(fg, "#000000");
        const nbg = normalizeHex(bg, "#FFFFFF");
        fgColor.value = nfg.toLowerCase();
        bgColor.value = nbg.toLowerCase();
        if (recordHistory) pushColorHistory(nfg, nbg);
        syncColorTriggers();
        scheduleRender();
    }

    function blurActiveTextField() {
        const ae = document.activeElement;
        if (ae && (ae.tagName === "TEXTAREA" || (ae.tagName === "INPUT" && !/^(button|checkbox|radio|range|color|file|submit|reset)$/i.test(ae.type)))) {
            ae.blur();
        }
    }

    if (swapColorsBtn && fgColor && bgColor) {
        swapColorsBtn.addEventListener("click", () => {
            blurActiveTextField();
            applyColorPair(bgColor.value, fgColor.value, { recordHistory: true });
        });
    }

    const colorRowEl = document.querySelector("#qrCard .qr-color-row");
    if (colorRowEl) {
        // Prevent rapid/double clicks on desktop from triggering text selection on nearby labels
        // without blocking input blur on touch devices (which kept the mobile keyboard open)
        colorRowEl.addEventListener("mousedown", (ev) => {
            const ae = document.activeElement;
            const isTextFocused = Boolean(ae && (ae.tagName === "TEXTAREA" || (ae.tagName === "INPUT" && !/^(button|checkbox|radio|range|color|file|submit|reset)$/i.test(ae.type))));
            if (isTextFocused || window.matchMedia?.("(pointer: coarse)").matches) return;
            if (ev.detail > 1 || ev.target.closest(".qr-color-tools, #qrSwapColorsBtn")) {
                ev.preventDefault();
            }
        });
    }

    if (prevColorBtn && fgColor && bgColor) {
        prevColorBtn.addEventListener("click", () => {
            blurActiveTextField();
            if (colorHistoryIdx <= 0) return;
            colorHistoryIdx -= 1;
            const entry = colorHistory[colorHistoryIdx];
            syncColorHistoryButtons();
            applyColorPair(entry.fg, entry.bg, { recordHistory: false });
        });
    }

    if (nextColorBtn && fgColor && bgColor) {
        nextColorBtn.addEventListener("click", () => {
            blurActiveTextField();
            if (colorHistoryIdx >= colorHistory.length - 1) return;
            colorHistoryIdx += 1;
            const entry = colorHistory[colorHistoryIdx];
            syncColorHistoryButtons();
            applyColorPair(entry.fg, entry.bg, { recordHistory: false });
        });
    }

    if (randomColorsBtn && fgColor && bgColor) {
        randomColorsBtn.addEventListener("click", () => {
            blurActiveTextField();
            const curFg = normalizeHex(fgColor.value, "#000000");
            const curBg = normalizeHex(bgColor.value, "#FFFFFF");
            const candidates = POPULAR_COLOR_COMBOS.filter(([f, b]) => f !== curFg || b !== curBg);
            const pool = candidates.length > 0 ? candidates : POPULAR_COLOR_COMBOS;
            const [fg, bg] = pool[Math.floor(Math.random() * pool.length)];
            applyColorPair(fg, bg, { recordHistory: true });
        });
    }

    if (resetColorsBtn && fgColor && bgColor) {
        resetColorsBtn.addEventListener("click", () => {
            blurActiveTextField();
            applyColorPair("#000000", "#FFFFFF", { recordHistory: true });
        });
    }

    function normalizeHex(val, fallback = "#000000") {
        let s = String(val || "").trim();
        if (!s.startsWith("#")) s = `#${s}`;
        if (/^#[0-9a-f]{3}$/i.test(s)) {
            s = `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
        }
        return /^#[0-9a-f]{6}$/i.test(s) ? s.toUpperCase() : fallback;
    }

    function syncColorTriggers() {
        const fg = normalizeHex(fgColor?.value, "#000000");
        const bg = normalizeHex(bgColor?.value, "#FFFFFF");
        if (fgSwatch) fgSwatch.style.backgroundColor = fg;
        if (bgSwatch) bgSwatch.style.backgroundColor = bg;
        if (fgHexText) fgHexText.textContent = fg;
        if (bgHexText) bgHexText.textContent = bg;
        if (resetColorsBtn) resetColorsBtn.disabled = fg === "#000000" && bg === "#FFFFFF";
        syncColorHistoryButtons();
    }

    function hexToHsv(hex) {
        const h = normalizeHex(hex, "#000000");
        const r = parseInt(h.slice(1, 3), 16) / 255;
        const g = parseInt(h.slice(3, 5), 16) / 255;
        const b = parseInt(h.slice(5, 7), 16) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
        let hue = 0;
        if (d !== 0) {
            if (max === r) hue = ((g - b) / d + (g < b ? 6 : 0)) / 6;
            else if (max === g) hue = ((b - r) / d + 2) / 6;
            else hue = ((r - g) / d + 4) / 6;
        }
        return { h: hue * 360, s: max === 0 ? 0 : d / max, v: max };
    }

    function hsvToHex(h, s, v) {
        const hh = ((h % 360) + 360) % 360;
        const c = v * s;
        const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
        const m = v - c;
        let r = 0, g = 0, b = 0;
        if (hh < 60) { r = c; g = x; }
        else if (hh < 120) { r = x; g = c; }
        else if (hh < 180) { g = c; b = x; }
        else if (hh < 240) { g = x; b = c; }
        else if (hh < 300) { r = x; b = c; }
        else { r = c; b = x; }
        const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, "0");
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
    }

    (function initModernColorPicker() {
        if (!fgTrigger && !bgTrigger) return;
        const presets = ["#000000", "#FFFFFF", "#1E293B", "#0F766E", "#1D4ED8", "#7C3AED", "#DC2626", "#D97706", "#16A34A", "#DB2777"];
        const pop = document.createElement("div");
        pop.id = "qrColorPopover";
        pop.className = "qr-cp-popover";
        pop.hidden = true;
        pop.setAttribute("role", "dialog");
        pop.setAttribute("aria-label", "Color picker");
        pop.innerHTML = `
            <div class="qr-cp-sv"><div class="qr-cp-sv-thumb"></div></div>
            <div class="qr-cp-hue-row">
                <div class="qr-cp-preview"></div>
                <div class="qr-cp-hue"><div class="qr-cp-hue-thumb"></div></div>
                <button type="button" class="qr-cp-eye${typeof EyeDropper === "function" ? "" : " hidden"}" title="Pick from screen" aria-label="Pick color from screen">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg>
                </button>
            </div>
            <div class="qr-cp-hex-row">
                <span>HEX</span>
                <input type="text" class="qr-cp-hex" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Hex color code">
            </div>
            <div class="qr-cp-presets">
                ${presets.map((c) => `<button type="button" class="qr-cp-dot" data-color="${c}" style="background:${c} !important;" title="${c}" aria-label="${c}"></button>`).join("")}
            </div>
        `;
        document.body.appendChild(pop);

        const svEl = pop.querySelector(".qr-cp-sv");
        const svThumb = pop.querySelector(".qr-cp-sv-thumb");
        const hueEl = pop.querySelector(".qr-cp-hue");
        const hueThumb = pop.querySelector(".qr-cp-hue-thumb");
        const previewEl = pop.querySelector(".qr-cp-preview");
        const eyeBtn = pop.querySelector(".qr-cp-eye");
        const hexInput = pop.querySelector(".qr-cp-hex");

        let activeInput = null;
        let activeTrigger = null;
        let hsv = { h: 0, s: 0, v: 0 };

        function paintPicker() {
            const hex = hsvToHex(hsv.h, hsv.s, hsv.v);
            svEl.style.backgroundColor = hsvToHex(hsv.h, 1, 1);
            svThumb.style.left = `${hsv.s * 100}%`;
            svThumb.style.top = `${(1 - hsv.v) * 100}%`;
            hueThumb.style.left = `${(hsv.h / 360) * 100}%`;
            hueThumb.style.backgroundColor = hsvToHex(hsv.h, 1, 1);
            previewEl.style.backgroundColor = hex;
            if (document.activeElement !== hexInput) hexInput.value = hex;
            if (activeInput) {
                activeInput.value = hex.toLowerCase();
                syncColorTriggers();
                scheduleRender();
            }
        }

        function positionPopover() {
            if (!activeTrigger || pop.hidden) return;
            const r = activeTrigger.getBoundingClientRect();
            const pw = pop.offsetWidth || 248;
            const ph = pop.offsetHeight || 276;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            let left = r.left;
            if (left + pw > vw - 8) left = vw - pw - 8;
            if (left < 8) left = 8;
            const spaceBelow = vh - r.bottom - 8;
            let top = spaceBelow >= ph || spaceBelow >= r.top - 8 ? r.bottom + 8 : Math.max(8, r.top - ph - 8);
            pop.style.left = `${Math.round(left)}px`;
            pop.style.top = `${Math.round(top)}px`;
        }

        function closePopover() {
            pop.hidden = true;
            if (activeTrigger) activeTrigger.setAttribute("aria-expanded", "false");
            activeInput = null;
            activeTrigger = null;
        }

        function openPopover(input, trigger) {
            if (!pop.hidden && activeInput === input) {
                closePopover();
                return;
            }
            if (activeTrigger) activeTrigger.setAttribute("aria-expanded", "false");
            activeInput = input;
            activeTrigger = trigger;
            hsv = hexToHsv(input.value);
            pop.hidden = false;
            trigger.setAttribute("aria-expanded", "true");
            paintPicker();
            positionPopover();
        }

        function bindDrag(el, onPoint) {
            const move = (ev) => {
                const rect = el.getBoundingClientRect();
                const x = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
                const y = Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height));
                onPoint(x, y);
            };
            el.addEventListener("pointerdown", (ev) => {
                ev.preventDefault();
                el.setPointerCapture?.(ev.pointerId);
                move(ev);
                const onMove = (e) => move(e);
                const onUp = () => {
                    el.removeEventListener("pointermove", onMove);
                    el.removeEventListener("pointerup", onUp);
                    el.removeEventListener("pointercancel", onUp);
                    if (fgColor && bgColor) {
                        pushColorHistory(fgColor.value, bgColor.value);
                        saveSettings();
                    }
                };
                el.addEventListener("pointermove", onMove);
                el.addEventListener("pointerup", onUp);
                el.addEventListener("pointercancel", onUp);
            });
        }

        bindDrag(svEl, (x, y) => {
            hsv.s = x;
            hsv.v = 1 - y;
            paintPicker();
        });
        bindDrag(hueEl, (x) => {
            hsv.h = x * 360;
            paintPicker();
        });

        hexInput.addEventListener("input", () => {
            const clean = hexInput.value.trim();
            if (/^#?[0-9a-f]{6}$/i.test(clean)) {
                hsv = hexToHsv(clean);
                paintPicker();
            }
        });
        hexInput.addEventListener("blur", () => {
            hexInput.value = hsvToHex(hsv.h, hsv.s, hsv.v);
            if (fgColor && bgColor) {
                pushColorHistory(fgColor.value, bgColor.value);
                saveSettings();
            }
        });

        pop.querySelectorAll(".qr-cp-dot").forEach((dot) => {
            dot.addEventListener("click", () => {
                hsv = hexToHsv(dot.dataset.color || "#000000");
                paintPicker();
                if (fgColor && bgColor) {
                    pushColorHistory(fgColor.value, bgColor.value);
                    saveSettings();
                }
            });
        });

        if (eyeBtn && typeof EyeDropper === "function") {
            eyeBtn.addEventListener("click", async () => {
                try {
                    const res = await new EyeDropper().open();
                    if (res && res.sRGBHex) {
                        hsv = hexToHsv(res.sRGBHex);
                        paintPicker();
                        if (fgColor && bgColor) {
                            pushColorHistory(fgColor.value, bgColor.value);
                            saveSettings();
                        }
                    }
                } catch (_) {}
            });
        }

        if (fgTrigger && fgColor) fgTrigger.addEventListener("click", () => openPopover(fgColor, fgTrigger));
        if (bgTrigger && bgColor) bgTrigger.addEventListener("click", () => openPopover(bgColor, bgTrigger));

        document.addEventListener("pointerdown", (ev) => {
            if (pop.hidden) return;
            if (pop.contains(ev.target)) return;
            if (fgTrigger && fgTrigger.contains(ev.target)) return;
            if (bgTrigger && bgTrigger.contains(ev.target)) return;
            closePopover();
        });
        document.addEventListener("keydown", (ev) => {
            if (ev.key === "Escape" && !pop.hidden) closePopover();
        });
        window.addEventListener("resize", positionPopover);
        window.addEventListener("scroll", positionPopover, true);
    })();

    const logoCropper = (() => {
        const modal = document.getElementById("qrCropModal");
        const stage = document.getElementById("qrCropStage");
        const cropCanvas = document.getElementById("qrCropCanvas");
        const subEl = document.getElementById("qrCropSub");
        const zoomInput = document.getElementById("qrCropZoom");
        const zoomValEl = document.getElementById("qrCropZoomVal");
        const closeBtn = document.getElementById("qrCropCloseBtn");
        const cancelBtn = document.getElementById("qrCropCancelBtn");
        const applyBtn = document.getElementById("qrCropApplyBtn");
        const modeBtns = modal ? Array.from(modal.querySelectorAll("[data-crop-mode]")) : [];

        let activeImg = null;
        let activeOrigUrl = "";
        let activeLabel = "";
        let mode = "fill"; // "fill" | "fit"
        let zoom = 1;
        let offsetX = 0;
        let offsetY = 0;
        let prevOverflow = "";

        function syncZoomTrack() {
            if (!zoomInput) return;
            const min = Number(zoomInput.min || 1);
            const max = Number(zoomInput.max || 3);
            const pct = max > min ? ((zoom - min) / (max - min)) * 100 : 0;
            zoomInput.style.setProperty("--progress", `${Math.max(0, Math.min(100, pct))}%`);
            if (zoomValEl) zoomValEl.textContent = `${zoom.toFixed(1)}\u00d7`;
        }

        function getDrawMetrics(viewSize) {
            const nw = activeImg.naturalWidth || 1;
            const nh = activeImg.naturalHeight || 1;
            const baseScale = mode === "fill"
                ? Math.max(viewSize / nw, viewSize / nh)
                : Math.min(viewSize / nw, viewSize / nh);
            const scale = baseScale * zoom;
            const dw = nw * scale;
            const dh = nh * scale;
            return { dw, dh, scale, nw, nh };
        }

        function clampOffsets(viewSize) {
            if (!activeImg) return;
            const { dw, dh } = getDrawMetrics(viewSize);
            let maxX;
            let maxY;
            if (mode === "fill") {
                maxX = Math.max(0, (dw - viewSize) / 2);
                maxY = Math.max(0, (dh - viewSize) / 2);
            } else {
                maxX = dw > viewSize
                    ? (dw - viewSize) / 2
                    : Math.max((viewSize - dw) / 2, Math.round(viewSize * 0.45));
                maxY = dh > viewSize
                    ? (dh - viewSize) / 2
                    : Math.max((viewSize - dh) / 2, Math.round(viewSize * 0.45));
            }
            offsetX = Math.max(-maxX, Math.min(maxX, offsetX));
            offsetY = Math.max(-maxY, Math.min(maxY, offsetY));
        }

        function drawToCanvas(targetCanvas, outSize) {
            if (!activeImg || !targetCanvas) return;
            const ctx = targetCanvas.getContext("2d");
            if (!ctx) return;
            const ratio = outSize / (cropCanvas ? cropCanvas.width : outSize);
            ctx.clearRect(0, 0, outSize, outSize);
            const { dw, dh } = getDrawMetrics(outSize);
            const ox = offsetX * ratio;
            const oy = offsetY * ratio;
            const dx = (outSize - dw) / 2 + ox;
            const dy = (outSize - dh) / 2 + oy;
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(activeImg, dx, dy, dw, dh);
        }

        function renderPreview() {
            if (!activeImg || !cropCanvas) return;
            const size = cropCanvas.width;
            clampOffsets(size);
            drawToCanvas(cropCanvas, size);
            syncZoomTrack();
        }

        function close() {
            if (!modal) return;
            modal.hidden = true;
            activeImg = null;
            activeOrigUrl = "";
            activeLabel = "";
            document.body.style.overflow = prevOverflow;
        }

        function open(img, label, initialState = null, { isReadjust = false } = {}) {
            if (!modal || !cropCanvas || !zoomInput) {
                applyLogoFromDataUrl(img.src, label);
                return;
            }
            activeImg = img;
            activeOrigUrl = img.src;
            activeLabel = label;
            mode = initialState && initialState.mode === "fit" ? "fit" : "fill";
            zoom = initialState && Number.isFinite(Number(initialState.zoom))
                ? Math.max(1, Math.min(3, Number(initialState.zoom)))
                : 1;
            offsetX = initialState && Number.isFinite(Number(initialState.offsetX)) ? Number(initialState.offsetX) : 0;
            offsetY = initialState && Number.isFinite(Number(initialState.offsetY)) ? Number(initialState.offsetY) : 0;
            zoomInput.value = zoom.toFixed(2);
            modeBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.cropMode === mode));
            const nw = img.naturalWidth || 0;
            const nh = img.naturalHeight || 0;
            if (subEl) {
                subEl.textContent = isReadjust
                    ? `Drag or zoom to readjust your 1:1 logo (${nw} \u00d7 ${nh}).`
                    : `This image isn\u2019t square (${nw} \u00d7 ${nh}). Drag or zoom to frame a 1:1 logo.`;
            }
            prevOverflow = document.body.style.overflow;
            document.body.style.overflow = "hidden";
            modal.hidden = false;
            renderPreview();
        }

        if (modal) {
            modeBtns.forEach((btn) => {
                btn.addEventListener("click", () => {
                    mode = btn.dataset.cropMode === "fit" ? "fit" : "fill";
                    zoom = 1;
                    offsetX = 0;
                    offsetY = 0;
                    if (zoomInput) zoomInput.value = "1";
                    modeBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.cropMode === mode));
                    renderPreview();
                });
            });

            if (zoomInput) {
                zoomInput.addEventListener("input", () => {
                    zoom = Math.max(1, Math.min(3, Number(zoomInput.value || 1)));
                    renderPreview();
                });
            }

            if (stage) {
                let dragging = false;
                let activePointerId = null;
                let startX = 0;
                let startY = 0;
                let startOx = 0;
                let startOy = 0;

                const onMove = (ev) => {
                    if (!dragging || !activeImg || !cropCanvas) return;
                    if (activePointerId !== null && ev.pointerId !== activePointerId) return;
                    ev.preventDefault();
                    const rect = stage.getBoundingClientRect();
                    const scaleFactor = rect.width > 0 ? cropCanvas.width / rect.width : 1;
                    offsetX = startOx + (ev.clientX - startX) * scaleFactor;
                    offsetY = startOy + (ev.clientY - startY) * scaleFactor;
                    renderPreview();
                };

                const endDrag = (ev) => {
                    if (!dragging) return;
                    if (ev && activePointerId !== null && ev.pointerId != null && ev.pointerId !== activePointerId) return;
                    dragging = false;
                    stage.classList.remove("is-dragging");
                    if (activePointerId !== null) {
                        try { stage.releasePointerCapture(activePointerId); } catch (_) {}
                    }
                    activePointerId = null;
                    window.removeEventListener("pointermove", onMove);
                    window.removeEventListener("pointerup", endDrag);
                    window.removeEventListener("pointercancel", endDrag);
                };

                stage.addEventListener("pointerdown", (ev) => {
                    if (!activeImg) return;
                    if (ev.button !== 0 && ev.pointerType === "mouse") return;
                    ev.preventDefault();
                    ev.stopPropagation();
                    dragging = true;
                    activePointerId = ev.pointerId != null ? ev.pointerId : null;
                    startX = ev.clientX;
                    startY = ev.clientY;
                    startOx = offsetX;
                    startOy = offsetY;
                    stage.classList.add("is-dragging");
                    if (activePointerId !== null) {
                        try { stage.setPointerCapture(activePointerId); } catch (_) {}
                    }
                    window.addEventListener("pointermove", onMove, { passive: false });
                    window.addEventListener("pointerup", endDrag);
                    window.addEventListener("pointercancel", endDrag);
                });

                stage.addEventListener("wheel", (ev) => {
                    if (!activeImg || !zoomInput) return;
                    ev.preventDefault();
                    const delta = ev.deltaY < 0 ? 0.08 : -0.08;
                    zoom = Math.max(1, Math.min(3, zoom + delta));
                    zoomInput.value = zoom.toFixed(2);
                    renderPreview();
                }, { passive: false });
            }

            if (closeBtn) closeBtn.addEventListener("click", close);
            if (cancelBtn) cancelBtn.addEventListener("click", close);
            document.addEventListener("keydown", (ev) => {
                if (ev.key === "Escape" && !modal.hidden) close();
            });

            if (applyBtn) {
                applyBtn.addEventListener("click", () => {
                    if (!activeImg) return;
                    const maxDim = Math.max(activeImg.naturalWidth || 512, activeImg.naturalHeight || 512);
                    const outSize = Math.min(1024, Math.max(512, Math.round(maxDim)));
                    const outCanvas = document.createElement("canvas");
                    outCanvas.width = outSize;
                    outCanvas.height = outSize;
                    drawToCanvas(outCanvas, outSize);
                    const croppedUrl = outCanvas.toDataURL("image/png");
                    const label = activeLabel;
                    const origUrl = activeOrigUrl;
                    const savedState = { mode, zoom, offsetX, offsetY };
                    close();
                    applyLogoFromDataUrl(croppedUrl, label, { origDataUrl: origUrl, cropState: savedState });
                });
            }
        }

        return { open };
    })();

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
                const dataUrl = String(reader.result || "");
                const label = window.pwtCleanFileName ? window.pwtCleanFileName(file.name) : file.name;
                const probe = new Image();
                probe.onload = () => {
                    const nw = probe.naturalWidth || 0;
                    const nh = probe.naturalHeight || 0;
                    const tol = Math.max(1, Math.round(Math.max(nw, nh) * 0.005));
                    if (nw > 0 && nh > 0 && Math.abs(nw - nh) > tol) {
                        logoCropper.open(probe, label);
                    } else {
                        applyLogoFromDataUrl(dataUrl, label);
                    }
                };
                probe.onerror = () => {
                    setStatus("Could not read logo image.", "error");
                };
                probe.src = dataUrl;
            };
            reader.readAsDataURL(file);
        });
    }

    function trimTransparentBounds(img) {
        return new Promise((resolve) => {
            const w = img.naturalWidth || 0;
            const h = img.naturalHeight || 0;
            if (!w || !h) { resolve(img); return; }
            try {
                const c = document.createElement("canvas");
                c.width = w;
                c.height = h;
                const ctx = c.getContext("2d");
                if (!ctx) { resolve(img); return; }
                ctx.drawImage(img, 0, 0, w, h);
                const data = ctx.getImageData(0, 0, w, h).data;
                let minX = w, minY = h, maxX = -1, maxY = -1;
                for (let y = 0; y < h; y++) {
                    const rowOff = y * w * 4;
                    for (let x = 0; x < w; x++) {
                        if (data[rowOff + x * 4 + 3] > 8) {
                            if (x < minX) minX = x;
                            if (x > maxX) maxX = x;
                            if (y < minY) minY = y;
                            if (y > maxY) maxY = y;
                        }
                    }
                }
                if (maxX < minX || maxY < minY) { resolve(img); return; }
                const cw = maxX - minX + 1;
                const ch = maxY - minY + 1;
                if (cw >= w - 4 && ch >= h - 4) { resolve(img); return; }
                const out = document.createElement("canvas");
                out.width = cw;
                out.height = ch;
                const octx = out.getContext("2d");
                if (!octx) { resolve(img); return; }
                octx.drawImage(c, minX, minY, cw, ch, 0, 0, cw, ch);
                const trimmedUrl = out.toDataURL("image/png");
                const trimmedImg = new Image();
                trimmedImg.onload = () => resolve(trimmedImg);
                trimmedImg.onerror = () => resolve(img);
                trimmedImg.src = trimmedUrl;
            } catch (_) {
                resolve(img);
            }
        });
    }

    if (logoAdjustBtn) {
        logoAdjustBtn.addEventListener("click", () => {
            const src = origLogoDataUrl || logoDataUrl;
            if (!src) return;
            const isLegacyBaked = !origLogoDataUrl || origLogoDataUrl === logoDataUrl;
            const probe = new Image();
            probe.onload = async () => {
                let target = probe;
                let nextState = logoCropState;
                if (isLegacyBaked && probe.naturalWidth > 0 && probe.naturalWidth === probe.naturalHeight) {
                    const trimmed = await trimTransparentBounds(probe);
                    if (trimmed !== probe) {
                        target = trimmed;
                        nextState = { mode: "fill", zoom: 1, offsetX: 0, offsetY: 0 };
                    }
                }
                logoCropper.open(target, logoLabel || "Logo", nextState, { isReadjust: true });
            };
            probe.onerror = () => {
                setStatus("Could not reopen logo image for adjustment.", "error");
            };
            probe.src = src;
        });
    }

    if (logoClearBtn) {
        logoClearBtn.addEventListener("click", () => {
            applyLogoFromDataUrl("", "");
            saveSettings();
        });
    }

    // --- LIVE FIELD VALIDATION ---
    function isValidEmail(val) {
        const s = String(val || "").trim();
        if (!s || s.includes("..")) return false;
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
    }

    function isValidPhone(val) {
        const s = String(val || "").trim();
        if (!s || !/^[+\d\s()\-*#]+$/.test(s)) return false;
        const digits = s.replace(/\D/g, "");
        if (phoneCountryIso === "CUSTOM") {
            return digits.length >= 3 && digits.length <= 20;
        }
        return digits.length >= 7 && digits.length <= 15;
    }

    function isValidUrl(val) {
        const s = String(val || "").trim();
        if (!s || /\s/.test(s)) return false;
        try {
            const normalized = /^https?:\/\//i.test(s) ? s : `https://${s}`;
            const u = new URL(normalized);
            return (u.protocol === "http:" || u.protocol === "https:") &&
                /^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname);
        } catch (_) {
            return false;
        }
    }

    function setFieldFeedback(input, message, level = "error") {
        if (!input) return;
        const anchor = input.closest(".qr-pass-wrap, .qr-phone-row") || input;
        let msgEl = anchor.nextElementSibling;
        if (!msgEl || !msgEl.classList.contains("qr-field-msg")) {
            msgEl = document.createElement("p");
            msgEl.className = "qr-field-msg";
            msgEl.setAttribute("role", "alert");
            msgEl.hidden = true;
            anchor.parentNode.insertBefore(msgEl, anchor.nextSibling);
        }
        input.classList.remove("qr-is-invalid", "qr-is-warning");
        msgEl.classList.remove("is-warning");
        if (!message) {
            msgEl.textContent = "";
            msgEl.hidden = true;
            input.removeAttribute("aria-invalid");
            return;
        }
        msgEl.textContent = message;
        msgEl.hidden = false;
        if (level === "warning") {
            msgEl.classList.add("is-warning");
            input.classList.add("qr-is-warning");
            input.removeAttribute("aria-invalid");
        } else {
            input.classList.add("qr-is-invalid");
            input.setAttribute("aria-invalid", "true");
        }
    }

    function getValidationForField(el) {
        if (!el) return null;
        const val = el.value || "";
        const trimmed = val.trim();
        if (el === emailTo || el === vcardEmail) {
            if (!trimmed) return null;
            return isValidEmail(trimmed)
                ? null
                : { message: "Enter a valid email address (e.g., name@example.com).", level: "error" };
        }
        if (el === phoneNum || el === smsNum || el === vcardPhone) {
            if (!trimmed) return null;
            return isValidPhone(trimmed)
                ? null
                : {
                    message: phoneCountryIso === "CUSTOM"
                        ? "Enter a valid custom phone number (3\u201320 digits)."
                        : "Enter a valid phone number (7\u201315 digits, e.g., +1 555 123 4567).",
                    level: "error"
                };
        }
        if (el === vcardUrl) {
            if (!trimmed) return null;
            return isValidUrl(trimmed)
                ? null
                : { message: "Enter a valid website URL (e.g., https://example.com).", level: "error" };
        }
        if (el === textInput) {
            if (!trimmed) return null;
            if (/^(https?:\/\/|www\.)/i.test(trimmed) && !isValidUrl(trimmed)) {
                return { message: "This link looks incomplete\u2014double-check the URL.", level: "warning" };
            }
            return null;
        }
        if (el === wifiSsid) {
            if (!val) return null;
            const bytes = new TextEncoder().encode(val).length;
            return bytes > 32
                ? { message: "Wi-Fi names are normally 32 characters or fewer.", level: "warning" }
                : null;
        }
        if (el === wifiPass) {
            const enc = wifiEnc?.value || "WPA";
            if (!val || enc === "nopass") return null;
            if (enc === "WPA" && (val.length < 8 || val.length > 63)) {
                return { message: "WPA/WPA2 passwords are normally 8\u201363 characters.", level: "warning" };
            }
            if (enc === "WEP") {
                const okWep = val.length === 5 || val.length === 13 || /^[0-9a-f]{10}$/i.test(val) || /^[0-9a-f]{26}$/i.test(val);
                if (!okWep) {
                    return { message: "WEP keys are normally 5/13 chars or 10/26 hex digits.", level: "warning" };
                }
            }
            return null;
        }
        return null;
    }

    function validateField(el) {
        const res = getValidationForField(el);
        setFieldFeedback(el, res ? res.message : "", res ? res.level : "error");
        return res;
    }

    function getActiveTabFields() {
        switch (activeTab) {
            case "wifi": return [wifiSsid, wifiPass];
            case "email": return [emailTo];
            case "phone": return [phoneNum];
            case "sms": return [smsNum];
            case "vcard": return [vcardPhone, vcardEmail, vcardUrl];
            case "text":
            default: return [textInput];
        }
    }

    function validateActiveTab({ focusFirstError = false } = {}) {
        const fields = getActiveTabFields();
        let firstError = null;
        let firstEl = null;
        fields.forEach((el) => {
            const res = validateField(el);
            if (res && res.level === "error" && !firstError) {
                firstError = res;
                firstEl = el;
            }
        });
        if (focusFirstError && firstEl) firstEl.focus();
        return firstError;
    }

    function validateAllFields() {
        [textInput, wifiSsid, wifiPass, emailTo, phoneNum, smsNum, vcardPhone, vcardEmail, vcardUrl].forEach(validateField);
    }

    if (downloadPngBtn) {
        downloadPngBtn.addEventListener("click", async () => {
            const errInfo = validateActiveTab({ focusFirstError: true });
            if (errInfo) {
                setStatus(errInfo.message, "error");
                return;
            }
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
            const errInfo = validateActiveTab({ focusFirstError: true });
            if (errInfo) {
                setStatus(errInfo.message, "error");
                return;
            }
            const payload = buildPayload();
            if (!payload || !window.PwtQRCode) return;
            try {
                const opts = getQrOptions(Number(sizeSelect?.value || 1024));
                let svg = await window.PwtQRCode.toString(payload, { ...opts, type: "svg" });
                if (logoDataUrl && logoImg) {
                    const vbMatch = /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(svg);
                    const total = vbMatch ? Number(vbMatch[1]) : 33;
                    const { modCount, totalMods } = getQrGridMetrics(payload, opts.errorCorrectionLevel, opts.margin, total);
                    const qrSize = total * (modCount / totalMods);
                    const box = qrSize * 0.20;
                    const pad = box * 0.12;
                    const x = (total - box) / 2;
                    const y = (total - box) / 2;
                    const r = box * 0.16;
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
            const errInfo = validateActiveTab({ focusFirstError: true });
            if (errInfo) {
                setStatus(errInfo.message, "error");
                return;
            }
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

    window.addEventListener("pagehide", saveSettings);
    window.addEventListener("beforeunload", saveSettings);

    // Live validation listeners
    [textInput, wifiSsid, wifiPass, emailTo, phoneNum, smsNum, vcardPhone, vcardEmail, vcardUrl].forEach((el) => {
        if (!el) return;
        el.addEventListener("input", () => validateField(el));
        el.addEventListener("blur", () => validateField(el));
    });
    if (wifiEnc) {
        wifiEnc.addEventListener("change", () => validateField(wifiPass));
    }

    // Searchable Country Code Popover
    (function initCountryPicker() {
        if (!ccTriggers.length) return;
        const pop = document.createElement("div");
        pop.id = "qrCountryPopover";
        pop.hidden = true;
        pop.setAttribute("role", "dialog");
        pop.setAttribute("aria-label", "Select country code");
        const RESIZE_KEY = "pwt-resize:qr-code-generator.html:qrCountryPopover";
        const MIN_POP_H = 180;
        const DEFAULT_POP_H = 440;

        function getMaxPopH() {
            return Math.max(MIN_POP_H + 60, (window.innerHeight || 800) - 24);
        }

        function readSavedPopH() {
            try {
                const v = Number(localStorage.getItem(RESIZE_KEY));
                return Number.isFinite(v) && v >= MIN_POP_H ? Math.round(v) : 0;
            } catch (_) {
                return 0;
            }
        }

        function savePopH(px) {
            try {
                if (px >= MIN_POP_H) localStorage.setItem(RESIZE_KEY, String(Math.round(px)));
                else localStorage.removeItem(RESIZE_KEY);
            } catch (_) {}
        }

        function applyPopH(px) {
            const clamped = Math.max(MIN_POP_H, Math.min(getMaxPopH(), Math.round(px)));
            pop.style.height = `${clamped}px`;
            return clamped;
        }

        pop.innerHTML = `
            <input id="qrCountrySearch" type="text" placeholder="Search country or code..." autocomplete="off" spellcheck="false">
            <button id="qrCountryCustomBtn" type="button">Custom Phone Number</button>
            <div class="qr-cc-list" role="listbox"></div>
            <div class="pwt-resize-handle" role="separator" aria-orientation="horizontal" title="Drag to resize (double-click to reset)" aria-label="Drag to resize country dropdown height">
                <span class="pwt-resize-bar" aria-hidden="true"></span>
            </div>
        `;
        document.body.appendChild(pop);

        const searchEl = pop.querySelector("#qrCountrySearch");
        const customBtn = pop.querySelector("#qrCountryCustomBtn");
        const listEl = pop.querySelector(".qr-cc-list");
        const resizeHandle = pop.querySelector(".pwt-resize-handle");
        let activeBtn = null;

        if (resizeHandle) {
            let resizing = false;
            let resizePointerId = null;
            let startY = 0;
            let startH = DEFAULT_POP_H;
            let lastH = 0;

            const onResizeMove = (ev) => {
                if (!resizing) return;
                if (resizePointerId !== null && ev.pointerId !== resizePointerId) return;
                ev.preventDefault();
                lastH = applyPopH(startH + (ev.clientY - startY));
                positionPop();
            };

            const endResize = (ev) => {
                if (!resizing) return;
                if (ev && resizePointerId !== null && ev.pointerId != null && ev.pointerId !== resizePointerId) return;
                resizing = false;
                resizeHandle.classList.remove("is-dragging");
                document.body.style.cursor = "";
                document.body.style.userSelect = "";
                if (resizePointerId !== null) {
                    try { resizeHandle.releasePointerCapture(resizePointerId); } catch (_) {}
                }
                resizePointerId = null;
                window.removeEventListener("pointermove", onResizeMove);
                window.removeEventListener("pointerup", endResize);
                window.removeEventListener("pointercancel", endResize);
                if (lastH >= MIN_POP_H) savePopH(lastH);
            };

            resizeHandle.addEventListener("pointerdown", (ev) => {
                if (ev.button !== 0 && ev.pointerType === "mouse") return;
                ev.preventDefault();
                ev.stopPropagation();
                resizing = true;
                resizePointerId = ev.pointerId != null ? ev.pointerId : null;
                startY = ev.clientY;
                startH = pop.getBoundingClientRect().height || DEFAULT_POP_H;
                lastH = startH;
                resizeHandle.classList.add("is-dragging");
                document.body.style.cursor = "ns-resize";
                document.body.style.userSelect = "none";
                if (resizePointerId !== null) {
                    try { resizeHandle.setPointerCapture(resizePointerId); } catch (_) {}
                }
                window.addEventListener("pointermove", onResizeMove, { passive: false });
                window.addEventListener("pointerup", endResize);
                window.addEventListener("pointercancel", endResize);
            });

            resizeHandle.addEventListener("dblclick", (ev) => {
                ev.stopPropagation();
                pop.style.height = "";
                savePopH(0);
                positionPop();
            });
        }

        function renderList(filter = "") {
            if (customBtn) customBtn.classList.toggle("is-active", phoneCountryIso === "CUSTOM");
            const q = filter.trim().toLowerCase();
            const matches = q
                ? COUNTRIES.filter(([iso, name, dial]) =>
                    name.toLowerCase().includes(q) ||
                    iso.toLowerCase().includes(q) ||
                    dial.includes(q) ||
                    dial.slice(1).includes(q))
                : COUNTRIES;
            if (!matches.length) {
                listEl.innerHTML = `<div class="qr-cc-empty">No country found</div>`;
                return;
            }
            listEl.innerHTML = matches.map(([iso, name, dial]) => {
                const code = iso.toLowerCase();
                return `
                <button type="button" class="qr-cc-opt${iso === phoneCountryIso ? " is-active" : ""}" data-iso="${iso}" role="option" aria-selected="${iso === phoneCountryIso ? "true" : "false"}">
                    <span class="qr-cc-opt-left"><img class="qr-cc-flag" src="https://flagcdn.com/w20/${code}.png" srcset="https://flagcdn.com/w40/${code}.png 2x" alt="${iso}" width="20" height="14" loading="lazy"><span class="qr-cc-iso" hidden>${iso}</span><span class="qr-cc-opt-name">${name}</span></span>
                    <span class="qr-cc-opt-dial">${dial}</span>
                </button>
            `;
            }).join("");
            listEl.querySelectorAll(".qr-cc-flag").forEach((img) => {
                img.addEventListener("error", () => {
                    img.hidden = true;
                    const fb = img.nextElementSibling;
                    if (fb && fb.classList.contains("qr-cc-iso")) fb.hidden = false;
                });
            });
            listEl.querySelectorAll(".qr-cc-opt").forEach((opt) => {
                opt.addEventListener("click", () => {
                    phoneCountryIso = opt.dataset.iso || "US";
                    syncCountryTriggers();
                    closePop();
                    validateAllFields();
                    saveSettings();
                    scheduleRender();
                });
            });
        }

        if (customBtn) {
            customBtn.addEventListener("click", () => {
                phoneCountryIso = "CUSTOM";
                syncCountryTriggers();
                closePop();
                validateAllFields();
                saveSettings();
                scheduleRender();
            });
        }

        function positionPop() {
            if (!activeBtn || pop.hidden) return;
            const r = activeBtn.getBoundingClientRect();
            const pw = pop.offsetWidth || 296;
            const ph = pop.offsetHeight || DEFAULT_POP_H;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            let left = r.left;
            if (left + pw > vw - 8) left = vw - pw - 8;
            if (left < 8) left = 8;
            const spaceBelow = vh - r.bottom - 8;
            let top = spaceBelow >= Math.min(ph, 220) || spaceBelow >= r.top - 8
                ? r.bottom + 6
                : Math.max(8, r.top - ph - 6);
            if (top + ph > vh - 8) top = Math.max(8, vh - ph - 8);
            pop.style.left = `${Math.round(left)}px`;
            pop.style.top = `${Math.round(top)}px`;
        }

        function closePop() {
            pop.hidden = true;
            if (activeBtn) activeBtn.setAttribute("aria-expanded", "false");
            activeBtn = null;
        }

        function openPop(btn) {
            if (!pop.hidden && activeBtn === btn) {
                closePop();
                return;
            }
            if (activeBtn) activeBtn.setAttribute("aria-expanded", "false");
            activeBtn = btn;
            btn.setAttribute("aria-expanded", "true");
            const savedH = readSavedPopH();
            if (savedH > 0) applyPopH(savedH);
            else pop.style.height = "";
            searchEl.value = "";
            renderList("");
            pop.hidden = false;
            positionPop();
            const curOpt = listEl.querySelector(".qr-cc-opt.is-active");
            if (curOpt) curOpt.scrollIntoView({ block: "center" });
            setTimeout(() => searchEl.focus(), 10);
        }

        searchEl.addEventListener("input", () => renderList(searchEl.value));
        ccTriggers.forEach((btn) => {
            const flagEl = btn.querySelector(".qr-cc-flag");
            const isoEl = btn.querySelector(".qr-cc-iso");
            if (flagEl && isoEl) {
                flagEl.addEventListener("error", () => {
                    flagEl.hidden = true;
                    isoEl.hidden = false;
                });
            }
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                openPop(btn);
            });
        });
        document.addEventListener("pointerdown", (e) => {
            if (pop.hidden) return;
            if (pop.contains(e.target)) return;
            if (ccTriggers.some((b) => b.contains(e.target))) return;
            closePop();
        }, true);
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !pop.hidden) closePop();
        });
        window.addEventListener("resize", positionPop);
        window.addEventListener("scroll", positionPop, true);
    })();

    isRestoring = true;
    const saved = loadSettings();
    syncCountryTriggers();
    syncColorTriggers();
    syncWifiPassVisibility();
    setActiveTab(activeTab);
    validateAllFields();
    renderQr();
    isRestoring = false;

    // Re-sync custom dropdown labels once tools-menu.js has enhanced <select> elements
    setTimeout(() => {
        syncCustomSelect(wifiEnc);
        syncCustomSelect(sizeSelect);
        syncCustomSelect(ecSelect);
    }, 120);

    // Restore large logos from IndexedDB (fallback to legacy small localStorage logo)
    void (async () => {
        const dbLogo = await loadLogoDb();
        if (dbLogo && dbLogo.dataUrl) {
            applyLogoFromDataUrl(dbLogo.dataUrl, dbLogo.label || "Logo", {
                persist: false,
                origDataUrl: dbLogo.origDataUrl || dbLogo.dataUrl,
                cropState: dbLogo.cropState || null
            });
        } else if (saved && saved.logoDataUrl) {
            applyLogoFromDataUrl(saved.logoDataUrl, saved.logoLabel || "Logo", { persist: false });
        }
    })();
})();
