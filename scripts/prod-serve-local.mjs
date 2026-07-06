#!/usr/bin/env node
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import path from 'node:path'
import { devHost, docsPort, services } from './dev-config.mjs'

const rootDir = process.cwd()
const binExtension = process.platform === 'win32' ? '.cmd' : ''
const nextBin = path.join(rootDir, 'node_modules', '.bin', `next${binExtension}`)
const viteBin = path.join(rootDir, 'node_modules', '.bin', `vite${binExtension}`)
const pnpmBin = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'

const publicOrigins = {
  customer: 'https://customer.manojmukherjee.co.in',
  billing: 'https://billing.manojmukherjee.co.in',
  analytics: 'https://analytics.manojmukherjee.co.in',
  admin: 'https://admin.manojmukherjee.co.in',
  'ai-assistant': 'https://portakit-demo.manojmukherjee.co.in',
  'vue-commerce': 'https://vue-commerce.manojmukherjee.co.in',
  'angular-ops': 'https://angular-ops.manojmukherjee.co.in',
  'design-system': 'https://design-system.manojmukherjee.co.in',
  'mcp-demo': 'https://mcp-demo.manojmukherjee.co.in',
}

let stopping = false
const children = new Set()

process.on('SIGINT', () => {
  console.log('\nStopping PortaKit production demo servers...')
  stopAll(0)
})
process.on('SIGTERM', () => stopAll(0))

printBanner()
await assertPortsAvailable()

for (const service of services.filter((item) => item.runner === 'vite')) {
  startVitePreview(service)
}

const shell = services.find((item) => item.runner === 'next')
if (shell) startNext(shell, 'shell')
startDocs()

await waitForProductionAssets()

startMcpServer()
await waitForUrl('MCP healthz', 'http://127.0.0.1:8787/healthz', (response) => response.ok)

printReady()
await new Promise(() => {})

function printBanner() {
  console.log('')
  console.log('PortaKit local production demo')
  console.log('')
  console.log('Serving built app bundles, shell, docs, and MCP server for Cloudflare tunnel testing.')
  console.log('')
}

function printReady() {
  console.log('')
  console.log('PortaKit local production demo is ready.')
  console.log('Local shell:  http://127.0.0.1:3001/dashboard')
  console.log('Local docs:   http://127.0.0.1:3002')
  console.log('Local MCP:    http://127.0.0.1:8787/mcp')
  console.log('Public shell: https://portakit-demo.manojmukherjee.co.in/dashboard')
  console.log('Public MCP:   https://portakit-demo.manojmukherjee.co.in/mcp')
  console.log('Public docs:  https://portakit-docs.manojmukherjee.co.in')
  console.log('Stop:         Ctrl+C')
  console.log('')
}

function startVitePreview(service) {
  spawnManaged(service.name, viteBin, ['preview', '--host', devHost, '--port', String(service.port), '--strictPort'], {
    cwd: path.join(rootDir, 'apps', service.appDir),
  })
}

function startNext(service, label) {
  spawnManaged(label === 'docs' ? 'Docs' : 'Shell', nextBin, ['start', '--hostname', devHost, '--port', String(service.port)], {
    cwd: path.join(rootDir, 'apps', service.appDir),
    env: productionPublicEnv(),
  })
}

function startDocs() {
  spawnManaged('Docs', nextBin, ['start', '--hostname', devHost, '--port', String(docsPort)], {
    cwd: path.join(rootDir, 'apps', 'docs'),
  })
}

