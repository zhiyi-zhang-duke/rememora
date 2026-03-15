import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import sharp from 'sharp'

const rootDir = process.cwd()
const source = path.join(rootDir, 'icon.png')
const targetDir = path.join(rootDir, 'public', 'icons')

const outputs = [
  { size: 192, file: 'icon-192.png' },
  { size: 512, file: 'icon-512.png' },
  { size: 180, file: 'apple-touch-icon.png' },
]

await mkdir(targetDir, { recursive: true })

await Promise.all(
  outputs.map(async ({ size, file }) => {
    const destination = path.join(targetDir, file)
    await sharp(source)
      .resize(size, size, { fit: 'cover' })
      .png()
      .toFile(destination)
  }),
)

console.log(`Generated ${outputs.length} icons from ${source}`)
