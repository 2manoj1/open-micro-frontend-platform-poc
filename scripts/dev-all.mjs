#!/usr/bin/env node
import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:net'
import path from 'node:path'
import { devHost, docsUrl, formatPortOptions, serviceUrl, services, shellPublicEnv } from './dev-config.mjs'

const rootDir = process.cwd()
const binExtension = process.platform === 'win32' ? '.cmd' : ''
const nextBin = path.join(rootDir, 'node_modules', '.bin', `next${binExtension}`)
const viteBin = path.join(rootDir, 'node_modules', '.bin', `vite${binExtension}`)
const pnpmBin = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'

let stopping = false
let exitCode = 0
const children = new Set()

process.on('SIGINT', () => {
  console.log('\nStopping PortaKit dev servers...')
  stopAll()
})

process.on('SIGTERM', stopAll)

printBanner()
ensureWorkspaceBuild()
await assertPortsAvailable()

const remoteServices = services.filter((service) => service.runner !== 'next')
const shellService = services.find((service) => service.runner === 'next')

for (const service of remoteServices) {
  startService(service)
}

await waitForRemoteServices(remoteServices)

if (shellService) {
  startService(shellService)
  await waitForShell(shellService)
}

printReady()

function startService(service) {
  const env = {
    ...process.env,
    ...shellPublicEnv(),
    NEXT_PUBLIC_PLATFORM_SHELL_NAME: process.env.NEXT_PUBLIC_PLATFORM_SHELL_NAME ?? 'PortaKit',
  }
  if (!process.env.NO_COLOR) {
    env.FORCE_COLOR = '1'
  }

  const child = spawn(commandFor(service), argsFor(service), {
    cwd: path.join(rootDir, 'apps', service.appDir),
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  children.add(child)
  child.stdout.on('data', createLineWriter(service.name))
  child.stderr.on('data', createLineWriter(service.name))

  child.on('error', (error) => {
    exitCode = 1
    console.error(`[${service.name}] failed to start: ${error.message}`)
    stopAll()
  })

  child.on('exit', (code, signal) => {
    children.delete(child)
    if (!stopping && code !== 0) {
      exitCode = code ?? 1
      console.error(`[${service.name}] exited unexpectedly${signal ? ` (${signal})` : ` with code ${code}`}.`)
      stopAll()
    }

    if (children.size === 0) {
      process.exit(exitCode)
    }
  })
}

function printBanner() {
  const longestName = Math.max(...services.map((service) => service.name.length))

  console.log('')
  console.log('PortaKit dev mode')
  console.log('Build portable applications for Web and AI.')
  console.log('')
  console.log('Startup order:')
  console.log('  1. Build workspace packages required by the shell')
  console.log('  2. Start example apps')
  console.log('  3. Wait for example dev endpoints')
  console.log('  4. Start the shell')
  console.log('')
  console.log('Configured services:')
  for (const service of services) {
    console.log(`  ${service.name.padEnd(longestName)}  ${serviceUrl(service)}`)
  }
  console.log('')
  console.log('Optional docs site:')
  console.log(`  pnpm docs:dev  ->  ${docsUrl}`)
  console.log('')
  for (const line of formatPortOptions()) {
    console.log(line)
  }
  console.log('')
  console.log('Health check:')
  console.log('  pnpm dev:check')
  console.log('')
  console.log('The final shell URL prints after all examples are ready.')
  console.log('')
}

function ensureWorkspaceBuild() {
  console.log('Preparing workspace packages for dev...')
  const result = spawnSync(pnpmBin, ['--filter', '@portakit/design-system', '--filter', '@portakit/core', 'build'], {
    cwd: rootDir,
    env: process.env,
    stdio: 'inherit',
  })

  if (result.status !== 0) {
    console.error('')
    console.error('Workspace packages did not build. Fix the package error above, then retry pnpm dev:all.')
    process.exit(result.status ?? 1)
  }
  console.log('')
}

function printReady() {
  const shell = services.find((service) => service.runner === 'next')

  console.log('')
  console.log('PortaKit dev mode is ready.')
  if (shell) {
    console.log(`Open the shell: ${serviceUrl(shell)}`)
  }
  console.log('Press Ctrl+C to stop all dev servers.')
  console.log('')
}

function createLineWriter(name) {
  let pending = ''

  return (chunk) => {
    pending += chunk.toString()
    const lines = pending.split(/\r?\n/)
    pending = lines.pop() ?? ''

    for (const line of lines) {
      if (line.trim().length > 0) {
        console.log(`[${name}] ${line}`)
      }
    }
  }
}

async function assertPortsAvailable() {
  const occupied = []

  for (const service of services) {
    const available = await isPortAvailable(service.port)
    if (!available) {
      occupied.push(service)
    }
  }

  if (occupied.length === 0) {
    return
  }

  console.error('PortaKit dev mode cannot start because these documented ports are already in use:')
  for (const service of occupied) {
    console.error(`  ${service.name}: ${serviceUrl(service)}`)
  }
  console.error('')
  console.error('Stop the existing local stack, then retry:')
  console.error('  pnpm podman:down')
  console.error('  pnpm docker:down')
  console.error('')
  process.exit(1)
}

function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = createServer()

    server.once('error', () => resolve(false))
    server.once('listening', () => {
      server.close(() => resolve(true))
    })
    server.listen({ host: devHost, port })
  })
}

async function waitForRemoteServices(items) {
  console.log('Waiting for example apps...')

  for (const service of items) {
    await waitForEndpoint(service, '/manifest.json')
    await waitForEndpoint(service, '/@vite/client')
    if (service.devEntryPath) {
      await waitForEndpoint(service, service.devEntryPath)
    }
    console.log(`[${service.name}] dev endpoint ready`)
  }

  const settleMs = Number(process.env.PORTAKIT_DEV_READY_SETTLE_MS ?? 1_000)
  if (settleMs > 0) {
    await delay(settleMs)
  }
}

async function waitForShell(service) {
  console.log('Waiting for shell...')
  await waitForEndpoint(service, service.path ?? '/dashboard', (status) => status >= 200 && status < 500)
  console.log(`[${service.name}] dashboard ready`)
}

async function waitForEndpoint(service, endpointPath, ok = (status) => status >= 200 && status < 300) {
  const timeoutMs = Number(process.env.PORTAKIT_DEV_READY_TIMEOUT_MS ?? 30_000)
  const startedAt = Date.now()
  const url = serviceUrl(service, endpointPath)
  let lastError = ''

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url, { cache: 'no-store' })
      if (ok(response.status)) {
        return
      }
      lastError = `HTTP ${response.status}`
    } catch (error) {
      lastError = error instanceof Error ? error.message : 'request failed'
    }

    await delay(300)
  }

  console.error(`[${service.name}] did not become ready at ${url}: ${lastError}`)
  stopAll()
  process.exit(1)
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function commandFor(service) {
  return service.runner === 'next' ? nextBin : viteBin
}

function argsFor(service) {
  if (service.runner === 'next') {
    return ['dev', '--hostname', devHost, '--port', String(service.port)]
  }

  return ['--host', devHost, '--port', String(service.port), '--strictPort']
}

function stopAll() {
  if (stopping) {
    return
  }

  stopping = true
  for (const child of children) {
    child.kill('SIGTERM')
  }

  setTimeout(() => {
    for (const child of children) {
      child.kill('SIGKILL')
    }
  }, 5000).unref()
}
