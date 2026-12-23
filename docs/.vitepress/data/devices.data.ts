import { createContentLoader } from 'vitepress'
import type { DeviceEntry } from '../theme/filters.ts'
import { indexDevices } from './devices.ts'

declare const data: DeviceEntry[]
export { data }

export default createContentLoader('devices/*.md', { includeSrc: true, transform: indexDevices })
