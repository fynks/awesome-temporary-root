import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { withPwa } from '@vite-pwa/vitepress'
import { defineConfig, type DefaultTheme, type HeadConfig } from 'vitepress'
import llmstxt, { copyOrDownloadAsMarkdownButtons } from 'vitepress-plugin-llms'

const site = {
  title: 'Awesome Temporary Root',
  description:
    'Temporary-root hardware reports, kernel loaders, late-load modules, setup, and safety guidance for locked Android bootloaders.',
  hostname: 'https://awesome-temporary-root.pages.dev',
  themeColor: '#0f766e',
  // The social card doubles as the wide PWA screenshot.
  socialImage: { path: '/images/og-card.jpg', width: 1200, height: 630 },
  shortName: 'Temp Root',
} as const

const canonicalUrl = (page: string): string => {
  const path = page.replace(/\.(html|md)$/, '')
  const isIndex = path === 'index' || path.endsWith('/index')
  const cleanPath = isIndex ? path.replace(/(?:^|\/)index$/, '') : path
  const url = `${site.hostname}/${cleanPath}`
  return isIndex && cleanPath ? `${url}/` : url
}

const modifiedCache = new Map<string, string>()

/** Last git commit date for a page, so schema dates only change with content. */
const pageModified = (page: string): string => {
  const cached = modifiedCache.get(page)
  if (cached) return cached
  const root = resolve(import.meta.dirname, '../..')
  let date = ''
  try {
    date = execFileSync('git', ['log', '-1', '--format=%cs', '--', resolve(import.meta.dirname, '..', page)], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    // No git (a tarball or a shallow container): fall back to today's date.
  }
  const value = date || new Date().toISOString().slice(0, 10)
  modifiedCache.set(page, value)
  return value
}

/** Device pages: brand label and page path, shared by nav, sidebar and llms. */
const BRANDS = [
  ['Samsung Galaxy', 'samsung'],
  ['Google Pixel', 'pixel'],
  ['OnePlus', 'oneplus'],
  ['OPPO', 'oppo'],
  ['Realme', 'realme'],
  ['vivo and iQOO', 'vivo'],
  ['Xiaomi and Redmi', 'xiaomi'],
  ['ASUS', 'asus'],
  ['Nothing', 'nothing'],
  ['Honor', 'honor'],
  ['HMD and Nokia', 'nokia'],
  ['Amazon, NVIDIA, Meta, Meizu, Rokid, and TCL', 'other'],
  ['Other Brands', 'other-brands'],
] as const

/** `rel="icon"` / touch-icon links, in browser priority order. */
const FAVICONS: HeadConfig[] = [
  ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
  ['link', { rel: 'icon', href: '/favicon.ico', sizes: 'any' }],
  ['link', { rel: 'icon', href: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' }],
  ['link', { rel: 'icon', href: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' }],
  ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
  ['link', { rel: 'mask-icon', href: '/safari-pinned-tab.svg', color: '#0f766e' }],
]

/** A `<meta name=… content=…>` head entry, plus any extra attributes. */
const meta = (name: string, content: string, extra: Record<string, string> = {}): HeadConfig =>
  ['meta', { ...extra, name, content }]

/** A `<meta property=… content=…>` head entry (Open Graph). */
const property = (name: string, content: string): HeadConfig =>
  ['meta', { property: name, content }]

/**
 * Open Graph (`property=`) and Twitter (`name=`) cards for one page. Both
 * families describe the same page, so they share one field list.
 */
const socialMeta = (title: string, description: string, url: string, image: string): HeadConfig[] => {
  const alt = `${site.title} social card`
  const width = String(site.socialImage.width)
  const height = String(site.socialImage.height)
  return [
    property('og:type', 'website'),
    property('og:site_name', site.title),
    property('og:url', url),
    property('og:title', title),
    property('og:description', description),
    property('og:image', image),
    property('og:image:alt', alt),
    property('og:image:width', width),
    property('og:image:height', height),
    meta('twitter:card', 'summary_large_image'),
    meta('twitter:title', title),
    meta('twitter:description', description),
    meta('twitter:image', image),
    meta('twitter:image:alt', alt),
  ]
}

/** One manifest icon; `purpose` is only written where a launcher needs it. */
const icon = (src: string, size: number, purpose?: 'maskable' | 'monochrome') =>
  ({ src, sizes: `${size}x${size}`, type: 'image/png', ...(purpose && { purpose }) })

const ICONS = [
  { ...icon('/pwa-192x192.png', 192), purpose: 'any' },
  { ...icon('/pwa-512x512.png', 512), purpose: 'any' },
  icon('/maskable-192x192.png', 192, 'maskable'),
  icon('/maskable-512x512.png', 512, 'maskable'),
  icon('/pwa-monochrome-512x512.png', 512, 'monochrome'),
]

const SHORTCUTS = [
  { name: 'Find device', short_name: 'Devices', url: '/devices/', description: 'Search temporary-root device reports.' },
  { name: 'Complete guide', short_name: 'Guide', url: '/guide', description: 'Temporary-root basics, safety and quick start.' },
  { name: 'Vulnerabilities', short_name: 'CVEs', url: '/vulnerabilities', description: 'Methods and vulnerability research.' },
].map(shortcut => ({ ...shortcut, icons: [icon('/pwa-192x192.png', 192)] }))

const brandItems = (prefix = '') => BRANDS.map(([text, slug]) => ({ text, link: `${prefix}/devices/${slug}` }))
const deviceSidebarItems = [{ text: 'All Brands and Statuses', link: '/devices/' }, ...brandItems()]

/** Guide sections, as anchor links on the generated guide page. */
const GUIDE = [
  ['What Is Temporary Root?', 'what-is-temporary-root'],
  ['Tools and Managers', 'tools-and-managers'],
  ['Firmware and Recovery', 'firmware-and-recovery-resources'],
  ['Research Resources', 'research-resources'],
  ['Quick Start', 'quick-start'],
  ['Troubleshooting and FAQ', 'troubleshooting-and-faq'],
  ['Contributing and Disclaimer', 'contributing-and-disclaimer'],
  ['Sources', 'sources'],
] as const

const guideItems = (prefix = '') => GUIDE.map(([text, id]) => ({ text, link: `${prefix}/guide#${id}` }))
const guideSections = guideItems()


const overview = [
  { text: 'Home', link: '/' },
  { text: 'Complete Guide', link: '/guide' },
  { text: 'Vulnerabilities', link: '/vulnerabilities' },
  { text: 'Modules and Apps', link: '/modules/' },
]

const nav: DefaultTheme.NavItem[] = [
  { text: 'Home', link: '/' },
  { text: 'Find Device', link: '/devices/' },
  { text: 'Vulnerabilities', link: '/vulnerabilities' },
  { text: 'Tools and Managers', link: '/guide#tools-and-managers' },
  { text: 'Modules and Apps', link: '/modules/' },
  { text: 'Guide', items: [
    { text: 'Complete Guide', link: '/guide' },
    { text: 'Quick Start', link: '/guide#quick-start' },
    { text: 'Research', link: '/guide#research-resources' },
    { text: 'FAQ and Recovery', link: '/guide#troubleshooting-and-faq' },
  ] },
]

const sidebar: DefaultTheme.Sidebar = [
  { text: 'Overview', items: overview },
  { text: 'Supported Devices', items: deviceSidebarItems },
  { text: 'Guide Sections', items: guideSections },
]

export default withPwa(
  defineConfig({
    lang: 'en-US',
    title: site.title,
    description: site.description,
    cleanUrls: true,
    // The offline service worker already caches the site; avoid additional
    // viewport-driven requests for every visible sidebar and brand link.
    router: { prefetchLinks: false },
    srcExclude: ['superpowers/**'],
    outDir: resolve(import.meta.dirname, '../../dist'),
    sitemap: {
      hostname: site.hostname,
    },
    head: [
      ...FAVICONS,
      // `media` comes first so VitePress' head de-duplication (keyed on the
      // first non-content attribute) keeps both light and dark theme colors.
      meta('theme-color', '#ffffff', { media: '(prefers-color-scheme: light)' }),
      meta('theme-color', '#0b0f19', { media: '(prefers-color-scheme: dark)' }),
      meta('mobile-web-app-capable', 'yes'),
      meta('apple-mobile-web-app-capable', 'yes'),
      meta('apple-mobile-web-app-status-bar-style', 'black-translucent'),
      meta('apple-mobile-web-app-title', site.shortName),
      meta('google-site-verification', 'yh6OZ9qZhOAVRs3tkFAwwBYIb3BKrveBy6C0QEVHpw0'),
    ],
    transformHead(ctx): HeadConfig[] {
      const url = canonicalUrl(ctx.page)
      const title = ctx.title || site.title
      const cleanTitle = title.replace(new RegExp(`\\s*\\|\\s*${site.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), '')
      const description = ctx.description || site.description
      const image = `${site.hostname}${site.socialImage.path}`
      const pagePath = ctx.page.replace(/\.md$/, '').replace(/(^|\/)index$/, '')
      const isHome = pagePath === ''
      const isDeviceListing = pagePath.startsWith('devices')
      const base = {
        name: cleanTitle,
        description,
        url,
        inLanguage: 'en-US',
        isPartOf: { '@type': 'WebSite', name: site.title, url: `${site.hostname}/` },
      }
      const publisher = { '@type': 'Organization', name: site.title, url: `${site.hostname}/` }
      const modified = pageModified(ctx.page)

      const schema = isHome
        ? {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: site.title,
            url: `${site.hostname}/`,
            description,
            inLanguage: 'en-US',
            publisher,
          }
        : isDeviceListing
          ? {
              '@context': 'https://schema.org',
              '@type': 'CollectionPage',
              ...base,
              datePublished: '2026-10-19',
              dateModified: modified,
              publisher,
            }
          : {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: cleanTitle,
              description,
              mainEntityOfPage: url,
              url,
              inLanguage: 'en-US',
              datePublished: '2026-10-19',
              dateModified: modified,
              author: publisher,
              publisher,
              isPartOf: base.isPartOf,
            }
      return [
        ['link', { rel: 'canonical', href: url }],
        ...socialMeta(title, description, url, image),
        ['script', { type: 'application/ld+json' }, JSON.stringify(schema).replace(/</g, '\\u003c')],
      ]
    },
    markdown: {
      config(md) {
        md.use(copyOrDownloadAsMarkdownButtons)
      },
    },
    vite: {
      plugins: [
        llmstxt({
          domain: site.hostname,
          sidebar: [
            { text: 'Overview', items: [{ text: 'Complete Guide', link: '/guide' }, { text: 'Modules and Apps', link: '/modules/' }] },
            { text: 'Supported Devices', items: deviceSidebarItems },
          ],
        }),
      ],
      server: {
        allowedHosts: true,
      },
      preview: {
        allowedHosts: true,
      },
    },
    themeConfig: {
      logo: {
        light: '/images/ghost-light.svg',
        dark: '/images/ghost-dark.svg',
        alt: 'Awesome Temporary Root ghost emblem',
      },
      search: {
        provider: 'local',
      },
      nav,
      sidebar,
      outline: {
        level: [2, 3],
        label: 'On this page',
      },
      socialLinks: [
        {
          icon: 'github',
          link: 'https://github.com/fynks/awesome-temporary-root',
        },
      ],
      footer: {
        message: 'MIT Licensed. Use only on hardware you own or are authorized to modify.',
      },
    },
    pwa: {
      // `prompt`: never reload automatically; PwaNotices asks the user first.
      registerType: 'prompt',
      // PNG/SVG/ICO files are already matched by globPatterns; adding manifest
      // and shortcut icons again would duplicate precache entries.
      includeManifestIcons: false,
      includeManifestShortcutIcons: false,
      maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      manifest: {
        id: '/',
        name: site.title,
        short_name: site.shortName,
        description:
          'Temporary-root hardware reports, kernel loaders, late-load modules, and safety guidance for locked Android bootloaders.',
        lang: 'en-US',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: site.themeColor,
        background_color: '#0b0f19',
        categories: ['reference', 'utilities'],
        shortcuts: SHORTCUTS,
        screenshots: [{
          src: site.socialImage.path,
          sizes: `${site.socialImage.width}x${site.socialImage.height}`,
          type: 'image/jpeg',
          form_factor: 'wide',
          label: `${site.title} home page`,
        }],
        icons: ICONS,
      },
      generateSW: {
        globPatterns: ['**/*.{css,js,html,svg,ico,png,webp,jpg,woff,woff2,txt,json}'],
        globIgnores: ['llms.txt', 'llms-full.txt'],
        cleanupOutdatedCaches: true,
        // Precached pages are served by the precache route first. Any other
        // same-origin navigation goes to the network and falls back to the
        // offline page only when the request actually fails, so online 404s
        // still render VitePress' own 404 page.
        runtimeCaching: [{
          urlPattern: ({ request, sameOrigin }) => sameOrigin && request.mode === 'navigate',
          handler: 'NetworkOnly',
          options: { precacheFallback: { fallbackURL: '/offline.html' } },
        }],
      },
    },
  }),
)
