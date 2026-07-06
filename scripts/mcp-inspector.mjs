#!/usr/bin/env node
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const binName = process.platform === "win32" ? "mcp-inspector.cmd" : "mcp-inspector";
const inspectorBin = path.join(rootDir, "node_modules", ".bin", binName);

const clientPort = process.env.CLIENT_PORT ?? "6274";
const proxyPort = process.env.SERVER_PORT ?? "6277";
const mcpOrigin = process.env.PORTAKIT_MCP_ORIGIN ?? "http://127.0.0.1:8787";
const shellOrigin = process.env.PORTAKIT_SHELL_ORIGIN ?? "http://127.0.0.1:3001";
const mcpDemoOrigin = process.env.PORTAKIT_MCP_DEMO_ORIGIN ?? "http://127.0.0.1:5181";

console.log(`
PortaKit MCP Inspector

Before connecting:
  1. Start the website shell and example apps:
     pnpm dev:all
  2. Start the AI-native MCP Apps server:
     PORTAKIT_SHELL_ORIGIN=${shellOrigin} PORTAKIT_MCP_DEMO_ORIGIN=${mcpDemoOrigin} pnpm mcp:apps:dev
  3. Verify the local MCP server:
     pnpm mcp:check:local

Inspector UI:
  http://localhost:${clientPort}

Use this connection in the Inspector:
  Transport: Streamable HTTP
  URL: ${mcpOrigin}/mcp

Host-specific local endpoints:
  OpenAI / ChatGPT: ${mcpOrigin}/mcp/openai
  Claude:          ${mcpOrigin}/mcp/claude
  Generic:         ${mcpOrigin}/mcp

Ports:
  Inspector client: ${clientPort}
  Inspector proxy:  ${proxyPort}
`);

if (!existsSync(inspectorBin)) {
  console.error("Could not find local mcp-inspector binary. Run `pnpm install` first.");
  process.exit(1);
}

const child = spawn(inspectorBin, process.argv.slice(2), {
  cwd: rootDir,
  env: process.env,
  stdio: "inherit",
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 0);
});
