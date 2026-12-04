export const LEGACY_FONT_SIZES: Record<string, number> = {
  xs: 14,
  sm: 16,
  base: 18,
  lg: 20,
  xl: 24,
  "2xl": 30,
  "3xl": 36,
  "4xl": 48,
  "5xl": 72,
  "6xl": 96,
};

/**
 * Resolves a numeric font size, numeric string, or legacy Tailwind size token
 * (e.g. "base", "3xl", "6xl") to a desktop pixel number.
 */
export function resolveFontSizePx(
  size: number | string | undefined,
  fallbackPx: number,
  legacyOverrides?: Record<string, number>
): number {
  if (typeof size === "number" && Number.isFinite(size) && size > 0) {
    return size;
  }

  if (typeof size === "string") {
    const trimmed = size.trim();
    if (legacyOverrides && trimmed in legacyOverrides) {
      return legacyOverrides[trimmed];
    }
    if (trimmed in LEGACY_FONT_SIZES) {
      return LEGACY_FONT_SIZES[trimmed];
    }
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return fallbackPx;
}

/**
 * Returns a CSS font-size value that renders at the exact target pixel size on
 * desktop while scaling down smoothly on smaller viewports for larger sizes.
 */
export function getResponsiveFontSize(targetPx: number): string {
  if (targetPx <= 20) {
    return `${targetPx}px`;
  }

  const minPx =
    targetPx <= 40
      ? Math.round(targetPx * 0.8)
      : Math.min(48, Math.round(32 + (targetPx - 40) * 0.3));

  const preferredVw = (targetPx / 11).toFixed(2);
  return `clamp(${minPx}px, ${preferredVw}vw, ${targetPx}px)`;
}
