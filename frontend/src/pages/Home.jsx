import { useEffect, useMemo, useState } from "react";
import MapPanel from "../components/home/MapPanel";
import FiltersPanel from "../components/home/FiltersPanel";
import ListingsSection from "../components/home/ListingsSection";
import {
  API_BASE,
  NYC_BOUNDS,
  BOROUGH_OPTIONS,
  ROOM_TYPES,
  CRIME_TYPES,
} from "../constants";

function Home() {
  const [formState, setFormState] = useState({
    borough: BOROUGH_OPTIONS[0].value,
    priceLower: "",
    priceUpper: "",
    roomType: ROOM_TYPES[0],
    accommodates: "",
    availability: "",
    crimeType: CRIME_TYPES[0],
    startDate: "",
    endDate: "",
  });

  const [appliedFilters, setAppliedFilters] = useState(formState);
  const [listings, setListings] = useState([]);
  const [listingsError, setListingsError] = useState("");
  const [isLoadingListings, setIsLoadingListings] = useState(false);
  const [visibleCount, setVisibleCount] = useState(40);

  const [crimeStats, setCrimeStats] = useState([]);
  const [crimeStatsError, setCrimeStatsError] = useState("");
  const [isLoadingCrimeStats, setIsLoadingCrimeStats] = useState(false);
  const [crimeMapData, setCrimeMapData] = useState([]);
  const [crimeMapError, setCrimeMapError] = useState("");
  const [isLoadingCrimeMap, setIsLoadingCrimeMap] = useState(false);
  const [listingMapData, setListingMapData] = useState([]);
  const [listingMapError, setListingMapError] = useState("");
  const [isLoadingListingMap, setIsLoadingListingMap] = useState(false);
  const isLoadingAnyData =
    isLoadingListings ||
    isLoadingCrimeStats ||
    isLoadingCrimeMap ||
    isLoadingListingMap;

  // Fetch listings
  useEffect(() => {
    // AbortController used to cancel the request if the component unmounts
    const controller = new AbortController();
    const fetchListings = async () => {
      setIsLoadingListings(true);
      setListingsError("");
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

        const res = await fetch(
          `${API_BASE}/listings/search?${params.toString()}`,
          {
            signal: controller.signal,
          }
        );
        if (!res.ok) throw new Error(`Listings request failed (${res.status})`);
        const data = await res.json();
        setListings(Array.isArray(data) ? data : []);
        setVisibleCount(40);
      } catch (err) {
        if (err.name !== "AbortError") {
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

  // Fetch crime stats
  useEffect(() => {
    // AbortController used to cancel the request if the component unmounts
    const controller = new AbortController();
    const fetchCrimeStats = async () => {
      setIsLoadingCrimeStats(true);
      setCrimeStatsError("");
      try {
        const params = new URLSearchParams();
        if (appliedFilters.startDate)
          params.set("start_date", appliedFilters.startDate);
        if (appliedFilters.endDate)
          params.set("end_date", appliedFilters.endDate);
        const res = await fetch(
          `${API_BASE}/boroughs/crime-stats?${params.toString()}`,
          {
            signal: controller.signal,
          }
        );
        if (!res.ok)
          throw new Error(`Crime stats request failed (${res.status})`);
        const data = await res.json();
        setCrimeStats(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setCrimeStatsError(err.message || "Failed to load crime stats");
          setCrimeStats([]);
        }
      } finally {
        setIsLoadingCrimeStats(false);
      }
    };

    fetchCrimeStats();
    return () => controller.abort();
  }, [appliedFilters.startDate, appliedFilters.endDate]);

  // Calculate crime snapshot
  const crimeSnapshot = useMemo(() => {
    const rows = crimeStats.filter(
      (row) => row.borough === appliedFilters.borough
    );
    if (!rows.length) return null;

    return rows.reduce(
      (acc, row) => ({
        totalCrimes: acc.totalCrimes + Number(row.total_crimes || 0),
        felony: acc.felony + Number(row.felony_count || 0),
        misdemeanor: acc.misdemeanor + Number(row.misdemeanor_count || 0),
        violation: acc.violation + Number(row.violation_count || 0),
      }),
      { totalCrimes: 0, felony: 0, misdemeanor: 0, violation: 0 }
    );
  }, [crimeStats, appliedFilters.borough]);

  const handleInputChange = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const getSelectedBoroughId = () =>
    BOROUGH_OPTIONS.find((b) => b.value === appliedFilters.borough)?.boroughId;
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
      crimeType: CRIME_TYPES[0],
      startDate: "",
      endDate: "",
    };
    setFormState(reset);
    setAppliedFilters(reset);
    setVisibleCount(40);
  };

  const handleShowMore = () => {
    setVisibleCount((prev) => prev + 40);
  };

  const visibleListings = listings.slice(0, visibleCount);

  // Fetch crime map
  useEffect(() => {
    // AbortController used to cancel the request if the component unmounts
    const controller = new AbortController();
    const fetchCrimeMap = async () => {
      setIsLoadingCrimeMap(true);
      setCrimeMapError("");
      try {
        const params = new URLSearchParams();
        params.set("min_lat", NYC_BOUNDS.minLat);
        params.set("max_lat", NYC_BOUNDS.maxLat);
        params.set("min_lng", NYC_BOUNDS.minLng);
        params.set("max_lng", NYC_BOUNDS.maxLng);
        if (appliedFilters.startDate)
          params.set("start_date", appliedFilters.startDate);
        if (appliedFilters.endDate)
          params.set("end_date", appliedFilters.endDate);
        if (appliedFilters.crimeType)
          params.set("offense_level", appliedFilters.crimeType);

        const res = await fetch(`${API_BASE}/crimes/map?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok)
          throw new Error(`Crime map request failed (${res.status})`);
        const data = await res.json();
        setCrimeMapData(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setCrimeMapError(err.message || "Failed to load crime map data");
          setCrimeMapData([]);
        }
      } finally {
        setIsLoadingCrimeMap(false);
      }
    };

    fetchCrimeMap();
    return () => controller.abort();
  }, [
    appliedFilters.startDate,
    appliedFilters.endDate,
    appliedFilters.crimeType,
  ]);

  // Fetch listing map
  useEffect(() => {
    // AbortController used to cancel the request if the component unmounts
    const controller = new AbortController();
    const fetchListingMap = async () => {
      setIsLoadingListingMap(true);
      setListingMapError("");
      try {
        const params = new URLSearchParams();
        params.set("min_lat", NYC_BOUNDS.minLat);
        params.set("max_lat", NYC_BOUNDS.maxLat);
        params.set("min_lng", NYC_BOUNDS.minLng);
        params.set("max_lng", NYC_BOUNDS.maxLng);
        const boroughId = getSelectedBoroughId();
        if (boroughId) params.set("borough_id", boroughId);

        const hasMin = appliedFilters.priceLower !== "";
        const hasMax = appliedFilters.priceUpper !== "";
        if (hasMin) params.set("min_price", appliedFilters.priceLower);
        if (hasMax) params.set("max_price", appliedFilters.priceUpper);

        const res = await fetch(
          `${API_BASE}/listings/map?${params.toString()}`,
          {
            signal: controller.signal,
          }
        );
        if (!res.ok)
          throw new Error(`Listing map request failed (${res.status})`);
        const data = await res.json();
        setListingMapData(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setListingMapError(err.message || "Failed to load listing map data");
          setListingMapData([]);
        }
      } finally {
        setIsLoadingListingMap(false);
      }
    };

    fetchListingMap();
    return () => controller.abort();
  }, [
    appliedFilters.borough,
    appliedFilters.priceLower,
    appliedFilters.priceUpper,
  ]);

  return (
    <div className="flex w-full max-w-[1400px] flex-col gap-5 px-6 pb-12 pt-8 text-slate-900">
      <header className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
          NYC Airbnb Safety Explorer
        </p>
        <h1 className="text-3xl font-bold leading-tight">
          See listings through a safety-first lens
        </h1>
        <p className="text-slate-600">
          Explore listings with pricing, availability, and other filters.
        </p>
      </header>

      <div className="grid w-full grid-cols-[2fr_1fr] items-start gap-4 lg:grid-cols-1">
        <MapPanel
          isLoadingListings={isLoadingListings}
          listingsLength={listings.length}
          isLoadingCrimeStats={isLoadingCrimeStats}
          crimeSnapshot={crimeSnapshot}
          isLoadingCrimeMap={isLoadingCrimeMap}
          crimeMapError={crimeMapError}
          crimeMapData={crimeMapData}
          isLoadingListingMap={isLoadingListingMap}
          listingMapError={listingMapError}
          listingMapData={listingMapData}
        />

        <FiltersPanel
          formState={formState}
          onChange={handleInputChange}
          onReset={handleReset}
          onApply={handleApply}
          isLoadingAnyData={isLoadingAnyData}
          boroughOptions={BOROUGH_OPTIONS}
          roomTypes={ROOM_TYPES}
          crimeTypes={CRIME_TYPES}
        />
      </div>

      <ListingsSection
        appliedBorough={appliedFilters.borough}
        listings={listings}
        visibleListings={visibleListings}
        listingsError={listingsError}
        isLoadingListings={isLoadingListings}
        onShowMore={handleShowMore}
      />
    </div>
  );
}

export default Home;
