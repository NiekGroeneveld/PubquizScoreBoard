// Locks a quiz package for the site: see src/quiz/spel/online.js.
//
//   node scripts/zet-online.mjs <package.boysquiz> <folder "klaar"> <file with the key>
//
// Makes a key if that file does not exist yet. Keep the file out of the
// repository: whoever has the key can read the quiz.
import { createHash, randomBytes, webcrypto } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const [, , bron, uit, sleutelBestand] = process.argv
if (!sleutelBestand) throw new Error('Usage: zet-online.mjs <package> <folder> <key file>')
if (!existsSync(sleutelBestand)) writeFileSync(sleutelBestand, randomBytes(32).toString('base64url'), { mode: 0o600 })
const sleutel = readFileSync(sleutelBestand, 'utf8').trim()
const DEEL = 20e6

const data = readFileSync(bron)
const kopMaat = Number(data.subarray(10, 22).toString())
const { inhoud } = JSON.parse(data.subarray(22, 22 + kopMaat).toString())
const versie = createHash('sha256').update(data).update(sleutel).digest('hex').slice(0, 12)
const map = `${uit}/${createHash('sha256').update(`map ${sleutel}`).digest('base64url').slice(0, 22)}`
rmSync(map, { recursive: true, force: true })
mkdirSync(map, { recursive: true })

const key = await webcrypto.subtle.importKey('raw', Buffer.from(sleutel, 'base64url'), 'AES-GCM', false, ['encrypt'])
async function schrijf(naam, bytes) {
  const iv = randomBytes(12)
  const dicht = await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: Buffer.from(naam) }, key, bytes)
  writeFileSync(`${map}/${naam}`, Buffer.concat([iv, Buffer.from(dicht)]))
}
const delen = Math.ceil(data.length / DEEL)
for (let n = 0; n < delen; n++) await schrijf(`${versie}-${n}`, data.subarray(n * DEEL, (n + 1) * DEEL))
await schrijf('kop', Buffer.from(JSON.stringify({ naam: inhoud.naam, versie, gemaakt: inhoud.versie || new Date().toISOString(), maat: data.length, delen })))
console.log(map, delen, 'pieces')
