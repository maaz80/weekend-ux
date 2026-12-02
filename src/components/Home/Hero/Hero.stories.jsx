import Hero from "./Hero";

export default {
     title: "Home/Hero",
     component: Hero,
     parameters: {
          layout: "fullscreen",
     },
     argTypes: {
          bgColor: {
               control: "select",
               options: [
                    "bg-[#0B0B0D]",
                    "bg-neutral",
                    "bg-black"
               ]
          },
          activeDotColor: {
               control: "select",
               options: [
                    "bg-[#F7D10A]",
                    "bg-white"
               ]
          }
     }
};

export const Default = {
     args: {
          bgColor: "bg-[#0B0B0D]",
          activeDotColor: "bg-[#F7D10A]"
     }
};
