import React, { useState, useEffect, useContext, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "../axios.js";
import { AuthContext } from "../context/AuthContext.jsx";
import PostCard from "../components/PostCard.jsx";
import AddPost from "../components/AddPost.jsx";
import FeedSidebar from "../components/RightSidebar.jsx";
import { Sparkles, Users, Radio } from "lucide-react";

export default function Feed() {
  const { user } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [activeTab, setActiveTab] = useState("for-you");
  const observerRef = useRef(null);
  const loadMoreRef = useRef(null);

  const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)', accent: 'var(--accent-primary)' };

  const tabs = [
    { id: "for-you", label: "For You", icon: Sparkles },
    { id: "following", label: "Following", icon: Users },
    { id: "live", label: "Live", icon: Radio },
  ];

  const fetchPosts = useCallback(async (pageNum = 1, isLoadMore = false) => {
    if (isLoadMore) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      let response;
      try {
        response = await axios.get(`/api/posts?page=${pageNum}&limit=20`, {
          withCredentials: true
        });
      } catch (firstError) {
        try {
          response = await axios.get(`/api/feed?page=${pageNum}&limit=20`, {
            withCredentials: true
          });
        } catch (secondError) {
          if (user?._id) {
            response = await axios.get(`/api/users/${user._id}/posts?page=${pageNum}&limit=20`, {
              withCredentials: true
            });
          } else {
            throw firstError;
          }
        }
      }
      
      const newPosts = response.data.posts || response.data.data || response.data || [];
      
      if (isLoadMore) {
        setPosts((prev) => [...prev, ...newPosts]);
      } else {
        setPosts(newPosts);
      }
      
      setHasMore(newPosts.length === 20);
      setPage(pageNum);
    } catch (err) {
      console.error("Failed to fetch posts:", err);
      
      if (!isLoadMore) {
        setPosts([]);
        setError(null);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [user?._id]);

  useEffect(() => {
    fetchPosts(1);
  }, [activeTab]);

  // Infinite scroll observer
  useEffect(() => {
    if (loadingMore || !hasMore) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchPosts(page + 1, true);
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loadingMore, hasMore, page, fetchPosts]);

  const handleNewPost = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handleDeletePost = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  if (loading) {
    return (
      <div 
        className="flex items-center justify-center min-h-screen"
        style={{ backgroundColor: bgColors.primary }}
      >
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-10 h-10 border-2 border-gray-200 border-t-[var(--accent-primary)] rounded-full mx-auto"
          />
          <p className="mt-4" style={{ color: bgColors.muted }}>Loading feed...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen"
      style={{ backgroundColor: bgColors.primary }}
    >
      <div className="mx-auto flex max-w-[1240px] justify-center gap-8 px-0 xl:px-6">
        <section className="min-w-0 w-full max-w-[700px] flex-1">
      {/* Header */}
      <header 
        className="sticky top-0 backdrop-blur-xl z-10 border-b"
        style={{ 
          backgroundColor: "color-mix(in srgb, var(--bg-primary) 94%, transparent)",
          borderColor: bgColors.border
        }}
      >
        <div className="px-5 py-4">
          <h1 className="text-2xl font-display font-semibold" style={{ color: bgColors.text }}>Home</h1>
        </div>
        
        {/* Tabs */}
        <div className="flex">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-4 relative transition-colors ${
                  isActive ? '' : 'hover:bg-[var(--bg-secondary)]'
                }`}
                style={{ color: isActive ? bgColors.accent : bgColors.muted }}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium hidden sm:block">{tab.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="feedTabIndicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent-primary)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Compose Post */}
      {user && (
        <div 
          className="border-b px-5 py-5"
          style={{ borderColor: bgColors.border, backgroundColor: bgColors.primary }}
        >
          <AddPost onNewPost={handleNewPost} />
        </div>
      )}

      {/* Feed */}
      <div className="pb-4">
        <AnimatePresence mode="popLayout">
          {posts.map((post, index) => (
            <motion.div
              key={post._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <PostCard post={post} onDelete={handleDeletePost} />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading indicator for infinite scroll */}
        {hasMore && (
          <div 
            ref={loadMoreRef}
            className="flex items-center justify-center py-4"
          >
            {loadingMore && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-6 h-6 border-2 border-gray-200 border-t-[var(--accent-primary)] rounded-full"
              />
            )}
          </div>
        )}

        {/* End of feed message */}
        {!hasMore && posts.length > 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-8"
          >
            <p style={{ color: bgColors.muted }}>You've reached the end</p>
            <p className="text-sm mt-1" style={{ color: bgColors.muted }}>Time to explore more!</p>
          </motion.div>
        )}

        {/* Empty state */}
        {posts.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <div className="w-16 h-16 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8" style={{ color: bgColors.accent }} />
            </div>
            <p className="text-lg font-medium" style={{ color: bgColors.text }}>No posts for now</p>
            <p className="text-sm mt-1" style={{ color: bgColors.muted }}>Be the first to share something!</p>
          </motion.div>
        )}
      </div>
        </section>
        <FeedSidebar />
      </div>
    </div>
  );
}
