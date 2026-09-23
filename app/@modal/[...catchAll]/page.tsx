// Soft navigation keeps a slot's last match when the new URL has none. A link
// from inside the drawer to /projects/whatever would otherwise leave the
// drawer open over the new page. Matching everything and rendering nothing is
// what closes it.
export default function CloseModal() {
  return null;
}
