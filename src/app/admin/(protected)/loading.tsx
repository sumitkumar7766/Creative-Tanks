export default function AdminLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-56 rounded-xl bg-[#121720] border border-[#242C38]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-[#121720] border border-[#242C38]" />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-[#121720] border border-[#242C38]" />
    </div>
  );
}
