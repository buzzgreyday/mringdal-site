import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Nunito } from "next/font/google";

import { ChatProvider } from "@/components/ChatProvider";

import "./globals.css";

// The mringdal look, as workchat's docs/design.md writes it down: Nunito for
// everything, Bebas Neue for titles. Declared in this document, so the chat's
// shadow root can use them too — an @font-face inside a shadow root is ignored.
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["300", "400", "600", "800"],
});

// One weight, capitals only. Anything but 400 is a bold the browser fakes.
const bebas = Bebas_Neue({
  variable: "--font-bebas",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Michael Ringdal",
  description: "Backend engineer. Ask the chat about my work.",
};

// The lessons from workchat, carried over from day one. The keyboard resizes
// the layout rather than sliding the page under it, and the browser chrome
// matches the top bar instead of flashing white around it.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
  interactiveWidget: "resizes-content",
  // --frame, by hand: a meta tag cannot read a custom property.
  themeColor: "#547792",
  // Paint under the notch. Only safe with the `.shell-*` rules in globals.css
  // padding the bars back off it; neither half is any use without the other.
  viewportFit: "cover",
};

/**
 * The chat window is state on the page, not a page of its own: ChatProvider
 * holds it, and renders it over whatever page is showing.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${nunito.variable} ${bebas.variable} antialiased`}
    >
      <body>
        <ChatProvider>{children}</ChatProvider>
      </body>
    </html>
  );
}
