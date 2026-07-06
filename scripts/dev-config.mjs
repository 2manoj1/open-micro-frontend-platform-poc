const defaultHost = '127.0.0.1'

export const devHost = process.env.PORTAKIT_DEV_HOST ?? defaultHost
export const publicHost =
  process.env.PORTAKIT_PUBLIC_HOST ?? (devHost === '0.0.0.0' || devHost === '::' ? defaultHost : devHost)

const portOffset = readPortOffset()

export const services = [
  service('shell', 'Shell', 'shell', 'next', 3001, ['PORTAKIT_SHELL_PORT', 'SHELL_PORT'], undefined, '/dashboard'),
  service('customer', 'Customer', 'customer', 'vite', 5173, ['PORTAKIT_CUSTOMER_PORT'], 'NEXT_PUBLIC_CUSTOMER_APP_ORIGIN', '', '/src/main.tsx'),
  service('billing', 'Billing', 'billing', 'vite', 5174, ['PORTAKIT_BILLING_PORT'], 'NEXT_PUBLIC_BILLING_APP_ORIGIN', '', '/src/main.tsx'),
  service('analytics', 'Analytics', 'analytics', 'vite', 5175, ['PORTAKIT_ANALYTICS_PORT'], 'NEXT_PUBLIC_ANALYTICS_APP_ORIGIN', '', '/src/main.tsx'),
  service('admin', 'Admin', 'admin', 'vite', 5176, ['PORTAKIT_ADMIN_PORT'], 'NEXT_PUBLIC_ADMIN_APP_ORIGIN', '', '/src/main.tsx'),
  service(
    'ai-assistant',
    'AI Assistant',
    'ai-assistant',
    'vite',
    5177,
    ['PORTAKIT_AI_ASSISTANT_PORT'],
    'NEXT_PUBLIC_AI_ASSISTANT_APP_ORIGIN',
    '',
    '/src/main.tsx',
  ),
  service(
    'vue-commerce',
    'Vue Commerce',
    'vue-commerce',
    'vite',
    5178,
    ['PORTAKIT_VUE_COMMERCE_PORT'],
    'NEXT_PUBLIC_VUE_COMMERCE_APP_ORIGIN',
    '',
    '/src/main.ts',
  ),
  service(
    'angular-ops',
    'Angular Operations',
    'angular-ops',
    'vite',
    5179,
    ['PORTAKIT_ANGULAR_OPS_PORT'],
    'NEXT_PUBLIC_ANGULAR_OPS_APP_ORIGIN',
    '',
    '/src/main.ts',
  ),
  service(
    'design-system',
    'Design System',
    'design-system',
    'vite',
    5180,
    ['PORTAKIT_DESIGN_SYSTEM_PORT'],
    'NEXT_PUBLIC_DESIGN_SYSTEM_APP_ORIGIN',
    '',
    '/src/main.ts',
  ),
  service('mcp-demo', 'MCP Demo', 'mcp-demo', 'vite', 5181, ['PORTAKIT_MCP_DEMO_PORT'], 'NEXT_PUBLIC_MCP_DEMO_APP_ORIGIN', '', '/src/main.tsx'),
]

export const docsPort = readPort(['PORTAKIT_DOCS_PORT', 'DOCS_PORT', 'PORT'], 3002)
export const docsUrl = baseUrl(docsPort)

export function shellPublicEnv() {
  return Object.fromEntries(
    services
      .filter((item) => item.originEnv)
      .map((item) => [item.originEnv, baseUrl(item.port)]),
  )
}

export function serviceUrl(item, path = item.path ?? '') {
  return `${baseUrl(item.port)}${path}`
}

export function baseUrl(port) {
  return `http://${formatHost(publicHost)}:${port}`
}

export function formatPortOptions() {
  return [
    'Port options:',
    '  PORTAKIT_PORT_OFFSET=100 pnpm dev:all',
    '  PORTAKIT_SHELL_PORT=3101 PORTAKIT_CUSTOMER_PORT=6173 pnpm dev:all',
    '  PORTAKIT_DEV_HOST=0.0.0.0 PORTAKIT_PUBLIC_HOST=127.0.0.1 pnpm dev:all',
  ]
}

function service(id, name, appDir, runner, defaultPort, portEnv, originEnv, path = '', devEntryPath = '') {
  const explicitPort = readFirstPort(portEnv)
  const port = explicitPort ?? defaultPort + portOffset
  assertPort(`${name} port`, port)

  return {
    id,
    name,
    appDir,
    runner,
    defaultPort,
    port,
    portEnv,
    originEnv,
    path,
    devEntryPath,
  }
}

function readFirstPort(names) {
  for (const name of names) {
    if (process.env[name]) {
      return readPort([name], 0)
    }
  }

  return undefined
}

function readPort(names, fallback) {
  const name = names.find((key) => process.env[key])
  if (!name) {
    return fallback
  }

  const value = readInteger(process.env[name], Number.NaN)
  if (Number.isInteger(value) && value > 0 && value < 65536) {
    return value
  }

  console.error(`${name} must be a TCP port between 1 and 65535.`)
  process.exit(1)
}

function readPortOffset() {
  const name = 'PORTAKIT_PORT_OFFSET'
  const value = process.env[name]
  if (value === undefined || value === '') {
    return 0
  }

  const parsed = readInteger(value, Number.NaN)
  if (Number.isInteger(parsed)) {
    return parsed
  }

  console.error(`${name} must be an integer.`)
  process.exit(1)
}

function assertPort(label, port) {
  if (Number.isInteger(port) && port > 0 && port < 65536) {
    return
  }

  console.error(`${label} must resolve to a TCP port between 1 and 65535.`)
  process.exit(1)
}

function readInteger(value, fallback) {
  if (value === undefined || value === '') {
    return fallback
  }

  const parsed = Number(value)
  return Number.isInteger(parsed) ? parsed : fallback
}

function formatHost(host) {
  return host.includes(':') && !host.startsWith('[') ? `[${host}]` : host
}
