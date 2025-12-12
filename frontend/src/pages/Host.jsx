import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { API_BASE } from "../constants";
import { fetchWithAuth } from "../utils/fetchWithAuth";
import { formatCurrency } from "../utils/formatting";

function Host() {
  const { id } = useParams();
  const [host, setHost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch host profile
  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    const fetchHost = async () => {
      setLoading(true);
      setError("");
      setHost(null);

      try {
        const res = await fetchWithAuth(`${API_BASE}/hosts/${id}/profile`, {
          signal: controller.signal,
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load host");
        }

        // API returns an array; take first entry
        setHost(Array.isArray(data) ? data[0] : data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Failed to load host");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchHost();
    return () => controller.abort();
  }, [id]);

  return (
    <div className="flex w-full max-w-[1100px] flex-col gap-6 px-6 pb-20 pt-10 mx-auto text-slate-900">
      <Navbar />

      {/* Page header */}
      <header className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
          Host
        </p>
        <h1 className="text-3xl font-bold leading-tight">Host Profile</h1>
        <p className="text-slate-600">
          Details and performance for host #{id}.
        </p>
      </header>

      {/* Loading */}
      {loading && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm text-center">
          <div className="flex items-center justify-center gap-2 text-slate-600">
            <svg
              className="h-5 w-5 animate-spin text-indigo-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span className="text-sm font-medium">Loading host…</span>
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 shadow-sm text-center">
          <p className="text-rose-700 font-semibold">{error}</p>
          <Link
            to="/home"
            className="mt-4 inline-block rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Back to Home
          </Link>
        </div>
      )}

      {/* Host details */}
      {!loading && !error && host && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.06)]">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-shrink-0">
              {host.picture_url ? (
                <img
                  src={host.picture_url}
                  alt="Host"
                  className="w-40 h-40 rounded-xl object-cover border border-slate-300 shadow-sm"
                />
              ) : (
                <div className="flex h-40 w-40 items-center justify-center rounded-xl bg-indigo-100 text-4xl font-bold text-indigo-700">
                  {host.id ? host.id.toString().slice(0, 2) : "H"}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 w-full">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                Host #{host.id}
                {host.is_superhost ? (
                  <span className="text-yellow-500 text-lg">★ Superhost</span>
                ) : null}
              </h3>

              {host.about && (
                <p className="text-slate-700 leading-relaxed">{host.about}</p>
              )}

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2">
                <Stat
                  label="Acceptance Rate"
                  value={
                    host.acceptance_rate != null
                      ? `${Math.round(host.acceptance_rate * 100)}%`
                      : "—"
                  }
                />
                <Stat label="Total Listings" value={host.total_listings} />
                <Stat
                  label="Avg Price"
                  value={formatCurrency(host.avg_listing_price, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                />
                <Stat
                  label="Min Price"
                  value={formatCurrency(host.min_price, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                />
                <Stat
                  label="Max Price"
                  value={formatCurrency(host.max_price, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                />
                <Stat label="Total Reviews" value={host.total_reviews} />
                <Stat
                  label="Boroughs Operated"
                  value={host.boroughs_operated_in}
                />
                <Stat
                  label="Neighborhoods Operated"
                  value={host.neighborhoods_operated_in}
                />
                <Stat label="Entire Homes" value={host.entire_homes} />
                <Stat label="Private Rooms" value={host.private_rooms} />
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

// Small stat table component
function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center shadow-sm">
      <p className="text-xs text-slate-600">{label}</p>
      <p className="font-bold text-lg text-slate-900 mt-1">{value ?? "-"}</p>
    </div>
  );
}

export default Host;
