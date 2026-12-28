import AuthorAbout from "./AuthorAbout";

export default {
     title: "Blogs/AuthorAbout",
     component: AuthorAbout,
     parameters: {
          layout: "padded",
     },
};

export const Default = {
     args: {
          author: {
               name: "Rameshwar Yashwanth",
               designation: "Senior SEO Manager",
               bio: "Rameshwar Yashwanth is a Senior SEO Manager & Growth Consultant with 7+ years of experience in organic growth, GEO, content strategy, and technical SEO.",
               avatar: "/images/hero-bg.webp",
               linkedin: "https://www.linkedin.com/in/example-author",
          },
     },
};

export const WithReviewer = {
     args: {
          author: {
               name: "Rameshwar Yashwanth",
               designation: "Senior SEO Manager",
               bio: "Rameshwar Yashwanth is a Senior SEO Manager & Growth Consultant with 7+ years of experience in organic growth, GEO, content strategy, and technical SEO. With over 6 years in EdTech, he brings expertise in commerce education, K-12 learning, and technology-based education, helping brands grow their search visibility and revenue.",
               avatar: "/images/hero-bg.webp",
               linkedin: "https://www.linkedin.com/in/example-author",
          },
          reviewer: {
               name: "CA Sandesh C H",
               designation: "Faculty of ArivuPro",
               bio: "CA Sandesh C H is a professional course trainer in CA, CS, ACCA, and CIMA, associated with Christ University, GLA University, ICAI, and ArivuPro Academy, specializing in accounting and finance education.",
               avatar: "/images/hero-bg.webp",
               linkedin: "https://www.linkedin.com/in/example-reviewer",
          },
     },
};
