"use client";

import { motion } from "framer-motion";
import { Check, Lock } from "lucide-react";
import type { Cover } from "@/lib/types";

interface Props {
  cover: Cover;
  day: number;
  open?: boolean;
  locked?: boolean;
  compact?: boolean;
  hideBadges?: boolean;
  className?: string;
}

export function CoverArt({ cover, day, open = false, locked = false, compact = false, hideBadges = false, className = "" }: Props) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-[#d8b98d] bg-gradient-to-br from-[#fffaf3] to-[#f1dfce] door-shadow ${compact ? "aspect-[5/4]" : "aspect-[4/5]"} ${className}`}
    >
      {!hideBadges && (
        <span className="absolute left-2 top-2 z-20 rounded-full bg-[#542333]/90 px-2 py-0.5 text-[10px] tracking-widest text-white">
          {String(day).padStart(2, "0")}
        </span>
      )}

      {cover === "busta" && (
        <div className="absolute inset-[10%] rounded-lg border border-[#c8a56a]/70 bg-[#f6e5d8]">
          <motion.div
            className="absolute inset-x-[14%] top-[14%] h-[58%] rounded-sm border border-[#d8b98d] bg-[#fffdf8] shadow-sm"
            initial={false}
            animate={{ y: open ? "-34%" : "8%", opacity: open ? 1 : 0 }}
            transition={{
              y: { duration: 0.45, delay: open ? 0.2 : 0, ease: "easeOut" },
              opacity: { duration: 0.18, delay: open ? 0.16 : 0 },
            }}
          >
            <div className="mx-[18%] mt-[18%] h-[2px] bg-[#ead9c8]" />
            <div className="mx-[18%] mt-[10%] h-[2px] w-[40%] bg-[#ead9c8]" />
          </motion.div>
          <div className="absolute inset-x-0 bottom-0 h-[46%] rounded-b-lg bg-[#f2dcd0]" style={{ clipPath: "polygon(0 100%, 50% 0, 100% 100%)" }} />
          <div className="absolute inset-x-0 top-0 h-[52%]" style={{ perspective: 600 }}>
            <motion.div
              className="absolute inset-0 origin-top bg-[#e6b9b7]"
              style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", transformStyle: "preserve-3d" }}
              initial={false}
              animate={{ rotateX: open ? -168 : 0 }}
              transition={{ duration: 0.45, ease: "easeInOut" }}
            />
          </div>
        </div>
      )}

      {cover === "regalo" && (
        <div className="absolute inset-[10%]" style={{ perspective: 700 }}>
          <div className="absolute inset-x-[4%] bottom-0 top-[34%] rounded-md border border-[#a05b60] bg-gradient-to-br from-[#b26472] to-[#7a3247]">
            <div className="absolute inset-y-0 left-[44%] w-[12%] bg-[#e8c98d]" />
            <div className="absolute inset-x-0 top-[30%] h-[12%] bg-[#e8c98d]" />
            <div className="absolute inset-x-0 top-0 h-[6%] bg-[#542333]/35" />
          </div>
          <motion.div
            className="absolute inset-x-0 top-[16%] h-[22%]"
            style={{ transformOrigin: "0% 100%", transformStyle: "preserve-3d" }}
            initial={false}
            animate={{ rotateZ: open ? -52 : 0, y: open ? -4 : 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="absolute inset-0 rounded-md border border-[#b98b55] bg-gradient-to-b from-[#8d4457] to-[#542333]">
              <div className="absolute inset-y-0 left-[44%] w-[12%] bg-[#e8c98d]" />
              <div className="absolute inset-x-0 top-[45%] h-[14%] bg-[#e8c98d]" />
            </div>
            <div className="absolute left-1/2 top-0 h-[70%] w-[26%] -translate-x-1/2 -translate-y-1/2">
              <div className="absolute left-0 top-1/2 h-full w-3/5 -translate-y-1/2 rounded-full border-[3px] border-[#e8c98d]" />
              <div className="absolute right-0 top-1/2 h-full w-3/5 -translate-y-1/2 rounded-full border-[3px] border-[#e8c98d]" />
              <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e8c98d]" />
            </div>
          </motion.div>
        </div>
      )}

      {cover === "porta" && (
        <div
          className="absolute inset-[8%] overflow-hidden rounded-t-[2rem] rounded-b-md border-2 border-[#c8a56a] bg-[#2a121b]"
          style={{ perspective: 800 }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_40%,rgba(232,201,141,0.45),transparent_62%)]" />
          <div className="absolute inset-x-[10%] bottom-[8%] top-[14%] rounded-t-[1.6rem] bg-gradient-to-b from-[#e8c98d] to-[#b98b55] opacity-60" />
          <motion.div
            className="absolute inset-0 origin-left rounded-t-[2rem] border border-[#e0c193] bg-gradient-to-br from-[#7b3b4d] to-[#542333]"
            style={{ transformStyle: "preserve-3d" }}
            initial={false}
            animate={{ rotateY: open ? -78 : 0 }}
            transition={{ duration: 0.7, ease: [0.3, 0.7, 0.2, 1] }}
          >
            <div className="absolute inset-[10%] rounded-t-[1.4rem] border border-[#d9a98a]/60" />
            <div className="absolute inset-[22%] rounded-t-[1rem] border border-[#d9a98a]/40" />
            <div className="absolute right-[14%] top-1/2 h-2 w-2 rounded-full bg-[#e8c98d] shadow" />
          </motion.div>
        </div>
      )}

      {locked && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#fffaf3]/55 backdrop-blur-[1px]">
          <Lock className="h-5 w-5 text-[#8b6a63]" strokeWidth={1.6} />
        </div>
      )}
      {open && !locked && !hideBadges && (
        <span className="absolute bottom-2 right-2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-[#c8a56a] text-white">
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
        </span>
      )}
    </div>
  );
}
