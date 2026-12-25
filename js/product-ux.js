/* PHARPRO product page UX: sticky mobile buy bar, launch code auto-applied on kit checkouts. */
(function () {
  "use strict";
  var END = Date.parse("2027-01-31T20:59:59Z");
  var KIT = /\/resources\/(csv-sop-kit|csv-project-phase-kit|csv-complete-kit)\/(?:ar\/)?$/.test(location.pathname);
  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }
  ready(function () {
    var all = Array.prototype.slice.call(document.querySelectorAll("[data-buy]"));
    var buy = all.filter(function (b) { return b.getClientRects().length && b.offsetHeight > 0; })[0] || all[0];
    if (!buy) return;
    // 1. Auto-apply LAUNCH15 on the three kits until the offer ends.
    if (KIT && Date.now() < END) {
      setTimeout(function () {
        document.querySelectorAll("[data-buy]").forEach(function (b) {
          var h = b.getAttribute("href") || "";
          if (/polar\.sh/.test(h) && h.indexOf("discount_code=") < 0) {
            b.setAttribute("href", h + (h.indexOf("?") < 0 ? "?" : "&") + "discount_code=LAUNCH15");
          }
        });
        document.querySelectorAll(".launch-offer").forEach(function (e) {
          if (!e.dataset.auto) { e.dataset.auto = "1"; e.insertAdjacentHTML("beforeend", " <span style=\"font-weight:700\">Applied automatically at checkout.</span>"); }
        });
      }, 0);
    }
    // 2. Sticky buy bar on small screens once the main buy button scrolls away.
    var price = document.querySelector(".price strong");
    var amount = price ? price.textContent.replace(/USD\s*[\d,]+(?=USD)/, "").match(/USD\s*[\d,]+/) : null;
    var bar = document.createElement("div");
    bar.className = "pux-bar";
    bar.innerHTML = "<span class=\"pux-p\">" + (amount ? amount[0] : "") + "<small>one-time · instant download</small></span><a class=\"pux-b\" href=\"#\">Buy now</a>";
    document.body.appendChild(bar);
    var link = bar.querySelector(".pux-b");
    link.addEventListener("click", function (e) { e.preventDefault(); buy.click(); var h = buy.getAttribute("href"); if (h && /polar\.sh/.test(h)) window.location.href = h; });
    document.documentElement.classList.add("pux-on");
    var tick = false;
    function upd() { tick = false; bar.classList.toggle("show", buy.getBoundingClientRect().bottom < 0); }
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  });
})();
