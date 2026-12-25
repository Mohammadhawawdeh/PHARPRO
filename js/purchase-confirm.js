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
    sop_supplier_risk_assessment: { name: "SOP-VA-012 Supplier Risk Assessment and Audit SOP (Word template)", value: 250, page: "/resources/csv-sop-kit/supplier-risk-assessment/" },
    csv_project_phase_kit: { name: "CSV Project Phase Kit (VMP, CSV Master Plan, Design Review, Testing & Data Migration)", value: 1199, page: "/resources/csv-project-phase-kit/" },
    csv_complete_kit: { name: "Complete CSV SOP Kit (Concept and Project Phase)", value: 1999, page: "/resources/csv-complete-kit/" },
    csv_master_plan: { name: "Computerized System Validation Master Plan (CSVMP) (Word template)", value: 450, page: "/resources/csv-project-phase-kit/csv-master-plan/" },
    sop_validation_master_plan: { name: "SOP-VA-004 How to Write a Validation Master Plan (VMP) SOP (Word template)", value: 250, page: "/resources/csv-project-phase-kit/validation-master-plan-sop/" },
    sop_design_review: { name: "SOP-VA-013 Computerized System GxP Design Review SOP (Word template)", value: 250, page: "/resources/csv-project-phase-kit/design-review/" },
    sop_validation_testing: { name: "SOP-VA-014 Testing of GxP Computerized Systems SOP (Word template)", value: 250, page: "/resources/csv-project-phase-kit/validation-testing/" },
    form_urs: { name: "URS Template Forms for Computerized Systems (Word)", value: 49, page: "/products/#forms" },
    form_cstm: { name: "Traceability Matrix Template for Computerized Systems (Word)", value: 39, page: "/products/#forms" },
    form_gxp: { name: "GxP Determination and GAMP 5 Categorization Forms (Word)", value: 39, page: "/products/#forms" },
    form_sup: { name: "Supplier Assessment and Audit Forms for GxP Systems (Word)", value: 49, page: "/products/#forms" },
    sop_data_migration: { name: "SOP-VA-015 Computerized System GxP Data Migration SOP (Word template)", value: 250, page: "/resources/csv-project-phase-kit/data-migration/" }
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
