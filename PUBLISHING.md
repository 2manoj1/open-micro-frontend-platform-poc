# Publishing Plan

The SDK is structurally ready to publish, but treat the first public release as an experimental MVP.

## Current Package

- Package: `@portakit/core`
- Source: `packages/platform-sdk`
- Output: `dist`
- Format: ESM
- Types: TypeScript declarations
- License: MIT

## Prepublish Checklist

1. Confirm npm scope ownership for `@portakit`.
2. Confirm `author`, `repository`, `bugs`, and `homepage` in `packages/platform-sdk/package.json`.
3. Confirm CI passes for `pnpm lint`, `pnpm build`, `pnpm audit --prod`, and `pnpm --filter @portakit/core validate`.
4. Review `SECURITY.md` for allowed origins, CSP, trusted HTML fragments, signed manifests, and disclosure process.
5. Confirm `CHANGELOG.md` has the release date and public-facing summary.
6. Run `pnpm --filter @portakit/core validate`.
7. Publish with provenance when possible:

```bash
pnpm --filter @portakit/core publish --access public --provenance
```

For CI releases, prefer npm trusted publishing after the package scope is configured.

## Post-0.1 Hardening

- Add unit tests for registry resolution, event bus behavior, and error reporting.
- Add browser integration tests for Web Component, ESM module, HTML fragment, and iframe remotes.
- Add bundle-size tracking for example apps and the SDK.
- Add signed manifest examples and stricter production CSP recipes.

## Local Validation

```bash
pnpm --filter @portakit/core validate
```

This type-checks the SDK, builds `dist`, and runs `pnpm pack --dry-run` with the package `prepack` hook.

## Suggested Release Channels

- `0.1.x`: first prototype feedback and architecture validation.
- `0.2.x`: API cleanup, examples, and tests.
- `0.3.x`: MCPApps adapter experiments.
- `1.0.0`: stable manifest schema and runtime contracts.

## Package Positioning

Short description:

> Browser-native runtime SDK for portable app capabilities.

Long description:

> A standards-first SDK for manifest-driven runtime composition across Next.js shells, Web Components, ESM remotes, HTML fragments, iframes, async events, observability, and MCP Apps-style capability metadata.
