import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Heart, Repeat, MessageCircle, UserPlus, AtSign, Bookmark, 
  Radio, X, Check, Filter
} from "lucide-react";
import axios from "../axios.js";

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");

  const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)', accent: 'var(--accent-primary)' };

  const filters = [
    { id: "all", label: "All" },
    { id: "mentions", label: "Mentions", icon: AtSign },
    { id: "likes", label: "Likes", icon: Heart },
    { id: "follows", label: "Follows", icon: UserPlus },
    { id: "reposts", label: "Reposts", icon: Repeat },
  ];

  // Mock notifications (empty by default - fetch from API in production)
  const mockNotifications = [];

  useEffect(() => {
    setNotifications(mockNotifications);
    setLoading(false);
  }, []);

  const getNotificationIcon = (type) => {
    switch (type) {
      case "like":
        return { icon: Heart, color: "#EC4899", bgColor: "bg-pink-500/10" };
      case "follow":
        return { icon: UserPlus, color: "#8B5CF6", bgColor: "bg-purple-500/10" };
      case "mention":
        return { icon: AtSign, color: "var(--accent-primary)", bgColor: "bg-[var(--accent-primary)]/10" };
      case "repost":
        return { icon: Repeat, color: "#10B981", bgColor: "bg-green-500/10" };
      case "bookmark":
        return { icon: Bookmark, color: "#EAB308", bgColor: "bg-yellow-500/10" };
      case "live":
        return { icon: Radio, color: "#EF4444", bgColor: "bg-red-500/10" };
      default:
        return { icon: Heart, color: "#EC4899", bgColor: "bg-pink-500/10" };
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "now";
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const filteredNotifications = activeFilter === "all" 
    ? notifications 
    : notifications.filter(n => {
        if (activeFilter === "likes") return n.type === "like";
        if (activeFilter === "mentions") return n.type === "mention";
        if (activeFilter === "follows") return n.type === "follow";
        if (activeFilter === "reposts") return n.type === "repost";
        return true;
      });

  const markAsRead = async (id) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
    // In production, make API call to mark as read
  };

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    // In production, make API call to mark all as read
  };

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
        <div className="px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-display font-bold" style={{ color: bgColors.text }}>Notifications</h1>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={markAllAsRead}
            className="text-sm font-medium px-3 py-1.5 rounded-lg"
            style={{ color: bgColors.accent }}
          >
            Mark all read
          </motion.button>
        </div>
        
        {/* Filter Pills */}
        <div className="flex gap-2 px-4 pb-3 overflow-x-auto scrollbar-hide">
          {filters.map((filter) => {
            const Icon = filter.icon;
            const isActive = activeFilter === filter.id;
            return (
              <motion.button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  isActive 
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)] shadow-md'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
                }`}
              >
                {Icon && <Icon className="w-4 h-4" />}
                {filter.label}
              </motion.button>
            );
          })}
        </div>
      </header>

      {/* Notifications List */}
      <div>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-[var(--accent-primary)] rounded-full animate-spin" />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="w-16 h-16 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8" style={{ color: bgColors.muted }} />
            </div>
            <p className="text-lg font-medium" style={{ color: bgColors.text }}>No notifications yet</p>
            <p className="text-sm mt-1" style={{ color: bgColors.muted }}>When someone interacts with you, you'll see it here</p>
          </motion.div>
        ) : (
          filteredNotifications.map((notification, index) => {
            const { icon: Icon, color, bgColor } = getNotificationIcon(notification.type);
            return (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => markAsRead(notification.id)}
                className={`p-4 border-b cursor-pointer transition-colors ${
                  !notification.read ? 'bg-[var(--bg-secondary)]' : ''
                }`}
                style={{ 
                  borderColor: bgColors.border,
                  backgroundColor: !notification.read ? 'color-mix(in srgb, var(--accent-primary) 8%, var(--bg-primary))' : 'transparent'
                }}
              >
                <div className="flex gap-3">
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-full ${bgColor} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-5 h-5" style={{ color }} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2">
                      <img
                        src={notification.user.avatar || `https://via.placeholder.com/40/E8622A/ffffff?text=${notification.user.displayName[0]}`}
                        alt={notification.user.displayName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <p className="text-sm" style={{ color: bgColors.text }}>
                          <span className="font-semibold">{notification.user.displayName}</span>{' '}
                          {notification.content}
                        </p>
                        {notification.postPreview && (
                          <p 
                            className="text-sm mt-1 italic truncate" 
                            style={{ color: bgColors.muted }}
                          >
                            "{notification.postPreview}"
                          </p>
                        )}
                        <p className="text-xs mt-1" style={{ color: bgColors.muted }}>
                          {formatTime(notification.createdAt)}
                        </p>
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 rounded-full bg-[var(--accent-primary)] flex-shrink-0 mt-2" />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
