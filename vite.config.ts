import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import netlify from '@netlify/vite-plugin-tanstack-start'
import { fetchSheetTabs } from './src/lib/tabs.ts'
import { csvToRecords } from './src/lib/csv.ts'
import { canonicalRecords } from './src/lib/schema.ts'

const VIRTUAL_ID = 'virtual:build-snapshot'
const RESOLVED_ID = '\0' + VIRTUAL_ID

/** Bakes the Sheet as it reads at build time into the server bundle, so a cold
 *  instance during a Sheet outage still serves real data instead of the
 *  unavailable page. Emits null when there is no SHEET_ID or the read fails —
 *  the committed seed is sample data and must never stand in for the Sheet. */
function buildSnapshot(): Plugin {
  return {
    name: 'kozy:build-snapshot',
    resolveId: (id) => (id === VIRTUAL_ID ? RESOLVED_ID : undefined),
    async load(id) {
      if (id !== RESOLVED_ID) return
      const sheetId = process.env.SHEET_ID
      if (!sheetId) return 'export default null'
      try {
        const tabs = await fetchSheetTabs(sheetId)
        if (!tabs.config.ok) throw new Error(`config: ${tabs.config.error}`)
        if (!tabs.lokasi.ok) throw new Error(`lokasi: ${tabs.lokasi.error}`)
        if (!tabs.kamar.ok) throw new Error(`kamar: ${tabs.kamar.error}`)
        if (tabs.config.csv.trim() === '')
          throw new Error('the config tab is missing')
        const read = (tab: 'config' | 'lokasi' | 'kamar' | 'denah') => {
          const result = tabs[tab]
          if (!result.ok || result.csv.trim() === '') return []
          return canonicalRecords(tab, csvToRecords(result.csv))
        }
        const payload = {
          config: read('config'),
          lokasi: read('lokasi'),
          kamar: read('kamar'),
          denah: read('denah'),
        }
        if (payload.lokasi.length === 0)
          throw new Error('the lokasi tab is empty')
        return `export default ${JSON.stringify(payload)}`
      } catch (error) {
        this.warn(
          `build snapshot unavailable, deploying without it: ${String(error)}`,
        )
        return 'export default null'
      }
    },
  }
}

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    ...(process.env.NETLIFY ? [netlify()] : []),
    buildSnapshot(),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
})

export default config
