import React, { useEffect, useRef } from "react";

function ListingsMapPanel({ listings, isLoading }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const MarkerClass = useRef(null);
  const listingMarkersRef = useRef([]);

  /** ---------------------------------------------------
   *  Init Google Map
   * --------------------------------------------------- */
  useEffect(() => {
    function initMap() {
      if (mapInstance.current) return;

      google.maps
        .importLibrary("maps")
        .then(({ Map }) => {
          MarkerClass.current = google.maps.Marker;

          mapInstance.current = new Map(mapRef.current, {
            center: { lat: 40.7128, lng: -74.006 },
            zoom: 11,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false,
          });

          drawListingMarkers();
        })
        .catch((e) => console.error("Google Maps init error:", e));
    }

    if (window.google && google.maps) {
      initMap();
    } else {
      window.initGoogle = initMap;
    }
  }, []);

  /** ---------------------------------------------------
   *  Listing Markers + InfoWindow on hover
   * --------------------------------------------------- */
  function drawListingMarkers() {
    if (!mapInstance.current || !MarkerClass.current) return;

    // Clear existing markers
    listingMarkersRef.current.forEach((m) => m.setMap(null));
    listingMarkersRef.current = [];

    if (!listings || listings.length === 0) return;

    const infoWindow = new google.maps.InfoWindow();
    const bounds = new google.maps.LatLngBounds();

    listings.forEach((listing) => {
      const lat = Number(listing.latitude);
      const lng = Number(listing.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lng)) return;

      const pos = { lat, lng };

      const marker = new MarkerClass.current({
        position: pos,
        map: mapInstance.current,
        icon: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
      });

      // Hover to show infoWindow
      marker.addListener("mouseover", () => {
        const html = `
          <div style="min-width:220px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;">
            <h3 style="margin:0 0 6px;font-size:15px;font-weight:600;">
              ${listing.name || "Listing"}
            </h3>
            <p style="margin:0 0 6px;color:#4f46e5;font-weight:700;font-size:15px;">
              $${listing.price ?? listing.estimated_price ?? "-"}
            </p>
            <p style="margin:0 0 10px;color:#374151;font-size:13px;">
              ${listing.room_type || "ENTIRE"} · ${listing.accommodates ?? "?"} guests
            </p>
            <a
              href="/listing/${listing.id}"
              style="
                display:inline-block;
                padding:8px 10px;
                background:#4f46e5;
                color:white;
                font-weight:600;
                font-size:13px;
                border-radius:10px;
                text-decoration:none;
              "
            >
              View listing →
            </a>
          </div>
        `;

        infoWindow.setContent(html);
        infoWindow.open({
          anchor: marker,
          map: mapInstance.current,
          shouldFocus: false,
        });
      });

      marker.addListener("mouseout", () => infoWindow.close());

      listingMarkersRef.current.push(marker);
      bounds.extend(pos);
    });

    if (listingMarkersRef.current.length > 0) {
      mapInstance.current.fitBounds(bounds);
    }
  }

  /** ---------------------------------------------------
   *  Re-render markers on data change
   * --------------------------------------------------- */
  useEffect(() => {
    drawListingMarkers();
  }, [listings]);

  /** ---------------------------------------------------
   *  Render
   * --------------------------------------------------- */
  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
      <div
        ref={mapRef}
        style={{ width: "100%", height: "400px", background: "#e5e9f2" }}
        className="rounded-xl"
      />

      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600">
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-blue-500" />
          Airbnb listings
        </div>
      </div>

      <div className="mt-3 rounded-lg border bg-slate-50 p-3">
        <p className="text-xs text-slate-600">Listings shown</p>
        <p className="mt-1 text-2xl font-bold">
          {isLoading ? "Loading…" : listings.length}
        </p>
      </div>
    </section>
  );
}

export default ListingsMapPanel;
