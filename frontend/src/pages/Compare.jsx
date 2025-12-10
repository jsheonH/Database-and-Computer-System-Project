import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import { API_BASE } from "../constants";
import { fetchWithAuth } from "../utils/fetchWithAuth";
import dummy from "../data/compare-dummy-data.json";

function formatNumber(value, options = {}) {
  if (value === null || value === undefined) return "—";
  const num = Number(value);
  if (Number.isNaN(num)) return "—";
  return num.toLocaleString(undefined, options);
}

function formatCurrency(value) {
  if (value === null || value === undefined) return "—";
  const num = Number(value);
  if (Number.isNaN(num)) return "—";
  return `$${num.toLocaleString(undefined, { minimumFractionDigits: 0 })}`;
}

function Chip({ label, onRemove }) {
  return (
    <span className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
      {label}
      <button
        onClick={onRemove}
        className="rounded-full bg-slate-200 px-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-300"
        aria-label={`Remove ${label}`}
      >
        ×
      </button>
    </span>
  );
}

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

function CategoryBar({ categories }) {
  const total = categories.reduce((sum, c) => sum + c.count, 0);

  if (!total) {
    return <p className="text-sm text-slate-600">No offense breakdown available.</p>;
  }

  const palette = ["#4f46e5", "#22c55e", "#f59e0b", "#ef4444", "#06b6d4", "#a855f7"];

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
        {categories.map((cat, idx) => (
          <div
            key={cat.category}
            style={{
              width: `${(cat.count / total) * 100}%`,
              backgroundColor: palette[idx % palette.length],
            }}
            className="h-full"
            title={`${cat.category}: ${cat.count}`}
          />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-xs text-slate-700">
        {categories.map((cat, idx) => (
          <div key={cat.category} className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: palette[idx % palette.length] }}
            />
            <span className="font-semibold">{cat.category}</span>
            <span className="text-slate-500">· {cat.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ComparisonTable({ columns, rows, title, description }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.06)]">
      <div className="mb-3 flex flex-col gap-1">
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        {description && <p className="text-sm text-slate-600">{description}</p>}
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white text-sm">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50">
                {columns.map((col) => (
                  <td key={col.key} className="whitespace-nowrap px-3 py-2 text-slate-800">
                    {row[col.key] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function ComparePage() {
  const [pricing, setPricing] = useState([]);
  const [boroughStats, setBoroughStats] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [selectedNeighborhoods, setSelectedNeighborhoods] = useState([]);
  const [compareData, setCompareData] = useState({});
  const [startDate, setStartDate] = useState("2025-01-01");
  const [endDate, setEndDate] = useState("2025-12-31");
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [error, setError] = useState("");
  const [useDummy, setUseDummy] = useState(false);

  useEffect(() => {
    const loadBootstrap = async () => {
      try {
        const [pricingRes, boroughRes] = await Promise.all([
          fetchWithAuth(`${API_BASE}/neighborhoods/pricing`),
          fetchWithAuth(`${API_BASE}/boroughs/crime-stats`),
        ]);

        const pricingJson = await pricingRes.json();
        const boroughJson = await boroughRes.json();

        setPricing(Array.isArray(pricingJson) ? pricingJson : []);
        setBoroughStats(Array.isArray(boroughJson) ? boroughJson : []);

        if (Array.isArray(pricingJson) && pricingJson.length) {
          const initial = pricingJson.slice(0, 3).map((p) => p.id);
          setSelectedNeighborhoods(initial);
          setSelectedId(String(initial[0]));
        }
      } catch (err) {
        console.error(err);
        setUseDummy(true);
        setError("Live data unavailable. Showing dummy data.");
        setPricing(dummy.pricing || []);
        setBoroughStats(dummy.boroughStats || []);
        if (dummy.pricing?.length) {
          const initial = dummy.pricing.slice(0, 3).map((p) => p.id);
          setSelectedNeighborhoods(initial);
          setSelectedId(String(initial[0]));
        }
      }
    };

    loadBootstrap();
  }, []);

  useEffect(() => {
    const loadComparisons = async () => {
      if (!selectedNeighborhoods.length) return;
      setLoadingCompare(true);
      setError("");

      try {
        let payloads = [];

        if (useDummy) {
          payloads = selectedNeighborhoods.map((id) => dummy.compare?.[id] || []);
        } else {
          const responses = await Promise.all(
            selectedNeighborhoods.map((id) =>
              fetchWithAuth(
                `${API_BASE}/neighborhoods/${id}/compare?start_date=${startDate}&end_date=${endDate}`
              )
            )
          );
          payloads = await Promise.all(responses.map((res) => res.json()));
        }

        const nextData = {};

        payloads.forEach((payload, idx) => {
          const id = selectedNeighborhoods[idx];
          if (!Array.isArray(payload) || !payload.length) return;

          const base = payload[0];
          const categoriesMap = {};

          payload.forEach((row) => {
            if (row.offense_category) {
              categoriesMap[row.offense_category] =
                (categoriesMap[row.offense_category] || 0) +
                (Number(row.category_crime_count) || 0);
            }
          });

          const categories = Object.entries(categoriesMap)
            .map(([category, count]) => ({ category, count }))
            .sort((a, b) => b.count - a.count);

          nextData[id] = { ...base, categories };
        });

        setCompareData(nextData);
      } catch (err) {
        console.error(err);
        setError("Unable to load comparison data.");
      } finally {
        setLoadingCompare(false);
      }
    };

    loadComparisons();
  }, [selectedNeighborhoods, startDate, endDate]);

  const cityAvgPrice = useMemo(() => {
    if (!pricing.length) return null;
    const total = pricing.reduce((sum, p) => sum + (Number(p.avg_price) || 0), 0);
    return total / pricing.length;
  }, [pricing]);

  const safetyVsPrice = useMemo(() => {
    return selectedNeighborhoods
      .map((id) => {
        const data = compareData[id];
        const price = data?.avg_price;
        const safety = data?.safety_score_0_100;
        if (price === undefined || safety === undefined) return null;
        return { id, price: Number(price), safety: Number(safety) };
      })
      .filter(Boolean)
      .sort((a, b) => b.safety - a.safety);
  }, [compareData, selectedNeighborhoods]);

  const handleAddSelection = () => {
    if (!selectedId) return;
    const idNum = Number(selectedId);
    if (selectedNeighborhoods.includes(idNum)) return;
    setSelectedNeighborhoods((prev) => [...prev, idNum]);
  };

  const handleRemove = (id) => {
    setSelectedNeighborhoods((prev) => prev.filter((n) => n !== id));
  };

  const selectedPricing = (id) => pricing.find((p) => p.id === id);

  const pricingRows = selectedNeighborhoods
    .map((id) => {
      const detail = compareData[id];
      const basic = selectedPricing(id);
      if (!detail && !basic) return null;
      return {
        id,
        neighborhood: detail?.neighborhood_name || basic?.neighborhood_name || id,
        borough: detail?.borough_name || basic?.borough_name || "—",
        avg_price: formatCurrency(detail?.avg_price ?? basic?.avg_price),
        min_price: formatCurrency(detail?.min_price ?? basic?.min_price),
        max_price: formatCurrency(detail?.max_price ?? basic?.max_price),
        availability: formatNumber(detail?.avg_availability ?? basic?.avg_availability),
        rating: formatNumber(detail?.avg_rating ?? basic?.avg_rating, { minimumFractionDigits: 1 }),
        listings: formatNumber(detail?.total_listings ?? basic?.total_listings),
      };
    })
    .filter(Boolean);

  const crimeRows = selectedNeighborhoods
    .map((id) => {
      const detail = compareData[id];
      if (!detail) return null;
      return {
        id,
        neighborhood: detail.neighborhood_name || id,
        borough: detail.borough_name || "—",
        weighted: formatNumber(detail.weighted_crime_score),
        total: formatNumber(detail.total_crimes),
        felony: formatNumber(detail.felony_count),
        misdemeanor: formatNumber(detail.misdemeanor_count),
        violation: formatNumber(detail.violation_count),
        safety_score: `${formatNumber(detail.safety_score_0_100, {
          minimumFractionDigits: 1,
        })}`,
      };
    })
    .filter(Boolean);

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-6 pb-16 pt-8 text-slate-900">
      <Navbar />

      <header className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
          Neighborhood Comparison
        </p>
        <h1 className="text-3xl font-bold leading-tight text-slate-900">
          Compare NYC neighborhoods side-by-side
        </h1>
        <p className="text-slate-600">
          Analyze pricing, availability, and safety for multiple neighborhoods with borough and
          city context.
        </p>
        {useDummy && (
          <p className="text-xs font-semibold text-amber-700">
            Using dummy data while the database is under maintenance.
          </p>
        )}
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.06)] flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-slate-700">Neighborhood</label>
            <div className="flex items-center gap-2">
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full rounded-lg border px-3 py-2"
              >
                {pricing.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.neighborhood_name} ({p.borough_name})
                  </option>
                ))}
              </select>
              <button
                onClick={handleAddSelection}
                className="shrink-0 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Add
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Data source: `/neighborhoods/pricing` and `/neighborhoods/:id/compare`
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-slate-700">Start date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border px-3 py-2"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-semibold text-slate-700">End date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border px-3 py-2"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {selectedNeighborhoods.map((id) => {
            const info = selectedPricing(id);
            return (
              <Chip
                key={id}
                label={`${info?.neighborhood_name || id} (${info?.borough_name || "?"})`}
                onRemove={() => handleRemove(id)}
              />
            );
          })}
          {!selectedNeighborhoods.length && (
            <p className="text-sm text-slate-600">Add neighborhoods to start comparing.</p>
          )}
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">
          {error}
        </div>
      )}

      {loadingCompare && (
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-700 shadow-sm">
          Loading comparison data…
        </div>
      )}

      {!loadingCompare && selectedNeighborhoods.length > 0 && (
        <>
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedNeighborhoods.map((id, idx) => {
              const data = compareData[id];
              const base = selectedPricing(id);
              return (
                <StatCard
                  key={id}
                  title={`${base?.neighborhood_name || id} · ${base?.borough_name || ""}`}
                  primary={formatCurrency(data?.avg_price ?? base?.avg_price)}
                  secondary={`Safety score: ${formatNumber(data?.safety_score_0_100, {
                    minimumFractionDigits: 1,
                  })}`}
                  hint={`Listings: ${formatNumber(data?.total_listings ?? base?.total_listings)} · Availability: ${formatNumber(data?.avg_availability ?? base?.avg_availability)} days`}
                  accent={idx % 2 === 0 ? "indigo" : "emerald"}
                />
              );
            })}
            {cityAvgPrice && (
              <StatCard
                title="City average price"
                primary={formatCurrency(cityAvgPrice)}
                secondary="Baseline across all neighborhoods"
                accent="amber"
              />
            )}
          </section>

          <ComparisonTable
            title="Pricing & availability"
            description="From /neighborhoods/pricing and /neighborhoods/:id/compare"
            columns={[
              { key: "neighborhood", label: "Neighborhood" },
              { key: "borough", label: "Borough" },
              { key: "avg_price", label: "Avg price" },
              { key: "min_price", label: "Min" },
              { key: "max_price", label: "Max" },
              { key: "availability", label: "Availability (days)" },
              { key: "rating", label: "Avg rating" },
              { key: "listings", label: "Listings" },
            ]}
            rows={pricingRows}
          />

          <ComparisonTable
            title="Crime & safety"
            description="Pulled from /neighborhoods/:id/compare for the selected date range"
            columns={[
              { key: "neighborhood", label: "Neighborhood" },
              { key: "borough", label: "Borough" },
              { key: "weighted", label: "Weighted crime" },
              { key: "total", label: "Total" },
              { key: "felony", label: "Felony" },
              { key: "misdemeanor", label: "Misd." },
              { key: "violation", label: "Violation" },
              { key: "safety_score", label: "Safety score (0-100)" },
            ]}
            rows={crimeRows}
          />

          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedNeighborhoods.map((id) => {
              const data = compareData[id];
              if (!data) return null;
              return (
                <div
                  key={id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(15,23,42,0.06)] flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                        Offense mix
                      </p>
                      <h4 className="text-lg font-bold text-slate-900">
                        {data.neighborhood_name} · {data.borough_name}
                      </h4>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
                      Total {formatNumber(data.total_crimes)}
                    </span>
                  </div>
                  <CategoryBar categories={data.categories || []} />
                  <p className="text-xs text-slate-500">
                    Crime trend: {data.crime_trend || "stable"}
                  </p>
                </div>
              );
            })}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.06)] flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Safety vs pricing</h3>
                <p className="text-sm text-slate-600">
                  Higher safety scores (x-axis) vs average price (y-axis proxy).
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                Based on current selections
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              {safetyVsPrice.map((item) => {
                const base = selectedPricing(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                  >
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-800">
                        {base?.neighborhood_name || item.id}
                      </span>
                      <span className="text-xs text-slate-600">{base?.borough_name}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="rounded-full bg-emerald-100 px-2 py-1 font-semibold text-emerald-700">
                        Safety {formatNumber(item.safety, { minimumFractionDigits: 1 })}
                      </span>
                      <span className="rounded-full bg-indigo-100 px-2 py-1 font-semibold text-indigo-700">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                  </div>
                );
              })}
              {!safetyVsPrice.length && (
                <p className="text-sm text-slate-600">
                  Add neighborhoods to see safety vs pricing insights.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.06)]">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Borough context (/boroughs/crime-stats)
                </h3>
                <p className="text-sm text-slate-600">
                  Compare borough-level totals to see where selections sit.
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Borough
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Total crimes
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Felony
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Misd.
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Violation
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white text-sm">
                  {boroughStats.map((b) => (
                    <tr key={b.borough} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-semibold text-slate-800">{b.borough}</td>
                      <td className="px-3 py-2 text-slate-800">
                        {formatNumber(b.total_crimes)}
                      </td>
                      <td className="px-3 py-2 text-slate-800">
                        {formatNumber(b.felony_count)}
                      </td>
                      <td className="px-3 py-2 text-slate-800">
                        {formatNumber(b.misdemeanor_count)}
                      </td>
                      <td className="px-3 py-2 text-slate-800">
                        {formatNumber(b.violation_count)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
