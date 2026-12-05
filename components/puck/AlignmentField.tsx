"use client";

import React from "react";
import { FieldLabel } from "@puckeditor/core";
import { AlignValue, resolveAlignmentPercent } from "@/lib/alignment";

type AlignmentFieldProps = {
  field: { label?: string };
  name: string;
  value: AlignValue | undefined;
  onChange: (value: number) => void;
  axis?: "x" | "y";
  defaultPercent?: number;
  min?: number;
  max?: number;
  sliderMin?: number;
  sliderMax?: number;
  step?: number;
};

const AXIS_PRESETS = {
  x: [
    { label: "Left", value: 0 },
    { label: "Center", value: 50 },
    { label: "Right", value: 100 },
  ],
  y: [
    { label: "Top", value: 0 },
    { label: "Middle", value: 50 },
    { label: "Bottom", value: 100 },
  ],
} as const;

/**
 * Puck custom field for fine-grained percentage positioning along an axis
 * (0% = left/top, 50% = center/middle, 100% = right/bottom) with quick presets,
 * +/- steppers, direct numeric input, and a range slider.
 * Seamlessly converts legacy "left"/"center"/"right" values.
 */
export const AlignmentField: React.FC<AlignmentFieldProps> = ({
  field,
  name,
  value,
  onChange,
  axis = "x",
  defaultPercent = 50,
  min = -50,
  max = 150,
  sliderMin = 0,
  sliderMax = 100,
  step = 1,
}) => {
  const presets = AXIS_PRESETS[axis] || AXIS_PRESETS.x;
  const currentPercent = resolveAlignmentPercent(value, defaultPercent);

  const clampValue = (next: number) => {
    const rounded = Math.round(next);
    return Math.min(max, Math.max(min, rounded));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === "" || raw === "-") return;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      onChange(clampValue(parsed));
    }
  };

  return (
    <FieldLabel label={field.label || name}>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "4px" }}>
          {presets.map((preset) => {
            const isActive = currentPercent === preset.value;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChange(preset.value)}
                style={{
                  height: "28px",
                  borderRadius: "4px",
                  border: isActive
                    ? "1px solid var(--puck-color-azure-04, #2563eb)"
                    : "1px solid var(--puck-color-grey-08, #d1d5db)",
                  background: isActive
                    ? "var(--puck-color-azure-12, #eff6ff)"
                    : "var(--puck-color-white, #ffffff)",
                  color: isActive
                    ? "var(--puck-color-azure-04, #1d4ed8)"
                    : "var(--puck-color-grey-03, #374151)",
                  cursor: "pointer",
                  fontWeight: isActive ? 600 : 500,
                  fontSize: "12px",
                  lineHeight: 1,
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <button
            type="button"
            aria-label={axis === "y" ? "Move position up" : "Move alignment left"}
            onClick={() => onChange(clampValue(currentPercent - step))}
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "4px",
              border: "1px solid var(--puck-color-grey-08, #d1d5db)",
              background: "var(--puck-color-white, #ffffff)",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "14px",
              lineHeight: 1,
            }}
          >
            -
          </button>
          <div
            style={{
              position: "relative",
              flex: 1,
              display: "flex",
              alignItems: "center",
            }}
          >
            <input
              type="number"
              min={min}
              max={max}
              step={1}
              value={currentPercent}
              onChange={handleInputChange}
              style={{
                width: "100%",
                height: "30px",
                padding: "0 24px 0 10px",
                borderRadius: "4px",
                border: "1px solid var(--puck-color-grey-08, #d1d5db)",
                background: "var(--puck-color-white, #ffffff)",
                fontSize: "13px",
              }}
            />
            <span
              style={{
                position: "absolute",
                right: "8px",
                fontSize: "11px",
                color: "var(--puck-color-grey-04, #6b7280)",
                pointerEvents: "none",
              }}
            >
              %
            </span>
          </div>
          <button
            type="button"
            aria-label={axis === "y" ? "Move position down" : "Move alignment right"}
            onClick={() => onChange(clampValue(currentPercent + step))}
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "4px",
              border: "1px solid var(--puck-color-grey-08, #d1d5db)",
              background: "var(--puck-color-white, #ffffff)",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "14px",
              lineHeight: 1,
            }}
          >
            +
          </button>
        </div>

        <input
          type="range"
          min={sliderMin}
          max={sliderMax}
          step={1}
          value={Math.min(sliderMax, Math.max(sliderMin, currentPercent))}
          onChange={(e) => onChange(clampValue(Number(e.target.value)))}
          style={{ width: "100%", cursor: "pointer" }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "10px",
            color: "var(--puck-color-grey-04, #6b7280)",
            marginTop: "-4px",
          }}
        >
          <span>{presets[0].label} (0%)</span>
          <span>{presets[1].label} (50%)</span>
          <span>{presets[2].label} (100%)</span>
        </div>
      </div>
    </FieldLabel>
  );
};
