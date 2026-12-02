import EventWorkspaceClient from "@/components/events/EventWorkspaceClient";

export default async function AdminEventWorkspacePage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  return <EventWorkspaceClient eventId={eventId} mode="admin" />;
}
