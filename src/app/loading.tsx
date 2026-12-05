export default function PublicLoading() {
  return (
    <div className="min-h-screen bg-[#08090D] px-4 sm:px-6 lg:px-8 pt-24 pb-16">
      <div className="max-w-7xl mx-auto space-y-8 animate-pulse">
        <div className="h-8 w-48 rounded-full bg-white/5" />
        <div className="h-14 max-w-2xl rounded-2xl bg-white/10" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div className="h-56 rounded-3xl bg-[#121720] border border-white/5" />
          <div className="h-56 rounded-3xl bg-[#121720] border border-white/5" />
          <div className="h-56 rounded-3xl bg-[#121720] border border-white/5" />
        </div>
      </div>
    </div>
  );
}
