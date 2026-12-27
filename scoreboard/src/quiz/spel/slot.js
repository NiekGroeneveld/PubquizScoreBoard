// A secret for one phone, sent through a public database. The phone makes a key
// pair and shows the public half; only that phone can open what is locked with it.
import { bewaarLokaal, leesLokaal } from '../opslag'
import { naar64, van64 } from './inhoud'

const SOORT = { name: 'ECDH', namedCurve: 'P-256' }
const publiekeSleutel = (tekst) => crypto.subtle.importKey('raw', van64(tekst), SOORT, false, [])
const naarTekst = async (sleutel) => naar64(new Uint8Array(await crypto.subtle.exportKey('raw', sleutel)))
const samen = (prive, publiek) =>
  crypto.subtle.deriveKey({ name: 'ECDH', public: publiek }, prive, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])

export async function maakSlot(gameId) {
  const naam = `boysquiz:${gameId}:slot`
  let bewaard = leesLokaal(naam)
  if (!bewaard) {
    const paar = await crypto.subtle.generateKey(SOORT, true, ['deriveKey'])
    bewaard = { publiek: await naarTekst(paar.publicKey), prive: await crypto.subtle.exportKey('jwk', paar.privateKey) }
    bewaarLokaal(naam, bewaard)
  }
  return { publiek: bewaard.publiek, prive: await crypto.subtle.importKey('jwk', bewaard.prive, SOORT, false, ['deriveKey']) }
}

export async function sluitOp(tekst, publiek) {
  const paar = await crypto.subtle.generateKey(SOORT, true, ['deriveKey'])
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const sleutel = await samen(paar.privateKey, await publiekeSleutel(publiek))
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, sleutel, new TextEncoder().encode(tekst))
  return [await naarTekst(paar.publicKey), naar64(iv), naar64(new Uint8Array(data))].join('.')
}

export async function opent(pakket, slot) {
  const [van, iv, data] = pakket.split('.')
  const sleutel = await samen(slot.prive, await publiekeSleutel(van))
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: van64(iv) }, sleutel, van64(data)))
}
