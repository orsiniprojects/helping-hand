import { readFileSync, writeFileSync } from 'node:fs'

for (const pkg of ['packages/core', 'packages/react']) {
  const { version } = JSON.parse(readFileSync(`${pkg}/package.json`, 'utf8'))
  const file = `${pkg}/src/index.ts`
  const source = readFileSync(file, 'utf8')
  const next = source.replace(/export const version = '[^']+'/, `export const version = '${version}'`)
  if (next !== source) {
    writeFileSync(file, next)
    console.log(`${file} → ${version}`)
  }
}
