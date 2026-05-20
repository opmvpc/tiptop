# Contributing

Read [docs/AGENTS.md](docs/AGENTS.md) before making code changes.

## Workflow

1. Pick the next open ticket from [docs/PLANNING.md](docs/PLANNING.md).
2. Keep changes scoped to the current phase.
3. Run the quality gates before opening a PR.
4. Update [docs/JOURNAL.md](docs/JOURNAL.md) and [docs/PLANNING.md](docs/PLANNING.md).

## Commands

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm check:no-tiptap-leak
```
