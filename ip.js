const ipv4Value = document.getElementById("ipv4Value");
const ipv6Value = document.getElementById("ipv6Value");
const ipTypeValue = document.getElementById("ipTypeValue");
const ipStatus = document.getElementById("ipStatus");
const refreshIpBtn = document.getElementById("refreshIpBtn");
const copyIpv4Btn = document.getElementById("copyIpv4Btn");
const copyIpv6Btn = document.getElementById("copyIpv6Btn");
const ipOsValue = document.getElementById("ipOsValue");
const ipBrowserValue = document.getElementById("ipBrowserValue");
const ipProxyValue = document.getElementById("ipProxyValue");

const COPY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
const CHECK_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const copyTimers = new WeakMap();

const PANEL_FIELDS = {
    v4: {
        isp: document.getElementById("ip4IspValue"),
        loc: document.getElementById("ip4LocValue"),
        city: document.getElementById("ip4CityValue"),
        region: document.getElementById("ip4RegionValue"),
        country: document.getElementById("ip4CountryValue"),
        postal: document.getElementById("ip4PostalValue"),
        timezone: document.getElementById("ip4TimezoneValue"),
        asn: document.getElementById("ip4AsnValue")
    },
    v6: {
        isp: document.getElementById("ip6IspValue"),
        loc: document.getElementById("ip6LocValue"),
        city: document.getElementById("ip6CityValue"),
        region: document.getElementById("ip6RegionValue"),
        country: document.getElementById("ip6CountryValue"),
        postal: document.getElementById("ip6PostalValue"),
        timezone: document.getElementById("ip6TimezoneValue"),
        asn: document.getElementById("ip6AsnValue")
    }
};

let ipStatusTimer = null;

function setIpStatus(message, mode = "loading") {
    if (ipStatusTimer) {
        clearTimeout(ipStatusTimer);
        ipStatusTimer = null;
    }
    ipStatus.textContent = message;
    if (mode === "success") {
        ipStatus.style.color = "#22c55e";
        if (message) {
            ipStatusTimer = setTimeout(() => {
                ipStatus.textContent = "";
                ipStatus.style.color = "";
                ipStatusTimer = null;
            }, 3500);
        }
        return;
    }
    if (mode === "error") {
        ipStatus.style.color = "#ef4444";
        return;
    }
    ipStatus.style.color = "";
}

function setText(el, text) {
    if (!el) return;
    if (el.tagName === "INPUT") el.value = text;
    else el.textContent = text;
}

function setCombinedLocation(el, city, region, countryName, countryCode) {
    if (!el) return;
    const parts = [city, region, countryName].map((v) => String(v || "").trim()).filter(Boolean);
    const code = String(countryCode || "").trim().toLowerCase();
    el.textContent = "";
    if (!parts.length) {
        el.textContent = "Unavailable";
        return;
    }
    const span = document.createElement("span");
    span.textContent = parts.join(", ");
    el.appendChild(span);
    if (/^[a-z]{2}$/.test(code)) {
        const img = document.createElement("img");
        img.className = "ip-country-flag";
        img.src = `https://flagcdn.com/w20/${code}.png`;
        img.srcset = `https://flagcdn.com/w40/${code}.png 2x`;
        img.width = 20;
        img.height = 14;
        img.alt = code.toUpperCase();
        img.onerror = () => { img.remove(); };
        el.appendChild(img);
    }
}

function setCountry(el, countryName, countryCode) {
    if (!el) return;
    const name = String(countryName || "").trim();
    const code = String(countryCode || "").trim().toLowerCase();
    el.textContent = "";
    if (!name) {
        el.textContent = "Unavailable";
        return;
    }
    const span = document.createElement("span");
    span.textContent = name;
    el.appendChild(span);
    if (/^[a-z]{2}$/.test(code)) {
        const img = document.createElement("img");
        img.className = "ip-country-flag";
        img.src = `https://flagcdn.com/w20/${code}.png`;
        img.srcset = `https://flagcdn.com/w40/${code}.png 2x`;
        img.width = 20;
        img.height = 14;
        img.alt = code.toUpperCase();
        img.onerror = () => { img.remove(); };
        el.appendChild(img);
    }
}

