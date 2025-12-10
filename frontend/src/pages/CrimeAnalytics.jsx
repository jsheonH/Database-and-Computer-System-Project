import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { API_BASE } from "../constants";
import { fetchWithAuth } from "../utils/fetchWithAuth";

const boroughMap = {
  Manhattan: 1,
  Brooklyn: 2,
  Queens: 3,
  Bronx: 4,
  "Staten Island": 5,
};

function ComparisonCard({ item, rank, selectedBorough }) {
  const colors = [
    "bg-red-100 border-red-300",
    "bg-orange-100 border-orange-300",
    "bg-yellow-100 border-yellow-300",
    "bg-green-100 border-green-300",
    "bg-emerald-100 border-emerald-300",
  ];

  const isActive = item.borough === selectedBorough;

  return (
    <div
      className={`
        rounded-xl border p-5 shadow-sm transition-all duration-300
        ${colors[rank - 1]}
        ${isActive ? "opacity-100 scale-[1.02] shadow-lg" : "opacity-40"}
      `}
    >
      <h3 className="text-lg font-semibold text-slate-800 mb-1">
        {rank}. {item.borough}
      </h3>

      <p className="text-sm text-slate-700">
        Total Crimes:{" "}
        <span className="font-bold text-slate-900">
          {item.total_crimes?.toLocaleString()}
        </span>
      </p>

      <p className="text-xs mt-2 text-slate-600">
        Felonies: <b>{item.felony_count ?? "-"}</b> ・ Misdemeanors:{" "}
        <b>{item.misdemeanor_count ?? "-"}</b> ・ Violations:{" "}
        <b>{item.violation_count ?? "-"}</b>
      </p>
    </div>
  );
}

function SafetyCard({ n, idx }) {
  return (
    <div className="rounded-xl border p-4 shadow-sm bg-white">
      <h3 className="font-semibold text-slate-800 text-lg">
        {idx + 1}. {n.neighborhood_name}
      </h3>

      <p className="text-sm text-slate-600">
        Borough: <b>{n.borough_name}</b>
      </p>

      <p className="text-sm">
        Weighted Crime Score:{" "}
        <b className="text-green-600">{n.weighted_crime_score}</b>
      </p>

      <p className="text-xs mt-2 text-slate-600">
        Felonies: {n.felony_count ?? "-"} ・ Misdemeanors:{" "}
        {n.misdemeanor_count ?? "-"} ・ Violations:{" "}
        {n.violation_count ?? "-"}
      </p>
    </div>
  );
}

function TrendCard({ crime }) {
  return (
    <div className="rounded-xl border p-4 bg-white shadow-sm">
      <p className="text-sm text-slate-800 font-semibold mb-1">
        {crime.offense_description || "Crime Incident"}
      </p>

      <p className="text-xs text-slate-600">Date: {crime.complaint_date || "-"}</p>
      <p className="text-xs text-slate-600">Level: {crime.offense_level || "-"}</p>
      <p className="text-xs text-slate-600">Status: {crime.status || "-"}</p>
    </div>
  );
}

export default function CitywideAnalyticsDashboard() {
  const [borough, setBorough] = useState("Brooklyn");
  const [startDate, setStartDate] = useState("2025-01-01");
  const [endDate, setEndDate] = useState("2025-12-31");

  const [crimeStats, setCrimeStats] = useState([]);
  const [safetyRanking, setSafetyRanking] = useState([]);
  const [trendData, setTrendData] = useState([]);

  const [visibleCount, setVisibleCount] = useState(6);

  const [isSafestMode, setIsSafestMode] = useState(true);

  useEffect(() => {
    fetchWithAuth(
      `${API_BASE}/boroughs/crime-stats?start_date=${startDate}&end_date=${endDate}`
    )
      .then((res) => res.json())
      .then((data) => setCrimeStats(data))
      .catch(console.error);
  }, [startDate, endDate]);

  useEffect(() => {
    fetchWithAuth(`${API_BASE}/neighborhoods/safety-ranking?limit=500&order=safest`)
      .then((res) => res.json())
      .then((data) => setSafetyRanking(Array.isArray(data) ? data : []))
      .catch(console.error);
  }, []);

  useEffect(() => {
    const bID = boroughMap[borough];
    fetchWithAuth(
      `${API_BASE}/crimes/search?borough_id=${bID}&start_date=${startDate}&end_date=${endDate}`
    )
      .then((res) => res.json())
      .then((data) => {
        setTrendData(Array.isArray(data) ? data : []);
        setVisibleCount(6);
      })
      .catch(console.error);
  }, [borough, startDate, endDate]);

  const safeTrend = Array.isArray(trendData) ? trendData : [];

  return (
    <div className="w-full max-w-[1200px] mx-auto px-6 py-10 text-slate-900 flex flex-col gap-6">
      <Navbar />
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
          Crime Analytics
        </p>

        <h1 className="text-3xl font-bold">Citywide Analytics Dashboard</h1>

        <p className="text-slate-600">
          Explore borough trends, neighborhood safety rankings, and crime data insight.
        </p>
      </header>

      <section className="mt-5 mb-10">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xl font-bold text-slate-800">
            {isSafestMode
              ? "Safest Neighborhoods (Top 10)"
              : "Most Dangerous Neighborhoods (Top 10)"}
          </h2>

          <button
            onClick={() => setIsSafestMode(!isSafestMode)}
            className="px-4 py-2 text-sm rounded-lg bg-slate-800 text-white hover:bg-slate-700 transition"
          >
            {isSafestMode ? "Show Most Dangerous" : "Show Safest"}
          </button>
        </div>

        {safetyRanking.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[...safetyRanking]
              .sort((a, b) =>
                isSafestMode
                  ? a.weighted_crime_score - b.weighted_crime_score
                  : b.weighted_crime_score - a.weighted_crime_score
              )
              .slice(0, 10)
              .map((n, idx) => (
                <SafetyCard key={idx} n={n} idx={idx} />
              ))}
          </div>
        ) : (
          <p className="text-slate-600">Loading neighborhood rankings...</p>
        )}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="flex flex-col">
          <label className="text-sm font-medium mb-1">Borough</label>
          <select
            value={borough}
            onChange={(e) => setBorough(e.target.value)}
            className="rounded-lg border px-3 py-2"
          >
            <option>Manhattan</option>
            <option>Brooklyn</option>
            <option>Queens</option>
            <option>Bronx</option>
            <option>Staten Island</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-medium mb-1">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border px-3 py-2"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-medium mb-1">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg border px-3 py-2"
          />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4 text-slate-800">
          Borough Crime Comparison
        </h2>

        {crimeStats.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {crimeStats
              .sort((a, b) => b.total_crimes - a.total_crimes)
              .slice(0, 5)
              .map((item, index) => (
                <ComparisonCard
                  key={index}
                  item={item}
                  rank={index + 1}
                  selectedBorough={borough}
                />
              ))}
          </div>
        ) : (
          <p className="text-slate-600">Loading borough statistics...</p>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold mb-3">Temporal Crime Trend</h2>

        <p className="text-sm text-slate-600 mb-2">
          {safeTrend.length} incidents found in {borough}.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {safeTrend.slice(0, visibleCount).map((crime, idx) => (
            <TrendCard key={idx} crime={crime} />
          ))}
        </div>

        {visibleCount < safeTrend.length && (
          <div className="flex justify-center mt-5">
            <button
              onClick={() => setVisibleCount((prev) => prev + 6)}
              className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700"
            >
              See More
            </button>
          </div>
        )}
      </section>
    </div>
  );
}