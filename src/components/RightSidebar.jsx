import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, BadgeCheck, Clock3, LoaderCircle, Newspaper, UserRoundPlus } from "lucide-react";
import { toast } from "react-toastify";
import axios from "../axios.js";
import { AuthContext } from "../context/AuthContext.jsx";

export default function RightSidebar() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(Boolean(user));
  const [followingIds, setFollowingIds] = useState(() => new Set());

    const bgColors = { primary: 'var(--bg-primary)', secondary: 'var(--bg-secondary)', card: 'var(--bg-card)', text: 'var(--text-primary)', muted: 'var(--text-secondary)', border: 'var(--border)', accent: 'var(--accent-primary)', accentBlue: 'var(--accent-secondary)' };

  useEffect(() => {
    let isCurrent = true;

    axios.get("/api/trending?limit=3")
      .then(({ data }) => {
        if (isCurrent) setTrendingTopics(Array.isArray(data.trending) ? data.trending : []);
      })
      .catch(() => {
        if (isCurrent) setTrendingTopics([]);
      });

    return () => { isCurrent = false; };
  }, []);

  useEffect(() => {
    let isCurrent = true;
    const userId = user?._id || user?.id;

    if (!userId) {
      setSuggestedUsers([]);
      setLoadingUsers(false);
      return () => { isCurrent = false; };
    }

    setLoadingUsers(true);
    axios.get("/api/explore", {
      params: { type: "people", limit: 4 },
      withCredentials: true,
    })
      .then(({ data }) => {
        if (isCurrent) setSuggestedUsers(Array.isArray(data.users) ? data.users : []);
      })
      .catch(() => {
        if (isCurrent) setSuggestedUsers([]);
      })
      .finally(() => {
        if (isCurrent) setLoadingUsers(false);
      });

    return () => { isCurrent = false; };
  }, [user?._id, user?.id]);

  const handleFollow = async (targetUser) => {
    const targetId = targetUser._id || targetUser.id;
    try {
      await axios.post(`/api/users/${targetId}/subscribe`, {}, { withCredentials: true });
      setFollowingIds((previous) => new Set(previous).add(targetId));
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not follow this account");
    }
  };

    const sectionClass = "overflow-hidden rounded-lg border shadow-sm";
    const sectionStyle = { backgroundColor: bgColors.card, borderColor: bgColors.border };

  return (
    <aside className="hidden w-[292px] shrink-0 xl:block">
      <div className="sticky top-5 space-y-4 pb-8 pt-5">
        <section className={sectionClass} style={sectionStyle}>
          <div className="flex items-start justify-between border-b px-4 py-4" style={{ borderColor: bgColors.border }}>
            <div>
              <p className="text-[11px] font-semibold uppercase" style={{ color: bgColors.muted }}>From the Scrolla conversation</p>
              <h2 className="mt-1 font-display text-lg font-semibold" style={{ color: bgColors.text }}>Today's News</h2>
            </div>
            <Newspaper className="mt-1 h-5 w-5" style={{ color: bgColors.accent }} />
          </div>
          <div className="divide-y px-4" style={{ borderColor: bgColors.border }}>
            {trendingTopics.length ? trendingTopics.map((topic, index) => {
              const tag = topic.tag || topic.hashtag || "";
              return (
                <button
                  type="button"
                  key={tag || index}
                  onClick={() => navigate(`/explore?hashtag=${encodeURIComponent(tag.replace(/^#/, ""))}`)}
                  className="group flex w-full items-center gap-3 py-3 text-left"
                >
                  <span className="font-display text-sm text-[var(--text-secondary)]">0{index + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold transition-colors group-hover:text-[var(--accent-primary)]" style={{ color: bgColors.text }}>{tag}</span>
                    <span className="mt-0.5 block text-xs" style={{ color: bgColors.muted }}>{topic.count} posts this week</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 opacity-50 transition-opacity group-hover:opacity-100" style={{ color: bgColors.muted }} />
                </button>
              );
            }) : (
              <p className="py-5 text-sm" style={{ color: bgColors.muted }}>No trending stories just yet.</p>
            )}
          </div>
          <Link to="/explore" className="block border-t px-4 py-3 text-sm font-semibold hover:underline" style={{ borderColor: bgColors.border, color: bgColors.accent }}>
            Explore conversations
          </Link>
        </section>

        <section
          className="relative overflow-hidden rounded-lg border p-4 shadow-sm"
          style={{
            backgroundColor: "color-mix(in srgb, var(--accent-primary) 11%, var(--bg-card))",
            borderColor: "color-mix(in srgb, var(--accent-primary) 28%, var(--border))",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-bold uppercase" style={{ color: bgColors.accent }}>A little extra</span>
            <BadgeCheck className="h-5 w-5" style={{ color: bgColors.accent }} />
          </div>
          <h2 className="mt-3 font-display text-xl font-semibold leading-tight" style={{ color: bgColors.text }}>Subscribe to Premium</h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: bgColors.muted }}>
            Premium is in the works. More ways to make Scrolla your own are coming.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: bgColors.muted }}>
            <Clock3 className="h-3.5 w-3.5" /> Coming soon
          </span>
        </section>

        <section className={sectionClass} style={sectionStyle}>
          <div className="flex items-center justify-between border-b px-4 py-4" style={{ borderColor: bgColors.border }}>
            <h2 className="font-display text-lg font-semibold" style={{ color: bgColors.text }}>Who to Follow</h2>
            <UserRoundPlus className="h-5 w-5" style={{ color: bgColors.accent }} />
          </div>
          <div className="divide-y px-4" style={{ borderColor: bgColors.border }}>
            {!user ? (
              <div className="py-4">
                <p className="text-sm" style={{ color: bgColors.muted }}>Sign in to find people to follow.</p>
                <Link to="/log-in" className="mt-3 inline-block text-sm font-semibold hover:underline" style={{ color: bgColors.accent }}>Sign in</Link>
              </div>
            ) : loadingUsers ? (
              <div className="flex items-center gap-2 py-5 text-sm" style={{ color: bgColors.muted }}>
                <LoaderCircle className="h-4 w-4 animate-spin" /> Finding people
              </div>
            ) : suggestedUsers.length ? suggestedUsers.map((suggestedUser) => {
              const suggestedId = suggestedUser._id || suggestedUser.id;
              const isFollowing = followingIds.has(suggestedId);
              const name = suggestedUser.displayName || suggestedUser.username || "Scrolla member";
              return (
                <div key={suggestedId} className="flex items-center gap-3 py-3">
                  <Link to={`/profile/${suggestedId}`} className="shrink-0" aria-label={`View ${name}'s profile`}>
                    {suggestedUser.avatar ? (
                      <img src={suggestedUser.avatar} alt="" className="h-10 w-10 rounded-full border object-cover" style={{ borderColor: bgColors.border }} />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border font-semibold" style={{ backgroundColor: "var(--bg-secondary)", borderColor: bgColors.border, color: bgColors.text }}>
                        {name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                  </Link>
                  <Link to={`/profile/${suggestedId}`} className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold hover:underline" style={{ color: bgColors.text }}>{name}</span>
                    <span className="block truncate text-xs" style={{ color: bgColors.muted }}>@{suggestedUser.username}</span>
                  </Link>
                  <button
                    type="button"
                    disabled={isFollowing}
                    onClick={() => handleFollow(suggestedUser)}
                    className="shrink-0 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:cursor-default disabled:opacity-60"
                    style={{ color: isFollowing ? bgColors.muted : bgColors.text, borderColor: bgColors.border }}
                  >
                    {isFollowing ? "Following" : "Follow"}
                  </button>
                </div>
              );
            }) : (
              <p className="py-5 text-sm" style={{ color: bgColors.muted }}>You're all caught up with the people here.</p>
            )}
          </div>
          <Link to="/explore?tab=people" className="block border-t px-4 py-3 text-sm font-semibold hover:underline" style={{ borderColor: bgColors.border, color: bgColors.accent }}>
            Find more people
          </Link>
        </section>
      </div>
    </aside>
  );
}
