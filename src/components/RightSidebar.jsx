import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeContext } from "../context/ThemeContext.jsx";
import { 
  TrendingUp, 
  UserPlus, 
  X,
  ChevronRight,
  Mic,
  ArrowRight
} from "lucide-react";
import axios from "../axios.js";

export default function RightSidebar() {
  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(true);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [followingIds, setFollowingIds] = useState([]);

  const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)', accent: 'var(--accent-primary)', accentBlue: 'var(--accent-secondary)' };

  // Trending topics from API (empty by default until loaded)
  const trendingTopics = [];

  const handleFollow = async (userId) => {
    try {
      await axios.post(`/api/users/${userId}/follow`, {}, { withCredentials: true });
      setFollowingIds(prev => [...prev, userId]);
    } catch (err) {
      console.error('Failed to follow user:', err);
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <motion.button
        onClick={() => setIsExpanded(!isExpanded)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-50 p-2 rounded-l-lg shadow-lg border border-r-0"
        style={{ 
          backgroundColor: bgColors.card,
          borderColor: bgColors.border,
          color: bgColors.text
        }}
      >
        <motion.div
          animate={{ rotate: isExpanded ? 0 : 180 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <ChevronRight className="w-4 h-4" />
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {isExpanded && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="w-80 h-screen fixed right-0 top-0 overflow-hidden border-l"
            style={{ 
              backgroundColor: bgColors.primary,
              borderColor: bgColors.border
            }}
          >
            <div className="p-4 space-y-4 h-full overflow-y-auto">
              {/* Search Bar */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search SCROLLA..."
                  className="w-full px-4 py-3 rounded-xl text-sm"
                  style={{ 
                    backgroundColor: bgColors.secondary,
                    color: bgColors.text,
                    border: `1px solid ${bgColors.border}`
                  }}
                  onFocus={() => navigate('/explore')}
                />
              </div>

              {/* Trending Now */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl p-4"
                style={{ 
                  backgroundColor: bgColors.card,
                  border: `1px solid ${bgColors.border}`
                }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5" style={{ color: bgColors.accent }} />
                  <h3 className="font-bold text-lg" style={{ color: bgColors.text }}>Trending Now</h3>
                </div>
                
                <div className="space-y-3">
                  {trendingTopics.length > 0 ? trendingTopics.map((topic, index) => (
                    <motion.div
                      key={topic.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-center justify-between cursor-pointer group"
                      onClick={() => navigate(`/explore?hashtag=${topic.hashtag.slice(1)}`)}
                    >
                      <div>
                        <p className="text-sm font-medium group-hover:text-[var(--accent-primary)] transition-colors" style={{ color: bgColors.text }}>
                          {topic.hashtag}
                        </p>
                        <p className="text-xs" style={{ color: bgColors.muted }}>{topic.posts} posts</p>
                      </div>
                      <span className={`text-xs ${topic.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                        {topic.trend === 'up' ? '↑' : '↓'}
                      </span>
                    </motion.div>
                  )) : (
                    <p className="text-sm text-center py-4" style={{ color: bgColors.muted }}>
                      No posts for now
                    </p>
                  )}
                </div>

                <button 
                  className="w-full mt-4 text-sm font-medium py-2 rounded-xl transition-colors"
                  style={{ color: bgColors.accent }}
                  onClick={() => navigate('/explore')}
                >
                  Show more
                </button>
              </motion.div>

              {/* Who to Follow */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="rounded-2xl p-4"
                style={{ 
                  backgroundColor: bgColors.card,
                  border: `1px solid ${bgColors.border}`
                }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <UserPlus className="w-5 h-5" style={{ color: bgColors.accentBlue }} />
                  <h3 className="font-bold text-lg" style={{ color: bgColors.text }}>Who to Follow</h3>
                </div>
                
                <div className="space-y-3">
                  <p className="text-sm text-center py-4" style={{ color: bgColors.muted }}>
                    No suggestions for now
                  </p>
                </div>

                <button 
                  className="w-full mt-4 text-sm font-medium py-2 rounded-xl transition-colors flex items-center justify-center gap-1"
                  style={{ color: bgColors.accent }}
                  onClick={() => navigate('/explore?tab=people')}
                >
                  Explore more <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>

              {/* Footer Links */}
              <div className="pt-4 pb-8">
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs" style={{ color: bgColors.muted }}>
                  <Link to="/about" className="hover:underline">About</Link>
                  <Link to="/help" className="hover:underline">Help</Link>
                  <Link to="/privacy" className="hover:underline">Privacy</Link>
                  <Link to="/terms" className="hover:underline">Terms</Link>
                  <Link to="/cookies" className="hover:underline">Cookies</Link>
                </div>
                <p className="text-xs mt-2" style={{ color: bgColors.muted }}>© 2026 SCROLLA</p>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
