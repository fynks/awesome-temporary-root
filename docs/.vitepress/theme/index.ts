import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import CopyOrDownloadAsMarkdownButtons from 'vitepress-plugin-llms/vitepress-components/CopyOrDownloadAsMarkdownButtons.vue'
import { defineAsyncComponent, h } from 'vue'
import HomeSearch from './components/HomeSearch.vue'
import PwaNotices from './components/PwaNotices.vue'
import PwaStatus from './components/PwaStatus.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  // PwaNotices is mounted once for every page (offline, offline-ready and
  // update-available notices).
  Layout: () => h(DefaultTheme.Layout, null, { 'layout-bottom': () => h(PwaNotices) }),
  enhanceApp({ app }) {
    app.component('CopyOrDownloadAsMarkdownButtons', CopyOrDownloadAsMarkdownButtons)
    app.component('DeviceExplorer', defineAsyncComponent(() => import('./components/DeviceExplorer.vue')))
    app.component('ModuleExplorer', defineAsyncComponent(() => import('./components/ModuleExplorer.vue')))
    app.component('HomeSearch', HomeSearch)
    app.component('PwaStatus', PwaStatus)
  },
} satisfies Theme
