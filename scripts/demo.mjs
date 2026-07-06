#!/usr/bin/env node
import { spawn, spawnSync } from 'node:child_process'
import { createInterface } from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import path from 'node:path'
import { services, serviceUrl } from './dev-config.mjs'

const rootDir = process.cwd()
const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'
const children = new Set()
let stopping = false

process.on('SIGINT', () => {
  console.log('\nStopping PortaKit demo...')
  stopAll(0)
})

process.on('SIGTERM', () => stopAll(0))

const mode = await resolveMode()

try {
  if (mode === 'dev') {
    await startDevDemo()
  } else {
    await startProdDemo()
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  stopAll(1)
}

async function startDevDemo() {
  printDevIntro()

  const dev = spawnManaged(pnpm, ['dev:all'], { label: 'Dev', waitFor: 'PortaKit dev mode is ready.' })
  await dev.ready

  const mcp = spawnManaged(pnpm, ['mcp:apps:dev'], {
    label: 'MCP',
    waitFor: '[mcp-apps-server] registered apps',
  })
  await mcp.ready

  await runForeground(pnpm, ['dev:check'], 'dev health check')
  await runForeground(pnpm, ['mcp:check:local'], 'local MCP check')

  printDevReady()
  await waitForever()
}

async function startProdDemo() {
  printProdIntro()
  assertCommand('podman', 'Podman is required for production demo mode.')
  assertCommand('cloudflared', 'cloudflared is required to expose manojmukherjee.co.in demo domains.')

  await runForeground(pnpm, ['podman:up'], 'Podman production stack')
  await waitForLocalProduction()
  await runForeground(pnpm, ['prod:check:local'], 'local production check')

  const tunnel = spawnManaged(pnpm, ['mcp:tunnel'], {
    label: 'Cloudflare',
    waitFor: 'Registered tunnel connection',
    optionalReady: true,
  })

  await Promise.race([tunnel.ready, delay(12_000)])
  printProdReady()
  await waitForever()
}

function printDevIntro() {
  console.log('')
  console.log('PortaKit demo CLI')
  console.log('Mode: dev')
  console.log('')
  console.log('This starts:')
  console.log('  1. Vite example apps')
  console.log('  2. Next.js shell website')
  console.log('  3. MCP Apps server for AI-native testing')
  console.log('')
}

function printDevReady() {
  const shell = services.find((service) => service.runner === 'next')
  console.log('')
  console.log('Dev demo is ready.')
  if (shell) console.log(`Website shell: ${serviceUrl(shell)}`)
  console.log('MCP server:    http://127.0.0.1:8787/mcp')
  console.log('Inspector:     pnpm mcp:inspector')
  console.log('Stop:          Ctrl+C')
  console.log('')
}

function printProdIntro() {
  console.log('')
  console.log('PortaKit demo CLI')
  console.log('Mode: prod')
  console.log('')
  console.log('This starts the Podman production topology and exposes it through Cloudflare:')
  console.log('  Website shell: https://portakit-demo.manojmukherjee.co.in/dashboard')
  console.log('  MCP server:    https://portakit-demo.manojmukherjee.co.in/mcp')
  console.log('  Docs site:     https://portakit-docs.manojmukherjee.co.in')
  console.log('  MCP demo app:  https://mcp-demo.manojmukherjee.co.in')
  console.log('')
}

function printProdReady() {
  console.log('')
  console.log('Production demo stack is running.')
  console.log('Local shell:    http://127.0.0.1:3001/dashboard')
  console.log('Public shell:   https://portakit-demo.manojmukherjee.co.in/dashboard')
  console.log('Public MCP:     https://portakit-demo.manojmukherjee.co.in/mcp')
  console.log('Public docs:    https://portakit-docs.manojmukherjee.co.in')
  console.log('Public checks:  pnpm mcp:check')
  console.log('Logs:           pnpm podman:logs')
  console.log('Stop stack:     pnpm podman:down')
  console.log('Stop tunnel:    Ctrl+C in this terminal')
  console.log('')
}

async function resolveMode() {
  const explicit = readArg('mode') ?? process.env.PORTAKIT_DEMO_MODE
  if (explicit === 'dev' || explicit === 'prod') return explicit

  if (!process.stdin.isTTY) {
    return 'dev'
  }

  const rl = createInterface({ input, output })
  try {
    const answer = await rl.question('Start PortaKit demo in dev or prod mode? [dev/prod] ')
    const normalized = answer.trim().toLowerCase()
    return normalized === 'prod' || normalized === 'production' ? 'prod' : 'dev'
  } finally {
    rl.close()
  }
}

function readArg(name) {
  const prefix = `--${name}=`
  const direct = process.argv.find((arg) => arg.startsWith(prefix))
  if (direct) return direct.slice(prefix.length)
  const index = process.argv.indexOf(`--${name}`)
  if (index >= 0) return process.argv[index + 1]
  return undefined
}

function spawnManaged(command, args, options) {
  let ready = false
  let pending = ''
  let resolveReady
  let rejectReady
  const readyPromise = new Promise((resolve, reject) => {
    resolveReady = resolve
    rejectReady = reject
  })

  const child = spawn(command, args, {
    cwd: rootDir,
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  children.add(child)

  const write = (chunk, stream = process.stdout) => {
    const text = chunk.toString()
    pending += text
    stream.write(text)
    if (!ready && options.waitFor && pending.includes(options.waitFor)) {
      ready = true
      resolveReady()
    }
  }

  child.stdout.on('data', (chunk) => write(chunk))
  child.stderr.on('data', (chunk) => write(chunk, process.stderr))

  child.on('error', (error) => {
    if (!ready) rejectReady(error)
    console.error(`[${options.label}] failed to start: ${error.message}`)
    stopAll(1)
  })

  child.on('exit', (code, signal) => {
    children.delete(child)
    if (!ready && options.optionalReady) {
      ready = true
      resolveReady()
    } else if (!ready) {
      rejectReady(new Error(`${options.label} exited before ready`))
    }

    if (!stopping && code !== 0) {
      console.error(`[${options.label}] exited${signal ? ` with ${signal}` : ` with code ${code}`}.`)
      stopAll(code ?? 1)
    }
  })

  if (options.optionalReady) {
    delay(10_000).then(() => {
      if (!ready) {
        ready = true
        resolveReady()
      }
    })
  }

  return { child, ready: readyPromise }
}

function runForeground(command, args, label) {
  return new Promise((resolve, reject) => {
    console.log('')
    console.log(`Running ${label}...`)
    const child = spawn(command, args, {
      cwd: rootDir,
      env: process.env,
      stdio: 'inherit',
    })

    child.on('exit', (code) => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(`${label} failed with exit code ${code}`))
      }
    })
    child.on('error', reject)
  })
}

async function waitForLocalProduction() {
  const startedAt = Date.now()
  while (Date.now() - startedAt < 90_000) {
    try {
      const response = await fetch('http://127.0.0.1:3001/dashboard', { cache: 'no-store' })
      if (response.ok) return
    } catch {
      // Keep waiting for the detached Podman stack.
    }
    await delay(1_000)
  }
  throw new Error('Production shell did not become ready at http://127.0.0.1:3001/dashboard')
}

function assertCommand(command, message) {
  const result = spawnSync(command, ['--version'], { stdio: 'ignore' })
  if (result.status !== 0) {
    console.error(message)
    process.exit(1)
  }
}

function waitForever() {
  return new Promise(() => {})
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function stopAll(code = 0) {
  if (stopping) return
  stopping = true
  for (const child of children) {
    child.kill('SIGTERM')
  }
  setTimeout(() => {
    for (const child of children) {
      child.kill('SIGKILL')
    }
    process.exit(code)
  }, 1_000)
}
