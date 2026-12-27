import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Writes quiz/sw.js with the list of files the quiz page needs, so the page
// opens without internet. It only covers quiz/, not the normal scoreboard.
function quizOffline() {
  return {
    name: 'quiz-offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = new Set()
      const add = (name) => {
        const chunk = bundle[name]
        if (!chunk || files.has(name)) return
        files.add(name)
        chunk.imports?.forEach(add)
        chunk.viteMetadata?.importedCss.forEach((css) => {
          files.add(css)
          for (const asset of Object.keys(bundle)) {
            if (String(bundle[css].source).includes(asset.split('/').pop())) files.add(asset)
          }
        })
        chunk.viteMetadata?.importedAssets.forEach((asset) => files.add(asset))
      }
      const entry = Object.values(bundle).find((c) => c.isEntry && c.name === 'quiz')
      add(entry.fileName)

      const list = ['./', ...[...files].map((f) => `../${f}`)]
      const template = readFileSync(new URL('./src/quiz/sw.js', import.meta.url), 'utf8')
      const version = createHash('sha256').update(template + list).digest('hex').slice(0, 10)
      this.emitFile({
        type: 'asset',
        fileName: 'quiz/sw.js',
        source: template
          .replace('__VERSION__', JSON.stringify(version))
          .replace('__FILES__', JSON.stringify(list)),
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), quizOffline()],
  base: '/PubquizScoreBoard/',
  build: {
    rollupOptions: { input: { index: 'index.html', quiz: 'quiz/index.html' } },
  },
})
