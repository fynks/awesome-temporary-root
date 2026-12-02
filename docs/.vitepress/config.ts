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
} as const

const socialImagePath = '/images/og-card.png'

const canonicalUrl = (page: string): string => {
  const path = page.replace(/\.(html|md)$/, '')
  const isIndex = path === 'index' || path.endsWith('/index')
  const cleanPath = isIndex ? path.replace(/(?:^|\/)index$/, '') : path
  const url = `${site.hostname}/${cleanPath}`
  return isIndex && cleanPath ? `${url}/` : url
}

const devicePages = [
  { text: 'Samsung Galaxy', link: '/devices/samsung' },
  { text: 'Google Pixel', link: '/devices/pixel' },
  { text: 'OnePlus', link: '/devices/oneplus' },
  { text: 'OPPO', link: '/devices/oppo' },
  { text: 'Realme', link: '/devices/realme' },
  { text: 'vivo and iQOO', link: '/devices/vivo' },
  { text: 'Xiaomi and Redmi', link: '/devices/xiaomi' },
  { text: 'ASUS', link: '/devices/asus' },
  { text: 'Nothing', link: '/devices/nothing' },
  { text: 'Honor', link: '/devices/honor' },
  { text: 'HMD and Nokia', link: '/devices/nokia' },
  { text: 'Amazon, NVIDIA, Meta, Meizu, Rokid, and TCL', link: '/devices/other' },
  { text: 'Other Brands', link: '/devices/other-brands' },
] satisfies DefaultTheme.NavItem[]

const deviceSidebarItems = [
  { text: 'All Brands and Statuses', link: '/devices/' },
  ...devicePages,
] satisfies DefaultTheme.SidebarItem[]

const guideSections = [
  { text: 'What Is Temporary Root?', link: '/guide#what-is-temporary-root' },
  { text: 'Tools and Managers', link: '/guide#tools-and-managers' },
  { text: 'Firmware and Recovery', link: '/guide#firmware-and-recovery-resources' },
  { text: 'Research Resources', link: '/guide#research-resources' },
  { text: 'Quick Start', link: '/guide#quick-start' },
  { text: 'Troubleshooting and FAQ', link: '/guide#troubleshooting-and-faq' },
  { text: 'Contributing and Disclaimer', link: '/guide#contributing-and-disclaimer' },
  { text: 'Sources', link: '/guide#sources' },
] satisfies DefaultTheme.SidebarItem[]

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
  {
    text: 'Overview',
    items: [
      { text: 'Home', link: '/' },
      { text: 'Complete Guide', link: '/guide' },
      { text: 'Vulnerabilities', link: '/vulnerabilities' },
      { text: 'Modules and Apps', link: '/modules/' },
    ],
  },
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
      ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
      ['link', { rel: 'icon', href: '/favicon.ico', sizes: 'any' }],
      ['link', { rel: 'icon', href: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' }],
      ['link', { rel: 'icon', href: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' }],
      ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
      ['link', { rel: 'mask-icon', href: '/safari-pinned-tab.svg', color: site.themeColor }],
      // `media` is listed first so VitePress' head de-duplication (keyed on the
      // first non-content attribute) keeps both light and dark theme colors.
      ['meta', { media: '(prefers-color-scheme: light)', name: 'theme-color', content: '#ffffff' }],
      ['meta', { media: '(prefers-color-scheme: dark)', name: 'theme-color', content: '#0b0f19' }],
      ['meta', { name: 'mobile-web-app-capable', content: 'yes' }],
      ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }],
      ['meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' }],
      ['meta', { name: 'apple-mobile-web-app-title', content: 'Temp Root' }],
      [
        'meta',
        {
          name: 'google-site-verification',
          content: 'yh6OZ9qZhOAVRs3tkFAwwBYIb3BKrveBy6C0QEVHpw0',
        },
      ],
    ],
    transformHead(ctx): HeadConfig[] {
      const url = canonicalUrl(ctx.page)
      const title = ctx.title || site.title
      const description = ctx.description || site.description
      const image = `${site.hostname}${socialImagePath}`
      const imageAlt = `${site.title} social card`
      return [
        ['link', { rel: 'canonical', href: url }],
        ['meta', { property: 'og:type', content: 'website' }],
        ['meta', { property: 'og:site_name', content: site.title }],
        ['meta', { property: 'og:url', content: url }],
        ['meta', { property: 'og:title', content: title }],
        ['meta', { property: 'og:description', content: description }],
        ['meta', { property: 'og:image', content: image }],
        ['meta', { property: 'og:image:alt', content: imageAlt }],
        ['meta', { property: 'og:image:width', content: '1200' }],
        ['meta', { property: 'og:image:height', content: '630' }],
        ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
        ['meta', { name: 'twitter:title', content: title }],
        ['meta', { name: 'twitter:description', content: description }],
        ['meta', { name: 'twitter:image', content: image }],
        ['meta', { name: 'twitter:image:alt', content: imageAlt }],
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
            {
              text: 'Overview',
              items: [
                { text: 'Complete Guide', link: '/guide' },
                { text: 'Modules and Apps', link: '/modules/' },
              ],
            },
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
        short_name: 'Temp Root',
        description:
          'Temporary-root hardware reports, kernel loaders, late-load modules, and safety guidance for locked Android bootloaders.',
        lang: 'en-US',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: site.themeColor,
        background_color: '#0b0f19',
        categories: ['reference', 'utilities'],
        shortcuts: [
          { name: 'Find device', short_name: 'Devices', url: '/devices/', description: 'Search temporary-root device reports.', icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }] },
          { name: 'Complete guide', short_name: 'Guide', url: '/guide', description: 'Temporary-root basics, safety and quick start.', icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }] },
          { name: 'Vulnerabilities', short_name: 'CVEs', url: '/vulnerabilities', description: 'Methods and vulnerability research.', icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }] },
        ],
        screenshots: [
          {
            src: '/images/og-card.png',
            sizes: '1200x630',
            type: 'image/png',
            form_factor: 'wide',
            label: 'Awesome Temporary Root home page',
          },
        ],
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/maskable-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: '/pwa-monochrome-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'monochrome' },
        ],
      },
      generateSW: {
        globPatterns: ['**/*.{css,js,html,svg,ico,png,webp,woff,woff2,txt,json}'],
        cleanupOutdatedCaches: true,
        // Precached pages are served by the precache route first. Any other
        // same-origin navigation goes to the network and falls back to the
        // offline page only when the request actually fails, so online 404s
        // still render VitePress' own 404 page.
        runtimeCaching: [
          {
            urlPattern: ({ request, sameOrigin }) => sameOrigin && request.mode === 'navigate',
            handler: 'NetworkOnly',
            options: {
              precacheFallback: { fallbackURL: '/offline.html' },
            },
          },
        ],
      },
    },
  }),
)
