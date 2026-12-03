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
     scrisul "Codita", apoi ecranul coboara in panoul cu animale, iar logoul ramane in header.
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

  /* Un sir de urme de labute traverseaza panoul in arc, pe sub titlu si animale, apoi dispare. */
  var PAW = "M20 19c-5 0-10 6-10 11 0 4 4 5 10 5s10-1 10-5c0-5-5-11-10-11ZM8 13c-3 0-4 3-3 6s3 5 5 4 3-4 2-6-2-4-4-4Zm24 0c3 0 4 3 3 6s-3 5-5 4-3-4-2-6 2-4 4-4ZM15 4c-3 0-4 3-4 6s2 6 4 6 4-3 4-6-1-6-4-6Zm10 0c3 0 4 3 4 6s-2 6-4 6-4-3-4-6 1-6 4-6Z";

  function pawTrail(hero) {
    if (calm()) { return; }
    var w = hero.clientWidth;
    var floor = hero.querySelector(".ledge").offsetTop;
    var start = floor * 0.6, rise = floor * 0.5; /* arc lat, pe langa titlu */
    if (w <= 700) { /* pe telefon: aproape drept, in spatiul dintre text si animale */
      var text = hero.querySelector(".hero-text");
      start = (text.offsetTop + text.offsetHeight + hero.querySelector(".hero-dachs").offsetTop + hero.querySelector(".hero-pets").offsetTop) / 2 + 8;
      rise = 14;
    }
    var size = Math.max(24, Math.min(40, w / 32));
    var count = Math.max(9, Math.min(18, Math.round(w / (size * 2.1))));
    var trail = document.createElement("div");
    trail.className = "paw-trail";
    trail.setAttribute("aria-hidden", "true");
    hero.appendChild(trail);
    var last;
    for (var i = 0; i < count; i++) {
      var p = (i + 0.5) / count;
      var slope = -rise * 4 * (1 - 2 * p) / w; /* panta arcului in punctul p */
      var angle = Math.atan(slope);
      var side = (i % 2 ? 1 : -1) * size * 0.42;
      var x = p * w - Math.sin(angle) * side - size / 2;
      var y = start - rise * 4 * p * (1 - p) + Math.cos(angle) * side - size / 2;
      var paw = svg("svg", { width: size, height: size, viewBox: "0 0 40 40" });
      paw.appendChild(svg("path", { d: PAW }));
      trail.appendChild(paw);
      var at = "translate(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px) rotate(" + (angle * 180 / Math.PI + 90).toFixed(1) + "deg)";
      last = paw.animate([
        { transform: at + " scale(0.6)", opacity: 0, easing: EASE_OUT },
        { transform: at + " scale(1.18)", opacity: 1, offset: 0.12, easing: "ease-in-out" },
        { transform: at, opacity: 1, offset: 0.24 },
        { transform: at, opacity: 1, offset: 0.6 },
        { transform: at, opacity: 0 }
      ], { duration: 1100, delay: i * 50, fill: "both" });
    }
    last.onfinish = function () { trail.remove(); };
  }

  function svg(name, attrs) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    return el;
  }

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
    var hop = null;

    /* Biscuitele ocupa 42% - 90% din latimea logoului (vezi .biscuit-stage). */
    function reveal(eaten) {
      word.style.clipPath = "inset(0 " + (eaten >= 240 ? 0 : 58 - eaten * 0.2) + "% 0 0)";
    }

    function finish() {
      if (done) { return; }
      done = true;
      clearTimeout(timer);
      if (hop) { hop.cancel(); } /* altfel pozitia logoului se masoara in aer */
      splash.querySelector(".biscuit-stage").style.visibility = "hidden";
      biscuit.style.visibility = "hidden";
      reveal(240);
      tail.hold(0);
      root.classList.remove("splash-on");
      root.classList.add("splash-out");

      var a = mark.getBoundingClientRect();
      var b = logo.querySelector(".mark").getBoundingClientRect();
      /* Camera coboara: intro-ul urca, iar panoul vine de jos lipit de el.
         Aceeasi durata si curba la toate trei, ca sa para o singura miscare. */
      var move = { duration: 750, easing: EASE_IN_OUT, fill: "both" };
      splash.querySelector(".splash-bg").animate(
        [{ transform: "none" }, { transform: "translateY(-100%)" }], move
      );
      var hero = document.getElementById("top");
      var top = hero.getBoundingClientRect().top;
      if (top >= 0) { /* daca pagina s-a reincarcat mai jos, panoul nu se vede */
        hero.animate(
          [{ transform: "translateY(" + (window.innerHeight - top) + "px)" }, { transform: "none" }],
          { duration: move.duration, easing: move.easing }
        );
      }
      setTimeout(function () {
        root.classList.remove("pets-wait");
        if (top >= 0) { pawTrail(hero); }
      }, 460);
      var out = mark.animate(
        [{ transform: "none" }, { transform: "translate(" + (b.left - a.left) + "px, " + (b.top - a.top) + "px) scale(" + b.width / a.width + ")" }],
        move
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
        /* Logoul sare de bucurie, iar ecranul porneste imediat ce a aterizat. */
        hop = mark.parentNode.animate([
          { transform: "none", easing: "ease-in-out" },
          { transform: "scale(1.06, 0.88)", offset: 0.22, easing: EASE_OUT },
          { transform: "translateY(-34px) scale(0.96, 1.07)", offset: 0.56, easing: "cubic-bezier(0.32, 0, 0.67, 0)" },
          { transform: "scale(1.05, 0.92)", offset: 0.82, easing: "ease-in-out" },
          { transform: "none" }
        ], { duration: 520 });
        timer = setTimeout(finish, 530);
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

  window.MOTION = { fly: fly, bump: bump, wag: logoTail.wag, calm: calm };
  playSplash();
})();
