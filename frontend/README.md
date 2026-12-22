# TaimakoAgri AI — Front-end template

Initial front-end implementation of the TaimakoAgri AI public website and the **FarmAssist** guest journey. It is based on the *UI/UX Design Deliverable*, the *User Workflow and Process Design* and the *PRD*.

> **Prototype status:** FarmAssist responses are **sample content** from a mock service. No AI model, knowledge base or referral service is connected. The Hausa text is an **unreviewed draft**. Both are labelled in the interface.

## Run it

You don't need to build or install anything. Open `index.html` in a browser.

To test on a phone on the same Wi-Fi, serve the folder with any static server, for example `python -m http.server 8080` or `npx serve`. Then open `http://<your-computer-ip>:8080`.

## Structure

```
frontend/
├── index.html            Home (hero, modules, how it works, designed for farmers, CTA)
├── farmassist.html       FarmAssist app shell — rendered by farmassist.js
├── about.html  how-it-works.html  resources.html  contact.html  privacy.html
└── assets/
    ├── css/styles.css     Design tokens + shared components (mobile-first)
    ├── css/farmassist.css App-only styles
    ├── js/config.js       Feature flags, upload limits, API base URL
    ├── js/icons.js        Line icons, crop illustrations, logo
    ├── js/i18n.js         Hausa/English strings + language engine
    ├── js/components.js   Header, footer, language selector, render helpers
    ├── js/api.js          Service client: mock now, real backend via config
    ├── js/farmassist.js   Guest journey state machine
    └── img/favicon.svg
```

Load the scripts in this order: `config → icons → i18n → components → (api → farmassist)`.

## Design tokens

These are CSS custom properties in `styles.css` §1, taken from UI/UX §3:

- Deep Green `#173E32`
- Leaf Green `#DCEBCB`
- Harvest Gold `#E8B95D`
- Warm Cream `#F5F2E9`
- White

Breakpoints are 640px and 960px. The desktop navigation appears at 1180px. Touch targets are at least 48px. The font stack uses Inter if it's installed and otherwise the system font, so no web font is downloaded.

## Components (UI/UX §9)

| Component | Where |
|---|---|
| SiteHeader, SiteFooter | `components.js`, mounted into `<header data-component="site-header">` and `<footer data-component="site-footer">` |
| LanguageSelector | `TaimakoUI.languageSelector()`. It appears in the header, the mobile menu and the FarmAssist welcome screen. |
| HeroSection | `.hero` in `index.html` |
| ModuleCard | `.card.module-card` with modifiers `--featured` and `--planned`, plus a status `.badge` |
| HowItWorksStep | `ol.steps > li.step` |
| CropCard, EnquiryMethodCard | `TaimakoUI.cropCard()`, `TaimakoUI.enquiryMethodCard()` |
| UploadPanel | `.upload`, inside `farmassist.js` → `viewPhoto()` |
| GuidanceCard | `TaimakoUI.guidanceCard(response)` |
| ReferralNotice | `TaimakoUI.referralNotice({ strong })` |
| FeedbackControl | `TaimakoUI.feedbackControl()` |
| Status messages | `TaimakoUI.notice(tone, html, title)`, where tone is `info`, `caution`, `error` or `success` |

On static pages you can drop in icons without writing SVG:

- `<span data-icon="camera"></span>`
- `<span data-crop-art="maize"></span>`
- `<span data-logo></span>`

## FarmAssist flow

The journey runs: welcome (language + service notice) → crop → method → photo **or** text → review → processing → one of the following outcomes:

- **result**: preliminary guidance, an uncertainty statement, next steps, the referral notice and feedback
- **low**: low confidence, so FarmAssist doesn't guess and gives a strong expert referral
- **clarify**: one or two focused questions, then resubmit
- **error**: the network failed. The farmer's input is kept and they can retry.

Other behaviour:

- **Back button.** Each step is added to browser history, so the phone's Back button works.
- **Cancel.** Cancelling while processing returns to the review screen with "Nothing was assessed".
- **Photo checks before submission.** The app checks the file type, the 10 MB limit, whether the image can be read and a minimum size of 320px. It then compresses the photo to 1280px JPEG on the phone and warns if the photo is too dark.
- **Text checks.** The question must be at least 15 characters. If the farmer mentions a crop other than maize or tomato, a non-blocking boundary message appears. It recognises crop names in both English and Hausa.
- **Demo outcome selector.** While `demoMode` is on, the review screen has a selector for previewing each response pathway.

## Language (US-01)

- English is the source language. The Hausa strings in `i18n.js` are a draft and must be reviewed by a fluent speaker and an agricultural terminology reviewer.
- If a Hausa string is missing, the English text is shown with `lang="en"` and a visible banner explains that some content is in English. English never appears silently in place of Hausa.
- Mark English-only blocks with `data-untranslated`.
- Only the language choice is stored, in `localStorage`. The session reference is random, kept in `sessionStorage`, and is not an identity.

## Connecting the backend

1. Set `TAIMAKO_CONFIG.api.baseUrl` in `config.js`.
2. Set `demoMode: false`.
3. Implement the contract documented at the top of `api.js`: `POST /enquiries` (multipart) and `POST /feedback` (JSON).

Response statuses are `guidance`, `low_confidence`, `clarification` and `out_of_scope`.

## Feature flags

| Flag | Default | Note |
|---|---|---|
| `features.voiceEnquiry` | `false` | Stays off until Hausa/English speech recognition has been tested (Workflow §8). When off, voice is never shown. |
| `features.accounts` | `false` | Optional accounts are a later feature and are never part of the core journey. |
| `supportedCrops` | maize, tomato | Only add a crop after the model, knowledge base and expert review support it. |

## Not in this template yet

- Admin dashboard (FR-14, "Should")
- Assessment history (FR-12). This needs the session/account decision first.
- Optional account screens
- Voice input
- WhatsApp channel
- Licensed farmer photography. The hero shows the real mobile journey instead. The swap point is marked in `index.html`.

## Acceptance criteria covered (Workflow §12)

- Reach FarmAssist without registering ✔
- Select and change Hausa or English ✔
- Maize and tomato clearly identified as the supported crops ✔
- Text enquiry without an image ✔
- Image checked for basic validity before processing ✔
- Clarification or replacement image requested ✔
- Low confidence gives no definitive diagnosis ✔
- Referral or alternative next step offered ✔
- Feedback without an account ✔
- Clear error and connectivity messages ✔
- Responses grounded in reviewed knowledge: **backend dependency**. The UI separates observations, possible explanations, uncertainty and next steps.
