"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { RibbonDivider } from "../decorations/Illustrations";
import { resolveColor, withAlpha } from "@/lib/color";

export type DetailsBlockProps = {
  title?: string;
  accommodationTitle?: string;
  accommodationText?: string;
  transportationTitle?: string;
  transportationText?: string;
  showDivider?: boolean;
  titleColor?: string;
  textColor?: string;
};

export const DetailsBlock: React.FC<DetailsBlockProps> = ({
  title = "Wedding Details",
  accommodationTitle = "Accommodation",
  accommodationText = "For your convenience, hotel suggestions and room blocks around The Rocks and Sydney CBD will be shared soon to help plan your stay.",
  transportationTitle = "Transportation",
  transportationText = "The Garrison Church and The Oriana are centrally located in The Rocks, Sydney. Circular Quay station (trains, ferries, and light rail) is within a brief walking distance.",
  showDivider = true,
  titleColor,
  textColor,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const resolvedTitleColor = resolveColor(titleColor, "#b3392d");
  const resolvedTextColor = resolveColor(textColor, "#b3392d");

  return (
    <section className="py-6 px-4 text-center max-w-xl mx-auto">
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-md mx-auto"
      >
        {/* Script title: Wedding Details */}
        <h3
          style={{ color: resolvedTitleColor }}
          className="font-script text-4xl sm:text-5xl tracking-wide mb-6"
        >
          {title}
        </h3>

        {/* Accommodation */}
        <div className="mb-6 space-y-1.5 text-center">
          <h4
            style={{ color: resolvedTextColor }}
            className="text-sm font-semibold tracking-widest uppercase"
          >
            {accommodationTitle}
          </h4>
          <p
            style={{ color: withAlpha(resolvedTextColor, 0.85) }}
            className="text-xs sm:text-sm font-medium leading-relaxed max-w-sm mx-auto"
          >
            {accommodationText}
          </p>
        </div>

        {/* Transportation */}
        <div className="space-y-1.5 text-center">
          <h4
            style={{ color: resolvedTextColor }}
            className="text-sm font-semibold tracking-widest uppercase"
          >
            {transportationTitle}
          </h4>
          <p
            style={{ color: withAlpha(resolvedTextColor, 0.85) }}
            className="text-xs sm:text-sm font-medium leading-relaxed max-w-sm mx-auto"
          >
            {transportationText}
          </p>
        </div>
      </motion.div>

      {showDivider && (
        <div className="pt-8">
          <RibbonDivider />
        </div>
      )}
    </section>
  );
};
