import { readFileSync } from 'node:fs'

const packages = ['packages/core', 'packages/react']
let failed = false
for (const pkg of packages) {
  const manifest = JSON.parse(readFileSync(`${pkg}/package.json`, 'utf8'))
  const source = readFileSync(`${pkg}/src/index.ts`, 'utf8')
  const match = source.match(/export const version = '([^']+)'/)
  if (!match) {
    console.error(`${pkg}: no \`export const version = '…'\` found in src/index.ts`)
    failed = true
    continue
  }
  if (match[1] !== manifest.version) {
    console.error(`${pkg}: src const '${match[1]}' ≠ package.json '${manifest.version}' — run: node scripts/sync-version-consts.mjs`)
    failed = true
  }
}
if (failed) process.exit(1)
console.log('version consts in sync')
