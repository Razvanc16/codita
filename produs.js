/* Pagina de produs: pune in pagina produsul din ?id=. Cosul, butoanele si mesajele
   sunt in app.js, care se incarca dupa acest fisier si umple elementele [data-buy]. */
(function () {
  "use strict";

  var S = window.SHOP;
  var id = new URLSearchParams(window.location.search).get("id");

  function find(list, key) { return list.filter(function (x) { return x.id === key; })[0]; }
  function lei(n) { return n + " lei"; }

  var product = find(S.products, id);
  var box = document.getElementById("product-detail");
  var crumb = document.getElementById("crumb-current");

  if (!product) {
    document.title = "Produs indisponibil | Codita";
    crumb.textContent = "Produs indisponibil";
    box.innerHTML = '<section class="product-missing"><h1>Produsul nu a fost gasit</h1>' +
      '<p>Verifica linkul sau revino la lista de produse.</p>' +
      '<a class="btn btn-primary" href="index.html#produse">Inapoi la produse</a></section>';
    return;
  }

  document.title = product.name + " | Codita";
  document.querySelector('meta[name="description"]').content = product.name + ", " + lei(product.price) + ". " + product.desc;
  crumb.textContent = product.name;

  var kit = S.bundles.filter(function (b) { return b.items.indexOf(product.id) !== -1; })[0];
  var kitHtml = "";
  if (kit) {
    var items = kit.items.map(function (x) { return find(S.products, x); });
    var separate = items.reduce(function (sum, p) { return sum + p.price; }, 0);
    kitHtml = '<section class="product-bundle"><img src="img/foto/' + kit.id + '.webp" alt="" width="1000" height="667">' +
      '<div class="product-bundle-copy"><h2>Mai ieftin in ' + kit.name + '</h2><ul class="bundle-items">' +
      items.map(function (p) {
        return '<li>' + (p === product ? p.name : '<a href="produs.html?id=' + p.id + '">' + p.name + '</a>') + '</li>';
      }).join("") + '</ul>' +
      '<div class="buy-row"><div><span class="price">' + lei(kit.price) + '</span><span class="save">economisesti ' + lei(separate - kit.price) + '</span></div>' +
      '<div class="buy" data-buy="' + kit.id + '" data-label="Adauga kitul"></div></div></div></section>';
  }

  box.innerHTML = '<section class="product-detail">' +
    '<div class="product-detail-photo"><img src="img/foto/' + product.id + '.webp" alt="" width="600" height="600"></div>' +
    '<div class="product-detail-copy"><p class="product-kicker">' + find(S.pets, product.pet).label + '</p>' +
    '<h1>' + product.name + '</h1>' +
    '<p class="product-detail-price">' + lei(product.price) + '</p>' +
    '<p class="product-description">' + product.desc + '</p>' +
    '<div class="buy" data-buy="' + product.id + '" data-label="Adauga in cos"></div></div></section>' + kitHtml +
    '<p class="photo-note">[POZE DEMO: imagini ilustrative de pe Unsplash si Pexels, de inlocuit cu pozele produselor reale]</p>';
})();
