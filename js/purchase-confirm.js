/* PHARPRO purchase confirmation.
 * Polar redirects buyers here after payment (checkout link → Success URL):
 *   https://pharpro.co/thank-you/purchase/?product=csv_sop_kit&checkout_id={CHECKOUT_ID}
 *   https://pharpro.co/thank-you/purchase/?product=maco_calculator&checkout_id={CHECKOUT_ID}
 * Sends one GA4 "purchase" event per checkout (deduplicated in this browser). */
(function () {
  "use strict";
  var PRODUCTS = {
    csv_sop_kit: { name: "Computerized System Validation SOP Starter Kit (URS & Risk SOPs)", value: 1199, page: "/resources/csv-sop-kit/" },
    maco_calculator: { name: "Cleaning Validation MACO Calculator (Excel)", value: 79, page: "/resources/maco-calculator/" }
  };
  var q = new URLSearchParams(window.location.search);
  var id = q.get("product");
  var checkout = (q.get("checkout_id") || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
  var p = PRODUCTS[id];

  var nameEl = document.querySelector("[data-product-name]");
  var linkEls = document.querySelectorAll("[data-product-link]");
  if (p) {
    if (nameEl) { nameEl.textContent = p.name; }
    for (var i = 0; i < linkEls.length; i++) { linkEls[i].setAttribute("href", p.page); }
  }

  function send() {
    if (!p || !checkout || typeof window.pharproTrack !== "function") { return; }
    var key = "pharpro_purchase_" + checkout;
    try { if (window.localStorage.getItem(key)) { return; } } catch (e) {}
    window.pharproTrack("purchase", {
      transaction_id: checkout,
      value: p.value,
      currency: "USD",
      items: [{ item_id: id, item_name: p.name, price: p.value, quantity: 1 }]
    });
    try { window.localStorage.setItem(key, "1"); } catch (e) {}
  }
  if (document.readyState === "complete") { send(); } else { window.addEventListener("load", send); }
})();
