/* BuildBright Studio: small, plain JavaScript. Motion is skipped when the visitor asks for reduced motion. */
(function () {
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* slim bar appears once the hero has scrolled away */
  var bar = document.getElementById("bar"), hero = document.getElementById("top");
  if (bar && hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { bar.classList.toggle("show", !e[0].isIntersecting); }, { threshold: 0.02 }).observe(hero);
  }

  /* reveal as things come into view, staggered within a group */
  var items = [].slice.call(document.querySelectorAll("[data-reveal]"));
  if (still || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    items.forEach(function (el) {
      var i = [].filter.call(el.parentElement.children, function (c) { return c.hasAttribute("data-reveal"); }).indexOf(el);
      el.style.setProperty("--d", Math.max(i, 0) * 0.09 + "s");
    });
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
    }, { rootMargin: "0px", threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* scroll-linked: phones drift against the scroll, and each desktop screenshot grows into place as its sheet arrives */
  var drift = [].slice.call(document.querySelectorAll("[data-drift]"));
  var grow = [].slice.call(document.querySelectorAll("[data-scale]")), queued = false;
  function place() {
    queued = false;
    var vh = window.innerHeight;
    drift.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      el.style.transform = "translate3d(0," + ((r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.drift)).toFixed(1) + "px,0)";
    });
    grow.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var p = clamp((vh - r.top) / (vh * 0.85), 0, 1), e = 1 - Math.pow(1 - p, 3);
      el.style.transform = "translate3d(" + ((1 - e) * 5).toFixed(2) + "vw,0,0) scale(" + (0.86 + 0.14 * e).toFixed(3) + ")";
    });
  }
  if (!still && (drift.length || grow.length)) {
    window.addEventListener("scroll", function () { if (!queued) { queued = true; requestAnimationFrame(place); } }, { passive: true });
    window.addEventListener("resize", place);
    place();
  }

  /* price list: the picture beside the note changes to match the row being pointed at */
  var peek = document.querySelector(".peek");
  if (peek) {
    [].forEach.call(document.querySelectorAll("[data-peek]"), function (a) {
      var show = function () { if (peek.getAttribute("src") !== a.dataset.peek) peek.src = a.dataset.peek; };
      a.addEventListener("pointerenter", show); a.addEventListener("focus", show);
    });
  }
  /* files: the folder drawing and the list answer each other */
  var fig = document.getElementById("fig"), tree = [].slice.call(document.querySelectorAll("#tree li"));
  if (fig) {
    fig.addEventListener("pull", function (e) { tree.forEach(function (li, i) { li.classList.toggle("on", i === e.detail); }); });
    if (fine) tree.forEach(function (li, i) {
      li.addEventListener("pointerenter", function () { if (fig.pullFile) fig.pullFile(i); });
      li.addEventListener("pointerleave", function () { if (fig.pullFile) fig.pullFile(-1); });
    });
  }

  /* contact: copy the address; if the browser refuses, select it so the visitor can copy it by hand */
  var copy = document.querySelector(".copy"), mail = document.querySelector(".reach-note .plain"), said = document.querySelector(".copied");
  if (copy) copy.addEventListener("click", function () {
    var say = function (t) { said.textContent = t; setTimeout(function () { said.textContent = ""; }, 4000); };
    var byHand = function () { getSelection().selectAllChildren(mail); say("Selected. Now copy it."); };
    if (!navigator.clipboard) return byHand();
    navigator.clipboard.writeText(mail.textContent).then(function () { say("Copied"); }, byHand);
  });
})();
