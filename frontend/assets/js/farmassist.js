/* =========================================================================
   TaimakoAgri AI — FarmAssist application (guest journey)

   Implements Workflow doc §5–§9 as a single-page flow:
     welcome (language + service notice) → crop → method → photo | text
     → review → processing → result | low | clarify | error
   • Guest-first: no account, no sign-up anywhere in the journey.
   • Each step is pushed to browser history so the phone's Back button works.
   • Nothing is persisted except the language preference; the session
     reference lives in sessionStorage and is cleared when the tab closes.
   ========================================================================= */
(function () {
  "use strict";

  var cfg = window.TAIMAKO_CONFIG;
  var L = window.TaimakoI18n;
  var UI = window.TaimakoUI;
  var I = window.TaimakoIcons;
  var API = window.TaimakoAPI;
  var t = L.t, h = L.tHtml, esc = L.escapeHtml;

  var root = document.getElementById("fa-app");
  if (!root) return;

  /* ---- State ------------------------------------------------------------ */
  function freshState() {
    return {
      step: "welcome",
      crop: null,
      method: null,
      photo: null,          // { blob, url, origSize, newSize, dark }
      photoBusy: false,
      photoError: null,     // { key, vars }
      context: { started: "", part: "", note: "" },
      question: "",
      textError: null,
      demoOutcome: "guidance",
      answers: null,
      response: null,
      feedbackSent: false,
      flash: null           // one-time notice { tone, key }
    };
  }
  var state = freshState();
  var inflight = null;      // AbortController for the current submission
  var stageTimers = [];
  var firstRender = true;

  /* Random, temporary session reference — never treated as identity (Workflow §10). */
  function sessionId() {
    var key = cfg.storageKeys.session, id = null;
    try { id = sessionStorage.getItem(key); } catch (e) { /* ignore */ }
    if (!id) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
        : "s-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      try { sessionStorage.setItem(key, id); } catch (e) { /* ignore */ }
    }
    return id;
  }

  /* ---- Routing ---------------------------------------------------------- */
  var PREV = { crop: "welcome", method: "crop", photo: "method", text: "method", clarify: "review", error: "review" };
  var STEP_INDEX = { crop: 1, method: 2, photo: 3, text: 3, review: 4, processing: 5, result: 5, low: 5, clarify: 5, error: 5 };

  function detailsValid() {
    if (state.method === "photo") return Boolean(state.photo);
    if (state.method === "text") return state.question.trim().length >= cfg.text.minLength;
    return false;
  }

  function allowed(step) {
    switch (step) {
      case "welcome": case "crop": return true;
      case "method": return Boolean(state.crop);
      case "photo": return Boolean(state.crop) && state.method === "photo";
      case "text": return Boolean(state.crop) && state.method === "text";
      case "review": return Boolean(state.crop) && detailsValid();
      case "result": case "low": case "clarify": return Boolean(state.response);
      case "error": return detailsValid();
      default: return false; // "processing" is never re-entered from history
    }
  }

  function goTo(step, opts) {
    var o = opts || {};
    state.step = step;
    var entry = { fa: step };
    if (o.replace) history.replaceState(entry, "", "#" + step);
    else history.pushState(entry, "", "#" + step);
    render();
  }

  window.addEventListener("popstate", function (e) {
    var step = e.state && e.state.fa;
    if (inflight) { inflight.abort(); }
    if (!step) step = "welcome";
    if (!allowed(step)) step = allowed("review") ? "review" : state.crop ? "method" : "welcome";
    state.step = step;
    render();
  });

  /* ---- Shell ------------------------------------------------------------ */
  function stepper() {
    var idx = STEP_INDEX[state.step];
    if (!idx) return "";
    var keys = ["fa.steps.crop", "fa.steps.method", "fa.steps.details", "fa.steps.review", "fa.steps.result"];
    var items = keys.map(function (k, i) {
      var n = i + 1;
      var cls = n < idx ? "is-done" : n === idx ? "is-current" : "";
      var aria = n === idx ? ' aria-current="step"' : "";
      return '<li class="' + cls + '"' + aria + '><span class="stepper__dot">' + (n < idx ? I.icon("check") : n) + '</span><span class="stepper__label">' + h(k) + "</span></li>";
    }).join("");
    return '<nav class="stepper" aria-label="' + esc(t("fa.progress")) + '"><ol>' + items + "</ol></nav>";
  }

  function topBar() {
    var prev = PREV[state.step];
    var back = prev ? '<button type="button" class="btn btn--ghost" data-action="back">' + I.icon("arrowLeft") + h("fa.back") + "</button>" : "<span></span>";
    var crop = state.crop && state.step !== "crop" ? '<span class="badge badge--leaf fa-crop-chip">' + h("crop." + state.crop) + "</span>" : "";
    return '<div class="fa-topbar">' + back + crop + "</div>";
  }

  function render(opts) {
    var quiet = opts && opts.quiet; // true for language switches: don't move focus
    clearStageTimers();
    var screens = { welcome: viewWelcome, crop: viewCrop, method: viewMethod, photo: viewPhoto, text: viewText, review: viewReview, processing: viewProcessing, result: viewResult, low: viewLow, clarify: viewClarify, error: viewError };
    var view = screens[state.step] || viewWelcome;
    var showTop = ["welcome", "processing", "result", "low"].indexOf(state.step) === -1;

    root.innerHTML =
      (cfg.demoMode ? '<div class="fa-demo">' + I.icon("info") + "<span>" + h("fa.demoBanner") + "</span></div>" : "") +
      stepper() +
      '<div class="fa-card">' + (showTop ? topBar() : "") + view() + "</div>";

    L.apply();
    bind();
    if (state.step === "processing") runStages();

    if (!firstRender && !quiet) {
      var focusEl = root.querySelector("[data-focus]");
      if (focusEl) focusEl.focus({ preventScroll: true });
      root.scrollIntoView({ block: "start", behavior: "auto" });
    }
    firstRender = false;
  }

  function heading(key, vars, tag) {
    var el = tag || "h1";
    return "<" + el + ' class="fa-title" tabindex="-1" data-focus>' + h(key, vars) + "</" + el + ">";
  }

  function actions(primaryHtml, secondaryHtml) {
    return '<div class="fa-actions">' + (secondaryHtml || "") + (primaryHtml || "") + "</div>";
  }

  function flash() {
    if (!state.flash) return "";
    var f = state.flash; state.flash = null;
    return UI.notice(f.tone, "<p>" + h(f.key) + "</p>", null, { role: "status" });
  }

  function cropName() { return t("crop." + state.crop).toLowerCase(); }

  /* ---- Screens ---------------------------------------------------------- */
  function viewWelcome() {
    return (
      '<div class="fa-welcome">' +
        '<div class="fa-welcome__logo">' + I.logo + "</div>" +
        heading("fa.welcome.title") +
        '<p class="fa-lead">' + h("fa.welcome.lead") + "</p>" +
        '<h2 class="fa-label">' + I.icon("globe") + h("fa.welcome.chooseLang") + "</h2>" +
        UI.languageSelector({ large: true }) +
        UI.notice("info",
          '<ul class="fa-notice-list"><li>' + h("fa.welcome.notice1") + "</li><li>" + h("fa.welcome.notice2") + "</li><li>" + h("fa.welcome.notice3") + "</li></ul>",
          h("fa.welcome.noticeTitle")) +
        '<button type="button" class="btn btn--primary btn--lg btn--block" data-action="start">' + h("fa.welcome.start") + I.icon("arrowRight") + "</button>" +
        '<p class="fa-hint">' + I.icon("guest") + h("fa.welcome.guestNote") + "</p>" +
      "</div>"
    );
  }

  function viewCrop() {
    var cards = cfg.supportedCrops.map(function (c) { return UI.cropCard(c, state.crop === c); }).join("");
    return (
      heading("fa.crop.title") +
      '<p class="fa-lead">' + h("fa.crop.lead") + "</p>" +
      '<div class="choice-grid choice-grid--crops">' + cards + "</div>" +
      '<p class="fa-hint">' + I.icon("info") + h("fa.crop.otherNote") + "</p>"
    );
  }

  function viewMethod() {
    var f = cfg.features;
    var cards = (f.photoEnquiry ? UI.enquiryMethodCard("photo", state.method === "photo") : "") +
      (f.textEnquiry ? UI.enquiryMethodCard("text", state.method === "text") : "") +
      (f.voiceEnquiry ? UI.enquiryMethodCard("voice", state.method === "voice") : "");
    return (
      heading("fa.method.title") +
      '<p class="fa-lead">' + h("fa.method.lead") + "</p>" +
      '<div class="choice-grid">' + cards + "</div>" +
      UI.notice("caution", "<p>" + h("notice.preliminary") + "</p>")
    );
  }

  function chipGroup(name, legendKey, options, selected) {
    var chips = options.map(function (o) {
      var id = name + "-" + o.value;
      return '<label class="chip" for="' + id + '"><input type="radio" class="visually-hidden" id="' + id + '" name="' + name + '" value="' + o.value + '"' + (selected === o.value ? " checked" : "") + "><span>" + h(o.key) + "</span></label>";
    }).join("");
    return '<fieldset class="field chip-group"><legend>' + h(legendKey) + '</legend><div class="chip-group__items">' + chips + "</div></fieldset>";
  }

  function viewPhoto() {
    var p = state.photo;
    var panel;
    if (state.photoBusy) {
      panel = '<div class="upload upload--busy"><span class="spinner" aria-hidden="true"></span><p class="mb-0">' + h("fa.photo.checking") + "</p></div>";
    } else if (p) {
      panel =
        '<div class="upload upload--filled">' +
          '<img class="upload__preview" src="' + p.url + '" alt="' + esc(t("fa.photo.previewAlt")) + '">' +
          '<div class="upload__meta">' +
            UI.notice("success", "<p>" + h("fa.photo.ok") + "</p>", null, { role: "status" }) +
            (p.newSize < p.origSize ? '<p class="fa-hint">' + h("fa.photo.reduced", { from: formatBytes(p.origSize), to: formatBytes(p.newSize) }) + "</p>" : "") +
            (p.dark ? UI.notice("caution", "<p>" + h("fa.photo.warn.dark") + "</p>") : "") +
            '<div class="cluster">' +
              '<button type="button" class="btn btn--secondary" data-action="pick-gallery">' + I.icon("refresh") + h("fa.photo.replace") + "</button>" +
              '<button type="button" class="btn btn--ghost" data-action="remove-photo">' + I.icon("x") + h("fa.photo.remove") + "</button>" +
            "</div>" +
          "</div>" +
        "</div>";
    } else {
      panel =
        '<div class="upload">' +
          '<div class="upload__art">' + I.icon("camera") + "</div>" +
          '<div class="upload__buttons">' +
            '<button type="button" class="btn btn--primary btn--lg" data-action="pick-camera">' + I.icon("camera") + h("fa.photo.take") + "</button>" +
            '<button type="button" class="btn btn--secondary btn--lg" data-action="pick-gallery">' + I.icon("gallery") + h("fa.photo.choose") + "</button>" +
          "</div>" +
          '<p class="fa-hint mb-0">JPG, PNG, WebP · max ' + formatBytes(cfg.upload.maxBytes) + "</p>" +
        "</div>";
    }

    var err = state.photoError ? UI.notice("error", "<p>" + h(state.photoError.key, state.photoError.vars) + "</p>") : "";
    var tips = [["sun", "fa.photo.tip1"], ["focus", "fa.photo.tip2"], ["hand", "fa.photo.tip3"], ["sprout", "fa.photo.tip4"]]
      .map(function (x) { return "<li>" + I.icon(x[0]) + "<span>" + h(x[1]) + "</span></li>"; }).join("");

    return (
      heading("fa.photo.title", { crop: cropName() }) +
      UI.notice("info", "<p>" + h("fa.photo.privacy") + "</p>", h("fa.photo.privacyTitle")) +
      '<div class="fa-tips"><h2 class="fa-label">' + h("fa.photo.tipsTitle") + '</h2><ul class="tip-list">' + tips + "</ul></div>" +
      '<div class="fa-upload-status" aria-live="polite">' + err + "</div>" +
      panel +
      '<input type="file" id="fa-camera" accept="image/*" capture="environment" class="visually-hidden" tabindex="-1" aria-hidden="true">' +
      '<input type="file" id="fa-gallery" accept="' + cfg.upload.acceptedTypes.join(",") + '" class="visually-hidden" tabindex="-1" aria-hidden="true">' +
      chipGroup("started", "fa.ctx.when", [
        { value: "today", key: "fa.ctx.when.today" }, { value: "week", key: "fa.ctx.when.week" },
        { value: "more", key: "fa.ctx.when.more" }, { value: "unsure", key: "fa.ctx.when.unsure" }], state.context.started) +
      chipGroup("part", "fa.ctx.part", [
        { value: "leaves", key: "fa.ctx.part.leaves" }, { value: "stem", key: "fa.ctx.part.stem" },
        { value: "fruit", key: "fa.ctx.part.fruit" }, { value: "roots", key: "fa.ctx.part.roots" },
        { value: "whole", key: "fa.ctx.part.whole" }], state.context.part) +
      '<div class="field"><label for="fa-note">' + h("fa.ctx.note") + "</label>" +
        '<textarea id="fa-note" class="textarea textarea--sm" rows="3" maxlength="500">' + esc(state.context.note) + "</textarea></div>" +
      '<p><button type="button" class="link-btn" data-action="switch-text">' + I.icon("chat") + h("fa.photo.switchText") + "</button></p>" +
      actions('<button type="button" class="btn btn--primary btn--lg" data-action="photo-continue">' + h("fa.continue") + I.icon("arrowRight") + "</button>")
    );
  }

  function viewText() {
    var err = state.textError;
    var warn = otherCropMention(state.question);
    return (
      heading("fa.text.title", { crop: cropName() }) +
      '<div class="field">' +
        '<label for="fa-question">' + h("fa.text.label") + "</label>" +
        '<p class="field__hint" id="fa-question-hint">' + h("fa.text.hint") + "</p>" +
        '<textarea id="fa-question" class="textarea" rows="6" maxlength="' + cfg.text.maxLength + '" aria-describedby="fa-question-hint fa-question-count' + (err ? " fa-question-error" : "") + '"' + (err ? ' aria-invalid="true"' : "") + ">" + esc(state.question) + "</textarea>" +
        '<div class="field__row"><p class="field__error" id="fa-question-error" role="alert">' + (err ? h(err.key, err.vars) : "") + "</p>" +
        '<p class="field__hint" id="fa-question-count">' + h("fa.text.count", { n: state.question.length, max: cfg.text.maxLength }) + "</p></div>" +
      "</div>" +
      '<div class="fa-other-crop" aria-live="polite">' + (warn ? UI.notice("caution", "<p>" + h("fa.text.warn.otherCrop", { other: esc(warn) }) + "</p>") : "") + "</div>" +
      '<div class="example"><span class="example__title">' + I.icon("info") + h("fa.text.examplesTitle") + "</span>" +
        "<p>" + h("fa.text.example." + state.crop) + "</p></div>" +
      actions('<button type="button" class="btn btn--primary btn--lg" data-action="text-continue">' + h("fa.continue") + I.icon("arrowRight") + "</button>")
    );
  }

  function row(labelKey, valueHtml, editStep) {
    return '<div class="review__row"><dt>' + h(labelKey) + "</dt><dd>" + valueHtml + "</dd>" +
      (editStep ? '<dd class="review__edit"><button type="button" class="link-btn" data-goto="' + editStep + '">' + I.icon("edit") + h("fa.edit") + "</button></dd>" : "<dd></dd>") +
      "</div>";
  }

  function viewReview() {
    var none = '<span class="text-muted">' + h("fa.review.none") + "</span>";
    var rows = row("fa.review.crop", h("crop." + state.crop), "crop") +
      row("fa.review.method", h("fa.method." + state.method + ".short"), "method");
    if (state.method === "photo") {
      rows += row("fa.review.photo", '<img class="review__thumb" src="' + state.photo.url + '" alt="' + esc(t("fa.photo.previewAlt")) + '">', "photo") +
        row("fa.review.when", state.context.started ? h("fa.ctx.when." + state.context.started) : none, "photo") +
        row("fa.review.part", state.context.part ? h("fa.ctx.part." + state.context.part) : none, "photo") +
        row("fa.review.note", state.context.note ? esc(state.context.note) : none, "photo");
    } else {
      rows += row("fa.review.question", '<span class="review__quote">' + esc(state.question) + "</span>", "text");
    }
    rows += row("fa.review.language", L.getLang() === "ha" ? "Hausa" : "English", null);

    var demo = cfg.demoMode && !cfg.api.baseUrl
      ? '<div class="field demo-field"><label for="fa-demo">' + I.icon("info") + h("fa.review.demoLabel") + "</label>" +
        '<p class="field__hint">' + h("fa.review.demoHint") + "</p>" +
        '<select id="fa-demo" class="select">' +
          ["guidance", "lowConfidence", "clarify", "network"].map(function (v) {
            return '<option value="' + v + '"' + (state.demoOutcome === v ? " selected" : "") + ">" + esc(t("fa.demo." + v)) + "</option>";
          }).join("") +
        "</select></div>"
      : "";

    return (
      flash() +
      heading("fa.review.title") +
      '<p class="fa-lead">' + h("fa.review.lead") + "</p>" +
      '<dl class="review">' + rows + "</dl>" +
      demo +
      '<p class="fa-hint">' + I.icon("lock") + h("fa.review.session", { id: sessionId().slice(0, 8) }) + "</p>" +
      actions('<button type="button" class="btn btn--primary btn--lg" data-action="submit">' + h("fa.review.submit") + I.icon("arrowRight") + "</button>")
    );
  }

  function viewProcessing() {
    var stages = ["fa.processing.sending", "fa.processing.checking", "fa.processing.preparing"];
    return (
      '<div class="processing">' +
        '<span class="spinner spinner--lg" aria-hidden="true"></span>' +
        heading("fa.processing.title") +
        '<ol class="processing__stages" aria-live="polite">' +
          stages.map(function (k, i) { return '<li data-stage="' + i + '"' + (i === 0 ? ' class="is-active"' : "") + ">" + I.icon("check") + "<span>" + h(k) + "</span></li>"; }).join("") +
        "</ol>" +
        '<p class="fa-hint">' + I.icon("clock") + h("fa.processing.note") + "</p>" +
        '<button type="button" class="btn btn--secondary" data-action="cancel">' + h("fa.processing.cancel") + "</button>" +
      "</div>"
    );
  }

  function langFallbackNotice(res) {
    return res.language && res.language !== L.getLang() ? UI.notice("info", "<p>" + h("fa.result.langFallback") + "</p>") : "";
  }

  function feedbackBlock() {
    return state.feedbackSent
      ? UI.notice("success", "<p>" + h("fa.feedback.thanks") + "</p>", null, { role: "status" })
      : UI.feedbackControl();
  }

  function viewResult() {
    var res = state.response;
    return (
      UI.guidanceCard(res) +
      langFallbackNotice(res) +
      UI.referralNotice() +
      feedbackBlock() +
      actions(
        '<button type="button" class="btn btn--primary" data-action="new">' + I.icon("refresh") + h("fa.startOver") + "</button>",
        '<button type="button" class="btn btn--secondary" data-action="follow-up">' + I.icon("chat") + h("fa.followUp") + "</button>"
      )
    );
  }

  function viewLow() {
    var res = state.response;
    var retake = state.method === "photo"
      ? '<button type="button" class="btn btn--secondary" data-action="retake">' + I.icon("camera") + h("fa.low.retake") + "</button>" : "";
    return (
      '<div class="outcome outcome--caution"><div class="outcome__icon">' + I.icon("alert") + "</div>" +
        (res.demo ? '<span class="badge badge--demo">' + h("fa.result.demoTag") + "</span>" : "") +
        heading("fa.low.title") +
        '<p class="fa-lead">' + h("fa.low.lead") + "</p></div>" +
      '<h2 class="fa-label">' + h("fa.low.reasonsTitle") + "</h2>" +
      '<ul class="fa-reasons"><li>' + h("fa.low.r1") + "</li><li>" + h("fa.low.r2") + "</li><li>" + h("fa.low.r3") + "</li></ul>" +
      UI.referralNotice({ strong: true, titleKey: "fa.low.expertTitle", bodyKey: "fa.low.expertBody" }) +
      feedbackBlock() +
      actions(
        '<button type="button" class="btn btn--primary" data-action="new">' + I.icon("refresh") + h("fa.startOver") + "</button>",
        retake + '<button type="button" class="btn btn--secondary" data-action="switch-text">' + I.icon("chat") + h("fa.low.askText") + "</button>"
      )
    );
  }

  function viewClarify() {
    var qs = (state.response.questions || []).map(function (q) {
      var answer = state.answers && state.answers[q.id];
      var chips = q.options.map(function (o) {
        var id = "q-" + q.id + "-" + o.value;
        var label = o.key ? h(o.key) : esc(o.label);
        return '<label class="chip" for="' + id + '"><input type="radio" class="visually-hidden" id="' + id + '" name="q-' + q.id + '" value="' + esc(o.value) + '"' + (answer === o.value ? " checked" : "") + "><span>" + label + "</span></label>";
      }).join("");
      return '<fieldset class="field chip-group"><legend>' + (q.key ? h(q.key) : esc(q.label)) + '</legend><div class="chip-group__items">' + chips + "</div></fieldset>";
    }).join("");

    return (
      '<div class="outcome outcome--info"><div class="outcome__icon">' + I.icon("question") + "</div>" +
        heading("fa.clarify.title") +
        '<p class="fa-lead">' + h("fa.clarify.lead") + "</p></div>" +
      '<form id="fa-clarify" novalidate>' + qs +
        '<p class="field__error" role="alert" id="fa-clarify-error"></p>' +
        actions('<button type="submit" class="btn btn--primary btn--lg">' + h("fa.clarify.send") + I.icon("arrowRight") + "</button>") +
      "</form>"
    );
  }

  function viewError() {
    var offline = navigator.onLine === false;
    return (
      '<div class="outcome outcome--error"><div class="outcome__icon">' + I.icon("wifiOff") + "</div>" +
        heading("fa.error.title") +
        '<p class="fa-lead">' + h("fa.error.lead") + "</p></div>" +
      (offline ? UI.notice("caution", "<p>" + h("fa.error.offline") + "</p>") : "") +
      UI.notice("info", "<p>" + h("fa.error.kept") + "</p>") +
      actions(
        '<button type="button" class="btn btn--primary btn--lg" data-action="submit">' + I.icon("refresh") + h("fa.retry") + "</button>",
        '<button type="button" class="btn btn--secondary" data-goto="review">' + I.icon("edit") + h("fa.edit") + "</button>"
      )
    );
  }

  /* ---- Event binding ---------------------------------------------------- */
  function bind() {
    root.querySelectorAll("[data-crop]").forEach(function (b) {
      b.addEventListener("click", function () { state.crop = b.getAttribute("data-crop"); goTo("method"); });
    });
    root.querySelectorAll("[data-method]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.method = b.getAttribute("data-method");
        goTo(state.method === "photo" ? "photo" : "text");
      });
    });
    root.querySelectorAll("[data-goto]").forEach(function (b) {
      b.addEventListener("click", function () { goTo(b.getAttribute("data-goto")); });
    });

    var on = function (action, fn) {
      root.querySelectorAll('[data-action="' + action + '"]').forEach(function (el) { el.addEventListener("click", fn); });
    };

    on("back", function () { goTo(PREV[state.step] || "welcome"); });
    on("start", function () { goTo("crop"); });
    on("pick-camera", function () { document.getElementById("fa-camera").click(); });
    on("pick-gallery", function () { document.getElementById("fa-gallery").click(); });
    on("remove-photo", function () { clearPhoto(); render(); });
    on("switch-text", function () { state.method = "text"; goTo("text"); });
    on("photo-continue", function () {
      if (!state.photo) { state.photoError = { key: "fa.photo.err.missing" }; render(); return; }
      goTo("review");
    });
    on("text-continue", function () {
      var q = state.question.trim();
      if (!q) state.textError = { key: "fa.text.err.empty" };
      else if (q.length < cfg.text.minLength) state.textError = { key: "fa.text.err.short", vars: { min: cfg.text.minLength } };
      else state.textError = null;
      if (state.textError) { render(); var ta = document.getElementById("fa-question"); if (ta) ta.focus(); return; }
      goTo("review");
    });
    on("submit", submit);
    on("cancel", function () { if (inflight) inflight.abort(); });
    on("new", startOver);
    on("follow-up", function () {
      state.method = "text"; state.question = ""; state.textError = null; state.response = null;
      state.answers = null; state.feedbackSent = false; goTo("text");
    });
    on("retake", function () { clearPhoto(); state.method = "photo"; goTo("photo"); });

    /* File inputs */
    ["fa-camera", "fa-gallery"].forEach(function (id) {
      var input = document.getElementById(id);
      if (input) input.addEventListener("change", function () {
        var file = input.files && input.files[0];
        input.value = ""; // allow re-selecting the same file
        if (file) handleFile(file);
      });
    });

    /* Live-bound fields (kept in state so language switches don't lose input) */
    root.querySelectorAll("input[name='started'], input[name='part']").forEach(function (r) {
      r.addEventListener("change", function () { state.context[r.name] = r.value; });
    });
    var note = document.getElementById("fa-note");
    if (note) note.addEventListener("input", function () { state.context.note = note.value; });

    var q = document.getElementById("fa-question");
    if (q) q.addEventListener("input", function () {
      state.question = q.value;
      var count = document.getElementById("fa-question-count");
      if (count) count.textContent = t("fa.text.count", { n: q.value.length, max: cfg.text.maxLength });
      var warnBox = root.querySelector(".fa-other-crop");
      var other = otherCropMention(q.value);
      if (warnBox) warnBox.innerHTML = other ? UI.notice("caution", "<p>" + h("fa.text.warn.otherCrop", { other: esc(other) }) + "</p>") : "";
      if (state.textError && q.value.trim().length >= cfg.text.minLength) {
        state.textError = null; q.removeAttribute("aria-invalid");
        document.getElementById("fa-question-error").textContent = "";
      }
    });

    var demo = document.getElementById("fa-demo");
    if (demo) demo.addEventListener("change", function () { state.demoOutcome = demo.value; });

    var clarify = document.getElementById("fa-clarify");
    if (clarify) clarify.addEventListener("submit", function (e) {
      e.preventDefault();
      var answers = {}, complete = true;
      (state.response.questions || []).forEach(function (qq) {
        var sel = clarify.querySelector('input[name="q-' + qq.id + '"]:checked');
        if (sel) answers[qq.id] = sel.value; else complete = false;
      });
      if (!complete) { document.getElementById("fa-clarify-error").textContent = t("fa.clarify.err"); return; }
      state.answers = answers;
      submit();
    });

    var fb = root.querySelector("[data-component='feedback']");
    if (fb) fb.addEventListener("submit", function (e) {
      e.preventDefault();
      var choice = fb.querySelector("input[name='usefulness']:checked");
      var status = fb.querySelector(".feedback__status");
      if (!choice) { status.innerHTML = UI.notice("caution", "<p>" + h("fa.feedback.choose") + "</p>"); return; }
      var btn = fb.querySelector("button[type='submit']");
      btn.disabled = true;
      API.submitFeedback({
        session_id: sessionId(),
        enquiry_id: state.response && state.response.enquiryId,
        usefulness: choice.value,
        comment: fb.querySelector("#feedback-comment").value.trim()
      }).then(function () {
        state.feedbackSent = true;
        fb.outerHTML = UI.notice("success", "<p>" + h("fa.feedback.thanks") + "</p>", null, { role: "status" });
      }).catch(function () {
        btn.disabled = false;
        status.innerHTML = UI.notice("error", "<p>" + h("fa.error.lead") + "</p>");
      });
    });
  }

  /* ---- Submission ------------------------------------------------------- */
  function submit() {
    goTo("processing", { replace: state.step === "error" || state.step === "clarify" });
    inflight = new AbortController();
    var payload = {
      sessionId: sessionId(),
      language: L.getLang(),
      crop: state.crop,
      method: state.method,
      image: state.method === "photo" && state.photo ? state.photo.blob : null,
      context: state.method === "photo" ? state.context : null,
      question: state.method === "text" ? state.question.trim() : null,
      answers: state.answers,
      demoOutcome: state.demoOutcome
    };
    API.submitEnquiry(payload, { signal: inflight.signal })
      .then(function (res) {
        inflight = null;
        state.response = res;
        state.feedbackSent = false;
        var next = { guidance: "result", low_confidence: "low", out_of_scope: "low", clarification: "clarify" }[res.status] || "low";
        if (next === "result" || next === "low") state.answers = null;
        goTo(next, { replace: true });
      })
      .catch(function (err) {
        inflight = null;
        if (err.name === "AbortError") {
          if (state.step !== "processing") return; // navigated away via Back
          state.flash = { tone: "info", key: "fa.cancelled" };
          goTo("review", { replace: true });
        } else {
          goTo("error", { replace: true });
        }
      });
  }

  function runStages() {
    [900, 1800].forEach(function (ms, i) {
      stageTimers.push(setTimeout(function () {
        var items = root.querySelectorAll(".processing__stages li");
        if (!items.length) return;
        items[i].classList.remove("is-active"); items[i].classList.add("is-done");
        if (items[i + 1]) items[i + 1].classList.add("is-active");
      }, ms));
    });
  }
  function clearStageTimers() { stageTimers.forEach(clearTimeout); stageTimers = []; }

  function startOver() {
    clearPhoto();
    var keepDemo = state.demoOutcome;
    state = freshState();
    state.demoOutcome = keepDemo;
    goTo("crop");
  }

  /* ---- Photo handling (Workflow §6: validate before any model processing) */
  function clearPhoto() {
    if (state.photo && state.photo.url) URL.revokeObjectURL(state.photo.url);
    state.photo = null;
    state.photoError = null;
  }

  function handleFile(file) {
    var u = cfg.upload;
    clearPhoto();
    /* Some Android cameras report an empty type — let the decoder decide then. */
    if (file.type && u.acceptedTypes.indexOf(file.type) === -1) { state.photoError = { key: "fa.photo.err.type" }; render(); return; }
    if (file.size > u.maxBytes) { state.photoError = { key: "fa.photo.err.size", vars: { max: formatBytes(u.maxBytes) } }; render(); return; }

    state.photoBusy = true; render();

    loadImage(file).then(function (img) {
      var w = img.naturalWidth, hgt = img.naturalHeight;
      if (Math.min(w, hgt) < u.minDimension) throw { key: "fa.photo.err.small" };

      var scale = Math.min(1, u.resizeTo / Math.max(w, hgt));
      var canvas = document.createElement("canvas");
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(hgt * scale);
      var ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      var dark = averageBrightness(img) < u.darkThreshold;

      return new Promise(function (resolve, reject) {
        canvas.toBlob(function (blob) {
          if (!blob) return reject({ key: "fa.photo.err.unreadable" });
          /* Keep the original if compression did not make it smaller. */
          var useBlob = blob.size < file.size ? blob : file;
          resolve({ blob: useBlob, url: URL.createObjectURL(useBlob), origSize: file.size, newSize: useBlob.size, dark: dark });
        }, "image/jpeg", u.jpegQuality);
      });
    }).then(function (photo) {
      state.photoBusy = false;
      state.photo = photo;
      render();
    }).catch(function (err) {
      state.photoBusy = false;
      state.photoError = err && err.key ? err : { key: "fa.photo.err.unreadable" };
      render();
    });
  }

  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); reject({ key: "fa.photo.err.unreadable" }); };
      img.src = url;
    });
  }

  function averageBrightness(img) {
    try {
      var c = document.createElement("canvas"); c.width = 48; c.height = 48;
      var ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0, 48, 48);
      var d = ctx.getImageData(0, 0, 48, 48).data, sum = 0;
      for (var i = 0; i < d.length; i += 4) sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      return sum / (d.length / 4);
    } catch (e) { return 255; }
  }

  function formatBytes(n) {
    if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(n >= 10 * 1024 * 1024 ? 0 : 1) + " MB";
    return Math.max(1, Math.round(n / 1024)) + " KB";
  }

  /* ---- Unsupported-crop detection (Workflow §9 "Unsupported crop") -------
     English and Hausa names. Non-blocking: we explain the boundary rather
     than refuse, because a farmer may mention another crop in passing. */
  var OTHER_CROPS = ["cassava", "rogo", "rice", "shinkafa", "yam", "doya", "sorghum", "dawa", "millet", "gero",
    "beans", "bean", "cowpea", "wake", "groundnut", "groundnuts", "gyada", "gyaɗa", "pepper", "peppers", "barkono",
    "tattasai", "onion", "onions", "albasa", "okra", "kubewa", "moringa", "zogale", "soybean", "soybeans", "soya",
    "cotton", "auduga", "sesame", "ridi", "potato", "dankali", "cabbage", "kabeji"];

  function otherCropMention(text) {
    if (!text) return null;
    var words = text.toLowerCase().split(/[^a-zɓɗƙƴ']+/);
    for (var i = 0; i < words.length; i++) {
      if (OTHER_CROPS.indexOf(words[i]) !== -1) return words[i];
    }
    return null;
  }

  /* ---- Init ------------------------------------------------------------- */
  document.addEventListener("taimako:langchange", function () { render({ quiet: true }); });
  history.replaceState({ fa: "welcome" }, "", location.pathname + location.search);
  render();
})();
