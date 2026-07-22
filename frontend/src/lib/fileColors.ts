// approximate GitHub linguist colors, for the small dot next to a filename
const EXT_COLOR: Record<string, string> = {
  ts: "#3178c6",
  tsx: "#3178c6",
  js: "#f1e05a",
  jsx: "#f1e05a",
  mjs: "#f1e05a",
  cjs: "#f1e05a",
  json: "#cbcb41",
  css: "#563d7c",
  html: "#e34c26",
  htm: "#e34c26",
  md: "#519aba",
  py: "#3572a5",
  sh: "#89e051",
  bash: "#89e051",
  yml: "#cb171e",
  yaml: "#cb171e",
};

export function colorForFilename(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return EXT_COLOR[ext] ?? "var(--color-text-muted)";
}
