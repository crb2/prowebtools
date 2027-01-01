const fileInput = document.getElementById("tvpFileInput");
const logoInput = document.getElementById("tvpLogoInput");
const logoUploadBtn = document.getElementById("tvpLogoUploadBtn");
const logoPreview = document.getElementById("tvpLogoPreview");
const clearNameBtn = document.getElementById("tvpClearNameBtn");
const clearLogoBtn = document.getElementById("tvpClearLogoBtn");
const viewYoutubeBtn = document.getElementById("tvpViewYoutube");
const viewSizeBtn = document.getElementById("tvpViewSize");
const layoutButtons = Array.from(document.querySelectorAll(".tvp-layout-toggle button[data-layout]"));
const shuffleBtn = document.getElementById("tvpShuffleBtn");
const resetBtn = document.getElementById("tvpResetBtn");
const randomThumbBtn = document.getElementById("tvpRandomThumbBtn");
const videoTitleInput = document.getElementById("tvpVideoTitle");
const channelNameInput = document.getElementById("tvpChannelName");
const thumbList = document.getElementById("tvpThumbList");
const thumbCount = document.getElementById("tvpThumbCount");
const canvas = document.getElementById("tvpCanvas");
const desktopCanvas = document.getElementById("tvpDesktopCanvas");
const mobileCanvas = document.getElementById("tvpMobileCanvas");
const desktopPanel = document.getElementById("tvpDesktopPanel");
const mobilePanel = document.getElementById("tvpMobilePanel");
const canvasWrap = document.querySelector(".tvp-canvas-wrap");
const statusLabel = document.getElementById("tvpStatus");

const STORAGE_KEY = "tvp_user_profile_v2";
const DEFAULT_TITLE = "";
const DEFAULT_CHANNEL = "Your Channel Name";

