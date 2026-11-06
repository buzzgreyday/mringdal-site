# mringdal.com

The site. The chat is not part of it.

```
app/                  the homepage — the only page
components/home       the first screen's parts and the story, each self-contained
components/ChatProvider  the chat window: state on the page, no address
components/ChatMount  loads <workchat-chat> from the chat's deployment
types/workchat.d.ts   this site's copy of that element's contract
lib/chatOrigin.ts     the one thing this project knows about the chat: a URL
lib/projects.ts       project content, for `?about=` only
lib/owner.ts          the name and the profile links
```

## How the chat gets here

It doesn't. `chat.mringdal.com` is workchat's own deployment, and it serves
`<workchat-chat>` as `/embed.js`. This site loads that script at runtime and
renders the element. There is no package, no version, no registry token and no
build step in common.

- Change the chat → deploy workchat. This site shows it on the next refresh.
  Nothing here is rebuilt, and nothing here is committed.
- Change the site → deploy it. workchat is untouched and cannot break the
  build, because it is not a dependency.

The price is a contract this site cannot pin a version of: the element's
attributes, its one event, and the `--chat-*` variables, documented in
workchat's `EMBED.md`. Break it there and this breaks, with no `^0.2.0` to
hide behind — `types/workchat.d.ts` is this site's hand-written copy of that
contract, and it is the file that is wrong when the two disagree. The bundle
is around 435kb minified and 132kb over the wire, React and the chat's whole
stylesheet included, and only loads for visitors who open the chat.

It also runs in this page rather than a frame, so a crash in the chat is a
crash here. The element carries an error boundary for that, and this site
falls back to a link if the script never loads.

## Same site, on purpose

Everything stays under `mringdal.com`. The chat's session cookie is
`SameSite=Lax`, which travels between subdomains but not between sites, so
moving the backend or the chat to another domain would mean `SameSite=None`
and third-party cookie blocking. Because the element runs in this origin, the
backend also needs CORS with credentials for `https://mringdal.com`.

## The story

About, in the bar, swaps the first screen for the story — `content/story/*.mdx`,
one part at a time — and the name in the bar brings the first screen back
(`#about` and `:target`, no JavaScript). One file per part, ordered by its
number (`01.mdx`, `02.mdx`, …) — add a part by adding a file. Bold, italics,
links, headings, lists and inline code all work.

- `mdx-components.tsx` splits the text into words as the site is built.
- `components/home/StoryReader.tsx` lays the words out into pages: on a wide
  screen a part runs from a left column on to a right one, on a phone down
  one column, and whatever does not fit is a press of Next away. Nothing
  scrolls inside the box.
- The box is pale gold, the first screen's size.

## Claim links

A claim link works on either address:

- `mringdal.com/chat?claim=…` — the form already sent — redirects home with
  the chat open (`/?chat=1&claim=…`), and the chat exchanges the claim. There
  is no /chat page: the chat is a window over the homepage, with no address
  of its own.
- `mringdal.com/?claim=…` shows the homepage first. The claim goes into the
  "I want to talk with support" button and out of the address bar at
  once, and the button hands it to the chat when pressed — once, since it is
  spent by then. It is held in memory only: a reload before pressing loses
  it, and the claim, never exchanged, still works from the link.

## Theming

The look starts from chat.mringdal.com's, in workchat's `docs/design.md`: a
navy page, cream text, pale gold for titles and status, coral for the one
button on a view, Bebas Neue over Nunito. One departure: this site has no
steel-blue bars — its bar is the page's navy, the name and links floating at
the top. Steel blue (`--frame`) is left only for the story's headings. The
tokens are on `:root` in `app/styles/tokens.css`.

The styling is plain CSS, with no framework: `app/globals.css` imports a file per
concern from `app/styles/`, and components only name their parts. `reset.css` and
`base.css` sit in the `base` layer, and the rest in `components`.

Set the chat's `--chat-*` variables **on the element** in `app/styles/chat.css`, which
is what the `workchat-chat { ... }` block there does. Nothing is passed and
there is no code on either side.

On the element, not on `:root`: custom properties inherit through the shadow
boundary, but the element declares its own defaults on `:host`, and an
inherited value loses to a declaration. A rule this page writes for the host
element outranks `:host`, so that is the one selector the palette can be
handed over from.

## The keyboard

The chat does not size this document. Standalone it measures the visual
viewport and publishes `--app-height` on its own `<html>`, which is how its
composer stays above an iOS keyboard; embedded it passes `ownsViewport={false}`
and leaves this page alone. So `.chat-dialog`'s `100dvh` on phones is this site's
problem to get right on iOS, not something the element will fix from inside.

## Running it against a real chat

```bash
npm run dev:stack
```

Starts the chat's stack, builds the element into the directory its server
serves, mints a claim link and starts this site against all three — then
prints a URL to open. `--help` for the flags; `WORKCHAT_DIR` if the chat is
not checked out beside this repo.

Nothing is mocked, the model included, so a question costs an API call and one
of the link's allowance. `--no-link` skips the link, which is how a visitor
without one sees the chat.

### On a phone

```bash
npm run dev:stack -- --lan
```

