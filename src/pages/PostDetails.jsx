import React, { useState, useContext, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "../axios.js";
import { AuthContext } from "../context/AuthContext.jsx";
import { ThemeContext } from "../context/ThemeContext.jsx";
import { 
  ArrowLeft, 
  Loader,
  MessageCircle,
  Repeat,
  Heart,
  Share,
  Bookmark,
  BookmarkCheck,
  MoreHorizontal,
  Image as ImageIcon,
  X,
  ChevronDown,
  Sparkles
} from "lucide-react";
import { toast } from "react-toastify";
import PostImageCarousel from "../components/PostImageCarousel.jsx";
import { getPostImageUrls } from "../utils/postImageUrls.js";

export default function PostDetails() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  
  const [post, setPost] = useState(null);
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyContent, setReplyContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showRepostMenu, setShowRepostMenu] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteContent, setQuoteContent] = useState("");
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const [reposted, setReposted] = useState(false);
  const [repostsCount, setRepostsCount] = useState(0);
  const [replyLikes, setReplyLikes] = useState({});

  const postRef = useRef(null);
  const postImages = getPostImageUrls(post);

  const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', text2: 'var(--text-secondary)', muted: 'var(--text-secondary)', border: 'var(--border)', accent: 'var(--accent-primary)', accentBlue: 'var(--accent-secondary)' };

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/posts/${postId}`, {
          withCredentials: true
        });
        const postData = response.data.post || response.data;
        setPost(postData);
        
        setLiked(postData.likedByCurrentUser || false);
        setLikesCount(postData.likesCount || 0);
        setBookmarked(postData.bookmarkedByCurrentUser || false);
        setReposted(postData.repostedByCurrentUser || false);
        setRepostsCount(postData.repostsCount || 0);
        
        const repliesResponse = await axios.get(`/api/posts/${postId}/replies`, {
          withCredentials: true
        });
        const repliesData = repliesResponse.data;
        const repliesArray = Array.isArray(repliesData) 
          ? repliesData 
          : repliesData?.replies || [];
        setReplies(repliesArray);
        
        const likesMap = {};
        repliesArray.forEach(r => {
          likesMap[r._id] = { liked: r.likedByCurrentUser || false, count: r.likesCount || 0 };
        });
        setReplyLikes(likesMap);
      } catch (err) {
        console.error("Failed to fetch post:", err);
        setPost(null);
      } finally {
        setLoading(false);
      }
    };

    if (postId) {
      fetchPost();
    }
  }, [postId]);

  const handleReply = async () => {
    if (!replyContent.trim()) return;
    
    setSubmitting(true);
    try {
      const response = await axios.post(
        `/api/posts/${postId}/reply`,
        { content: replyContent.trim() },
        { withCredentials: true }
      );
      const newReply = response.data?.reply || response.data;
      if (newReply) {
        setReplies([...replies, newReply]);
        setReplyLikes({...replyLikes, [newReply._id]: { liked: false, count: 0 }});
      }
      setReplyContent("");
      toast.success("Reply posted!");
    } catch (err) {
      toast.error("Failed to post reply");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async () => {
    if (!user) {
      toast.error("Please log in to like posts");
      return;
    }

    const previousLiked = liked;
    const previousCount = likesCount;
    
    setLiked(!previousLiked);
    setLikesCount(previousCount + (previousLiked ? -1 : 1));

    try {
      await axios.post(`/api/posts/${post._id}/like`, {}, { withCredentials: true });
    } catch (err) {
      setLiked(previousLiked);
      setLikesCount(previousCount);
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
        await axios.delete(`/api/posts/${post._id}/bookmark`, { withCredentials: true });
        toast.success("Removed from bookmarks");
      } else {
        await axios.post(`/api/posts/${post._id}/bookmark`, {}, { withCredentials: true });
        toast.success("Saved to Bookmarks");
      }
    } catch (err) {
      setBookmarked(previousBookmarked);
    }
  };

  const handleRepost = async () => {
    if (!user) {
      toast.error("Please log in to repost");
      return;
    }

    const previousReposted = reposted;
    const previousCount = repostsCount;
    
    setReposted(!previousReposted);
    setRepostsCount(previousCount + (previousReposted ? -1 : 1));
    setShowRepostMenu(false);

    try {
      if (previousReposted) {
        await axios.delete(`/api/posts/${post._id}/repost`, { withCredentials: true });
        toast.success("Removed repost");
      } else {
        await axios.post(`/api/posts/${post._id}/repost`, {}, { withCredentials: true });
        toast.success("Reposted!");
      }
    } catch (err) {
      setReposted(previousReposted);
      setRepostsCount(previousCount);
    }
  };

  const handleReplyLike = async (replyId) => {
    if (!user) {
      toast.error("Please log in to like");
      return;
    }

    const current = replyLikes[replyId] || { liked: false, count: 0 };
    setReplyLikes({
      ...replyLikes,
      [replyId]: { liked: !current.liked, count: current.count + (current.liked ? -1 : 1) }
    });

    try {
      await axios.post(`/api/posts/${replyId}/like`, {}, { withCredentials: true });
    } catch (err) {
      setReplyLikes({
        ...replyLikes,
        [replyId]: current
      });
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/post/${post._id}`);
    toast.success("Link copied ✓");
  };

  const handleQuotePost = async () => {
    if (!quoteContent.trim()) return;
    
    setSubmitting(true);
    try {
      await axios.post(
        `/api/posts`,
        { 
          content: quoteContent.trim(),
          quoteOf: post._id
        },
        { withCredentials: true }
      );
      setShowQuoteModal(false);
      setQuoteContent("");
      toast.success("Quote posted!");
    } catch (err) {
      toast.error("Failed to post quote");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { 
      month: "short", 
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num?.toString() || '0';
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

  if (!post) {
    return (
      <div 
        className="min-h-screen flex flex-col items-center justify-center p-4"
        style={{ backgroundColor: bgColors.primary }}
      >
        <p className="text-xl mb-4" style={{ color: bgColors.text }}>Post not found</p>
        <button 
          onClick={() => navigate(-1)}
          className="px-6 py-3 bg-[var(--accent-primary)] text-[var(--accent-foreground)] rounded-full font-medium"
        >
          Go back
        </button>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen pb-20 md:pb-0"
      style={{ backgroundColor: bgColors.primary }}
    >
      {/* Header */}
      <header 
        className="sticky top-0 backdrop-blur-xl z-50 border-b"
        style={{ 
          backgroundColor: theme === 'dark' ? 'rgba(13, 13, 15, 0.9)' : 'rgba(250, 249, 246, 0.9)',
          borderColor: bgColors.border
        }}
      >
        <div className="flex items-center justify-between px-3 md:px-4 py-2 md:py-3">
          <div className="flex items-center gap-2 md:gap-3">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate(-1)}
              className="p-2 md:p-2.5 rounded-full hover:bg-[var(--bg-secondary)] transition-colors"
            >
              <ArrowLeft className="w-5 h-5 md:w-6 md:h-6" style={{ color: bgColors.text }} />
            </motion.button>
            <h1 className="text-lg font-display font-bold" style={{ color: bgColors.text }}>Post</h1>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleShare}
            className="p-2 md:p-2.5 rounded-full hover:bg-[var(--bg-secondary)] transition-colors"
          >
            <Share className="w-5 h-5 md:w-6 md:h-6" style={{ color: bgColors.text }} />
          </motion.button>
        </div>
      </header>

      {/* Hero Post Card */}
      <div ref={postRef}>
        <div 
          className="p-3 md:p-6 border-b"
          style={{ borderColor: bgColors.border }}
        >
          <div className="flex gap-2 md:gap-3">
            {/* Avatar */}
            <Link to={post.author?._id || post.author?.id ? `/profile/${post.author._id || post.author.id}` : "/"} className="flex-shrink-0">
              <img
                src={post.author?.avatar || `https://via.placeholder.com/48/E8622A/ffffff?text=${post.author?.username?.[0]?.toUpperCase() || "U"}`}
                alt={post.author?.username}
                className="w-10 md:w-12 h-10 md:h-12 rounded-full object-cover hover:opacity-80 transition-opacity"
              />
            </Link>
            
            <div className="flex-1 min-w-0">
              {/* Author Row */}
              <div className="flex items-center gap-1 md:gap-2 flex-wrap">
                <Link to={post.author?._id || post.author?.id ? `/profile/${post.author._id || post.author.id}` : "/"} className="font-bold hover:underline text-sm md:text-base" style={{ color: bgColors.text }}>
                  {post.author?.displayName || post.author?.username}
                </Link>
                <span className="text-xs md:text-sm" style={{ color: bgColors.muted }}>@{post.author?.username}</span>
                <span style={{ color: bgColors.muted }}>·</span>
                <span style={{ color: bgColors.muted }} className="font-mono text-xs md:text-sm">{formatDate(post.createdAt)}</span>
              </div>
              
              {/* Content */}
              <p className="mt-2 md:mt-3 whitespace-pre-wrap leading-[1.6] text-base md:text-lg" style={{ color: bgColors.text }}>
                {post.content}
              </p>
              
              {/* Media */}
              {postImages.length > 0 && (
                <div className="mt-3 md:mt-4 rounded-xl md:rounded-2xl overflow-hidden">
                  <PostImageCarousel
                    images={postImages}
                    alt="Post content"
                    imageClassName="w-full max-h-[300px] md:max-h-[520px] object-cover"
                  />
                </div>
              )}
              
              {/* Post Stats */}
              <div className="mt-3 md:mt-4 py-2 md:py-3 border-y" style={{ borderColor: bgColors.border }}>
                <div className="flex gap-3 md:gap-4 text-sm" style={{ color: bgColors.muted }}>
                  <span><strong style={{ color: bgColors.text }}>{formatNumber(repostsCount)}</strong> Reposts</span>
                  <span><strong style={{ color: bgColors.text }}>0</strong> Quotes</span>
                  <span><strong style={{ color: bgColors.text }}>{formatNumber(likesCount)}</strong> Likes</span>
                </div>
              </div>
              
              {/* Action Bar */}
              <div className="flex items-center justify-between mt-2 md:mt-3 pt-1">
                {/* Reply */}
                <motion.button 
                  whileTap={{ scale: 0.9 }}
                  className="flex items-center gap-1 md:gap-2 group p-1 md:p-2 rounded-lg hover:bg-blue-500/10 transition-colors"
                  style={{ color: bgColors.muted }}
                >
                  <MessageCircle className="w-5 h-5 md:w-6 md:h-6" />
                  <span className="text-xs md:text-sm">{replies.length}</span>
                </motion.button>
                
                {/* Repost */}
                <div className="relative">
                  <motion.button 
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowRepostMenu(!showRepostMenu)}
                    className={`flex items-center gap-1 md:gap-2 group p-1 md:p-2 rounded-lg transition-colors ${reposted ? 'text-green-500' : ''}`}
                    style={{ color: reposted ? '#22C55E' : bgColors.muted }}
                  >
                    <Repeat className={`w-5 h-5 md:w-6 md:h-6 ${reposted ? 'fill-current' : ''}`} />
                    <span className="text-xs md:text-sm">{repostsCount > 0 ? repostsCount : ''}</span>
                  </motion.button>
                  
                  <AnimatePresence>
                    {showRepostMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 py-2 rounded-xl shadow-lg border min-w-[140px] md:min-w-[160px] z-50"
                        style={{ backgroundColor: bgColors.card, borderColor: bgColors.border }}
                      >
                        <button
                          onClick={handleRepost}
                          className="w-full px-3 md:px-4 py-2 text-left hover:opacity-80 flex items-center gap-2 text-sm md:text-base"
                          style={{ color: bgColors.text }}
                        >
                          <Repeat className="w-4 h-4" />
                          {reposted ? 'Undo Repost' : 'Repost'}
                        </button>
                        <button
                          onClick={() => { setShowRepostMenu(false); setShowQuoteModal(true); }}
                          className="w-full px-3 md:px-4 py-2 text-left hover:opacity-80 flex items-center gap-2 text-sm md:text-base"
                          style={{ color: bgColors.text }}
                        >
                          <Sparkles className="w-4 h-4" />
                          Quote Post
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                {/* Like */}
                <motion.button 
                  whileTap={{ scale: 0.9 }}
                  onClick={handleLike}
                  className={`flex items-center gap-1 md:gap-2 group p-1 md:p-2 rounded-lg transition-colors ${liked ? 'text-pink-500' : ''}`}
                  style={{ color: liked ? '#EC4899' : bgColors.muted }}
                >
                  <Heart className={`w-5 h-5 md:w-6 md:h-6 ${liked ? 'fill-current' : ''}`} />
                  <span className="text-xs md:text-sm">{likesCount > 0 ? likesCount : ''}</span>
                </motion.button>
                
                {/* Bookmark */}
                <motion.button 
                  whileTap={{ scale: 0.9 }}
                  onClick={handleBookmark}
                  className={`flex items-center gap-1 md:gap-2 group p-1 md:p-2 rounded-lg transition-colors ${bookmarked ? 'text-yellow-500' : ''}`}
                  style={{ color: bookmarked ? '#EAB308' : bgColors.muted }}
                >
                  {bookmarked ? <BookmarkCheck className="w-5 h-5 md:w-6 md:h-6" /> : <Bookmark className="w-5 h-5 md:w-6 md:h-6" />}
                </motion.button>
                
                {/* Share */}
                <motion.button 
                  whileTap={{ scale: 0.9 }}
                  onClick={handleShare}
                  className="flex items-center gap-1 md:gap-2 group p-1 md:p-2 rounded-lg hover:bg-blue-500/10 transition-colors"
                  style={{ color: bgColors.muted }}
                >
                  <Share className="w-5 h-5 md:w-6 md:h-6" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reply Composer */}
      {user && (
        <div 
          className="p-3 md:p-4 border-b"
          style={{ borderColor: bgColors.border }}
        >
          <div className="flex gap-2 md:gap-3">
            <img
              src={user.avatar || `https://via.placeholder.com/36/E8622A/ffffff?text=${user.username?.[0]?.toUpperCase() || "U"}`}
              alt={user.username}
              className="w-9 h-9 rounded-full object-cover flex-shrink-0"
            />
            <div className="flex-1">
              <p className="text-xs md:text-sm mb-1 md:mb-2" style={{ color: bgColors.accent }}>
                Replying to @{post.author?.username}
              </p>
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Post your reply..."
                className="w-full bg-transparent text-base md:text-lg resize-none outline-none"
                style={{ color: bgColors.text }}
                rows={2}
                onFocus={(e) => e.target.style.height = e.target.scrollHeight + 'px'}
              />
              <div className="flex justify-between items-center mt-2 md:mt-3">
                <div className="flex gap-1 md:gap-2">
                  <button className="p-2 rounded-full hover:bg-[var(--bg-secondary)] transition-colors">
                    <ImageIcon className="w-5 h-5" style={{ color: bgColors.accent }} />
                  </button>
                </div>
                <motion.button
                  onClick={handleReply}
                  disabled={!replyContent.trim() || submitting}
                  whileTap={{ scale: 0.95 }}
                  className="px-5 md:px-6 py-2 bg-[var(--accent-primary)] text-[var(--accent-foreground)] rounded-full font-medium disabled:opacity-50 text-sm md:text-base"
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <Loader className="w-4 h-4 animate-spin" />
                      <span className="hidden md:inline">Posting...</span>
                    </span>
                  ) : 'Reply'}
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Replies Section */}
      <div>
        <h3 className="px-3 md:px-4 py-3 font-display text-lg md:text-xl font-semibold" style={{ color: bgColors.text }}>
          Replies
        </h3>
        
        {replies.length > 0 ? (
          replies.map((reply, index) => (
            <motion.div
              key={reply._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="p-3 md:p-4 border-b"
              style={{ borderColor: bgColors.border }}
            >
              <div className="flex gap-2 md:gap-3">
                <Link to={reply.author?._id || reply.author?.id ? `/profile/${reply.author._id || reply.author.id}` : "/"} className="flex-shrink-0">
                  <img
                    src={reply.author?.avatar || `https://via.placeholder.com/40/E8622A/ffffff?text=${reply.author?.username?.[0]?.toUpperCase() || "U"}`}
                    alt={reply.author?.username}
                    className="w-9 md:w-10 h-9 md:h-10 rounded-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 md:gap-2 flex-wrap">
                    <Link to={reply.author?._id || reply.author?.id ? `/profile/${reply.author._id || reply.author.id}` : "/"} className="font-semibold hover:underline text-sm" style={{ color: bgColors.text }}>
                      {reply.author?.displayName || reply.author?.username}
                    </Link>
                    <span className="text-xs" style={{ color: bgColors.muted }}>@{reply.author?.username}</span>
                    <span style={{ color: bgColors.muted }}>·</span>
                    <span style={{ color: bgColors.muted }} className="font-mono text-xs">
                      {new Date(reply.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>
                  <p className="mt-1 text-sm md:text-base" style={{ color: bgColors.text }}>{reply.content}</p>
                  
                  {/* Mini Action Bar */}
                  <div className="flex items-center gap-3 md:gap-4 mt-2">
                    <button 
                      onClick={() => handleReplyLike(reply._id)}
                      className={`flex items-center gap-1 text-xs md:text-sm ${replyLikes[reply._id]?.liked ? 'text-pink-500' : ''}`}
                      style={{ color: replyLikes[reply._id]?.liked ? '#EC4899' : bgColors.muted }}
                    >
                      <Heart className={`w-3.5 h-3.5 md:w-4 md:h-4 ${replyLikes[reply._id]?.liked ? 'fill-current' : ''}`} />
                      <span className="font-mono">{replyLikes[reply._id]?.count || 0}</span>
                    </button>
                    <button className="flex items-center gap-1 text-xs md:text-sm" style={{ color: bgColors.muted }}>
                      <MessageCircle className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    </button>
                    <button className="flex items-center gap-1 text-xs md:text-sm" style={{ color: bgColors.muted }}>
                      <Repeat className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-12 md:py-16 px-4"
          >
            <div className="w-16 md:w-20 h-16 md:h-20 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mb-3 md:mb-4">
              <MessageCircle className="w-8 md:w-10 h-8 md:h-10" style={{ color: bgColors.muted }} />
            </div>
            <p className="text-base md:text-lg font-display italic text-center" style={{ color: bgColors.text }}>No replies yet. Start the conversation.</p>
            <p className="text-sm mt-1 md:mt-2" style={{ color: bgColors.muted }}>Be the first to reply!</p>
          </motion.div>
        )}
      </div>

      {/* Quote Post Modal */}
      <AnimatePresence>
        {showQuoteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(16px)' }}
            onClick={() => setShowQuoteModal(false)}
          >
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="w-full md:w-full md:max-w-lg rounded-t-2xl md:rounded-2xl p-4 md:p-6"
              style={{ backgroundColor: bgColors.card }}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <h2 className="text-lg md:text-xl font-display font-bold" style={{ color: bgColors.text }}>Quote Post</h2>
                <button 
                  onClick={() => setShowQuoteModal(false)}
                  className="p-2 rounded-full hover:bg-[var(--bg-secondary)]"
                >
                  <X className="w-5 h-5" style={{ color: bgColors.text }} />
                </button>
              </div>
              
              <textarea
                value={quoteContent}
                onChange={(e) => setQuoteContent(e.target.value)}
                placeholder="What's on your mind?"
                className="w-full bg-transparent text-base md:text-lg resize-none outline-none mb-3 md:mb-4"
                style={{ color: bgColors.text }}
                rows={3}
                autoFocus
              />
              
              {/* Quoted Post Preview */}
              <div className="p-3 rounded-xl border mb-3 md:mb-4" style={{ borderColor: bgColors.border, backgroundColor: bgColors.secondary }}>
                <div className="flex items-center gap-2 mb-2">
                  <img
                    src={post.author?.avatar || `https://via.placeholder.com/24/E8622A/ffffff?text=${post.author?.username?.[0]?.toUpperCase() || "U"}`}
                    alt={post.author?.username}
                    className="w-6 h-6 rounded-full"
                  />
                  <span className="font-semibold text-sm" style={{ color: bgColors.text }}>
                    {post.author?.displayName || post.author?.username}
                  </span>
                  <span style={{ color: bgColors.muted }} className="text-sm">@{post.author?.username}</span>
                </div>
                <p className="text-sm line-clamp-3" style={{ color: bgColors.muted }}>
                  {post.content}
                </p>
              </div>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowQuoteModal(false)}
                  className="px-4 md:px-5 py-2 rounded-full font-medium text-sm md:text-base"
                  style={{ color: bgColors.text }}
                >
                  Cancel
                </button>
                <motion.button
                  onClick={handleQuotePost}
                  disabled={!quoteContent.trim() || submitting}
                  whileTap={{ scale: 0.95 }}
                  className="px-5 md:px-6 py-2 bg-[var(--accent-primary)] text-[var(--accent-foreground)] rounded-full font-medium disabled:opacity-50 text-sm md:text-base"
                >
                  {submitting ? 'Posting...' : 'Post'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
