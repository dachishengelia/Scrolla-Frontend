import React, { useContext } from "react";
import { X, Filter, RotateCcw, Sparkles } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext.jsx";

export default function Filters({ filters = {}, setFilters, sortOption, setSortOption, sortOrder, setSortOrder, close }) {
  const { theme } = useContext(ThemeContext);

  const resetFilters = () => {
    setFilters({
      mainCategory: "",
      minPrice: "",
      maxPrice: "",
    });
    setSortOption("");
    setSortOrder("desc");
  };

  const handleNumericInput = (e, field) => {
    const value = e.target.value;
    if (/^\d*$/.test(value)) {
      setFilters((f) => ({ ...f, [field]: value }));
    }
  };

  const hasActiveFilters = Object.values(filters).some(v => v && v !== '') || sortOption;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 animate-in fade-in duration-300">
      <div
        className="absolute inset-0 backdrop-blur-md bg-black/20 animate-in fade-in duration-500"
        onClick={close}
      ></div>

      <div className={`relative z-50 w-11/12 max-w-md rounded-3xl shadow-2xl border transform animate-in slide-in-from-bottom-4 duration-300 ${
        theme === 'dark'
          ? 'bg-gray-900/95 backdrop-blur-xl border-gray-700'
          : 'bg-white/95 backdrop-blur-xl border-gray-200'
      }`}>
        <div className={`flex items-center justify-between p-5 border-b ${
          theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center space-x-3">
            <div className={`p-2.5 rounded-xl ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-blue-600 to-purple-600'
                : 'bg-gradient-to-br from-blue-500 to-purple-500'
            }`}>
              <Filter className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Filters & Sort
              </h2>
              {hasActiveFilters && (
                <p className={`text-xs font-medium ${
                  theme === 'dark' ? 'text-blue-400' : 'text-blue-500'
                }`}>
                  Active filters applied
                </p>
              )}
            </div>
          </div>
          <button
            onClick={close}
            className={`p-2.5 rounded-full transition-all duration-200 hover:scale-110 ${
              theme === 'dark'
                ? 'hover:bg-gray-800 text-gray-400 hover:text-white'
                : 'hover:bg-gray-100 text-gray-500 hover:text-gray-700'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Category */}
          <div className="space-y-3">
            <label className={`block text-sm font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
              Category
            </label>
            <select
              value={filters.mainCategory || ""}
              onChange={(e) => {
                const value = e.target.value;
                setFilters((f) => ({
                  ...f,
                  mainCategory: value ? value.toLowerCase() : "",
                }));
              }}
              className={`w-full px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 ${
                theme === 'dark'
                  ? 'bg-gray-800 border-gray-600 text-white focus:border-blue-400'
                  : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500'
              }`}
            >
              <option value="">All categories</option>
              <option value="Clothing">👕 Clothing</option>
              <option value="Accessories">👜 Accessories</option>
              <option value="Shoes">👟 Shoes</option>
            </select>
          </div>

          {/* Price Range */}
          <div className="space-y-3">
            <label className={`block text-sm font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
              Price Range (GEL)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Min"
                  value={filters.minPrice || ""}
                  onChange={(e) => handleNumericInput(e, "minPrice")}
                  className={`w-full pl-4 pr-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-4 focus:ring-green-500/20 transition-all duration-200 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                    theme === 'dark'
                      ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-green-400'
                      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-green-500'
                  }`}
                />
              </div>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Max"
                  value={filters.maxPrice || ""}
                  onChange={(e) => handleNumericInput(e, "maxPrice")}
                  className={`w-full pl-4 pr-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-4 focus:ring-green-500/20 transition-all duration-200 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                    theme === 'dark'
                      ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-green-400'
                      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-green-500'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Sort */}
          <div className="space-y-3">
            <label className={`block text-sm font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
              Sort By
            </label>
            <select
              value={sortOption || ""}
              onChange={(e) => setSortOption(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-4 focus:ring-purple-500/20 transition-all duration-200 ${
                theme === 'dark'
                  ? 'bg-gray-800 border-gray-600 text-white focus:border-purple-400'
                  : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-purple-500'
              }`}
            >
              <option value="">✨ Default</option>
              <option value="newest">🕒 Newest</option>
              <option value="price">💰 Price</option>
            </select>

            {sortOption === "price" && (
              <select
                value={sortOrder || "asc"}
                onChange={(e) => setSortOrder(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-4 focus:ring-purple-500/20 transition-all duration-200 ${
                  theme === 'dark'
                    ? 'bg-gray-800 border-gray-600 text-white focus:border-purple-400'
                    : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-purple-500'
                }`}
              >
                <option value="asc">⬆️ Low to High</option>
                <option value="desc">⬇️ High to Low</option>
              </select>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className={`flex justify-between p-5 border-t ${
          theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <button
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl transition-all duration-200 transform hover:scale-105 ${
              theme === 'dark'
                ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-600'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
            }`}
            onClick={resetFilters}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>

          <button
            className="flex items-center space-x-2 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all duration-200 transform hover:scale-105 shadow-lg"
            onClick={close}
          >
            <Sparkles className="h-4 w-4" />
            <span>Apply</span>
          </button>
        </div>
      </div>
    </div>
  );
}
