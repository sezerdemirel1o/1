import { describe, expect, it } from "vitest";

import { buildOrderMessage, formatTry, orderTotal, whatsappLink } from "@/lib/order-message";

const lines = [
  { kind: "service" as const, name: "Risk Analizi", price: 1250.5, details: "20 kişilik atölye", deliveryRequest: "1 hafta" },
  { kind: "package" as const, name: "Başlangıç Paketi", price: 3000, details: "", deliveryRequest: "" },
];

describe("payment notification", () => {
  it("adds up the prices of every selected service and package", () => {
    expect(orderTotal(lines)).toBe(4250.5);
  });

  it("writes amounts the Turkish way", () => {
    expect(formatTry(4250.5)).toBe("4.250,50 ₺");
  });

  it("tells the owner who paid, for what and how much", () => {
    const message = buildOrderMessage({ orderNo: 7, customerName: "Ayşe Yılmaz", customerPhone: "0555 111 22 33", note: "", lines });
    expect(message).toContain("Ad Soyad: Ayşe Yılmaz");
    expect(message).toContain("1. Risk Analizi – 1.250,50 ₺");
    expect(message).toContain("Detay: 20 kişilik atölye");
    expect(message).toContain("İstenen teslim süresi: 1 hafta");
    expect(message).toContain("2. Başlangıç Paketi (paket) – 3.000,00 ₺");
    expect(message).toContain("Ödenen toplam: 4.250,50 ₺");
  });

  it("opens a chat with the owner's WhatsApp number", () => {
    expect(whatsappLink("0545 913 0528".replace(/^0/, "90"), "a b")).toBe("https://wa.me/905459130528?text=a%20b");
  });
});
