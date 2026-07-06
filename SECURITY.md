# Security Policy

Security and privacy are top priorities for PortaKit.

## Supported Versions

PortaKit is currently in the `0.x` experimental line. Security fixes target the latest published `0.x` release and the `main` branch.

## Reporting a Vulnerability

Please do not open public GitHub issues for suspected vulnerabilities.

Report security issues by emailing the maintainer listed in `package.json`, or by using GitHub private vulnerability reporting if it is enabled for the repository.

Include:

- affected package or app
- version, commit, or branch
- reproduction steps
- impact and affected data boundaries
- any suggested remediation

We aim to acknowledge reports within 72 hours and will coordinate disclosure timing for confirmed issues.

## Security Boundaries

PortaKit loads independently deployed browser code. Treat every remote app, manifest, HTML fragment, iframe, tool, resource, and prompt as a trust decision.

Recommended production controls:

- allowlist remote app origins before importing ESM or loading styles
- use CSP for script, style, connect, frame, and image sources
- prefer immutable, versioned, or hashed remote asset URLs
- sign or integrity-check manifests where practical
- sandbox untrusted apps with `iframe` runtime
- validate registry and event payloads at platform boundaries
- require user confirmation for destructive MCP/WebMCP tools
- keep auth, tenant, permissions, feature flags, and policy shell-owned
- avoid logging secrets, tokens, prompt contents, or tenant data by default

## Dependency Hygiene

Before publishing or deploying:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm build
pnpm --filter @portakit/core validate
pnpm audit
```

`pnpm audit` can produce ecosystem noise, so triage findings by exploitability, runtime reachability, and whether the affected dependency ships in `@portakit/core`.

