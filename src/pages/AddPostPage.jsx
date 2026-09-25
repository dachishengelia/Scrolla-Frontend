import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AuthContext } from "../context/AuthContext.jsx";
import { ThemeContext } from "../context/ThemeContext.jsx";
import AddPost from "../components/AddPost.jsx";
import { ArrowLeft, X } from "lucide-react";

export default function AddPostPage() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);

  const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)', accent: 'var(--accent-primary)' };

  const handleNewPost = () => {
    navigate("/");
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
          backgroundColor: theme === 'dark' ? 'rgba(13, 13, 15, 0.8)' : 'rgba(250, 249, 246, 0.8)',
          borderColor: bgColors.border
        }}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-[var(--bg-secondary)] transition-colors"
            >
              <ArrowLeft className="w-5 h-5" style={{ color: bgColors.text }} />
            </motion.button>
            <h1 className="text-xl font-display font-bold" style={{ color: bgColors.text }}>Create Post</h1>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate("/")}
            className="p-2 rounded-full hover:bg-[var(--bg-secondary)] transition-colors"
          >
            <X className="w-5 h-5" style={{ color: bgColors.text }} />
          </motion.button>
        </div>
      </header>

      {/* Add Post Form */}
      <div className="max-w-2xl mx-auto px-4 py-6">
        {user ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border p-4"
            style={{ backgroundColor: bgColors.card, borderColor: bgColors.border }}
          >
            <AddPost onNewPost={handleNewPost} />
          </motion.div>
        ) : (
          <div className="border-t py-10 text-center" style={{ borderColor: bgColors.border }}>
            <h2 className="font-display text-2xl font-semibold" style={{ color: bgColors.text }}>Your voice belongs here.</h2>
            <p className="mx-auto mt-2 max-w-md" style={{ color: bgColors.muted }}>You can read and explore Scrolla without an account. Create one when you’re ready to share a post.</p>
            <Link to="/sign-up" className="mt-5 inline-flex rounded-md px-5 py-3 font-semibold" style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-foreground)' }}>Create an account</Link>
          </div>
        )}
      </div>
    </div>
  );
}
