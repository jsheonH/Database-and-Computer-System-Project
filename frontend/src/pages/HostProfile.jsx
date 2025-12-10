import { useState } from "react";
import { API_BASE } from "../constants";
import { fetchWithAuth } from "../utils/fetchWithAuth";

function HostProfile() {
  const [hostId, setHostId] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetchWithAuth(
        `${API_BASE}/hosts/${hostId}/profile`
      );
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Request failed");

      setResults(data[0] ?? null); // Host profile returns array → take first object
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full max-w-[1100px] flex-col gap-6 px-6 pb-20 pt-10 mx-auto text-slate-900">

      {/* ---------- PAGE HEADER ---------- */}
      <header className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
          Hosts
        </p>

        <h1 className="text-3xl font-bold leading-tight">
          Search Host Profile
        </h1>

        <p className="text-slate-600">
          Query host details including acceptance rate, listings, and activity.
        </p>
      </header>

      {/* ---------- SEARCH BOX ---------- */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.06)]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          <div className="flex flex-col">
            <label className="text-sm font-medium text-slate-700 mb-1">
              Host ID
            </label>
            <input
              type="text"
              value={hostId}
              onChange={(e) => setHostId(e.target.value)}
              required
              placeholder="Enter host ID..."
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-lg bg-indigo-600 py-2 text-white text-sm font-semibold hover:bg-indigo-700 transition"
          >
            {loading ? "Loading…" : "Search Profile"}
          </button>
        </form>

        {error && <p className="mt-4 text-red-500 text-sm">Error: {error}</p>}
      </section>

      {/* ---------- RESULT CARD ---------- */}
      {results && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.06)]">
          <h2 className="text-xl font-semibold mb-4">Result</h2>

          <div className="flex flex-col md:flex-row gap-6">

            {/* ------- Left: Profile Picture ------- */}
            <div className="flex-shrink-0">
              <img
                src={results.picture_url}
                alt="Host"
                className="w-40 h-40 rounded-xl object-cover border border-slate-300 shadow-sm"
              />
            </div>

            {/* ------- Right: Info ------- */}
            <div className="flex flex-col gap-3 w-full">

              <h3 className="text-2xl font-bold flex items-center gap-2">
                Host #{results.id}
                {results.is_superhost ? (
                  <span className="text-yellow-500 text-lg">★ Superhost</span>
                ) : null}
              </h3>

              {/* About */}
              {results.about && (
                <p className="text-slate-700 leading-relaxed">
                  {results.about}
                </p>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">

                <Stat label="Acceptance Rate" value={`${Math.round(results.acceptance_rate * 100)}%`} />
                <Stat label="Total Listings" value={results.total_listings} />

                <Stat label="Avg Price" value={`$${results.avg_listing_price}`} />
                <Stat label="Min Price" value={`$${results.min_price}`} />
                <Stat label="Max Price" value={`$${results.max_price}`} />

                <Stat label="Total Reviews" value={results.total_reviews} />
                <Stat label="Boroughs Operated" value={results.boroughs_operated_in} />
                <Stat label="Neighborhoods Operated" value={results.neighborhoods_operated_in} />
                <Stat label="Entire Homes" value={results.entire_homes} />
                <Stat label="Private Rooms" value={results.private_rooms} />
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

/* ---------- Small Reusable Stat Component ---------- */
function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center shadow-sm">
      <p className="text-xs text-slate-600">{label}</p>
      <p className="font-bold text-lg text-slate-900 mt-1">{value ?? "-"}</p>
    </div>
  );
}

export default HostProfile;