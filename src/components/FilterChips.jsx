import React, { useContext } from 'react';
import { X } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext.jsx';

export default function FilterChips({ filters, onRemove }) {
  const { theme } = useContext(ThemeContext);

  const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

  const getFilterLabel = (key, value) => {
    switch (key) {
      case 'mainCategory':
        return `Category: ${capitalize(value)}`;
      case 'minPrice':
        return `Min: ${value} GEL`;
      case 'maxPrice':
        return `Max: ${value} GEL`;
      case 'sortOption':
        return `Sort: ${capitalize(value)}`;
      default:
        return `${capitalize(key)}: ${value}`;
    }
  };

  const getChipStyle = (key) => {
    switch (key) {
      case 'mainCategory':
        return theme === 'dark'
          ? 'bg-blue-900/50 text-blue-300 border-blue-700 hover:bg-blue-800'
          : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100';
      case 'minPrice':
      case 'maxPrice':
        return theme === 'dark'
          ? 'bg-green-900/50 text-green-300 border-green-700 hover:bg-green-800'
          : 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100';
      case 'sortOption':
        return theme === 'dark'
          ? 'bg-purple-900/50 text-purple-300 border-purple-700 hover:bg-purple-800'
          : 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100';
      default:
        return theme === 'dark'
          ? 'bg-gray-700 text-gray-300 border-gray-600 hover:bg-gray-600'
          : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200';
    }
  };

  const activeFilters = Object.entries(filters).filter(([key, value]) => value && value !== '');

  if (activeFilters.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2.5 mb-5">
      <span className={`text-sm font-medium self-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
        Active filters:
      </span>
      {activeFilters.map(([key, value]) => (
        <div
          key={key}
          className={`flex items-center px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 hover:scale-105 ${getChipStyle(key)}`}
        >
          <span>{getFilterLabel(key, value)}</span>
          <button
            onClick={() => onRemove(key)}
            className={`ml-2 p-0.5 rounded-full transition-colors ${
              theme === 'dark' ? 'hover:bg-white/20' : 'hover:bg-black/10'
            }`}
            aria-label={`Remove ${key} filter`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
