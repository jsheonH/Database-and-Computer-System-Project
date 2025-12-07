import React from "react";

function FiltersPanel({
  formState,
  onChange,
  onReset,
  onApply,
  isLoadingAnyData,
  boroughOptions,
  roomTypes,
  crimeTypes,
}) {
  const handleChange = (field) => (event) => {
    onChange(field, event.target.value);
  };

  return (
    <aside className="sticky top-4 flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Filters</h2>
        <button
          className="rounded-xl border border-slate-300 px-3.5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
          onClick={onReset}
          type="button"
        >
          Reset
        </button>
      </div>
      {isLoadingAnyData && (
        <div className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
          Updating results…
        </div>
      )}
      <div className="flex flex-col gap-1">
        <label className="text-sm text-slate-600">Borough</label>
        <select
          className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
          value={formState.borough}
          onChange={handleChange("borough")}
        >
          {boroughOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-600">Price min</label>
          <input
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            type="number"
            placeholder="0"
            value={formState.priceLower}
            onChange={handleChange("priceLower")}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-600">Price max</label>
          <input
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            type="number"
            placeholder="1000"
            value={formState.priceUpper}
            onChange={handleChange("priceUpper")}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-600">Room type</label>
          <select
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
            value={formState.roomType}
            onChange={handleChange("roomType")}
          >
            {roomTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-600">
            Guests (accommodates)
          </label>
          <input
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            type="number"
            placeholder="2"
            value={formState.accommodates}
            onChange={handleChange("accommodates")}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-600">
            Availability ≥ (days)
          </label>
          <input
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            type="number"
            placeholder="30"
            value={formState.availability}
            onChange={handleChange("availability")}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-600">Crime type</label>
          <select
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
            value={formState.crimeType}
            onChange={handleChange("crimeType")}
          >
            {crimeTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-600">Start date</label>
          <input
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            type="date"
            value={formState.startDate}
            onChange={handleChange("startDate")}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm text-slate-600">End date</label>
          <input
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            type="date"
            value={formState.endDate}
            onChange={handleChange("endDate")}
          />
        </div>
      </div>
      <button
        className="rounded-xl border border-indigo-600 bg-indigo-600 px-3.5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        onClick={onApply}
        disabled={isLoadingAnyData}
        type="button"
      >
        {isLoadingAnyData ? "Loading…" : "Apply filters"}
      </button>
    </aside>
  );
}

export default FiltersPanel;
