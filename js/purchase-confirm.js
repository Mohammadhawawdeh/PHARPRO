/* PHARPRO purchase confirmation.
 * Polar redirects buyers here after payment (checkout link → Success URL):
 *   https://pharpro.co/thank-you/purchase/?product=csv_sop_kit&checkout_id={CHECKOUT_ID}
 *   https://pharpro.co/thank-you/purchase/?product=maco_calculator&checkout_id={CHECKOUT_ID}
 * Sends one GA4 "purchase" event per checkout (deduplicated in this browser). */
(function () {
  "use strict";
  var PRODUCTS = {
    csv_sop_kit: { name: "Computerized System Validation SOP Starter Kit (URS & Risk SOPs)", value: 1199, page: "/resources/csv-sop-kit/" },
    maco_calculator: { name: "Cleaning Validation MACO Calculator (Excel)", value: 79, page: "/resources/maco-calculator/" },
    sop_user_requirements_specification: { name: "SOP-VA-005 User Requirements Specification (CSURS) SOP (Word template)", value: 250, page: "/resources/csv-sop-kit/user-requirements-specification/" },
    sop_traceability_matrix: { name: "SOP-VA-006 Traceability Matrix (CSTM) SOP (Word template)", value: 250, page: "/resources/csv-sop-kit/traceability-matrix/" },
    sop_gxp_determination: { name: "SOP-VA-008 GxP Determination SOP (Word template)", value: 250, page: "/resources/csv-sop-kit/gxp-determination/" },
    sop_impact_assessment: { name: "SOP-VA-009 Impact Assessment SOP (Word template)", value: 250, page: "/resources/csv-sop-kit/impact-assessment/" },
    sop_gamp_categorization: { name: "SOP-VA-010 GAMP 5 Categorization SOP (Word template)", value: 250, page: "/resources/csv-sop-kit/gamp-categorization/" },
    sop_functional_risk_assessment: { name: "SOP-VA-011 Functional Risk Assessment SOP (Word template)", value: 250, page: "/resources/csv-sop-kit/functional-risk-assessment/" },
    sop_supplier_risk_assessment: { name: "SOP-VA-012 Supplier Risk Assessment and Audit SOP (Word template)", value: 250, page: "/resources/csv-sop-kit/supplier-risk-assessment/" }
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
