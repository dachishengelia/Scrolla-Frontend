import {
  ArrowLeft,
  User,
  Lock,
  Bell,
  Palette,
  Accessibility,
  Database,
  HelpCircle,
  ChevronRight,
  Camera,
  Check,
  X,
} from "lucide-react";
import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "../axios.js";
import { AuthContext } from "../context/AuthContext.jsx";
import { ThemeContext } from "../context/ThemeContext.jsx";
import { toast } from "react-toastify";

export default function AccountSettings() {
  const navigate = useNavigate();
  const { user, updateUser } = useContext(AuthContext);
  const { themeId, themes, setTheme } = useContext(ThemeContext);
  
  const [activeSection, setActiveSection] = useState(user ? "account" : "appearance");
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    displayName: user?.displayName || "",
    username: user?.username || "",
    bio: user?.bio || "",
    location: user?.location || "",
    website: user?.website || "",
    pronouns: user?.pronouns || "",
  });

  const bgColors = {
    primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)',
    text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)',
    accent: 'var(--accent-primary)', accentBlue: 'var(--accent-secondary)',
  };

  const menuItems = [
    { id: "account", label: "Account", icon: User, description: "Email, phone, username, password" },
    { id: "privacy", label: "Privacy & Safety", icon: Lock, description: "Who can see your posts, follow requests" },
    { id: "notifications", label: "Notifications", icon: Bell, description: "Toggle notifications, email preferences" },
    { id: "appearance", label: "Appearance", icon: Palette, description: "Theme, font size, color accent" },
    { id: "accessibility", label: "Accessibility", icon: Accessibility, description: "Screen reader, keyboard navigation" },
    { id: "data", label: "Data & Activity", icon: Database, description: "Download your data, connected apps" },
    { id: "help", label: "Help & Support", icon: HelpCircle, description: "Help center, contact us" },
  ];

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await axios.put("/api/users/profile", formData, {
        withCredentials: true,
      });
      updateUser(response.data.user);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div 
      className="min-h-screen flex"
      style={{ backgroundColor: bgColors.primary }}
    >
      {/* Left Sidebar */}
      <div 
        className="w-80 border-r flex flex-col hidden md:flex"
        style={{ 
          borderColor: bgColors.border,
          backgroundColor: bgColors.secondary
        }}
      >
        {/* Header */}
        <div className="p-4 border-b" style={{ borderColor: bgColors.border }}>
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-[var(--bg-secondary)]"
            >
              <ArrowLeft className="w-5 h-5" style={{ color: bgColors.text }} />
            </motion.button>
            <h1 className="text-xl font-display font-bold" style={{ color: bgColors.text }}>Settings</h1>
          </div>
        </div>

        {/* Menu Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {menuItems.filter((item) => user || item.id === "appearance").map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <motion.button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full p-3 rounded-xl text-left transition-all ${
                  isActive 
                    ? 'bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20' 
                    : 'hover:bg-[var(--bg-secondary)] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isActive ? 'bg-[var(--accent-primary)]/20' : 'bg-[var(--bg-secondary)]'}`}>
                    <Icon className="w-5 h-5" style={{ color: isActive ? bgColors.accent : bgColors.muted }} />
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: isActive ? bgColors.accent : bgColors.text }}>{item.label}</p>
                    <p className="text-xs" style={{ color: bgColors.muted }}>{item.description}</p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <header 
          className="sticky top-0 backdrop-blur-xl z-10 border-b md:hidden"
          style={{ 
            backgroundColor: bgColors.primary,
            borderColor: bgColors.border
          }}
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-[var(--bg-secondary)]"
            >
              <ArrowLeft className="w-5 h-5" style={{ color: bgColors.text }} />
            </motion.button>
            <h1 className="text-xl font-display font-bold" style={{ color: bgColors.text }}>Settings</h1>
          </div>
        </header>

        <div className="max-w-2xl mx-auto p-6">
          {/* Account Section */}
          {activeSection === "account" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-2xl font-display font-bold mb-6" style={{ color: bgColors.text }}>Account</h2>
              
              {/* Profile Photo */}
              <div className="mb-8">
                <label className="block text-sm font-medium mb-3" style={{ color: bgColors.text }}>Profile photo</label>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img
                      src={user?.avatar || `https://via.placeholder.com/80/E8622A/ffffff?text=${user?.username?.[0]?.toUpperCase() || "U"}`}
                      alt="Profile"
                      className="w-20 h-20 rounded-full object-cover"
                    />
                    <div className="absolute bottom-0 right-0 p-1.5 bg-[var(--accent-primary)] rounded-full cursor-pointer">
                      <Camera className="w-4 h-4 text-[var(--accent-foreground)]" />
                    </div>
                  </div>
                  <button className="px-4 py-2 rounded-lg border font-medium" style={{ borderColor: bgColors.border, color: bgColors.text }}>
                    Change photo
                  </button>
                </div>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: bgColors.text }}>Display name</label>
                  <input
                    type="text"
                    name="displayName"
                    value={formData.displayName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border"
                    style={{ 
                      backgroundColor: bgColors.secondary,
                      color: bgColors.text,
                      borderColor: bgColors.border
                    }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: bgColors.text }}>Username</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: bgColors.muted }}>@</span>
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className="w-full pl-8 pr-4 py-3 rounded-xl border"
                      style={{ 
                        backgroundColor: bgColors.secondary,
                        color: bgColors.text,
                        borderColor: bgColors.border
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: bgColors.text }}>Bio</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border resize-none"
                    style={{ 
                      backgroundColor: bgColors.secondary,
                      color: bgColors.text,
                      borderColor: bgColors.border
                    }}
                    placeholder="Tell us about yourself"
                  />
                  <p className="text-xs mt-1" style={{ color: bgColors.muted }}>{formData.bio?.length || 0}/160</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: bgColors.text }}>Location</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border"
                    style={{ 
                      backgroundColor: bgColors.secondary,
                      color: bgColors.text,
                      borderColor: bgColors.border
                    }}
                    placeholder="Where are you located?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: bgColors.text }}>Website</label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border"
                    style={{ 
                      backgroundColor: bgColors.secondary,
                      color: bgColors.text,
                      borderColor: bgColors.border
                    }}
                    placeholder="https://yourwebsite.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: bgColors.text }}>Pronouns</label>
                  <input
                    type="text"
                    name="pronouns"
                    value={formData.pronouns}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border"
                    style={{ 
                      backgroundColor: bgColors.secondary,
                      color: bgColors.text,
                      borderColor: bgColors.border
                    }}
                    placeholder="e.g., he/him, she/her, they/them"
                  />
                </div>
              </div>

              {/* Save Button */}
              <div className="mt-8 flex justify-end">
                <motion.button
                  onClick={handleSave}
                  disabled={saving}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-3 bg-[var(--accent-primary)] text-[var(--accent-foreground)] rounded-xl font-semibold shadow-lg disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save changes'}
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Appearance Section */}
          {activeSection === "appearance" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2 className="text-2xl font-display font-bold mb-6" style={{ color: bgColors.text }}>Appearance</h2>
              
              {/* Theme Toggle */}
              <p className="mb-5 text-sm" style={{ color: bgColors.muted }}>Choose a palette for the whole app.</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {themes.map((preset) => {
                  const isSelected = themeId === preset.id;
                  const [background, surface, accent] = preset.colors;
                  return (
                    <motion.button
                      key={preset.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setTheme(preset.id)}
                      whileTap={{ scale: 0.98 }}
                      className="flex min-h-24 items-center gap-4 rounded-lg border p-4 text-left transition-colors"
                      style={{ borderColor: isSelected ? accent : bgColors.border, backgroundColor: bgColors.card, color: bgColors.text }}
                    >
                      <span className="flex h-12 w-16 shrink-0 overflow-hidden rounded-md border" style={{ borderColor: bgColors.border }} aria-hidden="true">
                        <span className="w-1/2" style={{ backgroundColor: background }} />
                        <span className="flex w-1/2 flex-col">
                          <span className="h-1/2" style={{ backgroundColor: surface }} />
                          <span className="h-1/2" style={{ backgroundColor: accent }} />
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{preset.name}</span>
                        <span className="mt-1 block text-xs capitalize" style={{ color: bgColors.muted }}>{preset.mode} theme</span>
                      </span>
                      {isSelected && <Check className="h-5 w-5 shrink-0" style={{ color: accent }} aria-label="Selected" />}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Other Sections Placeholder */}
          {(activeSection === "privacy" || activeSection === "notifications" || activeSection === "accessibility" || activeSection === "data" || activeSection === "help") && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <div className="w-16 h-16 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center mx-auto mb-4">
                {menuItems.find(m => m.id === activeSection)?.icon && (
                  React.createElement(menuItems.find(m => m.id === activeSection).icon, { className: "w-8 h-8", style: { color: bgColors.muted } })
                )}
              </div>
              <h2 className="text-xl font-bold mb-2" style={{ color: bgColors.text }}>
                {menuItems.find(m => m.id === activeSection)?.label}
              </h2>
              <p style={{ color: bgColors.muted }}>
                This section is coming soon. Check back later for updates.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
