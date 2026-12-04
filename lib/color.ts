import type React from "react";

export const LEGACY_COLORS: Record<string, string> = {
  primary: "#b3392d",
  body: "#4a2824",
  muted: "rgba(179, 57, 45, 0.75)",
};

export type RgbaColor = {
  r: number;
  g: number;
  b: number;
  a: number;
};

export type HsvColor = {
  h: number; // 0-360
  s: number; // 0-1
  v: number; // 0-1
};

/**
 * Resolves a CSS color string or legacy preset token ("primary", "body", "muted")
 * to a usable CSS color value.
 */
export function resolveColor(
  color: string | undefined,
  fallback: string,
  legacyOverrides?: Record<string, string>
): string {
  if (typeof color !== "string") {
    return fallback;
  }

  const trimmed = color.trim();
  if (!trimmed) {
    return fallback;
  }

  if (legacyOverrides && trimmed in legacyOverrides) {
    return legacyOverrides[trimmed];
  }

  if (trimmed in LEGACY_COLORS) {
    return LEGACY_COLORS[trimmed];
  }

  return trimmed;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
  const normalizedH = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((normalizedH / 60) % 2) - 1));
  const m = v - c;

  let rPrime = 0;
  let gPrime = 0;
  let bPrime = 0;

  if (normalizedH < 60) {
    rPrime = c;
    gPrime = x;
  } else if (normalizedH < 120) {
    rPrime = x;
    gPrime = c;
  } else if (normalizedH < 180) {
    gPrime = c;
    bPrime = x;
  } else if (normalizedH < 240) {
    gPrime = x;
    bPrime = c;
  } else if (normalizedH < 300) {
    rPrime = x;
    bPrime = c;
  } else {
    rPrime = c;
    bPrime = x;
  }

  return {
    r: Math.round((rPrime + m) * 255),
    g: Math.round((gPrime + m) * 255),
    b: Math.round((bPrime + m) * 255),
  };
}

export function rgbToHsv(r: number, g: number, b: number): HsvColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === rn) {
      h = 60 * (((gn - bn) / delta) % 6);
    } else if (max === gn) {
      h = 60 * ((bn - rn) / delta + 2);
    } else {
      h = 60 * ((rn - gn) / delta + 4);
    }
  }
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : delta / max;
  const v = max;

  return { h, s, v };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function parseColorToRgba(color: string | undefined, fallback = "#b3392d"): RgbaColor {
  const resolved = resolveColor(color, fallback);

  if (resolved === "transparent") {
    return { r: 255, g: 255, b: 255, a: 0 };
  }

  const hexMatch = resolved.match(/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/);
  if (hexMatch) {
    const hex = hexMatch[1];
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1;
      return { r, g, b, a };
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  const rgbMatch = resolved.match(
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  );
  if (rgbMatch) {
    const r = clamp(Number(rgbMatch[1]), 0, 255);
    const g = clamp(Number(rgbMatch[2]), 0, 255);
    const b = clamp(Number(rgbMatch[3]), 0, 255);
    let a = 1;
    if (rgbMatch[4] !== undefined) {
      a = rgbMatch[4].endsWith("%")
        ? clamp(parseFloat(rgbMatch[4]) / 100, 0, 1)
        : clamp(parseFloat(rgbMatch[4]), 0, 1);
    }
    return { r, g, b, a };
  }

  if (fallback !== resolved) {
    return parseColorToRgba(fallback, "#b3392d");
  }

  return { r: 179, g: 57, b: 45, a: 1 };
}

export function formatRgbaColor({ r, g, b, a }: RgbaColor): string {
  const roundedA = Math.round(clamp(a, 0, 1) * 100) / 100;
  if (roundedA >= 1) {
    return rgbToHex(r, g, b);
  }
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${roundedA})`;
}

/**
 * Produces a slightly darker/richer hover color for buttons, or a subtle tint
 * when the base color is transparent.
 */
export function getHoverBackgroundColor(color: string): string {
  if (color === "transparent") {
    return "rgba(179, 57, 45, 0.1)";
  }
  const rgba = parseColorToRgba(color);
  if (rgba.a === 0) {
    return "rgba(0, 0, 0, 0.06)";
  }
  const factor = 0.85;
  return formatRgbaColor({
    r: Math.round(rgba.r * factor),
    g: Math.round(rgba.g * factor),
    b: Math.round(rgba.b * factor),
    a: rgba.a,
  });
}

/**
 * Returns a translucent version of any color (e.g. for subtle secondary labels or borders).
 */
export function withAlpha(color: string, alpha: number): string {
  const rgba = parseColorToRgba(color);
  return formatRgbaColor({
    r: rgba.r,
    g: rgba.g,
    b: rgba.b,
    a: clamp(rgba.a * alpha, 0, 1),
  });
}

/**
 * Builds inline styles and CSS custom properties for customizable buttons
 * across ButtonBlock and composite blocks. Only sets properties when custom
 * colors are explicitly provided so variant defaults remain intact.
 */
export function getButtonColorVars({
  textColor,
  backgroundColor,
  variant = "pill-filled",
}: {
  textColor?: string;
  backgroundColor?: string;
  variant?: "pill-filled" | "pill-outline" | "rect-filled" | "link";
}): React.CSSProperties {
  const styles: Record<string, string> = {};
  const hasText = typeof textColor === "string" && textColor.trim().length > 0;
  const hasBg = typeof backgroundColor === "string" && backgroundColor.trim().length > 0;

  const resolvedText = hasText ? resolveColor(textColor, "#ffffff") : undefined;
  const resolvedBg = hasBg ? resolveColor(backgroundColor, "#b3392d") : undefined;

  if (resolvedText) {
    styles.color = resolvedText;
    styles["--btn-text"] = resolvedText;
    if (variant === "pill-outline") {
      styles.borderColor = resolvedText;
      styles["--btn-border"] = resolvedText;
    }
  }

  if (resolvedBg) {
    styles.backgroundColor = resolvedBg;
    styles["--btn-bg"] = resolvedBg;
    styles["--btn-bg-hover"] = getHoverBackgroundColor(resolvedBg);
  } else if (variant === "pill-outline" && resolvedText) {
    styles["--btn-bg-hover"] = withAlpha(resolvedText, 0.1);
  }

  return styles as React.CSSProperties;
}

