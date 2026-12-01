"use client";

import { COVERS, type Cover } from "@/lib/types";

const IMAGES: Record<Cover, string> = {
  busta: "/envelope.svg",
  regalo: "/gift-box.svg",
  porta: "/archdoor.svg",
};

const LABELS: Record<Cover, string> = { busta: "Busta", regalo: "Regalo", porta: "Porta" };

export function CoverPicker({ value, onChange, disabled = false }: {
  value: Cover;
  onChange: (cover: Cover) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {COVERS.map((option) => (
        <button
          key={option}
          type="button"
          disabled={disabled}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`rounded-2xl border p-2 transition disabled:opacity-60 ${
            value === option
              ? "border-[#542333] bg-white/80 ring-2 ring-[#542333]/15"
              : "border-transparent hover:bg-white/60"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMAGES[option]} alt="" className="mx-auto h-20 w-full object-contain" />
          <span className="mt-2 block text-xs text-[#7a5c5c]">{LABELS[option]}</span>
        </button>
      ))}
    </div>
  );
}
