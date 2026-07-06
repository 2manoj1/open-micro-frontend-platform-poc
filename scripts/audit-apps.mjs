#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { services } from './dev-config.mjs'

const rootDir = process.cwd()
const appServices = services.filter((service) => service.runner === 'vite')
const checks = []

for (const service of appServices) {
  auditApp(service)
}

const failed = checks.filter((check) => !check.ok)

for (const check of checks) {
  console.log(`${check.ok ? 'ok' : 'fail'} ${check.name}${check.detail ? ` - ${check.detail}` : ''}`)
}

if (failed.length > 0) {
  console.error(`\n${failed.length} app standard check(s) failed.`)
  process.exit(1)
}

console.log(`\nAll ${appServices.length} portable app standards checks passed.`)

function auditApp(service) {
  const appDir = path.join(rootDir, 'apps', service.appDir)
  const packagePath = path.join(appDir, 'package.json')
  const manifestPath = path.join(appDir, 'public', 'manifest.json')
  const viteConfigPath = path.join(appDir, 'vite.config.ts')
  const entryPath = path.join(appDir, service.devEntryPath.replace(/^\//, ''))

  check(`${service.name} package exists`, () => assertFile(packagePath))
  check(`${service.name} manifest exists`, () => assertFile(manifestPath))
  check(`${service.name} Vite config exists`, () => assertFile(viteConfigPath))
  check(`${service.name} source entry exists`, () => assertFile(entryPath))

  if (!existsSync(packagePath) || !existsSync(manifestPath) || !existsSync(viteConfigPath)) {
    return
  }

  const pkg = readJson(packagePath)
  const manifest = readJson(manifestPath)
  const viteConfig = readFileSync(viteConfigPath, 'utf8')

  check(`${service.name} package name`, () => {
    assert(pkg.name === `@portakit/${service.appDir}-app`, `expected @portakit/${service.appDir}-app, got ${pkg.name}`)
  })
  check(`${service.name} package scripts`, () => {
    for (const script of ['dev', 'build', 'preview']) {
      assert(typeof pkg.scripts?.[script] === 'string', `missing script ${script}`)
    }
  })
  check(`${service.name} package type`, () => {
    assert(pkg.type === 'module', 'package must be type=module')
  })
  check(`${service.name} SDK dependency`, () => {
    assert(pkg.dependencies?.['@portakit/core'] === 'workspace:*', 'must depend on @portakit/core workspace package')
  })
  check(`${service.name} manifest id`, () => {
    assert(manifest.id === service.id, `expected ${service.id}, got ${manifest.id}`)
  })
  check(`${service.name} manifest entry`, () => {
    assert(manifest.entry === service.devEntryPath, `expected ${service.devEntryPath}, got ${manifest.entry}`)
  })
  check(`${service.name} manifest runtime tag`, () => {
    const tag = manifest.componentTag ?? manifest.runtime?.tagName
    assert(typeof tag === 'string' && tag.startsWith('micro-') && tag.endsWith('-app'), 'missing micro app component tag')
  })
  check(`${service.name} production ESM filename`, () => {
    assert(viteConfig.includes(`fileName: () => '${service.id}-app.js'`), `expected ${service.id}-app.js`)
  })
  check(`${service.name} dev port`, () => {
    assert(viteConfig.includes(`port: ${service.defaultPort}`), `expected port ${service.defaultPort}`)
  })
  check(`${service.name} CORS and demo host`, () => {
    assert(viteConfig.includes('cors: true'), 'missing CORS for remote ESM loading')
    assert(viteConfig.includes("allowedHosts: ['.manojmukherjee.co.in']"), 'missing demo domain allowedHosts')
  })

  if (pkg.dependencies?.react) {
    check(`${service.name} React singleton guard`, () => {
      assert(viteConfig.includes("dedupe: ['react', 'react-dom']"), 'missing React dedupe')
      assert(viteConfig.includes("include: ['react', 'react-dom/client']"), 'missing React optimizeDeps include')
    })
  }
}

function check(name, fn) {
  try {
    fn()
    checks.push({ name, ok: true })
  } catch (error) {
    checks.push({ name, ok: false, detail: error.message })
  }
}

function assertFile(filePath) {
  assert(existsSync(filePath), `${path.relative(rootDir, filePath)} is missing`)
}

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'))
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message)
  }
}
