import { useState, useEffect } from "react";

export default function InvestPage() {
  // ------------------ State ------------------
  const [investmentRank, setInvestmentRank] = useState([]);
  const [bestValueListings, setBestValueListings] = useState([]);
  const [visibleListings, setVisibleListings] = useState(10);

  const [loadingInvest, setLoadingInvest] = useState(true);
  const [loadingListings, setLoadingListings] = useState(true);

  // ------------------ Load Investment Rankings ------------------
  useEffect(() => {
    fetch("http://localhost:8080/investment/top?limit=20&min_listings=5")
      .then((res) => res.json())
      .then((data) => {
        setInvestmentRank(Array.isArray(data) ? data : []);
        setLoadingInvest(false);
      })
      .catch((err) => console.error(err));
  }, []);

  // ------------------ Load Best Value Listings ------------------
  useEffect(() => {
    fetch(
      "http://localhost:8080/listings/best-value?min_availability=10&min_rating=4&limit=100"
    )
      .then((res) => res.json())
      .then((data) => {
        setBestValueListings(Array.isArray(data) ? data : []);
        setLoadingListings(false);
      })
      .catch((err) => console.error(err));
  }, []);

  // ------------------ See More Button ------------------
  const handleSeeMore = () => {
    setVisibleListings((prev) => prev + 10);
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
      <div className="rounded-xl p-5 bg-white shadow-sm border">
        <h3 className="text-lg font-semibold text-slate-800 mb-1">
          {index + 1}. {item.neighborhood_name}
        </h3>

        <p className="text-sm text-slate-600">
          Borough: <b>{item.borough_name}</b>
        </p>

        <p className="text-sm mt-1">
          Investment Score:{" "}
          <b className="text-green-600">
            {safeFixed(item.investment_score, 3)}
          </b>
        </p>

        <p className="text-xs text-slate-600 mt-2 leading-5">
          Weighted Crimes: {item.weighted_crime_score ?? "-"} <br />
          Avg Price: ${item.avg_listing_price ?? "-"} <br />
          Total Listings: {item.total_listings ?? "-"}
        </p>
      </div>
    );
  }

  function ListingCard({ item }) {
    return (
      <div className="rounded-xl p-5 bg-white shadow-sm border">
        <h3 className="text-lg font-semibold text-slate-800 mb-1">
          {item.listing_name}
        </h3>

        <p className="text-sm text-slate-600">
          Neighborhood: <b>{item.neighborhood_name}</b> — {item.borough_name}
        </p>

        <p className="text-sm mt-1">
          Price: <b>${item.price}</b>
        </p>

        <p className="text-sm mt-1">
          Rating: <b>{item.rating}</b> ⭐ ({item.number_of_reviews} reviews)
        </p>

        <p className="text-xs text-slate-600 mt-2 leading-5">
          Availability (365): {item.availability_365} <br />
          Neighborhood Avg Price: ${item.neighborhood_avg_price} <br />
          Crime Score (Weighted): {item.neighborhood_weighted_crimes}
        </p>

        <p className="mt-3 font-bold text-green-700">
          Value Score: {safeFixed(item.value_score, 2)}
        </p>
      </div>
    );
  }

  // ------------------ RETURN UI ------------------

  return (
    <div className="w-full max-w-[1100px] mx-auto px-6 py-10 text-slate-900">
      {/* ---------------- HEADER ---------------- */}
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900">Investment Insights</h1>
        <p className="text-slate-600">
          Explore the best neighborhoods and listings optimized for investment.
        </p>
      </header>

      {/* ---------------- SECTION 1 ---------------- */}
      <section className="mb-12">
        <h2 className="text-xl font-bold mb-4 text-slate-800">
          Top Investment Neighborhoods
        </h2>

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
      <section>
        <h2 className="text-xl font-bold mb-4 text-slate-800">
          Best Value Listings
        </h2>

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
                  className="px-5 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700"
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