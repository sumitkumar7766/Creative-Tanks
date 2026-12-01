import React, { Suspense } from "react";
import PortalActivateView from "@/components/shared/PortalActivateView";

export default function ClientActivatePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#08090D]" />}>
      <PortalActivateView
        userType="client"
        loginHref="/client/login"
        portalLabel="Client Portal"
      />
    </Suspense>
  );
}
