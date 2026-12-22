/* =========================================================================
   TaimakoAgri AI — Icon set and crop illustrations
   Simple line icons (24×24, stroke = currentColor). Always pair an icon with
   a text label: icons are never the only way an action is communicated.
   ========================================================================= */
(function () {
  "use strict";

  var P = {
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.75"/>',
    gallery: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    sprout: '<path d="M12 21v-8"/><path d="M12 13c0-4.5 3-7.5 8-7.5 0 5-3 8-8 7.5z"/><path d="M12 15.5c0-3.5-2.4-6.5-7-6.5 0 4 2.4 7 7 6.5z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.01"/>',
    alert: '<path d="M12 3.5l9.5 16.5h-19L12 3.5z"/><path d="M12 10v4.5M12 17.2v.01"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    guest: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 11l2 2 4-4"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18h2"/>',
    shield: '<path d="M12 3l8 3v6c0 4.8-3.4 8-8 9-4.6-1-8-4.2-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
    expert: '<circle cx="12" cy="9" r="3.5"/><path d="M5 21a7 7 0 0 1 14 0"/><path d="M7.5 6.5C8 4 9.8 3 12 3s4 1 4.5 3.5z"/>',
    network: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.5 6h7M7.2 8.2l3.6 7.5M16.8 8.2l-3.6 7.5"/>',
    coins: '<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6"/><path d="M5 12v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-6"/>',
    laptopLeaf: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/><path d="M12 13.5v-2.5c0-2 1.5-3.5 4-3.5 0 2.5-1.5 3.8-4 3.5"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14a5 5 0 0 0 8 0M9 9.5v.01M15 9.5v.01"/>',
    meh: '<circle cx="12" cy="12" r="9"/><path d="M8.5 15h7M9 9.5v.01M15 9.5v.01"/>',
    frown: '<circle cx="12" cy="12" r="9"/><path d="M8 16.5a5 5 0 0 1 8 0M9 9.5v.01M15 9.5v.01"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
    wifiOff: '<path d="M2 8.5a15.5 15.5 0 0 1 20 0M5 12.2a10.5 10.5 0 0 1 14 0M8.5 15.8a5.5 5.5 0 0 1 7 0M12 19.5v.01M3 3l18 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6v.01M4.5 12v.01M4.5 18v.01"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7v.5M12 17v.01"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    focus: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="12" r="3"/>',
    hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v7.5a6.5 6.5 0 0 1-6.5 6.5h-.6a6 6 0 0 1-4.8-2.4L3 14.5a1.5 1.5 0 0 1 2.3-1.9L8 15"/>'
  };

  function icon(name, extraClass) {
    var body = P[name] || P.info;
    return '<svg class="icon' + (extraClass ? " " + extraClass : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + "</svg>";
  }

  /* Crop illustrations — original, flat, recognisable at small sizes. */
  var CROPS = {
    maize:
      '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      '<path d="M32 5c7.5 0 11.5 10.5 11.5 25S39.5 57 32 57s-11.5-12.5-11.5-27S24.5 5 32 5z" fill="#F4C84A" stroke="#D69E22" stroke-width="1.5"/>' +
      '<g stroke="#D69E22" stroke-width="1.1" fill="none" opacity=".75">' +
      '<path d="M32 6.5v49M27 9c-2 13-2 31 0 44M37 9c2 13 2 31 0 44"/>' +
      '<path d="M23.5 16h17M22 22h20M21.3 28h21.4M21.3 34h21.4M22 40h20M23.5 46h17"/></g>' +
      '<path d="M32 59c-10.5-2-16.5-13-17.5-30 5.5 6.5 10.5 15.5 13.5 27.5z" fill="#6AAA4E"/>' +
      '<path d="M32 59c10.5-2 16.5-13 17.5-30-5.5 6.5-10.5 15.5-13.5 27.5z" fill="#4C8B39"/>' +
      '<rect x="30" y="57" width="4" height="5" rx="1" fill="#4C8B39"/></svg>',
    tomato:
      '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      '<path d="M32 15c13 0 23 8.5 23 21S45 58 32 58 9 48.5 9 36s10-21 23-21z" fill="#E1463A"/>' +
      '<path d="M32 18c-3.5 7-3.5 15 0 22M20 22c-3 6-2.5 13 1 18M44 22c3 6 2.5 13-1 18" stroke="#C0352B" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".6"/>' +
      '<ellipse cx="22" cy="31" rx="4.5" ry="7" fill="#FFFFFF" opacity=".28" transform="rotate(-18 22 31)"/>' +
      '<path d="M32 19l-9.5-5 5.5 7.2-10.5.6 11 3.4-4.2 6.3 7.7-5.4 7.7 5.4-4.2-6.3 11-3.4-10.5-.6 5.5-7.2z" fill="#3E8A3A"/>' +
      '<path d="M32 19c0-5 1.5-9 5-11" stroke="#3E8A3A" stroke-width="3" fill="none" stroke-linecap="round"/></svg>'
  };

  function crop(name) { return CROPS[name] || ""; }

  var LOGO =
    '<svg class="brand__logo" viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
    '<rect width="40" height="40" rx="11" fill="#173E32"/>' +
    '<path d="M20 31.5V19.5" stroke="#E8B95D" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M20 20.5c0-6.2 4-10.5 11.5-10.5 0 7.2-4.2 11.2-11.5 10.5z" fill="#DCEBCB"/>' +
    '<path d="M20 24c0-5.2-3.2-8.5-9.5-8.5 0 6.2 3.2 9.3 9.5 8.5z" fill="#E8B95D"/></svg>';

  window.TaimakoIcons = { icon: icon, crop: crop, logo: LOGO };
})();
