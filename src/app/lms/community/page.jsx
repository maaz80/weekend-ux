"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
     Bookmark,
     BookOpen,
     Flame,
     MessageCircle,
     Pencil,
     Pin,
     Send,
     Sparkles,
     ThumbsUp,
     Trash2,
     Users,
     X,
} from "lucide-react";
import { useLmsAuth } from "@/context/LmsAuthContext";
import {
     addLmsPostComment,
     createLmsPost,
     deleteLmsPost,
     fetchLmsPosts,
     toggleLmsPostLike,
     updateLmsPost,
} from "@/utils/lmsApi";

const CATEGORIES = ["All", "Announcements", "Queries", "Wins!", "LIVE Calls", "Updates", "Resources"];
const COMPOSER_CATEGORIES = ["Queries", "Wins!", "Resources", "Updates", "LIVE Calls", "Announcements"];

const formatRelativeTime = (dateValue) => {
     if (!dateValue) return "just now";
     const diffSec = Math.max(0, Math.floor((Date.now() - new Date(dateValue).getTime()) / 1000));
     if (diffSec < 60) return "just now";
     const diffMin = Math.floor(diffSec / 60);
     if (diffMin < 60) return `${diffMin}m ago`;
     const diffHr = Math.floor(diffMin / 60);
     if (diffHr < 24) return `${diffHr}h ago`;
     const diffDay = Math.floor(diffHr / 24);
     if (diffDay < 30) return `${diffDay}d ago`;
     return new Date(dateValue).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

const getInitials = (name = "U") =>
     name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase())
          .join("") || "U";

