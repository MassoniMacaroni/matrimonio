"use client";

import React, { useEffect, useRef, useState } from "react";
import { FieldLabel } from "@puckeditor/core";
import {
  clamp,
  formatRgbaColor,
  hsvToRgb,
  parseColorToRgba,
  resolveColor,
  rgbToHex,
  rgbToHsv,
} from "@/lib/color";

type ColorPickerFieldProps = {
  field: { label?: string };
  name: string;
  value: string | undefined;
  onChange: (value: string) => void;
  defaultColor?: string;
  legacyOverrides?: Record<string, string>;
  allowAlpha?: boolean;
  allowTransparent?: boolean;
  placeholder?: string;
};

const PRESET_SWATCHES = [
  { label: "Terracotta Red", value: "#b3392d" },
  { label: "Deep Terracotta", value: "#982f25" },
  { label: "Dark Chocolate", value: "#4a2824" },
  { label: "Muted Terracotta", value: "rgba(179, 57, 45, 0.75)" },
  { label: "Warm Cream", value: "#f6efe5" },
  { label: "Soft Blush", value: "#fbeee9" },
  { label: "Pure White", value: "#ffffff" },
  { label: "Charcoal", value: "#1c1917" },
  { label: "Olive Green", value: "#556b2f" },
  { label: "Champagne Gold", value: "#c59b4f" },
  { label: "Dusty Rose", value: "#c97b7b" },
  { label: "Slate Navy", value: "#2b3a4a" },
] as const;

const WHEEL_SIZE = 168;
const CHECKERBOARD_BG =
  "linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)";

/**
 * Puck custom field with an interactive HSV color wheel, brightness/opacity sliders,
 * hex/rgba input, native color dropper, and wedding palette presets.
 */
