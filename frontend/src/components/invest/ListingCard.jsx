function safeFixed(num, digits = 3) {
  if (num === null || num === undefined) return "-";
  if (typeof num === "string") num = Number(num);
  if (isNaN(num)) return "-";
  return num.toFixed(digits);
}

function ListingCard({ item }) {
  return (
    <article className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 p-4 transition hover:shadow-md">
      {/* Header: Name + price */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="m-0 text-base font-semibold text-slate-900 line-clamp-2">
          {item.listing_name}
        </h3>
        <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700">
          ${item.price ?? "—"}
        </span>
      </div>

      <p className="text-sm text-slate-600">
        {item.borough_name} · {item.neighborhood_name}
      </p>

      <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-600">
        <span><span className="font-semibold">Rating: </span> {item.rating ?? "—"} ⭐</span>
        <span>·</span>
        <span>{item.number_of_reviews ?? 0} reviews</span>
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-600">
        <span><span className="font-semibold">Availability: </span> {item.availability_365 ?? "—"} days</span>
        <span>·</span>
        <span><span className="font-semibold">Neighborhood avg: </span> ${Number(item.neighborhood_avg_price).toFixed(2) ?? "—"}</span>
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-600">
        <span><span className="font-semibold">Weighted Crime Score: </span> {item.neighborhood_weighted_crimes ?? "—"}</span>
      </div>

      <p className="mt-2 font-bold text-emerald-600">
        Value Score: {safeFixed(item.value_score, 2)}
      </p>
    </article>
  );
}

export default ListingCard;