export default function LmsCommunityPage() {
     const { lmsUser, lmsSearchQuery } = useLmsAuth();
     const [posts, setPosts] = useState([]);
     const [stats, setStats] = useState({ totalMembers: 0, onlineCount: 1, totalCourses: 0, totalPosts: 0 });
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState("");

     const [activeCategory, setActiveCategory] = useState("All");
     const [sortBy, setSortBy] = useState("latest");

     // Post composer
     const [composerOpen, setComposerOpen] = useState(false);
     const [title, setTitle] = useState("");
     const [content, setContent] = useState("");
     const [category, setCategory] = useState("Queries");
     const [submitting, setSubmitting] = useState(false);

     // Expanded comment drawers & inputs keyed by postId
     const [openComments, setOpenComments] = useState({});
     const [commentDrafts, setCommentDrafts] = useState({});
     const [commentLoading, setCommentLoading] = useState({});

     // Inline post editing (for post owner or LMS admin)
     const [editingPostId, setEditingPostId] = useState(null);
     const [editTitle, setEditTitle] = useState("");
     const [editContent, setEditContent] = useState("");
     const [editCategory, setEditCategory] = useState("Queries");
     const [savingEdit, setSavingEdit] = useState(false);

     const loadPosts = useCallback(async () => {
          setLoading(true);
          setError("");
          try {
               const data = await fetchLmsPosts({
                    category: activeCategory,
                    search: lmsSearchQuery,
                    sort: sortBy,
               });
               setPosts(data.posts || []);
               if (data.stats) setStats(data.stats);
          } catch (err) {
               setError(err.message || "Failed to load community feed");
          } finally {
               setLoading(false);
          }
     }, [activeCategory, lmsSearchQuery, sortBy]);

     useEffect(() => {
          const timer = setTimeout(() => {
               loadPosts();
          }, 150);
          return () => clearTimeout(timer);
     }, [loadPosts]);

     const handleCreatePost = async (e) => {
          e.preventDefault();
          if (!title.trim() || !content.trim()) return;
          setSubmitting(true);
          setError("");
          try {
               const res = await createLmsPost({
                    title: title.trim(),
                    content: content.trim(),
                    category,
               });
               if (res.post) {
                    setTitle("");
                    setContent("");
                    setComposerOpen(false);
                    await loadPosts();
               }
          } catch (err) {
               setError(err.message || "Failed to publish post");
          } finally {
               setSubmitting(false);
          }
     };

     const handleToggleLike = async (postId) => {
          const userId = lmsUser?.id || lmsUser?._id;
          if (!userId) return;

          // Optimistic update
          setPosts((prev) =>
               prev.map((post) => {
                    if (post._id !== postId) return post;
                    const likes = Array.isArray(post.likes) ? [...post.likes] : [];
                    const hasLiked = likes.some((id) => String(id) === String(userId));
                    const nextLikes = hasLiked
                         ? likes.filter((id) => String(id) !== String(userId))
                         : [...likes, userId];
                    return { ...post, likes: nextLikes };
               })
          );

          try {
               const res = await toggleLmsPostLike(postId);
               setPosts((prev) =>
                    prev.map((post) => (post._id === postId ? { ...post, likes: res.likes } : post))
               );
          } catch {
               loadPosts();
          }
     };

     const handleAddComment = async (e, postId) => {
          e.preventDefault();
          const text = (commentDrafts[postId] || "").trim();
          if (!text) return;

          setCommentLoading((prev) => ({ ...prev, [postId]: true }));
          try {
               const res = await addLmsPostComment(postId, text);
               setPosts((prev) =>
                    prev.map((post) => (post._id === postId ? { ...post, comments: res.comments } : post))
               );
               setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
               setOpenComments((prev) => ({ ...prev, [postId]: true }));
          } catch (err) {
               setError(err.message || "Failed to post comment");
          } finally {
               setCommentLoading((prev) => ({ ...prev, [postId]: false }));
          }
     };

     const handleDeletePost = async (postId) => {
          if (!window.confirm("Delete this post?")) return;
          try {
               await deleteLmsPost(postId);
               setPosts((prev) => prev.filter((p) => p._id !== postId));
          } catch (err) {
               setError(err.message || "Failed to delete post");
          }
     };

     const startEditPost = (post) => {
          setEditingPostId(post._id);
          setEditTitle(post.title || "");
          setEditContent(post.content || "");
          setEditCategory(post.category || "Queries");
     };

     const handleSaveEditPost = async (e, postId) => {
          e.preventDefault();
          if (!editTitle.trim() || !editContent.trim()) return;
          setSavingEdit(true);
          setError("");
          try {
               const res = await updateLmsPost(postId, {
                    title: editTitle.trim(),
                    content: editContent.trim(),
                    category: editCategory,
               });
               if (res.post) {
                    setPosts((prev) => prev.map((p) => (p._id === postId ? res.post : p)));
               }
               setEditingPostId(null);
          } catch (err) {
               setError(err.message || "Failed to update post");
          } finally {
               setSavingEdit(false);
          }
     };

     const handleTogglePinPost = async (post) => {
          try {
               const res = await updateLmsPost(post._id, { isPinned: !post.isPinned });
               if (res.post) {
                    await loadPosts();
               }
          } catch (err) {
               setError(err.message || "Failed to update pin status");
          }
     };

     const currentUserId = String(lmsUser?.id || lmsUser?._id || "");
     const isLmsAdmin = lmsUser?.role === "admin";

     return (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
               <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-4 sm:gap-6 items-start">
                    {/* LEFT / MAIN COMMUNITY FEED */}
                    <div className="space-y-4 min-w-0">
                         {/* Write Something Composer */}
                         <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-4 sm:p-5">
                              {!composerOpen ? (
                                   <div
                                        onClick={() => setComposerOpen(true)}
                                        onKeyDown={(e) => {
                                             if (e.key === "Enter" || e.key === " ") {
                                                  e.preventDefault();
                                                  setComposerOpen(true);
                                             }
                                        }}
                                        tabIndex={0}
                                        className="w-full flex items-center gap-3 text-left group cursor-pointer outline-none"
                                   >
                                        <div className="w-10 h-10 rounded-full bg-[#F7C600] text-[#1C1C1C] font-bold text-xs flex items-center justify-center shrink-0">
                                             {getInitials(lmsUser?.name)}
                                        </div>
                                        <div
                                             style={{ fontSize: "14px" }}
                                             className="flex-1 h-10 px-4 rounded-xl bg-[#F7F6F2] border border-zinc-200 group-hover:border-[#F7C600] flex items-center text-sm text-zinc-500 transition"
                                        >
                                             Write something to share...
                                        </div>
                                   </div>
                              ) : (
                                   <form onSubmit={handleCreatePost} className="space-y-3.5">
                                        <div className="flex items-center justify-between gap-3">
                                             <div className="flex items-center gap-2.5">
                                                  <div className="w-9 h-9 rounded-full bg-[#F7C600] text-[#1C1C1C] font-bold text-xs flex items-center justify-center">
                                                       {getInitials(lmsUser?.name)}
                                                  </div>
                                                  <div>
                                                       <p className="text-sm font-bold text-[#1C1C1C]">{lmsUser?.name}</p>
                                                       <p className="text-[11px] text-zinc-500">Posting in Weekend UX Community</p>
                                                  </div>
                                             </div>
                                             <button
                                                  type="button"
                                                  onClick={() => setComposerOpen(false)}
                                                  className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
                                             >
                                                  <X className="w-4 h-4" />
                                             </button>
                                        </div>

                                        <input
                                             value={title}
                                             onChange={(e) => setTitle(e.target.value)}
                                             placeholder="Post title (e.g. Closed my first UX freelance client!)"
                                             className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm font-semibold text-[#1C1C1C] focus:outline-none focus:border-[#F7C600]"
                                             required
                                        />

                                        <textarea
                                             rows={3}
                                             value={content}
                                             onChange={(e) => setContent(e.target.value)}
                                             placeholder="Share your question, win, or design resource..."
                                             className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm text-[#1C1C1C] focus:outline-none focus:border-[#F7C600]"
                                             required
                                        />

                                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                             <div className="flex items-center gap-2">
                                                  <span className="text-xs font-semibold text-zinc-500">Category:</span>
                                                  <select
                                                       value={category}
                                                       onChange={(e) => setCategory(e.target.value)}
                                                       className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-[#F7F6F2] text-xs font-semibold text-[#1C1C1C] focus:outline-none focus:border-[#F7C600]"
                                                  >
                                                       {COMPOSER_CATEGORIES.map((cat) => (
                                                            <option key={cat} value={cat}>{cat}</option>
                                                       ))}
                                                  </select>
                                             </div>

                                             <div className="flex items-center gap-2">
                                                  <button
                                                       type="button"
                                                       onClick={() => setComposerOpen(false)}
                                                       className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                                                  >
                                                       Cancel
                                                  </button>
                                                  <button
                                                       type="submit"
                                                       disabled={submitting}
                                                       className="px-5 py-2 rounded-xl bg-[#F7C600] hover:bg-[#e5b800] text-[#1C1C1C] text-xs font-bold transition cursor-pointer disabled:opacity-60"
                                                  >
                                                       {submitting ? "Posting..." : "Post"}
                                                  </button>
                                             </div>
                                        </div>
                                   </form>
                              )}
                         </div>

                         {/* Filter Chips & Sort */}
                         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
                                   {CATEGORIES.map((cat) => {
                                        const active = activeCategory === cat;
                                        return (
                                             <button
                                                  key={cat}
                                                  type="button"
                                                  onClick={() => setActiveCategory(cat)}
                                                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition cursor-pointer ${active
                                                            ? "bg-[#1C1C1C] text-white border-[#1C1C1C]"
                                                            : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                                                       }`}
                                             >
                                                  {cat}
                                             </button>
                                        );
                                   })}
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                                   <button
                                        type="button"
                                        onClick={() => setSortBy("latest")}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${sortBy === "latest"
                                                  ? "bg-white text-[#1C1C1C] border border-zinc-300 shadow-2xs"
                                                  : "text-zinc-500 hover:text-zinc-800"
                                             }`}
                                   >
                                        <Sparkles className="w-3 h-3" /> Latest
                                   </button>
                                   <button
                                        type="button"
                                        onClick={() => setSortBy("top")}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${sortBy === "top"
                                                  ? "bg-white text-[#1C1C1C] border border-zinc-300 shadow-2xs"
                                                  : "text-zinc-500 hover:text-zinc-800"
                                             }`}
                                   >
                                        <Flame className="w-3 h-3" /> Top
                                   </button>
                              </div>
                         </div>

                         {error && (
                              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-xl text-xs font-medium">
                                   {error}
                              </div>
                         )}

                         {/* Posts Feed */}
                         {loading ? (
                              <div className="space-y-4">
                                   {[1, 2, 3].map((n) => (
                                        <div key={n} className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-5 animate-pulse space-y-3">
                                             <div className="h-4 w-40 bg-zinc-200 rounded" />
                                             <div className="h-5 w-3/4 bg-zinc-200 rounded" />
                                             <div className="h-12 w-full bg-zinc-100 rounded" />
                                        </div>
                                   ))}
                              </div>
                         ) : posts.length === 0 ? (
                              <div className="bg-white rounded-2xl border border-dashed border-zinc-300 p-10 text-center">
                                   <p className="text-sm font-bold text-[#1C1C1C]">No discussions found yet</p>
                                   <p className="text-xs text-zinc-500 mt-1">
                                        Be the first to start a conversation or switch category filter.
                                   </p>
                              </div>
                         ) : (
                              <div className="space-y-4">
                                   {posts.map((post) => {
                                        const likes = Array.isArray(post.likes) ? post.likes : [];
                                        const comments = Array.isArray(post.comments) ? post.comments : [];
                                        const hasLiked = currentUserId && likes.some((id) => String(id) === currentUserId);
                                        const isOwner = currentUserId && String(post.authorId) === currentUserId;
                                        const canModerate = isOwner || isLmsAdmin;
                                        const isEditing = isLmsAdmin && editingPostId === post._id;
                                        const isCommentsOpen = Boolean(openComments[post._id]);
                                        const latestComment = comments.length > 0 ? comments[comments.length - 1] : null;

                                        return (
                                             <article
                                                  key={post._id}
                                                  className={`rounded-2xl border p-4 sm:p-5 shadow-2xs transition ${post.isPinned
                                                            ? "bg-[#FFFDF2] border-[#F7C600]"
                                                            : "bg-white border-zinc-200"
                                                       }`}
                                             >
                                                  {/* Post Header */}
                                                  <div className="flex items-start justify-between gap-3">
                                                       <div className="flex items-center gap-3 min-w-0">
                                                            <div
                                                                 className={`w-10 h-10 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${post.isAdminAuthor
                                                                           ? "bg-[#1C1C1C] text-[#F7C600]"
                                                                           : "bg-[#F7C600]/25 text-[#1C1C1C]"
                                                                      }`}
                                                            >
                                                                 {getInitials(post.authorName)}
                                                            </div>
                                                            <div className="min-w-0">
                                                                 <div className="flex flex-wrap items-center gap-1.5">
                                                                      <span className="text-sm font-bold text-[#1C1C1C] truncate">
                                                                           {post.authorName}
                                                                      </span>
                                                                      {post.isAdminAuthor && (
                                                                           <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1C1C1C] text-[#F7C600]">
                                                                                Team
                                                                           </span>
                                                                      )}
                                                                 </div>
                                                                 <p className="text-[11px] text-zinc-500">
                                                                      {formatRelativeTime(post.createdAt)} •{" "}
                                                                      <span className="font-semibold text-zinc-700">{post.category}</span>
                                                                 </p>
                                                            </div>
                                                       </div>

                                                       <div className="flex items-center gap-1.5 shrink-0">
                                                            {post.isPinned && (
                                                                 <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1C1C1C] bg-[#F7C600]/40 px-2.5 py-1 rounded-full">
                                                                      <Pin className="w-3 h-3" /> Pinned
                                                                 </span>
                                                            )}
                                                            {isLmsAdmin && (
                                                                 <button
                                                                      type="button"
                                                                      onClick={() => handleTogglePinPost(post)}
                                                                      title={post.isPinned ? "Unpin post" : "Pin post"}
                                                                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                                                                           post.isPinned
                                                                                ? "text-[#1C1C1C] bg-[#F7C600]/30 hover:bg-[#F7C600]/50"
                                                                                : "text-zinc-400 hover:text-[#1C1C1C] hover:bg-zinc-100"
                                                                      }`}
                                                                 >
                                                                      <Pin className="w-4 h-4" />
                                                                 </button>
                                                            )}
                                                            {isLmsAdmin && (
                                                                 <button
                                                                      type="button"
                                                                      onClick={() => (isEditing ? setEditingPostId(null) : startEditPost(post))}
                                                                      title="Edit post"
                                                                      className="p-1.5 rounded-lg text-zinc-400 hover:text-[#1C1C1C] hover:bg-zinc-100 transition cursor-pointer"
                                                                 >
                                                                      <Pencil className="w-4 h-4" />
                                                                 </button>
                                                            )}
                                                            {canModerate && (
                                                                 <button
                                                                      type="button"
                                                                      onClick={() => handleDeletePost(post._id)}
                                                                      title="Delete post"
                                                                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                                                 >
                                                                      <Trash2 className="w-4 h-4" />
                                                                 </button>
                                                            )}
                                                       </div>
                                                  </div>

                                                  {/* Title & Body (or Inline Edit Form) */}
                                                  {isEditing ? (
                                                       <form onSubmit={(e) => handleSaveEditPost(e, post._id)} className="mt-3.5 space-y-3">
                                                            <input
                                                                 type="text"
                                                                 value={editTitle}
                                                                 onChange={(e) => setEditTitle(e.target.value)}
                                                                 placeholder="Post title"
                                                                 className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-sm font-semibold text-[#1C1C1C] focus:outline-none focus:border-[#F7C600]"
                                                                 required
                                                            />
                                                            <textarea
                                                                 rows={3}
                                                                 value={editContent}
                                                                 onChange={(e) => setEditContent(e.target.value)}
                                                                 placeholder="Post content"
                                                                 className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-sm text-[#1C1C1C] focus:outline-none focus:border-[#F7C600]"
                                                                 required
                                                            />
                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                 <select
                                                                      value={editCategory}
                                                                      onChange={(e) => setEditCategory(e.target.value)}
                                                                      className="px-3 py-1.5 rounded-lg border border-zinc-200 bg-[#F7F6F2] text-xs font-semibold text-[#1C1C1C] focus:outline-none focus:border-[#F7C600]"
                                                                 >
                                                                      {COMPOSER_CATEGORIES.map((cat) => (
                                                                           <option key={cat} value={cat}>{cat}</option>
                                                                      ))}
                                                                 </select>
                                                                 <div className="flex items-center gap-2">
                                                                      <button
                                                                           type="button"
                                                                           onClick={() => setEditingPostId(null)}
                                                                           className="px-3.5 py-1.5 rounded-xl border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                                                                      >
                                                                           Cancel
                                                                      </button>
                                                                      <button
                                                                           type="submit"
                                                                           disabled={savingEdit}
                                                                           className="px-4 py-1.5 rounded-xl bg-[#F7C600] hover:bg-[#e5b800] text-[#1C1C1C] text-xs font-bold cursor-pointer disabled:opacity-60"
                                                                      >
                                                                           {savingEdit ? "Saving..." : "Save"}
                                                                      </button>
                                                                 </div>
                                                            </div>
                                                       </form>
                                                  ) : (
                                                       <div className="mt-3.5 space-y-1.5">
                                                            <h2 className="text-base sm:text-[17px] font-bold text-[#1C1C1C] leading-snug">
                                                                 {post.title}
                                                            </h2>
                                                            <p className="text-sm text-zinc-700 leading-relaxed whitespace-pre-line">
                                                                 {post.content}
                                                            </p>
                                                       </div>
                                                  )}

                                                  {/* Action Bar */}
                                                  <div className="mt-4 pt-3 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
                                                       <div className="flex items-center gap-4">
                                                            <button
                                                                 type="button"
                                                                 onClick={() => handleToggleLike(post._id)}
                                                                 className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${hasLiked
                                                                           ? "bg-[#f36600]/10 text-[#f36600]"
                                                                           : "text-zinc-500 hover:bg-zinc-100 hover:text-[#1C1C1C]"
                                                                      }`}
                                                            >
                                                                 <ThumbsUp className={`w-4 h-4 ${hasLiked ? "fill-current" : ""}`} />
                                                                 <span>{likes.length}</span>
                                                            </button>

                                                            <button
                                                                 type="button"
                                                                 onClick={() =>
                                                                      setOpenComments((prev) => ({
                                                                           ...prev,
                                                                           [post._id]: !prev[post._id],
                                                                      }))
                                                                 }
                                                                 className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold text-zinc-500 hover:bg-zinc-100 hover:text-[#1C1C1C] transition cursor-pointer"
                                                            >
                                                                 <MessageCircle className="w-4 h-4" />
                                                                 <span>{comments.length}</span>
                                                            </button>
                                                       </div>

                                                       {latestComment && (
                                                            <button
                                                                 type="button"
                                                                 onClick={() =>
                                                                      setOpenComments((prev) => ({
                                                                           ...prev,
                                                                           [post._id]: true,
                                                                      }))
                                                                 }
                                                                 className="text-[11px] font-semibold text-[#f36600] hover:underline cursor-pointer"
                                                            >
                                                                 New comment {formatRelativeTime(latestComment.createdAt)}
                                                            </button>
                                                       )}
                                                  </div>

                                                  {/* Comments Section */}
                                                  {isCommentsOpen && (
                                                       <div className="mt-3.5 pt-3.5 border-t border-zinc-100 space-y-3">
                                                            {comments.length === 0 ? (
                                                                 <p className="text-xs text-zinc-400">
                                                                      No comments yet. Start the discussion below!
                                                                 </p>
                                                            ) : (
                                                                 <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                                                                      {comments.map((comment) => (
                                                                           <div
                                                                                key={comment._id}
                                                                                className="flex items-start gap-2.5 bg-[#F7F6F2] p-3 rounded-xl"
                                                                           >
                                                                                <div className="w-7 h-7 rounded-full bg-[#1C1C1C] text-[#F7C600] text-[10px] font-bold flex items-center justify-center shrink-0">
                                                                                     {getInitials(comment.authorName)}
                                                                                </div>
                                                                                <div className="min-w-0 flex-1">
                                                                                     <div className="flex items-center gap-2">
                                                                                          <span className="text-xs font-bold text-[#1C1C1C]">
                                                                                               {comment.authorName}
                                                                                          </span>
                                                                                          <span className="text-[10px] text-zinc-400">
                                                                                               {formatRelativeTime(comment.createdAt)}
                                                                                          </span>
                                                                                     </div>
                                                                                     <p className="text-xs text-zinc-700 mt-0.5 whitespace-pre-line">
                                                                                          {comment.text}
                                                                                     </p>
                                                                                </div>
                                                                           </div>
                                                                      ))}
                                                                 </div>
                                                            )}

                                                            <form
                                                                 onSubmit={(e) => handleAddComment(e, post._id)}
                                                                 className="flex items-center gap-2"
                                                            >
                                                                 <input
                                                                      type="text"
                                                                      value={commentDrafts[post._id] || ""}
                                                                      onChange={(e) =>
                                                                           setCommentDrafts((prev) => ({
                                                                                ...prev,
                                                                                [post._id]: e.target.value,
                                                                           }))
                                                                      }
                                                                      placeholder="Write a comment..."
                                                                      className="flex-1 h-9 px-3 rounded-xl border border-zinc-200 bg-white text-xs text-[#1C1C1C] focus:outline-none focus:border-[#F7C600]"
                                                                 />
                                                                 <button
                                                                      type="submit"
                                                                      disabled={Boolean(commentLoading[post._id]) || !(commentDrafts[post._id] || "").trim()}
                                                                      className="h-9 px-3.5 rounded-xl bg-[#1C1C1C] hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                                                 >
                                                                      <Send className="w-3.5 h-3.5" />
                                                                 </button>
                                                            </form>
                                                       </div>
                                                  )}
                                             </article>
                                        );
                                   })}
                              </div>
                         )}
                    </div>

                    {/* RIGHT COMMUNITY INFO SIDEBAR */}
                    <aside className="space-y-4 lg:sticky lg:top-32">
                         <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs">
                              <div
                                   className="bg-[#1C1C1C] p-4 sm:p-5 flex flex-col gap-2.5 relative overflow-hidden"
                                   style={{ background: "linear-gradient(135deg, #1C1C1C 0%, #2A2B30 55%, #1C1C1C 100%)" }}
                              >
                                   <div
                                        className="absolute -right-6 -top-6 w-24 h-24 rounded-full pointer-events-none"
                                        style={{ backgroundColor: "rgba(247, 198, 0, 0.2)" }}
                                   />
                                   <span className="inline-flex w-fit items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F7C600] text-[#1C1C1C] relative z-10">
                                        Weekend UX LMS
                                   </span>
                                   <p className="font-Oswald text-lg font-bold text-white leading-tight relative z-10">
                                        Making UI/UX Learning Simple
                                   </p>
                              </div>

                              <div className="p-4 sm:p-5 space-y-4">
                                   <div>
                                        <h3 className="text-base font-bold text-[#1C1C1C]">Weekend UX Hub</h3>
                                        <p className="text-xs text-zinc-500 mt-1">
                                             Connect with peers, share wins, ask design questions, and watch free video lessons in Classroom.
                                        </p>
                                   </div>

                                   <div className="grid grid-cols-3 gap-2 py-3 border-y border-zinc-100 text-center">
                                        <div>
                                             <p className="text-base font-bold text-[#1C1C1C]">{stats.totalMembers}</p>
                                             <p className="text-[11px] text-zinc-500 flex items-center justify-center gap-1">
                                                  <Users className="w-3 h-3" /> Members
                                             </p>
                                        </div>
                                        <div>
                                             <p className="text-base font-bold text-emerald-600">{stats.onlineCount}</p>
                                             <p className="text-[11px] text-zinc-500">Online</p>
                                        </div>
                                        <div>
                                             <p className="text-base font-bold text-[#f36600]">{stats.totalCourses}</p>
                                             <p className="text-[11px] text-zinc-500 flex items-center justify-center gap-1">
                                                  <BookOpen className="w-3 h-3" /> Courses
                                             </p>
                                        </div>
                                   </div>

                                   <Link
                                        href="/lms/classroom"
                                        className="w-full h-10 rounded-xl bg-[#F7C600] hover:bg-[#e5b800] text-[#1C1C1C] text-xs font-bold flex items-center justify-center gap-2 transition"
                                   >
                                        <Bookmark className="w-4 h-4" />
                                        Open Classroom Courses
                                   </Link>
                              </div>
                         </div>
                    </aside>
               </div>
          </div>
     );
}
