import React, { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext.jsx';
import { DollarSign, TrendingUp } from 'lucide-react';

export default function PriceRangeSlider({ minPrice, maxPrice, onMinChange, onMaxChange }) {
  const { theme } = useContext(ThemeContext);

  const handleMinChange = (e) => {
    const value = e.target.value;
    if (value === '' || /^\d+$/.test(value)) {
      onMinChange(value);
    }
  };

  const handleMaxChange = (e) => {
    const value = e.target.value;
    if (value === '' || /^\d+$/.test(value)) {
      onMaxChange(value);
    }
  };

  return (
    <div className="space-y-4">
      <label className={`flex items-center text-sm font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
        <TrendingUp className="w-4 h-4 mr-2 text-green-500" />
        Price Range (GEL)
      </label>
      <div className="flex items-center gap-3">
        <div className="flex-1 relative group">
          <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-green-500 transition-colors" />
          <input
            type="text"
            inputMode="numeric"
            placeholder="Min price"
            value={minPrice || ''}
            onChange={handleMinChange}
            className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-4 transition-all duration-300 shadow-sm group-hover:shadow-md ${
              theme === 'dark'
                ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-green-500 focus:ring-green-500/20'
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-green-500 focus:ring-green-500/20'
            } [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
          />
        </div>
        <span className={`font-semibold ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>—</span>
        <div className="flex-1 relative group">
          <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-green-500 transition-colors" />
          <input
            type="text"
            inputMode="numeric"
            placeholder="Max price"
            value={maxPrice || ''}
            onChange={handleMaxChange}
            className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-4 transition-all duration-300 shadow-sm group-hover:shadow-md ${
              theme === 'dark'
                ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400 focus:border-green-500 focus:ring-green-500/20'
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-green-500 focus:ring-green-500/20'
            } [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
          />
        </div>
      </div>
      {(minPrice || maxPrice) && (
        <div className={`flex items-center gap-2 text-sm font-medium p-3 rounded-lg border ${
          theme === 'dark'
            ? 'bg-green-900/20 text-green-400 border-green-800'
            : 'bg-green-50 text-green-700 border-green-200'
        }`}>
          <DollarSign className="w-4 h-4" />
          <span>
            {minPrice && maxPrice 
              ? `Price range: ${minPrice} - ${maxPrice} GEL`
              : minPrice 
                ? `From ${minPrice} GEL and up`
                : `Up to ${maxPrice} GEL`
            }
          </span>
        </div>
      )}
    </div>
  );
}
