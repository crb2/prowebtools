const bdBirth = document.getElementById("bdBirth");
const bdAsOf = document.getElementById("bdAsOf");
const bdCalcBtn = document.getElementById("bdCalcBtn");
const bdTodayBtn = document.getElementById("bdTodayBtn");
const bdStatus = document.getElementById("bdStatus");
const bdAge = document.getElementById("bdAge");
const bdDays = document.getElementById("bdDays");
const bdWeekday = document.getElementById("bdWeekday");
const bdNext = document.getElementById("bdNext");
const bdCopyBtn = document.getElementById("bdCopyBtn");
const bdBreakdownGrid = document.getElementById("bdBreakdownGrid");
const bdLeapYears = document.getElementById("bdLeapYears");
const bdDay10k = document.getElementById("bdDay10k");
const bdSec1b = document.getElementById("bdSec1b");
const bdGeneration = document.getElementById("bdGeneration");
const bdZodiac = document.getElementById("bdZodiac");
const bdChineseZodiac = document.getElementById("bdChineseZodiac");
const bdAgeMilestones = document.getElementById("bdAgeMilestones");
const bdCustomAge = document.getElementById("bdCustomAge");
const bdCustomAgeOut = document.getElementById("bdCustomAgeOut");
const bdLiveBadge = document.getElementById("bdLiveBadge");

const bdModeAge = document.getElementById("bdModeAge");
const bdModeCompare = document.getElementById("bdModeCompare");
const bdAgePanel = document.getElementById("bdAgePanel");
const bdComparePanel = document.getElementById("bdComparePanel");
const bdCmpDateA = document.getElementById("bdCmpDateA");
const bdCmpDateB = document.getElementById("bdCmpDateB");
const bdCmpStatus = document.getElementById("bdCmpStatus");
const bdCmpDiff = document.getElementById("bdCmpDiff");
const bdCmpOrder = document.getElementById("bdCmpOrder");
const bdCmpDays = document.getElementById("bdCmpDays");
const bdCmpGrid = document.getElementById("bdCmpGrid");

const bdPicker = document.getElementById("bdPicker");
const bdPickerDays = document.getElementById("bdPickerDays");
const bdPickerCells = document.getElementById("bdPickerCells");
const bdPrevMonth = document.getElementById("bdPrevMonth");
const bdNextMonth = document.getElementById("bdNextMonth");
const bdClearDate = document.getElementById("bdClearDate");
const bdPickToday = document.getElementById("bdPickToday");
const bdTitleMonth = document.getElementById("bdTitleMonth");
const bdTitleYear = document.getElementById("bdTitleYear");
const bdPickerCaption = document.getElementById("bdPickerCaption");
const bdPickerWeek = document.querySelector(".bd-picker-week");

let activeDateInput = null;
let pickerViewDate = new Date();
let pickerMode = "day";
let activeMode = "age"; // "age" | "compare"
const YEAR_MIN = 1800;
const YEAR_MAX = 2026;
const YEAR_DEFAULT_TOP = 1980;
const STORAGE_KEY = "pwt_birthdate_calc_v1";
const YEAR_SCROLL_KEY = "pwt_birthdate_year_scroll_v1";
let isRestoringYearScroll = false;
const MILESTONE_AGES = [18, 21, 25, 30, 50];
const MONTH_NAMES_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CHINESE_ZODIAC = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];

const COPY_ICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
const CHECK_ICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

let isRestoringState = false;
let asOfIsCustom = false;
let liveTickTimer = null;
let lastSummaryText = "";
let copyResetTimer = null;

function stopLiveTick() {
    if (liveTickTimer) {
        clearInterval(liveTickTimer);
        liveTickTimer = null;
    }
    if (bdLiveBadge) bdLiveBadge.hidden = true;
}

function updateLiveSeconds() {
    if (activeMode !== "age" || asOfIsCustom) {
        stopLiveTick();
        return;
    }
    const birth = toDateOnly(getInputIso(bdBirth));
    if (!birth) {
        stopLiveTick();
        return;
    }
    const now = new Date();
    const elapsedSec = Math.floor((now.getTime() - birth.getTime()) / 1000);
    if (elapsedSec < 0) {
        stopLiveTick();
        return;
    }
    const secEl = bdBreakdownGrid ? bdBreakdownGrid.querySelector('[data-bk="seconds"]') : null;
    if (secEl) secEl.textContent = elapsedSec.toLocaleString();
    if (bdLiveBadge) bdLiveBadge.hidden = false;
}

function startLiveTick() {
    stopLiveTick();
    if (activeMode !== "age" || asOfIsCustom) return;
    const birth = toDateOnly(getInputIso(bdBirth));
    if (!birth || birth.getTime() > Date.now()) return;
    updateLiveSeconds();
    liveTickTimer = setInterval(updateLiveSeconds, 1000);
}