function normalizeChannelName(value) {
    const normalized = String(value || "").replace(/\s+/g, " ").trim();
    if (!normalized) return DEFAULT_CHANNEL;
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function makeThumb(headline, tag, c1, c2, pattern = "rings") {
    const safeHead = String(headline || "SAMPLE").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const safeTag = String(tag || "HD PREVIEW").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    let deco = "";
    if (pattern === "rings") {
        deco = "<circle cx='1060' cy='180' r='220' fill='none' stroke='rgba(255,255,255,0.14)' stroke-width='44'/><circle cx='1060' cy='180' r='115' fill='rgba(255,255,255,0.08)'/><circle cx='180' cy='620' r='180' fill='rgba(255,255,255,0.06)'/>";
    } else if (pattern === "bars") {
        deco = "<rect x='860' y='440' width='48' height='220' rx='10' fill='rgba(255,255,255,0.14)'/><rect x='932' y='340' width='48' height='320' rx='10' fill='rgba(255,255,255,0.2)'/><rect x='1004' y='230' width='48' height='430' rx='10' fill='rgba(255,255,255,0.16)'/><rect x='1076' y='310' width='48' height='350' rx='10' fill='rgba(255,255,255,0.12)'/><rect x='1148' y='180' width='48' height='480' rx='10' fill='rgba(255,255,255,0.22)'/>";
    } else if (pattern === "grid") {
        deco = "<path d='M760 0v720M860 0v720M960 0v720M1060 0v720M1160 0v720M660 144h620M660 288h620M660 432h620M660 576h620' stroke='rgba(255,255,255,0.09)' stroke-width='2'/><rect x='860' y='220' width='260' height='260' rx='36' fill='rgba(255,255,255,0.1)' transform='rotate(14 990 350)'/>";
    } else {
        deco = "<path d='M0 540 C260 420 460 660 760 480 C980 348 1120 410 1280 320 L1280 720 L0 720 Z' fill='rgba(0,0,0,0.22)'/><path d='M0 600 C300 490 520 680 860 540 C1060 458 1160 480 1280 420 L1280 720 L0 720 Z' fill='rgba(255,255,255,0.09)'/>";
    }
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1280' height='720' viewBox='0 0 1280 720'><defs><linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='${c1}'/><stop offset='100%' stop-color='${c2}'/></linearGradient></defs><rect width='1280' height='720' fill='url(#bg)'/>${deco}<rect x='76' y='88' width='220' height='48' rx='24' fill='rgba(255,255,255,0.18)'/><text x='186' y='121' text-anchor='middle' font-family='Arial, sans-serif' font-size='22' font-weight='700' letter-spacing='1.6' fill='#FFFFFF'>${safeTag}</text><text x='76' y='370' font-family='Arial, sans-serif' font-size='86' font-weight='800' fill='#FFFFFF'>${safeHead}</text><rect x='76' y='412' width='168' height='10' rx='5' fill='rgba(255,255,255,0.65)'/></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const defaultThumbs = [
    makeThumb("YOUR VIDEO", "16:9 SAMPLE", "#1F2937", "#0F172A", "rings"),
    makeThumb("PREVIEW 02", "HD LAYOUT", "#1E3A5F", "#0B192C", "wave"),
    makeThumb("PREVIEW 03", "THUMBNAIL", "#2D3748", "#111827", "grid")
];

function makeLogo(label, bg, fg = "#ffffff") {
    const safe = (label || "CH").slice(0, 3).toUpperCase();
    const svg = `
<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'>
<defs>
<linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
<stop offset='0%' stop-color='${bg}'/>
<stop offset='100%' stop-color='#0A0A0A'/>
</linearGradient>
</defs>
<rect width='96' height='96' rx='48' fill='url(#g)'/>
<text x='48' y='48' dy='0.04em' text-anchor='middle' dominant-baseline='central' font-family='Arial, sans-serif' font-size='34' font-weight='700' fill='${fg}'>${safe}</text>
</svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const defaultPrimaryLogo = makeLogo("DP", "#2A2A2A");

function makeThemedLogo(kind) {
    const inner = {
        mech: `<defs><radialGradient id='g' cx='30%' cy='25%' r='80%'><stop offset='0%' stop-color='#8B5CF6'/><stop offset='100%' stop-color='#1E1B4B'/></radialGradient></defs><circle cx='48' cy='48' r='48' fill='url(#g)'/><path d='M30 34h36l-4 28-14 10-14-10Z' fill='#E11D48' stroke='#FFFFFF' stroke-width='2.5' stroke-linejoin='round'/><rect x='34' y='44' width='11' height='5' rx='2' fill='#67E8F9'/><rect x='51' y='44' width='11' height='5' rx='2' fill='#67E8F9'/><path d='M48 34v-8' stroke='#FFFFFF' stroke-width='3' stroke-linecap='round'/><circle cx='48' cy='24' r='3.5' fill='#FDE047'/>`,
        circuit: `<rect width='96' height='96' rx='48' fill='#0284C7'/><rect x='20' y='20' width='56' height='56' rx='10' fill='#38BDF8' stroke='#E0F2FE' stroke-width='2.5'/><path d='M48 76V46M48 52 32 36M48 46l18-16M34 58h-8M62 56h8' stroke='#0F172A' stroke-width='4.5' stroke-linecap='round'/><circle cx='32' cy='36' r='4' fill='#0F172A'/><circle cx='66' cy='30' r='4' fill='#0F172A'/><circle cx='48' cy='34' r='4' fill='#FFFFFF'/>`,
        pocket: `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#3F3F46'/><stop offset='100%' stop-color='#09090B'/></linearGradient></defs><circle cx='48' cy='48' r='48' fill='url(#g)'/><path d='M62 28c-16-6-28 2-26 14 2 10 26 8 28 20 2 12-14 18-30 10' fill='none' stroke='#F4F4F5' stroke-width='9' stroke-linecap='round'/><circle cx='62' cy='28' r='3' fill='#F59E0B'/><circle cx='34' cy='72' r='3' fill='#F59E0B'/>`,
        apex: `<circle cx='48' cy='48' r='48' fill='#111111'/><circle cx='48' cy='48' r='42' fill='none' stroke='#EF4444' stroke-width='5'/><path d='M24 62a26 26 0 1 1 48 0' fill='none' stroke='#FFFFFF' stroke-width='5' stroke-linecap='round'/><path d='M48 52l16-18' stroke='#EF4444' stroke-width='5' stroke-linecap='round'/><circle cx='48' cy='52' r='6' fill='#FFFFFF'/><path d='M32 70h32' stroke='#EF4444' stroke-width='4' stroke-linecap='round'/>`,
        orbit: `<defs><radialGradient id='g' cx='50%' cy='20%' r='85%'><stop offset='0%' stop-color='#312E81'/><stop offset='100%' stop-color='#09090B'/></radialGradient></defs><circle cx='48' cy='48' r='48' fill='url(#g)'/><ellipse cx='48' cy='52' rx='34' ry='14' fill='none' stroke='#A5B4FC' stroke-width='3' transform='rotate(-24 48 52)'/><path d='M48 18c8 12 10 24 8 36H40c-2-12 0-24 8-36Z' fill='#FFFFFF'/><path d='M42 54l-6 12 12-4 12 4-6-12Z' fill='#EC4899'/><circle cx='69' cy='27' r='3' fill='#FDE047'/>`,
        desert: `<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#27272A'/><stop offset='100%' stop-color='#09090B'/></linearGradient></defs><circle cx='48' cy='48' r='48' fill='url(#g)'/><circle cx='48' cy='42' r='18' fill='#F59E0B'/><circle cx='54' cy='38' r='14' fill='#18181B'/><path d='M10 66 Q32 48 54 62 T86 58 L96 96 H0 Z' fill='#D97706' opacity='0.88'/>`,
        orchestra: `<defs><radialGradient id='g' cx='50%' cy='40%' r='65%'><stop offset='0%' stop-color='#FDBA74'/><stop offset='100%' stop-color='#9A3412'/></radialGradient></defs><circle cx='48' cy='48' r='48' fill='url(#g)'/><ellipse cx='48' cy='68' rx='28' ry='9' fill='#FFFFFF' opacity='0.85'/><circle cx='48' cy='31' r='9' fill='#18181B'/><path d='M41 42h14l6 24H35Z' fill='#18181B'/>`,
        skyline: `<circle cx='48' cy='48' r='48' fill='#09090B'/><path d='M48 16l26 52-26-10-26 10Z' fill='#FFFFFF'/><path d='M48 16v42' stroke='#09090B' stroke-width='2.5'/><path d='M26 74h44' stroke='#F59E0B' stroke-width='4' stroke-linecap='round'/>`,
        harbor: `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#C084FC'/><stop offset='100%' stop-color='#581C87'/></linearGradient></defs><circle cx='48' cy='48' r='48' fill='url(#g)'/><path d='M14 40h68M14 50h68M14 60h68' stroke='#F3E8FF' stroke-width='2.2' opacity='0.55'/><path d='M52 24v34a9 9 0 1 1-5-8V31l18-5v10Z' fill='#FFFFFF'/>`,
        metro: `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#2563EB'/><stop offset='100%' stop-color='#0F172A'/></linearGradient></defs><circle cx='48' cy='48' r='48' fill='url(#g)'/><rect x='20' y='28' width='56' height='40' rx='6' fill='none' stroke='#FFFFFF' stroke-width='3'/><text x='48' y='47' text-anchor='middle' font-family='Arial, sans-serif' font-size='15' font-weight='800' fill='#FFFFFF'>METRO</text><text x='48' y='62' text-anchor='middle' font-family='Arial, sans-serif' font-size='12' font-weight='700' fill='#FDE047'>24 NEWS</text>`,
        framelore: `<defs><radialGradient id='g' cx='50%' cy='40%' r='70%'><stop offset='0%' stop-color='#991B1B'/><stop offset='100%' stop-color='#1F1215'/></radialGradient></defs><circle cx='48' cy='48' r='48' fill='url(#g)'/><path d='M26 78c4-18 12-26 22-26s18 8 22 26Z' fill='#18181B'/><circle cx='48' cy='38' r='16' fill='#F1F5F9'/><path d='M30 36c4-16 32-16 36 0l-6-4-12 6-12-6Z' fill='#0F172A'/><circle cx='42' cy='41' r='2.3' fill='#38BDF8'/><circle cx='54' cy='41' r='2.3' fill='#38BDF8'/>`,
        fireworks: `<defs><radialGradient id='g' cx='50%' cy='50%' r='70%'><stop offset='0%' stop-color='#312E81'/><stop offset='100%' stop-color='#09090B'/></radialGradient></defs><circle cx='48' cy='48' r='48' fill='url(#g)'/><g stroke-width='3.5' stroke-linecap='round'><path d='M48 20v14M48 62v14M20 48h14M62 48h14' stroke='#FDE047'/><path d='M28 28l10 10M58 58l10 10M68 28l-10 10M38 58l-10 10' stroke='#F472B6'/></g><circle cx='48' cy='48' r='6' fill='#38BDF8'/>`,
        worlddesk: `<circle cx='48' cy='48' r='48' fill='#FFFFFF'/><circle cx='48' cy='48' r='40' fill='#09090B'/><text x='48' y='45' text-anchor='middle' font-family='Arial, sans-serif' font-size='16' font-weight='900' letter-spacing='-0.5' fill='#FFFFFF'>WD</text><text x='48' y='61' text-anchor='middle' font-family='Arial, sans-serif' font-size='11' font-weight='700' letter-spacing='0.8' fill='#E5E7EB'>NEWS</text>`,
        dailydispatch: `<circle cx='48' cy='48' r='48' fill='#DC2626'/><circle cx='48' cy='48' r='39' fill='none' stroke='#FFFFFF' stroke-width='2' opacity='0.28'/><text x='48' y='57' text-anchor='middle' font-family='Georgia, serif' font-size='29' font-weight='700' letter-spacing='-1' fill='#FFFFFF'>DD</text>`,
        ch5metro: `<circle cx='48' cy='48' r='48' fill='#0F2557'/><text x='48' y='37' text-anchor='middle' font-family='Arial, sans-serif' font-size='13' font-weight='900' letter-spacing='1.5' fill='#93C5FD'>CH</text><text x='48' y='71' text-anchor='middle' font-family='Arial, sans-serif' font-size='38' font-weight='900' fill='#FFFFFF'>5</text>`
    };
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'>${inner[kind] || inner.worlddesk}</svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeNewsThumb(variant) {
    if (variant === "worlddesk") {
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'>
<defs><radialGradient id='gb' cx='46%' cy='42%' r='62%'><stop offset='0%' stop-color='#2563EB'/><stop offset='42%' stop-color='#1E3A8A'/><stop offset='100%' stop-color='#030712'/></radialGradient>
<linearGradient id='suit' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#1F2937'/><stop offset='100%' stop-color='#09090B'/></linearGradient></defs>
<rect width='640' height='360' fill='url(#gb)'/>
<circle cx='300' cy='175' r='165' fill='none' stroke='#60A5FA' stroke-width='1.5' opacity='0.28'/>
<ellipse cx='300' cy='175' rx='165' ry='64' fill='none' stroke='#60A5FA' stroke-width='1.5' opacity='0.24'/>
<ellipse cx='300' cy='175' rx='72' ry='165' fill='none' stroke='#60A5FA' stroke-width='1.5' opacity='0.22'/>
<rect x='22' y='20' width='140' height='28' rx='4' fill='rgba(9,9,11,0.82)'/>
<text x='92' y='39' text-anchor='middle' font-family='Arial, sans-serif' font-size='14' font-weight='900' letter-spacing='0.8' fill='#FFFFFF'>FULL EDITION</text>
<ellipse cx='164' cy='128' rx='36' ry='43' fill='#CBD5E1' opacity='0.22'/>
<path d='M52 346c12-88 46-132 112-132s100 44 112 132Z' fill='url(#suit)' stroke='#3B82F6' stroke-width='1.5' opacity='0.9'/>
<polygon points='154,218 174,218 168,312 160,312' fill='#FFFFFF' opacity='0.82'/>
<polygon points='158,218 170,218 166,296 162,296' fill='#1E293B'/>
<rect x='0' y='312' width='640' height='48' fill='rgba(2,6,23,0.78)'/>
<circle cx='366' cy='168' r='26' fill='#FFFFFF'/>
<text x='366' y='173' text-anchor='middle' font-family='Arial, sans-serif' font-size='14' font-weight='900' fill='#09090B'>WD</text>
<text x='404' y='158' font-family='Arial, sans-serif' font-size='34' font-weight='900' letter-spacing='-0.5' fill='#FFFFFF'>WORLD</text>
<text x='404' y='193' font-family='Arial, sans-serif' font-size='34' font-weight='900' letter-spacing='-0.5' fill='#FFFFFF'>DESK</text>
<rect x='404' y='204' width='202' height='2.5' fill='#FFFFFF' opacity='0.9'/>
<text x='404' y='228' font-family='Arial, sans-serif' font-size='19' font-weight='700' letter-spacing='0.8' fill='#E2E8F0'>EVENING REPORT</text>
<rect x='5' y='5' width='630' height='350' rx='10' fill='none' stroke='#1D4ED8' stroke-width='10' opacity='0.55'/>
</svg>`;
        return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    }
    if (variant === "dailydispatch") {
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'>
<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#2563EB'/><stop offset='100%' stop-color='#93C5FD'/></linearGradient>
<linearGradient id='leftS' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='#334155'/><stop offset='100%' stop-color='#0F172A'/></linearGradient></defs>
<rect width='640' height='360' fill='#09090B'/>
<rect x='0' y='108' width='296' height='252' fill='url(#leftS)'/>
<path d='M0 296 L64 210 L176 210 L216 258 L254 258 L254 326 H0 Z' fill='#1E293B' stroke='#94A3B8' stroke-width='2'/>
<circle cx='56' cy='324' r='24' fill='#09090B' stroke='#64748B' stroke-width='5'/>
<circle cx='206' cy='324' r='24' fill='#09090B' stroke='#64748B' stroke-width='5'/>
<rect x='304' y='108' width='336' height='252' fill='url(#sky)'/>
<ellipse cx='480' cy='210' rx='110' ry='22' fill='#FFFFFF' opacity='0.28'/>
<path d='M356 232 L462 198 L544 148 L560 156 L516 206 L584 218 L576 230 L494 226 L440 248 L368 244 Z' fill='#1E293B'/>
<polygon points='288,108 312,108 294,360 270,360' fill='#FFFFFF'/>
<rect x='0' y='0' width='640' height='58' fill='#DC2626'/>
<text x='320' y='40' text-anchor='middle' font-family='Arial, sans-serif' font-size='28' font-weight='900' letter-spacing='0.5' fill='#FFFFFF'>COASTAL PATROLS ON ALERT</text>
<rect x='0' y='58' width='640' height='50' fill='#09090B'/>
<text x='320' y='92' text-anchor='middle' font-family='Arial, sans-serif' font-size='24' font-weight='900' letter-spacing='0.6' fill='#FFFFFF'>AVIATION TRACKING REPORT</text>
<rect x='14' y='302' width='52' height='42' rx='4' fill='#DC2626'/>
<text x='40' y='331' text-anchor='middle' font-family='Georgia, serif' font-size='22' font-weight='700' fill='#FFFFFF'>DD</text>
</svg>`;
        return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    }
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'>
<defs><linearGradient id='ground' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#475569'/><stop offset='50%' stop-color='#334155'/><stop offset='100%' stop-color='#1E293B'/></linearGradient>
<linearGradient id='insetSky' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='#14532D'/><stop offset='100%' stop-color='#052E16'/></linearGradient></defs>
<rect width='640' height='360' fill='url(#ground)'/>
<path d='M0 240 L120 190 L260 220 L380 176 L520 205 L640 168 V360 H0 Z' fill='#0F172A' opacity='0.55'/>
<path d='M0 290 C80 250 180 270 280 230 C390 190 500 220 640 180 V360 H0 Z' fill='#14532D' opacity='0.65'/>
<rect x='0' y='0' width='640' height='74' fill='#B91C1C'/>
<rect x='0' y='0' width='134' height='74' fill='#0F2557'/>
<text x='67' y='34' text-anchor='middle' font-family='Arial, sans-serif' font-size='22' font-weight='900' letter-spacing='1' fill='#FFFFFF'>CH 5</text>
<text x='67' y='58' text-anchor='middle' font-family='Arial, sans-serif' font-size='13' font-weight='800' letter-spacing='2' fill='#93C5FD'>METRO</text>
<polygon points='134,0 156,0 134,74' fill='#0F2557'/>
<text x='392' y='48' text-anchor='middle' font-family='Arial, sans-serif' font-size='30' font-weight='900' letter-spacing='0.4' fill='#FFFFFF'>WHAT&apos;S NEXT?</text>
<rect x='394' y='198' width='226' height='142' rx='4' fill='url(#insetSky)' stroke='#DC2626' stroke-width='4'/>
<path d='M446 270 L507 242 L568 270 L526 276 L507 308 L488 276 Z' fill='#E2E8F0'/>
<rect x='498' y='254' width='18' height='36' rx='4' fill='#94A3B8'/>
</svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const creatorSeed = [
    {
        title: "New Mech Suit Roster Revealed! Full Breakdown",
        channel: "MechByte",
        stats: "59K views - 1 day ago",
        avatar: makeThemedLogo("mech"),
        thumb: "/assets/thumbs/01-mech-suit.webp",
        duration: "28:04",
        verified: true,
        categories: ["gaming"]
    },
    {
        title: "How Retro Game Consoles Actually Work Inside",
        channel: "Circuit Logic",
        stats: "526K views - 7 days ago",
        avatar: makeThemedLogo("circuit"),
        thumb: "/assets/thumbs/02-console-cutaway.webp",
        duration: "25:00",
        verified: true,
        autoDubbed: true,
        categories: ["tech", "gaming"]
    },
    {
        title: "I Tested Factory Sim Games on My Phone",
        channel: "PocketBuild",
        stats: "86K views - 2 days ago",
        avatar: makeThemedLogo("pocket"),
        thumb: "/assets/thumbs/03-mobile-factory.webp",
        duration: "13:42",
        categories: ["gaming", "tech"]
    },
    {
        title: "Realistic Car Crash Physics Test #8",
        channel: "ApexSim Lab",
        stats: "1.6M views - 2 years ago",
        avatar: makeThemedLogo("apex"),
        thumb: "/assets/thumbs/04-crash-physics.webp",
        duration: "10:04",
        categories: ["gaming"]
    },
    {
        title: "Flying an Open-World Mod Straight Into Orbit",
        channel: "StarDrift",
        stats: "2.5M views - 4 days ago",
        avatar: makeThemedLogo("orbit"),
        thumb: "/assets/thumbs/05-space-shuttle.webp",
        duration: "9:19",
        categories: ["gaming"]
    },
    {
        title: "15 Hidden Clues You Missed in This Anime",
        channel: "FrameLore",
        stats: "11K views - 1 day ago",
        avatar: makeThemedLogo("framelore"),
        thumb: "/assets/thumbs/14-anime-lore.webp",
        duration: "34:29",
        categories: []
    },
    {
        title: "Sands of Dawn — Epic Desert Choir Suite",
        channel: "Kaelen Score",
        stats: "1.4M views - 9 months ago",
        avatar: makeThemedLogo("desert"),
        thumb: "/assets/thumbs/06-desert-choir.webp",
        duration: "12:30",
        durationIcon: "music",
        verified: true,
        categories: ["music"]
    },
    {
        title: "Before the Curtain Falls (Live Orchestra)",
        channel: "Nora Vance",
        stats: "34M views - 4 weeks ago",
        avatar: makeThemedLogo("orchestra"),
        thumb: "/assets/thumbs/07-orchestra-stage.webp",
        duration: "2:51",
        durationIcon: "music",
        categories: ["music", "live"]
    },
    {
        title: "Above the Clouds — Original Flight Score",
        channel: "Skyline Sound",
        stats: "6.3M views - 4 years ago",
        avatar: makeThemedLogo("skyline"),
        thumb: "/assets/thumbs/08-fighter-jet.webp",
        duration: "2:29",
        durationIcon: "music",
        categories: ["music"]
    },
    {
        title: "Gale of the Seven Seas — Epic Sea Theme",
        channel: "Harbor Themes",
        stats: "35M views - 7 years ago",
        avatar: makeThemedLogo("harbor"),
        thumb: "/assets/thumbs/09-sea-adventure.webp",
        duration: "7:02",
        durationIcon: "music",
        autoDubbed: true,
        categories: ["music"]
    },
    {
        title: "Live: New Year 2027 Countdown & Fireworks",
        channel: "Metro News 24",
        stats: "4.2M views - 4 hours ago",
        avatar: makeThemedLogo("metro"),
        thumb: "/assets/thumbs/10-nye-2027.webp",
        duration: "5:15:30",
        categories: ["live", "news"]
    },
    {
        title: "Midnight Fireworks Over the Neon Strip",
        channel: "Maya & Leo",
        stats: "1.3K views - 3 hours ago",
        avatar: makeThemedLogo("fireworks"),
        thumb: "/assets/thumbs/13-city-fireworks.webp",
        duration: "1:42:10",
        categories: ["live"]
    },
    {
        title: "Evening World Desk Full Broadcast - Dec. 28, 2026",
        channel: "World Desk",
        stats: "1.9M views - 3 days ago",
        avatar: makeThemedLogo("worlddesk"),
        thumb: "/assets/thumbs/16-world-desk.webp",
        duration: "21:23",
        verified: true,
        categories: ["news"]
    },
    {
        title: "Regional Coastal Patrols & Aviation Update | Full Report",
        channel: "Daily Dispatch",
        stats: "63K views - 1 day ago",
        avatar: makeThemedLogo("dailydispatch"),
        thumb: "/assets/thumbs/17-daily-dispatch.webp",
        duration: "15:02",
        categories: ["news"]
    },
    {
        title: "What's Next for Regional Aviation? Expert Analysis",
        channel: "Channel 5 Metro",
        stats: "47K views - 3 days ago",
        avatar: makeThemedLogo("ch5metro"),
        thumb: "/assets/thumbs/18-ch5-metro.webp",
        duration: "7:31",
        categories: ["news"]
    }
];

const sizeTemplates = [
    { label: "Homepage Large", size: "360x205", kind: "stack" },
    { label: "Homepage Small", size: "240x135", kind: "stack" },
    { label: "Sidebar Suggested Video", size: "168x94", kind: "inline" },
    { label: "Search Result Large", size: "360x202", kind: "inline" },
    { label: "Search Result Small", size: "240x135", kind: "inline" },
    { label: "Channel Page", size: "270x150", kind: "stack" },
    { label: "Channel Page Small", size: "198x112", kind: "stack" },
    { label: "Watch Later", size: "540x106", kind: "banner" },
    { label: "Mobile Homepage", size: "320x180", kind: "stack" },
    { label: "Mobile Suggested", size: "168x94", kind: "inline" },
    { label: "Mobile Search", size: "320x180", kind: "stack" },
    { label: "Apple TV Recommended", size: "512x288", kind: "stack" }
];

const state = {
    view: "youtube",
    layout: "desktop",
    dark: true,
    feedFilter: "all",
    mobileTab: "all",
    customOrderKeys: [],
    feedShuffleKeys: [],
    title: DEFAULT_TITLE,
    channel: DEFAULT_CHANNEL,
    profileLogo: defaultPrimaryLogo,
    thumbs: [],
    activeThumbId: "",
    creatorItems: [],
    objectUrls: new Set()
};

const UI_STATE_STORAGE_KEY = "tvp_ui_state_v1";
const likedMobileKeys = new Set();
let uiStateReady = false;
let draggingCardKey = "";
const CARD_DRAG_MIME = "application/x-tvp-card-key";

function isCardDragEvent(event) {
    if (draggingCardKey) return true;
    const dt = event && event.dataTransfer;
    if (!dt || !dt.types) return false;
    return Array.from(dt.types).includes(CARD_DRAG_MIME);
}

function applyCustomOrder(itemsList) {
    const list = Array.isArray(itemsList) ? itemsList : [];
    if (!state.customOrderKeys.length) return list.slice();
    const byKey = new Map(list.map((item) => [getCardPersistKey(item), item]));
    const ordered = [];
    const seen = new Set();
    state.customOrderKeys.forEach((k) => {
        const match = byKey.get(k);
        if (match && !seen.has(k)) {
            ordered.push(match);
            seen.add(k);
        }
    });
    list.forEach((item) => {
        const k = getCardPersistKey(item);
        if (!seen.has(k)) ordered.push(item);
    });
    return ordered;
}

function moveCardInCustomOrder(dragKey, targetKey) {
    if (!dragKey || !targetKey || dragKey === targetKey) return false;
    const ordered = applyCustomOrder(state.creatorItems);
    const keys = ordered.map((item) => getCardPersistKey(item)).filter(Boolean);
    const fromIdx = keys.indexOf(dragKey);
    const toIdx = keys.indexOf(targetKey);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return false;
    const [moved] = keys.splice(fromIdx, 1);
    keys.splice(toIdx, 0, moved);
    state.customOrderKeys = keys;
    saveUiState();
    return true;
}

function saveUiState() {
    try {
        const payload = {
            feedFilter: state.feedFilter,
            mobileTab: state.mobileTab,
            customOrderKeys: Array.isArray(state.customOrderKeys) ? state.customOrderKeys : [],
            likedMobileKeys: Array.from(likedMobileKeys),
            view: state.view,
            layout: state.layout,
            desktopPanelOpen: desktopPanel ? Boolean(desktopPanel.open) : true,
            mobilePanelOpen: mobilePanel ? Boolean(mobilePanel.open) : false
        };
        window.localStorage.setItem(UI_STATE_STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
}

function loadUiState() {
    try {
        const raw = window.localStorage.getItem(UI_STATE_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return null;
        const allowedFilters = new Set(["all", "shuffle", "gaming", "music", "news", "tech", "live", "watched"]);
        if (typeof parsed.feedFilter === "string" && allowedFilters.has(parsed.feedFilter)) {
            state.feedFilter = parsed.feedFilter;
        }
        const allowedTabs = new Set(["all", "subs", "music", "live", "podcasts", "more"]);
        if (typeof parsed.mobileTab === "string" && allowedTabs.has(parsed.mobileTab)) {
            state.mobileTab = parsed.mobileTab;
        }
        if (Array.isArray(parsed.customOrderKeys)) {
            state.customOrderKeys = parsed.customOrderKeys.filter((k) => typeof k === "string" && k);
        }
        // Always start fresh on Shuffle tab so refreshing randomizes positions
        state.feedShuffleKeys = [];
        likedMobileKeys.clear();
        if (Array.isArray(parsed.likedMobileKeys)) {
            parsed.likedMobileKeys.forEach((k) => {
                if (typeof k === "string" && k) likedMobileKeys.add(k);
            });
        }
        if (parsed.view === "youtube" || parsed.view === "size") {
            state.view = parsed.view;
        }
        if (parsed.layout === "desktop" || parsed.layout === "mobile" || parsed.layout === "tablet") {
            state.layout = parsed.layout;
        }
        return parsed;
    } catch (_) {
        return null;
    }
}

function clearUiState() {
    likedMobileKeys.clear();
    state.mobileTab = "all";
    state.customOrderKeys = [];
    state.feedShuffleKeys = [];
    try {
        window.localStorage.removeItem(UI_STATE_STORAGE_KEY);
    } catch (_) {}
}

function id(prefix = "t") {
    return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function setStatus(message, isError = false) {
    if (!statusLabel) return;
    statusLabel.textContent = message;
    statusLabel.style.color = isError ? "#E05B5B" : "#fbfbfb";
}

function isEditingTarget(target) {
    if (!(target instanceof Element)) return false;
    const tag = target.tagName;
    return target.isContentEditable || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

async function requestFullscreenSafe(element) {
    if (!element) return false;
    const candidate = element;
    if (candidate.requestFullscreen) {
        await candidate.requestFullscreen();
        return true;
    }
    if (candidate.webkitRequestFullscreen) {
        candidate.webkitRequestFullscreen();
        return true;
    }
    return false;
}

async function exitFullscreenSafe() {
    if (document.exitFullscreen) {
        await document.exitFullscreen();
        return true;
    }
    if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
        return true;
    }
    return false;
}

async function togglePreviewFullscreen() {
    const isFull = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    if (isFull) {
        const exited = await exitFullscreenSafe();
        if (exited) setStatus("Fullscreen closed.");
        return;
    }

    if (desktopPanel && !desktopPanel.open) desktopPanel.open = true;
    const target = desktopCanvas || desktopPanel || canvasWrap || canvas;
    const entered = await requestFullscreenSafe(target);
    if (entered) setStatus("Fullscreen opened. Press Ctrl+Shift+F to close.");
}

function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function buildCreatorItems() {
    // Keep a fixed deterministic order on load; randomization happens only on Shuffle tab
    return creatorSeed.map(toRuntimeItem);
}

function getActiveThumb() {
    return state.thumbs.find((thumb) => thumb.id === state.activeThumbId) || state.thumbs[0] || null;
}

function getGoogleUser() {
    try {
        if (window.pwtAuth && typeof window.pwtAuth.getUser === "function") {
            const live = window.pwtAuth.getUser();
            if (live) return live;
        }
    } catch (_) {}
    try {
        const raw = window.localStorage.getItem("pwt_auth_hint_v1");
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.name || parsed.photoURL)) return parsed;
    } catch (_) {}
    return null;
}

function getGooglePhotoUrl() {
    const u = getGoogleUser();
    const url = u && typeof u.photoURL === "string" ? u.photoURL.trim() : "";
    return /^https:\/\//i.test(url) ? url : "";
}

function getGoogleDisplayName() {
    const u = getGoogleUser();
    return u ? String(u.displayName || u.name || "").trim() : "";
}

function hasCustomLogo() {
    return Boolean(state.profileLogo && state.profileLogo !== defaultPrimaryLogo);
}

function getPrimaryLogo() {
    if (hasCustomLogo()) return state.profileLogo;
    const gPhoto = getGooglePhotoUrl();
    if (gPhoto) return gPhoto;
    return defaultPrimaryLogo;
}

function getEffectiveChannelName() {
    if (state.channel && state.channel !== DEFAULT_CHANNEL) return state.channel;
    const gName = getGoogleDisplayName();
    if (gName) return gName;
    return DEFAULT_CHANNEL;
}

async function triggerGoogleSignIn() {
    if (window.pwtAuth && typeof window.pwtAuth.signIn === "function") {
        await window.pwtAuth.signIn();
        return;
    }
    const start = Date.now();
    const waitAndRun = () => {
        if (window.pwtAuth && typeof window.pwtAuth.signIn === "function") {
            window.pwtAuth.signIn();
            return;
        }
        if (Date.now() - start < 4000) {
            setTimeout(waitAndRun, 150);
        } else {
            document.getElementById("pwtCommentsSection")?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    };
    waitAndRun();
}

function syncProfileClearButtons() {
    if (clearNameBtn) {
        const hasName = Boolean(channelNameInput && channelNameInput.value.trim());
        clearNameBtn.hidden = !hasName;
    }
    if (clearLogoBtn) {
        clearLogoBtn.hidden = !hasCustomLogo();
    }
}

function loadStoredProfile() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (typeof parsed?.channel === "string" && parsed.channel.trim()) {
            state.channel = normalizeChannelName(parsed.channel);
        }
        if (typeof parsed?.profileLogo === "string" && parsed.profileLogo.trim()) {
            state.profileLogo = parsed.profileLogo;
        }
    } catch (error) {
        setStatus("Saved profile could not be loaded.", true);
    }
}

function persistProfile() {
    try {
        const customChannel = state.channel && state.channel !== DEFAULT_CHANNEL ? state.channel : "";
        const customLogo = hasCustomLogo() ? state.profileLogo : "";
        if (!customChannel && !customLogo) {
            window.localStorage.removeItem(STORAGE_KEY);
            return;
        }
        window.localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                channel: customChannel,
                profileLogo: customLogo
            })
        );
    } catch (error) {
        setStatus("Profile was applied but could not be saved locally.", true);
    }
}

