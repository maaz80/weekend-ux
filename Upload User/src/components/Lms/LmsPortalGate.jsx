"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLmsAuth } from "@/context/LmsAuthContext";
import { getLmsToken } from "@/utils/lmsApi";

const emptySubscribe = () => () => {};

export default function LmsPortalGate({ children }) {
     const { lmsUser, lmsLoading } = useLmsAuth();
     const pathname = usePathname();
     const router = useRouter();
     const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

     const isLmsRoute = pathname === "/lms" || pathname?.startsWith("/lms/");
     const hasToken = mounted && Boolean(getLmsToken());
     const isLmsLocked = Boolean(lmsUser) || hasToken;

     useEffect(() => {
          if (!mounted) return;

          if (lmsUser && !isLmsRoute) {
               router.replace("/lms/community");
               return;
          }

          if (!lmsLoading && !lmsUser && !hasToken && isLmsRoute) {
               router.replace("/");
               setTimeout(() => {
                    window.dispatchEvent(new Event("openLmsAuthModal"));
               }, 80);
          }
     }, [mounted, lmsLoading, lmsUser, hasToken, isLmsRoute, router]);

     if (!mounted) {
          return children;
     }

     // Block normal Weekend UX routes as long as user is logged into LMS
     if (isLmsLocked && !isLmsRoute) {
          return (
               <div className="min-h-screen flex flex-col items-center justify-center bg-[#FCFBF7] px-6 text-center font-Barlow">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#F7C600]/30 border-t-[#1C1C1C] mb-4" />
                    <p className="text-sm font-semibold text-[#1C1C1C]">
                         Redirecting to Weekend UX LMS Portal...
                    </p>
               </div>
          );
     }

     // Prevent unauthenticated flash on /lms/* routes
     if (isLmsRoute && !lmsUser) {
          return (
               <div className="min-h-screen flex flex-col items-center justify-center bg-[#FCFBF7] px-6 text-center font-Barlow">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#F7C600]/30 border-t-[#1C1C1C] mb-4" />
                    <p className="text-sm font-semibold text-[#1C1C1C]">
                         {lmsLoading ? "Verifying LMS session..." : "Please login with LMS Login to continue..."}
                    </p>
               </div>
          );
     }

     return children;
}
