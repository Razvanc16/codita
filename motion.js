/* Codita - miscare: coada din logo, biscuitele de la intrare, zborul spre cos.
   Se incarca inainte de app.js si expune window.MOTION. Fara dependente. */
(function () {
  "use strict";

  var calmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  function calm() { return calmQuery.matches; }

  var EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
  var EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";
  var BONE = "M45 10a32 32 0 0 0-30 43a14 14 0 0 1 0 24a32 32 0 1 0 60 13h90a32 32 0 1 0 60-13a14 14 0 0 1 0-24a32 32 0 1 0-60-13H75A32 32 0 0 0 45 10Z";

  /* ---------- Coada cainelui din logo ----------
     E un strat PNG separat, sub restul logoului, rotit din baza cozii.
     "joy" (0-1) da amplitudinea si viteza, iar bucla se opreste singura la 0. */
  function createTail(el) {
    var joy = 0, shown = 0, floor = 0, phase = 0, last = 0, frame = 0;

    function draw() {
      el.style.transform = shown ? "rotate(" + (Math.sin(phase) * shown * 20).toFixed(2) + "deg)" : "";
    }

    function tick(now) {
      var dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      joy = Math.max(floor, joy * Math.exp(-dt / 0.7));
      shown += (joy - shown) * (1 - Math.exp(-dt / 0.09));
      phase += dt * Math.PI * 2 * (1.8 + 3.2 * shown);
      if (floor === 0 && joy < 0.012 && shown < 0.012) {
        joy = shown = 0;
        frame = 0;
        draw();
        return;
      }
      draw();
      frame = requestAnimationFrame(tick);
    }

    function run() {
      if (frame || calm()) { return; }
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    return {
      wag: function (amount) { joy = Math.min(1, joy + amount); run(); },
      hold: function (level) { floor = level; run(); }
    };
  }

  /* ---------- Logo interactiv: il mangai si da din coada ---------- */
  var logo = document.getElementById("logo");
  var logoTail = createTail(logo.querySelector(".mark-tail"));
  var lastX = null;

  logo.addEventListener("pointerenter", function (e) {
    if (e.pointerType !== "mouse") { return; }
    lastX = e.clientX;
    logoTail.hold(0.35);
  });
  logo.addEventListener("pointermove", function (e) {
    if (lastX !== null) { logoTail.wag(Math.abs(e.clientX - lastX) / 260); }
    lastX = e.clientX;
  });
  function leave() { lastX = null; logoTail.hold(0); }
  logo.addEventListener("pointerleave", leave);
  logo.addEventListener("pointercancel", leave);
  logo.addEventListener("click", function () { logoTail.wag(1); });

  /* ---------- Biscuitele de la intrare ----------
     Biscuitele sta in locul numelui din logo. Cu fiecare muscatura apare din
     scrisul "Codita", apoi logoul intreg zboara la locul lui din header.
     Clasa "splash-on" e pusa pe <html> din <head>, la fiecare incarcare. */
  var BITES = [
    [[226, 20, 22], [238, 44, 18], [204, 6, 16]],
    [[228, 110, 24], [236, 84, 18], [202, 126, 16]],
    [[204, 42, 22], [208, 66, 20], [180, 26, 20]],
    [[200, 92, 24], [176, 110, 22], [184, 70, 18], [184, 50, 14]],
    [[160, 46, 18], [156, 66, 18], [162, 88, 18], [182, 64, 24]],
    [[130, 42, 18], [122, 62, 18], [132, 86, 20], [146, 66, 22]],
    [[98, 44, 18], [92, 64, 18], [100, 88, 20], [114, 66, 22]],
    [[68, 22, 22], [66, 50, 20], [44, 10, 18]],
    [[66, 106, 26], [62, 78, 20], [36, 122, 18]]
  ];
  /* Cat din biscuite (din 240) e mancat dupa fiecare muscatura: pana acolo se vede scrisul. */
  var EATEN = [0, 6, 30, 62, 93, 126, 157, 158, 185];
  var BITE_MS = 150;

  function playSplash() {
    var root = document.documentElement;
    var splash = document.getElementById("splash");
    if (!splash) { logoTail.wag(0.8); return; } /* produs.html nu are intro */
    if (!root.classList.contains("splash-on")) { splash.remove(); logoTail.wag(0.8); return; }

    var biscuit = splash.querySelector(".biscuit");
    var holes = splash.querySelector("#bites");
    var crumbs = splash.querySelector(".crumbs");
    var mark = splash.querySelector(".mark");
    var word = mark.lastElementChild;
    var tail = createTail(splash.querySelector(".mark-tail"));
    var timer = null;
    var done = false;

    function svg(name, attrs) {
      var el = document.createElementNS("http://www.w3.org/2000/svg", name);
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
      return el;
    }

    /* Biscuitele ocupa 42% - 90% din latimea logoului (vezi .biscuit-stage). */
    function reveal(eaten) {
      word.style.clipPath = "inset(0 " + (eaten >= 240 ? 0 : 58 - eaten * 0.2) + "% 0 0)";
    }

    function finish() {
      if (done) { return; }
      done = true;
      clearTimeout(timer);
      splash.querySelector(".biscuit-stage").style.visibility = "hidden";
      biscuit.style.visibility = "hidden";
      reveal(240);
      tail.hold(0);
      root.classList.remove("splash-on");
      root.classList.add("splash-out");

      var a = mark.getBoundingClientRect();
      var b = logo.querySelector(".mark").getBoundingClientRect();
      var pets = splash.querySelector(".splash-pets");
      if (pets) {
        pets.animate([{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(24px)" }],
          { duration: 420, delay: 100, easing: EASE_OUT, fill: "both" });
      }
      splash.querySelector(".splash-bg").animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 400, delay: 200, easing: "ease", fill: "both" }
      );
      var out = mark.animate(
        [{ transform: "none" }, { transform: "translate(" + (b.left - a.left) + "px, " + (b.top - a.top) + "px) scale(" + b.width / a.width + ")" }],
        { duration: 650, easing: EASE_IN_OUT, fill: "forwards" }
      );
      out.onfinish = function () {
        splash.remove();
        root.classList.remove("splash-out");
        logoTail.wag(0.6);
      };
    }

    function bite(i) {
      if (done) { return; }
      if (i === BITES.length) {
        biscuit.style.visibility = "hidden";
        tail.wag(1);
        reveal(240);
        timer = setTimeout(finish, 450);
        return;
      }
      BITES[i].forEach(function (c) { holes.appendChild(svg("circle", { cx: c[0], cy: c[1], r: c[2] })); });
      if (EATEN[i] > 0) { reveal(EATEN[i]); }
      /* Pozitie fixa pe cadru, fara tranzitie: de aici vine senzatia de stop-motion. */
      biscuit.style.transform = "rotate(" + (i % 2 ? 2.5 : -3) + "deg) translate(" + (i % 2 ? -2 : 2) + "px, " + (i % 3) + "px)";
      for (var n = 0; n < 3; n++) {
        var crumb = svg("circle", { cx: BITES[i][n][0], cy: BITES[i][n][1], r: 2 + n });
        crumbs.appendChild(crumb);
        var dx = (n - 1) * 18 + 8;
        crumb.animate([
          { transform: "translate(0, 0)", opacity: 1, easing: "cubic-bezier(0.33, 1, 0.68, 1)" },
          { transform: "translate(" + dx * 0.5 + "px, -12px)", opacity: 1, offset: 0.3, easing: "cubic-bezier(0.32, 0, 0.67, 0)" },
          { transform: "translate(" + dx + "px, 70px)", opacity: 0 }
        ], { duration: 520, fill: "forwards" });
      }
      tail.wag(0.3);
      timer = setTimeout(function () { bite(i + 1); }, BITE_MS);
    }

    splash.addEventListener("click", finish);
    document.addEventListener("keydown", finish, { once: true });

    /* Asteapta fonturile, dar cel mult 800 ms. */
    var started = false;
    function start() {
      if (started) { return; }
      started = true;
      tail.hold(0.4);
      timer = setTimeout(function () { bite(0); }, 260);
    }
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(start); }
    setTimeout(start, 800);
  }

  /* ---------- Biscuitele care zboara in cos ----------
     X si Y au curbe diferite, pe doua elemente, ca traiectoria sa fie un arc. */
  function bump(el) {
    if (calm()) { return; }
    el.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.3)", offset: 0.35 }, { transform: "scale(1)" }],
      { duration: 260, easing: EASE_OUT }
    );
  }

  function fly(from, target) {
    if (calm()) { return; }
    var to = target.getBoundingClientRect();
    var x0 = from.left + from.width / 2, y0 = from.top + from.height / 2;
    var x1 = to.left + to.width / 2, y1 = to.top + to.height / 2;

    var outer = document.createElement("div");
    outer.className = "flyer";
    outer.setAttribute("aria-hidden", "true");
    outer.innerHTML = '<div><svg width="44" height="24" viewBox="0 0 240 130"><path d="' + BONE + '"/></svg></div>';
    document.body.appendChild(outer);

    var opts = { duration: 600, fill: "both" };
    outer.animate(
      [{ transform: "translateX(" + x0 + "px)" }, { transform: "translateX(" + x1 + "px)" }],
      { duration: opts.duration, fill: opts.fill, easing: "cubic-bezier(0.65, 0, 0.35, 1)" }
    );
    var anim = outer.firstChild.animate([
      { transform: "translateY(" + y0 + "px) rotate(0deg) scale(0.9)", opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, offset: 0.85 },
      { transform: "translateY(" + y1 + "px) rotate(200deg) scale(0.5)", opacity: 0 }
    ], { duration: opts.duration, fill: opts.fill, easing: "cubic-bezier(0.33, 1, 0.68, 1)" });
    anim.onfinish = function () {
      outer.remove();
      bump(target);
      logoTail.wag(0.9);
    };
  }

  /* ---------- Animalele de la footer se ridica de dupa margine, o singura data ---------- */
  var peek = document.getElementById("peek");
  if (peek && "IntersectionObserver" in window && !calm()) {
    peek.classList.add("is-down");
    var seen = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) { return; }
      peek.classList.remove("is-down");
      seen.disconnect();
    }, { threshold: 0.6 });
    seen.observe(peek);
  }

  window.MOTION = { fly: fly, bump: bump, wag: logoTail.wag, calm: calm };
  playSplash();
})();
