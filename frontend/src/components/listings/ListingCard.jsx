import React from "react";
import { Link } from "react-router-dom";

function ListingCard({ listing }) {
  return (
    <Link
      to={`/listing/${listing.id}`}
      className="block transition hover:-translate-y-[1px] hover:shadow-lg"
    >
      <article className="flex h-full flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
        {/* Header: Name + Price */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="m-0 text-base font-semibold text-slate-900 line-clamp-2">
            {listing.name || `Listing ${listing.id}`}
          </h3>
          <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700">
            ${listing.price ?? listing.estimated_price ?? "—"}
          </span>
        </div>

        {/* Location */}
        <p className="text-sm text-slate-600">
          {listing.borough_name} · {listing.neighborhood_name}
        </p>

        {/* Property Details */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-600">
          <span>{listing.room_type}</span>
          <span>·</span>
          <span>{listing.accommodates} guests</span>
          <span>·</span>
          <span>{listing.bedrooms ?? "—"} bed{listing.bedrooms !== 1 ? "s" : ""}</span>
          <span>·</span>
          <span>{listing.availability_365} days/yr</span>
        </div>

        {/* Rating & Reviews */}
        <div className="flex items-center gap-3 text-sm">
          {listing.rating != null ? (
            <span className="flex items-center gap-1 text-slate-700">
              <svg
                className="h-4 w-4 text-yellow-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              {Number(listing.rating).toFixed(2)}
            </span>
          ) : (
            <span className="text-slate-500">No rating</span>
          )}
          <span className="text-slate-500">
            ({listing.number_of_reviews ?? 0} reviews)
          </span>
        </div>
      </article>
    </Link>
  );
}

export default ListingCard;
