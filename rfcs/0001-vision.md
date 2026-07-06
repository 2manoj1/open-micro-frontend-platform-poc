# RFC 0001: 2030 Architecture Vision

- Status: Draft
- Created: 2026-07-06
- Owner: Manoj Mukherjee

## Summary

PortaKit defines portable application capabilities that can run in browser shells, standalone deployments, PWAs, enterprise portals, and AI-native hosts.

The project chooses manifest-first discovery, browser-native runtimes, framework-neutral contracts, async events, and explicit security boundaries over bundler-specific coupling.

## Goals

- Let independent teams ship application capabilities without rebuilding a central shell.
- Support React, Vue, Angular, Lit, vanilla Web Components, ESM modules, HTML fragments, RSC-compatible routes, and iframes.
- Make AI-native metadata a first-class part of the capability contract.
- Keep normal web usage and AI-host usage aligned through shared manifests, events, tools, resources, prompts, and permissions.
- Preserve shell ownership of auth, tenant, policy, routing, observability, and trust decisions.

## Non-Goals

- Replace every micro frontend framework.
- Require webpack Module Federation or any specific bundler.
- Force all applications to share one JavaScript framework runtime.
- Treat untrusted HTML or remote JavaScript as safe by default.

## Design Principles

1. **Manifest first**: the registry is the control plane.
2. **Browser native**: Web Components, ESM, CustomEvent, iframe, and HTML are durable contracts.
3. **Framework neutral**: the shell should not need to know the implementation framework.
4. **Runtime composition**: apps are discovered and mounted at runtime.
5. **Async communication**: events and tools beat direct imports for cross-team boundaries.
6. **Security explicitness**: every remote origin, manifest, iframe, tool, and prompt is a trust decision.
7. **AI native, web compatible**: the same capability should run in web shells and AI hosts.

## Proposed Architecture

PortaKit organizes a platform around:

- SDK: runtime helpers, registry validation, events, observability, MCP Apps helpers.
- Shell: host application that owns policy, routing, auth, tenant, and rendering surfaces.
- Registry: manifest source for capabilities, ownership, versions, permissions, and runtime metadata.
- Capability apps: independently deployed UI/runtime surfaces.
- Event fabric: browser events today; bridgeable to durable event systems later.
- AI host adapters: MCP Apps and WebMCP compatible bridges.

## Security and Privacy

Production hosts should:

- allowlist remote origins
- validate and optionally sign manifests
- enforce CSP and iframe sandboxing
- avoid logging secrets, tenant data, and private prompts
- require user confirmation for destructive tools
- keep auth and permission decisions shell-owned

## Compatibility

The `0.x` line may refine APIs. The project should document breaking changes in `CHANGELOG.md` and use RFCs for major runtime or manifest changes.

## Alternatives Considered

- **Webpack Module Federation first**: strong for shared build-time ecosystems, but not broad enough for AI hosts, HTML fragments, iframes, or framework-neutral runtime contracts.
- **Single framework shell**: simpler initially, but conflicts with independent teams and long-lived capability surfaces.
- **iframe-only**: safer for isolation, but too heavy for all app surfaces.

## Open Questions

- How should manifest signing and verification be standardized?
- Which runtime contracts must become stable before `1.0`?
- What should the first CLI own: scaffolding, validation, local registry, or all three?
