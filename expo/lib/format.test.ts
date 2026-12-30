import { expect, test } from "bun:test";

import { formatIban, formatTry, parsePrice } from "./format";

test("prices are read the way they are typed in Turkey", () => {
  expect(parsePrice("1250")).toBe(1250);
  expect(parsePrice("1.250")).toBe(1250);
  expect(parsePrice("1.250,50 TL")).toBe(1250.5);
  expect(parsePrice("1250,5")).toBe(1250.5);
  expect(parsePrice("abc")).toBeNull();
  expect(parsePrice("")).toBeNull();
});

test("amounts and the IBAN are shown in readable groups", () => {
  expect(formatTry(4250.5)).toBe("4.250,50 ₺");
  expect(formatIban("TR820006701000000099192374")).toBe("TR82 0006 7010 0000 0099 1923 74");
});
