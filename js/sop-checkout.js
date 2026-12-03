/* PHARPRO single-SOP checkout (USD 250 each).
 * Paste each product's Polar checkout link into CHECKOUT below
 * (Polar → Products → Checkout links → copy). While a link is empty,
 * that page's buy buttons fall back to the contact form so a buyer can still order.
 * Each page sets <body data-sop="slug">. */
(function () {
  "use strict";
  var CHECKOUT = {
    "user-requirements-specification": "",
    "traceability-matrix": "",
    "gxp-determination": "",
    "impact-assessment": "",
    "gamp-categorization": "",
    "functional-risk-assessment": "",
    "supplier-risk-assessment": ""
  };
  var slug = document.body.getAttribute("data-sop") || "";
  var url = CHECKOUT[slug] || "";
  var ar = document.documentElement.lang === "ar";
  var fallback = (ar ? "/contact/ar/" : "/contact/") + "?service=csv";
  var live = /^https:\/\/([a-z0-9-]+\.)?polar\.sh\//i.test(url);
  var buttons = document.querySelectorAll("[data-buy]");

  for (var i = 0; i < buttons.length; i++) {
    var b = buttons[i];
    b.setAttribute("href", live ? url : fallback);
    if (live) { b.setAttribute("rel", "noopener"); }
    b.addEventListener("click", function () {
      if (typeof window.pharproTrack === "function") {
        window.pharproTrack(live ? "begin_checkout" : "cta_click", {
          placement: "sop_" + slug, service: "sop_" + slug, value: 250, currency: "USD"
        });
      }
    });
  }

  var trust = document.querySelector(".trust");
  if (trust && !live) {
    trust.textContent = ar
      ? "اطلب عبر نموذج التواصل وسنرسل لك رابط الدفع والملفات خلال يوم عمل واحد."
      : "Order through our contact form and we will send you a payment link and the files within one business day.";
  }
})();
