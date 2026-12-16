"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
     fetchLmsConversations,
     getLmsCurrentUser,
     getLmsToken,
     lmsLogoutUser,
     removeLmsToken,
} from "@/utils/lmsApi";

const LmsAuthContext = createContext({
     lmsUser: null,
     isLmsAuthenticated: false,
     lmsLoading: true,
     lmsSearchQuery: "",
     setLmsSearchQuery: () => {},
     activeChatMember: null,
     openLmsChat: () => {},
     closeLmsChat: () => {},
     lmsUnreadCount: 0,
     refreshLmsUnreadCount: async () => 0,
     refreshLmsUser: async () => null,
     lmsLogout: async () => {},
});

export function LmsAuthProvider({ children }) {
     const [lmsUser, setLmsUser] = useState(null);
     const [lmsLoading, setLmsLoading] = useState(true);
     const [lmsSearchQuery, setLmsSearchQuery] = useState("");
     const [activeChatMember, setActiveChatMember] = useState(null);
     const [lmsUnreadCount, setLmsUnreadCount] = useState(0);

     const refreshLmsUser = useCallback(async () => {
          const token = getLmsToken();
          if (!token) {
               setLmsUser(null);
               setLmsLoading(false);
               return null;
          }

          setLmsLoading(true);
          try {
               const user = await getLmsCurrentUser();
               setLmsUser(user || null);
               if (!user) {
                    removeLmsToken();
               }
               return user || null;
          } catch {
               setLmsUser(null);
               return null;
          } finally {
               setLmsLoading(false);
          }
     }, []);

     const refreshLmsUnreadCount = useCallback(async () => {
          if (!getLmsToken()) {
               setLmsUnreadCount(0);
               return 0;
          }
          try {
               const data = await fetchLmsConversations();
               const count = Number(data?.unreadTotal || 0);
               setLmsUnreadCount(count);
               return count;
          } catch {
               return 0;
          }
     }, []);

     const openLmsChat = useCallback((member) => {
          if (!member) return;
          setActiveChatMember(member);
     }, []);

     const closeLmsChat = useCallback(() => {
          setActiveChatMember(null);
          refreshLmsUnreadCount();
     }, [refreshLmsUnreadCount]);

     const lmsLogout = useCallback(async () => {
          await lmsLogoutUser();
          setLmsUser(null);
          setLmsSearchQuery("");
          setActiveChatMember(null);
          setLmsUnreadCount(0);
          setLmsLoading(false);
     }, []);

     useEffect(() => {
          let active = true;
          const token = getLmsToken();
          if (!token) {
               queueMicrotask(() => {
                    if (active) setLmsLoading(false);
               });
               return () => {
                    active = false;
               };
          }

          getLmsCurrentUser()
               .then((user) => {
                    if (!active) return;
                    setLmsUser(user || null);
                    if (!user) removeLmsToken();
               })
               .catch(() => {
                    if (active) setLmsUser(null);
               })
               .finally(() => {
                    if (active) setLmsLoading(false);
               });

          return () => {
               active = false;
          };
     }, []);

     useEffect(() => {
          const syncAuth = () => {
               const token = getLmsToken();
               if (!token) {
                    setLmsUser(null);
                    setLmsLoading(false);
               } else {
                    refreshLmsUser();
               }
          };

          const onStorage = (e) => {
               if (e.key === "lmsToken") syncAuth();
          };

          window.addEventListener("storage", onStorage);
          window.addEventListener("lms-auth-changed", syncAuth);
          return () => {
               window.removeEventListener("storage", onStorage);
               window.removeEventListener("lms-auth-changed", syncAuth);
          };
     }, [refreshLmsUser]);

     useEffect(() => {
          if (!lmsUser || !getLmsToken()) return undefined;
          let active = true;

          fetchLmsConversations()
               .then((data) => {
                    if (active) setLmsUnreadCount(Number(data?.unreadTotal || 0));
               })
               .catch(() => {});

          const interval = setInterval(() => {
               refreshLmsUnreadCount();
          }, 20000);
          return () => {
               active = false;
               clearInterval(interval);
          };
     }, [lmsUser, refreshLmsUnreadCount]);

     return (
          <LmsAuthContext.Provider
               value={{
                    lmsUser,
                    isLmsAuthenticated: Boolean(lmsUser),
                    lmsLoading,
                    lmsSearchQuery,
                    setLmsSearchQuery,
                    activeChatMember,
                    openLmsChat,
                    closeLmsChat,
                    lmsUnreadCount,
                    refreshLmsUnreadCount,
                    refreshLmsUser,
                    lmsLogout,
               }}
          >
               {children}
          </LmsAuthContext.Provider>
     );
}

export function useLmsAuth() {
     return useContext(LmsAuthContext);
}
