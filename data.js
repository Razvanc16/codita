/*
 * Datele magazinului. Toate preturile si produsele sunt EXEMPLE.
 * Textele intre paranteze patrate [ASA] sunt de completat cu date reale.
 * Cand treci pe backend real (Shopify, Gomag sau propriul API), acest fisier
 * se inlocuieste cu un fetch, iar forma datelor ramane aceeasi.
 */
window.SHOP = {
  freeShippingThreshold: 150,

  pets: [
    { id: "caini", label: "Caini", sentence: "caini" },
    { id: "pisici", label: "Pisici", sentence: "pisici" },
    { id: "pasari", label: "Pasari", sentence: "pasari" },
    { id: "rozatoare", label: "Rozatoare", sentence: "rozatoare" },
    { id: "acvariu", label: "Acvaristica", sentence: "acvariu" }
  ],

  products: [
    { id: "ham", pet: "caini", name: "Ham reglabil pentru caini", desc: "Ham anti-tragere, in marimi S-XL. [MATERIAL, MARIMI]", price: 79 },
    { id: "franghie", pet: "caini", name: "Jucarie franghie din bumbac", desc: "Pentru ros si tras, buna pentru dinti. [DIMENSIUNE]", price: 35 },
    { id: "bol", pet: "caini", name: "Bol inox anti-alunecare", desc: "Baza din cauciuc, se spala in masina de vase. [CAPACITATE]", price: 45 },

    { id: "fantana", pet: "pisici", name: "Fantana de apa pentru pisici", desc: "Apa filtrata in miscare, ca sa bea mai mult. [LITRI, FILTRU]", price: 129 },
    { id: "perie", pet: "pisici", name: "Perie cu autocuratare", desc: "Un buton retrage dintii si elibereaza parul adunat.", price: 59 },
    { id: "undita", pet: "pisici", name: "Undita cu pene pentru pisici", desc: "Jucarie interactiva, cu rezerve de pene. [LUNGIME]", price: 29 },

    { id: "leagan", pet: "pasari", name: "Set leagan si scarita pentru colivie", desc: "Din lemn natural, se prinde de gratii. [DIMENSIUNI]", price: 39 },
    { id: "seminte", pet: "pasari", name: "Amestec de seminte premium 1 kg", desc: "Pentru papagali mici si canari. [COMPOZITIE]", price: 32 },
    { id: "bolpasare", pet: "pasari", name: "Bol dublu cu fixare", desc: "Un compartiment pentru hrana, unul pentru apa.", price: 25 },

    { id: "casuta", pet: "rozatoare", name: "Casuta din lemn pentru hamsteri", desc: "Lemn netratat, sigur de ros. [DIMENSIUNI]", price: 49 },
    { id: "roata", pet: "rozatoare", name: "Roata silentioasa de alergat", desc: "Suprafata inchisa, fara pericol pentru labute. [DIAMETRU]", price: 59 },
    { id: "biberon", pet: "rozatoare", name: "Biberon cu suport 125 ml", desc: "Se agata de gratii, fara scurgeri.", price: 22 },

    { id: "filtru", pet: "acvariu", name: "Filtru intern pentru acvariu", desc: "Pentru acvarii de pana la [X] litri, silentios.", price: 89 },
    { id: "termometru", pet: "acvariu", name: "Termometru digital pentru acvariu", desc: "Senzor cu ventuza si afisaj extern.", price: 35 },
    { id: "fulgi", pet: "acvariu", name: "Hrana fulgi pentru pesti 100 ml", desc: "Pentru pestii tropicali de acvariu. [COMPOZITIE]", price: 19 }
  ],

  // Pretul kitului e mai mic decat suma produselor. Economia se calculeaza in app.js.
  bundles: [
    { id: "kit-catel", pet: "caini", name: "Kit catel nou", items: ["ham", "franghie", "bol"], price: 139 },
    { id: "kit-pisica", pet: "pisici", name: "Kit pisica fericita", items: ["fantana", "perie", "undita"], price: 195 },
    { id: "kit-colivie", pet: "pasari", name: "Kit colivie completa", items: ["leagan", "seminte", "bolpasare"], price: 79 },
    { id: "kit-hamster", pet: "rozatoare", name: "Kit hamster", items: ["casuta", "roata", "biberon"], price: 109 },
    { id: "kit-acvariu", pet: "acvariu", name: "Kit acvariu start", items: ["filtru", "termometru", "fulgi"], price: 123 }
  ]
};