function isIpv4(value) {
    return /^(\d{1,3}\.){3}\d{1,3}$/.test(value || "");
}

function isIpv6(value) {
    return /:/.test(value || "");
}

async function fetchJson(url) {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
        throw new Error(`Service failed (${response.status})`);
    }
    return response.json();
}

async function fetchIp(url) {
    const data = await fetchJson(url);
    return String(data.ip || "").trim();
}

const ISP_SHORT_NAMES = [
    [/gujarat\s+telelink/i, "GTPL"],
    [/reliance\s+jio|jio\s+infocomm/i, "Jio"],
    [/bharti\s+airtel/i, "Airtel"],
    [/vodafone\s+idea/i, "Vi"],
    [/bharat\s+sanchar\s+nigam/i, "BSNL"],
    [/mahanagar\s+telephone\s+nigam/i, "MTNL"],
    [/atria\s+convergence/i, "ACT Fibernet"],
    [/hathway\s+cable/i, "Hathway"],
    [/you\s+broadband/i, "YOU Broadband"],
    [/tata\s+communications|tata\s+teleservices/i, "Tata"],
    [/excitel\s+broadband/i, "Excitel"],
    [/asianet\s+satellite/i, "Asianet"],
    [/alliance\s+broadband/i, "Alliance"],
    [/railwire|railtel/i, "RailWire"],
    [/tikona\s+infinet/i, "Tikona"],
    [/comcast\s+cable/i, "Xfinity"],
    [/charter\s+communications/i, "Spectrum"],
    [/british\s+telecommunications/i, "BT"],
    [/deutsche\s+telekom/i, "Telekom"],
    [/space\s*exploration|spacex/i, "Starlink"],
    [/telefonica/i, "Movistar"],
    [/nippon\s+telegraph/i, "NTT"],
    [/pakistan\s+telecommunication/i, "PTCL"],
    [/emirati|emirates\s+telecommunications/i, "e& / Etisalat"],
    [/saudi\s+telecom/i, "STC"],
    [/singapore\s+telecommunications/i, "Singtel"],
    [/philippine\s+long\s+distance/i, "PLDT"]
];

function formatIspName(rawIsp) {
    const isp = String(rawIsp || "").trim();
    if (!isp) return "";
    for (const [pattern, shortName] of ISP_SHORT_NAMES) {
        if (pattern.test(isp)) {
            const escaped = shortName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            if (new RegExp(`\\b${escaped}\\b`, "i").test(isp)) return isp;
            return `${isp} (${shortName})`;
        }
    }
    return isp;
}

function detectOs() {
    const ua = navigator.userAgent || "";
    const plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
    if (/iPad|iPhone|iPod/i.test(ua) || (/Mac/i.test(plat) && navigator.maxTouchPoints > 1)) {
        const m = ua.match(/OS (\d+[_\.]\d+)/);
        const label = /iPad/i.test(ua) || (/Mac/i.test(plat) && navigator.maxTouchPoints > 1) ? "iPadOS" : "iOS";
        return m ? `${label} ${m[1].replace("_", ".")}` : label;
    }
    if (/Android/i.test(ua)) {
        // Chrome 110+ and Brave freeze mobile Android UA to "Android 10; K" for privacy.
        // Show "Android" initially and let userAgentData.getHighEntropyValues fill the real version when available.
        if (/Android 10;\s*K\)/i.test(ua)) return "Android";
        const m = ua.match(/Android (\d+(?:\.\d+)?)/i);
        return m ? `Android ${m[1]}` : "Android";
    }
    if (/CrOS/i.test(ua)) return "ChromeOS";
    if (/Windows/i.test(ua) || /Win/i.test(plat)) {
        if (/Windows NT 10\.0/i.test(ua)) return "Windows 10/11";
        if (/Windows NT 6\.3/i.test(ua)) return "Windows 8.1";
        if (/Windows NT 6\.2/i.test(ua)) return "Windows 8";
        if (/Windows NT 6\.1/i.test(ua)) return "Windows 7";
        return "Windows";
    }
    if (/Mac OS X|Macintosh/i.test(ua) || /Mac/i.test(plat)) {
        const m = ua.match(/Mac OS X (\d+[_\.]\d+)/i);
        return m ? `macOS ${m[1].replace("_", ".")}` : "macOS";
    }
    if (/Linux/i.test(ua) || /Linux/i.test(plat)) return "Linux";
    return "Unknown";
}

