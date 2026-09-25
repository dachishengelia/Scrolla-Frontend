import React, { useState, useContext, useRef } from "react";
import { motion } from "framer-motion";
import axios from "../axios.js";
import { AuthContext } from "../context/AuthContext.jsx";
import { Image, X, Loader, Smile, FileImage, MapPin, List, Link2 } from "lucide-react";
import { toast } from "react-toastify";

export default function AddPost({ onNewPost, onClose }) {
  const { user } = useContext(AuthContext);
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)', accent: 'var(--accent-primary)', accentBlue: 'var(--accent-secondary)' };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await axios.post("/api/posts/upload", formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" }
      });
      setImageUrl(response.data.imageUrl);
      toast.success("Image uploaded successfully");
    } catch (err) {
      console.error("Image upload error:", err);
      toast.error(err.response?.data?.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleImageUpload({ target: { files: [file] } });
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const removeImage = () => {
    setImageUrl("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim() && !imageUrl) {
      toast.error("Please add some content or an image");
      return;
    }

    if (content.length > 500) {
      toast.error("Post must be less than 500 characters");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await axios.post(
        "/api/posts",
        {
          content: content.trim(),
          imageUrl: imageUrl || null
        },
        { withCredentials: true }
      );

      toast.success("Post published!");
      setContent("");
      setImageUrl("");
      
      if (onNewPost) {
        onNewPost(response.data.post || response.data);
      }
      
      if (onClose) {
        onClose();
      }
    } catch (err) {
      console.error("Failed to create post:", err);
      toast.error(err.response?.data?.message || "Failed to create post");
    } finally {
      setIsSubmitting(false);
    }
  };

  const charactersLeft = 500 - content.length;
  const isOverLimit = charactersLeft < 0;
  const canPost = (content.trim() || imageUrl) && !isOverLimit && !isSubmitting;

  // Character count ring calculation
  const maxChars = 500;
  const percentage = (content.length / maxChars) * 100;
  const radius = 12;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="w-full">
      <div className="flex gap-3">
        <img
          src={user?.avatar || `https://via.placeholder.com/40/E8622A/ffffff?text=${user?.username?.[0]?.toUpperCase() || "U"}`}
          alt={user?.username}
          className="w-10 h-10 rounded-full object-cover flex-shrink-0 ring-2 ring-[var(--accent-primary)]"
        />
        
        <div className="flex-1 min-w-0">
          {/* Text area */}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's happening? #hashtag"
            className="w-full bg-transparent text-xl placeholder:text-[var(--text-secondary)] resize-none outline-none py-2 min-h-[80px]"
            style={{ 
              color: bgColors.text,
              fontFamily: "'DM Sans', sans-serif"
            }}
            maxLength={500}
          />

          {/* Image preview */}
          {imageUrl && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative mt-3 rounded-2xl overflow-hidden border"
              style={{ borderColor: bgColors.border }}
            >
              <img
                src={imageUrl}
                alt="Uploaded"
                className="w-full max-h-80 object-cover"
              />
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={removeImage}
                className="absolute top-2 right-2 p-2 rounded-full shadow-lg"
                style={{ 
                  backgroundColor: bgColors.card,
                  color: bgColors.text
                }}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </motion.div>
          )}

          {/* Drag & drop overlay */}
          {isDragOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-3 border-2 border-dashed border-[var(--accent-primary)] rounded-2xl p-8 text-center bg-[var(--accent-primary)]/5"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <Image className="w-12 h-12 text-[var(--accent-primary)] mx-auto mb-2" />
              <p className="text-[var(--accent-primary)] font-medium">Drop image here</p>
            </motion.div>
          )}

          {/* Actions */}
          <div 
            className="flex items-center justify-between mt-3 pt-3 border-t"
            style={{ borderColor: bgColors.border }}
          >
            <div className="flex items-center gap-1">
              {/* Image upload button */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <motion.button
                whileHover={{ scale: 1.1, backgroundColor: 'color-mix(in srgb, var(--accent-primary) 12%, transparent)' }}
                whileTap={{ scale: 0.9 }}
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="p-2.5 rounded-full transition-colors"
                style={{ color: bgColors.accent }}
                title="Add image"
              >
                {uploading ? (
                  <Loader className="w-5 h-5 animate-spin" />
                ) : (
                  <Image className="w-5 h-5" />
                )}
              </motion.button>
              
              {/* GIF button */}
              <motion.button
                whileHover={{ scale: 1.1, backgroundColor: 'color-mix(in srgb, var(--accent-primary) 12%, transparent)' }}
                whileTap={{ scale: 0.9 }}
                className="p-2.5 rounded-full transition-colors"
                style={{ color: bgColors.accent }}
                title="Add GIF"
              >
                <FileImage className="w-5 h-5" />
              </motion.button>
              
              {/* Poll button */}
              <motion.button
                whileHover={{ scale: 1.1, backgroundColor: 'color-mix(in srgb, var(--accent-primary) 12%, transparent)' }}
                whileTap={{ scale: 0.9 }}
                className="p-2.5 rounded-full transition-colors"
                style={{ color: bgColors.accent }}
                title="Create poll"
              >
                <List className="w-5 h-5" />
              </motion.button>
              
              {/* Location button */}
              <motion.button
                whileHover={{ scale: 1.1, backgroundColor: 'color-mix(in srgb, var(--accent-primary) 12%, transparent)' }}
                whileTap={{ scale: 0.9 }}
                className="p-2.5 rounded-full transition-colors"
                style={{ color: bgColors.accent }}
                title="Add location"
              >
                <MapPin className="w-5 h-5" />
              </motion.button>
              
              {/* Emoji button */}
              <motion.button
                whileHover={{ scale: 1.1, backgroundColor: 'color-mix(in srgb, var(--accent-primary) 12%, transparent)' }}
                whileTap={{ scale: 0.9 }}
                className="p-2.5 rounded-full transition-colors"
                style={{ color: bgColors.accent }}
                title="Add emoji"
              >
                <Smile className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Character count ring and submit */}
            <div className="flex items-center gap-3">
              {/* Character count ring */}
              {content.length > 0 && (
                <div className="relative w-8 h-8">
                  <svg className="w-8 h-8 -rotate-90" viewBox="0 0 32 32">
                    <circle
                      cx="16"
                      cy="16"
                      r="12"
                      fill="none"
                      stroke={bgColors.border}
                      strokeWidth="2"
                    />
                    <circle
                      cx="16"
                      cy="16"
                      r="12"
                      fill="none"
                      stroke={isOverLimit ? '#E74C3C' : charactersLeft < 100 ? '#F59E0B' : bgColors.accent}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-200"
                    />
                  </svg>
                  {content.length > 400 && (
                    <span className={`absolute inset-0 flex items-center justify-center text-xs font-mono ${
                      isOverLimit ? 'text-red-500' : charactersLeft < 100 ? 'text-yellow-500' : ''
                    }`}>
                      {charactersLeft}
                    </span>
                  )}
                </div>
              )}
              
              <motion.button
                onClick={handleSubmit}
                disabled={!canPost}
                whileHover={{ scale: canPost ? 1.02 : 1 }}
                whileTap={{ scale: canPost ? 0.98 : 1 }}
                className={`px-5 py-2.5 rounded-full font-semibold transition-all flex items-center gap-2 ${
                  canPost 
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)] shadow-lg hover:opacity-90'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] cursor-not-allowed'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Posting...
                  </>
                ) : (
                  "Post"
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
