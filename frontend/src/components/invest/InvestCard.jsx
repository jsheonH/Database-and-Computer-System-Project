function safeFixed(num, digits = 3) {
  if (num === null || num === undefined) return "-";
  if (typeof num === "string") num = Number(num);
  if (isNaN(num)) return "-";
  return num.toFixed(digits);
}

function InvestCard({ item, index }) {
  return (
    <article className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 p-4 transition hover:shadow-md">
      {/* Header: Neighborhood + rank */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="m-0 text-base font-semibold text-slate-900 line-clamp-2">
          {index + 1}. {item.neighborhood_name}
        </h3>
        <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700">
          Investment Score: {safeFixed(item.investment_score, 2)}
        </span>
      </div>

      {/* Borough */}
      <div>
        <p className="text-sm text-slate-600">
          <span className="font-semibold">Borough:</span> {item.borough_name}
        </p>
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-600">
        <span> <span className="font-semibold">Weighted Crime Score: </span> {item.weighted_crime_score ?? "—"}</span>
      </div>

      {/* Stats */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-600">
        <span><span className="font-semibold">Listings: </span> {item.total_listings ?? "—"}</span>
        <span>·</span>
        <span><span className="font-semibold">Avg price: </span> ${Number(item.avg_listing_price).toFixed(2) ?? "—"}</span>
      </div>

      
    </article>
  );
}

export default InvestCard;

