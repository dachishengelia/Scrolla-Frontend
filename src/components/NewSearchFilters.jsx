import React, { useState, useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { Search, SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';

const NewSearchFilters = ({
  query,
  setQuery,
  filters,
  setFilters,
  sortOption,
  setSortOption,
  sortOrder,
  setSortOrder
}) => {
  const { theme } = useContext(ThemeContext);
  const [isExpanded, setIsExpanded] = useState(false);

  const categories = ['All', 'Clothing', 'Shoes', 'Accessories', 'Bags', 'Jewelry', 'Other'];

  const handleCategoryChange = (category) => {
    setFilters({ ...filters, category: filters.category === category ? '' : category });
  };

  const handlePriceChange = (min, max) => {
    setFilters({ ...filters, minPrice: min, maxPrice: max });
  };

  const handleSortChange = (sort) => {
    setSortOption(sort);
  };

  const handleOrderChange = (order) => {
    setSortOrder(order);
  };

  const clearFilters = () => {
    setFilters({ ...filters, category: '', minPrice: '', maxPrice: '' });
    setSortOption('');
    setSortOrder('desc');
  };

  const hasActiveFilters = filters.category || filters.minPrice || filters.maxPrice || sortOption;

  return (
    <div className={`relative z-10 mb-6 rounded-2xl shadow-lg border transition-all duration-300 ${
      theme === 'dark' 
        ? 'bg-gray-800/95 border-gray-700' 
        : 'bg-white/95 border-gray-200'
    }`}>
      {/* Main Search Bar */}
      <div className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for products..."
              className={`w-full pl-12 pr-10 py-3 rounded-xl border-2 transition-all duration-300 focus:outline-none focus:ring-4 ${
                theme === 'dark'
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20'
                  : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500/20'
              }`}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className={`absolute inset-y-0 right-0 pr-4 flex items-center transition-colors duration-200 ${
                  theme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 shadow-md ${
              hasActiveFilters
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                : theme === 'dark'
                  ? 'bg-gray-700 text-gray-200 hover:bg-gray-600 border border-gray-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
            }`}
          >
            <SlidersHorizontal className="h-5 w-5" />
            <span className="hidden sm:inline">Filters</span>
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Active filters:
            </span>
            {filters.category && (
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                theme === 'dark' 
                  ? 'bg-blue-900/50 text-blue-300 border border-blue-700' 
                  : 'bg-blue-50 text-blue-700 border border-blue-200'
              }`}>
                {filters.category}
                <button
                  onClick={() => setFilters({ ...filters, category: '' })}
                  className="ml-1 hover:opacity-70 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {(filters.minPrice || filters.maxPrice) && (
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                theme === 'dark' 
                  ? 'bg-green-900/50 text-green-300 border border-green-700' 
                  : 'bg-green-50 text-green-700 border border-green-200'
              }`}>
                {filters.minPrice && filters.maxPrice 
                  ? `${filters.minPrice} - ${filters.maxPrice} GEL`
                  : filters.minPrice 
                    ? `From ${filters.minPrice} GEL`
                    : `Up to ${filters.maxPrice} GEL`
                }
                <button
                  onClick={() => handlePriceChange('', '')}
                  className="ml-1 hover:opacity-70 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {sortOption && (
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                theme === 'dark' 
                  ? 'bg-purple-900/50 text-purple-300 border border-purple-700' 
                  : 'bg-purple-50 text-purple-700 border border-purple-200'
              }`}>
                {sortOption === 'price' ? `Price (${sortOrder === 'asc' ? '↑' : '↓'})` : sortOption}
                <button
                  onClick={() => setSortOption('')}
                  className="ml-1 hover:opacity-70 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            <button
              onClick={clearFilters}
              className={`ml-auto text-sm font-medium hover:underline transition-colors ${
                theme === 'dark' ? 'text-red-400 hover:text-red-300' : 'text-red-500 hover:text-red-600'
              }`}
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Expandable Filters */}
      {isExpanded && (
        <div className={`px-4 pb-6 pt-2 border-t ${
          theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Category Filter */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                Category
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => handleCategoryChange(cat)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      filters.category === cat
                        ? 'bg-blue-500 text-white shadow-md transform scale-105'
                        : theme === 'dark'
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:scale-105'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                Price Range (GEL)
              </label>
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPrice || ''}
                    onChange={(e) => handlePriceChange(e.target.value, filters.maxPrice)}
                    className={`w-full px-4 py-2.5 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500 focus:ring-green-500/20'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-green-500 focus:ring-green-500/20'
                    }`}
                  />
                </div>
                <span className={`font-medium ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>—</span>
                <div className="flex-1 relative">
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice || ''}
                    onChange={(e) => handlePriceChange(filters.minPrice, e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500 focus:ring-green-500/20'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-green-500 focus:ring-green-500/20'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Sort Options */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                Sort By
              </label>
              <div className="flex flex-col gap-3">
                <select
                  value={sortOption}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500 focus:ring-purple-500/20'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500 focus:ring-purple-500/20'
                  }`}
                >
                  <option value="">Default</option>
                  <option value="price">Price</option>
                  <option value="createdAt">Newest</option>
                  <option value="name">Name</option>
                </select>
                {sortOption && (
                  <select
                    value={sortOrder}
                    onChange={(e) => handleOrderChange(e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-2 ${
                      theme === 'dark'
                        ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500 focus:ring-purple-500/20'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-purple-500 focus:ring-purple-500/20'
                    }`}
                  >
                    <option value="asc">↑ Low to High</option>
                    <option value="desc">↓ High to Low</option>
                  </select>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewSearchFilters;