function clearStoredProfile() {
    try {
        window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        setStatus("Could not clear saved profile.", true);
    }
}

function createObjectUrl(file) {
    const objectUrl = URL.createObjectURL(file);
    state.objectUrls.add(objectUrl);
    return objectUrl;
}

function revokeObjectUrl(url) {
    if (!url || !state.objectUrls.has(url)) return;
    URL.revokeObjectURL(url);
    state.objectUrls.delete(url);
}

function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Could not read file."));
        reader.readAsDataURL(file);
    });
}

function pickImageFile() {
    return new Promise((resolve) => {
        const picker = document.createElement("input");
        picker.type = "file";
        picker.accept = "image/*";
        picker.className = "sr-only-input";
        picker.addEventListener(
            "change",
            () => {
                const file = (picker.files || [])[0] || null;
                resolve(file);
            },
            { once: true }
        );
        picker.click();
    });
}

function toRuntimeItem(seed) {
    return {
        id: id("v"),
        defaultTitle: seed.title,
        defaultChannel: seed.channel,
        defaultStats: seed.stats,
        defaultAvatar: seed.avatar,
        defaultThumb: seed.thumb,
        duration: seed.duration || "14:57",
        durationIcon: seed.durationIcon || "",
        verified: Boolean(seed.verified),
        autoDubbed: Boolean(seed.autoDubbed),
        categories: Array.isArray(seed.categories) ? seed.categories.slice() : [],
        customTitle: "",
        customThumb: "",
        customThumbObjectUrl: "",
        forceProfileChannel: false
    };
}

function createPrimaryItem() {
    const active = getActiveThumb();
    return {
        id: "primary",
        isPrimary: true,
        title: state.title || DEFAULT_TITLE,
        channel: getEffectiveChannelName(),
        stats: "Recommended for you",
        avatar: getPrimaryLogo(),
        thumb: active ? active.url : defaultThumbs[0],
        duration: "14:57"
    };
}

function shouldUseProfileBrand(item) {
    if (!item || item.isPrimary) return true;
    return Boolean(item.forceProfileChannel || item.customTitle || item.customThumb);
}

function getItemTitle(item) {
    if (!item) return DEFAULT_TITLE;
    if (item.isPrimary) return item.title;
    return item.customTitle || item.defaultTitle;
}

function getItemThumb(item) {
    if (!item) return defaultThumbs[0];
    if (item.isPrimary) return item.thumb;
    return item.customThumb || item.defaultThumb;
}

function getItemChannel(item) {
    if (!item) return getEffectiveChannelName();
    if (item.isPrimary) return item.channel;
    return shouldUseProfileBrand(item) ? getEffectiveChannelName() : item.defaultChannel;
}

function getItemAvatar(item) {
    if (!item) return defaultPrimaryLogo;
    if (item.isPrimary || shouldUseProfileBrand(item)) return getPrimaryLogo();
    return item.defaultAvatar || makeLogo("CH", "#2A2A2A");
}

function getItemStats(item) {
    if (!item) return "";
    if (item.isPrimary) return item.stats || "Recommended for you";
    return item.defaultStats || "";
}

function normalizeItems() {
    if (!state.creatorItems.length) {
        state.creatorItems = buildCreatorItems();
    }
    return [createPrimaryItem(), ...state.creatorItems];
}

async function updateProfileLogoFromFile(file) {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    if (!dataUrl) return;
    state.profileLogo = dataUrl;
    persistProfile();
    syncProfileClearButtons();
    renderCanvas();
}

function isImageFile(file) {
    if (!file) return false;
    if (file.type && file.type.startsWith("image/")) return true;
    return /\.(png|jpe?g|webp|gif|avif|bmp|svg)$/i.test(file.name || "");
}

function hasDraggedFiles(event) {
    const dt = event && event.dataTransfer;
    if (!dt) return false;
    const types = Array.from(dt.types || []);
    return types.includes("Files");
}

const CUSTOM_TITLES_STORAGE_KEY = "tvp_custom_titles_v1";
const THUMB_DB_NAME = "tvp_media_db_v1";
const THUMB_STORE_NAME = "thumbs";

function getCardPersistKey(item) {
    if (!item) return "";
    return item.isPrimary ? "__primary__" : String(item.defaultTitle || "");
}

