@AGENTS.md

# Working on this site

`README.md` is the architecture — read it before changing anything. This file
is the rules for working here, not a second description of the code.

## Git

- Work on a `feat/*`, `fix/*` or `chore/*` branch cut from `dev`. Commit there.
- Push a work branch or open a pull request only when asked.
- **Merge, tag or cut a release only when told to, each time, and never push
  directly to `dev` or `main`.** A merge to `main` deploys to production with
  no approval step — merging is the approval.
- Commit subjects are conventional (`feat:`, `fix:`, `copy:`, `docs:`,
  `revert:`, `chore:`) followed by a plain sentence saying what the visitor now sees:
  `fix: the phone chat window holds still while a browser toolbar moves`.
- A release, when asked for, is one `chore: release X.Y.Z` commit on a
  `chore/release-X.Y.Z` branch: bump `version` in `package.json` and add a
  section to `CHANGES.md` in its existing voice. It goes to `dev` by PR, then
  `dev` to `main` by PR. Nothing tags it: after the merge, put an annotated
  `vX.Y.Z` on `main`'s merge commit and push it.

## Checking a change

Node 22, from `.nvmrc` — run `nvm use` first. The shell's default Node may be
older than Next 16 accepts.

```bash
npx tsc --noEmit
npx next build
npm run test:e2e                                              # the stand-in element
CHAT_EMBED_JS=../workchat/frontend/public/embed.js npm run test:e2e   # the real one
```

CI runs the first three. Run the fourth whenever the change touches the chat —
it is the only check that the contract still holds. `npm run dev:stack` runs
the site against a real chat for anything a test cannot show (see README).

CI's browser is Chromium alone. For a change to how something looks, render
it in Firefox and WebKit (Safari's engine) too. Where WebKit cannot start for
missing system libraries, run it in `mcr.microsoft.com/playwright:v<version>-noble`.
Read a style after animation frames, not a timeout, or a transition looks stuck.

A build that fails with "next/font/google queries have exactly one entry" is
the fetch from Google Fonts, not the code: rerun the failed job.

## The chat lives in ../workchat

The chat is workchat's, loaded at runtime from its own deployment. It is not a
dependency and nothing here builds it. What the two repos share is a contract,
and it is written down in places that must agree:

| Here | There |
|---|---|
| `types/workchat.d.ts` — this site's copy of the element's contract | `frontend/EMBED.md` — the contract itself |
| `e2e/fixtures/workchat-chat.js` — a stand-in implementing exactly that contract | `frontend/src/` — the real element |

- Changing the element's attributes, its event or its `--chat-*` variables is a
  change in workchat first: `EMBED.md`, then this repo's `workchat.d.ts` and
  the stand-in, in the same piece of work.
- Project content is **not** shared. `lib/projects.ts` only turns
  `?about=<slug>` into the chat's first question; the chat answers from
  workchat's `backend/resources/*.md`. A fact
  changed in one should be changed in the other by hand. Each project's
  `source` names its workchat file — open it when you change the entry. A new
  real project gets a `source`.
- If the stand-in passes and the real bundle fails, the contract has drifted.
  Fix the contract, not the test.
- `WORKCHAT_DIR` overrides where `dev:stack` looks for the chat.

workchat has its own `CLAUDE.md`. Follow it there: different branches
(`development`, not `dev`), and a production deploy that waits for approval.

## Writing

The README and `CHANGES.md` have a voice: short declarative sentences, written
from the visitor's side, and they explain *why* rather than list *what*. Match
it. Update the README in the same change when behaviour it describes changes.