function detectBrowser() {
    const ua = navigator.userAgent || "";
    let m;
    if ((m = ua.match(/EdgA?\/(\d+)/i))) return `Edge ${m[1]}`;
    if ((m = ua.match(/OPR\/(\d+)/i))) return `Opera ${m[1]}`;
    if ((m = ua.match(/SamsungBrowser\/(\d+)/i))) return `Samsung Internet ${m[1]}`;
    if ((m = ua.match(/Firefox\/(\d+)/i))) return `Firefox ${m[1]}`;
    if ((m = ua.match(/CriOS\/(\d+)/i))) return `Chrome ${m[1]}`;
    if ((m = ua.match(/Chrome\/(\d+)/i))) {
        const isBrave = Boolean(navigator.brave && typeof navigator.brave.isBrave === "function");
        return isBrave ? `Brave (${m[1]})` : `Chrome ${m[1]}`;
    }
    if ((m = ua.match(/Version\/(\d+(?:\.\d+)?).*Safari/i))) return `Safari ${m[1]}`;
    return "Unknown";
}

function applyDeviceInfo() {
    setText(ipOsValue, detectOs());
    const initialBrowser = detectBrowser();
    setText(ipBrowserValue, initialBrowser);
    if (navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === "function") {
        navigator.userAgentData.getHighEntropyValues(["platformVersion", "platform", "fullVersionList", "bitness"]).then((vals) => {
            if (!vals) return;
            if (vals.platformVersion) {
                const parts = String(vals.platformVersion).split(".");
                const major = parseInt(parts[0], 10);
                if (vals.platform === "Windows") {
                    if (major >= 13) setText(ipOsValue, "Windows 11");
                    else if (major > 0) setText(ipOsValue, "Windows 10");
                } else if (vals.platform === "Android" && major > 0) {
                    const minor = parseInt(parts[1] || "0", 10);
                    setText(ipOsValue, minor > 0 ? `Android ${major}.${minor}` : `Android ${major}`);
                } else if (vals.platform === "macOS" && major > 0) {
                    const minor = parseInt(parts[1] || "0", 10);
                    setText(ipOsValue, minor > 0 ? `macOS ${major}.${minor}` : `macOS ${major}`);
                }
            }
            if (Array.isArray(vals.fullVersionList)) {
                const preferred = ["Brave", "Microsoft Edge", "Opera", "Samsung Internet", "Google Chrome", "Chromium"];
                let pick = null;
                for (const name of preferred) {
                    const hit = vals.fullVersionList.find((b) => b && b.brand === name && b.version);
                    if (hit) { pick = hit; break; }
                }
                if (pick) {
                    const displayName = pick.brand === "Google Chrome"
                        ? "Chrome"
                        : (pick.brand === "Microsoft Edge" ? "Edge" : pick.brand);
                    const bits = vals.bitness === "64" || vals.bitness === "32" ? ` (${vals.bitness}-bit)` : "";
                    const cleanVer = String(pick.version).replace(/\.0\.0\.0$/, "");
                    setText(ipBrowserValue, `${displayName} ${cleanVer}${bits}`);
                }
            }
        }).catch(() => {});
    }
}

function detectProxyFromSecurity(securityList) {
    const flags = new Set();
    let sawResponse = false;
    for (const sec of securityList) {
        if (!sec) continue;
        sawResponse = true;
        if (sec.tor) flags.add("Tor");
        if (sec.vpn) flags.add("VPN");
        if (sec.proxy) flags.add("Proxy");
    }
    if (!sawResponse) return "None detected";
    return flags.size ? Array.from(flags).join(", ") : "None detected";
}

