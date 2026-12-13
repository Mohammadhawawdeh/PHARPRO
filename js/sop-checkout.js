/* PHARPRO SOP and kit checkout (price from <body data-price>, default USD 250).
 * Paste each product's Polar checkout link into CHECKOUT below
 * (Polar → Products → Checkout links → copy). While a link is empty,
 * that page's buy buttons fall back to the contact form so a buyer can still order.
 * Each page sets <body data-sop="slug">. */
(function () {
  "use strict";
  var CHECKOUT = {
    "user-requirements-specification": "https://buy.polar.sh/polar_cl_dOsIcj1S08KHsfVU6kJqzxjXCIeaVZO3eHmT74T5xan",
    "traceability-matrix": "https://buy.polar.sh/polar_cl_53XPT42841iNPlclcoiltjB6LeMmNNrqPeoRI3PGYq8",
    "gxp-determination": "https://buy.polar.sh/polar_cl_om629wLPXadzeoC3NDoJSaP3dHRDK1b2cOIkX4EcFO7",
    "impact-assessment": "https://buy.polar.sh/polar_cl_IZkG9GEZVNHH4tIHtCZpYNGj96osKDMt2l68d2ZCrNz",
    "gamp-categorization": "https://buy.polar.sh/polar_cl_JDFL24XPEzki60M8LG3I0R7TYgA40ARhTrvbL3tjILV",
    "functional-risk-assessment": "https://buy.polar.sh/polar_cl_9kiz6ojUeG8ep35u4uM6Led5BSpR2JSzSu5GL3NqiUF",
    "supplier-risk-assessment": "https://buy.polar.sh/polar_cl_B68dmttkViHKx0YMj5O04JyCJZF2VPhypfmKW3MGUAw",
    "csv-project-phase-kit": "",
    "csv-complete-kit": "",
    "validation-master-plan-sop": "",
    "csv-master-plan": "",
    "design-review": "",
    "validation-testing": "",
    "data-migration": ""
  };
  var slug = document.body.getAttribute("data-sop") || "";
  var price = parseInt(document.body.getAttribute("data-price") || "250", 10) || 250;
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
          placement: "sop_" + slug, service: "sop_" + slug, value: price, currency: "USD"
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
