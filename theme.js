(function () {
    "use strict";

    const STORAGE_KEY = "thumb-theme";
    let lastToggleTime = 0;

    function applyTheme(theme) {
        const effectiveTheme = theme === "light" ? "light" : "dark";
        const isDark = effectiveTheme === "dark";
        document.documentElement.setAttribute("data-theme", effectiveTheme);
        if (document.body) {
            document.body.classList.toggle("dark-mode", isDark);
            document.body.classList.toggle("light-mode", !isDark);
            document.body.setAttribute("data-theme", effectiveTheme);
        }
        const toggleButtons = document.querySelectorAll("[data-theme-toggle], .theme-switch");
        toggleButtons.forEach((button) => {
            button.classList.toggle("is-dark", isDark);
            button.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
            button.setAttribute("title", `Switch to ${isDark ? "light" : "dark"} mode`);
        });
    }

    function getInitialTheme() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved === "light" || saved === "dark") {
                return saved;
            }
        } catch (_) {}
        return "dark";
    }

    function toggleTheme() {
        const now = Date.now();
        if (now - lastToggleTime < 150) {
            return;
        }
        lastToggleTime = now;

        const current = document.documentElement.getAttribute("data-theme") || "dark";
        const next = current === "dark" ? "light" : "dark";
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch (_) {}
        applyTheme(next);
    }

    // Apply immediately so there is no visual flash on load
    try {
        applyTheme(getInitialTheme());
    } catch (_) {}

    function setupButtons() {
        applyTheme(getInitialTheme());
    }

    // Delegated click listener to guarantee all current & dynamically relocated theme toggle buttons work cleanly without double-toggling
    document.addEventListener("click", function (e) {
        const btn = e.target.closest("[data-theme-toggle], .theme-switch");
        if (btn) {
            e.preventDefault();
            e.stopPropagation();
            toggleTheme();
        }
    });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", setupButtons);
    } else {
        setupButtons();
    }
})();
