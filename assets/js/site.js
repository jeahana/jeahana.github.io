/* ==========================================================================
   My App Support — Shared Client Script (Pure Vanilla JS)
   - Bilingual KO / EN toggle (?lang=ko|en, localStorage, browser default)
   - Light / Dark theme toggle (localStorage + prefers-color-scheme)
   - FAQ live search & category filtering
   - Copy-to-clipboard helper
   ========================================================================== */

(function () {
  "use strict";

  const LANG_KEY = "my-app-support-lang";
  const THEME_KEY = "my-app-support-theme";

  /* ---------- Language Management ---------- */
  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const queryLang = params.get("lang");
    if (queryLang === "ko" || queryLang === "en") {
      return queryLang;
    }
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "ko" || saved === "en") {
      return saved;
    }
    const browserLang = (navigator.language || "ko").toLowerCase();
    return browserLang.startsWith("ko") ? "ko" : "en";
  }

  function applyLang(lang, persist) {
    document.documentElement.lang = lang;
    if (persist) {
      localStorage.setItem(LANG_KEY, lang);
    }

    const titleEl = document.querySelector("title");
    if (titleEl) {
      const nextTitle = titleEl.getAttribute("data-title-" + lang);
      if (nextTitle) document.title = nextTitle;
    }

    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.setAttribute(
        "aria-pressed",
        btn.getAttribute("data-set-lang") === lang ? "true" : "false"
      );
    });

    document.querySelectorAll("[data-placeholder-ko]").forEach(function (el) {
      const ph = el.getAttribute("data-placeholder-" + lang);
      if (ph !== null) el.setAttribute("placeholder", ph);
    });

    document.querySelectorAll("option[data-label-ko]").forEach(function (opt) {
      const label = opt.getAttribute("data-label-" + lang);
      if (label !== null) opt.textContent = label;
    });

    if (typeof window.__filterFaq === "function") {
      window.__filterFaq();
    }
  }

  /* ---------- Theme Management ---------- */
  function detectInitialTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
    return window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute("data-theme", theme);
    if (persist) {
      localStorage.setItem(THEME_KEY, theme);
    }
    document.querySelectorAll("[data-toggle-theme]").forEach(function (btn) {
      btn.textContent = theme === "dark" ? "☀️" : "🌙";
      btn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    });
  }

  /* ---------- Copy Email Helper ---------- */
  function initCopyButtons() {
    document.querySelectorAll("[data-copy-text]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const text = btn.getAttribute("data-copy-text");
        if (!text) return;

        const lang = document.documentElement.lang || "ko";
        const doneLabel = lang === "ko" ? "복사됨 ✓" : "Copied ✓";
        const originalHTML = btn.innerHTML;

        const showDone = function () {
          btn.textContent = doneLabel;
          setTimeout(function () {
            btn.innerHTML = originalHTML;
          }, 1800);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(showDone).catch(showDone);
        } else {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand("copy");
          } catch (_) {}
          document.body.removeChild(ta);
          showDone();
        }
      });
    });
  }

  /* ---------- FAQ Search & Category Filter ---------- */
  function initFaq() {
    const searchInput = document.getElementById("faq-search");
    const items = Array.from(document.querySelectorAll(".faq-item"));
    const chips = Array.from(document.querySelectorAll("[data-faq-cat]"));
    const emptyState = document.getElementById("faq-empty");

    if (!items.length) return;

    let activeCat = "all";

    function filterFaq() {
      const lang = document.documentElement.lang || "ko";
      const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      let visibleCount = 0;

      items.forEach(function (item) {
        const cat = item.getAttribute("data-category") || "general";
        const matchesCat = activeCat === "all" || cat === activeCat;

        let text = "";
        item.querySelectorAll('[data-lang="' + lang + '"]').forEach(function (el) {
          text += " " + el.textContent;
        });
        const matchesQuery = !query || text.toLowerCase().includes(query);

        const show = matchesCat && matchesQuery;
        item.hidden = !show;
        if (show) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    }

    window.__filterFaq = filterFaq;

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeCat = chip.getAttribute("data-faq-cat") || "all";
        chips.forEach(function (c) {
          c.setAttribute("aria-pressed", c === chip ? "true" : "false");
        });
        filterFaq();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", filterFaq);
    }
  }

  /* ---------- Bootstrap ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    applyLang(detectInitialLang(), false);
    applyTheme(detectInitialTheme(), false);

    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-set-lang"), true);
      });
    });

    document.querySelectorAll("[data-toggle-theme]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        applyTheme(current === "dark" ? "light" : "dark", true);
      });
    });

    initCopyButtons();
    initFaq();
  });
})();
