import React from "react";
import PortalLoginView from "@/components/shared/PortalLoginView";

export default function TeamLoginPage() {
  return (
    <PortalLoginView
      title="Team Workspace"
      subtitle="Manage assigned tasks, submit daily progress reports, hackathons & achievement cards."
      endpoint="/api/team/auth/login"
      redirectTo="/team/dashboard"
      badge="Team Member"
    />
  );
}
