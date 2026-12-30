import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export interface AppTab {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
}

// The one list both tab layouts draw from.
export const tabs: AppTab[] = [
  { name: "index", title: "Hoş Geldiniz", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  {
    name: "hizmetler",
    title: "Hizmetler",
    sf: { default: "list.bullet.rectangle", selected: "list.bullet.rectangle.fill" },
    md: "view_list",
    web: "view_list",
  },
  { name: "paketim", title: "Paketim", sf: { default: "bag", selected: "bag.fill" }, md: "shopping_bag", web: "shopping_bag" },
  {
    name: "hesap",
    title: "Hesabım",
    sf: { default: "person.crop.circle", selected: "person.crop.circle.fill" },
    md: "account_circle",
    web: "account_circle",
  },
];
