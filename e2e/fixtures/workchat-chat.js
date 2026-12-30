/**
 * <workchat-chat>, as this site believes it behaves.
 *
 * A stand-in, not a copy. The real element ships from another deployment and
 * this repo cannot depend on its build, so the tests run against the contract
 * written down in workchat's EMBED.md — the attributes, the one event, the
 * one state, the shadow root and the `--chat-*` variables — and nothing
 * else. Anything the
 * site relies on that is not in here is something it should not be relying on.
 *
 * Point `CHAT_EMBED_JS` at a real `embed.js` to run the same tests against the
 * genuine article. Both have to pass; when only the real one does, this file
 * is out of date, and when only this one does, the contract has drifted.
 */
const OWNER = {
  name: "Michael",
  pronouns: "he",
};

/** The one word of a starter that the pronouns change. */
const POSSESSIVE = { he: "his", she: "her", they: "their" };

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
    --chat-starter-bg: color-mix(
      in oklab,
      var(--chat-accent) 28%,
      var(--chat-panel-alt)
    );
    --chat-starter-text: var(--chat-text);
    --chat-radius: 0.625rem;
    --chat-corner-shape: round;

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

  /* Offered until something is typed or asked, by CSS alone, as the real
     element has it. */
  .card:has(textarea:not(:placeholder-shown), [part~="user-bubble"]) .starters {
    display: none;
  }

  .starters button {
    border-radius: calc(var(--chat-radius) * 1.4);
    corner-shape: var(--chat-corner-shape);
    background: var(--chat-starter-bg);
    color: var(--chat-starter-text);
  }

  form {
    display: flex;
    gap: 8px;
    padding: 12px;
    border-top: 1px solid var(--chat-border);
  }

  /* The composer part, as the real element has it: the field's box,
     positioned and rounded like it, for the page to draw on. */
  .box { position: relative; display: flex; flex: 1; border-radius: 8px; }
  textarea { flex: 1; resize: none; border-radius: inherit; }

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
    "owner-pronouns",
    "header",
    "frame",
  ];

  #shadow = null;

  // For the `working` state: `workchat-chat:state(working)` while the chat is
  // busy — opening its session, or from the moment a question is sent until
  // its stream ends — as the real element's typing dots are.
  #internals = this.attachInternals();

  connectedCallback() {
    if (this.#shadow) {
      return;
    }

    this.#shadow = this.attachShadow({ mode: "open" });
    this.#shadow.innerHTML = `
      <style>${STYLE}</style>
      <div class="card">
        <header><h1>Workchat</h1></header>
        <div class="log" part="transcript"><div class="starters"></div></div>
        <form>
          <div class="box" part="composer">
            <textarea aria-label="Your question" placeholder="Ask a question…"></textarea>
          </div>
          <button type="submit" aria-label="Send question" part="send">Send</button>
        </form>
      </div>
    `;

    // `header="none"` leaves it out, for a host with a header of its own.
    if (this.getAttribute("header") === "none") {
      this.#shadow.querySelector("header").remove();
    }

    this.#offerStarters();

    // Seeded, not sent — and on the first render only, so nothing re-seeds
    // over what somebody is typing.
    this.#shadow.querySelector("textarea").value =
      this.getAttribute("about") ?? "";

    this.#shadow.querySelector("form").addEventListener("submit", (event) => {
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

  /** Whose word it is: "they" for a name that came without pronouns. */
  get #their() {
    const fallback = this.hasAttribute("owner-name") ? "they" : OWNER.pronouns;

    return (
      POSSESSIVE[this.getAttribute("owner-pronouns")] ?? POSSESSIVE[fallback]
    );
  }

  /* Each a `starter` part, and asked with one press. */
  #offerStarters() {
    const owner = this.getAttribute("owner-name") ?? OWNER.name;

    for (const question of [
      `What is ${owner} strongest at, and where is ${this.#their} experience still growing?`,
      `What is ${owner} looking for next?`,
    ]) {
      const button = document.createElement("button");

      button.type = "button";
      button.part = "starter";
      button.textContent = question;
      button.addEventListener("click", () => this.#ask(question));
      this.#shadow.querySelector(".starters").append(button);
    }
  }

  get #api() {
    return this.getAttribute("api-url") ?? "/api";
  }

  async #openSession() {
    this.#internals.states.add("working");

    try {
      await fetch(`${this.#api}/v2/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      const info = await (await fetch(`${this.#api}/session`)).json();

      this.#emit(info.usage);
    } catch {
      // The count is a nicety. A session that is really broken shows up the
      // moment somebody asks something.
    } finally {
      this.#internals.states.delete("working");
    }
  }

  async #send() {
    const field = this.#shadow.querySelector("textarea");
    const question = field.value.trim();

    if (!question) {
      return;
    }

    field.value = "";
    await this.#ask(question);
  }

  async #ask(question) {
    this.#say(question, "user");
    this.#internals.states.add("working");

    try {
      await this.#stream(question);
    } finally {
      this.#internals.states.delete("working");
    }
  }

  async #stream(question) {
    const response = await fetch(`${this.#api}/chat/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: question, history: [] }),
    });

    const reply = this.#say("", "bot");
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

  /* Each message a part, as the real element's are: a `bubble`, and a
     `user-bubble` or a `bot-bubble`. */
  #say(text, who) {
    const line = document.createElement("p");

    line.textContent = text;
    line.part = `bubble ${who}-bubble`;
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
