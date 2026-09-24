#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * The site running against a real chat, on this machine.
 *
 * Brings up the chat's stack, builds the element into the directory its server
 * serves, mints a link and starts the site pointed at all three. Nothing is
 * mocked — the e2e suite covers the contract, and this covers the other
 * question, which is whether the thing works.
 *
 * A script rather than a compose service because it spans two repositories:
 * the chat is a separate checkout this one does not depend on, and reaching
 * into a sibling directory is not something a compose file can say.
 */
/**
 * Same floor as the rest of the toolchain, checked before anything runs.
 *
 * `fetch` is the one that bites here: it is global from Node 18 on and absent
 * before it, so on an older runtime the health check below throws a
 * ReferenceError on its first attempt and every attempt after. Without this
 * the script sat there looking like a backend that would not come up.
 */
const MINIMUM_NODE = 20;

if (
  Number(process.versions.node.split(".")[0]) < MINIMUM_NODE
) {
  console.error(
    [
      `This needs Node ${MINIMUM_NODE} or newer.`,
      `This is Node ${process.versions.node}.`,
      "",
      "Same floor as Next and the chat's build. `nvm use 22`.",
    ].join("\n"),
  );

  process.exit(1);
}

const HELP = `
Usage: npm run dev:stack [-- <options>]

Options:
  --no-link     Skip minting a claim link. The chat then asks for one, which
                is the state a visitor without a link sees.
  --no-build    Skip rebuilding the element. Faster when only the site changed.
  -h, --help    This.

Environment:
  WORKCHAT_DIR  The chat's checkout. Default: ../workchat
  SITE_PORT     Port for this site. Default: 3001
  CHAT_ORIGIN   Where the element is served from. Default: http://localhost:3000
  API_ORIGIN    The backend. Default: http://localhost:8000
`;

const flags = process.argv.slice(2);

if (flags.includes("-h") || flags.includes("--help")) {
  console.log(HELP.trim());
  process.exit(0);
}

const config = {
  workchat: resolve(process.env.WORKCHAT_DIR ?? "../workchat"),
  port: Number(process.env.SITE_PORT ?? 3001),
  chatOrigin: process.env.CHAT_ORIGIN ?? "http://localhost:3000",
  apiOrigin: process.env.API_ORIGIN ?? "http://localhost:8000",
  build: !flags.includes("--no-build"),
  link: !flags.includes("--no-link"),
};

const step = (message) => console.log(`\n▸ ${message}`);

const fail = (message) => {
  console.error(`\nError: ${message}`);
  process.exit(1);
};

const exec = (command, args, cwd) => {
  const { status } = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
  });

  return status === 0;
};

/**
 * Poll until the backend answers, or give up rather than hang.
 *
 * The last failure is kept and reported on timeout. Swallowing them all was
 * how a missing global turned into a minute of silence and nothing to read:
 * a retry loop should be quiet about the failure it expects, not about every
 * failure there is.
 */
const waitFor = async (url, seconds = 60) => {
  let last = "no response";

  for (let attempt = 0; attempt < seconds; attempt++) {
    try {
      const response = await fetch(url);

      if (response.ok) {
        return null;
      }

      last = `HTTP ${response.status}`;
    } catch (error) {
      last = error.message;
    }

    // Slow starts are normal — a first-run image build, or migrations on an
    // empty database. Saying so beats a cursor that has not moved in a while.
    if (attempt > 0 && attempt % 10 === 0) {
      console.log(`  still waiting (${attempt}s): ${last}`);
    }

    await new Promise((wake) => setTimeout(wake, 1000));
  }

  return last;
};

/**
 * Read from the chat's env file and used to mint a link. Never printed, and
 * never passed to the site — the browser has no business with it.
 */
