export function validateVPosAndLocalSztpBatch(
  data: Array<{ vPos?: string; localSztp?: string; unitKey?: string; id?: string }>
): Array<{ key: string; error: string }> {
  const errors: Array<{ key: string; error: string }> = [];
  data.forEach((row) => {
    const { vPos, localSztp, unitKey, id } = row;
    if (!vPos || !localSztp) return;
    const isCntr20 = localSztp.startsWith("2");
    const firstTwoChars = vPos.slice(0, 2);
    const bayNumber = parseInt(firstTwoChars);
    const isEven = bayNumber % 2 === 0;
    const key = unitKey || id || "";
    if (isCntr20 && isEven) {
      errors.push({ key, error: "Container 20 phải nhập bay lẻ" });
    } else if (!isCntr20 && !isEven) {
      errors.push({ key, error: "Container 40 phải nhập bay chẵn" });
    }
  });
  return errors;
} 