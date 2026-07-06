# Agent Instructions

These instructions are for AI coding agents working in this repository.

## Project Priorities

- Security and privacy come first.
- Preserve browser-native, standards-first runtime contracts.
- Keep `@portakit/core` framework-neutral and small.
- Do not introduce shell-to-app build-time coupling.
- Prefer explicit manifests, async events, and typed SDK contracts.

## Before Editing

- Read the relevant package or app before changing it.
- Use existing patterns over new abstractions.
- Keep edits scoped to the task.
- Do not commit generated build output unless the maintainer explicitly asks.

## Validation

For SDK changes:

```bash
pnpm --filter @portakit/core validate
```

Run SDK validation after stopping dev servers because it cleans and rebuilds `@portakit/core/dist`.

For repo-wide changes:

```bash
pnpm apps:audit
pnpm lint
pnpm build
pnpm audit --prod
```

For dev-mode behavior:

```bash
pnpm demo --mode dev
pnpm dev:all
pnpm dev:check
```

For AI-native MCP Apps behavior:

```bash
pnpm mcp:apps:dev
pnpm mcp:check:local
pnpm mcp:inspector
```

For production demo behavior:

```bash
pnpm demo --mode prod
pnpm prod:check:local
pnpm mcp:check
```

## Security Notes

- Treat manifests, remote ESM, HTML fragments, iframes, MCP tools, resources, and prompts as trust boundaries.
- Do not log secrets, tokens, private prompts, or tenant data.
- Do not weaken CSP, origin validation, sandboxing, or registry validation without documenting the risk.
