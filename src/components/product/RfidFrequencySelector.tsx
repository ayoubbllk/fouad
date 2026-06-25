"use client";

import { useT } from "@/context/LocaleContext";
import { RfidFrequency } from "@/types/product";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

interface RfidFrequencySelectorProps {
  defaultFrequency?: RfidFrequency;
  variant?: "default" | "compact";
}

function WaveSvg125() {
  return (
    <svg viewBox="0 0 300 80" className="w-full h-20" aria-hidden="true">
      <motion.path
        d="M0,40 Q37.5,10 75,40 T150,40 T225,40 T300,40"
        fill="none"
        stroke="#00A8FF"
        strokeWidth="2"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      />
      <motion.circle
        cx="250"
        cy="40"
        r="8"
        fill="none"
        stroke="#00A8FF"
        strokeWidth="1.5"
        strokeDasharray="4 2"
        initial={{ scale: 0 }}
        animate={{ scale: [1, 1.5, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <motion.circle
        cx="250"
        cy="40"
        r="20"
        fill="none"
        stroke="#00A8FF"
        strokeWidth="1"
        opacity="0.4"
        initial={{ scale: 0 }}
        animate={{ scale: [1, 1.8, 1] }}
        transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
      />
      <text x="10" y="75" fill="#6B7A8D" fontSize="10" fontFamily="Inter">
        Portée longue · EM4100 · HID
      </text>
    </svg>
  );
}

function WaveSvg1356() {
  return (
    <svg viewBox="0 0 300 80" className="w-full h-20" aria-hidden="true">
      <motion.path
        d="M0,40 Q12.5,20 25,40 T50,40 T75,40 T100,40"
        fill="none"
        stroke="#00E676"
        strokeWidth="2"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      />
      <motion.rect
        x="85"
        y="30"
        width="12"
        height="20"
        rx="2"
        fill="none"
        stroke="#00E676"
        strokeWidth="1.5"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
      <motion.path
        d="M97,40 L110,40 M105,35 L110,40 L105,45"
        fill="none"
        stroke="#00E676"
        strokeWidth="1.5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />
      <text x="10" y="75" fill="#6B7A8D" fontSize="10" fontFamily="Inter">
        Portée courte · MIFARE · NFC · Crypté
      </text>
    </svg>
  );
}

export default function RfidFrequencySelector({
  defaultFrequency = "125kHz",
  variant = "default",
}: RfidFrequencySelectorProps) {
  const dict = useT();
  const [frequency, setFrequency] = useState<RfidFrequency>(defaultFrequency);
  const isHigh = frequency === "13.56MHz";
  const isCompact = variant === "compact";

  return (
    <div
      className={cn(
        isCompact
          ? "bg-paper border border-line rounded-2xl p-4"
          : "px-4 py-5 border-b border-line"
      )}
    >
      <h3
        className={cn(
          "font-display font-semibold text-ink",
          isCompact ? "text-sm mb-3" : "text-base mb-4"
        )}
      >
        {dict.rfid.title}
      </h3>

      <div className="relative h-10 bg-card rounded-full border border-line p-1">
        <motion.div
          className="absolute top-1 bottom-1 rounded-full bg-accent/20 border border-accent"
          animate={{ left: isHigh ? "50%" : "4px", right: isHigh ? "4px" : "50%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
        <div className="relative flex h-full">
          <button
            onClick={() => setFrequency("125kHz")}
            className={cn(
              "flex-1 text-xs font-sans font-medium z-10 btn-press min-h-[44px]",
              !isHigh ? "text-accent" : "text-muted"
            )}
          >
            {dict.rfid.low}
          </button>
          <button
            onClick={() => setFrequency("13.56MHz")}
            className={cn(
              "flex-1 text-xs font-sans font-medium z-10 btn-press min-h-[44px]",
              isHigh ? "text-accent" : "text-muted"
            )}
          >
            {dict.rfid.high}
          </button>
        </div>
      </div>

      <p className="text-xs font-sans text-muted mt-2 text-center">
        {isHigh ? dict.rfid.highDesc : dict.rfid.lowDesc}
      </p>

      <div className="mt-4 bg-card rounded-xl p-3 border border-line">
        <AnimatePresence mode="wait">
          <motion.div
            key={frequency}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {isHigh ? <WaveSvg1356 /> : <WaveSvg125 />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
