"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLmsAuth } from "@/context/LmsAuthContext";

export default function LmsFooter() {
     const router = useRouter();
     const { lmsLogout } = useLmsAuth();

     const handleExit = async () => {
          await lmsLogout();
          router.replace("/");
     };

     return (
          <footer className="bg-white border-t border-zinc-200 font-Barlow">
               <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
                    <p>© 2026 Weekend UX • LMS Learning &amp; Community Portal</p>
                    <div className="flex flex-wrap items-center gap-5 font-semibold text-zinc-600">
                         <Link href="/lms/community" className="hover:text-[#1C1C1C] transition-colors">
                              Community
                         </Link>
                         <Link href="/lms/classroom" className="hover:text-[#1C1C1C] transition-colors">
                              Classroom
                         </Link>
                         <Link href="/lms/calendar" className="hover:text-[#1C1C1C] transition-colors">
                              Calendar
                         </Link>
                         <Link href="/lms/leaderboards" className="hover:text-[#1C1C1C] transition-colors">
                              Leaderboards
                         </Link>
                         <button
                              type="button"
                              onClick={handleExit}
                              className="text-red-600 hover:text-red-700 transition-colors cursor-pointer"
                         >
                              Logout to Main Site
                         </button>
                    </div>
               </div>
          </footer>
     );
}
