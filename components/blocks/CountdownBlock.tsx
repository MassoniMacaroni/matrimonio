"use client";

import React, { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LeafFlourish } from "../decorations/Illustrations";
import { resolveColor, withAlpha } from "@/lib/color";

export type CountdownBlockProps = {
  title?: string;
  targetDate?: string; // ISO date format, e.g. "2027-09-18T15:00:00"
  fontStyle?:
    | "retro"
    | "script"
    | "serif"
    | "sans"
    | "harmera"
    | "primate"
    | "pillar"
    | "craze"
    | "chunko";
  titleColor?: string;
  textColor?: string;
};

const titleFontClasses: Record<string, string> = {
  script: "font-script text-4xl sm:text-5xl",
  serif: "font-serif font-bold text-3xl sm:text-4xl",
  sans: "font-sans font-bold text-3xl sm:text-4xl",
  harmera: "font-harmera text-3xl sm:text-4xl md:text-5xl uppercase tracking-wider",
  primate: "font-primate text-3xl sm:text-4xl md:text-5xl uppercase tracking-widest",
  pillar: "font-pillar text-3xl sm:text-4xl md:text-5xl uppercase tracking-widest",
  craze: "font-craze text-3xl sm:text-4xl md:text-5xl uppercase tracking-wider",
  chunko: "font-chunko text-3xl sm:text-4xl md:text-5xl",
  retro: "font-display font-extrabold text-3xl sm:text-4xl md:text-5xl lowercase tracking-normal",
};

export const CountdownBlock: React.FC<CountdownBlockProps> = ({
  title = "counting the days",
  targetDate = "2027-09-18T15:00:00",
  fontStyle = "retro",
  titleColor,
  textColor,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const resolvedTitleColor = resolveColor(titleColor, "#b3392d");
  const resolvedTextColor = resolveColor(textColor, "#b3392d");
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
    <section id="countdown" className="pt-8 pb-16 px-4 text-center max-w-xl mx-auto">
      <motion.div
        initial={false}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center justify-center"
      >
        {/* Title */}
        <h3
          style={{ color: resolvedTitleColor }}
          className={`${
            titleFontClasses[fontStyle] || titleFontClasses.retro
          } mb-4`}
        >
          {title}
        </h3>

        {/* Countdown timer with colons and botanical flanks */}
        <div
          suppressHydrationWarning
          className="relative flex items-center justify-center gap-3 sm:gap-6 mt-1 mb-2 px-6"
        >
          {/* Left Leaf Flourish */}
          <div className="hidden xs:block sm:block" style={{ color: resolvedTextColor }}>
            <LeafFlourish flip color={resolvedTextColor} />
          </div>

          <div className="flex flex-col items-center">
            {/* Digits with colons: 136 : 05 : 51 : 31 */}
            <div
              style={{ color: resolvedTextColor }}
              className="flex items-center text-3xl sm:text-4xl md:text-5xl font-mono font-medium tracking-wider"
            >
              <span>{String(timeLeft.days).padStart(2, "0")}</span>
              <span className="mx-1 font-sans" style={{ color: withAlpha(resolvedTextColor, 0.6) }}>:</span>
              <span>{String(timeLeft.hours).padStart(2, "0")}</span>
              <span className="mx-1 font-sans" style={{ color: withAlpha(resolvedTextColor, 0.6) }}>:</span>
              <span>{String(timeLeft.minutes).padStart(2, "0")}</span>
              <span className="mx-1 font-sans" style={{ color: withAlpha(resolvedTextColor, 0.6) }}>:</span>
              <span>{String(timeLeft.seconds).padStart(2, "0")}</span>
            </div>

            {/* Sub labels */}
            <div
              style={{ color: withAlpha(resolvedTextColor, 0.75) }}
              className="grid grid-cols-4 w-full text-[10px] sm:text-xs tracking-[0.2em] font-semibold uppercase mt-2"
            >
              <span className="text-center">Days</span>
              <span className="text-center">Hours</span>
              <span className="text-center">Mins</span>
              <span className="text-center">Secs</span>
            </div>
          </div>

          {/* Right Leaf Flourish */}
          <div className="hidden xs:block sm:block" style={{ color: resolvedTextColor }}>
            <LeafFlourish color={resolvedTextColor} />
          </div>
        </div>
      </motion.div>
    </section>
  );
};
