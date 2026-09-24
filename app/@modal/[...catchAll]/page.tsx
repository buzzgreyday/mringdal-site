// Soft navigation keeps a slot's last match when the new URL has none. A link
// from inside the chat to /projects/whatever would otherwise leave the
// chat open over the new page. Matching everything and rendering nothing is
// what closes it.
export default function CloseModal() {
  return null;
}
