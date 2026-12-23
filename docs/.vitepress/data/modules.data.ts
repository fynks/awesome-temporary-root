import { createContentLoader } from 'vitepress'
import type { ModuleEntry } from '../theme/filters.ts'
import { indexModules } from './modules.ts'

declare const data: ModuleEntry[]
export { data }

export default createContentLoader('modules/index.md', { includeSrc: true, transform: indexModules })
