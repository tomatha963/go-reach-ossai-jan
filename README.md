# Go Reach Jan

App web installable pour apprendre le dari de Kaboul en français. Chaque mot appris devient un rang de tapis.

- `src/data/course.ts` : le cours (16 unités, 178 mots, 50 phrases, 16 scènes)
- `src/lib/` : mémoire espacée (FSRS), audio, micro, comparaison de prononciation sur l'appareil, sauvegarde, porte d'entrée
- `public/` : voix (`v/`), illustrations (`p/`, `s/`), polices, icônes

```
npm install
npx vite            # développement
npm run build       # dist/, avec le mode hors ligne
```

Le site est le contenu de `dist/`, publié sur la branche `gh-pages`. L'entrée demande un code. Aucune donnée d'utilisation n'est envoyée : la progression et les enregistrements restent sur l'appareil.
