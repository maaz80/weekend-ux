"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LmsIndexPage() {
     const router = useRouter();

     useEffect(() => {
          router.replace("/lms/community");
     }, [router]);

     return (
          <div className="min-h-[60vh] flex items-center justify-center">
               <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#F7C600]/30 border-t-[#1C1C1C]" />
          </div>
     );
}
