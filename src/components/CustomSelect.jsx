import React, { useState, useRef, useEffect, useLayoutEffect, useContext } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, X } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext.jsx';

export default function CustomSelect({ options, value, onChange, placeholder = "Select...", searchable = true, className = "" }) {
   const { theme } = useContext(ThemeContext);
   const [isOpen, setIsOpen] = useState(false);
   const [search, setSearch] = useState('');
   const [dropdownStyle, setDropdownStyle] = useState({});
   const selectRef = useRef(null);
   const inputRef = useRef(null);

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(search.toLowerCase())
  );

  const selectedOption = options.find(option => option.value === value);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useLayoutEffect(() => {
    if (isOpen && selectRef.current) {
      const rect = selectRef.current.getBoundingClientRect();
      setDropdownStyle({
        position: 'fixed',
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
        zIndex: 9999,
      });
    }
  }, [isOpen]);

  const handleSelect = (option) => {
    onChange(option.value);
    setIsOpen(false);
    setSearch('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setSearch('');
  };

  return (
    <div ref={selectRef} className={`relative ${className}`}>
      <div
        className={`flex items-center justify-between p-3 border-2 rounded-xl cursor-pointer transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105 ${
          theme === 'dark'
            ? 'bg-gradient-to-r from-gray-800 to-gray-700 border-gray-600 text-white hover:from-gray-700 hover:to-gray-600'
            : 'bg-gradient-to-r from-white to-gray-50 border-gray-300 text-gray-900 hover:from-gray-50 hover:to-white'
        }`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="flex items-center">
          {selectedOption?.icon && <selectedOption.icon className="w-4 h-4 mr-2" />}
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <div className="flex items-center">
          {value && (
            <X
              className="w-4 h-4 mr-2 cursor-pointer hover:text-red-500"
              onClick={handleClear}
            />
          )}
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </div>

      {isOpen && createPortal(
        <div className={`border-2 rounded-xl shadow-2xl max-h-60 overflow-y-auto ${
          theme === 'dark'
            ? 'bg-gradient-to-b from-gray-800 to-gray-900 border-gray-600'
            : 'bg-gradient-to-b from-white to-gray-50 border-gray-300'
        }`} style={dropdownStyle}>
          {searchable && (
            <input
              ref={inputRef}
              type="text"
              placeholder="🔍 Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full p-3 border-b-2 outline-none rounded-t-xl ${
                theme === 'dark'
                  ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
              onClick={(e) => e.stopPropagation()}
            />
          )}
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <div
                key={option.value}
                className={`flex items-center p-3 cursor-pointer transition-all duration-300 hover:scale-105 ${
                  theme === 'dark'
                    ? 'hover:bg-gradient-to-r hover:from-purple-600/20 hover:to-pink-600/20 text-white'
                    : 'hover:bg-gradient-to-r hover:from-purple-100 hover:to-pink-100 text-gray-900'
                } ${value === option.value ? (theme === 'dark' ? 'bg-gradient-to-r from-purple-600/30 to-pink-600/30' : 'bg-gradient-to-r from-purple-200 to-pink-200') : ''}`}
                onClick={() => handleSelect(option)}
              >
                {option.icon && <option.icon className="w-5 h-5 mr-3" />}
                {option.label}
              </div>
            ))
          ) : (
            <div className={`p-3 text-center text-gray-500 ${theme === 'dark' ? 'text-gray-400' : ''}`}>
              😔 No options found
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}