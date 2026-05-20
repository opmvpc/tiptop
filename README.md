# Tiptop

Drop-in Vue WYSIWYG editor with a stable, opinionated API over Tiptap.

## Status

Phase 0 setup is in progress. Public API and editor behavior are defined in [docs/CDC.md](docs/CDC.md).

## Development

```bash
pnpm install
pnpm dev
```

## Quality Gates

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm check:no-tiptap-leak
```
