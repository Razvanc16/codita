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

## Lucru in paralel cu Claude Code
- Codex lucreaza pe ramuri `codex/<subiect>`, Claude pe `claude/<subiect>`. `main` ramane varianta buna.
- Inainte de lucru: `git pull` pe `main`, apoi ramura noua.
- Nu lucrati amandoi in acelasi timp in acelasi fisier. `styles.css` si `index.html` se ating cel mai des.
- Daca ambii ruleaza pe acelasi calculator, fiecare are folderul lui (`git worktree` sau o clona separata).
