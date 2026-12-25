/* PHARPRO "Look inside" page-flip preview. Markup: <div class="fb" data-pages="url1,url2,..." data-title="..."></div> */
(function () {
  "use strict";
  function init(root) {
    var pages = (root.getAttribute("data-pages") || "").split(",").filter(Boolean);
    if (!pages.length) return;
    var title = root.getAttribute("data-title") || "Sample pages";
    var ar = document.documentElement.lang === "ar";
    root.innerHTML =
      '<div class="fb-book" tabindex="0" aria-roledescription="page viewer" aria-label="' + title + '">' +
        '<div class="fb-pg fb-l"><img alt=""></div><div class="fb-pg fb-r"><img alt=""></div>' +
        '<div class="fb-leaf"><div class="fb-face fb-front"><img alt=""></div><div class="fb-face fb-back"><img alt=""></div></div>' +
      '</div>' +
      '<div class="fb-bar"><button type="button" class="fb-prev" aria-label="' + (ar ? "الصفحة السابقة" : "Previous page") + '">&lsaquo;</button>' +
      '<span class="fb-count" aria-live="polite"></span>' +
      '<button type="button" class="fb-next" aria-label="' + (ar ? "الصفحة التالية" : "Next page") + '">&rsaquo;</button></div>';
    var book = root.querySelector(".fb-book"), L = root.querySelector(".fb-l img"), R = root.querySelector(".fb-r img"),
        leaf = root.querySelector(".fb-leaf"), F = root.querySelector(".fb-front img"), B = root.querySelector(".fb-back img"),
        cnt = root.querySelector(".fb-count"), prev = root.querySelector(".fb-prev"), next = root.querySelector(".fb-next");
    var mq = window.matchMedia("(max-width: 760px)"), i = 0, busy = false;
    pages.forEach(function (u) { var im = new Image(); im.src = u; });
    function step() { return mq.matches ? 1 : 2; }
    function set(img, k) { if (k >= 0 && k < pages.length) { img.src = pages[k]; img.alt = title + " - page " + (k + 1); img.style.visibility = "visible"; } else { img.removeAttribute("src"); img.style.visibility = "hidden"; } }
    function render() {
      root.classList.toggle("fb-single", mq.matches);
      if (mq.matches) { set(R, i); L.style.visibility = "hidden"; cnt.textContent = (i + 1) + " / " + pages.length; }
      else { set(L, i); set(R, i + 1); var b = Math.min(i + 2, pages.length); cnt.textContent = (i + 1) + (b > i + 1 ? "–" + b : "") + " / " + pages.length; }
      prev.disabled = i <= 0; next.disabled = i + step() >= pages.length;
    }
    function turn(dir) {
      if (busy) return; var s = step(), ni = i + dir * s;
      if (ni < 0 || ni >= pages.length) return;
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) { i = ni; render(); return; }
      busy = true;
      if (mq.matches) {
        set(F, i); set(B, ni); set(R, ni);
      } else if (dir > 0) {
        set(F, i + 1); set(B, ni); set(R, ni + 1);
      } else {
        set(F, i); set(B, ni + 1); set(L, ni);
      }
      leaf.className = "fb-leaf " + ((mq.matches || dir > 0) ? "fb-go-next" : "fb-go-prev");
      void leaf.offsetWidth; leaf.classList.add("fb-run");
      setTimeout(function () { i = ni; leaf.className = "fb-leaf"; render(); busy = false; }, 620);
      if (window.pharproTrack && !root.dataset.t) { root.dataset.t = "1"; window.pharproTrack("cta_click", { placement: "flipbook", service: location.pathname }); }
    }
    prev.addEventListener("click", function () { turn(-1); });
    next.addEventListener("click", function () { turn(1); });
    book.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); });
    var x0 = null;
    book.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    book.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) turn(dx < 0 ? 1 : -1); x0 = null; });
    book.addEventListener("click", function (e) { var r = book.getBoundingClientRect(); turn(e.clientX - r.left > r.width / 2 ? 1 : -1); });
    (mq.addEventListener ? mq.addEventListener("change", function () { i = 0; render(); }) : mq.addListener(function () { i = 0; render(); }));
    render();
  }
  function go() { document.querySelectorAll(".fb[data-pages]").forEach(init); }
  if (document.readyState !== "loading") go(); else document.addEventListener("DOMContentLoaded", go);
})();
