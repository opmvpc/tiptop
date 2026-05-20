# Cahier des Charges — Package Éditeur WYSIWYG Vue.js

> **Nom du package : TBD** (placeholder dans ce document : `@scope/editor`)
> **Statut :** spécification initiale, prête pour implémentation
> **Cible :** Vue 3.x, TypeScript strict, ESM-first
> **Stack interne :** Tiptap v3.x (sealed dependency, non exposée)

---

## 1. Vision

Fournir un composant Vue.js **drop-in** pour intégrer un éditeur WYSIWYG en moins de 30 secondes, avec une API stable et opinionée. Le package masque la complexité de Tiptap derrière une couche d'abstraction propre. Trois presets fonctionnels couvrent les cas d'usage les plus fréquents (dashboards, CMS, commentaires).

**Principe directeur :** si un développeur a besoin de quelque chose que le package ne fait pas, la documentation l'oriente vers Tiptap en direct. Le package ne cherche **pas** à être une solution universelle.

---

## 2. Périmètre

### 2.1 In scope (v1.0)

- Composant Vue.js unique `<Editor>` avec API stable
- 3 presets fonctionnels : `dashboard`, `cms`, `comment`
- Niveau de features "medium" : text formatting, headings, listes, liens, images, code blocks, blockquotes, tables
- 5 layouts de toolbar : `top`, `bottom`, `floating`, `bubble`, `none` (headless)
- Sortie au choix : HTML, JSON, Markdown
- Design Tailwind par défaut + tokens CSS overridables
- Thèmes light / dark / system
- Hooks d'intégration : upload image, validation lien, autosave, change
- v-model + events + composable `useEditor()`
- SSR compatible (Nuxt 3)
- Accessibilité WCAG AA
- TypeScript strict, types publics auto-générés
- Internationalisation (FR + EN minimum)

### 2.2 Out of scope (explicite)

- ❌ Adapters React/Svelte/Solid (Vue only)
- ❌ Support Tiptap v2 (Tiptap v3.x uniquement)
- ❌ Exposition de l'API plugins Tiptap (sealed-box volontaire)
- ❌ Extensions custom utilisateur (slash menu custom, marks custom…)
- ❌ Collaboration temps réel (Y.js, Hocuspocus)
- ❌ Mentions, slash menu, embeds (réservés à un éventuel v2)
- ❌ Mode collaboratif multi-utilisateurs
- ❌ Export PDF, Word
- ❌ Diff / track changes
- ❌ Mobile native (web responsive uniquement)

**Position de repli documentée :** si un besoin tombe dans le "out of scope", la doc redirige vers `@tiptap/vue-3` en direct avec un exemple de code.

---

## 3. Personas & Cas d'usage

| Persona | Preset | Cas d'usage typique |
|---|---|---|
| Dev d'app interne | `dashboard` | Notes admin, descriptions d'items, rich text dans des formulaires métier |
| Dev de CMS / blog | `cms` | Édition d'articles, pages, contenu structuré avec images et tables |
| Dev d'app sociale | `comment` | Commentaires, notes courtes, posts, messages enrichis |

---

## 4. Architecture technique

### 4.1 Stack

