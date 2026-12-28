import CoursesPageClient from "@/components/Courses/CoursesPageClient";
import connectDB from "@/config/db";
import CoursesModel from "@/models/Courses";

// Fetch courses data at BUILD TIME — no runtime API calls
async function getCoursesData() {
     try {
          await connectDB();
          const coursesDoc = await CoursesModel.findOne().lean();
          if (!coursesDoc) return null;
          const serialized = JSON.parse(JSON.stringify(coursesDoc));
          if (Array.isArray(serialized.course)) {
               serialized.course = serialized.course.filter((c) => c?.enabled !== false);
          }
          return serialized;
     } catch (e) {
          console.error("Failed to fetch courses data at build time:", e);
          return null;
     }
}

export default async function CoursesPage() {
     const coursesData = await getCoursesData();
     return (
          <>
               <link rel="preload" as="image" href="/images/weekend-ux-courses-hero-bg.webp" fetchPriority="high" />
               <CoursesPageClient coursesData={coursesData} />
          </>
     );
}
