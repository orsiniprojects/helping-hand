import { execSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Packs the CURRENT package directory (cwd) for real — a dry-run is not guaranteed to run
// prepack — into a throwaway dir, and asserts the release-critical files are inside.
const dest = mkdtempSync(join(tmpdir(), 'hh-pack-'))
try {
  const out = execSync(`npm pack --json --pack-destination ${JSON.stringify(dest)}`, { encoding: 'utf8' })
  const [{ files }] = JSON.parse(out)
  const names = files.map((f) => f.path)
  const required = ['LICENSE', 'README.md', 'dist/index.js', 'dist/index.cjs', 'dist/index.d.ts', 'dist/styles.css']
  const missing = required.filter((f) => !names.includes(f))
  if (missing.length > 0) {
    console.error(`tarball is missing: ${missing.join(', ')}`)
    process.exit(1)
  }
  console.log(`tarball ok (${names.length} files, LICENSE included)`)
} finally {
  rmSync(dest, { recursive: true, force: true })
}
