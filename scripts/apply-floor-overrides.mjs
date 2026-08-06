import { readFileSync, writeFileSync } from 'node:fs'

// CI floor leg (react 18 + Base UI 1.3.0): inject pnpm.overrides, then a non-frozen install
// re-resolves the tree. Applied only inside the workflow's checkout — never committed.
const manifest = JSON.parse(readFileSync('package.json', 'utf8'))
manifest.pnpm = {
  ...manifest.pnpm,
  overrides: {
    react: '18.3.1',
    'react-dom': '18.3.1',
    '@types/react': '^18.3.0',
    '@types/react-dom': '^18.3.0',
    '@base-ui/react': '1.3.0',
  },
}
writeFileSync('package.json', JSON.stringify(manifest, null, 2) + '\n')
console.log('floor overrides applied: react 18.3.1 · @base-ui/react 1.3.0')
