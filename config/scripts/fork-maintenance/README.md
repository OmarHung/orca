# Fork maintenance (OmarHung/orca)

This fork carries its own commits on top of upstream (`stablyai/orca`) releases.

| Branch        | Role                                                                 |
| ------------- | -------------------------------------------------------------------- |
| `main`        | Mirror of upstream `main`. Never commit here.                        |
| `omar/custom` | Upstream release tag + this fork's commits. Use and build from this. |
| `feat/*`      | New work, branched from `omar/custom` and merged back.               |

Remotes: `origin` = upstream, `fork` = `https://github.com/OmarHung/orca.git`.
`git rerere` is enabled locally so repeated conflict resolutions replay automatically.

## Following a new upstream release

```bash
git switch omar/custom
node config/scripts/fork-maintenance/sync-upstream.mjs v1.4.212 --push --build
```

This backs up the branch (`backup/omar-custom-<old tag>`), rebases the fork's commits onto the
new tag, runs `pnpm install --frozen-lockfile`, `pnpm tc` and focused tests, then with `--push`
force-with-lease pushes `omar/custom` and fast-forwards the fork's `main`, and with `--build`
builds the local app.

After the rebase it regenerates the Traditional Chinese catalog (see below) and commits it when
upstream added or changed Simplified Chinese strings.

On a conflict it stops. Resolve, `git add`, `git rebase --continue`, then re-run the same command:
an already-rebased branch is only verified, pushed, and built.

## Synthetic workspace swap

About 20 upstream-owned files compare against the floating terminal's id; the fork rewrites those
sites to `isLocalSyntheticWorkspaceId(...)` / `addLocalSyntheticWorkspaceIds(...)` so the SSH and
monday workspaces behave the same. When a sync conflicts in one of them, take upstream's version of
the file and rerun the codemod (the target list and rewrite rules are in the script); `--check`
lists any target file still carrying the raw comparison or no longer at its path, and `sync-upstream.mjs`
runs it before typechecking.

```bash
node config/scripts/fork-maintenance/apply-local-synthetic-workspace-swap.mjs          # rewrite
node config/scripts/fork-maintenance/apply-local-synthetic-workspace-swap.mjs --check  # exit 1 when stale
```

## From the app

A build made by `build-mac-local-arm64.mjs` stamps `orcaForkSource` (this checkout, branch, base
tag) into its package.json. That build never offers official releases. Its update card instead
reports a newer upstream release tag with the GitHub release notes of every release since the base
(one unauthenticated `api.github.com` request per check), and **Sync & update** runs
`sync-upstream.mjs <tag> --push --build --auto-worktree --events`, then installs the result through
Orca's local-build installer (one confirmation dialog, then restart).

`--auto-worktree` runs in whichever worktree has `omar/custom` checked out, creating
`<checkout>-omar-custom` beside this one if none does, so the checkout you develop in is untouched.
On a conflict the rebase is aborted (branch unchanged), a `git merge-tree` dry run
(`rebase-conflict-preview.mjs`) replays every fork commit in memory, and the card lists each
conflicting commit with its files (a Git too old for `merge-tree -X` shows just the first stop). The dry run continues past a conflict with the fork's side,
so a hand resolution can still make a later commit conflict. Then **Resolve with AI** (opens an
agent in that worktree with the exact rebase to redo and that list) or **Retry**.
Code: `src/main/fork-source-update/`.

## Local build (Apple Silicon)

### Prerequisites

- An Apple Silicon Mac with Xcode Command Line Tools (`xcode-select --install`), Node, and pnpm.
- An **Apple Development** signing identity in your keychain (Xcode → Settings → Accounts). The
  build signs with it; the in-app installer only accepts a build with the same valid signature.
- Dependencies installed: `pnpm install`.

### Build

```bash
git switch omar/custom        # build what you run; the app records this branch and base tag
node config/scripts/fork-maintenance/build-mac-local-arm64.mjs
```

It runs `pnpm run build:desktop` (typecheck + app bundles), builds the native Swift helpers,
then packages with electron-builder. Takes about 10 minutes. Output in `dist/`:

| File                                             | Use                                             |
| ------------------------------------------------ | ----------------------------------------------- |
| `mac-arm64/Orca.app`                             | The app.                                        |
| `Orca-<version>-arm64-mac.zip`, `latest-mac.yml` | What Orca's in-app local-build installer reads. |

The version is `<package version>-local.<timestamp>.<commit>`, and package.json carries
`orcaForkSource` so the app updates by syncing this fork (see "From the app").

### Install

First time, or to replace a build by hand: quit Orca (⌘Q), drag `dist/mac-arm64/Orca.app` onto
`/Applications`, reopen. Terminal sessions survive; the terminal daemon is a separate process.
Afterwards, updates come from the app's update card.

Alternative without quitting first: ⌥-click **Check for Updates** and choose `dist/latest-mac.yml`.
The picked build installs as built, right after its confirmation dialog: an upstream release offer
on the update card steps aside instead of turning **Update** into a sync, and comes back if you
cancel the pick. Background upstream checks leave the card alone while a local build is installing.

Check it took: **Check for Updates** should say you are on the latest version (a non-fork build
would instead offer the official release).

### Why not `pnpm build:mac`

This script differs in three ways, each for a problem hit on this machine:

- **Native helpers build arm64 only** (`--single-arch`). These Command Line Tools ship arm64-only
  Swift libraries, so the default arm64 + x86_64 universal link fails with
  `Undefined symbols for architecture x86_64`.
