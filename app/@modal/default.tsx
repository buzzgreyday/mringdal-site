// No chat window. Rendered for the slot whenever the URL has no match in @modal,
// including on a hard load of any page — without it, those would 404.
export default function NoModal() {
  return null;
}
