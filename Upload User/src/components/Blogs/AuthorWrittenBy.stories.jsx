import AuthorWrittenBy from "./AuthorWrittenBy";

export default {
     title: "Blogs/AuthorWrittenBy",
     component: AuthorWrittenBy,
     parameters: {
          layout: "padded",
     },
};

export const Default = {
     args: {
          author: {
               name: "Rameshwar Yashwanth",
               designation: "Senior SEO Manager",
               avatar: "/images/hero-bg.webp",
          },
     },
};

export const WithReviewer = {
     args: {
          author: {
               name: "Rameshwar Yashwanth",
               designation: "Senior SEO Manager",
               avatar: "/images/hero-bg.webp",
          },
          reviewer: {
               name: "CA Sandesh C H",
               designation: "Faculty of ArivuPro",
               avatar: "/images/hero-bg.webp",
          },
     },
};
