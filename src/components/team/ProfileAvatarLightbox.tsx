"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";

export default function ProfileAvatarLightbox({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative block rounded-3xl focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]/60"
        title="Click to view profile photo"
      >
        <img
          src={src}
          alt={alt}
          className="h-28 w-28 rounded-3xl object-cover border-2 border-[#FF6B2C]/40 bg-slate-800 shadow-lg shadow-[#FF6B2C]/10 transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl bg-[#121720] border border-[#242C38] p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close photo preview"
              className="absolute right-4 top-4 z-10 rounded-full bg-black/70 p-1.5 text-white hover:bg-[#FF6B2C] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={src}
              alt={alt}
              className="w-full max-h-[65vh] rounded-2xl object-cover bg-slate-900"
            />
            <p className="pt-2.5 pb-1 text-center text-xs font-semibold text-slate-300">
              {alt}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
