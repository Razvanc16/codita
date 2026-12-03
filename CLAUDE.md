# Codita - magazin online pentru animale de companie

Demo de magazin pentru un prieten al lui Armand (dropshipping / revanzare de produse pentru animale). Este doar o macheta functionala, nu are plati, stoc sau backend. Numele "Codita", produsele, preturile si reducerile sunt exemple inventate.

## Reguli de lucru
- Raspunde in romana, fara diacritice, si scrie fara diacritice si textul din site.
- Site static, fara build si fara dependente: HTML, CSS si JavaScript simplu. Se deschide direct din `index.html` sau cu `python3 -m http.server`.
- Nu inventa date despre produse, firma sau politici. Ce lipseste ramane intre paranteze patrate, de exemplu `[CUI]`, ca sa se vada ce mai trebuie completat.
- Pastreaza accesibilitatea: butoane reale, `aria-label` pe butoanele cu icon, focus vizibil, tinte de atingere de cel putin 44 px, contrast bun, `prefers-reduced-motion` respectat.
- Se lucreaza pe rand cu Codex, in acelasi folder: regulile sunt in `AGENTS.md`.

## Fisiere
- `index.html` - structura paginii (header cu cautare, hero cu animale si avantaje, alegerea animalului, selectii foto pentru joaca/hidratare/confort, kituri, produse, livrare si retur, footer, cos lateral).
- `produs.html` si `produs.js` - pagina de produs dupa `?id=`: detalii si kitul asociat. `produs.js` scrie doar continutul, iar cosul si butoanele (`[data-buy]`) sunt tot in `app.js`, ca logica sa existe intr-un singur loc. Cautarea de aici trimite la `index.html?q=`.
- `termeni.html`, `confidentialitate.html` si `retur.html` - pagini legale statice, in stadiu de ciorna si de verificat de un jurist inainte de lansare.
- `styles.css` - stiluri, cu tokenii de culoare si font in `:root`.
- `img/` - logoul ca PNG transparent: `logo.png` (caine, pisica si scris) peste `logo-coada.png` (coada cainelui, strat separat ca sa se miste), `logo-emblema.png` (rotund, footer si retele sociale), `favicon.png`. Scrisul e fontul Damion (OFL).
- `img/foto/` - pozele, webp. Numele fisierului e id-ul din `data.js` (`ham.webp`, `kit-catel.webp`) sau `animal-<id>.webp` pentru categorii. Produsele sunt patrate 600x600, kiturile 1000x667, categoriile 560x700. Sursele sunt in `img/foto/SURSE.md`.
- `img/siluete/` - siluetele de animale din varianta anterioara, nefolosite acum.
- `data.js` - produsele si kiturile (`window.SHOP`). Aici se schimba catalogul.
- `motion.js` - miscare: coada interactiva din logo, intro-ul in care biscuitele mancat dezvaluie scrisul din logo, apoi ecranul coboara in hero si logoul ramane in header (la fiecare incarcare a paginii, dar nu cand vii din alta pagina a site-ului), biscuitele care zboara in cos. Se incarca inainte de `app.js` (`window.MOTION`). Restul animatiilor sunt la finalul `styles.css`.
- `app.js` - logica: filtrare dupa animal, cautare, cos, bara de livrare gratuita, sugestia de kit. Cosul se salveaza in `localStorage` (`codita-cart-v1`).

## Design
- Culori: fundal crem `#F5ECDD` si `#FCF8F0`, text maro inchis `#2A1A12`, un singur accent verde `#2F6B3F` (butoane, linkuri, pisica din logo), verde inchis `#1F4D2C` in panoul din hero, salvie `#DAE4CC` pe panourile laterale, piersica `#F8DCC4` (etichete), biscuit `#D9985A` (osul din intro). Accentul a fost portocaliu `#BC400A` pana cand clientul a cerut verde. Baza calda e ceruta de client dupa ce a respins varianta cobalt cu galben: fara bloc mare colorat, aspect mai elegant.
- Fonturi: Questrial (titluri, preturi) si Karla (text), aceleasi ca pe zori-shop.ro, ca logoul scris de mana sa fie singurul element cu personalitate. Respinse de client: Bricolage Grotesque, Sansita.
- Asezare: magazin cu poze mari, dupa referintele clientului (PawMart, PawLab, frisk), dar aerisit: clientul a spus ca prima varianta era prea incarcata. Hero pe toata latimea, fiecare informatie apare o singura data, kituri 2 + 3 (nume, continut, pret, economie), produse pe 4 coloane doar cu poza, nume, pret si buton. La inceput se vad 8 produse, restul la buton. Colturi de 10 px la butoane, 18 px la poze. Verde plin doar pe hero, kituri si finalizarea comenzii.
- Sub alegerea animalului sunt trei carduri foto legate de produse reale din catalog: joaca, hidratare si confort.
- Descrierile produselor (`desc` din `data.js`) nu se afiseaza in lista, sunt pastrate pentru paginile de produs.
- Hero dupa referinta CozyPaws: titlu centrat, trei animale (`hero-pisica`, `hero-soricar`, `hero-hamster`, generate cu AI, fundal transparent) cu labutele peste marginea a trei panouri. Fundal deschis, panou inchis la mijloc cu butonul intre labute, avantajele pe laterale. Clientul a respins varianta cu fotografii diferite lipite una langa alta si panoul portocaliu: animalele trebuie sa aiba aceeasi lumina, capul intreg si ambele labute, in pozitie naturala. Labradorul si pisica roscata cu brate lungi au fost respinse: fara umeri lati, fara doi caini. Fiecare poza e pusa de doua ori, taiata la `--edge`: corpul in spatele marginii, labutele peste ea. La intrare, animalele se ridica dupa intro-ul cu biscuitele, care urca in timp ce panoul vine de jos, ca o camera care coboara (`finish()` in `motion.js`, apoi `pet-up` si `paws-on` in CSS). Tot atunci titlul se ridica vorba cu vorba si un sir de urme de labute traverseaza panoul (`pawTrail()` in `motion.js`).
- Din referinte nu s-au preluat recenziile, notele si numarul de clienti: nu exista date reale.
- Sectiunea "Pentru cine cumperi azi?" are butoane cu poze pe animal. Alegerea filtreaza kiturile si produsele si coboara la kituri.
- Evita: eticheta cu litere mari deasupra fiecarui titlu, un singur cuvant colorat intr-un titlu, carduri identice peste tot, animatii de aparitie la fiecare sectiune.