function formatTimezone(tz, utcOffset) {
    if (!tz) return "";
    if (typeof tz === "string") {
        return utcOffset ? `${tz} (UTC${utcOffset})` : tz;
    }
    const id = tz.id || "";
    const parts = [];
    if (tz.abbr) parts.push(tz.abbr);
    if (tz.utc) parts.push(`UTC${tz.utc}`);
    if (!id) return parts.join(", ");
    return parts.length ? `${id} (${parts.join(", ")})` : id;
}

function formatAsn(raw) {
    const s = String(raw ?? "").trim();
    if (!s) return "";
    return /^AS\d+/i.test(s) ? s.toUpperCase() : `AS${s}`;
}

async function fetchIpDetails(targetIp) {
    if (!targetIp) return null;
    const safeIp = encodeURIComponent(targetIp);
    try {
        const d = await fetchJson(`https://ipwho.is/${safeIp}`);
        if (d && d.success !== false) {
            return {
                isp: (d.connection && (d.connection.isp || d.connection.org)) || "",
                city: d.city || "",
                region: d.region || "",
                country: d.country || "",
                countryCode: d.country_code || "",
                postal: d.postal || "",
                timezone: formatTimezone(d.timezone),
                asn: formatAsn(d.connection && d.connection.asn),
                security: d.security || null
            };
        }
    } catch (_) {}

    try {
        const d = await fetchJson(`https://ipapi.co/${safeIp}/json/`);
        if (d && !d.error) {
            return {
                isp: d.org || d.asn || "",
                city: d.city || "",
                region: d.region || "",
                country: d.country_name || "",
                countryCode: d.country_code || "",
                postal: d.postal || "",
                timezone: formatTimezone(d.timezone, d.utc_offset ? d.utc_offset.replace(/([+-]\d{2})(\d{2})/, "$1:$2") : ""),
                asn: formatAsn(d.asn),
                security: null
            };
        }
    } catch (_) {}

    try {
        const d = await fetchJson(`https://get.geojs.io/v1/ip/geo/${safeIp}.json`);
        if (d && d.ip) {
            return {
                isp: d.organization_name || d.organization || "",
                city: d.city || "",
                region: d.region || "",
                country: d.country || "",
                countryCode: d.country_code || "",
                postal: d.postal || "",
                timezone: formatTimezone(d.timezone),
                asn: formatAsn(d.asn),
                security: null
            };
        }
    } catch (_) {}

    return null;
}

function setPanelState(fields, value) {
    if (!fields) return;
    Object.values(fields).forEach((el) => setText(el, value));
}

function applyPanelDetails(fields, details) {
    if (!fields) return;
    if (!details) {
        setPanelState(fields, "Unavailable");
        return;
    }
    setText(fields.isp, formatIspName(details.isp) || "Unavailable");
    setCombinedLocation(fields.loc, details.city, details.region, details.country, details.countryCode);
    setText(fields.city, details.city || "Unavailable");
    setText(fields.region, details.region || "Unavailable");
    setCountry(fields.country, details.country, details.countryCode);
    setText(fields.postal, details.postal || "Unavailable");
    setText(fields.timezone, details.timezone || "Unavailable");
    setText(fields.asn, details.asn || "Unavailable");
}

function updateDetectedType(ipv4, ipv6) {
    if (ipv4 && ipv6) {
        setText(ipTypeValue, "Dual Stack (IPv4 + IPv6)");
        return;
    }
    if (ipv6) {
        setText(ipTypeValue, "IPv6 Only");
        return;
    }
    if (ipv4) {
        setText(ipTypeValue, "IPv4 Only");
        return;
    }
    setText(ipTypeValue, "Unavailable");
}

