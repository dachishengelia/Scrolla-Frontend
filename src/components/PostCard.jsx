import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "../axios.js";
import { AuthContext } from "../context/AuthContext.jsx";
import { 
  Heart, 
  MessageCircle, 
  Share, 
  MoreHorizontal,
  Image as ImageIcon,
  Repeat,
  Bookmark,
  BookmarkCheck,
  Trash2,
  Link2
} from "lucide-react";
import { toast } from "react-toastify";

export default function PostCard({ post, onDelete, onUpdate }) {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [liked, setLiked] = useState(post.likedByCurrentUser || false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount || 0);
  const [bookmarked, setBookmarked] = useState(post.bookmarkedByCurrentUser || false);
  const [reposted, setReposted] = useState(post.repostedByCurrentUser || false);
  const [repostsCount, setRepostsCount] = useState(post.repostsCount || 0);
  const [showMenu, setShowMenu] = useState(false);
  const [isHeartBurst, setIsHeartBurst] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);

  const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)', accent: 'var(--accent-primary)', accentBlue: 'var(--accent-secondary)' };

  const handleLike = async () => {
    if (!user) {
      toast.error("Please log in to like posts");
      return;
    }

    const previousLiked = liked;
    const previousCount = likesCount;
    
    // Optimistic update with heart burst animation
    setLiked(!previousLiked);
    setLikesCount(previousCount + (previousLiked ? -1 : 1));
    
    if (!previousLiked) {
      setIsHeartBurst(true);
      setTimeout(() => setIsHeartBurst(false), 300);
    }

    try {
      await axios.post(`/api/posts/${post._id}/like`, {}, { withCredentials: true });
    } catch (err) {
      // Revert on error
      setLiked(previousLiked);
      setLikesCount(previousCount);
      toast.error("Failed to like post");
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      toast.error("Please log in to bookmark posts");
      return;
    }

    const previousBookmarked = bookmarked;
    setBookmarked(!previousBookmarked);

    try {
      if (previousBookmarked) {
        // If already bookmarked, remove bookmark
        await axios.delete(`/api/posts/${post._id}/bookmark`, { withCredentials: true });
        toast.success("Removed from bookmarks");
      } else {
        // If not bookmarked, add bookmark
        await axios.post(`/api/posts/${post._id}/bookmark`, {}, { withCredentials: true });
        toast.success("Saved to Bookmarks");
      }
    } catch (err) {
      setBookmarked(previousBookmarked);
      // Check if it's an "already bookmarked" error
      const errorMessage = err.response?.data?.message || err.response?.data?.error || "";
      if (errorMessage.includes("Already")) {
        toast.info("Already bookmarked");
      } else {
        toast.error("Failed to bookmark post");
      }
    }
  };

  const handleRepost = async () => {
    if (!user) {
      toast.error("Please log in to repost");
      return;
    }

    const previousReposted = reposted;
    const previousCount = repostsCount;
    
    // Optimistic update
    setReposted(!previousReposted);
    setRepostsCount(previousCount + (previousReposted ? -1 : 1));

    try {
      if (previousReposted) {
        // If already reposted, delete the repost
        await axios.delete(`/api/posts/${post._id}/repost`, { withCredentials: true });
        toast.success("Removed repost");
      } else {
        // If not reposted, create a new repost
        await axios.post(`/api/posts/${post._id}/repost`, {}, { withCredentials: true });
        toast.success("Reposted!");
      }
    } catch (err) {
      // Revert on error
      setReposted(previousReposted);
      setRepostsCount(previousCount);
      
      // Check if it's an "already reposted" error
      const errorMessage = err.response?.data?.message || err.response?.data?.error || "";
      if (errorMessage.includes("Already reposted")) {
        toast.info("Already reposted");
      } else {
        toast.error("Failed to repost");
      }
    }
  };

  const handleComment = () => {
    navigate(`/post/${post._id}`);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/post/${post._id}`);
    toast.success("Link copied to clipboard");
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    
    try {
      await axios.delete(`/api/posts/${post._id}`, { withCredentials: true });
      toast.success("Post deleted");
      if (onDelete) onDelete(post._id);
    } catch (err) {
      toast.error("Failed to delete post");
    }
  };

  const formatDate = (dateString) => {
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

  const formatFullDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { 
      month: "long", 
      day: "numeric", 
      year: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  };

  // Parse content for hashtags and mentions
  const parseContent = (content) => {
    const parts = content.split(/(\s+)/);
    return parts.map((part, index) => {
      if (part.startsWith('#')) {
        return (
          <span 
            key={index} 
            className="cursor-pointer hover:underline"
            style={{ color: bgColors.accentBlue }}
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/explore?hashtag=${part.slice(1)}`);
            }}
          >
            {part}
          </span>
        );
      }
      if (part.startsWith('@')) {
        return (
          <span 
            key={index} 
            className="cursor-pointer hover:underline"
            style={{ color: bgColors.accent }}
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/profile/${part.slice(1)}`);
            }}
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  const isOwnPost = user?._id === post.author?._id;

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="p-4 border-b cursor-pointer transition-colors"
        style={{ 
          borderColor: bgColors.border,
          backgroundColor: bgColors.primary
        }}
        onClick={() => navigate(`/post/${post._id}`)}
      >
        <div className="flex gap-3">
          {/* Avatar */}
          <Link 
            to={`/profile/${post.author?._id}`} 
            onClick={(e) => e.stopPropagation()}
            className="flex-shrink-0"
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="relative"
            >
              <img
                src={post.author?.avatar || `https://via.placeholder.com/48/E8622A/ffffff?text=${post.author?.username?.[0]?.toUpperCase() || "U"}`}
                alt={post.author?.username}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-transparent hover:ring-[var(--accent-primary)] transition-all"
              />
            </motion.div>
          </Link>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center gap-2 flex-wrap">
              <Link 
                to={`/profile/${post.author?._id}`} 
                onClick={(e) => e.stopPropagation()}
                className="font-bold hover:underline"
                style={{ color: bgColors.text }}
              >
                {post.author?.displayName || post.author?.username}
              </Link>
              <span className="text-sm" style={{ color: bgColors.muted }}>@{post.author?.username}</span>
              <span className="text-sm" style={{ color: bgColors.muted }}>·</span>
              <span 
                className="text-sm hover:underline cursor-pointer"
                style={{ color: bgColors.muted }}
                title={formatFullDate(post.createdAt)}
              >
                {formatDate(post.createdAt)}
              </span>
              
              {/* More Menu */}
              <div className="relative ml-auto">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(!showMenu);
                  }}
                  className="p-1.5 rounded-full hover:bg-[var(--bg-secondary)] transition-colors"
                  style={{ color: bgColors.muted }}
                >
                  <MoreHorizontal className="w-5 h-5" />
                </motion.button>
                
                <AnimatePresence>
                  {showMenu && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-8 w-48 rounded-xl shadow-xl border z-50 overflow-hidden"
                      style={{ 
                        backgroundColor: bgColors.card,
                        borderColor: bgColors.border
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isOwnPost && (
                        <button
                          onClick={handleDelete}
                          className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:opacity-80 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Delete Post</span>
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShare();
                          setShowMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:opacity-80 transition-opacity"
                        style={{ color: bgColors.text }}
                      >
                        <Link2 className="w-4 h-4" />
                        <span>Copy link</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShare();
                          setShowMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:opacity-80 transition-opacity"
                        style={{ color: bgColors.text }}
                      >
                        <Share className="w-4 h-4" />
                        <span>Share via link</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Post Content */}
            <p 
              className="mt-1 whitespace-pre-wrap break-words leading-relaxed"
              style={{ color: bgColors.text }}
            >
              {parseContent(post.content)}
            </p>

            {/* Post Image */}
            {post.imageUrl && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="mt-3 rounded-2xl overflow-hidden border cursor-pointer"
                style={{ 
                  borderColor: bgColors.border
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowImageModal(true);
                }}
              >
                <img
                  src={post.imageUrl}
                  alt="Post content"
                  className="w-full max-h-96 object-cover hover:scale-[1.02] transition-transform duration-300"
                />
              </motion.div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between mt-3 max-w-md">
              {/* Comments */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleComment();
                }}
                className="flex items-center gap-2 group"
                style={{ color: bgColors.muted }}
              >
                <div className={`p-2 rounded-full group-hover:bg-blue-500/10 transition-colors ${commentsCount > 0 ? 'text-blue-500' : ''}`}>
                  <MessageCircle className="w-5 h-5" />
                </div>
                <span className="text-sm">{commentsCount > 0 ? commentsCount : ""}</span>
              </motion.button>

              {/* Retweet/Repost */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRepost();
                }}
                className={`flex items-center gap-2 transition-colors group ${
                  reposted ? "text-green-500" : ""
                }`}
                style={{ color: reposted ? '#22C55E' : bgColors.muted }}
              >
                <div className={`p-2 rounded-full transition-colors ${
                  reposted ? "bg-green-500/10" : "group-hover:bg-green-500/10"
                }`}>
                  <Repeat className={`w-5 h-5 ${reposted ? "fill-current" : ""}`} />
                </div>
                <span className="text-sm">{repostsCount > 0 ? repostsCount : ""}</span>
              </motion.button>

              {/* Likes */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleLike();
                }}
                className={`flex items-center gap-2 transition-colors group ${
                  liked ? "text-pink-500" : ""
                }`}
                style={{ color: liked ? '#EC4899' : bgColors.muted }}
              >
                <div className={`p-2 rounded-full transition-colors ${
                  liked ? "bg-pink-500/10" : "group-hover:bg-pink-500/10"
                }`}>
                  <Heart className={`w-5 h-5 ${liked ? "fill-current" : ""} ${isHeartBurst ? 'heart-burst' : ''}`} />
                </div>
                <span className="text-sm">{likesCount > 0 ? likesCount : ""}</span>
              </motion.button>

              {/* Bookmark */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleBookmark();
                }}
                className={`flex items-center gap-2 transition-colors group ${
                  bookmarked ? "text-yellow-500" : ""
                }`}
                style={{ color: bookmarked ? '#EAB308' : bgColors.muted }}
              >
                <div className={`p-2 rounded-full transition-colors ${
                  bookmarked ? "bg-yellow-500/10" : "group-hover:bg-yellow-500/10"
                }`}>
                  {bookmarked ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
                </div>
              </motion.button>

              {/* Share */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleShare();
                }}
                className="flex items-center gap-2 group"
                style={{ color: bgColors.muted }}
              >
                <div className="p-2 rounded-full group-hover:bg-blue-500/10 transition-colors">
                  <Share className="w-5 h-5" />
                </div>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Image Modal */}
      <AnimatePresence>
        {showImageModal && post.imageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setShowImageModal(false)}
          >
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              onClick={() => setShowImageModal(false)}
            >
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </motion.button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={post.imageUrl}
              alt="Post content"
              className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
