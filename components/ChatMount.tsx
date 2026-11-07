"use client";

import { useEffect, useRef, useState } from "react";

import { CHAT_ORIGIN } from "@/lib/chatOrigin";
import type { WorkchatUsage } from "@/types/workchat";

/**
 * The chat, as an element served by its own deployment.
 *
 * Loaded at runtime from chat.mringdal.com, so a release there reaches this
 * page on the next load with nothing rebuilt or committed here. The coupling
 * is the element's API — attributes, one event, the --chat-* variables —
 * which this site cannot pin a version of. That is the deal: independent
 * deploys, and a contract both sides have to keep by hand.
 */
let loading: Promise<void> | null = null;

function loadElement(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }

  // Once per page, however many chats are mounted.
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");

    script.type = "module";
    script.src = `${CHAT_ORIGIN}/embed.js`;
    script.onerror = () =>
      reject(new Error("The chat script didn't load"));
    script.onload = () =>
      customElements
        .whenDefined("workchat-chat")
        .then(() => resolve());

    document.head.append(script);
  });

  return loading;
}

export function ChatMount({
  about,
  claim,
  header,
  frame,
  scrollbar,
  onUsage,
}: {
  about?: string;
  claim?: string;
  // "none" when whatever frames the chat has a header of its own.
  header?: "none";
  // "page" when the chat is given a band of its own rather than a window.
  frame?: "page";
  // "none" when the conversation is to scroll with no scrollbar to see.
  scrollbar?: "none";
  onUsage?: (usage: WorkchatUsage) => void;
}) {
  const elementRef = useRef<HTMLElement>(null);
  const [state, setState] = useState<
    "loading" | "ready" | "failed"
  >("loading");

  useEffect(() => {
    let live = true;

    loadElement().then(
      () => live && setState("ready"),
      () => live && setState("failed"),
    );

    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    const element = elementRef.current;

    if (!element || !onUsage) {
      return;
    }

    // A ref rather than an onWorkchatUsage prop: React maps unknown props on
    // a custom element to attributes, not to listeners, so a custom event
    // has to be subscribed to directly.
    const handle = (event: Event) =>
      onUsage((event as CustomEvent<WorkchatUsage>).detail);

    element.addEventListener("workchat-usage", handle);

    return () =>
      element.removeEventListener(
        "workchat-usage",
        handle,
      );
  }, [onUsage, state]);

  if (state === "failed") {
    return (
      <p className="chat-failed">
        <span>
          The chat didn&apos;t load. You can reach it at{" "}
          <a href={CHAT_ORIGIN}>chat.mringdal.com</a>.
        </span>
      </p>
    );
  }

  return (
    <div className="chat-mount">
      {state === "loading" && (
        <p className="chat-loading">
          Opening the chat…
        </p>
      )}
      {/* Rendered only once defined, so the browser does not lay out an
          unknown element at zero height and then reflow. */}
      {state === "ready" && (
        <workchat-chat
          ref={elementRef}
          api-url={process.env.NEXT_PUBLIC_API_URL}
          about={about}
          claim={claim}
          header={header}
          frame={frame}
          scrollbar={scrollbar}
          style={{ display: "block", height: "100%" }}
        />
      )}
    </div>
  );
}
