// Which version of a quiz this is, and whether a newer one is ready. The quiz
// file says when it was made (`versie`, a moment in ISO form); a file without
// it is older than any file that has one.
import { haalOnline, nieuwsteOnline } from './online'
import { sjablonen } from './pakket'

export const versieVan = (inhoud) => Date.parse(inhoud?.versie) || 0
export const versieTekst = (inhoud) => {
  const t = versieVan(inhoud)
  return t ? new Date(t).toLocaleString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'onbekende datum'
}
export const metVersie = (inhoud) => ({ ...inhoud, versie: new Date().toISOString() })

// The newest version of this quiz that is newer than the one in play: on this
// computer or online. { versie, haal } where haal() gives its questions.
export async function zoekNieuwer(inhoud) {
  const hier = sjablonen().find((s) => s.naam === inhoud.naam)
  const online = await nieuwsteOnline(inhoud.naam)
  const nu = versieVan(inhoud)
  if (online && versieVan({ versie: online.gemaakt }) > Math.max(nu, versieVan(hier))) {
    return {
      versie: online.gemaakt,
      haal: async (onStap) => {
        await haalOnline(online, onStap)
        return sjablonen().find((s) => s.naam === inhoud.naam)
      },
    }
  }
  return versieVan(hier) > nu ? { versie: hier.versie, haal: async () => hier } : null
}
