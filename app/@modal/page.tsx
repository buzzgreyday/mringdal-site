// No chat window at the homepage itself. A soft navigation keeps a slot's last
// match when the new URL has none, and `[...catchAll]` matches every path but
// the root — so without this, leaving the chat for "/" by anything but back()
// would leave it open over the homepage.
export default function NoModalAtHome() {
  return null;
}
