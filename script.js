// FocusRitual landing — interactions
// Motion rules from the app: no bounce, atmospheric easing, entering > exiting.

(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- Scroll reveal -------------------------------------------------------
  var revealEls = document.querySelectorAll(".reveal");
  // ?noreveal disables the scroll-reveal effect (screenshot tooling, debugging)
  var noReveal = window.location.search.indexOf("noreveal") !== -1;

  if (noReveal) document.body.classList.add("no-reveal");

  if ("IntersectionObserver" in window && !reducedMotion && !noReveal) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // --- Nav background + descent depth on scroll ----------------------------
  // --depth drives the vignette: deepens toward the philosophy section
  // (the stillest point of the ritual), then lifts again for the dawn.
  var nav = document.getElementById("nav");
  var ticking = false;

  var applyScrollState = function () {
    ticking = false;
    var y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 24);

    if (reducedMotion) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? y / max : 0;
    var depth;
    if (p < 0.12) {
      depth = 0;
    } else if (p < 0.74) {
      depth = (p - 0.12) / 0.62;
    } else {
      depth = 1 - ((p - 0.74) / 0.26) * 0.7;
    }
    document.documentElement.style.setProperty("--depth", depth.toFixed(3));
  };

  var onScroll = function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(applyScrollState);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  applyScrollState();

  // ?scrollto=<id> jumps to a section on load (screenshot tooling, debugging)
  var scrollMatch = window.location.search.match(/scrollto=([a-z-]+)/);
  if (scrollMatch) {
    var target = document.getElementById(scrollMatch[1]);
    if (target) window.scrollTo(0, target.offsetTop);
  }

  // --- Drifting mote field ---------------------------------------------------
  // Port of the app's onboarding DriftingParticleField: soft 2dp motes that
  // breathe in while drifting up (±12 x, -5..-16 y over 5–7.5s, reversed,
  // random phase). Web additions: gentle scroll parallax per mote, and the
  // field settles as --depth approaches the stillness section.
  (function initMotes() {
    var canvas = document.getElementById("mote-field");
    if (!canvas || reducedMotion) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0;
    var motes = [];

    // pre-rendered soft dot sprite (stands in for the app's softBlur)
    var SPRITE = 32;
    var sprite = document.createElement("canvas");
    sprite.width = SPRITE;
    sprite.height = SPRITE;
    var sctx = sprite.getContext("2d");
    var grad = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(224, 230, 241, 1)");
    grad.addColorStop(0.45, "rgba(224, 230, 241, 0.5)");
    grad.addColorStop(1, "rgba(224, 230, 241, 0)");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, SPRITE, SPRITE);

    function buildMotes() {
      // Sparse and dim, like the app's session screens — dust in a dark
      // room, not a starfield.
      var count = Math.min(34, Math.round((W * H) / 46000));
      motes = [];
      for (var i = 0; i < count; i++) {
        motes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          dur: 5000 + Math.random() * 2500,
          phase: Math.random() * 10000,
          driftX: Math.random() * 24 - 12,
          driftY: -(5 + Math.random() * 11),
          maxAlpha: 0.08 + Math.random() * 0.16,
          size: 1.2 + Math.random() * 1.4,
          depthF: 0.35 + Math.random() * 0.65,
        });
      }
    }

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildMotes();
    }
    window.addEventListener("resize", resize);
    resize();

    // FastOutSlowIn approximation for the breathing drift
    function ease(p) { return p * p * (3 - 2 * p); }

    var running = true;
    document.addEventListener("visibilitychange", function () {
      var wasRunning = running;
      running = !document.hidden;
      if (running && !wasRunning) window.requestAnimationFrame(frame);
    });

    var wrapPad = 24;
    function frame(now) {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      var depth = parseFloat(
        document.documentElement.style.getPropertyValue("--depth")
      ) || 0;
      var dim = 1 - depth * 0.35;
      var y0 = window.scrollY;
      var span = H + wrapPad * 2;
      for (var i = 0; i < motes.length; i++) {
        var m = motes[i];
        var t = ((now + m.phase) % (m.dur * 2)) / m.dur;
        var p = ease(t > 1 ? 2 - t : t);
        var px = m.x + m.driftX * p;
        var py = m.y + m.driftY * p - y0 * 0.05 * m.depthF;
        py = ((py % span) + span) % span - wrapPad;
        ctx.globalAlpha = m.maxAlpha * p * dim;
        var s = m.size;
        ctx.drawImage(sprite, px - s, py - s, s * 2, s * 2);
      }
      ctx.globalAlpha = 1;
      window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  })();

  // --- Hero orb countdown ---------------------------------------------------
  // A slow, looping 25:00 countdown — the orb is "mid-session".
  var timerEl = document.getElementById("orb-timer");
  if (timerEl && !reducedMotion) {
    var total = 25 * 60;
    var remaining = total;

    setInterval(function () {
      remaining -= 1;
      if (remaining < 0) remaining = total;
      var m = Math.floor(remaining / 60);
      var s = remaining % 60;
      timerEl.textContent = m + ":" + (s < 10 ? "0" : "") + s;
    }, 1000);
  }
})();
