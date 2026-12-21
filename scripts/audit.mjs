import fs from 'node:fs'
import path from 'node:path'

const PUB_PHOTOS = 'public/photos'
const TRIPS_DIR = 'src/content/trips'
const HERO_WIDTH = 2880
const HERO_HEIGHT = 900
const HERO_SM_WIDTH = 1920
const HERO_SM_HEIGHT = 600
const CARD_WIDTH = 760
const CARD_HEIGHT = 420

function readWebpSize(filePath) {
  const buf = Buffer.alloc(32)
  const fd = fs.openSync(filePath, 'r')
  try {
    fs.readSync(fd, buf, 0, 32, 0)
  } finally {
    fs.closeSync(fd)
  }
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
    return null
  }
  const chunk = buf.toString('ascii', 12, 16)
  if (chunk === 'VP8X') {
    return {
      width: 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16)),
      height: 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16)),
    }
  }
  if (chunk === 'VP8 ') {
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
    }
  }
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21)
    return {
      width: 1 + (bits & 0x3fff),
      height: 1 + ((bits >> 14) & 0x3fff),
    }
  }
  return null
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) walkFiles(p, out)
    else if (/\.(ts|tsx|html|css)$/.test(entry.name)) out.push(p)
  }
  return out
}

const errors = []

// 1. Validate manifest <-> loaders <-> trip files 1-to-1
const manifestTxt = fs.readFileSync(path.join(TRIPS_DIR, 'manifest.ts'), 'utf8')
const indexTxt = fs.readFileSync(path.join(TRIPS_DIR, 'index.ts'), 'utf8')
const manifestIds = [...manifestTxt.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1])
const loaderIds = [...indexTxt.matchAll(/'([^']+)':\s*\(\)\s*=>/g)].map((m) => m[1])
const tripFiles = fs
  .readdirSync(TRIPS_DIR)
  .filter((f) => f.endsWith('.ts') && f !== 'index.ts' && f !== 'manifest.ts')
  .sort()
const fileIds = tripFiles.map((f) => f.replace(/\.ts$/, ''))

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x))
if (!sameSet(manifestIds, loaderIds) || !sameSet(manifestIds, fileIds)) {
  errors.push(`Trip ID mismatch: manifest=${manifestIds.length}, loaders=${loaderIds.length}, files=${fileIds.length}`)
}

// 2. Scan source files for forbidden terms & removed fields
const srcFiles = [...walkFiles('src'), 'index.html']
for (const file of srcFiles) {
  const txt = fs.readFileSync(file, 'utf8')
  for (const pat of ['Fconut', 'routeSummary', 'roundTrip', 'ALL_TRIPS', '.allPhotos']) {
    if (txt.includes(pat)) {
      errors.push(`Forbidden/stale token "${pat}" in ${file}`)
    }
  }
  if (/\bsummary\s*:/.test(txt) || /\.summary\b/.test(txt)) {
    errors.push(`Removed "summary" field in ${file}`)
  }
}

// 3. Validate trip metadata & referenced assets
const indexHtmlTxt = fs.readFileSync('index.html', 'utf8')
for (const m of indexHtmlTxt.matchAll(/href="\.\/photos\/([^"]+\.webp)"/g)) {
  if (!fs.existsSync(path.join(PUB_PHOTOS, m[1]))) {
    errors.push(`Broken preload image in index.html: ${m[1]}`)
  }
}