## Ce functioneaza acum
- Filtrare pe animal (categorii si butoanele din sectiunea Produse), cautare din header dupa numele produsului, in tot magazinul, mesaj cand nu exista rezultate.
- Pagina de produs pentru fiecare produs din catalog, cu detalii dinamice si linkuri din poza si numele produsului din lista.
- Kituri cu economia calculata automat: suma preturilor produselor minus pretul kitului.
- Cos lateral cu cantitati, total, economie, progres spre livrarea gratuita (prag 150 lei in `data.js`) si sugestie de kit cand cosul contine produse dintr-un kit.
- "Finalizeaza comanda" doar afiseaza un mesaj de demo.

## De completat inainte de lansare
- Poze reale pentru produse si kituri. Cele de acum sunt ilustrative, de pe Unsplash si Pexels, si nu arata produsele vandute (nota `[POZE DEMO ...]` de sub produse se sterge dupa inlocuire).
- Date firma: nume SRL sau PFA, CUI, adresa, email, telefon.
- Curier, termen de livrare, cost de livrare sub 150 lei.
- Specificatii reale pe fiecare produs (marimi, materiale, capacitati) si raspunsurile din Intrebari frecvente.
- Verificare juridica si completare pagini legale: Termeni si conditii, Confidentialitate si Politica de retur; completati toate campurile dintre paranteze patrate, inclusiv operator, date de contact, curier, procesator de plati, costuri, termene si perioade de pastrare.
- Preturile reale si reducerile la kituri. Un kit e rentabil doar daca reducerea e mai mica decat ce economisesti la curier si ambalaj, pentru ca pleaca intr-un singur colet. Se calculeaza pe produs, dupa ce se stie costul real de achizitie si de livrare.

## Verificari legale de facut (Romania)
Verifica cu un contabil sau un jurist, nu lua ca sfat juridic:
- Drept de retur de 14 zile pentru cumparaturi online si formular de retur.
- Date de identificare ale firmei, linkul ANPC in footer (platforma europeana SOL s-a inchis pe 20 iulie 2025, deci linkul ei a fost scos), politica de confidentialitate si banner de cookie-uri daca folosesti analytics sau reclame.
- Functia online de retragere din contract, ceruta de Directiva (UE) 2023/2673 de la 19 iunie 2026 (in Romania, OUG 18/2026): de verificat textul final si de facut odata cu comenzile reale. Modelul de formular din `retur.html` nu o inlocuieste.
- Facturare, TVA si e-Factura, dupa forma de organizare (PFA sau SRL).
- Daca produsele vin din afara UE, ia in calcul transportul, taxele vamale si TVA si termenul real de livrare. Livrarea de 1-2 zile din text e valabila doar pentru stoc in Romania.

## Directii urmatoare
1. Alege platforma reala si nu scrie plati de la zero fara motiv: Shopify (lansare in cateva zile, comision pe tranzactie), Gomag (curieri si facturare romanesti incluse) sau cod propriu (control total, dar platile, stocul, facturile si securitatea le intretii tu).
2. Daca ramane cod propriu: muta `data.js` intr-un API sau un fisier JSON, adauga checkout (de exemplu Stripe sau Netopia), comenzi salvate pe server, email de confirmare si integrare curier.
3. Dupa lansare: pagini separate pe produs si pe kit (SEO), recenzii reale, urmarire comanda.
4. Inainte de pachete multe, lanseaza produsele separat si vezi ce se cumpara impreuna, apoi fa kituri din combinatiile dovedite.

## Prima cerere utila in Claude Code
"Citeste CLAUDE.md si fisierele din proiect, ruleaza site-ul local si spune-mi ce lipseste ca sa fie gata de lansare. Nu schimba nimic pana nu confirm."
