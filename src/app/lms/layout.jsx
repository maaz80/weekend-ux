"use client";

import LmsNavbar from "@/components/Lms/LmsNavbar";
import LmsFooter from "@/components/Lms/LmsFooter";

export default function LmsLayout({ children }) {
     return (
          <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#1C1C1C] font-Barlow">
               <LmsNavbar />
               <main className="flex-1 w-full">{children}</main>
               <LmsFooter />
          </div>
     );
}
