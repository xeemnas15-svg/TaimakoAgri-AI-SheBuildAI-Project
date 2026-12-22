/* =========================================================================
   TaimakoAgri AI — Reusable interface components
   Implements the component list in the UI/UX Deliverable §9:
     SiteHeader, SiteFooter, LanguageSelector         (mounted on every page)
     Notice, CropCard, EnquiryMethodCard, GuidanceCard,
     ReferralNotice, FeedbackControl                  (render helpers, used by FarmAssist)
   ModuleCard and HowItWorksStep are static HTML + CSS patterns (see README).
   ========================================================================= */
(function () {
  "use strict";

  var I = window.TaimakoIcons;
  var L = window.TaimakoI18n;
  var esc = L.escapeHtml;

  var NAV = [
    { id: "home", href: "index.html", key: "nav.home" },
    { id: "about", href: "about.html", key: "nav.about" },
    { id: "farmassist", href: "farmassist.html", key: "nav.farmassist" },
    { id: "how", href: "how-it-works.html", key: "nav.how" },
    { id: "resources", href: "resources.html", key: "nav.resources" },
    { id: "contact", href: "contact.html", key: "nav.contact" }
  ];

  /* ---- LanguageSelector ------------------------------------------------- */
  function languageSelector(opts) {
    var o = opts || {};
    var current = L.getLang();
    return (
      '<div class="lang-toggle' + (o.large ? " lang-toggle--lg" : "") + '" role="group" aria-label="' + esc(L.t("lang.label")) + ' / Language" data-component="language-selector">' +
      langBtn("ha", "Hausa", current) +
      langBtn("en", "English", current) +
      "</div>"
    );
  }
  function langBtn(code, label, current) {
    /* Language names are always written in their own language. */
    return '<button type="button" lang="' + code + '" data-set-lang="' + code + '" aria-pressed="' + (current === code) + '">' + label + "</button>";
  }
  function syncLanguageSelectors() {
    var current = L.getLang();
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === current));
    });
  }

  /* ---- SiteHeader ------------------------------------------------------- */
  function siteHeader(page) {
    var links = NAV.map(function (n) {
      var current = n.id === page ? ' aria-current="page"' : "";
      return '<li><a href="' + n.href + '"' + current + ' data-i18n="' + n.key + '"></a></li>';
    }).join("");

    return (
      '<a class="skip-link" href="#main" data-i18n="nav.skip"></a>' +
      '<div class="container site-header__inner">' +
        '<a class="brand" href="index.html" aria-label="TaimakoAgri AI — home">' + I.logo +
          '<span class="brand__text"><span class="brand__name">TaimakoAgri<span class="brand__ai">AI</span></span>' +
          '<span class="brand__tag" data-i18n="brand.tagline"></span></span></a>' +
        '<nav class="site-nav" data-i18n-attr="aria-label:nav.main"><ul>' + links + "</ul></nav>" +
        '<div class="site-header__actions">' +
          languageSelector() +
          '<a class="btn btn--primary site-header__cta" href="farmassist.html">' + I.icon("sprout") + '<span data-i18n="cta.getSupport"></span></a>' +
          '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" data-i18n-attr="aria-label:nav.menu">' + I.icon("menu") + "</button>" +
        "</div>" +
      "</div>" +
      '<div class="mobile-nav" id="mobile-nav" hidden>' +
        '<div class="container"><ul>' + links + "</ul>" +
          '<div class="mobile-nav__footer">' + languageSelector({ large: true }) +
            '<a class="btn btn--primary btn--block btn--lg" href="farmassist.html">' + I.icon("sprout") + '<span data-i18n="cta.getSupport"></span></a>' +
          "</div></div>" +
      "</div>" +
      '<div class="lang-banner" role="status" hidden><div class="container">' + I.icon("info") + "<span></span></div></div>"
    );
  }

  /* ---- SiteFooter ------------------------------------------------------- */
  function siteFooter() {
    var year = new Date().getFullYear();
    return (
      '<div class="container">' +
        '<div class="footer-grid">' +
          "<div>" +
            '<a class="brand" href="index.html">' + I.logo +
              '<span class="brand__text"><span class="brand__name">TaimakoAgri<span class="brand__ai">AI</span></span>' +
              '<span class="brand__tag" data-i18n="brand.tagline"></span></span></a>' +
            '<p data-i18n="footer.about"></p>' +
            '<p class="mb-0" data-i18n="footer.fellowship"></p>' +
          "</div>" +
          '<nav aria-labelledby="footer-explore"><h2 id="footer-explore" data-i18n="footer.explore"></h2><ul>' +
            '<li><a href="index.html" data-i18n="nav.home"></a></li>' +
            '<li><a href="about.html" data-i18n="nav.about"></a></li>' +
            '<li><a href="farmassist.html" data-i18n="nav.farmassist"></a></li>' +
            '<li><a href="how-it-works.html" data-i18n="nav.how"></a></li>' +
          "</ul></nav>" +
          '<nav aria-labelledby="footer-help"><h2 id="footer-help" data-i18n="footer.help"></h2><ul>' +
            '<li><a href="resources.html" data-i18n="nav.resources"></a></li>' +
            '<li><a href="contact.html" data-i18n="nav.contact"></a></li>' +
            '<li><a href="privacy.html" data-i18n="nav.privacy"></a></li>' +
          "</ul></nav>" +
        "</div>" +
        '<div class="footer-bottom"><span>&copy; ' + year + ' TaimakoAgri AI · Kaduna State, Nigeria</span><span data-i18n="footer.prototype"></span></div>' +
      "</div>"
    );
  }

  /* ---- Mount shared chrome --------------------------------------------- */
  function mount() {
    var page = document.body.getAttribute("data-page") || "";
    var header = document.querySelector("[data-component='site-header']");
    var footer = document.querySelector("[data-component='site-footer']");
    if (header) { header.classList.add("site-header"); header.innerHTML = siteHeader(page); }
    if (footer) { footer.classList.add("site-footer"); footer.innerHTML = siteFooter(); }

    /* Static-page icon hooks: <span data-icon="sprout"></span>, <span data-crop-art="maize"></span>, <span data-logo></span> */
    document.querySelectorAll("[data-icon]").forEach(function (el) { el.innerHTML = I.icon(el.getAttribute("data-icon")); });
    document.querySelectorAll("[data-crop-art]").forEach(function (el) { el.innerHTML = I.crop(el.getAttribute("data-crop-art")); });
    document.querySelectorAll("[data-logo]").forEach(function (el) { el.innerHTML = I.logo; });

    /* Language buttons anywhere on the page (event delegation). */
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-set-lang]");
      if (btn) { L.setLang(btn.getAttribute("data-set-lang")); }
    });

    /* Mobile menu */
    var toggle = document.querySelector(".menu-toggle");
    var panel = document.getElementById("mobile-nav");
    if (toggle && panel) {
      toggle.addEventListener("click", function () {
        var open = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!open));
        toggle.setAttribute("aria-label", L.t(open ? "nav.menu" : "nav.close"));
        toggle.innerHTML = I.icon(open ? "menu" : "x");
        panel.hidden = open;
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { toggle.click(); toggle.focus(); }
      });
    }

    /* Hausa review banner */
    L.onApply(function (state) {
      syncLanguageSelectors();
      var banner = document.querySelector(".lang-banner");
      if (!banner) return;
      if (state.lang === "en") { banner.hidden = true; return; }
      var msg = L.t("lang.banner") + (state.partial ? " " + L.t("lang.bannerPartial") : "");
      banner.querySelector("span").textContent = msg;
      banner.hidden = false;
    });

    L.apply();
  }

  /* =======================================================================
     Render helpers used by FarmAssist (return HTML strings)
     ======================================================================= */

  /* Notice — tone: info | caution | error | success */
  function notice(tone, bodyHtml, titleHtml, opts) {
    var icons = { info: "info", caution: "alert", error: "alert", success: "checkCircle" };
    var role = (opts && opts.role) || (tone === "error" ? "alert" : "");
    return (
      '<div class="notice notice--' + tone + '"' + (role ? ' role="' + role + '"' : "") + ">" + I.icon(icons[tone] || "info") +
      "<div>" + (titleHtml ? '<strong class="notice__title">' + titleHtml + "</strong>" : "") + bodyHtml + "</div></div>"
    );
  }

  /* CropCard */
  function cropCard(crop, selected) {
    return (
      '<button type="button" class="choice-card choice-card--crop" data-crop="' + crop + '" aria-pressed="' + Boolean(selected) + '">' +
      '<span class="choice-card__art">' + I.crop(crop) + "</span>" +
      '<span class="choice-card__label">' + L.tHtml("crop." + crop) + "</span>" +
      '<span class="choice-card__chev">' + I.icon("arrowRight") + "</span></button>"
    );
  }

  /* EnquiryMethodCard */
  function enquiryMethodCard(method, selected) {
    var map = { photo: "camera", text: "chat", voice: "mic" };
    return (
      '<button type="button" class="choice-card choice-card--method" data-method="' + method + '" aria-pressed="' + Boolean(selected) + '">' +
      '<span class="choice-card__icon">' + I.icon(map[method]) + "</span>" +
      '<span class="choice-card__body"><span class="choice-card__label">' + L.tHtml("method." + method + ".title") + "</span>" +
      '<span class="choice-card__desc">' + L.tHtml("method." + method + ".desc") + "</span></span>" +
      '<span class="choice-card__chev">' + I.icon("arrowRight") + "</span></button>"
    );
  }

  /* ReferralNotice */
  function referralNotice(opts) {
    var o = opts || {};
    return (
      '<section class="referral' + (o.strong ? " referral--strong" : "") + '" aria-labelledby="referral-title">' +
      '<div class="referral__icon">' + I.icon("expert") + "</div><div>" +
      '<h3 id="referral-title">' + L.tHtml(o.titleKey || "fa.referral.title") + "</h3>" +
      "<p>" + L.tHtml(o.bodyKey || "fa.referral.body") + "</p>" +
      '<p class="referral__pending">' + L.tHtml("fa.referral.pending") + "</p>" +
      "</div></section>"
    );
  }

  /* GuidanceCard — response content arrives from the API (here, the mock). */
  function guidanceCard(res) {
    var list = function (items) { return "<ul>" + items.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>"; };
    var contentLang = res.language && res.language !== L.getLang() ? ' lang="' + res.language + '"' : "";
    return (
      '<article class="guidance">' +
        '<header class="guidance__head">' +
          '<div class="cluster">' + (res.demo ? '<span class="badge badge--demo">' + L.tHtml("fa.result.demoTag") + "</span>" : "") +
          '<span class="badge badge--leaf">' + L.tHtml("crop." + res.crop) + "</span></div>" +
          "<h2 tabindex=\"-1\" data-focus>" + L.tHtml("fa.result.prelimTitle") + "</h2>" +
          '<p class="guidance__summary"' + contentLang + ">" + esc(res.summary) + "</p>" +
        "</header>" +
        notice("caution", "<p>" + L.tHtml("fa.result.prelimNote") + "</p>") +
        '<div class="guidance__body"' + contentLang + ">" +
          section("search", "fa.result.observed", list(res.observed)) +
          section("list", "fa.result.possible", list(res.possible)) +
          section("question", "fa.result.uncertainty", "<p>" + esc(res.uncertainty) + "</p>", "guidance__section--uncertainty") +
          section("checkCircle", "fa.result.next", list(res.nextSteps)) +
        "</div>" +
      "</article>"
    );
  }
  function section(icon, key, body, extra) {
    return '<section class="guidance__section' + (extra ? " " + extra : "") + '"><h3>' + I.icon(icon) + L.tHtml(key) + "</h3>" + body + "</section>";
  }

  /* FeedbackControl */
  function feedbackControl() {
    var opt = function (value, icon, key) {
      return '<label class="feedback__opt"><input type="radio" name="usefulness" value="' + value + '" class="visually-hidden">' +
        '<span class="feedback__btn">' + I.icon(icon) + "<span>" + L.tHtml(key) + "</span></span></label>";
    };
    return (
      '<form class="feedback card" data-component="feedback" novalidate>' +
        '<fieldset><legend><h3 class="mb-0">' + L.tHtml("fa.feedback.title") + "</h3></legend>" +
          '<div class="feedback__opts">' + opt("helpful", "smile", "fa.feedback.yes") + opt("somewhat", "meh", "fa.feedback.somewhat") + opt("not_helpful", "frown", "fa.feedback.no") + "</div>" +
        "</fieldset>" +
        '<div class="field mt-4"><label for="feedback-comment">' + L.tHtml("fa.feedback.comment") + "</label>" +
          '<textarea id="feedback-comment" class="textarea" rows="3" maxlength="500"></textarea></div>' +
        '<p class="field__hint">' + L.tHtml("fa.feedback.noAccount") + "</p>" +
        '<div class="feedback__status" aria-live="polite"></div>' +
        '<button type="submit" class="btn btn--secondary">' + L.tHtml("fa.feedback.send") + "</button>" +
      "</form>"
    );
  }

  window.TaimakoUI = {
    languageSelector: languageSelector,
    notice: notice,
    cropCard: cropCard,
    enquiryMethodCard: enquiryMethodCard,
    referralNotice: referralNotice,
    guidanceCard: guidanceCard,
    feedbackControl: feedbackControl
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