async function loadPublicIps() {
    setIpStatus("Checking your public IP addresses...");
    ipv4Value.value = "Checking...";
    ipv6Value.value = "Checking...";
    setText(ipTypeValue, "Checking...");
    setPanelState(PANEL_FIELDS.v4, "Checking...");
    setPanelState(PANEL_FIELDS.v6, "Checking...");
    setText(ipProxyValue, "Checking...");
    refreshIpBtn.disabled = true;
    refreshIpBtn.classList.add("is-loading");
    copyIpv4Btn.disabled = true;
    copyIpv6Btn.disabled = true;

    let ipv4 = "";
    let ipv6 = "";

    try {
        const [v4, v6] = await Promise.allSettled([
            fetchIp("https://api.ipify.org?format=json"),
            fetchIp("https://api64.ipify.org?format=json")
        ]);

        if (v4.status === "fulfilled" && isIpv4(v4.value)) {
            ipv4 = v4.value;
            ipv4Value.value = ipv4;
            copyIpv4Btn.disabled = false;
        } else {
            ipv4Value.value = "Unavailable";
            setPanelState(PANEL_FIELDS.v4, "Unavailable");
        }

        if (v6.status === "fulfilled" && isIpv6(v6.value)) {
            ipv6 = v6.value;
            ipv6Value.value = ipv6;
            copyIpv6Btn.disabled = false;
        } else {
            ipv6Value.value = "Unavailable";
            setPanelState(PANEL_FIELDS.v6, "Unavailable");
        }

        updateDetectedType(ipv4, ipv6);

        const [d4, d6] = await Promise.allSettled([
            ipv4 ? fetchIpDetails(ipv4) : Promise.resolve(null),
            ipv6 ? fetchIpDetails(ipv6) : Promise.resolve(null)
        ]);

        const det4 = d4.status === "fulfilled" ? d4.value : null;
        const det6 = d6.status === "fulfilled" ? d6.value : null;
        if (ipv4) applyPanelDetails(PANEL_FIELDS.v4, det4);
        if (ipv6) applyPanelDetails(PANEL_FIELDS.v6, det6);
        setText(ipProxyValue, (det4 || det6) ? detectProxyFromSecurity([det4 && det4.security, det6 && det6.security]) : "Unavailable");

        if (!ipv4 && !ipv6) {
            setIpStatus("Could not detect public IPv4 or IPv6. Try refresh.", "error");
            return;
        }

        setIpStatus("IP address check completed.", "success");
    } catch (error) {
        ipv4Value.value = "Unavailable";
        ipv6Value.value = "Unavailable";
        setText(ipTypeValue, "Unavailable");
        setPanelState(PANEL_FIELDS.v4, "Unavailable");
        setPanelState(PANEL_FIELDS.v6, "Unavailable");
        setText(ipProxyValue, "Unavailable");
        setIpStatus(`Failed to fetch IP data: ${error.message || "Unknown error"}`, "error");
    } finally {
        refreshIpBtn.disabled = false;
        refreshIpBtn.classList.remove("is-loading");
    }
}

function flashCopied(btn) {
    if (!btn) return;
    const prev = copyTimers.get(btn);
    if (prev) clearTimeout(prev);
    btn.classList.add("is-copied");
    btn.innerHTML = CHECK_SVG;
    const timer = setTimeout(() => {
        btn.classList.remove("is-copied");
        btn.innerHTML = COPY_SVG;
        copyTimers.delete(btn);
    }, 1500);
    copyTimers.set(btn, timer);
}

async function copyText(value, label, btn) {
    const text = String(value || "").trim();
    if (!text || text === "Unavailable" || text === "Checking...") {
        setIpStatus(`${label} is not available to copy.`, "error");
        return;
    }
    try {
        await navigator.clipboard.writeText(text);
        flashCopied(btn);
        setIpStatus(`${label} copied successfully.`, "success");
    } catch {
        setIpStatus(`Could not copy ${label}.`, "error");
    }
}

refreshIpBtn.addEventListener("click", loadPublicIps);
copyIpv4Btn.addEventListener("click", () => copyText(ipv4Value.value, "IPv4", copyIpv4Btn));
copyIpv6Btn.addEventListener("click", () => copyText(ipv6Value.value, "IPv6", copyIpv6Btn));

applyDeviceInfo();
loadPublicIps();
