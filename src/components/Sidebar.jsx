import React, { useContext, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { AuthContext } from "../context/AuthContext.jsx";
import { ThemeContext } from "../context/ThemeContext.jsx";
import { 
  Home, 
  Hash, 
  Bell, 
  Mail, 
  User, 
  ImagePlus,
  LogOut,
  Settings,
  MoreHorizontal,
  X,
  Sun,
  Moon
} from "lucide-react";

export default function Sidebar() {
  const { user, signOut } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)', accent: 'var(--accent-primary)' };

  const navItems = [
    { icon: Home, label: "Home", path: "/" },
    { icon: Hash, label: "Explore", path: "/explore" },
    { icon: Bell, label: "Notifications", path: "/notifications" },
    { icon: Mail, label: "Messages", path: "/messages" },
    { icon: Settings, label: "Settings", path: "/settings" },
    ...(user ? [{ icon: User, label: "Profile", path: `/profile/${user._id}` }] : []),
  ];

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <div 
      className="w-16 md:w-64 h-screen fixed left-0 top-0 flex flex-col z-40 border-r"
      style={{ 
        backgroundColor: bgColors.primary,
        borderColor: bgColors.border
      }}
    >
      {/* Logo */}
      <div className="p-4">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-primary)] flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-[var(--accent-foreground)]" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <circle cx="12" cy="4" r="2" />
              <circle cx="20" cy="12" r="2" />
              <circle cx="12" cy="20" r="2" />
              <circle cx="4" cy="12" r="2" />
              <line x1="12" y1="7" x2="12" y2="9" />
              <line x1="17" y1="12" x2="15" y2="12" />
              <line x1="12" y1="15" x2="12" y2="17" />
              <line x1="7" y1="12" x2="9" y2="12" />
            </svg>
          </div>
          <span className="text-2xl font-display font-bold hidden lg:block" style={{ color: bgColors.text }}>
            SCROLLA
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-1 md:px-2 py-2">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`flex items-center gap-3 md:gap-4 px-2 md:px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden ${
                  isActive(item.path)
                    ? "font-semibold"
                    : "hover:text-opacity-80"
                }`}
                style={{ 
                  color: isActive(item.path) ? bgColors.accent : bgColors.muted,
                  backgroundColor: isActive(item.path) ? `${bgColors.accent}15` : 'transparent'
                }}
              >
                {/* Active indicator */}
                {isActive(item.path) && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[var(--accent-primary)] rounded-r-full"
                  />
                )}
                
                <motion.div
                  whileHover={{ scale: 1.1, x: 4 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative z-10"
                >
                  <item.icon className="w-6 h-6" />
                </motion.div>
                <span className="text-lg relative z-10 hidden md:block" style={{ color: isActive(item.path) ? bgColors.accent : bgColors.text }}>
                  {item.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Compose Post Button */}
      <div className="px-2 md:px-4 py-4">
        <motion.button
          onClick={() => navigate("/compose")}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="w-full py-3 px-2 md:px-4 bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-bold rounded-xl shadow-lg hover:opacity-90 transition-all duration-300 flex items-center justify-center gap-2"
        >
          <motion.div
            animate={{ rotate: [0, 90, 0] }}
            transition={{ duration: 0.3 }}
          >
            <ImagePlus className="w-5 h-5" />
          </motion.div>
          <span className="hidden md:inline">Post</span>
        </motion.button>
      </div>

      {/* User Card */}
      <div className="p-4">
        {user ? <div 
          onClick={() => navigate(`/profile/${user?._id}`)}
          className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 hover:scale-[1.02]"
          style={{ 
            backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'
          }}
        >
          <img
            src={user?.avatar || `https://via.placeholder.com/48/E8622A/ffffff?text=${user?.username?.[0]?.toUpperCase() || "U"}`}
            alt={user?.username}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-[var(--accent-primary)]"
          />
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate" style={{ color: bgColors.text }}>{user?.displayName || user?.username}</p>
            <p className="text-sm truncate" style={{ color: bgColors.muted }}>@{user?.username}</p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-1 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
            style={{ color: bgColors.muted }}
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div> : (
          <div className="flex flex-col gap-2 p-3">
            <Link to="/log-in" className="rounded-md border px-3 py-2 text-center text-sm font-medium" style={{ borderColor: bgColors.border, color: bgColors.text }}>Sign in</Link>
            <Link to="/sign-up" className="rounded-md px-3 py-2 text-center text-sm font-semibold" style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-foreground)' }}>Join Scrolla</Link>
          </div>
        )}

        {/* User Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-24 left-4 w-56 rounded-xl shadow-xl border z-50 overflow-hidden"
              style={{ 
                backgroundColor: bgColors.card,
                borderColor: bgColors.border
              }}
            >
              <button
                onClick={() => {
                  toggleTheme();
                  setIsMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:opacity-80 transition-opacity"
                style={{ color: bgColors.text }}
              >
                {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
              </button>
              <button
                onClick={() => {
                  navigate('/settings');
                  setIsMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:opacity-80 transition-opacity"
                style={{ color: bgColors.text }}
              >
                <Settings className="w-5 h-5" />
                <span>Settings</span>
              </button>
              <hr style={{ borderColor: bgColors.border }} />
              <button
                onClick={() => {
                  signOut();
                  setIsMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:opacity-80 transition-opacity"
              >
                <LogOut className="w-5 h-5" />
                <span>Log Out</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