function startMcpServer() {
  spawnManaged('MCP Apps', pnpmBin, ['--filter', '@portakit/mcp-apps-server', 'start'], {
    cwd: rootDir,
    env: {
      ...productionPublicEnv(),
      PORT: '8787',
      SHELL_ORIGIN: 'http://127.0.0.1:3001',
      PUBLIC_SHELL_ORIGIN: 'https://portakit-demo.manojmukherjee.co.in',
      PUBLIC_MCP_ORIGIN: 'https://portakit-demo.manojmukherjee.co.in',
      MCP_APPS_HOST_PROFILE: 'portable',
      MCP_APPS_ASSET_VERSION: process.env.MCP_APPS_ASSET_VERSION ?? '0.1.0-demo',
      MCP_APP_CUSTOMER_PUBLIC_ORIGIN: publicOrigins.customer,
      MCP_APP_BILLING_PUBLIC_ORIGIN: publicOrigins.billing,
      MCP_APP_ANALYTICS_PUBLIC_ORIGIN: publicOrigins.analytics,
      MCP_APP_ADMIN_PUBLIC_ORIGIN: publicOrigins.admin,
      MCP_APP_AI_ASSISTANT_PUBLIC_ORIGIN: publicOrigins['ai-assistant'],
      MCP_APP_VUE_COMMERCE_PUBLIC_ORIGIN: publicOrigins['vue-commerce'],
      MCP_APP_ANGULAR_OPS_PUBLIC_ORIGIN: publicOrigins['angular-ops'],
      MCP_APP_DESIGN_SYSTEM_PUBLIC_ORIGIN: publicOrigins['design-system'],
      MCP_APP_MCP_DEMO_PUBLIC_ORIGIN: publicOrigins['mcp-demo'],
    },
  })
}

function spawnManaged(name, command, args, options = {}) {
  const child = spawn(command, args, {
    cwd: options.cwd ?? rootDir,
    env: options.env ?? process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  children.add(child)
  child.stdout.on('data', createLineWriter(name))
  child.stderr.on('data', createLineWriter(name))

  child.on('error', (error) => {
    console.error(`[${name}] failed to start: ${error.message}`)
    stopAll(1)
  })

  child.on('exit', (code, signal) => {
    children.delete(child)
    if (!stopping && code !== 0) {
      console.error(`[${name}] exited${signal ? ` with ${signal}` : ` with code ${code}`}.`)
      stopAll(code ?? 1)
    }
  })
}

async function assertPortsAvailable() {
  const ports = [...services.map((service) => service.port), docsPort, 8787]
  const occupied = []
  for (const port of ports) {
    if (!(await isPortAvailable(port))) occupied.push(port)
  }
  if (occupied.length > 0) {
    console.error(`Production demo ports are in use: ${occupied.join(', ')}`)
    process.exit(1)
  }
}

async function waitForProductionAssets() {
  for (const service of services.filter((item) => item.runner === 'vite')) {
    await waitForUrl(`${service.name} manifest`, `http://127.0.0.1:${service.port}/manifest.json`)
    await waitForUrl(`${service.name} bundle`, `http://127.0.0.1:${service.port}/${service.id}-app.js`)
  }
  await waitForUrl('Shell dashboard', 'http://127.0.0.1:3001/dashboard', (response) => response.status >= 200 && response.status < 500)
  await waitForUrl('Docs home', 'http://127.0.0.1:3002')
}

async function waitForUrl(name, url, ok = (response) => response.ok) {
  const timeoutMs = Number(process.env.PORTAKIT_PROD_READY_TIMEOUT_MS ?? 45_000)
  const startedAt = Date.now()
  let lastError = ''
  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url, { cache: 'no-store' })
      if (ok(response)) return
      lastError = `HTTP ${response.status}`
    } catch (error) {
      lastError = error instanceof Error ? error.message : 'request failed'
    }
    await delay(500)
  }
  console.error(`${name} did not become ready at ${url}: ${lastError}`)
  stopAll(1)
}