- **Packages `--mac zip --arm64` only**: no DMG, no x64 slice, so `pnpm install:release` is not
  needed.
- **Reuses `node_modules/electron/dist`** instead of downloading Electron from GitHub, which
  stalled until electron-builder's 10-minute timeout (`Timeout awaiting 'request'`).

### Troubleshooting

- `lipo: same architectures (arm64) found`: a stale universal binary is in the Swift build cache.
  Delete `native/computer-use-macos/.build/x86_64-apple-macosx` and rebuild.
- `node_modules/electron/dist is X, expected Y`: run `pnpm install`.
- Signing errors: confirm the identity with `security find-identity -v -p codesigning`.

Scripts live here, not in `package.json`, so upstream `package.json` edits never conflict.

## Fork strings (i18n overlay)

Upstream catalogs under `src/renderer/src/i18n/` (`locales/*.json` and
`en-runtime-required.json`) stay byte-identical to the release tag. Fork-only strings live in the
same nested shape under `src/renderer/src/fork-overlay/i18n/`, which mirrors that tree, and merge
over the upstream catalog at load time (fork entries win, `t('a.b.c')` call sites are unchanged):

- renderer `i18n.ts` and main `main-i18n.ts` call `fork-locale-overlay.ts` beside them;
- the localization scripts (`verify:localization-*`, `sync:localization-*`, protected copy,
  coverage) read catalogs through `fork-locale-overlay-files.mjs`, so they check what the app loads.

Add a fork string to `fork-overlay/i18n/locales/en.json` and `zh.json` (and
`fork-overlay/i18n/en-runtime-required.json` when it is plural or dynamic). A `pnpm
sync:localization-*` run writes the merged view back into the upstream files; move it out again:

```bash
node config/scripts/fork-maintenance/split-fork-locale-overlay.mjs            # against HEAD
node config/scripts/fork-maintenance/split-fork-locale-overlay.mjs --base v1.4.272
```

It moves every entry the working copy adds or changes into the overlay, drops overlay entries
upstream now ships with the same text, and restores the upstream file byte for byte.

## Traditional Chinese (zh-Hant overlay)

Traditional Chinese loads upstream's hand-translated `zh-Hant.json` plus the overlay
`src/renderer/src/fork-overlay/i18n/locales/zh-Hant.json`, merged like every other locale. Upstream
wins wherever it has a key; the overlay holds only what `zh-Hant.json` lacks: fork-only strings and
upstream strings it has not translated yet (otherwise those fall back to English). The overlay is
generated, never edited by hand:

```bash
node config/scripts/fork-maintenance/generate-zh-hant-overlay.mjs          # rewrite
node config/scripts/fork-maintenance/generate-zh-hant-overlay.mjs --check  # exit 1 when stale
```

It converts the merged `zh` catalog (upstream `zh.json` plus the zh overlay) with OpenCC
(`cn → twp`: characters plus Taiwan phrasing such as 文件→檔案, 默认→預設), applies
`zh-tw-term-overrides.json` for UI terms OpenCC leaves Mainland-style (智能体→代理, 终端→終端機,
通过→透過 where it means "via"), then drops every key `zh-Hant.json` has. To fix a fork-only
wording, add an override there rather than editing the JSON; to fix an upstream string, leave it, as
upstream owns it. OpenCC is installed into `node_modules/.cache`, not `package.json`, so the
lockfile keeps matching upstream.

`sync-upstream.mjs` regenerates the overlay after every rebase and commits it when it changed, so a
string upstream adds to `zh-Hant.json` leaves the overlay and a new `zh.json` string enters it. A
saved UI language of `zh-TW` from older fork builds still maps to `zh-Hant` (`ui-language.ts`).

## Private data guard

The fork is public and shares its object store with upstream's fork network, so anything pushed
stays retrievable by SHA even after a history rewrite. Three husky hooks block private data before
it is committed or pushed:

- `.husky/pre-commit` runs `private-data-guard.mjs --staged` on staged file names and added lines.
- `.husky/commit-msg` runs it with `--message-file` on the commit message.
- `.husky/pre-push` runs it with `--push` on every commit the push would publish (on no remote
  yet, minus rebased copies of commits the remote holds), one commit at a time: a value a later
  commit removes still ships in history. It also covers commits made where pre-commit does not
  run, such as a rebase's conflict resolutions.

Built-in rules are generic: public IPv4 addresses outside the documentation and private ranges,
`<slug>.monday.com` other than placeholder hosts, `.tw` host names, emails outside example/test
domains, and the local login name as a whole word (read from the OS, so it is never written into
the repo; the fork's `<name>/custom` and `<name>-custom` branch names are allowed). Everything that names a real person, client, host, path or ID goes in
`~/.config/orca-fork/private-strings.txt` (one literal per line, `#` comments, case-insensitive),
which never enters the repo. Add new names there as projects come and go.

On a hit the commit or push is refused with the commit, file, line, rule and fragment. Use fictional values
(`example.com`, `acme.monday.com`, `203.0.113.x`, placeholder names) instead; `--no-verify` is
for a confirmed false positive only. Note that upstream's `.gitignore` excludes `docs/**`, so a new
plan doc under `docs/fork/` needs `git add -f`, a deliberate extra step before publishing notes.

```bash
node_modules/.bin/vitest run --config config/vitest.config.ts config/scripts/fork-maintenance/private-data-guard.test.mjs
```
