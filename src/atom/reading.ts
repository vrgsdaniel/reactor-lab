import content from "./en.md?raw";

export const reading = Object.fromEntries(
  content
    .replaceAll("\r\n", "\n")
    .trim()
    .split(/^## /m)
    .filter(Boolean)
    .map((block) => {
      const [key, ...lines] = block.trim().split("\n");
      return [
        key,
        lines
          .join("\n")
          .trim()
          .split(/\n\s*\n/),
      ];
    }),
);