const adminKey = () => {
  const file = resolve(config.workchat, "backend/.env");

  if (!existsSync(file)) {
    return null;
  }

  const line = readFileSync(file, "utf8")
    .split("\n")
    .find((row) => row.startsWith("ADMIN_KEY="));

  return (
    line
      ?.slice("ADMIN_KEY=".length)
      .trim()
      .replace(/^["']|["']$/g, "") || null
  );
};

const mintClaim = async () => {
  const key = adminKey();

  if (!key) {
    console.log("  No ADMIN_KEY in the chat's backend/.env — skipping.");
    return null;
  }

  const response = await fetch(
    `${config.apiOrigin}/admin/issue-token`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Admin-Key": key,
      },
      body: JSON.stringify({
        subject: "Local",
        company: "Development",
        version: 2,
      }),
    },
  );

  if (!response.ok) {
    console.log(
      `  /admin/issue-token returned ${response.status} — carrying on without one.`,
    );

    return null;
  }

  const { token } = await response.json();

  return token;
};

// ---------------------------------------------------------------------------

if (!existsSync(resolve(config.workchat, "docker-compose.yaml"))) {
  fail(
    [
      `no chat checkout at ${config.workchat}.`,
      "",
      "It is a separate repository and this one does not depend on it, so",
      "there is nothing to install — clone it beside this repo, or say where",
      "it is:",
      "",
      "  WORKCHAT_DIR=/path/to/workchat npm run dev:stack",
    ].join("\n"),
  );
}

step("Starting the database, the backend and the chat");

// The overlay widens the backend's dev CORS list to this site's port; see the
// file. Compose's `environment` beats `env_file`, so nothing on disk changes.
if (
  !exec(
    "docker",
    [
      "compose",
      "-f",
      "docker-compose.yaml",
      "-f",
      "docker-compose.embed.yaml",
      "up",
      "-d",
    ],
    config.workchat,
  )
) {
  fail("docker compose up failed. Is the daemon running?");
}

step("Waiting for the backend");

const unhealthy = await waitFor(`${config.apiOrigin}/health`);

if (unhealthy) {
  fail(
    `${config.apiOrigin}/health never answered — last attempt: ${unhealthy}`,
  );
}

if (config.build) {
  step("Building the element");

  // The Node version check lives in that script, and says more than anything
  // this one could from out here.
  if (
    !exec(
      "npm",
      ["run", "build:embed"],
      resolve(config.workchat, "frontend"),
    )
  ) {
    fail("the element did not build.");
  }
}

step("Checking the element is served");

const embed = await fetch(`${config.chatOrigin}/embed.js`).catch(
  () => null,
);

if (!embed?.ok) {
  fail(
    `${config.chatOrigin}/embed.js did not answer. Is the chat's container up?`,
  );
}

// Measured rather than read off content-length, which the dev server does not
// send — it streams the file chunked.
const bytes = (await embed.arrayBuffer()).byteLength;

console.log(
  `  ${config.chatOrigin}/embed.js — ${(bytes / 1024).toFixed(0)}kb`,
);

let claim = null;

if (config.link) {
  step("Minting a claim link");
  claim = await mintClaim();
}

const landing = `http://localhost:${config.port}/chat${
  claim ? `?claim=${claim}` : ""
}`;

console.log(
  [
    "",
    `  Open     ${landing}`,
    "",
    `  site     http://localhost:${config.port}`,
    `  chat     ${config.chatOrigin}`,
    `  backend  ${config.apiOrigin}`,
    "",
    "  Ctrl-C stops the site; the stack keeps running.",
    `  docker compose down   (in ${config.workchat})`,
    "",
  ].join("\n"),
);

// Everything real, the model included: a question here is an API call and one
// of the link's allowance.
const site = spawn(
  "npm",
  ["run", "dev", "--", "--port", String(config.port)],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_CHAT_ORIGIN: config.chatOrigin,
      NEXT_PUBLIC_API_URL: config.apiOrigin,
    },
  },
);

site.on("exit", (code) => process.exit(code ?? 0));
