import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import axiosInstance from "../axios.js";
import { AuthContext } from "../context/AuthContext.jsx";
import { ThemeContext } from "../context/ThemeContext.jsx";
import PostCard from "../components/PostCard.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  Link as LinkIcon,
  Image,
  Loader,
  Settings,
  MoreHorizontal,
  UserPlus,
  UserCheck,
  Share2,
  Camera,
  MessageCircle
} from "lucide-react";
import { toast } from "react-toastify";

export default function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)', accent: 'var(--accent-primary)', accentBlue: 'var(--accent-secondary)' };

  const requestedUserId = userId === "undefined" || userId === "null" ? null : userId;
  const targetUserId = requestedUserId || currentUser?._id || currentUser?.id;
  const isOwnProfile = currentUser?._id === targetUserId || currentUser?.id === targetUserId;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`/api/users/${targetUserId}/profile`, {
          withCredentials: true
        });
        setProfile(response.data.user || response.data);
        setIsFollowing(response.data.isFollowing || false);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    if (!targetUserId) {
      setError("Profile not found");
      setLoading(false);
      return;
    }

    fetchProfile();
  }, [targetUserId]);

  useEffect(() => {
    const fetchPosts = async (pageNum = 1) => {
      try {
        const response = await axiosInstance.get(`/api/users/${targetUserId}/posts?page=${pageNum}&limit=20`, {
          withCredentials: true
        });
        const data = response.data.posts || response.data.data || response.data || [];
        if (pageNum === 1) {
          setPosts(data);
        } else {
          setPosts((prev) => [...prev, ...data]);
        }
        setHasMore(data.length === 20);
        setPage(pageNum);
      } catch (err) {
        console.error("Failed to fetch posts:", err);
      }
    };

    if (profile) {
      fetchPosts();
    }
  }, [profile, targetUserId]);

  const handleFollow = async () => {
    if (!currentUser) {
      toast.error("Please log in to follow");
      return;
    }

    const previousFollowing = isFollowing;
    setIsFollowing(!previousFollowing);
    
    try {
      if (previousFollowing) {
        await axiosInstance.delete(`/api/users/${targetUserId}/follow`, {
          withCredentials: true
        });
        toast.success("Unfollowed");
      } else {
        await axiosInstance.post(`/api/users/${targetUserId}/follow`, {}, {
          withCredentials: true
        });
        toast.success("Following!");
      }
    } catch (err) {
      setIsFollowing(previousFollowing);
      toast.error(err.response?.data?.message || "Failed to follow");
    }
  };

  const handleDeletePost = (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    });
  };

  if (loading) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: bgColors.primary }}
      >
        <div className="w-8 h-8 border-2 border-gray-200 border-t-[var(--accent-primary)] rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div 
        className="min-h-screen flex flex-col items-center justify-center"
        style={{ backgroundColor: bgColors.primary }}
      >
        <p className="text-xl mb-4" style={{ color: bgColors.text }}>{error || "Profile not found"}</p>
        <Link to="/" className="font-medium" style={{ color: bgColors.accent }}>
          Back to Home
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: "posts", label: "Posts" },
    { id: "replies", label: "Replies" },
    { id: "media", label: "Media" },
    { id: "likes", label: "Likes" },
  ];

  return (
    <div 
      className="min-h-screen"
      style={{ backgroundColor: bgColors.primary }}
    >
      {/* Header */}
      <header 
        className="sticky top-0 backdrop-blur-xl z-10 border-b"
        style={{ 
          backgroundColor: theme === 'dark' ? 'rgba(13, 13, 15, 0.8)' : 'rgba(250, 249, 246, 0.8)',
          borderColor: bgColors.border
        }}
      >
        <div className="flex items-center gap-4 px-4 py-3">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(-1)}
            className="p-2 rounded-full hover:bg-[var(--bg-secondary)] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" style={{ color: bgColors.text }} />
          </motion.button>
          <div>
            <h1 className="text-xl font-display font-bold" style={{ color: bgColors.text }}>
              {profile.displayName || profile.username}
            </h1>
            <p className="text-sm" style={{ color: bgColors.muted }}>{posts.length} posts</p>
          </div>
        </div>
      </header>

      {/* Profile Header */}
      <div className="relative">
        {/* Banner */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="h-48"
          style={{ background: 'linear-gradient(90deg, color-mix(in srgb, var(--accent-primary) 25%, transparent), color-mix(in srgb, var(--accent-secondary) 25%, transparent))' }}
        >
          {isOwnProfile && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/30 cursor-pointer">
              <Camera className="w-8 h-8 text-white" />
            </div>
          )}
        </motion.div>
        
        {/* Avatar and Actions */}
        <div className="px-4 relative">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="absolute -top-16 left-4"
          >
            <div className="relative">
              <img
                src={profile.avatar || `https://via.placeholder.com/120/E8622A/ffffff?text=${profile.username?.[0]?.toUpperCase() || "U"}`}
                alt={profile.username}
                className="w-28 h-28 rounded-full border-4 object-cover"
                style={{ 
                  borderColor: bgColors.primary,
                  backgroundColor: bgColors.card
                }}
              />
              {isOwnProfile && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 rounded-full bg-black/50 cursor-pointer transition-opacity">
                  <Camera className="w-6 h-6 text-white" />
                </div>
              )}
            </div>
          </motion.div>
          
          <div className="flex justify-end pt-4 pb-4">
            {isOwnProfile ? (
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 rounded-full border"
                  style={{ 
                    borderColor: bgColors.border,
                    color: bgColors.text
                  }}
                >
                  <Share2 className="w-5 h-5" />
                </motion.button>
                <Link
                  to="/settings"
                >
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 rounded-full border font-medium"
                    style={{ 
                      borderColor: bgColors.border,
                      color: bgColors.text
                    }}
                  >
                    <Settings className="w-5 h-5" />
                  </motion.button>
                </Link>
              </div>
            ) : (
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate(`/messages/${targetUserId}`)}
                  className="p-2 rounded-full border"
                  style={{ 
                    borderColor: bgColors.border,
                    color: bgColors.text
                  }}
                >
                  <MessageCircle className="w-5 h-5" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 rounded-full border"
                  style={{ 
                    borderColor: bgColors.border,
                    color: bgColors.text
                  }}
                >
                  <MoreHorizontal className="w-5 h-5" />
                </motion.button>
                <motion.button
                  onClick={handleFollow}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-6 py-2 rounded-full font-semibold transition-all flex items-center gap-2 ${
                    isFollowing
                      ? 'border'
                      : 'bg-[var(--accent-primary)] text-[var(--accent-foreground)] shadow-lg'
                  }`}
                  style={{ 
                    borderColor: isFollowing ? bgColors.border : 'transparent',
                    color: isFollowing ? bgColors.text : 'white'
                  }}
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="w-5 h-5" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" />
                      Follow
                    </>
                  )}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 rounded-full font-semibold bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                >
                  Message
                </motion.button>
              </div>
            )}
          </div>
        </div>

        {/* Profile Info */}
        <div className="px-4 pb-4">
          <h1 className="text-2xl font-display font-bold" style={{ color: bgColors.text }}>
            {profile.displayName || profile.username}
          </h1>
          <p className="text-base" style={{ color: bgColors.muted }}>@{profile.username}</p>
          
          {profile.pronouns && (
            <span 
              className="inline-block mt-2 px-2 py-0.5 rounded-full text-xs"
              style={{ backgroundColor: bgColors.secondary, color: bgColors.muted }}
            >
              {profile.pronouns}
            </span>
          )}
          
          {profile.bio && (
            <p className="mt-3 leading-relaxed" style={{ color: bgColors.text }}>
              {profile.bio}
            </p>
          )}
          
          <div className="flex flex-wrap items-center gap-4 mt-4 text-sm" style={{ color: bgColors.muted }}>
            {profile.location && (
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>{profile.location}</span>
              </div>
            )}
            {profile.website && (
              <div className="flex items-center gap-1">
                <LinkIcon className="w-4 h-4" />
                <a 
                  href={profile.website} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:underline"
                  style={{ color: bgColors.accent }}
                >
                  {profile.website.replace(/^https?:\/\//, '')}
                </a>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>Joined {formatDate(profile.createdAt)}</span>
            </div>
          </div>
          
          <div className="flex gap-6 mt-4">
            <Link to={`/profile/${targetUserId || currentUser?._id}/followers`} className="hover:underline">
              <span className="font-bold" style={{ color: bgColors.text }}>{profile.followersCount || 0}</span>
              <span className="ml-1" style={{ color: bgColors.muted }}>Followers</span>
            </Link>
            <Link to={`/profile/${targetUserId || currentUser?._id}/following`} className="hover:underline">
              <span className="font-bold" style={{ color: bgColors.text }}>{profile.followingCount || 0}</span>
              <span className="ml-1" style={{ color: bgColors.muted }}>Following</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b" style={{ borderColor: bgColors.border }}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              whileHover={{ backgroundColor: 'rgba(232, 98, 42, 0.05)' }}
              whileTap={{ scale: 0.98 }}
              className={`flex-1 py-4 text-sm font-medium transition-colors relative ${
                isActive ? '' : ''
              }`}
              style={{ 
                color: isActive ? bgColors.accent : bgColors.muted,
              }}
            >
              {tab.label}
              {isActive && (
                <motion.div
                  layoutId="profileTabIndicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent-primary)]"
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Content */}
      <div>
        {activeTab === "posts" && (
          posts.length > 0 ? (
            posts.map((post, index) => (
              <motion.div
                key={post._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <PostCard post={post} onDelete={handleDeletePost} />
              </motion.div>
            ))
          ) : (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mx-auto mb-4">
                <Image className="w-8 h-8" style={{ color: bgColors.muted }} />
              </div>
              <p className="text-lg font-medium" style={{ color: bgColors.text }}>No posts yet</p>
              {isOwnProfile && (
                <Link to="/compose" className="inline-block mt-2 font-medium" style={{ color: bgColors.accent }}>
                  Create your first post
                </Link>
              )}
            </div>
          )
        )}
        
        {activeTab === "replies" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16"
          >
            <p style={{ color: bgColors.muted }}>No replies yet</p>
          </motion.div>
        )}
        
        {activeTab === "media" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16"
          >
            <p style={{ color: bgColors.muted }}>No media yet</p>
          </motion.div>
        )}
        
        {activeTab === "likes" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16"
          >
            <p style={{ color: bgColors.muted }}>No liked posts yet</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
