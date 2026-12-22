/* =========================================================================
   TaimakoAgri AI — FarmAssist service client

   When TAIMAKO_CONFIG.api.baseUrl is set, requests go to the real backend.
   Otherwise a MOCK returns clearly-labelled SAMPLE responses so the full
   journey (including exception pathways) can be reviewed. The sample text is
   deliberately generic: it is not agricultural advice and has not been
   reviewed by a specialist.

   ---- Proposed API contract (to confirm with the backend, PRD §9) ---------
   POST {baseUrl}/enquiries            multipart/form-data
     session_id   string   random, temporary — not an identity
     language     "ha" | "en"
     crop         "maize" | "tomato"
     method       "photo" | "text"
     image        file      (photo method; already compressed client-side)
     context      JSON      { started, part, note }        (photo method)
     question     string    (text method)
     answers      JSON      clarification answers, if any
   → 200 {
       enquiry_id, status: "guidance" | "low_confidence" | "clarification" | "out_of_scope",
       language, crop,
       summary, observed[], possible[], uncertainty, next_steps[],
       referral: { recommended: bool, urgency: "routine" | "prompt" },
       questions?: [{ id, label, options: [{ value, label }] }],
       meta: { model_version, knowledge_version }          (PRD §11 record keeping)
     }
   POST {baseUrl}/feedback   JSON { session_id, enquiry_id, usefulness, comment }
   ========================================================================= */
