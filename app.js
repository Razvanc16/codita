/* Codita - logica magazinului (fara dependente, fara build). Datele vin din data.js. */
(function () {
  "use strict";

  var S = window.SHOP;
  var STORAGE_KEY = "codita-cart-v1";

  /* Aceeasi logica pe ambele pagini. Pe produs.html nu exista lista si filtre, doar cosul si [data-buy]. */
  var onShop = !!document.querySelector("#products");

  var byId = Object.create(null);
  S.products.forEach(function (p) { byId[p.id] = p; });
  var bundles = S.bundles.map(function (b) {
    var sep = b.items.reduce(function (s, id) { return s + byId[id].price; }, 0);
    return { id: b.id, pet: b.pet, name: b.name, items: b.items, price: b.price, sep: sep, save: sep - b.price };
  });
  var bundleById = Object.create(null);
  bundles.forEach(function (b) { bundleById[b.id] = b; });
  var petById = {};
  S.pets.forEach(function (p) { petById[p.id] = p; });

  var state = { pet: "toate", query: "", all: false, cart: loadCart(), ordered: false };
  var toastTimer = null;
  var lastFocus = null;
  var M = window.MOTION;
  var freshId = null; /* id-ul tocmai intrat in cos, ca sa animam doar randul lui */

  function $(sel) { return document.querySelector(sel); }
  function lei(n) { return n + " lei"; }
  function plural(n, one, many) { return n + (n === 1 ? one : many); }

  function loadCart() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      var clean = {};
      Object.keys(parsed).forEach(function (id) {
        if ((byId[id] || bundleById[id]) && parsed[id] > 0) { clean[id] = parsed[id]; }
      });
      return clean;
    } catch (e) { return {}; }
  }
  function saveCart() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart)); } catch (e) { /* ignorat */ }
  }
  function itemOf(id) { return byId[id] || bundleById[id]; }

  function setQty(id, q, toastText) {
    var isNew = q > 0 && !state.cart[id];
    if (q <= 0) { delete state.cart[id]; } else { state.cart[id] = q; }
    state.ordered = false;
    saveCart();
    freshId = isNew ? id : null;
    renderAll();
    freshId = null;
    if (toastText) { showToast(toastText); }
  }

  function showToast(text) {
    $("#toast").classList.add("is-open");
    $("#toast-text").textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 3200);
  }

  function hideToast() { $("#toast").classList.remove("is-open"); }

  function scrollToId(id) {
    var el = document.getElementById(id);
    if (!el) { return; }
    el.scrollIntoView({ behavior: M.calm() ? "auto" : "smooth", block: "start" });
  }

  /* ---------- Afisare ---------- */

  /* Butoanele de filtrare se creeaza o singura data, apoi se schimba doar starea.
     Altfel tranzitiile si focusul se pierd la fiecare click. */
  function syncPressed(sel) {
    var buttons = $(sel).children;
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", String(buttons[i].getAttribute("data-pet") === state.pet));
    }
    return buttons.length > 0;
  }

  function photo(name, w, h) {
    return '<span class="photo"><img src="img/foto/' + name + '.webp" alt="" width="' + w + '" height="' + h + '" loading="lazy"></span>';
  }

  function renderTiles() {
    if (syncPressed("#tiles")) { return; }
    $("#tiles").innerHTML = S.pets.map(function (t) {
      return '<button class="tile press" type="button" data-action="pick-pet" data-pet="' + t.id + '" aria-pressed="' + (state.pet === t.id) + '">' +
        photo("animal-" + t.id, 560, 700) +
        '<span class="tile-name">' + t.label + '</span>' + '</button>';
    }).join("");
  }

  function renderPills() {
    if (syncPressed("#pills")) { return; }
    var items = [{ id: "toate", label: "Toate" }].concat(S.pets);
    $("#pills").innerHTML = items.map(function (p) {
      return '<button class="pill press" type="button" data-action="filter-pet" data-pet="' + p.id + '" aria-pressed="' + (state.pet === p.id) + '">' + p.label + '</button>';
    }).join("");
  }

  function stepperHtml(id, qty, addLabel, name) {
    var addToast = "Adaugat in cos: " + name;
    if (qty === 0) {
      return '<button class="btn btn-primary press" type="button" data-action="add" data-id="' + id + '" data-toast="' + addToast + '" aria-label="' + addLabel + ': ' + name + '">' + addLabel + '</button>';
    }
    return '<div class="stepper' + (id === freshId ? ' is-new' : '') + '"><div class="step-group">' +
      '<button class="step press" type="button" data-action="dec" data-id="' + id + '" aria-label="Scade cantitatea">&minus;</button>' +
      '<span class="step-qty">' + qty + '</span>' +
      '<button class="step plus press" type="button" data-action="inc" data-id="' + id + '" aria-label="Creste cantitatea">+</button></div></div>';
  }

  /* Cardurile se refac doar cand se schimba lista. La cantitati se schimba numai
     butonul din .buy, ca pozele sa nu clipeasca si focusul sa ramana pe loc. */
  function renderCards(sel, list, cardHtml, addLabel) {
    var box = $(sel);
    var key = list.map(function (x) { return x.id; }).join();
    if (box.getAttribute("data-key") !== key) {
      box.innerHTML = list.map(cardHtml).join("");
      box.setAttribute("data-key", key);
    }
    list.forEach(function (x, i) { fillSlot(box.children[i].querySelector(".buy"), x, addLabel); });
  }

  function fillSlot(slot, x, addLabel) {
    var qty = state.cart[x.id] || 0;
    if (slot.getAttribute("data-qty") === String(qty)) { return; }
    var active = slot.contains(document.activeElement) ? document.activeElement.getAttribute("data-action") : null;
    slot.innerHTML = stepperHtml(x.id, qty, addLabel, x.name);
    slot.setAttribute("data-qty", qty);
    if (active) { (slot.querySelector('[data-action="' + active + '"]') || slot.querySelector(".plus, .btn")).focus(); }
  }

  /* Butoanele din pagina de produs. */
  function renderSlots() {
    document.querySelectorAll("[data-buy]").forEach(function (slot) {
      fillSlot(slot, itemOf(slot.getAttribute("data-buy")), slot.getAttribute("data-label"));
    });
  }

  function renderBundles() {
    var all = state.pet === "toate";
    var list = bundles.filter(function (b) { return all || b.pet === state.pet; });
    $("#bundles-title").textContent = all ? "Kituri gata facute" : "Kituri pentru " + petById[state.pet].sentence;
    $("#all-bundles").hidden = all;
    renderCards("#bundles", list, function (b) {
      var items = b.items.map(function (id) {
        return '<li>' + byId[id].name + '</li>';
      }).join("");
      return '<article class="bundle">' + photo(b.id, 1000, 667) +
        '<div class="bundle-body"><h3>' + b.name + '</h3>' +
        '<ul class="bundle-items">' + items + '</ul>' +
        '<div class="buy-row"><div><span class="price">' + lei(b.price) + '</span><span class="save">economisesti ' + lei(b.save) + '</span></div>' +
        '<div class="buy"></div></div></div></article>';
    }, "Adauga kitul");
  }

  function visibleProducts() {
    var q = state.query.trim().toLowerCase();
    return mixed.filter(function (p) {
      return (state.pet === "toate" || p.pet === state.pet) && (q === "" || p.name.toLowerCase().indexOf(q) !== -1);
    });
  }

  /* La inceput se vad 8 produse, amestecate pe animale. Restul apar la buton. */
  var FIRST = 8;
  var mixed = [];
  [0, 1, 2].forEach(function (n) {
    S.pets.forEach(function (pet) {
      var p = S.products.filter(function (x) { return x.pet === pet.id; })[n];
      if (p) { mixed.push(p); }
    });
  });
  S.products.forEach(function (p) { if (mixed.indexOf(p) === -1) { mixed.push(p); } });

  function renderProducts() {
    var list = visibleProducts();
    var short = !state.all && state.pet === "toate" && state.query.trim() === "" && list.length > FIRST;
    $("#show-all").hidden = !short;
    $("#show-all").textContent = "Arata toate cele " + list.length + " produse";
    $("#result-text").textContent = plural(list.length, " produs", " produse");
    $("#empty").hidden = list.length !== 0;
    renderCards("#products", short ? list.slice(0, FIRST) : list, function (p) {
      return '<article class="product"><a class="product-link" href="produs.html?id=' + p.id + '">' + photo(p.id, 600, 600) +
        '<h3>' + p.name + '</h3></a>' +
        '<div class="buy-row"><span class="price">' + lei(p.price) + '</span><div class="buy"></div></div></article>';
    }, "Adauga");
  }

  function cartTotals() {
    var total = 0, count = 0, savings = 0;
    Object.keys(state.cart).forEach(function (id) {
      var n = state.cart[id];
      var it = itemOf(id);
      total += n * it.price;
      count += n;
      if (bundleById[id]) { savings += n * bundleById[id].save; }
    });
    return { total: total, count: count, savings: savings };
  }

  function renderCart() {
    var t = cartTotals();
    $("#cart-count").textContent = t.count;

    var left = S.freeShippingThreshold - t.total;
    $("#ship-text").textContent = t.total === 0
      ? "Livrare gratuita de la " + lei(S.freeShippingThreshold)
      : (left > 0 ? "Mai adauga " + lei(left) + " pentru livrare gratuita" : "Ai livrare gratuita");
    var pct = Math.min(100, Math.round(t.total / S.freeShippingThreshold * 100));
    $("#ship-bar").style.transform = "translateX(" + (pct - 100) + "%)";
    $("#ship-bar").classList.toggle("is-free", left <= 0);

    var ids = Object.keys(state.cart);
    var html = "";
    if (ids.length === 0) {
      html = '<div class="cart-empty"><p class="t">Cosul e gol.</p><p class="s">Alege animalul si adauga un kit sau un produs.</p>' +
        '<a class="btn btn-primary" href="' + (onShop ? "" : "index.html") + '#pachete" data-action="close-and-go">Vezi kiturile</a></div>';
    } else {
      var ordered = bundles.map(function (b) { return b.id; }).concat(S.products.map(function (p) { return p.id; }));
      ordered.forEach(function (id) {
        var n = state.cart[id];
        if (!n) { return; }
        var it = itemOf(id);
        var isKit = !!bundleById[id];
        html += '<div class="line' + (id === freshId ? ' is-new' : '') + '"><div class="line-top"><img class="line-photo" src="img/foto/' + id + '.webp" alt="" width="64" height="64" decoding="sync"><div class="line-info">' +
          '<div class="line-name">' + it.name + '</div>' +
          (isKit ? '<div class="line-kit">Kit, economisesti ' + lei(it.save * n) + '</div>' : '') +
          '</div><span class="line-price">' + lei(n * it.price) + '</span></div>' +
          '<div class="step-group">' +
          '<button class="step press" type="button" data-action="dec" data-id="' + id + '" aria-label="Scade cantitatea">&minus;</button>' +
          '<span class="step-qty">' + n + '</span>' +
          '<button class="step plus press" type="button" data-action="inc" data-id="' + id + '" aria-label="Creste cantitatea">+</button>' +
          '</div></div>';
      });
      var suggest = null;
      bundles.forEach(function (b) {
        if (!suggest && !state.cart[b.id] && b.items.some(function (id) { return state.cart[id]; })) { suggest = b; }
      });
      if (suggest) {
        html += '<div class="suggest"><p>Produsele din cos fac parte din ' + suggest.name + '. Kitul complet costa ' + lei(suggest.price) +
          ', cu ' + lei(suggest.save) + ' mai putin decat produsele luate separat.</p>' +
          '<button class="btn press" type="button" data-action="add" data-id="' + suggest.id + '" data-toast="">Adauga kitul</button></div>';
      }
    }
    /* Randurile se refac, asa ca focusul se pune inapoi pe acelasi buton. */
    var box = $("#cart-lines");
    var active = box.contains(document.activeElement) ? document.activeElement : null;
    box.innerHTML = html;
    if (active) {
      (box.querySelector('[data-action="' + active.getAttribute("data-action") + '"][data-id="' + active.getAttribute("data-id") + '"]') || $("#drawer-close")).focus();
    }

    $("#cart-foot").hidden = ids.length === 0;
    $("#total").textContent = lei(t.total);
    var saveLine = $("#save-line");
    saveLine.hidden = t.savings <= 0;
    saveLine.textContent = "Ai economisit " + lei(t.savings) + " cu kiturile";
    $("#demo-note").hidden = !state.ordered;
  }

  /* entering = true doar cand se schimba filtrul, nu la cantitati si nu la cautare. */
  function renderAll(entering) {
    if (onShop) {
      $("#bundles").classList.toggle("enter", !!entering);
      $("#products").classList.toggle("enter", !!entering);
      renderTiles();
      renderPills();
      renderBundles();
      renderProducts();
    }
    renderSlots();
    renderCart();
  }

  /* ---------- Cos lateral ---------- */

  function isOpen() { return document.body.classList.contains("cart-open"); }

  function toggleCart() {
    var drawer = $("#drawer");
    if (isOpen()) {
      document.body.classList.remove("cart-open");
      drawer.setAttribute("aria-hidden", "true");
      drawer.inert = true;
      if (lastFocus) { lastFocus.focus(); }
    } else {
      lastFocus = document.activeElement;
      clearTimeout(toastTimer);
      hideToast();
      document.body.classList.add("cart-open");
      drawer.setAttribute("aria-hidden", "false");
      drawer.inert = false;
      $("#drawer-close").focus();
    }
  }

  /* ---------- Evenimente ---------- */

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el) { return; }
    var action = el.getAttribute("data-action");
    var id = el.getAttribute("data-id");

    var before = state.pet;

    if (action === "pick-pet") {
      state.pet = el.getAttribute("data-pet");
      state.query = "";
      $("#cauta").value = "";
      renderAll(state.pet !== before);
      scrollToId("pachete");
    } else if (action === "filter-pet") {
      state.pet = el.getAttribute("data-pet");
      renderAll(state.pet !== before);
    } else if (action === "add") {
      var from = el.getBoundingClientRect(); /* inainte de render, butonul dispare */
      setQty(id, (state.cart[id] || 0) + 1, el.getAttribute("data-toast") || "");
      /* e.detail === 0 inseamna tastatura: fara zbor */
      if (e.detail > 0 && !isOpen()) { M.fly(from, $("#cart-count")); }
    } else if (action === "inc") {
      setQty(id, (state.cart[id] || 0) + 1);
      if (e.detail > 0 && !isOpen()) { M.bump($("#cart-count")); }
    } else if (action === "dec") {
      setQty(id, (state.cart[id] || 0) - 1);
    } else if (action === "toggle-cart") {
      toggleCart();
    } else if (action === "close-and-go") {
      toggleCart();
    } else if (action === "reset") {
      state.pet = "toate";
      state.query = "";
      $("#cauta").value = "";
      renderAll(true);
    } else if (action === "show-all") {
      state.all = true;
      renderProducts();
      $("#products").children[FIRST].querySelector("button").focus({ preventScroll: true });
    } else if (action === "checkout") {
      state.ordered = true;
      renderCart();
    }
  });

  /* Pe pagina de produs, cautarea e un formular care duce la index.html?q=... */
  if (onShop) {
    state.query = new URLSearchParams(window.location.search).get("q") || "";
    $("#cauta").value = state.query;
  }

  $("#cauta").addEventListener("input", function (e) {
    if (!onShop) { return; }
    state.query = e.target.value;
    /* Cautarea din header e in tot magazinul, nu doar la animalul ales. */
    if (state.query.trim() && state.pet !== "toate") { state.pet = "toate"; renderAll(); }
    $("#products").classList.remove("enter");
    renderProducts();
    var box = $("#produse").getBoundingClientRect();
    if (state.query.trim() && (box.top > window.innerHeight * 0.5 || box.bottom < 200)) { scrollToId("produse"); }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen()) { toggleCart(); }
  });

  $("#drawer").inert = true;
  renderAll();

  /* Din alta pagina ajungi direct la sectiune, fara derulare lina peste toata pagina. */
  var target = onShop && window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
  if (target) { target.scrollIntoView({ behavior: "instant", block: "start" }); }
})();
