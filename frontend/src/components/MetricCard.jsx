function MetricCard({ label, value, unit, hint, tone = "emerald" }) {
  const tones = {
    emerald: "bg-emerald-50 text-emerald-700",
    sky: "bg-sky-50 text-sky-700",
    amber: "bg-amber-50 text-amber-700",
    slate: "bg-slate-100 text-slate-700",
  };
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className={`rounded-lg px-2 py-1 text-xs font-semibold ${tones[tone]}`}>{hint || "Live"}</span></div>
    <div className="mt-5 flex items-end gap-1"><span className="text-3xl font-bold tracking-tight">{value}</span>{unit && <span className="pb-1 text-sm text-slate-500">{unit}</span>}</div>
  </div>;
}
export default MetricCard;
