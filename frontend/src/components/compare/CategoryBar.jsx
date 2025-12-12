function CategoryBar({ categories }) {
  const total = categories.reduce((sum, c) => sum + c.count, 0);

  if (!total) {
    return <p className="text-sm text-slate-600">No offense breakdown available.</p>;
  }

  const palette = ["#4f46e5", "#22c55e", "#f59e0b", "#ef4444", "#06b6d4", "#a855f7"];

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
        {categories.map((cat, idx) => (
          <div
            key={cat.category}
            style={{
              width: `${(cat.count / total) * 100}%`,
              backgroundColor: palette[idx % palette.length],
            }}
            className="h-full"
            title={`${cat.category}: ${cat.count}`}
          />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-xs text-slate-700">
        {categories.map((cat, idx) => (
          <div key={cat.category} className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: palette[idx % palette.length] }}
            />
            <span className="font-semibold">{cat.category}</span>
            <span className="text-slate-500">· {cat.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CategoryBar;

