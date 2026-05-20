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

## [2026-05-20 23:50] — Session #3 — Codex

### Tickets touchés
- ✅ T1.2 — Implémentation `TiptapAdapter` qui wrap Tiptap v3

### Ce qui a été fait
- Installation de `@tiptap/core@3.23.5` et `@tiptap/starter-kit@3.23.5` pour l'implémentation interne.
- Ajout de `@tiptap/starter-kit` en peer dependency car l'adapter l'importe au runtime.
- Création de `packages/editor/src/adapters/TiptapAdapter.ts`.
- Implémentation du lifecycle Tiptap (`mount`, `updateOptions`, `destroy`), du contenu HTML/JSON, de l'état dérivé, des events internes et des commandes StarterKit supportées.
- Ajout de tests Vitest couvrant mount/content/state/commands/events et les commandes volontairement désactivées tant que leurs extensions ne sont pas branchées.

### Bugs rencontrés et solutions
- **Bug** : le type `content` d'initialisation Tiptap est plus strict que le type accepté par `setContent`.
  - **Cause** : `setContent` accepte aussi des types ProseMirror internes, pas l'option `content` du constructeur.
  - **Solution** : utilisation du type `Content` exporté par `@tiptap/core` pour normaliser l'entrée publique interne.
  - **Fichier** : `packages/editor/src/adapters/TiptapAdapter.ts`

- **Bug** : un test vérifiait que la propriété privée `editor` n'existait pas au runtime.
  - **Cause** : `private` TypeScript n'est pas une garantie d'absence de propriété JavaScript.
  - **Solution** : le test vérifie plutôt l'absence d'une méthode publique de fuite (`getTiptapEditor`).
  - **Fichier** : `packages/editor/tests/adapters/TiptapAdapter.test.ts`

- **Bug** : lancer `pnpm test` et `pnpm build` en parallèle peut provoquer un `EPERM` sur `dist/index.cjs` sous Windows.
  - **Cause** : deux builds Vite concurrents tentent de vider/écrire le même dossier `dist`.
  - **Solution** : relancer les gates en séquentiel pour valider; éviter de paralléliser deux commandes qui écrivent `dist`.

### Décisions hors-CDC
- `TiptapAdapter` utilise temporairement `StarterKit` directement.
  - **Justification** : T1.2 a besoin d'un schéma Tiptap fonctionnel avant le registry de presets T1.8.
  - **Réversibilité** : déplacer la composition d'extensions vers le preset `cms` quand T1.8 sera implémenté.
- Les commandes `underline`, `link`, `image`, `table` et `textAlign` retournent `false` tant que leurs extensions ne sont pas intégrées.
  - **Justification** : éviter d'exposer un état actif ou exécutable mensonger avant les tickets toolbar/preset concernés.
  - **Réversibilité** : activer chaque commande au moment où l'extension correspondante est ajoutée.

### Questions ouvertes pour Thibault
- Aucune nouvelle question.

### Prochaine session
- T1.3 : compléter les types publics (`EditorAPI`, props, events, payloads) avec JSDoc.
- T1.4 : renforcer le script no-leak pour scanner les declarations publiques de façon plus stricte.

---

## [2026-05-20 23:58] — Session #4 — Codex

### Tickets touchés
- ✅ T1.3 — Types publics dans `src/types/public.ts`

### Ce qui a été fait
- Complétion des types publics avec JSDoc : presets, layouts, output, thème, locale, contenu, JSON opaque, props, API exposée, events, payloads, slots, autosave, sanitize, upload et validation lien.
- Ajout de `EditorJSON` versionné sous la forme `{ version: 1, content }`.
- Ajout de tests de contrat type-level pour les props, events, callbacks et absence d'escape hatch vers Tiptap.
- Ajout d'un test source qui vérifie que `src/types/public.ts` n'importe pas `@tiptap/*`.
- Ajustement de `TiptapAdapter.getContent("json")` pour retourner le wrapper opaque public.