function loadCustomTitlesMap() {
    try {
        const raw = window.localStorage.getItem(CUSTOM_TITLES_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
        return {};
    }
}

function saveCustomTitle(item, title) {
    const key = getCardPersistKey(item);
    if (!key) return;
    try {
        const map = loadCustomTitlesMap();
        const cleaned = String(title || "").trim();
        if (cleaned) {
            map[key] = cleaned;
        } else {
            delete map[key];
        }
        if (Object.keys(map).length) {
            window.localStorage.setItem(CUSTOM_TITLES_STORAGE_KEY, JSON.stringify(map));
        } else {
            window.localStorage.removeItem(CUSTOM_TITLES_STORAGE_KEY);
        }
    } catch (_) {}
}

function clearAllCustomTitles() {
    try {
        window.localStorage.removeItem(CUSTOM_TITLES_STORAGE_KEY);
    } catch (_) {}
}

let thumbDbPromise = null;
function openThumbDb() {
    if (thumbDbPromise) return thumbDbPromise;
    if (!("indexedDB" in window)) return Promise.resolve(null);
    thumbDbPromise = new Promise((resolve) => {
        try {
            const req = window.indexedDB.open(THUMB_DB_NAME, 1);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains(THUMB_STORE_NAME)) {
                    db.createObjectStore(THUMB_STORE_NAME);
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(null);
        } catch (_) {
            resolve(null);
        }
    });
    return thumbDbPromise;
}

async function saveStoredThumb(key, dataUrl) {
    if (!key || !dataUrl) return;
    const db = await openThumbDb();
    if (!db) return;
    await new Promise((resolve) => {
        try {
            const tx = db.transaction(THUMB_STORE_NAME, "readwrite");
            tx.objectStore(THUMB_STORE_NAME).put(dataUrl, key);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        } catch (_) {
            resolve();
        }
    });
}

async function deleteStoredThumb(key) {
    if (!key) return;
    const db = await openThumbDb();
    if (!db) return;
    await new Promise((resolve) => {
        try {
            const tx = db.transaction(THUMB_STORE_NAME, "readwrite");
            tx.objectStore(THUMB_STORE_NAME).delete(key);
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        } catch (_) {
            resolve();
        }
    });
}

async function clearAllStoredThumbs() {
    const db = await openThumbDb();
    if (!db) return;
    await new Promise((resolve) => {
        try {
            const tx = db.transaction(THUMB_STORE_NAME, "readwrite");
            tx.objectStore(THUMB_STORE_NAME).clear();
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        } catch (_) {
            resolve();
        }
    });
}

const THUMB_HINT_DONE_KEY = "tvp_thumb_hint_dismissed_v1";

function isThumbHintDismissed() {
    try {
        return window.localStorage.getItem(THUMB_HINT_DONE_KEY) === "1";
    } catch (_) {
        return false;
    }
}

function dismissThumbHintPermanently() {
    document.body?.classList.add("tvp-thumb-hint-done");
    try {
        window.localStorage.setItem(THUMB_HINT_DONE_KEY, "1");
    } catch (_) {}
}

function syncThumbHintBodyClass() {
    document.body?.classList.toggle("tvp-thumb-hint-done", isThumbHintDismissed());
}

async function restoreStoredThumbs() {
    const db = await openThumbDb();
    if (!db) return;
    const entries = await new Promise((resolve) => {
        try {
            const tx = db.transaction(THUMB_STORE_NAME, "readonly");
            const store = tx.objectStore(THUMB_STORE_NAME);
            const result = [];
            const cursorReq = store.openCursor();
            cursorReq.onsuccess = () => {
                const cursor = cursorReq.result;
                if (cursor) {
                    result.push([String(cursor.key), String(cursor.value || "")]);
                    cursor.continue();
                } else {
                    resolve(result);
                }
            };
            cursorReq.onerror = () => resolve([]);
        } catch (_) {
            resolve([]);
        }
    });
    if (!entries.length) return;
    let changed = false;
    const byKey = new Map(entries);
    state.creatorItems.forEach((item) => {
        const saved = byKey.get(String(item.defaultTitle || ""));
        if (saved && /^data:image\//i.test(saved)) {
            item.customThumb = saved;
            changed = true;
        }
    });
    if (changed) {
        dismissThumbHintPermanently();
        renderCanvas();
    }
}

function applyThumbFile(item, file) {
    if (!item || !file) return;
    if (!isImageFile(file)) {
        setStatus("Please drop an image file (PNG, JPG, WebP, GIF, etc.).", true);
        return;
    }
    dismissThumbHintPermanently();

    if (item.isPrimary) {
        const objectUrl = createObjectUrl(file);
        const created = addThumb(objectUrl, objectUrl);
        state.activeThumbId = created.id;
        syncCounts();
        renderThumbList();
        renderCanvas();
        setStatus("Primary thumbnail changed.");
        return;
    }

    revokeObjectUrl(item.customThumbObjectUrl);
    item.customThumbObjectUrl = "";
    item.customThumb = createObjectUrl(file);
    item.customThumbObjectUrl = item.customThumb;
    renderCanvas();
    setStatus("Video thumbnail changed and saved. Channel name/logo follows your profile.");

    fileToDataUrl(file).then((dataUrl) => {
        if (dataUrl && /^data:image\//i.test(dataUrl)) {
            saveStoredThumb(getCardPersistKey(item), dataUrl);
        }
    }).catch(() => {});
}

async function handleThumbUpload(item) {
    const file = await pickImageFile();
    if (!file) return;
    applyThumbFile(item, file);
}

function resetCardItem(item) {
    if (!item || item.isPrimary) return;
    if (item.customThumbObjectUrl) {
        revokeObjectUrl(item.customThumbObjectUrl);
        item.customThumbObjectUrl = "";
    }
    item.customThumb = "";
    item.customTitle = "";
    item.forceProfileChannel = false;
    const key = getCardPersistKey(item);
    if (key) {
        deleteStoredThumb(key);
        saveCustomTitle(item, "");
        if (likedMobileKeys.delete(key)) saveUiState();
    }
    renderCanvas();
    setStatus("Video reset to default thumbnail, title, and channel.");
}

function clearCustomThumb(item) {
    if (!item || item.isPrimary || !item.customThumb) return;
    revokeObjectUrl(item.customThumbObjectUrl);
    item.customThumb = "";
    item.customThumbObjectUrl = "";
    deleteStoredThumb(getCardPersistKey(item));
    renderCanvas();
    setStatus("Custom thumbnail removed from this video.");
}

function clearCustomTitle(item) {
    if (!item || item.isPrimary || !item.customTitle) return;
    item.customTitle = "";
    saveCustomTitle(item, "");
    renderCanvas();
    setStatus("Custom title removed from this video.");
}

function toggleChannelProfile(item) {
    if (!item || item.isPrimary) return;
    const before = shouldUseProfileBrand(item);
    if (before) {
        item.forceProfileChannel = false;
        renderCanvas();
        if (item.customTitle || item.customThumb) {
            setStatus("Profile channel/logo stays because this video still has custom title or thumbnail.");
        } else {
            setStatus("Video reverted to its default channel logo and name.");
        }
        return;
    }

    item.forceProfileChannel = true;
    renderCanvas();
    setStatus("Profile channel/logo applied to this video.");
}

function startInlineTitleEdit(titleEl, item) {
    if (!titleEl || titleEl.dataset.editing === "1") return;
    titleEl.dataset.editing = "1";
    titleEl.classList.add("is-editing");

    const original = getItemTitle(item);
    const editor = document.createElement("textarea");
    editor.rows = 3;
    editor.className = "tvp-inline-title-input";
    editor.setAttribute("data-no-resize-handle", "1");
    editor.maxLength = 120;
    editor.value = original;

    titleEl.style.display = "none";
    titleEl.insertAdjacentElement("afterend", editor);
    editor.focus();
    editor.select();

    const finish = (save = true) => {
        if (titleEl.dataset.editing !== "1") return;
        titleEl.dataset.editing = "0";
        titleEl.classList.remove("is-editing");
        titleEl.style.display = "";

        const next = String(editor.value || "").replace(/\s+/g, " ").trim();
        editor.remove();

        if (save) {
            let changed = false;
            if (item.isPrimary) {
                const prev = state.title || DEFAULT_TITLE;
                state.title = next || DEFAULT_TITLE;
                if (videoTitleInput) videoTitleInput.value = state.title;
                changed = state.title !== prev;
            } else {
                const prev = item.customTitle || "";
                const defaultTitle = String(item.defaultTitle || "").trim();
                item.customTitle = next && next !== defaultTitle ? next : "";
                saveCustomTitle(item, item.customTitle);
                changed = item.customTitle !== prev;
            }
            setStatus(changed ? "Title updated and saved." : "Title unchanged.");
        } else {
            titleEl.textContent = original;
        }
        renderCanvas();
    };

    editor.addEventListener("blur", () => finish(true), { once: true });
    editor.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            finish(true);
        } else if (event.key === "Escape") {
            event.preventDefault();
            finish(false);
        }
    });
}

function startInlineChannelEdit(channelEl) {
    if (!channelEl || channelEl.dataset.editing === "1") return;
    channelEl.dataset.editing = "1";

    const original = getEffectiveChannelName();
    const editor = document.createElement("input");
    editor.type = "text";
    editor.className = "tvp-inline-channel-input";
    editor.maxLength = 80;
    editor.value = original === DEFAULT_CHANNEL ? "" : original;
    editor.placeholder = DEFAULT_CHANNEL;

    channelEl.style.display = "none";
    channelEl.insertAdjacentElement("afterend", editor);
    editor.focus();
    editor.select();

    const finish = (save = true) => {
        if (channelEl.dataset.editing !== "1") return;
        channelEl.dataset.editing = "0";
        channelEl.style.display = "";
        const next = (editor.value || "").trim();
        editor.remove();

        if (save) {
            state.channel = next ? normalizeChannelName(next) : DEFAULT_CHANNEL;
            if (channelNameInput) {
                channelNameInput.value = state.channel === DEFAULT_CHANNEL ? "" : state.channel;
            }
            persistProfile();
            syncProfileClearButtons();
            renderCanvas();
            setStatus(next ? "Channel name saved." : "Channel name reset to account default.");
        } else {
            renderCanvas();
        }
    };

    editor.addEventListener("blur", () => finish(true), { once: true });
    editor.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            finish(true);
        } else if (event.key === "Escape") {
            event.preventDefault();
            finish(false);
        }
    });
}

function formatCompactStats(rawStats) {
    const match = String(rawStats || "").match(/^\s*([\d.,]+[KMB]?)\s+views?\s*[-•·]\s*(\d+)\s*(seconds?|minutes?|hours?|days?|weeks?|months?|years?)\s+ago\s*$/i);
    if (!match) return null;
    const unitMap = { second: "s", minute: "m", hour: "h", day: "d", week: "w", month: "mo", year: "y" };
    const unitKey = match[3].toLowerCase().replace(/s$/, "");
    return {
        views: match[1],
        age: `${match[2]}${unitMap[unitKey] || match[3]} ago`
    };
}

function createMetaBlock(item, withDescription = false) {
    const wrap = document.createElement("div");
    wrap.className = "tvp-meta";

    const avatar = document.createElement("img");
    avatar.className = "tvp-avatar";
    avatar.src = getItemAvatar(item);
    avatar.alt = `${getItemChannel(item)} logo`;
    avatar.onerror = () => {
        avatar.onerror = null;
        avatar.src = makeLogo(getItemChannel(item), "#2A2A2A");
    };

    const text = document.createElement("div");
    text.className = "tvp-meta-text";

    const titleWrap = document.createElement("div");
    titleWrap.className = "tvp-title-row";

    const title = document.createElement("p");
    title.className = "tvp-video-title";
    title.textContent = getItemTitle(item);
    title.title = "Double-click to edit title directly";
    title.addEventListener("dblclick", () => startInlineTitleEdit(title, item));
    titleWrap.appendChild(title);

    if (!item.isPrimary && item.customTitle) {
        const clearTitleBtn = document.createElement("button");
        clearTitleBtn.type = "button";
        clearTitleBtn.className = "tvp-title-clear";
        clearTitleBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>`;
        clearTitleBtn.title = "Remove custom title";
        clearTitleBtn.setAttribute("aria-label", "Remove custom title");
        clearTitleBtn.addEventListener("click", (event) => {
            event.stopPropagation();
            clearCustomTitle(item);
        });
        titleWrap.appendChild(clearTitleBtn);
    }

    const channelWrap = document.createElement("div");
    channelWrap.className = "tvp-channel-row";

    const channel = document.createElement("p");
    channel.className = "tvp-video-channel";
    const channelName = document.createElement("span");
    channelName.className = "tvp-channel-name";
    channelName.textContent = getItemChannel(item);
    if (shouldUseProfileBrand(item)) {
        channelName.title = "Double-click to edit channel name";
        channelName.style.cursor = "text";
        channelName.addEventListener("dblclick", (event) => {
            event.stopPropagation();
            startInlineChannelEdit(channelName);
        });
    }

    channel.appendChild(channelName);
    if (!item.isPrimary && item.verified) {
        const channelVerify = document.createElement("span");
        channelVerify.className = "tvp-channel-verify";
        channelVerify.title = "Verified channel";
        channelVerify.setAttribute("aria-label", "Verified channel");
        channelVerify.innerHTML = iconSvg("verified");
        channel.appendChild(channelVerify);
    }
    channelWrap.appendChild(channel);

    const rawStats = getItemStats(item);
    const compactStats = !withDescription ? formatCompactStats(rawStats) : null;

    if (!withDescription && compactStats) {
        const statsInline = document.createElement("span");
        statsInline.className = "tvp-video-stats tvp-inline-stats";
        const viewsSpan = document.createElement("span");
        viewsSpan.className = "tvp-stat-views";
        viewsSpan.innerHTML = iconSvg("playOutline");
        const viewsText = document.createElement("span");
        viewsText.textContent = compactStats.views;
        viewsSpan.appendChild(viewsText);
        const ageSpan = document.createElement("span");
        ageSpan.className = "tvp-stat-age";
        ageSpan.textContent = compactStats.age;
        statsInline.appendChild(viewsSpan);
        statsInline.appendChild(ageSpan);
        channelWrap.classList.add("is-inline-meta");
        channelWrap.appendChild(statsInline);

        text.appendChild(titleWrap);
        text.appendChild(channelWrap);

        if (!item.isPrimary && item.autoDubbed) {
            const dubbedRow = document.createElement("div");
            dubbedRow.className = "tvp-desk-badge-row";
            dubbedRow.innerHTML = `<span class="tvp-desk-badge-item">${iconSvg("dubbed")}<span>Auto-dubbed</span></span>`;
            text.appendChild(dubbedRow);
        }
    } else {
        const stats = document.createElement("p");
        stats.className = "tvp-video-stats";
        stats.textContent = rawStats;
        text.appendChild(titleWrap);
        text.appendChild(channelWrap);
        text.appendChild(stats);
    }

    if (withDescription) {
        const desc = document.createElement("p");
        desc.className = "tvp-video-desc";
        desc.textContent = "Real-time style preview for title balance, logo visibility, and card readability.";
        text.appendChild(desc);
    }

    wrap.appendChild(avatar);

    wrap.appendChild(text);
    return wrap;
}

function createThumbFigure(item, ratioClass = "is-16-9") {
    const fig = document.createElement("figure");
    fig.className = `tvp-thumb ${ratioClass}`;

    const img = document.createElement("img");
    img.src = getItemThumb(item);
    img.alt = getItemTitle(item);
    img.loading = "lazy";
    img.draggable = false;
    img.onerror = () => {
        img.onerror = null;
        img.src = makeThumb("PREVIEW", "SAMPLE", "#1F2937", "#0F172A", "rings");
    };
    fig.appendChild(img);

    const stamp = document.createElement("span");
    stamp.className = "tvp-duration";
    if (item.durationIcon === "music") {
        const icon = document.createElement("span");
        icon.className = "tvp-duration-music";
        icon.textContent = "♪";
        icon.setAttribute("aria-hidden", "true");
        stamp.appendChild(icon);
    }
    const durationText = document.createElement("span");
    durationText.textContent = item.duration || "14:57";
    stamp.appendChild(durationText);
    fig.appendChild(stamp);

    const uploadBtn = document.createElement("button");
    uploadBtn.type = "button";
    uploadBtn.className = "tvp-thumb-edit";
    uploadBtn.textContent = "+";
    uploadBtn.title = "Change thumbnail";
    uploadBtn.setAttribute("aria-label", "Change thumbnail");
    uploadBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        handleThumbUpload(item);
    });
    fig.appendChild(uploadBtn);

    if (!item.isPrimary && (item.customThumb || item.customTitle || item.forceProfileChannel)) {
        const resetCardBtn = document.createElement("button");
        resetCardBtn.type = "button";
        resetCardBtn.className = "tvp-thumb-clear";
        resetCardBtn.title = "Reset video to default";
        resetCardBtn.setAttribute("aria-label", "Reset video to default");
        resetCardBtn.innerHTML = `<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M3 12a9 9 0 1 0 3-6.7L3 8'/><path d='M3 3v5h5'/></svg><span>Reset</span>`;
        resetCardBtn.addEventListener("click", (event) => {
            event.stopPropagation();
            resetCardItem(item);
        });
        fig.appendChild(resetCardBtn);
    }

    const hintOverlay = document.createElement("div");
    hintOverlay.className = "tvp-thumb-hint";
    hintOverlay.setAttribute("aria-hidden", "true");
    hintOverlay.innerHTML = `<span class="tvp-thumb-hint-pill"><svg viewBox="0 0 24 24"><path d="M12 16V4m0 0-4 4m4-4 4 4"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg><span>Drag and drop or upload thumbnail</span></span>`;
    fig.appendChild(hintOverlay);

    const dropOverlay = document.createElement("div");
    dropOverlay.className = "tvp-thumb-drop-overlay";
    dropOverlay.setAttribute("aria-hidden", "true");
    dropOverlay.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 16V4m0 0-4 4m4-4 4 4"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg><span>Drop thumbnail</span>`;
    fig.appendChild(dropOverlay);

    let dragDepth = 0;
    const clearDragState = () => {
        dragDepth = 0;
        fig.classList.remove("is-drag-over");
    };
    fig.addEventListener("dragenter", (event) => {
        if (!hasDraggedFiles(event)) return;
        event.preventDefault();
        event.stopPropagation();
        dragDepth += 1;
        fig.classList.add("is-drag-over");
    });
    fig.addEventListener("dragover", (event) => {
        if (!hasDraggedFiles(event)) return;
        event.preventDefault();
        event.stopPropagation();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
        if (!fig.classList.contains("is-drag-over")) fig.classList.add("is-drag-over");
    });
    fig.addEventListener("dragleave", (event) => {
        if (!hasDraggedFiles(event) && !fig.classList.contains("is-drag-over")) return;
        event.stopPropagation();
        dragDepth = Math.max(0, dragDepth - 1);
        if (dragDepth === 0) fig.classList.remove("is-drag-over");
    });
    fig.addEventListener("drop", (event) => {
        if (!hasDraggedFiles(event)) return;
        event.preventDefault();
        event.stopPropagation();
        clearDragState();
        const files = Array.from(event.dataTransfer?.files || []);
        const imageFile = files.find((f) => isImageFile(f)) || files[0] || null;
        if (imageFile) {
            applyThumbFile(item, imageFile);
        }
    });

    return fig;
}

