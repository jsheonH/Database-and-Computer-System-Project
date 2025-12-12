import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { API_BASE } from "../constants";
import Navbar from "../components/Navbar";
import { fetchWithAuth } from "../utils/fetchWithAuth";

function Listing() {
  const { id } = useParams();
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);

  const [listing, setListing] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [safetyData, setSafetyData] = useState(null);
  const [isLoadingSafety, setIsLoadingSafety] = useState(false);

  /** ----------------------------------------------------
   * Fetch listing details
   * ---------------------------------------------------- */
  useEffect(() => {
    const controller = new AbortController();

    const fetchListing = async () => {
      setIsLoading(true);
      setError("");

      try {
        const res = await fetchWithAuth(`${API_BASE}/listings/${id}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          if (res.status === 404) {
            throw new Error("Listing not found");
          }
          throw new Error(`Request failed (${res.status})`);
        }

        const data = await res.json();
        setListing(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("[Listing] Error fetching listing:", err);
          setError(err.message || "Failed to load listing");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchListing();
    return () => controller.abort();
  }, [id]);

  /** ----------------------------------------------------
   * Fetch safety score data
   * ---------------------------------------------------- */
  useEffect(() => {
    if (!listing?.neighborhood_id) return;

    const controller = new AbortController();

    const fetchSafetyScore = async () => {
      setIsLoadingSafety(true);

      try {
        const params = new URLSearchParams();
        params.set("neighborhood_id", listing.neighborhood_id);
        params.set("radius_miles", "0.5");

        const res = await fetchWithAuth(
          `${API_BASE}/listings/safety-score?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!res.ok) {
          throw new Error(`Safety score request failed (${res.status})`);
        }

        const data = await res.json();
        // Find this specific listing's safety data
        const listingSafety = data.find(
          (item) => String(item.listing_id) === String(id)
        );
        setSafetyData(listingSafety || null);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("[Listing] Error fetching safety score:", err);
        }
      } finally {
        setIsLoadingSafety(false);
      }
    };

    fetchSafetyScore();
    return () => controller.abort();
  }, [listing?.neighborhood_id, id]);

  /** ----------------------------------------------------
   * Initialize Google Map
   * ---------------------------------------------------- */
  useEffect(() => {
    if (!listing || !listing.latitude || !listing.longitude) return;

    function initMap() {
      if (mapInstance.current) {
        // Update existing map
        const pos = {
          lat: Number(listing.latitude),
          lng: Number(listing.longitude),
        };
        mapInstance.current.setCenter(pos);
        mapInstance.current.setZoom(15);

        if (markerRef.current) {
          markerRef.current.setPosition(pos);
        }
        return;
      }

      google.maps
        .importLibrary("maps")
        .then(({ Map }) => {
          const pos = {
            lat: Number(listing.latitude),
            lng: Number(listing.longitude),
          };

          mapInstance.current = new Map(mapRef.current, {
            center: pos,
            zoom: 15,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false,
          });

          markerRef.current = new google.maps.Marker({
            position: pos,
            map: mapInstance.current,
            icon: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
            title: listing.name,
          });

          // InfoWindow for the marker
          const infoWindow = new google.maps.InfoWindow({
            content: `
              <div style="min-width:200px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;">
                <h3 style="margin:0 0 6px;font-size:14px;font-weight:600;">
                  ${listing.name || "Listing"}
                </h3>
                <p style="margin:0 0 6px;color:#4f46e5;font-weight:700;font-size:14px;">
                  $${listing.price ?? "—"}/night
                </p>
                <p style="margin:0;color:#374151;font-size:12px;">
                  ${listing.neighborhood_name}, ${listing.borough_name}
                </p>
              </div>
            `,
          });

          markerRef.current.addListener("click", () => {
            infoWindow.open({
              anchor: markerRef.current,
              map: mapInstance.current,
            });
          });

          // Open infoWindow by default
          infoWindow.open({
            anchor: markerRef.current,
            map: mapInstance.current,
          });
        })
        .catch((e) => console.error("Google Maps init error:", e));
    }

    if (window.google && google.maps) {
      initMap();
    } else {
      window.initGoogle = initMap;
    }
  }, [listing]);

  /** ----------------------------------------------------
   * Helper: Get safety score color
   * ---------------------------------------------------- */
  const getSafetyScoreColor = (score) => {
    if (score >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 60) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    if (score >= 40) return "text-orange-600 bg-orange-50 border-orange-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  /** ----------------------------------------------------
   * Helper: Format room type
   * ---------------------------------------------------- */
  const formatRoomType = (roomType) => {
    const types = {
      ENTIRE: "Entire home/apt",
      PRIVATE: "Private room",
      PRIVATE_ROOM: "Private room",
      SHARED: "Shared room",
      HOTEL: "Hotel room",
    };
    return types[roomType] || roomType;
  };

  /** ----------------------------------------------------
   * Render
   * ---------------------------------------------------- */
  return (
    <div className="flex w-full max-w-[1400px] flex-col gap-8 px-6 pb-16 pt-8 text-slate-900">
      {/* GLOBAL LOADING INDICATOR */}
      {isLoading && (
        <div className="fixed left-0 right-0 top-0 z-50">
          <div className="h-1 w-full overflow-hidden bg-indigo-100">
            <div
              className="h-full w-1/3 bg-indigo-600"
              style={{
                animation: "loading 1s ease-in-out infinite",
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

      <Navbar />

      {/* ERROR STATE */}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-6 py-8 text-center">
          <p className="text-lg font-semibold text-rose-700">{error}</p>
          <Link
            to="/home"
            className="mt-4 inline-block rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold hover:bg-rose-700"
          >
            Back to Home
          </Link>
        </div>
      )}

      {/* LOADING STATE */}
      {isLoading && !error && (
        <div className="flex items-center justify-center py-16">
          <div className="flex items-center gap-3">
            <svg
              className="h-6 w-6 animate-spin text-indigo-600"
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
            <span className="text-lg font-medium text-slate-600">
              Loading listing details…
            </span>
          </div>
        </div>
      )}

      {/* LISTING CONTENT */}
      {!isLoading && !error && listing && (
        <>
          {/* HEADER */}
          <header className="flex flex-col gap-1">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
              {listing.borough_name} · {listing.neighborhood_name}
            </p>
            <h1 className="text-3xl font-bold leading-tight">
              {listing.name || `Listing ${listing.id}`}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-slate-600">
              <span>{formatRoomType(listing.room_type)}</span>
              <span>·</span>
              <span>{listing.accommodates} guests</span>
              <span>·</span>
              <span>{listing.bedrooms ?? "—"} bedrooms</span>
              <span>·</span>
              <span>{listing.beds ?? "—"} beds</span>
              <span>·</span>
              <span>{listing.bathrooms ?? "—"} baths</span>
            </div>
          </header>

          {/* MAIN GRID */}
          <div className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-[2fr_1fr]">
            {/* LEFT COLUMN - Map & Details */}
            <div className="flex flex-col gap-6">
              {/* MAP */}
              <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
                <div
                  ref={mapRef}
                  style={{ width: "100%", height: "400px", background: "#e5e9f2" }}
                />
                <div className="p-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <span>
                      {listing.neighborhood_name}, {listing.borough_name}, NYC
                    </span>
                  </div>
                </div>
              </section>

              {/* DESCRIPTION */}
              {listing.description && (
                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
                  <h2 className="mb-3 text-xl font-semibold">About this listing</h2>
                  <p className="whitespace-pre-line text-slate-600 leading-relaxed">
                    {listing.description}
                  </p>
                </section>
              )}

              {/* AMENITIES */}
              {listing.amenities && (
                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
                  <h2 className="mb-3 text-xl font-semibold">Amenities</h2>
                  <div className="flex flex-wrap gap-2">
                    {listing.amenities
                      .replace(/[\[\]"]/g, "")
                      .split(",")
                      .filter((a) => a.trim())
                      .slice(0, 15)
                      .map((amenity, idx) => (
                        <span
                          key={idx}
                          className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
                        >
                          {amenity.trim()}
                        </span>
                      ))}
                  </div>
                </section>
              )}

              {/* HOST INFO */}
              {listing.host_id && (
                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
                  <h2 className="mb-4 text-xl font-semibold">Hosted by</h2>
                  <div className="flex items-start gap-4">
                    {listing.host_picture_url ? (
                      <img
                        src={listing.host_picture_url}
                        alt={listing.host_name}
                        className="h-16 w-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100">
                        <span className="text-2xl font-bold text-indigo-600">
                          {listing.host_name?.[0] || "H"}
                        </span>
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold">
                          {listing.host_name || "Host"}
                        </h3>
                        {listing.is_superhost === 1 && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                            Superhost
                          </span>
                        )}
                      </div>
                      {listing.host_acceptance_rate && (
                        <p className="text-sm text-slate-600">
                          {listing.host_acceptance_rate * 100}% acceptance rate
                        </p>
                      )}
                      <Link
                        to={`/host/${listing.host_id}`}
                        className="mt-2 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        View host profile →
                      </Link>
                    </div>
                  </div>
                </section>
              )}
            </div>

            {/* RIGHT COLUMN - Price & Safety */}
            <div className="flex flex-col gap-6">
              {/* PRICE CARD */}
              <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
                <div className="mb-4 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-indigo-600">
                    ${listing.price ?? "—"}
                  </span>
                  <span className="text-slate-600">/night</span>
                </div>

                <div className="space-y-3 border-t border-slate-200 pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Room type</span>
                    <span className="font-medium">
                      {formatRoomType(listing.room_type)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Accommodates</span>
                    <span className="font-medium">{listing.accommodates} guests</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Bedrooms</span>
                    <span className="font-medium">{listing.bedrooms ?? "—"}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Beds</span>
                    <span className="font-medium">{listing.beds ?? "—"}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Bathrooms</span>
                    <span className="font-medium">{listing.bathrooms ?? "—"}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Availability</span>
                    <span className="font-medium">
                      {listing.availability_365} days/year
                    </span>
                  </div>
                </div>
              </section>

              {/* RATING CARD */}
              <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
                <h2 className="mb-4 text-lg font-semibold">Reviews</h2>

                {listing.rating != null ? (
                  <>
                    <div className="mb-4 flex items-center gap-2">
                      <svg
                        className="h-6 w-6 text-yellow-500"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="text-2xl font-bold">
                        {Number(listing.rating).toFixed(2)}
                      </span>
                      <span className="text-slate-600">
                        ({listing.number_of_reviews ?? 0} reviews)
                      </span>
                    </div>

                    {/* Review scores breakdown */}
                    <div className="space-y-2 text-sm">
                      {listing.review_scores_cleanliness != null && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Cleanliness</span>
                          <span className="font-medium">
                            {Number(listing.review_scores_cleanliness).toFixed(1)}
                          </span>
                        </div>
                      )}
                      {listing.review_scores_accuracy != null && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Accuracy</span>
                          <span className="font-medium">
                            {Number(listing.review_scores_accuracy).toFixed(1)}
                          </span>
                        </div>
                      )}
                      {listing.review_scores_communication != null && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Communication</span>
                          <span className="font-medium">
                            {Number(listing.review_scores_communication).toFixed(1)}
                          </span>
                        </div>
                      )}
                      {listing.review_scores_location != null && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Location</span>
                          <span className="font-medium">
                            {Number(listing.review_scores_location).toFixed(1)}
                          </span>
                        </div>
                      )}
                      {listing.review_scores_checkin != null && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Check-in</span>
                          <span className="font-medium">
                            {Number(listing.review_scores_checkin).toFixed(1)}
                          </span>
                        </div>
                      )}
                      {listing.review_scores_value != null && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Value</span>
                          <span className="font-medium">
                            {Number(listing.review_scores_value).toFixed(1)}
                          </span>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-slate-500">No reviews yet</p>
                )}
              </section>

              {/* SAFETY SCORE CARD */}
              <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
                <h2 className="mb-4 text-lg font-semibold">Safety Score</h2>

                {isLoadingSafety ? (
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <svg
                      className="h-4 w-4 animate-spin"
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
                    <span>Loading safety data…</span>
                  </div>
                ) : safetyData ? (
                  <>
                    {/* Safety Score Display */}
                    <div
                      className={`mb-4 rounded-lg border p-4 text-center ${getSafetyScoreColor(
                        Number(safetyData.safety_score_0_100) + 20
                      )}`}
                    >
                      <p className="text-3xl font-bold">
                        {Math.max(Math.min((Number(safetyData.safety_score_0_100) + 20).toFixed(0), 100), 0)}
                      </p>
                      <p className="text-sm font-medium">out of 100</p>
                    </div>

                    {/* Crime stats */}
                    <div className="space-y-3 text-sm">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Crimes within 0.5 miles
                      </p>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Total incidents</span>
                        <span className="font-medium">
                          {safetyData.crimes_within_box ?? 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-red-600">Felonies</span>
                        <span className="font-medium text-red-600">
                          {safetyData.felony_count ?? 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-orange-600">Misdemeanors</span>
                        <span className="font-medium text-orange-600">
                          {safetyData.misdemeanor_count ?? 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-yellow-600">Violations</span>
                        <span className="font-medium text-yellow-600">
                          {safetyData.violation_count ?? 0}
                        </span>
                      </div>
                    </div>

                    {/* Neighborhood comparison */}
                    <div className="mt-4 border-t border-slate-200 pt-4 text-sm">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Neighborhood comparison
                      </p>
                      <div className="mt-2 flex justify-between">
                        <span className="text-slate-600">
                          Neighborhood total crimes
                        </span>
                        <span className="font-medium">
                          {safetyData.neighborhood_total_crimes ?? "—"}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-slate-500">
                    Safety data not available for this listing
                  </p>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Listing;
