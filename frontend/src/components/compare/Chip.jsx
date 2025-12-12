function Chip({ label, onRemove }) {
  return (
    <span className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
      {label}
      <button
        onClick={onRemove}
        className="rounded-full bg-slate-200 px-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-300"
        aria-label={`Remove ${label}`}
      >
        ×
      </button>
    </span>
  );
}

export default Chip;

