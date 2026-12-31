export function balance(percent: number) {
  const input = 100;
  const electricity = input * percent / 100;
  return { electricity, rejected: input - electricity };
}

export function checkInput(input: number) {
  const output = input * 0.5;
  return { output, correct: output === 100 };
}
