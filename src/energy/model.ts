// The two classroom examples use masses in multiples of 10⁻²⁸ kg.
export const separateMass = 10;

export function comparison(boundMass: 8 | 9) {
  const gap = separateMass - boundMass;
  const joules = gap * 1e-28 * 3e8 ** 2;
  return { gap, energy: Math.round(joules / 1e-12) };
}
