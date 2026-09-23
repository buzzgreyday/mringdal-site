import type { Metadata, Viewport } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Michael Ringdal",
  description: "Backend engineer. Ask the chat about my work.",
};

// The lessons from workchat, carried over from day one. The keyboard resizes
// the layout rather than sliding the page under it, and the browser chrome
// matches the page instead of flashing white around it.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
  themeColor: "#0b0d12",
};

/**
 * `modal` is the `@modal` slot: the chat drawer when /chat was reached from
 * inside the site, and nothing (`@modal/default.tsx`) the rest of the time.
 * It renders alongside the page rather than instead of it, which is what
 * leaves the homepage standing behind the drawer.
 */
export default function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        {modal}
      </body>
    </html>
  );
}
