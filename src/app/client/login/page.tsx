import React from "react";
import PortalLoginView from "@/components/shared/PortalLoginView";

export default function ClientLoginPage() {
  return (
    <PortalLoginView
      title="Client Portal"
      subtitle="Track live project milestones, approved updates, and deliverables."
      endpoint="/api/client/auth/login"
      redirectTo="/client/dashboard"
      badge="Client Access"
    />
  );
}
