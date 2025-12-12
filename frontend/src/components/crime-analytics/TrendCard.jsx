function TrendCard({ crime }) {
  return (
    <div className="rounded-xl border p-4 bg-white shadow-sm">
      <p className="text-sm text-slate-800 font-semibold mb-1">
        {crime.offense_description || "Crime Incident"}
      </p>

      <p className="text-xs text-slate-600">Date: {crime.complaint_date || "-"}</p>
      <p className="text-xs text-slate-600">Level: {crime.offense_level || "-"}</p>
      <p className="text-xs text-slate-600">Status: {crime.status || "-"}</p>
    </div>
  );
}

export default TrendCard;

