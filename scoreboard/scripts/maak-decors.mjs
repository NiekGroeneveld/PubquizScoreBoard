// Draws the backgrounds of the template styles (src/quiz/beeld/sjablonen).
// Everything in them is made here, so a colour or a pattern is easy to change.
//
//   node scripts/maak-decors.mjs [only names that contain this]
//
// Needs Playwright with Chromium, which is not a dependency of this project.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright')

const UIT = new URL('../src/quiz/beeld/sjablonen/', import.meta.url)

/* Runs in the browser. */
function tekenaar() {
  const B = 1920
  const H = 1080
  const vel = () => {
    const c = document.createElement('canvas')
    c.width = B
    c.height = H
    return [c, c.getContext('2d')]
  }
  // The same picture every time.
  let zaad = 7
  const toeval = () => {
    zaad = (zaad * 16807) % 2147483647
    return zaad / 2147483647
  }
  const verloop = (g, kleuren, x0, y0, r0, x1, y1, r1) => {
    const v = r0 == null ? g.createLinearGradient(x0, y0, x1, y1) : g.createRadialGradient(x0, y0, r0, x1, y1, r1)
    kleuren.forEach(([p, k]) => v.addColorStop(p, k))
    return v
  }

  /* ---------- the sweater: every cell is one stitch ---------- */
  const SB = 15
  const SH = 13.5
  const KOL = B / SB
  const RIJ = H / SH
  const FIG = {
    ster: ['......#......', '.#....#....#.', '..#..###..#..', '...#..#..#...', '..#.#.#.#.#..', '...#.###.#...', '#######.#####', '...#.###.#...', '..#.#.#.#.#..', '...#..#..#...', '..#..###..#..', '.#....#....#.', '......#......'],
    boom: ['.......#.......', '......###......', '.....#####.....', '......###......', '.....#####.....', '....#######....', '...#########...', '.....#####.....', '....#######....', '...#########...', '..###########..', '....#######....', '...#########...', '..###########..', '.#############.', '......###......', '......###......'],
    hert: ['.#..#...........', '.#.##.#.........', '..###.#.........', '...####.........', '....##..........', '...####.........', '..######........', '.##.####........', '....#####.....#.', '....###########.', '....##########..', '....##########..', '....###....###..', '....#.#....#.#..', '....#.#....#.#..', '....#.#....#.#..', '...##.##..##.##.'],
    hart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
    huis: ['.......#.......', '......###......', '.....#####..##.', '....#######.##.', '...###########.', '..#############', '.#############.', '.#oo##ooo##oo#.', '.#oo##ooo##oo#.', '.#############.', '.#oo##ooo##oo#.', '.#oo##ooo##oo#.', '.######ooo####.', '.######ooo####.', '.######ooo####.'],
  }
  function trui({ grond, diep, vul }) {
    const [c, g] = vel()
    const vak = Array.from({ length: RIJ }, () => Array(KOL).fill(grond))
    const zet = (x, y, k) => {
      if (vak[y] && x >= 0 && x < KOL) vak[y][x] = k
    }
    const fig = (naam, x, y, k, k2 = '#F0B94B', spiegel) => FIG[naam].forEach((r, j) => [...(spiegel ? [...r].reverse() : r)].forEach((t, i) => t !== '.' && zet(x + i, y + j, t === 'o' ? k2 : k)))
    const rij = (y, k, f = () => true) => {
      for (let x = 0; x < KOL; x++) if (f(x)) zet(x, y, k)
    }
    // Zigzag of `h` rows high.
    const zigzag = (y, h, k) => {
      for (let x = 0; x < KOL; x++) {
        const p = x % (2 * h - 2)
        zet(x, y + (p < h ? p : 2 * h - 2 - p), k)
      }
    }
    vul({ zet, fig, rij, zigzag, toeval })
    // One stitch: two leaves that lean together, with a shadow between the rows.
    const steken = {}
    const steek = (kleur) => {
      if (steken[kleur]) return steken[kleur]
      const s = document.createElement('canvas')
      s.width = SB * 2
      s.height = 40
      const q = s.getContext('2d')
      for (const kant of [-1, 1]) {
        q.save()
        q.translate(SB + kant * SB * 0.47, 19)
        q.rotate(kant * 0.5)
        q.beginPath()
        q.ellipse(0, 0, 6.6, 15, 0, 0, 7)
        q.fillStyle = kleur
        q.fill()
        q.clip()
        q.fillStyle = verloop(q, [[0, 'rgba(255,255,255,.2)'], [0.45, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.34)']], -6 * kant, -8, null, 7 * kant, 12)
        q.fillRect(-20, -20, 40, 40)
        q.restore()
      }
      return (steken[kleur] = s)
    }
    g.fillStyle = diep
    g.fillRect(0, 0, B, H)
    for (let y = -1; y < RIJ; y++) for (let x = 0; x < KOL; x++) g.drawImage(steek(vak[Math.max(0, y)][x]), x * SB, y * SH - 1, SB, 20)
    g.fillStyle = verloop(g, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']], B / 2, H * 0.45, 380, B / 2, H * 0.5, 1180)
    g.fillRect(0, 0, B, H)
    return c
  }
  const ROOD = '#A5182C'
  const CREME = '#F4E6CC'
  const GROEN = '#1D5C41'
  const GOUD = '#E9B24A'
  const stippen = ({ zet }, van, tot, k) => {
    for (let y = van; y < tot; y += 4) for (let x = (y / 4) % 2 ? 2 : 6; x < KOL; x += 8) zet(x, y, k)
  }

  /* ---------- midnight: thin gold lines, 1920s ---------- */
  const LIJN = '#D9B56A'
  function deco(vul, midden = [B / 2, H * 0.55]) {
    const [c, g] = vel()
    g.fillStyle = verloop(g, [[0, '#0F4A55'], [0.5, '#083039'], [1, '#03161C']], midden[0], midden[1], 40, midden[0], midden[1], 1250)
    g.fillRect(0, 0, B, H)
    g.strokeStyle = LIJN
    g.lineCap = 'butt'
    vul(g)
    return c
  }
  // Rays that get wider, from one point.
  const stralen = (g, x, y, n, van, tot, a, begin = 0, eind = Math.PI * 2) => {
    for (let i = 0; i < n; i++) {
      const h = begin + ((eind - begin) * (i + 0.5)) / n
      const d = ((eind - begin) / n) * 0.25
      g.fillStyle = verloop(g, [[0, `rgba(217,181,106,${a})`], [1, 'rgba(217,181,106,0)']], x, y, van, x, y, tot)
      g.beginPath()
      g.moveTo(x + Math.cos(h - d) * van, y + Math.sin(h - d) * van)
      g.lineTo(x + Math.cos(h - d) * tot, y + Math.sin(h - d) * tot)
      g.lineTo(x + Math.cos(h + d) * tot, y + Math.sin(h + d) * tot)
      g.lineTo(x + Math.cos(h + d) * van, y + Math.sin(h + d) * van)
      g.fill()
    }
  }
  const cirkel = (g, x, y, r, w, a = 1) => {
    g.globalAlpha = a
    g.lineWidth = w
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.stroke()
    g.globalAlpha = 1
  }
  // A frame with stepped corners.
  const lijst = (g, m, s, w, a) => {
    g.globalAlpha = a
    g.lineWidth = w
    g.beginPath()
    const hoek = (x, y, dx, dy) => [[x + dx * 2 * s, y], [x + dx * 2 * s, y + dy * s], [x + dx * s, y + dy * s], [x + dx * s, y + dy * 2 * s], [x, y + dy * 2 * s]]
    const p = [...hoek(m, m, 1, 1).reverse(), ...hoek(B - m, m, -1, 1), ...hoek(B - m, H - m, -1, -1).reverse(), ...hoek(m, H - m, 1, -1)]
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.closePath()
    g.stroke()
    g.globalAlpha = 1
  }

  /* ---------- quiz night: warm dark, five round colours ---------- */
  const ACC = ['#F5B841', '#E4572E', '#E14FA0', '#4FC978', '#5B9BF0']
  function avond(vul) {
    const [c, g] = vel()
    g.fillStyle = '#0D0F17'
    g.fillRect(0, 0, B, H)
    g.fillStyle = verloop(g, [[0, '#20273D'], [1, 'rgba(13,15,23,0)']], B * 0.62, H * 0.1, 0, B * 0.62, H * 0.1, 1250)
    g.fillRect(0, 0, B, H)
    vul(g)
    return c
  }
  const blok = (g, x, y, b, h, r) => {
    g.beginPath()
    g.roundRect(x, y, b, h, r)
    g.fill()
  }

  /* ---------- hexagons: neon on black ---------- */
  const NEON = ['#00E5FF', '#FF2BD6', '#76FF03', '#FFC400', '#D500F9', '#FF3D00']
  function raat(vul) {
    const [c, g] = vel()
    g.fillStyle = verloop(g, [[0, '#12122B'], [0.6, '#06060F'], [1, '#000']], B / 2, 0, 0, B / 2, 0, 1500)
    g.fillRect(0, 0, B, H)
    vul(g)
    return c
  }
  const zeshoek = (g, x, y, r, plat) => {
    g.beginPath()
    for (let i = 0; i < 6; i++) {
      const h = (i * Math.PI) / 3 + (plat ? 0 : Math.PI / 6)
      g[i ? 'lineTo' : 'moveTo'](x + Math.cos(h) * r, y + Math.sin(h) * r)
    }
    g.closePath()
  }
  const gloei = (g, kleur, w, a = 1) => {
    g.save()
    g.strokeStyle = kleur
    g.lineJoin = 'round'
    for (const [b, d, s] of [[w * 5, 0.1, 40], [w * 2.4, 0.22, 18], [w, 1, 10]]) {
      g.globalAlpha = d * a
      g.lineWidth = b
      g.shadowColor = kleur
      g.shadowBlur = s
      g.stroke()
    }
    g.restore()
  }
  const veld = (r, f) => {
    const dx = r * Math.sqrt(3)
    for (let j = -1; j * r * 1.5 < H + r; j++) for (let i = -1; i * dx < B + dx; i++) f(i * dx + (j % 2 ? dx / 2 : 0), j * r * 1.5, i, j)
  }

  return {
    'kersttrui-noors': () => trui({ grond: ROOD, diep: '#3E0710', vul: (t) => {
      t.zigzag(1, 4, CREME); t.rij(6, GROEN); t.rij(7, CREME, (x) => x % 2); t.rij(8, GROEN)
      stippen(t, 14, 44, '#C94A55')
      t.rij(46, CREME); t.rij(47, GROEN, (x) => x % 4 < 2); t.rij(48, CREME)
      for (let x = -4, n = 0; x < KOL; x += 22, n++) n % 2 ? t.fig('boom', x + 4, 52, CREME) : t.fig('hert', x + 3, 52, CREME, CREME, n % 4 === 0)
      for (let x = 14; x < KOL; x += 22) t.zet(x + 3, 58, GOUD)
      t.rij(71, CREME); t.rij(72, GROEN, (x) => x % 4 < 2); t.rij(73, CREME); t.zigzag(75, 4, GROEN)
    } }),
    'kersttrui-dennen': () => trui({ grond: '#174B36', diep: '#041A11', vul: (t) => {
      t.rij(1, CREME, (x) => x % 2); t.zigzag(3, 4, '#C23A48'); t.rij(8, CREME, (x) => (x + 1) % 2)
      for (let n = 0; n < 150; n++) t.zet(Math.floor(t.toeval() * KOL), 12 + Math.floor(t.toeval() * 42), '#7FA48F')
      for (let x = -4, n = 0; x < KOL; x += 11, n++) t.fig('boom', x, 50 + [4, 0, 6, 2][n % 4], ['#2E7D5B', '#0F3726', '#3C8F6B'][n % 3])
      for (let x = 1, n = 0; x < KOL; x += 22, n++) t.fig('boom', x, 58, CREME)
      for (let y = 73; y < RIJ; y++) t.rij(y, CREME)
      t.rij(75, '#C23A48', (x) => x % 4 < 2); t.rij(76, '#C23A48', (x) => (x + 2) % 4 < 2)
    } }),
    'kersttrui-dorpje': () => trui({ grond: '#1A2C52', diep: '#060C1C', vul: (t) => {
      for (const [x, y] of [[8, 8], [34, 26], [62, 6], [90, 24], [108, 7]]) t.fig('ster', x, y, '#7D93C4')
      for (let n = 0; n < 170; n++) t.zet(Math.floor(t.toeval() * KOL), Math.floor(t.toeval() * 56), '#5B71A5')
      const k = ['#A5182C', '#8A5A3C', '#1D5C41', '#B4543A', '#57688F']
      for (let x = 0, n = 0; x < KOL; x += 16, n++) t.fig(n % 4 === 3 ? 'boom' : 'huis', x + 1, 55 + (n % 2 ? 2 : 0), n % 4 === 3 ? '#2E7D5B' : k[n % 5])
      for (let y = 71; y < RIJ; y++) t.rij(y, CREME)
      t.zigzag(74, 4, '#8FA3CC')
    } }),
    'kersttrui-ruiten': () => trui({ grond: '#7E1424', diep: '#2B050B', vul: (t) => {
      for (let y = 0; y < RIJ; y++) for (let x = 0; x < KOL; x++) {
        const d = Math.abs((x % 32) - 16) / 16 + Math.abs((y % 40) - 20) / 20
        if (d < 0.98) t.zet(x, y, '#174B36')
        const e = Math.abs(((x + 16) % 32) - 16) / 16 + Math.abs((y % 40) - 20) / 20
        if (Math.abs(e - 1) < 0.045 && (x + y) % 2) t.zet(x, y, GOUD)
      }
      for (let y = 17; y < RIJ; y += 40) for (let x = 13; x < KOL; x += 32) t.fig('hart', x, y, CREME)
    } }),

    'middernacht-twaalf': () => deco((g) => {
      const [x, y, r] = [B / 2, H * 0.6, 430]
      stralen(g, x, y, 48, r + 60, 1300, 0.3)
      g.fillStyle = 'rgba(3,22,28,.72)'
      g.beginPath(); g.arc(x, y, r + 40, 0, 7); g.fill()
      cirkel(g, x, y, r + 40, 10); cirkel(g, x, y, r + 20, 3, 0.8); cirkel(g, x, y, r - 90, 2, 0.5)
      g.fillStyle = LIJN
      g.font = `400 88px Limelight`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const N = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
      N.forEach((t, i) => {
        g.save(); g.translate(x, y); g.rotate((i * Math.PI) / 6); g.fillText(t, 0, -(r - 40)); g.restore()
      })
      for (let i = 0; i < 60; i++) {
        g.save(); g.translate(x, y); g.rotate((i * Math.PI) / 30); g.globalAlpha = i % 5 ? 0.6 : 1; g.fillRect(i % 5 ? -1.5 : -4, -(r + 14), i % 5 ? 3 : 8, i % 5 ? 14 : 22); g.restore()
      }
      // One minute to go.
      for (const [h, l, w] of [[-1 / 60 / 12, 210, 17], [-1 / 60, 320, 11]]) {
        g.save(); g.translate(x, y); g.rotate(h * Math.PI * 2)
        g.beginPath(); g.moveTo(-w, 30); g.lineTo(-w * 0.55, -l * 0.8); g.lineTo(0, -l); g.lineTo(w * 0.55, -l * 0.8); g.lineTo(w, 30); g.fill(); g.restore()
      }
      g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill()
      lijst(g, 26, 26, 5, 0.9); lijst(g, 42, 26, 2, 0.6)
    }, [B / 2, H * 0.6]),
    'middernacht-waaiers': () => deco((g) => {
      const r = 120
      for (let j = 20; j >= -1; j--) for (let i = -1; i < 10; i++) {
        const x = i * 2 * r + (j % 2 ? r : 0)
        const y = H + 60 - (j * r) / 2
        g.save()
        g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.closePath()
        g.fillStyle = '#06262E'; g.fill()
        const diep = 0.14 + 0.5 * Math.min(1, Math.abs(y - H * 0.44) / (H * 0.56)) ** 2
        for (const [q, w] of [[r, 4], [r * 0.82, 2], [r * 0.34, 2]]) { g.globalAlpha = diep; g.lineWidth = w; g.beginPath(); g.arc(x, y, q, Math.PI, 0); g.stroke() }
        for (let n = 1; n < 10; n++) {
          const h = Math.PI + (n * Math.PI) / 10
          g.beginPath(); g.moveTo(x + Math.cos(h) * r * 0.34, y + Math.sin(h) * r * 0.34); g.lineTo(x + Math.cos(h) * r * 0.82, y + Math.sin(h) * r * 0.82); g.stroke()
        }
        g.restore()
      }
      lijst(g, 26, 26, 5, 0.9)
    }),
    'middernacht-stad': () => deco((g) => {
      stralen(g, B / 2, H, 30, 200, 1250, 0.34, Math.PI, Math.PI * 2)
      const toren = (x, b, h, kleur, a) => {
        const stap = [[1, 0], [0.76, 0.62], [0.52, 0.8], [0.28, 0.91]]
        stap.forEach(([d, v], i) => {
          const top = h * (stap[i + 1]?.[1] ?? 1)
          g.fillStyle = kleur
          g.fillRect(x - (b * d) / 2, H - top, b * d, top - h * v)
          g.globalAlpha = a; g.lineWidth = 3; g.strokeRect(x - (b * d) / 2, H - top, b * d, top - h * v + 4); g.globalAlpha = 1
        })
        g.globalAlpha = a; g.lineWidth = 4; g.beginPath(); g.moveTo(x, H - h); g.lineTo(x, H - h - 60); g.stroke()
        g.lineWidth = 2
        for (let i = -3; i <= 3; i++) { g.globalAlpha = a * 0.55; g.beginPath(); g.moveTo(x + (i * b) / 8, H); g.lineTo(x + (i * b) / 8, H - h * (Math.abs(i) > 2 ? 0.6 : Math.abs(i) > 1 ? 0.78 : 0.9)); g.stroke() }
        g.globalAlpha = 1
      }
      for (const [x, b, h] of [[130, 210, 560], [420, 190, 420], [700, 200, 330], [1220, 200, 330], [1500, 190, 420], [1790, 210, 560]]) toren(x, b, h, '#0A3A45', 0.45)
      for (const [x, b, h] of [[20, 190, 400], [270, 180, 330], [560, 170, 240], [1360, 170, 240], [1650, 180, 330], [1900, 190, 400]]) toren(x, b, h, '#052027', 0.95)
    }, [B / 2, H]),
    'middernacht-bubbels': () => deco((g) => {
      for (let i = 0; i < 230; i++) {
        const kant = toeval() ** 1.7 * 760
        const x = i % 2 ? kant : B - kant
        const y = toeval() * H
        const r = 4 + toeval() ** 3 * 62
        const a = 0.25 + toeval() * 0.6
        g.fillStyle = `rgba(217,181,106,${a * 0.1})`
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fill()
        cirkel(g, x, y, r, r > 30 ? 3 : 2, a)
        if (r > 14) { g.globalAlpha = a; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r * 0.7, Math.PI * 1.05, Math.PI * 1.45); g.stroke(); g.globalAlpha = 1 }
      }
      lijst(g, 26, 26, 5, 0.9); lijst(g, 42, 26, 2, 0.6)
    }),

    'quizavond-blokken': () => avond((g) => {
      const n = 16
      for (let i = 0; i < n; i++) {
        const x = 24 + i * 118
        const rand = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2)
        const hoog = Math.round(1 + rand * 5.5 + [0, 2, 1, 3, 0, 1][i % 6] * 0.8)
g.fillStyle = verloop(g, [[0, `${ACC[i % 5]}00`], [1, `${ACC[i % 5]}30`]], 0, H - 640, null, 0, H - 200); blok(g, x, H - 640, 102, 720, 26)
        g.fillStyle = ACC[i % 5]
        for (let j = 0; j < hoog; j++) { g.globalAlpha = 0.95 - j * 0.09; blok(g, x + 10, H - 72 - j * 72, 82, 62, 14) }
      }
      g.globalAlpha = 1
    }),
    'quizavond-lampen': () => avond((g) => {
      ;[[230, 250, 0], [595, 170, 1], [960, 280, 2], [1325, 170, 3], [1690, 250, 4]].forEach(([x, y, k]) => {
        const kl = ACC[k]
        g.save()
        g.beginPath(); g.moveTo(x - 86, y); g.lineTo(x - 430, H); g.lineTo(x + 430, H); g.lineTo(x + 86, y); g.closePath()
        g.fillStyle = verloop(g, [[0, `${kl}77`], [0.5, `${kl}1c`], [1, `${kl}00`]], x, y, null, x, H)
        g.fill()
        g.restore()
        g.fillStyle = '#3A4258'; g.fillRect(x - 3, 0, 6, y - 90)
        g.fillStyle = kl
        g.beginPath(); g.moveTo(x - 118, y); g.quadraticCurveTo(x - 104, y - 88, x - 26, y - 96); g.lineTo(x + 26, y - 96); g.quadraticCurveTo(x + 104, y - 88, x + 118, y); g.closePath(); g.fill()
        blok(g, x - 18, y - 120, 36, 40, 10)
        g.fillStyle = '#FFF4D6'; g.beginPath(); g.ellipse(x, y, 92, 15, 0, 0, 7); g.fill()
      })
      g.fillStyle = '#161B2A'; blok(g, -40, H - 60, B + 80, 120, 26)
    }),
    'quizavond-cirkels': () => avond((g) => {
      const bogen = (x, y, kl, r) => kl.forEach((k, i) => { g.strokeStyle = ACC[k]; g.lineWidth = 46; g.globalAlpha = 0.92; g.beginPath(); g.arc(x, y, r - i * 66, 0, 7); g.stroke() })
      bogen(0, H, [0, 1, 2, 3, 4], 420)
      bogen(B, 0, [4, 3, 2, 1, 0], 420)
      g.globalAlpha = 1
    }),
    'quizavond-vragen': () => avond((g) => {
      g.textAlign = 'center'; g.textBaseline = 'middle'
      ;[[170, 300, 460, 0, -12], [520, 830, 380, 4, 10], [960, 260, 300, 2, -6], [1400, 850, 400, 3, -10], [1760, 330, 480, 1, 12]].forEach(([x, y, m, k, h]) => {
        g.save(); g.translate(x, y); g.rotate((h * Math.PI) / 180); g.font = `400 ${m}px Anton`; g.fillStyle = ACC[k]; g.globalAlpha = 0.34; g.fillText('?', 0, 0); g.restore()
      })
    }),

    'zeshoek-raat': () => raat((g) => {
      const rand = (x, y) => Math.min(1, Math.hypot((x - B / 2) / (B * 0.52), (y - H * 0.5) / (H * 0.62)))
      veld(92, (x, y) => {
        const a = rand(x, y)
        zeshoek(g, x, y, 86); g.strokeStyle = '#8890FF'; g.globalAlpha = 0.05 + a * 0.16; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1
      })
      veld(92, (x, y, i, j) => {
        const a = rand(x, y)
        if (a < 0.72 || toeval() > 0.34) return
        const k = NEON[Math.abs(i * 2 + j) % 6]
        zeshoek(g, x, y, 80); g.fillStyle = `${k}22`; g.fill(); gloei(g, k, 4, a)
      })
    }),
    'zeshoek-tunnel': () => raat((g) => {
      for (let n = 14; n > 0; n--) {
        const r = 60 * 1.27 ** n
        zeshoek(g, B / 2, H * 0.48, r, true)
        gloei(g, NEON[n % 6], 2 + n * 0.5, Math.min(1, n / 9))
      }
      g.strokeStyle = '#8890FF'; g.lineWidth = 2; g.globalAlpha = 0.25
      for (let i = 0; i < 6; i++) { const h = (i * Math.PI) / 3; g.beginPath(); g.moveTo(B / 2 + Math.cos(h) * 140, H * 0.48 + Math.sin(h) * 140); g.lineTo(B / 2 + Math.cos(h) * 1500, H * 0.48 + Math.sin(h) * 1500); g.stroke() }
      g.globalAlpha = 1
      g.fillStyle = verloop(g, [[0, 'rgba(0,0,0,.75)'], [1, 'rgba(0,0,0,0)']], B / 2, H * 0.48, 100, B / 2, H * 0.48, 800); g.fillRect(0, 0, B, H)
    }),
    'zeshoek-podium': () => raat((g) => {
      const hor = H * 0.62
      g.fillStyle = verloop(g, [[0, 'rgba(213,0,249,0)'], [0.8, 'rgba(213,0,249,.26)'], [1, 'rgba(0,229,255,.4)']], 0, hor - 420, null, 0, hor); g.fillRect(0, hor - 420, B, 420)
      g.fillStyle = '#04040B'; g.fillRect(0, hor, B, H - hor)
      // A floor of hexagons that runs away to the horizon.
      const punt = (x, z) => { const p = 1 / z; return [B / 2 + x * p * 900, hor + p * 420] }
      g.lineWidth = 2.5
      for (let j = 0; j < 30; j++) for (let i = -22; i <= 22; i++) {
        const cx = i * 0.5196 + (j % 2 ? 0.2598 : 0), cz = 0.75 + j * 0.45
        g.beginPath()
        for (let n = 0; n < 6; n++) { const h = (n * Math.PI) / 3 + Math.PI / 6; const [a, b] = punt(cx + Math.cos(h) * 0.29, Math.max(0.3, cz + Math.sin(h) * 0.29)); g[n ? 'lineTo' : 'moveTo'](a, b) }
        g.closePath()
        g.strokeStyle = '#00E5FF'; g.globalAlpha = Math.max(0.04, 0.62 - j * 0.03); g.stroke()
        if ((i * 7 + j * 5) % 11 === 0) { g.fillStyle = NEON[Math.abs(i + j) % 6]; g.globalAlpha *= 0.4; g.fill() }
      }
      g.globalAlpha = 1
      g.beginPath(); g.moveTo(0, hor); g.lineTo(B, hor); gloei(g, '#00E5FF', 4)
      for (const [x, y, r, k] of [[180, 270, 150, 1], [430, 130, 80, 0], [1740, 270, 150, 4], [1490, 130, 80, 2]]) { zeshoek(g, x, y, r); gloei(g, NEON[k], 6); zeshoek(g, x, y, r * 0.78); gloei(g, NEON[k], 2, 0.5) }
    }),
  }
}

const browser = await chromium.launch()
const page = await browser.newPage()
const letter = (naam, bestand) => `@font-face{font-family:'${naam}';src:url(data:font/woff2;base64,${bestand})}`
const { readFileSync } = await import('node:fs')
const lees = (n) => readFileSync(new URL(`../src/quiz/fonts/${n}.woff2`, import.meta.url)).toString('base64')
await page.setContent(`<style>${letter('Limelight', lees('limelight'))}${letter('Anton', lees('anton'))}</style><p style="font-family:Limelight">X</p><p style="font-family:Anton">X</p>`)
await page.evaluate(() => document.fonts.ready)
await page.evaluate(`window.decors = (${tekenaar})()`)
const alle = await page.evaluate(() => Object.keys(window.decors))
for (const naam of alle.filter((n) => n.includes(process.argv[2] || ''))) {
  const url = await page.evaluate((n) => window.decors[n]().toDataURL('image/webp', n.startsWith('kersttrui') ? 0.5 : 0.82), naam)
  const data = Buffer.from(url.split(',')[1], 'base64')
  writeFileSync(new URL(`${naam}.webp`, UIT), data)
  console.log(naam, Math.round(data.length / 1000), 'kB')
}
await browser.close()
