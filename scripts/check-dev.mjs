#!/usr/bin/env node
import { serviceUrl, services } from './dev-config.mjs'

const endpoints = services.flatMap((service) => {
  if (service.runner === 'next') {
    return [
      {
        name: `${service.name} dashboard`,
        url: serviceUrl(service),
        ok: (status) => status >= 200 && status < 500,
      },
    ]
  }

  return [
    { name: `${service.name} manifest`, url: serviceUrl(service, '/manifest.json') },
    { name: `${service.name} Vite client`, url: serviceUrl(service, '/@vite/client') },
  ]
})

const timeoutMs = 5000
const longestName = Math.max(...endpoints.map((endpoint) => endpoint.name.length))
let failed = false

console.log('')
console.log('PortaKit dev health check')
console.log('')

for (const endpoint of endpoints) {
  const result = await checkEndpoint(endpoint)
  const label = endpoint.name.padEnd(longestName)

  if (result.ok) {
    console.log(`ok    ${label}  ${endpoint.url} (${result.status})`)
  } else {
    failed = true
    console.log(`fail  ${label}  ${endpoint.url} (${result.message})`)
  }
}

console.log('')

if (failed) {
  console.log('Start dev mode with `pnpm dev:all`, then run `pnpm dev:check` again.')
  process.exit(1)
}

console.log('All PortaKit dev endpoints responded.')

async function checkEndpoint(endpoint) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(endpoint.url, {
      cache: 'no-store',
      signal: controller.signal,
    })
    const isOk = endpoint.ok ? endpoint.ok(response.status) : response.ok
    return {
      ok: isOk,
      status: response.status,
      message: `HTTP ${response.status}`,
    }
  } catch (error) {
    return {
      ok: false,
      status: 0,
      message: error instanceof Error ? error.message : 'request failed',
    }
  } finally {
    clearTimeout(timeout)
  }
}
