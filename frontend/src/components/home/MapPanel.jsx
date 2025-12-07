import React from "react";

function MapPanel({
  isLoadingListings,
  listingsLength,
  isLoadingCrimeStats,
  crimeSnapshot,
  isLoadingCrimeMap,
  crimeMapError,
  crimeMapData,
  isLoadingListingMap,
  listingMapError,
  listingMapData,
}) {
  {
    /*
    TODO: Implement map functionality

    Relevant data (imported in the parameters above):
    - crimeMapData: array from /crimes/map of (id, latitude, longitude, complaint_date, offense_level, offense_category, offense_description)
    - listingMapData: array from /listings/map of (id, latitude, longitude, estimated_price, room_type, rating, neighborhood_name)
    - isLoadingCrimeMap: boolean indicating if the crime map data is loading
    - listingsLength: total count from /listings/search (not-map scoped, its used for the summary currently)
    - crimeSnapshot: object from /boroughs/crime-stats of (totalCrimes, felony, misdemeanor, violation)
  */
  }

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
      <div className="flex min-h-[280px] items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-gradient-to-br from-slate-200 to-slate-50 px-6 text-center text-slate-600">
        <div className="flex flex-col items-center gap-2">
          <p className="text-base font-semibold text-slate-900">
            Map coming soon
          </p>
          <p className="text-sm text-slate-600">
            Where the Google Map heatmap + implementation will go.
          </p>
          <div className="flex flex-col gap-1 text-sm font-semibold text-slate-900">
            <p>
              Crimes in view:{" "}
              {isLoadingCrimeMap
                ? "Loading…"
                : crimeMapError
                ? "Error"
                : crimeMapData.length}
            </p>
            <p>
              Listings in view:{" "}
              {isLoadingListingMap
                ? "Loading…"
                : listingMapError
                ? "Error"
                : listingMapData.length}
            </p>
            {(isLoadingCrimeMap || isLoadingListingMap) && (
              <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
                Fetching map data…
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3 text-sm text-slate-600">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-orange-500" />{" "}
        Crime heatmap
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-sky-500" />{" "}
        Airbnb listings
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="m-0 text-xs text-slate-600">Listings</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {isLoadingListings ? "Loading…" : listingsLength}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="m-0 text-xs text-slate-600">Crime (borough)</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {isLoadingCrimeStats
              ? "Loading…"
              : crimeSnapshot
              ? crimeSnapshot.totalCrimes
              : "-"}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div>
            <p className="m-0 text-[11px] text-slate-600">Felony</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900">
              {crimeSnapshot ? crimeSnapshot.felony : "-"}
            </p>
          </div>
          <div>
            <p className="m-0 text-[11px] text-slate-600">Misdemeanor</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900">
              {crimeSnapshot ? crimeSnapshot.misdemeanor : "-"}
            </p>
          </div>
          <div>
            <p className="m-0 text-[11px] text-slate-600">Violation</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900">
              {crimeSnapshot ? crimeSnapshot.violation : "-"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MapPanel;