export const ColorPickerField: React.FC<ColorPickerFieldProps> = ({
  field,
  name,
  value,
  onChange,
  defaultColor = "#b3392d",
  legacyOverrides,
  allowAlpha = true,
  allowTransparent = false,
  placeholder,
}) => {
  const hasExplicitValue = typeof value === "string" && value.trim().length > 0;
  const resolvedValue = resolveColor(value, defaultColor, legacyOverrides);
  const parsedRgba = parseColorToRgba(resolvedValue, defaultColor);
  const parsedHsv = rgbToHsv(parsedRgba.r, parsedRgba.g, parsedRgba.b);

  const [isOpen, setIsOpen] = useState(false);
  const [fallbackHue, setFallbackHue] = useState(parsedHsv.h);
  const [fallbackSat, setFallbackSat] = useState(parsedHsv.s);
  const [draftText, setDraftText] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingWheelRef = useRef(false);

  const hue = parsedHsv.s > 0.001 ? parsedHsv.h : fallbackHue;
  const sat = parsedHsv.v > 0.001 ? parsedHsv.s : fallbackSat;
  const val = parsedHsv.v;
  const alpha = parsedRgba.a;
  const displayInput = draftText !== null ? draftText : hasExplicitValue ? resolvedValue : "";

  // Draw the static HSV color wheel (at full brightness v=1 for clear selection)
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = WHEEL_SIZE;
    const radius = size / 2;
    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - radius + 0.5;
        const dy = y - radius + 0.5;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const idx = (y * size + x) * 4;

        if (dist <= radius) {
          let angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
          if (angleDeg < 0) angleDeg += 360;
          const s = clamp(dist / radius, 0, 1);
          const { r, g, b } = hsvToRgb(angleDeg, s, 1);

          // Anti-aliased outer edge
          const edgeAlpha = dist > radius - 1 ? clamp(radius - dist, 0, 1) * 255 : 255;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = Math.round(edgeAlpha);
        } else {
          data[idx + 3] = 0;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }, [isOpen]);

  const emitHsva = (nextH: number, nextS: number, nextV: number, nextA: number) => {
    const { r, g, b } = hsvToRgb(nextH, nextS, nextV);
    const formatted = formatRgbaColor({ r, g, b, a: allowAlpha ? nextA : 1 });
    setFallbackHue(nextH);
    setFallbackSat(nextS);
    setDraftText(null);
    onChange(formatted);
  };

  const updateWheelFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const radius = rect.width / 2;
    const dx = clientX - rect.left - radius;
    const dy = clientY - rect.top - radius;
    const dist = Math.min(radius, Math.sqrt(dx * dx + dy * dy));

    let nextH = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (nextH < 0) nextH += 360;
    const nextS = clamp(dist / radius, 0, 1);
    const nextV = val < 0.05 ? 1 : val;
    const nextA = alpha === 0 ? 1 : alpha;

    emitHsva(nextH, nextS, nextV, nextA);
  };

  const handleWheelPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingWheelRef.current = true;
    updateWheelFromPointer(e.clientX, e.clientY);
  };

  const handleWheelPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingWheelRef.current) return;
    updateWheelFromPointer(e.clientX, e.clientY);
  };

  const handleWheelPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingWheelRef.current) {
      draggingWheelRef.current = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture already released
      }
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setDraftText(next);

    const trimmed = next.trim();
    if (trimmed === "" && allowTransparent) {
      onChange("");
      return;
    }
    if (
      trimmed === "transparent" ||
      /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed) ||
      /^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\)$/i.test(trimmed)
    ) {
      onChange(trimmed);
    }
  };

  const handleTextBlur = () => {
    if (draftText === null) return;
    const normalized = draftText.trim();
    setDraftText(null);
    onChange(normalized);
  };

  const handleReset = () => {
    setDraftText(null);
    onChange("");
  };

  const fullBrightHex = (() => {
    const { r, g, b } = hsvToRgb(hue, sat, 1);
    return rgbToHex(r, g, b);
  })();

  const currentHex = rgbToHex(parsedRgba.r, parsedRgba.g, parsedRgba.b);
  const opaquePreviewHex = (() => {
    const { r, g, b } = hsvToRgb(hue, sat, val);
    return rgbToHex(r, g, b);
  })();

  const angleRad = (hue * Math.PI) / 180;
  const indicatorRadius = (WHEEL_SIZE / 2) * sat;
  const indicatorX = WHEEL_SIZE / 2 + Math.cos(angleRad) * indicatorRadius;
  const indicatorY = WHEEL_SIZE / 2 + Math.sin(angleRad) * indicatorRadius;

  return (
    <FieldLabel label={field.label || name}>
      <style>{`
        .puck-color-slider {
          -webkit-appearance: none;
          appearance: none;
          outline: none;
          border: 1px solid rgba(0, 0, 0, 0.12);
        }
        .puck-color-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 9999px;
          background: #ffffff;
          border: 2px solid #374151;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
          cursor: pointer;
        }
        .puck-color-slider::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 9999px;
          background: #ffffff;
          border: 2px solid #374151;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
          cursor: pointer;
        }
      `}</style>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {/* Compact Trigger & Input Row */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          {/* Interactive Swatch Toggle */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={`Toggle ${field.label || name} color wheel`}
            aria-expanded={isOpen}
            title={isOpen ? "Close color wheel" : "Open color wheel"}
            style={{
              position: "relative",
              width: "32px",
              height: "30px",
              flexShrink: 0,
              borderRadius: "4px",
              border: isOpen
                ? "2px solid var(--puck-color-azure-04, #2563eb)"
                : "1px solid var(--puck-color-grey-08, #d1d5db)",
              backgroundImage: CHECKERBOARD_BG,
              backgroundSize: "8px 8px",
              backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0",
              padding: 0,
              overflow: "hidden",
              cursor: "pointer",
            }}
          >
            <span
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: resolvedValue,
              }}
            />
          </button>

          {/* Direct Hex / Color Text Input */}
          <input
            type="text"
            value={displayInput}
            placeholder={
              placeholder ||
              (defaultColor === "transparent"
                ? "Default (transparent)"
                : `Default (${defaultColor})`)
            }
            onChange={handleTextChange}
            onBlur={handleTextBlur}
            aria-label={`${field.label || name} color value`}
            style={{
              flex: 1,
              minWidth: 0,
              height: "30px",
              padding: "0 8px",
              borderRadius: "4px",
              border: "1px solid var(--puck-color-grey-08, #d1d5db)",
              background: "var(--puck-color-white, #ffffff)",
              fontSize: "12px",
              fontFamily: "monospace",
            }}
          />

          {/* Native System Color / Eyedropper Input */}
          <label
            title="System color picker / eyedropper"
            style={{
              position: "relative",
              width: "30px",
              height: "30px",
              flexShrink: 0,
              borderRadius: "4px",
              border: "1px solid var(--puck-color-grey-08, #d1d5db)",
              background: "var(--puck-color-white, #ffffff)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "var(--puck-color-grey-03, #374151)",
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
            <input
              type="color"
              value={currentHex}
              onChange={(e) => {
                setDraftText(null);
                onChange(e.target.value);
              }}
              aria-label={`Native ${field.label || name} color picker`}
              style={{
                position: "absolute",
                inset: 0,
                opacity: 0,
                width: "100%",
                height: "100%",
                cursor: "pointer",
              }}
            />
          </label>

          {/* Reset to Default */}
          {hasExplicitValue && (
            <button
              type="button"
              onClick={handleReset}
              title="Reset to default color"
              aria-label={`Reset ${field.label || name} color`}
              style={{
                height: "30px",
                padding: "0 8px",
                flexShrink: 0,
                borderRadius: "4px",
                border: "1px solid var(--puck-color-grey-08, #d1d5db)",
                background: "var(--puck-color-white, #ffffff)",
                color: "var(--puck-color-grey-04, #6b7280)",
                fontSize: "11px",
                cursor: "pointer",
              }}
            >
              Reset
            </button>
          )}
        </div>

        {/* Collapsible Color Wheel Panel */}
        {isOpen && (
          <div
            style={{
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid var(--puck-color-grey-08, #d1d5db)",
              background: "var(--puck-color-white, #ffffff)",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            {/* Interactive HSV Color Wheel */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div
                style={{
                  position: "relative",
                  width: `${WHEEL_SIZE}px`,
                  height: `${WHEEL_SIZE}px`,
                  touchAction: "none",
                }}
              >
                <canvas
                  ref={canvasRef}
                  width={WHEEL_SIZE}
                  height={WHEEL_SIZE}
                  onPointerDown={handleWheelPointerDown}
                  onPointerMove={handleWheelPointerMove}
                  onPointerUp={handleWheelPointerUp}
                  style={{
                    width: `${WHEEL_SIZE}px`,
                    height: `${WHEEL_SIZE}px`,
                    borderRadius: "9999px",
                    cursor: "crosshair",
                    display: "block",
                  }}
                />
                {/* Selection Reticle */}
                <div
                  style={{
                    position: "absolute",
                    left: `${indicatorX}px`,
                    top: `${indicatorY}px`,
                    width: "14px",
                    height: "14px",
                    transform: "translate(-50%, -50%)",
                    borderRadius: "9999px",
                    border: "2px solid #ffffff",
                    boxShadow: "0 0 0 1px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.3)",
                    backgroundColor: opaquePreviewHex,
                    pointerEvents: "none",
                  }}
                />
              </div>
            </div>

            {/* Brightness Slider */}
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "11px",
                  color: "var(--puck-color-grey-04, #6b7280)",
                }}
              >
                <span>Brightness</span>
                <span>{Math.round(val * 100)}%</span>
              </div>
              <input
                type="range"
                className="puck-color-slider"
                min={0}
                max={100}
                step={1}
                value={Math.round(val * 100)}
                onChange={(e) => {
                  const nextV = Number(e.target.value) / 100;
                  emitHsva(hue, sat, nextV, alpha);
                }}
                aria-label="Color brightness"
                style={{
                  width: "100%",
                  height: "10px",
                  borderRadius: "9999px",
                  cursor: "pointer",
                  background: `linear-gradient(to right, #000000, ${fullBrightHex})`,
                }}
              />
            </div>

            {/* Opacity / Alpha Slider */}
            {allowAlpha && (
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "11px",
                    color: "var(--puck-color-grey-04, #6b7280)",
                  }}
                >
                  <span>Opacity</span>
                  <span>{Math.round(alpha * 100)}%</span>
                </div>
                <div
                  style={{
                    position: "relative",
                    borderRadius: "9999px",
                    backgroundImage: CHECKERBOARD_BG,
                    backgroundSize: "8px 8px",
                    backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0",
                  }}
                >
                  <input
                    type="range"
                    className="puck-color-slider"
                    min={0}
                    max={100}
                    step={1}
                    value={Math.round(alpha * 100)}
                    onChange={(e) => {
                      const nextA = Number(e.target.value) / 100;
                      emitHsva(hue, sat, val, nextA);
                    }}
                    aria-label="Color opacity"
                    style={{
                      width: "100%",
                      height: "10px",
                      borderRadius: "9999px",
                      cursor: "pointer",
                      background: `linear-gradient(to right, transparent, ${opaquePreviewHex})`,
                      display: "block",
                    }}
                  />
                </div>
              </div>
            )}

            {/* Quick Palette Swatches */}
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span
                style={{
                  fontSize: "11px",
                  color: "var(--puck-color-grey-04, #6b7280)",
                }}
              >
                Palette Presets
              </span>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(6, 1fr)",
                  gap: "6px",
                }}
              >
                {PRESET_SWATCHES.map((swatch) => {
                  const isSelected = resolvedValue.toLowerCase() === swatch.value.toLowerCase();
                  return (
                    <button
                      key={swatch.value}
                      type="button"
                      title={`${swatch.label} (${swatch.value})`}
                      aria-label={swatch.label}
                      onClick={() => {
                        setDraftText(null);
                        onChange(swatch.value);
                      }}
                      style={{
                        position: "relative",
                        height: "22px",
                        borderRadius: "4px",
                        border: isSelected
                          ? "2px solid var(--puck-color-azure-04, #2563eb)"
                          : "1px solid var(--puck-color-grey-08, #d1d5db)",
                        backgroundImage: CHECKERBOARD_BG,
                        backgroundSize: "6px 6px",
                        backgroundPosition: "0 0, 0 3px, 3px -3px, -3px 0",
                        padding: 0,
                        overflow: "hidden",
                        cursor: "pointer",
                      }}
                    >
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          backgroundColor: swatch.value,
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              {allowTransparent && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftText(null);
                    onChange("transparent");
                  }}
                  style={{
                    marginTop: "2px",
                    height: "24px",
                    borderRadius: "4px",
                    border:
                      resolvedValue === "transparent"
                        ? "1px solid var(--puck-color-azure-04, #2563eb)"
                        : "1px solid var(--puck-color-grey-08, #d1d5db)",
                    background: "var(--puck-color-white, #ffffff)",
                    color: "var(--puck-color-grey-03, #374151)",
                    fontSize: "11px",
                    cursor: "pointer",
                  }}
                >
                  Transparent (No Fill)
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </FieldLabel>
  );
};
