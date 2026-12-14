/* Pre-fills the contact form from the link that brought the visitor here.
 * ?service=<option value> selects the service.
 * ?quote=<product name> asks for a quotation / invoice / purchase order for that product. */
(function () {
  "use strict";
  try {
    var q = new URLSearchParams(window.location.search);
    var ar = document.documentElement.lang === "ar" || /\/contact\/ar\//.test(window.location.pathname);
    var sel = document.getElementById("service");
    var svc = (q.get("service") || "").replace(/[^a-z-]/g, "");
    if (sel && svc && sel.querySelector('option[value="' + svc + '"]')) { sel.value = svc; }
    var product = (q.get("quote") || "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 140);
    if (!product) { return; }
    var msg = document.getElementById("message");
    if (msg && !msg.value) {
      msg.value = ar
        ? "نرغب في شراء: " + product + "\nيرجى إرسال عرض سعر رسمي. نحتاج إلى فاتورة / أمر شراء قبل الدفع.\nعدد النسخ أو المواقع: \nاسم الشركة للفاتورة: "
        : "We would like to buy: " + product + "\nPlease send a formal quotation. We need an invoice / purchase order before payment.\nNumber of sites or licences: \nCompany name for the invoice: ";
    }
    var subj = document.querySelector('input[name="subject"]');
    if (subj) { subj.value = (ar ? "طلب عرض سعر - " : "Quotation request - ") + product; }
    if (typeof window.pharproTrack === "function") {
      window.pharproTrack("quote_request_view", { placement: "product_quote_link", service: svc || "unknown" });
    }
  } catch (e) {}
})();
