"use client";

import React from "react";
import { MessageSquare } from "lucide-react";
import { generateWhatsAppLink } from "@/lib/whatsapp";

interface WhatsAppButtonProps {
  phoneNumber?: string;
}

export default function WhatsAppButton({ phoneNumber = "919876543210" }: WhatsAppButtonProps) {
  const link = generateWhatsAppLink(phoneNumber, {
    customMessage: "Hello Creative Tanks team, I would like to enquire about building a digital project with you!",
  });

  return (
    <aside aria-label="Quick Actions" className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
      <a
        href={link}
        target="_blank"
        rel="noreferrer"
        className="group relative flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#25D366] text-white font-semibold text-xs tracking-wide shadow-[0_4px_25px_rgba(37,211,102,0.45)] hover:shadow-[0_6px_35px_rgba(37,211,102,0.65)] hover:scale-105 active:scale-95 transition-all duration-300"
      >
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
        </span>
        <MessageSquare className="w-4 h-4 fill-current" />
        <span className="hidden sm:inline">Chat on WhatsApp</span>
      </a>
    </aside>
  );
}
