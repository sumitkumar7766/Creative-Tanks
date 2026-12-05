export default function PortalWorkspaceLoading() {
  return (
    <div className="space-y-6 animate-pulse p-2">
      <div className="h-24 rounded-2xl bg-[#121720] border border-white/10" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="h-24 rounded-2xl bg-[#121720] border border-white/10" />
        <div className="h-24 rounded-2xl bg-[#121720] border border-white/10" />
        <div className="h-24 rounded-2xl bg-[#121720] border border-white/10" />
        <div className="h-24 rounded-2xl bg-[#121720] border border-white/10" />
      </div>
      <div className="h-64 rounded-2xl bg-[#121720] border border-white/10" />
    </div>
  );
}
