# PortaKit Documentation Index

PortaKit is the open runtime for composable applications. Use this index when you want the fastest path into the repo.

## Start Here

- [README.md](./README.md): project overview and architecture
- [QUICKSTART.md](./QUICKSTART.md): fresh-clone local setup
- [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md): MVP status and architecture proof points
- [VISION.md](./VISION.md): long-term direction
- [SECURITY.md](./SECURITY.md): vulnerability reporting and trust model

## Contributor Docs

- [CONTRIBUTING.md](./CONTRIBUTING.md): contribution workflow
- [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md): community expectations
- [GOVERNANCE.md](./GOVERNANCE.md): maintainer model
- [ROADMAP.md](./ROADMAP.md): planned work
- [SUPPORT.md](./SUPPORT.md): where to ask for help

## Runtime And AI Docs

- [AI_USE_CASES.md](./AI_USE_CASES.md): AI-native capability scenarios
- [MCP_APPS_CHATGPT.md](./MCP_APPS_CHATGPT.md): ChatGPT and MCP Apps testing
- [docs/MCP_TESTING.md](./docs/MCP_TESTING.md): local and cloud MCP verification
- [DEPLOYMENT.md](./DEPLOYMENT.md): local production and Cloudflare tunnel setup

## Repository Map

```text
apps/
  shell/          Next.js shell and dashboard
  docs/           official documentation site
  customer/       React capability example
  billing/        React capability example
  analytics/      React capability example
  admin/          React capability example
  ai-assistant/   AI-native capability example
  vue-commerce/   Vue capability example
  angular-ops/    Angular capability example
  mcp-demo/       MCP Apps capability example

packages/
  platform-sdk/   publishable @portakit/core SDK
  design-system/  platform design tokens and contract

tools/
  mcp-apps-server/  MCP Apps server
  platform-e2e/     Playwright checks and generated artifacts

docs/
  assets/        architecture and curated docs images
  architecture/  future architecture docs
  adr/           future architecture decision records

rfcs/
  0001-vision.md
```

## Essential Commands

```bash
pnpm install
pnpm dev:all
pnpm dev:check
pnpm dev:check:fresh
pnpm lint
pnpm build
```

For AI-native local testing:

```bash
pnpm dev:all
pnpm mcp:apps:dev
pnpm mcp:check:local
pnpm mcp:inspector
```

## Production Demo

```bash
pnpm prod:serve:local
pnpm prod:check:local
pnpm mcp:check
```

Public demo endpoints currently use:

- `https://portakit-demo.manojmukherjee.co.in`
- `https://portakit-docs.manojmukherjee.co.in`

## Notes

Generated outputs are intentionally ignored and should not be committed:

- `dist/`
- `.next/`
- `.vite/`
- `node_modules/`
- Playwright screenshots, reports, and test results