function isCompactViewport() {
    const canvasWrap = document.querySelector(".tvp-canvas-wrap");
    const width = canvasWrap?.clientWidth || window.innerWidth;
    return width <= 640;
}

function iconSvg(name) {
    const map = {
        menu: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M3 6h18M3 12h18M3 18h18'/></svg>",
        brand: "<svg viewBox='0 0 24 24' aria-hidden='true' class='tvp-brand-mark'><rect x='2' y='4' width='20' height='16' rx='5' fill='currentColor' fill-opacity='0.14' stroke='currentColor' stroke-width='1.8'/><path d='m10 8.8 5.2 3.2-5.2 3.2Z' fill='currentColor' stroke='none'/></svg>",
        home: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M12 3.2 3.5 10.4a1 1 0 0 0-.35.76V20a1 1 0 0 0 1 1h5.5v-6.5h4.7V21h5.5a1 1 0 0 0 1-1v-8.84a1 1 0 0 0-.35-.76L12 3.2Z'/></svg>",
        shorts: "<svg viewBox='0 0 24 24' aria-hidden='true'><rect x='5.5' y='3' width='11' height='18' rx='2.8'/><path d='M19.2 6.8v10.4'/><path d='m9.6 9.2 4.2 2.8-4.2 2.8V9.2Z' fill='currentColor' stroke='none'/></svg>",
        subs: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M6 4h12M4.5 7h15'/><rect x='3' y='10' width='18' height='11' rx='2.2'/><path d='m10.2 13 4.5 2.5-4.5 2.5Z'/></svg>",
        you: "<svg viewBox='0 0 24 24' aria-hidden='true'><circle cx='12' cy='12' r='9'/><circle cx='12' cy='9.5' r='3'/><path d='M6.6 18.2a6.4 6.4 0 0 1 10.8 0'/></svg>",
        history: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5'/><path d='M3.5 4v4.5H8'/><path d='M12 7.5v4.8l3.2 1.9'/></svg>",
        playlists: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 6h14M4 11h14M4 16h9'/><path d='m16 14 5 3-5 3Z' fill='currentColor' stroke='none'/></svg>",
        clock: "<svg viewBox='0 0 24 24' aria-hidden='true'><circle cx='12' cy='12' r='9'/><path d='M12 7v5l3.5 2'/></svg>",
        music: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M9 18V6l11-2v12'/><circle cx='6.5' cy='18' r='2.5'/><circle cx='17.5' cy='16' r='2.5'/></svg>",
        gaming: "<svg viewBox='0 0 24 24' aria-hidden='true'><rect x='3' y='7' width='18' height='10' rx='5'/><path d='M7.5 12h3M9 10.5v3'/><circle cx='15.5' cy='11' r='0.9' fill='currentColor' stroke='none'/><circle cx='17.5' cy='13' r='0.9' fill='currentColor' stroke='none'/></svg>",
        news: "<svg viewBox='0 0 24 24' aria-hidden='true'><rect x='3' y='5' width='18' height='14' rx='2'/><path d='M7 9h6M7 13h10M7 16h6'/></svg>",
        movies: "<svg viewBox='0 0 24 24' aria-hidden='true'><rect x='3' y='6' width='18' height='13' rx='2'/><path d='m3 10 18-3M8 5l2 4M14 4l2 4'/></svg>",
        more: "<svg viewBox='0 0 24 24' aria-hidden='true'><circle cx='5.5' cy='12' r='1.7' fill='currentColor' stroke='none'/><circle cx='12' cy='12' r='1.7' fill='currentColor' stroke='none'/><circle cx='18.5' cy='12' r='1.7' fill='currentColor' stroke='none'/></svg>",
        thumbUp: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M14.5 5.2 13.7 10h5.4a2 2 0 0 1 1.9 2.6l-2.1 7A2 2 0 0 1 17 21H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h2.2a2 2 0 0 0 1.8-1.1L12 3a2.6 2.6 0 0 1 2.5 2.2Z'/><path d='M7 10v11'/></svg>",
        comment: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z'/></svg>",
        bookmark: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='m6 3 6 0 6 0a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z'/></svg>",
        cast: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5'/><path d='M3 7v9a2 2 0 0 0 2 2h7'/><rect x='14.5' y='13' width='6.5' height='8' rx='1.4'/></svg>",
        plusCircle: "<svg viewBox='0 0 24 24' aria-hidden='true'><circle cx='12' cy='12' r='9'/><path d='M12 8v8M8 12h8'/></svg>",
        bag: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M6 8h12l1 12H5L6 8Z'/><path d='M9 8V6a3 3 0 0 1 6 0v2'/></svg>",
        hype: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='m12 2.8 2.4 5.4 5.8.6-4.4 3.9 1.3 5.8L12 15.6l-5.1 2.9 1.3-5.8L3.8 8.8l5.8-.6L12 2.8Z' fill='currentColor' stroke='none'/></svg>",
        verified: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M12 1.8l2.2 1.6 2.7-.2 1.2 2.4 2.5 1.1-.2 2.7L22 12l-1.6 2.6.2 2.7-2.5 1.1-1.2 2.4-2.7-.2L12 22.2l-2.2-1.6-2.7.2-1.2-2.4-2.5-1.1.2-2.7L2 12l1.6-2.6-.2-2.7 2.5-1.1 1.2-2.4 2.7.2L12 1.8Z' fill='currentColor' stroke='none'/><path class='tvp-verify-tick' d='m8.3 12.2 2.4 2.5 5-5.2' fill='none' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/></svg>",
        dubbed: "<svg viewBox='0 0 24 24' aria-hidden='true'><circle cx='10' cy='8.5' r='3.5'/><path d='M4 19.5c.8-3 3.2-4.8 6-4.8s5.2 1.8 6 4.8'/><path d='M17.5 8.5a4 4 0 0 1 0 5M20 6a7.2 7.2 0 0 1 0 10'/></svg>",
        playOutline: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M7 5.5v13l11-6.5L7 5.5Z'/></svg>",
        search: "<svg viewBox='0 0 24 24' aria-hidden='true'><circle cx='10.8' cy='10.8' r='6.5'/><path d='m20 20-4.4-4.4'/></svg>",
        mic: "<svg viewBox='0 0 24 24' aria-hidden='true'><rect x='9' y='3' width='6' height='11' rx='3'/><path d='M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7'/></svg>",
        plus: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M12 5v14M5 12h14'/></svg>",
        bell: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M12 3.5a4.5 4.5 0 0 0-4.5 4.5v3.2L5.4 15a1 1 0 0 0 .88 1.5h11.44a1 1 0 0 0 .88-1.5l-2.1-3.8V8A4.5 4.5 0 0 0 12 3.5Z'/><path d='M9.7 19a2.4 2.4 0 0 0 4.6 0'/></svg>",
        chevronRight: "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='m9 6 6 6-6 6'/></svg>",
        kebab: "<svg viewBox='0 0 24 24' aria-hidden='true'><circle cx='12' cy='6' r='1.8' fill='currentColor' stroke='none'/><circle cx='12' cy='12' r='1.8' fill='currentColor' stroke='none'/><circle cx='12' cy='18' r='1.8' fill='currentColor' stroke='none'/></svg>"
    };
    return map[name] || "";
}

