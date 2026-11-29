import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import CopyOrDownloadAsMarkdownButtons from 'vitepress-plugin-llms/vitepress-components/CopyOrDownloadAsMarkdownButtons.vue'
import DeviceExplorer from './components/DeviceExplorer.vue'
import ModuleExplorer from './components/ModuleExplorer.vue'
import HomeSearch from './components/HomeSearch.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('CopyOrDownloadAsMarkdownButtons', CopyOrDownloadAsMarkdownButtons)
    app.component('DeviceExplorer', DeviceExplorer)
    app.component('ModuleExplorer', ModuleExplorer)
    app.component('HomeSearch', HomeSearch)
  },
} satisfies Theme
