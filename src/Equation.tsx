import katex from "katex";

export function Equation({ expression }: { expression: string }) {
  const __html = katex.renderToString(expression, { output: "mathml" });
  return <span className="text-xl" dangerouslySetInnerHTML={{ __html }} />;
}
