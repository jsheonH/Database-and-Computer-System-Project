function StatCard({ title, primary, secondary, hint, accent = "indigo" }) {
  const accentClass = {
    indigo: "text-indigo-700 bg-indigo-50 border-indigo-100",
    emerald: "text-emerald-700 bg-emerald-50 border-emerald-100",
    amber: "text-amber-700 bg-amber-50 border-amber-100",
    rose: "text-rose-700 bg-rose-50 border-rose-100",
  }[accent];

  return (
    <div className={`flex flex-col gap-2 rounded-xl border bg-white p-4 shadow-sm ${accentClass}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
        {title}
      </p>
      <p className="text-2xl font-bold text-slate-900">{primary}</p>
      {secondary && <p className="text-sm text-slate-700">{secondary}</p>}
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export default StatCard;

