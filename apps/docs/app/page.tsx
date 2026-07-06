import archImage from '../../../docs/assets/arch_mf.png'
import type { StaticImageData } from 'next/image'
import aiAssistantImage from '../../../docs/assets/examples/ai-assistant-capability.png'
import billingImage from '../../../docs/assets/examples/billing-capability.png'
import customerImage from '../../../docs/assets/examples/customer-capability.png'
import knowledgeImage from '../../../docs/assets/examples/knowledge-fragment.png'
import mcpDemoImage from '../../../docs/assets/examples/mcp-apps-demo.png'
import shellDashboardImage from '../../../docs/assets/examples/shell-dashboard.png'

const navItems = [
  ['start', 'Get Started'],
  ['install', 'Install'],
  ['capability', 'Build a Capability'],
  ['shell', 'Mount in a Shell'],
  ['registry', 'Registry'],
  ['runtimes', 'Runtimes'],
  ['ai', 'AI and MCP'],
  ['examples', 'Examples'],
  ['security', 'Security'],
  ['deploy', 'Deploy Docs'],
  ['api', 'API Reference'],
]

const installCommands = [
  ['npm', 'npm install @portakit/core'],
  ['pnpm', 'pnpm add @portakit/core'],
  ['yarn', 'yarn add @portakit/core'],
  ['bun', 'bun add @portakit/core'],
]

const entryPoints = [
  ['@portakit/core/client', 'Define portable capabilities and emit events.'],
  ['@portakit/core/shell', 'Mount capabilities and manage runtime state.'],
  ['@portakit/core/registry', 'Validate and resolve capability manifests.'],
  ['@portakit/core/mcp-app', 'Create MCP Apps resources and bridge host calls.'],
  ['@portakit/core/mcp-standard', 'Re-export the official MCP Apps SDK surface.'],
  ['@portakit/core/observability', 'Normalize runtime errors and logs.'],
]

const runtimes = [
  ['Web Component', 'Best default for React, Vue, Angular, Lit, Stencil, and platform custom elements.'],
  ['ESM Module', 'A remote module exports mount(container, context) for lightweight composition.'],
  ['HTML Fragment', 'Trusted static, SSR, SSG, ISR, or RSC-compatible markup fetched by the shell.'],
  ['iframe', 'A sandboxed boundary for untrusted, legacy, or full-document applications.'],
]

const examples = [
  ['React capability', 'apps/billing, apps/analytics, apps/admin'],
  ['Vue capability', 'apps/vue-commerce'],
  ['Angular capability', 'apps/angular-ops'],
  ['MCP Apps demo', 'apps/mcp-demo and tools/mcp-apps-server'],
  ['Next.js shell', 'apps/shell'],
  ['Official docs', 'apps/docs'],
]

type ExampleScreenshot = {
  title: string
  description: string
  image: StaticImageData
}

const exampleScreenshots: ExampleScreenshot[] = [
  {
    title: 'Shell dashboard',
    description: 'Manifest-driven runtime composition across every registered capability.',
    image: shellDashboardImage,
  },
  {
    title: 'Customer capability',
    description: 'A React app mounted through the SDK as an independently deployable surface.',
    image: customerImage,
  },
  {
    title: 'Billing capability',
    description: 'Domain UI loaded by the shell through the same runtime contract.',
    image: billingImage,
  },
  {
    title: 'AI Assistant',
    description: 'AI-native app surface with MCP Apps and browser-agent fallback paths.',
    image: aiAssistantImage,
  },
  {
    title: 'MCP Apps demo',
    description: 'Portable capability running as an MCP Apps resource for AI hosts.',
    image: mcpDemoImage,
  },
  {
    title: 'Knowledge fragment',
    description: 'Static HTML fragment rendered without a client framework runtime.',
    image: knowledgeImage,
  },
]

