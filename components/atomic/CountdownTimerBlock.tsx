"use client";

import React, { useState, useEffect } from "react";
import { LeafFlourish } from "../decorations/Illustrations";
import { resolveColor, withAlpha } from "@/lib/color";

export type CountdownTimerBlockProps = {
  targetDate?: string;
  showFlourish?: boolean;
  color?: string;
};

export const CountdownTimerBlock: React.FC<CountdownTimerBlockProps> = ({
  targetDate = "2027-09-18T15:00:00",
  showFlourish = true,
  color,
}) => {
  const resolvedColor = resolveColor(color, "#b3392d");
  const colonColor = withAlpha(resolvedColor, 0.6);
  const labelColor = withAlpha(resolvedColor, 0.75);
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTime = () => {
      const difference = +new Date(targetDate) - +new Date();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };

    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div
      suppressHydrationWarning
      className="relative flex items-center justify-center gap-3 sm:gap-6 my-2 px-4 select-none"
    >
      {showFlourish && (
        <div className="hidden xs:block sm:block" style={{ color: resolvedColor }}>
          <LeafFlourish flip color={resolvedColor} />
        </div>
      )}

      <div className="flex flex-col items-center">
        {/* Digits with colons: 136 : 05 : 51 : 31 */}
        <div
          style={{ color: resolvedColor }}
          className="flex items-center text-3xl sm:text-4xl md:text-5xl font-mono font-medium tracking-wider"
        >
          <span>{String(timeLeft.days).padStart(2, "0")}</span>
          <span className="mx-1 font-sans" style={{ color: colonColor }}>:</span>
          <span>{String(timeLeft.hours).padStart(2, "0")}</span>
          <span className="mx-1 font-sans" style={{ color: colonColor }}>:</span>
          <span>{String(timeLeft.minutes).padStart(2, "0")}</span>
          <span className="mx-1 font-sans" style={{ color: colonColor }}>:</span>
          <span>{String(timeLeft.seconds).padStart(2, "0")}</span>
        </div>

        {/* Sub labels */}
        <div
          style={{ color: labelColor }}
          className="grid grid-cols-4 w-full text-[10px] sm:text-xs tracking-[0.2em] font-semibold uppercase mt-2"
        >
          <span className="text-center">Days</span>
          <span className="text-center">Hours</span>
          <span className="text-center">Mins</span>
          <span className="text-center">Secs</span>
        </div>
      </div>

      {showFlourish && (
        <div className="hidden xs:block sm:block" style={{ color: resolvedColor }}>
          <LeafFlourish color={resolvedColor} />
        </div>
      )}
    </div>
  );
};