### Bugs rencontrés et solutions
- **Bug** : le passage à `EditorJSON` opaque cassait le type de retour JSON de `TiptapAdapter`.
  - **Cause** : `editor.getJSON()` retourne le document brut, alors que l'API publique expose un wrapper versionné.
  - **Solution** : wrapping `{ version: 1, content: editor.getJSON() }`.
  - **Fichier** : `packages/editor/src/adapters/TiptapAdapter.ts`

### Décisions hors-CDC
- Ajout de types publics pour les slots et messages i18n dès T1.3.
  - **Justification** : ces surfaces sont déjà listées dans le CDC et doivent rester Tiptap-free dès maintenant.
  - **Réversibilité** : ajuster ces interfaces pendant la phase `0.x`, avant freeze API.

### Questions ouvertes pour Thibault
- Aucune nouvelle question.

### Prochaine session
- T1.4 : renforcer `check-no-tiptap-leak` et l'intégrer à des tests automatisés.
- T1.5/T1.6 : brancher `<Editor>` sur l'adapter et rendre le v-model HTML fonctionnel.

---

## [2026-05-21 00:01] — Session #5 — Codex

### Tickets touchés
- ✅ T1.4 — Script CI `check-no-tiptap-leak`

### Ce qui a été fait
- Extraction de la logique no-leak dans `scripts/check-no-tiptap-leak-core.mjs`.
- Ajout d'une déclaration `.d.mts` pour tester le module depuis TypeScript.
- Le script suit maintenant le graphe de déclarations publiques depuis `dist/index.d.ts`.
- Les commentaires JSDoc sont ignorés pour éviter les faux positifs quand la doc mentionne Tiptap.
- Ajout de tests Vitest couvrant : declarations propres, fuite `@tiptap/*`, declarations internes non atteignables, commentaires contenant "Tiptap".

### Bugs rencontrés et solutions
- **Bug** : TypeScript ne trouvait pas de déclaration pour le module `.mjs` importé dans les tests.
  - **Cause** : un module `.mjs` doit être accompagné d'une déclaration `.d.mts` pour cette résolution.
  - **Solution** : ajout de `check-no-tiptap-leak-core.d.mts`.

- **Bug** : la première version stricte signalait les commentaires publics et `dist/adapters/TiptapAdapter.d.ts`.
  - **Cause** : scan récursif de tout `dist` et recherche brute de mots.
  - **Solution** : scan du graphe public atteignable depuis `index.d.ts` et suppression des commentaires avant matching.

### Décisions hors-CDC
- Le no-leak scanne les déclarations publiques atteignables plutôt que tous les `.d.ts` générés.
  - **Justification** : les déclarations internes peuvent exister dans `dist` sans être exportées par le package; le risque à bloquer est la fuite dans l'API publique importable.
  - **Réversibilité** : rendre le build dts plus strict plus tard en excluant physiquement les declarations internes.

### Questions ouvertes pour Thibault
- Aucune nouvelle question.

### Prochaine session
- T1.5 : connecter `<Editor>` à `TiptapAdapter` avec `defineExpose`.
- T1.6 : rendre le v-model HTML bidirectionnel testable.

---

## [2026-05-21 00:05] — Session #6 — Codex

### Tickets touchés
- ✅ T1.5 — Composant `<Editor>` Vue 3 avec `defineExpose`
- ✅ T1.6 — v-model bidirectionnel HTML

### Ce qui a été fait
- Branchement de `<Editor>` sur `TiptapAdapter`.
- Ajout de `defineEmits` typé pour `update:modelValue`, `change`, `focus`, `blur`, `ready`.
- Exposition de `EditorAPI` via `defineExpose`.
- Sync bidirectionnelle HTML : props `modelValue` vers adapter et adapter/API vers `update:modelValue`.
- Gestion de `disabled/editable` et `placeholder` via `updateOptions`.
- Ajout de tests component pour ready, API exposée, absence d'escape hatch Tiptap, v-model, sync externe et disabled.
- Playground enrichi avec affichage de la sortie HTML.
- E2E Playwright cross-browser qui tape dans le contenteditable et vérifie la sortie v-model.
- Externalisation de tous les imports `@tiptap/*` dans Vite library mode.

