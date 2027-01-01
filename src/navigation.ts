export const pages = ["home", "learn", "lab", "library"] as const;
export function currentPage(hash: string) {
  if (hash.startsWith("#library/")) return "library";
  return pages.find((page) => hash === "#" + page) ?? "home";
}
