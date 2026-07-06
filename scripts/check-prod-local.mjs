#!/usr/bin/env node
import { services } from './dev-config.mjs'

const base = process.env.PORTAKIT_PROD_LOCAL_BASE ?? 'http://127.0.0.1'
const checks = []
const remoteServices = services.filter((service) => service.runner === 'vite')
const shell = services.find((service) => service.runner === 'next')

if (shell) {
  await runCheck('Shell dashboard', () => assertHttpOk(serviceUrl(shell, '/dashboard')))
}

for (const service of remoteServices) {
  await runCheck(`${service.name} manifest`, () => assertHttpOk(serviceUrl(service, '/manifest.json')))
  await runCheck(`${service.name} ESM bundle`, () => assertHttpOk(serviceUrl(service, `/${service.id}-app.js`)))
  await runCheck(`${service.name} CSS bundle`, async () => {
    const response = await fetchWithTimeout(serviceUrl(service, `/${service.id}-app.css`))
    if (response.status === 404 && service.id === 'design-system') {
      throw new Error('design-system-app.css returned 404')
    }
    assert(response.ok, `${response.url} returned ${response.status}`)
  })
}

await runCheck('MCP healthz', async () => {
  const response = await fetchWithTimeout(`${base}:8787/healthz`)
  assert(response.ok, `${response.url} returned ${response.status}`)
  const body = await response.json()
  assert(body.ok === true, 'MCP healthz did not return ok=true')
})

await runCheck('MCP apps registry', async () => {
  const response = await fetchWithTimeout(`${base}:8787/apps`)
  assert(response.ok, `${response.url} returned ${response.status}`)
  const body = await response.json()
  assert(Array.isArray(body.apps) && body.apps.length >= 10, `expected at least 10 MCP apps, got ${body.apps?.length ?? 0}`)
})

for (const path of ['/mcp', '/mcp/openai', '/mcp/claude', '/mcp/chatgpt']) {
  await runCheck(`MCP initialize ${path}`, async () => {
    const response = await fetchWithTimeout(`${base}:8787${path}`, {
      method: 'POST',
      headers: {
        accept: 'application/json, text/event-stream',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-06-18',
          capabilities: {},
          clientInfo: { name: 'portakit-prod-local-check', version: '1.0.0' },
        },
      }),
    })
    assert(response.ok, `${response.url} returned ${response.status}`)
    const text = await response.text()
    assert(text.includes('"capabilities"') && text.includes('"serverInfo"'), 'initialize response missing MCP server data')
  })
}

const failed = checks.filter((check) => !check.ok)

for (const check of checks) {
  console.log(`${check.ok ? 'ok' : 'fail'} ${check.name}${check.detail ? ` - ${check.detail}` : ''}`)
}

if (failed.length > 0) {
  console.error(`\n${failed.length} production local check(s) failed.`)
  process.exit(1)
}

console.log('\nAll local production checks passed.')

async function runCheck(name, fn) {
  try {
    await fn()
    checks.push({ name, ok: true })
  } catch (error) {
    checks.push({ name, ok: false, detail: error.message })
  }
}

function serviceUrl(service, pathname) {
  return `${base}:${service.defaultPort}${pathname}`
}

async function assertHttpOk(url) {
  const response = await fetchWithTimeout(url)
  assert(response.ok, `${url} returned ${response.status}`)
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), Number(process.env.PORTAKIT_PROD_CHECK_TIMEOUT_MS ?? 10_000))
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timeout)
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message)
  }
}
