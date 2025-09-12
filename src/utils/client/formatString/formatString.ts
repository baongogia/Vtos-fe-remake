export function formatVND(amount: number | string, type?: string): string {
  const num = typeof amount === "string" ? Number(amount) : amount;
  const typeString = type ? ` ${type}` : " VND";
  return num.toLocaleString("vi-VN") + typeString;
}
