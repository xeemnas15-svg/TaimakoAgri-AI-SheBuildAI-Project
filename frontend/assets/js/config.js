/* =========================================================================
   TaimakoAgri AI — Front-end configuration
   One place to switch features on/off and point the UI at a real backend.
   ========================================================================= */
window.TAIMAKO_CONFIG = {
  /* While true, FarmAssist returns clearly-labelled SAMPLE responses from
     mock-api.js and shows the "Demo outcome" selector on the review screen.
     Set to false once api.baseUrl points to the FastAPI / Django backend. */
  demoMode: true,

  features: {
    photoEnquiry: true,
    textEnquiry: true,
    /* Voice stays OFF until Hausa/English speech recognition has been tested
       with intended users (Workflow doc §8, PRD FR-07). When false, voice is
       not shown anywhere in the interface. */
    voiceEnquiry: false,
    /* Optional accounts are a later feature. Never placed in the core journey. */
    accounts: false
  },

  /* Only crops validated for the MVP. Adding a crop here is NOT enough —
     the model, knowledge base and expert review must support it first. */
  supportedCrops: ["maize", "tomato"],

  upload: {
    acceptedTypes: ["image/jpeg", "image/png", "image/webp"],
    maxBytes: 10 * 1024 * 1024,   // reject originals over 10 MB
    minDimension: 320,            // shorter side, in pixels
    resizeTo: 1280,               // longer side after client-side compression
    jpegQuality: 0.8,
    darkThreshold: 45             // average brightness (0–255) below which we warn
  },

  text: {
    minLength: 15,
    maxLength: 1000
  },

  api: {
    /* e.g. "https://api.taimakoagri.example/v1" — leave null to use the mock. */
    baseUrl: null,
    timeoutMs: 30000
  },

  storageKeys: {
    language: "taimako.lang",      // localStorage — UI preference only
    session: "taimako.session"     // sessionStorage — cleared when the tab closes
  }
};
