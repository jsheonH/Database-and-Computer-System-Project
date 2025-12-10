import React, { useEffect, useRef } from "react";

function MapPanel({
  isLoadingListings,
  listingsLength,
  isLoadingCrimeStats,
  crimeSnapshot,
  crimeMapData,
  listingMapData,
  selectedBorough,
}) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);

  const MarkerClass = useRef(null);
  const HeatmapClass = useRef(null);

  const heatmapLayerRef = useRef(null);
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

          return google.maps.importLibrary("visualization").then(() => {
            HeatmapClass.current = google.maps.visualization.HeatmapLayer;

            mapInstance.current = new Map(mapRef.current, {
              center: { lat: 40.7128, lng: -74.006 },
              zoom: 11,
              mapTypeControl: false,
              streetViewControl: false,
              fullscreenControl: false,
            });

            drawCrimeHeatmap();
            drawListingMarkers();
          });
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
   *  Crime Heatmap
   * --------------------------------------------------- */
  function drawCrimeHeatmap() {
    if (!mapInstance.current || !HeatmapClass.current) return;

    if (heatmapLayerRef.current) {
      heatmapLayerRef.current.setMap(null);
      heatmapLayerRef.current = null;
    }

    if (!crimeMapData || crimeMapData.length === 0) return;

    const points = crimeMapData
      .map((c) => {
        const lat = Number(c.latitude);
        const lng = Number(c.longitude);
        if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
        return new google.maps.LatLng(lat, lng);
      })
      .filter(Boolean);

    if (points.length === 0) return;

    const layer = new HeatmapClass.current({
      data: points,
      radius: 25,
      opacity: 0.6,
    });

    layer.setMap(mapInstance.current);
    heatmapLayerRef.current = layer;
  }

  /** ---------------------------------------------------
   *  Listing Markers + InfoWindow on hover
   * --------------------------------------------------- */
  function drawListingMarkers() {
    if (!mapInstance.current || !MarkerClass.current) return;

    listingMarkersRef.current.forEach((m) => m.setMap(null));
    listingMarkersRef.current = [];

    if (!listingMapData || listingMapData.length === 0) return;

    const infoWindow = new google.maps.InfoWindow();
    const bounds = new google.maps.LatLngBounds();

    listingMapData.forEach((l) => {
      const lat = Number(l.latitude);
      const lng = Number(l.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lng)) return;

      const pos = { lat, lng };

      const marker = new MarkerClass.current({
        position: pos,
        map: mapInstance.current,
        icon: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
      });

      // Hover 顯示 infoWindow
      marker.addListener("mouseover", () => {
        const html = `
          <div style="min-width:220px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;">
            <h3 style="margin:0 0 6px;font-size:15px;font-weight:600;">
              ${l.name || "Listing"}
            </h3>

            <p style="margin:0 0 6px;color:#4f46e5;font-weight:700;font-size:15px;">
              $${l.price ?? "-"}
            </p>

            <p style="margin:0;color:#374151;font-size:13px;">
              ${l.room_type || "ENTIRE"} · ${l.accommodates ?? "?"} guests
            </p>

            <a
              href="/listing/${l.id}"
              style="
                display:inline-block;
                margin-top:8px;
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
   *  Re-render on data change
   * --------------------------------------------------- */
  useEffect(() => {
    drawCrimeHeatmap();
  }, [crimeMapData]);

  useEffect(() => {
    drawListingMarkers();
  }, [listingMapData]);

  /** ---------------------------------------------------
   *  Render
   * --------------------------------------------------- */
  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
      <div
        ref={mapRef}
        style={{ width: "100%", height: "360px", background: "#e5e9f2" }}
        className="rounded-xl"
      />

      <div className="mt-3 flex items-center gap-3 text-sm text-slate-600">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-orange-500" />
        Crime heatmap
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-sky-500" />
        Airbnb listings
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3">
        <div className="rounded-lg border bg-slate-50 p-3">
          <p className="text-xs text-slate-600">Listings</p>
          <p className="mt-1 text-2xl font-bold">
            {isLoadingListings ? "Loading…" : listingsLength}
          </p>
        </div>

        <div className="col-span-2 rounded-lg border bg-slate-50 p-3">
          <p className="text-xs text-slate-600">
            Total crimes in {selectedBorough || "borough"}
          </p>
          <p className="mt-1 text-2xl font-bold">
            {isLoadingCrimeStats ? "Loading…" : crimeSnapshot?.totalCrimes ?? "-"}
          </p>
        </div>
      </div>
    </section>
  );
}

export default MapPanel;