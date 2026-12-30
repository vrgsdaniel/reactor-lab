// Pure water, IAPWS-IF97 region 4, rounded to 0.1 °C.
const saturationC = {
  50: 81.3,
  75: 91.8,
  101.325: 100,
  150: 111.4,
  200: 120.2,
};

export type PressureKPa = keyof typeof saturationC;
export const pressures = (
  Object.keys(saturationC).map(Number) as PressureKPa[]
).sort((a, b) => a - b);

export function compareWater(initialC: number, pressure: PressureKPa) {
  const boilingC = saturationC[pressure];
  return {
    boilingC,
    relation:
      initialC > boilingC ? "above" : initialC < boilingC ? "below" : "at",
  } as const;
}