function renderDesktopShell(items, compact = false) {
    const shell = document.createElement("section");
    shell.className = "tvp-yt-shell";
    if (compact) shell.classList.add("is-compact");

    const top = document.createElement("header");
    top.className = "tvp-yt-topbar";
    if (compact) {
        top.innerHTML = `
            <button class="tvp-yt-icon-btn" type="button" aria-label="Menu">${iconSvg("menu")}</button>
            <div class="tvp-yt-logo">${iconSvg("brand")}<span class="yt-tail">VidPreview</span></div>
            <div class="tvp-yt-search">
                <span class="tvp-yt-search-label">Search</span>
                <span class="tvp-yt-search-btn" aria-hidden="true">${iconSvg("search")}</span>
            </div>
            <div class="tvp-yt-top-actions">
                <button class="tvp-yt-icon-btn tvp-yt-icon-search" type="button" aria-label="Search">${iconSvg("search")}</button>
                <button class="tvp-yt-icon-btn tvp-yt-icon-mic" type="button" aria-label="Voice">${iconSvg("mic")}</button>
                <button class="tvp-yt-create-btn" type="button" aria-label="Create">${iconSvg("plus")}<span>Create</span></button>
                <button class="tvp-yt-icon-btn tvp-yt-icon-bell" type="button" aria-label="Notifications">${iconSvg("bell")}</button>
                <div class="tvp-yt-profile-top">
                    <div class="tvp-yt-avatar-top"><img src="${getPrimaryLogo()}" referrerpolicy="no-referrer" alt="profile"></div>
                    <span class="tvp-yt-profile-name"></span>
                </div>
            </div>
        `;
    } else {
        top.innerHTML = `
            <div class="tvp-yt-top-left">
                <button class="tvp-yt-icon-btn tvp-yt-menu-btn" type="button" aria-label="Menu">${iconSvg("menu")}</button>
                <div class="tvp-yt-logo">${iconSvg("brand")}<span class="yt-tail">VidPreview</span></div>
            </div>
            <div class="tvp-yt-search-cluster">
                <div class="tvp-yt-search">
                    <span class="tvp-yt-search-label">Search</span>
                    <span class="tvp-yt-search-btn" aria-hidden="true">${iconSvg("search")}</span>
                </div>
                <button class="tvp-yt-icon-btn tvp-yt-icon-search-compact" type="button" aria-label="Search">${iconSvg("search")}</button>
                <button class="tvp-yt-icon-btn tvp-yt-icon-mic" type="button" aria-label="Voice">${iconSvg("mic")}</button>
            </div>
            <div class="tvp-yt-top-actions">
                <button class="tvp-yt-create-btn" type="button" aria-label="Create">${iconSvg("plus")}<span>Create</span></button>
                <button class="tvp-yt-icon-btn tvp-yt-icon-bell" type="button" aria-label="Notifications">${iconSvg("bell")}</button>
                <div class="tvp-yt-profile-top">
                    <div class="tvp-yt-avatar-top"><img src="${getPrimaryLogo()}" referrerpolicy="no-referrer" alt="profile"></div>
                    <span class="tvp-yt-profile-name"></span>
                </div>
            </div>
        `;
    }

    const topAvatar = top.querySelector(".tvp-yt-avatar-top");
    const topAvatarImg = topAvatar?.querySelector("img");
    if (topAvatarImg) {
        topAvatarImg.onerror = () => {
            topAvatarImg.onerror = null;
            topAvatarImg.src = defaultPrimaryLogo;
        };
    }
    const topProfileName = top.querySelector(".tvp-yt-profile-name");
    const topProfileWrap = top.querySelector(".tvp-yt-profile-top");
    const isSignedIn = Boolean(getGoogleUser());
    if (topProfileName) {
        const displayChannel = getEffectiveChannelName();
        topProfileName.textContent = displayChannel;
    }
    if (topAvatar && topProfileWrap) {
        topAvatar.style.cursor = "pointer";
        topAvatar.setAttribute("role", "button");
        topAvatar.setAttribute("tabindex", "0");
        topAvatar.setAttribute("aria-label", "Channel profile settings");
        topAvatar.title = "Hover or click to customize DP & channel name";

        const pop = document.createElement("div");
        pop.className = "tvp-profile-popover";
        pop.setAttribute("role", "dialog");
        pop.setAttribute("aria-label", "Channel profile settings");

        const hasCustomProfile = hasCustomLogo() || (state.channel && state.channel !== DEFAULT_CHANNEL);
        const currentDisplay = getEffectiveChannelName();
        const gUser = getGoogleUser();

        pop.innerHTML = `
            <div class="tvp-pp-head">
                <button type="button" class="tvp-pp-avatar-btn" title="Change DP" aria-label="Change DP">
                    <img src="${getPrimaryLogo()}" referrerpolicy="no-referrer" alt="Channel DP">
                    <span class="tvp-pp-avatar-edit" aria-hidden="true">
                        <svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>
                    </span>
                </button>
                <div class="tvp-pp-input-wrap">
                    <input type="text" class="tvp-pp-name-input" aria-label="Channel name" maxlength="80" placeholder="${gUser ? (getGoogleDisplayName() || DEFAULT_CHANNEL) : DEFAULT_CHANNEL}" value="${state.channel !== DEFAULT_CHANNEL ? state.channel.replace(/"/g, "&quot;") : (gUser ? getGoogleDisplayName().replace(/"/g, "&quot;") : "")}">
                    <button type="button" class="tvp-pp-edit-btn" aria-label="Edit channel name" title="Edit channel name">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>
                    </button>
                </div>
            </div>
            <div class="tvp-pp-actions">
                <button type="button" class="tvp-pp-save-btn">Save</button>
                <button type="button" class="tvp-pp-reset-btn"${hasCustomProfile ? "" : " disabled"}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
                    <span>${gUser ? "Reset to Google" : "Reset"}</span>
                </button>
            </div>
            ${!gUser ? `<button type="button" class="tvp-pp-google-btn">Sign in with Google</button>` : ""}
        `;

        const popImg = pop.querySelector(".tvp-pp-avatar-btn img");
        if (popImg) {
            popImg.onerror = () => {
                popImg.onerror = null;
                popImg.src = defaultPrimaryLogo;
            };
        }
        const popNameInput = pop.querySelector(".tvp-pp-name-input");
        const popEditBtn = pop.querySelector(".tvp-pp-edit-btn");
        const popSaveBtn = pop.querySelector(".tvp-pp-save-btn");
        const popResetBtn = pop.querySelector(".tvp-pp-reset-btn");
        const popGoogleBtn = pop.querySelector(".tvp-pp-google-btn");

        popEditBtn?.addEventListener("click", (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            if (!popNameInput) return;
            popNameInput.focus();
            popNameInput.select();
        });

        const pickNewDp = async (ev) => {
            ev.stopPropagation();
            const file = await pickImageFile();
            if (!file) return;
            try {
                await updateProfileLogoFromFile(file);
                setStatus("Channel DP updated and saved.");
            } catch (_) {
                setStatus("Could not update channel DP.", true);
            }
        };
        pop.querySelector(".tvp-pp-avatar-btn")?.addEventListener("click", pickNewDp);

        const saveName = () => {
            const raw = String(popNameInput?.value || "").trim();
            state.channel = raw ? normalizeChannelName(raw) : DEFAULT_CHANNEL;
            if (channelNameInput) channelNameInput.value = state.channel === DEFAULT_CHANNEL ? "" : state.channel;
            persistProfile();
            syncProfileClearButtons();
            renderCanvas();
            setStatus(raw ? "Channel name saved." : "Channel name reset to default.");
        };
        popSaveBtn?.addEventListener("click", (ev) => {
            ev.stopPropagation();
            saveName();
        });
        popNameInput?.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter") {
                ev.preventDefault();
                saveName();
            } else if (ev.key === "Escape") {
                ev.stopPropagation();
                topProfileWrap.classList.remove("is-pop-open");
            }
        });
        popResetBtn?.addEventListener("click", (ev) => {
            ev.stopPropagation();
            state.profileLogo = defaultPrimaryLogo;
            state.channel = DEFAULT_CHANNEL;
            if (channelNameInput) channelNameInput.value = "";
            clearStoredProfile();
            syncProfileClearButtons();
            renderCanvas();
            setStatus(gUser ? "Reset to your Google DP and channel name." : "Reset to default DP and channel name.");
        });
        popGoogleBtn?.addEventListener("click", (ev) => {
            ev.stopPropagation();
            topProfileWrap.classList.remove("is-pop-open");
            triggerGoogleSignIn();
        });
        pop.addEventListener("click", (ev) => ev.stopPropagation());
        topProfileWrap.appendChild(pop);

        let closeTimer = null;
        let popPinned = false;
        const openPop = () => {
            if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
            topProfileWrap.classList.add("is-pop-open");
        };
        const closePop = () => {
            if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
            popPinned = false;
            topProfileWrap.dataset.popPinned = "0";
            topProfileWrap.classList.remove("is-pop-open");
        };
        const scheduleClose = () => {
            if (popPinned || topProfileWrap.dataset.popPinned === "1") return;
            if (document.activeElement === popNameInput) return;
            if (closeTimer) clearTimeout(closeTimer);
            closeTimer = setTimeout(() => {
                if (popPinned || topProfileWrap.dataset.popPinned === "1") return;
                topProfileWrap.classList.remove("is-pop-open");
            }, 220);
        };
        topProfileWrap.addEventListener("mouseenter", openPop);
        topProfileWrap.addEventListener("mouseleave", scheduleClose);
        topAvatar.addEventListener("click", (ev) => {
            ev.stopPropagation();
            if (popPinned && topProfileWrap.classList.contains("is-pop-open")) {
                closePop();
            } else {
                popPinned = true;
                topProfileWrap.dataset.popPinned = "1";
                openPop();
            }
        });
        topAvatar.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter" || ev.key === " ") {
                ev.preventDefault();
                if (popPinned && topProfileWrap.classList.contains("is-pop-open")) {
                    closePop();
                } else {
                    popPinned = true;
                    topProfileWrap.dataset.popPinned = "1";
                    openPop();
                }
            }
        });
        popNameInput?.addEventListener("blur", () => scheduleClose());
    }

    const main = document.createElement("div");
    main.className = "tvp-yt-main";

    const nav = document.createElement("aside");
    nav.className = "tvp-yt-nav";
    const navDefs = compact
        ? [
            { key: "home", label: "Home", active: true },
            { key: "shorts", label: "Shorts" },
            { key: "subs", label: "Subscriptions" },
            { key: "you", label: "You" }
        ]
        : [
            { key: "home", label: "Home", active: true },
            { key: "shorts", label: "Shorts" },
            { key: "you", label: "You" },
            { key: "subs", label: "Subscriptions" },
            { key: "more", label: "More" }
        ];
    navDefs.forEach((entry) => {
        const navItem = document.createElement("button");
        navItem.type = "button";
        navItem.title = entry.label;
        navItem.setAttribute("aria-label", entry.label);
        navItem.className = `tvp-yt-nav-item${entry.active ? " is-active" : ""}`;
        navItem.innerHTML = compact
            ? `<span class="tvp-yt-nav-icon">${iconSvg(entry.key)}</span><span class="tvp-yt-nav-label">${entry.label}</span>`
            : `<span class="tvp-yt-nav-icon">${iconSvg(entry.key)}</span>`;
        nav.appendChild(navItem);
    });

    const content = document.createElement("div");
    content.className = "tvp-yt-content";

    const chipsBar = document.createElement("div");
    chipsBar.className = "tvp-yt-chip-bar";
    const chips = document.createElement("div");
    chips.className = "tvp-yt-chip-row";
    const chipDefs = [
        { key: "all", label: "All" },
        { key: "shuffle", label: "Shuffle" },
        { key: "gaming", label: "Gaming" },
        { key: "music", label: "Music" },
        { key: "news", label: "News" },
        { key: "tech", label: "Tech" },
        { key: "live", label: "Live" },
        { key: "watched", label: "Watched" }
    ];
    chipDefs.forEach((chipDef) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `tvp-yt-chip${state.feedFilter === chipDef.key ? " is-active" : ""}`;
        chip.textContent = chipDef.label;
        chip.addEventListener("click", () => {
            state.feedFilter = chipDef.key;
            if (chipDef.key === "shuffle") {
                state.feedShuffleKeys = shuffle(items.slice(1).map((item) => getCardPersistKey(item)));
            }
            saveUiState();
            renderCanvas();
            if (chipDef.key === "shuffle") {
                setStatus("All video cards shuffled.");
            } else if (chipDef.key === "watched") {
                setStatus("Showing videos with your custom thumbnail or title changes.");
            } else if (chipDef.key === "all") {
                setStatus("Showing all videos.");
            } else {
                setStatus(`Showing ${chipDef.label.toLowerCase()} videos.`);
            }
        });
        chips.appendChild(chip);
    });
    chipsBar.appendChild(chips);
    if (!compact) {
        const nextChipsBtn = document.createElement("button");
        nextChipsBtn.type = "button";
        nextChipsBtn.className = "tvp-yt-chip-next";
        nextChipsBtn.setAttribute("aria-label", "Scroll categories right");
        nextChipsBtn.innerHTML = iconSvg("chevronRight");
        nextChipsBtn.addEventListener("click", () => {
            chips.scrollBy({ left: 220, behavior: "smooth" });
        });
        chipsBar.appendChild(nextChipsBtn);

        const showHeaderChip = document.createElement("button");
        showHeaderChip.type = "button";
        showHeaderChip.className = "tvp-yt-chip tvp-clean-exit-chip";
        showHeaderChip.title = "Show header (Esc)";
        showHeaderChip.setAttribute("aria-label", "Show header and controls");
        showHeaderChip.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg><span>Show header</span>`;
        showHeaderChip.addEventListener("click", () => {
            setCleanViewState(false);
        });
        chipsBar.appendChild(showHeaderChip);
    }

    const grid = document.createElement("div");
    grid.className = "tvp-feed tvp-feed-desktop";
    const baseItems = items.slice(1);
    const orderedItems = applyCustomOrder(baseItems);
    const canReorder = state.feedFilter !== "shuffle";
    const feedItems = state.feedFilter === "shuffle"
        ? (() => {
            if (!state.feedShuffleKeys.length) {
                const fresh = shuffle(baseItems);
                state.feedShuffleKeys = fresh.map((item) => getCardPersistKey(item));
                return fresh;
            }
            const byKey = new Map(baseItems.map((item) => [getCardPersistKey(item), item]));
            const ordered = [];
            const seen = new Set();
            state.feedShuffleKeys.forEach((k) => {
                const match = byKey.get(k);
                if (match && !seen.has(k)) {
                    ordered.push(match);
                    seen.add(k);
                }
            });
            baseItems.forEach((item) => {
                const k = getCardPersistKey(item);
                if (!seen.has(k)) ordered.push(item);
            });
            return ordered;
        })()
        : state.feedFilter === "music"
            ? orderedItems.filter((item) => item.durationIcon === "music" || (item.categories || []).includes("music"))
            : state.feedFilter === "watched"
                ? orderedItems.filter((item) => Boolean(item.customThumb || item.customTitle))
                : state.feedFilter === "all"
                    ? orderedItems
                    : orderedItems.filter((item) => (item.categories || []).includes(state.feedFilter));

    feedItems.forEach((item) => {
        const card = document.createElement("article");
        card.className = "tvp-card";
        const cardKey = getCardPersistKey(item);
        card.dataset.cardKey = cardKey;
        if (canReorder && cardKey) {
            card.draggable = true;
            card.classList.add("is-reorderable");
            card.addEventListener("dragstart", (event) => {
                if (isEditingTarget(event.target) || (event.target instanceof Element && event.target.closest("button, input, textarea"))) {
                    event.preventDefault();
                    return;
                }
                draggingCardKey = cardKey;
                card.classList.add("is-card-dragging");
                try {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData(CARD_DRAG_MIME, cardKey);
                    event.dataTransfer.setData("text/plain", cardKey);
                } catch (_) {}
            });
            card.addEventListener("dragend", () => {
                draggingCardKey = "";
                card.classList.remove("is-card-dragging");
                grid.querySelectorAll(".tvp-card.is-card-drop-target").forEach((el) => el.classList.remove("is-card-drop-target"));
            });
            card.addEventListener("dragover", (event) => {
                if (hasDraggedFiles(event) || !isCardDragEvent(event)) return;
                if (!draggingCardKey || draggingCardKey === cardKey) return;
                event.preventDefault();
                event.stopPropagation();
                try { event.dataTransfer.dropEffect = "move"; } catch (_) {}
                grid.querySelectorAll(".tvp-card.is-card-drop-target").forEach((el) => {
                    if (el !== card) el.classList.remove("is-card-drop-target");
                });
                card.classList.add("is-card-drop-target");
            });
            card.addEventListener("dragleave", (event) => {
                if (!card.contains(event.relatedTarget)) {
                    card.classList.remove("is-card-drop-target");
                }
            });
            card.addEventListener("drop", (event) => {
                if (hasDraggedFiles(event) || !isCardDragEvent(event)) return;
                event.preventDefault();
                event.stopPropagation();
                const srcKey = draggingCardKey || (event.dataTransfer ? event.dataTransfer.getData(CARD_DRAG_MIME) : "");
                draggingCardKey = "";
                card.classList.remove("is-card-drop-target");
                grid.querySelectorAll(".tvp-card.is-card-dragging, .tvp-card.is-card-drop-target").forEach((el) => {
                    el.classList.remove("is-card-dragging", "is-card-drop-target");
                });
                if (srcKey && srcKey !== cardKey && moveCardInCustomOrder(srcKey, cardKey)) {
                    renderCanvas();
                    setStatus("Video position updated and saved.");
                }
            });
        }
        card.appendChild(createThumbFigure(item));
        const meta = createMetaBlock(item);
        const menu = document.createElement("button");
        menu.type = "button";
        menu.className = "tvp-card-more";
        menu.setAttribute("aria-label", "More actions");
        menu.innerHTML = iconSvg("kebab");
        meta.appendChild(menu);
        card.appendChild(meta);
        grid.appendChild(card);
    });

    content.appendChild(chipsBar);
    content.appendChild(grid);
    main.appendChild(nav);
    main.appendChild(content);
    shell.appendChild(top);
    shell.appendChild(main);

    if (!compact) {
        const backdrop = document.createElement("div");
        backdrop.className = "tvp-yt-drawer-backdrop";
        const drawer = document.createElement("aside");
        drawer.className = "tvp-yt-drawer";
        drawer.setAttribute("aria-label", "Navigation menu");
        drawer.innerHTML = `
            <div class="tvp-yt-drawer-top">
                <button class="tvp-yt-icon-btn tvp-yt-drawer-close" type="button" aria-label="Close menu">${iconSvg("menu")}</button>
                <div class="tvp-yt-logo">${iconSvg("brand")}<span class="yt-tail">VidPreview</span></div>
            </div>
            <div class="tvp-yt-drawer-scroll">
                <div class="tvp-yt-drawer-group">
                    <button type="button" class="tvp-yt-drawer-item is-active">${iconSvg("home")}<span>Home</span></button>
                    <button type="button" class="tvp-yt-drawer-item">${iconSvg("shorts")}<span>Shorts</span></button>
                </div>
                <div class="tvp-yt-drawer-group">
                    <div class="tvp-yt-drawer-head"><span>You</span></div>
                    <button type="button" class="tvp-yt-drawer-item">${iconSvg("history")}<span>History</span></button>
                    <button type="button" class="tvp-yt-drawer-item">${iconSvg("playlists")}<span>Playlists</span></button>
                    <button type="button" class="tvp-yt-drawer-item">${iconSvg("clock")}<span>Watch later</span></button>
                </div>
                <div class="tvp-yt-drawer-group">
                    <div class="tvp-yt-drawer-head"><span>Subscriptions</span></div>
                    <button type="button" class="tvp-yt-drawer-item"><span class="tvp-dr-av" style="background:#3B82F6">F</span><span>Frame Lab</span></button>
                    <button type="button" class="tvp-yt-drawer-item"><span class="tvp-dr-av" style="background:#8B5CF6">D</span><span>Daily Kitchen</span></button>
                    <button type="button" class="tvp-yt-drawer-item"><span class="tvp-dr-av" style="background:#10B981">T</span><span>Tech Desk</span></button>
                    <button type="button" class="tvp-yt-drawer-item"><span class="tvp-dr-av" style="background:#F59E0B">Q</span><span>Quiet Signal</span></button>
                </div>
                <div class="tvp-yt-drawer-group">
                    <div class="tvp-yt-drawer-head"><span>Explore</span></div>
                    <button type="button" class="tvp-yt-drawer-item">${iconSvg("music")}<span>Music</span></button>
                    <button type="button" class="tvp-yt-drawer-item">${iconSvg("gaming")}<span>Gaming</span></button>
                    <button type="button" class="tvp-yt-drawer-item">${iconSvg("news")}<span>News</span></button>
                    <button type="button" class="tvp-yt-drawer-item">${iconSvg("movies")}<span>Movies &amp; TV</span></button>
                </div>
            </div>
        `;
        const closeDrawer = () => shell.classList.remove("is-drawer-open");
        const toggleDrawer = () => shell.classList.toggle("is-drawer-open");
        top.querySelector(".tvp-yt-menu-btn")?.addEventListener("click", toggleDrawer);
        drawer.querySelector(".tvp-yt-drawer-close")?.addEventListener("click", closeDrawer);
        backdrop.addEventListener("click", closeDrawer);
        shell.appendChild(backdrop);
        shell.appendChild(drawer);
    }

    return shell;
}

function renderYouTubeSearch(items) {
    const list = document.createElement("div");
    list.className = "tvp-feed tvp-feed-search";
    items.slice(1, 6).forEach((item, idx) => {
        const row = document.createElement("article");
        row.className = "tvp-search-row";
        row.appendChild(createThumbFigure(item, idx === 0 ? "is-16-9" : "is-16-9 compact"));
        row.appendChild(createMetaBlock(item, true));
        list.appendChild(row);
    });
    return list;
}

function renderYouTubeSidebar(items) {
    const wrap = document.createElement("div");
    wrap.className = "tvp-feed tvp-feed-sidebar";

    const left = document.createElement("div");
    left.className = "tvp-sidebar-left";
    items.slice(1, 5).forEach((item) => {
        const card = document.createElement("article");
        card.className = "tvp-card";
        card.appendChild(createThumbFigure(item));
        left.appendChild(card);
    });

    const right = document.createElement("div");
    right.className = "tvp-sidebar-right";
    items.slice(1, 5).forEach((item) => {
        const block = document.createElement("article");
        block.className = "tvp-sidebar-meta";
        block.appendChild(createMetaBlock(item, true));
        right.appendChild(block);
    });

    wrap.appendChild(left);
    wrap.appendChild(right);
    return wrap;
}

function renderYouTubeMobile(items) {
    const column = document.createElement("div");
    column.className = "tvp-feed tvp-feed-mobile";
    items.slice(1, 7).forEach((item) => {
        const card = document.createElement("article");
        card.className = "tvp-card tvp-card-mobile";
        card.appendChild(createThumbFigure(item));
        card.appendChild(createMetaBlock(item));
        column.appendChild(card);
    });
    return column;
}

function renderSizeView(items) {
    const active = items[0];
    const wrap = document.createElement("div");
    wrap.className = "tvp-size-feed";

    sizeTemplates.forEach((entry) => {
        const block = document.createElement("section");
        block.className = "tvp-size-block";

        const heading = document.createElement("h3");
        heading.textContent = `${entry.label} (${entry.size})`;
        block.appendChild(heading);

        const [wText, hText] = entry.size.split("x");
        const w = Number(wText) || 320;
        const h = Number(hText) || 180;
        const maxW = entry.kind === "banner" ? 540 : entry.kind === "inline" ? 360 : 512;
        const cardW = Math.min(w, maxW);
        const cardH = Math.max(70, Math.round(cardW * (h / w)));

        const card = document.createElement("article");
        card.className = `tvp-size-card ${entry.kind === "inline" ? "is-inline" : "is-stack"}`;
        card.style.setProperty("--tvp-card-w", `${cardW}px`);

        const thumb = createThumbFigure(active, "is-custom");
        thumb.style.setProperty("--tvp-thumb-h", `${Math.max(64, cardH)}px`);
        card.appendChild(thumb);

        if (entry.kind !== "banner") {
            card.appendChild(createMetaBlock(active, entry.kind === "inline"));
        } else {
            const bannerMeta = document.createElement("p");
            bannerMeta.className = "tvp-banner-meta";
            bannerMeta.textContent = `${state.channel} - Recommended feed position`;
            card.appendChild(bannerMeta);
        }

        block.appendChild(card);
        wrap.appendChild(block);
    });

    return wrap;
}

function renderMobileShell(items) {
    const shell = document.createElement("section");
    shell.className = "tvp-mob-shell";

    const top = document.createElement("header");
    top.className = "tvp-mob-topbar";
    top.innerHTML = `
        <div class="tvp-mob-logo">${iconSvg("brand")}<span>VidPreview</span></div>
        <div class="tvp-mob-actions">
            <button type="button" class="tvp-mob-icon-btn" aria-label="Cast to device">${iconSvg("cast")}</button>
            <button type="button" class="tvp-mob-icon-btn" aria-label="Notifications">${iconSvg("bell")}</button>
            <button type="button" class="tvp-mob-icon-btn" aria-label="Search">${iconSvg("search")}</button>
        </div>
    `;

    const tabs = document.createElement("nav");
    tabs.className = "tvp-mob-tabs";
    tabs.setAttribute("aria-label", "Categories");
    const tabDefs = [
        { key: "all", label: "Home" },
        { key: "subs", label: "Subs" },
        { key: "music", label: "Music" },
        { key: "live", label: "Live" },
        { key: "podcasts", label: "Podcasts" },
        { key: "more", label: "More" }
    ];
    tabDefs.forEach((t, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        const isActive = (state.mobileTab === t.key) || (!state.mobileTab && idx === 0);
        b.className = "tvp-mob-tab" + (isActive ? " is-active" : "");
        b.textContent = t.label;
        b.addEventListener("click", () => {
            state.mobileTab = t.key;
            tabs.querySelectorAll(".tvp-mob-tab").forEach((x) => x.classList.remove("is-active"));
            b.classList.add("is-active");
            saveUiState();
        });
        tabs.appendChild(b);
    });

    const feed = document.createElement("div");
    feed.className = "tvp-mob-feed";
    const rawItems = applyCustomOrder(items.slice(1));
    const normalItems = rawItems.filter((it) => it.durationIcon !== "music");
    const musicItems = rawItems.filter((it) => it.durationIcon === "music");
    const baseItems = [...normalItems.slice(0, 3), ...musicItems, ...normalItems.slice(3)];
    const commissionIdx = 3 + musicItems.length;
    const hypedIdx = commissionIdx + 1;
    baseItems.forEach((item, idx) => {
        const card = document.createElement("article");
        card.className = "tvp-mob-card";

        const thumb = createThumbFigure(item, "tvp-mob-thumb");
        if (idx === commissionIdx) {
            const stamp = thumb.querySelector(".tvp-duration");
            const badgeRow = document.createElement("div");
            badgeRow.className = "tvp-mob-thumb-badges";
            const commBadge = document.createElement("span");
            commBadge.className = "tvp-mob-commission-badge";
            commBadge.innerHTML = `${iconSvg("bag")}<span>Earns commission</span>`;
            badgeRow.appendChild(commBadge);
            if (stamp) badgeRow.appendChild(stamp);
            thumb.appendChild(badgeRow);
        }
        card.appendChild(thumb);

        const body = document.createElement("div");
        body.className = "tvp-mob-body";

        const title = document.createElement("h3");
        title.className = "tvp-mob-title";
        title.textContent = getItemTitle(item);
        body.appendChild(title);

        const metaRow = document.createElement("div");
        metaRow.className = "tvp-mob-meta-row";

        const left = document.createElement("div");
        left.className = "tvp-mob-meta-left";
        const av = document.createElement("img");
        av.className = "tvp-mob-av";
        av.src = getItemAvatar(item);
        av.alt = getItemChannel(item);
        const textWrap = document.createElement("div");
        textWrap.className = "tvp-mob-meta-text";
        const ch = document.createElement("span");
        ch.className = "tvp-mob-channel";
        const chName = getItemChannel(item);
        const chText = document.createElement("span");
        chText.textContent = chName.startsWith("@") ? chName : `@${chName.replace(/\s+/g, "")}`;
        if (shouldUseProfileBrand(item)) {
            chText.title = "Double-click to edit channel name";
            chText.style.cursor = "text";
            chText.addEventListener("dblclick", (event) => {
                event.stopPropagation();
                startInlineChannelEdit(chText);
            });
        }
        ch.appendChild(chText);
        if (!item.isPrimary && item.verified) {
            const vBadge = document.createElement("span");
            vBadge.className = "tvp-channel-verify";
            vBadge.title = "Verified channel";
            vBadge.setAttribute("aria-label", "Verified channel");
            vBadge.innerHTML = iconSvg("verified");
            ch.appendChild(vBadge);
        }
        const st = document.createElement("span");
        st.className = "tvp-mob-stats";
        const rawStats = getItemStats(item);
        const compactStats = formatCompactStats(rawStats);
        if (compactStats) {
            const viewsSpan = document.createElement("span");
            viewsSpan.className = "tvp-mob-stat-views";
            viewsSpan.innerHTML = iconSvg("playOutline");
            const viewsText = document.createElement("span");
            viewsText.textContent = compactStats.views;
            viewsSpan.appendChild(viewsText);
            const ageSpan = document.createElement("span");
            ageSpan.className = "tvp-mob-stat-age";
            ageSpan.textContent = compactStats.age;
            st.appendChild(viewsSpan);
            st.appendChild(ageSpan);
        } else {
            st.textContent = rawStats;
        }
        textWrap.appendChild(ch);
        textWrap.appendChild(st);
        if (idx === hypedIdx) {
            const tagsLine = document.createElement("span");
            tagsLine.className = "tvp-mob-badges";
            tagsLine.innerHTML = `<span class="tvp-mob-badge-item">${iconSvg("hype")}<span>Hyped</span></span><span class="tvp-mob-badge-item">${iconSvg("dubbed")}<span>Auto-dubbed</span></span>`;
            textWrap.appendChild(tagsLine);
        }
        left.appendChild(av);
        left.appendChild(textWrap);

        const right = document.createElement("div");
        right.className = "tvp-mob-meta-actions";
        ["thumbUp", "comment", "bookmark", "more"].forEach((k) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "tvp-mob-act-btn";
            btn.setAttribute("aria-label", k === "thumbUp" ? "Like" : k);
            btn.innerHTML = iconSvg(k);
            if (k === "thumbUp") {
                btn.classList.add("is-like-btn");
                const itemKey = getCardPersistKey(item);
                const isLiked = likedMobileKeys.has(itemKey);
                btn.classList.toggle("is-liked", isLiked);
                btn.setAttribute("aria-pressed", String(isLiked));
                btn.setAttribute("aria-label", isLiked ? "Unlike" : "Like");
                btn.addEventListener("click", (event) => {
                    event.stopPropagation();
                    const next = !likedMobileKeys.has(itemKey);
                    if (next) {
                        likedMobileKeys.add(itemKey);
                    } else {
                        likedMobileKeys.delete(itemKey);
                    }
                    saveUiState();
                    btn.classList.toggle("is-liked", next);
                    btn.setAttribute("aria-pressed", String(next));
                    btn.setAttribute("aria-label", next ? "Unlike" : "Like");
                    btn.classList.remove("is-like-animating");
                    void btn.offsetWidth;
                    if (next) btn.classList.add("is-like-animating");
                });
            }
            right.appendChild(btn);
        });

        metaRow.appendChild(left);
        metaRow.appendChild(right);
        body.appendChild(metaRow);
        card.appendChild(body);
        feed.appendChild(card);
    });

    const bottomNav = document.createElement("nav");
    bottomNav.className = "tvp-mob-bottom-nav";
    bottomNav.setAttribute("aria-label", "Bottom navigation");
    bottomNav.innerHTML = `
        <button type="button" class="tvp-mob-bnav-btn is-active" aria-label="Home">${iconSvg("home")}</button>
        <button type="button" class="tvp-mob-bnav-btn" aria-label="Shorts">${iconSvg("shorts")}</button>
        <button type="button" class="tvp-mob-bnav-btn" aria-label="Create">${iconSvg("plusCircle")}</button>
        <button type="button" class="tvp-mob-bnav-btn is-profile" aria-label="${getGoogleUser() ? "Profile" : "Sign in with Google"}" title="${getGoogleUser() ? "Profile" : "Sign in with Google"}"><img src="${getPrimaryLogo()}" referrerpolicy="no-referrer" alt="profile"></button>
    `;
    const profBtn = bottomNav.querySelector(".is-profile");
    if (profBtn) {
        const profImg = profBtn.querySelector("img");
        if (profImg) {
            profImg.onerror = () => {
                profImg.onerror = null;
                profImg.src = defaultPrimaryLogo;
            };
        }
        profBtn.addEventListener("click", () => {
            if (!getGoogleUser()) {
                triggerGoogleSignIn();
            }
        });
    }

    const chromeSpacer = document.createElement("div");
    chromeSpacer.className = "tvp-mob-chrome-spacer";
    const chromeTop = document.createElement("div");
    chromeTop.className = "tvp-mob-chrome-top";
    chromeTop.appendChild(top);
    chromeTop.appendChild(tabs);
    chromeSpacer.appendChild(chromeTop);

    shell.appendChild(chromeSpacer);
    shell.appendChild(feed);
    shell.appendChild(bottomNav);
    return shell;
}

let lastMobScrollY = 0;
function bindMobileScrollChrome() {
    if (window.__pwtMobScrollChromeBound) return;
    window.__pwtMobScrollChromeBound = true;
    lastMobScrollY = window.scrollY || 0;
    let ticking = false;
    window.addEventListener("scroll", () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            ticking = false;
            const shell = document.querySelector("#tvpMobileCanvas .tvp-mob-shell");
            if (!shell) return;
            if (window.innerWidth > 640) {
                shell.classList.remove("is-mob-chrome-hidden", "is-mob-header-pinned");
                return;
            }
            const y = Math.max(0, window.scrollY || 0);
            const delta = y - lastMobScrollY;
            const headerEl = document.querySelector(".headline-bar");
            const pinThreshold = headerEl ? Math.max(56, headerEl.offsetHeight) : 64;

            if (y <= pinThreshold) {
                shell.classList.remove("is-mob-header-pinned", "is-mob-chrome-hidden");
            } else if (delta > 6) {
                shell.classList.add("is-mob-header-pinned", "is-mob-chrome-hidden");
            } else if (delta < -3) {
                shell.classList.add("is-mob-header-pinned");
                shell.classList.remove("is-mob-chrome-hidden");
            }
            lastMobScrollY = y;
        });
    }, { passive: true });
}

function renderCanvas() {
    const items = normalizeItems();

    if (desktopCanvas || mobileCanvas) {
        if (desktopCanvas) {
            desktopCanvas.innerHTML = "";
            const desktopContent = renderDesktopShell(items, false);
            desktopCanvas.appendChild(desktopContent);
        }

        if (mobileCanvas) {
            mobileCanvas.innerHTML = "";
            const mobileContent = renderMobileShell(items);
            mobileCanvas.appendChild(mobileContent);
        }
    } else if (canvas) {
        canvas.innerHTML = "";

        const title = document.createElement("h2");
        title.className = "tvp-canvas-title";
        title.textContent = state.view === "youtube" ? "Feed Preview" : "Size Preview";
        canvas.appendChild(title);

        let content;
        if (state.view === "size") {
            content = renderSizeView(items);
        } else if (state.layout === "search") {
            content = renderYouTubeSearch(items);
        } else if (state.layout === "sidebar") {
            content = renderYouTubeSidebar(items);
        } else if (state.layout === "mobile") {
            content = renderYouTubeMobile(items);
        } else {
            content = renderDesktopShell(items, isCompactViewport());
        }
        canvas.appendChild(content);
    }

    if (logoPreview) {
        logoPreview.src = getPrimaryLogo();
        logoPreview.classList.remove("is-empty");
    }
}

function syncCounts() {
    const count = state.thumbs.length;
    if (thumbCount) thumbCount.textContent = String(count);
}

function addThumb(url, objectUrl = "") {
    const item = {
        id: id(),
        url,
        objectUrl,
        name: "Name it..."
    };
    state.thumbs.push(item);
    if (!state.activeThumbId) state.activeThumbId = item.id;
    return item;
}

function renderThumbList() {
    if (!thumbList) return;
    thumbList.innerHTML = "";

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "tvp-thumb-add";
    addBtn.textContent = "+";
    addBtn.addEventListener("click", () => fileInput?.click());
    thumbList.appendChild(addBtn);

    state.thumbs.forEach((thumb) => {
        const card = document.createElement("article");
        card.className = `tvp-thumb-item${thumb.id === state.activeThumbId ? " is-active" : ""}`;

        const preview = document.createElement("button");
        preview.type = "button";
        preview.className = "tvp-thumb-preview";
        preview.addEventListener("click", () => {
            state.activeThumbId = thumb.id;
            renderThumbList();
            renderCanvas();
        });

        const img = document.createElement("img");
        img.src = thumb.url;
        img.alt = thumb.name;
        img.loading = "lazy";
        preview.appendChild(img);

        if (state.thumbs.length > 1) {
            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "tvp-thumb-remove";
            removeBtn.textContent = "x";
            removeBtn.addEventListener("click", (event) => {
                event.stopPropagation();
                revokeObjectUrl(thumb.objectUrl);
                state.thumbs = state.thumbs.filter((item) => item.id !== thumb.id);
                if (!state.thumbs.find((item) => item.id === state.activeThumbId)) {
                    state.activeThumbId = state.thumbs[0]?.id || "";
                }
                syncCounts();
                renderThumbList();
                renderCanvas();
            });
            preview.appendChild(removeBtn);
        }

        const input = document.createElement("input");
        input.type = "text";
        input.maxLength = 40;
        input.value = thumb.name;
        input.placeholder = "Name it...";
        input.addEventListener("input", () => {
            thumb.name = input.value;
        });

        card.appendChild(preview);
        card.appendChild(input);
        thumbList.appendChild(card);
    });
}

function seedInitial() {
    defaultThumbs.forEach((url) => addThumb(url));
    state.activeThumbId = state.thumbs[0]?.id || "";
    const savedTitles = loadCustomTitlesMap();
    state.creatorItems = buildCreatorItems().map((item) => {
        const savedTitle = savedTitles[String(item.defaultTitle || "")];
        if (savedTitle) item.customTitle = String(savedTitle);
        return item;
    });
}

function applyViewButtons() {
    viewYoutubeBtn?.classList.toggle("is-active", state.view === "youtube");
    viewYoutubeBtn?.setAttribute("aria-selected", String(state.view === "youtube"));
    viewSizeBtn?.classList.toggle("is-active", state.view === "size");
    viewSizeBtn?.setAttribute("aria-selected", String(state.view === "size"));
}

function applyLayoutButtons() {
    layoutButtons.forEach((btn) => {
        const isActive = btn.dataset.layout === state.layout;
        btn.classList.toggle("is-active", isActive);
    });
}

function bindEvents() {
    fileInput?.addEventListener("change", () => {
        const files = Array.from(fileInput.files || []);
        if (!files.length) return;
        files.forEach((file) => {
            const objectUrl = createObjectUrl(file);
            const created = addThumb(objectUrl, objectUrl);
            state.activeThumbId = created.id;
        });
        syncCounts();
        renderThumbList();
        renderCanvas();
        setStatus(`${files.length} thumbnail${files.length > 1 ? "s" : ""} added.`);
        fileInput.value = "";
    });

    clearNameBtn?.addEventListener("click", () => {
        if (channelNameInput) channelNameInput.value = "";
        state.channel = DEFAULT_CHANNEL;
        persistProfile();
        syncProfileClearButtons();
        renderCanvas();
        channelNameInput?.focus();
    });

    clearLogoBtn?.addEventListener("click", () => {
        state.profileLogo = defaultPrimaryLogo;
        persistProfile();
        if (logoPreview) {
            logoPreview.src = getPrimaryLogo();
            logoPreview.classList.remove("is-empty");
        }
        syncProfileClearButtons();
        renderCanvas();
    });

    viewYoutubeBtn?.addEventListener("click", () => {
        state.view = "youtube";
        saveUiState();
        applyViewButtons();
        renderCanvas();
    });

    viewSizeBtn?.addEventListener("click", () => {
        state.view = "size";
        saveUiState();
        applyViewButtons();
        renderCanvas();
    });

    layoutButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            state.layout = btn.dataset.layout || "desktop";
            saveUiState();
            applyLayoutButtons();
            renderCanvas();
        });
    });

    shuffleBtn?.addEventListener("click", () => {
        state.creatorItems = shuffle(state.creatorItems);
        if (state.feedFilter === "shuffle") {
            state.feedShuffleKeys = shuffle(state.creatorItems.map((item) => getCardPersistKey(item)));
        }
        saveUiState();
        renderCanvas();
        setStatus("Top creator cards shuffled.");
    });

    resetBtn?.addEventListener("click", () => {
        state.view = "youtube";
        state.layout = "desktop";
        state.dark = true;
        state.feedFilter = "all";
        clearUiState();
        state.title = DEFAULT_TITLE;
        state.channel = DEFAULT_CHANNEL;
        state.profileLogo = defaultPrimaryLogo;
        clearStoredProfile();
        clearAllCustomTitles();
        clearAllStoredThumbs();
        state.creatorItems.forEach((item) => revokeObjectUrl(item.customThumbObjectUrl));
        state.creatorItems = buildCreatorItems();

        if (videoTitleInput) videoTitleInput.value = state.title;
        if (channelNameInput) channelNameInput.value = "";

        applyViewButtons();
        applyLayoutButtons();
        syncProfileClearButtons();
        renderCanvas();
        setStatus("Preview reset to default profile and layout.");
    });

    randomThumbBtn?.addEventListener("click", () => {
        if (!state.thumbs.length) return;
        const random = state.thumbs[Math.floor(Math.random() * state.thumbs.length)];
        state.activeThumbId = random.id;
        renderThumbList();
        renderCanvas();
    });

    videoTitleInput?.addEventListener("input", () => {
        state.title = (videoTitleInput.value || "").trim() || DEFAULT_TITLE;
        renderCanvas();
    });

    channelNameInput?.addEventListener("input", () => {
        const raw = channelNameInput.value || "";
        state.channel = normalizeChannelName(raw);
        persistProfile();
        syncProfileClearButtons();
        renderCanvas();
    });

    window.addEventListener("beforeunload", () => {
        state.objectUrls.forEach((url) => URL.revokeObjectURL(url));
        state.objectUrls.clear();
    });

    window.addEventListener("resize", () => {
        syncResponsivePreviewPanels();
        if (state.view === "youtube" && state.layout === "desktop") {
            renderCanvas();
        }
    });

    window.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && document.body.classList.contains("tvp-clean-view")) {
            setCleanViewState(false);
            return;
        }
        if (isEditingTarget(event.target)) return;
        if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "f") {
            event.preventDefault();
            togglePreviewFullscreen().catch(() => {
                setStatus("Could not toggle fullscreen.", true);
            });
        }
    });

    // Persist Desktop & Mobile preview accordion open/closed state
    desktopPanel?.addEventListener("toggle", () => {
        if (!uiStateReady || document.body.classList.contains("tvp-clean-view")) return;
        saveUiState();
    });
    mobilePanel?.addEventListener("toggle", () => {
        if (!uiStateReady || window.innerWidth <= 640 || document.body.classList.contains("tvp-clean-view")) return;
        saveUiState();
    });

    // Clean View toggle (hide global header, title, subtitle & accordion bar)
    const cleanExitBtn = document.getElementById("tvpCleanExitBtn");
    document.querySelectorAll(".tvp-clean-toggle-btn").forEach((btn) => {
        btn.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            const parentDetails = btn.closest("details");
            const isMobilePanel = parentDetails && parentDetails.id === "tvpMobilePanel";
            if (parentDetails && !parentDetails.open) {
                parentDetails.open = true;
            }
            setCleanViewState(true, isMobilePanel);
            window.scrollTo({ top: 0, behavior: "instant" });
        });
    });
    cleanExitBtn?.addEventListener("click", () => {
        setCleanViewState(false);
    });

    // Prevent accidental tab navigation when dropping an image anywhere outside a thumbnail
    window.addEventListener("dragover", (event) => {
        if (!hasDraggedFiles(event)) return;
        event.preventDefault();
    });
    window.addEventListener("drop", (event) => {
        if (!hasDraggedFiles(event)) return;
        event.preventDefault();
        document.querySelectorAll(".tvp-thumb.is-drag-over").forEach((el) => el.classList.remove("is-drag-over"));
    });
    document.addEventListener("click", () => {
        document.querySelectorAll(".tvp-yt-profile-top.is-pop-open").forEach((el) => {
            el.dataset.popPinned = "0";
            el.classList.remove("is-pop-open");
        });
    });
    window.addEventListener("dragend", () => {
        document.querySelectorAll(".tvp-thumb.is-drag-over").forEach((el) => el.classList.remove("is-drag-over"));
    });
}

function syncResponsivePreviewPanels() {
    const isMob = window.innerWidth <= 640;
    if (isMob && mobilePanel) {
        mobilePanel.open = true;
    } else if (!isMob && desktopPanel && !desktopPanel.open && (!mobilePanel || !mobilePanel.open)) {
        desktopPanel.open = true;
    }
}

const CLEAN_VIEW_STORAGE_KEY = "tvp_clean_view_v1";

function setCleanViewState(enabled, isMobilePanel = false) {
    if (enabled) {
        document.body.classList.add("tvp-clean-view");
        document.body.classList.toggle("tvp-clean-mobile", Boolean(isMobilePanel));
        try {
            window.localStorage.setItem(CLEAN_VIEW_STORAGE_KEY, JSON.stringify({ enabled: true, mobile: Boolean(isMobilePanel) }));
        } catch (_) {}
    } else {
        document.body.classList.remove("tvp-clean-view", "tvp-clean-mobile");
        try {
            window.localStorage.removeItem(CLEAN_VIEW_STORAGE_KEY);
        } catch (_) {}
    }
}

function restoreCleanViewState() {
    try {
        const raw = window.localStorage.getItem(CLEAN_VIEW_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.enabled) {
            const isMobilePanel = Boolean(parsed.mobile);
            if (isMobilePanel && mobilePanel) {
                mobilePanel.open = true;
            } else if (!isMobilePanel && desktopPanel) {
                desktopPanel.open = true;
            }
            document.body.classList.add("tvp-clean-view");
            document.body.classList.toggle("tvp-clean-mobile", isMobilePanel);
        }
    } catch (_) {}
}

function init() {
    loadStoredProfile();
    const savedUi = loadUiState();
    seedInitial();
    if (videoTitleInput) videoTitleInput.value = state.title;
    if (channelNameInput) channelNameInput.value = state.channel === DEFAULT_CHANNEL ? "" : state.channel;
    if (logoPreview) {
        logoPreview.src = getPrimaryLogo();
        logoPreview.classList.remove("is-empty");
    }
    syncProfileClearButtons();
    syncThumbHintBodyClass();
    if (savedUi && window.innerWidth > 640) {
        if (desktopPanel && typeof savedUi.desktopPanelOpen === "boolean") {
            desktopPanel.open = savedUi.desktopPanelOpen;
        }
        if (mobilePanel && typeof savedUi.mobilePanelOpen === "boolean") {
            mobilePanel.open = savedUi.mobilePanelOpen;
        }
    }
    syncResponsivePreviewPanels();
    restoreCleanViewState();
    applyViewButtons();
    applyLayoutButtons();
    syncCounts();
    renderThumbList();
    renderCanvas();
    restoreStoredThumbs();
    bindMobileScrollChrome();
    bindEvents();
    uiStateReady = true;
    window.addEventListener("pwt-auth-changed", () => {
        if (logoPreview) {
            logoPreview.src = getPrimaryLogo();
            logoPreview.classList.remove("is-empty");
        }
        renderCanvas();
    });
}

init();
