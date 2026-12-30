// Pure rules for a payment notification: the total and the WhatsApp message the owner receives.

export interface OrderLine {
  kind: "service" | "package";
  name: string;
  price: number;
  details: string;
  deliveryRequest: string;
}

export interface OrderSummary {
  orderNo: number;
  customerName: string;
  customerPhone: string;
  note: string;
  lines: OrderLine[];
}

export function orderTotal(lines: { price: number }[]): number {
  return Math.round(lines.reduce((sum, line) => sum + line.price, 0) * 100) / 100;
}

// 1250.5 -> "1.250,50 ₺"
export function formatTry(amount: number): string {
  const [whole = "0", cents = "00"] = Math.abs(amount).toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${amount < 0 ? "-" : ""}${grouped},${cents} ₺`;
}

export function buildOrderMessage(order: OrderSummary): string {
  const out: string[] = [
    "*SEÇ Atlas – Ödeme Bildirimi*",
    `Bildirim no: #${order.orderNo}`,
    `Ad Soyad: ${order.customerName}`,
  ];
  if (order.customerPhone) out.push(`Telefon: ${order.customerPhone}`);
  out.push("", "*Seçilen hizmetler:*");
  order.lines.forEach((line, i) => {
    out.push(`${i + 1}. ${line.name}${line.kind === "package" ? " (paket)" : ""} – ${formatTry(line.price)}`);
    if (line.details) out.push(`   Detay: ${line.details}`);
    if (line.deliveryRequest) out.push(`   İstenen teslim süresi: ${line.deliveryRequest}`);
  });
  out.push("", `*Ödenen toplam: ${formatTry(orderTotal(order.lines))}*`);
  if (order.note) out.push(`Not: ${order.note}`);
  out.push("", "Ödemeyi yaptım, kontrol edilmesini rica ederim.");
  return out.join("\n");
}

export function whatsappLink(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
