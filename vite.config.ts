import { copyFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const here = dirname(fileURLToPath(import.meta.url))

/** The fonts ship under the SIL Open Font License, which asks that the notice travels with the files. */
function fontLicences(): Plugin {
  const files = [
    ['@fontsource-variable/archivo/LICENSE', 'fonts/LICENSE-Archivo.txt'],
    ['@fontsource/jetbrains-mono/LICENSE', 'fonts/LICENSE-JetBrainsMono.txt'],
  ]
  let outDir = 'dist'
  return {
    name: 'patchlight-font-licences',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      mkdirSync(resolve(here, outDir, 'fonts'), { recursive: true })
      for (const [from, to] of files) copyFileSync(resolve(here, 'node_modules', from), resolve(here, outDir, to))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves a project site under /<repo>/; the deploy workflow sets BASE_PATH. Cloudflare and local builds use /.
  base: process.env.BASE_PATH || '/',
  plugins: [react(), fontLicences()],
})