The same, opened to the network: the browser is pointed at this machine's LAN
address instead of `localhost` (which, on a phone, is the phone), the backend
allows both, and `next dev` is told to serve that address — without
`allowedDevOrigins` it refuses its dev assets to any other host, the page
never hydrates, and the chat sits on "Opening the chat…" forever. Prints the
link as a QR code when `qrencode` is installed. `LAN_IP` overrides the guess.
The phone needs the same Wi-Fi, and the firewall open on 3001, 3000 and 8000.

Ctrl-C stops this site. The stack keeps running — `docker compose down` in the
chat's repo.

## Tests

```bash
npm run test:e2e
```

Playwright, against a production build on a port of its own. They cover the
first screen, the bar, the story reader and the project sources, and of the
chat everything this repo actually owns: loading the script from the chat's origin, waiting for the element to define itself before
rendering it, forwarding `?about=`, `workchat-usage` reaching the page, handing
the palette over, the chat window's open and close behaviour, and the fallback
link when the script never lands.

The element under test is a stand-in — `e2e/fixtures/workchat-chat.js`, which
implements the contract in workchat's `EMBED.md` and nothing else, so anything
the site leans on that is not in the contract fails here. To run the same
tests against the genuine bundle:

```bash
CHAT_EMBED_JS=../workchat/frontend/public/embed.js npm run test:e2e
```

Both have to pass. Only the real one passing means the stand-in is out of
date; only the stand-in passing means the contract has drifted, which is the
failure this arrangement exists to catch early.

The mock backend does CORS the way the real one has to: the origin echoed
rather than `*`, because the chat sends `credentials: "include"` and a browser
rejects a wildcard on a credentialed request, and an `OPTIONS` answer because
`Authorization` preflights.

## Configuration

```
NEXT_PUBLIC_CHAT_ORIGIN=https://chat.mringdal.com
NEXT_PUBLIC_API_URL=https://api.mringdal.com
```

Point it at `http://localhost:3000` to develop against a local workchat.

## Deploying

A merge to `main` deploys: CI passes on `main`, and the **Deploy** workflow
ships that commit to the server, builds it there and checks
https://mringdal.com/ answers from outside. Unlike workchat there is no
approval step — merging is the approval. The `production` environment
restricts deploys to `main`, but GitHub only offers a required reviewer on a
private repository with Enterprise; add one in settings if that changes, and
the workflow waits for it with nothing else to edit.

```
Internet ─▶ workchat's Caddy (80/443) ─┬─▶ chat.mringdal.com → workchat
                                        └─▶ mringdal.com      → mringdal-site:3000
```

The server already runs workchat, whose Caddy holds ports 80 and 443, so this
site does not bring a web server of its own. It joins workchat's Docker
network (`ai-cv_default`) as `mringdal-site`, and drops its route —
`deploy/mringdal.com.caddy` — into that Caddy's sites directory and reloads it.
workchat knows nothing about this site; see "Other sites on this host" in
workchat's `docs/deployment.md`. A Caddy file that does not load is refused
and the previous one put back, so a bad route here cannot take the chat down.

The repository is private, so the server does not fetch it. The runner checks
out the commit CI passed and ships it over the deploy's SSH connection; the
server unpacks it into `/opt/mringdal-site/src` and builds the image with
`docker-compose.prod.yaml`. There is no second credential on the server and
no copy of the history there.

### One-time setup

On the server, as root:

```bash
install -d -o deploy -g deploy /opt/mringdal-site
```

`deploy` being workchat's deploy account — it already has docker and owns
`/opt/ai-cv`, where the Caddy sites directory is.

In workchat's `backend/.env` on the server, add the site's origin to
`ALLOWED_HOSTS` and restart the backend, or the chat embedded here cannot open
a session — the browser refuses the credentialed calls:

```
ALLOWED_HOSTS=https://chat.mringdal.com,https://mringdal.com
```

In this repository's settings:

- **Environments → `production`**, with deployments restricted to `main`
  (done). No required reviewer: GitHub refuses one on this private
  repository on the current plan.
- **Secrets → Actions**: `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`,
  `DEPLOY_KNOWN_HOSTS` — the same four as workchat's, and the same values
  work. Until all four are set the deploy skips with a warning.

Optional variables, all defaulting to the paths above:
`DEPLOY_SITE_DIR`, `DEPLOY_CADDY_SITES_DIR`, `DEPLOY_CADDY_CONTAINER`,
`DEPLOY_HEALTH_URL`.

workchat has to be up for this site to start: without its network the
container cannot join it, and without its Caddy nothing could reach it.

## Content

`lib/projects.ts` holds each project's question, which `?about=<slug>` puts in
the composer; the homepage no longer shows them. The bot does not read it: it
answers from workchat's `backend/resources/`, so a fact changed in one has to
be changed in the other by hand.

Each project names its file there as `source`, so the other copy is one name
away. `e2e/sources.spec.ts` checks that every named file still exists and is a
project. It reads workchat's checkout (`WORKCHAT_DIR`, default `../workchat`)
and skips without one, which is why CI never runs it: the check is for the
machine where both repos are open. It ties the two by a file name and nothing
more. Sharing the content itself would make this site's build depend on
workchat's, which it has been kept free of.
