function SafetyCard({ n, idx }) {
  return (
    <div className="rounded-xl border p-4 shadow-sm bg-white">
      <h3 className="font-semibold text-slate-800 text-lg">
        {idx + 1}. {n.neighborhood_name}
      </h3>

      <p className="text-sm text-slate-600">
        Borough: <b>{n.borough_name}</b>
      </p>

      <p className="text-sm">
        Weighted Crime Score:{" "}
        <b className="text-green-600">{n.weighted_crime_score}</b>
      </p>

      <p className="text-xs mt-2 text-slate-600">
        Felonies: {n.felony_count ?? "-"} ・ Misdemeanors:{" "}
        {n.misdemeanor_count ?? "-"} ・ Violations:{" "}
        {n.violation_count ?? "-"}
      </p>
    </div>
  );
}

export default SafetyCard;

