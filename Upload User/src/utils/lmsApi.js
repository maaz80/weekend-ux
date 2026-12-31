import { getApiUrl } from "@/utils/api";

const LMS_TOKEN_KEY = "lmsToken";

export const setLmsToken = (token) => {
     if (typeof window !== "undefined") {
          localStorage.setItem(LMS_TOKEN_KEY, token);
          window.dispatchEvent(new Event("lms-auth-changed"));
     }
};

export const getLmsToken = () => {
     if (typeof window !== "undefined") {
          return localStorage.getItem(LMS_TOKEN_KEY);
     }
     return null;
};

export const removeLmsToken = () => {
     if (typeof window !== "undefined") {
          localStorage.removeItem(LMS_TOKEN_KEY);
          window.dispatchEvent(new Event("lms-auth-changed"));
     }
};

export const getLmsAuthHeader = () => {
     const token = getLmsToken();
     return token ? { Authorization: `Bearer ${token}` } : {};
};

const apiRequest = async (endpoint, options = {}) => {
     const res = await fetch(getApiUrl(endpoint), {
          ...options,
          headers: {
               ...getLmsAuthHeader(),
               ...(options.headers || {}),
          },
     });

     const data = await res.json().catch(() => ({}));
     if (!res.ok) {
          const err = new Error(data.error || "Request failed");
          err.status = res.status;
          err.shouldSignup = data.shouldSignup;
          err.shouldLogin = data.shouldLogin;
          err.requiresCoursePurchase = Boolean(data.requiresCoursePurchase);
          if (res.status === 401) {
               removeLmsToken();
          }
          throw err;
     }
     return data;
};

// ==================== AUTH ====================

export const lmsSendAuthOTP = async (email) => {
     return apiRequest("/lms/auth/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
     });
};

export const lmsLoginUser = async (email, otp) => {
     const data = await apiRequest("/lms/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp }),
     });
     if (data.token) setLmsToken(data.token);
     return data;
};

export const getLmsCurrentUser = async () => {
     const token = getLmsToken();
     if (!token) return null;
     try {
          const data = await apiRequest("/lms/auth/me", { method: "GET" });
          return data.user || null;
     } catch {
          return null;
     }
};

export const lmsLogoutUser = async () => {
     try {
          await fetch(getApiUrl("/lms/auth/logout"), { method: "POST" });
     } catch {
          // Ignore network failures during logout
     } finally {
          removeLmsToken();
     }
};

// ==================== COMMUNITY ====================

export const fetchLmsPosts = async ({ category = "All", search = "", sort = "latest" } = {}) => {
     const params = new URLSearchParams();
     if (category) params.set("category", category);
     if (search) params.set("search", search);
     if (sort) params.set("sort", sort);
     return apiRequest(`/lms/posts?${params.toString()}`, { method: "GET" });
};

export const createLmsPost = async ({ title, content, category }) => {
     return apiRequest("/lms/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, content, category }),
     });
};

export const toggleLmsPostLike = async (postId) => {
     return apiRequest(`/lms/posts/${postId}/like`, { method: "POST" });
};

export const addLmsPostComment = async (postId, text) => {
     return apiRequest(`/lms/posts/${postId}/comments`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
     });
};

export const updateLmsPost = async (postId, updates) => {
     return apiRequest(`/lms/posts/${postId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
     });
};

export const deleteLmsPost = async (postId) => {
     return apiRequest(`/lms/posts/${postId}`, { method: "DELETE" });
};

// ==================== CLASSROOM ====================

export const fetchLmsCourses = async () => {
     return apiRequest("/lms/courses", { method: "GET" });
};

export const fetchLmsCourseById = async (courseIdOrSlug) => {
     return apiRequest(`/lms/courses/${encodeURIComponent(courseIdOrSlug)}`, { method: "GET" });
};

export const toggleLmsLessonProgress = async (courseId, lessonId, mode = "toggle") => {
     return apiRequest(`/lms/courses/${courseId}/lessons/${lessonId}/toggle`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode }),
     });
};

// ==================== MEMBERS & DIRECT CHAT ====================

export const updateLmsUserProfile = async ({ bio }) => {
     return apiRequest("/lms/auth/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bio }),
     });
};

export const fetchLmsMembers = async ({ filter = "all", search = "" } = {}) => {
     const params = new URLSearchParams();
     if (filter) params.set("filter", filter);
     if (search) params.set("search", search);
     return apiRequest(`/lms/members?${params.toString()}`, { method: "GET" });
};

export const fetchLmsConversations = async () => {
     return apiRequest("/lms/messages/conversations", { method: "GET" });
};

export const fetchLmsDirectMessages = async (memberId) => {
     return apiRequest(`/lms/messages/${encodeURIComponent(memberId)}`, { method: "GET" });
};

export const sendLmsDirectMessage = async (memberId, text) => {
     return apiRequest(`/lms/messages/${encodeURIComponent(memberId)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
     });
};

// ==================== ABOUT ====================

export const fetchLmsAbout = async () => {
     return apiRequest("/lms/about", { method: "GET" });
};

// ==================== CALENDAR EVENTS ====================

export const fetchLmsEvents = async ({ start, end, search = "", category = "All" } = {}) => {
     const params = new URLSearchParams();
     if (start) params.set("start", start);
     if (end) params.set("end", end);
     if (search) params.set("search", search);
     if (category && category !== "All") params.set("category", category);
     const qs = params.toString();
     return apiRequest(`/lms/events${qs ? `?${qs}` : ""}`, { method: "GET" });
};

export const createLmsEvent = async (payload) => {
     return apiRequest("/lms/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
     });
};

export const updateLmsEvent = async (eventId, payload) => {
     return apiRequest(`/lms/events/${encodeURIComponent(eventId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
     });
};

export const deleteLmsEvent = async (eventId) => {
     return apiRequest(`/lms/events/${encodeURIComponent(eventId)}`, {
          method: "DELETE",
     });
};

// ==================== LEADERBOARDS ====================

export const fetchLmsLeaderboards = async ({ search = "" } = {}) => {
     const params = new URLSearchParams();
     if (search) params.set("search", search);
     const qs = params.toString();
     return apiRequest(`/lms/leaderboards${qs ? `?${qs}` : ""}`, { method: "GET" });
};

export const extractYouTubeVideoId = (rawUrl = "") => {
     const url = String(rawUrl || "").trim();
     if (!url) return "";
     const patterns = [
          /(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([A-Za-z0-9_-]{11})/,
          /^([A-Za-z0-9_-]{11})$/,
     ];
     for (const p of patterns) {
          const m = url.match(p);
          if (m?.[1]) return m[1];
     }
     return "";
};
