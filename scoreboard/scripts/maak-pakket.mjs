// Puts a quiz file and its videos and photos in one file (see src/quiz/spel/pakket.js).
// node scripts/maak-pakket.mjs <folder with one .json and the media> <out.boysquiz>
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'

const TYPES = { '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav' }
const [map, uit] = process.argv.slice(2)
const namen = readdirSync(map).sort()
const vragen = namen.filter((n) => n.endsWith('.json'))
if (vragen.length !== 1) throw new Error('Zet precies één .json in de map')
const media = namen.filter((n) => TYPES[extname(n).toLowerCase()]).map((naam) => ({ naam, data: readFileSync(join(map, naam)) }))
const kop = Buffer.from(
  JSON.stringify({
    // When it was made, so a computer with an older one can tell.
    inhoud: { ...JSON.parse(readFileSync(join(map, vragen[0]), 'utf8')), versie: new Date().toISOString() },
    bestanden: media.map(({ naam, data }) => ({ naam, type: TYPES[extname(naam).toLowerCase()], maat: data.length })),
  })
)
writeFileSync(uit, Buffer.concat([Buffer.from('BOYSQUIZ1\n' + String(kop.length).padStart(12, '0')), kop, ...media.map((m) => m.data)]))
console.log(`${media.length} bestanden in ${uit}`)