const referenced = new Set()
for (const m of manifestTxt.matchAll(/\.\/photos\/([^'"\s]+\.webp)/g)) {
  referenced.add(m[1])
  if (!fs.existsSync(path.join(PUB_PHOTOS, m[1]))) {
    errors.push(`Broken manifest image: ${m[1]}`)
  }
}

let dayPhotos = 0
for (const f of tripFiles) {
  const id = f.replace(/\.ts$/, '')
  const blockMatch = manifestTxt.match(new RegExp(`\\{\\s*id:\\s*'${id}'[\\s\\S]*?\\},`))
  const block = blockMatch ? blockMatch[0] : ''
  const daysCount = Number((block.match(/daysCount:\s*(\d+)/) || [])[1])
  const startDate = (block.match(/startDate:\s*'([^']+)'/) || [])[1]
  const endDate = (block.match(/endDate:\s*'([^']+)'/) || [])[1]
  const title = (block.match(/title:\s*'([^']+)'/) || [])[1]
  const cover = (block.match(/cover:\s*'([^']+)'/) || [])[1]

  const txt = fs.readFileSync(path.join(TRIPS_DIR, f), 'utf8')
  const daysIdx = txt.indexOf('days: [')
  const beforeDays = txt.slice(0, daysIdx)
  const daysTxt = txt.slice(daysIdx)

  const dayNums = [...daysTxt.matchAll(/^\s{6}day:\s*(\d+),/gm)].map((m) => Number(m[1]))
  const dayDates = [...daysTxt.matchAll(/^\s{6}date:\s*'([^']+)',/gm)].map((m) =>
    m[1].replace(/\./g, '-')
  )
  const daySet = new Set(dayNums)

  if (dayNums.length !== daysCount) {
    errors.push(`${id}: daysCount=${daysCount} but found ${dayNums.length} days`)
  }
  if (dayDates[0] !== startDate) {
    errors.push(`${id}: startDate=${startDate} but first day=${dayDates[0]}`)
  }
  if (dayDates[dayDates.length - 1] !== endDate) {
    errors.push(`${id}: endDate=${endDate} but last day=${dayDates[dayDates.length - 1]}`)
  }
  if (!title.includes(`${daysCount} 日`)) {
    errors.push(`${id}: title "${title}" does not match daysCount=${daysCount}`)
  }

  const wpIds = [...beforeDays.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1])
  if (new Set(wpIds).size !== wpIds.length) {
    errors.push(`${id}: duplicate waypoint id detected`)
  }
  for (const m of beforeDays.matchAll(/dayNumbers:\s*\[([^\]]+)\]/g)) {
    for (const n of m[1].split(',').map((s) => Number(s.trim()))) {
      if (!daySet.has(n)) errors.push(`${id}: invalid waypoint dayNumber ${n}`)
    }
  }
  for (const m of beforeDays.matchAll(/day:\s*(\d+),/g)) {
    const n = Number(m[1])
    if (n > 0 && !daySet.has(n)) errors.push(`${id}: invalid segment day ${n}`)
  }

  const photoSrcs = new Set()
  for (const m of daysTxt.matchAll(/\.\/photos\/([^'"\s]+\.webp)/g)) {
    referenced.add(m[1])
    photoSrcs.add(`./photos/${m[1]}`)
    dayPhotos++
    if (!fs.existsSync(path.join(PUB_PHOTOS, m[1]))) {
      errors.push(`${id}: broken day photo ${m[1]}`)
    }
  }
  if (cover && !photoSrcs.has(cover)) {
    errors.push(`${id}: cover ${cover} not found in day photos`)
  }
}

// 4. Audit public/photos files, thumb parity, and hero dimensions
let fullCount = 0
let thumbCount = 0
let totalBytes = 0

for (const d of fs.readdirSync(PUB_PHOTOS).sort()) {
  const dir = path.join(PUB_PHOTOS, d)
  if (!fs.statSync(dir).isDirectory()) continue

  const fullDayFiles = new Set()
  const thumbFiles = new Set()
  let hasHero = false
  let hasHeroSm = false
  let hasCard = false

  for (const file of fs.readdirSync(dir)) {
    const fp = path.join(dir, file)
    if (file === 'thumbs') {
      for (const tf of fs.readdirSync(fp)) {
        const tfp = path.join(fp, tf)
        totalBytes += fs.statSync(tfp).size
        if (/\.jpe?g$/i.test(tf)) {
          errors.push(`Leftover JPG thumb: ${d}/thumbs/${tf}`)
        } else if (tf.endsWith('.webp')) {
          thumbCount++
          thumbFiles.add(tf)
          if (!referenced.has(`${d}/${tf}`)) {
            errors.push(`Orphan thumb: ${d}/thumbs/${tf}`)
          }
        }
      }
    } else {
      totalBytes += fs.statSync(fp).size
      if (/\.jpe?g$/i.test(file)) {
        errors.push(`Leftover JPG photo: ${d}/${file}`)
      } else if (file.endsWith('.webp')) {
        fullCount++
        if (file === 'cover-hero.webp') {
          hasHero = true
          if (!referenced.has(`${d}/${file}`)) errors.push(`Orphan photo: ${d}/${file}`)
          const size = readWebpSize(fp)
          if (!size || size.width !== HERO_WIDTH || size.height !== HERO_HEIGHT) {
            errors.push(
              `Invalid hero size for ${d}/${file}: ${size ? `${size.width}x${size.height}` : 'unreadable'} (expected ${HERO_WIDTH}x${HERO_HEIGHT})`
            )
          }
        } else if (file === 'cover-hero-sm.webp') {
          hasHeroSm = true
          const size = readWebpSize(fp)
          if (!size || size.width !== HERO_SM_WIDTH || size.height !== HERO_SM_HEIGHT) {
            errors.push(
              `Invalid hero-sm size for ${d}/${file}: ${size ? `${size.width}x${size.height}` : 'unreadable'} (expected ${HERO_SM_WIDTH}x${HERO_SM_HEIGHT})`
            )
          }
        } else if (file === 'cover-card.webp') {
          hasCard = true
          if (!referenced.has(`${d}/${file}`)) errors.push(`Orphan photo: ${d}/${file}`)
          const size = readWebpSize(fp)
          if (!size || size.width !== CARD_WIDTH || size.height !== CARD_HEIGHT) {
            errors.push(
              `Invalid card cover size for ${d}/${file}: ${size ? `${size.width}x${size.height}` : 'unreadable'} (expected ${CARD_WIDTH}x${CARD_HEIGHT})`
            )
          }
        } else {
          if (!referenced.has(`${d}/${file}`)) errors.push(`Orphan photo: ${d}/${file}`)
          fullDayFiles.add(file)
        }
      }
    }
  }

  if (!hasHero) errors.push(`Missing cover-hero.webp in ${d}`)
  if (!hasHeroSm) errors.push(`Missing cover-hero-sm.webp in ${d}`)
  if (!hasCard) errors.push(`Missing cover-card.webp in ${d}`)

  for (const f of fullDayFiles) {
    if (!thumbFiles.has(f)) errors.push(`Missing thumb for ${d}/${f}`)
  }
  for (const f of thumbFiles) {
    if (!fullDayFiles.has(f)) errors.push(`Extra thumb without full image: ${d}/thumbs/${f}`)
  }
}

// 5. Audit public/illustrations references & orphan check
const PUB_ILLUSTRATIONS = 'public/illustrations'
let illustrationCount = 0
if (fs.existsSync(PUB_ILLUSTRATIONS)) {
  const referencedIllustrations = new Set()
  const allSrcText = srcFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n')
  for (const m of allSrcText.matchAll(/\.\/illustrations\/([a-z0-9_-]+\.webp)/gi)) {
    referencedIllustrations.add(m[1])
    if (!fs.existsSync(path.join(PUB_ILLUSTRATIONS, m[1]))) {
      errors.push(`Broken illustration reference: ${m[1]}`)
    }
  }
  for (const id of manifestIds) {
    if (fs.existsSync(path.join(PUB_ILLUSTRATIONS, `trip-${id}.webp`))) {
      referencedIllustrations.add(`trip-${id}.webp`)
    }
  }
  for (const file of fs.readdirSync(PUB_ILLUSTRATIONS)) {
    if (!file.endsWith('.webp')) continue
    illustrationCount++
    if (!referencedIllustrations.has(file)) {
      errors.push(`Orphan illustration: public/illustrations/${file}`)
    }
  }
}

console.log(
  `Audit: ${tripFiles.length} trips | ${dayPhotos} day photos | ${fullCount + thumbCount} WebP (full: ${fullCount}, thumbs: ${thumbCount}) | ${illustrationCount} illustrations | ${(totalBytes / 1024 / 1024).toFixed(2)} MB`
)

if (errors.length > 0) {
  console.error(`\nFound ${errors.length} issue(s):`)
  for (const err of errors) console.error(`  - ${err}`)
  process.exit(1)
}

console.log('Audit passed with 0 issues.')
