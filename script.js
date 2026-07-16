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

  // ?scrollto=<id> jumps to a section on load (screenshot tooling, debugging).
  // Instantly — the page's smooth scrolling would otherwise glide there over
  // a second, which a screenshot taken at load catches mid-flight.
  var scrollMatch = window.location.search.match(/scrollto=([a-z-]+)/);
  if (scrollMatch) {
    var target = document.getElementById(scrollMatch[1]);
    if (target) {
      var root = document.documentElement;
      var prev = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, target.offsetTop);
      root.style.scrollBehavior = prev;
    }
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

  // --- The room -------------------------------------------------------------
  // A translation of the app's Space: sounds sit on a circle around you.
  // Screen angle = world angle + yaw, with 0° in front of you and +90° to
  // your right (the app's SpaceGeometry convention). Two behaviours are
  // lifted straight from the product:
  //
  //   orbit flow    placed sounds glide ±3° on their own 30–60s period
  //   yaw smoothing each dot chases the yaw on its own ~210ms time constant,
  //                 so a turning room lags into place like a constellation
  //                 rather than a rigid plate
  //
  // Rooms marked data-room-yaw="pointer" take their yaw from the pointer —
  // the stand-in for AirPods. Positions are moved; the field is never
  // rotated as a group, which is what keeps every label upright.
  (function initRooms() {
    var rooms = [].slice.call(document.querySelectorAll("[data-room]"));
    if (!rooms.length) return;

    var RING = 0.44;    // outer ring radius, as a fraction of the room's width
    var ORBIT_DEG = 3;
    var MAX_YAW = 30;   // how far the demo room turns, in degrees

    function place(dot, radius, angle) {
      var rad = (angle * Math.PI) / 180;
      var x = Math.sin(rad) * dot.dist * radius;
      var y = -Math.cos(rad) * dot.dist * radius;
      dot.el.style.transform =
        "translate(-50%, -50%) translate(" + x.toFixed(2) + "px, " + y.toFixed(2) + "px)";
    }

    var instances = rooms.map(function (root, ri) {
      var inst = {
        root: root,
        radius: root.clientWidth * RING,
        pointer: root.dataset.roomYaw === "pointer",
        pointerYaw: null,   // null = nobody is driving; fall back to the sweep
        visible: true,
        dots: [].slice.call(root.querySelectorAll(".room-dot")).map(function (el, i) {
          // Volume reads as size and brightness, as it does on a real dot
          var vol = parseFloat(el.dataset.vol);
          el.style.setProperty("--dot", (8 + vol * 7).toFixed(1) + "px");
          el.style.setProperty("--dot-alpha", (0.34 + vol * 0.46).toFixed(2));
          return {
            el: el,
            angle: parseFloat(el.dataset.angle),
            dist: parseFloat(el.dataset.dist),
            period: 30000 + ((((ri + 1) * (i + 3)) * 12007) % 30000),
            phase: i * 2.399,                              // golden-angle spread
            tau: 210 * (0.85 + (((i * 37) % 30) / 100)),   // 210ms ±15%, per dot
            yaw: 0,
          };
        }),
      };

      if (inst.pointer && !reducedMotion) {
        // The whole section is the input surface — a 380px circle is too
        // small a target to feel like looking around.
        var host = root.closest("section") || root;
        host.addEventListener("pointermove", function (e) {
          var rect = host.getBoundingClientRect();
          var n = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          inst.pointerYaw = -Math.max(-1, Math.min(1, n)) * MAX_YAW;
        }, { passive: true });
        host.addEventListener("pointerleave", function () { inst.pointerYaw = null; });
      }
      return inst;
    });

    function layout() {
      instances.forEach(function (inst) { inst.radius = inst.root.clientWidth * RING; });
    }
    window.addEventListener("resize", layout);

    // Reduce Motion: the app pins yaw to zero and stops the drift. So do we —
    // the room is still a room, it just holds perfectly still.
    if (reducedMotion) {
      instances.forEach(function (inst) {
        inst.dots.forEach(function (d) { place(d, inst.radius, d.angle); });
      });
      return;
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          instances.forEach(function (inst) {
            if (inst.root === entry.target) inst.visible = entry.isIntersecting;
          });
        });
      }, { rootMargin: "80px" });
      instances.forEach(function (inst) { io.observe(inst.root); });
    }

    var running = true;
    var last = performance.now();
    document.addEventListener("visibilitychange", function () {
      var wasRunning = running;
      running = !document.hidden;
      if (running && !wasRunning) {
        last = performance.now();
        window.requestAnimationFrame(frame);
      }
    });

    function frame(now) {
      if (!running) return;
      var dt = Math.min(now - last, 100);
      last = now;

      for (var i = 0; i < instances.length; i++) {
        var inst = instances[i];
        if (!inst.visible) continue;

        // Nobody pointing? Look around slowly, so the idea still lands
        // on a phone — where there is no pointer to move.
        var target = !inst.pointer
          ? 0
          : inst.pointerYaw === null
            ? Math.sin(now / 9000) * 18
            : inst.pointerYaw;

        for (var j = 0; j < inst.dots.length; j++) {
          var d = inst.dots[j];
          d.yaw += (target - d.yaw) * (1 - Math.exp(-dt / d.tau));
          var orbit = Math.sin((now / d.period) * Math.PI * 2 + d.phase) * ORBIT_DEG;
          place(d, inst.radius, d.angle + orbit + d.yaw);
        }
      }
      window.requestAnimationFrame(frame);
    }

    layout();
    window.requestAnimationFrame(frame);
  })();
})();
