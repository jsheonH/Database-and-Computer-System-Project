import React from "react";

function ListingsSection({
  appliedBorough,
  listings,
  visibleListings,
  listingsError,
  isLoadingListings,
  onShowMore,
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
            Listings
          </p>
          <h2 className="text-xl font-semibold text-slate-900">
            {appliedBorough} · {listings.length} result
            {listings.length === 1 ? "" : "s"}
          </h2>
        </div>
      </div>

      {listingsError && (
        <div className="mb-2 rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
          {listingsError}
        </div>
      )}
      {isLoadingListings && (
        <div className="mb-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
          Loading listings…
        </div>
      )}
      {!isLoadingListings && !listingsError && !listings.length && (
        <div className="mb-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
          No listings match these filters yet.
        </div>
      )}

      <div className="grid w/full grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3">
        {visibleListings.map((listing) => (
          <article
            key={listing.id}
            className="rounded-lg border border-slate-200 bg-slate-50 p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 text-lg font-semibold text-slate-900">
                {listing.name || `Listing ${listing.id}`}
              </h3>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700">
                ${listing.estimated_price ?? listing.price}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {listing.borough_name} · {listing.neighborhood_name} ·{" "}
              {listing.room_type}
            </p>
            <div className="mt-1 flex flex-wrap gap-2 text-sm text-slate-600">
              <span>{listing.accommodates} guests</span>
              <span>{listing.bedrooms} bedrooms</span>
              <span>{listing.beds} beds</span>
              <span>{listing.availability_365} days available</span>
            </div>
            <div className="mt-1 flex flex-wrap gap-2 text-sm text-slate-600">
              <span>Rating: {listing.rating ?? "n/a"}</span>
              <span>Reviews: {listing.number_of_reviews ?? "0"}</span>
            </div>
          </article>
        ))}
      </div>

      {!isLoadingListings &&
        !listingsError &&
        visibleListings.length < listings.length && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-sm text-slate-600">
              Showing {visibleListings.length} of {listings.length}
            </p>
            <button
              className="rounded-xl border border-indigo-600 bg-indigo-600 px-3.5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              onClick={onShowMore}
              type="button"
            >
              Show 40 more
            </button>
          </div>
        )}
    </section>
  );
}

export default ListingsSection;
