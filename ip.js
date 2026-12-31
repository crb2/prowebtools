const ipv4Value = document.getElementById("ipv4Value");
const ipv6Value = document.getElementById("ipv6Value");
const ipTypeValue = document.getElementById("ipTypeValue");
const ipStatus = document.getElementById("ipStatus");
const refreshIpBtn = document.getElementById("refreshIpBtn");
const copyIpv4Btn = document.getElementById("copyIpv4Btn");
const copyIpv6Btn = document.getElementById("copyIpv6Btn");
const copyIpTypeBtn = document.getElementById("copyIpTypeBtn");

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

function isIpv4(value) {
    return /^(\d{1,3}\.){3}\d{1,3}$/.test(value || "");
}

function isIpv6(value) {
    return /:/.test(value || "");
}

async function fetchIp(url) {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
        throw new Error(`IP service failed (${response.status})`);
    }
    const data = await response.json();
    return String(data.ip || "").trim();
}

function updateDetectedType(ipv4, ipv6) {
    if (ipv4 && ipv6) {
        ipTypeValue.value = "Dual Stack (IPv4 + IPv6)";
        if (copyIpTypeBtn) copyIpTypeBtn.disabled = false;
        return;
    }
    if (ipv6) {
        ipTypeValue.value = "IPv6 Only";
        if (copyIpTypeBtn) copyIpTypeBtn.disabled = false;
        return;
    }
    if (ipv4) {
        ipTypeValue.value = "IPv4 Only";
        if (copyIpTypeBtn) copyIpTypeBtn.disabled = false;
        return;
    }
    ipTypeValue.value = "Unavailable";
    if (copyIpTypeBtn) copyIpTypeBtn.disabled = true;
}

async function loadPublicIps() {
    setIpStatus("Checking your public IP addresses...");
    ipv4Value.value = "Checking...";
    ipv6Value.value = "Checking...";
    ipTypeValue.value = "Checking...";
    refreshIpBtn.disabled = true;
    refreshIpBtn.classList.add("is-loading");
    copyIpv4Btn.disabled = true;
    copyIpv6Btn.disabled = true;
    if (copyIpTypeBtn) copyIpTypeBtn.disabled = true;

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

        if (!ipv4 && !ipv6) {
            setIpStatus("Could not detect public IPv4 or IPv6. Try refresh.", "error");
            return;
        }

        setIpStatus("IP address check completed.", "success");
    } catch (error) {
        ipv4Value.value = "Unavailable";
        ipv6Value.value = "Unavailable";
        ipTypeValue.value = "Unavailable";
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
if (copyIpTypeBtn) {
    copyIpTypeBtn.addEventListener("click", () => copyText(ipTypeValue.value, "Connection type", copyIpTypeBtn));
}

loadPublicIps();
