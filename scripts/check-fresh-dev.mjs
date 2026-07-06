#!/usr/bin/env node
import { spawn, spawnSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import path from 'node:path'

const rootDir = process.cwd()
const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'
const cleanupTargets = [
  'packages/platform-sdk/dist',
  'packages/design-system/dist',
  'apps/shell/.next',
  'node_modules/.vite',
]

for (const target of cleanupTargets) {
  rmSync(path.join(rootDir, target), { force: true, recursive: true })
}

const appDirs = [
  'admin',
  'ai-assistant',
  'analytics',
  'angular-ops',
  'billing',
  'customer',
  'design-system',
  'mcp-demo',
  'vue-commerce',
]

for (const appDir of appDirs) {
  rmSync(path.join(rootDir, 'apps', appDir, 'node_modules', '.vite'), { force: true, recursive: true })
}

const child = spawn(pnpm, ['dev:all'], {
  cwd: rootDir,
  env: {
    ...process.env,
    PORTAKIT_DEV_READY_SETTLE_MS: process.env.PORTAKIT_DEV_READY_SETTLE_MS ?? '0',
  },
  stdio: ['ignore', 'pipe', 'pipe'],
})

let settled = false
let output = ''
const timeout = setTimeout(() => finish(1, 'Timed out waiting for pnpm dev:all to become ready.'), 90_000)

child.stdout.on('data', onData)
child.stderr.on('data', onData)

child.on('exit', (code) => {
  if (!settled) {
    finish(code ?? 1, `pnpm dev:all exited before ready with code ${code}.`)
  }
})

function onData(chunk) {
  const text = chunk.toString()
  output += text
  process.stdout.write(text)

  if (text.includes('PortaKit dev mode is ready.')) {
    const result = spawnSync(pnpm, ['dev:check'], {
      cwd: rootDir,
      env: process.env,
      stdio: 'inherit',
    })
    finish(result.status ?? 1)
  }
}

function finish(code, message) {
  if (settled) return
  settled = true
  clearTimeout(timeout)

  if (message) {
    console.error(message)
  }
  if (code !== 0 && output) {
    console.error('\nFresh dev check failed. Review the dev server output above.')
  }

  child.kill('SIGTERM')
  setTimeout(() => child.kill('SIGKILL'), 5_000).unref()
  process.exit(code)
}
