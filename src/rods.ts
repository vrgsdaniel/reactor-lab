const responses = {
  raised: { absorption: "least", heating: "baseline" },
  partway: { absorption: "more", heating: "lower" },
  deep: { absorption: "most", heating: "lowest" },
} as const;

export type Position = keyof typeof responses;

export function observe(position: Position) {
  return responses[position];
}
