export function carbon(neutrons: 6 | 7) {
  const protons = 6;
  return { protons, neutrons, mass: protons + neutrons };
}
