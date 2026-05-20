# Planning — Tiptop

> **Package :** `@opmvpc/tiptop`
> **Repo :** github.com/opmvpc/tiptop *(à créer)*
> **Statut global :** Phase 0 — à démarrer
> **Référence :** voir `docs/CDC.md` pour les specs détaillées

## Légende statut

| Symbole | Signification |
|---|---|
| ⬜ | À faire |
| 🟡 | En cours |
| ✅ | Fait |
| 🚫 | Bloqué (voir notes) |
| ⏭️ | Reporté |

## Légende validation

| Symbole | Signification |
|---|---|
| ⬜ | Non validé |
| ✅ | Validé par Thibault |
| ❌ | Rejeté, à refaire |

---

## Phase 0 — Setup (≈ 1 jour)

| ID | Tâche | Statut | Validé | Notes |
|---|---|---|---|---|
| T0.1 | Init monorepo pnpm + turborepo, structure `packages/editor`, `playground`, `docs` | ✅ | ⬜ | |
| T0.2 | Config Biome (lint + format unifié), `biome.json` à la racine | ✅ | ⬜ | |
| T0.3 | Config TypeScript strict avec `noUncheckedIndexedAccess`, `tsconfig.base.json` partagé | ✅ | ⬜ | |
| T0.4 | Setup Vitest avec coverage v8, config dans `packages/editor` | ✅ | ⬜ | |
| T0.5 | Setup Playwright avec projets Chromium/Firefox/WebKit | ✅ | ⬜ | |
| T0.6 | Vite library mode pour `packages/editor` (ESM + CJS + dts) | ✅ | ⬜ | |
| T0.7 | Squelette VitePress dans `docs/` avec home + un guide vide | ✅ | ⬜ | |
| T0.8 | Init Changesets (`pnpm changeset init`) | ✅ | ⬜ | |
| T0.9 | Playground Vue 3 + Vite dans `playground/` qui consomme le package en local | ✅ | ⬜ | |
| T0.10 | GitHub Actions skeleton : `ci.yml` avec lint + typecheck + test + build | ✅ | ⬜ | |
| T0.11 | PR template, issue templates, CODEOWNERS, CONTRIBUTING.md | ✅ | ⬜ | |
| T0.12 | README initial avec quickstart placeholder + badges | ✅ | ⬜ | |
| T0.13 | Husky + commitlint (conventional commits) en pre-commit | ✅ | ⬜ | |
| T0.14 | License MIT à la racine | ✅ | ⬜ | |

---

## Phase 1 — MVP (≈ 3-5 jours)

