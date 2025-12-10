import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { API_BASE } from "../constants";
import { fetchWithAuth } from "../utils/fetchWithAuth";

export default function InvestPage() {
  // ------------------ State ------------------
  const [investmentRank, setInvestmentRank] = useState([]);
  const [bestValueListings, setBestValueListings] = useState([]);
  const [exceptionalEfficiencyListings, setExceptionalEfficiencyListings] = useState([]);
  const [visibleListings, setVisibleListings] = useState(10);
  const [visibleEfficiencyListings, setVisibleEfficiencyListings] = useState(10);

  const [loadingInvest, setLoadingInvest] = useState(true);
  const [loadingListings, setLoadingListings] = useState(true);
  const [loadingEfficiency, setLoadingEfficiency] = useState(true);

  // ------------------ Load Investment Rankings ------------------
  useEffect(() => {
    fetchWithAuth(`${API_BASE}/investment/top?limit=20&min_listings=5`)
      .then((res) => res.json())
      .then((data) => {
        setInvestmentRank(Array.isArray(data) ? data : []);
        setLoadingInvest(false);
      })
      .catch((err) => console.error(err));
  }, []);

  // ------------------ Load Best Value Listings ------------------
  useEffect(() => {
    fetchWithAuth(
      `${API_BASE}/listings/best-value?min_availability=10&min_rating=4&limit=100`
    )
      .then((res) => res.json())
      .then((data) => {
        setBestValueListings(Array.isArray(data) ? data : []);
        setLoadingListings(false);
      })
      .catch((err) => console.error(err));
  }, []);

  // ------------------ Load Exceptional Efficiency Listings ------------------
  useEffect(() => {
    fetchWithAuth(`${API_BASE}/listings/exceptional-efficiency`)
      .then((res) => res.json())
      .then((data) => {
        setExceptionalEfficiencyListings(Array.isArray(data) ? data : []);
        setLoadingEfficiency(false);
      })
      .catch((err) => console.error(err));
  }, []);

  // ------------------ See More Buttons ------------------
  const handleSeeMore = () => {
    setVisibleListings((prev) => prev + 10);
  };

  const handleSeeMoreEfficiency = () => {
    setVisibleEfficiencyListings((prev) => prev + 10);
  };

  // ------------------ Components ------------------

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

  // ------------------ RETURN UI ------------------

  return (
    <div className="flex w-full max-w-[1100px] flex-col gap-8 px-6 pb-16 pt-8 mx-auto text-slate-900">
      <Navbar />

      {/* ---------------- HEADER ---------------- */}
      <header className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
          Investment Insights
        </p>
        <h1 className="text-3xl font-bold leading-tight text-slate-900">
          Find high-potential neighborhoods and listings
        </h1>
        <p className="text-slate-600">
          Explore neighborhoods ranked for investment and listings with strong value scores.
        </p>
      </header>

      {/* Definitions */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.06)] text-sm text-slate-700">
        <p className="m-0">
          <span className="font-semibold text-slate-900">Investment Score:</span>{" "}
          Composite of crime safety, pricing, availability, and ratings to highlight neighborhoods that balance risk and return.
        </p>
        <p className="m-0 mt-2">
          <span className="font-semibold text-slate-900">Weighted Crime Score:</span>{" "}
          Crime incidents weighted by severity (felony &gt; misdemeanor &gt; violation) within the neighborhood.
        </p>
        <p className="m-0 mt-2">
          <span className="font-semibold text-slate-900">Exceptionally Efficient:</span>{" "}
          Listings where the price-per-person is lower than the cheapest listing in any smaller accommodation tier. These represent unique value where larger spaces cost less per guest.
        </p>
      </div>

      {/* ---------------- SECTION 1 ---------------- */}
      <section className="mb-12 rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
              Neighborhoods
            </p>
            <h2 className="text-xl font-bold text-slate-900">
              Top Investment Neighborhoods
            </h2>
          </div>
        </div>

        {loadingInvest ? (
          <p className="text-slate-600">Loading investment rankings...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {investmentRank.map((item, index) => (
              <InvestCard key={index} item={item} index={index} />
            ))}
          </div>
        )}
      </section>

      {/* ---------------- SECTION 2 ---------------- */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
              Listings
            </p>
            <h2 className="text-xl font-bold text-slate-900">
              Best Value Listings
            </h2>
          </div>
        </div>

        {loadingListings ? (
          <p className="text-slate-600">Loading listings...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {bestValueListings.slice(0, visibleListings).map((item, index) => (
                <ListingCard key={index} item={item} />
              ))}
            </div>

            {visibleListings < bestValueListings.length && (
              <div className="flex justify-center mt-6">
                <button
                  onClick={handleSeeMore}
                  className="rounded-xl border border-indigo-600 bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  See More
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* ---------------- SECTION 3 - EXCEPTIONAL EFFICIENCY ---------------- */}
      <section className="rounded-xl border border-emerald-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-emerald-700">
              Exceptional Value
            </p>
            <h2 className="text-xl font-bold text-slate-900">
              Exceptionally Efficient Listings
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Larger accommodations with lower price-per-person than smaller units - exceptional efficiency
            </p>
          </div>
        </div>

        {loadingEfficiency ? (
          <p className="text-slate-600">Loading exceptional efficiency listings...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {exceptionalEfficiencyListings.slice(0, visibleEfficiencyListings).map((item, index) => (
                <EfficiencyCard key={index} item={item} />
              ))}
            </div>

            {visibleEfficiencyListings < exceptionalEfficiencyListings.length && (
              <div className="flex justify-center mt-6">
                <button
                  onClick={handleSeeMoreEfficiency}
                  className="rounded-xl border border-emerald-600 bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  See More
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}