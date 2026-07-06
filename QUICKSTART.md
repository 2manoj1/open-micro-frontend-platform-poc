# Quick Start

Run the full PortaKit workspace locally.

## Prerequisites

- Node.js 22.7.5+ recommended for the full contributor toolchain
- pnpm 10+

The web shell can run on the current Next.js minimum, but the local MCP Inspector developer tool requires Node.js 22.7.5+.

## Install

```bash
pnpm install
```

## Start Dev Mode

For the guided demo runner:

```bash
pnpm demo
```

Choose `dev` when prompted. The CLI starts the website shell, example apps, and MCP Apps server, then runs local health checks.

For manual dev mode:

```bash
pnpm dev:all
```

The CLI first builds the workspace packages required by the shell, then starts example apps, waits for their dev endpoints, and starts the shell. This means a fresh clone only needs `pnpm install` followed by `pnpm dev:all`; no manual SDK build is required. Open the shell only after the final ready message prints. By default, the shell runs at:

```text
http://127.0.0.1:3001/dashboard
```

Example app ports:

- Customer: `http://127.0.0.1:5173`
- Billing: `http://127.0.0.1:5174`
- Analytics: `http://127.0.0.1:5175`
- Admin: `http://127.0.0.1:5176`
- AI Assistant: `http://127.0.0.1:5177`
- Vue Commerce: `http://127.0.0.1:5178`
- Angular Operations: `http://127.0.0.1:5179`
- Design System Contract: `http://127.0.0.1:5180`
- MCP Demo: `http://127.0.0.1:5181`

Check that every dev endpoint is responding:

```bash
pnpm dev:check
```

Maintainers can verify the fresh-clone path by clearing generated package output and caches, starting dev mode, and running the health check:

```bash
pnpm dev:check:fresh
```

Use the same environment variables for `pnpm dev:all` and `pnpm dev:check` when your machine needs different ports:

```bash
PORTAKIT_PORT_OFFSET=100 pnpm dev:all
PORTAKIT_PORT_OFFSET=100 pnpm dev:check
```

Or override individual services:

```bash
PORTAKIT_SHELL_PORT=3101 PORTAKIT_CUSTOMER_PORT=6173 pnpm dev:all
```

Supported port variables:

- `PORTAKIT_SHELL_PORT`
- `PORTAKIT_CUSTOMER_PORT`
- `PORTAKIT_BILLING_PORT`
- `PORTAKIT_ANALYTICS_PORT`
- `PORTAKIT_ADMIN_PORT`
- `PORTAKIT_AI_ASSISTANT_PORT`
- `PORTAKIT_VUE_COMMERCE_PORT`
- `PORTAKIT_ANGULAR_OPS_PORT`
- `PORTAKIT_DESIGN_SYSTEM_PORT`
- `PORTAKIT_MCP_DEMO_PORT`
- `PORTAKIT_DOCS_PORT`

To bind beyond localhost, use `PORTAKIT_DEV_HOST`; if that host is not browser-friendly, set `PORTAKIT_PUBLIC_HOST` for the printed URLs and shell origins:

```bash
PORTAKIT_DEV_HOST=0.0.0.0 PORTAKIT_PUBLIC_HOST=127.0.0.1 pnpm dev:all
```

Open the shell dashboard and launch any registered portable app.

If a remote app is still optimizing dependencies, `pnpm dev:all` waits before starting the shell so first-load routes do not show a temporary fallback that disappears after retry.

### Dev React Runtime Note

React example apps use Vite `resolve.dedupe` and `optimizeDeps.include` for `react` and `react-dom/client`.
Keep that config in new React examples. Without it, Vite dev mode can optimize multiple React module identities across the shell and remote app, which shows up as hook dispatcher errors such as `Cannot read properties of null (reading 'useState')`.

## Start Docs

```bash
pnpm docs:dev
```

Open `http://127.0.0.1:3002`.

## Test AI / MCPApps Mode

The shell is the website surface. The MCP Apps server is the AI-native surface that can be inspected with MCP Inspector.

Start the website shell and examples:

```bash
pnpm dev:all
```

In a second terminal, start the MCP Apps server:

```bash
pnpm mcp:apps:dev
```

In a third terminal, verify the local MCP endpoints:

```bash
pnpm mcp:check:local
```

Then launch the Inspector helper:

```bash
pnpm mcp:inspector
```

Open `http://localhost:6274`, choose `Streamable HTTP`, and connect to:

```text
http://127.0.0.1:8787/mcp
```

Host-specific local endpoints are also available:

- OpenAI / ChatGPT: `http://127.0.0.1:8787/mcp/openai`
- Claude: `http://127.0.0.1:8787/mcp/claude`
- Generic MCP: `http://127.0.0.1:8787/mcp`