| ID | Tâche | Statut | Validé | Notes |
|---|---|---|---|---|
| T1.1 | Définir `EditorAdapter` (interface d'abstraction Tiptap) dans `src/adapters/` | ✅ | ⬜ | Point critique pour le découplage |
| T1.2 | Implémentation `TiptapAdapter` qui wrap Tiptap v3 (sealed, jamais exposé) | ✅ | ⬜ | |
| T1.3 | Types publics dans `src/types/public.ts` (EditorAPI, props, events, payload) | ✅ | ⬜ | Aucun type Tiptap importé ici |
| T1.4 | Script CI `scripts/check-no-tiptap-leak.ts` qui scanne `dist/*.d.ts` | ⬜ | ⬜ | Fail si import `@tiptap/*` détecté |
| T1.5 | Composant `<Editor>` Vue 3 avec `<script setup>` + `defineExpose` de `EditorAPI` | ⬜ | ⬜ | |
| T1.6 | v-model bidirectionnel (HTML par défaut en Phase 1) | ⬜ | ⬜ | |
| T1.7 | Composable `useEditor()` pour mode headless | ⬜ | ⬜ | |
| T1.8 | Preset `cms` : registry des extensions Tiptap (StarterKit, Link, Image, Table, Underline, TextAlign, CodeBlock+lowlight, Placeholder, CharacterCount) | ⬜ | ⬜ | |
| T1.9 | Layout `top` : barre fixe au-dessus, responsive horizontal scroll | ⬜ | ⬜ | |
| T1.10 | Boutons toolbar : Bold, Italic, Underline, Strike, Code | ⬜ | ⬜ | |
| T1.11 | Boutons toolbar : Headings (H1-H3), Blockquote, BulletList, OrderedList | ⬜ | ⬜ | |
| T1.12 | Boutons toolbar : Link (avec popover input URL), Image (avec popover URL ou file picker) | ⬜ | ⬜ | |
| T1.13 | Boutons toolbar : Table (insertion + ajout/suppr lignes/colonnes via menu contextuel) | ⬜ | ⬜ | |
| T1.14 | Boutons toolbar : Undo, Redo, TextAlign, ClearFormatting | ⬜ | ⬜ | |
| T1.15 | Tokens CSS thème `light` (cf. CDC §9.2) | ⬜ | ⬜ | |
| T1.16 | Config Tailwind par défaut (preset + classes appliquées) | ⬜ | ⬜ | |
| T1.17 | Sérialiseur HTML (sortie + parsing pour modelValue) | ⬜ | ⬜ | |
| T1.18 | Sanitization HTML avec DOMPurify (peer dep optionnelle, fallback minimal) | ⬜ | ⬜ | |
| T1.19 | Locale EN (toutes les chaînes UI externalisées) | ⬜ | ⬜ | |
| T1.20 | Events : `update:modelValue`, `change` (debounced 200ms), `focus`, `blur`, `ready` | ⬜ | ⬜ | |
| T1.21 | SSR safe : tout init dans `onMounted`, fallback HTML statique | ⬜ | ⬜ | |
| T1.22 | Tests unit : sérialiseur HTML (parse, serialize, round-trip) | ⬜ | ⬜ | |
| T1.23 | Tests component : rendu, props, v-model, events principaux | ⬜ | ⬜ | |
| T1.24 | Playground : page démo avec preset `cms` + layout `top` fonctionnel | ⬜ | ⬜ | Critère de fin de Phase 1 |

---

## Phase 2 — Presets et layouts (≈ 3 jours)

| ID | Tâche | Statut | Validé | Notes |
|---|---|---|---|---|
| T2.1 | Preset `dashboard` : registry des extensions (cf. CDC §6.1) | ⬜ | ⬜ | |
| T2.2 | Preset `comment` : registry des extensions (cf. CDC §6.3) | ⬜ | ⬜ | |
| T2.3 | Prop `submitOnEnter` pour preset `comment` + event `submit` | ⬜ | ⬜ | |
| T2.4 | Layout `bottom` : barre fixe en dessous | ⬜ | ⬜ | |
| T2.5 | Layout `floating` : suit le bloc actif via FloatingMenu Tiptap (wrappé) | ⬜ | ⬜ | |
| T2.6 | Layout `bubble` : sur sélection via BubbleMenu Tiptap (wrappé) | ⬜ | ⬜ | |
| T2.7 | Layout `none` : pas de toolbar, exposition des commands via composable | ⬜ | ⬜ | |
| T2.8 | Tokens CSS thème `dark` (sélecteur `[data-editor-theme='dark']`) | ⬜ | ⬜ | |
| T2.9 | Thème `system` : suit `prefers-color-scheme` via media query | ⬜ | ⬜ | |
| T2.10 | Locale FR (port complet depuis EN) | ⬜ | ⬜ | |
| T2.11 | Toolbar mobile : scroll horizontal avec scroll snap sur viewport < 640px | ⬜ | ⬜ | |
| T2.12 | Tests component pour les 3 nouveaux presets | ⬜ | ⬜ | |
| T2.13 | Tests component pour les 4 nouveaux layouts | ⬜ | ⬜ | |
| T2.14 | Playground : sélecteur preset × layout × theme pour démo interactive | ⬜ | ⬜ | Critère de fin de Phase 2 |

---

## Phase 3 — Output et hooks (≈ 3 jours)

| ID | Tâche | Statut | Validé | Notes |
|---|---|---|---|---|
| T3.1 | Sérialiseur JSON : sortie format Tiptap natif avec wrapper `{ version: 1, content }` | ⬜ | ⬜ | Type opaque exposé |
| T3.2 | Sérialiseur Markdown custom : CommonMark + GFM (tables, strikethrough) | ⬜ | ⬜ | Pas de dépendance externe |
| T3.3 | Parser Markdown → ProseMirror nodes | ⬜ | ⬜ | |
| T3.4 | Tests round-trip Markdown : `md → html → md` idempotent sur features supportées | ⬜ | ⬜ | |
| T3.5 | Utilitaire `convert` : `htmlToJson`, `jsonToHtml`, `htmlToMarkdown`, `markdownToHtml`, `jsonToMarkdown`, `markdownToJson` | ⬜ | ⬜ | |
| T3.6 | Prop `output` qui branche le bon sérialiseur sur v-model | ⬜ | ⬜ | |
| T3.7 | Event `image-upload` avec callback pattern : `(file, cb) => cb({ url, alt } \| { error })` | ⬜ | ⬜ | |
| T3.8 | Placeholder image inline pendant l'upload (spinner) | ⬜ | ⬜ | |
| T3.9 | Drag & drop image : déclenche `image-upload` pour chaque fichier | ⬜ | ⬜ | |
| T3.10 | Paste image depuis clipboard : déclenche `image-upload` | ⬜ | ⬜ | |
| T3.11 | Fallback base64 si pas de handler `image-upload` (warning console en dev) | ⬜ | ⬜ | |
| T3.12 | Event `link-validate` avec callback pattern | ⬜ | ⬜ | |
| T3.13 | Validation lien par défaut : regex https + normalize + rel noopener noreferrer | ⬜ | ⬜ | |
| T3.14 | Prop `autosave` avec config `{ interval, immediate, onSave }` | ⬜ | ⬜ | |
| T3.15 | État `isDirty` exposé via `EditorAPI` et event `save` | ⬜ | ⬜ | |
| T3.16 | Indicateur visuel autosave (slot `bottom-bar` overridable, défaut "saving/saved/error") | ⬜ | ⬜ | |
| T3.17 | Retry exponentiel autosave (3 tentatives max, configurable) | ⬜ | ⬜ | |
| T3.18 | Tests unit pour tous les sérialiseurs (HTML, JSON, MD, convert utilities) | ⬜ | ⬜ | |
| T3.19 | Tests component : hooks image, link, autosave avec mocks | ⬜ | ⬜ | |

---

## Phase 4 — Qualité (≈ 3 jours)

| ID | Tâche | Statut | Validé | Notes |
|---|---|---|---|---|
| T4.1 | Coverage globale ≥ 85% (Vitest + v8 reporter) | ⬜ | ⬜ | |
| T4.2 | Tests E2E Playwright : scénario complet preset `dashboard` | ⬜ | ⬜ | |
| T4.3 | Tests E2E Playwright : scénario complet preset `cms` (avec table, image, code) | ⬜ | ⬜ | |
| T4.4 | Tests E2E Playwright : scénario complet preset `comment` (avec submit) | ⬜ | ⬜ | |
| T4.5 | Tests E2E paste depuis fixtures Word (`.docx` ouvert dans Word puis copié) | ⬜ | ⬜ | Fixtures dans `tests/fixtures/paste/` |
| T4.6 | Tests E2E paste depuis fixtures Google Docs | ⬜ | ⬜ | |
| T4.7 | Tests E2E upload image avec mock backend (Playwright route interception) | ⬜ | ⬜ | |
| T4.8 | Tests E2E autosave avec mock backend | ⬜ | ⬜ | |
| T4.9 | Tests E2E cross-browser : Chromium + Firefox + WebKit en CI sharded | ⬜ | ⬜ | |
| T4.10 | Tests E2E mobile viewport (iPhone 13, Pixel 5) | ⬜ | ⬜ | |
| T4.11 | Intégration axe-core dans tests E2E, 0 violation tolérée | ⬜ | ⬜ | |
| T4.12 | Setup Storybook pour les sous-composants (Toolbar, Button, Popover) | ⬜ | ⬜ | |
| T4.13 | Stories : une par combinaison preset × layout × theme (3 × 5 × 3 = 45) | ⬜ | ⬜ | |
| T4.14 | Intégration Chromatic pour visual regression sur PR | ⬜ | ⬜ | |
| T4.15 | Config `size-limit` avec budgets de la CDC §4.6, échec si dépassé +5% | ⬜ | ⬜ | |
| T4.16 | Test SSR : projet Nuxt 3 dans `playground/nuxt-test/` qui rend l'éditeur | ⬜ | ⬜ | |
| T4.17 | Tests XSS : fixtures avec payloads classiques, vérifier que la sanitization passe | ⬜ | ⬜ | |

---

## Phase 5 — Documentation (≈ 2 jours)

| ID | Tâche | Statut | Validé | Notes |
|---|---|---|---|---|
| T5.1 | Landing VitePress avec démo live (StackBlitz embed) | ⬜ | ⬜ | |
| T5.2 | `/guide/getting-started` : install 30s | ⬜ | ⬜ | |
| T5.3 | `/guide/presets` : choisir un preset | ⬜ | ⬜ | |
| T5.4 | `/guide/theming` : Tailwind + tokens CSS, exemples | ⬜ | ⬜ | |
| T5.5 | `/guide/uploads` : hook image upload + exemples Laravel/S3 | ⬜ | ⬜ | |
| T5.6 | `/guide/autosave` : config + exemple complet | ⬜ | ⬜ | |
| T5.7 | `/guide/ssr` : Nuxt 3 setup | ⬜ | ⬜ | |
| T5.8 | `/guide/i18n` : locale custom, override messages | ⬜ | ⬜ | |
| T5.9 | `/guide/migration` : depuis Tiptap direct + vers Tiptap direct | ⬜ | ⬜ | |
| T5.10 | `/guide/when-not-to-use` : page honnête sur les limites | ⬜ | ⬜ | Important pour la crédibilité |
| T5.11 | `/api/component` : référence `<Editor>` complète (props, events, slots) | ⬜ | ⬜ | Auto-gen depuis JSDoc si possible |
| T5.12 | `/api/composables` : référence `useEditor()` | ⬜ | ⬜ | |
| T5.13 | `/api/types` : types publics exposés | ⬜ | ⬜ | |
| T5.14 | `/recipes` : autosave Laravel, upload S3, dark mode toggle, character limit | ⬜ | ⬜ | |
| T5.15 | `/playground` : live editor intégré dans la doc | ⬜ | ⬜ | |
| T5.16 | README final avec badges (npm version, downloads, bundle size, coverage, license) | ⬜ | ⬜ | |
| T5.17 | Déploiement docs sur Cloudflare Pages (ou Vercel) avec workflow auto | ⬜ | ⬜ | |

---

## Phase 6 — Release v1.0 (≈ 1 jour)

| ID | Tâche | Statut | Validé | Notes |
|---|---|---|---|---|
| T6.1 | QA pass complet : checklist d'acceptation v1.0 (CDC §19) | ⬜ | ⬜ | |
| T6.2 | Pre-release sur tag `next` : `@opmvpc/tiptop@1.0.0-rc.1` | ⬜ | ⬜ | |
| T6.3 | Test du pre-release dans un projet externe minimal | ⬜ | ⬜ | |
| T6.4 | Changeset final pour v1.0.0 | ⬜ | ⬜ | |
| T6.5 | Publish npm avec provenance (`npm publish --provenance --access public`) | ⬜ | ⬜ | |
| T6.6 | GitHub Release avec changelog auto-généré | ⬜ | ⬜ | |
| T6.7 | Tag git `v1.0.0` poussé | ⬜ | ⬜ | |
| T6.8 | Brouillon de blog post d'annonce | ⬜ | ⬜ | |
| T6.9 | Post X/LinkedIn d'annonce | ⬜ | ⬜ | |

---

## Backlog post-v1.0 (à prioriser plus tard)

- Mentions (`@user`) avec hook de recherche
- Slash menu (`/heading`, `/image`...)
- Embeds (YouTube, Twitter)
- Collaboration Y.js
- Adapter React (si demande communautaire)
- Plugins officiels : `@opmvpc/tiptop-mentions`, `@opmvpc/tiptop-slash`
- Mode comparaison/diff
- Export PDF / Word

---

## Suivi global

| Métrique | Cible | Actuel |
|---|---|---|
| Coverage | ≥ 85% | — |
| Bundle (preset `comment`) | < 60 kb | — |
| Bundle (preset `dashboard`) | < 80 kb | — |
| Bundle (preset `cms`) | < 110 kb | — |
| Tests E2E | passants sur 3 browsers | — |
| axe-core | 0 violation | — |
| TS strict warnings | 0 | — |

---

*Ce document est tenu à jour à chaque ticket complété. L'agent met à jour le statut et Thibault valide.*
