/* ==========================================================================
   My App Support — Shared Client Script (Pure Vanilla JS)
   - Bilingual KO / EN toggle (?lang=ko|en, localStorage, browser default)
   - Light / Dark theme toggle (localStorage + prefers-color-scheme)
   - FAQ live search & category filtering
   - In-site Contact Form (Formspree / Web3Forms + automatic mailto fallback)
   ========================================================================== */

(function () {
  "use strict";

  // ------------------------------------------------------------------------
  // Configuration: Paste your Formspree or Web3Forms endpoint here to send
  // form submissions directly without opening an email app.
  // Example (Formspree): "https://formspree.io/f/yourFormId"
  // Leave empty ("") to use the built-in mailto + copy fallback automatically.
  // ------------------------------------------------------------------------
  const CONTACT_CONFIG = {
    FORM_ENDPOINT: "",
    SUPPORT_EMAIL: "jeahana@gmail.com",
  };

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

    // Update page title if bilingual attributes exist on <title>
    const titleEl = document.querySelector("title");
    if (titleEl) {
      const nextTitle = titleEl.getAttribute("data-title-" + lang);
      if (nextTitle) document.title = nextTitle;
    }

    // Update toggle buttons
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.setAttribute(
        "aria-pressed",
        btn.getAttribute("data-set-lang") === lang ? "true" : "false"
      );
    });

    // Update placeholders
    document.querySelectorAll("[data-placeholder-ko]").forEach(function (el) {
      const ph = el.getAttribute("data-placeholder-" + lang);
      if (ph !== null) el.setAttribute("placeholder", ph);
    });

    // Update <option> labels
    document.querySelectorAll("option[data-label-ko]").forEach(function (opt) {
      const label = opt.getAttribute("data-label-" + lang);
      if (label !== null) opt.textContent = label;
    });

    // Re-run FAQ filter if present so search matches current language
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

  /* ---------- Contact Form Handler ---------- */
  function initContactForm() {
    const form = document.getElementById("support-contact-form");
    if (!form) return;

    const statusBox = document.getElementById("form-status");
    const submitBtn = form.querySelector('button[type="submit"]');
    const fallbackBox = document.getElementById("mailto-fallback-box");
    const fallbackPreview = document.getElementById("mailto-preview-text");
    const fallbackCopyBtn = document.getElementById("mailto-copy-btn");

    function showStatus(type, koMsg, enMsg) {
      const lang = document.documentElement.lang || "ko";
      statusBox.className = "form-status is-visible " + (type === "error" ? "is-error" : "is-success");
      statusBox.textContent = lang === "ko" ? koMsg : enMsg;
    }

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const lang = document.documentElement.lang || "ko";

      if (!form.reportValidity()) return;

      const formData = new FormData(form);
      const appName = formData.get("app") || "ZeroCal";
      const category = formData.get("category") || "";
      const email = (formData.get("email") || "").toString().trim();
      const platform = formData.get("platform") || "";
      const appVersion = (formData.get("app_version") || "").toString().trim();
      const subject = (formData.get("subject") || "").toString().trim();
      const message = (formData.get("message") || "").toString().trim();

      const endpoint = form.getAttribute("data-endpoint") || CONTACT_CONFIG.FORM_ENDPOINT;

      // Mode 1: Direct submission via configured Formspree / Web3Forms endpoint
      if (endpoint) {
        submitBtn.disabled = true;
        try {
          const response = await fetch(endpoint, {
            method: "POST",
            body: formData,
            headers: { Accept: "application/json" },
          });

          if (response.ok) {
            form.reset();
            showStatus(
              "success",
              "문의가 정상적으로 접수되었습니다. 확인 후 입력하신 이메일로 답변드리겠습니다.",
              "Your inquiry has been submitted. We will reply to your email address shortly."
            );
          } else {
            throw new Error("Submission failed");
          }
        } catch (_) {
          showStatus(
            "error",
            "전송 중 오류가 발생했습니다. 잠시 후 다시 시도하거나 이메일(" + CONTACT_CONFIG.SUPPORT_EMAIL + ")로 직접 문의해 주세요.",
            "Failed to send your message. Please try again or email us directly at " + CONTACT_CONFIG.SUPPORT_EMAIL + "."
          );
        } finally {
          submitBtn.disabled = false;
        }
        return;
      }

      // Mode 2: Built-in Mailto + Copy Fallback (works immediately on GitHub Pages without backend)
      const fullSubject = "[" + appName + "][" + category + "] " + subject;
      const bodyLines = [
        "App: " + appName,
        "Category: " + category,
        "Reply Email: " + email,
        "Platform / Device: " + (platform || "-"),
        "App Version: " + (appVersion || "-"),
        "----------------------------------------",
        message,
      ];
      const bodyText = bodyLines.join("\n");

      const mailtoUrl =
        "mailto:" +
        encodeURIComponent(CONTACT_CONFIG.SUPPORT_EMAIL) +
        "?subject=" +
        encodeURIComponent(fullSubject) +
        "&body=" +
        encodeURIComponent(bodyText);

      if (fallbackBox && fallbackPreview) {
        fallbackPreview.textContent =
          "To: " + CONTACT_CONFIG.SUPPORT_EMAIL + "\nSubject: " + fullSubject + "\n\n" + bodyText;
        fallbackBox.hidden = false;
        if (fallbackCopyBtn) {
          fallbackCopyBtn.setAttribute("data-copy-text", fallbackPreview.textContent);
        }
      }

      showStatus(
        "success",
        "이메일 작성 창을 열었습니다. 메일 앱이 열리지 않는 경우 아래 내용을 복사하여 " +
          CONTACT_CONFIG.SUPPORT_EMAIL +
          " 로 보내주세요.",
        "Opened your email app with the pre-filled inquiry. If it did not open, copy the message below and send it to " +
          CONTACT_CONFIG.SUPPORT_EMAIL +
          "."
      );

      window.location.href = mailtoUrl;
    });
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
    initContactForm();
  });
})();
