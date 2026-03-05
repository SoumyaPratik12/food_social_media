export default function FilterBar({
  filters,
  onChange,
  occasionOptions,
  cuisineOptions,
  onClear,
}) {
  return (
    <section className="card p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-600">Occasion</span>
          <select
            value={filters.occasion}
            onChange={(event) => onChange("occasion", event.target.value)}
            className="field"
          >
            {occasionOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-xs font-medium text-slate-600">Cuisine</span>
          <select
            value={filters.cuisine}
            onChange={(event) => onChange("cuisine", event.target.value)}
            className="field"
          >
            {cuisineOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-end">
          <button type="button" className="btn-secondary w-full" onClick={onClear}>
            Clear Filters
          </button>
        </div>
      </div>
    </section>
  );
}