## Start With Docker Compose

For the guided production demo:

```bash
pnpm demo --mode prod
```

Production demo mode uses Podman, validates local production URLs, then starts the Cloudflare tunnel for the `manojmukherjee.co.in` demo domains when `cloudflared` is configured.

Manual container mode:

```bash
pnpm docker:up
```

Podman users can run the same topology with:

```bash
pnpm podman:up
```

Open `http://localhost:3001`.

Docker Compose builds each micro app independently, serves built ESM assets through Vite preview, and configures the shell to load production-style entry files such as `/customer-app.js`.

Check a running local production stack:

```bash
pnpm prod:check:local
```

## Configure

Local defaults are centralized in `apps/shell/lib/platform-config.ts` and can be overridden with environment variables:

- `MICRO_APP_REGISTRY_URL`: remote registry endpoint for self-deployed teams.
- `MICRO_APP_LOCAL_APPS_ENABLED=false`: disable bundled local demo apps.
- `NEXT_PUBLIC_MICRO_APP_ERROR_ENDPOINT`: client runtime error logger, default `/api/micro-app-errors`.
- `NEXT_PUBLIC_*_APP_ORIGIN`: remote origins for each demo app.

The registry metadata includes MCPApps capabilities, event bus channels, and observability configuration per app.

## Communication Model

The shell can pass stable context during mount:

- auth/session
- tenant
- theme
- locale
- feature flags
- permissions
- shell origin

After mount, communication should be async and event-driven. The SDK uses browser `CustomEvent` today. The same event contract can later be bridged to BroadcastChannel, WebSocket, Redis, SNS/SQS, Kafka, or an API gateway.

Avoid direct imports between micro apps. Avoid shared mutable business state. Keep global state small and platform-owned.

## Verify

```bash
pnpm build
pnpm lint
pnpm sdk:validate
pnpm apps:audit
```

`pnpm build` builds the Next shell, docs site, SDK, design system, and Vite micro apps. `pnpm lint` runs TypeScript and syntax checks across the core packages.

Run `pnpm sdk:validate` after stopping `pnpm dev:all`. The SDK validation command cleans and rebuilds `@portakit/core/dist` before a dry-run npm pack, which can create transient dev-server module resolution errors if the shell is still watching the package.

## Key Files

- `apps/shell/lib/micro-apps.ts`: app registry metadata, ESM URLs, manifests, permissions, and component tags
- `apps/shell/app/dashboard/page.tsx`: registry dashboard
- `apps/shell/app/dashboard/[appName]/page.tsx`: Server Component route using Suspense
- `apps/shell/components/micro-app-island.tsx`: client-only runtime island
- `apps/shell/components/html-fragment-micro-app.tsx`: RSC HTML fragment renderer
- `apps/shell/components/iframe-micro-app.tsx`: iframe renderer for isolated apps
- `packages/platform-sdk/micro-app.ts`: framework-neutral loader SDK
- `packages/platform-sdk/registry.ts`: injectable registry SDK
- `apps/*/public/manifest.json`: deployable micro app manifest contract
- `apps/*/src/main.tsx`: Web Component registration
- `packages/platform-sdk/event-bus.ts`: CustomEvent-based platform event bus

## Add Another Micro App

1. Create a new Vite React app under `apps/your-app`.
2. Register a custom element in `src/main.tsx`.
3. Add `public/manifest.json`.
4. Add the app entry to `apps/shell/lib/micro-apps.ts`.
5. Add the package to `scripts/dev-all.mjs`, `scripts/check-dev.mjs`, and the root `build` filters if needed.

React, Vue, and Angular apps can either expose a Web Component or export a `mount(container, context)` function from their ESM entry.

Static, SSR, SSG, and ISR apps can be registered as `html-fragment` or `iframe` remotes. The included `knowledge` app demonstrates a static HTML fragment fetched and rendered through the shell's RSC path.

Micro app teams should import `defineMicroAppElement` from `@portakit/core/client`. Shell teams should use the registry and render contracts from `@portakit/core/shell` or `@portakit/core/next`.

Runtime failures are caught by the shell island fallback, emitted as `app:error`, and posted to the configured logger endpoint so the owning team can triage its remote independently.

## AI / MCPApps Mode

The AI Assistant app demonstrates MCPApps-style behavior:

- declares tools, resources, prompts, and event namespaces in registry metadata
- emits `mcp:tool-call-requested`
- emits `mcp:tool-call-completed`

In a normal web shell, apps can call their own BFF. In an AI host, a future adapter can provide context, data, and tool results through the same manifest and event contracts.
