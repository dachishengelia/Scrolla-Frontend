import React, { useContext, useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
import { CartContext } from "../context/CartContext.jsx";
import { ThemeContext } from "../context/ThemeContext.jsx";
import { Menu, X, Sun, Moon } from "lucide-react";
import BackButton from "./BackButton";
import logo from "../context/Untitled design.png";

export default function Navbar({ favoritesCount }) {
   const { user, loading, signOut } = useContext(AuthContext);
   const { cart } = useContext(CartContext);
   const { theme, toggleTheme } = useContext(ThemeContext);
   const navigate = useNavigate();
   const location = useLocation();
   const [isMenuOpen, setIsMenuOpen] = useState(false);


  if (loading) return null;


  const role = typeof user?.role === "string" ? user.role.toLowerCase() : "";


  let homePath = "/";
  switch (role) {
    case "admin":
      homePath = "/";
      break;
    case "seller":
      homePath = "/";
      break;
    case "buyer":
      homePath = "/";
      break;
    default:
      homePath = "/";
  }

  return (
    <header className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-b border-gray-700/50 shadow-2xl sticky top-0 z-20 transition-all duration-300 backdrop-blur-xl bg-opacity-95">
      <div className="max-w-7xl mx-auto flex items-center justify-between py-6 px-6 md:px-8 relative">
        {/* Back Button - positioned absolutely to not affect layout */}
        {location.pathname !== "/" && <BackButton className="absolute left-0 top-1/2 -translate-y-1/2 z-10" />}
        {/* Logo */}
        <div className="flex items-center gap-4">
          <img
            src={logo}
            alt="Scrolla"
            className="w-12 h-12 object-contain transition-transform hover:scale-110 shadow-lg rounded-lg"
          />
        </div>


        {/* Right side */}
        <div className="flex items-center gap-3">
          {user && (
            <button
              onClick={() => navigate("/profile")}
              className="p-3 rounded-lg transition-all duration-200 hover:scale-110 min-w-[44px] min-h-[44px] touch-manipulation"
              title="Profile"
            >
              <img
                src={user.avatar || "https://via.placeholder.com/32x32/cccccc/000000?text=U"}
                alt="Profile"
                className="w-7 h-7 rounded-lg object-cover"
              />
            </button>
          )}

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-3 rounded-lg transition-all duration-200 hover:scale-110 min-w-[44px] min-h-[44px] touch-manipulation"
            title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {user ? (
            /* Hamburger Menu Button */
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-4 rounded-xl bg-gradient-to-br from-pink-500/20 via-purple-500/20 to-blue-500/20 hover:from-pink-500/30 hover:via-purple-500/30 hover:to-blue-500/30 border border-purple-500/30 transition-all duration-300 hover:scale-110 hover:rotate-12 shadow-lg hover:shadow-purple-500/25 backdrop-blur-sm min-w-[44px] min-h-[44px] touch-manipulation"
              title="Menu"
            >
              <div className="relative w-5 h-5">
                <Menu
                  size={20}
                  className={`absolute inset-0 transition-all duration-300 ${isMenuOpen ? 'opacity-0 rotate-180 scale-75' : 'opacity-100 rotate-0 scale-100'}`}
                />
                <X
                  size={20}
                  className={`absolute inset-0 transition-all duration-300 ${isMenuOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-180 scale-75'}`}
                />
              </div>
            </button>
          ) : (
            /* Login Button */
            <button
              onClick={() => navigate("/log-in")}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold hover:from-indigo-600 hover:to-purple-600 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
              title="Log In"
            >
              Log In
            </button>
          )}
        </div>
      </div>

      {/* Navigation Menu */}
      <div className={`absolute top-full left-0 right-0 border-b border-gray-700/50 shadow-2xl z-50 bg-gradient-to-b from-gray-900/95 via-gray-800/95 to-gray-900/95 backdrop-blur-xl transition-all duration-500 ease-in-out ${
        isMenuOpen
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 -translate-y-4 pointer-events-none'
      }`}>
          <nav className={`grid ${user ? 'grid-cols-2' : 'grid-cols-1'} gap-8 py-8 px-6 text-white max-w-6xl mx-auto`}>
            {/* Shop Column */}
            {user && (
              <div className="flex flex-col">
                <h3 className="text-sm font-bold text-transparent bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text mb-6 uppercase tracking-wider text-center">Shop</h3>
                <div className="space-y-4">
                  <Link
                    to="/explore"
                    onClick={() => setIsMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-3 text-sm font-semibold text-white hover:text-white transition-all duration-300 px-4 py-4 rounded-xl bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-blue-500/20 border border-purple-500/30 hover:from-purple-500/30 hover:via-pink-500/30 hover:to-blue-500/30 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/25 group backdrop-blur-sm"
                  >
                    <span className="text-lg group-hover:rotate-12 transition-transform duration-300">🛍️</span>
                    <span>Marketplace</span>
                  </Link>
                  <button
                    onClick={() => navigate("/cv-marketplace")}
                    className="w-full flex items-center justify-center gap-3 text-sm font-semibold text-white hover:text-white transition-all duration-300 px-4 py-4 rounded-xl bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-teal-500/20 border border-blue-500/30 hover:from-blue-500/30 hover:via-cyan-500/30 hover:to-teal-500/30 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/25 group backdrop-blur-sm"
                  >
                    <span className="text-lg group-hover:rotate-12 transition-transform duration-300">👥</span>
                    <span>CV Market</span>
                  </button>
                  <Link
                    to="/favorites"
                    className="w-full flex items-center justify-center gap-3 text-sm font-semibold hover:text-white transition-all duration-300 px-4 py-4 rounded-xl bg-gradient-to-r from-red-500/20 via-pink-500/20 to-rose-500/20 border border-red-500/30 hover:from-red-500/30 hover:via-pink-500/30 hover:to-rose-500/30 hover:scale-105 hover:shadow-lg hover:shadow-red-500/25 group relative backdrop-blur-sm"
                  >
                    <span className="text-lg group-hover:scale-125 transition-transform duration-300">❤️</span>
                    <span>Favorites</span>
                    {favoritesCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
                        {favoritesCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/cart"
                    className="w-full flex items-center justify-center gap-3 text-sm font-semibold hover:text-white transition-all duration-300 px-4 py-4 rounded-xl bg-gradient-to-r from-green-500/20 via-emerald-500/20 to-teal-500/20 border border-green-500/30 hover:from-green-500/30 hover:via-emerald-500/30 hover:to-teal-500/30 hover:scale-105 hover:shadow-lg hover:shadow-green-500/25 group relative backdrop-blur-sm"
                  >
                    <span className="text-lg group-hover:scale-125 transition-transform duration-300">🛒</span>
                    <span>Cart</span>
                    {cart.length > 0 && (
                      <span className="bg-gradient-to-r from-green-500 to-blue-500 text-white text-xs px-2 py-1 rounded-full absolute -top-1 -right-1 shadow-lg">
                        {cart.length}
                      </span>
                    )}
                  </Link>
                </div>
              </div>
            )}

            {/* Account Column */}
            {user ? (
              <div className="flex flex-col">
                <h3 className="text-sm font-bold text-transparent bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text mb-6 uppercase tracking-wider text-center">Account</h3>
                <div className="space-y-4">
                  <button
                    onClick={() => navigate("/add-cv")}
                    className="w-full flex items-center justify-center gap-3 text-sm font-semibold text-white hover:text-white transition-all duration-300 px-4 py-4 rounded-xl bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20 border border-indigo-500/30 hover:from-indigo-500/30 hover:via-purple-500/30 hover:to-pink-500/30 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 group backdrop-blur-sm"
                  >
                    <span className="text-lg group-hover:rotate-12 transition-transform duration-300">📄</span>
                    <span>Add CV</span>
                  </button>
                  {role === "seller" && (
                    <>
                      <button
                        onClick={() => navigate("/your-products")}
                        className="w-full flex items-center justify-center gap-3 text-sm font-semibold text-white hover:text-white transition-all duration-300 px-4 py-4 rounded-xl bg-gradient-to-r from-orange-500/20 via-amber-500/20 to-yellow-500/20 border border-orange-500/30 hover:from-orange-500/30 hover:via-amber-500/30 hover:to-yellow-500/30 hover:scale-105 hover:shadow-lg hover:shadow-orange-500/25 group backdrop-blur-sm"
                      >
                        <span className="text-lg group-hover:rotate-12 transition-transform duration-300">📦</span>
                        <span>Your Products</span>
                      </button>
                      <button
                        onClick={() => navigate("/add-product")}
                        className="w-full flex items-center justify-center gap-3 text-sm font-semibold text-white hover:text-white transition-all duration-300 px-4 py-4 rounded-xl bg-gradient-to-r from-emerald-500/20 via-green-500/20 to-teal-500/20 border border-emerald-500/30 hover:from-emerald-500/30 hover:via-green-500/30 hover:to-teal-500/30 hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/25 group backdrop-blur-sm"
                      >
                        <span className="text-lg group-hover:rotate-12 transition-transform duration-300">➕</span>
                        <span>Add Product</span>
                      </button>
                    </>
                  )}
                  {role === "admin" && (
                    <button
                      onClick={() => navigate("/admin")}
                      className="w-full flex items-center justify-center gap-3 text-sm font-semibold text-white hover:text-white transition-all duration-300 px-4 py-4 rounded-xl bg-gradient-to-r from-gray-500/20 via-slate-500/20 to-zinc-500/20 border border-gray-500/30 hover:from-gray-500/30 hover:via-slate-500/30 hover:to-zinc-500/30 hover:scale-105 hover:shadow-lg hover:shadow-gray-500/25 group backdrop-blur-sm"
                    >
                      <span className="text-lg group-hover:rotate-12 transition-transform duration-300">⚙️</span>
                      <span>Control Panel</span>
                    </button>
                  )}
                  <button
                    onClick={signOut}
                    className="w-full flex items-center justify-center gap-3 text-sm font-semibold text-white hover:text-white transition-all duration-300 px-4 py-4 rounded-xl bg-gradient-to-r from-red-500/20 via-rose-500/20 to-pink-500/20 border border-red-500/30 hover:from-red-500/30 hover:via-rose-500/30 hover:to-pink-500/30 hover:scale-105 hover:shadow-lg hover:shadow-red-500/25 group backdrop-blur-sm"
                  >
                    <span className="text-lg group-hover:rotate-12 transition-transform duration-300">🚪</span>
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col">
                <h3 className="text-sm font-bold text-transparent bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text mb-6 uppercase tracking-wider text-center">Account</h3>
                <Link
                  to="/log-in"
                  className="w-full flex items-center justify-center gap-3 text-sm font-semibold text-white bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20 px-4 py-4 rounded-xl hover:from-indigo-500/30 hover:via-purple-500/30 hover:to-pink-500/30 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 border border-purple-500/30 backdrop-blur-sm"
                >
                  <span className="text-lg">🔐</span>
                  <span>Log In / Sign Up</span>
                </Link>
              </div>
            )}
          </nav>

      </div>
    </header>
  );
}
