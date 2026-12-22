/* =========================================================================
   TaimakoAgri AI — Language layer (Hausa / English)

   ⚠ HAUSA STRINGS ARE A DRAFT. They have NOT been reviewed by a fluent Hausa
   speaker or agricultural terminology reviewer. They must be reviewed before
   any farmer-facing use (Concept doc §11, PRD "Language quality").

   Rules implemented here (PRD US-01):
   • English is the source language.
   • If a Hausa string is missing, the English text is shown, the element is
     marked lang="en", and a visible notice tells the user some content is in
     English. Missing translations are never hidden or silently swapped.

   Markup API:
     data-i18n="key"                 → sets textContent
     data-i18n-html="key"            → sets innerHTML (trusted strings only)
     data-i18n-attr="placeholder:key;aria-label:key"
     data-untranslated               → block of English-only content
   ========================================================================= */
(function () {
  "use strict";

  var STRINGS = {
    en: {
      /* Brand & navigation */
      "brand.tagline": "Your Farm. Your Language. Smarter Support.",
      "nav.home": "Home",
      "nav.about": "About",
      "nav.farmassist": "FarmAssist",
      "nav.how": "How It Works",
      "nav.resources": "Resources",
      "nav.contact": "Contact",
      "nav.privacy": "Privacy Notice",
      "nav.main": "Main navigation",
      "nav.menu": "Open menu",
      "nav.close": "Close menu",
      "nav.skip": "Skip to main content",
      "cta.getSupport": "Get Crop Support",
      "cta.howItWorks": "How It Works",
      "lang.label": "Language",
      "lang.banner": "The Hausa translation is a draft and is being reviewed by fluent speakers.",
      "lang.bannerPartial": "Some content on this page is shown in English until a reviewed Hausa version is available.",

      /* Footer */
      "footer.about": "TaimakoAgri AI is a proposed agricultural support platform for smallholder farmers in Kaduna State, Nigeria. FarmAssist is its first product.",
      "footer.explore": "Explore",
      "footer.help": "Help & policies",
      "footer.prototype": "Working prototype — sample content only. No live AI model or referral service is connected.",
      "footer.fellowship": "Developed through the SheBuilds AI Fellowship.",

      /* Home */
      "home.eyebrow": "FarmAssist · First release",
      "home.title1": "Smarter Farming Starts With the",
      "home.title2": "Right Support.",
      "home.lead": "TaimakoAgri AI connects farmers to accessible agricultural knowledge and preliminary crop guidance in Hausa and English.",
      "home.trust.guest": "No account needed",
      "home.trust.lang": "Hausa and English",
      "home.trust.crops": "Maize and tomato",
      "home.modules.title": "What TaimakoAgri AI Offers",
      "home.modules.sub": "A growing platform with practical tools to support farmers across the farming cycle.",
      "module.farmassist.title": "FarmAssist",
      "module.farmassist.desc": "AI-assisted crop support. Upload a photo or describe the problem and receive preliminary guidance in Hausa or English.",
      "module.agroconnect.title": "AgroConnect",
      "module.agroconnect.desc": "Connections to agricultural extension services, input suppliers and other support networks.",
      "module.agrovalue.title": "AgroValue",
      "module.agrovalue.desc": "Practical information on post-harvest handling, storage, processing and market opportunities.",
      "module.open": "Open FarmAssist",
      "module.planned": "Planned for a later phase",
      "badge.firstRelease": "MVP · First release",
      "badge.comingLater": "Coming later",
      "home.how.title": "How FarmAssist Works",
      "home.how.sub": "Get crop support in four simple steps.",
      "step1.title": "Choose your crop",
      "step1.desc": "Select maize or tomato. More crops may come later.",
      "step2.title": "Describe the issue",
      "step2.desc": "Upload a clear photo or type your question about your crop.",
      "step3.title": "Receive preliminary guidance",
      "step3.desc": "Easy-to-understand guidance in Hausa or English.",
      "step4.title": "Get expert support when needed",
      "step4.desc": "If the issue is unclear or serious, we recommend an agricultural expert or extension officer.",
      "home.designed.title": "Designed for Farmers",
      "home.designed.sub": "Simple, respectful and built around how farmers actually use their phones.",
      "feature.guest.title": "No account needed",
      "feature.guest.desc": "Start straight away as a guest. Sign-up is never required for crop support.",
      "feature.lang.title": "Hausa and English",
      "feature.lang.desc": "Choose your language at the start and change it at any time.",
      "feature.mobile.title": "Works on your phone",
      "feature.mobile.desc": "Lightweight pages designed for smartphones and slower connections.",
      "feature.input.title": "Photo or text",
      "feature.input.desc": "Show the problem with a photo, or describe it in your own words.",
      "feature.plain.title": "Plain language",
      "feature.plain.desc": "Short instructions, clear icons and no unexplained technical terms.",
      "feature.expert.title": "Honest about limits",
      "feature.expert.desc": "Guidance is preliminary. When FarmAssist is unsure, it says so and points you to an expert.",
      "home.cta.title": "Ready to get support for your crop?",
      "home.cta.desc": "Start with maize or tomato. No account needed — just choose your language and describe what you see.",

      /* Phone preview & shared app labels */
      "phone.question": "How can we help your farm today?",
      "crop.maize": "Maize",
      "crop.tomato": "Tomato",
      "method.photo.title": "Upload a photo",
      "method.photo.desc": "Take or choose a clear photo of your crop problem.",
      "method.text.title": "Ask a question",
      "method.text.desc": "Type your question about your crop (e.g. pest, disease, plant growth).",
      "notice.noAccount": "No account needed to get started.",
      "notice.preliminary": "Guidance is preliminary. Contact an agricultural expert when needed.",

      /* FarmAssist application */
      "fa.demoBanner": "Prototype: responses are sample content. No AI model or live referral service is connected yet.",
      "fa.progress": "Progress",
      "fa.steps.crop": "Crop",
      "fa.steps.method": "Method",
      "fa.steps.details": "Details",
      "fa.steps.review": "Review",
      "fa.steps.result": "Guidance",
      "fa.welcome.title": "Welcome to FarmAssist",
      "fa.welcome.lead": "Get preliminary support for your maize or tomato crop.",
      "fa.welcome.chooseLang": "Choose your language",
      "fa.welcome.noticeTitle": "Before you start",
      "fa.welcome.notice1": "FarmAssist gives preliminary agricultural information, not a confirmed diagnosis.",
      "fa.welcome.notice2": "It does not replace an extension officer or agricultural specialist.",
      "fa.welcome.notice3": "Only maize and tomato are supported at the moment.",
      "fa.welcome.start": "Start as guest",
      "fa.welcome.guestNote": "No account or sign-up needed.",
      "fa.crop.title": "Which crop needs help?",
      "fa.crop.lead": "Choose one of the crops FarmAssist currently supports.",
      "fa.crop.otherNote": "Other crops are not supported yet. FarmAssist cannot assess them.",
      "fa.method.title": "How would you like to ask?",
      "fa.method.lead": "Choose one option. You can switch later.",
      "fa.method.photo.short": "Photo",
      "fa.method.text.short": "Text question",
      "fa.photo.title": "Add a photo of your {crop}",
      "fa.photo.privacyTitle": "About your photo",
      "fa.photo.privacy": "Your photo is used only to prepare guidance for this enquiry and to improve the service. Avoid including people's faces or your exact location. How long photos are kept will be confirmed before the pilot.",
      "fa.photo.tipsTitle": "Tips for a useful photo",
      "fa.photo.tip1": "Take the photo in daylight",
      "fa.photo.tip2": "Get close to the affected leaf, stem or fruit",
      "fa.photo.tip3": "Show one plant clearly and hold the phone steady",
      "fa.photo.tip4": "If possible, include a healthy part for comparison",
      "fa.photo.take": "Take photo",
      "fa.photo.choose": "Choose from gallery",
      "fa.photo.replace": "Replace photo",
      "fa.photo.remove": "Remove photo",
      "fa.photo.previewAlt": "Preview of your selected crop photo",
      "fa.photo.checking": "Checking photo…",
      "fa.photo.ok": "Photo looks usable.",
      "fa.photo.reduced": "Reduced from {from} to {to} for faster upload.",
      "fa.photo.err.type": "This file type is not supported. Please use a JPG, PNG or WebP photo.",
      "fa.photo.err.size": "This photo is too large (over {max}). Please choose a smaller photo.",
      "fa.photo.err.unreadable": "We could not open this photo. Please try another one.",
      "fa.photo.err.small": "This photo is too small to assess. Please take a closer, clearer photo.",
      "fa.photo.warn.dark": "This photo looks quite dark. A photo taken in daylight will give a better result.",
      "fa.photo.err.missing": "Please add a photo before continuing.",
      "fa.ctx.when": "When did you first notice the problem?",
      "fa.ctx.when.today": "Today",
      "fa.ctx.when.week": "This week",
      "fa.ctx.when.more": "More than a week ago",
      "fa.ctx.when.unsure": "Not sure",
      "fa.ctx.part": "Which part of the plant is affected?",
      "fa.ctx.part.leaves": "Leaves",
      "fa.ctx.part.stem": "Stem",
      "fa.ctx.part.fruit": "Fruit or cob",
      "fa.ctx.part.roots": "Roots",
      "fa.ctx.part.whole": "Whole plant",
      "fa.ctx.note": "Anything else you noticed? (optional)",
      "fa.photo.switchText": "Can't take a photo? Ask a question in text instead.",
      "fa.text.title": "Describe the problem with your {crop}",
      "fa.text.label": "What do you see?",
      "fa.text.hint": "Mention what you see, which part of the plant, when it started and how much of the farm is affected.",
      "fa.text.examplesTitle": "Example",
      "fa.text.example.maize": "The lower leaves of my maize have yellow streaks. It started last week after heavy rain and about half the field is affected.",
      "fa.text.example.tomato": "Some tomato leaves have dark spots and are turning yellow. I noticed it three days ago on a few plants near the edge of the farm.",
      "fa.text.count": "{n} / {max} characters",
      "fa.text.err.empty": "Please describe the problem before continuing.",
      "fa.text.err.short": "Please add a little more detail (at least {min} characters).",
      "fa.text.warn.otherCrop": "It looks like your question may be about {other}. FarmAssist currently supports maize and tomato only, so it cannot give guidance on other crops.",
      "fa.continue": "Continue",
      "fa.back": "Back",
      "fa.edit": "Edit",
      "fa.change": "Change",
      "fa.startOver": "Start a new enquiry",
      "fa.retry": "Try again",
      "fa.review.title": "Check your enquiry",
      "fa.review.lead": "Make sure everything is correct before you send it.",
      "fa.review.crop": "Crop",
      "fa.review.method": "Method",
      "fa.review.photo": "Photo",
      "fa.review.when": "Started",
      "fa.review.part": "Affected part",
      "fa.review.note": "Notes",
      "fa.review.question": "Your question",
      "fa.review.language": "Response language",
      "fa.review.none": "Not provided",
      "fa.review.demoLabel": "Demo outcome (prototype only)",
      "fa.review.demoHint": "Choose which response pathway to preview. This control will be removed when the real service is connected.",
      "fa.demo.guidance": "Preliminary guidance",
      "fa.demo.lowConfidence": "Low confidence → expert referral",
      "fa.demo.clarify": "Needs more information",
      "fa.demo.network": "Network failure",
      "fa.review.submit": "Send enquiry",
      "fa.review.session": "Session reference: {id}. This temporary reference is not linked to your identity.",
      "fa.processing.title": "Checking your enquiry…",
      "fa.processing.sending": "Sending your enquiry",
      "fa.processing.checking": "Checking your information",
      "fa.processing.preparing": "Preparing guidance",
      "fa.processing.note": "This can take a moment on a slow connection. A result is not guaranteed.",
      "fa.processing.cancel": "Cancel",
      "fa.cancelled": "Enquiry cancelled. Nothing was assessed.",
      "fa.result.demoTag": "Sample response",
      "fa.result.prelimTitle": "Preliminary guidance",
      "fa.result.prelimNote": "This is preliminary guidance, not a confirmed diagnosis.",
      "fa.result.observed": "What we noticed",
      "fa.result.possible": "Possible explanations",
      "fa.result.uncertainty": "How sure is this?",
      "fa.result.next": "Suggested next steps",
      "fa.result.langFallback": "This response is shown in English. Reviewed Hausa response content is not available yet.",
      "fa.referral.title": "When to get expert help",
      "fa.referral.body": "Contact your local agricultural extension officer or a qualified agricultural professional if the problem spreads quickly, affects many plants, or you are unsure what to do.",
      "fa.referral.pending": "Verified referral contacts will be added once they are confirmed.",
      "fa.low.title": "We could not give a reliable assessment",
      "fa.low.lead": "FarmAssist is not confident enough to suggest what this might be, so it will not guess.",
      "fa.low.reasonsTitle": "This can happen when:",
      "fa.low.r1": "the photo is unclear, too far away or poorly lit",
      "fa.low.r2": "the problem is not one FarmAssist has been checked for",
      "fa.low.r3": "several problems appear together",
      "fa.low.expertTitle": "Please seek expert support",
      "fa.low.expertBody": "Show the affected plants to an extension officer or qualified agricultural professional. Avoid applying chemicals until the problem is confirmed.",
      "fa.low.retake": "Try a clearer photo",
      "fa.low.askText": "Ask in text instead",
      "fa.clarify.title": "We need a little more information",
      "fa.clarify.lead": "Answering these questions can help FarmAssist give more useful guidance.",
      "fa.clarify.q1": "How many plants are affected?",
      "fa.clarify.q1.a": "A few",
      "fa.clarify.q1.b": "About half",
      "fa.clarify.q1.c": "Most of them",
      "fa.clarify.q2": "Has the weather changed recently (heavy rain, drought or heat)?",
      "fa.clarify.q2.a": "Yes",
      "fa.clarify.q2.b": "No",
      "fa.clarify.q2.c": "Not sure",
      "fa.clarify.err": "Please answer both questions.",
      "fa.clarify.send": "Send answers",
      "fa.error.title": "Your enquiry was not sent",
      "fa.error.lead": "We could not reach the FarmAssist service. This is often caused by a weak or lost connection.",
      "fa.error.kept": "Your information has been kept, so you do not need to enter it again.",
      "fa.error.offline": "You appear to be offline. Check your mobile data or Wi-Fi, then try again.",
      "fa.feedback.title": "Was this helpful?",
      "fa.feedback.yes": "Helpful",
      "fa.feedback.somewhat": "Somewhat",
      "fa.feedback.no": "Not helpful",
      "fa.feedback.comment": "Tell us more (optional)",
      "fa.feedback.send": "Send feedback",
      "fa.feedback.choose": "Please choose an option first.",
      "fa.feedback.thanks": "Thank you. Your feedback was received.",
      "fa.feedback.noAccount": "No account needed. Feedback is not linked to your identity.",
      "fa.followUp": "Ask a follow-up question"
    },

    /* ---- HAUSA — DRAFT, REQUIRES REVIEW BY A FLUENT SPEAKER ---------------
       Keys intentionally left out fall back to English with a visible notice. */
    ha: {
      "brand.tagline": "Taimakon noma ta hanyar fasaha.",
      "nav.home": "Gida",
      "nav.about": "Game da mu",
      "nav.farmassist": "FarmAssist",
      "nav.how": "Yadda yake aiki",
      "nav.resources": "Bayanai",
      "nav.contact": "Tuntuɓe mu",
      "nav.privacy": "Sanarwar sirri",
      "nav.main": "Babban menu",
      "nav.menu": "Buɗe menu",
      "nav.close": "Rufe menu",
      "nav.skip": "Tsallaka zuwa babban abun ciki",
      "cta.getSupport": "Nemi taimakon amfanin gona",
      "cta.howItWorks": "Yadda yake aiki",
      "lang.label": "Harshe",
      "lang.banner": "Fassarar Hausa daftari ce, kuma masu jin harshen sosai suna yi mata bita.",
      "lang.bannerPartial": "Wasu bayanai a wannan shafi suna cikin Turanci har sai an samu fassarar Hausa da aka yi wa bita.",

      "footer.explore": "Bincika",
      "footer.help": "Taimako da manufofi",
      "footer.prototype": "Samfurin aiki — abubuwan misali ne kawai. Ba a haɗa AI ko sabis ɗin tura wa ƙwararru ba.",

      "home.eyebrow": "FarmAssist · Fitowar farko",
      "home.title1": "Noma mai wayo yana farawa da",
      "home.title2": "taimakon da ya dace.",
      "home.lead": "TaimakoAgri AI yana haɗa manoma da ilimin noma mai sauƙin samu da shawarwarin farko kan amfanin gona, cikin Hausa da Turanci.",
      "home.trust.guest": "Ba a buƙatar asusu",
      "home.trust.lang": "Hausa da Turanci",
      "home.trust.crops": "Masara da tumatir",
      "home.modules.title": "Abin da TaimakoAgri AI ke bayarwa",
      "module.farmassist.title": "FarmAssist",
      "module.farmassist.desc": "Taimakon amfanin gona da AI. Ɗora hoto ko bayyana matsalar don samun shawarar farko cikin Hausa ko Turanci.",
      "module.agroconnect.title": "AgroConnect",
      "module.agrovalue.title": "AgroValue",
      "module.open": "Buɗe FarmAssist",
      "module.planned": "Za a yi shi nan gaba",
      "badge.firstRelease": "Fitowar farko",
      "badge.comingLater": "Nan gaba",
      "home.how.title": "Yadda FarmAssist yake aiki",
      "home.how.sub": "Samu taimako a matakai huɗu masu sauƙi.",
      "step1.title": "Zaɓi amfanin gonarku",
      "step1.desc": "Zaɓi masara ko tumatir.",
      "step2.title": "Bayyana matsalar",
      "step2.desc": "Ɗora hoto mai haske ko rubuta tambayarku.",
      "step3.title": "Samu shawarar farko",
      "step3.desc": "Shawarwari masu sauƙin fahimta cikin Hausa ko Turanci.",
      "step4.title": "Nemi ƙwararre idan akwai buƙata",
      "step4.desc": "Idan matsalar ba ta bayyana ba ko ta yi tsanani, za mu ba da shawarar tuntuɓar ƙwararren masanin noma.",
      "home.designed.title": "An tsara shi don manoma",
      "feature.guest.title": "Ba a buƙatar asusu",
      "feature.lang.title": "Hausa da Turanci",
      "feature.mobile.title": "Yana aiki a wayarku",
      "feature.input.title": "Hoto ko rubutu",
      "feature.plain.title": "Harshe mai sauƙi",
      "feature.expert.title": "Gaskiya game da iyaka",
      "home.cta.title": "A shirye kuke don samun taimako?",

      "phone.question": "Ta yaya za mu taimaka wa gonarku yau?",
      "crop.maize": "Masara",
      "crop.tomato": "Tumatir",
      "method.photo.title": "Ɗora hoto",
      "method.photo.desc": "Ɗauki ko zaɓi hoto mai haske na matsalar amfanin gonarku.",
      "method.text.title": "Yi tambaya",
      "method.text.desc": "Rubuta tambaya game da amfanin gonarku.",
      "notice.noAccount": "Ba a buƙatar asusu don farawa.",
      "notice.preliminary": "Shawarar farko ce kawai. Tuntuɓi ƙwararren masanin noma idan akwai buƙata.",

      "fa.demoBanner": "Samfuri: amsoshin misali ne kawai. Ba a haɗa AI ko sabis ɗin tura wa ƙwararru ba tukuna.",
      "fa.progress": "Ci gaba",
      "fa.steps.crop": "Amfanin gona",
      "fa.steps.method": "Hanya",
      "fa.steps.details": "Bayani",
      "fa.steps.review": "Dubawa",
      "fa.steps.result": "Shawara",
      "fa.welcome.title": "Barka da zuwa FarmAssist",
      "fa.welcome.lead": "Samu taimakon farko don masararku ko tumatirinku.",
      "fa.welcome.chooseLang": "Zaɓi harshenku",
      "fa.welcome.noticeTitle": "Kafin ku fara",
      "fa.welcome.notice1": "FarmAssist yana ba da bayanin noma na farko, ba tabbataccen ganewar cuta ba.",
      "fa.welcome.notice2": "Ba ya maye gurbin ma'aikacin faɗaɗa aikin gona ko ƙwararren masani.",
      "fa.welcome.notice3": "Masara da tumatir kaɗai ake tallafawa a yanzu.",
      "fa.welcome.start": "Fara a matsayin baƙo",
      "fa.welcome.guestNote": "Ba a buƙatar asusu ko rajista.",
      "fa.crop.title": "Wane amfanin gona ne ke buƙatar taimako?",
      "fa.crop.lead": "Zaɓi ɗaya daga cikin amfanin gonar da FarmAssist ke tallafawa a yanzu.",
      "fa.crop.otherNote": "Ba a tallafa wa sauran amfanin gona ba tukuna.",
      "fa.method.title": "Ta yaya kuke so ku tambaya?",
      "fa.method.lead": "Zaɓi hanya ɗaya. Kuna iya canzawa daga baya.",
      "fa.method.photo.short": "Hoto",
      "fa.method.text.short": "Tambayar rubutu",
      "fa.photo.title": "Ƙara hoton {crop}",
      "fa.photo.privacyTitle": "Game da hotonku",
      "fa.photo.privacy": "Ana amfani da hotonku ne kawai don shirya shawara kan wannan tambaya da inganta sabis ɗin. Ku guji sanya fuskokin mutane ko ainihin wurin da kuke. Za a tabbatar da tsawon lokacin ajiye hotuna kafin gwaji.",
      "fa.photo.tipsTitle": "Shawarwari don hoto mai amfani",
      "fa.photo.tip1": "Ɗauki hoto da hasken rana",
      "fa.photo.tip2": "Kusanci ganye, kara ko 'ya'yan da abin ya shafa",
      "fa.photo.tip3": "Nuna shuka ɗaya a fili kuma ku riƙe waya da kyau",
      "fa.photo.tip4": "Idan zai yiwu, haɗa da sashi mai lafiya don kwatantawa",
      "fa.photo.take": "Ɗauki hoto",
      "fa.photo.choose": "Zaɓi daga hotuna",
      "fa.photo.replace": "Canza hoto",
      "fa.photo.remove": "Cire hoto",
      "fa.photo.previewAlt": "Hoton amfanin gona da kuka zaɓa",
      "fa.photo.checking": "Ana duba hoto…",
      "fa.photo.ok": "Hoton yana da amfani.",
      "fa.photo.reduced": "An rage girmansa daga {from} zuwa {to} don saurin aikawa.",
      "fa.photo.err.type": "Ba a tallafa wa irin wannan fayil ba. Da fatan za a yi amfani da hoton JPG, PNG ko WebP.",
      "fa.photo.err.size": "Hoton ya yi girma sosai (sama da {max}). Da fatan za a zaɓi ƙaramin hoto.",
      "fa.photo.err.unreadable": "Ba mu iya buɗe wannan hoton ba. Da fatan za a gwada wani.",
      "fa.photo.err.small": "Hoton ya yi ƙanƙanta. Da fatan za a ɗauki hoto mafi kusa kuma mai haske.",
      "fa.photo.warn.dark": "Hoton yana da duhu. Hoton da aka ɗauka da hasken rana zai ba da sakamako mafi kyau.",
      "fa.photo.err.missing": "Da fatan za a ƙara hoto kafin ci gaba.",
      "fa.ctx.when": "Yaushe kuka fara lura da matsalar?",
      "fa.ctx.when.today": "Yau",
      "fa.ctx.when.week": "A wannan makon",
      "fa.ctx.when.more": "Fiye da mako ɗaya",
      "fa.ctx.when.unsure": "Ban tabbata ba",
      "fa.ctx.part": "Wane sashi na shukar abin ya shafa?",
      "fa.ctx.part.leaves": "Ganye",
      "fa.ctx.part.stem": "Kara",
      "fa.ctx.part.roots": "Saiwa",
      "fa.ctx.part.whole": "Duk shukar",
      "fa.ctx.note": "Akwai wani abu da kuka lura? (ba dole ba)",
      "fa.photo.switchText": "Ba za ku iya ɗaukar hoto ba? Yi tambaya da rubutu.",
      "fa.text.title": "Bayyana matsalar {crop}",
      "fa.text.label": "Me kuke gani?",
      "fa.text.hint": "Faɗi abin da kuke gani, wane sashi na shuka, lokacin da ya fara da yawan gonar da abin ya shafa.",
      "fa.text.examplesTitle": "Misali",
      "fa.text.count": "Haruffa {n} / {max}",
      "fa.text.err.empty": "Da fatan za a bayyana matsalar kafin ci gaba.",
      "fa.text.err.short": "Da fatan za a ƙara ɗan bayani (aƙalla haruffa {min}).",
      "fa.text.warn.otherCrop": "Da alama tambayarku tana game da {other}. FarmAssist yana tallafa wa masara da tumatir kaɗai a yanzu, don haka ba zai iya ba da shawara kan sauran amfanin gona ba.",
      "fa.continue": "Ci gaba",
      "fa.back": "Koma baya",
      "fa.edit": "Gyara",
      "fa.change": "Canza",
      "fa.startOver": "Fara sabuwar tambaya",
      "fa.retry": "Sake gwadawa",
      "fa.review.title": "Duba tambayarku",
      "fa.review.lead": "Tabbatar komai daidai ne kafin ku aika.",
      "fa.review.crop": "Amfanin gona",
      "fa.review.method": "Hanya",
      "fa.review.photo": "Hoto",
      "fa.review.when": "Lokacin farawa",
      "fa.review.part": "Sashin da abin ya shafa",
      "fa.review.note": "Ƙarin bayani",
      "fa.review.question": "Tambayarku",
      "fa.review.language": "Harshen amsa",
      "fa.review.none": "Ba a bayar ba",
      "fa.review.submit": "Aika tambaya",
      "fa.review.session": "Lambar zama: {id}. Wannan lamba ta wucin gadi ce kuma ba a haɗa ta da ko wanene ku ba.",
      "fa.processing.title": "Ana duba tambayarku…",
      "fa.processing.sending": "Ana aika tambayarku",
      "fa.processing.checking": "Ana duba bayananku",
      "fa.processing.preparing": "Ana shirya shawara",
      "fa.processing.note": "Wannan na iya ɗaukar ɗan lokaci idan intanet ba shi da ƙarfi. Ba a tabbatar da samun sakamako ba.",
      "fa.processing.cancel": "Soke",
      "fa.cancelled": "An soke tambaya. Ba a yi kimantawa ba.",
      "fa.result.demoTag": "Amsar misali",
      "fa.result.prelimTitle": "Shawarar farko",
      "fa.result.prelimNote": "Wannan shawarar farko ce, ba tabbataccen ganewar cuta ba.",
      "fa.result.observed": "Abin da muka lura",
      "fa.result.possible": "Abubuwan da ka iya zama sanadi",
      "fa.result.uncertainty": "Yaya tabbacin wannan yake?",
      "fa.result.next": "Matakan da aka ba da shawara",
      "fa.result.langFallback": "An nuna wannan amsa da Turanci. Babu amsar Hausa da aka yi wa bita tukuna.",
      "fa.referral.title": "Lokacin neman taimakon ƙwararre",
      "fa.referral.body": "Tuntuɓi ma'aikacin faɗaɗa aikin gona na yankinku ko ƙwararren masanin noma idan matsalar tana yaɗuwa da sauri, ta shafi shuke-shuke da yawa, ko ba ku san abin da za ku yi ba.",
      "fa.referral.pending": "Za a ƙara lambobin tuntuɓar ƙwararru idan an tabbatar da su.",
      "fa.low.title": "Ba mu iya ba da tabbataccen kimantawa ba",
      "fa.low.lead": "FarmAssist ba shi da isasshen tabbaci don faɗin abin da wannan zai iya zama, don haka ba zai yi hasashe ba.",
      "fa.low.reasonsTitle": "Wannan na iya faruwa idan:",
      "fa.low.r1": "hoton bai fito sosai ba, ya yi nisa ko babu isasshen haske",
      "fa.low.r2": "matsalar ba ta cikin waɗanda aka gwada FarmAssist a kansu ba",
      "fa.low.r3": "matsaloli da yawa sun bayyana tare",
      "fa.low.expertTitle": "Da fatan za a nemi taimakon ƙwararre",
      "fa.low.expertBody": "Nuna wa ma'aikacin faɗaɗa aikin gona ko ƙwararren masanin noma shuke-shuken da abin ya shafa. Ku guji amfani da magunguna har sai an tabbatar da matsalar.",
      "fa.low.retake": "Gwada hoto mafi haske",
      "fa.low.askText": "Yi tambaya da rubutu",
      "fa.clarify.title": "Muna buƙatar ɗan ƙarin bayani",
      "fa.clarify.lead": "Amsa waɗannan tambayoyi zai taimaka wa FarmAssist ya ba da shawara mafi amfani.",
      "fa.clarify.q1": "Shuke-shuke nawa ne abin ya shafa?",
      "fa.clarify.q1.a": "Kaɗan",
      "fa.clarify.q1.b": "Kusan rabi",
      "fa.clarify.q1.c": "Yawancinsu",
      "fa.clarify.q2": "Shin an sami canjin yanayi kwanan nan (ruwan sama mai yawa, fari ko zafi)?",
      "fa.clarify.q2.a": "E",
      "fa.clarify.q2.b": "A'a",
      "fa.clarify.q2.c": "Ban tabbata ba",
      "fa.clarify.err": "Da fatan za a amsa tambayoyin biyu.",
      "fa.clarify.send": "Aika amsoshi",
      "fa.error.title": "Ba a aika tambayarku ba",
      "fa.error.lead": "Ba mu iya isa ga sabis ɗin FarmAssist ba. Yawanci hakan na faruwa ne saboda rashin ƙarfin intanet.",
      "fa.error.kept": "An ajiye bayananku, don haka ba sai kun sake shigar da su ba.",
      "fa.error.offline": "Da alama ba ku da intanet. Duba data ko Wi-Fi, sannan ku sake gwadawa.",
      "fa.feedback.title": "Shin wannan ya taimaka?",
      "fa.feedback.yes": "Ya taimaka",
      "fa.feedback.somewhat": "Kaɗan",
      "fa.feedback.no": "Bai taimaka ba",
      "fa.feedback.comment": "Ƙara mana bayani (ba dole ba)",
      "fa.feedback.send": "Aika ra'ayi",
      "fa.feedback.choose": "Da fatan za a zaɓi ɗaya tukuna.",
      "fa.feedback.thanks": "Mun gode. Mun karɓi ra'ayinku.",
      "fa.feedback.noAccount": "Ba a buƙatar asusu. Ba a haɗa ra'ayinku da ko wanene ku ba.",
      "fa.followUp": "Yi tambaya ta gaba"
    }
  };

  var cfg = window.TAIMAKO_CONFIG || { storageKeys: { language: "taimako.lang" } };
  var KEY = cfg.storageKeys.language;
  var listeners = [];

  function readStored() {
    try { var v = localStorage.getItem(KEY); return v === "ha" || v === "en" ? v : null; }
    catch (e) { return null; }
  }

  var lang = readStored() || "en";

  function interpolate(str, vars) {
    if (!vars) return str;
    return str.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }

  /* Returns { text, fallback } — fallback is true when English was used in Hausa mode. */
  function lookup(key, vars) {
    var table = STRINGS[lang] || STRINGS.en;
    if (Object.prototype.hasOwnProperty.call(table, key)) return { text: interpolate(table[key], vars), fallback: false };
    var en = STRINGS.en[key];
    if (en == null) { if (window.console) console.warn("[i18n] missing key:", key); return { text: key, fallback: false }; }
    return { text: interpolate(en, vars), fallback: lang !== "en" };
  }

  function t(key, vars) { return lookup(key, vars).text; }

  /* Wrap a translated string for injection into HTML templates, marking
     English fallbacks with lang="en" so they are announced correctly. */
  function tHtml(key, vars, tag) {
    var r = lookup(key, vars);
    var el = tag || "span";
    var safe = escapeHtml(r.text);
    return r.fallback ? "<" + el + ' lang="en" data-i18n-fallback>' + safe + "</" + el + ">" : safe;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function apply(root) {
    var scope = root || document;
    var fallbackCount = 0;

    scope.querySelectorAll("[data-i18n]").forEach(function (el) {
      var r = lookup(el.getAttribute("data-i18n"));
      el.textContent = r.text;
      mark(el, r.fallback);
    });
    scope.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var r = lookup(el.getAttribute("data-i18n-html"));
      el.innerHTML = r.text;
      mark(el, r.fallback);
    });
    scope.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var parts = pair.split(":");
        if (parts.length === 2) el.setAttribute(parts[0].trim(), t(parts[1].trim()));
      });
    });
    scope.querySelectorAll("[data-untranslated]").forEach(function (el) {
      if (lang === "en") el.removeAttribute("lang"); else el.setAttribute("lang", "en");
    });

    /* Count across the whole document so the banner reflects the full page. */
    if (lang !== "en") {
      fallbackCount = document.querySelectorAll("[data-i18n-fallback], [data-untranslated]").length;
    }
    document.documentElement.lang = lang;
    listeners.forEach(function (fn) { fn({ lang: lang, partial: fallbackCount > 0 }); });
  }

  function mark(el, isFallback) {
    if (isFallback) { el.setAttribute("lang", "en"); el.setAttribute("data-i18n-fallback", ""); }
    else { el.removeAttribute("data-i18n-fallback"); if (el.getAttribute("lang") === "en") el.removeAttribute("lang"); }
  }

  function setLang(next) {
    if (next !== "en" && next !== "ha") return;
    lang = next;
    try { localStorage.setItem(KEY, next); } catch (e) { /* storage unavailable: keep in memory */ }
    apply();
    document.dispatchEvent(new CustomEvent("taimako:langchange", { detail: { lang: lang } }));
  }

  window.TaimakoI18n = {
    t: t,
    tHtml: tHtml,
    lookup: lookup,
    escapeHtml: escapeHtml,
    apply: apply,
    setLang: setLang,
    getLang: function () { return lang; },
    hasChosen: function () { return readStored() !== null; },
    onApply: function (fn) { listeners.push(fn); }
  };
})();
