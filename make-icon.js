// 256x256のシンプルなPNGアイコンを生成（依存ゼロ）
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
  const crcInput = Buffer.concat([t, data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(crcInput))
  return Buffer.concat([len, t, data, crc])
}

function makePNG(size) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  // IHDR
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8   // bit depth
  ihdr[9] = 2   // color type RGB
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0

  // ピクセルデータ（パープルグラデーション背景 + 中央に明るい丸）
  const raw = []
  const cx = size / 2, cy = size / 2, r = size * 0.35
  for (let y = 0; y < size; y++) {
    raw.push(0) // filter byte
    for (let x = 0; x < size; x++) {
      const dx = x - cx, dy = y - cy
      const dist = Math.sqrt(dx * dx + dy * dy)
      // 背景：パープル→ピンクグラデーション
      const t = (x + y) / (size * 2)
      let rr = Math.round(167 + t * 50)
      let gg = Math.round(139 - t * 60)
      let bb = Math.round(250 - t * 10)
      // 中央の明るい円
      if (dist < r) {
        const blend = 1 - dist / r
        rr = Math.round(rr * (1 - blend * 0.3) + 255 * blend * 0.3)
        gg = Math.round(gg * (1 - blend * 0.3) + 255 * blend * 0.3)
        bb = Math.round(bb * (1 - blend * 0.1) + 255 * blend * 0.1)
      }
      raw.push(Math.min(255, rr), Math.min(255, gg), Math.min(255, bb))
    }
  }

  const rawBuf = Buffer.from(raw)
  const idat = zlib.deflateSync(rawBuf, { level: 6 })
  const iend = Buffer.alloc(0)

  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', iend),
  ])
}

fs.writeFileSync('build/icon.png', makePNG(256))
console.log('icon.png を作成しました')
