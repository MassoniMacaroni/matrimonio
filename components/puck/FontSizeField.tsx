"use client";

import React from "react";
import { FieldLabel } from "@puckeditor/core";
import { resolveFontSizePx } from "@/lib/fontSize";

type FontSizeFieldProps = {
  field: { label?: string };
  name: string;
  value: number | string | undefined;
  onChange: (value: number) => void;
  defaultPx?: number;
  min?: number;
  max?: number;
  sliderMax?: number;
  step?: number;
  legacyOverrides?: Record<string, number>;
};

/**
 * Puck custom field for numeric font sizes (in px) with quick +/- steppers,
 * direct numeric input, and a range slider. Seamlessly converts legacy
 * size tokens (e.g. "6xl", "base") to their pixel equivalents.
 */
export const FontSizeField: React.FC<FontSizeFieldProps> = ({
  field,
  name,
  value,
  onChange,
  defaultPx = 16,
  min = 8,
  max = 400,
  sliderMax = 200,
  step = 2,
  legacyOverrides,
}) => {
  const currentPx = resolveFontSizePx(value, defaultPx, legacyOverrides);

  const clampValue = (next: number) => {
    const rounded = Math.round(next);
    return Math.min(max, Math.max(min, rounded));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === "") return;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      onChange(clampValue(parsed));
    }
  };

  return (
    <FieldLabel label={field.label || name}>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <button
            type="button"
            aria-label="Decrease font size"
            onClick={() => onChange(clampValue(currentPx - step))}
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
              value={currentPx}
              onChange={handleInputChange}
              style={{
                width: "100%",
                height: "30px",
                padding: "0 28px 0 10px",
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
              px
            </span>
          </div>
          <button
            type="button"
            aria-label="Increase font size"
            onClick={() => onChange(clampValue(currentPx + step))}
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
          min={min}
          max={sliderMax}
          step={1}
          value={Math.min(sliderMax, Math.max(min, currentPx))}
          onChange={(e) => onChange(clampValue(Number(e.target.value)))}
          style={{ width: "100%", cursor: "pointer" }}
        />
      </div>
    </FieldLabel>
  );
};
