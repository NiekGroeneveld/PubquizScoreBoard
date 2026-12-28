// Makes a player's own picture small and square. One with a see-through
// background stands on the TV as it is; a photo with a background becomes round.
const MAAT = 360

export async function maakFiguur(bestand) {
  const beeld = await createImageBitmap(bestand)
  const doek = document.createElement('canvas')
  doek.width = doek.height = MAAT
  const g = doek.getContext('2d')
  const pas = (schaal, boven) => g.drawImage(beeld, (MAAT - beeld.width * schaal) / 2, boven(beeld.height * schaal), beeld.width * schaal, beeld.height * schaal)
  pas(MAAT / Math.max(beeld.width, beeld.height), (h) => MAAT - h)
  // Two corners at the top of the picture itself.
  const b = (beeld.width / Math.max(beeld.width, beeld.height)) * MAAT
  const top = MAAT - (beeld.height / Math.max(beeld.width, beeld.height)) * MAAT
  const dekt = (x) => g.getImageData(Math.round(x), Math.round(top) + 3, 1, 1).data[3] > 200
  if (dekt((MAAT - b) / 2 + 3) && dekt((MAAT + b) / 2 - 4)) {
    g.clearRect(0, 0, MAAT, MAAT)
    g.beginPath()
    g.arc(MAAT / 2, MAAT / 2, MAAT / 2 - 2, 0, 7)
    g.clip()
    // A face is more often in the upper half.
    pas(MAAT / Math.min(beeld.width, beeld.height), (h) => (MAAT - h) * 0.3)
  }
  const uit = doek.toDataURL('image/webp', 0.84)
  if (uit.length < 160000) return uit
  // Safari only makes png, which is large.
  const klein = document.createElement('canvas')
  klein.width = klein.height = 220
  klein.getContext('2d').drawImage(doek, 0, 0, 220, 220)
  return klein.toDataURL('image/webp', 0.8)
}
