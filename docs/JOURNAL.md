# Journal — Tiptop

> Journal append-only des sessions de travail.
> Voir `AGENTS.md` §7 pour le format des entrées.

---

## [À remplir par l'agent à la première session]

### Tickets touchés
- 

### Ce qui a été fait
- 

### Bugs rencontrés et solutions
- 

### Décisions hors-CDC
- 

### Questions ouvertes pour Thibault
- 

### Prochaine session
- 

---

## [2026-05-20 22:27] — Session #1 — Codex

### Tickets touchés
- ✅ T0.1 — Init monorepo pnpm + turborepo, structure `packages/editor`, `playground`, `docs`
- ✅ T0.2 — Config Biome
- ✅ T0.3 — Config TypeScript strict avec `noUncheckedIndexedAccess`
- ✅ T0.4 — Setup Vitest avec coverage v8
- ✅ T0.5 — Setup Playwright Chromium/Firefox/WebKit
- ✅ T0.6 — Vite library mode pour `packages/editor`
- ✅ T0.7 — Squelette VitePress
- ✅ T0.8 — Init Changesets
- ✅ T0.9 — Playground Vue 3 + Vite
- ✅ T0.10 — GitHub Actions skeleton
- ✅ T0.11 — PR template, issue templates, CODEOWNERS, CONTRIBUTING.md
- ✅ T0.12 — README initial
- ✅ T0.13 — Husky + commitlint
- ✅ T0.14 — License MIT

### Ce qui a été fait
- Activation de pnpm via Corepack (`pnpm@10.29.2`) et génération du lockfile.
- Déplacement du CDC vers `docs/CDC.md`, chemin attendu par `AGENTS.md` et `PLANNING.md`.
- Création du monorepo pnpm/turbo avec package `@opmvpc/tiptop`, playground Vue/Vite et docs VitePress.
- Ajout des configs Biome, TypeScript strict, Vitest, Playwright, Vite library mode, Changesets, Husky, commitlint, Size Limit et CI GitHub Actions.
- Ajout d'un script `check-no-tiptap-leak` qui scanne les déclarations publiques générées.
- Ajout d'un placeholder `Editor` minimal pour valider le build et la consommation locale depuis le playground.

### Bugs rencontrés et solutions
- **Bug** : `pnpm` absent de l'environnement.
  - **Cause** : Corepack était disponible mais pnpm n'était pas activé.
  - **Solution** : `corepack enable` puis `corepack prepare pnpm@10 --activate`.

- **Bug** : Vite générait `tiptop.css` au lieu de l'export attendu `style.css`.
  - **Cause** : nom CSS par défaut du library mode.
  - **Solution** : ajout de `cssFileName: "style"` dans `packages/editor/vite.config.ts`.

- **Bug** : le script no-leak cassait sur Windows avec un chemin `C:\C:\...`.
  - **Cause** : usage incorrect de `URL.pathname` pour un chemin Windows.
  - **Solution** : conversion via `fileURLToPath`.

- **Bug** : Playwright échouait faute de navigateurs installés.
  - **Cause** : package Playwright présent, binaires navigateurs absents.
  - **Solution** : `pnpm exec playwright install chromium firefox webkit`.

### Décisions hors-CDC
- Utilisation de `@size-limit/preset-big-lib` pour câbler `pnpm size`.
  - **Justification** : le package vise une librairie de composants avec budgets supérieurs aux presets small-lib.
  - **Réversibilité** : remplacer le preset et `.size-limit.json` quand les bundles par preset seront réellement séparés.
- Désactivation ciblée des règles Biome `noUnusedImports` et `noUnusedVariables` pour les fichiers `.vue`.
  - **Justification** : Biome ne détectait pas encore correctement certains usages dans les templates Vue SFC.
  - **Réversibilité** : retirer l'override quand Biome/Vue gère ce cas de façon fiable dans ce projet.

### Questions ouvertes pour Thibault
- Confirmer que `@opmvpc/tiptop` est bien le nom final du package npm.
- Confirmer que `@opmvpc` comme CODEOWNER est correct côté GitHub.

### Prochaine session
- Démarrer T1.1 : définir `EditorAdapter` dans `packages/editor/src/adapters/`.
- Préparer le contrat public minimal de T1.3 en parallèle, sans exposer de types Tiptap.

---

## [2026-05-20 23:40] — Session #2 — Codex

### Tickets touchés
- ✅ T1.1 — Définir `EditorAdapter` dans `src/adapters/`

### Ce qui a été fait
- Création de `packages/editor/src/adapters/EditorAdapter.ts`.
- Définition du contrat interne Tiptap-free : lifecycle, contenu, état, commandes, events et options de mount/update.
- Ajout d'un test Vitest qui valide qu'un adapter mock satisfait le contrat et qu'aucun import `@tiptap/*` n'existe dans la frontière adapter.

### Bugs rencontrés et solutions
- **Bug** : le test source utilisait `import.meta.url`, mal résolu dans l'environnement Vitest.
  - **Cause** : URL non `file:` dans ce contexte de test.
  - **Solution** : lecture via `process.cwd()` et `path.join`.
  - **Fichier** : `packages/editor/tests/adapters/EditorAdapter.test.ts`

### Décisions hors-CDC
- Utilisation d'une API interne de commandes génériques (`runCommand`, `canRunCommand`, `isCommandActive`) plutôt qu'une méthode par commande de toolbar.
  - **Justification** : conserve une frontière interne compacte et évite de figer trop tôt l'organisation des boutons Phase 1.
  - **Réversibilité** : ajouter des helpers spécialisés au-dessus du contrat ou étendre l'union `EditorAdapterCommandName`.

### Questions ouvertes pour Thibault
- Aucune nouvelle question.

### Prochaine session
- Démarrer T1.2 : implémenter `TiptapAdapter` derrière l'interface, sans exposition publique de l'instance Tiptap.
- Puis consolider T1.3 : types publics complets avec JSDoc.

---
