/**
 * Optional fixed-form scoring. Never imported by dedect.ts.
 * Supply authorized, unchanged, language-validated instruments in their original item order.
 * No imputation, role thresholds, invented norms or diagnostic labels.
 */
function responses(input: unknown, count: number, maximum: number): number[] {
  if (!Array.isArray(input) || input.length !== count) {
    throw new TypeError(`Tam olarak ${count} yanıt gerekir.`);
  }
  const result: number[] = [];
  for (let i = 0; i < count; i++) {
    const value: unknown = input[i];
    if (
      typeof value !== "number" ||
      !Number.isInteger(value) ||
      value < 1 ||
      value > maximum
    ) {
      throw new TypeError(
        `${i + 1}. yanıt, 1 ile ${maximum} arasında tam sayı olmalıdır.`,
      );
    }
    result.push(value);
  }
  return result;
}

/** Original 36-item ECR-R order. https://labs.psychology.illinois.edu/~rcfraley/measures/ecrritems.htm */
export function scoreEcrR(input: unknown): {
  anxiety: number;
  avoidance: number;
  itemCount: 36;
  roleInference: false;
} {
  const reverse = new Set([
    9, 11, 20, 22, 26, 27, 28, 29, 30, 31, 33, 34, 35, 36,
  ]);
  const keyed = responses(input, 36, 7).map((v, i) =>
    reverse.has(i + 1) ? 8 - v : v,
  );
  const mean = (values: number[]) =>
    values.reduce((sum, n) => sum + n, 0) / values.length;
  return {
    anxiety: mean(keyed.slice(0, 18)),
    avoidance: mean(keyed.slice(18)),
    itemCount: 36,
    roleInference: false,
  };
}

/** Roets & Van Hiel 2011 short version. Official 15-item form has no reverse keys.
 * https://www.kruglanskiarie.com/_files/ugd/1b977d_efa0f5d5b2094ce18763eb0cfffd345f.pdf
 */
export function scoreNfcs15(input: unknown): {
  total: number;
  itemCount: 15;
  roleInference: false;
} {
  return {
    total: responses(input, 15, 6).reduce((sum, n) => sum + n, 0),
    itemCount: 15,
    roleInference: false,
  };
}
