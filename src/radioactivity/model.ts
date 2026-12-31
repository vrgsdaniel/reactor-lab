// One uniform draw per dot. Reusing draws makes survival nested over time.
export function decay(halfLives: number, draws: number[]) {
  const expected = 0.5 ** halfLives;
  return { expected, remaining: draws.map((draw) => draw < expected) };
}
