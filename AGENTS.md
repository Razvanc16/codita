# Codita - instructiuni pentru Codex si alti agenti

Citeste intai `CLAUDE.md`: acolo sunt regulile proiectului, fisierele, deciziile de design si ce lipseste pana la lansare. Se aplica la fel pentru orice agent. Daca schimbi structura sau designul, actualizeaza `CLAUDE.md`, nu acest fisier.

## Pe scurt
- Raspunde in romana, fara diacritice. Textul din site e tot fara diacritice.
- Site static: HTML, CSS si JavaScript simplu, fara build si fara dependente.
- Nu inventa date despre produse, firma sau politici. Ce lipseste ramane intre paranteze patrate, de exemplu `[CUI]`.
- Pastreaza accesibilitatea si `prefers-reduced-motion`.

## Rulare si verificare
- Porneste cu `python -m http.server 8123`, apoi deschide http://localhost:8123.
- Verifica sintaxa: `node --check app.js`, `node --check motion.js`, `node --check data.js`.
- Verifica la 1366, 820 si 375 px: fara scroll orizontal, fara imagini lipsa, cu filtrele, cautarea si cosul functionale.

## Lucru impreuna cu Claude Code
Codex si Claude lucreaza in acelasi folder, pe `main`, si pot modifica orice fisier, inclusiv ce a facut celalalt. Utilizatorul decide cine ce schimba.

- Lucreaza pe rand, nu in acelasi timp: cine scrie al doilea ar sterge fara sa vrea ce a scris primul.
- Inainte de lucru: `git status` si `git log -5`, ca sa vezi ce a facut celalalt. Reciteste fisierele, nu te baza pe ce stiai dintr-o conversatie mai veche.
- Daca gasesti modificari fara commit, nu le sterge si nu le da inapoi. Sunt munca celuilalt sau a utilizatorului.
- Cand termini o cerere si ai verificat-o, fa un commit local cu un mesaj scurt in romana, inceput cu `Codex:` sau `Claude:`. Asa se poate da inapoi orice schimbare.
- Nu folosi `git reset --hard`, `git push --force` sau `git checkout` peste fisiere modificate. Ca sa anulezi un commit, foloseste `git revert`.
- `git push` doar cand cere utilizatorul.
