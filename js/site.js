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

  /* contact form: posts to the endpoint in the form's action attribute */
  var form = document.getElementById("form"), status = document.getElementById("status");
  if (form) {
    var PLACEHOLDER = "REPLACE-WITH-FORM-ENDPOINT";
    var say = function (text, bad) { status.textContent = text; status.className = "status" + (bad ? " bad" : ""); };
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var ok = true;
      [].forEach.call(form.querySelectorAll("[required]"), function (f) {
        var bad = !f.value.trim() || (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
        f.parentElement.classList.toggle("bad", bad);
        f.setAttribute("aria-invalid", bad ? "true" : "false");
        if (bad && ok) { f.focus(); ok = false; }
      });
      if (!ok) { say("Please fill in your name, a valid email and a message.", true); return; }
      if (form.getAttribute("action") === PLACEHOLDER) { say("This form is not connected yet. For now, send your question through Fiverr.", true); return; }
      say("Sending…");
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); say("Thanks. We got your note."); })
        .catch(function () { say("That did not send. Try again, or message us on Fiverr.", true); });
    });
  }
})();
