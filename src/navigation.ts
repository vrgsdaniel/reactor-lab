export const pages = ["home", "learn", "lab", "library"] as const;
export function currentPage(hash: string) {
  return pages.find((page) => hash === "#" + page) ?? "home";
}