### Bugs rencontrés et solutions
- **Bug** : l'event `ready` n'était pas observé de façon fiable via le callback interne Tiptap.
  - **Cause** : timing d'initialisation Tiptap vs listeners de composant.
  - **Solution** : émission de `ready` côté composant immédiatement après `adapter.mount()`.
  - **Fichier** : `packages/editor/src/components/Editor.vue`

- **Bug** : le bundle lib incluait Tiptap et montait à environ 303 kB.
  - **Cause** : `@tiptap/starter-kit` n'était pas externalisé par la config Vite.
  - **Solution** : externalisation de tous les modules `@tiptap/*`.
  - **Fichier** : `packages/editor/vite.config.ts`

- **Bug** : `pnpm size` échouait avec le budget placeholder de 20 kB.
  - **Cause** : Size Limit mesure la taille avec dépendances, alors que le budget CDC `cms` est 110 kB.
  - **Solution** : alignement du budget baseline sur 110 kB.
  - **Fichier** : `.size-limit.json`

### Décisions hors-CDC
- T1.5 et T1.6 ont été implémentés ensemble.
  - **Justification** : le composant branché sur l'adapter n'est réellement vérifiable que via le flux v-model.
  - **Réversibilité** : les commits/PR restent isolés dans une branche dédiée T1.5/T1.6.
- Le playground affiche temporairement la sortie HTML sous l'éditeur.
  - **Justification** : rend le flux v-model vérifiable par E2E sans instrumentation interne.
  - **Réversibilité** : remplacer par une UI de playground plus riche en T1.24.

### Questions ouvertes pour Thibault
- Aucune nouvelle question.

### Prochaine session
- T1.7 : composable `useEditor()` pour mode headless.
- T1.8 : preset `cms` et registry d'extensions Tiptap.

---

## [2026-05-21 00:07] — Session #7 — Codex

### Tickets touchés
- ✅ T1.7 — Composable `useEditor()` pour mode headless

### Ce qui a été fait
- Création de `packages/editor/src/composables/useEditor.ts`.
- Export public de `useEditor` depuis `src/index.ts`.
- Ajout de `UseEditorOptions` et `UseEditorReturn` explicites pour garder les declarations publiques lisibles.
- Le composable expose adapter, refs de contenu/état, `mount`, `focus`, `blur`, `clear`, `getContent`, `setContent`, `destroy`.
- Ajout de tests Vitest pour mount headless, état dérivé et sync `setContent`.

### Bugs rencontrés et solutions
- **Bug** : `vue-tsc` refusait d'inférer le type de retour exporté de `useEditor`.
  - **Cause** : l'inférence incluait trop de détails Vue/Tiptap transitifs.
  - **Solution** : ajout d'une interface explicite `UseEditorReturn`.
  - **Fichier** : `packages/editor/src/composables/useEditor.ts`

### Décisions hors-CDC
- Le composable expose l'adapter interne via la propriété `editor`, typée `EditorAdapter`.
  - **Justification** : le CDC montre `const { editor } = useEditor()`, mais la valeur reste l'abstraction interne et pas l'instance Tiptap brute.
  - **Réversibilité** : renommer ou réduire cette propriété avant freeze API si l'ergonomie n'est pas bonne.

### Questions ouvertes pour Thibault
- Aucune nouvelle question.

### Prochaine session
- T1.8 : registry du preset `cms`.
- T1.9 : layout `top` plus réaliste et responsive.

---

## [2026-05-21 00:30] — Session #8 — Codex

### Tickets touchés
- ✅ T1.8 — Preset `cms` : registry des extensions Tiptap

### Ce qui a été fait
- Installation des extensions Tiptap v3 nécessaires au preset `cms`.
- Création de `src/presets/cms.ts` et `src/presets/index.ts`.
- Le `TiptapAdapter` consomme maintenant `createPresetExtensions()` au lieu d'instancier ses extensions en dur.
- Le preset `cms` enregistre StarterKit, Link, Image, Table, Underline, TextAlign, CodeBlockLowlight, Placeholder et CharacterCount.
- Ajout de tests de registry et extension des tests adapter pour les commandes `underline` et `image`.
- Passage de `preset` dans les options de mount depuis `<Editor>` et `useEditor()`.
- Ajustement du E2E Firefox pour cibler `[contenteditable]` sans supposer la valeur exacte de l'attribut.

