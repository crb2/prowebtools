const ipv4Value = document.getElementById("ipv4Value");
const ipv6Value = document.getElementById("ipv6Value");
const ipTypeValue = document.getElementById("ipTypeValue");
const ipIspValue = document.getElementById("ipIspValue");
const ipServicesValue = document.getElementById("ipServicesValue");
const ipCityValue = document.getElementById("ipCityValue");
const ipRegionValue = document.getElementById("ipRegionValue");
const ipCountryValue = document.getElementById("ipCountryValue");
const ipPostalValue = document.getElementById("ipPostalValue");
const ipTimezoneValue = document.getElementById("ipTimezoneValue");
const ipAsnValue = document.getElementById("ipAsnValue");
const ipStatus = document.getElementById("ipStatus");
const refreshIpBtn = document.getElementById("refreshIpBtn");
const copyIpv4Btn = document.getElementById("copyIpv4Btn");
const copyIpv6Btn = document.getElementById("copyIpv6Btn");

const COPY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
const CHECK_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const copyTimers = new WeakMap();

function setIpStatus(message, mode = "loading") {
    ipStatus.textContent = message;
    if (mode === "success") {
        ipStatus.style.color = "#22c55e";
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

function setCountry(countryName, countryCode) {
    if (!ipCountryValue) return;
    const name = String(countryName || "").trim();
    const code = String(countryCode || "").trim().toLowerCase();
    ipCountryValue.textContent = "";
    if (!name) {
        ipCountryValue.textContent = "Unavailable";
        return;
    }
    if (/^[a-z]{2}$/.test(code)) {
        const img = document.createElement("img");
        img.className = "ip-country-flag";
        img.src = `https://flagcdn.com/w20/${code}.png`;
        img.srcset = `https://flagcdn.com/w40/${code}.png 2x`;
        img.width = 20;
        img.height = 14;
        img.alt = code.toUpperCase();
        img.onerror = () => { img.remove(); };
        ipCountryValue.appendChild(img);
    }
    const span = document.createElement("span");
    span.textContent = name;
    ipCountryValue.appendChild(span);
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

function detectServicesLabel({ security, connType }) {
    const flags = [];
    if (security) {
        if (security.tor) flags.push("Tor");
        if (security.vpn) flags.push("VPN");
        if (security.proxy) flags.push("Proxy");
    }
    const t = String(connType || "").toLowerCase();
    if (t === "hosting" || t === "datacenter") flags.push("Hosting / Datacenter");
    return flags.length ? flags.join(", ") : "None detected";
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
    const safeIp = targetIp ? encodeURIComponent(targetIp) : "";
    try {
        const d = await fetchJson(safeIp ? `https://ipwho.is/${safeIp}` : "https://ipwho.is/");
        if (d && d.success !== false) {
            return {
                isp: (d.connection && (d.connection.isp || d.connection.org)) || "",
                services: detectServicesLabel({ security: d.security, connType: d.connection && d.connection.type }),
                city: d.city || "",
                region: d.region || "",
                country: d.country || "",
                countryCode: d.country_code || "",
                postal: d.postal || "",
                timezone: formatTimezone(d.timezone),
                asn: formatAsn(d.connection && d.connection.asn)
            };
        }
    } catch (_) {}

    try {
        const d = await fetchJson(safeIp ? `https://ipapi.co/${safeIp}/json/` : "https://ipapi.co/json/");
        if (d && !d.error) {
            return {
                isp: d.org || d.asn || "",
                services: "None detected",
                city: d.city || "",
                region: d.region || "",
                country: d.country_name || "",
                countryCode: d.country_code || "",
                postal: d.postal || "",
                timezone: formatTimezone(d.timezone, d.utc_offset ? d.utc_offset.replace(/([+-]\d{2})(\d{2})/, "$1:$2") : ""),
                asn: formatAsn(d.asn)
            };
        }
    } catch (_) {}

    return null;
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

function setDetailsLoading() {
    setText(ipIspValue, "Checking...");
    setText(ipServicesValue, "Checking...");
    setText(ipCityValue, "Checking...");
    setText(ipRegionValue, "Checking...");
    setText(ipCountryValue, "Checking...");
    setText(ipPostalValue, "Checking...");
    setText(ipTimezoneValue, "Checking...");
    setText(ipAsnValue, "Checking...");
}

function setDetailsUnavailable() {
    setText(ipIspValue, "Unavailable");
    setText(ipServicesValue, "Unavailable");
    setText(ipCityValue, "Unavailable");
    setText(ipRegionValue, "Unavailable");
    setText(ipCountryValue, "Unavailable");
    setText(ipPostalValue, "Unavailable");
    setText(ipTimezoneValue, "Unavailable");
    setText(ipAsnValue, "Unavailable");
}

async function loadPublicIps() {
    setIpStatus("Checking your public IP addresses...");
    ipv4Value.value = "Checking...";
    ipv6Value.value = "Checking...";
    setText(ipTypeValue, "Checking...");
    setDetailsLoading();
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
        }

        if (v6.status === "fulfilled" && isIpv6(v6.value)) {
            ipv6 = v6.value;
            ipv6Value.value = ipv6;
            copyIpv6Btn.disabled = false;
        } else {
            ipv6Value.value = "Unavailable";
        }

        updateDetectedType(ipv4, ipv6);

        const details = await fetchIpDetails(ipv4 || ipv6);
        if (details) {
            setText(ipIspValue, formatIspName(details.isp) || "Unavailable");
            setText(ipServicesValue, details.services || "None detected");
            setText(ipCityValue, details.city || "Unavailable");
            setText(ipRegionValue, details.region || "Unavailable");
            setCountry(details.country, details.countryCode);
            setText(ipPostalValue, details.postal || "Unavailable");
            setText(ipTimezoneValue, details.timezone || "Unavailable");
            setText(ipAsnValue, details.asn || "Unavailable");
        } else {
            setDetailsUnavailable();
        }

        if (!ipv4 && !ipv6) {
            setIpStatus("Could not detect public IPv4 or IPv6. Try refresh.", "error");
            return;
        }

        setIpStatus("IP address check completed.", "success");
    } catch (error) {
        ipv4Value.value = "Unavailable";
        ipv6Value.value = "Unavailable";
        setText(ipTypeValue, "Unavailable");
        setDetailsUnavailable();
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

loadPublicIps();
