// 1250.5 -> "1.250,50 ₺"
export function formatTry(amount: number): string {
  const [whole = "0", cents = "00"] = Math.abs(amount).toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${amount < 0 ? "-" : ""}${grouped},${cents} ₺`;
}

// Takes a price the way people type it in Turkey: "1250", "1.250", "1250,5", "1.250,50 TL".
export function parsePrice(text: string): number | null {
  const typed = text.replace(/\s|₺|TL/gi, "");
  if (!typed) return null;
  let normalized = typed;
  if (typed.includes(",")) normalized = typed.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(typed)) normalized = typed.replace(/\./g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  return Number(normalized);
}

export function priceToText(amount: number): string {
  return amount.toFixed(2).replace(".", ",").replace(/,00$/, "");
}

// TR82 0006 7010 ... the groups people read an IBAN in.
export function formatIban(iban: string): string {
  return iban.replace(/\s/g, "").replace(/(.{4})/g, "$1 ").trim();
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(d.getDate())}.${two(d.getMonth() + 1)}.${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}`;
}