function productionPublicEnv() {
  return {
    ...process.env,
    NODE_ENV: 'production',
    NEXT_PUBLIC_PLATFORM_SHELL_NAME: 'PortaKit',
    NEXT_PUBLIC_MICRO_APP_RUNTIME_MODE: 'bundled',
    NEXT_PUBLIC_MICRO_APP_VITE_REFRESH: 'false',
    NEXT_PUBLIC_CUSTOMER_APP_ORIGIN: publicOrigins.customer,
    NEXT_PUBLIC_BILLING_APP_ORIGIN: publicOrigins.billing,
    NEXT_PUBLIC_ANALYTICS_APP_ORIGIN: publicOrigins.analytics,
    NEXT_PUBLIC_ADMIN_APP_ORIGIN: publicOrigins.admin,
    NEXT_PUBLIC_AI_ASSISTANT_APP_ORIGIN: publicOrigins['ai-assistant'],
    NEXT_PUBLIC_VUE_COMMERCE_APP_ORIGIN: publicOrigins['vue-commerce'],
    NEXT_PUBLIC_ANGULAR_OPS_APP_ORIGIN: publicOrigins['angular-ops'],
    NEXT_PUBLIC_DESIGN_SYSTEM_APP_ORIGIN: publicOrigins['design-system'],
    NEXT_PUBLIC_MCP_DEMO_APP_ORIGIN: publicOrigins['mcp-demo'],
    NEXT_PUBLIC_CUSTOMER_APP_ENTRY_PATH: '/customer-app.js',
    NEXT_PUBLIC_BILLING_APP_ENTRY_PATH: '/billing-app.js',
    NEXT_PUBLIC_ANALYTICS_APP_ENTRY_PATH: '/analytics-app.js',
    NEXT_PUBLIC_ADMIN_APP_ENTRY_PATH: '/admin-app.js',
    NEXT_PUBLIC_AI_ASSISTANT_APP_ENTRY_PATH: '/ai-assistant-app.js',
    NEXT_PUBLIC_VUE_COMMERCE_APP_ENTRY_PATH: '/vue-commerce-app.js',
    NEXT_PUBLIC_ANGULAR_OPS_APP_ENTRY_PATH: '/angular-ops-app.js',
    NEXT_PUBLIC_DESIGN_SYSTEM_APP_ENTRY_PATH: '/design-system-app.js',
    NEXT_PUBLIC_MCP_DEMO_APP_ENTRY_PATH: '/mcp-demo-app.js',
    NEXT_PUBLIC_CUSTOMER_APP_STYLE_PATH: '/customer-app.css',
    NEXT_PUBLIC_BILLING_APP_STYLE_PATH: '/billing-app.css',
    NEXT_PUBLIC_ANALYTICS_APP_STYLE_PATH: '/analytics-app.css',
    NEXT_PUBLIC_ADMIN_APP_STYLE_PATH: '/admin-app.css',
    NEXT_PUBLIC_AI_ASSISTANT_APP_STYLE_PATH: '/ai-assistant-app.css',
    NEXT_PUBLIC_VUE_COMMERCE_APP_STYLE_PATH: '/vue-commerce-app.css',
    NEXT_PUBLIC_ANGULAR_OPS_APP_STYLE_PATH: '/angular-ops-app.css',
    NEXT_PUBLIC_DESIGN_SYSTEM_APP_STYLE_PATH: '/design-system-app.css',
    NEXT_PUBLIC_MCP_DEMO_APP_STYLE_PATH: '/mcp-demo-app.css',
  }
}

function createLineWriter(name) {
  let pending = ''
  return (chunk) => {
    pending += chunk.toString()
    const lines = pending.split(/\r?\n/)
    pending = lines.pop() ?? ''
    for (const line of lines) {
      if (line.trim()) console.log(`[${name}] ${line}`)
    }
  }
}

function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = createServer()
    server.once('error', () => resolve(false))
    server.once('listening', () => server.close(() => resolve(true)))
    server.listen({ host: devHost, port })
  })
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function stopAll(code) {
  if (stopping) return
  stopping = true
  for (const child of children) child.kill('SIGTERM')
  setTimeout(() => {
    for (const child of children) child.kill('SIGKILL')
    process.exit(code)
  }, 1_000)
}
