import { useEffect, useState, useMemo } from "react";

import ListingsFiltersPanel from "../components/listings/ListingsFiltersPanel";
import ListingsMapPanel from "../components/listings/ListingsMapPanel";
import ListingCard from "../components/listings/ListingCard";
import Navbar from "../components/Navbar";

import { API_BASE, BOROUGH_OPTIONS, ROOM_TYPES } from "../constants";
import { fetchWithAuth } from "../utils/fetchWithAuth";

function Listings() {
  /** ----------------------------------------------------
   * Filters + State
   * ---------------------------------------------------- */
  const [formState, setFormState] = useState({
    borough: BOROUGH_OPTIONS[0].value,
    priceLower: "",
    priceUpper: "",
    roomType: ROOM_TYPES[0],
    accommodates: "",
    availability: "",
  });

  const [appliedFilters, setAppliedFilters] = useState(formState);

  const [listings, setListings] = useState([]);
  const [isLoadingListings, setIsLoadingListings] = useState(false);
  const [listingsError, setListingsError] = useState("");

  // Pagination
  const [visibleCount, setVisibleCount] = useState(20);

  const visibleListings = useMemo(
    () => listings.slice(0, visibleCount),
    [listings, visibleCount]
  );

  /** ----------------------------------------------------
   * Fetch listings using /listings/search
   * ---------------------------------------------------- */
  useEffect(() => {
    const controller = new AbortController();

    const fetchListings = async () => {
      setIsLoadingListings(true);
      setListingsError("");
      setVisibleCount(20);

      try {
        const params = new URLSearchParams();
        params.set("borough", appliedFilters.borough);

        if (appliedFilters.priceLower)
          params.set("price_lower", appliedFilters.priceLower);
        if (appliedFilters.priceUpper)
          params.set("price_higher", appliedFilters.priceUpper);
        if (appliedFilters.roomType)
          params.set("room_type", appliedFilters.roomType);
        if (appliedFilters.accommodates)
          params.set("accommodates_bound", appliedFilters.accommodates);
        if (appliedFilters.availability)
          params.set("availability_bound", appliedFilters.availability);

        const url = `${API_BASE}/listings/search?${params.toString()}`;
        console.log("[Listings] Fetching listings:", url);

        const res = await fetchWithAuth(url, { signal: controller.signal });

        if (!res.ok)
          throw new Error(`Listings request failed (${res.status})`);

        const data = await res.json();
        const listingsArray = Array.isArray(data) ? data : [];
        console.log("[Listings] Received", listingsArray.length, "listings");
        setListings(listingsArray);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("[Listings] Error fetching listings:", err);
          setListingsError(err.message || "Failed to load listings");
          setListings([]);
        }
      } finally {
        setIsLoadingListings(false);
      }
    };

    fetchListings();
    return () => controller.abort();
  }, [appliedFilters]);

  /** ----------------------------------------------------
   * Handlers
   * ---------------------------------------------------- */
  const handleInputChange = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleApply = () => {
    setAppliedFilters(formState);
  };

  const handleReset = () => {
    const reset = {
      borough: BOROUGH_OPTIONS[0].value,
      priceLower: "",
      priceUpper: "",
      roomType: ROOM_TYPES[0],
      accommodates: "",
      availability: "",
    };
    setFormState(reset);
    setAppliedFilters(reset);
  };

  const handleShowMore = () => {
    setVisibleCount((prev) => prev + 20);
  };

  /** ----------------------------------------------------
   * Render
   * ---------------------------------------------------- */
  return (
    <div className="flex w-full max-w-[1400px] flex-col gap-8 px-6 pb-16 pt-8 text-slate-900">
      {/* GLOBAL LOADING INDICATOR */}
      {isLoadingListings && (
        <div className="fixed left-0 right-0 top-0 z-50">
          <div className="h-1 w-full overflow-hidden bg-indigo-100">
            <div className="h-full w-1/3 bg-indigo-600" 
                 style={{ 
                   animation: 'loading 1s ease-in-out infinite',
                 }} 
            />
          </div>
          <style>{`
            @keyframes loading {
              0% { transform: translateX(-100%); }
              50% { transform: translateX(200%); }
              100% { transform: translateX(-100%); }
            }
          `}</style>
        </div>
      )}

      {/* LOADING STATUS BAR */}
      {isLoadingListings && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
          <svg className="h-5 w-5 animate-spin text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <div className="text-sm font-medium text-blue-700">
            Loading listings…
          </div>
        </div>
      )}

      <Navbar />

      {/* HEADER */}
      <header className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
          NYC Airbnb Listings
        </p>
        <h1 className="text-3xl font-bold leading-tight">
          Find your perfect stay
        </h1>
        <p className="text-slate-600">
          Search listings by location, price, and amenities.
        </p>
      </header>

      {/* MAP + FILTERS */}
      <div className="grid w-full grid-cols-1 items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <ListingsMapPanel
          listings={listings}
          isLoading={isLoadingListings}
        />

        <ListingsFiltersPanel
          formState={formState}
          onChange={handleInputChange}
          onReset={handleReset}
          onApply={handleApply}
          isLoading={isLoadingListings}
          boroughOptions={BOROUGH_OPTIONS}
          roomTypes={ROOM_TYPES}
        />
      </div>

      {/* LISTINGS SECTION */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
              Listings
            </p>
            <h2 className="text-xl font-semibold text-slate-900">
              {appliedFilters.borough} · {listings.length} result
              {listings.length === 1 ? "" : "s"}
            </h2>
          </div>
        </div>

        {/* Error message */}
        {listingsError && (
          <div className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
            {listingsError}
          </div>
        )}

        {/* Loading message */}
        {isLoadingListings && (
          <div className="mb-3 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
            Loading listings…
          </div>
        )}

        {/* Empty state */}
        {!isLoadingListings && !listingsError && listings.length === 0 && (
          <div className="mb-3 rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
            No listings match these filters. Try adjusting your search criteria.
          </div>
        )}

        {/* Listings Grid */}
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
            />
          ))}
        </div>

        {/* Show More Button */}
        {!isLoadingListings &&
          !listingsError &&
          visibleListings.length < listings.length && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              <p className="m-0 text-sm text-slate-600">
                Showing {visibleListings.length} of {listings.length}
              </p>
              <button
                className="rounded-xl border border-indigo-600 bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                onClick={handleShowMore}
                type="button"
              >
                Show 20 more
              </button>
            </div>
          )}
      </section>
    </div>
  );
}

export default Listings;
