# Roadmap

PortaKit is building toward a standards-first runtime for portable application capabilities across web shells and AI hosts.

## 0.1.x - Public Foundation

- Publish `@portakit/core` as an experimental SDK.
- Keep the monorepo easy to run with `pnpm dev:all` and `pnpm dev:check`.
- Stabilize the current Web Component, ESM module, HTML fragment, iframe, registry, event bus, observability, and MCP Apps helper APIs.
- Improve docs, examples, security guidance, and contributor onboarding.

## 0.2.x - Testable Runtime Contracts

- Add unit tests for registry validation, event bus behavior, runtime state, and error normalization.
- Add browser integration tests for Web Component, ESM module, HTML fragment, and iframe runtimes.
- Add manifest fixtures and schema documentation.
- Reduce shell/runtime coupling in examples.

## 0.3.x - AI-Native Capability Layer

- Harden MCP Apps and WebMCP adapters.
- Document tool, resource, prompt, permission, and event namespace contracts.
- Add AI host compatibility examples and test fixtures.
- Define safe defaults for host bridge permissions and user-confirmed actions.

## 0.4.x - Developer Experience

- Explore a CLI for app scaffolding, manifest validation, and local registry inspection.
- Add framework templates for React, Vue, Angular, Lit, vanilla Web Components, iframe, SSR/RSC fragments, and MCP Apps.
- Add richer docs search, API reference, and examples gallery.

## 1.0 - Stable Contracts

- Freeze the core manifest schema and runtime lifecycle contracts.
- Publish compatibility and deprecation policies.
- Provide automated migration guidance for breaking changes.
- Commit to semver stability for the public SDK.

This roadmap is directional. The project will prioritize security, interoperability, and contributor feedback over calendar-driven releases.
