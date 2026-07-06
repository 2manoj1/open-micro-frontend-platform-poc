# Contributing to PortaKit

Thanks for helping make PortaKit useful, boringly reliable, and safe to adopt.

## Project Shape

This repository is a pnpm monorepo:

- `packages/platform-sdk`: publishable SDK package, `@portakit/core`
- `apps/shell`: Next.js showcase shell
- `apps/*`: example self-deployable micro apps
- `tools/*`: MCP and Playwright tooling
- `docs/*`: architecture notes and reviews

## Local Setup

```bash
pnpm install
pnpm lint
pnpm build
pnpm dev:all
```

Run the SDK publish check before changing public package behavior:

```bash
pnpm --filter @portakit/core validate
```

## Contribution Guidelines

- Keep SDK APIs small, framework-neutral, and standards-first.
- Prefer explicit manifests, async events, and browser-native contracts over bundler coupling.
- Preserve backwards compatibility within a minor line whenever possible.
- Add or update docs for public API changes.
- Add focused tests or validation steps for risky runtime behavior.
- Keep secrets, tenant data, tokens, and private endpoints out of examples and logs.

## Pull Request Checklist

- `pnpm lint` passes.
- `pnpm build` passes.
- `pnpm --filter @portakit/core validate` passes for SDK changes.
- Public API changes update `packages/platform-sdk/README.md`.
- Security-sensitive changes update `SECURITY.md` or production notes when needed.
- New user-facing behavior is covered by docs, examples, or screenshots.

## Commit and Release Notes

Use clear, conventional commit-style subjects when practical:

```text
fix(sdk): harden static asset path resolution
docs: add contributor workflow
feat(registry): support signed manifest metadata
```

For externally visible changes, add a short entry to `CHANGELOG.md`.

