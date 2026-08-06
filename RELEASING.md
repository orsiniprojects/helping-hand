# Releasing

## One-time setup (Tommy — publishing stays your decision)

1. **npm org:** create the `helpinghand` organization on npmjs.com (free plan). Availability last
   verified **2026-08-06**: `helpinghand`, `@helpinghand/core`, `@helpinghand/react` all free —
   re-check before creating.
2. **(Recommended) reserve the bare name** at first publish: a tiny `helpinghand` package whose
   README points at the scoped packages. Decision at publish time; nothing in this repo.
3. **Token:** npm → Access Tokens → Granular, packages+scopes: `@helpinghand`, permission:
   Read/Write → save as the `NPM_TOKEN` repository secret.
4. **Repo setting:** Settings → Actions → General → enable "Allow GitHub Actions to create
   and approve pull requests" — the version-PR job needs it to open the Version Packages PR.
5. Master must be green (both CI jobs) with version consts in sync.

## Day to day

Every user-facing change lands with a changeset: `pnpm changeset` (pick the bump, one-line
summary). On each master push, the Release workflow maintains a **"chore: version packages"** PR —
it runs `pnpm run version`, which also rewrites the `export const version` consts and the
lockfile, so the sync check stays green.

## Publishing (manual, deliberate)

1. Merge the version PR (review the CHANGELOGs; CI re-verifies everything including version sync).
2. Actions → **Release** → Run workflow → tick **publish** → run. The job installs, builds, runs
   the full unit suites, re-checks version sync, `pnpm publish -r --access public` (workspace
   ranges rewritten natively; private `docs` skipped; already-published versions skipped),
   `changeset tag`, and pushes the tags.
3. Verify: `npm view @helpinghand/core version && npm view @helpinghand/react version`, then a
   scratch-dir install smoke: `npm i @helpinghand/react @helpinghand/core @base-ui/react react react-dom`.

## Notes

- The first publish ships the current `0.1.0`s and needs NO pending changesets.
- Never unpublish — `npm deprecate` instead.
- Packages version independently; react's dependency on core is bumped automatically
  (`updateInternalDependencies: "patch"`).
- Consider `npm publish --provenance` (needs `id-token: write` on the publish job) once
  publishing is routine — free supply-chain attestation for a public repo.
