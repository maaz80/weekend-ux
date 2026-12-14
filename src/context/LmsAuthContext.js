"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getLmsCurrentUser, getLmsToken, lmsLogoutUser, removeLmsToken } from "@/utils/lmsApi";

const LmsAuthContext = createContext({
     lmsUser: null,
     isLmsAuthenticated: false,
     lmsLoading: true,
     lmsSearchQuery: "",
     setLmsSearchQuery: () => {},
     refreshLmsUser: async () => null,
     lmsLogout: async () => {},
});

export function LmsAuthProvider({ children }) {
     const [lmsUser, setLmsUser] = useState(null);
     const [lmsLoading, setLmsLoading] = useState(true);
     const [lmsSearchQuery, setLmsSearchQuery] = useState("");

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

     const lmsLogout = useCallback(async () => {
          await lmsLogoutUser();
          setLmsUser(null);
          setLmsSearchQuery("");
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

     return (
          <LmsAuthContext.Provider
               value={{
                    lmsUser,
                    isLmsAuthenticated: Boolean(lmsUser),
                    lmsLoading,
                    lmsSearchQuery,
                    setLmsSearchQuery,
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
