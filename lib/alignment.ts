export type AlignValue = "left" | "center" | "right" | number | string;

export const LEGACY_ALIGNMENTS: Record<string, number> = {
  left: 0,
  center: 50,
  right: 100,
};

/**
 * Resolves a numeric alignment percentage, numeric string, or legacy alignment
 * keyword ("left", "center", "right") to a percentage value
 * (0 = left, 50 = center, 100 = right).
 */
export function resolveAlignmentPercent(
  align: AlignValue | undefined,
  fallbackPercent = 50
): number {
  if (typeof align === "number" && Number.isFinite(align)) {
    return align;
  }

  if (typeof align === "string") {
    const trimmed = align.trim().toLowerCase();
    if (trimmed in LEGACY_ALIGNMENTS) {
      return LEGACY_ALIGNMENTS[trimmed];
    }
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return fallbackPercent;
}
