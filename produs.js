/* Pagina de produs si cosul comun, salvat sub aceeasi cheie ca magazinul. */
(function () {
  "use strict";
  var S = window.SHOP, KEY = "codita-cart-v1", products = {}, bundles = {}, bundleOf = {};
  S.products.forEach(function (p) { products[p.id] = p; });
  S.bundles.forEach(function (b) {
    var separate = b.items.reduce(function (sum, id) { return sum + products[id].price; }, 0);
    bundles[b.id] = Object.assign({}, b, { separate: separate, save: separate - b.price });
    b.items.forEach(function (id) { bundleOf[id] = bundles[b.id]; });
  });
  var $ = function (sel) { return document.querySelector(sel); };
  var lei = function (n) { return n + " lei"; };
  var current = new URLSearchParams(location.search).get("id");
  var product = products[current];
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { cart = {}; }
  Object.keys(cart).forEach(function (id) { if ((!products[id] && !bundles[id]) || !(cart[id] > 0)) { delete cart[id]; } });
  var lastFocus = null, toastTimer;

  function renderProduct() {
    var box = $("#product-detail");
    if (!product) {
      document.title = "Produs indisponibil | Codita";
      $("#crumb-current").textContent = "Produs indisponibil";
      box.innerHTML = '<section class="product-missing"><h1>Produsul nu a fost gasit</h1><p>Verifica linkul sau revino la lista de produse.</p><a class="btn btn-primary" href="index.html#produse">Inapoi la produse</a></section>';
      return;
    }
    document.title = product.name + " | Codita";
    $("#crumb-current").textContent = product.name;
    var bundle = bundleOf[product.id];
    var bundleHtml = bundle ? '<section class="product-bundle"><div><p class="product-kicker">Face parte din</p><h2>' + bundle.name + '</h2><p>Kitul costa ' + lei(bundle.price) + ' si economisesti ' + lei(bundle.save) + ' fata de produsele cumparate separat.</p></div><div class="product-bundle-price"><strong>' + lei(bundle.price) + '</strong><span>economisesti ' + lei(bundle.save) + '</span></div></section>' : '';
    box.innerHTML = '<section class="product-detail"><div class="product-detail-photo"><img src="img/foto/' + product.id + '.webp" alt="' + product.name + '" width="600" height="600"></div><div class="product-detail-copy"><p class="product-kicker">' + (S.pets.find(function (pet) { return pet.id === product.pet; }) || {}).label + '</p><h1>' + product.name + '</h1><p class="product-detail-price">' + lei(product.price) + '</p><p class="product-description">' + product.desc + '</p><button class="btn btn-primary btn-lg press" type="button" data-action="add-product" aria-label="Adauga in cos: ' + product.name + '">Adauga in cos</button><p class="product-cart-feedback" id="product-cart-feedback" role="status" hidden></p></div></section>' + bundleHtml;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function renderCart() {
    var ids = Object.keys(cart), total = 0, count = 0, savings = 0;
    ids.forEach(function (id) { var item = products[id] || bundles[id]; total += item.price * cart[id]; count += cart[id]; if (bundles[id]) { savings += bundles[id].save * cart[id]; } });
    $("#cart-count").textContent = count;
    var left = S.freeShippingThreshold - total;
    $("#ship-text").textContent = total === 0 ? "Livrare gratuita de la " + lei(S.freeShippingThreshold) : left > 0 ? "Mai adauga " + lei(left) + " pentru livrare gratuita" : "Ai livrare gratuita";
    $("#ship-bar").style.transform = "translateX(" + (Math.min(100, Math.round(total / S.freeShippingThreshold * 100)) - 100) + "%)";
    $("#ship-bar").classList.toggle("is-free", left <= 0);
    var ordered = S.bundles.map(function (b) { return b.id; }).concat(S.products.map(function (p) { return p.id; }));
    if (!ids.length) { $("#cart-lines").innerHTML = '<div class="cart-empty"><p class="t">Cosul e gol.</p><p class="s">Alege un produs sau un kit.</p><a class="btn btn-primary" href="index.html#produse">Vezi produsele</a></div>'; }
    else {
      var html = "";
      ordered.forEach(function (id) { if (!cart[id]) return; var item = products[id] || bundles[id], kit = !!bundles[id]; html += '<div class="line"><div class="line-top"><img class="line-photo" src="img/foto/' + id + '.webp" alt="" width="64" height="64"><div class="line-info"><div class="line-name">' + item.name + '</div>' + (kit ? '<div class="line-kit">Kit, economisesti ' + lei(item.save * cart[id]) + '</div>' : '') + '</div><span class="line-price">' + lei(item.price * cart[id]) + '</span></div><div class="step-group"><button class="step" type="button" data-action="dec" data-id="' + id + '" aria-label="Scade cantitatea">&minus;</button><span class="step-qty">' + cart[id] + '</span><button class="step plus" type="button" data-action="inc" data-id="' + id + '" aria-label="Creste cantitatea">+</button></div></div>'; });
      var suggest = S.bundles.map(function (b) { return bundles[b.id]; }).find(function (b) { return !cart[b.id] && b.items.some(function (id) { return cart[id]; }); });
      if (suggest) html += '<div class="suggest"><p>Produsele din cos fac parte din ' + suggest.name + '. Kitul complet costa ' + lei(suggest.price) + ', cu ' + lei(suggest.save) + ' mai putin decat produsele luate separat.</p><button class="btn" type="button" data-action="add" data-id="' + suggest.id + '">Adauga kitul</button></div>';
      $("#cart-lines").innerHTML = html;
    }
    $("#cart-foot").hidden = !ids.length; $("#total").textContent = lei(total);
    $("#save-line").hidden = savings <= 0; $("#save-line").textContent = "Ai economisit " + lei(savings) + " cu kiturile";
    $("#demo-note").hidden = true;
  }
  function add(id, feedback) { cart[id] = (cart[id] || 0) + 1; save(); renderCart(); if (feedback) { var f = $("#product-cart-feedback"); f.textContent = "Adaugat in cos: " + product.name; f.hidden = false; } }
  function toggle() { var open = document.body.classList.toggle("cart-open"); $("#drawer").setAttribute("aria-hidden", String(!open)); $("#drawer").inert = !open; if (open) { lastFocus = document.activeElement; $("#drawer-close").focus(); } else if (lastFocus) lastFocus.focus(); }
  document.addEventListener("click", function (e) { var el = e.target.closest("[data-action]"); if (!el) return; var action = el.dataset.action, id = el.dataset.id;
    if (action === "toggle-cart") toggle();
    else if (action === "add-product") add(product.id, true);
    else if (action === "add" || action === "inc") add(id, false);
    else if (action === "dec") { cart[id] -= 1; if (cart[id] <= 0) delete cart[id]; save(); renderCart(); }
    else if (action === "checkout") { $("#demo-note").hidden = false; }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("cart-open")) toggle(); });
  renderProduct(); renderCart();
})();
