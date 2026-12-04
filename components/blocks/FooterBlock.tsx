"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { WashiTape, CoupleDoodleIllustration } from "../decorations/Illustrations";
import { resolveColor, withAlpha } from "@/lib/color";

export type FooterBlockProps = {
  message?: string;
  signature?: string;
  domain?: string;
  textColor?: string;
  signatureColor?: string;
};

export const FooterBlock: React.FC<FooterBlockProps> = ({
  message = "We can't wait to celebrate our special day with all of our dearest family and friends. Formal invitations and RSVP details to follow!",
  signature = "Jules & Jon",
  domain = "julesnjon.com",
  textColor,
  signatureColor,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const resolvedTextColor = resolveColor(textColor, "rgba(74, 40, 36, 0.9)");
  const resolvedSignatureColor = resolveColor(signatureColor, "#b3392d");

  return (
    <footer className="mt-8 pt-8 pb-16 px-4 text-center max-w-xl mx-auto">
      <motion.div
        initial={false}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center"
      >
        {/* Washi-taped card */}
        <div className="relative bg-white/70 border border-[#b3392d]/25 p-5 pt-8 pb-4 rounded-sm shadow-2xs max-w-xs mx-auto mb-6">
          {/* Centered Washi Tape strip */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <WashiTape />
          </div>

          <div className="py-2">
            <CoupleDoodleIllustration />
          </div>
        </div>

        {/* Closing heartfelt text */}
        {message ? (
          <p
            style={{ color: resolvedTextColor }}
            className="max-w-md mx-auto text-xs sm:text-sm font-serif leading-relaxed mb-6 px-2"
          >
            {message}
          </p>
        ) : null}

        {/* Signature in chunky Fraunces font */}
        <h4
          style={{ color: resolvedSignatureColor }}
          className="text-2xl sm:text-3xl font-display font-extrabold tracking-normal"
        >
          {signature}
        </h4>

        {domain && (
          <span
            style={{ color: withAlpha(resolvedSignatureColor, 0.6) }}
            className="text-[11px] font-mono tracking-widest mt-3"
          >
            {domain}
          </span>
        )}
      </motion.div>
    </footer>
  );
};
