import qrcode from 'qrcode-generator'

const klaar = new Map()
export function qrSvg(tekst) {
  if (!klaar.has(tekst)) {
    const qr = qrcode(0, 'M')
    qr.addData(tekst)
    qr.make()
    const n = qr.getModuleCount()
    let d = ''
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><path fill="#fff" d="M-2-2h${n + 4}v${n + 4}h-${n + 4}z"/><path d="${d}"/></svg>`
    klaar.set(tekst, `data:image/svg+xml,${encodeURIComponent(svg)}`)
  }
  return klaar.get(tekst)
}
