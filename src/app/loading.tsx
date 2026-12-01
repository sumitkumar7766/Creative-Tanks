export default function PublicLoading() {
  return (
    <div className="min-h-screen bg-[#08090D] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-[#FF6B35]/20 border-t-[#FF6B35] animate-spin" />
        <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
          Loading...
        </span>
      </div>
    </div>
  );
}