export default function DocsHome() {
  return (
    <main className="docsShell">
      <aside className="sidebar">
        <a className="brand" href="/">
          PortaKit
        </a>
        <p>Build portable applications for web and AI.</p>
        <nav aria-label="Docs navigation">
          {navItems.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
      </aside>

      <div className="content">
        <section className="hero">
          <div className="heroCopy">
            <p className="eyebrow">PortaKit v0.1</p>
            <h1>The open runtime for composable applications.</h1>
            <p className="lede">
              PortaKit is a small SDK for building self-deployable app capabilities that run in web shells, RSC routes, standalone deployments, browser agents, and MCP Apps-compatible AI hosts.
            </p>
            <div className="actions">
              <a href="#start">Start building</a>
              <a href="#api">View API</a>
            </div>
          </div>
          <div className="heroVisual" aria-label="PortaKit architecture map">
            <img src={archImage.src} alt="PortaKit architecture map" />
            <div className="visualLegend">
              <span>Shell</span>
              <span>Registry</span>
              <span>Event Fabric</span>
              <span>AI Hosts</span>
            </div>
          </div>
        </section>

        <DocSection id="start" eyebrow="Start here" title="Your first mental model">
          <p>
            A PortaKit application is a set of portable capabilities. Each capability ships its own UI and runtime assets. The shell discovers those capabilities through manifests, applies platform policy, and mounts the right runtime surface.
          </p>
          <div className="callout">
            The prototype apps in this repository are examples. The reusable product is the SDK published as <code>@portakit/core</code>.
          </div>
        </DocSection>

        <DocSection id="install" eyebrow="Install" title="Add the SDK to any app or shell">
          <div className="commandGrid">
            {installCommands.map(([tool, command]) => (
              <div className="command" key={tool}>
                <span>{tool}</span>
                <code>{command}</code>
              </div>
            ))}
          </div>
        </DocSection>

        <DocSection id="capability" eyebrow="Capability" title="Define a portable app capability">
          <p>
            A capability can be implemented by any frontend framework. The shell only needs the runtime manifest, custom element tag, and browser-native loading contract.
          </p>
          <CodeBlock>{`import { defineMicroAppElement, emitMicroAppEvent } from '@portakit/core/client'

defineMicroAppElement('orders-capability', {
  mount(host, context) {
    host.innerHTML = \`<strong>\${context.app.name}</strong>\`

    emitMicroAppEvent('orders:visible', context.app.id, {
      tenant: context.attributes?.['data-tenant'],
    })

    return () => host.replaceChildren()
  },
})`}</CodeBlock>
        </DocSection>

        <DocSection id="shell" eyebrow="Shell" title="Mount a capability in a host shell">
          <p>
            Shells own navigation, auth, tenant, theme, locale, feature flags, and policy. Capabilities own their domain UI and can be deployed independently.
          </p>
          <CodeBlock>{`import {
  createMicroAppRuntimeState,
  mountMicroApp,
  waitForMicroAppReady,
} from '@portakit/core/shell'

setRuntimeState(createMicroAppRuntimeState(app, 'loading-assets'))

await mountMicroApp(app, container, {
  shellOrigin: window.location.origin,
  attributes: {
    'data-theme': 'dark',
    'data-tenant': 'acme',
  },
})

setRuntimeState(createMicroAppRuntimeState(app, 'mounting'))
await waitForMicroAppReady(container)
setRuntimeState(createMicroAppRuntimeState(app, 'ready'))`}</CodeBlock>
        </DocSection>

        <DocSection id="registry" eyebrow="Registry" title="Use manifests as the control plane">
          <p>
            The registry is the contract between independent teams and the shell. It can start as JSON, then grow into a signed registry service with ownership, versioning, policies, and rollout metadata.
          </p>
          <CodeBlock>{`import { createMicroAppRegistry } from '@portakit/core/registry'

const registry = createMicroAppRegistry([
  {
    id: 'orders',
    name: 'Orders',
    description: 'Order operations surface',
    domain: 'commerce',
    icon: 'shopping-bag',
    accent: '#75a7ff',
    status: 'Preview',
    framework: 'react',
    rendering: ['csr'],
    entryUrl: 'https://orders.example.com/orders-app.js',
    manifestUrl: 'https://orders.example.com/manifest.json',
    runtime: { type: 'web-component', tagName: 'orders-capability' },
    version: '0.1.0',
    owner: 'commerce-platform',
    permissions: [],
  },
])`}</CodeBlock>
        </DocSection>

        <DocSection id="runtimes" eyebrow="Runtime surfaces" title="Choose the right delivery model">
          <div className="cardGrid">
            {runtimes.map(([title, text]) => (
              <article key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </DocSection>

        <DocSection id="ai" eyebrow="AI-native" title="Expose the same capability to AI hosts">
          <p>
            PortaKit wraps and re-exports the official MCP Apps SDK. Use the standard API directly through <code>@portakit/core/mcp-standard</code>, or use PortaKit helpers to generate resource HTML and connect runtime defaults.
          </p>
          <CodeBlock>{`import { createMcpAppHtml, createMcpAppResourceDescriptor } from '@portakit/core/mcp-app'

const descriptor = createMcpAppResourceDescriptor(app, {
  shellOrigin: 'https://app.example.com',
  resourceUrl: 'https://app.example.com/api/mcp/apps/orders/resource',
})

const html = createMcpAppHtml(app, {
  shellOrigin: 'https://app.example.com',
})`}</CodeBlock>
        </DocSection>

        <DocSection id="examples" eyebrow="Examples" title="Use this repository as the example suite">
          <div className="exampleGallery" aria-label="PortaKit example screenshots">
            {exampleScreenshots.map(({ title, description, image }) => (
              <figure key={title}>
                <img src={image.src} alt={`${title} screenshot`} />
                <figcaption>
                  <strong>{title}</strong>
                  <span>{description}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="table">
            {examples.map(([label, path]) => (
              <div key={label}>
                <strong>{label}</strong>
                <code>{path}</code>
              </div>
            ))}
          </div>
          <p>
            The examples are intentionally varied so adopters can see the SDK working across React, Vue, Angular, Next.js, Vite, Web Components, static fragments, and MCP Apps-style surfaces.
          </p>
        </DocSection>

        <DocSection id="security" eyebrow="Security" title="Treat every remote as a trust decision">
          <div className="checklist">
            <span>Allowlist remote origins before loading JavaScript or CSS.</span>
            <span>Enforce CSP for scripts, styles, connections, frames, and images.</span>
            <span>Prefer versioned, immutable, or hashed remote asset URLs.</span>
            <span>Validate registry payloads and event payloads at platform boundaries.</span>
            <span>Use iframe runtime for untrusted or legacy full-document capabilities.</span>
            <span>Require user confirmation for destructive MCP and WebMCP tools.</span>
          </div>
        </DocSection>

        <DocSection id="deploy" eyebrow="Docs deploy" title="Deploy the official docs site">
          <p>
            The docs site is a standalone Next.js app at <code>apps/docs</code>. Deploy it as its own Vercel project or any host that supports Next.js.
          </p>
          <CodeBlock>{`pnpm install --frozen-lockfile
pnpm --filter @portakit/docs build
pnpm --filter @portakit/docs start`}</CodeBlock>
          <div className="callout">
            Suggested Vercel settings: root directory <code>apps/docs</code>, build command <code>pnpm build</code>, output handled by Next.js.
          </div>
        </DocSection>

        <DocSection id="api" eyebrow="Reference" title="SDK entry points">
          <div className="table">
            {entryPoints.map(([entry, description]) => (
              <div key={entry}>
                <code>{entry}</code>
                <span>{description}</span>
              </div>
            ))}
          </div>
        </DocSection>
      </div>
    </main>
  )
}

function DocSection({
  id,
  eyebrow,
  title,
  children,
}: Readonly<{
  id: string
  eyebrow: string
  title: string
  children: React.ReactNode
}>) {
  return (
    <section id={id} className="docSection">
      <div className="sectionIntro">
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <div className="sectionBody">{children}</div>
    </section>
  )
}

function CodeBlock({ children }: Readonly<{ children: string }>) {
  return (
    <pre>
      <code>{children}</code>
    </pre>
  )
}
