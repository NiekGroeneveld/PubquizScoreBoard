// Checks a quiz file the way the program does, without a browser.
// node scripts/controleer-quiz.mjs <quiz.json>
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const [bestand] = process.argv.slice(2)
if (!bestand) throw new Error('Geef de naam van een quizbestand')
const bron = new URL('../src/quiz/', import.meta.url)
const namen = (map) => readdirSync(new URL(`beeld/${map}/`, bron)).map((n) => n.replace('.webp', ''))
const stdin = { contents: "export * from './controle'; export * from './vooraf'", resolveDir: fileURLToPath(new URL('spel', bron)) }
const { outputFiles } = await build({ stdin, bundle: true, write: false, format: 'esm' })
const { controleer, keurInstellingen, klaar } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`)
try {
  const quiz = keurInstellingen(controleer(klaar(JSON.parse(readFileSync(bestand, 'utf8'))), { platen: namen('platen'), figuren: namen('figuren') }))
  console.log(`In orde: ${quiz.rondes.length} rondes, ${quiz.rondes.reduce((n, r) => n + (r.vragen?.length || 0), 0)} vragen`)
} catch (err) {
  console.error(`Niet goed. ${err.message}`)
  process.exitCode = 1
}
