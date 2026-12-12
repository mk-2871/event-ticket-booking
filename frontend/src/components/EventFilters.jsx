import { Search, RotateCcw } from 'lucide-react';

const CATEGORIES = ['', 'concert', 'conference', 'sports', 'theatre'];

export default function EventFilters({ filters, setFilters, onSearch, onReset }) {
  const handleChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch();
      }}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <input
          type="text"
          placeholder="Search event name..."
          value={filters.name}
          onChange={(e) => handleChange('name', e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <input
          type="text"
          placeholder="Venue..."
          value={filters.venue}
          onChange={(e) => handleChange('venue', e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <select
          value={filters.category}
          onChange={(e) => handleChange('category', e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat || 'all'} value={cat}>
              {cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : 'All Categories'}
            </option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Min price ($)"
          value={filters.min_price}
          onChange={(e) => handleChange('min_price', e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Max price ($)"
          value={filters.max_price}
          onChange={(e) => handleChange('max_price', e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Search className="h-4 w-4" />
            <span>Search</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            title="Reset filters"
            className="rounded-lg border border-slate-300 px-2.5 py-2 text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </form>
  );
}
