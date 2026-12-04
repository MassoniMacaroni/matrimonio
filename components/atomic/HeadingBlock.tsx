"use client";

import React from "react";
import { SparkleCluster } from "../decorations/Illustrations";
import { getResponsiveFontSize, resolveFontSizePx } from "@/lib/fontSize";
import { AlignValue, resolveAlignmentPercent } from "@/lib/alignment";
import { resolveColor } from "@/lib/color";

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
  color?: string;
  align?: AlignValue;
  offsetX?: number;
  uppercase?: boolean;
  tracking?: "tight" | "normal" | "wide" | "widest";
  withSparkles?: boolean;
  wrap?: boolean;
  marginBottom?: "none" | "sm" | "md" | "lg";
};

const fontStyleClasses: Record<string, string> = {
  retro: "font-display font-extrabold",
  script: "font-script font-normal",
  serif: "font-serif font-bold",
  sans: "font-sans font-bold",
  mono: "font-mono font-medium",
  harmera: "font-harmera",
  primate: "font-primate",
  pillar: "font-pillar",
  craze: "font-craze",
  chunko: "font-chunko",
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
  offsetX = 0,
  uppercase = false,
  tracking = "normal",
  withSparkles = false,
  wrap = false,
  marginBottom = "sm",
}) => {
  const fontSizePx = resolveFontSizePx(size, 36, { sm: 14 });
  const resolvedColor = resolveColor(color, "#b3392d");
  const alignPercent = resolveAlignmentPercent(align, 50);
  const trailingTracking = trailingTrackingMap[tracking] || "0em";
  const parsedOffsetX = typeof offsetX === "number" ? offsetX : Number(offsetX);
  const resolvedOffsetX = Number.isFinite(parsedOffsetX) ? parsedOffsetX : 0;
  const responsiveOffsetX = (() => {
    if (resolvedOffsetX === 0) return undefined;
    if (Math.abs(resolvedOffsetX) <= 8) return `${resolvedOffsetX}px 0`;
    const absPx = Math.abs(resolvedOffsetX);
    const minAbs = Math.max(4, Math.round(absPx * 0.4));
    const vw = (absPx / 11).toFixed(2);
    if (resolvedOffsetX > 0) {
      return `clamp(${minAbs}px, ${vw}vw, ${absPx}px) 0`;
    }
    return `clamp(${-absPx}px, -${vw}vw, ${-minAbs}px) 0`;
  })();
  const positionStyle: React.CSSProperties = responsiveOffsetX
    ? { translate: responsiveOffsetX }
    : {};
  const leftSpacerStyle: React.CSSProperties = {
    flex: `${alignPercent} 1 0%`,
    minWidth: 0,
  };
  const rightSpacerStyle: React.CSSProperties = {
    flex: `${100 - alignPercent} 1 0%`,
    minWidth: 0,
  };
  const trackingCompensationStyle = {
    "--heading-trailing-tracking": trailingTracking,
  } as React.CSSProperties;

  const textAlignClass =
    alignPercent <= 33
      ? "text-left"
      : alignPercent >= 67
      ? "text-right"
      : "text-center";

  const lineHeightClass = wrap
    ? uppercase
      ? "leading-[0.95]"
      : fontStyle === "script"
      ? "leading-[1.2]"
      : "leading-[1.08]"
    : "leading-tight";

  const widthAndWrapClass = wrap
    ? `w-fit max-w-full min-w-0 shrink whitespace-pre-line break-words text-balance ${textAlignClass}`
    : "w-max shrink-0 whitespace-nowrap";

  const baseHeadingClassName = `${fontStyleClasses[fontStyle] || fontStyleClasses.retro} ${
    trackingClasses[tracking] || trackingClasses.normal
  } ${uppercase ? "uppercase" : ""} ${lineHeightClass}`;

  if (withSparkles) {
    return (
      <div
        data-heading-wrapper=""
        className={`w-full flex items-center ${mbClasses[marginBottom] || mbClasses.sm}`}
      >
        <span aria-hidden="true" data-heading-spacer="" style={leftSpacerStyle} />
        <div
          data-heading-target=""
          data-heading-wrap={wrap ? "true" : undefined}
          style={{ ...positionStyle, ...trackingCompensationStyle }}
          className={`relative flex items-center gap-2 ${
            wrap ? "w-fit max-w-full min-w-0 shrink" : "w-max shrink-0"
          }`}
        >
          <SparkleCluster className="shrink-0" color={resolvedColor} />
          <Tag
            style={{ fontSize: getResponsiveFontSize(fontSizePx), color: resolvedColor }}
            className={`${baseHeadingClassName} ${
              wrap
                ? `min-w-0 whitespace-pre-line break-words text-balance ${textAlignClass}`
                : "whitespace-nowrap"
            } mb-0`}
          >
            {text}
          </Tag>
          <SparkleCluster className="shrink-0" color={resolvedColor} />
        </div>
        <span aria-hidden="true" data-heading-spacer="" style={rightSpacerStyle} />
      </div>
    );
  }

  return (
    <div
      data-heading-wrapper=""
      className={`w-full flex items-center ${mbClasses[marginBottom] || mbClasses.sm}`}
    >
      <span aria-hidden="true" data-heading-spacer="" style={leftSpacerStyle} />
      <Tag
        data-heading-target=""
        data-heading-uppercase={uppercase ? "true" : undefined}
        data-heading-wrap={wrap ? "true" : undefined}
        style={{
          fontSize: getResponsiveFontSize(fontSizePx),
          color: resolvedColor,
          ...positionStyle,
          ...trackingCompensationStyle,
        }}
        className={`${baseHeadingClassName} relative ${widthAndWrapClass} mb-0`}
      >
        {text}
      </Tag>
      <span aria-hidden="true" data-heading-spacer="" style={rightSpacerStyle} />
    </div>
  );
};
