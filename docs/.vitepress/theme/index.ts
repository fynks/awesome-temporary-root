import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import CopyOrDownloadAsMarkdownButtons from 'vitepress-plugin-llms/vitepress-components/CopyOrDownloadAsMarkdownButtons.vue'
import { defineAsyncComponent } from 'vue'
import HomeSearch from './components/HomeSearch.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('CopyOrDownloadAsMarkdownButtons', CopyOrDownloadAsMarkdownButtons)
    app.component('DeviceExplorer', defineAsyncComponent(() => import('./components/DeviceExplorer.vue')))
    app.component('ModuleExplorer', defineAsyncComponent(() => import('./components/ModuleExplorer.vue')))
    app.component('HomeSearch', HomeSearch)
  },
} satisfies Theme
