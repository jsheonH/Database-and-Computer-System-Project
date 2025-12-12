function EfficiencyCard({ item }) {
  return (
    <article className="flex flex-col gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 transition hover:shadow-md">
      {/* Header: Name + price-per-person badge */}
      <div className="flex items-start justify-between gap-2">
        <h3 className="m-0 text-base font-semibold text-slate-900 line-clamp-2">
          {item.name}
        </h3>
        <span className="shrink-0 rounded-full bg-emerald-600 px-3 py-1 text-sm font-bold text-white">
          ${item.price_per_person ?? "—"}/person
        </span>
      </div>

      {/* Total price */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-700">
        <span><span className="font-semibold">Total Price: </span> ${item.estimated_price ?? "—"}</span>
        <span>·</span>
        <span><span className="font-semibold">Accommodates: </span> {item.accommodates ?? "—"} guests</span>
      </div>

      <p className="mt-1 text-xs text-slate-600 italic">
        Exceptionally efficient - price per person is lower than smaller accommodation tiers
      </p>
    </article>
  );
}

export default EfficiencyCard;

