import React, { Suspense } from "react";
import PortalActivateView from "@/components/shared/PortalActivateView";

export default function TeamActivatePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#08090D]" />}>
      <PortalActivateView
        userType="team"
        loginHref="/team/login"
        portalLabel="Team Workspace"
      />
    </Suspense>
  );
}
