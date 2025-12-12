function ComparisonCard({ item, rank, selectedBorough }) {
  const colors = [
    "bg-red-100 border-red-300",
    "bg-orange-100 border-orange-300",
    "bg-yellow-100 border-yellow-300",
    "bg-green-100 border-green-300",
    "bg-emerald-100 border-emerald-300",
  ];

  const isActive = item.borough === selectedBorough;

  return (
    <div
      className={`
        rounded-xl border p-5 shadow-sm transition-all duration-300
        ${colors[rank - 1]}
        ${isActive ? "opacity-100 scale-[1.02] shadow-lg" : "opacity-40"}
      `}
    >
      <h3 className="text-lg font-semibold text-slate-800 mb-1">
        {rank}. {item.borough}
      </h3>

      <p className="text-sm text-slate-700">
        Total Crimes:{" "}
        <span className="font-bold text-slate-900">
          {item.total_crimes?.toLocaleString()}
        </span>
      </p>

      <p className="text-xs mt-2 text-slate-600">
        Felonies: <b>{item.felony_count ?? "-"}</b> ・ Misdemeanors:{" "}
        <b>{item.misdemeanor_count ?? "-"}</b> ・ Violations:{" "}
        <b>{item.violation_count ?? "-"}</b>
      </p>
    </div>
  );
}

export default ComparisonCard;

