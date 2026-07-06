#!/usr/bin/env node
import { spawn } from 'node:child_process'
import path from 'node:path'
import { devHost, docsPort, docsUrl } from './dev-config.mjs'

const rootDir = process.cwd()
const binExtension = process.platform === 'win32' ? '.cmd' : ''
const nextBin = path.join(rootDir, 'node_modules', '.bin', `next${binExtension}`)

console.log('')
console.log('PortaKit docs dev mode')
console.log(`Open docs: ${docsUrl}`)
console.log('')

const child = spawn(nextBin, ['dev', '--hostname', devHost, '--port', String(docsPort)], {
  cwd: path.join(rootDir, 'apps', 'docs'),
  env: process.env,
  stdio: 'inherit',
})

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
    return
  }

  process.exit(code ?? 0)
})
