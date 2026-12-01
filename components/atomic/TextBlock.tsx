"use client";

import React from "react";
import { getResponsiveFontSize, resolveFontSizePx } from "@/lib/fontSize";

export type TextBlockProps = {
  content?: string;
  fontStyle?:
    | "serif"
    | "sans"
    | "mono"
    | "script"
    | "retro"
    | "harmera"
    | "primate"
    | "pillar"
    | "craze"
    | "chunko";
  size?: number | string;
  color?: "body" | "primary" | "muted";
  align?: "center" | "left" | "right";
  uppercase?: boolean;
  tracking?: "normal" | "wide" | "widest";
  maxWidth?: "none" | "xs" | "sm" | "md";
  marginBottom?: "none" | "sm" | "md" | "lg";
};

const fontStyleClasses: Record<string, string> = {
  serif: "font-serif font-medium",
  sans: "font-sans font-medium",
  mono: "font-mono font-medium",
  script: "font-script font-normal",
  retro: "font-display font-extrabold",
  harmera: "font-harmera tracking-wide",
  primate: "font-primate tracking-wider",
  pillar: "font-pillar tracking-wide",
  craze: "font-craze tracking-wider",
  chunko: "font-chunko tracking-normal",
};

const colorClasses = {
  body: "text-[#4a2824]/90",
  primary: "text-[#b3392d]",
  muted: "text-[#b3392d]/75",
};

const alignClasses = {
  center: "text-center mx-auto",
  left: "text-left mr-auto",
  right: "text-right ml-auto",
};

const trackingClasses = {
  normal: "tracking-normal",
  wide: "tracking-wide",
  widest: "tracking-[0.2em]",
};

const maxWidthClasses = {
  none: "max-w-none",
  xs: "max-w-xs",
  sm: "max-w-sm",
  md: "max-w-md",
};

const mbClasses = {
  none: "mb-0",
  sm: "mb-2",
  md: "mb-4",
  lg: "mb-6",
};

export const TextBlock: React.FC<TextBlockProps> = ({
  content = "Your text here...",
  fontStyle = "serif",
  size = 16,
  color = "body",
  align = "center",
  uppercase = false,
  tracking = "normal",
  maxWidth = "sm",
  marginBottom = "sm",
}) => {
  if (!content) return null;

  const fontSizePx = resolveFontSizePx(size, 16);

  return (
    <p
      style={{ fontSize: getResponsiveFontSize(fontSizePx) }}
      className={`leading-relaxed ${fontStyleClasses[fontStyle] || fontStyleClasses.serif} ${
        colorClasses[color] || colorClasses.body
      } ${alignClasses[align] || alignClasses.center} ${
        trackingClasses[tracking] || trackingClasses.normal
      } ${maxWidthClasses[maxWidth] || maxWidthClasses.sm} ${
        mbClasses[marginBottom] || mbClasses.sm
      } ${uppercase ? "uppercase" : ""}`}
    >
      {content}
    </p>
  );
};
