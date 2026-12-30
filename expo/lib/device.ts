import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";

export interface PickedImage {
  uri: string;
  base64: string;
  mime: "image/jpeg" | "image/png" | "image/webp";
}

// Both modules joined the app after its first build, so an older installed shell may not carry them yet.
const hasModule = (name: string) => Platform.OS === "web" || requireOptionalNativeModule(name) != null;

export const canPickImages = hasModule("ExponentImagePicker");

/** Opens the photo library. Null when the person cancels. */
export async function pickImage(aspect: [number, number]): Promise<PickedImage | null> {
  if (!canPickImages) throw new Error("image-picker-missing");
  const ImagePicker = require("expo-image-picker") as typeof import("expo-image-picker");
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect,
    quality: 0.6,
    base64: true,
  });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset?.base64) return null;
  const mime = asset.mimeType === "image/png" || asset.mimeType === "image/webp" ? asset.mimeType : "image/jpeg";
  return { uri: asset.uri, base64: asset.base64, mime };
}

export async function copyText(text: string): Promise<boolean> {
  if (!hasModule("ExpoClipboard")) return false;
  try {
    const Clipboard = require("expo-clipboard") as typeof import("expo-clipboard");
    await Clipboard.setStringAsync(text);
    return true;
  } catch {
    return false;
  }
}