- **Vue 3.4+** (Composition API, `<script setup>`)
- **TypeScript 5.x strict** (`"strict": true`, `"noUncheckedIndexedAccess": true`)
- **Tiptap v3.x** en peer dependency stricte
- **Vite 5.x** en library mode pour le build
- **Tailwind CSS 3.4+** en peer dependency (optionnel : preset CSS pur si user n'utilise pas Tailwind)
- **Node 18+** pour le tooling

### 4.2 Découplage Tiptap (point critique)

```
┌──────────────────────────────────────┐
│  API publique (@scope/editor)         │
│  - <Editor> component                 │
│  - useEditor() composable             │
│  - Types publics (EditorAPI, ...)     │
└────────────────┬─────────────────────┘
                 │ (jamais de fuite directe)
┌────────────────┴─────────────────────┐
│  Couche d'abstraction (internal)      │
│  - EditorAdapter                      │
│  - ExtensionRegistry                  │
│  - OutputSerializers                  │
└────────────────┬─────────────────────┘
                 │
┌────────────────┴─────────────────────┐
│  Tiptap v3.x (sealed)                 │
└──────────────────────────────────────┘
```

**Règles strictes :**
- Aucun type Tiptap n'est ré-exporté depuis l'API publique
- Aucun module interne Tiptap n'est accessible via `import`
- Tous les types publics sont définis dans `src/types/public.ts`
- La mise à jour de Tiptap ne doit JAMAIS forcer une bump majeur du package (sauf si l'API publique change volontairement)

### 4.3 Structure du repo

```
.
├── packages/
│   └── editor/
│       ├── src/
│       │   ├── components/      # <Editor>, sous-composants
│       │   ├── composables/     # useEditor, useEditorContent
│       │   ├── adapters/        # Couche Tiptap (sealed)
│       │   ├── presets/         # dashboard, cms, comment
│       │   ├── layouts/         # toolbar layouts
│       │   ├── themes/          # tokens CSS, presets Tailwind
│       │   ├── serializers/     # HTML, JSON, Markdown
│       │   ├── i18n/            # FR, EN
│       │   ├── types/
│       │   │   ├── public.ts    # API publique
│       │   │   └── internal.ts  # Types internes
│       │   └── index.ts         # entry point
│       ├── tests/
│       ├── package.json
│       ├── vite.config.ts
│       └── tsconfig.json
├── playground/                  # Vue 3 + Vite playground
├── docs/                        # VitePress
├── .changeset/
├── .github/
│   └── workflows/
├── package.json                 # pnpm workspaces
├── pnpm-workspace.yaml
├── turbo.json
└── biome.json
```

### 4.4 Build & distribution

- Library mode Vite : `dist/index.mjs` (ESM) + `dist/index.cjs` (CJS) + `dist/index.d.ts`
- CSS exporté séparément : `dist/style.css` (à importer par l'utilisateur)
- Sub-paths exportés :
  - `@scope/editor` (entry principale)
  - `@scope/editor/presets` (presets standalone)
  - `@scope/editor/themes` (thèmes CSS additionnels)
- Tree-shaking : tous les exports ESM, pas de side-effects sauf le CSS

### 4.5 SSR

- Composant rendable en SSR (pas d'accès au `window` au top-level)
- Initialisation Tiptap **uniquement** dans `onMounted` (côté client)
- Fallback SSR : rend le contenu initial en HTML statique (preview read-only)
- Test explicite avec Nuxt 3 dans le playground

### 4.6 Bundle size targets

| Cible | Budget gzippé |
|---|---|
| Core + preset `comment` | < 60 kb |
| Core + preset `dashboard` | < 80 kb |
| Core + preset `cms` | < 110 kb |

Mesuré via `size-limit` en CI, échec si dépassé de plus de 5%.

---

## 5. API publique

### 5.1 Composant `<Editor>`

```vue
<script setup lang="ts">
import { Editor } from '@scope/editor'
import '@scope/editor/style.css'

const content = ref('')
</script>

<template>
  <Editor
    v-model="content"
    preset="cms"
    layout="top"
    theme="system"
    output="html"
    :placeholder="$t('editor.placeholder')"
    @change="handleChange"
    @image-upload="handleImageUpload"
  />
</template>
```

### 5.2 Props

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `modelValue` | `string \| object` | `''` | Contenu (HTML, Markdown, ou JSON sérialisé selon `output`) |
| `preset` | `'dashboard' \| 'cms' \| 'comment'` | `'cms'` | Preset de features activées |
| `layout` | `'top' \| 'bottom' \| 'floating' \| 'bubble' \| 'none'` | `'top'` | Layout de la toolbar |
| `theme` | `'light' \| 'dark' \| 'system'` | `'system'` | Thème visuel |
| `output` | `'html' \| 'json' \| 'markdown'` | `'html'` | Format de `modelValue` |
| `placeholder` | `string` | `''` | Texte placeholder |
| `editable` | `boolean` | `true` | Mode éditable / read-only |
| `autofocus` | `boolean \| 'start' \| 'end'` | `false` | Focus auto au mount |
| `maxLength` | `number \| undefined` | `undefined` | Limite de caractères (mode caractères) |
| `locale` | `'fr' \| 'en'` | `'en'` | Langue des labels/tooltips |
| `disabled` | `boolean` | `false` | Désactive l'éditeur |
| `autosave` | `AutosaveConfig \| false` | `false` | Configuration autosave (voir §11.3) |
| `sanitize` | `boolean \| SanitizeConfig` | `true` | Sanitization du HTML à l'entrée et au paste |
| `class` | `string` | `''` | Classe CSS additionnelle sur le container |
| `toolbarItems` | `ToolbarItem[] \| undefined` | `undefined` | Override de la liste de boutons toolbar |

### 5.3 Events

| Event | Payload | Description |
|---|---|---|
| `update:modelValue` | `string \| object` | v-model update |
| `change` | `{ content, format, isEmpty, charCount, wordCount }` | À chaque modification, debouncé 200ms |
| `focus` | `FocusEvent` | Focus de l'éditeur |
| `blur` | `FocusEvent` | Blur de l'éditeur |
| `image-upload` | `(file: File, callback: UploadCallback)` | Hook upload image (voir §11.1) |
| `link-validate` | `(url: string, callback: ValidateCallback)` | Hook validation lien (voir §11.2) |
| `save` | `{ content, format }` | Émis par l'autosave |
| `ready` | `EditorAPI` | Émis quand l'éditeur est mount + initialisé |

### 5.4 Exposed methods (via `defineExpose`)

```typescript
interface EditorAPI {
  focus(position?: 'start' | 'end' | number): void
  blur(): void
  clear(): void
  getContent(format?: 'html' | 'json' | 'markdown'): string | object
  setContent(content: string | object, format?: 'html' | 'json' | 'markdown'): void
  getCharacterCount(): number
  getWordCount(): number
  isEmpty(): boolean
  isFocused(): boolean
  canUndo(): boolean
  canRedo(): boolean
  undo(): void
  redo(): void
  destroy(): void
}
```

**Important :** aucune méthode ne retourne ou expose l'instance Tiptap brute.

### 5.5 Slots

| Slot | Props | Description |
|---|---|---|
| `toolbar` | `{ commands, state }` | Override complet de la toolbar |
| `toolbar-extra` | `{ commands, state }` | Ajout en fin de toolbar (sans override) |
| `bottom-bar` | `{ charCount, wordCount }` | Barre du bas custom |
| `empty-state` | — | Affiché quand l'éditeur est vide et pas focus |

### 5.6 Composable `useEditor()`

```typescript
const { editor, content, isEmpty, charCount, focus, blur } = useEditor({
  preset: 'cms',
  output: 'html',
  initialContent: '<p>Hello</p>',
})
```

Pour les cas où le user veut un éditeur sans le composant fourni (mode headless avancé).

---

## 6. Presets

### 6.1 Preset `dashboard`

**Cible :** apps internes, formulaires métier, descriptions.

**Features activées :**
- Bold, Italic, Underline, Strike
- Bullet list, Ordered list
- Link
- Undo/Redo
- Clear formatting

**Layout par défaut :** `top` compact (single row)
**Hauteur min/max :** 100px / 400px

### 6.2 Preset `cms`

**Cible :** articles, pages, contenu long format.

**Features activées :**
- Tout du `dashboard` +
- Headings (H1, H2, H3)
- Blockquote
- Code block (avec syntax highlighting via lowlight)
- Inline code
- Image (avec hook upload)
- Tables (insertion, ajout/suppression de lignes/colonnes)
- Text align (left, center, right, justify)
- Horizontal rule
- Hard break

**Layout par défaut :** `top` full (2 rows si nécessaire)
**Hauteur min/max :** 300px / illimité

### 6.3 Preset `comment`

**Cible :** commentaires, posts courts, messages.

**Features activées :**
- Bold, Italic, Strike
- Inline code
- Link
- Bullet list

**Layout par défaut :** `bubble` (apparaît sur sélection) ou `bottom` compact
**Hauteur min/max :** 60px / 200px
**Submit on Cmd/Ctrl+Enter :** prop dédiée `submitOnEnter`, émet event `submit`

---

## 7. Layouts de toolbar

| Layout | Comportement |
|---|---|
| `top` | Toolbar fixe au-dessus de la zone d'édition |
| `bottom` | Toolbar fixe en dessous |
| `floating` | Toolbar qui suit le curseur en haut du bloc actif |
| `bubble` | Apparaît uniquement sur sélection de texte |
| `none` | Pas de toolbar (mode headless, l'utilisateur passe par slots ou commands) |

**Responsive :** sur viewport < 640px, la toolbar `top`/`bottom` devient scrollable horizontalement avec scroll snap.

---

## 8. Formats de sortie

### 8.1 HTML

- Sortie standard via le sérialiseur Tiptap interne
- Sanitization automatique (voir §13)
- Whitespace normalisé

### 8.2 JSON

- Format Tiptap ProseMirror natif
- Type public exposé : `EditorJSON` (alias opaque, pas de fuite des types Tiptap)
- Version du schéma incluse dans le JSON : `{ version: 1, content: {...} }`

### 8.3 Markdown

- Sérialiseur custom (pas de dépendance à `tiptap-markdown` qui est instable)
- Dialecte : **CommonMark + GFM** (tables, strikethrough)
- Round-trip garanti : `md → html → md` doit être idempotent pour les features supportées
- Features non-Markdown (text-align, color custom) : stockées en commentaire HTML ou perdues, documenté

### 8.4 Conversion entre formats

```typescript
import { convert } from '@scope/editor'

const json = convert.htmlToJson('<p>Hello</p>')
const md = convert.jsonToMarkdown(json)
const html = convert.markdownToHtml(md)
```

---

## 9. Design system

### 9.1 Tailwind par défaut

- Classes utilitaires Tailwind appliquées par défaut sur tous les composants internes
- Préfixe configurable : `tw-` par défaut pour éviter conflits, désactivable
- Configuration Tailwind exportée : `@scope/editor/tailwind.config.js` à étendre

### 9.2 Tokens CSS overridables

```css
:root {
  /* Couleurs */
  --editor-bg: #ffffff;
  --editor-fg: #1a1a1a;
  --editor-border: #e5e7eb;
  --editor-border-focus: #3b82f6;
  --editor-toolbar-bg: #f9fafb;
  --editor-toolbar-fg: #374151;
  --editor-button-hover: #f3f4f6;
  --editor-button-active: #e5e7eb;
  --editor-button-fg-active: #1d4ed8;
  --editor-placeholder: #9ca3af;
  --editor-selection: #bfdbfe;

  /* Typographie */
  --editor-font-family: ui-sans-serif, system-ui, sans-serif;
  --editor-font-family-mono: ui-monospace, monospace;
  --editor-font-size: 14px;
  --editor-line-height: 1.6;

  /* Espacement */
  --editor-radius: 8px;
  --editor-radius-sm: 4px;
  --editor-padding: 12px 16px;
  --editor-toolbar-padding: 6px 8px;
  --editor-toolbar-gap: 2px;

  /* Transitions */
  --editor-transition: 150ms ease;
}

[data-editor-theme='dark'] {
  --editor-bg: #0f172a;
  --editor-fg: #f1f5f9;
  /* ... */
}
```

### 9.3 Thèmes

- `light` : tokens light par défaut
- `dark` : tokens dark via `[data-editor-theme='dark']`
- `system` : suit `prefers-color-scheme` via media query
- Tous les thèmes utilisent les mêmes tokens, seules les valeurs changent

---

## 10. Internationalisation

- **Locales fournies :** FR, EN
- **Mécanisme :** dictionnaires statiques importés à la demande
- **API :**

```typescript
import { Editor } from '@scope/editor'
import frLocale from '@scope/editor/locales/fr'

// Dans le composant
<Editor locale="fr" :messages="frLocale" />
```

- Toutes les chaînes UI sont externalisées (labels boutons, tooltips, aria-labels, placeholders dialogues)
- Pluralisation simple (count-based)
- Pas de framework i18n imposé côté user

---

## 11. Hooks d'intégration

### 11.1 Upload d'image

```typescript
function handleImageUpload(file: File, callback: UploadCallback) {
  // 1. Upload vers le backend
  fetch('/api/upload', { method: 'POST', body: formData })
    .then(res => res.json())
    .then(data => {
      callback({ url: data.url, alt: file.name })
    })
    .catch(err => {
      callback({ error: err.message })
    })
}
```

**Contrat :**
- Le callback doit être appelé une seule fois
- En cas d'erreur, un toast d'erreur (slot overridable) s'affiche
- Pendant l'upload : placeholder avec spinner inline dans l'éditeur
- Si aucun handler n'est fourni : l'image est inline en base64 (avec warning console en dev)

**Paste/drop :** géré nativement, déclenche `image-upload` automatiquement pour chaque image.

### 11.2 Validation de lien

```typescript
function handleLinkValidate(url: string, callback: ValidateCallback) {
  const isValid = /^https?:\/\//.test(url)
  callback({ valid: isValid, normalizedUrl: url, target: '_blank', rel: 'noopener noreferrer' })
}
```

**Défaut :** validation URL basique + `rel="noopener noreferrer"` + `target="_blank"`.

### 11.3 Autosave

```typescript
<Editor
  :autosave="{
    interval: 2000,        // debounce ms
    immediate: false,      // déclenche au mount ?
    onSave: handleSave,    // (content, format) => Promise<void>
  }"
/>
```

**Comportements :**
- Indicateur visuel "saving…" / "saved" / "error" (slot `bottom-bar` overridable)
- `isDirty` exposé via `useEditor()` et event
- Pas d'autosave si `isEmpty === true`
- Retry exponentiel sur erreur (3 tentatives max, configurable)

### 11.4 onChange debouncé

- Debounce par défaut : 200ms
- Configurable via prop `debounce`

---

## 12. Accessibilité

**Cible : WCAG 2.1 niveau AA**

### 12.1 Clavier

- Tab : sort de l'éditeur (pas Tab dans le texte sauf si dans une cell de table)
- Tous les boutons toolbar : navigables au clavier, focus visible
- Shortcuts standards : Cmd/Ctrl+B, I, U, K (link), Z (undo), Shift+Z (redo)
- Échap : sort de l'éditeur, ferme les popovers ouverts
- Liste complète des shortcuts dans la doc

### 12.2 ARIA

- `<Editor>` : `role="textbox"`, `aria-multiline="true"`, `aria-label` (configurable)
- Toolbar : `role="toolbar"`, `aria-label`
- Boutons toolbar : `aria-pressed` pour les toggles, `aria-label` localisé
- Popovers (link, image) : `role="dialog"`, focus trap, restore focus à la fermeture

### 12.3 Lecteurs d'écran

- Annonce des changements de format actifs
- Annonce des erreurs de validation
- Test manuel avec NVDA + VoiceOver requis avant release

### 12.4 Contrast

- Tous les tokens light/dark respectent un ratio ≥ 4.5:1 pour le texte normal
- Bordures focus visibles avec ratio ≥ 3:1

### 12.5 Tests

- `axe-core` intégré dans les tests e2e
- Toute violation = fail CI

---

## 13. Sécurité

### 13.1 Sanitization HTML

- Lib utilisée : **DOMPurify** (peer dependency optionnelle, fallback minimal interne)
- Sanitization sur :
  - Contenu initial (`modelValue`)
  - Paste depuis clipboard
  - Drop d'éléments
- Configuration par défaut stricte (allowlist de tags et attributs)
- Override possible via prop `sanitize`

### 13.2 Paste depuis Word / Google Docs

- Strip des styles inline (sauf alignement et formatage de base)
- Strip des classes spécifiques (`MsoNormal`, etc.)
- Strip des commentaires HTML
- Tests dédiés avec fixtures Word/GDocs

### 13.3 XSS

- Aucune utilisation de `v-html` sur du contenu non sanitizé
- Tests dédiés avec payloads XSS classiques

---

## 14. Tests

### 14.1 Unit (Vitest)

- Sérialiseurs (HTML, JSON, Markdown) : round-trip + edge cases
- Composables : `useEditor`, états dérivés
- Adapters internes
- **Coverage minimum : 85%**

### 14.2 Component (Vue Test Utils + Vitest)

- Rendu de chaque preset
- Interaction props ↔ events
- v-model bidirectionnel
- Slots
- Tous les layouts

### 14.3 E2E (Playwright)

- Scénarios bout-en-bout par preset
- Paste depuis fixtures (Word, GDocs, HTML brut)
- Upload image avec mock backend
- Autosave avec mock backend
- Tests a11y avec axe
- Cross-browser : Chromium, Firefox, WebKit
- Mobile viewport tests

### 14.4 Visual regression

- **Storybook** + **Chromatic** (ou Playwright screenshots)
- Une story par combinaison (preset × layout × theme)
- Snapshot sur chaque PR

---

## 15. CI/CD

### 15.1 Workflows GitHub Actions

**`ci.yml` (sur PR et push) :**
1. Lint (Biome)
2. Typecheck (`tsc --noEmit`)
3. Unit + component tests (Vitest)
4. Build
5. Size-limit check
6. E2E tests (Playwright, sharded)
7. Visual regression (Chromatic)
8. axe-core a11y check

**`release.yml` (sur push main) :**
1. Build
2. Changesets : détecte les bumps de version
3. Crée une PR "Version Packages" OU publie sur npm si la PR est mergée
4. Publication avec `npm provenance`
5. Création du GitHub Release avec changelog
6. Build et déploiement des docs (VitePress → Cloudflare Pages ou Vercel)

### 15.2 Branches

- `main` : production
- `next` : pre-release (versions `-next.x`)
- Feature branches : `feat/`, `fix/`, `docs/`, `chore/`

### 15.3 Versioning

- **SemVer strict**
- **Changesets** pour gérer les bumps
- Politique :
  - PATCH : bug fix sans changement d'API
  - MINOR : nouvelle prop, nouveau preset, nouveau layout, nouvelle locale
  - MAJOR : changement d'API publique (signature de prop, event renommé)
- Une bump de Tiptap interne **ne** déclenche **pas** de major
- Deprecations annoncées 2 minors avant suppression

---

## 16. Documentation

### 16.1 Site VitePress

**Structure :**
- `/` : landing avec demo live (StackBlitz embed)
- `/guide/getting-started` : install en 30s
- `/guide/presets` : choisir un preset
- `/guide/theming` : Tailwind + tokens CSS
- `/guide/uploads` : hook image upload
- `/guide/autosave` : config autosave
- `/guide/ssr` : Nuxt 3 setup
- `/guide/i18n` : locales custom
- `/guide/migration` : depuis Tiptap direct (et vice-versa)
- `/guide/when-not-to-use` : **page explicite** "utilisez Tiptap directement si…"
- `/api/component` : référence `<Editor>`
- `/api/composables` : référence composables
- `/api/types` : types publics
- `/recipes` : copy-paste examples (autosave Laravel, upload S3, dark mode toggle, etc.)
- `/playground` : live editor

### 16.2 Tutos vidéo

À produire après v1.0 :
1. "Intégrer un éditeur en 2 minutes"
2. "Upload d'image vers Laravel"
3. "Theming custom avec tokens CSS"
4. "Autosave dans une app Vue"

### 16.3 README

- Badges : npm version, downloads, bundle size, coverage, license
- Quickstart minimal
- Lien vers la doc
- Section "When NOT to use this package"
- Comparaison brève vs Tiptap direct

---

## 17. Qualité de code

- **Biome** pour lint + format (en un, configuration unique)
- **TypeScript strict** + `noUncheckedIndexedAccess`
- **Conventional commits** + commitlint en pre-commit (husky)
- **Lefthook** ou **husky** pour hooks git
- **PR template** + **issue templates**
- **CODEOWNERS** défini
- Review obligatoire avant merge sur main
- Squash merge uniquement
- Pas de merge si CI fail

---

## 18. Phases de développement

### Phase 0 — Setup (cible : 1 jour)
- Monorepo pnpm + turborepo
- Biome + TypeScript + Vitest + Playwright
- Vite library mode
- VitePress doc squelette
- GitHub Actions skeleton
- Changesets initialisé
- Playground Vue 3 + Vite

### Phase 1 — MVP (cible : 3-5 jours)
- Composant `<Editor>` avec preset `cms`
- Layout `top` uniquement
- Thème `light` uniquement
- Output HTML uniquement
- v-model fonctionnel
- Tokens CSS de base
- Tests unit + component minimaux
- Locale EN

### Phase 2 — Presets et layouts (cible : 3 jours)
- Presets `dashboard` et `comment`
- Layouts `bottom`, `floating`, `bubble`, `none`
- Thème `dark` et `system`
- Locale FR

### Phase 3 — Output et hooks (cible : 3 jours)
- Sérialiseurs JSON + Markdown
- Hook image upload + paste/drop
- Hook link validate
- Autosave

### Phase 4 — Qualité (cible : 3 jours)
- Coverage ≥ 85%
- Tests e2e Playwright cross-browser
- Tests a11y axe-core
- Storybook + visual regression
- Size-limit configuré

### Phase 5 — Documentation (cible : 2 jours)
- Doc VitePress complète
- Playground live
- README final
- Page "When NOT to use"

### Phase 6 — Release (cible : 1 jour)
- npm publish v1.0.0
- Announce blog post
- Tweet / social

**Total estimé : 16-18 jours de travail focus (avec discipline d'agents bien briefés).**

---

## 19. Critères d'acceptation v1.0

- [ ] `<Editor>` fonctionne pour les 3 presets
- [ ] 5 layouts implémentés et testés
- [ ] 3 thèmes (light/dark/system) fonctionnels
- [ ] HTML + JSON + Markdown round-trip OK
- [ ] v-model bidirectionnel
- [ ] Tous les events documentés émis correctement
- [ ] Hook image upload + autosave fonctionnels
- [ ] SSR fonctionne dans un projet Nuxt 3 test
- [ ] Coverage ≥ 85%
- [ ] Tous les tests e2e passent sur Chromium / Firefox / WebKit
- [ ] axe-core : 0 violation
- [ ] Bundle sizes respectent les budgets
- [ ] Doc VitePress déployée et accessible
- [ ] Playground live fonctionnel
- [ ] Aucun warning TS en mode strict
- [ ] Aucun import de type Tiptap dans l'API publique (vérifié par script CI)
- [ ] Package publié sur npm avec provenance

---

## 20. Risques & mitigations

| Risque | Impact | Mitigation |
|---|---|---|
| Tiptap v4 sort pendant le dev | Élevé | Pin sur v3.x strict, prévoir un sprint de migration en v2.0 du package |
| Edge cases contenteditable (Safari mobile, IME) | Moyen | Tests Playwright sur WebKit mobile, fixtures dédiées |
| Paste Word/GDocs imprévisible | Moyen | Fixtures de test exhaustives, sanitization stricte |
| Bundle size dérape | Moyen | size-limit en CI, échec automatique |
| Conflit Tailwind (classes user vs nôtres) | Faible | Préfixe `tw-` désactivable, doc dédiée |
| API publique mal conçue → breaking change rapide | Élevé | Phase 1 et 2 en `0.x` versions avant freeze d'API |
| Découplage Tiptap pas assez strict | Élevé | Script CI qui détecte les fuites de types Tiptap dans `dist/*.d.ts` |

---

## 21. Décisions à prendre avant Phase 0

- [ ] **Nom du package** (à valider, check npm + GitHub + domaine .dev)
- [ ] **Scope npm** (`@nom/editor` ou nom unique)
- [ ] **Licence** (MIT recommandée)
- [ ] **Org GitHub** (perso ou nouvelle org)
- [ ] **Hébergement doc** (Cloudflare Pages, Vercel, GitHub Pages)
- [ ] **Stratégie contribution** (open issues only, ou PR communautaires acceptées dès v1.0 ?)

---

*Fin du CDC. Ce document est versionnable et révisable à chaque phase. Toute modification après Phase 0 doit faire l'objet d'une PR sur ce fichier.*
