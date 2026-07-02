// KanFlow アイコン生成（依存ゼロ・RGBA PNG）
// デザイン: インディゴグラデーション背景 + 3列かんばんカード
const zlib = require('zlib')
const fs = require('fs')

function crc32(buf) {
  const table = (() => {
    const t = new Uint32Array(256)
    for (let i = 0; i < 256; i++) {
      let c = i
      for (let j = 0; j < 8; j++) c = (c & 1) ? 0xEDB88320 ^ (c >>> 1) : c >>> 1
      t[i] = c
    }
    return t
  })()
  let crc = 0xFFFFFFFF
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8)
  return (crc ^ 0xFFFFFFFF) >>> 0
}

function pngChunk(type, data) {
  const t = Buffer.from(type, 'ascii')
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])))
  return Buffer.concat([len, t, data, crc])
}

// Signed distance field for rounded rect (negative = inside)
function sdf(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - hw + r
  const qy = Math.abs(py - cy) - hh + r
  return Math.sqrt(Math.max(qx, 0) ** 2 + Math.max(qy, 0) ** 2) + Math.min(Math.max(qx, qy), 0) - r
}

function lerp(a, b, t) { return a + (b - a) * t }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)) }
function aa(sd) { return clamp(0.5 - sd, 0, 1) }  // 1px anti-alias

function makePNG(S) {
  const P = n => Math.round(n * S / 256)

  // Gradient: indigo-800 → indigo-500
  const c1 = [55, 48, 163]
  const c2 = [79, 70, 229]

  // Icon rounded rect
  const bgR = P(44)

  // 3 columns layout
  const colH = P(162)
  const colW = P(56)
  const colGap = P(13)
  const colR = P(10)
  const totalW = colW * 3 + colGap * 2
  const colStartX = Math.round((S - totalW) / 2)
  const colY = Math.round((S - colH) / 2) + P(4)
  const colXs = [
    colStartX,
    colStartX + colW + colGap,
    colStartX + colW * 2 + colGap * 2,
  ]

  // Column header strip
  const hdrH = P(20)

  // Cards
  const cPad  = P(7)
  const cardW = colW - cPad * 2
  const cardH = P(28)
  const cardGap = P(8)
  const cardR = P(5)
  const cardTopY = colY + hdrH + P(8)

  const cardsPerCol = [3, 2, 1]
  const cardOpacity = [0.90, 0.78, 0.60]

  const raw = []

  for (let y = 0; y < S; y++) {
    raw.push(0)
    for (let x = 0; x < S; x++) {
      // Outer rounded rect SDF
      const bgSd = sdf(x + 0.5, y + 0.5, S / 2, S / 2, S / 2, S / 2, bgR)
      if (bgSd > 1) { raw.push(0, 0, 0, 0); continue }

      const bgAlpha = aa(bgSd)

      // Background gradient (diagonal)
      const t = (x + y) / (S * 2)
      let R = lerp(c1[0], c2[0], t)
      let G = lerp(c1[1], c2[1], t)
      let B = lerp(c1[2], c2[2], t)

      // Subtle top highlight
      const topFade = clamp((S * 0.55 - y) / (S * 0.55), 0, 1)
      R = lerp(R, 255, topFade * 0.12)
      G = lerp(G, 255, topFade * 0.10)
      B = lerp(B, 255, topFade * 0.08)

      // Draw 3 columns
      for (let ci = 0; ci < 3; ci++) {
        const cx = colXs[ci]

        // Column background
        const colSd = sdf(x + 0.5, y + 0.5, cx + colW / 2, colY + colH / 2, colW / 2, colH / 2, colR)
        if (colSd < 1) {
          const a = aa(colSd) * 0.18
          R = lerp(R, 255, a); G = lerp(G, 255, a); B = lerp(B, 255, a)
        }

        // Column header strip
        const hdrSd = sdf(x + 0.5, y + 0.5, cx + colW / 2, colY + hdrH / 2, colW / 2, hdrH / 2, colR)
        if (hdrSd < 1) {
          const a = aa(hdrSd) * 0.18
          R = lerp(R, 255, a); G = lerp(G, 255, a); B = lerp(B, 255, a)
        }

        // Cards
        const n = cardsPerCol[ci]
        const op = cardOpacity[ci]
        for (let k = 0; k < n; k++) {
          const cardX = cx + cPad
          const cardYk = cardTopY + k * (cardH + cardGap)
          const cSd = sdf(x + 0.5, y + 0.5, cardX + cardW / 2, cardYk + cardH / 2, cardW / 2, cardH / 2, cardR)
          if (cSd < 1) {
            const a = aa(cSd) * op
            R = lerp(R, 255, a); G = lerp(G, 255, a); B = lerp(B, 255, a)
          }
        }
      }

      const pixA = Math.round(bgAlpha * 255)
      raw.push(clamp(Math.round(R), 0, 255), clamp(Math.round(G), 0, 255), clamp(Math.round(B), 0, 255), pixA)
    }
  }

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4)
  ihdr[8] = 8; ihdr[9] = 6  // RGBA

  const idat = zlib.deflateSync(Buffer.from(raw), { level: 6 })

  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))])
}

if (!fs.existsSync('build')) fs.mkdirSync('build')
fs.writeFileSync('build/icon.png', makePNG(512))
console.log('✓ build/icon.png を生成しました (512×512)')
