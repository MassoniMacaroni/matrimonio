import type React from "react";

export type StickerBorderStyle = "none" | "white-diecut" | "thin-white" | "red-outline";
export type StickerShadowStyle = "none" | "sticker-depth" | "soft" | "flat";

const BORDER_FILTERS: Record<Exclude<StickerBorderStyle, "none">, string[]> = {
  "white-diecut": [
    // Multi-drop-shadow creates a crisp white sticker contour around transparent PNGs and SVGs
    "drop-shadow(2px 0 0 #ffffff)",
    "drop-shadow(-2px 0 0 #ffffff)",
    "drop-shadow(0 2px 0 #ffffff)",
    "drop-shadow(0 -2px 0 #ffffff)",
    "drop-shadow(1.5px 1.5px 0 #ffffff)",
    "drop-shadow(-1.5px -1.5px 0 #ffffff)",
  ],
  "thin-white": [
    "drop-shadow(1px 0 0 #ffffff)",
    "drop-shadow(-1px 0 0 #ffffff)",
    "drop-shadow(0 1px 0 #ffffff)",
    "drop-shadow(0 -1px 0 #ffffff)",
  ],
  "red-outline": [
    "drop-shadow(1.5px 0 0 rgba(179,57,45,0.75))",
    "drop-shadow(-1.5px 0 0 rgba(179,57,45,0.75))",
    "drop-shadow(0 1.5px 0 rgba(179,57,45,0.75))",
    "drop-shadow(0 -1.5px 0 rgba(179,57,45,0.75))",
  ],
};

const SHADOW_FILTERS: Record<Exclude<StickerShadowStyle, "none">, string> = {
  "sticker-depth": "drop-shadow(0 4px 8px rgba(74, 40, 36, 0.18))",
  soft: "drop-shadow(0 2px 6px rgba(74, 40, 36, 0.10))",
  flat: "drop-shadow(2px 2px 0 rgba(179, 57, 45, 0.25))",
};

/**
 * Builds inline CSS filter styles for die-cut sticker outlines and drop shadows.
 */
export function getStickerFilterStyle(
  borderStyle: StickerBorderStyle = "none",
  shadowStyle: StickerShadowStyle = "none"
): React.CSSProperties {
  const filters: string[] = [];

  if (borderStyle !== "none" && borderStyle in BORDER_FILTERS) {
    filters.push(...BORDER_FILTERS[borderStyle]);
  }

  if (shadowStyle !== "none" && shadowStyle in SHADOW_FILTERS) {
    filters.push(SHADOW_FILTERS[shadowStyle]);
  }

  return filters.length > 0 ? { filter: filters.join(" ") } : {};
}
