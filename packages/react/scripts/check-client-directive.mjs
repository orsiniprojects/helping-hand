import { readFileSync } from 'node:fs'

let failed = false
for (const file of ['dist/index.js', 'dist/index.cjs']) {
  const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
  if (!/^['"]use client['"]/.test(source)) {
    console.error(`${file}: missing "use client" directive at byte 0`)
    failed = true
  }
}
if (failed) process.exit(1)
console.log('use client directive present in all dist entries')
