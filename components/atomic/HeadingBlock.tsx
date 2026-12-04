"use client";

import React from "react";
import { SparkleCluster } from "../decorations/Illustrations";
import { getResponsiveFontSize, resolveFontSizePx } from "@/lib/fontSize";
import { AlignValue, resolveAlignmentPercent } from "@/lib/alignment";

export type HeadingBlockProps = {
  text?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "p";
  fontStyle?:
    | "retro"
    | "script"
    | "serif"
    | "sans"
    | "mono"
    | "harmera"
    | "primate"
    | "pillar"
    | "craze"
    | "chunko";
  size?: number | string;
  color?: "primary" | "body" | "muted";
  align?: AlignValue;
  uppercase?: boolean;
  tracking?: "tight" | "normal" | "wide" | "widest";
  withSparkles?: boolean;
  marginBottom?: "none" | "sm" | "md" | "lg";
};

const fontStyleClasses: Record<string, string> = {
  retro: "font-display font-extrabold",
  script: "font-script font-normal",
  serif: "font-serif font-bold",
  sans: "font-sans font-bold",
  mono: "font-mono font-medium",
  harmera: "font-harmera tracking-wide",
  primate: "font-primate tracking-wider",
  pillar: "font-pillar tracking-wide",
  craze: "font-craze tracking-wider",
  chunko: "font-chunko tracking-normal",
};

const colorClasses = {
  primary: "text-[#b3392d]",
  body: "text-[#4a2824]",
  muted: "text-[#b3392d]/75",
};

const trackingClasses = {
  tight: "tracking-tight",
  normal: "tracking-normal",
  wide: "tracking-wide",
  widest: "tracking-[0.2em]",
};

const trailingTrackingMap: Record<string, string> = {
  tight: "0em",
  normal: "0em",
  wide: "0.025em",
  widest: "0.2em",
};

const mbClasses = {
  none: "mb-0",
  sm: "mb-2",
  md: "mb-4",
  lg: "mb-6",
};

export const HeadingBlock: React.FC<HeadingBlockProps> = ({
  text = "Heading",
  as: Tag = "h2",
  fontStyle = "retro",
  size = 36,
  color = "primary",
  align = "center",
  uppercase = false,
  tracking = "normal",
  withSparkles = false,
  marginBottom = "sm",
}) => {
  const fontSizePx = resolveFontSizePx(size, 36, { sm: 14 });
  const alignPercent = resolveAlignmentPercent(align, 50);
  const trailingTracking = trailingTrackingMap[tracking] || "0em";
  const positionStyle: React.CSSProperties = {
    left: `${alignPercent}%`,
    transform: `translateX(-${alignPercent}%)`,
  };
  const trackingCompensationStyle = {
    "--heading-trailing-tracking": trailingTracking,
  } as React.CSSProperties;

  const baseHeadingClassName = `${fontStyleClasses[fontStyle] || fontStyleClasses.retro} ${
    colorClasses[color] || colorClasses.primary
  } ${trackingClasses[tracking] || trackingClasses.normal} ${
    uppercase ? "uppercase" : ""
  } leading-tight whitespace-nowrap`;

  if (withSparkles) {
    return (
      <div
        data-heading-wrapper=""
        className={`w-full ${mbClasses[marginBottom] || mbClasses.sm}`}
      >
        <div
          data-heading-target=""
          style={{ ...positionStyle, ...trackingCompensationStyle }}
          className="relative flex items-center gap-2 w-max"
        >
          <SparkleCluster />
          <Tag
            style={{ fontSize: getResponsiveFontSize(fontSizePx) }}
            className={`${baseHeadingClassName} mb-0`}
          >
            {text}
          </Tag>
          <SparkleCluster />
        </div>
      </div>
    );
  }

  return (
    <div
      data-heading-wrapper=""
      className={`w-full ${mbClasses[marginBottom] || mbClasses.sm}`}
    >
      <Tag
        data-heading-target=""
        data-heading-uppercase={uppercase ? "true" : undefined}
        style={{
          fontSize: getResponsiveFontSize(fontSizePx),
          ...positionStyle,
          ...trackingCompensationStyle,
        }}
        className={`${baseHeadingClassName} relative w-max mb-0`}
      >
        {text}
      </Tag>
    </div>
  );
};
