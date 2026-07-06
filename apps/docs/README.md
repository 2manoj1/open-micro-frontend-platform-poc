# PortaKit Docs

Official documentation site for PortaKit.

## Local Development

```bash
pnpm --filter @portakit/docs dev
```

Open:

```text
http://localhost:3002
```

## Build

```bash
pnpm --filter @portakit/docs build
```

## Deploy

Deploy `apps/docs` as its own Next.js project.

Suggested Vercel settings:

- Root directory: `apps/docs`
- Install command: `pnpm install --frozen-lockfile`
- Build command: `pnpm build`
- Output: Next.js default

The prototype applications remain examples. The SDK package documented here is `@portakit/core`.