function saveState() {
    if (isRestoringState) return;
    try {
        const payload = {
            mode: activeMode,
            birthIso: getInputIso(bdBirth) || "",
            asOfIso: asOfIsCustom ? (getInputIso(bdAsOf) || "") : "",
            asOfIsCustom: Boolean(asOfIsCustom),
            customAge: bdCustomAge ? bdCustomAge.value.trim() : "",
            cmpAIso: bdCmpDateA ? (getInputIso(bdCmpDateA) || "") : "",
            cmpBIso: bdCmpDateB ? (getInputIso(bdCmpDateB) || "") : ""
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
}

const statusTimers = new WeakMap();

function setStatus(message, mode = "loading", targetEl = bdStatus) {
    if (!targetEl) return;
    const prevTimer = statusTimers.get(targetEl);
    if (prevTimer) {
        clearTimeout(prevTimer);
        statusTimers.delete(targetEl);
    }
    targetEl.textContent = message;
    if (mode === "error") targetEl.style.color = "#ef4444";
    else if (mode === "success") {
        targetEl.style.color = "#22c55e";
        if (message) {
            const timer = setTimeout(() => {
                if (targetEl.textContent === message) {
                    targetEl.textContent = "";
                }
                statusTimers.delete(targetEl);
            }, 2800);
            statusTimers.set(targetEl, timer);
        }
    } else targetEl.style.color = document.documentElement.getAttribute("data-theme") === "light" ? "#2A2A2A" : "#fbfbfb";
}

function formatDate(date) {
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = String(date.getFullYear());
    return `${dd}-${mm}-${yyyy}`;
}

function formatISO(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

function parseISO(value) {
    if (!value) return null;
    const [y, m, d] = value.split("-").map(Number);
    if (!y || !m || !d) return null;
    const date = new Date(y, m - 1, d);
    date.setHours(0, 0, 0, 0);
    if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
    return date;
}

function parseTypedDate(value, allowYearless = true) {
    if (!value) return null;
    const raw = value.trim().replace(/[-/]+$/, "");
    if (!raw) return null;

    const ddmmyyyy = raw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (ddmmyyyy) {
        const d = Number(ddmmyyyy[1]);
        const m = Number(ddmmyyyy[2]);
        const y = Number(ddmmyyyy[3]);
        const date = new Date(y, m - 1, d);
        date.setHours(0, 0, 0, 0);
        if (date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d) {
            return date;
        }
    }

    if (allowYearless) {
        const ddmm = raw.match(/^(\d{1,2})[-/](\d{1,2})$/);
        if (ddmm) {
            const d = Number(ddmm[1]);
            const m = Number(ddmm[2]);
            const y = new Date().getFullYear();
            const date = new Date(y, m - 1, d);
            date.setHours(0, 0, 0, 0);
            if (date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d) {
                return date;
            }
        }
    }

    const iso = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (iso) {
        return parseISO(`${iso[1]}-${String(iso[2]).padStart(2, "0")}-${String(iso[3]).padStart(2, "0")}`);
    }

    return null;
}

function plural(n, word) {
    return `${word}${n === 1 ? "" : "s"}`;
}

function formatYMD(age) {
    const parts = [];
    if (age.years > 0) parts.push(`${age.years} ${plural(age.years, "year")}`);
    if (age.years > 0 || age.months > 0) parts.push(`${age.months} ${plural(age.months, "month")}`);
    parts.push(`${age.days} ${plural(age.days, "day")}`);
    return parts.join(", ");
}

function isLeapYear(y) {
    return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

function countLeapDaysBetween(start, end) {
    const utcStart = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
    const utcEnd = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
    let count = 0;
    for (let y = start.getFullYear(); y <= end.getFullYear(); y += 1) {
        if (!isLeapYear(y)) continue;
        const leapDay = Date.UTC(y, 1, 29);
        if (leapDay >= utcStart && leapDay <= utcEnd) count += 1;
    }
    return count;
}

function formatUtcDate(ms) {
    const d = new Date(ms);
    return `${String(d.getUTCDate()).padStart(2, "0")}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${d.getUTCFullYear()}`;
}

function formatMilestone(targetMs, utcAsOf) {
    const td = new Date(targetMs);
    const targetDayMs = Date.UTC(td.getUTCFullYear(), td.getUTCMonth(), td.getUTCDate());
    const diffDays = Math.round((targetDayMs - utcAsOf) / 86400000);
    const dateStr = formatUtcDate(targetDayMs);
    if (diffDays === 0) return `${dateStr} (Today)`;
    if (diffDays > 0) return `${dateStr} (in ${diffDays.toLocaleString()} ${plural(diffDays, "day")})`;
    return `${dateStr} (passed)`;
}

function getGeneration(year) {
    if (year >= 2025) return "Gen Beta (2025+)";
    if (year >= 2013) return "Gen Alpha (2013-2024)";
    if (year >= 1997) return "Gen Z (1997-2012)";
    if (year >= 1981) return "Millennial (1981-1996)";
    if (year >= 1965) return "Gen X (1965-1980)";
    if (year >= 1946) return "Baby Boomer (1946-1964)";
    if (year >= 1928) return "Silent Generation (1928-1945)";
    if (year >= 1901) return "Greatest Generation (1901-1927)";
    return `Born in ${year}`;
}

function getWesternZodiac(month, day) {
    // month is 1-12
    const md = month * 100 + day;
    if (md >= 321 && md <= 419) return "Aries";
    if (md >= 420 && md <= 520) return "Taurus";
    if (md >= 521 && md <= 620) return "Gemini";
    if (md >= 621 && md <= 722) return "Cancer";
    if (md >= 723 && md <= 822) return "Leo";
    if (md >= 823 && md <= 922) return "Virgo";
    if (md >= 923 && md <= 1022) return "Libra";
    if (md >= 1023 && md <= 1121) return "Scorpio";
    if (md >= 1122 && md <= 1221) return "Sagittarius";
    if (md >= 1222 || md <= 119) return "Capricorn";
    if (md >= 120 && md <= 218) return "Aquarius";
    return "Pisces";
}

function getChineseZodiac(year) {
    const idx = ((year - 4) % 12 + 12) % 12;
    return CHINESE_ZODIAC[idx];
}

function getBirthdayOnYear(birth, year) {
    const m = birth.getMonth();
    const d = birth.getDate();
    if (m === 1 && d === 29 && !isLeapYear(year)) {
        return new Date(year, 1, 28);
    }
    return new Date(year, m, d);
}

function renderCustomAgeResult(birth, asOf) {
    if (!bdCustomAgeOut || !bdCustomAge) return;
    const raw = bdCustomAge.value.trim();
    if (!raw) {
        bdCustomAgeOut.textContent = "Enter an age above to see the date.";
        return;
    }
    const targetAge = Number(raw);
    if (!Number.isInteger(targetAge) || targetAge < 0 || targetAge > 200) {
        bdCustomAgeOut.textContent = "Enter a valid age between 0 and 200.";
        return;
    }
    if (!birth || !asOf) {
        bdCustomAgeOut.textContent = "Enter a birth date to check that age.";
        return;
    }
    const targetDate = getBirthdayOnYear(birth, birth.getFullYear() + targetAge);
    const utcTarget = Date.UTC(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    const utcAsOf = Date.UTC(asOf.getFullYear(), asOf.getMonth(), asOf.getDate());
    const diffDays = Math.round((utcTarget - utcAsOf) / 86400000);
    const dayName = targetDate.toLocaleDateString(undefined, { weekday: "long" });
    const suffix = diffDays === 0
        ? "Today"
        : (diffDays > 0 ? `in ${diffDays.toLocaleString()} ${plural(diffDays, "day")}` : "passed");
    bdCustomAgeOut.textContent = `Age ${targetAge}: ${formatDate(targetDate)} (${dayName}, ${suffix})`;
}

function renderAgeMilestones(birth, asOf) {
    if (!bdAgeMilestones) return;
    if (!birth || !asOf) {
        bdAgeMilestones.querySelectorAll("[data-ms-age]").forEach((el) => { el.textContent = "--"; });
        renderCustomAgeResult(null, null);
        return;
    }
    const utcAsOf = Date.UTC(asOf.getFullYear(), asOf.getMonth(), asOf.getDate());
    MILESTONE_AGES.forEach((ageNum) => {
        const el = bdAgeMilestones.querySelector(`[data-ms-age="${ageNum}"]`);
        if (!el) return;
        const target = getBirthdayOnYear(birth, birth.getFullYear() + ageNum);
        const utcTarget = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
        const diffDays = Math.round((utcTarget - utcAsOf) / 86400000);
        const dayShort = target.toLocaleDateString(undefined, { weekday: "short" });
        const suffix = diffDays === 0
            ? "Today"
            : (diffDays > 0 ? `in ${diffDays.toLocaleString()} ${plural(diffDays, "day")}` : "passed");
        el.textContent = `${formatDate(target)} (${dayShort}, ${suffix})`;
    });
    renderCustomAgeResult(birth, asOf);
}

function renderBreakdown(age, totalDays, birth, asOf) {
    if (!bdBreakdownGrid) return;
    if (!age || !Number.isFinite(totalDays) || totalDays < 0 || !birth || !asOf) {
        bdBreakdownGrid.querySelectorAll("[data-bk]").forEach((el) => { el.textContent = "--"; });
        if (bdLeapYears) bdLeapYears.textContent = "--";
        if (bdDay10k) bdDay10k.textContent = "--";
        if (bdSec1b) bdSec1b.textContent = "--";
        if (bdGeneration) bdGeneration.textContent = "--";
        if (bdZodiac) bdZodiac.textContent = "--";
        if (bdChineseZodiac) bdChineseZodiac.textContent = "--";
        renderAgeMilestones(null, null);
        stopLiveTick();
        return;
    }
    const totalMonths = age.years * 12 + age.months;
    const weeks = Math.floor(totalDays / 7);
    const remDays = totalDays % 7;
    const hours = totalDays * 24;
    const minutes = totalDays * 1440;
    const seconds = totalDays * 86400;

    const map = {
        months: `${totalMonths.toLocaleString()} ${plural(totalMonths, "month")}, ${age.days} ${plural(age.days, "day")}`,
        weeks: `${weeks.toLocaleString()} ${plural(weeks, "week")}, ${remDays} ${plural(remDays, "day")}`,
        days: totalDays.toLocaleString(),
        hours: hours.toLocaleString(),
        minutes: minutes.toLocaleString(),
        seconds: seconds.toLocaleString()
    };
    Object.entries(map).forEach(([key, val]) => {
        const el = bdBreakdownGrid.querySelector(`[data-bk="${key}"]`);
        if (el) el.textContent = val;
    });

    const utcBirth = Date.UTC(birth.getFullYear(), birth.getMonth(), birth.getDate());
    const utcAsOf = Date.UTC(asOf.getFullYear(), asOf.getMonth(), asOf.getDate());

    const leapCount = countLeapDaysBetween(birth, asOf);
    if (bdLeapYears) bdLeapYears.textContent = `${leapCount} ${plural(leapCount, "leap year")}`;
    if (bdDay10k) bdDay10k.textContent = formatMilestone(utcBirth + 10000 * 86400000, utcAsOf);
    if (bdSec1b) bdSec1b.textContent = formatMilestone(utcBirth + 1000000000 * 1000, utcAsOf);

    if (bdGeneration) bdGeneration.textContent = getGeneration(birth.getFullYear());
    if (bdZodiac) bdZodiac.textContent = getWesternZodiac(birth.getMonth() + 1, birth.getDate());
    if (bdChineseZodiac) bdChineseZodiac.textContent = getChineseZodiac(birth.getFullYear());

    renderAgeMilestones(birth, asOf);
    if (!asOfIsCustom) startLiveTick();
    else stopLiveTick();
}

function resetResults() {
    bdAge.textContent = "--";
    if (bdDays) bdDays.textContent = "--";
    bdWeekday.textContent = "--";
    bdNext.textContent = "--";
    lastSummaryText = "";
    if (bdCopyBtn) bdCopyBtn.disabled = true;
    renderBreakdown(null, -1, null, null);
}

function getInputIso(input) {
    return input ? (input.dataset.iso || "") : "";
}

function setInputDate(input, date, markCustom = true) {
    input.dataset.iso = formatISO(date);
    input.value = formatDate(date);
    if (input === bdAsOf && markCustom) {
        asOfIsCustom = formatISO(date) !== formatISO(new Date());
    }
    saveState();
    if (input === bdCmpDateA || input === bdCmpDateB) {
        calculateCompare();
    } else {
        maybeAutoCalculate();
    }
}

function clearInputDate(input) {
    input.dataset.iso = "";
    input.value = "";
    if (input === bdCmpDateA || input === bdCmpDateB) {
        resetCompare();
        if (bdCmpStatus) bdCmpStatus.textContent = "";
        saveState();
        return;
    }
    if (input === bdAsOf) asOfIsCustom = false;
    resetResults();
    bdStatus.textContent = "";
    saveState();
}

function toDateOnly(value) {
    return parseISO(value);
}

function diffYMD(start, end) {
    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
        const prevMonthDays = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
        days += prevMonthDays;
        months -= 1;
    }

    if (months < 0) {
        months += 12;
        years -= 1;
    }

    return { years, months, days };
}

function getNextBirthday(birth, asOf) {
    const m = birth.getMonth();
    const d = birth.getDate();
    let year = asOf.getFullYear();

    let next = getBirthdayOnYear(birth, year);
    if (next < asOf) {
        year += 1;
        next = getBirthdayOnYear(birth, year);
    }

    return next;
}

function hasBothDates() {
    return Boolean(getInputIso(bdBirth) && getInputIso(bdAsOf));
}

function maybeAutoCalculate() {
    if (!hasBothDates()) return;
    const birth = toDateOnly(getInputIso(bdBirth));
    const asOf = toDateOnly(getInputIso(bdAsOf));
    if (!birth || !asOf || birth > asOf) return;
    calculateAge();
}

function calculateAge() {
    const birth = toDateOnly(getInputIso(bdBirth));
    const asOf = toDateOnly(getInputIso(bdAsOf));

    if (!birth || !asOf) {
        setStatus("Please select both dates.", "error");
        return;
    }

    if (birth > asOf) {
        resetResults();
        setStatus("Birth date cannot be after the calculation date.", "error");
        return;
    }

    const age = diffYMD(birth, asOf);
    const utcBirth = Date.UTC(birth.getFullYear(), birth.getMonth(), birth.getDate());
    const utcAsOf = Date.UTC(asOf.getFullYear(), asOf.getMonth(), asOf.getDate());
    const totalDays = Math.round((utcAsOf - utcBirth) / 86400000);
    const nextBirthday = getNextBirthday(birth, asOf);
    const utcNext = Date.UTC(nextBirthday.getFullYear(), nextBirthday.getMonth(), nextBirthday.getDate());
    const daysUntilBirthday = Math.round((utcNext - utcAsOf) / 86400000);
    const nextBdayWeekday = nextBirthday.toLocaleDateString(undefined, { weekday: "long" });
    const bornWeekday = birth.toLocaleDateString(undefined, { weekday: "long" });

    const exactText = formatYMD(age);
    bdAge.textContent = exactText;
    if (bdDays) bdDays.textContent = totalDays.toLocaleString();
    bdWeekday.textContent = bornWeekday;

    const birthdaySuffix = daysUntilBirthday === 0
        ? `${nextBdayWeekday}, Today`
        : `${nextBdayWeekday}, in ${daysUntilBirthday.toLocaleString()} ${plural(daysUntilBirthday, "day")}`;
    bdNext.textContent = `${formatDate(nextBirthday)} (${birthdaySuffix})`;

    renderBreakdown(age, totalDays, birth, asOf);

    const totalMonths = age.years * 12 + age.months;
    const weeks = Math.floor(totalDays / 7);
    const remDays = totalDays % 7;
    lastSummaryText = [
        `Exact Age: ${exactText}`,
        `Born On: ${bornWeekday}`,
        `Next Birthday: ${bdNext.textContent}`,
        `Months: ${totalMonths.toLocaleString()} ${plural(totalMonths, "month")}, ${age.days} ${plural(age.days, "day")}`,
        `Weeks: ${weeks.toLocaleString()} ${plural(weeks, "week")}, ${remDays} ${plural(remDays, "day")}`,
        `Days: ${totalDays.toLocaleString()}`,
        `Hours: ${(totalDays * 24).toLocaleString()}`,
        `Minutes: ${(totalDays * 1440).toLocaleString()}`,
        `Seconds: ${(totalDays * 86400).toLocaleString()}`,
        `Generation: ${getGeneration(birth.getFullYear())}`,
        `Western Zodiac: ${getWesternZodiac(birth.getMonth() + 1, birth.getDate())}`,
        `Chinese Zodiac: ${getChineseZodiac(birth.getFullYear())}`
    ].join("\n");
    if (bdCopyBtn) bdCopyBtn.disabled = false;

    setStatus("Age calculated successfully.", "success");
}

function resetCompare() {
    if (bdCmpDiff) bdCmpDiff.textContent = "--";
    if (bdCmpOrder) bdCmpOrder.textContent = "--";
    if (bdCmpDays) bdCmpDays.textContent = "--";
    if (bdCmpGrid) {
        bdCmpGrid.querySelectorAll("[data-cmp]").forEach((el) => { el.textContent = "--"; });
    }
}

function calculateCompare() {
    if (!bdCmpDateA || !bdCmpDateB) return;
    const dA = toDateOnly(getInputIso(bdCmpDateA));
    const dB = toDateOnly(getInputIso(bdCmpDateB));
    if (!dA || !dB) {
        resetCompare();
        if (bdCmpStatus) bdCmpStatus.textContent = "";
        return;
    }
    const utcA = Date.UTC(dA.getFullYear(), dA.getMonth(), dA.getDate());
    const utcB = Date.UTC(dB.getFullYear(), dB.getMonth(), dB.getDate());
    const earlier = utcA <= utcB ? dA : dB;
    const later = utcA <= utcB ? dB : dA;
    const diff = diffYMD(earlier, later);
    const totalDays = Math.abs(Math.round((utcB - utcA) / 86400000));
    const totalMonths = diff.years * 12 + diff.months;
    const weeks = Math.floor(totalDays / 7);
    const remDays = totalDays % 7;

    if (bdCmpDiff) {
        bdCmpDiff.textContent = formatYMD(diff);
    }
    if (bdCmpOrder) {
        if (utcA === utcB) bdCmpOrder.textContent = "Same birthdate";
        else if (utcA < utcB) bdCmpOrder.textContent = "First person is older";
        else bdCmpOrder.textContent = "Second person is older";
    }
    if (bdCmpDays) {
        const dayA = dA.toLocaleDateString(undefined, { weekday: "long" });
        const dayB = dB.toLocaleDateString(undefined, { weekday: "long" });
        bdCmpDays.innerHTML = `<span class="bd-born-pair"><span class="bd-born-line"><span class="bd-born-tag">1st person:</span> ${dayA}</span><span class="bd-born-sep" aria-hidden="true">|</span><span class="bd-born-line"><span class="bd-born-tag">2nd person:</span> ${dayB}</span></span>`;
    }
    if (bdCmpGrid) {
        const map = {
            months: `${totalMonths.toLocaleString()} ${plural(totalMonths, "month")}, ${diff.days} ${plural(diff.days, "day")}`,
            weeks: `${weeks.toLocaleString()} ${plural(weeks, "week")}, ${remDays} ${plural(remDays, "day")}`,
            days: totalDays.toLocaleString(),
            hours: (totalDays * 24).toLocaleString(),
            minutes: (totalDays * 1440).toLocaleString(),
            seconds: (totalDays * 86400).toLocaleString()
        };
        Object.entries(map).forEach(([key, val]) => {
            const el = bdCmpGrid.querySelector(`[data-cmp="${key}"]`);
            if (el) el.textContent = val;
        });
    }
    setStatus("Dates compared successfully.", "success", bdCmpStatus);
}

function setMode(mode) {
    activeMode = mode === "compare" ? "compare" : "age";
    const isCompare = activeMode === "compare";
    if (bdModeAge) {
        bdModeAge.classList.toggle("is-active", !isCompare);
        bdModeAge.setAttribute("aria-selected", String(!isCompare));
    }
    if (bdModeCompare) {
        bdModeCompare.classList.toggle("is-active", isCompare);
        bdModeCompare.setAttribute("aria-selected", String(isCompare));
    }
    if (bdAgePanel) bdAgePanel.hidden = isCompare;
    if (bdComparePanel) bdComparePanel.hidden = !isCompare;
    closePicker();
    if (isCompare) {
        stopLiveTick();
        calculateCompare();
    } else if (hasBothDates() && !asOfIsCustom) {
        startLiveTick();
    }
    saveState();
}

function setTodayAsOf(shouldSave = true) {
    asOfIsCustom = false;
    const today = new Date();
    bdAsOf.dataset.iso = formatISO(today);
    bdAsOf.value = formatDate(today);
    if (shouldSave) saveState();
    maybeAutoCalculate();
}

function restoreState() {
    isRestoringState = true;
    try {
        let saved = null;
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            saved = raw ? JSON.parse(raw) : null;
        } catch (_) {}

        if (saved && saved.asOfIsCustom && saved.asOfIso) {
            const savedAsOf = parseISO(saved.asOfIso);
            if (savedAsOf) {
                asOfIsCustom = true;
                bdAsOf.dataset.iso = formatISO(savedAsOf);
                bdAsOf.value = formatDate(savedAsOf);
            } else {
                setTodayAsOf(false);
            }
        } else {
            setTodayAsOf(false);
        }

        if (saved && typeof saved.customAge === "string" && bdCustomAge) {
            bdCustomAge.value = saved.customAge;
        }

        if (saved && saved.birthIso) {
            const savedBirth = parseISO(saved.birthIso);
            if (savedBirth) {
                bdBirth.dataset.iso = formatISO(savedBirth);
                bdBirth.value = formatDate(savedBirth);
                if (hasBothDates()) {
                    const birth = toDateOnly(getInputIso(bdBirth));
                    const asOf = toDateOnly(getInputIso(bdAsOf));
                    if (birth && asOf && birth <= asOf) {
                        calculateAge();
                    }
                }
            }
        }

        if (saved && saved.cmpAIso && bdCmpDateA) {
            const dA = parseISO(saved.cmpAIso);
            if (dA) {
                bdCmpDateA.dataset.iso = formatISO(dA);
                bdCmpDateA.value = formatDate(dA);
            }
        }
        if (saved && saved.cmpBIso && bdCmpDateB) {
            const dB = parseISO(saved.cmpBIso);
            if (dB) {
                bdCmpDateB.dataset.iso = formatISO(dB);
                bdCmpDateB.value = formatDate(dB);
            }
        }

        setMode(saved && saved.mode === "compare" ? "compare" : "age");
    } finally {
        isRestoringState = false;
    }
}

function placePicker(anchorInput) {
    const rect = anchorInput.getBoundingClientRect();
    const margin = 8;

    bdPicker.style.top = "0px";
    bdPicker.style.left = "0px";
    bdPicker.style.visibility = "hidden";
    bdPicker.hidden = false;
    const pickerRect = bdPicker.getBoundingClientRect();

    let top = rect.bottom + margin;
    let left = rect.left;

    if (left + pickerRect.width > window.innerWidth - margin) {
        left = Math.max(margin, window.innerWidth - pickerRect.width - margin);
    }
    if (top + pickerRect.height > window.innerHeight - margin) {
        top = rect.top - pickerRect.height - margin;
    }
    if (top < margin) {
        top = Math.max(margin, window.innerHeight - pickerRect.height - margin);
    }

    bdPicker.style.top = `${Math.round(top)}px`;
    bdPicker.style.left = `${Math.round(left)}px`;
    bdPicker.style.visibility = "visible";
}

function renderCalendarDays(viewDate, selectedDate) {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    const todayIso = formatISO(new Date());
    const selectedIso = selectedDate ? formatISO(selectedDate) : "";
    const cells = [];

    for (let i = firstDay - 1; i >= 0; i -= 1) {
        cells.push({ date: new Date(year, month - 1, daysInPrevMonth - i), out: true });
    }

    for (let d = 1; d <= daysInMonth; d += 1) {
        cells.push({ date: new Date(year, month, d), out: false });
    }

    while (cells.length % 7 !== 0 || cells.length < 35) {
        const day = cells.length - (firstDay + daysInMonth) + 1;
        cells.push({ date: new Date(year, month + 1, day), out: true });
    }

    bdPickerDays.innerHTML = "";
    for (const cell of cells) {
        const iso = formatISO(cell.date);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bd-day";
        if (cell.out) btn.classList.add("is-out");
        if (iso === todayIso) btn.classList.add("is-today");
        if (iso === selectedIso) btn.classList.add("is-selected");
        btn.dataset.iso = iso;
        btn.textContent = String(cell.date.getDate());
        bdPickerDays.appendChild(btn);
    }
}

function renderMonthCells(selectedDate) {
    const selectedMonth = selectedDate ? selectedDate.getMonth() : -1;
    bdPickerCells.innerHTML = "";
    MONTH_NAMES_SHORT.forEach((name, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bd-cell";
        if (idx === selectedMonth && pickerViewDate.getFullYear() === (selectedDate ? selectedDate.getFullYear() : -1)) {
            btn.classList.add("is-selected");
        }
        btn.dataset.month = String(idx);
        btn.textContent = name;
        bdPickerCells.appendChild(btn);
    });
}

function renderYearCells(selectedDate) {
    const selectedYear = selectedDate ? selectedDate.getFullYear() : -1;
    bdPickerCells.innerHTML = "";
    for (let y = YEAR_MIN; y <= YEAR_MAX; y += 1) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bd-cell";
        if (y === selectedYear) btn.classList.add("is-selected");
        btn.dataset.year = String(y);
        btn.textContent = String(y);
        bdPickerCells.appendChild(btn);
    }
}

function renderPicker() {
    const selected = activeDateInput ? parseISO(getInputIso(activeDateInput)) : null;
    bdTitleMonth.textContent = pickerViewDate.toLocaleDateString(undefined, { month: "long" });
    bdTitleYear.textContent = String(pickerViewDate.getFullYear());

    const isDayMode = pickerMode === "day";
    bdPickerDays.hidden = !isDayMode;
    bdPickerWeek.hidden = !isDayMode;
    bdPickerCells.hidden = isDayMode;
    bdPickerDays.style.display = isDayMode ? "grid" : "none";
    bdPickerWeek.style.display = isDayMode ? "grid" : "none";
    bdPickerCells.style.display = isDayMode ? "none" : "grid";
    const isYearMode = pickerMode === "year";
    bdPrevMonth.hidden = isYearMode;
    bdNextMonth.hidden = isYearMode;
    bdPickerCells.classList.toggle("is-year-grid", isYearMode);
    bdTitleMonth.hidden = isYearMode;
    bdTitleYear.hidden = isYearMode;
    bdPickerCaption.hidden = !isYearMode;

    if (pickerMode === "day") {
        bdPickerCaption.textContent = "";
        renderCalendarDays(pickerViewDate, selected);
    } else if (pickerMode === "month") {
        bdPickerCaption.textContent = "";
        renderMonthCells(selected);
    } else {
        bdPickerCaption.textContent = `${YEAR_MIN} - ${YEAR_MAX}`;
        renderYearCells(selected);
    }

    if (activeDateInput) placePicker(activeDateInput);

    if (pickerMode === "year") {
        isRestoringYearScroll = true;
        let savedScroll = null;
        try {
            const raw = localStorage.getItem(YEAR_SCROLL_KEY);
            if (raw !== null && raw !== "") {
                const n = Number(raw);
                if (Number.isFinite(n) && n >= 0) savedScroll = n;
            }
        } catch (_) {}

        const applyYearScroll = () => {
            if (savedScroll !== null) {
                bdPickerCells.scrollTop = savedScroll;
            } else {
                const anchorBtn = bdPickerCells.querySelector(`[data-year="${YEAR_DEFAULT_TOP}"]`);
                if (anchorBtn) {
                    bdPickerCells.scrollTop = Math.max(0, anchorBtn.offsetTop - bdPickerCells.offsetTop);
                }
            }
            requestAnimationFrame(() => { isRestoringYearScroll = false; });
        };
        applyYearScroll();
    }
}

function saveYearScroll() {
    if (pickerMode !== "year" || isRestoringYearScroll || !bdPickerCells) return;
    try {
        localStorage.setItem(YEAR_SCROLL_KEY, String(Math.round(bdPickerCells.scrollTop)));
    } catch (_) {}
}

if (bdPickerCells) {
    bdPickerCells.addEventListener("scroll", saveYearScroll, { passive: true });
}

function closePicker() {
    saveYearScroll();
    bdPicker.hidden = true;
    bdPicker.style.visibility = "";
    document.querySelectorAll("[data-date-wrap].is-open").forEach((el) => el.classList.remove("is-open"));
    activeDateInput = null;
}

function openPicker(input) {
    const wrap = input.closest("[data-date-wrap]");
    if (!wrap) return;

    activeDateInput = input;
    const selected = parseISO(getInputIso(input)) || new Date();
    pickerViewDate = new Date(selected.getFullYear(), selected.getMonth(), 1);
    pickerMode = "day";

    document.querySelectorAll("[data-date-wrap].is-open").forEach((el) => el.classList.remove("is-open"));
    wrap.classList.add("is-open");
    document.body.appendChild(bdPicker);
    renderPicker();
}

function autoFormatDateInput(value, isDeleting) {
    if (!value) return "";
    const cleaned = value.replace(/[^\d/-]/g, "");
    if (!cleaned) return "";

    if (!/[-/]/.test(cleaned)) {
        const digits = cleaned.slice(0, 8);
        if (digits.length <= 1) return digits;
        if (digits.length === 2) return isDeleting ? digits : `${digits}-`;
        if (digits.length <= 4) {
            const out = `${digits.slice(0, 2)}-${digits.slice(2)}`;
            return digits.length === 4 && !isDeleting ? `${out}-` : out;
        }
        return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4)}`;
    }

    if (!isDeleting) {
        const twoPart = cleaned.match(/^(\d{1,2})([-/])(\d{2})$/);
        if (twoPart) {
            return `${twoPart[1]}${twoPart[2]}${twoPart[3]}${twoPart[2]}`;
        }
    }

    return cleaned;
}

function isMobileKeyboardDevice() {
    try {
        if (window.matchMedia && (window.matchMedia("(max-width: 640px)").matches || window.matchMedia("(pointer: coarse)").matches)) {
            return true;
        }
    } catch (_) {}
    return window.innerWidth > 0 && window.innerWidth <= 640;
}

function dismissMobileKeyboard(input) {
    if (!input || !isMobileKeyboardDevice()) return;
    try { input.blur(); } catch (_) {}
}

function bindDateInput(input, isCompare) {
    if (!input) return;
    const statusEl = isCompare ? bdCmpStatus : bdStatus;

    input.addEventListener("input", (event) => {
        const isDeleting = Boolean(event && typeof event.inputType === "string" && event.inputType.startsWith("delete"));
        const before = input.value;
        const atEnd = input.selectionStart === null || input.selectionStart === before.length;
        if (atEnd || !/[-/]/.test(before)) {
            const formatted = autoFormatDateInput(before, isDeleting);
            if (formatted !== before) {
                input.value = formatted;
                if (typeof input.setSelectionRange === "function") {
                    const pos = formatted.length;
                    try { input.setSelectionRange(pos, pos); } catch (_) {}
                }
            }
        }

        const raw = input.value.trim();
        if (!raw) {
            input.dataset.iso = "";
            if (isCompare) {
                resetCompare();
                if (statusEl) statusEl.textContent = "";
            } else {
                if (input === bdAsOf) asOfIsCustom = false;
                resetResults();
                if (statusEl) statusEl.textContent = "";
            }
            saveState();
            return;
        }

        const parsed = parseTypedDate(raw, false);
        if (!parsed) {
            input.dataset.iso = "";
            if (isCompare) {
                resetCompare();
                if (statusEl) statusEl.textContent = "";
            } else {
                resetResults();
                if (statusEl) statusEl.textContent = "";
            }
            saveState();
            return;
        }

        const iso = formatISO(parsed);
        input.dataset.iso = iso;
        if (input === bdAsOf) {
            asOfIsCustom = iso !== formatISO(new Date());
        }
        saveState();

        let didSucceed = false;
        if (isCompare) {
            calculateCompare();
            didSucceed = true;
        } else if (hasBothDates()) {
            const birth = toDateOnly(getInputIso(bdBirth));
            const asOf = toDateOnly(getInputIso(bdAsOf));
            if (birth && asOf && birth > asOf) {
                resetResults();
                setStatus("Birth date cannot be after the calculation date.", "error");
            } else {
                calculateAge();
                didSucceed = true;
            }
        } else {
            didSucceed = true;
        }

        if (didSucceed && !isDeleting) {
            dismissMobileKeyboard(input);
        }
    });

    input.addEventListener("blur", () => {
        const parsed = parseTypedDate(input.value);
        if (!input.value.trim()) {
            clearInputDate(input);
            return;
        }
        if (parsed) {
            setInputDate(input, parsed);
        } else {
            input.value = "";
            input.dataset.iso = "";
            if (isCompare) resetCompare();
            else resetResults();
            saveState();
            setStatus("Use DD-MM-YYYY or DD/MM/YYYY format, for example 12-02-2000 or 12/02/2000.", "error", statusEl);
        }
    });

    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            const parsed = parseTypedDate(input.value);
            if (parsed) {
                setInputDate(input, parsed);
            } else if (input.value.trim()) {
                setStatus("Use DD-MM-YYYY or DD/MM/YYYY format, for example 12-02-2000 or 12/02/2000.", "error", statusEl);
                return;
            }
            if (isCompare) calculateCompare();
            else if (hasBothDates()) calculateAge();
            dismissMobileKeyboard(input);
            return;
        }
        if ((event.key === " " || event.key === "ArrowDown") && bdPicker.hidden) {
            event.preventDefault();
            openPicker(input);
        }
    });
}

[bdBirth, bdAsOf].forEach((input) => bindDateInput(input, false));
[bdCmpDateA, bdCmpDateB].forEach((input) => bindDateInput(input, true));

if (bdCalcBtn) {
    bdCalcBtn.addEventListener("click", () => {
        [bdBirth, bdAsOf].forEach((input) => {
            if (!input.value.trim()) return;
            const parsed = parseTypedDate(input.value);
            if (parsed) {
                input.dataset.iso = formatISO(parsed);
                input.value = formatDate(parsed);
            }
        });
        calculateAge();
    });
}

if (bdTodayBtn) {
    bdTodayBtn.addEventListener("click", () => {
        setTodayAsOf(true);
        if (hasBothDates()) calculateAge();
    });
}

if (bdModeAge) bdModeAge.addEventListener("click", () => setMode("age"));
if (bdModeCompare) bdModeCompare.addEventListener("click", () => setMode("compare"));

if (bdCustomAge) {
    bdCustomAge.addEventListener("input", () => {
        const birth = toDateOnly(getInputIso(bdBirth));
        const asOf = toDateOnly(getInputIso(bdAsOf));
        renderCustomAgeResult(birth, asOf);
        saveState();
    });
}

if (bdCopyBtn) {
    bdCopyBtn.addEventListener("click", async () => {
        if (!lastSummaryText) return;
        let ok = false;
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(lastSummaryText);
                ok = true;
            }
        } catch (_) {}
        if (!ok) {
            try {
                const ta = document.createElement("textarea");
                ta.value = lastSummaryText;
                ta.setAttribute("readonly", "");
                ta.style.position = "fixed";
                ta.style.opacity = "0";
                document.body.appendChild(ta);
                ta.select();
                ok = document.execCommand("copy");
                ta.remove();
            } catch (_) {}
        }
        if (ok) {
            bdCopyBtn.classList.add("is-copied");
            bdCopyBtn.innerHTML = CHECK_ICON_SVG;
            bdCopyBtn.setAttribute("title", "Copied");
            clearTimeout(copyResetTimer);
            copyResetTimer = setTimeout(() => {
                bdCopyBtn.classList.remove("is-copied");
                bdCopyBtn.innerHTML = COPY_ICON_SVG;
                bdCopyBtn.setAttribute("title", "Copy summary");
            }, 1600);
        }
    });
}

bdPrevMonth.addEventListener("click", () => {
    if (pickerMode === "day") {
        pickerViewDate = new Date(pickerViewDate.getFullYear(), pickerViewDate.getMonth() - 1, 1);
    } else if (pickerMode === "month") {
        pickerViewDate = new Date(pickerViewDate.getFullYear() - 1, pickerViewDate.getMonth(), 1);
    }
    renderPicker();
});

bdNextMonth.addEventListener("click", () => {
    if (pickerMode === "day") {
        pickerViewDate = new Date(pickerViewDate.getFullYear(), pickerViewDate.getMonth() + 1, 1);
    } else if (pickerMode === "month") {
        pickerViewDate = new Date(pickerViewDate.getFullYear() + 1, pickerViewDate.getMonth(), 1);
    }
    renderPicker();
});

bdTitleMonth.addEventListener("click", () => {
    pickerMode = "month";
    renderPicker();
});

bdTitleYear.addEventListener("click", () => {
    pickerMode = "year";
    renderPicker();
});

bdPickerDays.addEventListener("click", (event) => {
    const btn = event.target.closest(".bd-day");
    if (!btn || !activeDateInput) return;
    const selected = parseISO(btn.dataset.iso);
    if (!selected) return;
    setInputDate(activeDateInput, selected);
    closePicker();
});

bdPickerCells.addEventListener("click", (event) => {
    const btn = event.target.closest(".bd-cell");
    if (!btn) return;

    if (btn.dataset.month !== undefined) {
        pickerViewDate = new Date(pickerViewDate.getFullYear(), Number(btn.dataset.month), 1);
        pickerMode = "day";
        renderPicker();
        return;
    }

    if (btn.dataset.year !== undefined) {
        pickerViewDate = new Date(Number(btn.dataset.year), pickerViewDate.getMonth(), 1);
        pickerMode = "day";
        renderPicker();
    }
});

bdClearDate.addEventListener("click", () => {
    if (!activeDateInput) return;
    clearInputDate(activeDateInput);
    closePicker();
});

bdPickToday.addEventListener("click", () => {
    if (!activeDateInput) return;
    const now = new Date();
    setInputDate(activeDateInput, now);
    closePicker();
});

document.querySelectorAll("[data-date-open]").forEach((button) => {
    button.addEventListener("click", () => {
        const wrap = button.closest("[data-date-wrap]");
        const input = wrap ? wrap.querySelector("input") : null;
        if (input) openPicker(input);
    });
});

document.addEventListener("click", (event) => {
    if (bdPicker.hidden) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("#bdPicker") || target.closest("[data-date-wrap]")) return;
    closePicker();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !bdPicker.hidden) {
        closePicker();
        return;
    }
    if (event.key === "Enter" && !event.shiftKey) {
        const target = event.target;
        if (target instanceof HTMLElement && target.tagName === "TEXTAREA") return;
        if (activeMode === "compare") {
            calculateCompare();
        } else if (hasBothDates()) {
            event.preventDefault();
            calculateAge();
        }
    }
});

window.addEventListener("resize", () => {
    if (!bdPicker.hidden && activeDateInput) placePicker(activeDateInput);
});

window.addEventListener("scroll", () => {
    if (!bdPicker.hidden && activeDateInput) placePicker(activeDateInput);
}, true);

restoreState();
