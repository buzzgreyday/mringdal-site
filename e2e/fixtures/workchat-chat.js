/**
 * <workchat-chat>, as this site believes it behaves.
 *
 * A stand-in, not a copy. The real element ships from another deployment and
 * this repo cannot depend on its build, so the tests run against the contract
 * written down in workchat's EMBED.md — the attributes, the one event, the
 * shadow root and the `--chat-*` variables — and nothing else. Anything the
 * site relies on that is not in here is something it should not be relying on.
 *
 * Point `CHAT_EMBED_JS` at a real `embed.js` to run the same tests against the
 * genuine article. Both have to pass; when only the real one does, this file
 * is out of date, and when only this one does, the contract has drifted.
 */
const OWNER = {
  name: "Michael",
};

/**
 * Declared, not fallen back to. `var(--chat-bg, #16181d)` would let an
 * inherited value through and hide the one cascade problem worth testing for:
 * a `:host` declaration beats anything the page sets on `:root`, so the site
 * has to hand the palette over on the element itself.
 */
const STYLE = `
  :host {
    --chat-bg: #16181d;
    --chat-panel: #1e2128;
    --chat-panel-alt: #262a33;
    --chat-border: #2f333d;
    --chat-text: #e8e6e1;
    --chat-text-muted: #9a978f;
    --chat-accent: #6ea8fe;
    --chat-on-accent: #06101f;

    display: block;
    height: 100%;
    background: var(--chat-bg);
    color: var(--chat-text);
  }

  .card {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: var(--chat-panel);
  }

  .log { flex: 1; min-height: 0; overflow: auto; padding: 12px; }

  form {
    display: flex;
    gap: 8px;
    padding: 12px;
    border-top: 1px solid var(--chat-border);
  }

  textarea { flex: 1; resize: none; }

  /* No font-family anywhere: like the real element, this inherits the host
     page's font unless --chat-font names one. Form controls do not inherit by
     default, so they are told to, as the real element's reset does. */
  :host { font-family: var(--chat-font); }
  textarea, button { font: inherit; }
`;

class WorkchatChatFixture extends HTMLElement {
  static observedAttributes = [
    "api-url",
    "about",
    "claim",
    "owner-name",
    "header",
    "frame",
  ];

  #shadow = null;

  connectedCallback() {
    if (this.#shadow) {
      return;
    }

    this.#shadow = this.attachShadow({ mode: "open" });
    this.#shadow.innerHTML = `
      <style>${STYLE}</style>
      <div class="card">
        <header><h1></h1></header>
        <div class="log"></div>
        <form>
          <textarea aria-label="Your question"></textarea>
          <button type="submit" aria-label="Send question">Send</button>
        </form>
      </div>
    `;

    // `header="none"` leaves it out, for a host with a header of its own.
    if (this.getAttribute("header") === "none") {
      this.#shadow.querySelector("header").remove();
    } else {
      this.#shadow.querySelector("h1").textContent =
        this.getAttribute("owner-name") ?? OWNER.name;
    }

    // Seeded, not sent — and on the first render only, so nothing re-seeds
    // over what somebody is typing.
    this.#shadow.querySelector("textarea").value =
      this.getAttribute("about") ?? "";

    this.#shadow
      .querySelector("form")
      .addEventListener("submit", (event) => {
        event.preventDefault();
        this.#send();
      });

    this.#shadow
      .querySelector("textarea")
      .addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          this.#send();
        }
      });

    this.#openSession();
  }

  get #api() {
    return this.getAttribute("api-url") ?? "/api";
  }

  async #openSession() {
    try {
      await fetch(`${this.#api}/v2/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      const info = await (
        await fetch(`${this.#api}/session`)
      ).json();

      this.#emit(info.usage);
    } catch {
      // The count is a nicety. A session that is really broken shows up the
      // moment somebody asks something.
    }
  }

  async #send() {
    const field = this.#shadow.querySelector("textarea");
    const question = field.value.trim();

    if (!question) {
      return;
    }

    field.value = "";
    this.#say(question);

    const response = await fetch(`${this.#api}/chat/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: question, history: [] }),
    });

    const reply = this.#say("");
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";

    for (;;) {
      const { value, done } = await reader.read();

      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });

      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";

      for (const frame of frames) {
        if (!frame.startsWith("data:")) {
          continue;
        }

        const event = JSON.parse(frame.replace(/^data:\s*/, ""));

        if (event.type === "token") {
          reply.textContent += event.value;
        } else if (event.type === "done") {
          this.#emit(event.usage);
        }
      }
    }
  }

  #say(text) {
    const line = document.createElement("p");

    line.textContent = text;
    this.#shadow.querySelector(".log").append(line);

    return line;
  }

  #emit(usage) {
    // composed, so it crosses the shadow boundary and the host can listen on
    // the element rather than on something inside it.
    this.dispatchEvent(
      new CustomEvent("workchat-usage", {
        detail: usage,
        bubbles: true,
        composed: true,
      }),
    );
  }
}

if (!customElements.get("workchat-chat")) {
  customElements.define("workchat-chat", WorkchatChatFixture);
}
