import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = fileURLToPath(new URL('..', import.meta.url))
const manifest = JSON.parse(readFileSync(join(root, 'public/manifest.webmanifest'), 'utf8')) as { icons: { src: string }[] }
const touch = /rel="apple-touch-icon" href="([^"]+)"/.exec(readFileSync(join(root, 'index.html'), 'utf8'))?.[1] ?? 'no apple-touch-icon'
const referenced = [...manifest.icons.map((icon) => icon.src), touch]

// Chrome 144 and later take an installed app's icon as unchanged while its address is unchanged, and do not fetch the
// picture again. So each file is named after its picture: a redrawn icon gets a new address, or installed apps keep the
// old one. `py tools/make_icons.py` draws the icons, names them and writes the addresses.
describe('the installed app’s icons', () => {
  it.each(referenced)('%s is named after its picture', (src) => {
    const picture = readFileSync(join(root, 'public', src))
    const print = createHash('sha256').update(picture).digest('hex').slice(0, 8)
    expect(src).toMatch(new RegExp(`\\.${print}\\.png$`))
  })

  it('are the only pictures in their folder', () => {
    expect(readdirSync(join(root, 'public/icons')).sort()).toEqual(referenced.map((src) => src.replace('/icons/', '')).sort())
  })
})
