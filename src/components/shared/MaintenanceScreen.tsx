import React from "react";
import Link from "next/link";
import { Wrench, Shield, Mail, MessageSquare } from "lucide-react";

interface MaintenanceScreenProps {
  title?: string;
  message?: string;
  email?: string;
  whatsappNumber?: string;
}

export default function MaintenanceScreen({
  title = "We're Upgrading Our Systems",
  message = "Creative Tanks is deploying platform enhancements. We will be back online shortly.",
  email = "creativetanksteam@gmail.com",
  whatsappNumber = "916204414757",
}: MaintenanceScreenProps) {
  return (
    <div className="min-h-screen bg-[#08090D] text-white flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-3xl bg-[#121720] border border-[#242C38] p-8 sm:p-10 text-center space-y-6 shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-[#FF6B2C]/15 border border-[#FF6B2C]/40 text-[#FF6B2C] flex items-center justify-center mx-auto">
          <Wrench className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#FF6B2C] font-bold">
            Scheduled Maintenance
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#F5F7FA]">{title}</h1>
          <p className="text-sm text-[#8B96A5] leading-relaxed">{message}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <a
            href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`}
            target="_blank"
            rel="noreferrer"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center justify-center gap-2"
          >
            <MessageSquare className="w-4 h-4" />
            <span>WhatsApp Us</span>
          </a>
          <a
            href={`mailto:${email}`}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#0D1016] border border-[#242C38] text-[#F5F7FA] text-xs font-semibold flex items-center justify-center gap-2"
          >
            <Mail className="w-4 h-4 text-[#FF6B2C]" />
            <span>{email}</span>
          </a>
        </div>

        <div className="pt-4 border-t border-[#242C38]">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs text-[#8B96A5] hover:text-white transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-[#FF6B2C]" />
            <span>Admin Control Center Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
