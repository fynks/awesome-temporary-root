import type { DeviceEntry } from '../data/devices.data'
import type { ModuleEntry } from '../data/modules.data'

const matches = (search: string, query: string) =>
  query.toLowerCase().trim().split(/\s+/).filter(Boolean).every(term => search.includes(term))

export function filterDevices(entries: DeviceEntry[], query: string, brand: string, status: string) {
  return entries.filter(entry => (!brand || entry.brand === brand) && (!status || entry.status.split(' · ').includes(status)) && matches(entry.search, query))
}

export function filterModules(entries: ModuleEntry[], query: string, category: string, status: string, kind: string) {
  return entries.filter(entry => (!category || entry.category === category) && (!status || entry.status === status) && (!kind || entry.kind === kind) && matches(entry.search, query))
}
