export const letterValueMap = {
  A: 10,
  B: 12,
  C: 13,
  D: 14,
  E: 15,
  F: 16,
  G: 17,
  H: 18,
  I: 19,
  J: 20,
  K: 21,
  L: 23,
  M: 24,
  N: 25,
  O: 26,
  P: 27,
  Q: 28,
  R: 29,
  S: 30,
  T: 31,
  U: 32,
  V: 34,
  W: 35,
  X: 36,
  Y: 37,
  Z: 38,
} as const;

export const calculateCheckDigit = (cntrNo: string): number | null => {
  // Validate input
  if (!cntrNo || typeof cntrNo !== "string" || cntrNo.length < 10) {
    return null;
  }

  const weights = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512];
  let sum = 0;

  for (let i = 0; i < 10; i++) {
    const char = cntrNo[i].toUpperCase();
    let value: number;

    if (i < 4) {
      value = letterValueMap[char as keyof typeof letterValueMap];
      if (value === undefined) return null;
    } else {
      if (isNaN(Number(char))) return null;
      value = Number(char);
    }

    sum += value * weights[i];
  }

  const checkDigit = sum % 11;
  return checkDigit === 10 ? 0 : checkDigit;
};

export const isValidISOContainerNo = (cntrNo: string): boolean => {
  // Validate input has at least 11 characters
  if (!cntrNo || typeof cntrNo !== "string" || cntrNo.length < 11) {
    return false;
  }

  const expectedDigit = calculateCheckDigit(cntrNo);
  const actualDigit = Number(cntrNo[10]);

  return expectedDigit !== null && expectedDigit === actualDigit;
};
