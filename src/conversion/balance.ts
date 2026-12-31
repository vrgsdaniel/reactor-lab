export function balance(percent: number) {
  const input = 100;
  const electricity = input * percent / 100;
  return { electricity, rejected: input - electricity };
}
