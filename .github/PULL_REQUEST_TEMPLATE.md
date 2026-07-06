## Summary

What changed and why?

## Validation

- [ ] `pnpm lint`
- [ ] `pnpm build`
- [ ] `pnpm --filter @portakit/core validate` for SDK changes
- [ ] `pnpm dev:check:fresh` for shell, app runtime, or CLI changes
- [ ] `pnpm e2e:screenshots` for UI, docs screenshot, or demo flow changes
- [ ] `pnpm audit --prod`

## Security and Privacy

- [ ] This change does not log secrets, tokens, private prompts, or tenant data.
- [ ] New remote loading, iframe, manifest, MCP, or WebMCP behavior documents its trust boundary.

## Documentation

- [ ] Public API or behavior changes update docs.
- [ ] New or changed screenshots live under `docs/assets/examples/` or app-owned public assets.
- [ ] Externally visible changes update `CHANGELOG.md`.
