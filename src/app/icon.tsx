import { ImageResponse } from "next/og";
import { AppIconArtwork } from "@/components/AppIcon";

// Serves /icon/32, /icon/192 and /icon/512 (used by the browser tab and the manifest).
const SIZES = [32, 192, 512];

export function generateImageMetadata() {
  return SIZES.map((s) => ({ id: String(s), size: { width: s, height: s }, contentType: "image/png" }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const size = Number(await id) || 512;
  return new ImageResponse(<AppIconArtwork size={size} />, { width: size, height: size });
}
