import Hero from "./Hero";

export default {
     title: "About/Hero",
     component: Hero,
     argTypes: {
          bgColor: {
               control: "select",
               options: [
                    "bg-[#0B0B0D]",
                    "bg-zinc-950",
                    "bg-black"
               ]
          }
     }
};

export const Default = {
     args: {
          bgColor: "bg-[#0B0B0D]",
          data: {
               badge: "✓",
               subheading: "ABOUT WEEKEND UX",
               startheading: "WHERE CREATIVE",
               midheading: "MINDS GET PRACTICAL",
               endheading: "",
               description: "A hands-on UI/UX design school built for people who learn by doing, not watching. Study on campus or online.",
               buttonName: "EXPLORE OUR COURSES",
               buttonLink: "/courses",
               image: "/images/about-hero-graphic.png"
          }
     }
};