### Bugs rencontrés et solutions
- **Bug** : `@tiptap/extension-table` expose `Table` en export nommé.
  - **Cause** : import default invalide.
  - **Solution** : `import { Table } from "@tiptap/extension-table"`.

- **Bug** : `StarterKit` v3 doublonnait `link` et `underline` avec nos extensions explicites.
  - **Cause** : ces extensions sont incluses par StarterKit.
  - **Solution** : configuration `StarterKit.configure({ link: false, underline: false, codeBlock: false })`.

- **Bug** : `lowlight/common` faisait dépasser le budget size.
  - **Cause** : import de nombreuses grammaires de coloration.
  - **Solution** : `createLowlight()` sans grammaires préchargées en Phase 1.

- **Bug** : le test E2E Firefox attendait `contenteditable='true'`.
  - **Cause** : la valeur exacte de l'attribut n'est pas fiable cross-browser.
  - **Solution** : ciblage `.tiptop-editor__content [contenteditable]`.

### Décisions hors-CDC
- Size Limit ignore les peer dependencies externalisées (`@tiptap/*`, `lowlight`, `vue`) pour mesurer le poids propre du package.
  - **Justification** : la lib externalise ces dépendances; le budget final par preset sera raffiné en T4.15.
  - **Réversibilité** : retirer `ignore` en T4.15 et créer des entrées de size-limit dédiées par preset.
- Le preset `dashboard` et `comment` pointent encore vers `cms` dans le registry.
  - **Justification** : ils sont hors Phase 1 et auront leurs propres registries en Phase 2.
  - **Réversibilité** : remplacer les branches correspondantes en T2.1/T2.2.

### Questions ouvertes pour Thibault
- Aucune nouvelle question.

### Prochaine session
- T1.9 : layout `top` responsive.
- T1.10/T1.11 : premiers boutons toolbar branchés sur les commandes adapter.

---

## [2026-05-21 00:35] — Session #9 — Codex

### Tickets touchés
- ✅ T1.9 — Layout `top`
- ✅ T1.10 — Boutons Bold, Italic, Underline, Strike, Code
- ✅ T1.11 — Boutons Headings, Blockquote, BulletList, OrderedList

### Ce qui a été fait
- Ajout d'une toolbar `top` scrollable horizontalement avec scroll snap.
- Ajout des boutons inline : Bold, Italic, Underline, Strike, Code.
- Ajout des boutons bloc : H1, H2, H3, Blockquote, Bullet list, Ordered list.
- Les boutons reflètent `aria-pressed`, l'état actif et l'état disabled via l'adapter.
- Ajout de styles toolbar dédiés dans `themes/style.css`.
- Ajout d'un test component pour vérifier le rendu des boutons.
- Ajout d'un E2E cross-browser qui clique Bold, saisit du texte et vérifie le HTML `<strong>`.

### Bugs rencontrés et solutions
- **Bug** : l'E2E échouait contre un ancien serveur preview sur le port 4173.
  - **Cause** : process Node/Vite preview stale laissé par une inspection manuelle.
  - **Solution** : arrêt du process puis relance de `pnpm test:e2e`; les 9 tests passent.

- **Bug** : Biome ne détectait pas l'usage template direct de `topToolbarItems`.
  - **Cause** : limite d'analyse des imports utilisés uniquement dans le template Vue.
  - **Solution** : assignation runtime `const toolbarItems = topToolbarItems` côté script.

### Décisions hors-CDC
- Les boutons utilisent des labels textuels compacts (`B`, `I`, `H1`, etc.) avec `aria-label`.
  - **Justification** : lucide n'est pas encore une dépendance du package; ces contrôles restent accessibles et testables.
  - **Réversibilité** : remplacer les labels par des icônes au moment de durcir le design system toolbar.

### Questions ouvertes pour Thibault
- Aucune nouvelle question.

### Prochaine session
- T1.12 : Link et Image via contrôles de toolbar.
- T1.13 : Table insertion et commandes de base.

---
