(function () {
    "use strict";

    // Skip home page and non-tool legal/info pages.
    if (document.body.classList.contains("home-page")) return;
    const rawPath = (location.pathname || "/").toLowerCase().replace(/index\.html$/, "").replace(/\/+$/, "") || "/";
    const EXCLUDED_PATHS = new Set(["/", "/about-us", "/about-us.html", "/privacy-policy", "/privacy-policy.html", "/terms-and-conditions", "/terms-and-conditions.html"]);
    if (EXCLUDED_PATHS.has(rawPath)) return;

    const mainApp = document.querySelector("main.app");
    if (!mainApp || document.getElementById("pwtCommentsSection")) return;

    // Canonical per-tool page key so root mirror and subfolder mirror share the exact same thread.
    function getPageKey() {
        let slug = rawPath.replace(/^\/+/, "").replace(/\.html$/i, "");
        const aliases = {
            "speed": "internet-speed-test",
            "ip": "what-is-my-ip-address",
            "preview": "youtube-thumbnail-device-preview",
            "avif-to-png": "avif-to-png-converter",
            "image-to-ico": "image-to-ico-converter",
            "compress-image-2mb": "compress-image-to-2mb",
            "remove-audio-video": "remove-audio-from-video"
        };
        return (aliases[slug] || slug || "tool").slice(0, 100);
    }

    const PAGE_KEY = getPageKey();
    const GOOGLE_CLIENT_ID = window.PWT_GOOGLE_CLIENT_ID || "881046476803-vjgm2tnmchg2msvnrblts4a3tjkcaa56.apps.googleusercontent.com";
    const FIREBASE_CONFIG = window.PWT_FIREBASE_CONFIG || {
        apiKey: "AIzaSyCMwbfiSDe9_w1X05mkfofoPVvzohLvXM4",
        authDomain: "prowebtools-comments.firebaseapp.com",
        projectId: "prowebtools-comments",
        storageBucket: "prowebtools-comments.firebasestorage.app",
        messagingSenderId: "881046476803",
        appId: "1:881046476803:web:d91bdef0f3297d429c9636"
    };

    const STYLE_ID = "pwt-comments-style";
    if (!document.getElementById(STYLE_ID)) {
        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = `
html[data-theme="dark"] body #pwtCommentsSection,
body #pwtCommentsSection {
    width: calc(100% - clamp(32px, 7vw, 96px));
    max-width: calc(100% - clamp(32px, 7vw, 96px));
    box-sizing: border-box;
    margin: 16px auto 0;
    padding: 20px 24px;
    border: 1px solid #262626;
    border-radius: 14px;
    background: #0F0F0F;
    color: #F1F1F1;
    box-shadow: none !important;
    font-family: inherit;
    order: 7 !important;
}
html[data-theme="light"] body #pwtCommentsSection,
[data-theme="light"] #pwtCommentsSection {
    background: #FFFFFF;
    border-color: #D4D4D4;
    color: #0F0F0F;
}
.pwt-c-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 18px;
}
.pwt-c-head-left {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-wrap: wrap;
}
.pwt-c-title {
    margin: 0;
    font-size: 1.08rem;
    font-weight: 700;
    color: inherit;
    font-variant-numeric: tabular-nums;
}
.pwt-c-sort {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px;
    border: 1px solid #2A2A2A;
    border-radius: 9px;
    background: #0A0A0A;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-sort {
    background: #F4F4F4;
    border-color: #DFDFDF;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-sort button,
body #pwtCommentsSection .pwt-c-sort button {
    height: 28px !important;
    min-height: 28px !important;
    margin: 0 !important;
    padding: 0 11px !important;
    border: 0 !important;
    border-radius: 7px !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    color: #9A9A9A !important;
    font-size: 0.78rem !important;
    font-weight: 600 !important;
    box-shadow: none !important;
    text-shadow: none !important;
    cursor: pointer !important;
    transition: background-color 0.14s ease, color 0.14s ease;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-sort button:hover,
body #pwtCommentsSection .pwt-c-sort button:hover {
    color: #FFFFFF !important;
    background-color: #1A1A1A !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-sort button.is-active,
body #pwtCommentsSection .pwt-c-sort button.is-active {
    background: #2A2A2A !important;
    background-color: #2A2A2A !important;
    color: #FFFFFF !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-sort button {
    color: #666666 !important;
    background: transparent !important;
    background-color: transparent !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-sort button:hover {
    color: #0F0F0F !important;
    background-color: #E8E8E8 !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-sort button.is-active {
    background: #FFFFFF !important;
    background-color: #FFFFFF !important;
    color: #0F0F0F !important;
}
.pwt-c-auth-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
}
.pwt-c-auth-user {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 0.8rem;
    font-weight: 600;
    color: #B8B8B8;
}
[data-theme="light"] .pwt-c-auth-user {
    color: #4A4A4A;
}
.pwt-c-auth-user img {
    width: 24px;
    height: 24px;
    border-radius: 999px;
    object-fit: cover;
}
.pwt-c-btn,
.pwt-c-btn-primary,
.pwt-c-btn-ghost {
    height: 36px !important;
    min-height: 36px !important;
    margin: 0 !important;
    padding: 0 14px !important;
    border-radius: 999px !important;
    font-size: 0.84rem !important;
    font-weight: 600 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 7px !important;
    background-image: none !important;
    box-shadow: none !important;
    text-shadow: none !important;
    cursor: pointer !important;
    white-space: nowrap !important;
    transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease, opacity 0.14s ease;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-btn-primary,
body #pwtCommentsSection .pwt-c-btn-primary {
    background: #F1F1F1 !important;
    background-color: #F1F1F1 !important;
    border: 1px solid #F1F1F1 !important;
    color: #0F0F0F !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-btn-primary:hover:not(:disabled),
body #pwtCommentsSection .pwt-c-btn-primary:hover:not(:disabled) {
    background: #FFFFFF !important;
    background-color: #FFFFFF !important;
    border-color: #FFFFFF !important;
    color: #0F0F0F !important;
}
body #pwtCommentsSection .pwt-c-btn-primary:disabled {
    opacity: 0.4 !important;
    cursor: not-allowed !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-btn-primary {
    background: #0F0F0F !important;
    background-color: #0F0F0F !important;
    border-color: #0F0F0F !important;
    color: #FFFFFF !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-btn-primary:hover:not(:disabled) {
    background: #262626 !important;
    background-color: #262626 !important;
    color: #FFFFFF !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-btn-ghost,
body #pwtCommentsSection .pwt-c-btn-ghost {
    background: transparent !important;
    background-color: transparent !important;
    border: 1px solid transparent !important;
    color: #C4C4C4 !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-btn-ghost:hover,
body #pwtCommentsSection .pwt-c-btn-ghost:hover {
    background: #222222 !important;
    background-color: #222222 !important;
    color: #FFFFFF !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-btn-ghost {
    background: transparent !important;
    background-color: transparent !important;
    color: #4A4A4A !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-btn-ghost:hover {
    background: #EFEFEF !important;
    background-color: #EFEFEF !important;
    color: #0F0F0F !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-btn,
body #pwtCommentsSection .pwt-c-btn {
    background: transparent !important;
    background-color: transparent !important;
    border: 1px solid #303030 !important;
    color: #E5E5E5 !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-btn:hover,
body #pwtCommentsSection .pwt-c-btn:hover {
    background: #1F1F1F !important;
    background-color: #1F1F1F !important;
    border-color: #525252 !important;
    color: #FFFFFF !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-btn {
    background: transparent !important;
    background-color: transparent !important;
    border-color: #D4D4D4 !important;
    color: #1F1F1F !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-btn:hover {
    background: #F4F4F4 !important;
    background-color: #F4F4F4 !important;
}
.pwt-c-gsi-mount {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0 2px;
    overflow: visible;
    flex: 0 0 auto;
}
.pwt-c-gsi-mount iframe {
    margin: 0 !important;
    max-width: none !important;
    overflow: visible !important;
    background: transparent !important;
    color-scheme: light !important;
}
.pwt-c-signin-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    padding: 14px 16px;
    margin-bottom: 10px;
    border: 1px solid #262626;
    border-radius: 12px;
    background: #141414;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-signin-bar {
    background: #F7F7F7;
    border-color: #E2E2E2;
}
.pwt-c-signin-text {
    font-size: 0.88rem;
    font-weight: 500;
    color: #B8B8B8;
}
[data-theme="light"] .pwt-c-signin-text {
    color: #4A4A4A;
}
.pwt-c-composer {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 20px;
}
.pwt-c-composer[hidden],
.pwt-c-signin-bar[hidden],
html body #pwtCommentsSection [hidden] {
    display: none !important;
}
.pwt-c-avatar {
    width: 38px;
    height: 38px;
    border-radius: 999px;
    object-fit: cover;
    flex: 0 0 38px;
    background: #242424;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #D4D4D4;
    font-size: 0.88rem;
    font-weight: 700;
}
.pwt-c-avatar.is-small {
    width: 28px;
    height: 28px;
    flex: 0 0 28px;
    font-size: 0.72rem;
}
[data-theme="light"] .pwt-c-avatar {
    background: #E5E5E5;
    color: #262626;
}
.pwt-c-composer-body,
.pwt-c-edit-box {
    position: relative;
    flex: 1 1 auto;
    min-width: 0;
}
html[data-theme="dark"] body #pwtCommentsSection textarea.pwt-c-input,
body #pwtCommentsSection textarea.pwt-c-input {
    width: 100% !important;
    min-height: 36px !important;
    max-height: 180px !important;
    margin: 0 !important;
    padding: 8px 0 8px !important;
    border: 0 !important;
    border-top: 0 !important;
    border-left: 0 !important;
    border-right: 0 !important;
    border-bottom: 1px solid #303030 !important;
    border-radius: 0 !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    color: #F5F5F5 !important;
    font-family: "Inter", "Segoe UI", system-ui, -apple-system, "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif !important;
    font-size: 0.92rem !important;
    line-height: 1.45 !important;
    resize: none !important;
    outline: none !important;
    box-shadow: none !important;
    transition: border-color 0.16s ease;
    box-sizing: border-box !important;
    -webkit-appearance: none !important;
    appearance: none !important;
    overflow-y: auto !important;
    scrollbar-width: none !important;
    -ms-overflow-style: none !important;
}
html body #pwtCommentsSection textarea.pwt-c-input::-webkit-scrollbar {
    display: none !important;
    width: 0 !important;
    height: 0 !important;
}
html[data-theme="dark"] body #pwtCommentsSection textarea.pwt-c-input::placeholder,
body #pwtCommentsSection textarea.pwt-c-input::placeholder {
    color: #7D7D7D !important;
}
html[data-theme="dark"] body #pwtCommentsSection textarea.pwt-c-input:focus,
body #pwtCommentsSection textarea.pwt-c-input:focus {
    background: transparent !important;
    background-color: transparent !important;
    border-color: transparent !important;
    border-bottom: 1.5px solid #F1F1F1 !important;
    box-shadow: none !important;
    outline: none !important;
}
html[data-theme="light"] body #pwtCommentsSection textarea.pwt-c-input {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    color: #0F0F0F !important;
    border: 0 !important;
    border-bottom: 1px solid #D0D0D0 !important;
}
html[data-theme="light"] body #pwtCommentsSection textarea.pwt-c-input:focus {
    background: transparent !important;
    background-color: transparent !important;
    border-color: transparent !important;
    border-bottom: 1.5px solid #0F0F0F !important;
    box-shadow: none !important;
    outline: none !important;
}
.pwt-c-composer-actions {
    display: none;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 8px;
}
.pwt-c-composer-actions.is-open {
    display: flex;
}
.pwt-c-char-count {
    margin-right: auto;
    font-size: 0.74rem;
    color: #7D7D7D;
    font-variant-numeric: tabular-nums;
}
.pwt-c-emoji-wrap {
    position: static;
    display: inline-flex;
    align-items: center;
    flex: 0 0 auto;
}
.pwt-c-composer-actions .pwt-c-actions-spacer {
    flex: 1 1 auto;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-emoji-btn,
body #pwtCommentsSection .pwt-c-emoji-btn {
    width: 34px !important;
    height: 34px !important;
    min-height: 34px !important;
    min-width: 34px !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    border-radius: 999px !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    color: #B8B8B8 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-shadow: none !important;
    text-shadow: none !important;
    cursor: pointer !important;
    transition: background-color 0.14s ease, color 0.14s ease !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-emoji-btn:hover,
body #pwtCommentsSection .pwt-c-emoji-btn:hover,
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-emoji-wrap.is-open .pwt-c-emoji-btn,
body #pwtCommentsSection .pwt-c-emoji-wrap.is-open .pwt-c-emoji-btn {
    background: #222222 !important;
    background-color: #222222 !important;
    color: #FFFFFF !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-emoji-btn {
    background: transparent !important;
    background-color: transparent !important;
    color: #555555 !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-emoji-btn:hover,
html[data-theme="light"] body #pwtCommentsSection .pwt-c-emoji-wrap.is-open .pwt-c-emoji-btn {
    background: #EFEFEF !important;
    background-color: #EFEFEF !important;
    color: #0F0F0F !important;
}
.pwt-c-emoji-popover {
    position: absolute;
    top: auto;
    bottom: calc(100% + 10px);
    left: 0;
    width: min(352px, calc(100vw - 44px));
    padding: 10px;
    border: 1px solid #2E2E2E;
    border-radius: 14px;
    background: #141414;
    color: #F1F1F1;
    box-shadow: none !important;
    box-sizing: border-box;
    display: none;
    flex-direction: column;
    gap: 8px;
    z-index: 80;
}
.pwt-c-emoji-wrap.is-open .pwt-c-emoji-popover {
    display: flex;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-emoji-popover {
    background: #FFFFFF;
    border-color: #D4D4D4;
    color: #0F0F0F;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-emoji-search,
body #pwtCommentsSection .pwt-c-emoji-search {
    width: 100% !important;
    height: 34px !important;
    min-height: 34px !important;
    margin: 0 !important;
    padding: 0 11px !important;
    border: 1px solid #2E2E2E !important;
    border-radius: 9px !important;
    background: #0B0B0B !important;
    background-color: #0B0B0B !important;
    background-image: none !important;
    color: #F1F1F1 !important;
    font-family: inherit !important;
    font-size: 0.82rem !important;
    box-shadow: none !important;
    outline: none !important;
    box-sizing: border-box !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-emoji-search::placeholder,
body #pwtCommentsSection .pwt-c-emoji-search::placeholder {
    color: #7D7D7D !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-emoji-search:focus,
body #pwtCommentsSection .pwt-c-emoji-search:focus {
    border-color: #525252 !important;
    outline: none !important;
    box-shadow: none !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-emoji-search {
    background: #F5F5F5 !important;
    background-color: #F5F5F5 !important;
    border-color: #D4D4D4 !important;
    color: #0F0F0F !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-emoji-search:focus {
    border-color: #888888 !important;
}
.pwt-c-emoji-tabs {
    display: grid;
    grid-template-columns: repeat(9, 1fr);
    gap: 2px;
    padding-bottom: 6px;
    border-bottom: 1px solid #262626;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-emoji-tabs {
    border-bottom-color: #E5E5E5;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-emoji-tab,
body #pwtCommentsSection .pwt-c-emoji-tab {
    width: 100% !important;
    min-width: 0 !important;
    height: 30px !important;
    min-height: 30px !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    border-radius: 7px !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    color: #8E8E8E !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-shadow: none !important;
    text-shadow: none !important;
    cursor: pointer !important;
    transition: background-color 0.12s ease, color 0.12s ease !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-emoji-tab:hover,
body #pwtCommentsSection .pwt-c-emoji-tab:hover {
    background: #1F1F1F !important;
    background-color: #1F1F1F !important;
    color: #FFFFFF !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-emoji-tab.is-active,
body #pwtCommentsSection .pwt-c-emoji-tab.is-active {
    background: #2A2A2A !important;
    background-color: #2A2A2A !important;
    color: #FFFFFF !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-emoji-tab {
    background: transparent !important;
    background-color: transparent !important;
    color: #666666 !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-emoji-tab:hover {
    background: #F0F0F0 !important;
    background-color: #F0F0F0 !important;
    color: #0F0F0F !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-emoji-tab.is-active {
    background: #E6E6E6 !important;
    background-color: #E6E6E6 !important;
    color: #0F0F0F !important;
}
.pwt-c-emoji-heading {
    margin: 0;
    padding: 0 2px;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: #8E8E8E;
}
.pwt-c-emoji-grid {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 2px;
    height: 224px;
    max-height: 224px;
    align-content: start;
    overflow-y: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
}
.pwt-c-emoji-grid::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
}
.pwt-c-emoji-empty {
    grid-column: 1 / -1;
    padding: 28px 8px;
    text-align: center;
    font-size: 0.82rem;
    color: #8E8E8E;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-emoji-item,
html[data-theme="light"] body #pwtCommentsSection .pwt-c-emoji-item,
body #pwtCommentsSection .pwt-c-emoji-item {
    width: 100% !important;
    height: 36px !important;
    min-height: 36px !important;
    min-width: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    border-radius: 8px !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    font-family: "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif !important;
    font-size: 1.32rem !important;
    line-height: 1 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    box-shadow: none !important;
    text-shadow: none !important;
    transition: background-color 0.1s ease, transform 0.1s ease !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-emoji-item:hover,
body #pwtCommentsSection .pwt-c-emoji-item:hover {
    background: #242424 !important;
    background-color: #242424 !important;
    transform: scale(1.12);
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-emoji-item:hover {
    background: #EFEFEF !important;
    background-color: #EFEFEF !important;
    transform: scale(1.12);
}
@media (max-width: 640px) {
    .pwt-c-emoji-popover {
        left: -44px;
        width: calc(100vw - 48px);
        max-width: 352px;
    }
    .pwt-c-emoji-grid {
        height: 204px;
        max-height: 204px;
    }
}
.pwt-c-status {
    margin: 0 0 12px;
    font-size: 0.82rem;
    font-weight: 600;
    color: #9A9A9A;
}
.pwt-c-status.is-error {
    color: #EF4444;
}
.pwt-c-status.is-success {
    color: #22C55E;
}
.pwt-c-status:empty {
    display: none;
}
.pwt-c-list {
    display: flex;
    flex-direction: column;
    gap: 18px;
}
.pwt-c-empty {
    padding: 8px 8px 2px;
    text-align: center;
    font-size: 0.86rem;
    color: #8A8A8A;
}
.pwt-c-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
}
.pwt-c-main {
    flex: 1 1 auto;
    min-width: 0;
}
.pwt-c-meta {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 7px;
    margin-bottom: 3px;
}
.pwt-c-author {
    font-size: 0.84rem;
    font-weight: 700;
    color: #F5F5F5;
}
[data-theme="light"] .pwt-c-author {
    color: #0F0F0F;
}
.pwt-c-time {
    font-size: 0.75rem;
    font-weight: 500;
    color: #8A8A8A;
}
.pwt-c-text {
    margin: 0;
    font-family: "Inter", "Segoe UI", system-ui, -apple-system, "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif;
    font-size: 0.92rem;
    line-height: 1.48;
    color: #E5E5E5;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}
[data-theme="light"] .pwt-c-text {
    color: #1F1F1F;
}
.pwt-c-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 6px;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-act,
body #pwtCommentsSection .pwt-c-act {
    height: 30px !important;
    min-height: 30px !important;
    margin: 0 !important;
    padding: 0 9px !important;
    border: 0 !important;
    border-radius: 999px !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    color: #9E9E9E !important;
    font-size: 0.78rem !important;
    font-weight: 400 !important;
    display: inline-flex !important;
    align-items: center !important;
    gap: 5px !important;
    box-shadow: none !important;
    text-shadow: none !important;
    cursor: pointer !important;
    font-variant-numeric: tabular-nums;
    transition: background-color 0.12s ease, color 0.12s ease;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-act:hover,
body #pwtCommentsSection .pwt-c-act:hover {
    background: #222222 !important;
    background-color: #222222 !important;
    color: #FFFFFF !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-act.is-active,
body #pwtCommentsSection .pwt-c-act.is-active {
    color: #FFFFFF !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-act.is-danger:hover,
body #pwtCommentsSection .pwt-c-act.is-danger:hover {
    background: rgba(239, 68, 68, 0.14) !important;
    background-color: rgba(239, 68, 68, 0.14) !important;
    color: #FCA5A5 !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-act {
    background: transparent !important;
    background-color: transparent !important;
    color: #555555 !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-act:hover {
    background: #EFEFEF !important;
    background-color: #EFEFEF !important;
    color: #0F0F0F !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-act.is-active {
    color: #0F0F0F !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-act.is-danger:hover {
    background: #FEF2F2 !important;
    background-color: #FEF2F2 !important;
    color: #DC2626 !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-replies-toggle,
body #pwtCommentsSection .pwt-c-replies-toggle {
    height: 30px !important;
    min-height: 30px !important;
    margin: 4px 0 0 !important;
    padding: 0 10px !important;
    border: 0 !important;
    border-radius: 999px !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    color: #60A5FA !important;
    font-size: 0.8rem !important;
    font-weight: 700 !important;
    display: inline-flex !important;
    align-items: center !important;
    gap: 5px !important;
    box-shadow: none !important;
    cursor: pointer !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-replies-toggle:hover,
body #pwtCommentsSection .pwt-c-replies-toggle:hover {
    background: rgba(59, 130, 246, 0.12) !important;
    background-color: rgba(59, 130, 246, 0.12) !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-replies-toggle {
    background: transparent !important;
    background-color: transparent !important;
    color: #2563EB !important;
}
.pwt-c-replies {
    display: flex;
    flex-direction: column;
    gap: 14px;
    margin-top: 10px;
    padding-left: 2px;
}
.pwt-c-reply-box {
    margin-top: 10px;
}
/* 3-dot comment menu (Edit / Delete) */
.pwt-c-menu-wrap {
    position: relative;
    flex: 0 0 auto;
    align-self: flex-start;
    margin-left: 4px;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-menu-btn,
body #pwtCommentsSection .pwt-c-menu-btn {
    width: 32px !important;
    height: 32px !important;
    min-width: 32px !important;
    min-height: 32px !important;
    margin: -4px -6px 0 0 !important;
    padding: 0 !important;
    border: 0 !important;
    border-radius: 999px !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    color: #9E9E9E !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    box-shadow: none !important;
    text-shadow: none !important;
    transition: background-color 0.12s ease, color 0.12s ease !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-menu-btn:hover,
body #pwtCommentsSection .pwt-c-menu-btn:hover,
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-menu-wrap.is-open .pwt-c-menu-btn,
body #pwtCommentsSection .pwt-c-menu-wrap.is-open .pwt-c-menu-btn {
    background: #222222 !important;
    background-color: #222222 !important;
    color: #FFFFFF !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-menu-btn {
    background: transparent !important;
    background-color: transparent !important;
    color: #666666 !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-menu-btn:hover,
html[data-theme="light"] body #pwtCommentsSection .pwt-c-menu-wrap.is-open .pwt-c-menu-btn {
    background: #EFEFEF !important;
    background-color: #EFEFEF !important;
    color: #0F0F0F !important;
}
.pwt-c-menu-pop {
    position: absolute;
    top: calc(100% + 4px);
    right: 0;
    min-width: 148px;
    padding: 6px;
    border: 1px solid #2E2E2E;
    border-radius: 12px;
    background: #141414;
    color: #F1F1F1;
    box-shadow: none !important;
    display: none;
    flex-direction: column;
    gap: 2px;
    box-sizing: border-box;
    z-index: 70;
}
.pwt-c-menu-wrap.is-open .pwt-c-menu-pop {
    display: flex;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-menu-pop {
    background: #FFFFFF;
    border-color: #D4D4D4;
    color: #0F0F0F;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-menu-item,
body #pwtCommentsSection .pwt-c-menu-item {
    width: 100% !important;
    height: 36px !important;
    min-height: 36px !important;
    margin: 0 !important;
    padding: 0 12px !important;
    border: 0 !important;
    border-radius: 8px !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    color: #E5E5E5 !important;
    font-size: 0.86rem !important;
    font-weight: 400 !important;
    display: flex !important;
    align-items: center !important;
    gap: 10px !important;
    text-align: left !important;
    cursor: pointer !important;
    box-shadow: none !important;
    text-shadow: none !important;
    white-space: nowrap !important;
    transition: background-color 0.12s ease, color 0.12s ease !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-menu-item:hover,
body #pwtCommentsSection .pwt-c-menu-item:hover {
    background: #222222 !important;
    background-color: #222222 !important;
    color: #FFFFFF !important;
}
html[data-theme="dark"] body #pwtCommentsSection .pwt-c-menu-item.is-danger:hover,
body #pwtCommentsSection .pwt-c-menu-item.is-danger:hover {
    background: rgba(239, 68, 68, 0.14) !important;
    background-color: rgba(239, 68, 68, 0.14) !important;
    color: #FCA5A5 !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-menu-item {
    background: transparent !important;
    background-color: transparent !important;
    color: #1F1F1F !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-menu-item:hover {
    background: #F2F2F2 !important;
    background-color: #F2F2F2 !important;
    color: #0F0F0F !important;
}
html[data-theme="light"] body #pwtCommentsSection .pwt-c-menu-item.is-danger:hover {
    background: #FEF2F2 !important;
    background-color: #FEF2F2 !important;
    color: #DC2626 !important;
}
/* Header account menu (shown only when signed in) */
html body .headline-bar .tools-group > #pwtHeaderAccount,
#pwtHeaderAccount {
    position: relative;
    display: inline-flex !important;
    align-items: center !important;
    flex: 0 0 auto !important;
    margin: 0 !important;
    padding: 0 !important;
    z-index: 60;
}
html[data-theme="dark"] body #pwtHeaderAccount .pwt-ha-trigger,
body #pwtHeaderAccount .pwt-ha-trigger {
    box-sizing: border-box !important;
    height: 42px !important;
    min-height: 42px !important;
    margin: 0 !important;
    padding: 4px 12px 4px 4px !important;
    border: 1px solid #2E2E2E !important;
    border-radius: 999px !important;
    background: #141414 !important;
    background-color: #141414 !important;
    background-image: none !important;
    color: #F1F1F1 !important;
    font-family: inherit !important;
    font-size: 0.84rem !important;
    font-weight: 600 !important;
    display: inline-flex !important;
    align-items: center !important;
    gap: 8px !important;
    cursor: pointer !important;
    box-shadow: none !important;
    text-shadow: none !important;
    white-space: nowrap !important;
    transition: background-color 0.14s ease, border-color 0.14s ease !important;
}
html[data-theme="dark"] body #pwtHeaderAccount .pwt-ha-trigger:hover,
body #pwtHeaderAccount .pwt-ha-trigger:hover,
html[data-theme="dark"] body #pwtHeaderAccount.is-open .pwt-ha-trigger,
body #pwtHeaderAccount.is-open .pwt-ha-trigger {
    background: #1F1F1F !important;
    background-color: #1F1F1F !important;
    border-color: #4A4A4A !important;
}
html[data-theme="light"] body #pwtHeaderAccount .pwt-ha-trigger {
    background: #FFFFFF !important;
    background-color: #FFFFFF !important;
    border-color: #D4D4D4 !important;
    color: #0F0F0F !important;
}
html[data-theme="light"] body #pwtHeaderAccount .pwt-ha-trigger:hover,
html[data-theme="light"] body #pwtHeaderAccount.is-open .pwt-ha-trigger {
    background: #F4F4F4 !important;
    background-color: #F4F4F4 !important;
    border-color: #999999 !important;
}
#pwtHeaderAccount .pwt-ha-avatar {
    width: 32px;
    height: 32px;
    border-radius: 999px;
    object-fit: cover;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #2A2A2A;
    color: #F1F1F1;
    font-size: 0.8rem;
    font-weight: 700;
    flex: 0 0 32px;
}
html[data-theme="light"] body #pwtHeaderAccount .pwt-ha-avatar {
    background: #E5E5E5;
    color: #1F1F1F;
}
#pwtHeaderAccount .pwt-ha-name {
    max-width: 130px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
#pwtHeaderAccount .pwt-ha-menu {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    min-width: 220px;
    padding: 8px;
    border: 1px solid #2E2E2E;
    border-radius: 12px;
    background: #141414;
    color: #F1F1F1;
    box-shadow: none !important;
    display: none;
    flex-direction: column;
    gap: 8px;
    box-sizing: border-box;
    z-index: 999;
}
#pwtHeaderAccount.is-open .pwt-ha-menu {
    display: flex;
}
html[data-theme="light"] body #pwtHeaderAccount .pwt-ha-menu {
    background: #FFFFFF;
    border-color: #D4D4D4;
    color: #0F0F0F;
}
#pwtHeaderAccount .pwt-ha-profile {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 6px 8px;
    border-bottom: 1px solid #262626;
}
html[data-theme="light"] body #pwtHeaderAccount .pwt-ha-profile {
    border-bottom-color: #E5E5E5;
}
#pwtHeaderAccount .pwt-ha-profile .pwt-ha-avatar {
    width: 34px;
    height: 34px;
    flex: 0 0 34px;
}
#pwtHeaderAccount .pwt-ha-info {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
}
#pwtHeaderAccount .pwt-ha-full-name {
    font-size: 0.86rem;
    font-weight: 700;
    color: inherit;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
#pwtHeaderAccount .pwt-ha-email {
    font-size: 0.74rem;
    color: #8E8E8E;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
html[data-theme="dark"] body #pwtHeaderAccount .pwt-ha-signout,
body #pwtHeaderAccount .pwt-ha-signout {
    width: 100% !important;
    height: 36px !important;
    min-height: 36px !important;
    margin: 0 !important;
    padding: 0 10px !important;
    border: 0 !important;
    border-radius: 8px !important;
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    color: #E5E5E5 !important;
    font-size: 0.84rem !important;
    font-weight: 600 !important;
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    cursor: pointer !important;
    box-shadow: none !important;
    text-shadow: none !important;
    transition: background-color 0.12s ease, color 0.12s ease !important;
}
html[data-theme="dark"] body #pwtHeaderAccount .pwt-ha-signout:hover,
body #pwtHeaderAccount .pwt-ha-signout:hover {
    background: rgba(239, 68, 68, 0.14) !important;
    background-color: rgba(239, 68, 68, 0.14) !important;
    color: #FCA5A5 !important;
}
html[data-theme="light"] body #pwtHeaderAccount .pwt-ha-signout {
    background: transparent !important;
    background-color: transparent !important;
    color: #1F1F1F !important;
}
html[data-theme="light"] body #pwtHeaderAccount .pwt-ha-signout:hover {
    background: #FEF2F2 !important;
    background-color: #FEF2F2 !important;
    color: #DC2626 !important;
}
@media (max-width: 640px) {
    html body .headline-bar .tools-group {
        position: relative !important;
    }
    html body .headline-bar .tools-group > #pwtHeaderAccount,
    #pwtHeaderAccount {
        position: static !important;
    }
    #pwtHeaderAccount .pwt-ha-menu {
        top: calc(100% + 8px) !important;
        right: 0 !important;
        left: auto !important;
        max-width: calc(100vw - 20px) !important;
    }
    html[data-theme="dark"] body #pwtHeaderAccount .pwt-ha-trigger,
    html[data-theme="light"] body #pwtHeaderAccount .pwt-ha-trigger,
    body #pwtHeaderAccount .pwt-ha-trigger {
        box-sizing: border-box !important;
        width: 42px !important;
        height: 42px !important;
        min-height: 42px !important;
        padding: 4px !important;
        justify-content: center !important;
        gap: 0 !important;
    }
    #pwtHeaderAccount .pwt-ha-name {
        display: none !important;
    }
}
@media (max-width: 640px) {
    html body:not(.home-page) main.app > #pwtCommentsSection,
    html[data-theme="dark"] body #pwtCommentsSection,
    html[data-theme="light"] body #pwtCommentsSection {
        order: 7 !important;
        width: calc(100% - 20px) !important;
        max-width: calc(100% - 20px) !important;
        margin: 10px 10px 0 10px !important;
        padding: 14px !important;
        border-radius: 14px !important;
        box-sizing: border-box !important;
    }
    .pwt-c-avatar {
        width: 32px;
        height: 32px;
        flex: 0 0 32px;
    }
    .pwt-c-head {
        flex-wrap: nowrap;
        margin-bottom: 14px;
    }
    .pwt-c-head-left {
        width: 100%;
        justify-content: space-between;
        flex-wrap: nowrap;
        gap: 10px;
    }
    .pwt-c-auth-pill:empty {
        display: none;
    }
    .pwt-c-signin-bar {
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 12px;
        padding: 16px 14px;
    }
    .pwt-c-signin-text {
        font-size: 0.83rem;
        line-height: 1.4;
        text-wrap: balance;
    }
    .pwt-c-gsi-mount {
        width: 100%;
        padding: 0;
        display: flex;
        justify-content: center;
    }
}
/* Flat monochrome confirm modal */
#pwtConfirmOverlay {
    position: fixed;
    inset: 0;
    z-index: 10000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(0, 0, 0, 0.62);
    box-sizing: border-box;
}
html[data-theme="light"] #pwtConfirmOverlay {
    background: rgba(0, 0, 0, 0.34);
}
#pwtConfirmOverlay[hidden] {
    display: none !important;
}
#pwtConfirmOverlay .pwt-cm-dialog {
    width: 100%;
    max-width: 360px;
    padding: 20px;
    border: 1px solid #2E2E2E;
    border-radius: 14px;
    background: #141414;
    color: #F1F1F1;
    box-shadow: none !important;
    box-sizing: border-box;
    font-family: inherit;
}
html[data-theme="light"] #pwtConfirmOverlay .pwt-cm-dialog {
    background: #FFFFFF;
    border-color: #D4D4D4;
    color: #0F0F0F;
}
#pwtConfirmOverlay .pwt-cm-title {
    margin: 0 0 6px;
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.3;
    color: inherit;
}
#pwtConfirmOverlay .pwt-cm-text {
    margin: 0 0 18px;
    font-size: 0.86rem;
    line-height: 1.45;
    color: #9A9A9A;
}
html[data-theme="light"] #pwtConfirmOverlay .pwt-cm-text {
    color: #555555;
}
#pwtConfirmOverlay .pwt-cm-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
}
html[data-theme="dark"] body #pwtConfirmOverlay .pwt-cm-btn,
body #pwtConfirmOverlay .pwt-cm-btn {
    height: 36px !important;
    min-height: 36px !important;
    margin: 0 !important;
    padding: 0 15px !important;
    border-radius: 999px !important;
    font-size: 0.84rem !important;
    font-weight: 600 !important;
    background-image: none !important;
    box-shadow: none !important;
    text-shadow: none !important;
    cursor: pointer !important;
    transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease !important;
}
html[data-theme="dark"] body #pwtConfirmOverlay .pwt-cm-cancel,
body #pwtConfirmOverlay .pwt-cm-cancel {
    background: transparent !important;
    background-color: transparent !important;
    border: 1px solid #303030 !important;
    color: #D4D4D4 !important;
}
html[data-theme="dark"] body #pwtConfirmOverlay .pwt-cm-cancel:hover,
body #pwtConfirmOverlay .pwt-cm-cancel:hover {
    background: #222222 !important;
    background-color: #222222 !important;
    border-color: #4A4A4A !important;
    color: #FFFFFF !important;
}
html[data-theme="light"] body #pwtConfirmOverlay .pwt-cm-cancel {
    background: transparent !important;
    background-color: transparent !important;
    border: 1px solid #D4D4D4 !important;
    color: #262626 !important;
}
html[data-theme="light"] body #pwtConfirmOverlay .pwt-cm-cancel:hover {
    background: #F2F2F2 !important;
    background-color: #F2F2F2 !important;
    border-color: #A3A3A3 !important;
}
html[data-theme="dark"] body #pwtConfirmOverlay .pwt-cm-confirm,
body #pwtConfirmOverlay .pwt-cm-confirm {
    background: rgba(239, 68, 68, 0.16) !important;
    background-color: rgba(239, 68, 68, 0.16) !important;
    border: 1px solid rgba(239, 68, 68, 0.45) !important;
    color: #FCA5A5 !important;
}
html[data-theme="dark"] body #pwtConfirmOverlay .pwt-cm-confirm:hover,
body #pwtConfirmOverlay .pwt-cm-confirm:hover {
    background: rgba(239, 68, 68, 0.26) !important;
    background-color: rgba(239, 68, 68, 0.26) !important;
    border-color: rgba(239, 68, 68, 0.65) !important;
    color: #FEE2E2 !important;
}
html[data-theme="light"] body #pwtConfirmOverlay .pwt-cm-confirm {
    background: #FEF2F2 !important;
    background-color: #FEF2F2 !important;
    border: 1px solid #FCA5A5 !important;
    color: #DC2626 !important;
}
html[data-theme="light"] body #pwtConfirmOverlay .pwt-cm-confirm:hover {
    background: #FEE2E2 !important;
    background-color: #FEE2E2 !important;
    border-color: #EF4444 !important;
    color: #B91C1C !important;
}
`;
        document.head.appendChild(style);
    }

    const section = document.createElement("section");
    section.id = "pwtCommentsSection";
    section.setAttribute("aria-label", "Comments");
    section.innerHTML = `
        <div class="pwt-c-head">
            <div class="pwt-c-head-left">
                <h2 id="pwtCCount" class="pwt-c-title">Comments</h2>
                <div class="pwt-c-sort" role="group" aria-label="Sort comments">
                    <button type="button" data-c-sort="top" class="is-active">Top</button>
                    <button type="button" data-c-sort="newest">Newest</button>
                </div>
            </div>
            <div id="pwtCAuthHeader" class="pwt-c-auth-pill"></div>
        </div>
        <div id="pwtCSignInBar" class="pwt-c-signin-bar">
            <span class="pwt-c-signin-text">Sign in with Google to comment, reply, and like.</span>
            <div id="pwtCGsiMount" class="pwt-c-gsi-mount"></div>
            <button id="pwtCSignInBtn" type="button" class="pwt-c-btn-primary" hidden>
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.35 11.1h-9.18v2.73h5.51c-.24 1.27-.96 2.34-2.04 3.06v2.54h3.3c1.93-1.78 3.04-4.4 3.04-7.5 0-.55-.05-1.08-.13-1.6z"/><path d="M12.17 22c2.75 0 5.06-.91 6.75-2.47l-3.3-2.54c-.91.61-2.08.98-3.45.98-2.65 0-4.9-1.79-5.7-4.2H3.06v2.62C4.74 19.72 8.19 22 12.17 22z"/><path d="M6.47 13.77c-.2-.61-.32-1.26-.32-1.93s.12-1.32.32-1.93V7.29H3.06C2.38 8.65 2 10.2 2 11.84s.38 3.19 1.06 4.55l3.41-2.62z"/><path d="M12.17 5.71c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.22 2.68 14.92 1.68 12.17 1.68c-3.98 0-7.43 2.28-9.11 5.61l3.41 2.62c.8-2.41 3.05-4.2 5.7-4.2z"/></svg>
                <span>Sign in with Google</span>
            </button>
        </div>
        <div id="pwtCComposer" class="pwt-c-composer" hidden>
            <div id="pwtCMyAvatar" class="pwt-c-avatar"></div>
            <div class="pwt-c-composer-body">
                <textarea id="pwtCInput" class="pwt-c-input" rows="1" maxlength="1000" placeholder="Add a comment..."></textarea>
                <div id="pwtCComposerActions" class="pwt-c-composer-actions">
                    <span id="pwtCCharCount" class="pwt-c-char-count">0 / 1000</span>
                    <button id="pwtCCancelBtn" type="button" class="pwt-c-btn-ghost">Cancel</button>
                    <button id="pwtCSubmitBtn" type="button" class="pwt-c-btn-primary" disabled>Comment</button>
                </div>
            </div>
        </div>
        <p id="pwtCStatus" class="pwt-c-status" aria-live="polite"></p>
        <div id="pwtCList" class="pwt-c-list"><div class="pwt-c-empty">Loading comments...</div></div>
    `;

    // Insert after FAQ / mobile-about, before footer
    const footer = mainApp.querySelector(".tools-footer, footer");
    if (footer && footer.parentElement === mainApp) {
        mainApp.insertBefore(section, footer);
    } else {
        mainApp.appendChild(section);
    }

    const els = {
        count: section.querySelector("#pwtCCount"),
        authHeader: section.querySelector("#pwtCAuthHeader"),
        signInBar: section.querySelector("#pwtCSignInBar"),
        gsiMount: section.querySelector("#pwtCGsiMount"),
        signInBtn: section.querySelector("#pwtCSignInBtn"),
        composer: section.querySelector("#pwtCComposer"),
        myAvatar: section.querySelector("#pwtCMyAvatar"),
        input: section.querySelector("#pwtCInput"),
        composerActions: section.querySelector("#pwtCComposerActions"),
        charCount: section.querySelector("#pwtCCharCount"),
        cancelBtn: section.querySelector("#pwtCCancelBtn"),
        submitBtn: section.querySelector("#pwtCSubmitBtn"),
        status: section.querySelector("#pwtCStatus"),
        list: section.querySelector("#pwtCList"),
        sortBtns: Array.from(section.querySelectorAll("[data-c-sort]"))
    };

    let fb = null;
    let gsiReady = false;
    let gsiInitialized = false;
    let currentUser = null;
    let sortMode = "top";
    let allComments = [];
    const repliesByParent = new Map();
    const loadingReplies = new Set();
    const openReplies = new Set();
    const replyUnsubs = new Map();
    let commentsUnsub = null;
    let statusTimer = null;
    const COOLDOWN_MS = 15000;
    const LAST_POST_KEY = "pwt_last_comment_at_v1";
    const LINK_BLOCK_RE = /(https?:\/\/|ftp:\/\/|www\.|t\.me\/|wa\.me\/|bit\.ly\/|tinyurl\.com\/|goo\.gl\/|is\.gd\/|linktr\.ee\/|discord\.gg\/|discord\.com\/invite|[a-z0-9-]+\.(com|net|org|io|co|ru|cn|xyz|top|vip|shop|click|link|info|biz|tk|ml|ga|cf|site|online|store|live|app|dev)(\/|$|\s|\?|:)|[a-z0-9-]+\.in(\/|$|\?))/i;
    const EXCESS_REPEAT_RE = /(.)\1{14,}/;

    function getCooldownRemainingSec() {
        try {
            const last = Number(localStorage.getItem(LAST_POST_KEY)) || 0;
            const rem = COOLDOWN_MS - (Date.now() - last);
            return rem > 0 ? Math.ceil(rem / 1000) : 0;
        } catch (_) {
            return 0;
        }
    }

    function markCommentPostedNow() {
        try {
            localStorage.setItem(LAST_POST_KEY, String(Date.now()));
        } catch (_) {}
    }

    function validateCommentText(text, checkCooldown = true) {
        if (!text || text.length < 1) return "Please write a comment first.";
        if (text.length > 1000) return "Comments must be 1000 characters or fewer.";
        if (LINK_BLOCK_RE.test(text)) return "Links are not allowed in comments.";
        if (EXCESS_REPEAT_RE.test(text)) return "Please avoid repeating the same character.";
        if (checkCooldown) {
            const waitSec = getCooldownRemainingSec();
            if (waitSec > 0) return `Please wait ${waitSec}s before posting again.`;
        }
        return "";
    }

    function getPageTitle() {
        const h1 = document.querySelector("h1");
        if (h1 && h1.textContent.trim()) return h1.textContent.trim().slice(0, 120);
        return (document.title || PAGE_KEY).split(/[|\-–—]/)[0].trim().slice(0, 120) || PAGE_KEY;
    }

    function makeReadableId(name) {
        const d = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        const datePart = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}`;
        const safeName = String(name || "User").trim().replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 18) || "User";
        const rand = Math.random().toString(36).slice(2, 6);
        return `${datePart}_${safeName}_${rand}`;
    }

    function getCommentDocRef(item) {
        if (item.parentId) {
            return fb.doc(fb.db, "pages", PAGE_KEY, "comments", item.parentId, "replies", item.id);
        }
        return fb.doc(fb.db, "pages", PAGE_KEY, "comments", item.id);
    }

    async function ensurePageDoc() {
        if (!fb) return;
        await fb.setDoc(fb.doc(fb.db, "pages", PAGE_KEY), {
            page: PAGE_KEY,
            title: getPageTitle(),
            updatedAt: fb.serverTimestamp()
        }, { merge: true });
    }

    function getCommentKey(item) {
        return `${item.parentId || "root"}:${item.id}`;
    }

    function updateReactionButtonsInPlace(item) {
        const key = getCommentKey(item);
        const nodes = els.list.querySelectorAll(".pwt-c-item");
        let targetEl = null;
        for (const n of nodes) {
            if (n.getAttribute("data-pwt-ckey") === key) {
                targetEl = n;
                break;
            }
        }
        if (!targetEl) return false;
        const likedBy = Array.isArray(item.likedBy) ? item.likedBy : [];
        const dislikedBy = Array.isArray(item.dislikedBy) ? item.dislikedBy : [];
        const iLiked = Boolean(currentUser && likedBy.includes(currentUser.uid));
        const iDisliked = Boolean(currentUser && dislikedBy.includes(currentUser.uid));
        const likeBtn = targetEl.querySelector(":scope > .pwt-c-main > .pwt-c-actions > [data-pwt-like]");
        const dislikeBtn = targetEl.querySelector(":scope > .pwt-c-main > .pwt-c-actions > [data-pwt-dislike]");
        if (likeBtn) {
            likeBtn.classList.toggle("is-active", iLiked);
            likeBtn.innerHTML = svgIcon('<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>', iLiked) + (likedBy.length ? `<span>${likedBy.length}</span>` : "");
        }
        if (dislikeBtn) {
            dislikeBtn.classList.toggle("is-active", iDisliked);
            dislikeBtn.innerHTML = svgIcon('<path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>', iDisliked);
        }
        return true;
    }

    function updateTotalCount() {
        const replySum = allComments.reduce((sum, c) => {
            const loaded = repliesByParent.get(c.id);
            return sum + (Array.isArray(loaded) ? loaded.length : Math.max(0, Number(c.replyCount) || 0));
        }, 0);
        const total = allComments.length + replySum;
        els.count.textContent = total === 1 ? "1 Comment" : `${total} Comments`;
    }

    function hasActiveDraftEditor() {
        return Boolean(els.list.querySelector(".pwt-c-reply-box, .pwt-c-edit-box"));
    }

    function patchOrRenderList() {
        if (hasActiveDraftEditor()) {
            updateTotalCount();
            allComments.forEach((c) => updateReactionButtonsInPlace(c));
            repliesByParent.forEach((kids) => {
                if (Array.isArray(kids)) kids.forEach((r) => updateReactionButtonsInPlace(r));
            });
            return;
        }
        renderList();
    }

    function unsubscribeReplies(parentId) {
        const unsub = replyUnsubs.get(parentId);
        if (typeof unsub === "function") {
            try { unsub(); } catch (_) {}
        }
        replyUnsubs.delete(parentId);
    }

    function unsubscribeAll() {
        if (typeof commentsUnsub === "function") {
            try { commentsUnsub(); } catch (_) {}
            commentsUnsub = null;
        }
        replyUnsubs.forEach((unsub) => {
            try { unsub(); } catch (_) {}
        });
        replyUnsubs.clear();
    }

    function subscribeReplies(parentId) {
        if (!fb || !parentId) return;
        if (replyUnsubs.has(parentId)) return;
        if (!repliesByParent.has(parentId)) {
            loadingReplies.add(parentId);
            patchOrRenderList();
        }
        const getMs = (c) => (c.createdAt && typeof c.createdAt.toMillis === "function" ? c.createdAt.toMillis() : 0);
        const unsub = fb.onSnapshot(
            fb.collection(fb.db, "pages", PAGE_KEY, "comments", parentId, "replies"),
            (snap) => {
                const list = snap.docs
                    .map((d) => ({ id: d.id, parentId, ...d.data() }))
                    .sort((a, b) => getMs(a) - getMs(b));
                repliesByParent.set(parentId, list);
                const parent = allComments.find((c) => c.id === parentId);
                if (parent) parent.replyCount = list.length;
                loadingReplies.delete(parentId);
                patchOrRenderList();
            },
            (err) => {
                loadingReplies.delete(parentId);
                unsubscribeReplies(parentId);
                setStatus(err.message || "Could not load replies.", "error");
                patchOrRenderList();
            }
        );
        replyUnsubs.set(parentId, unsub);
    }

    async function loadReplies(parentId, force = false) {
        if (!fb || !parentId) return;
        if (force) unsubscribeReplies(parentId);
        if (openReplies.has(parentId)) {
            subscribeReplies(parentId);
            return;
        }
        if (!force && repliesByParent.has(parentId)) return;
        loadingReplies.add(parentId);
        patchOrRenderList();
        try {
            const snap = await fb.getDocs(fb.collection(fb.db, "pages", PAGE_KEY, "comments", parentId, "replies"));
            const getMs = (c) => (c.createdAt && typeof c.createdAt.toMillis === "function" ? c.createdAt.toMillis() : 0);
            const list = snap.docs.map((d) => ({ id: d.id, parentId, ...d.data() })).sort((a, b) => getMs(a) - getMs(b));
            repliesByParent.set(parentId, list);
            const parent = allComments.find((c) => c.id === parentId);
            if (parent) parent.replyCount = list.length;
        } catch (err) {
            setStatus(err.message || "Could not load replies.", "error");
        } finally {
            loadingReplies.delete(parentId);
            patchOrRenderList();
        }
    }

    function setStatus(msg, mode = "") {
        if (statusTimer) { clearTimeout(statusTimer); statusTimer = null; }
        els.status.textContent = msg || "";
        els.status.className = "pwt-c-status" + (mode ? ` is-${mode}` : "");
        if (msg && mode === "success") {
            statusTimer = setTimeout(() => setStatus(""), 2800);
        }
    }

    function openConfirmModal({ title, message, confirmLabel = "Delete" }) {
        return new Promise((resolve) => {
            const old = document.getElementById("pwtConfirmOverlay");
            if (old) old.remove();

            const overlay = document.createElement("div");
            overlay.id = "pwtConfirmOverlay";
            overlay.setAttribute("role", "alertdialog");
            overlay.setAttribute("aria-modal", "true");
            overlay.setAttribute("aria-labelledby", "pwtCmTitle");
            overlay.setAttribute("aria-describedby", "pwtCmText");

            const dialog = document.createElement("div");
            dialog.className = "pwt-cm-dialog";

            const h = document.createElement("h3");
            h.id = "pwtCmTitle";
            h.className = "pwt-cm-title";
            h.textContent = title || "Confirm";

            const p = document.createElement("p");
            p.id = "pwtCmText";
            p.className = "pwt-cm-text";
            p.textContent = message || "Are you sure?";

            const actions = document.createElement("div");
            actions.className = "pwt-cm-actions";

            const cancelBtn = document.createElement("button");
            cancelBtn.type = "button";
            cancelBtn.className = "pwt-cm-btn pwt-cm-cancel";
            cancelBtn.textContent = "Cancel";

            const confirmBtn = document.createElement("button");
            confirmBtn.type = "button";
            confirmBtn.className = "pwt-cm-btn pwt-cm-confirm";
            confirmBtn.textContent = confirmLabel;

            const prevFocus = document.activeElement;
            let settled = false;
            const finish = (result) => {
                if (settled) return;
                settled = true;
                document.removeEventListener("keydown", onKey);
                overlay.remove();
                if (prevFocus && typeof prevFocus.focus === "function") {
                    try { prevFocus.focus(); } catch (_) {}
                }
                resolve(result);
            };
            const onKey = (e) => {
                if (e.key === "Escape") {
                    e.preventDefault();
                    finish(false);
                }
            };

            cancelBtn.addEventListener("click", () => finish(false));
            confirmBtn.addEventListener("click", () => finish(true));
            overlay.addEventListener("click", (e) => {
                if (e.target === overlay) finish(false);
            });
            document.addEventListener("keydown", onKey);

            actions.appendChild(cancelBtn);
            actions.appendChild(confirmBtn);
            dialog.appendChild(h);
            dialog.appendChild(p);
            dialog.appendChild(actions);
            overlay.appendChild(dialog);
            document.body.appendChild(overlay);
            cancelBtn.focus();
        });
    }

    function autoResize(ta) {
        ta.style.height = "auto";
        ta.style.height = Math.min(180, ta.scrollHeight + 2) + "px";
    }

    const RECENT_EMOJI_KEY = "pwt_recent_emojis_v1";
    const DEFAULT_RECENT_EMOJIS = ["👍", "❤️", "😂", "🔥", "👏", "😍", "🙏", "🎉", "😊", "💯", "✨", "🚀", "😮", "😢", "👌", "⭐", "😀", "🤣", "🥰", "😎", "🤔", "🤩", "😭", "🙌"];
    const EMOJI_CATEGORIES = [
        { id: "recent", label: "Recent", icon: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>' },
        { id: "people", label: "People", icon: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.4 1.8 3.5 1.8 3.5-1.8 3.5-1.8"/><line x1="9.5" x2="9.51" y1="9.5" y2="9.5"/><line x1="14.5" x2="14.51" y1="9.5" y2="9.5"/>' },
        { id: "nature", label: "Nature", icon: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>' },
        { id: "food", label: "Food", icon: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8Z"/><line x1="6" x2="6" y1="1" y2="4"/><line x1="10" x2="10" y1="1" y2="4"/><line x1="14" x2="14" y1="1" y2="4"/>' },
        { id: "activities", label: "Activities", icon: '<circle cx="12" cy="12" r="9"/><path d="M4.9 4.9c4.5 2.5 9.7 2.5 14.2 0"/><path d="M4.9 19.1c4.5-2.5 9.7-2.5 14.2 0"/><line x1="12" x2="12" y1="3" y2="21"/>' },
        { id: "travel", label: "Travel", icon: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>' },
        { id: "objects", label: "Objects", icon: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>' },
        { id: "symbols", label: "Symbols", icon: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>' },
        { id: "flags", label: "Flags", icon: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>' }
    ];

    const selfScript = Array.from(document.scripts).find((s) => /comments\.js/i.test(s.src || ""));
    const EMOJI_DATA_URL = selfScript && selfScript.src
        ? new URL("emojis-data.js?v=1", selfScript.src).href
        : "emojis-data.js?v=1";
    let emojiDataPromise = null;
    let emojiFlatCache = null;

    function ensureNotoEmojiFont() {
        if (document.getElementById("pwt-noto-emoji-font")) return;
        const link = document.createElement("link");
        link.id = "pwt-noto-emoji-font";
        link.rel = "stylesheet";
        link.href = "https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=swap";
        document.head.appendChild(link);
    }

    function ensureEmojiData() {
        ensureNotoEmojiFont();
        if (window.PWT_EMOJI_DATA) return Promise.resolve(window.PWT_EMOJI_DATA);
        if (emojiDataPromise) return emojiDataPromise;
        emojiDataPromise = new Promise((resolve, reject) => {
            let s = document.getElementById("pwt-emoji-data-script");
            if (!s) {
                s = document.createElement("script");
                s.id = "pwt-emoji-data-script";
                s.src = EMOJI_DATA_URL;
                s.async = true;
                s.onload = () => resolve(window.PWT_EMOJI_DATA || {});
                s.onerror = () => {
                    emojiDataPromise = null;
                    reject(new Error("Could not load emojis."));
                };
                document.head.appendChild(s);
            } else {
                s.addEventListener("load", () => resolve(window.PWT_EMOJI_DATA || {}), { once: true });
                s.addEventListener("error", () => {
                    emojiDataPromise = null;
                    reject(new Error("Could not load emojis."));
                }, { once: true });
            }
        });
        return emojiDataPromise;
    }

    function getFlatEmojis() {
        if (emojiFlatCache) return emojiFlatCache;
        const data = window.PWT_EMOJI_DATA;
        if (!data) return [];
        const flat = [];
        for (const cat of EMOJI_CATEGORIES) {
            if (cat.id === "recent") continue;
            const list = data[cat.id];
            if (Array.isArray(list)) {
                for (const item of list) flat.push(item);
            }
        }
        emojiFlatCache = flat;
        return flat;
    }

    function getRecentEmojis() {
        try {
            const raw = localStorage.getItem(RECENT_EMOJI_KEY);
            if (!raw) return DEFAULT_RECENT_EMOJIS.slice();
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length) {
                const merged = parsed.filter((e) => typeof e === "string" && e.trim());
                for (const d of DEFAULT_RECENT_EMOJIS) {
                    if (merged.length >= 24) break;
                    if (!merged.includes(d)) merged.push(d);
                }
                return merged.slice(0, 24);
            }
        } catch (_) {}
        return DEFAULT_RECENT_EMOJIS.slice();
    }

    function saveRecentEmoji(emoji) {
        try {
            const current = getRecentEmojis().filter((e) => e !== emoji);
            current.unshift(emoji);
            localStorage.setItem(RECENT_EMOJI_KEY, JSON.stringify(current.slice(0, 24)));
        } catch (_) {}
    }

    function closeAllEmojiPickers(except = null) {
        section.querySelectorAll(".pwt-c-emoji-wrap.is-open").forEach((w) => {
            if (w === except) return;
            w.classList.remove("is-open");
            const b = w.querySelector(".pwt-c-emoji-btn");
            if (b) b.setAttribute("aria-expanded", "false");
        });
    }

    function insertEmojiIntoTextarea(ta, emoji) {
        if (!ta) return;
        const max = Number(ta.getAttribute("maxlength")) || 1000;
        const val = ta.value || "";
        const start = typeof ta.selectionStart === "number" ? ta.selectionStart : val.length;
        const end = typeof ta.selectionEnd === "number" ? ta.selectionEnd : val.length;
        const replacedLen = val.length - (end - start);
        if (replacedLen + emoji.length > max) return;
        ta.value = val.slice(0, start) + emoji + val.slice(end);
        const caret = start + emoji.length;
        try {
            ta.setSelectionRange(caret, caret);
        } catch (_) {}
        ta.focus();
        ta.dispatchEvent(new Event("input", { bubbles: true }));
        saveRecentEmoji(emoji);
    }

    function createEmojiPicker(textarea) {
        const wrap = document.createElement("div");
        wrap.className = "pwt-c-emoji-wrap";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pwt-c-emoji-btn";
        btn.setAttribute("aria-label", "Add emoji");
        btn.setAttribute("title", "Add emoji");
        btn.setAttribute("aria-expanded", "false");
        btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></svg>`;

        const popover = document.createElement("div");
        popover.className = "pwt-c-emoji-popover";
        popover.setAttribute("role", "dialog");
        popover.setAttribute("aria-label", "Emoji picker");

        const search = document.createElement("input");
        search.type = "search";
        search.className = "pwt-c-emoji-search";
        search.placeholder = "Search emojis...";
        search.setAttribute("aria-label", "Search emojis");
        search.autocomplete = "off";

        const tabs = document.createElement("div");
        tabs.className = "pwt-c-emoji-tabs";
        const heading = document.createElement("p");
        heading.className = "pwt-c-emoji-heading";
        const grid = document.createElement("div");
        grid.className = "pwt-c-emoji-grid";

        let activeCat = "people";

        function renderGrid() {
            grid.innerHTML = "";
            const q = search.value.trim().toLowerCase();
            let items = [];
            if (q) {
                heading.textContent = "SEARCH RESULTS";
                if (!window.PWT_EMOJI_DATA) {
                    const msg = document.createElement("div");
                    msg.className = "pwt-c-emoji-empty";
                    msg.textContent = "Loading emojis...";
                    grid.appendChild(msg);
                    return;
                }
                items = getFlatEmojis().filter((pair) => pair[1].toLowerCase().includes(q));
            } else {
                const cat = EMOJI_CATEGORIES.find((c) => c.id === activeCat) || EMOJI_CATEGORIES[1];
                heading.textContent = cat.label.toUpperCase();
                if (cat.id === "recent") {
                    items = getRecentEmojis().map((e) => [e, e]);
                } else if (!window.PWT_EMOJI_DATA) {
                    const msg = document.createElement("div");
                    msg.className = "pwt-c-emoji-empty";
                    msg.textContent = "Loading emojis...";
                    grid.appendChild(msg);
                    return;
                } else {
                    items = window.PWT_EMOJI_DATA[cat.id] || [];
                }
            }

            if (!items.length) {
                const msg = document.createElement("div");
                msg.className = "pwt-c-emoji-empty";
                msg.textContent = "No emojis found.";
                grid.appendChild(msg);
            } else {
                const frag = document.createDocumentFragment();
                for (const pair of items) {
                    const emoji = pair[0];
                    const name = pair[1] || emoji;
                    const eBtn = document.createElement("button");
                    eBtn.type = "button";
                    eBtn.className = "pwt-c-emoji-item";
                    eBtn.textContent = emoji;
                    eBtn.title = name;
                    eBtn.setAttribute("aria-label", name);
                    eBtn.addEventListener("click", (e) => {
                        e.stopPropagation();
                        insertEmojiIntoTextarea(textarea, emoji);
                        if (!q && activeCat === "recent") renderGrid();
                    });
                    frag.appendChild(eBtn);
                }
                grid.appendChild(frag);
            }
            grid.scrollTop = 0;

            Array.from(tabs.children).forEach((tBtn) => {
                tBtn.classList.toggle("is-active", !q && tBtn.getAttribute("data-cat") === activeCat);
            });
        }

        EMOJI_CATEGORIES.forEach((cat) => {
            const tBtn = document.createElement("button");
            tBtn.type = "button";
            tBtn.className = "pwt-c-emoji-tab" + (cat.id === activeCat ? " is-active" : "");
            tBtn.setAttribute("data-cat", cat.id);
            tBtn.setAttribute("aria-label", cat.label);
            tBtn.title = cat.label;
            tBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${cat.icon}</svg>`;
            tBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                search.value = "";
                activeCat = cat.id;
                renderGrid();
            });
            tabs.appendChild(tBtn);
        });

        search.addEventListener("input", () => renderGrid());
        search.addEventListener("click", (e) => e.stopPropagation());

        popover.appendChild(search);
        popover.appendChild(tabs);
        popover.appendChild(heading);
        popover.appendChild(grid);
        popover.addEventListener("click", (e) => e.stopPropagation());

        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const willOpen = !wrap.classList.contains("is-open");
            closeAllEmojiPickers(willOpen ? wrap : null);
            wrap.classList.toggle("is-open", willOpen);
            btn.setAttribute("aria-expanded", String(willOpen));
            if (willOpen) {
                renderGrid();
                ensureEmojiData().then(() => {
                    if (wrap.classList.contains("is-open")) renderGrid();
                }).catch(() => {
                    if (wrap.classList.contains("is-open")) {
                        grid.innerHTML = `<div class="pwt-c-emoji-empty">Could not load emojis.</div>`;
                    }
                });
            }
        });

        wrap.appendChild(btn);
        wrap.appendChild(popover);
        return wrap;
    }

    function timeAgo(ts) {
        if (!ts) return "just now";
        const ms = typeof ts.toMillis === "function" ? ts.toMillis() : (ts instanceof Date ? ts.getTime() : Number(ts) || Date.now());
        const diff = Math.max(0, Math.floor((Date.now() - ms) / 1000));
        if (diff < 45) return "just now";
        if (diff < 3600) { const m = Math.floor(diff / 60); return `${m} ${m === 1 ? "minute" : "minutes"} ago`; }
        if (diff < 86400) { const h = Math.floor(diff / 3600); return `${h} ${h === 1 ? "hour" : "hours"} ago`; }
        if (diff < 2592000) { const d = Math.floor(diff / 86400); return `${d} ${d === 1 ? "day" : "days"} ago`; }
        if (diff < 31536000) { const mo = Math.floor(diff / 2592000); return `${mo} ${mo === 1 ? "month" : "months"} ago`; }
        const y = Math.floor(diff / 31536000);
        return `${y} ${y === 1 ? "year" : "years"} ago`;
    }

    function makeAvatar(photoURL, name, small = false) {
        const initial = String(name || "U").trim().charAt(0).toUpperCase() || "U";
        if (photoURL && /^https:\/\//i.test(photoURL)) {
            const img = document.createElement("img");
            img.className = "pwt-c-avatar" + (small ? " is-small" : "");
            img.src = photoURL;
            img.alt = name || "User";
            img.referrerPolicy = "no-referrer";
            img.onerror = () => {
                const div = document.createElement("div");
                div.className = "pwt-c-avatar" + (small ? " is-small" : "");
                div.textContent = initial;
                img.replaceWith(div);
            };
            return img;
        }
        const div = document.createElement("div");
        div.className = "pwt-c-avatar" + (small ? " is-small" : "");
        div.textContent = initial;
        return div;
    }

    function makeHeaderAvatar(photoURL, name) {
        const initial = String(name || "U").trim().charAt(0).toUpperCase() || "U";
        if (photoURL && /^https:\/\//i.test(photoURL)) {
            const img = document.createElement("img");
            img.className = "pwt-ha-avatar";
            img.src = photoURL;
            img.alt = name || "Account";
            img.referrerPolicy = "no-referrer";
            img.onerror = () => {
                const div = document.createElement("div");
                div.className = "pwt-ha-avatar";
                div.textContent = initial;
                img.replaceWith(div);
            };
            return img;
        }
        const div = document.createElement("div");
        div.className = "pwt-ha-avatar";
        div.textContent = initial;
        return div;
    }

    function removeHeaderAccount() {
        const existing = document.getElementById("pwtHeaderAccount");
        if (existing) existing.remove();
    }

    function renderHeaderAccount() {
        removeHeaderAccount();
        if (!currentUser) return;
        const toolsGroup = document.querySelector(".headline-bar .tools-group");
        if (!toolsGroup) return;

        const wrap = document.createElement("div");
        wrap.id = "pwtHeaderAccount";

        const trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "pwt-ha-trigger";
        trigger.setAttribute("aria-haspopup", "menu");
        trigger.setAttribute("aria-expanded", "false");
        trigger.setAttribute("aria-label", `${currentUser.displayName || "Account"} menu`);
        trigger.appendChild(makeHeaderAvatar(currentUser.photoURL, currentUser.displayName));
        const nameSpan = document.createElement("span");
        nameSpan.className = "pwt-ha-name";
        nameSpan.textContent = currentUser.displayName || "Account";
        trigger.appendChild(nameSpan);

        const menu = document.createElement("div");
        menu.className = "pwt-ha-menu";
        menu.setAttribute("role", "menu");

        const profile = document.createElement("div");
        profile.className = "pwt-ha-profile";
        profile.appendChild(makeHeaderAvatar(currentUser.photoURL, currentUser.displayName));
        const info = document.createElement("div");
        info.className = "pwt-ha-info";
        const fullName = document.createElement("div");
        fullName.className = "pwt-ha-full-name";
        fullName.textContent = currentUser.displayName || "Account";
        info.appendChild(fullName);
        if (currentUser.email) {
            const email = document.createElement("div");
            email.className = "pwt-ha-email";
            email.textContent = currentUser.email;
            info.appendChild(email);
        }
        profile.appendChild(info);
        menu.appendChild(profile);

        const outBtn = document.createElement("button");
        outBtn.type = "button";
        outBtn.className = "pwt-ha-signout";
        outBtn.setAttribute("role", "menuitem");
        outBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg><span>Sign out</span>`;
        outBtn.addEventListener("click", async () => {
            if (!fb) return;
            wrap.classList.remove("is-open");
            trigger.setAttribute("aria-expanded", "false");
            try {
                await fb.signOut(fb.auth);
                if (window.google && window.google.accounts && window.google.accounts.id) {
                    window.google.accounts.id.disableAutoSelect();
                }
            } catch (e) {
                setStatus(e.message || "Sign out failed.", "error");
            }
        });
        menu.appendChild(outBtn);

        trigger.addEventListener("click", (e) => {
            e.stopPropagation();
            const open = !wrap.classList.contains("is-open");
            wrap.classList.toggle("is-open", open);
            trigger.setAttribute("aria-expanded", String(open));
        });

        wrap.appendChild(trigger);
        wrap.appendChild(menu);
        toolsGroup.insertBefore(wrap, toolsGroup.firstChild);
    }

    function closeAllCommentMenus(except = null) {
        section.querySelectorAll(".pwt-c-menu-wrap.is-open").forEach((w) => {
            if (w === except) return;
            w.classList.remove("is-open");
            const b = w.querySelector(".pwt-c-menu-btn");
            if (b) b.setAttribute("aria-expanded", "false");
        });
    }

    document.addEventListener("click", (e) => {
        const wrap = document.getElementById("pwtHeaderAccount");
        if (wrap && !wrap.contains(e.target)) {
            wrap.classList.remove("is-open");
            const trig = wrap.querySelector(".pwt-ha-trigger");
            if (trig) trig.setAttribute("aria-expanded", "false");
        }
        if (!e.target.closest || !e.target.closest(".pwt-c-emoji-wrap")) {
            closeAllEmojiPickers();
        }
        if (!e.target.closest || !e.target.closest(".pwt-c-menu-wrap")) {
            closeAllCommentMenus();
        }
    });
    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        const wrap = document.getElementById("pwtHeaderAccount");
        if (wrap) {
            wrap.classList.remove("is-open");
            const trig = wrap.querySelector(".pwt-ha-trigger");
            if (trig) trig.setAttribute("aria-expanded", "false");
        }
        closeAllEmojiPickers();
        closeAllCommentMenus();
    });

    function renderAuthUI() {
        els.authHeader.innerHTML = "";
        if (currentUser) {
            els.signInBar.hidden = true;
            els.composer.hidden = false;
            els.myAvatar.replaceWith(makeAvatar(currentUser.photoURL, currentUser.displayName));
            els.myAvatar = els.composer.querySelector(".pwt-c-avatar");
            renderHeaderAccount();
        } else {
            els.signInBar.hidden = false;
            els.composer.hidden = true;
            removeHeaderAccount();
            if (gsiReady) renderGsiButton();
        }
    }

    function isLightTheme() {
        return document.documentElement.getAttribute("data-theme") === "light" ||
               document.body.getAttribute("data-theme") === "light";
    }

    function renderGsiButton() {
        if (!els.gsiMount || !gsiReady || !window.google?.accounts?.id) return;
        els.gsiMount.innerHTML = "";
        els.signInBtn.hidden = true;
        window.google.accounts.id.renderButton(els.gsiMount, {
            theme: isLightTheme() ? "outline" : "filled_black",
            size: "large",
            shape: "pill",
            text: "signin_with",
            logo_alignment: "left",
            width: 220
        });
    }

    function loadGsiScript() {
        return new Promise((resolve, reject) => {
            if (window.google?.accounts?.id) { resolve(); return; }
            let script = document.getElementById("pwt-gsi-client");
            if (!script) {
                script = document.createElement("script");
                script.id = "pwt-gsi-client";
                script.src = "https://accounts.google.com/gsi/client";
                script.async = true;
                script.defer = true;
                script.onload = () => resolve();
                script.onerror = () => reject(new Error("Could not load Google Sign-In."));
                document.head.appendChild(script);
            } else {
                script.addEventListener("load", () => resolve(), { once: true });
                script.addEventListener("error", () => reject(new Error("Could not load Google Sign-In.")), { once: true });
            }
        });
    }

    async function initDirectGoogleSignIn() {
        if (!GOOGLE_CLIENT_ID || !fb) return;
        try {
            await loadGsiScript();
            if (!window.google?.accounts?.id) throw new Error("Google Identity Services unavailable.");
            if (!gsiInitialized) {
                gsiInitialized = true;
                window.google.accounts.id.initialize({
                    client_id: GOOGLE_CLIENT_ID,
                    use_fedcm_for_prompt: false,
                    callback: async (response) => {
                        if (!response || !response.credential || !fb) return;
                        try {
                            const cred = fb.GoogleAuthProvider.credential(response.credential);
                            await fb.signInWithCredential(fb.auth, cred);
                            setStatus("Signed in with Google.", "success");
                        } catch (err) {
                            setStatus(err.message || "Google sign-in failed.", "error");
                        }
                    }
                });
            }
            gsiReady = true;
            if (!currentUser) renderGsiButton();
        } catch (_) {
            // Fallback button only if Google Identity Services is blocked by browser/extension
            gsiReady = false;
            if (!currentUser) els.signInBtn.hidden = false;
        }
    }

    async function signIn() {
        if (!fb) {
            await initFirebase();
        }
        if (!fb) return;
        try {
            const provider = new fb.GoogleAuthProvider();
            await fb.signInWithPopup(fb.auth, provider);
        } catch (err) {
            if (err && (err.code === "auth/popup-closed-by-user" || err.code === "auth/cancelled-popup-request")) return;
            setStatus(err.message || "Google sign-in failed.", "error");
        }
    }

    async function signOutUser() {
        if (!fb || !fb.auth) return;
        try {
            await fb.signOut(fb.auth);
        } catch (err) {
            setStatus(err.message || "Could not sign out.", "error");
        }
    }

    function getAuthUserSummary() {
        if (!currentUser) return null;
        return {
            uid: currentUser.uid || "",
            name: currentUser.displayName || "Account",
            displayName: currentUser.displayName || "Account",
            email: currentUser.email || "",
            photoURL: currentUser.photoURL || ""
        };
    }

    window.pwtAuth = {
        getUser: getAuthUserSummary,
        signIn,
        signOut: signOutUser,
        ensureReady: () => initFirebase()
    };

    function svgIcon(pathD, filled = false) {
        return `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pathD}</svg>`;
    }

    async function toggleReaction(item, kind) {
        if (!currentUser) {
            setStatus("Sign in with Google to like or dislike comments.", "error");
            return;
        }
        if (!fb) return;
        const uid = currentUser.uid;
        const prevLiked = Array.isArray(item.likedBy) ? item.likedBy.slice() : [];
        const prevDisliked = Array.isArray(item.dislikedBy) ? item.dislikedBy.slice() : [];
        const wasLiked = prevLiked.includes(uid);
        const wasDisliked = prevDisliked.includes(uid);

        const likedBy = new Set(prevLiked);
        const dislikedBy = new Set(prevDisliked);
        const payload = {};

        if (kind === "like") {
            if (wasLiked) {
                likedBy.delete(uid);
                payload.likedBy = fb.arrayRemove(uid);
            } else {
                likedBy.add(uid);
                dislikedBy.delete(uid);
                payload.likedBy = fb.arrayUnion(uid);
                if (wasDisliked) payload.dislikedBy = fb.arrayRemove(uid);
            }
        } else {
            if (wasDisliked) {
                dislikedBy.delete(uid);
                payload.dislikedBy = fb.arrayRemove(uid);
            } else {
                dislikedBy.add(uid);
                likedBy.delete(uid);
                payload.dislikedBy = fb.arrayUnion(uid);
                if (wasLiked) payload.likedBy = fb.arrayRemove(uid);
            }
        }

        item.likedBy = Array.from(likedBy);
        item.dislikedBy = Array.from(dislikedBy);
        if (!updateReactionButtonsInPlace(item)) renderList();

        try {
            await fb.updateDoc(getCommentDocRef(item), payload);
        } catch (err) {
            item.likedBy = prevLiked;
            item.dislikedBy = prevDisliked;
            if (!updateReactionButtonsInPlace(item)) renderList();
            setStatus(err.message || "Could not update reaction.", "error");
        }
    }

    function buildCommentEl(item, isReply, repliesMap) {
        const wrap = document.createElement("div");
        wrap.className = "pwt-c-item";
        wrap.setAttribute("data-pwt-ckey", getCommentKey(item));
        wrap.appendChild(makeAvatar(item.photoURL, item.name, isReply));

        const main = document.createElement("div");
        main.className = "pwt-c-main";

        const meta = document.createElement("div");
        meta.className = "pwt-c-meta";
        const author = document.createElement("span");
        author.className = "pwt-c-author";
        author.textContent = item.name || "User";
        const time = document.createElement("span");
        time.className = "pwt-c-time";
        time.textContent = timeAgo(item.createdAt) + (item.updatedAt ? " (edited)" : "");
        meta.appendChild(author);
        meta.appendChild(time);
        main.appendChild(meta);

        const body = document.createElement("p");
        body.className = "pwt-c-text";
        body.textContent = item.text || "";
        main.appendChild(body);

        const actions = document.createElement("div");
        actions.className = "pwt-c-actions";
        const likedBy = Array.isArray(item.likedBy) ? item.likedBy : [];
        const dislikedBy = Array.isArray(item.dislikedBy) ? item.dislikedBy : [];
        const iLiked = Boolean(currentUser && likedBy.includes(currentUser.uid));
        const iDisliked = Boolean(currentUser && dislikedBy.includes(currentUser.uid));

        const likeBtn = document.createElement("button");
        likeBtn.type = "button";
        likeBtn.className = "pwt-c-act" + (iLiked ? " is-active" : "");
        likeBtn.setAttribute("data-pwt-like", "1");
        likeBtn.setAttribute("aria-label", "Like comment");
        likeBtn.innerHTML = svgIcon('<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>', iLiked) + (likedBy.length ? `<span>${likedBy.length}</span>` : "");
        likeBtn.addEventListener("click", () => toggleReaction(item, "like"));
        actions.appendChild(likeBtn);

        const dislikeBtn = document.createElement("button");
        dislikeBtn.type = "button";
        dislikeBtn.className = "pwt-c-act" + (iDisliked ? " is-active" : "");
        dislikeBtn.setAttribute("data-pwt-dislike", "1");
        dislikeBtn.setAttribute("aria-label", "Dislike comment");
        dislikeBtn.innerHTML = svgIcon('<path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>', iDisliked);
        dislikeBtn.addEventListener("click", () => toggleReaction(item, "dislike"));
        actions.appendChild(dislikeBtn);

        if (!isReply) {
            const replyBtn = document.createElement("button");
            replyBtn.type = "button";
            replyBtn.className = "pwt-c-act";
            replyBtn.textContent = "Reply";
            replyBtn.addEventListener("click", () => {
                if (!currentUser) {
                    setStatus("Sign in with Google to reply.", "error");
                    return;
                }
                const existing = main.querySelector(".pwt-c-reply-box");
                if (existing) { existing.remove(); return; }
                const box = document.createElement("div");
                box.className = "pwt-c-composer pwt-c-reply-box";
                box.appendChild(makeAvatar(currentUser.photoURL, currentUser.displayName, true));
                const cb = document.createElement("div");
                cb.className = "pwt-c-composer-body";
                const ta = document.createElement("textarea");
                ta.className = "pwt-c-input";
                ta.rows = 1;
                ta.maxLength = 1000;
                ta.placeholder = `Reply to ${item.name || "user"}...`;
                const ca = document.createElement("div");
                ca.className = "pwt-c-composer-actions is-open";
                const replyEmoji = createEmojiPicker(ta);
                const spacer = document.createElement("span");
                spacer.className = "pwt-c-actions-spacer";
                const cancel = document.createElement("button");
                cancel.type = "button";
                cancel.className = "pwt-c-btn-ghost";
                cancel.textContent = "Cancel";
                const post = document.createElement("button");
                post.type = "button";
                post.className = "pwt-c-btn-primary";
                post.textContent = "Reply";
                post.disabled = true;
                ta.addEventListener("input", () => {
                    autoResize(ta);
                    post.disabled = !ta.value.trim();
                });
                cancel.addEventListener("click", () => {
                    closeAllEmojiPickers();
                    box.remove();
                });
                post.addEventListener("click", async () => {
                    const text = ta.value.trim();
                    if (!text || !fb || !currentUser) return;
                    const problem = validateCommentText(text, true);
                    if (problem) {
                        setStatus(problem, "error");
                        return;
                    }
                    closeAllEmojiPickers();
                    post.disabled = true;
                    try {
                        await ensurePageDoc();
                        const replyId = makeReadableId(currentUser.displayName);
                        const safePhoto = (currentUser.photoURL && /^https:\/\/lh3\.googleusercontent\.com\//i.test(currentUser.photoURL)) ? currentUser.photoURL : "";
                        const batch = fb.writeBatch(fb.db);
                        batch.set(fb.doc(fb.db, "rateLimits", currentUser.uid), {
                            lastPostAt: fb.serverTimestamp()
                        });
                        batch.set(fb.doc(fb.db, "pages", PAGE_KEY, "comments", item.id, "replies", replyId), {
                            uid: currentUser.uid,
                            name: (currentUser.displayName || "User").slice(0, 80),
                            photoURL: safePhoto,
                            text,
                            likedBy: [],
                            dislikedBy: [],
                            createdAt: fb.serverTimestamp(),
                            updatedAt: null
                        });
                        batch.update(fb.doc(fb.db, "pages", PAGE_KEY, "comments", item.id), {
                            replyCount: fb.increment(1)
                        });
                        await batch.commit();
                        markCommentPostedNow();
                        item.replyCount = (Number(item.replyCount) || 0) + 1;
                        openReplies.add(item.id);
                        box.remove();
                        setStatus("Reply posted.", "success");
                        subscribeReplies(item.id);
                    } catch (err) {
                        const msg = err && err.code === "permission-denied"
                            ? "Post blocked by spam protection (wait 15s and avoid links)."
                            : (err.message || "Could not post reply.");
                        setStatus(msg, "error");
                        post.disabled = false;
                    }
                });
                ca.appendChild(replyEmoji);
                ca.appendChild(spacer);
                ca.appendChild(cancel);
                ca.appendChild(post);
                cb.appendChild(ta);
                cb.appendChild(ca);
                box.appendChild(cb);
                actions.insertAdjacentElement("afterend", box);
                ta.focus();
            });
            actions.appendChild(replyBtn);
        }

        let ownerMenuWrap = null;
        if (currentUser && item.uid === currentUser.uid) {
            ownerMenuWrap = document.createElement("div");
            ownerMenuWrap.className = "pwt-c-menu-wrap";

            const menuBtn = document.createElement("button");
            menuBtn.type = "button";
            menuBtn.className = "pwt-c-menu-btn";
            menuBtn.setAttribute("aria-label", "Comment options");
            menuBtn.setAttribute("aria-haspopup", "menu");
            menuBtn.setAttribute("aria-expanded", "false");
            menuBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>`;

            const menuPop = document.createElement("div");
            menuPop.className = "pwt-c-menu-pop";
            menuPop.setAttribute("role", "menu");

            const editItem = document.createElement("button");
            editItem.type = "button";
            editItem.className = "pwt-c-menu-item";
            editItem.setAttribute("role", "menuitem");
            editItem.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg><span>Edit</span>`;
            editItem.addEventListener("click", (e) => {
                e.stopPropagation();
                closeAllCommentMenus();
                if (main.querySelector(".pwt-c-edit-box")) return;
                body.hidden = true;
                const eb = document.createElement("div");
                eb.className = "pwt-c-edit-box";
                const ta = document.createElement("textarea");
                ta.className = "pwt-c-input";
                ta.rows = 1;
                ta.maxLength = 1000;
                ta.value = item.text || "";
                const ca = document.createElement("div");
                ca.className = "pwt-c-composer-actions is-open";
                const editEmoji = createEmojiPicker(ta);
                const spacer = document.createElement("span");
                spacer.className = "pwt-c-actions-spacer";
                const cancel = document.createElement("button");
                cancel.type = "button";
                cancel.className = "pwt-c-btn-ghost";
                cancel.textContent = "Cancel";
                const save = document.createElement("button");
                save.type = "button";
                save.className = "pwt-c-btn-primary";
                save.textContent = "Save";
                ta.addEventListener("input", () => {
                    autoResize(ta);
                    save.disabled = !ta.value.trim();
                });
                cancel.addEventListener("click", () => {
                    closeAllEmojiPickers();
                    eb.remove();
                    body.hidden = false;
                });
                save.addEventListener("click", async () => {
                    const nextText = ta.value.trim();
                    if (!nextText || !fb) return;
                    const problem = validateCommentText(nextText, false);
                    if (problem) {
                        setStatus(problem, "error");
                        return;
                    }
                    closeAllEmojiPickers();
                    save.disabled = true;
                    try {
                        await fb.updateDoc(getCommentDocRef(item), {
                            text: nextText,
                            updatedAt: fb.serverTimestamp()
                        });
                        item.text = nextText;
                        eb.remove();
                        body.hidden = false;
                        setStatus("Comment updated.", "success");
                        if (item.parentId) {
                            if (!replyUnsubs.has(item.parentId)) await loadReplies(item.parentId, true);
                            else patchOrRenderList();
                        } else {
                            if (!commentsUnsub) await loadComments();
                            else patchOrRenderList();
                        }
                    } catch (err) {
                        const msg = err && err.code === "permission-denied"
                            ? "Edit blocked by spam protection (links are not allowed)."
                            : (err.message || "Could not update comment.");
                        setStatus(msg, "error");
                        save.disabled = false;
                    }
                });
                ca.appendChild(editEmoji);
                ca.appendChild(spacer);
                ca.appendChild(cancel);
                ca.appendChild(save);
                eb.appendChild(ta);
                eb.appendChild(ca);
                body.insertAdjacentElement("afterend", eb);
                autoResize(ta);
                ta.focus();
            });

            const delItem = document.createElement("button");
            delItem.type = "button";
            delItem.className = "pwt-c-menu-item is-danger";
            delItem.setAttribute("role", "menuitem");
            delItem.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg><span>Delete</span>`;
            delItem.addEventListener("click", async (e) => {
                e.stopPropagation();
                closeAllCommentMenus();
                if (!fb) return;
                const confirmed = await openConfirmModal({
                    title: isReply ? "Delete reply?" : "Delete comment?",
                    message: isReply ? "This reply will be permanently deleted." : "This comment will be permanently deleted.",
                    confirmLabel: "Delete"
                });
                if (!confirmed) return;
                try {
                    await fb.deleteDoc(getCommentDocRef(item));
                    if (isReply && item.parentId) {
                        await fb.updateDoc(fb.doc(fb.db, "pages", PAGE_KEY, "comments", item.parentId), {
                            replyCount: fb.increment(-1)
                        }).catch(() => {});
                        setStatus("Reply deleted.", "success");
                        if (!replyUnsubs.has(item.parentId)) await loadReplies(item.parentId, true);
                    } else {
                        unsubscribeReplies(item.id);
                        repliesByParent.delete(item.id);
                        openReplies.delete(item.id);
                        setStatus("Comment deleted.", "success");
                        if (!commentsUnsub) await loadComments();
                    }
                } catch (err) {
                    setStatus(err.message || "Could not delete comment.", "error");
                }
            });

            menuBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                const willOpen = !ownerMenuWrap.classList.contains("is-open");
                closeAllCommentMenus(willOpen ? ownerMenuWrap : null);
                ownerMenuWrap.classList.toggle("is-open", willOpen);
                menuBtn.setAttribute("aria-expanded", String(willOpen));
            });

            menuPop.appendChild(editItem);
            menuPop.appendChild(delItem);
            ownerMenuWrap.appendChild(menuBtn);
            ownerMenuWrap.appendChild(menuPop);
        }

        main.appendChild(actions);

        if (!isReply) {
            const loadedKids = repliesByParent.get(item.id);
            const replyTotal = Array.isArray(loadedKids) ? loadedKids.length : Math.max(0, Number(item.replyCount) || 0);
            if (replyTotal > 0) {
                const isOpen = openReplies.has(item.id);
                const tBtn = document.createElement("button");
                tBtn.type = "button";
                tBtn.className = "pwt-c-replies-toggle";
                tBtn.innerHTML = svgIcon(isOpen ? '<path d="m18 15-6-6-6 6"/>' : '<path d="m6 9 6 6 6-6"/>') + `<span>${replyTotal} ${replyTotal === 1 ? "reply" : "replies"}</span>`;
                tBtn.addEventListener("click", () => {
                    if (openReplies.has(item.id)) {
                        openReplies.delete(item.id);
                        unsubscribeReplies(item.id);
                        renderList();
                    } else {
                        openReplies.add(item.id);
                        subscribeReplies(item.id);
                        renderList();
                    }
                });
                main.appendChild(tBtn);

                if (isOpen) {
                    const rWrap = document.createElement("div");
                    rWrap.className = "pwt-c-replies";
                    if (loadingReplies.has(item.id)) {
                        const ld = document.createElement("div");
                        ld.className = "pwt-c-time";
                        ld.textContent = "Loading replies...";
                        rWrap.appendChild(ld);
                    } else if (Array.isArray(loadedKids)) {
                        loadedKids.forEach((r) => rWrap.appendChild(buildCommentEl(r, true)));
                    }
                    main.appendChild(rWrap);
                }
            }
        }

        wrap.appendChild(main);
        if (ownerMenuWrap) wrap.appendChild(ownerMenuWrap);
        return wrap;
    }

    function renderList() {
        updateTotalCount();
        els.list.innerHTML = "";
        if (!allComments.length) {
            const empty = document.createElement("div");
            empty.className = "pwt-c-empty";
            empty.textContent = "No comments yet. Be the first to share feedback.";
            els.list.appendChild(empty);
            return;
        }

        const getMs = (c) => (c.createdAt && typeof c.createdAt.toMillis === "function" ? c.createdAt.toMillis() : 0);
        const getScore = (c) => (Array.isArray(c.likedBy) ? c.likedBy.length : 0) - (Array.isArray(c.dislikedBy) ? c.dislikedBy.length : 0);

        const top = allComments.slice().sort((a, b) => {
            if (sortMode === "newest") return getMs(b) - getMs(a);
            const diff = getScore(b) - getScore(a);
            return diff !== 0 ? diff : (getMs(b) - getMs(a));
        });

        const frag = document.createDocumentFragment();
        top.forEach((item) => frag.appendChild(buildCommentEl(item, false)));
        els.list.appendChild(frag);
    }

    function subscribeComments() {
        if (!fb) return;
        if (commentsUnsub) return;
        commentsUnsub = fb.onSnapshot(
            fb.collection(fb.db, "pages", PAGE_KEY, "comments"),
            (snap) => {
                const liveIds = new Set();
                allComments = snap.docs.map((d) => {
                    liveIds.add(d.id);
                    return { id: d.id, parentId: null, ...d.data() };
                });
                replyUnsubs.forEach((_, pid) => {
                    if (!liveIds.has(pid)) {
                        unsubscribeReplies(pid);
                        repliesByParent.delete(pid);
                        openReplies.delete(pid);
                    }
                });
                patchOrRenderList();
            },
            (err) => {
                els.list.innerHTML = `<div class="pwt-c-empty">Could not load comments right now.</div>`;
                setStatus(err.message || "Error loading comments.", "error");
            }
        );
    }

    async function loadComments() {
        if (!fb) return;
        if (commentsUnsub) return;
        try {
            const snap = await fb.getDocs(fb.collection(fb.db, "pages", PAGE_KEY, "comments"));
            allComments = snap.docs.map((d) => ({ id: d.id, parentId: null, ...d.data() }));
            patchOrRenderList();
        } catch (err) {
            els.list.innerHTML = `<div class="pwt-c-empty">Could not load comments right now.</div>`;
            setStatus(err.message || "Error loading comments.", "error");
        }
    }

    let fbInitPromise = null;
    function initFirebase() {
        if (fbInitPromise) return fbInitPromise;
        fbInitPromise = (async () => {
        ensureNotoEmojiFont();
        if (!FIREBASE_CONFIG || !FIREBASE_CONFIG.apiKey || !FIREBASE_CONFIG.projectId) {
            els.list.innerHTML = `<div class="pwt-c-empty">Comments are being configured.</div>`;
            els.signInBtn.disabled = true;
            return;
        }
        try {
            const [appMod, authMod, fsMod] = await Promise.all([
                import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
                import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js"),
                import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js")
            ]);
            const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
            const auth = authMod.getAuth(app);
            const db = fsMod.getFirestore(app);
            fb = {
                auth,
                db,
                GoogleAuthProvider: authMod.GoogleAuthProvider,
                signInWithCredential: authMod.signInWithCredential,
                signInWithPopup: authMod.signInWithPopup,
                signOut: authMod.signOut,
                collection: fsMod.collection,
                query: fsMod.query,
                where: fsMod.where,
                getDocs: fsMod.getDocs,
                onSnapshot: fsMod.onSnapshot,
                setDoc: fsMod.setDoc,
                updateDoc: fsMod.updateDoc,
                deleteDoc: fsMod.deleteDoc,
                doc: fsMod.doc,
                increment: fsMod.increment,
                arrayUnion: fsMod.arrayUnion,
                arrayRemove: fsMod.arrayRemove,
                writeBatch: fsMod.writeBatch,
                serverTimestamp: fsMod.serverTimestamp
            };
            authMod.onAuthStateChanged(auth, (user) => {
                currentUser = user || null;
                try {
                    if (currentUser) {
                        localStorage.setItem("pwt_auth_hint_v1", JSON.stringify({
                            name: currentUser.displayName || "Account",
                            email: currentUser.email || "",
                            photoURL: currentUser.photoURL || ""
                        }));
                    } else {
                        localStorage.removeItem("pwt_auth_hint_v1");
                    }
                } catch (_) {}
                renderAuthUI();
                renderList();
                try {
                    window.dispatchEvent(new CustomEvent("pwt-auth-changed", { detail: { user: getAuthUserSummary() } }));
                } catch (_) {}
            });
            initDirectGoogleSignIn();
            subscribeComments();
            window.addEventListener("pagehide", unsubscribeAll, { once: true });
        } catch (err) {
            fbInitPromise = null;
            els.list.innerHTML = `<div class="pwt-c-empty">Could not connect to comments service.</div>`;
            setStatus(err.message || "Firebase failed to load.", "error");
        }
        })();
        return fbInitPromise;
    }

    // Re-render Google Sign-In button when light/dark theme toggles
    if ("MutationObserver" in window) {
        let lastLight = isLightTheme();
        const themeMo = new MutationObserver(() => {
            const nowLight = isLightTheme();
            if (nowLight !== lastLight) {
                lastLight = nowLight;
                if (gsiReady && !currentUser) renderGsiButton();
            }
        });
        themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    }

    // Wire UI events
    els.composerActions.insertBefore(createEmojiPicker(els.input), els.charCount);
    els.signInBtn.addEventListener("click", signIn);
    els.sortBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            sortMode = btn.getAttribute("data-c-sort") || "top";
            els.sortBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
            renderList();
        });
    });

    els.input.addEventListener("focus", () => {
        els.composerActions.classList.add("is-open");
    });
    els.input.addEventListener("input", () => {
        autoResize(els.input);
        const len = els.input.value.length;
        els.charCount.textContent = `${len} / 1000`;
        els.submitBtn.disabled = !els.input.value.trim();
    });
    els.cancelBtn.addEventListener("click", () => {
        closeAllEmojiPickers();
        els.input.value = "";
        autoResize(els.input);
        els.charCount.textContent = "0 / 1000";
        els.submitBtn.disabled = true;
        els.composerActions.classList.remove("is-open");
    });
    els.submitBtn.addEventListener("click", async () => {
        const text = els.input.value.trim();
        if (!text || !fb || !currentUser) return;
        const problem = validateCommentText(text, true);
        if (problem) {
            setStatus(problem, "error");
            return;
        }
        closeAllEmojiPickers();
        els.submitBtn.disabled = true;
        try {
            await ensurePageDoc();
            const commentId = makeReadableId(currentUser.displayName);
            const safePhoto = (currentUser.photoURL && /^https:\/\/lh3\.googleusercontent\.com\//i.test(currentUser.photoURL)) ? currentUser.photoURL : "";
            const batch = fb.writeBatch(fb.db);
            batch.set(fb.doc(fb.db, "rateLimits", currentUser.uid), {
                lastPostAt: fb.serverTimestamp()
            });
            batch.set(fb.doc(fb.db, "pages", PAGE_KEY, "comments", commentId), {
                uid: currentUser.uid,
                name: (currentUser.displayName || "User").slice(0, 80),
                photoURL: safePhoto,
                text,
                likedBy: [],
                dislikedBy: [],
                replyCount: 0,
                createdAt: fb.serverTimestamp(),
                updatedAt: null
            });
            await batch.commit();
            markCommentPostedNow();
            els.input.value = "";
            autoResize(els.input);
            els.charCount.textContent = "0 / 1000";
            els.composerActions.classList.remove("is-open");
            setStatus("Comment posted.", "success");
            if (!commentsUnsub) await loadComments();
        } catch (err) {
            const msg = err && err.code === "permission-denied"
                ? "Post blocked by spam protection (wait 15s and avoid links)."
                : (err.message || "Could not post comment.");
            setStatus(msg, "error");
            els.submitBtn.disabled = false;
        }
    });

    // Eagerly initialize if signed-in hint exists so header DP + name appear immediately;
    // otherwise lazy-load when scrolled near the comment section.
    let hasAuthHint = false;
    try { hasAuthHint = !!localStorage.getItem("pwt_auth_hint_v1"); } catch (_) {}
    if (hasAuthHint || !("IntersectionObserver" in window)) {
        initFirebase();
    } else {
        let started = false;
        const io = new IntersectionObserver((entries) => {
            if (started) return;
            if (entries.some((e) => e.isIntersecting)) {
                started = true;
                io.disconnect();
                initFirebase();
            }
        }, { rootMargin: "350px 0px" });
        io.observe(section);
    }
})();