(function () {
  "use strict";

  var cfg = window.TAIMAKO_CONFIG;

  function NetworkError(msg) { var e = new Error(msg || "Network error"); e.name = "NetworkError"; return e; }
  function abortError() { var e = new Error("Aborted"); e.name = "AbortError"; return e; }

  function wait(ms, signal) {
    return new Promise(function (resolve, reject) {
      if (signal && signal.aborted) return reject(abortError());
      var id = setTimeout(resolve, ms);
      if (signal) signal.addEventListener("abort", function () { clearTimeout(id); reject(abortError()); }, { once: true });
    });
  }

  /* ---- Sample content (English only — Hausa response content pending review) */
  var SAMPLES = {
    maize: {
      summary: "Sample response: the information suggests a leaf problem on maize. It may be linked to a disease, a nutrient shortage or weather stress.",
      observed: {
        photo: ["Discoloured areas appear on the leaves in the photo", "The problem seems to affect part of the plant rather than all of it"],
        text: ["Yellowing or streaks were described on the leaves", "The problem started recently and affects part of the field"]
      },
      possible: [
        "A leaf disease that can spread in warm, wet conditions",
        "A shortage of nutrients in the soil",
        "Stress from too much or too little water"
      ],
      uncertainty: "Medium. Several problems can look similar on maize leaves. This sample response cannot tell them apart or confirm the cause.",
      nextSteps: [
        "Walk through the field and check whether other plants show the same signs",
        "Note when the problem started and any recent changes in weather",
        "Do not apply chemicals until the cause has been confirmed by an expert",
        "If the problem spreads, show the affected plants to an extension officer"
      ]
    },
    tomato: {
      summary: "Sample response: the information suggests a leaf problem on tomato. It may be linked to a leaf disease, pests or growing conditions.",
      observed: {
        photo: ["Dark or discoloured spots appear on the leaves in the photo", "Some leaves appear to be turning yellow"],
        text: ["Dark spots and yellowing were described on the leaves", "Only some plants are affected so far"]
      },
      possible: [
        "A leaf disease caused by a fungus or bacteria",
        "Damage from insects or other pests",
        "Stress from watering, heat or soil nutrients"
      ],
      uncertainty: "Medium. Spots on tomato leaves have many possible causes. This sample response cannot confirm which one applies.",
      nextSteps: [
        "Check the underside of leaves and nearby plants for insects or spreading spots",
        "Avoid wetting the leaves when watering, where possible",
        "Do not apply chemicals until the cause has been confirmed by an expert",
        "If many plants are affected, contact an extension officer promptly"
      ]
    }
  };

  var CLARIFY_QUESTIONS = [
    { id: "spread", key: "fa.clarify.q1", options: [{ value: "few", key: "fa.clarify.q1.a" }, { value: "half", key: "fa.clarify.q1.b" }, { value: "most", key: "fa.clarify.q1.c" }] },
    { id: "weather", key: "fa.clarify.q2", options: [{ value: "yes", key: "fa.clarify.q2.a" }, { value: "no", key: "fa.clarify.q2.b" }, { value: "unsure", key: "fa.clarify.q2.c" }] }
  ];

  function mockSubmit(payload, signal) {
    var outcome = payload.demoOutcome || "guidance";
    if (payload.answers) outcome = "guidance"; // clarification answered → continue

    return wait(outcome === "network" ? 1200 : 2600, signal).then(function () {
      if (outcome === "network" || (typeof navigator !== "undefined" && navigator.onLine === false)) {
        throw NetworkError("Service unreachable (simulated)");
      }
      var base = {
        enquiryId: "demo-" + Math.random().toString(36).slice(2, 8),
        crop: payload.crop,
        language: "en",
        demo: true,
        meta: { modelVersion: "demo", knowledgeVersion: "demo" }
      };
      if (outcome === "lowConfidence") return Object.assign(base, { status: "low_confidence", referral: { recommended: true, urgency: "prompt" } });
      if (outcome === "clarify") return Object.assign(base, { status: "clarification", questions: CLARIFY_QUESTIONS });

      var s = SAMPLES[payload.crop];
      return Object.assign(base, {
        status: "guidance",
        summary: s.summary,
        observed: s.observed[payload.method] || s.observed.text,
        possible: s.possible,
        uncertainty: s.uncertainty,
        nextSteps: s.nextSteps,
        referral: { recommended: true, urgency: "routine" }
      });
    });
  }

  /* ---- Real backend (used when api.baseUrl is configured) -------------- */
  function realSubmit(payload, signal) {
    var fd = new FormData();
    fd.append("session_id", payload.sessionId);
    fd.append("language", payload.language);
    fd.append("crop", payload.crop);
    fd.append("method", payload.method);
    if (payload.image) fd.append("image", payload.image, "crop-photo.jpg");
    if (payload.context) fd.append("context", JSON.stringify(payload.context));
    if (payload.question) fd.append("question", payload.question);
    if (payload.answers) fd.append("answers", JSON.stringify(payload.answers));
    return request("/enquiries", { method: "POST", body: fd }, signal).then(normalise);
  }

  function normalise(r) {
    return {
      enquiryId: r.enquiry_id, status: r.status, crop: r.crop, language: r.language, demo: false,
      summary: r.summary, observed: r.observed || [], possible: r.possible || [],
      uncertainty: r.uncertainty, nextSteps: r.next_steps || [], referral: r.referral || {},
      questions: r.questions, meta: r.meta
    };
  }

  function request(path, init, outerSignal) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, cfg.api.timeoutMs);
    if (outerSignal) outerSignal.addEventListener("abort", function () { ctrl.abort(); }, { once: true });
    init.signal = ctrl.signal;
    return fetch(cfg.api.baseUrl + path, init)
      .then(function (res) {
        clearTimeout(timer);
        if (!res.ok) throw NetworkError("HTTP " + res.status);
        return res.json();
      })
      .catch(function (err) {
        clearTimeout(timer);
        if (outerSignal && outerSignal.aborted) throw abortError();
        throw err.name === "NetworkError" ? err : NetworkError(err.message);
      });
  }

  window.TaimakoAPI = {
    submitEnquiry: function (payload, opts) {
      var signal = opts && opts.signal;
      return cfg.api.baseUrl ? realSubmit(payload, signal) : mockSubmit(payload, signal);
    },
    submitFeedback: function (payload) {
      if (cfg.api.baseUrl) {
        return request("/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      }
      return wait(700).then(function () { return { ok: true }; });
    }
  };
})();
