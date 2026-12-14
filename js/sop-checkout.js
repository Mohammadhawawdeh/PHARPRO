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
    "csv-project-phase-kit": "https://buy.polar.sh/polar_cl_hqI43tV4RwI7dYzOBaOVsU7WEaK8VbsJZWtJL4CSySK",
    "csv-complete-kit": "https://buy.polar.sh/polar_cl_4LHiQWRben8voBNNa03N0c2YvzxwKNpUawnq41R9ZWx",
    "validation-master-plan-sop": "https://buy.polar.sh/polar_cl_kggR7d8xbNjPSg8Ki2sHDOz6w6WQ9DTrSwH4j3Rptvv",
    "csv-master-plan": "https://buy.polar.sh/polar_cl_BxNSal8MSuNqiccGdDy0oKiqQHJ0YRkJUkUCr02FILs",
    "design-review": "https://buy.polar.sh/polar_cl_W8hTYpftQ3jXcNQdXMY4EGAQHva5MnDTJHrxO30bRQX",
    "validation-testing": "https://buy.polar.sh/polar_cl_wz5McouhEYXk5xrqPnZp4uKIB7Fpve3VI1VyN2IUney",
    "data-migration": "https://buy.polar.sh/polar_cl_7l50awojaUrLMRzjhOpZtS7i2GTwKKKWeRtjA1MI3wA"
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
    if (live) { b.setAttribute("rel", "nofollow noopener"); }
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
