import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, TrendingUp, Users, Image as ImageIcon, FileText, 
  Hash, X, Clock, ArrowUpRight
} from "lucide-react";
import axios from "../axios.js";

export default function Explore() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "trending");
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)', accent: 'var(--accent-primary)', accentBlue: 'var(--accent-secondary)' };

  const tabs = [
    { id: "trending", label: "Trending", icon: TrendingUp },
    { id: "people", label: "People", icon: Users },
    { id: "posts", label: "Posts", icon: FileText },
    { id: "media", label: "Media", icon: ImageIcon },
    { id: "news", label: "News", icon: Hash },
  ];

  // Placeholder data (in production, fetch from API)
  const mockTrending = [];

  const mockUsers = [];

  useEffect(() => {
    setTrendingTopics(mockTrending);
    setSuggestedUsers(mockUsers);
    setLoading(false);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  // Search suggestions (empty by default)
  const searchSuggestions = [];

  return (
    <div 
      className="min-h-screen"
      style={{ backgroundColor: bgColors.primary }}
    >
      {/* Header */}
      <header 
        className="sticky top-0 backdrop-blur-xl z-10 border-b"
        style={{ 
          backgroundColor: bgColors.primary,
          borderColor: bgColors.border
        }}
      >
        <div className="p-4">
          <h1 className="text-2xl font-display font-bold" style={{ color: bgColors.text }}>Explore</h1>
        </div>
      </header>

      <div className="p-4">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: bgColors.muted }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search people, topics, moments..."
              className="w-full pl-12 pr-4 py-4 rounded-2xl text-lg border focus:outline-none focus:border-[var(--accent-primary)] transition-all"
              style={{ 
                backgroundColor: bgColors.secondary,
                color: bgColors.text,
                borderColor: bgColors.border
              }}
            />
          </div>
        </form>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium whitespace-nowrap transition-all ${
                  isActive 
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)] shadow-lg'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </motion.button>
            );
          })}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === "trending" && (
            <motion.div
              key="trending"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {trendingTopics.length > 0 ? trendingTopics.map((topic, index) => (
                <motion.div
                  key={topic.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="relative rounded-2xl overflow-hidden cursor-pointer group"
                  onClick={() => navigate(`/explore?hashtag=${topic.hashtag.slice(1)}`)}
                >
                  {/* Gradient Background */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${topic.color} opacity-80 group-hover:opacity-90 transition-opacity`} />
                  
                  {/* Content */}
                  <div className="relative p-6 min-h-[180px] flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <span className="text-white/80 text-sm font-mono">#{index + 1}</span>
                      <ArrowUpRight className="w-5 h-5 text-white/60" />
                    </div>
                    
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">{topic.hashtag}</h3>
                      <p className="text-white/70 text-sm">{topic.posts} posts</p>
                    </div>
                  </div>
                </motion.div>
              )) : (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="col-span-full flex flex-col items-center justify-center py-12"
                >
                  <TrendingUp className="w-12 h-12 mx-auto mb-4" style={{ color: bgColors.muted }} />
                  <p style={{ color: bgColors.muted }}>No posts for now</p>
                </motion.div>
              )}
            </motion.div>
          )}

          {activeTab === "people" && (
            <motion.div
              key="people"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {suggestedUsers.length > 0 ? suggestedUsers.map((user, index) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 rounded-2xl border"
                  style={{ 
                    backgroundColor: bgColors.card,
                    borderColor: bgColors.border
                  }}
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={user.avatar || `https://via.placeholder.com/56/E8622A/ffffff?text=${user.displayName[0]}`}
                      alt={user.displayName}
                      className="w-14 h-14 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold truncate" style={{ color: bgColors.text }}>{user.displayName}</h3>
                      <p className="text-sm truncate" style={{ color: bgColors.muted }}>@{user.username}</p>
                      <p className="text-xs mt-1 truncate" style={{ color: bgColors.muted }}>{user.bio}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-sm" style={{ color: bgColors.muted }}>
                      <span className="font-semibold" style={{ color: bgColors.text }}>{user.followers}</span> followers
                    </span>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-4 py-1.5 bg-[var(--accent-primary)] text-[var(--accent-foreground)] rounded-full text-sm font-medium"
                    >
                      Follow
                    </motion.button>
                  </div>
                </motion.div>
              )) : (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="col-span-full flex flex-col items-center justify-center py-12"
                >
                  <Users className="w-12 h-12 mx-auto mb-4" style={{ color: bgColors.muted }} />
                  <p style={{ color: bgColors.muted }}>No suggestions for now</p>
                </motion.div>
              )}
            </motion.div>
          )}

          {activeTab === "posts" && (
            <motion.div
              key="posts"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-12"
            >
              <FileText className="w-12 h-12 mx-auto mb-4" style={{ color: bgColors.muted }} />
              <p style={{ color: bgColors.muted }}>Search for posts to see results</p>
            </motion.div>
          )}

          {activeTab === "media" && (
            <motion.div
              key="media"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-12"
            >
              <ImageIcon className="w-12 h-12 mx-auto mb-4" style={{ color: bgColors.muted }} />
              <p style={{ color: bgColors.muted }}>Search for media to see results</p>
            </motion.div>
          )}

          {activeTab === "news" && (
            <motion.div
              key="news"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-12"
            >
              <Hash className="w-12 h-12 mx-auto mb-4" style={{ color: bgColors.muted }} />
              <p style={{ color: bgColors.muted }}>Latest news coming soon</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
